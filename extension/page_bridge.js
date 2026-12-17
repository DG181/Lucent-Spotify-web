'use strict';

(function () {
  if (window.self !== window.top) return;
  if (window.location && window.location.hostname !== 'open.spotify.com') return;
  if (window.AndroidMedia) return;

  const isMobileExt = Boolean(
    (navigator.userAgentData && navigator.userAgentData.mobile) ||
    /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Mobile/i.test(navigator.userAgent || '') ||
    (typeof window.innerWidth === 'number' && window.innerWidth <= 820 && (navigator.maxTouchPoints || 0) > 0)
  );
  window.__MP_MOBILE_EXT__ = isMobileExt;
  window.__MP_DESKTOP_EXT__ = !isMobileExt;
  window.__mpExtFetchJson = async (url, headers = {}) => {
    const res = await callBackground({ type: 'EXT_FETCH_JSON', url, headers }, 10000);
    return res && res.ok ? res.data : null;
  };

  const CHANNEL = '__LCT_EXT__';
  const LS_PREFIX = 'mp_ext_cache_';
  const OFFLINE_IDB_NAME = 'mp_ext_offline_audio_v1';
  const OFFLINE_STORE = 'audio_blobs';

  const rpcPending = new Map();
  const offlineBlobUrls = new Map();
  let rpcSeq = 0;

  let brandCache = {
    appName: 'spotify',
    logoId: 'spotify',
    spotifyLogoUrl: '',
    lucentLogoUrl: '',
  };

  function lsGet(k, fallback = '') {
    try {
      const v = window.localStorage.getItem(LS_PREFIX + k);
      return v === null ? fallback : v;
    } catch {
      return fallback;
    }
  }

  function lsSet(k, v) {
    try {
      window.localStorage.setItem(LS_PREFIX + k, String(v ?? ''));
    } catch { }
  }

  try {
    const savedBrand = JSON.parse(lsGet('brand', '{}'));
    if (savedBrand && typeof savedBrand === 'object') {
      Object.assign(brandCache, savedBrand);
    }
  } catch { }

  function callBackground(payload, timeoutMs = 15000) {
    return new Promise((resolve) => {
      const rpcId = `r_${++rpcSeq}`;
      const timer = setTimeout(() => {
        if (rpcPending.has(rpcId)) {
          rpcPending.delete(rpcId);
          resolve({ ok: false, error: 'Extension bridge timeout' });
        }
      }, timeoutMs);
      rpcPending.set(rpcId, (res) => {
        clearTimeout(timer);
        resolve(res || { ok: false });
      });
      try {
        window.postMessage({ channel: CHANNEL, from: 'main', type: 'EXT_RPC', rpcId, payload }, window.location.origin);
      } catch {
        clearTimeout(timer);
        rpcPending.delete(rpcId);
        resolve({ ok: false });
      }
    });
  }

  function openOfflineDb() {
    return new Promise((resolve) => {
      if (typeof indexedDB === 'undefined') return resolve(null);
      try {
        const req = indexedDB.open(OFFLINE_IDB_NAME, 1);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(OFFLINE_STORE)) {
            db.createObjectStore(OFFLINE_STORE, { keyPath: 'id' });
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
      } catch {
        resolve(null);
      }
    });
  }

  async function saveOfflineBlob(id, blob, title, artist) {
    try {
      offlineBlobUrls.set(id, URL.createObjectURL(blob));
      const ids = JSON.parse(lsGet('dl_ids', '[]'));
      if (Array.isArray(ids) && !ids.includes(id)) {
        ids.push(id);
        lsSet('dl_ids', JSON.stringify(ids));
      }
      const db = await openOfflineDb();
      if (!db) return;
      const tx = db.transaction(OFFLINE_STORE, 'readwrite');
      tx.objectStore(OFFLINE_STORE).put({ id, blob, title, artist, savedAt: Date.now() });
    } catch { }
  }

  async function warmOfflineBlobCache() {
    try {
      const db = await openOfflineDb();
      if (!db) return;
      const tx = db.transaction(OFFLINE_STORE, 'readonly');
      const req = tx.objectStore(OFFLINE_STORE).getAll();
      req.onsuccess = () => {
        const rows = Array.isArray(req.result) ? req.result : [];
        const ids = [];
        for (const r of rows) {
          if (r?.id && r?.blob) {
            ids.push(r.id);
            if (!offlineBlobUrls.has(r.id)) {
              offlineBlobUrls.set(r.id, URL.createObjectURL(r.blob));
            }
          }
        }
        lsSet('dl_ids', JSON.stringify(ids));
      };
    } catch { }
  }
  warmOfflineBlobCache();

  function pickLocalAudioViaPicker(callbackId) {
    try {
      const inp = document.createElement('input');
      inp.type = 'file';
      inp.accept = 'audio/*,.mp3,.m4a,.flac,.wav,.ogg';
      inp.multiple = true;
      inp.style.display = 'none';
      (document.body || document.documentElement).appendChild(inp);
      let handled = false;
      inp.addEventListener('change', () => {
        handled = true;
        const tracks = [];
        for (let i = 0; i < (inp.files?.length || 0); i++) {
          const f = inp.files[i];
          const base = String(f.name || `Track ${i + 1}`).replace(/\.[^/.]+$/, '');
          const parts = base.split(' - ');
          tracks.push({
            id: `loc_ext_${Date.now()}_${i}`,
            title: parts.length > 1 ? parts.slice(1).join(' - ').trim() : base,
            artist: parts.length > 1 ? parts[0].trim() : 'Local Audio',
            album: 'Device File',
            dur: 0,
            src: URL.createObjectURL(f),
          });
        }
        inp.remove();
        window.__mpOnLocalScanDone?.(callbackId, JSON.stringify({ ok: tracks.length > 0, tracks }));
      });
      setTimeout(() => {
        if (!handled) {
          inp.remove();
          window.__mpOnLocalScanDone?.(callbackId, JSON.stringify({ ok: false, tracks: [] }));
        }
      }, 60000);
      inp.click();
    } catch {
      window.__mpOnLocalScanDone?.(callbackId, JSON.stringify({ ok: false, tracks: [] }));
    }
  }

  window.AndroidMedia = {
    notifyUiReady() { },

    getAppBrandingJson() {
      return JSON.stringify(brandCache);
    },

    setAppBranding(appName, logoId) {
      brandCache.appName = appName === 'lucent' ? 'lucent' : 'spotify';
      brandCache.logoId = logoId === 'lucent' ? 'lucent' : 'spotify';
      lsSet('brand', JSON.stringify(brandCache));
      callBackground({ type: 'EXT_SAVE_STATE', patch: { mp_ext_brand_v1: brandCache } });
    },

    saveResumeStateJson(jsonStr) {
      lsSet('resume', jsonStr);
      callBackground({ type: 'EXT_SAVE_STATE', patch: { mp_ext_resume_v1: jsonStr } });
    },

    loadResumeStateJson() {
      return lsGet('resume', '');
    },

    saveStatsJson(jsonStr) {
      lsSet('stats', jsonStr);
      callBackground({ type: 'EXT_SAVE_STATE', patch: { mp_ext_stats_v1: jsonStr } });
    },

    loadStatsJson() {
      return lsGet('stats', '');
    },

    getDownloadedTrackIds() {
      return lsGet('dl_ids', '[]');
    },

    getOfflineAudioUri(trackId) {
      return offlineBlobUrls.get(trackId) || '';
    },

    pruneOfflineCache(maxCount) {
      const limit = Math.max(5, Math.min(300, Number(maxCount) || 50));
      openOfflineDb().then((db) => {
        if (!db) return;
        const tx = db.transaction(OFFLINE_STORE, 'readwrite');
        const store = tx.objectStore(OFFLINE_STORE);
        const req = store.getAll();
        req.onsuccess = () => {
          const rows = Array.isArray(req.result) ? req.result : [];
          if (rows.length <= limit) return;
          rows.sort((a, b) => (a.savedAt || 0) - (b.savedAt || 0));
          const toDelete = rows.slice(0, rows.length - limit);
          for (const d of toDelete) {
            store.delete(d.id);
            const url = offlineBlobUrls.get(d.id);
            if (url) {
              try { URL.revokeObjectURL(url); } catch { }
              offlineBlobUrls.delete(d.id);
            }
          }
          const kept = rows.slice(rows.length - limit).map((r) => r.id);
          lsSet('dl_ids', JSON.stringify(kept));
        };
      });
      return 0;
    },

    async downloadAudioTrack(audioUrl, trackId, title, artist, callbackId) {
      const res = await callBackground({
        type: 'EXT_DOWNLOAD_AUDIO',
        audioUrl,
        trackId,
        title,
        artist,
      }, 25000);

      if (res && res.ok && res.dataUrl) {
        try {
          const blobResp = await fetch(res.dataUrl);
          const blob = await blobResp.blob();
          await saveOfflineBlob(res.trackId || trackId, blob, title, artist);
        } catch { }
      }
      window.__mpOnDownloadDone?.(callbackId, JSON.stringify(res || { ok: false }));
    },

    async fetchLyricsFromProvider(provider, title, artist, callbackId) {
      const res = await callBackground({
        type: 'EXT_FETCH_LYRICS',
        provider,
        title,
        artist,
      }, 8000);
      window.__mpOnLyricsResult?.(callbackId, JSON.stringify(res || { ok: false, candidates: [] }));
    },

    async fetchMusicVideoFromFreeSources(title, artist) {
      return await callBackground({
        type: 'EXT_FETCH_MUSIC_VIDEO',
        title,
        artist,
      }, 7000);
    },

    scanLocalAudioFiles(callbackId) {
      pickLocalAudioViaPicker(callbackId);
    },

    extractArtHue(coverUrl, callbackId) {
      try {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          try {
            const c = document.createElement('canvas');
            c.width = 16;
            c.height = 16;
            const ctx = c.getContext('2d');
            ctx.drawImage(img, 0, 0, 16, 16);
            const data = ctx.getImageData(0, 0, 16, 16).data;
            let r = 0, g = 0, b = 0, cnt = 0;
            for (let i = 0; i < data.length; i += 4) {
              if (data[i + 3] < 128) continue;
              r += data[i]; g += data[i + 1]; b += data[i + 2]; cnt++;
            }
            if (!cnt) { window.__mpOnArtHue?.(callbackId, 210); return; }
            r /= cnt; g /= cnt; b /= cnt;
            const rn = r / 255, gn = g / 255, bn = b / 255;
            const max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn);
            let h = 0;
            if (max !== min) {
              const d = max - min;
              if (max === rn) h = ((gn - bn) / d + (gn < bn ? 6 : 0)) / 6;
              else if (max === gn) h = ((bn - rn) / d + 2) / 6;
              else h = ((rn - gn) / d + 4) / 6;
            }
            window.__mpOnArtHue?.(callbackId, Math.round(h * 360));
          } catch {
            window.__mpOnArtHue?.(callbackId, 210);
          }
        };
        img.onerror = () => window.__mpOnArtHue?.(callbackId, 210);
        img.src = coverUrl;
      } catch {
        window.__mpOnArtHue?.(callbackId, 210);
      }
    },

    getMusicAlarmJson() {
      return lsGet('alarm', JSON.stringify({ hour: 7, minute: 30, enabled: false }));
    },

    setMusicAlarm(hour, minute, enabled) {
      const obj = {
        hour: Math.max(0, Math.min(23, Number(hour) || 7)),
        minute: Math.max(0, Math.min(59, Number(minute) || 30)),
        enabled: Boolean(enabled),
      };
      const json = JSON.stringify(obj);
      lsSet('alarm', json);
      callBackground({ type: 'EXT_SET_ALARM', ...obj });
      return json;
    },

    shareSong(title, artist, url) {
      const text = `${title || 'Track'} — ${artist || 'Spotify'}${url ? '\n' + url : ''}`;
      if (navigator.share) {
        navigator.share({ title: title || 'Spotify', text, url: url || undefined }).catch(() => { });
        return;
      }
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(text).catch(() => { });
      }
    },

    shareImageDataUrl(dataUrl, caption) {
      if (!dataUrl) return;
      const safeName = `Lucent/${(String(caption || 'lyric-card').replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 40) || 'lyric-card')}.png`;
      callBackground({ type: 'EXT_DOWNLOAD_DATA_URL', dataUrl, filename: safeName });
    },

    updateTrack() { },
    updateTrackWithArt() { },
    updateWidgetLyric() { },
    setThemeLight() { },
    setHardwareControls() { },
    openSystemEqualizer() { return false; },
    consumePendingDeepLink() { return ''; },
    haptic() { },

    onExtStateChanged(jsonStr) {
      try {
        const st = JSON.parse(jsonStr || '{}');
        window.postMessage({ channel: CHANNEL, from: 'main', type: 'EXT_UI_STATE_SYNC', state: st }, window.location.origin);
      } catch { }
    },

    signOut() {
      ['resume', 'stats', 'dl_ids', 'brand'].forEach((k) => {
        try { window.localStorage.removeItem(LS_PREFIX + k); } catch { }
      });
      callBackground({
        type: 'EXT_SAVE_STATE',
        patch: { mp_ext_resume_v1: '', mp_ext_stats_v1: '', mp_ext_dl_ids_v1: [] },
      });
      window.location.href = 'https://accounts.spotify.com/logout';
    },
  };

  window.addEventListener('message', (ev) => {
    if (ev.source !== window) return;
    const msg = ev.data;
    if (!msg || msg.channel !== CHANNEL || msg.from !== 'isolated') return;

    if (msg.type === 'EXT_INIT_STATE') {
      if (msg.icons) {
        brandCache.spotifyLogoUrl = msg.icons.spotifyLogoUrl || brandCache.spotifyLogoUrl;
        brandCache.lucentLogoUrl = msg.icons.lucentLogoUrl || brandCache.lucentLogoUrl;
      }
      if (msg.data?.mp_ext_brand_v1) {
        Object.assign(brandCache, msg.data.mp_ext_brand_v1);
        lsSet('brand', JSON.stringify(brandCache));
      }
      if (typeof msg.data?.mp_ext_resume_v1 === 'string' && !lsGet('resume')) {
        lsSet('resume', msg.data.mp_ext_resume_v1);
      }
      if (typeof msg.data?.mp_ext_stats_v1 === 'string' && !lsGet('stats')) {
        lsSet('stats', msg.data.mp_ext_stats_v1);
      }
      if (msg.data?.mp_ext_alarm_v1) {
        lsSet('alarm', JSON.stringify(msg.data.mp_ext_alarm_v1));
      }
      const st = msg.data?.mp_ext_state_v1;
      if (window.__mpExt) {
        if (msg.icons && typeof window.__mpExt.setBrandingUrls === 'function') {
          window.__mpExt.setBrandingUrls(msg.icons.spotifyLogoUrl, msg.icons.lucentLogoUrl);
        }
        if (st?.uiMode) window.__mpExt.setUiMode(st.uiMode);
        if (st && typeof st.adBlock === 'boolean') window.__mpExt.command('toggleAdBlock', { enabled: st.adBlock });
        if (st?.theme && window.__mpExt.getState().theme !== st.theme) {
          window.__mpExt.command('toggleTheme', { theme: st.theme });
        }
        if (st && typeof st.amoled === 'boolean' && window.__mpExt.getState().amoled !== st.amoled) {
          window.__mpExt.command('toggleAmoled');
        }
      }
      return;
    }

    if (msg.type === 'EXT_RPC_RES' && msg.rpcId && rpcPending.has(msg.rpcId)) {
      const resolve = rpcPending.get(msg.rpcId);
      rpcPending.delete(msg.rpcId);
      resolve(msg.response);
      return;
    }

    if (msg.type === 'EXT_CMD') {
      let nextState = null;
      if (window.__mpExt) {
        nextState = msg.cmd === 'getState'
          ? window.__mpExt.getState()
          : window.__mpExt.command(msg.cmd, msg.payload);
      }
      window.postMessage({
        channel: CHANNEL,
        from: 'main',
        type: 'EXT_CMD_RES',
        cmdId: msg.cmdId,
        state: nextState,
      }, window.location.origin);
    }
  });
})();
