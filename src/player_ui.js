// Music Player UI & Spotify Web Integration (v2.0.0)
// Runs at document-start inside open.spotify.com WebView / Userscript environment.
(function () {
  'use strict';

  try {
    if (window.self !== window.top) return;
    if (window.location && window.location.hostname && window.location.hostname !== 'open.spotify.com') {
      return;
    }
  } catch {
    return;
  }

  const pageWin = typeof unsafeWindow !== 'undefined' && unsafeWindow ? unsafeWindow : window;

  try {
    if (pageWin.__mpPlayerUiLoaded) return;
    pageWin.__mpPlayerUiLoaded = true;
  } catch {
    return;
  }

  /* ================== DOCUMENT-START PASSIVE HOOKS ================== */
  const AUTH = {
    accessToken: null,
    clientToken: null,
    clientId: null,
    appVersion: '1.3.6.1874.g61b9bcdb1ef2',
    deviceId: null,
    username: null,
    displayName: null,
    pfpUrl: null,
    country: null,
    isAnonymous: null,
    product: null,
  };

  // Persisted GraphQL operations synced from open.spotify.com bundles (Myspoti GqlOps)
  const GQL_OPS = {
    home: '5fb7da7a03ee2776c0670856609cb85a189a3cecc36cc160b91cde79063b9cf1',
    libraryV3: '390c78e5b951029bad359785e69b07b536a509c581cbcd0aded5e5067f187455',
    fetchLibraryTracks: '087278b20b743578a6262c2b0b4bcd20d879c503cc359a2285baf083ef944240',
    fetchPlaylist: '21ea11a6ac75a5f3e01fd365d29c18e0a4a8b7dc09f89bbb5d73910190c6acaf',
    fetchPlaylistContents: '21ea11a6ac75a5f3e01fd365d29c18e0a4a8b7dc09f89bbb5d73910190c6acaf',
    fetchPlaylistMetadata: '21ea11a6ac75a5f3e01fd365d29c18e0a4a8b7dc09f89bbb5d73910190c6acaf',
    addToLibrary: '896ebcb47815681340860d121cb5d494e157e2a78d3950385cd54e0393c67148',
    removeFromLibrary: '896ebcb47815681340860d121cb5d494e157e2a78d3950385cd54e0393c67148',
    addToPlaylist: 'b907ad6b088d5bf7680fa81198996d58398c2d55dfcdf59fcc959e0be98a418a',
    removeFromPlaylist: 'b907ad6b088d5bf7680fa81198996d58398c2d55dfcdf59fcc959e0be98a418a',
    moveItemsInPlaylist: 'b907ad6b088d5bf7680fa81198996d58398c2d55dfcdf59fcc959e0be98a418a',
    pinLibraryItem: '896ebcb47815681340860d121cb5d494e157e2a78d3950385cd54e0393c67148',
    unpinLibraryItem: '896ebcb47815681340860d121cb5d494e157e2a78d3950385cd54e0393c67148',
    queryArtistOverview: '9f8134ef565e78621f1e1793555bd6633c5ac144ae0f89604ed3ae3f80b3c8e6',
    queryArtistDiscographyAll: '5e07d323febb57b4a56a42abbf781490e58764aa45feb6e3dc0591564fc56599',
    queryArtistRelated: '3d031d6cb22a2aa7c8d203d49b49df731f58b1e2799cc38d9876d58771aa66f3',
    queryArtistAppearsOn: '9a4bb7a20d6720fe52d7b47bc001cfa91940ddf5e7113761460b4a288d18a4c1',
    getAlbum: '11c9cad9cb24c4f9e25ef9456f68621cfd6006a90f679e729c1d2f2fd70dfe16',
    getTrack: 'a8ef9e9f02b836feb0da3003c31dbb30decc6f4b473ef89ca88c882386d668de',
    searchDesktop: 'eef7cc54888d91bdd6802623477873caa3948ae173a0c34fd86827b267e94c03',
    searchTopResultsList: 'dd78eaff943eba629ed70ee25517b9cea0dcaa41193e2592ae2727660b21892c',
    searchTracks: 'b02683192a98dde7966b5e6655a79eeb62713eab703eda9902c932818dd52751',
    searchArtists: '7bf95d754fdbe32c8b161fbbe54d1ae50974900df4dce4c8f1afcbcad153224d',
    searchAlbums: '202cb3305e31e5a0767ba7925f28bd728cf8f8b0217e6da43909056071cd70e9',
    searchPlaylists: 'd520014e748f9ea44f7707d8df1819867ac1205e8b7f3e28f22fe5fc858921b1',
    profileAttributes: '08ffb4730af3746e04a8301396f20875dbbce10c75243803091a9274eacc8ac0',
    accountAttributes: 'd48062d0df0a256ff78ed9e232b83d238dcd710b371efd304b0e178b62595582',
    userTopContent: '61b7353d3625780022dbc63d459eb64cd609e7e5e2a820f9160d65030efe2e15',
    queryWhatsNewFeed: 'd889c8c936ab192af8ced595427f5ba2acdf63478fdc0a181c8d477f8322630e',
    recentSearches: 'ece96d7b82c820fb9938dd1df50dee3e53737d808c3883e3d01c467c423601b0',
    removeRecentSearches: 'ece96d7b82c820fb9938dd1df50dee3e53737d808c3883e3d01c467c423601b0',
    browseAll: 'dbd8b55e09a58afc52eab438bc228ba28fd72ac2f2148c6c26354980e4579001',
    browsePage: 'f5c4e6d668f5716464a231c1cc8b22c1cbf6ad68b09929fd7de813a30581298b',
    fetchEntitiesForRecentlyPlayed: 'cf5d2e94ffd82788470788ae1f6090cc3e9e774fb8fd383580634c6e6f50f7be',
    queryTrackCreditsGroupedModal: 'f135fb9be58a72d041ab5d214d817021a272405d883860468e2627afb01a3ca9',
    smartShuffle: '3384085be84fbf2f855b024f99bc06cded1c0fd71af3a8fb8abb84e9656faba2',
  };
  let gqlOpsRefreshedForBuild = '';

  const SP_MEDIA = {
    handlers: Object.create(null),
    metadata: null,
    liveMeta: null,
    liveMetaTs: 0,
    playbackState: 'none',
    position: 0,
    duration: 0,
    playbackRate: 1,
    audioEl: null,
    lastConnectState: null,
    lastConnectTs: 0,
    lastConnectPosMs: 0,
    spclientOrigin: 'https://gae2-spclient.spotify.com',
    adActive: false,
    adActiveSince: 0,
    intendedPlayTs: 0,
    explicitPauseTs: 0,
    trackZeroUri: '',
    trackZeroSinceTs: 0,
    stallRecoveryCount: 0,
    lastStallRecoveryTs: 0,
    lastReportedTrackKey: '',
    lastReportedPos: 0,
    trackSwitchTs: 0,
    userSeekTs: 0,
    mediaEls: new Set(),
    streamerPlayer: null,
  };

  function isCanvasVideoEl(el) {
    if (!el || String(el.tagName || '').toUpperCase() !== 'VIDEO') return false;
    try {
      const src = String(el.currentSrc || el.src || '').toLowerCase();
      if (src.includes('canvaz') || src.includes('canv')) return true;
      if ((el.videoWidth && el.videoWidth > 0) || (el.videoHeight && el.videoHeight > 0)) return true;
      if (el.loop) return true;
      if (el.closest && el.closest('[data-testid*="canvas" i], [class*="canvas" i], [class*="Canvas"]')) return true;
      if (isFinite(el.duration) && el.duration > 0 && el.duration < 15 && el.muted) return true;
    } catch { }
    return false;
  }

  function isUsableSpotifyAudioEl(el, trackDurSec = 0) {
    if (!el || (el.dataset && el.dataset.mpLocal === '1')) return false;
    if (isCanvasVideoEl(el)) return false;
    const dur = Number(el.duration);
    if (isFinite(dur) && dur > 0) {
      if (dur < 25) return false;
      if (trackDurSec > 25 && Math.abs(dur - trackDurSec) > 18) return false;
    }
    return true;
  }

  function isSpotifyAdData(info) {
    if (!info || typeof info !== 'object') return false;
    const uri = String(info.uri || info.track?.uri || '').trim().toLowerCase();
    if (uri.startsWith('spotify:ad:') || uri.startsWith('spotify:interruption:') || uri.includes(':ad:')) return true;
    const tr = info.track || null;
    const meta = info.meta || tr?.metadata || {};
    const tType = String(tr?.type || tr?.media_type || tr?.track_type || tr?.provider || '').toLowerCase();
    if (
      tType === 'ad' ||
      tType === 'interruption' ||
      meta.is_advertisement === 'true' ||
      Boolean(meta.ad_id) ||
      Boolean(meta.click_url)
    ) {
      return true;
    }
    const title = String(info.title || meta.title || tr?.name || '').trim();
    if (/^advertisement$/i.test(title) || /^sponsored$/i.test(title)) return true;
    return false;
  }

  function muteSpotifyMediaForAd(mute) {
    const toggleNode = (node) => {
      if (!node || (node.dataset && node.dataset.mpLocal === '1')) return;
      try {
        if (mute) {
          if (node.dataset && node.dataset.mpAdMuted !== '1') {
            node.dataset.mpAdMuted = '1';
            node.dataset.mpPrevMuted = node.muted ? '1' : '0';
            node.dataset.mpPrevVol = String(typeof node.volume === 'number' ? node.volume : 1);
          }
          node.muted = true;
          try { node.volume = 0; } catch { }
        } else if (node.dataset && node.dataset.mpAdMuted === '1') {
          const prevMuted = node.dataset.mpPrevMuted === '1';
          const prevVol = parseFloat(node.dataset.mpPrevVol || '1');
          delete node.dataset.mpAdMuted;
          delete node.dataset.mpPrevMuted;
          delete node.dataset.mpPrevVol;
          node.muted = prevMuted;
          const isWiredMaster = Boolean(typeof masterGainNode !== 'undefined' && masterGainNode && typeof wiredMediaMap !== 'undefined' && wiredMediaMap.get(node));
          if (isWiredMaster) {
            try { node.volume = 1; } catch { }
          } else if (isFinite(prevVol) && prevVol >= 0 && prevVol <= 1) {
            try { node.volume = prevVol; } catch { }
          }
          try { node.playbackRate = S.speed || 1; } catch { }
        }
      } catch { }
    };
    try {
      document.querySelectorAll('audio, video').forEach(toggleNode);
      if (SP_MEDIA.audioEl) toggleNode(SP_MEDIA.audioEl);
      if (SP_MEDIA.streamerPlayer?._player) toggleNode(SP_MEDIA.streamerPlayer._player);
      if (SP_MEDIA.mediaEls && SP_MEDIA.mediaEls.size) {
        for (const mEl of SP_MEDIA.mediaEls) toggleNode(mEl);
      }
      if (typeof masterGainNode !== 'undefined' && masterGainNode) {
        try {
          masterGainNode.gain.value = mute ? 0 : Math.max(0, Math.min(1, Number(PR.vol ?? 1)));
        } catch { }
      }
      if (SP_MEDIA.streamerPlayer && typeof SP_MEDIA.streamerPlayer._setAudioGain === 'function') {
        const isWiredSp = Boolean(typeof masterGainNode !== 'undefined' && masterGainNode && typeof wiredMediaMap !== 'undefined' && SP_MEDIA.streamerPlayer._player && wiredMediaMap.get(SP_MEDIA.streamerPlayer._player));
        try { SP_MEDIA.streamerPlayer._setAudioGain(mute ? 0 : (isWiredSp ? 1 : Math.max(0, Math.min(1, Number(PR.vol ?? 1))))); } catch { }
      }
    } catch { }
  }

  let notifyPlaybackCb = null;
  let playbackNotifyScheduled = false;
  function schedulePlaybackSync() {
    if (!notifyPlaybackCb || playbackNotifyScheduled) return;
    playbackNotifyScheduled = true;
    Promise.resolve().then(() => {
      playbackNotifyScheduled = false;
      try { notifyPlaybackCb(); } catch { }
    });
  }

  const nativeFetch =
    typeof pageWin.fetch === 'function'
      ? pageWin.fetch
      : typeof window.fetch === 'function'
        ? window.fetch
        : null;

  function isSpotifyApiHost(urlStr) {
    try {
      const u = new URL(urlStr, pageWin.location.origin);
      return u.hostname === 'spotify.com' || u.hostname.endsWith('.spotify.com');
    } catch {
      return false;
    }
  }

  function isSpotifyAdAudioUrl(urlStr) {
    if (!urlStr || typeof urlStr !== 'string') return false;
    const lower = urlStr.toLowerCase();
    if (lower.startsWith('https://open.spotify.com/__local_audio/')) return false;
    if (/^https?:\/\/(?:[a-z0-9-]+\.)?adstudio-assets\.scdn\.co\//i.test(lower)) return true;
    if (/^https?:\/\/(?:ads-fa)\.(?:spotify\.com|scdn\.co)\//i.test(lower)) return true;
    return /^https?:\/\/(?:audio-fa|audio-ak|video-fa)[a-z0-9.-]*\.(?:spotify\.com|scdn\.co)\/ad/i.test(lower);
  }

  function stripAdFormatsFromDeviceReg(bodyStr) {
    if (!bodyStr || typeof bodyStr !== 'string') return bodyStr;
    try {
      const root = JSON.parse(bodyStr);
      const formats = root?.device?.capabilities?.manifest_formats;
      if (!Array.isArray(formats)) return bodyStr;
      const adFormats = new Set(['manifest_urls_audio_ad', 'file_urls_mp3']);
      const kept = formats.filter((f) => !adFormats.has(f));
      if (kept.length === formats.length) return bodyStr;
      root.device.capabilities.manifest_formats = kept;
      return JSON.stringify(root);
    } catch {
      return bodyStr;
    }
  }

  function isSpotifyAdRequestUrl(urlStr) {
    if (!urlStr || typeof urlStr !== 'string') return false;
    const lower = urlStr.toLowerCase();
    if (lower.startsWith('https://open.spotify.com/__local_audio/')) return false;
    if (lower.includes('accounts.spotify.com') || lower.includes('recaptcha') || lower.includes('/license') || lower.includes('widevine') || lower.includes('/storage-resolve/') || lower.includes('/track-playback/')) return false;
    if (isSpotifyAdAudioUrl(lower)) return true;
    if (/^https?:\/\/(?:[a-z0-9-]+-spclient\.spotify\.com|spclient\.wg\.spotify\.com)\/(?:ads|ad-logic|ads-[a-z0-9-]+|sponsorship[a-z0-9-]*|ad-play)(?:\/|\?|$)/i.test(lower)) {
      return true;
    }
    if (/^https?:\/\/(?:adeventmetrics|adeventtracker|ads|ads-fa|pixel|log2)[a-z0-9.-]*\.(?:spotify\.com|scdn\.co)\//i.test(lower)) {
      return true;
    }
    return /(?:doubleclick\.net|googlesyndication\.com|googleadservices\.com|moatads\.com|2mdn\.net|amazon-adsystem\.com|scorecardresearch\.com|demdex\.net|adnxs\.com|pubmatic\.com|rubiconproject\.com)/i.test(lower);
  }

  function isBlockedPathfinderSectionType(typename) {
    if (!typename) return false;
    const t = String(typename);
    if (
      t === 'HomeNativeAdsSectionData' ||
      t === 'HomePromotionSectionData' ||
      t === 'HomeSpotlightSectionData'
    ) return true;
    return /Ads|Promo|Spotlight|Sponsored/i.test(t);
  }

  function filterPathfinderAdPayload(data) {
    let changed = false;
    if (!data || typeof data !== 'object') return { data, changed };
    const filterList = (arr) => {
      if (!Array.isArray(arr)) return arr;
      const out = arr.filter((sec) => {
        const tn = sec?.__typename || sec?.data?.__typename || '';
        return !isBlockedPathfinderSectionType(tn);
      });
      if (out.length !== arr.length) changed = true;
      return out;
    };
    if (Array.isArray(data?.data?.home?.sectionContainer?.sections?.items)) {
      data.data.home.sectionContainer.sections.items = filterList(data.data.home.sectionContainer.sections.items);
    }
    if (Array.isArray(data?.home?.sections)) {
      data.home.sections = filterList(data.home.sections);
    }
    if (Array.isArray(data?.home?.sectionContainer?.sections?.items)) {
      data.home.sectionContainer.sections.items = filterList(data.home.sectionContainer.sections.items);
    }
    return { data, changed };
  }

  function inspectHeaders(headersLike) {
    if (!headersLike) return false;
    let changed = false;
    try {
      if (typeof headersLike.get === 'function') {
        const a = headersLike.get('authorization');
        const c = headersLike.get('client-token');
        if (a && /^Bearer\s+/i.test(a)) {
          const tok = a.replace(/^Bearer\s+/i, '').trim();
          if (tok && tok !== AUTH.accessToken) { AUTH.accessToken = tok; changed = true; }
        }
        if (c) {
          const ct = String(c).trim();
          if (ct && ct !== AUTH.clientToken) { AUTH.clientToken = ct; changed = true; }
        }
        return changed;
      }
      if (Array.isArray(headersLike)) {
        for (const pair of headersLike) {
          if (!pair || pair.length < 2) continue;
          const k = String(pair[0]).toLowerCase();
          if (k === 'authorization' && /^Bearer\s+/i.test(pair[1])) {
            const tok = String(pair[1]).replace(/^Bearer\s+/i, '').trim();
            if (tok && tok !== AUTH.accessToken) { AUTH.accessToken = tok; changed = true; }
          } else if (k === 'client-token') {
            const ct = String(pair[1]).trim();
            if (ct && ct !== AUTH.clientToken) { AUTH.clientToken = ct; changed = true; }
          }
        }
        return changed;
      }
      if (typeof headersLike === 'object') {
        for (const k of Object.keys(headersLike)) {
          const v = headersLike[k];
          const kl = k.toLowerCase();
          if (kl === 'authorization' && typeof v === 'string' && /^Bearer\s+/i.test(v)) {
            const tok = v.replace(/^Bearer\s+/i, '').trim();
            if (tok && tok !== AUTH.accessToken) { AUTH.accessToken = tok; changed = true; }
          } else if (kl === 'client-token' && typeof v === 'string') {
            const ct = v.trim();
            if (ct && ct !== AUTH.clientToken) { AUTH.clientToken = ct; changed = true; }
          }
        }
      }
    } catch { }
    return changed;
  }

  function sniffDeviceIdFromUrl(urlStr) {
    try {
      const s = String(urlStr);
      const hm = s.match(/^(https:\/\/(?:[a-z0-9-]+-spclient\.spotify\.com|spclient\.wg\.spotify\.com))\//i);
      if (hm && hm[1] && !hm[1].includes('spclient.wg.spotify.com')) {
        SP_MEDIA.spclientOrigin = hm[1];
      }
      const m = s.match(/\/devices\/(?:hobs_)?([a-zA-Z0-9_-]{8,})/);
      if (m && m[1] && !s.includes('/devices/hobs_')) AUTH.deviceId = m[1];
    } catch { }
  }

  let credsSyncScheduled = false;
  let onCredsReadyCb = null;
  function notifyCredentialsUpdated() {
    if (!onCredsReadyCb || credsSyncScheduled) return;
    credsSyncScheduled = true;
    Promise.resolve().then(() => {
      credsSyncScheduled = false;
      try { onCredsReadyCb(); } catch { }
    });
  }

  function installPassiveHooks() {
    try {
      if (pageWin.__mpPassiveHooks) return;
      pageWin.__mpPassiveHooks = true;
    } catch { }
    if (nativeFetch) {
      try {
        const mpProxyPending = new Map();
        let mpProxySeq = 1;
        pageWin.__mpProxyResolve = (reqId, payload) => {
          const cb = mpProxyPending.get(reqId);
          if (!cb) return;
          mpProxyPending.delete(reqId);
          cb(payload);
        };
        const collectProxyHeaders = (input, init) => {
          const out = {};
          const append = (src) => {
            if (!src) return;
            try {
              if (typeof src.forEach === 'function') {
                src.forEach((v, k) => { if (k && v != null) out[String(k)] = String(v); });
              } else if (Array.isArray(src)) {
                for (const pair of src) {
                  if (pair && pair.length >= 2) out[String(pair[0])] = String(pair[1]);
                }
              } else if (typeof src === 'object') {
                for (const [k, v] of Object.entries(src)) {
                  if (k && v != null) out[String(k)] = String(v);
                }
              }
            } catch { }
          };
          if (input && typeof input === 'object' && input.headers) append(input.headers);
          if (init && init.headers) append(init.headers);
          return out;
        };
        const proxyFetchViaNative = async (reqUrl, input, init) => {
          let method = 'GET';
          if (init && init.method) method = String(init.method).toUpperCase();
          else if (input && typeof input === 'object' && input.method) method = String(input.method).toUpperCase();
          const hdrs = collectProxyHeaders(input, init);
          let bodyStr = null;
          if (init && init.body !== undefined && init.body !== null) {
            if (typeof init.body === 'string') bodyStr = init.body;
            else if (typeof ArrayBuffer !== 'undefined' && (init.body instanceof ArrayBuffer || ArrayBuffer.isView(init.body))) {
              bodyStr = new TextDecoder().decode(init.body);
            } else {
              bodyStr = String(init.body);
            }
          } else if (typeof Request !== 'undefined' && input instanceof Request && method !== 'GET' && method !== 'HEAD') {
            try { bodyStr = await input.clone().text(); } catch { bodyStr = null; }
          }
          if (
            bodyStr &&
            PR.adBlock !== false &&
            method === 'POST' &&
            String(reqUrl).split('?')[0].endsWith('/track-playback/v1/devices')
          ) {
            bodyStr = stripAdFormatsFromDeviceReg(bodyStr);
          }
          const reqId = 'px_' + (mpProxySeq++) + '_' + Date.now();
          const payload = await new Promise((resolve) => {
            const timer = setTimeout(() => {
              if (mpProxyPending.has(reqId)) {
                mpProxyPending.delete(reqId);
                resolve({ error: 'proxyFetch timeout' });
              }
            }, 25000);
            mpProxyPending.set(reqId, (res) => {
              clearTimeout(timer);
              resolve(res || { error: 'empty proxy response' });
            });
            try {
              pageWin.AndroidMedia.proxyFetch(reqId, method, reqUrl, JSON.stringify(hdrs), bodyStr);
            } catch (err) {
              clearTimeout(timer);
              mpProxyPending.delete(reqId);
              resolve({ error: String(err && err.message || err) });
            }
          });
          if (payload && payload.error) {
            return nativeFetch.apply(pageWin, [input, init]);
          }
          const status = Number(payload.status || 200);
          const respHeaders = new Headers();
          if (payload.headers && typeof payload.headers === 'object') {
            for (const [hk, hv] of Object.entries(payload.headers)) {
              try {
                if (hk && hv != null && !/^(transfer-encoding|content-encoding|content-length|connection)$/i.test(hk)) {
                  respHeaders.set(hk, String(hv));
                }
              } catch { }
            }
          }
          if (reqUrl.includes('/connect-state/v1/') && typeof payload.body === 'string' && payload.body.startsWith('{')) {
            try {
              const data = JSON.parse(payload.body);
              const ps = data && (data.player_state || data.playerState || data.player?.player_state || (data.active_device_id && data));
              if (ps && ps.track) {
                if (PR.adBlock !== false && isSpotifyAdData({ uri: ps.track?.uri, track: ps.track, meta: ps.track?.metadata })) {
                  handleSpotifyAudioAds(true, ps.track?.uri || '');
                } else {
                  SP_MEDIA.lastConnectState = ps;
                  SP_MEDIA.lastConnectTs = Date.now();
                }
                schedulePlaybackSync();
              }
            } catch { }
          }
          const nullBodyStatus = status === 204 || status === 205 || status === 304;
          return new Response(nullBodyStatus ? null : (payload.body ?? ''), {
            status,
            statusText: String(payload.statusText || ''),
            headers: respHeaders
          });
        };
        const wrappedFetch = function patchedFetch(input, init) {
          let reqUrl = '';
          let hdrChanged = false;
          try {
            reqUrl = typeof input === 'string' ? input : (input && (input.url || input.href)) || '';
            if (isSpotifyApiHost(reqUrl)) {
              if (input && typeof input === 'object' && input.headers) hdrChanged = inspectHeaders(input.headers) || hdrChanged;
              if (init && init.headers) hdrChanged = inspectHeaders(init.headers) || hdrChanged;
              sniffDeviceIdFromUrl(reqUrl);
              if (hdrChanged && AUTH.accessToken) notifyCredentialsUpdated();
            }
          } catch { }
          if (PR.adBlock !== false && isSpotifyAdAudioUrl(reqUrl)) {
            return Promise.reject(new TypeError('Blocked ad audio'));
          }
          if (PR.adBlock !== false && isSpotifyAdRequestUrl(reqUrl)) {
            return Promise.resolve(
              typeof Response === 'function'
                ? new Response('{"ads":[],"ad_slots":[],"slots":[],"enabled":false}', {
                    status: 200,
                    statusText: 'OK',
                    headers: { 'content-type': 'application/json' },
                  })
                : { ok: true, status: 200, json: async () => ({ ads: [], ad_slots: [], slots: [], enabled: false }), text: async () => '{}' }
            );
          }
          if (reqUrl && pageWin.AndroidMedia && typeof pageWin.AndroidMedia.proxyFetch === 'function' &&
              /^https:\/\/[a-z0-9-]+(?:\.[a-z0-9-]+)*\.spotify\.com\/(?:connect-state|track-playback)\/v1\//i.test(reqUrl)) {
            return proxyFetchViaNative(reqUrl, input, init);
          }
          const p = nativeFetch.apply(pageWin, arguments);
          try {
            if ((reqUrl.includes('/api/token') || reqUrl.includes('/get_access_token')) && p && typeof p.then === 'function') {
              p.then((res) => {
                if (res && res.ok && typeof res.clone === 'function') {
                  res.clone().json().then((d) => {
                    if (d && d.accessToken) AUTH.accessToken = d.accessToken;
                    if (d && typeof d.isAnonymous === 'boolean') AUTH.isAnonymous = d.isAnonymous;
                    if (AUTH.accessToken) notifyCredentialsUpdated();
                  }).catch(() => { });
                }
              }).catch(() => { });
            } else if (reqUrl.includes('clienttoken') && p && typeof p.then === 'function') {
              p.then((res) => {
                if (res && res.ok && typeof res.clone === 'function') {
                  res.clone().json().then((d) => {
                    const tok = d?.granted_token?.token;
                    if (tok) {
                      AUTH.clientToken = tok;
                      if (AUTH.accessToken) notifyCredentialsUpdated();
                    }
                  }).catch(() => { });
                }
              }).catch(() => { });
            } else if (reqUrl.includes('/connect-state/v1/') && p && typeof p.then === 'function') {
              p.then((res) => {
                if (res && res.ok && typeof res.clone === 'function') {
                  res.clone().json().then((data) => {
                    const ps = data && (data.player_state || data.playerState || (data.player?.player_state) || (data.active_device_id && data));
                    if (ps && ps.track) {
                      SP_MEDIA.lastConnectState = ps;
                      SP_MEDIA.lastConnectTs = Date.now();
                      if (PR.adBlock !== false && isSpotifyAdData({ uri: ps.track?.uri, track: ps.track, meta: ps.track?.metadata })) {
                        handleSpotifyAudioAds(true, ps.track?.uri || '');
                      }
                      schedulePlaybackSync();
                    }
                  }).catch(() => { });
                }
              }).catch(() => { });
            } else if (PR.adBlock !== false && isSpotifyAdRequestUrl(reqUrl) && typeof Response === 'function') {
              return Promise.resolve(new Response('{"ads":[],"ad_slots":[],"slots":[],"enabled":false}', {
                status: 200,
                statusText: 'OK',
                headers: { 'content-type': 'application/json' },
              }));
            } else if (PR.adBlock !== false && reqUrl.includes('/pathfinder/') && p && typeof p.then === 'function' && typeof Response === 'function') {
              return p.then((res) => {
                if (!res || !res.ok || typeof res.clone !== 'function') return res;
                return res.clone().json().then((data) => {
                  const resObj = filterPathfinderAdPayload(data);
                  if (resObj.changed) {
                    return new Response(JSON.stringify(resObj.data), {
                      status: res.status,
                      statusText: res.statusText,
                      headers: { 'content-type': 'application/json' },
                    });
                  }
                  return res;
                }).catch(() => res);
              });
            }
          } catch { }
          return p;
        };
        if (typeof exportFunction === 'function') {
          exportFunction(wrappedFetch, pageWin, { defineAs: 'fetch' });
        } else {
          pageWin.fetch = wrappedFetch;
        }
      } catch { }
    }

    try {
      const XHRProto = pageWin.XMLHttpRequest && pageWin.XMLHttpRequest.prototype;
      if (XHRProto) {
        const origOpen = XHRProto.open;
        const origSetHeader = XHRProto.setRequestHeader;
        const origSend = XHRProto.send;
        const openWrap = function patchedOpen(method, url) {
          try {
            this._mpUrl = typeof url === 'string' ? url : '';
            sniffDeviceIdFromUrl(this._mpUrl);
          } catch { }
          return origOpen.apply(this, arguments);
        };
        const hdrWrap = function patchedSetHeader(name, value) {
          try {
            if (this._mpUrl && isSpotifyApiHost(this._mpUrl) && typeof name === 'string') {
              const kl = name.toLowerCase();
              if (kl === 'authorization' && typeof value === 'string' && /^Bearer\s+/i.test(value)) {
                const tok = value.replace(/^Bearer\s+/i, '').trim();
                if (tok && tok !== AUTH.accessToken) {
                  AUTH.accessToken = tok;
                  notifyCredentialsUpdated();
                }
              } else if (kl === 'client-token' && typeof value === 'string') {
                const ct = value.trim();
                if (ct && ct !== AUTH.clientToken) {
                  AUTH.clientToken = ct;
                  if (AUTH.accessToken) notifyCredentialsUpdated();
                }
              }
            }
          } catch { }
          return origSetHeader.apply(this, arguments);
        };
        const sendWrap = origSend ? function patchedSend() {
          try {
            const u = String(this._mpUrl || '');
            if (PR.adBlock !== false && u.includes('/pathfinder/') && typeof this.addEventListener === 'function') {
              this.addEventListener('readystatechange', () => {
                try {
                  if (this.readyState === 4 && this.status >= 200 && this.status < 300 && typeof this.responseText === 'string' && this.responseText) {
                    const parsed = JSON.parse(this.responseText);
                    const filtered = filterPathfinderAdPayload(parsed);
                    if (filtered.changed) {
                      const jsonStr = JSON.stringify(filtered.data);
                      Object.defineProperty(this, 'responseText', { configurable: true, get: () => jsonStr });
                      Object.defineProperty(this, 'response', {
                        configurable: true,
                        get: () => (this.responseType === 'json' ? filtered.data : jsonStr),
                      });
                    }
                  }
                } catch { }
              });
            } else if ((u.includes('/api/token') || u.includes('clienttoken')) && typeof this.addEventListener === 'function') {
              this.addEventListener('load', () => {
                try {
                  if (this.status >= 200 && this.status < 300 && this.responseText) {
                    const d = JSON.parse(this.responseText);
                    if (d && d.accessToken) AUTH.accessToken = d.accessToken;
                    if (d && typeof d.isAnonymous === 'boolean') AUTH.isAnonymous = d.isAnonymous;
                    if (d && d.granted_token?.token) AUTH.clientToken = d.granted_token.token;
                    if (AUTH.accessToken) notifyCredentialsUpdated();
                  }
                } catch { }
              });
            }
          } catch { }
          return origSend.apply(this, arguments);
        } : null;
        if (typeof exportFunction === 'function') {
          exportFunction(openWrap, XHRProto, { defineAs: 'open' });
          exportFunction(hdrWrap, XHRProto, { defineAs: 'setRequestHeader' });
          if (sendWrap) exportFunction(sendWrap, XHRProto, { defineAs: 'send' });
        } else {
          XHRProto.open = openWrap;
          XHRProto.setRequestHeader = hdrWrap;
          if (sendWrap) XHRProto.send = sendWrap;
        }
      }
    } catch { }

    // Capture detached <audio>/<video> elements created by Desktop Web Player Harmony streamer
    try {
      const MediaProto = pageWin.HTMLMediaElement && pageWin.HTMLMediaElement.prototype;
      if (MediaProto && typeof MediaProto.play === 'function' && !MediaProto.__mpPlayHooked) {
        const origPlay = MediaProto.play;
        MediaProto.__mpPlayHooked = true;
        MediaProto.play = function patchedMediaPlay() {
          try {
            if (!this.dataset || this.dataset.mpLocal !== '1') {
              SP_MEDIA.mediaEls.add(this);
              if (SP_MEDIA.mediaEls.size > 10) {
                for (const item of SP_MEDIA.mediaEls) {
                  if (item !== this && (item.ended || item.paused)) {
                    SP_MEDIA.mediaEls.delete(item);
                    break;
                  }
                }
              }
              if (!isCanvasVideoEl(this)) {
                if (!this.__mpAdMuteBound && typeof this.addEventListener === 'function') {
                  this.__mpAdMuteBound = true;
                  const enforceAdMute = () => {
                    try {
                      if (PR.adBlock !== false && SP_MEDIA.adActive) {
                        if (!this.muted) this.muted = true;
                        if (this.volume > 0) this.volume = 0;
                      }
                    } catch { }
                  };
                  this.addEventListener('playing', enforceAdMute);
                  this.addEventListener('volumechange', enforceAdMute);
                }
                const srcStr = String(this.currentSrc || this.src || '');
                if (PR.adBlock !== false && srcStr.includes('spotify.com/ad')) {
                  this.muted = true;
                  try { this.volume = 0; } catch { }
                  try { this.src = ''; } catch { }
                  try { this.pause(); } catch { }
                  if (typeof handleSpotifyAudioAds === 'function') handleSpotifyAudioAds(true);
                  return Promise.resolve();
                }
                if (PR.adBlock !== false && SP_MEDIA.adActive) {
                  this.muted = true;
                  try { this.volume = 0; } catch { }
                } else if (
                  !SP_MEDIA.audioEl ||
                  SP_MEDIA.audioEl.paused ||
                  (isFinite(this.duration) && this.duration > 20) ||
                  String(this.tagName || '').toUpperCase() === 'AUDIO'
                ) {
                  SP_MEDIA.audioEl = this;
                }
              }
            }
          } catch { }
          return origPlay.apply(this, arguments);
        };
      }
    } catch { }

    // Polyfill MediaMetadata + hook MediaSession metadata/handlers/playbackState at document-start
    try {
      if (typeof pageWin.MediaMetadata !== 'function') {
        pageWin.MediaMetadata = function MediaMetadata(init = {}) {
          this.title = init.title || '';
          this.artist = init.artist || '';
          this.album = init.album || '';
          this.artwork = Array.isArray(init.artwork) ? init.artwork : [];
        };
      }
      if (pageWin.navigator && !pageWin.navigator.mediaSession) {
        const msShim = {
          metadata: null,
          playbackState: 'none',
          setActionHandler() {},
          setPositionState() {},
        };
        try {
          Object.defineProperty(pageWin.navigator, 'mediaSession', {
            configurable: true,
            enumerable: true,
            value: msShim,
          });
        } catch {
          try { pageWin.navigator.mediaSession = msShim; } catch { }
        }
      }

      const ms = pageWin.navigator && pageWin.navigator.mediaSession;
      if (ms) {
        if (typeof ms.setActionHandler === 'function') {
          const origSetAction = ms.setActionHandler.bind(ms);
          ms.setActionHandler = function (action, handler) {
            SP_MEDIA.handlers[action] = typeof handler === 'function' ? handler : null;
            try { return origSetAction(action, handler); } catch { }
          };
        }
        if (typeof ms.setPositionState === 'function') {
          const origSetPos = ms.setPositionState.bind(ms);
          ms.setPositionState = function (posState) {
            if (posState && typeof posState.duration === 'number') SP_MEDIA.duration = posState.duration;
            if (posState && typeof posState.position === 'number') SP_MEDIA.position = posState.position;
            if (posState && typeof posState.playbackRate === 'number') SP_MEDIA.playbackRate = posState.playbackRate;
            try { return origSetPos(posState); } catch { }
          };
        }

        const recordMeta = (meta) => {
          if (PR.adBlock !== false && meta && isSpotifyAdData({ title: meta.title, artist: meta.artist })) {
            SP_MEDIA.adActive = true;
            if (!SP_MEDIA.adActiveSince) SP_MEDIA.adActiveSince = Date.now();
            muteSpotifyMediaForAd(true);
            schedulePlaybackSync();
            return true;
          }
          if (meta && meta.title) {
            SP_MEDIA.adActive = false;
            SP_MEDIA.adActiveSince = 0;
            muteSpotifyMediaForAd(false);
          }
          SP_MEDIA.metadata = meta || null;
          SP_MEDIA.liveMeta = meta
            ? {
                title: meta.title || '',
                artist: meta.artist || '',
                album: meta.album || '',
                artwork: meta.artwork || [],
              }
            : null;
          SP_MEDIA.liveMetaTs = Date.now();
          schedulePlaybackSync();
          return false;
        };

        const proto = Object.getPrototypeOf(ms);
        const metaDesc =
          Object.getOwnPropertyDescriptor(ms, 'metadata') ||
          (proto && Object.getOwnPropertyDescriptor(proto, 'metadata'));
        if (!metaDesc || metaDesc.configurable) {
          let storedMeta = ms.metadata || null;
          if (storedMeta) recordMeta(storedMeta);
          Object.defineProperty(ms, 'metadata', {
            configurable: true,
            enumerable: true,
            get() {
              if (metaDesc && metaDesc.get) {
                try { return metaDesc.get.call(this); } catch { }
              }
              return storedMeta;
            },
            set(val) {
              const isAdMeta = recordMeta(val);
              if (isAdMeta) return;
              storedMeta = val || null;
              if (metaDesc && metaDesc.set) {
                try { metaDesc.set.call(this, val); } catch { }
              }
            },
          });
        }

        const pbDesc =
          Object.getOwnPropertyDescriptor(ms, 'playbackState') ||
          (proto && Object.getOwnPropertyDescriptor(proto, 'playbackState'));
        if (!pbDesc || pbDesc.configurable) {
          let storedPb = ms.playbackState || 'none';
          Object.defineProperty(ms, 'playbackState', {
            configurable: true,
            enumerable: true,
            get() {
              if (pbDesc && pbDesc.get) {
                try { return pbDesc.get.call(this); } catch { }
              }
              return storedPb;
            },
            set(val) {
              storedPb = val || 'none';
              SP_MEDIA.playbackState = storedPb;
              if (pbDesc && pbDesc.set) {
                try { pbDesc.set.call(this, val); } catch { }
              }
              schedulePlaybackSync();
            },
          });
        }
      }
    } catch { }

    // Capture live Dealer WebSocket player_state pushes
    try {
      const OrigWS = pageWin.WebSocket;
      if (typeof OrigWS === 'function' && !OrigWS._mpWrapped) {
        const inspectWsData = (raw) => {
          try {
            if (typeof raw !== 'string' || (!raw.includes('player_state') && !raw.includes('track_window'))) return;
            const json = JSON.parse(raw);
            const extractPs = (obj, depth = 0) => {
              if (!obj || typeof obj !== 'object' || depth > 5) return null;
              if (obj.player_state && obj.player_state.track) return obj.player_state;
              if (obj.playerState && obj.playerState.track) return obj.playerState;
              if (obj.track && obj.track.metadata) return obj;
              for (const k of Object.keys(obj)) {
                const hit = extractPs(obj[k], depth + 1);
                if (hit) return hit;
              }
              return null;
            };
            const ps = extractPs(json);
            if (ps && ps.track) {
              if (PR.adBlock !== false && isSpotifyAdData({ uri: ps.track.uri, track: ps.track, meta: ps.track.metadata })) {
                SP_MEDIA.adActive = true;
                if (!SP_MEDIA.adActiveSince) SP_MEDIA.adActiveSince = Date.now();
                muteSpotifyMediaForAd(true);
                schedulePlaybackSync();
                return;
              }
              SP_MEDIA.adActive = false;
              SP_MEDIA.adActiveSince = 0;
              muteSpotifyMediaForAd(false);
              SP_MEDIA.lastConnectState = ps;
              SP_MEDIA.lastConnectTs = Date.now();
              if (typeof ps.position_as_of_timestamp === 'number' && ps.position_as_of_timestamp >= 0) {
                SP_MEDIA.lastConnectPosMs = ps.position_as_of_timestamp;
              }
              if (typeof ps.is_paused === 'boolean') SP_MEDIA.playbackState = ps.is_paused ? 'paused' : 'playing';
              if (typeof ps.duration === 'number' && ps.duration > 0) SP_MEDIA.duration = ps.duration / 1000;
              schedulePlaybackSync();
            }
          } catch { }
        };
        const WrappedWS = function (url, protocols) {
          const ws = protocols !== undefined ? new OrigWS(url, protocols) : new OrigWS(url);
          try {
            ws.addEventListener('message', (ev) => inspectWsData(ev && ev.data));
          } catch { }
          return ws;
        };
        WrappedWS.prototype = OrigWS.prototype;
        WrappedWS.CONNECTING = OrigWS.CONNECTING;
        WrappedWS.OPEN = OrigWS.OPEN;
        WrappedWS.CLOSING = OrigWS.CLOSING;
        WrappedWS.CLOSED = OrigWS.CLOSED;
        WrappedWS._mpWrapped = true;
        pageWin.WebSocket = WrappedWS;
      }
    } catch { }

    // Spoof page visibility / desktop platform & hook createElement to fast-skip non-blob audio ads (<40s) and track media elements
    try {
      try {
        const curHost = String(pageWin.location?.hostname || '').toLowerCase();
        if (curHost !== 'accounts.spotify.com' && curHost !== 'challenge.spotify.com' && !curHost.endsWith('.accounts.spotify.com')) {
          const nativeHiddenDesc = Object.getOwnPropertyDescriptor(Document.prototype, 'hidden');
          pageWin.__mpNativeHidden = () => Boolean(nativeHiddenDesc && nativeHiddenDesc.get ? nativeHiddenDesc.get.call(document) : false);
          try { Object.defineProperty(document, 'hidden', { get: () => false, configurable: true }); } catch { }
          try { Object.defineProperty(Document.prototype, 'hidden', { get: () => false, configurable: true }); } catch { }
          try { Object.defineProperty(document, 'visibilityState', { get: () => 'visible', configurable: true }); } catch { }
          try { Object.defineProperty(Document.prototype, 'visibilityState', { get: () => 'visible', configurable: true }); } catch { }
          try { Object.defineProperty(navigator, 'platform', { get: () => 'Win32', configurable: true }); } catch { }
          try { Object.defineProperty(Navigator.prototype, 'platform', { get: () => 'Win32', configurable: true }); } catch { }
        }
      } catch { }
      if (typeof document !== 'undefined' && typeof document.createElement === 'function' && !pageWin.document.__mpCreateElHooked) {
        pageWin.document.__mpCreateElHooked = true;
        const origCreateEl = document.createElement.bind(document);
        let recentCreatedAdSrc = '';
        pageWin.document.createElement = function (tag) {
          const elNode = origCreateEl(tag);
          try {
            const isMediaEl = (typeof pageWin.HTMLMediaElement === 'function' && elNode instanceof pageWin.HTMLMediaElement) ||
              (typeof tag === 'string' && (tag.toLowerCase() === 'audio' || tag.toLowerCase() === 'video'));
            if (isMediaEl && (!elNode.dataset || elNode.dataset.mpLocal !== '1')) {
              SP_MEDIA.mediaEls.add(elNode);
              if (typeof tag === 'string' && tag.toLowerCase() === 'audio' && !SP_MEDIA.audioEl) {
                SP_MEDIA.audioEl = elNode;
              }
              elNode.addEventListener('play', (event) => {
                try {
                  if (PR.adBlock === false) return;
                  const target = event?.currentTarget || elNode;
                  if (!target || (target.dataset && target.dataset.mpLocal === '1') || isCanvasVideoEl(target)) return;
                  const curSrc = String(target.currentSrc || target.src || '');
                  if (curSrc.includes('spotify.com/ad') || isSpotifyAdAudioUrl(curSrc)) {
                    target.muted = true;
                    try { target.volume = 0; } catch { }
                    try { target.src = ''; } catch { }
                    try { target.pause(); } catch { }
                    if (typeof handleSpotifyAudioAds === 'function') handleSpotifyAudioAds(true);
                    return;
                  }
                } catch { }
              });
            }
          } catch { }
          return elNode;
        };
      }
    } catch { }
  }

  installPassiveHooks();

  /* ================== SAFE DOM & ICON HELPERS ================== */
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const ICON_SPECS = {
    home: { fill: true, evenodd: true, elems: [['path', { d: 'M12.78 2.45a1.25 1.25 0 0 0-1.56 0L3.12 8.95A1.45 1.45 0 0 0 2.55 10.1v9.45A2.45 2.45 0 0 0 5 22h14a2.45 2.45 0 0 0 2.45-2.45V10.1a1.45 1.45 0 0 0-.57-1.15l-8.1-6.5zM9.6 18.8v-3.65a2.4 2.4 0 0 1 4.8 0v3.65a.75.75 0 0 1-.75.75h-3.3a.75.75 0 0 1-.75-.75z' }]] },
    grid: { fill: true, evenodd: true, elems: [['rect', { x: '3', y: '3', width: '8', height: '8', rx: '2.4' }], ['path', { d: 'M15.4 3h3.2A2.4 2.4 0 0 1 21 5.4v3.2a2.4 2.4 0 0 1-2.4 2.4h-3.2A2.4 2.4 0 0 1 13 8.6V5.4A2.4 2.4 0 0 1 15.4 3zM17 4.7l.65 1.65L19.3 7l-1.65.65L17 9.3l-.65-1.65L14.7 7l1.65-.65z' }], ['rect', { x: '3', y: '13', width: '8', height: '8', rx: '2.4' }], ['rect', { x: '13', y: '13', width: '8', height: '8', rx: '2.4' }]] },
    note: { fill: false, elems: [['path', { d: 'M6.8 3.2h10.4a2.3 2.3 0 0 1 2.3 2.3', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.85', 'stroke-linecap': 'round' }], ['rect', { x: '4.2', y: '5.8', width: '15.6', height: '15.2', rx: '3.6', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.95' }], ['path', { d: 'M10.4 16V10.4l4.8-1.15v5.35', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.85', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }], ['ellipse', { cx: '9.1', cy: '16.3', rx: '1.65', ry: '1.3', fill: 'currentColor', stroke: 'none' }], ['ellipse', { cx: '13.9', cy: '15.1', rx: '1.65', ry: '1.3', fill: 'currentColor', stroke: 'none' }]] },
    search: { fill: false, elems: [['circle', { cx: '10.6', cy: '10.6', r: '6.6', fill: 'none', stroke: 'currentColor', 'stroke-width': '2.3' }], ['path', { d: 'M7.4 8.2a3.9 3.9 0 0 1 3.9-1.45', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.5', 'stroke-linecap': 'round', opacity: '0.55' }], ['path', { d: 'M15.6 15.6L20.8 20.8', stroke: 'currentColor', 'stroke-width': '2.5', 'stroke-linecap': 'round' }]] },
    star: { fill: true, elems: [['path', { d: 'M12 2.55c.44 0 .84.25 1.03.65l2.22 4.68 5.14.72c.44.06.8.37.94.79s.02.88-.3 1.18l-3.75 3.62.9 5.12c.08.43-.1.87-.45 1.13s-.82.29-1.2.09L12 17.95l-4.53 2.58c-.38.2-.85.17-1.2-.09s-.53-.7-.45-1.13l.9-5.12-3.75-3.62a1.15 1.15 0 0 1-.3-1.18c.14-.42.5-.73.94-.79l5.14-.72 2.22-4.68c.19-.4.59-.65 1.03-.65z', stroke: 'currentColor', 'stroke-width': '1.75', 'stroke-linejoin': 'round' }]] },
    dots: { fill: true, elems: [['circle', { cx: '5.2', cy: '12', r: '1.9' }], ['circle', { cx: '12', cy: '12', r: '1.9' }], ['circle', { cx: '18.8', cy: '12', r: '1.9' }]] },
    quote: { fill: true, evenodd: true, elems: [['path', { d: 'M6 3.5h12A3.2 3.2 0 0 1 21.2 6.7v8.2a3.2 3.2 0 0 1-3.2 3.2h-6.6l-3.85 3.15c-.62.5-1.55.06-1.55-.74V18.1A3.2 3.2 0 0 1 2.8 14.9V6.7A3.2 3.2 0 0 1 6 3.5zM8.1 7.6a.85.85 0 0 0 0 1.7h7.8a.85.85 0 1 0 0-1.7H8.1zm0 3.3a.85.85 0 0 0 0 1.7h5.9a.85.85 0 1 0 0-1.7H8.1zm0 3.3a.85.85 0 0 0 0 1.7h3.7a.85.85 0 1 0 0-1.7H8.1z' }]] },
    cast: { fill: true, elems: [['path', { d: 'M5.2 17.5A3.2 3.2 0 0 1 2.5 14.35V6.7A3.2 3.2 0 0 1 5.7 3.5h12.6a3.2 3.2 0 0 1 3.2 3.2v7.65a3.2 3.2 0 0 1-2.7 3.15', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.95', 'stroke-linecap': 'round' }], ['path', { d: 'M9 11.4a3.6 3.6 0 0 1 6 0M6.8 8.8a6.8 6.8 0 0 1 10.4 0', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.7', 'stroke-linecap': 'round' }], ['circle', { cx: '12', cy: '13.2', r: '1.35', fill: 'currentColor', stroke: 'none' }], ['path', { d: 'M7.8 21.1a.65.65 0 0 1-.52-1.04l4.2-5.45a.65.65 0 0 1 1.04 0l4.2 5.45a.65.65 0 0 1-.52 1.04H7.8z', fill: 'currentColor', stroke: 'none' }]] },
    list: { fill: true, evenodd: true, elems: [['path', { d: 'M5.2 4h13.6A2.2 2.2 0 0 1 21 6.2v2.4a2.2 2.2 0 0 1-2.2 2.2H5.2A2.2 2.2 0 0 1 3 8.6V6.2A2.2 2.2 0 0 1 5.2 4zm.8 2.2a1.2 1.2 0 1 0 0 2.4h12a1.2 1.2 0 1 0 0-2.4H6z' }], ['path', { d: 'M4 14.6h16M4 19h12.5', fill: 'none', stroke: 'currentColor', 'stroke-width': '2.2', 'stroke-linecap': 'round' }]] },
    rw: { fill: true, elems: [['path', { d: 'M11.6 6.5c0-.98-1.12-1.54-1.91-.96L2.95 10.6a1.75 1.75 0 0 0 0 2.8l6.74 5.06c.79.58 1.91.02 1.91-.96V13.7l5.95 4.76c.79.6 1.95.04 1.95-.96V6.5c0-1-1.16-1.56-1.95-.96L11.6 10.3V6.5z' }]] },
    ff: { fill: true, elems: [['path', { d: 'M12.4 6.5c0-.98 1.12-1.54 1.91-.96l6.74 5.06a1.75 1.75 0 0 1 0 2.8l-6.74 5.06c-.79.58-1.91.02-1.91-.96V13.7l-5.95 4.76c-.79.6-1.95.04-1.95-.96V6.5c0-1 1.16-1.56 1.95-.96L12.4 10.3V6.5z' }]] },
    vl: { fill: false, elems: [['path', { d: 'M4.2 9.4a1.2 1.2 0 0 0-1.2 1.2v2.8a1.2 1.2 0 0 0 1.2 1.2h3.1l4.4 3.7a.85.85 0 0 0 1.4-.65V6.35a.85.85 0 0 0-1.4-.65l-4.4 3.7H4.2z', fill: 'currentColor', stroke: 'none' }], ['path', { d: 'M16.1 9.15a4 4 0 0 1 0 5.7', fill: 'none', stroke: 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round' }]] },
    vh: { fill: false, elems: [['path', { d: 'M3.2 9.4a1.2 1.2 0 0 0-1.2 1.2v2.8a1.2 1.2 0 0 0 1.2 1.2h3l4.3 3.7a.85.85 0 0 0 1.4-.65V6.35a.85.85 0 0 0-1.4-.65L6.2 9.4h-3z', fill: 'currentColor', stroke: 'none' }], ['path', { d: 'M14.8 8.85a4.3 4.3 0 0 1 0 6.3M17.8 6.2a7.9 7.9 0 0 1 0 11.6', fill: 'none', stroke: 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round' }]] },
    share: { fill: false, elems: [['path', { d: 'M12 14.5V3.5M8.2 7.2L12 3.4l3.8 3.8M5 12v6.5a2.5 2.5 0 0 0 2.5 2.5h9a2.5 2.5 0 0 0 2.5-2.5V12', 'stroke-width': '2' }]] },
    spark: { fill: true, elems: [['path', { d: 'M10.2 3.2c.25-.62 1.15-.62 1.4 0l1.48 3.72 3.72 1.48c.62.25.62 1.15 0 1.4l-3.72 1.48-1.48 3.72c-.25.62-1.15.62-1.4 0l-1.48-3.72L5 9.8c-.62-.25-.62-1.15 0-1.4l3.72-1.48L10.2 3.2zM18.1 13.8c.18-.45.82-.45 1 0l.68 1.72 1.72.68c.45.18.45.82 0 1l-1.72.68-.68 1.72c-.18.45-.82.45-1 0l-.68-1.72-1.72-.68c-.45-.18-.45-.82 0-1l1.72-.68.68-1.72z' }]] },
    video: { fill: false, elems: [['rect', { x: '2.8', y: '5.8', width: '13.4', height: '12.4', rx: '3.2', 'stroke-width': '2' }], ['path', { d: 'M16.2 10.6l4.6-2.75a.8.8 0 0 1 1.2.69v6.92a.8.8 0 0 1-1.2.69l-4.6-2.75', 'stroke-width': '2' }]] },
    plist: { fill: false, elems: [['path', { d: 'M3.5 7h8.5M3.5 12h12.5M3.5 17h17M18 4.2v5.8M15.1 7.1h5.8', 'stroke-width': '2' }]] },
    pnext: { fill: false, elems: [['path', { d: 'M3.8 6.5h10M3.8 12h16.4M3.8 17.5h16.4', 'stroke-width': '2' }], ['path', { d: 'M17.2 4.3l3.4 2.2-3.4 2.2z', fill: 'currentColor', stroke: 'none' }]] },
    aqueue: { fill: false, elems: [['path', { d: 'M3.8 6.5h16.4M3.8 12h16.4M3.8 17.5h8.2M15.2 17.5h5.8M18.1 14.6v5.8', 'stroke-width': '2' }]] },
    dl: { fill: false, elems: [['circle', { cx: '12', cy: '12', r: '9.2', 'stroke-width': '2' }], ['path', { d: 'M12 7.2v7.8M8.6 11.8L12 15.3l3.4-3.5M8.8 17.2h6.4', 'stroke-width': '2' }]] },
    trash: { fill: false, elems: [['path', { d: 'M4.2 6.8h15.6M9.2 6.8V4.6a1.2 1.2 0 0 1 1.2-1.2h3.2a1.2 1.2 0 0 1 1.2 1.2v2.2M6.4 6.8l.95 12.1A2 2 0 0 0 9.35 20.8h5.3a2 2 0 0 0 2-1.9l.95-12.1M10 10.8v5.8M14 10.8v5.8', 'stroke-width': '1.9' }]] },
    album: { fill: false, elems: [['rect', { x: '4.5', y: '5.5', width: '15', height: '15', rx: '3.2', 'stroke-width': '1.9' }], ['path', { d: 'M7.5 3h9', 'stroke-width': '1.9' }], ['circle', { cx: '12', cy: '13', r: '3.4', 'stroke-width': '1.75' }], ['circle', { cx: '12', cy: '13', r: '1.1', fill: 'currentColor', stroke: 'none' }]] },
    mic: { fill: true, evenodd: true, elems: [['path', { d: 'M12 2.2a3.7 3.7 0 0 0-3.7 3.7v5.2a3.7 3.7 0 0 0 7.4 0V5.9A3.7 3.7 0 0 0 12 2.2zm-1.6 3.5a.65.65 0 0 1 .65-.65h1.9a.65.65 0 1 1 0 1.3h-1.9a.65.65 0 0 1-.65-.65zm0 2.5a.65.65 0 0 1 .65-.65h1.9a.65.65 0 1 1 0 1.3h-1.9a.65.65 0 0 1-.65-.65zm0 2.5a.65.65 0 0 1 .65-.65h1.9a.65.65 0 1 1 0 1.3h-1.9a.65.65 0 0 1-.65-.65z' }], ['path', { d: 'M5.5 10.6a6.5 6.5 0 0 0 13 0M12 17.2v3.6M8.2 20.8h7.6', fill: 'none', stroke: 'currentColor', 'stroke-width': '2.05', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }]] },
    info: { fill: false, elems: [['circle', { cx: '12', cy: '12', r: '9.2', 'stroke-width': '1.95' }], ['path', { d: 'M12 11.2v5.2', 'stroke-width': '2.1' }], ['circle', { cx: '12', cy: '7.9', r: '1.15', fill: 'currentColor', stroke: 'none' }]] },
    moon: { fill: true, elems: [['path', { d: 'M14.2 3.1a.9.9 0 0 0-1.08 1.07A7.25 7.25 0 0 1 5.2 13.9a.9.9 0 0 0-1.08 1.08A9 9 0 1 0 14.2 3.1zM17.2 4.8l.45 1.15L18.8 6.4l-1.15.45-.45 1.15-.45-1.15L15.6 6.4l1.15-.45z' }]] },
    wave: { fill: false, elems: [['path', { d: 'M3.8 10.2v3.6M7.9 6.6v10.8M12 3.4v17.2M16.1 7.2v9.6M20.2 10.2v3.6', 'stroke-width': '2.25' }]] },
    sliders: { fill: false, elems: [['path', { d: 'M4 6.5h9.5M18.5 6.5H20M4 12h2M11 12h9M4 17.5h11.5M19.5 17.5H20', 'stroke-width': '2' }], ['circle', { cx: '16', cy: '6.5', r: '2.25', 'stroke-width': '2' }], ['circle', { cx: '8.5', cy: '12', r: '2.25', 'stroke-width': '2' }], ['circle', { cx: '17.2', cy: '17.5', r: '2.25', 'stroke-width': '2' }]] },
    bug: { fill: false, elems: [['rect', { x: '8', y: '8', width: '8', height: '12', rx: '4' }], ['path', { d: 'M9 8a3 3 0 0 1 6 0M4 12h4M16 12h4M5 19l3-2M19 19l-3-2M5 6l3 2M19 6l-3 2' }]] },
    hbreak: { fill: false, elems: [['path', { d: 'M12 20S4 15 4 9a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11zM12 8l-2 4 3 2-1 4' }]] },
    plus: { fill: false, elems: [['path', { d: 'M12 4.8v14.4M4.8 12h14.4', 'stroke-width': '2.2' }]] },
    back: { fill: false, elems: [['path', { d: 'M15.2 4.8L8 12l7.2 7.2', 'stroke-width': '2.5' }]] },
    x: { fill: false, elems: [['path', { d: 'M6 6l12 12M18 6L6 18', 'stroke-width': '2.2' }]] },
    user: { fill: false, elems: [['circle', { cx: '12', cy: '8.2', r: '3.6', 'stroke-width': '2' }], ['path', { d: 'M4.8 19.6a7.2 7.2 0 0 1 14.4 0', 'stroke-width': '2' }]] },
    gear: { fill: false, elems: [['path', { d: 'M12.22 2.6h-.44a1.8 1.8 0 0 0-1.8 1.8v.16a1.8 1.8 0 0 1-.9 1.56l-.39.22a1.8 1.8 0 0 1-1.8 0l-.14-.07a1.8 1.8 0 0 0-2.46.66l-.2.34a1.8 1.8 0 0 0 .66 2.46l.13.08a1.8 1.8 0 0 1 .9 1.55v.46a1.8 1.8 0 0 1-.9 1.56l-.13.08a1.8 1.8 0 0 0-.66 2.46l.2.34a1.8 1.8 0 0 0 2.46.66l.14-.07a1.8 1.8 0 0 1 1.8 0l.39.22a1.8 1.8 0 0 1 .9 1.56v.16a1.8 1.8 0 0 0 1.8 1.8h.44a1.8 1.8 0 0 0 1.8-1.8v-.16a1.8 1.8 0 0 1 .9-1.56l.39-.22a1.8 1.8 0 0 1 1.8 0l.14.07a1.8 1.8 0 0 0 2.46-.66l.2-.34a1.8 1.8 0 0 0-.66-2.46l-.13-.08a1.8 1.8 0 0 1-.9-1.56v-.46a1.8 1.8 0 0 1 .9-1.55l.13-.08a1.8 1.8 0 0 0 .66-2.46l-.2-.34a1.8 1.8 0 0 0-2.46-.66l-.14.07a1.8 1.8 0 0 1-1.8 0l-.39-.22a1.8 1.8 0 0 1-.9-1.56V4.4a1.8 1.8 0 0 0-1.8-1.8z', 'stroke-width': '1.8' }], ['circle', { cx: '12', cy: '12', r: '3', 'stroke-width': '1.85' }]] },
    play: { fill: true, elems: [['path', { d: 'M7.4 5.28c0-1 1.1-1.6 1.94-1.06l10.65 6.72a1.25 1.25 0 0 1 0 2.12L9.34 19.78c-.84.54-1.94-.06-1.94-1.06V5.28z' }]] },
    pause: { fill: true, elems: [['rect', { x: '6', y: '4.4', width: '4.5', height: '15.2', rx: '1.6' }], ['rect', { x: '13.5', y: '4.4', width: '4.5', height: '15.2', rx: '1.6' }]] },
    shuf: { fill: false, elems: [['path', { d: 'M3 7h3.2c4.1 0 4.7 10 8.8 10H20M3 17h3.2c1.6 0 2.75-.72 3.65-1.85M20 7h-5c-1.6 0-2.75.72-3.65 1.85', 'stroke-width': '2.15' }], ['path', { d: 'M17.4 4.25L20.5 7l-3.1 2.75M17.4 14.25L20.5 17l-3.1 2.75', 'stroke-width': '2.15' }]] },
    rep: { fill: false, elems: [['path', { d: 'M4 11V9.3A3.8 3.8 0 0 1 7.8 5.5h11.6M16.5 2.5L20 5.5l-3.5 3M20 13v1.7a3.8 3.8 0 0 1-3.8 3.8H4.6M7.5 15.5L4 18.5l3.5 3', 'stroke-width': '2.15' }]] },
    lib: { fill: false, elems: [['path', { d: 'M6.8 3.2h10.4a2.3 2.3 0 0 1 2.3 2.3', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.85', 'stroke-linecap': 'round' }], ['rect', { x: '4.2', y: '5.8', width: '15.6', height: '15.2', rx: '3.6', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.95' }], ['path', { d: 'M10.4 16V10.4l4.8-1.15v5.35', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.85', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }], ['ellipse', { cx: '9.1', cy: '16.3', rx: '1.65', ry: '1.3', fill: 'currentColor', stroke: 'none' }], ['ellipse', { cx: '13.9', cy: '15.1', rx: '1.65', ry: '1.3', fill: 'currentColor', stroke: 'none' }]] },
    radio: { fill: false, elems: [['circle', { cx: '12', cy: '10.6', r: '2.1', fill: 'currentColor', stroke: 'none' }], ['path', { d: 'M12 12.8v7.6M9.1 20.4h5.8', fill: 'none', stroke: 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round' }], ['path', { d: 'M8.1 7.2a5.2 5.2 0 0 0 0 6.8M15.9 7.2a5.2 5.2 0 0 1 0 6.8M5.1 4.5a9.1 9.1 0 0 0 0 12.2M18.9 4.5a9.1 9.1 0 0 1 0 12.2', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.95', 'stroke-linecap': 'round' }]] },
    chevDown: { fill: false, elems: [['path', { d: 'M6 9l6 6 6-6', 'stroke-width': '2.4' }]] },
    expand: { fill: false, elems: [['path', { d: 'M14 4.2h5.8V10M10 19.8H4.2V14M19.8 4.2l-6.3 6.3M4.2 19.8l6.3-6.3', 'stroke-width': '2.1' }]] },
    edit: { fill: false, elems: [['path', { d: 'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z', 'stroke-width': '1.95' }]] },
    minusCircle: { fill: false, elems: [['circle', { cx: '12', cy: '12', r: '9', 'stroke-width': '1.9' }], ['path', { d: 'M8 12h8', 'stroke-width': '2' }]] },
    globe: { fill: false, elems: [['circle', { cx: '12', cy: '12', r: '9', 'stroke-width': '1.9' }], ['ellipse', { cx: '12', cy: '12', rx: '4', ry: '9', 'stroke-width': '1.75' }], ['path', { d: 'M3.5 12h17', 'stroke-width': '1.75' }]] },
    lock: { fill: false, elems: [['rect', { x: '5', y: '11', width: '14', height: '10', rx: '2.5', 'stroke-width': '1.9' }], ['path', { d: 'M8 11V7a4 4 0 0 1 8 0v4', 'stroke-width': '1.9' }]] },
    flag: { fill: false, elems: [['path', { d: 'M5 21V4h11l-2 4.5L16 13H5', 'stroke-width': '1.95' }]] },
    sort: { fill: false, elems: [['path', { d: 'M4 7h16M7 12h10M10 17h4', 'stroke-width': '2.1' }]] },
    vDots: { fill: true, elems: [['circle', { cx: '12', cy: '6', r: '1.75' }], ['circle', { cx: '12', cy: '12', r: '1.75' }], ['circle', { cx: '12', cy: '18', r: '1.75' }]] },
    check: { fill: false, elems: [['path', { d: 'M5 12.5l4.2 4.2L19 7', 'stroke-width': '2.4' }]] },
    grip: { fill: false, elems: [['path', { d: 'M4.5 7.2h15M4.5 12h15M4.5 16.8h15', 'stroke-width': '2.1' }]] },
    homeApp: { fill: false, elems: [['path', { d: 'M3.5 10.5L12 3.5l8.5 7v9.2a1.3 1.3 0 0 1-1.3 1.3h-4.7v-5.5a2.5 2.5 0 0 0-5 0V21H4.8a1.3 1.3 0 0 1-1.3-1.3z', 'stroke-width': '2' }]] },
    searchApp: { fill: false, elems: [['circle', { cx: '10.8', cy: '10.8', r: '6.8', 'stroke-width': '2.1' }], ['path', { d: 'M15.8 15.8L20.5 20.5', 'stroke-width': '2.3' }]] },
    libBars: { fill: false, elems: [['rect', { x: '4', y: '4', width: '3.2', height: '16', rx: '1.2', 'stroke-width': '1.9' }], ['rect', { x: '9.5', y: '4', width: '3.2', height: '16', rx: '1.2', 'stroke-width': '1.9' }], ['path', { d: 'M15 4.8l3.2-.8 3 15.2-3.2.8z', 'stroke-width': '1.9' }]] },
    devices: { fill: false, elems: [['rect', { x: '3.5', y: '4', width: '11', height: '16', rx: '2', 'stroke-width': '1.9' }], ['rect', { x: '13.5', y: '9', width: '7', height: '11', rx: '1.6', fill: 'var(--bg,#121212)', 'stroke-width': '1.9' }], ['circle', { cx: '9', cy: '15.5', r: '2.2', 'stroke-width': '1.8' }]] },
    timer: { fill: false, elems: [['circle', { cx: '12', cy: '13', r: '8', 'stroke-width': '1.95' }], ['path', { d: 'M12 9v4l2.4 1.6M9 2.6h6', 'stroke-width': '1.95' }]] },
    chart: { fill: false, elems: [['path', { d: 'M4 4.5v15.5h16M7 14.5l4-4 3 2.8 5-6', 'stroke-width': '2' }]] },
    clock: { fill: false, elems: [['circle', { cx: '12', cy: '12', r: '9', 'stroke-width': '1.95' }], ['path', { d: 'M12 7.2v4.8l3.2 2', 'stroke-width': '1.95' }]] },
    bell: { fill: false, elems: [['path', { d: 'M4 10v4h3l8 5V5L7 10zM18 9a4 4 0 010 6', 'stroke-width': '1.9' }]] },
    pip: { fill: false, elems: [['rect', { x: '3', y: '5', width: '18', height: '14', rx: '2.4', 'stroke-width': '1.9' }], ['rect', { x: '11', y: '11', width: '7.6', height: '5.6', rx: '1.2', fill: 'currentColor', stroke: 'none' }]] },
    prevTrack: { fill: true, elems: [['path', { d: 'M6 5h2v14H6zM20 5v14L9 12z' }]] },
    nextTrack: { fill: true, elems: [['path', { d: 'M16 5h2v14h-2zM4 5v14l11-7z' }]] },
    queueLines: { fill: false, elems: [['path', { d: 'M4 6h16M4 12h16M4 18h10', 'stroke-width': '2' }]] },
    checkCircle: { fill: false, elems: [['circle', { cx: '12', cy: '12', r: '10', fill: 'currentColor', stroke: 'none' }], ['path', { d: 'M7 12.5l3.5 3.5L17 9', stroke: '#000', 'stroke-width': '2.2' }]] },
    cog: { fill: false, elems: [['path', { d: 'M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z', 'stroke-width': '1.85' }], ['circle', { cx: '12', cy: '12', r: '3', 'stroke-width': '1.85' }]] },
    sortArrows: { fill: false, elems: [['path', { d: 'M7 9l5-5 5 5M7 15l5 5 5-5', 'stroke-width': '2' }]] },
    spHome: { fill: true, vb: '0 0 24 24', elems: [['path', { d: 'M12.5,3.247a1,1 0,0 0,-1 0L4,7.577L4,20h4.5v-6a1,1 0,0 1,1 -1h5a1,1 0,0 1,1 1v6L20,20L20,7.577l-7.5,-4.33zM10.5,1.515a3,3 0,0 1,3 0l7.5,4.33a2,2 0,0 1,1 1.732L22,21a1,1 0,0 1,-1 1h-6.5a1,1 0,0 1,-1 -1v-6h-3v6a1,1 0,0 1,-1 1L3,22a1,1 0,0 1,-1 -1L2,7.577a2,2 0,0 1,1 -1.732l7.5,-4.33z' }]] },
    spHomeActive: { fill: true, vb: '0 0 24 24', elems: [['path', { d: 'M13.5,1.515a3,3 0,0 0,-3 0L3,5.845a2,2 0,0 0,-1 1.732V21a1,1 0,0 0,1 1h6a1,1 0,0 0,1 -1v-6h4v6a1,1 0,0 0,1 1h6a1,1 0,0 0,1 -1V7.577a2,2 0,0 0,-1 -1.732l-7.5,-4.33z' }]] },
    spSearch: { fill: true, vb: '0 0 24 24', elems: [['path', { d: 'M10.533,1.279C5.352,1.279 1.126,5.419 1.126,10.558C1.126,15.697 5.352,19.837 10.533,19.837C12.767,19.837 14.823,19.067 16.44,17.779L20.793,22.132C21.183,22.523 21.817,22.523 22.207,22.132C22.598,21.742 22.598,21.108 22.207,20.718L17.863,16.374C19.162,14.785 19.94,12.763 19.94,10.558C19.94,5.419 15.714,1.279 10.533,1.279ZM3.126,10.558C3.126,6.552 6.428,3.279 10.533,3.279C14.638,3.279 17.94,6.552 17.94,10.558C17.94,14.564 14.638,17.837 10.533,17.837C6.428,17.837 3.126,14.564 3.126,10.558Z' }]] },
    spSearchActive: { fill: true, vb: '0 0 24 24', elems: [['path', { d: 'M15.356,10.558c0,2.623 -2.16,4.75 -4.823,4.75 -2.664,0 -4.824,-2.127 -4.824,-4.75s2.16,-4.75 4.824,-4.75c2.664,0 4.823,2.127 4.823,4.75z' }], ['path', { d: 'M1.126,10.558c0,-5.14 4.226,-9.28 9.407,-9.28 5.18,0 9.407,4.14 9.407,9.28a9.157,9.157 0,0 1,-2.077 5.816l4.344,4.344a1,1 0,0 1,-1.414 1.414l-4.353,-4.353a9.454,9.454 0,0 1,-5.907 2.058c-5.18,0 -9.407,-4.14 -9.407,-9.28zM10.533,3.278c-4.105,0 -7.407,3.274 -7.407,7.28s3.302,7.279 7.407,7.279 7.407,-3.273 7.407,-7.28c0,-4.005 -3.302,-7.278 -7.407,-7.278z' }]] },
    spLibrary: { fill: true, vb: '0 0 24 24', elems: [['path', { d: 'M14.25,3.1206C14.5285,2.9598 14.8715,2.9598 15.15,3.1206L20.55,6.2383C20.8285,6.399 21,6.6961 21,7.0177V20.1C21,20.5971 20.5971,21 20.1,21H14.7C14.4613,21 14.2324,20.9052 14.0636,20.7364C13.8948,20.5676 13.8,20.3387 13.8,20.1L13.8,3.9C13.8,3.5785 13.9715,3.2813 14.25,3.1206ZM15.6,5.4588L15.6,19.2H19.2L19.2,7.5373L15.6,5.4588Z' }], ['path', { d: 'M3.9,21C3.4029,21 3,20.5971 3,20.1L3,3.9C3,3.4029 3.4029,3 3.9,3V3C4.3971,3 4.8,3.4029 4.8,3.9L4.8,20.1C4.8,20.5971 4.3971,21 3.9,21V21Z' }], ['path', { d: 'M9.3,21C8.8029,21 8.4,20.5971 8.4,20.1L8.4,3.9C8.4,3.4029 8.8029,3 9.3,3V3C9.7971,3 10.2,3.4029 10.2,3.9L10.2,20.1C10.2,20.5971 9.7971,21 9.3,21V21Z' }]] },
    spLibraryActive: { fill: true, vb: '0 0 24 24', elems: [['path', { d: 'M3.0,22.012 Q2.583,22.012 2.292,21.721 Q2.0,21.429 2.0,21.012 L2.0,3.012 Q2.0,2.595 2.292,2.304 Q2.583,2.012 3.0,2.012 Q3.417,2.012 3.708,2.304 Q4.0,2.595 4.0,3.012 L4.0,21.012 Q4.0,21.429 3.708,21.721 Q3.417,22.012 3.0,22.012 Z M15.5,2.143 Q15.274,2.012 15.0,2.012 Q14.726,2.012 14.5,2.149 Q14.274,2.286 14.137,2.512 Q14.0,2.738 14.0,3.012 L14.0,21.012 Q14.0,21.429 14.291,21.721 Q14.583,22.012 15.0,22.012 L21.0,22.012 Q21.417,22.012 21.709,21.721 Q22.0,21.429 22.0,21.012 L22.0,6.476 Q22.0,6.202 21.863,5.97 Q21.726,5.738 21.5,5.607 Z M9.0,2.012 Q8.583,2.012 8.291,2.304 Q8.0,2.595 8.0,3.012 L8.0,21.012 Q8.0,21.429 8.291,21.721 Q8.583,22.012 9.0,22.012 Q9.417,22.012 9.709,21.721 Q10.0,21.429 10.0,21.012 L10.0,3.012 Q10.0,2.595 9.709,2.304 Q9.417,2.012 9.0,2.012 Z' }]] },
    spPlus: { fill: true, vb: '0 0 24 24', elems: [['path', { d: 'M12,1a1,1 0,0 1,1 1v9h9a1,1 0,1 1,0 2h-9v9a1,1 0,1 1,-2 0v-9H2a1,1 0,1 1,0 -2h9V2a1,1 0,0 1,1 -1z' }]] },
    spPlusAlt: { fill: true, vb: '0 0 24 24', elems: [['path', { d: 'M11.999,3a9,9 0,1 0,0 18,9 9,0 0,0 0,-18zM0.999,12c0,-6.075 4.925,-11 11,-11s11,4.925 11,11 -4.925,11 -11,11 -11,-4.925 -11,-11z' }], ['path', { d: 'M17.999,12a1,1 0,0 1,-1 1h-4v4a1,1 0,1 1,-2 0v-4h-4a1,1 0,1 1,0 -2h4V7a1,1 0,1 1,2 0v4h4a1,1 0,0 1,1 1z' }]] },
    spCheckAltFill: { fill: true, vb: '0 0 24 24', elems: [['path', { d: 'M1,12C1,5.925 5.925,1 12,1s11,4.925 11,11 -4.925,11 -11,11S1,18.075 1,12zM17.398,9.62a1,1 0,0 0,-1.414 -1.413l-6.011,6.01 -1.894,-1.893a1,1 0,0 0,-1.414 1.414l3.308,3.308 7.425,-7.425z' }]] },
    spPlay: { fill: true, vb: '0 0 24 24', elems: [['path', { d: 'm7.05,3.606 l13.49,7.788a0.7,0.7 0,0 1,0 1.212L7.05,20.394A0.7,0.7 0,0 1,6 19.788V4.212a0.7,0.7 0,0 1,1.05 -0.606z' }]] },
    spPause: { fill: true, vb: '0 0 24 24', elems: [['path', { d: 'M5.7,3a0.7,0.7 0,0 0,-0.7 0.7v16.6a0.7,0.7 0,0 0,0.7 0.7h2.6a0.7,0.7 0,0 0,0.7 -0.7L9,3.7a0.7,0.7 0,0 0,-0.7 -0.7L5.7,3zM15.7,3a0.7,0.7 0,0 0,-0.7 0.7v16.6a0.7,0.7 0,0 0,0.7 0.7h2.6a0.7,0.7 0,0 0,0.7 -0.7L19,3.7a0.7,0.7 0,0 0,-0.7 -0.7h-2.6z' }]] },
    spSkipBack: { fill: true, vb: '0 0 24 24', elems: [['path', { d: 'M6.3,3a0.7,0.7 0,0 1,0.7 0.7v6.805l11.95,-6.899a0.7,0.7 0,0 1,1.05 0.606v15.576a0.7,0.7 0,0 1,-1.05 0.606L7,13.495V20.3a0.7,0.7 0,0 1,-0.7 0.7H4.7a0.7,0.7 0,0 1,-0.7 -0.7V3.7a0.7,0.7 0,0 1,0.7 -0.7h1.6z' }]] },
    spSkipForward: { fill: true, vb: '0 0 24 24', elems: [['path', { d: 'M17.7,3a0.7,0.7 0,0 0,-0.7 0.7v6.805L5.05,3.606A0.7,0.7 0,0 0,4 4.212v15.576a0.7,0.7 0,0 0,1.05 0.606L17,13.495V20.3a0.7,0.7 0,0 0,0.7 0.7h1.6a0.7,0.7 0,0 0,0.7 -0.7V3.7a0.7,0.7 0,0 0,-0.7 -0.7h-1.6z' }]] },
    spShuffle: { fill: true, vb: '0 0 24 24', elems: [['path', { d: 'M18.788,3.702a1,1 0,0 1,1.414 -1.414L23.914,6l-3.712,3.712a1,1 0,1 1,-1.414 -1.414L20.086,7h-1.518a5,5 0,0 0,-3.826 1.78l-7.346,8.73a7,7 0,0 1,-5.356 2.494H1v-2h1.04a5,5 0,0 0,3.826 -1.781l7.345,-8.73A7,7 0,0 1,18.569 5h1.518l-1.298,-1.298z' }], ['path', { d: 'M18.788,14.289a1,1 0,0 0,0 1.414L20.086,17h-1.518a5,5 0,0 1,-3.826 -1.78l-1.403,-1.668 -1.306,1.554 1.178,1.4A7,7 0,0 0,18.568 19h1.518l-1.298,1.298a1,1 0,1 0,1.414 1.414L23.914,18l-3.712,-3.713a1,1 0,0 0,-1.414 0zM7.396,6.49l2.023,2.404 -1.307,1.553 -2.246,-2.67a5,5 0,0 0,-3.826 -1.78H1v-2h1.04A7,7 0,0 1,7.396 6.49z' }]] },
    spShuffleSmart: { fill: true, vb: '0 0 24 24', elems: [['path', { d: 'M7.335,0.6a0.667,0.667 0,0 0,-1.327 0c-0.083,0.86 -0.457,2.21 -1.309,3.386C3.86,5.142 2.567,6.126 0.6,6.333a0.667,0.667 0,0 0,0 1.327c1.967,0.207 3.26,1.19 4.099,2.347 0.851,1.176 1.227,2.527 1.307,3.386a0.666,0.666 0,0 0,1.329 0c0.08,-0.86 0.456,-2.21 1.307,-3.386 0.839,-1.156 2.132,-2.14 4.099,-2.348a0.667,0.667 0,0 0,0 -1.326c-1.967,-0.207 -3.26,-1.191 -4.1,-2.347C7.792,2.81 7.417,1.459 7.336,0.6ZM19.314,6.786a1,1 0,0 1,1.415 -1.414l3.211,3.211 -3.212,3.211a1,1 0,0 1,-1.414 -1.414l0.797,-0.797h-0.862a4,4 0,0 0,-3.06 1.425l-6.122,7.275a7.253,7.253 0,0 1,-1.383 1.279c-0.51,0.352 -1.178,0.685 -1.905,0.685v-2c0.137,0 0.4,-0.077 0.768,-0.331 0.35,-0.242 0.7,-0.577 0.99,-0.921l6.12,-7.275a6,6 0,0 1,4.592 -2.137h0.863l-0.798,-0.797Z' }], ['path', { d: 'M19.249,19.584a6,6 0,0 1,-4.591 -2.137l-0.771,-0.917 -0.006,-0.007 -0.003,-0.003 -0.016,-0.02a3.641,3.641 0,0 0,-0.06 -0.07,1.505 1.505,0 0,0,-0.118 -0.12l1.289,-1.53a3.317,3.317 0,0 1,0.42 0.433l0.028,0.035 0.007,0.007 0.76,0.904a4,4 0,0 0,3.06 1.425h0.84l-0.798,-0.797a1,1 0,0 1,1.414 -1.415l3.212,3.212 -3.212,3.211a1,1 0,1 1,-1.414 -1.414l0.797,-0.797h-0.838Z' }]] },
    spRepeat: { fill: true, vb: '0 0 24 24', elems: [['path', { d: 'M6,2a5,5 0,0 0,-5 5v8a5,5 0,0 0,5 5h1v-2H6a3,3 0,0 1,-3 -3V7a3,3 0,0 1,3 -3h12a3,3 0,0 1,3 3v8a3,3 0,0 1,-3 3h-4.798l1.298,-1.298a1,1 0,1 0,-1.414 -1.414L9.373,19l3.713,3.712a1,1 0,0 0,1.414 -1.414L13.202,20H18a5,5 0,0 0,5 -5V7a5,5 0,0 0,-5 -5H6z' }]] },
    spRepeatOnce: { fill: true, vb: '0 0 24 24', elems: [['path', { d: 'M1,7a5,5 0,0 1,5 -5h1v2L6,4a3,3 0,0 0,-3 3v8a3,3 0,0 0,3 3h1v2L6,20a5,5 0,0 1,-5 -5L1,7ZM18,4h-1L17,2h1a5,5 0,0 1,5 5v8a5,5 0,0 1,-5 5h-7.202v-2L18,18a3,3 0,0 0,3 -3L21,7a3,3 0,0 0,-3 -3Z' }], ['path', { d: 'M14.5,15.288a1,1 0,0 1,0 1.414L12.202,19l2.298,2.298a1,1 0,0 1,-1.414 1.415L9.373,19l3.713,-3.712a1,1 0,0 1,1.414 0ZM11.967,3.202l1.008,0.91H9.559v-1.4c0.877,-0.065 1.517,-0.229 1.918,-0.49s0.649,-0.649 0.742,-1.162h1.75V11h-2.002V3.202Z' }], ['path', { d: 'm12.975,4.112 l-1.008,-0.91v0.91h1.008Z' }]] },
    spDevices: { fill: true, vb: '0 0 24 24', elems: [['path', { d: 'M10,19a3,3 0,0 0,3 3h8a3,3 0,0 0,3 -3L24,5a3,3 0,0 0,-3 -3h-8a3,3 0,0 0,-3 3v14zM13,20a1,1 0,0 1,-1 -1L12,5a1,1 0,0 1,1 -1h8a1,1 0,0 1,1 1v14a1,1 0,0 1,-1 1h-8z' }], ['path', { d: 'M18.25,7.25a1.25,1.25 0,1 0,-2.5 0,1.25 1.25,0 0,0 2.5,0zM17,16a1.5,1.5 0,1 1,0 -3,1.5 1.5,0 0,1 0,3zM13.5,14.5a3.5,3.5 0,1 0,7 0,3.5 3.5,0 0,0 -7,0zM0,4a2,2 0,0 1,2 -2h5v2L2,4v11h5v2L2,17a2,2 0,0 1,-2 -2L0,4zM7,22L4,22v-2h3v2z' }]] },
    spQueue: { fill: true, vb: '0 0 24 24', elems: [['path', { d: 'M21,22L3,22v-2h18v2zM21,16L3,16v-2h18v2zM2.05,6.546a3.5,3.5 0,0 1,3.5 -3.5h13a3.5,3.5 0,0 1,0 7h-13a3.5,3.5 0,0 1,-3.5 -3.5zM5.55,5.046a1.5,1.5 0,0 0,0 3h13a1.5,1.5 0,0 0,0 -3h-13z' }]] },
    spAddToPlaylist: { fill: true, vb: '0 0 24 24', elems: [['path', { d: 'M3,8L3,5L0,5L0,3h3L3,0h2v3h3v2L5,5v3L3,8zM11,4c0,0.34 -0.024,0.673 -0.07,1L19,5v9.667h-1.5a3.5,3.5 0,1 0,3.5 3.5L21,3L10.93,3c0.046,0.327 0.07,0.66 0.07,1zM19,16.667v1.5a1.5,1.5 0,1 1,-1.5 -1.5L19,16.667zM6,10.71a6.972,6.972 0,0 0,2 -0.965v8.422a3.5,3.5 0,1 1,-3.5 -3.5L6,14.667L6,10.71zM6,16.667L4.5,16.667a1.5,1.5 0,1 0,1.5 1.5v-1.5z' }]] },
    spAddToQueue: { fill: true, vb: '0 0 24 24', elems: [['path', { d: 'M10.929,5C10.976,4.673 11,4.34 11,4C11,3.66 10.976,3.327 10.929,3H18.55C20.483,3 22.05,4.567 22.05,6.5C22.05,8.433 20.483,10 18.55,10H7.607C8.453,9.491 9.182,8.807 9.745,8H18.55C19.378,8 20.05,7.328 20.05,6.5C20.05,5.672 19.378,5 18.55,5H10.929Z' }], ['path', { d: 'M3,16H21V14H3V16Z' }], ['path', { d: 'M3,22H21V20H3V22Z' }], ['path', { d: 'M5,3H8V5H5V8H3V5H0L0,3H3V0L5,0V3Z' }]] },
    spArtist: { fill: true, vb: '0 0 24 24', elems: [['path', { d: 'M13.363,10.474L12.842,11.099C12.609,11.379 12.439,11.707 12.346,12.059C12.252,12.411 12.237,12.779 12.301,13.138C12.365,13.497 12.506,13.837 12.715,14.136C12.925,14.434 13.196,14.683 13.512,14.865L13.797,15.029C14.134,14.438 14.57,13.909 15.085,13.464L14.512,13.133C14.449,13.097 14.394,13.047 14.353,12.987C14.311,12.928 14.283,12.86 14.27,12.788C14.257,12.716 14.26,12.642 14.279,12.572C14.297,12.502 14.331,12.436 14.378,12.38L14.898,11.756C15.972,10.545 16.617,9.015 16.735,7.401C16.784,6.561 16.686,5.719 16.445,4.912C16.197,4.154 15.791,3.456 15.254,2.866C14.717,2.276 14.061,1.806 13.329,1.488C12.226,1.003 10.998,0.876 9.819,1.123C8.64,1.371 7.568,1.982 6.753,2.87C6.217,3.462 5.812,4.159 5.563,4.917C5.322,5.724 5.224,6.566 5.273,7.406C5.391,9.021 6.037,10.551 7.111,11.762L7.629,12.384C7.676,12.44 7.709,12.506 7.728,12.576C7.747,12.646 7.75,12.72 7.737,12.792C7.724,12.864 7.696,12.932 7.654,12.991C7.612,13.051 7.558,13.101 7.495,13.137L3.5,15.444C2.74,15.883 2.109,16.514 1.67,17.274C1.231,18.034 1,18.896 1,19.774V22.005H14.54C14.016,21.423 13.612,20.743 13.35,20.005H3V19.774C3,19.247 3.138,18.729 3.401,18.273C3.665,17.817 4.044,17.438 4.5,17.174L8.495,14.867C8.811,14.685 9.082,14.436 9.292,14.138C9.501,13.839 9.642,13.499 9.706,13.14C9.77,12.781 9.755,12.413 9.661,12.061C9.568,11.708 9.398,11.381 9.165,11.101L8.644,10.476C8.039,9.828 7.612,9.035 7.404,8.173C7.196,7.312 7.214,6.411 7.456,5.558C7.616,5.065 7.878,4.61 8.225,4.224C8.578,3.839 9.007,3.532 9.486,3.321C9.964,3.111 10.481,3.002 11.003,3.002C11.525,3.002 12.042,3.111 12.52,3.321C12.999,3.532 13.428,3.839 13.781,4.224C14.127,4.61 14.389,5.065 14.549,5.558C14.706,6.12 14.769,6.704 14.736,7.286C14.643,8.471 14.16,9.592 13.363,10.474ZM21.004,9.301C20.739,9.301 20.484,9.407 20.297,9.594C20.109,9.782 20.004,10.036 20.004,10.301V14.967H19.004C18.411,14.967 17.831,15.143 17.337,15.473C16.844,15.802 16.459,16.271 16.232,16.819C16.005,17.367 15.946,17.971 16.062,18.552C16.177,19.134 16.463,19.669 16.883,20.088C17.302,20.508 17.837,20.794 18.419,20.91C19.001,21.025 19.604,20.966 20.152,20.739C20.7,20.512 21.169,20.127 21.498,19.634C21.828,19.14 22.004,18.56 22.004,17.967V10.301C22.004,10.17 21.978,10.039 21.928,9.918C21.877,9.796 21.803,9.686 21.71,9.593C21.617,9.5 21.506,9.427 21.385,9.376C21.263,9.326 21.133,9.301 21.001,9.301H21.004ZM20.004,17.967C20.004,18.165 19.945,18.358 19.835,18.523C19.726,18.687 19.569,18.815 19.387,18.891C19.204,18.967 19.003,18.986 18.809,18.948C18.615,18.909 18.437,18.814 18.297,18.674C18.157,18.534 18.062,18.356 18.023,18.162C17.985,17.968 18.004,17.767 18.08,17.584C18.156,17.402 18.284,17.246 18.448,17.136C18.613,17.026 18.806,16.967 19.004,16.967H20.004V17.967Z' }]] },
    spAlbum: { fill: true, vb: '0 0 24 24', elems: [['path', { d: 'M12,3a9,9 0,1 0,0 18,9 9,0 0,0 0,-18zM1,12C1,5.925 5.925,1 12,1s11,4.925 11,11 -4.925,11 -11,11S1,18.075 1,12z' }], ['path', { d: 'M12,10a2,2 0,1 0,0 4,2 2,0 0,0 0,-4zM8,12a4,4 0,1 1,8 0,4 4,0 0,1 -8,0z' }]] },
    spVerified: { fill: true, vb: '0 0 16 16', elems: [['path', { d: 'M7.155,0.406a1.18,1.18 0,0 1,1.69 0L10.46,2.06l2.312,-0.027a1.18,1.18 0,0 1,1.195 1.194L13.94,5.54l1.654,1.615a1.18,1.18 0,0 1,0 1.69L13.94,10.46l0.027,2.312a1.18,1.18 0,0 1,-1.195 1.195l-2.312,-0.027 -1.615,1.654a1.18,1.18 0,0 1,-1.69 0L5.54,13.94l-2.312,0.027a1.18,1.18 0,0 1,-1.195 -1.195l0.027,-2.312L0.406,8.845a1.18,1.18 0,0 1,0 -1.69L2.06,5.54l-0.027,-2.313a1.18,1.18 0,0 1,1.195 -1.194l2.312,0.027L7.155,0.406zM11.658,6.473a0.75,0.75 0,0 0,-1.06 -1.06L6.647,9.36 5.446,8.157a0.75,0.75 0,1 0,-1.06 1.06l2.264,2.265 5.009,-5.01z' }]] },
    spChevronRight16: { fill: true, vb: '0 0 16 16', elems: [['path', { d: 'M4.97,0.47a0.75,0.75 0,0 0,0 1.06L11.44,8l-6.47,6.47a0.75,0.75 0,1 0,1.06 1.06L13.56,8 6.03,0.47a0.75,0.75 0,0 0,-1.06 0z' }]] },
    spShareAndroid: { fill: true, vb: '0 0 24 24', elems: [['path', { d: 'M18.5,4a1.5,1.5 0,1 0,0 3,1.5 1.5,0 0,0 0,-3zM15,5.5a3.5,3.5 0,1 1,1.006 2.455L9,12l7.006,4.045a3.5,3.5 0,1 1,-0.938 1.768l-6.67,-3.85a3.5,3.5 0,1 1,0 -3.924l6.67,-3.852A3.513,3.513 0,0 1,15 5.5zM5.5,10.5a1.5,1.5 0,1 0,0 3,1.5 1.5,0 0,0 0,-3zM18.5,17a1.5,1.5 0,1 0,-0.001 3,1.5 1.5,0 0,0 0.001,-3z' }]] },
    spMoreAndroid: { fill: true, vb: '0 0 24 24', elems: [['path', { d: 'M10.5,4.5a1.5,1.5 0,1 0,3 0,1.5 1.5,0 0,0 -3,0zM10.5,19.5a1.5,1.5 0,1 0,3 0,1.5 1.5,0 0,0 -3,0zM10.5,12a1.5,1.5 0,1 0,3 0,1.5 1.5,0 0,0 -3,0z' }]] },
    spChevronDown: { fill: true, vb: '0 0 24 24', elems: [['path', { d: 'M2.793,8.043a1,1 0,0 1,1.414 0L12,15.836l7.793,-7.793a1,1 0,1 1,1.414 1.414L12,18.664 2.793,9.457a1,1 0,0 1,0 -1.414z' }]] },
    spArrowLeft: { fill: true, vb: '0 0 24 24', elems: [['path', { d: 'M13.414,3.5a0.999,0.999 0,0 0,-1.707 -0.707l-9.207,9.2 9.207,9.202a1,1 0,1 0,1.414 -1.413L6.335,13H20.5a1,1 0,0 0,0 -2H6.322l6.799,-6.794a0.999,0.999 0,0 0,0.293 -0.707z' }]] },
    spX: { fill: true, vb: '0 0 24 24', elems: [['path', { d: 'M3.293,3.293a1,1 0,0 1,1.414 0L12,10.586l7.293,-7.293a1,1 0,1 1,1.414 1.414L13.414,12l7.293,7.293a1,1 0,0 1,-1.414 1.414L12,13.414l-7.293,7.293a1,1 0,0 1,-1.414 -1.414L10.586,12 3.293,4.707a1,1 0,0 1,0 -1.414z' }]] },
    spSortBy: { fill: true, vb: '0 0 24 24', elems: [['path', { d: 'M7.793,6.207a1,1 0,0 0,1.414 0L12,3.414l2.793,2.793a1,1 0,1 0,1.414 -1.414L12,0.586 7.793,4.793a1,1 0,0 0,0 1.414zM22,13H2v-2h20v2zM9.207,17.793a1,1 0,0 0,-1.414 1.414L12,23.414l4.207,-4.207a1,1 0,0 0,-1.414 -1.414L12,20.586l-2.793,-2.793z' }]] },
    spGridView: { fill: true, vb: '0 0 24 24', elems: [['path', { d: 'M1,2a1,1 0,0 1,1 -1h7a1,1 0,0 1,1 1v7a1,1 0,0 1,-1 1L2,10a1,1 0,0 1,-1 -1L1,2zM3,3v5h5L8,3L3,3zM1,15a1,1 0,0 1,1 -1h7a1,1 0,0 1,1 1v7a1,1 0,0 1,-1 1L2,23a1,1 0,0 1,-1 -1v-7zM3,16v5h5v-5L3,16zM14,2a1,1 0,0 1,1 -1h7a1,1 0,0 1,1 1v7a1,1 0,0 1,-1 1h-7a1,1 0,0 1,-1 -1L14,2zM16,3v5h5L21,3h-5zM14,15a1,1 0,0 1,1 -1h7a1,1 0,0 1,1 1v7a1,1 0,0 1,-1 1h-7a1,1 0,0 1,-1 -1v-7zM16,16v5h5v-5h-5z' }]] },
    spListView: { fill: true, vb: '0 0 24 24', elems: [['path', { d: 'M22,5L8,5L8,3h14v2zM22,21L8,21v-2h14v2zM22,13L8,13v-2h14v2zM5,4a1.5,1.5 0,1 1,-3 0,1.5 1.5,0 0,1 3,0zM5,12a1.5,1.5 0,1 1,-3 0,1.5 1.5,0 0,1 3,0zM5,20a1.5,1.5 0,1 1,-3 0,1.5 1.5,0 0,1 3,0z' }]] },
    spPinActive: { fill: true, vb: '0 0 16 16', elems: [['path', { d: 'M8.822,0.797a2.72,2.72 0,0 1,3.847 0l2.534,2.533a2.72,2.72 0,0 1,0 3.848l-3.678,3.678 -1.337,4.988 -4.486,-4.486L1.28,15.78a0.75,0.75 0,0 1,-1.06 -1.06l4.422,-4.422L0.156,5.812l4.987,-1.337L8.822,0.797z' }]] },
    spDownloaded: { fill: true, vb: '0 0 16 16', elems: [['path', { d: 'M0,8a8,8 0,1 1,16 0A8,8 0,0 1,0 8zM8,3.25a0.75,0.75 0,0 0,-0.75 0.75v5.94L6.055,8.744a0.75,0.75 0,1 0,-1.06 1.06L8,12.811l3.005,-3.006a0.75,0.75 0,1 0,-1.06 -1.06L8.75,9.939L8.75,4A0.75,0.75 0,0 0,8 3.25z' }]] },
    spDownload: { fill: true, vb: '0 0 24 24', elems: [['path', { d: 'M12,3a9,9 0,1 0,0 18,9 9,0 0,0 0,-18zM1,12C1,5.925 5.925,1 12,1s11,4.925 11,11 -4.925,11 -11,11S1,18.075 1,12z' }], ['path', { d: 'M12,6.05a1,1 0,0 1,1 1v7.486l1.793,-1.793a1,1 0,1 1,1.414 1.414L12,18.364l-4.207,-4.207a1,1 0,1 1,1.414 -1.414L11,14.536V7.05a1,1 0,0 1,1 -1z' }]] },
    spHeartActive: { fill: true, vb: '0 0 24 24', elems: [['path', { d: 'M8.667,1.912a6.257,6.257 0,0 0,-7.462 7.677c0.24,0.906 0.683,1.747 1.295,2.457l7.955,9.482a2.015,2.015 0,0 0,3.09 0l7.956,-9.482a6.188,6.188 0,0 0,1.382 -5.234l-0.49,0.097 0.49,-0.099a6.303,6.303 0,0 0,-5.162 -4.98h-0.002a6.24,6.24 0,0 0,-5.295 1.65,0.623 0.623 0,0 1,-0.848 0 6.257,6.257 0,0 0,-2.91 -1.568z' }]] },
    spExplicit: { fill: true, vb: '0 0 32 32', evenodd: true, elems: [['path', { d: 'M4,0C1.791,0 0,1.791 0,4V28C0,30.209 1.791,32 4,32H28C30.209,32 32,30.209 32,28V4C32,1.791 30.209,0 28,0H4ZM22.222,22.192V25.778H10.667V6.222H22.222V9.808H14.258V14.276H21.467V17.669H14.258V22.192H22.222Z' }]] },
    spPlaylist: { fill: true, vb: '0 0 24 24', elems: [['path', { d: 'M6,3h15v15.167a3.5,3.5 0,1 1,-3.5 -3.5L19,14.667L19,5L8,5v13.167a3.5,3.5 0,1 1,-3.5 -3.5L6,14.667L6,3zM6,16.667L4.5,16.667a1.5,1.5 0,1 0,1.5 1.5v-1.5zM19,16.667h-1.5a1.5,1.5 0,1 0,1.5 1.5v-1.5z' }]] },
    spNotificationNew: { fill: true, vb: '0 0 24 24', elems: [['path', { d: 'M17.5,10.5v3.877L19.587,18L4.414,18L6.5,14.378L6.5,8.5a5.5,5.5 0,0 1,5.187 -5.491,5.972 5.972,0 0,1 0.922,-1.985A7.5,7.5 0,0 0,4.5 8.5v5.344L0.954,20h7.582a3.5,3.5 0,1 0,6.929 0h7.581L19.5,13.842v-3.684a5.988,5.988 0,0 1,-2 0.342zM10.5,20.5c0,-0.176 0.03,-0.344 0.085,-0.5h2.83a1.5,1.5 0,1 1,-2.915 0.5z' }], ['path', { d: 'M14.5,4.5a3,3 0,1 0,6 0,3 3,0 0,0 -6,0z' }]] },
    spRecentlyPlayed: { fill: true, vb: '0 0 24 24', elems: [['path', { d: 'M21.001,12a9,9 0,0 0,-9 -9,1 1,0 1,1 0,-2c6.075,0 11,4.925 11,11s-4.925,11 -11,11 -11,-4.925 -11,-11a1,1 0,1 1,2 0,9 9,0 1,0 18,0zM7.58,4.422a1.25,1.25 0,1 1,-1.25 -2.165,1.25 1.25,0 0,1 1.25,2.165z' }], ['path', { d: 'M11.034,6a1,1 0,0 1,2 0v5H16a1,1 0,1 1,0 2h-4.966V6zM2.67,8.083a1.25,1.25 0,1 0,1.25 -2.165,1.25 1.25,0 0,0 -1.25,2.165z' }]] },
    spGears: { fill: true, vb: '0 0 16 16', elems: [['path', { d: 'm15.51,7.484 l-1.09,-0.406a0.549,0.549 0,0 1,-0.3 -0.412,0.529 0.529,0 0,1 0.1,-0.472l0.8,-0.846a0.764,0.764 0,0 0,0.13 -0.87,8.292 8.292,0 0,0 -2.082,-2.645 0.746,0.746 0,0 0,-0.865 -0.064l-0.9,0.55a0.565,0.565 0,0 1,-0.543 -0.016,0.59 0.59,0 0,1 -0.349,-0.42L10.273,0.818a0.764,0.764 0,0 0,-0.194 -0.417,0.748 0.748,0 0,0 -0.396,-0.227 8.095,8.095 0,0 0,-3.339 0,0.748 0.748,0 0,0 -0.396,0.227 0.764,0.764 0,0 0,-0.194 0.416L5.62,1.851a0.633,0.633 0,0 1,-0.369 0.441,0.602 0.602,0 0,1 -0.569,0.017l-0.88,-0.538a0.744,0.744 0,0 0,-0.865 0.065,8.24 8.24,0 0,0 -1.175,1.216c-0.35,0.444 -0.654,0.923 -0.906,1.43a0.768,0.768 0,0 0,0.13 0.87l0.784,0.826a0.537,0.537 0,0 1,0.1 0.484,0.575 0.575,0 0,1 -0.3,0.424l-1.082,0.406a0.752,0.752 0,0 0,-0.359 0.283,0.767 0.767 0,0 0,-0.13 0.442 8.392,8.392 0,0 0,0.743 3.298,0.752 0.752,0 0,0 0.751,0.44l1.294,-0.122a0.445,0.445 0,0 1,0.366 0.19,0.467 0.467,0 0,1 0.11,0.413l-0.4,1.233a0.77,0.77 0,0 0,0.257 0.84,8.134 8.134,0 0,0 3.007,1.468 0.728,0.728 0,0 0,0.537 -0.069,0.75 0.75,0 0,0 0.27,-0.253l0.76,-1.174a0.457,0.457 0,0 1,0.64 0.013l0.75,1.162a0.75,0.75 0,0 0,0.807 0.321,8.175 8.175,0 0,0 3.008,-1.468 0.76,0.76 0,0 0,0.255 -0.84l-0.41,-1.259a0.455,0.455 0,0 1,0.107 -0.397,0.409 0.409,0 0,1 0.354,-0.183l1.3,0.122a0.745,0.745 0,0 0,0.75 -0.44,8.346 8.346,0 0,0 0.743,-3.297 0.77,0.77 0,0 0,-0.128 -0.445,0.754 0.754,0 0,0 -0.36,-0.286ZM14.334,9.559c-0.063,0.28 -0.143,0.554 -0.24,0.823l-0.747,-0.072a1.92,1.92 0,0 0,-0.918 0.161,1.946 1.946 0,0 0,-0.738 0.576 1.945,1.945 0,0 0,-0.37 1.834l0.236,0.725a6.381,6.381 0,0 1,-0.737 0.42,6.49 6.49 0,0 1,-0.784 0.322l-0.447,-0.692a1.889,1.889 0,0 0,-0.69 -0.62A1.86,1.86 0,0 0,8 12.821a1.823,1.823 0,0 0,-0.883 0.21,1.85 1.85 0,0 0,-0.678 0.612l-0.455,0.71a6.662,6.662 0,0 1,-1.522 -0.743l0.228,-0.7a1.98,1.98 0,0 0,-0.376 -1.852,1.96 1.96 0,0 0,-0.743 -0.579 1.933,1.933 0,0 0,-0.923 -0.162l-0.741,0.071a6.846,6.846 0,0 1,-0.376 -1.667l0.563,-0.212c0.31,-0.131 0.583,-0.335 0.8,-0.595a2.145,2.145 0,0 0,0.427 -1.906,2.143 2.143,0 0,0,-0.466 -0.887l-0.4,-0.421a6.66,6.66 0,0 1,1.053 -1.338l0.405,0.248a2.071,2.071 0,0 0,2 0.048,2.132 2.132,0 0,0,1.2 -1.61l0.062,-0.475a6.636,6.636 0,0 1,1.69 0l0.065,0.507a2.2,2.2 0,0 0,0.404 0.94c0.206,0.276 0.474,0.498 0.782,0.649a2.128,2.128 0,0 0,1.966 -0.051l0.429,-0.262a6.76,6.76 0,0 1,1.053 1.337l-0.421,0.443a2.146,2.146 0,0 0,-0.037 2.772c0.214,0.258 0.486,0.46 0.794,0.59l0.57,0.215a6.948,6.948 0,0 1,-0.136 0.845Z' }], ['path', { d: 'M8,6.25a1.75,1.75 0,1 0,0 3.5,1.75 1.75,0 0,0 0,-3.5ZM4.75,8a3.25,3.25 0,1 1,6.5 0,3.25 3.25,0 0,1 -6.5,0Z' }]] },
    spLogo: { fill: true, vb: '0 0 24 24', elems: [['path', { d: 'M12.438,1.009C6.368,0.769 1.251,5.494 1.008,11.565c-0.24,6.07 4.485,11.186 10.556,11.426 6.07,0.242 11.185,-4.484 11.427,-10.554 0.242,-6.07 -4.484,-11.186 -10.553,-11.428ZM17.082,17.123a0.657,0.657 0,0 1,-0.897 0.246,13.22 13.22 0,0 0,-4.71 -1.602 13.197,13.197 0,0 0,-4.968 0.242,0.658 0.658,0 0,1 -0.31,-1.278 14.497,14.497 0,0 1,5.46 -0.265c1.837,0.257 3.579,0.851 5.177,1.76 0.315,0.178 0.425,0.58 0.246,0.896l0.002,0.002ZM18.527,14.236a0.853,0.853 0,0 1,-1.158 0.344,16.214 16.214 0,0 0,-5.475 -1.797 16.188,16.188 0,0 0,-5.758 0.219,0.855 0.855,0 0,1 -1.018,-0.65 0.852,0.852 0,0 1,0.65 -1.018,17.92 17.92,0 0,1 6.362,-0.241 17.87,17.87 0,0 1,6.049 1.985c0.415,0.224 0.57,0.743 0.344,1.158h0.004ZM20.129,10.981a1.052,1.052 0,0 1,-1.418 0.448,19.673 19.673 0,0 0,-6.341 -2.025 19.642,19.642 0,0 0,-6.655 0.199,1.05 1.05 0,1 1,-0.417,-2.06 21.725,21.725 0,0 1,7.364 -0.22,21.72 21.72,0 0,1 7.019,2.24c0.515,0.268 0.715,0.903 0.448,1.418Z' }]] },
    spBookmark: { fill: true, vb: '0 0 24 24', elems: [['path', { d: 'M5,2a2,2 0,0 0,-2 2v18l9,-5 9,5V4a2,2 0,0 0,-2 -2H5z' }]] },
    spCamera: { fill: true, vb: '0 0 24 24', elems: [['path', { d: 'M7.25,3.512 Q7.655,2.821 8.345,2.417 Q9.036,2.012 9.845,2.012 L14.155,2.012 Q14.964,2.012 15.654,2.417 Q16.345,2.821 16.75,3.512 L18.19,6.012 L22.0,6.012 Q22.548,6.012 23.006,6.28 Q23.464,6.548 23.732,7.006 Q24.0,7.464 24.0,8.012 L24.0,20.012 Q24.0,20.56 23.732,21.018 Q23.464,21.476 23.006,21.744 Q22.548,22.012 22.0,22.012 L2.0,22.012 Q1.452,22.012 0.994,21.744 Q0.536,21.476 0.268,21.018 Q0.0,20.56 0.0,20.012 L0.0,8.012 Q0.0,7.464 0.268,7.006 Q0.536,6.548 0.994,6.28 Q1.452,6.012 2.0,6.012 L5.81,6.012 Z M9.845,4.012 Q9.571,4.012 9.339,4.149 Q9.107,4.286 8.976,4.512 L6.964,8.012 L2.0,8.012 L2.0,20.012 L22.0,20.012 L22.0,8.012 L17.036,8.012 L15.024,4.512 Q14.893,4.286 14.661,4.149 Q14.429,4.012 14.155,4.012 Z M12.0,10.012 Q11.19,10.012 10.5,10.416 Q9.81,10.821 9.405,11.511 Q9.0,12.202 9.0,13.011 Q9.0,13.821 9.405,14.511 Q9.81,15.202 10.5,15.607 Q11.19,16.012 12.0,16.012 Q12.81,16.012 13.5,15.607 Q14.19,15.202 14.595,14.511 Q15.0,13.821 15.0,13.011 Q15.0,12.202 14.595,11.511 Q14.19,10.821 13.5,10.416 Q12.81,10.012 12.0,10.012 Z M7.0,13.012 Q7.0,11.655 7.679,10.488 Q8.345,9.357 9.476,8.69 Q10.643,8.012 12.0,8.012 Q13.357,8.012 14.524,8.69 Q15.655,9.357 16.321,10.488 Q17.0,11.655 17.0,13.012 Q17.0,14.369 16.321,15.536 Q15.655,16.667 14.524,17.333 Q13.357,18.012 12.0,18.012 Q10.643,18.012 9.476,17.333 Q8.345,16.667 7.679,15.536 Q7.0,14.369 7.0,13.012 Z' }]] },
    spBlend: { fill: true, vb: '0 0 24 24', elems: [['path', { d: 'M9.783,6.034C10.816,4.222 12.765,3 15,3C18.314,3 21,5.686 21,9C21,11.235 19.778,13.184 17.966,14.217C17.989,14.475 18,14.736 18,15C18,15.499 17.959,15.988 17.881,16.465C20.876,15.309 23,12.403 23,9C23,4.582 19.418,1 15,1C11.597,1 8.691,3.124 7.535,6.119C8.011,6.041 8.501,6 9,6C9.264,6 9.525,6.011 9.783,6.034Z' }], ['path', { d: 'M9.083,10.001C9.055,10 9.028,10 9,10C8.334,10 7.698,10.13 7.116,10.367C7.688,13.69 10.31,16.312 13.633,16.884C13.87,16.302 14,15.666 14,15C14,14.972 14,14.945 13.999,14.917C11.487,14.495 9.505,12.513 9.083,10.001Z' }], ['path', { d: 'M9,21C12.314,21 15,18.314 15,15C15,11.686 12.314,9 9,9C5.686,9 3,11.686 3,15C3,18.314 5.686,21 9,21ZM9,23C13.418,23 17,19.418 17,15C17,10.582 13.418,7 9,7C4.582,7 1,10.582 1,15C1,19.418 4.582,23 9,23Z' }]] },
    spJam: { fill: true, vb: '0 0 24 24', elems: [['path', { d: 'M10.748,13.852L11.475,13.432C11.145,12.825 10.958,12.188 10.913,11.512C10.882,10.958 10.958,10.32 11.108,9.87C11.28,9.338 11.557,8.858 11.948,8.43C12.015,8.363 12.09,8.31 12.158,8.243C12.158,7.928 12.105,7.62 12.052,7.455C11.962,7.178 11.813,6.915 11.61,6.698C11.408,6.48 11.167,6.3 10.89,6.188C10.62,6.068 10.328,6.008 10.028,6.008C9.727,6.008 9.435,6.068 9.165,6.188C8.895,6.308 8.648,6.48 8.445,6.698C8.25,6.915 8.1,7.178 8.002,7.455C7.935,7.643 7.875,8.033 7.898,8.4C7.935,9.06 8.212,9.615 8.618,10.095L8.903,10.432C8.962,10.5 9,10.583 9.023,10.665C9.045,10.748 9.052,10.837 9.03,10.927C9.015,11.017 8.977,11.1 8.932,11.167C8.887,11.235 8.813,11.302 8.738,11.347L6.795,12.472C6.548,12.615 6.345,12.818 6.202,13.065C6.06,13.313 5.985,13.59 5.985,13.875V14.528H9.9C10.14,14.257 10.425,14.025 10.74,13.845L10.748,13.852Z' }], ['path', { d: 'M10.875,17.535V16.882C10.875,16.597 10.95,16.32 11.092,16.073C11.235,15.825 11.438,15.623 11.685,15.48L13.627,14.355C13.703,14.31 13.77,14.25 13.823,14.175C13.875,14.1 13.905,14.017 13.92,13.935C13.935,13.845 13.935,13.755 13.913,13.672C13.89,13.59 13.845,13.507 13.792,13.44L13.507,13.102C13.102,12.623 12.825,12.068 12.788,11.408C12.765,11.04 12.833,10.65 12.892,10.462C12.983,10.185 13.132,9.923 13.335,9.705C13.538,9.488 13.778,9.308 14.055,9.195C14.325,9.075 14.618,9.015 14.917,9.015C15.217,9.015 15.51,9.075 15.78,9.195C16.05,9.315 16.298,9.488 16.5,9.705C16.695,9.923 16.845,10.185 16.942,10.462C17.01,10.65 17.07,11.04 17.048,11.408C17.01,12.068 16.733,12.623 16.327,13.102L16.042,13.44C15.983,13.507 15.945,13.59 15.922,13.672C15.9,13.755 15.892,13.845 15.915,13.935C15.93,14.025 15.967,14.108 16.013,14.175C16.065,14.25 16.132,14.31 16.208,14.355L18.15,15.48C18.397,15.623 18.6,15.825 18.743,16.073C18.885,16.32 18.96,16.597 18.96,16.882V17.535H10.875Z' }], ['path', { d: 'M13.545,2.07C13.683,1.535 14.229,1.213 14.763,1.352C18.593,2.342 21.606,5.341 22.625,9.155C22.768,9.688 22.451,10.237 21.918,10.379C21.384,10.522 20.836,10.205 20.693,9.671C19.86,6.552 17.392,4.097 14.262,3.288C13.728,3.15 13.406,2.604 13.545,2.07Z' }], ['path', { d: 'M2.082,13.62C2.615,13.478 3.163,13.795 3.306,14.328C4.14,17.448 6.607,19.902 9.737,20.712C10.271,20.85 10.593,21.396 10.455,21.93C10.316,22.465 9.771,22.786 9.236,22.648C5.406,21.657 2.393,18.659 1.374,14.845C1.231,14.311 1.548,13.763 2.082,13.62Z' }]] },
    spRadio: { fill: true, vb: '0 0 24 24', elems: [['path', { d: 'M8.75,6.37A6.497,6.497 0,0 0,5.5 12a6.497,6.497 0,0 0,3.25 5.63l1,-1.732A4.498,4.498 0,0 1,7.5 12a4.5,4.5 0,0 1,2.25 -3.898l-1,-1.732zM14.25,8.102 L15.25,6.37A6.497,6.497 0,0 1,18.5 12a6.497,6.497 0,0 1,-3.25 5.63l-1,-1.732A4.498,4.498 0,0 0,16.5 12a4.5,4.5 0,0 0,-2.25 -3.898zM12,10a2,2 0,1 0,0 4,2 2,0 0,0 0,-4z' }], ['path', { d: 'M6.499,2.472A10.996,10.996 0,0 0,1 12c0,4.071 2.212,7.626 5.499,9.528l1,-1.732A8.997,8.997 0,0 1,3 12c0,-3.33 1.81,-6.24 4.5,-7.795L6.498,2.472zM16.501,4.204 L17.501,2.472A10.996,10.996 0,0 1,23 12c0,4.071 -2.212,7.626 -5.499,9.528l-1,-1.732A8.996,8.996 0,0 0,21 12c0,-3.33 -1.81,-6.24 -4.5,-7.796z' }]] },
    spBan: { fill: true, vb: '0 0 24 24', elems: [['path', { d: 'M12,1C5.925,1 1,5.925 1,12s4.925,11 11,11 11,-4.925 11,-11S18.075,1 12,1zM6.382,4.968a9,9 0,0 1,12.65 12.65L6.382,4.968zM4.968,6.382l12.65,12.65a9,9 0,0 1,-12.65 -12.65z' }]] },
    spMoonOff: { fill: true, vb: '0 0 24 24', elems: [['path', { d: 'M22.23,1.412a1,1 0,0 0,-1.413 0l-9.235,9.235a8.735,8.735 0,0 1,-1.132 -4.302,8.695 8.695,0 0,1 0.855,-3.776 1,1 0,0 0,-1.14 -1.403C5.48,2.318 2.002,6.547 2.002,11.59c0,2.43 0.807,4.67 2.167,6.47L1.81,20.418a1,1 0,1 0,1.414 1.414L22.232,2.826a1,1 0,0 0,0 -1.414ZM10.125,12.105l-4.519,4.518A8.734,8.734 0,0 1,8.75 3.816c-0.196,0.811 -0.3,1.66 -0.3,2.53 0,2.118 0.614,4.094 1.674,5.758ZM13.09,15.183 L14.533,13.74a8.735,8.735 0,0 0,6.746 1.087,1 1,0 0,1 1.14,1.404 10.736,10.736 0,0 1,-9.683 6.094c-1.951,0 -3.78,-0.52 -5.357,-1.43l1.482,-1.483 0.136,0.066a8.736,8.736 0,0 0,10.54 -2.404,10.685 10.685,0 0,1 -6.447,-1.891Z' }]] },
    spSongCredits: { fill: true, vb: '0 0 24 24', elems: [['path', { d: 'M22,11.667L22,2h-2v6.667h-1a3,3 0,1 0,3 3zM19,10.667h1v1a1,1 0,1 1,-1 -1zM13,14.667L13,6h-2v5.667h-1a3,3 0,1 0,3 3zM10,13.667h1v1a1,1 0,1 1,-1 -1zM22,22L2,22v-2h20v2zM2,16h2v-2L2,14v2zM8,10L2,10L2,8h6v2zM2,4h15L17,2L2,2v2z' }]] },
    spPreview: { fill: true, vb: '0 0 24 24', elems: [['path', { d: 'M6.703,7.382A6.073,6.073 0,0 0,6.113 10c0,3.292 2.614,6 5.887,6 3.273,0 5.886,-2.708 5.886,-6 0,-0.936 -0.211,-1.825 -0.589,-2.618 0.573,0.341 1.115,0.744 1.634,1.204 0.674,0.596 1.77,1.793 2.683,3.414 -0.913,1.62 -2.01,2.818 -2.683,3.414C17.037,17.093 14.833,18 12,18s-5.037,-0.907 -6.931,-2.586c-0.674,-0.596 -1.77,-1.793 -2.683,-3.414 0.913,-1.62 2.01,-2.818 2.683,-3.414 0.519,-0.46 1.061,-0.863 1.634,-1.204zM12,4C8.671,4 5.996,5.091 3.742,7.089c-0.896,0.794 -2.3,2.353 -3.381,4.453L0.125,12l0.236,0.458c1.082,2.1 2.485,3.659 3.381,4.453C5.996,18.908 8.672,20 12,20c3.329,0 6.004,-1.091 8.258,-3.089 0.896,-0.794 2.3,-2.353 3.38,-4.453l0.237,-0.458 -0.236,-0.458c-1.082,-2.1 -2.485,-3.659 -3.381,-4.453C18.004,5.09 15.328,4 12,4zM12,6c2.125,0 3.886,1.77 3.886,4S14.125,14 12,14s-3.886,-1.77 -3.886,-4S9.875,6 12,6z' }]] },
    spCopyAlt: { fill: true, vb: '0 0 24 24', elems: [['path', { d: 'M8,2a2,2 0,0 1,2 -2h11a2,2 0,0 1,2 2v13a2,2 0,0 1,-2 2h-3v-2h3V2H10v1H8V2z' }], ['path', { d: 'M3,5a2,2 0,0 0,-2 2v13a2,2 0,0 0,2 2h11a2,2 0,0 0,2 -2L16,7a2,2 0,0 0,-2 -2L3,5zM3,7h11v13L3,20L3,7z' }]] },
    spWhatsApp: { fill: true, vb: '0 0 24 24', elems: [['path', { d: 'M2.485,12.087a9.35,9.35 0,0 0,1.363 4.922l-1.714,5.129 5.272,-1.691a9.362,9.362 0,0 0,4.605 1.189c1.295,0 2.53,-0.253 3.704,-0.76a9.6,9.6 0,0 0,3.039 -2.034,9.5 9.5,0 0,0 2.03,-3.044 9.37,9.37 0,0 0,0.754 -3.711c0,-1.295 -0.25,-2.531 -0.753,-3.71a9.607,9.607 0,0 0,-2.03 -3.05,9.502 9.502,0 0,0 -3.038,-2.035 9.331,9.331 0,0 0,-3.706 -0.753,9.33 9.33,0 0,0 -3.706,0.753 9.502,9.502 0,0 0,-3.038 2.035,9.608 9.608,0 0,0 -2.03,3.05 9.367,9.367 0,0 0,-0.753 3.71h0.001zM7.645,18.722 L4.601,19.693 5.594,16.746a7.755,7.755 0,0 1,-1.517 -4.66,7.81 7.81,0 0,1 0.627,-3.088 7.976,7.976 0,0 1,1.692 -2.537,8.032 8.032,0 0,1 2.532,-1.696 7.706,7.706 0,0 1,3.083 -0.633c1.077,0 2.105,0.211 3.083,0.633A7.97,7.97 0,0 1,17.62 6.46a7.991,7.991 0,0 1,1.685 2.537c0.42,0.983 0.629,2.012 0.629,3.089a7.76,7.76 0,0 1,-0.629 3.084,7.99 7.99,0 0,1 -1.685,2.53 7.956,7.956 0,0 1,-2.526 1.698,7.705 7.705,0 0,1 -3.083,0.632 7.772,7.772 0,0 1,-4.366 -1.309z' }]] },
    spInstagram: { fill: true, vb: '0 0 24 24', elems: [['path', { d: 'M12,3.803c2.67,0 2.986,0.01 4.041,0.059 0.975,0.044 1.504,0.207 1.857,0.344 0.435,0.16 0.828,0.416 1.151,0.748 0.332,0.323 0.588,0.716 0.748,1.151 0.137,0.353 0.3,0.882 0.345,1.857 0.047,1.055 0.058,1.37 0.058,4.041 0,2.67 -0.01,2.986 -0.058,4.041 -0.045,0.975 -0.208,1.505 -0.345,1.857A3.315,3.315 0,0 1,17.9 19.8c-0.352,0.137 -0.882,0.3 -1.856,0.344 -1.055,0.048 -1.371,0.058 -4.041,0.058 -2.67,0 -2.987,-0.01 -4.041,-0.058 -0.975,-0.044 -1.505,-0.207 -1.857,-0.344a3.096,3.096 0,0 1,-1.151 -0.748,3.096 3.096,0 0,1 -0.749,-1.151c-0.137,-0.353 -0.3,-0.883 -0.344,-1.857 -0.048,-1.055 -0.058,-1.371 -0.058,-4.041 0,-2.67 0.01,-2.987 0.058,-4.041 0.045,-0.975 0.207,-1.505 0.344,-1.857a3.08,3.08 0,0 1,0.749 -1.151,3.096 3.096,0 0,1 1.15,-0.749c0.353,-0.137 0.883,-0.3 1.858,-0.344 1.054,-0.048 1.37,-0.058 4.04,-0.058H12zM12.002,2c-2.716,0 -3.057,0.012 -4.124,0.06 -1.066,0.05 -1.793,0.22 -2.428,0.466A4.91,4.91 0,0 0,3.678 3.68a4.91,4.91 0,0 0,-1.153 1.772c-0.247,0.635 -0.416,1.363 -0.465,2.427C2.012,8.943 2,9.286 2,12.002c0,2.715 0.012,3.056 0.06,4.123 0.05,1.066 0.218,1.791 0.465,2.426a4.909,4.909 0,0 0,1.153 1.772c0.5,0.508 1.105,0.902 1.772,1.153 0.635,0.248 1.363,0.417 2.428,0.465 1.064,0.049 1.407,0.06 4.123,0.06s3.056,-0.01 4.123,-0.06c1.067,-0.049 1.79,-0.217 2.426,-0.465a5.111,5.111 0,0 0,2.925 -2.925c0.247,-0.635 0.416,-1.363 0.465,-2.427 0.048,-1.064 0.06,-1.407 0.06,-4.123s-0.012,-3.057 -0.06,-4.123c-0.05,-1.067 -0.218,-1.791 -0.465,-2.426a4.902,4.902 0,0 0,-1.153 -1.771,4.91 4.91 0,0 0,-1.772,-1.155c-0.635,-0.247 -1.363,-0.416 -2.428,-0.464 -1.064,-0.048 -1.406,-0.06 -4.122,-0.06L12.002,2z' }], ['path', { d: 'M12,6.867a5.135,5.135 0,1 0,0 10.27,5.135 5.135,0 0,0 0,-10.27zM12,15.337a3.334,3.334 0,1 1,0 -6.67,3.334 3.334,0 0,1 0,6.67zM17.338,7.864a1.2,1.2 0,1 0,0 -2.4,1.2 1.2,0 0,0 0,2.4z' }]] },
    spTiktok: { fill: true, vb: '0 0 24 24', elems: [['path', { d: 'M17,2a4.313,4.313 0,0 0,4.313 4.313v2a6.296,6.296 0,0 1,-4.688 -2.085v8.864c-0.008,2.092 -0.671,3.85 -1.82,5.098 -1.159,1.257 -2.758,1.935 -4.492,1.935a6.312,6.312 0,1 1,0 -12.625v2a4.313,4.313 0,0 0,0 8.625c1.199,0 2.256,-0.46 3.02,-1.29 0.767,-0.832 1.292,-2.096 1.292,-3.781V2H17z' }]] },
    spTwitterX: { fill: true, vb: '0 0 24 24', elems: [['path', { d: 'M13.676,10.622 L20.233,3h-1.554l-5.694,6.618L8.438,3L3.193,3l6.877,10.007L3.193,21h1.554l6.013,-6.989L15.562,21h5.245l-7.132,-10.378ZM11.547,13.096 L10.851,12.099 5.307,4.169h2.387l4.474,6.4 0.696,0.996 5.815,8.319h-2.386l-4.746,-6.788Z' }]] },
    spFacebook: { fill: true, vb: '0 0 24 24', elems: [['path', { d: 'M22,12c0,-5.523 -4.477,-10 -10,-10S2,6.477 2,12c0,4.991 3.657,9.128 8.438,9.878v-6.987h-2.54V12h2.54V9.797c0,-2.506 1.492,-3.89 3.777,-3.89 1.093,0 2.238,0.195 2.238,0.195v2.46h-1.26c-1.243,0 -1.63,0.771 -1.63,1.563V12h2.773l-0.443,2.89h-2.33v6.988C18.343,21.128 22,16.991 22,12z' }]] },
  };

  function buildSvgChild(spec) {
    const [tag, attrs, kids] = spec;
    const node = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        node.setAttribute(k, String(v));
      }
    }
    if (Array.isArray(kids)) {
      for (const c of kids) node.appendChild(buildSvgChild(c));
    }
    return node;
  }

  function svgIc(name, extraClass = '') {
    const spec = ICON_SPECS[name] || ICON_SPECS.note;
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', spec.vb || '0 0 24 24');
    svg.setAttribute('width', '24');
    svg.setAttribute('height', '24');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('class', extraClass ? `ic ${extraClass}` : 'ic');
    if (spec.evenodd) {
      svg.setAttribute('fill-rule', 'evenodd');
      svg.setAttribute('clip-rule', 'evenodd');
    }
    if (spec.fill) {
      svg.setAttribute('fill', 'currentColor');
      svg.setAttribute('stroke', 'none');
    } else {
      svg.setAttribute('fill', 'none');
      svg.setAttribute('stroke', 'currentColor');
      svg.setAttribute('stroke-width', '1.9');
      svg.setAttribute('stroke-linecap', 'round');
      svg.setAttribute('stroke-linejoin', 'round');
    }
    for (const elem of spec.elems) {
      svg.appendChild(buildSvgChild(elem));
    }
    return svg;
  }

  function svgIcSize(name, px, extraClass = '') {
    const s = svgIc(name, extraClass);
    if (px) {
      s.setAttribute('width', String(px));
      s.setAttribute('height', String(px));
      s.style.width = `${px}px`;
      s.style.height = `${px}px`;
    }
    return s;
  }

  function el(tag, attrs, children) {
    const node = document.createElement(tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (v === undefined || v === null) continue;
        if (k === 'text') node.textContent = String(v);
        else if (k === 'className') node.className = String(v);
        else if (k === 'value') node.value = String(v);
        else if (k === 'style' && typeof v === 'string') node.setAttribute('style', v);
        else node.setAttribute(k, String(v));
      }
    }
    if (Array.isArray(children)) {
      for (const ch of children) {
        if (ch !== null && ch !== undefined && ch !== false) {
          node.appendChild(typeof ch === 'string' ? document.createTextNode(ch) : ch);
        }
      }
    }
    return node;
  }

  function clearEl(node) {
    if (!node) return;
    while (node.firstChild) node.removeChild(node.firstChild);
  }

  function haptic(kind = 'light') {
    try {
      if (pageWin.AndroidMedia && typeof pageWin.AndroidMedia.haptic === 'function') {
        pageWin.AndroidMedia.haptic(kind);
      }
    } catch { }
  }

  const fmt = (s) => (isFinite(s) && s >= 0 ? (s / 60 | 0) + ':' + String((s % 60 | 0)).padStart(2, '0') : '0:00');
  const hue = (s) => {
    let h = 0;
    const str = String(s || 'Spotify');
    for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) % 360;
    return h;
  };
  const toSec = (s) => {
    if (!s) return 0;
    const p = String(s).trim().split(':').map(Number);
    if (p.some(isNaN)) return 0;
    return p.length === 2 ? p[0] * 60 + p[1] : p.length === 3 ? p[0] * 3600 + p[1] * 60 + p[2] : 0;
  };

  /* ================== PERSISTENCE (PREFS, OVERRIDES, INDEXEDDB LOCAL MUSIC) ================== */
  const PREFS_KEY = 'mp_player_prefs_v2';
  const LOCAL_META_KEY = 'mp_local_meta_v2';
  const LYR_OVERRIDE_KEY = 'mp_lyr_prov_pick_v2';
  const SP_CACHE_KEY = 'mp_sp_cache_v3';
  const RESUME_STATE_KEY = 'mp_resume_state_v1';
  const GUEST_DISMISS_KEY = 'mp_guest_mode_v2';

  let PR = {
    th: 'dark',
    ac: '#fa2d48',
    col: true,
    rm: false,
    lyrProv: 'auto', // 'auto' | 'spotify' | 'lrclib' | 'kugou' | 'netease' | 'lyrics.ovh'
    lyrOff: 0,
    lyrSize: 'md',   // 'sm' | 'md' | 'lg'
    lyrAutoScroll: true,
    lyrRomanize: false,
    vol: 1.0,
    peekWeb: false,
    brandName: 'lucent',  // fixed Lucent brand
    brandLogo: 'lucent',  // fixed Lucent icon
    cacheLimitMb: 500,    // cache size limit in MB (100..5120 MB)
    shuffleMode: 'off',   // 'off' | 'shuffle' | 'smart'
    eqPreset: 'flat',     // 'flat' | 'bass' | 'vocal' | 'treble' | 'electronic' | 'rock' | 'atmos' | 'custom'
    customEq: [0, 0, 0, 0, 0],
    spatialMode: 'off',   // 'off' | '8d' | 'atmos'
    audio8dSpeed: 'normal', // 'slow' | 'normal' | 'fast'
    monoAudio: false,
    crossfadeSec: 0,
    autoplay: true,
    dataSaver: false,
    explicit: true,
    showLyricsPreview: true,
    privateSession: false,
    amoled: false,
    shakeSkip: false,
    voiceCmd: false,
    voiceWakeWord: 'music', // 'music' | 'buddy' | 'jarvis' | 'player' | 'echo'
    voiceDiagDone: false,
    playerBg: 'blur',
    refreshRateHz: 0, // 0 = follow phone adaptive refresh rate (60/90/120/144Hz+)
    settingsOpenSec: { acct: false, theme: true, voice: true, audio: false, lyr: false, storage: false },
    extNative: false,
    desktopUi: 'tidewater', // 'tidewater' | 'normal' (desktop extension modes)
    adBlock: true,
    gapless: true,
    normalizeVolume: true,
    offlineMode: false,
    listeningActivity: true,
    playbackSpeed: 1,
    repeatMode: 0,
    followedArtists: [],
    excludedPlIds: [],
    privatePlIds: [],
    _savedTs: 0,
  };
  const IS_DESKTOP_EXT = Boolean(pageWin.__MP_DESKTOP_EXT__);
  try {
    const lsObj = JSON.parse(pageWin.localStorage.getItem(PREFS_KEY) || '{}') || {};
    let natObj = {};
    if (!IS_DESKTOP_EXT && pageWin.AndroidMedia && typeof pageWin.AndroidMedia.getPrefsJson === 'function') {
      try {
        const rawNat = pageWin.AndroidMedia.getPrefsJson();
        if (rawNat && rawNat.startsWith('{')) natObj = JSON.parse(rawNat) || {};
      } catch { }
    }
    const lsTs = Number(lsObj._savedTs || 0);
    const natTs = Number(natObj._savedTs || 0);
    if (natTs > lsTs && Object.keys(natObj).length) {
      Object.assign(PR, lsObj, natObj);
      try { pageWin.localStorage.setItem(PREFS_KEY, JSON.stringify(PR)); } catch { }
    } else {
      Object.assign(PR, natObj, lsObj);
    }
  } catch { }
  if (!PR._blurBgMigratedV1) {
    PR.playerBg = 'blur';
    PR._blurBgMigratedV1 = true;
    try { pageWin.localStorage.setItem(PREFS_KEY, JSON.stringify(PR)); } catch { }
  }
  if (IS_DESKTOP_EXT) {
    if (PR.desktopUi !== 'normal' && PR.desktopUi !== 'tidewater') {
      PR.desktopUi = PR.extNative ? 'normal' : 'tidewater';
    }
    PR.extNative = PR.desktopUi === 'normal';
    PR.peekWeb = false;
    PR.shakeSkip = false;
    PR.voiceCmd = false;
  }
  PR.brandName = 'lucent';
  PR.brandLogo = 'lucent';
  delete PR.regionMode;
  delete PR.regionUnlock;
  delete PR.customProxy;
  if (!Number(PR.cacheLimitMb) || Number(PR.cacheLimitMb) < 50) PR.cacheLimitMb = 500;
  PR.cacheLimitMb = Math.max(50, Math.min(5120, Math.round(Number(PR.cacheLimitMb) || 500)));
  if (PR.settingsOpenSec && typeof PR.settingsOpenSec === 'object') {
    delete PR.settingsOpenSec.ai;
    delete PR.settingsOpenSec.region;
  }

  const BRAND_INFO = {
    appName: 'lucent',
    logoId: 'lucent',
    lucentLogoUrl: '',
  };
  try {
    if (pageWin.AndroidMedia && typeof pageWin.AndroidMedia.getAppBrandingJson === 'function') {
      const b = JSON.parse(pageWin.AndroidMedia.getAppBrandingJson() || '{}');
      if (b.lucentLogoUrl) BRAND_INFO.lucentLogoUrl = b.lucentLogoUrl;
    }
  } catch { }

  function applyAppBranding() {
    PR.brandName = 'lucent';
    PR.brandLogo = 'lucent';
    BRAND_INFO.appName = 'lucent';
    BRAND_INFO.logoId = 'lucent';
    savePR();
    try {
      if (document && document.title) document.title = 'Lucent';
    } catch { }
    try {
      if (pageWin.AndroidMedia && typeof pageWin.AndroidMedia.setAppBranding === 'function') {
        pageWin.AndroidMedia.setAppBranding('lucent', 'lucent');
      }
    } catch { }
    updateUI();
  }

  let lyrOverrides = {};
  try {
    lyrOverrides = JSON.parse(pageWin.localStorage.getItem(LYR_OVERRIDE_KEY) || '{}');
  } catch { }

  let localMeta = { pl: [], liked: [], downloaded: [], plExtras: {} };
  try {
    const parsed = JSON.parse(pageWin.localStorage.getItem(LOCAL_META_KEY) || '{}');
    if (Array.isArray(parsed.pl)) localMeta.pl = parsed.pl;
    if (Array.isArray(parsed.liked)) localMeta.liked = parsed.liked;
    if (Array.isArray(parsed.downloaded)) localMeta.downloaded = parsed.downloaded;
    if (parsed.plExtras && typeof parsed.plExtras === 'object') localMeta.plExtras = parsed.plExtras;
  } catch { }

  function savePR() {
    try {
      PR._savedTs = Date.now();
      const json = JSON.stringify(PR);
      pageWin.localStorage.setItem(PREFS_KEY, json);
      if (!IS_DESKTOP_EXT && pageWin.AndroidMedia && typeof pageWin.AndroidMedia.savePrefsJson === 'function') {
        try { pageWin.AndroidMedia.savePrefsJson(json); } catch { }
      }
    } catch { }
  }
  function saveLyrOverrides() {
    try { pageWin.localStorage.setItem(LYR_OVERRIDE_KEY, JSON.stringify(lyrOverrides)); } catch { }
  }
  function saveLocalMeta() {
    try {
      const extras = {};
      for (const p of (S.spPl || [])) {
        const localIds = (p.ids || []).filter((id) => getTrack(id)?.source === 'local');
        if (localIds.length) extras[p.id] = localIds;
      }
      localMeta.pl = S.localPl;
      localMeta.plExtras = extras;
      localMeta.liked = Array.from(S.liked);
      localMeta.downloaded = Array.from(S.downloadedIds || []);
      pageWin.localStorage.setItem(LOCAL_META_KEY, JSON.stringify(localMeta));
    } catch { }
  }

  /* IndexedDB for Persistent Device Audio Files */
  const IDB_NAME = 'SpotifyMusicPlayerLocalDB';
  const IDB_STORE = 'tracks';
  let idbPromise = null;

  function openIdb() {
    if (idbPromise) return idbPromise;
    if (typeof indexedDB === 'undefined') return Promise.resolve(null);
    idbPromise = new Promise((resolve) => {
      try {
        const req = indexedDB.open(IDB_NAME, 1);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(IDB_STORE)) {
            db.createObjectStore(IDB_STORE, { keyPath: 'id' });
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
      } catch {
        resolve(null);
      }
    });
    return idbPromise;
  }

  async function idbPutTrack(record) {
    const db = await openIdb();
    if (!db) return;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).put(record);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
      } catch {
        resolve(false);
      }
    });
  }

  async function idbDeleteTrack(id) {
    const db = await openIdb();
    if (!db) return;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).delete(id);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
      } catch {
        resolve(false);
      }
    });
  }

  async function idbClearAll() {
    const db = await openIdb();
    if (!db) return;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).clear();
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
      } catch {
        resolve(false);
      }
    });
  }

  async function idbLoadAllTracks() {
    const db = await openIdb();
    if (!db) return [];
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(IDB_STORE, 'readonly');
        const req = tx.objectStore(IDB_STORE).getAll();
        req.onsuccess = () => resolve(Array.isArray(req.result) ? req.result : []);
        req.onerror = () => resolve([]);
      } catch {
        resolve([]);
      }
    });
  }

  /* ================== APPLICATION STATE ================== */
  const S = {
    view: 'home',
    tracks: [],          // All known tracks (local + Spotify liked/playlist/recent/search)
    trackMap: new Map(), // id -> track
    localPl: localMeta.pl || [], // [{ id, name, ids: [], isLocal: true }]
    spPl: [],            // [{ id, uri, name, owner, cover, count, editable, isSpotify: true, ids: [] }]
    spRecent: [],        // track IDs
    spHomeShelves: [],   // [{ title, items: [{ id, uri, name, subtitle, cover, type }] }]
    liked: new Set(localMeta.liked || []),
    downloadedIds: new Set(localMeta.downloaded || []),
    spLikedIds: [],
    spLikedLoaded: false,
    spLikedCount: null,
    queue: [],           // track IDs for current playback queue
    origQueue: [],       // unshuffled track IDs to restore on No Shuffle
    upNext: [],          // user-queued track IDs played next in order
    qi: -1,
    shuffle: (PR.shuffleMode || 'off') !== 'off',
    shuffleMode: PR.shuffleMode || 'off', // 'off' | 'shuffle' | 'smart'
    rep: Math.max(0, Math.min(2, Number(PR.repeatMode || 0) || 0)),
    speed: Math.max(0.5, Math.min(2, Number(PR.playbackSpeed || 1) || 1)),
    sleep: 0,
    hist: [],
    playedHistory: [],
    f: 'pl',             // 'pl' | 'so'
    open: null,          // null | 'liked' | playlist id string
    openArtist: null,    // null | artist name/object string for Chordly Artist view
    plSort: 'default',   // 'default' | 'title' | 'artist' | 'dur'
    plFilter: '',
    plReordering: false,
    grid: false,
    az: false,
    q: '',
    searchType: 'all',   // 'all' | 'tracks' | 'artists' | 'albums' | 'playlists'
    searchResults: [],
    searchCatalog: { tracks: [], artists: [], albums: [], playlists: [] },
    searching: false,

    // Playback engine tracking
    engine: 'local',     // 'local' | 'spotify'
    spActiveTrack: null, // live Spotify track { id, uri, title, artist, cover, dur, pos, paused, shuffle, rep, liked }
    localActiveTrack: null,
    restoredPos: 0,
    activeContextUri: null,
    pendingSpPlay: null, // target track/context waiting to confirm playback
    spSyncTimer: null,
    guestDismissed: false,
    loginGateShown: false,
  };

  const STATS_KEY = 'mp_listen_stats_v1';
  let STATS = {
    totalPlays: 0,
    totalSeconds: 0,
    dailySeconds: {},  // 'YYYY-MM-DD' -> seconds
    dailyPlays: {},    // 'YYYY-MM-DD' -> play count
    dailyTracks: {},   // 'YYYY-MM-DD' -> { tid: seconds }
    dayStreak: 0,
    lastStatDay: '',
    trackCounts: {},   // id -> { id, title, artist, cover, count, seconds, lastDay }
    artistCounts: {},  // lowerName -> { name, count, cover, seconds, lastDay }
    recentHistory: [], // track IDs newest first
  };
  try {
    let rawSt = '';
    try { rawSt = pageWin.localStorage.getItem(STATS_KEY) || ''; } catch { }
    if (!rawSt && pageWin.AndroidMedia && typeof pageWin.AndroidMedia.loadStatsJson === 'function') {
      rawSt = pageWin.AndroidMedia.loadStatsJson() || '';
    }
    if (rawSt) {
      const parsedSt = JSON.parse(rawSt);
      if (parsedSt && typeof parsedSt === 'object') Object.assign(STATS, parsedSt);
      if (!STATS.dailySeconds || typeof STATS.dailySeconds !== 'object') STATS.dailySeconds = {};
      if (!STATS.dailyPlays || typeof STATS.dailyPlays !== 'object') STATS.dailyPlays = {};
      if (!STATS.dailyTracks || typeof STATS.dailyTracks !== 'object') STATS.dailyTracks = {};
      if (!STATS.trackCounts || typeof STATS.trackCounts !== 'object') STATS.trackCounts = {};
      if (!STATS.artistCounts || typeof STATS.artistCounts !== 'object') STATS.artistCounts = {};
      if (!Array.isArray(STATS.recentHistory)) STATS.recentHistory = [];
    }
  } catch { }

  let lastStatSaveWallMs = 0;
  function saveStats(force = false) {
    if (PR.privateSession) return;
    const now = Date.now();
    if (!force && now - lastStatSaveWallMs < 3500) return;
    lastStatSaveWallMs = now;
    try {
      const jsonStr = JSON.stringify(STATS);
      try { pageWin.localStorage.setItem(STATS_KEY, jsonStr); } catch { }
      if (pageWin.AndroidMedia && typeof pageWin.AndroidMedia.saveStatsJson === 'function') {
        pageWin.AndroidMedia.saveStatsJson(jsonStr);
      }
    } catch { }
  }

  function todayIsoKey() {
    const d = new Date();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${d.getFullYear()}-${mm}-${dd}`;
  }

  function prevIsoKey(todayKey) {
    const d = new Date(todayKey + 'T12:00:00');
    d.setDate(d.getDate() - 1);
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${d.getFullYear()}-${mm}-${dd}`;
  }

  function isInvalidArtistName(name) {
    const low = String(name || '').trim().toLowerCase();
    return !low || low === 'spotify' || low === 'artist' || low === 'various artists' || low === 'unknown artist' || low === 'music player' || low === 'loading track…' || low === 'loading...';
  }

  function rebuildArtistCountsFromTracks() {
    const nextArtists = {};
    const entries = Object.values(STATS.trackCounts || {});
    for (const tr of entries) {
      if (!tr || !tr.title) continue;
      if (isAdTrackRecord({ title: tr.title, artist: tr.artist, uri: tr.uri || tr.id })) {
        delete STATS.trackCounts[tr.id];
        continue;
      }
      const primary = String(tr.artist || '').split(',')[0].trim();
      if (isInvalidArtistName(primary)) continue;
      const aKey = primary.toLowerCase();
      const prevA = nextArtists[aKey] || { name: primary, count: 0, seconds: 0, cover: '' };
      prevA.count += Number(tr.count || 0);
      prevA.seconds += Number(tr.seconds || 0);
      if (tr.cover && !prevA.cover) prevA.cover = tr.cover;
      nextArtists[aKey] = prevA;
    }
    STATS.artistCounts = nextArtists;
  }

  const verifiedTrackIdSet = new Set();
  const verifyingTrackInFlight = new Map();
  let batchTracksApiDisabled = false;
  let singleTrackApiDisabled = false;

  async function fetchWithTimeoutSafe(url, opts = {}, ms = 3500) {
    const ac = typeof AbortController === 'function' ? new AbortController() : null;
    const timer = ac ? setTimeout(() => { try { ac.abort(); } catch { } }, ms) : null;
    try {
      return await pageFetch(url, ac ? { ...opts, signal: ac.signal } : opts);
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  async function resolveTrackMetaReliable(cleanId, token) {
    if (!/^[A-Za-z0-9]{22}$/.test(cleanId)) return null;
    if (token && AUTH.isAnonymous !== true && !singleTrackApiDisabled) {
      try {
        const r = await fetchWithTimeoutSafe(`https://api.spotify.com/v1/tracks/${encodeURIComponent(cleanId)}`, {
          headers: spHeaders(false),
        }, 3500);
        if (r.ok) {
          const d = await r.json();
          if (d && d.name) return d;
        } else if (r.status === 403 || r.status === 404) {
          singleTrackApiDisabled = true;
        }
      } catch { }
    }
    try {
      const oeRes = await fetchWithTimeoutSafe(`https://open.spotify.com/oembed?url=${encodeURIComponent(`https://open.spotify.com/track/${cleanId}`)}`, {}, 3500);
      if (oeRes.ok) {
        const oe = await oeRes.json();
        if (oe && oe.title) {
          let artistArr = [];
          let albumName = '';
          let durMs = 0;
          const existingStats = STATS.trackCounts?.[cleanId];
          const existingTrack = getTrack(cleanId);
          const sameKnownTitle = Boolean(
            (existingStats && existingStats.title === oe.title && !isInvalidArtistName(existingStats.artist)) ||
            (existingTrack && existingTrack.title === oe.title && !isInvalidArtistName(existingTrack.artist))
          );
          if (!sameKnownTitle && token && AUTH.isAnonymous !== true) {
            try {
              const sr = await fetchWithTimeoutSafe(`https://api.spotify.com/v1/search?q=${encodeURIComponent(oe.title)}&type=track&limit=6`, {
                headers: spHeaders(false),
              }, 3500);
              if (sr.ok) {
                const sj = await sr.json();
                const hit = (sj?.tracks?.items || []).find((x) => x?.id === cleanId);
                if (hit) {
                  artistArr = hit.artists || [];
                  albumName = hit.album?.name || '';
                  durMs = hit.duration_ms || 0;
                }
              }
            } catch { }
          }
          return {
            id: cleanId,
            name: oe.title,
            artists: artistArr,
            album: {
              name: albumName,
              images: oe.thumbnail_url ? [{ url: upgradeSpotifyArtUrl(oe.thumbnail_url), width: 640, height: 640 }] : [],
            },
            duration_ms: durMs,
            explicit: false,
            preview_url: '',
            _partialFromOembed: artistArr.length === 0,
          };
        }
      }
    } catch { }
    return null;
  }

  function applyHealedTrackRecord(d) {
    if (!d || !d.id || !d.name) return null;
    const cleanId = d.id;
    verifiedTrackIdSet.add(cleanId);
    const artistStr = Array.isArray(d.artists) ? d.artists.map((a) => a?.name).filter(Boolean).join(', ') : '';
    const cover = pickBestImage(d.album?.images);
    const primaryUri = d.artists?.[0]?.id ? `spotify:artist:${d.artists[0].id}` : '';
    const existingTr = getTrack(cleanId);
    const titleChanged = Boolean(existingTr && existingTr.title && existingTr.title !== d.name);
    const healed = upsertTrack({
      id: cleanId,
      uri: `spotify:track:${cleanId}`,
      title: d.name,
      artist: artistStr || (!titleChanged && existingTr && !isInvalidArtistName(existingTr.artist) ? existingTr.artist : 'Spotify'),
      album: d.album?.name || existingTr?.album || '',
      cover: cover || existingTr?.cover || '',
      dur: Math.round((d.duration_ms || 0) / 1000) || existingTr?.dur || 0,
      explicit: Boolean(d.explicit),
      artistUri: primaryUri || existingTr?.artistUri || '',
      verifiedArtistName: d.artists?.[0]?.name || (!titleChanged ? existingTr?.verifiedArtistName || '' : ''),
      previewUrl: d.preview_url || existingTr?.previewUrl || '',
      verified: !d._partialFromOembed,
      source: 'spotify',
    });
    let touched = false;
    if (STATS.trackCounts && STATS.trackCounts[cleanId]) {
      if (STATS.trackCounts[cleanId].title !== d.name) {
        STATS.trackCounts[cleanId].title = d.name;
        touched = true;
      }
      if (artistStr && !isInvalidArtistName(artistStr) && STATS.trackCounts[cleanId].artist !== artistStr) {
        STATS.trackCounts[cleanId].artist = artistStr;
        touched = true;
      }
      if (cover && STATS.trackCounts[cleanId].cover !== cover) {
        STATS.trackCounts[cleanId].cover = cover;
        touched = true;
      }
      if (STATS.trackCounts[cleanId].uri !== `spotify:track:${cleanId}`) {
        STATS.trackCounts[cleanId].uri = `spotify:track:${cleanId}`;
        touched = true;
      }
      if (!STATS.trackCounts[cleanId]._healedV2) {
        STATS.trackCounts[cleanId]._healedV2 = true;
        touched = true;
      }
    }
    if (S.spActiveTrack && S.spActiveTrack.id === cleanId) {
      S.spActiveTrack.title = d.name;
      if (artistStr && !isInvalidArtistName(artistStr)) S.spActiveTrack.artist = artistStr;
      if (cover) S.spActiveTrack.cover = cover;
      if (primaryUri) S.spActiveTrack.artistUri = primaryUri;
      if (!d._partialFromOembed) S.spActiveTrack.verified = true;
      updateUI();
    }
    return { healed, touched };
  }

  async function verifyAndHealTrackById(trackId) {
    const cleanId = String(trackId || '').trim();
    if (!/^[A-Za-z0-9]{22}$/.test(cleanId) || verifiedTrackIdSet.has(cleanId)) return null;
    if (verifyingTrackInFlight.has(cleanId)) return verifyingTrackInFlight.get(cleanId);
    const p = (async () => {
      try {
        const token = await ensureToken();
        const d = await resolveTrackMetaReliable(cleanId, token);
        const applied = applyHealedTrackRecord(d);
        if (applied?.touched) {
          rebuildArtistCountsFromTracks();
          saveStats(true);
        }
        return applied?.healed || null;
      } catch {
        return null;
      } finally {
        verifyingTrackInFlight.delete(cleanId);
      }
    })();
    verifyingTrackInFlight.set(cleanId, p);
    return p;
  }

  let statsRepairPromise = null;
  async function repairCorruptedStats(force = false) {
    if (statsRepairPromise) {
      await statsRepairPromise;
      if (!force) return STATS;
    }
    statsRepairPromise = (async () => {
      try {
        scrubAdsFromHistory();
        rebuildArtistCountsFromTracks();
        saveStats(true);
        const token = await ensureToken();

        const statsCandidateIds = new Set();
        for (const [k, v] of Object.entries(STATS.trackCounts || {})) {
          const cleanId = (/^[A-Za-z0-9]{22}$/.test(k) ? k : (String(v?.uri || '').match(/spotify:track:([A-Za-z0-9]{22})/)?.[1] || ''));
          if (!cleanId) continue;
          const needsHeal = !v?._healedV2 || isInvalidArtistName(v?.artist) || (force && !verifiedTrackIdSet.has(cleanId));
          if (needsHeal) statsCandidateIds.add(cleanId);
        }
        const trackCandidateIds = new Set(statsCandidateIds);
        if (!batchTracksApiDisabled) {
          for (const tr of S.tracks) {
            if (tr?.source === 'spotify' && /^[A-Za-z0-9]{22}$/.test(tr.id) && (!tr.verified || isInvalidArtistName(tr.artist))) {
              trackCandidateIds.add(tr.id);
            }
          }
        }
        const ids = Array.from(trackCandidateIds);
        let updatedAny = false;
        const resolvedSet = new Set();
        if (token && AUTH.isAnonymous !== true && !batchTracksApiDisabled && ids.length) {
          for (let i = 0; i < ids.length; i += 50) {
            const chunk = ids.slice(i, i + 50);
            try {
              const r = await fetchWithTimeoutSafe(`https://api.spotify.com/v1/tracks?ids=${encodeURIComponent(chunk.join(','))}`, {
                headers: spHeaders(false),
              }, 4000);
              if (!r.ok) {
                if (r.status === 403 || r.status === 404 || r.status === 400) {
                  batchTracksApiDisabled = true;
                  break;
                }
                continue;
              }
              const j = await r.json();
              for (const d of (j?.tracks || [])) {
                if (!d || !d.id || !d.name) continue;
                resolvedSet.add(d.id);
                const applied = applyHealedTrackRecord(d);
                if (applied?.touched) updatedAny = true;
              }
            } catch { }
          }
        }
        // Fast parallel fallback for any remaining STATS tracks needing repair
        const remainingIds = Array.from(statsCandidateIds).filter((id) => !resolvedSet.has(id));
        for (let i = 0; i < remainingIds.length; i += 10) {
          const batch = remainingIds.slice(i, i + 10);
          await Promise.all(batch.map(async (id) => {
            const d = await resolveTrackMetaReliable(id, token);
            const applied = applyHealedTrackRecord(d);
            if (applied?.touched) updatedAny = true;
          }));
        }
        rebuildArtistCountsFromTracks();
        if (updatedAny) {
          saveSpotifyCache();
        }
        saveStats(true);
        return STATS;
      } finally {
        statsRepairPromise = null;
      }
    })();
    return statsRepairPromise;
  }

  let lastRecordedStatSig = '';
  let statCandidateSig = '';
  let statCandidateSec = 0;
  function recordPlayStat(track, secDelta = 0) {
    if (!track || !track.title || PR.privateSession) return;
    const tLow = String(track.title).trim().toLowerCase();
    if (!tLow || tLow === 'loading track…' || tLow === 'not playing' || tLow === 'advertisement' || tLow === 'spotify') return;
    const canUri = canonicalSpotifyTrackUri(track.uri);
    const tid = (track.id && !String(track.id).startsWith('sp_')) ? String(track.id) : (canUri ? canUri.split(':').pop() : ('sp_' + hue(tLow)));
    const sig = canUri || tid || tLow;
    const primaryArt = String(track.artist || '').split(',')[0].trim();
    const hasRealArtist = !isInvalidArtistName(primaryArt);

    if (secDelta > 0) {
      const addSec = Math.min(8, Number(secDelta) || 0);
      if (addSec <= 0) return;
      STATS.totalSeconds = Number(STATS.totalSeconds || 0) + addSec;
      const dayKey = todayIsoKey();
      if (!STATS.dailySeconds) STATS.dailySeconds = {};
      if (!STATS.dailyPlays) STATS.dailyPlays = {};
      if (!STATS.dailyTracks) STATS.dailyTracks = {};
      STATS.dailySeconds[dayKey] = Number(STATS.dailySeconds[dayKey] || 0) + addSec;
      if (!STATS.dailyTracks[dayKey]) STATS.dailyTracks[dayKey] = {};
      STATS.dailyTracks[dayKey][tid] = Number(STATS.dailyTracks[dayKey][tid] || 0) + addSec;
      const dayKeys = Object.keys(STATS.dailyTracks);
      if (dayKeys.length > 400) {
        dayKeys.sort().slice(0, dayKeys.length - 375).forEach((oldK) => { delete STATS.dailyTracks[oldK]; });
      }
      if (STATS.lastStatDay !== dayKey) {
        if (STATS.lastStatDay === prevIsoKey(dayKey)) {
          STATS.dayStreak = (STATS.dayStreak || 0) + 1;
        } else {
          STATS.dayStreak = 1;
        }
        STATS.lastStatDay = dayKey;
      } else if (!STATS.dayStreak) {
        STATS.dayStreak = 1;
      }

      if (STATS.trackCounts[tid]) {
        STATS.trackCounts[tid].seconds = Number(STATS.trackCounts[tid].seconds || 0) + addSec;
        STATS.trackCounts[tid].lastDay = dayKey;
        if (track.title && STATS.trackCounts[tid].title !== track.title && (track.verified || STATS.trackCounts[tid].title === 'Loading track…')) {
          STATS.trackCounts[tid].title = track.title;
        }
        if (hasRealArtist && (isInvalidArtistName(STATS.trackCounts[tid].artist) || track.verified)) {
          STATS.trackCounts[tid].artist = track.artist;
        }
        if (track.cover && !STATS.trackCounts[tid].cover) STATS.trackCounts[tid].cover = track.cover;
      }
      if (hasRealArtist) {
        const aKey = primaryArt.toLowerCase();
        const exA = STATS.artistCounts[aKey];
        if (exA) {
          exA.seconds = Number(exA.seconds || 0) + addSec;
          exA.lastDay = dayKey;
          if (track.cover && !exA.cover) exA.cover = track.cover;
        }
      }

      // Commit track + artist play count once genuinely listened to for >= 1.5s
      if (statCandidateSig !== sig) {
        statCandidateSig = sig;
        statCandidateSec = addSec;
      } else {
        statCandidateSec += addSec;
      }
      if (statCandidateSec >= 1.5 && lastRecordedStatSig !== sig) {
        lastRecordedStatSig = sig;
        STATS.totalPlays = (STATS.totalPlays || 0) + 1;
        STATS.dailyPlays[dayKey] = Number(STATS.dailyPlays[dayKey] || 0) + 1;
        const prevT = STATS.trackCounts[tid] || { id: tid, uri: canUri || track.uri || '', title: track.title, artist: hasRealArtist ? track.artist : 'Spotify', cover: track.cover || '', count: 0, seconds: 0, lastDay: dayKey };
        prevT.count += 1;
        prevT.lastDay = dayKey;
        if (canUri || track.uri) prevT.uri = canUri || track.uri;
        if (track.title) prevT.title = track.title;
        if (hasRealArtist && (isInvalidArtistName(prevT.artist) || track.verified)) prevT.artist = track.artist;
        if (track.cover) prevT.cover = track.cover;
        STATS.trackCounts[tid] = prevT;

        if (hasRealArtist) {
          const aKey = primaryArt.toLowerCase();
          const prevA = STATS.artistCounts[aKey] || { name: primaryArt, count: 0, seconds: 0, cover: track.cover || '', lastDay: dayKey };
          prevA.count += 1;
          prevA.lastDay = dayKey;
          if (track.cover) prevA.cover = track.cover;
          STATS.artistCounts[aKey] = prevA;
        } else if (tid && /^[A-Za-z0-9]{22}$/.test(tid)) {
          verifyAndHealTrackById(tid);
        }

        STATS.recentHistory = [tid, ...(STATS.recentHistory || []).filter((x) => x !== tid)].slice(0, 80);
        saveStats(true);
        return;
      }
      saveStats(false);
      return;
    }

    if (statCandidateSig !== sig) {
      statCandidateSig = sig;
      statCandidateSec = 0;
    }
  }

  try {
    if (pageWin.AndroidMedia && typeof pageWin.AndroidMedia.getDownloadedTrackIds === 'function') {
      const nativeDl = JSON.parse(pageWin.AndroidMedia.getDownloadedTrackIds() || '[]');
      if (Array.isArray(nativeDl)) nativeDl.forEach((id) => S.downloadedIds.add(id));
    }
  } catch { }

  let lastResumeSaveTs = 0;
  function savePlaybackResumeState(force = false) {
    const now = Date.now();
    if (!force && now - lastResumeSaveTs < 2400) return;
    lastResumeSaveTs = now;
    try {
      const cur = getCurrentTrack();
      if (!cur || !cur.title) return;
      const payload = {
        engine: S.engine,
        activeContextUri: S.activeContextUri || null,
        queue: (S.queue || []).slice(0, 50),
        qi: S.qi,
        pos: Math.max(0, Number(getCurrentPosition()) || 0),
        dur: Math.max(0, Number(getCurrentDuration()) || Number(cur.dur) || 0),
        track: {
          id: cur.id,
          uri: cur.uri || '',
          title: cur.title,
          artist: cur.artist || 'Spotify',
          album: cur.album || '',
          cover: cur.cover || '',
          dur: cur.dur || getCurrentDuration() || 0,
          source: cur.source || S.engine,
          previewUrl: cur.previewUrl || '',
        },
        ts: now,
      };
      const jsonStr = JSON.stringify(payload);
      try { pageWin.localStorage.setItem(RESUME_STATE_KEY, jsonStr); } catch { }
      try {
        if (pageWin.AndroidMedia && typeof pageWin.AndroidMedia.saveResumeStateJson === 'function') {
          pageWin.AndroidMedia.saveResumeStateJson(jsonStr);
        }
      } catch { }
    } catch { }
  }

  function restorePlaybackResumeState() {
    try {
      let raw = '';
      try { raw = pageWin.localStorage.getItem(RESUME_STATE_KEY) || ''; } catch { }
      if (!raw && pageWin.AndroidMedia && typeof pageWin.AndroidMedia.loadResumeStateJson === 'function') {
        raw = pageWin.AndroidMedia.loadResumeStateJson() || '';
      }
      if (!raw) return false;
      const saved = JSON.parse(raw);
      if (!saved || !saved.track || !saved.track.id) return false;
      if (saved.ts && Date.now() - saved.ts > 14 * 24 * 3600 * 1000) return false;

      const t = upsertTrack({
        ...saved.track,
        cover: upgradeSpotifyArtUrl(saved.track.cover || ''),
      });
      if (Array.isArray(saved.queue) && saved.queue.length) {
        S.queue = saved.queue;
        S.qi = typeof saved.qi === 'number' && saved.qi >= 0 && saved.qi < S.queue.length ? saved.qi : Math.max(0, S.queue.indexOf(t.id));
      } else {
        S.queue = [t.id];
        S.qi = 0;
      }
      if (saved.activeContextUri) S.activeContextUri = saved.activeContextUri;
      S.restoredPos = Math.max(0, Number(saved.pos) || 0);

      if (saved.engine === 'spotify' || t.source === 'spotify') {
        S.engine = 'spotify';
        S.spActiveTrack = {
          id: t.id,
          uri: t.uri || '',
          title: t.title,
          artist: t.artist || 'Spotify',
          cover: t.cover || '',
          dur: saved.dur || t.dur || 0,
          pos: S.restoredPos,
          paused: true,
          source: 'spotify',
          isRestored: true,
        };
        SP_MEDIA.position = S.restoredPos;
        if (saved.dur > 0) SP_MEDIA.duration = saved.dur;
      } else {
        S.engine = 'local';
        if (t.src) {
          A.src = t.src;
          A.addEventListener('loadedmetadata', () => {
            if (S.restoredPos > 0 && isFinite(A.duration) && S.restoredPos < A.duration) {
              try { A.currentTime = S.restoredPos; } catch { }
            }
          }, { once: true });
        }
      }
      return true;
    } catch {
      return false;
    }
  }

  try {
    S.guestDismissed = pageWin.sessionStorage.getItem(GUEST_DISMISS_KEY) === '1';
  } catch { }

  function isAdTrackRecord(t) {
    if (!t || typeof t !== 'object') return false;
    return isSpotifyAdData({ uri: t.uri || t.id, title: t.title || t.name, track: t });
  }

  function scrubAdsFromHistory() {
    if (Array.isArray(S.spRecent) && S.spRecent.length) {
      S.spRecent = S.spRecent.filter((id) => {
        if (!id || String(id).includes(':ad:') || String(id).includes('interruption')) return false;
        const tr = S.trackMap.get(id);
        return !(tr && isAdTrackRecord(tr));
      });
    }
    if (Array.isArray(S.tracks) && S.tracks.length) {
      S.tracks = S.tracks.filter((tr) => !isAdTrackRecord(tr));
    }
    for (const [k, v] of S.trackMap.entries()) {
      if (isAdTrackRecord(v) || String(k).includes(':ad:')) S.trackMap.delete(k);
    }
  }

  function upsertTrack(t) {
    if (!t || !t.id) return t;
    if (isAdTrackRecord(t)) return null;
    const prev = S.trackMap.get(t.id);
    const merged = prev ? { ...prev, ...t } : t;
    if (prev && prev.lyrics && !t.lyrics) merged.lyrics = prev.lyrics;
    if (!prev) S.tracks.push(merged);
    else {
      const idx = S.tracks.findIndex((x) => x.id === t.id);
      if (idx >= 0) S.tracks[idx] = merged;
    }
    S.trackMap.set(t.id, merged);
    return merged;
  }

  function getTrack(id) {
    return S.trackMap.get(id) || null;
  }

  function recordRecentTrack(id) {
    if (!id || id.startsWith('sp_')) return;
    if (String(id).includes(':ad:') || String(id).includes('interruption')) return;
    const tr = S.trackMap.get(id);
    if (tr && isAdTrackRecord(tr)) return;
    S.spRecent = [id, ...(S.spRecent || []).filter((x) => x !== id)].slice(0, 20);
    scrubAdsFromHistory();
  }

  function pushPlayedHistory(id) {
    if (!id) return;
    const hist = S.playedHistory || (S.playedHistory = []);
    if (hist[hist.length - 1] !== id) {
      hist.push(id);
      if (hist.length > 40) hist.splice(0, hist.length - 40);
    }
  }

  function getLocalTracks() {
    return (S.tracks || []).filter((t) => t && t.source === 'local');
  }

  function getLocalSongsPlaylist() {
    const locs = getLocalTracks();
    return {
      id: 'local_songs',
      name: 'Local Songs',
      owner: 'This Device',
      description: 'Audio files stored on your device. Open any song to add it to other playlists.',
      cover: locs[0]?.cover || '',
      ids: locs.map((t) => t.id),
      isLocal: true,
      isVirtualLocal: true,
      count: locs.length,
    };
  }

  function getAllPlaylists() {
    const merged = [...S.spPl];
    for (const lp of S.localPl) {
      if (!merged.some((p) => p.id === lp.id)) merged.push(lp);
    }
    return merged;
  }

  function findPlaylist(plId) {
    if (plId === 'local_songs') return getLocalSongsPlaylist();
    return getAllPlaylists().find((p) => p.id === plId) || null;
  }

  async function addTrackToTargetPlaylist(pl, track) {
    if (!pl || !track) return false;
    if (pl.id === 'local_songs') {
      toast('Imported device songs appear automatically in Local Songs');
      return false;
    }
    if (!pl.ids) pl.ids = [];
    const canonicalId = normalizeTrackIdForCompare(track) || track.id;
    if (track.source !== 'local' && pl.isSpotify && (track.uri || canonicalId)) {
      if (!pl.ids.includes(canonicalId)) pl.ids.push(canonicalId);
      await mutateSpotifyPlaylistTracks(pl.id, 'ADD', [track.uri || `spotify:track:${canonicalId}`]);
    } else {
      const addId = track.id || canonicalId;
      if (!pl.ids.includes(addId)) pl.ids.push(addId);
      if (!localMeta.plExtras || typeof localMeta.plExtras !== 'object') localMeta.plExtras = {};
      if (pl.isSpotify) {
        const list = Array.isArray(localMeta.plExtras[pl.id]) ? localMeta.plExtras[pl.id] : [];
        if (!list.includes(addId)) list.push(addId);
        localMeta.plExtras[pl.id] = list;
      }
      saveLocalMeta();
    }
    return true;
  }

  function getCurrentTrack() {
    if (S.engine === 'spotify') {
      return S.spActiveTrack && S.spActiveTrack.title ? S.spActiveTrack : null;
    }
    if (S.localActiveTrack && S.queue[S.qi] === S.localActiveTrack.id) {
      return S.localActiveTrack;
    }
    return (S.qi >= 0 ? getTrack(S.queue[S.qi]) : null) || S.localActiveTrack || null;
  }

  /* ================== SPOTIFY API INTEGRATION ================== */
  function pageFetch(url, options) {
    if (
      typeof pageWin.fetch === 'function' &&
      /^https:\/\/[a-z0-9-]+(?:\.[a-z0-9-]+)*\.spotify\.com\/(?:connect-state|track-playback)\/v1\//i.test(String(url || ''))
    ) {
      return pageWin.fetch(url, options || {});
    }
    if (nativeFetch) {
      try {
        const opts = typeof cloneInto === 'function' ? cloneInto(options || {}, pageWin) : options || {};
        return nativeFetch.call(pageWin, url, opts);
      } catch { }
    }
    return window.fetch(url, options || {});
  }

  function upgradeSpotifyArtUrl(url) {
    if (!url || typeof url !== 'string') return '';
    let u = url.trim();
    if (!u) return '';
    if (u.startsWith('spotify:image:')) {
      u = 'https://i.scdn.co/image/' + u.slice('spotify:image:'.length);
    }
    // Upgrade low-res Spotify album artwork hashes (64px / 300px) to 640px HD.
    if (/ab67616d0000(?:4851|1e02)/.test(u)) {
      u = u.replace(/ab67616d0000(?:4851|1e02)/, 'ab67616d0000b273');
    }
    return u;
  }

  function pickBestImage(sources) {
    if (!sources) return '';
    if (typeof sources === 'string') return upgradeSpotifyArtUrl(sources);
    if (!Array.isArray(sources) || !sources.length) return '';
    let bestUrl = '';
    let bestScore = -1;
    for (let i = 0; i < sources.length; i++) {
      const item = sources[i];
      if (!item) continue;
      const rawUrl = typeof item === 'string' ? item : (item.url || item.src || '');
      if (!rawUrl) continue;
      const w = Number(item.width) || 0;
      const h = Number(item.height) || 0;
      let score = w && h ? w * h : (w || h || 0);
      // When Spotify omits dimensions on mosaic/album arrays, larger sources appear near index 0 or last;
      // check embedded size tokens or sizes string before falling back.
      if (!score && typeof item.sizes === 'string') {
        const m = item.sizes.match(/(\d+)x(\d+)/);
        if (m) score = Number(m[1]) * Number(m[2]);
      }
      if (!score) score = i + 1;
      if (score >= bestScore) {
        bestScore = score;
        bestUrl = rawUrl;
      }
    }
    return upgradeSpotifyArtUrl(bestUrl);
  }

  function getCacheLimitMb() {
    const n = Number(PR.cacheLimitMb);
    return isFinite(n) && n >= 50 ? Math.min(5120, Math.round(n)) : 500;
  }

  function formatSizeMbLabel(mb) {
    const val = Number(mb) || 0;
    if (val >= 1024) return `${(val / 1024).toFixed(1)} GB`;
    return `${Math.round(val * 10) / 10} MB`;
  }

  function getOfflineCacheStats() {
    const fallback = { trackCount: S.downloadedIds?.size || 0, totalMb: 0, limitMb: getCacheLimitMb() };
    try {
      if (pageWin.AndroidMedia && typeof pageWin.AndroidMedia.getOfflineCacheStatsJson === 'function') {
        const parsed = JSON.parse(pageWin.AndroidMedia.getOfflineCacheStatsJson() || '{}');
        return {
          trackCount: Number(parsed.trackCount || 0),
          totalMb: Number(parsed.totalMb || 0),
          limitMb: Number(parsed.limitMb || getCacheLimitMb()),
        };
      }
    } catch { }
    return fallback;
  }

  function enforceCacheLimitMb(newLimitMb, quiet = false) {
    const cleanMb = Math.max(50, Math.min(5120, Math.round(Number(newLimitMb) || PR.cacheLimitMb || 500)));
    PR.cacheLimitMb = cleanMb;
    savePR();
    try {
      if (pageWin.AndroidMedia && typeof pageWin.AndroidMedia.setOfflineCacheLimitMb === 'function') {
        pageWin.AndroidMedia.setOfflineCacheLimitMb(cleanMb);
      }
    } catch { }
    const memCap = Math.max(40, Math.min(400, Math.round(cleanMb * 0.45)));
    if (S.spRecent.length > memCap) S.spRecent = S.spRecent.slice(0, memCap);
    const keepSet = new Set([...(S.queue || []), ...(S.upNext || []), ...S.spRecent, ...(S.spLikedIds || []).slice(0, memCap)]);
    if (getCurrentTrack()?.id) keepSet.add(getCurrentTrack().id);
    let keptSpotify = 0;
    const filtered = [];
    for (let i = S.tracks.length - 1; i >= 0; i--) {
      const tr = S.tracks[i];
      if (!tr) continue;
      if (tr.source === 'local' || keepSet.has(tr.id)) {
        filtered.unshift(tr);
      } else if (keptSpotify < memCap) {
        filtered.unshift(tr);
        keptSpotify++;
      } else {
        S.trackMap.delete(tr.id);
      }
    }
    S.tracks = filtered;
    saveSpotifyCache();
    if (!quiet) toast(`Cache limit set to ${formatSizeMbLabel(cleanMb)}`);
  }

  let cacheReqCounter = 1;
  pageWin.__mpOnCacheDone = function (_cbId, payloadJson) {
    try {
      const d = typeof payloadJson === 'string' ? JSON.parse(payloadJson) : payloadJson;
      if (d?.ok && d.trackId) {
        S.downloadedIds.add(d.trackId);
        saveLocalMeta();
      }
    } catch { }
  };

  function cacheTrackAudioQuiet(track) {
    try {
      if (!track?.id) return;
      const url = track.streamUrl || track.src || track.previewUrl || '';
      if (!url || !url.startsWith('http') || url.includes('__local_audio')) return;
      if (pageWin.AndroidMedia && typeof pageWin.AndroidMedia.cacheAudioTrack === 'function') {
        pageWin.AndroidMedia.cacheAudioTrack(url, String(track.id), 'cache_' + (cacheReqCounter++));
      }
    } catch { }
  }

  const SP_LAST_USER_KEY = 'mp_last_sp_user_v1';

  function spCacheKeyForUser(uname) {
    const clean = String(uname || '').trim().toLowerCase();
    return clean ? `${SP_CACHE_KEY}_u_${clean}` : SP_CACHE_KEY;
  }

  function resolveBootAccountUsername() {
    if (AUTH.username) return String(AUTH.username).trim().toLowerCase();
    try {
      const saved = getSavedAccountsList();
      const activeAcc = saved.find((a) => a && a.active && a.username);
      if (activeAcc && activeAcc.username) return String(activeAcc.username).trim().toLowerCase();
    } catch { }
    try {
      const last = pageWin.localStorage.getItem(SP_LAST_USER_KEY);
      if (last) return String(last).trim().toLowerCase();
    } catch { }
    return '';
  }

  function clearAllSpotifyCaches() {
    try {
      pageWin.localStorage.removeItem(SP_CACHE_KEY);
      for (let i = pageWin.localStorage.length - 1; i >= 0; i--) {
        const k = pageWin.localStorage.key(i);
        if (k && (k === SP_CACHE_KEY || k.startsWith(`${SP_CACHE_KEY}_u_`))) {
          pageWin.localStorage.removeItem(k);
        }
      }
    } catch { }
  }

  function saveSpotifyCache() {
    try {
      if (AUTH.isAnonymous === true) return;
      const limit = Math.max(40, Math.min(400, Math.round(getCacheLimitMb() * 0.45)));
      const tracksById = {};
      const addCachedTrack = (id) => {
        if (Object.keys(tracksById).length >= limit) return;
        const t = getTrack(id);
        if (t && t.source === 'spotify') {
          tracksById[id] = {
            id: t.id,
            uri: t.uri,
            title: t.title,
            artist: t.artist,
            album: t.album || '',
            cover: t.cover || '',
            dur: t.dur || 0,
            artistUri: t.artistUri || '',
            source: 'spotify',
          };
        }
      };
      S.spRecent.slice(0, limit).forEach(addCachedTrack);
      S.spLikedIds.slice(0, limit).forEach(addCachedTrack);
      S.spPl.slice(0, 20).forEach((p) => (p.ids || []).slice(0, 40).forEach(addCachedTrack));

      const uname = AUTH.username || resolveBootAccountUsername() || '';
      const payload = {
        profile: {
          username: AUTH.username || uname || null,
          displayName: AUTH.displayName || null,
          pfpUrl: AUTH.pfpUrl || null,
        },
        pl: S.spPl.slice(0, 50).map((p) => ({
          id: p.id,
          uri: p.uri,
          name: p.name,
          description: p.description || '',
          owner: p.owner,
          cover: p.cover,
          customCover: Boolean(p.customCover),
          count: p.count || 0,
          isPublic: p.isPublic !== false,
          editable: p.editable !== false,
          isSpotify: true,
          ids: (p.ids || []).slice(0, 80),
          loaded: Boolean(p.loaded),
        })),
        recentIds: S.spRecent.slice(0, 24),
        likedIds: S.spLikedIds.slice(0, Math.max(limit, 40)),
        likedCount: S.spLikedCount,
        homeShelves: S.spHomeShelves.slice(0, 8),
        tracks: Object.values(tracksById).slice(0, limit),
        ts: Date.now(),
      };
      const rawPayload = JSON.stringify(payload);
      if (uname) {
        pageWin.localStorage.setItem(spCacheKeyForUser(uname), rawPayload);
        pageWin.localStorage.setItem(SP_LAST_USER_KEY, uname.toLowerCase());
      }
      pageWin.localStorage.setItem(SP_CACHE_KEY, rawPayload);
    } catch { }
  }

  function isArtistFollowed(name) {
    const key = String(name || '').split(',')[0].trim().toLowerCase();
    return Boolean(key && Array.isArray(PR.followedArtists) && PR.followedArtists.includes(key));
  }

  function toggleFollowArtist(name, artistUriOpt = '') {
    const clean = String(name || '').split(',')[0].trim();
    const key = clean.toLowerCase();
    if (!key) return false;
    if (!Array.isArray(PR.followedArtists)) PR.followedArtists = [];
    const idx = PR.followedArtists.indexOf(key);
    let nowFol = false;
    if (idx >= 0) PR.followedArtists.splice(idx, 1);
    else {
      PR.followedArtists.unshift(key);
      nowFol = true;
    }
    savePR();
    const resolvedUri =
      artistUriOpt ||
      S.tracks.find((t) => trackMatchesArtistName(t, clean) && t.artistUri)?.artistUri ||
      artistInfoCache.get(normalizeArtistKey(clean) || key)?.uri ||
      '';
    if (resolvedUri && resolvedUri.startsWith('spotify:artist:') && AUTH.isAnonymous !== true) {
      callSpotifyService('LibraryAPI', nowFol ? 'add' : 'remove', { uris: [resolvedUri] })
        .catch(() => pathfinderQuery(nowFol ? 'addToLibrary' : 'removeFromLibrary', GQL_OPS.addToLibrary, { uris: [resolvedUri] }))
        .catch(() => { });
    }
    toast(nowFol ? `Following ${clean}` : `Unfollowed ${clean}`);
    return nowFol;
  }

  function getArtistDirectory() {
    const byKey = new Map();
    const addArtist = (rawName, cover, trackId, artistUri, extraPlay = 0) => {
      const clean = String(rawName || '').trim();
      if (!clean || clean === 'Spotify' || clean === 'Local file' || clean === 'Device Audio') return;
      const key = clean.toLowerCase();
      let entry = byKey.get(key);
      if (!entry) {
        entry = {
          name: clean,
          cover: cover || '',
          artistUri: artistUri || '',
          trackIds: [],
          plays: (STATS.artistCounts?.[key]?.count || 0) + extraPlay,
          followed: isArtistFollowed(clean),
        };
        byKey.set(key, entry);
      }
      if (cover && !entry.cover) entry.cover = cover;
      if (artistUri && !entry.artistUri) entry.artistUri = artistUri;
      if (trackId && !entry.trackIds.includes(trackId)) entry.trackIds.push(trackId);
    };

    for (const tr of S.tracks) {
      const parts = String(tr.artist || '').split(',').map((s) => s.trim()).filter(Boolean);
      parts.forEach((p, idx) => addArtist(p, tr.cover || '', tr.id, idx === 0 ? (tr.artistUri || '') : ''));
    }
    for (const [k, info] of Object.entries(STATS.artistCounts || {})) {
      if (info && info.name) addArtist(info.name, info.cover || '', null, '', 0);
    }
    if (Array.isArray(PR.followedArtists)) {
      for (const fk of PR.followedArtists) {
        if (!byKey.has(fk)) {
          addArtist(fk.replace(/\b\w/g, (m) => m.toUpperCase()), '', null, '');
        }
      }
    }
    const list = Array.from(byKey.values());
    list.sort((a, b) => {
      if (a.followed !== b.followed) return a.followed ? -1 : 1;
      if (a.plays !== b.plays) return b.plays - a.plays;
      return b.trackIds.length - a.trackIds.length;
    });
    return list;
  }

  function hydrateSpotifyCache() {
    try {
      if (AUTH.isAnonymous === true) return false;
      const bootUname = resolveBootAccountUsername();
      let raw = bootUname ? pageWin.localStorage.getItem(spCacheKeyForUser(bootUname)) : null;
      if (!raw) raw = pageWin.localStorage.getItem(SP_CACHE_KEY);
      if (!raw) return false;
      const cache = JSON.parse(raw);
      if (!cache || typeof cache !== 'object') return false;
      if (bootUname && cache.profile?.username && String(cache.profile.username).toLowerCase() !== bootUname) {
        return false;
      }
      if (cache.profile) {
        if (!AUTH.username && cache.profile.username) AUTH.username = cache.profile.username;
        if (!AUTH.displayName && cache.profile.displayName) AUTH.displayName = cache.profile.displayName;
        if (!AUTH.pfpUrl && cache.profile.pfpUrl) AUTH.pfpUrl = upgradeSpotifyArtUrl(cache.profile.pfpUrl);
      }
      if (Array.isArray(cache.tracks)) {
        for (const t of cache.tracks) {
          if (t && t.id) upsertTrack({ ...t, cover: upgradeSpotifyArtUrl(t.cover) });
        }
      }
      if (Array.isArray(cache.pl) && cache.pl.length) {
        S.spPl = cache.pl.map((p) => {
          const extras = Array.isArray(localMeta.plExtras?.[p.id]) ? localMeta.plExtras[p.id] : [];
          const baseIds = Array.isArray(p.ids) ? [...p.ids] : [];
          for (const exId of extras) if (!baseIds.includes(exId)) baseIds.push(exId);
          return {
            ...p,
            ids: baseIds,
            cover: p.customCover && p.cover ? p.cover : upgradeSpotifyArtUrl(p.cover || ''),
            customCover: Boolean(p.customCover),
          };
        });
      }
      if (Array.isArray(cache.recentIds) && cache.recentIds.length) {
        S.spRecent = cache.recentIds.slice(0, 24);
      }
      if (Array.isArray(cache.likedIds) && cache.likedIds.length) {
        S.spLikedIds = cache.likedIds;
        S.spLikedLoaded = true;
        cache.likedIds.forEach((id) => S.liked.add(id));
        if (!S.spRecent.length) S.spRecent = cache.likedIds.slice(0, 12);
      }
      if (typeof cache.likedCount === 'number') S.spLikedCount = cache.likedCount;
      if (Array.isArray(cache.homeShelves) && cache.homeShelves.length) {
        S.spHomeShelves = cache.homeShelves;
      }
      return Boolean(S.spPl.length || S.spLikedIds.length || S.spHomeShelves.length || AUTH.pfpUrl);
    } catch {
      return false;
    }
  }

  function readInitialSessionState() {
    try {
      const elNode = document.getElementById('initialState');
      if (!elNode || !elNode.textContent) return;
      const json = JSON.parse(atob(elNode.textContent.trim()));
      const session = json && json.session;
      if (!session) return;
      if (typeof session.isAnonymous === 'boolean') AUTH.isAnonymous = session.isAnonymous;
      if (session.product) AUTH.product = session.product;
      if (session.accessToken) AUTH.accessToken = session.accessToken;
      const prof = session.me?.profile;
      const uname =
        prof?.id ||
        session.me?.account?.username ||
        session.me?.username ||
        null;
      if (uname) AUTH.username = uname;
      if (prof?.name && !AUTH.displayName) AUTH.displayName = prof.name;
      const avatar = pickBestImage(prof?.avatar?.sources || prof?.images);
      if (avatar && !AUTH.pfpUrl) AUTH.pfpUrl = avatar;
    } catch { }
  }

  async function ensureToken() {
    readInitialSessionState();
    try {
      const tp = getSpotifyService('TokenProvider');
      if (tp && typeof tp.getToken === 'function') {
        const t = await tp.getToken();
        if (t?.accessToken) {
          AUTH.accessToken = t.accessToken;
          if (t.clientId) AUTH.clientId = t.clientId;
          if (typeof t.isAnonymous === 'boolean') AUTH.isAnonymous = t.isAnonymous;
          return t.accessToken;
        }
      }
    } catch { }
    if (AUTH.accessToken) return AUTH.accessToken;
    try {
      const r = await pageFetch('/get_access_token?reason=transport&productType=web_player');
      if (r.ok) {
        const d = await r.json();
        if (d && d.accessToken) {
          AUTH.accessToken = d.accessToken;
          if (d.clientId) AUTH.clientId = d.clientId;
          if (typeof d.isAnonymous === 'boolean') AUTH.isAnonymous = d.isAnonymous;
          return d.accessToken;
        }
      }
    } catch { }
    return AUTH.accessToken;
  }

  async function resolveUsername() {
    readInitialSessionState();
    if (AUTH.username && AUTH.pfpUrl && AUTH.displayName) return AUTH.username;
    const tok = await ensureToken();
    if (!tok) return AUTH.username;
    try {
      const r = await pageFetch('https://api.spotify.com/v1/me', {
        headers: { Authorization: `Bearer ${tok}` },
      });
      if (r.ok) {
        const d = await r.json();
        if (d && d.id && !AUTH.username) AUTH.username = d.id;
        if (d && d.country) AUTH.country = d.country;
        if (d && d.display_name && !AUTH.displayName) AUTH.displayName = d.display_name;
        const pfp = pickBestImage(d?.images);
        if (pfp && !AUTH.pfpUrl) AUTH.pfpUrl = pfp;
      }
    } catch { }
    return AUTH.username;
  }

  async function fetchUserProfile() {
    try {
      const gql = await pathfinderQuery(
        'profileAttributes',
        '08ffb4730af3746e04a8301396f20875dbbce10c75243803091a9274eacc8ac0',
        {}
      );
      const prof = gql?.data?.me?.profile;
      if (prof) {
        if (prof.username) AUTH.username = prof.username;
        if (prof.name) AUTH.displayName = prof.name;
        const avatar = pickBestImage(prof.avatar?.sources);
        if (avatar) AUTH.pfpUrl = avatar;
      }
    } catch { }
    if (!AUTH.username || !AUTH.pfpUrl) {
      await resolveUsername();
    }
    if (AUTH.username && !AUTH.pfpUrl) {
      try {
        const ug = await pathfinderQuery(
          'queryUser',
          '5b1399f199da0b45e368dac387ed4688e84a1c59111c835d0776e3a59d8a4395',
          { uri: `spotify:user:${AUTH.username}`, playlistLimit: 10, artistLimit: 1 }
        );
        const u = ug?.data?.user;
        if (u) {
          if (u.displayName && !AUTH.displayName) AUTH.displayName = u.displayName;
          const cov = pickBestImage(u.avatar?.sources || u.image?.sources);
          if (cov) AUTH.pfpUrl = cov;
        }
      } catch { }
    }
    syncSavedAccountProfile();
  }

  function syncSavedAccountProfile() {
    if (AUTH.isAnonymous !== false || !AUTH.username) return;
    try {
      if (pageWin.AndroidMedia && typeof pageWin.AndroidMedia.saveAccountProfile === 'function') {
        pageWin.AndroidMedia.saveAccountProfile(JSON.stringify({
          username: AUTH.username,
          displayName: AUTH.displayName || AUTH.username,
          pfpUrl: AUTH.pfpUrl || '',
        }));
      }
    } catch { }
  }

  function getSavedAccountsList() {
    try {
      if (pageWin.AndroidMedia && typeof pageWin.AndroidMedia.getSavedAccountsJson === 'function') {
        const list = JSON.parse(pageWin.AndroidMedia.getSavedAccountsJson() || '[]');
        return Array.isArray(list) ? list : [];
      }
    } catch { }
    return [];
  }

  function clearSpotifySessionStorageKeepPrefs() {
    try { pageWin.localStorage.removeItem(SP_CACHE_KEY); } catch { }
    try { pageWin.sessionStorage.removeItem(GUEST_DISMISS_KEY); } catch { }
    try {
      const keep = new Set([PREFS_KEY, LOCAL_META_KEY, LYR_OVERRIDE_KEY, STATS_KEY, RESUME_STATE_KEY, 'mp_lyr_offline_cache_v1', 'mp_search_history_v1']);
      for (let i = pageWin.localStorage.length - 1; i >= 0; i--) {
        const k = pageWin.localStorage.key(i);
        if (k && !keep.has(k) && !k.startsWith(`${SP_CACHE_KEY}_u_`)) {
          pageWin.localStorage.removeItem(k);
        }
      }
    } catch { }
  }

  function spHeaders(json = true) {
    const h = {
      Accept: 'application/json',
      'app-platform': 'WebPlayer',
      'spotify-app-version': AUTH.appVersion || '1.3.6.1874.g61b9bcdb1ef2',
    };
    if (AUTH.accessToken) h.Authorization = `Bearer ${AUTH.accessToken}`;
    if (AUTH.clientToken) h['client-token'] = AUTH.clientToken;
    if (json) h['Content-Type'] = 'application/json;charset=UTF-8';
    return h;
  }

  let mintClientTokenPromise = null;
  async function ensureClientToken() {
    if (AUTH.clientToken) return AUTH.clientToken;
    try {
      const tp = getSpotifyService('TokenProvider');
      if (tp && typeof tp.getToken === 'function') {
        const t = await tp.getToken();
        if (t?.accessToken) AUTH.accessToken = t.accessToken;
        if (t?.clientId) AUTH.clientId = t.clientId;
        if (typeof t?.isAnonymous === 'boolean') AUTH.isAnonymous = t.isAnonymous;
      }
      const plat = cachedMwebBridges.platform;
      if (plat?.version) AUTH.appVersion = plat.version;
    } catch { }
    if (AUTH.clientToken) return AUTH.clientToken;
    if (!AUTH.clientId) return null;
    if (mintClientTokenPromise) return mintClientTokenPromise;
    mintClientTokenPromise = (async () => {
      try {
        let devUuid = 'ffffffff-ffff-4fff-8fff-ffffffffffff';
        try {
          if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') devUuid = crypto.randomUUID();
        } catch { }
        const r = await pageFetch('https://clienttoken.spotify.com/v1/clienttoken', {
          method: 'POST',
          headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
          body: JSON.stringify({
            client_data: {
              client_version: AUTH.appVersion || '1.3.6.1874.g61b9bcdb1ef2',
              client_id: AUTH.clientId,
              js_sdk_data: {
                device_brand: 'unknown',
                device_model: 'unknown',
                os: 'linux',
                os_version: 'unknown',
                device_id: devUuid,
                device_type: 'computer',
              },
            },
          }),
        });
        if (r.ok) {
          const d = await r.json();
          const tok = d?.granted_token?.token;
          if (tok) AUTH.clientToken = tok;
        }
      } catch { }
      mintClientTokenPromise = null;
      return AUTH.clientToken;
    })();
    return mintClientTokenPromise;
  }

  function refreshGqlHashesFromPage() {
    try {
      const cfgEl = document.getElementById('appServerConfig');
      let buildVer = '';
      if (cfgEl?.textContent) {
        const cfg = JSON.parse(atob(cfgEl.textContent.trim()));
        buildVer = String(cfg?.buildVersion || '');
        if (cfg?.clientVersion) AUTH.appVersion = String(cfg.clientVersion);
      }
      if (buildVer && gqlOpsRefreshedForBuild === buildVer) return;
      gqlOpsRefreshedForBuild = buildVer || 'local';
      const cdnEl = document.getElementById('__CDN_FILE_URLS__');
      const urls = new Set();
      document.querySelectorAll('script[src*="web-player/"]').forEach((s) => { if (s.src) urls.add(s.src); });
      if (cdnEl?.textContent) {
        try {
          const map = JSON.parse(atob(cdnEl.textContent.trim()));
          Object.values(map).forEach((v) => {
            if (typeof v === 'string' && v.endsWith('.js') && v.includes('/web-player/')) urls.add(v);
          });
        } catch { }
      }
      const opRe = /new [\w$]+(?:\.[\w$]+)?\("(\w+)","(?:query|mutation|subscription)","([0-9a-f]{64})"/g;
      const picked = Array.from(urls).slice(0, 12);
      for (const u of picked) {
        pageFetch(u).then((r) => (r.ok ? r.text() : '')).then((txt) => {
          if (!txt) return;
          let m;
          while ((m = opRe.exec(txt)) !== null) {
            if (m[1] && m[2]) GQL_OPS[m[1]] = m[2];
          }
        }).catch(() => { });
      }
    } catch { }
  }

  async function pathfinderQuery(operationName, sha256Hash, variables, v2 = true) {
    const resolvedHash = GQL_OPS[operationName] || sha256Hash;
    const isMutation = /addTo|removeFrom|pinLibrary|unpinLibrary|removeRecent|followUsers|unfollowUsers/i.test(operationName);
    try {
      const bridges = getMwebBridges();
      if (bridges.graphql && typeof bridges.graphql === 'function') {
        const res = await bridges.graphql(
          { name: operationName, operation: isMutation ? 'mutation' : 'query', sha256Hash: resolvedHash, value: null },
          variables || {}
        );
        if (res && res.data) return res;
      }
    } catch { }
    const token = await ensureToken();
    if (!token) return null;
    await ensureClientToken();
    const endpoint = `https://api-partner.spotify.com/pathfinder/${v2 ? 'v2' : 'v1'}/query`;
    try {
      const r = await pageFetch(endpoint, {
        method: 'POST',
        headers: spHeaders(true),
        body: JSON.stringify({
          operationName,
          variables,
          extensions: { persistedQuery: { version: 1, sha256Hash: resolvedHash } },
        }),
      });
      if (r.ok) return await r.json();
    } catch { }
    return null;
  }

  let mpExtBridgeSeq = 1;
  const mpLlmPending = new Map();
  pageWin.__mpLlmResolve = function (reqId, payload) {
    const cb = mpLlmPending.get(reqId);
    if (cb) {
      mpLlmPending.delete(reqId);
      cb(payload || { ok: false, error: 'Empty response' });
    }
  };

  function normalizeTrackData(raw, fallbackCover = '') {
    if (!raw) return null;
    const d = raw.data || raw.track?.data || raw.item?.data || raw.itemV2?.data || raw;
    const rawUri =
      (d && d.uri) ||
      raw.uri ||
      raw.track?._uri ||
      raw.itemV2?._uri ||
      (d && d.id ? `spotify:track:${d.id}` : '');
    if (!d || !rawUri) return null;
    const uri = rawUri;
    if (!uri.includes(':track:') && d.__typename && d.__typename !== 'Track') return null;
    const id = uri.split(':').pop();
    const title = d.name || d.title || 'Unknown Track';
    const artistsArr = d.artists?.items
      ? d.artists.items.map((a) => a.profile?.name || a.name).filter(Boolean)
      : Array.isArray(d.artists)
        ? d.artists.map((a) => a.name).filter(Boolean)
        : [];
    const artist = artistsArr.join(', ') || d.artist || 'Spotify';
    const sources =
      d.albumOfTrack?.coverArt?.sources ||
      d.album?.images ||
      d.coverArt?.sources ||
      d.images?.items?.[0]?.sources ||
      [];
    const cover = pickBestImage(sources) || upgradeSpotifyArtUrl(fallbackCover) || '';
    const durMs =
      d.duration?.totalMilliseconds ||
      d.trackDuration?.totalMilliseconds ||
      d.duration_ms ||
      0;
    const playable = d.is_playable === false ? false : (d.playability?.playable === false ? false : true);
    const restrReason = d.restrictions?.reason || d.playability?.reason || '';
    return upsertTrack({
      id,
      uri,
      title,
      artist,
      album: d.albumOfTrack?.name || d.album?.name || '',
      cover,
      dur: durMs / 1000,
      playable,
      restrReason,
      explicit: Boolean(d.explicit || d.contentRating?.label === 'EXPLICIT'),
      previewUrl: d.preview_url || raw.preview_url || '',
      artistUri: d.artists?.items?.[0]?.uri || (d.artists?.[0]?.id ? `spotify:artist:${d.artists[0].id}` : ''),
      verifiedArtistName: artistsArr[0] || '',
      verified: Boolean(artistsArr.length && title && title !== 'Unknown Track'),
      source: 'spotify',
    });
  }

  let spotifyLoadedOnce = false;
  let loadedWithClientToken = false;
  let spotifyLoadingInFlight = false;
  let spotifySyncAttempts = 0;

  async function enrichPlaylistTitlesAndCovers(list, maxCount = 10) {
    const missing = list.filter((p) => !p.name || p.name === 'Playlist' || !p.cover).slice(0, maxCount);
    if (!missing.length) return;
    await Promise.allSettled(missing.map(async (pl) => {
      try {
        const gql = await pathfinderQuery(
          'queryPlaylist',
          'c685ca91fb0019c87ff1225f84e1d85b26cd631fa6187f3f0900da182cb0953d',
          { uri: pl.uri || `spotify:playlist:${pl.id}`, limit: 50, offset: 0, includeItemV3: false }
        );
        const pv2 = gql?.data?.playlistV2;
        if (pv2) {
          if (pv2.name) pl.name = pv2.name;
          const cov = pickBestImage(pv2.images?.items?.[0]?.sources || []);
          if (cov && !pl.customCover) pl.cover = cov;
          const items = pv2.content?.items || [];
          if (items.length) {
            const ids = [];
            for (const it of items) {
              const tr = normalizeTrackData(it.itemV2?.data || it.itemV2 || it.item?.data);
              if (tr) ids.push(tr.id);
            }
            if (ids.length) {
              if (!pl.ids || pl.ids.length < ids.length) pl.ids = ids;
              pl.count = pv2.content?.totalCount || Math.max(pl.count || 0, pl.ids.length);
              pl.loaded = true;
            }
          }
        }
      } catch { }
    }));
  }

  async function fetchLibraryPlaylists(username) {
    const mapById = new Map();
    const upsertPl = (p) => {
      if (!p || !p.id) return;
      const prev = mapById.get(p.id) || findPlaylist(p.id);
      const keepCustomCover = Boolean(prev?.customCover && prev?.cover);
      mapById.set(p.id, {
        id: p.id,
        uri: p.uri || `spotify:playlist:${p.id}`,
        name: p.name || prev?.name || 'Playlist',
        description: p.description !== undefined ? p.description : (prev?.description || ''),
        owner: p.owner || prev?.owner || username || 'Spotify',
        cover: keepCustomCover ? prev.cover : upgradeSpotifyArtUrl(p.cover || prev?.cover || ''),
        customCover: keepCustomCover,
        count: typeof p.count === 'number' && p.count > 0 ? p.count : (prev?.count || 0),
        isPublic: p.isPublic !== undefined ? p.isPublic : (prev?.isPublic !== false && !PR.privatePlIds?.includes(p.id)),
        editable: prev?.editable !== false,
        isSpotify: true,
        ids: prev?.ids || [],
        loaded: prev?.loaded || false,
      });
    };

    // Primary: Pathfinder libraryV3 returns accurate Spotify titles & covers
    try {
      const gql = await pathfinderQuery(
        'libraryV3',
        '390c78e5b951029bad359785e69b07b536a509c581cbcd0aded5e5067f187455',
        {
          filters: ['Playlists'],
          order: null,
          textFilter: null,
          features: ['LIKED_SONGS'],
          limit: 50,
          offset: 0,
          flatten: true,
          folderUri: null,
          includeFoldersWhenFlattening: true,
        }
      );
      const items = gql?.data?.me?.libraryV3?.items || [];
      for (const it of items) {
        const wrap = it.item || {};
        const d = wrap.data || {};
        if (d.__typename === 'PseudoPlaylist' || wrap.__typename === 'LibraryPseudoPlaylistResponseWrapper') {
          if (typeof d.count === 'number') S.spLikedCount = d.count;
          continue;
        }
        const uri = d.uri || wrap._uri || '';
        if (!uri.includes(':playlist:')) continue;
        const pid = uri.split(':').pop();
        const cover = pickBestImage(d.images?.items?.[0]?.sources || d.images?.items || []);
        const owner = d.ownerV2?.data?.name || d.ownerV2?.data?.username || username || 'Spotify';
        if (d.name || cover) {
          upsertPl({
            id: pid,
            uri,
            name: d.name || '',
            owner,
            cover,
          });
        }
      }
    } catch { }

    // Secondary: Web Player RootlistAPI (same mechanism used by MyspotiPlaylists.mine)
    if (mapById.size === 0) {
      try {
        const rootContents = await callSpotifyService('RootlistAPI', 'getContents');
        const walkRoot = (items) => {
          for (const it of (items || [])) {
            if (!it) continue;
            if (it.type === 'folder') { walkRoot(it.items); continue; }
            const uri = it.uri || '';
            if (!uri.startsWith('spotify:playlist:')) continue;
            const pid = uri.split(':').pop();
            upsertPl({
              id: pid,
              uri,
              name: it.name || '',
              description: it.description || '',
              owner: it.owner?.displayName || it.owner?.name || username || 'Spotify',
              cover: pickBestImage(it.images),
              count: Number(it.totalLength || 0),
              editable: Boolean(it.isOwnedBySelf || it.canAdd),
            });
          }
        };
        if (rootContents?.items) walkRoot(rootContents.items);
      } catch { }
    }

    // Tertiary: Web API /v1/me/playlists if libraryV3 missed playlists or lacks covers/counts
    const needEnrich =
      mapById.size === 0 ||
      Array.from(mapById.values()).some((p) => !p.name || p.name === 'Playlist' || !p.cover);
    if (needEnrich) {
      try {
        const wr = await pageFetch('https://api.spotify.com/v1/me/playlists?limit=50', {
          headers: spHeaders(false),
        });
        if (wr.ok) {
          const wd = await wr.json();
          const wItems = wd?.items || [];
          for (const wp of wItems) {
            if (!wp || !wp.id) continue;
            upsertPl({
              id: wp.id,
              uri: wp.uri || `spotify:playlist:${wp.id}`,
              name: wp.name || '',
              owner: wp.owner?.display_name || wp.owner?.id || username || 'Spotify',
              cover: pickBestImage(wp.images),
              count: wp.tracks?.total || 0,
            });
          }
        }
      } catch { }
    }

    // Tertiary fallback: spclient rootlist if neither returned playlists
    const resolvedUser = username || AUTH.username;
    if (mapById.size === 0 && resolvedUser) {
      try {
        const res = await pageFetch(
          `https://spclient.wg.spotify.com/playlist/v2/user/${encodeURIComponent(resolvedUser)}/rootlist?decorate=revision,length,attributes,timestamp,owner,capabilities`,
          { headers: spHeaders(false) }
        );
        if (res.ok) {
          const data = await res.json();
          for (const it of (data?.contents?.items || [])) {
            const uri = it.uri || '';
            if (!uri.includes(':playlist:')) continue;
            const pid = uri.split(':').pop();
            let pic = it.attributes?.picture || '';
            if (pic && !pic.startsWith('http')) pic = `https://i.scdn.co/image/${pic}`;
            upsertPl({
              id: pid,
              uri,
              name: it.attributes?.name || it.name || '',
              owner: it.owner?.name || resolvedUser,
              cover: pic,
              count: it.length || 0,
            });
          }
        }
      } catch { }
    }

    if (mapById.size > 0) {
      const list = Array.from(mapById.values());
      for (const p of list) {
        const extras = Array.isArray(localMeta.plExtras?.[p.id]) ? localMeta.plExtras[p.id] : [];
        if (extras.length) {
          if (!Array.isArray(p.ids)) p.ids = [];
          for (const exId of extras) if (!p.ids.includes(exId)) p.ids.push(exId);
        }
      }
      S.spPl = list;
      renderHomeAndLibIfVisible();
      await enrichPlaylistTitlesAndCovers(list, 10);
      renderHomeAndLibIfVisible();
    }
  }

  async function fetchLikedTracksData() {
    // Try Desktop fetchLibraryTracks -> Mobile getLikedSongs -> REST /v1/me/tracks
    const extractLiked = (items) => {
      const ids = [];
      for (const item of items) {
        const rawT = item.track?.data ? item.track : (item.track || item);
        const tr = normalizeTrackData(rawT);
        if (tr) {
          ids.push(tr.id);
          S.liked.add(tr.id);
        }
      }
      if (ids.length) {
        S.spLikedIds = ids;
        S.spLikedLoaded = true;
        if (typeof S.spLikedCount !== 'number' || S.spLikedCount < ids.length) S.spLikedCount = ids.length;
        if (!S.spRecent.length) S.spRecent = ids.slice(0, 12);
        renderHomeAndLibIfVisible();
        return true;
      }
      return false;
    };

    try {
      const gql = await pathfinderQuery(
        'fetchLibraryTracks',
        '087278b20b743578a6262c2b0b4bcd20d879c503cc359a2285baf083ef944240',
        { offset: 0, limit: 50 }
      );
      const libTracks = gql?.data?.me?.library?.tracks;
      if (typeof libTracks?.totalCount === 'number') S.spLikedCount = libTracks.totalCount;
      if (extractLiked(libTracks?.items || [])) return;
    } catch { }

    try {
      const gql = await pathfinderQuery(
        'getLikedSongs',
        'c2c53c28f71da143c0753c22dc84d98b315cb4275472ea5a597c29338ae20b23',
        { offset: 0 }
      );
      if (extractLiked(gql?.data?.me?.library?.tracks?.items || [])) return;
    } catch { }

    try {
      const r = await pageFetch('https://api.spotify.com/v1/me/tracks?limit=50', {
        headers: spHeaders(false),
      });
      if (r.ok) {
        const d = await r.json();
        if (typeof d?.total === 'number') S.spLikedCount = d.total;
        extractLiked(d?.items || []);
      }
    } catch { }
  }

  function readCookieVal(name) {
    try {
      const parts = String(document.cookie || '').split(';');
      for (const p of parts) {
        const idx = p.indexOf('=');
        if (idx > 0 && p.slice(0, idx).trim() === name) return decodeURIComponent(p.slice(idx + 1).trim());
      }
    } catch { }
    return '';
  }

  async function fetchFollowedArtistsData() {
    try {
      const gql = await pathfinderQuery(
        'libraryV3',
        GQL_OPS.libraryV3,
        {
          filters: ['Artists'],
          order: 'Recents',
          textFilter: '',
          features: ['LIKED_SONGS', 'YOUR_EPISODES_V2'],
          limit: 50,
          offset: 0,
          flatten: false,
          expandedFolders: [],
          folderUri: null,
          includeFoldersWhenFlattening: true,
        }
      );
      const items = gql?.data?.me?.libraryV3?.items || [];
      const syncedKeys = [];
      for (const it of items) {
        const d = it?.item?.data;
        const name = d?.profile?.name || '';
        const uri = d?.uri || it?.item?._uri || '';
        if (!name || isInvalidArtistName(name)) continue;
        const key = name.split(',')[0].trim().toLowerCase();
        if (key && !syncedKeys.includes(key)) syncedKeys.push(key);
        const cov = pickBestImage(d?.visuals?.avatarImage?.sources || []);
        const cacheK = normalizeArtistKey(name) || key;
        if (!artistInfoCache.has(cacheK)) {
          artistInfoCache.set(cacheK, {
            uri,
            id: uri.split(':').pop() || '',
            name,
            bio: '',
            monthlyListeners: Number(d?.stats?.monthlyListeners || 0),
            verified: true,
            followed: true,
            image: cov,
            topTracks: [],
            albums: [],
            relatedArtists: [],
          });
        }
      }
      if (syncedKeys.length) {
        const merged = [...syncedKeys];
        for (const existing of (PR.followedArtists || [])) {
          if (existing && !merged.includes(existing)) merged.push(existing);
        }
        PR.followedArtists = merged.slice(0, 200);
        savePR();
        renderHomeAndLibIfVisible();
      }
    } catch { }
  }

  async function fetchRecentlyPlayedData() {
    try {
      const ctxs = await callSpotifyService('RecentlyPlayedAPI', 'getContexts');
      if (Array.isArray(ctxs) && ctxs.length) {
        const trackIds = [];
        for (const c of ctxs.slice(0, 18)) {
          const u = c?.uri || '';
          if (u.startsWith('spotify:track:')) trackIds.push(u.split(':').pop());
        }
        if (trackIds.length) {
          await hydrateMissingTracksByIds(trackIds, AUTH.accessToken);
          for (const tid of trackIds) {
            if (!S.spRecent.includes(tid)) S.spRecent.push(tid);
          }
          S.spRecent = S.spRecent.slice(0, 24);
          renderHomeIfVisible();
        }
      }
    } catch { }
  }

  async function syncUserTopStatsFromSpotify() {
    try {
      const input = { offset: 0, limit: 15, sortBy: 'AFFINITY', timeRange: 'SHORT_TERM' };
      const g = await pathfinderQuery('userTopContent', GQL_OPS.userTopContent, {
        includeTopArtists: true,
        topArtistsInput: input,
        includeTopTracks: true,
        topTracksInput: input,
      });
      const prof = g?.data?.me?.profile;
      const topTracks = (prof?.topTracks?.items || []).map((it) => normalizeTrackData(it?.data || it)).filter(Boolean);
      for (const tr of topTracks) {
        if (tr.id && !S.spRecent.includes(tr.id)) S.spRecent.push(tr.id);
      }
      if (S.spRecent.length > 24) S.spRecent = S.spRecent.slice(0, 24);
      const topArtists = (prof?.topArtists?.items || []).map((it) => it?.data).filter(Boolean);
      for (const a of topArtists) {
        const name = a?.profile?.name || '';
        const uri = a?.uri || '';
        if (!name || isInvalidArtistName(name)) continue;
        const cov = pickBestImage(a?.visuals?.avatarImage?.sources || []);
        const cacheK = normalizeArtistKey(name) || name.toLowerCase();
        if (!artistInfoCache.has(cacheK)) {
          artistInfoCache.set(cacheK, {
            uri,
            id: uri.split(':').pop() || '',
            name,
            bio: '',
            monthlyListeners: Number(a?.stats?.monthlyListeners || 0),
            verified: Boolean(a?.profile?.verified),
            image: cov,
            topTracks: [],
            albums: [],
            relatedArtists: [],
          });
        }
      }
    } catch { }
  }

  async function fetchHomeShelvesData() {
    try {
      const tz = (Intl.DateTimeFormat && Intl.DateTimeFormat().resolvedOptions().timeZone) || 'UTC';
      const hg = await pathfinderQuery(
        'home',
        GQL_OPS.home,
        {
          timeZone: tz,
          sp_t: readCookieVal('sp_t') || '',
          facet: '',
          sectionItemsLimit: 12,
          homeEndUserIntegration: 'INTEGRATION_WEB_PLAYER',
          includeEpisodeContentRatingsV2: true,
          includeHomeChapterVideoCards: false,
        }
      );
      const sections = hg?.data?.home?.sectionContainer?.sections?.items || [];
      const shelves = [];
      for (const sec of sections) {
        if (!sec?.data || sec.__typename?.includes('Ads') || sec.__typename?.includes('Promo') || sec.__typename?.includes('Spotlight')) {
          continue;
        }
        const title = sec.data?.title?.transformedLabel || sec.data?.title?.text || '';
        const secItems = (sec.sectionItems?.items || [])
          .map((si) => {
            const d = si.content?.data;
            if (!d || !d.uri) return null;
            const kind = d.__typename;
            if (kind === 'Track') {
              const tr = normalizeTrackData(d);
              return tr ? { kind: 'track', track: tr } : null;
            }
            if (kind === 'Artist') {
              const name = d.profile?.name || '';
              if (!name) return null;
              return {
                kind: 'artist',
                isArtist: true,
                id: d.uri.split(':').pop(),
                uri: d.uri,
                name,
                subtitle: 'Artist',
                cover: pickBestImage(d.visuals?.avatarImage?.sources || []),
              };
            }
            if (kind === 'Playlist' || kind === 'Album') {
              const images = d.images?.items?.[0]?.sources || d.coverArt?.sources || [];
              const name = d.name || 'Playlist';
              const sub = d.description || d.artists?.items?.map((a) => a.profile?.name).join(', ') || d.ownerV2?.data?.name || kind;
              return {
                kind: kind.toLowerCase(),
                isPl: kind === 'Playlist',
                id: d.uri.split(':').pop(),
                uri: d.uri,
                name,
                subtitle: sub,
                cover: pickBestImage(images),
              };
            }
            return null;
          })
          .filter(Boolean);
        if (title && secItems.length) {
          shelves.push({ title, items: secItems.slice(0, 12) });
        }
      }
      if (shelves.length) {
        S.spHomeShelves = shelves;
        renderHomeIfVisible();
      }
    } catch { }
  }

  async function loadSpotifyData(force = false) {
    if (spotifyLoadingInFlight) return;
    const token = await ensureToken();
    if (!token || AUTH.isAnonymous === true) return;
    if (spotifyLoadedOnce && !force) return;

    spotifyLoadingInFlight = true;
    spotifySyncAttempts++;
    refreshGqlHashesFromPage();
    await ensureClientToken();
    const usedClientToken = Boolean(AUTH.clientToken);
    try {
      await Promise.allSettled([
        fetchUserProfile().then(() => renderHomeIfVisible()),
        fetchLibraryPlaylists(AUTH.username),
        fetchLikedTracksData(),
        fetchHomeShelvesData(),
        fetchFollowedArtistsData(),
        fetchRecentlyPlayedData(),
        syncUserTopStatsFromSpotify(),
      ]);

      // Retry playlist rootlist once if username finished resolving late
      if (!S.spPl.length && AUTH.username) {
        await fetchLibraryPlaylists(AUTH.username);
      }

      if (S.spPl.length || S.spLikedLoaded || S.spHomeShelves.length) {
        spotifyLoadedOnce = true;
        if (usedClientToken) loadedWithClientToken = true;
        saveSpotifyCache();
        setTimeout(() => {
          repairCorruptedStats().catch(() => { });
        }, 1200);
      }
    } finally {
      spotifyLoadingInFlight = false;
    }
  }
  onCredsReadyCb = () => {
    if (AUTH.isAnonymous === true) return;
    if (!spotifyLoadedOnce || !S.spPl.length || !AUTH.pfpUrl || (AUTH.clientToken && !loadedWithClientToken)) {
      loadSpotifyData(true);
    }
  };

  async function hydrateMissingTracksByIds(trackIds, token) {
    const clean = [];
    const seen = new Set();
    for (const id of (trackIds || [])) {
      if (!id || id.startsWith('loc_') || id.startsWith('sp_') || seen.has(id) || getTrack(id)) continue;
      seen.add(id);
      clean.push(id);
    }
    if (!clean.length || !token) return;
    for (let i = 0; i < clean.length && i < 600; i += 50) {
      const batch = clean.slice(i, i + 50);
      try {
        const r = await pageFetch(
          `https://api.spotify.com/v1/tracks?ids=${encodeURIComponent(batch.join(','))}`,
          { headers: spHeaders(false) }
        );
        if (!r.ok) continue;
        const d = await r.json();
        for (const trRaw of (d?.tracks || [])) {
          if (trRaw && trRaw.id) normalizeTrackData(trRaw);
        }
      } catch { }
    }
  }

  function getPlaylistMissingCount(pl) {
    if (!pl || !pl.isSpotify) return 0;
    const ids = pl.ids || [];
    const expected = Math.max(pl.count || 0, ids.length);
    if (!ids.length) return expected || 1;
    let resolved = 0;
    for (const id of ids) {
      if (getTrack(id)) resolved++;
    }
    if (!pl._tracksLoaded && !pl._fetchAttempted) return Math.max(1, expected - resolved);
    return Math.max(0, expected - resolved);
  }

  function ensurePlaylistFullTracksLoaded(pl, onDone) {
    if (!pl || !pl.isSpotify || pl._tracksLoading) return false;
    if (pl._tracksLoaded && getPlaylistMissingCount(pl) === 0) return false;
    if (pl._fetchAttempted && !pl._forceRefetch) return false;
    pl._tracksLoading = true;
    pl._forceRefetch = false;
    fetchSpotifyPlaylistTracks(pl)
      .catch(() => { })
      .finally(() => {
        pl._tracksLoading = false;
        pl._fetchAttempted = true;
        if (typeof onDone === 'function') onDone();
      });
    return true;
  }

  async function fetchSpotifyPlaylistTracks(pl) {
    if (!pl || !pl.isSpotify) return [];
    const token = await ensureToken();
    if (!token) return pl.ids || [];

    const collectedIds = [];
    const seenIds = new Set();
    let totalCount = Number(pl.count || 0);

    const applyPlaylistV2Meta = (pv2) => {
      if (!pv2) return 0;
      if (pv2.name) pl.name = pv2.name;
      if (typeof pv2.description === 'string') pl.description = pv2.description;
      if (pv2.ownerV2?.data?.name) pl.owner = pv2.ownerV2.data.name;
      const sharpCover = pickBestImage(pv2.images?.items?.[0]?.sources || []);
      if (sharpCover && !pl.customCover) pl.cover = sharpCover;
      const tc = Number(pv2.content?.totalCount || 0);
      if (tc > totalCount) totalCount = tc;
      if (!pl._uidByTrackId) pl._uidByTrackId = {};
      const items = pv2.content?.items || [];
      let added = 0;
      for (const it of items) {
        const tr = normalizeTrackData(it.itemV2?.data || it.itemV2 || it.item?.data);
        if (tr) {
          if (it.uid && !pl._uidByTrackId[tr.id]) pl._uidByTrackId[tr.id] = it.uid;
          if (!seenIds.has(tr.id)) {
            seenIds.add(tr.id);
            collectedIds.push(tr.id);
            added++;
          }
        }
      }
      return items.length || added;
    };

    // 1. Paginate Pathfinder fetchPlaylist / queryPlaylist (100 items per page, up to 2000 tracks)
    let gqlFailedOnPage0 = false;
    for (let offset = 0; offset < 2000; offset += 100) {
      let pageItems = 0;
      try {
        const gql = await pathfinderQuery(
          'fetchPlaylist',
          '21ea11a6ac75a5f3e01fd365d29c18e0a4a8b7dc09f89bbb5d73910190c6acaf',
          {
            uri: pl.uri || `spotify:playlist:${pl.id}`,
            offset,
            limit: 100,
            enableWatchFeedEntrypoint: false,
            includeEpisodeContentRatingsV2: true,
          }
        );
        if (gql?.data?.playlistV2) {
          pageItems = applyPlaylistV2Meta(gql.data.playlistV2);
        }
      } catch { }

      if (!pageItems) {
        try {
          const gql2 = await pathfinderQuery(
            'queryPlaylist',
            'c685ca91fb0019c87ff1225f84e1d85b26cd631fa6187f3f0900da182cb0953d',
            { uri: pl.uri || `spotify:playlist:${pl.id}`, limit: 100, offset, includeItemV3: false }
          );
          if (gql2?.data?.playlistV2) {
            pageItems = applyPlaylistV2Meta(gql2.data.playlistV2);
          }
        } catch { }
      }

      if (!pageItems) {
        if (offset === 0) gqlFailedOnPage0 = true;
        break;
      }
      if (offset === 0 && collectedIds.length) {
        pl.ids = [...collectedIds];
        pl.count = Math.max(totalCount, collectedIds.length);
      }
      if (totalCount > 0 && collectedIds.length >= totalCount) break;
      if (pageItems < 100) break;
    }

    // 2. REST API /v1/playlists/{id}/tracks pagination (handles full >100 playlists reliably or finishes missing pages)
    if (gqlFailedOnPage0 || !collectedIds.length || (totalCount > 0 && collectedIds.length < totalCount)) {
      let restOffset = collectedIds.length;
      for (let page = 0; page < 20; page++) {
        try {
          const r = await pageFetch(
            `https://api.spotify.com/v1/playlists/${encodeURIComponent(pl.id)}/tracks?limit=100&offset=${restOffset}`,
            { headers: spHeaders(false) }
          );
          if (!r.ok) break;
          const d = await r.json();
          const items = d?.items || [];
          if (Number(d?.total || 0) > totalCount) totalCount = Number(d.total);
          for (const it of items) {
            const rawTr = it?.track || it;
            const tr = rawTr ? normalizeTrackData(rawTr) : null;
            if (tr && !seenIds.has(tr.id)) {
              seenIds.add(tr.id);
              collectedIds.push(tr.id);
            }
          }
          if (!d?.next || !items.length || (totalCount > 0 && collectedIds.length >= totalCount)) break;
          restOffset += items.length;
        } catch {
          break;
        }
      }
    }

    // 3. Fallback: spclient playlist endpoint + REST batch /v1/tracks metadata hydration
    if (!collectedIds.length) {
      try {
        const r = await pageFetch(
          `https://spclient.wg.spotify.com/playlist/v2/playlist/${encodeURIComponent(pl.id)}?decorate=revision,length,attributes,owner`,
          { headers: spHeaders(false) }
        );
        if (r.ok) {
          const d = await r.json();
          if (d?.attributes?.name && (!pl.name || pl.name === 'Playlist')) pl.name = d.attributes.name;
          if (Number(d?.length || 0) > totalCount) totalCount = Number(d.length);
          const rawItems = d?.contents?.items || [];
          for (const it of rawItems) {
            const uri = it.uri || '';
            if (!uri.includes(':track:')) continue;
            const id = uri.split(':').pop();
            if (id && !seenIds.has(id)) {
              seenIds.add(id);
              collectedIds.push(id);
              if (!getTrack(id)) {
                upsertTrack({
                  id,
                  uri,
                  title: it.attributes?.name || `Track ${id.slice(0, 6)}`,
                  artist: 'Spotify',
                  cover: '',
                  dur: 0,
                  source: 'spotify',
                });
              }
            }
          }
        }
      } catch { }
    }

    // 4. Hydrate any existing cached IDs whose track metadata wasn't in S.trackMap (e.g., cacheLimit truncation)
    if (!collectedIds.length && Array.isArray(pl.ids) && pl.ids.length) {
      await hydrateMissingTracksByIds(pl.ids, token);
    } else if (collectedIds.length) {
      pl.ids = collectedIds;
      pl.count = Math.max(totalCount, collectedIds.length);
      await hydrateMissingTracksByIds(pl.ids, token);
    }

    if ((pl.ids || []).length || totalCount === 0) {
      pl.loaded = true;
      pl._tracksLoaded = true;
    }
    saveSpotifyCache();
    renderHomeAndLibIfVisible();
    if (S.open === pl.id) renderLibViewOrCurrent();
    if (PR.peekWeb && SPN.view === 'playlist' && SPN.openPlId === pl.id && typeof renderNormalShellPlaylist === 'function') {
      renderNormalShellPlaylist();
    }
    return pl.ids || [];
  }

  async function createSpotifyPlaylist(name) {
    const token = await ensureToken();
    const username = await resolveUsername();
    if (!token || AUTH.isAnonymous === true) return null;
    try {
      // Primary: React RootlistAPI.createPlaylist (same mechanism as MyspotiPlaylists.create)
      const rootRes = await callSpotifyService('RootlistAPI', 'createPlaylist', name, { before: 'start' });
      const rootUri = (typeof rootRes === 'string' ? rootRes : rootRes?.uri) || '';
      if (rootUri && rootUri.startsWith('spotify:playlist:')) {
        const id = rootUri.split(':').pop();
        return { id, uri: rootUri, name, owner: username || 'You', cover: '', count: 0, editable: true, isSpotify: true, ids: [], loaded: true };
      }
    } catch { }
    try {
      const r = await pageFetch('https://spclient.wg.spotify.com/playlist/v2/playlist', {
        method: 'POST',
        headers: spHeaders(true),
        body: JSON.stringify({
          ops: [{
            kind: 'UPDATE_LIST_ATTRIBUTES',
            updateListAttributes: {
              newAttributes: { values: { name, formatAttributes: [], pictureSize: [] }, noValue: [] },
            },
          }],
          info: { source: { client: 'WEBPLAYER' } },
        }),
      });
      if (!r.ok) return null;
      const created = await r.json();
      const uri = created && created.uri;
      if (!uri) return null;
      if (username) {
        await pageFetch(`https://spclient.wg.spotify.com/playlist/v2/user/${encodeURIComponent(username)}/rootlist/changes`, {
          method: 'POST',
          headers: spHeaders(true),
          body: JSON.stringify({
            deltas: [{
              ops: [{ kind: 'ADD', add: { fromIndex: 0, items: [{ uri, attributes: { formatAttributes: [] } }] } }],
              info: { source: { client: 'WEBPLAYER' } },
            }],
          }),
        }).catch(() => { });
      }
      const id = uri.split(':').pop();
      return { id, uri, name, owner: username || 'You', cover: '', count: 0, editable: true, isSpotify: true, ids: [], loaded: true };
    } catch {
      return null;
    }
  }

  async function mutateSpotifyPlaylistTracks(playlistId, kind, trackUris, extra = {}) {
    const token = await ensureToken();
    if (!token || AUTH.isAnonymous === true) return false;
    if (kind !== 'MOV' && !(trackUris && trackUris.length)) return false;
    const plUri = `spotify:playlist:${playlistId}`;
    const plObj = findPlaylist(playlistId);
    try {
      if (kind === 'ADD') {
        const g = await pathfinderQuery('addToPlaylist', GQL_OPS.addToPlaylist, {
          playlistItemUris: trackUris,
          playlistUri: plUri,
          newPosition: { moveType: 'BOTTOM_OF_PLAYLIST', fromUid: null },
        });
        if (g && g.data) return true;
      } else if (kind === 'REM') {
        const map = plObj?._uidByTrackId || {};
        const uids = [];
        for (const u of trackUris) {
          const tid = String(u).split(':').pop();
          if (map[tid]) uids.push(map[tid]);
        }
        if (uids.length) {
          const g = await pathfinderQuery('removeFromPlaylist', GQL_OPS.removeFromPlaylist, {
            playlistUri: plUri,
            uids,
          });
          if (g && g.data) return true;
        }
      }
    } catch { }
    let op;
    if (kind === 'ADD') {
      op = { kind: 'ADD', add: { fromIndex: 0, items: trackUris.map((u) => ({ uri: u, attributes: { formatAttributes: [] } })) } };
    } else if (kind === 'MOV') {
      op = {
        kind: 'MOV',
        mov: {
          fromIndex: Math.max(0, Number(extra.fromIndex) || 0),
          length: Math.max(1, Number(extra.length) || 1),
          toIndex: Math.max(0, Number(extra.toIndex) || 0),
        },
      };
    } else {
      op = { kind: 'REM', rem: { itemsAsKey: true, items: trackUris.map((u) => ({ uri: u })) } };
    }
    try {
      const r = await pageFetch(
        `https://spclient.wg.spotify.com/playlist/v2/playlist/${encodeURIComponent(playlistId)}/changes`,
        {
          method: 'POST',
          headers: spHeaders(true),
          body: JSON.stringify({
            deltas: [{ ops: [op], info: { source: { client: 'WEBPLAYER' } } }],
            wantResultingRevisions: false,
            wantSyncResult: false,
            nonces: [],
          }),
        }
      );
      return r.ok;
    } catch {
      return false;
    }
  }

  function fmtPlaylistDuration(totalSec) {
    const s = Math.max(0, Math.round(totalSec || 0));
    if (!s) return '0m';
    const hrs = Math.floor(s / 3600);
    const mins = Math.floor((s % 3600) / 60);
    if (hrs > 0) return `${hrs}h ${mins}m`;
    return `${Math.max(1, mins)}m`;
  }

  function computePlaylistStats(ids, countOverride) {
    const tracks = (ids || []).map((id) => getTrack(id)).filter(Boolean);
    const count = Math.max(tracks.length, countOverride || 0);
    let knownDur = 0;
    let knownCount = 0;
    for (const tr of tracks) {
      if (tr.dur > 0) {
        knownDur += tr.dur;
        knownCount++;
      }
    }
    const avg = knownCount > 0 ? knownDur / knownCount : 210;
    const totalSec = knownDur + Math.max(0, count - knownCount) * avg;
    return {
      count,
      totalSec,
      durationText: fmtPlaylistDuration(totalSec),
    };
  }

  function makePlaylistCollageEl(pl, tracks, cls = 'ch-pl-cover') {
    const box = el('div', { className: cls });
    // Always preserve uploaded / official playlist cover art instead of flashing or switching to 4 track covers
    if (pl && pl.cover) {
      const fallbackImg = (tracks || []).find((t) => t?.cover)?.cover || '';
      const img = el('img', { src: pl.cover, alt: pl.name || 'Playlist' });
      img.addEventListener('error', () => {
        img.remove();
        if (fallbackImg && !pl.customCover) {
          box.appendChild(el('img', { src: fallbackImg, alt: pl.name || 'Playlist' }));
        } else {
          box.appendChild(makeCv({ title: pl.name || 'Playlist', artist: pl.owner || '' }, 'ch-pl-fallback'));
        }
      });
      box.appendChild(img);
      return box;
    }
    const uniqueCovers = [];
    for (const tr of (tracks || [])) {
      if (tr?.cover && !uniqueCovers.includes(tr.cover)) uniqueCovers.push(tr.cover);
      if (uniqueCovers.length >= 4) break;
    }
    if (uniqueCovers.length >= 4) {
      const grid = el('div', { className: 'ch-pl-grid' });
      uniqueCovers.slice(0, 4).forEach((src) => {
        grid.appendChild(el('img', { src, alt: '' }));
      });
      box.appendChild(grid);
      return box;
    }
    if (uniqueCovers[0]) {
      box.appendChild(el('img', { src: uniqueCovers[0], alt: pl?.name || 'Playlist' }));
      return box;
    }
    box.appendChild(makeCv({ title: pl?.name || 'Playlist', artist: pl?.owner || '' }, 'ch-pl-fallback'));
    return box;
  }

  async function updateSpotifyPlaylistDetails(pl, { name, description, isPublic, customImageDataUrl } = {}) {
    if (!pl) return false;
    if (typeof name === 'string' && name.trim()) pl.name = name.trim();
    if (typeof description === 'string') pl.description = description.trim();
    if (typeof isPublic === 'boolean') {
      pl.isPublic = isPublic;
      PR.privatePlIds = (PR.privatePlIds || []).filter((x) => x !== pl.id);
      if (!isPublic) PR.privatePlIds.push(pl.id);
      savePR();
    }
    if (customImageDataUrl) {
      pl.cover = customImageDataUrl;
      pl.customCover = true;
    }
    if (pl.isSpotify) {
      const token = await ensureToken();
      if (token && AUTH.isAnonymous !== true) {
        try {
          const plUri = pl.uri || `spotify:playlist:${pl.id}`;
          const detailsPatch = {};
          if (typeof name === 'string' && name.trim()) detailsPatch.name = name.trim();
          if (typeof description === 'string') detailsPatch.description = description.trim();
          if (Object.keys(detailsPatch).length) {
            await callSpotifyService('PlaylistAPI', 'updateDetails', plUri, detailsPatch).catch(() => null);
          }
          if (typeof isPublic === 'boolean') {
            await callSpotifyService('PlaylistPermissionsAPI', 'setBasePermission', plUri, isPublic ? 'VIEWER' : 'BLOCKED').catch(() => null);
          }
          if (customImageDataUrl && customImageDataUrl.startsWith('data:image/')) {
            try {
              const b64 = customImageDataUrl.split(',')[1] || '';
              if (b64) {
                const bin = atob(b64);
                const bytes = new Uint8Array(bin.length);
                for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
                const plApi = getSpotifyService('PlaylistAPI');
                if (plApi && typeof plApi.uploadImage === 'function') {
                  const imgTok = await plApi.uploadImage(new Blob([bytes], { type: 'image/jpeg' }));
                  if (imgTok) await plApi.updateDetails(plUri, { imageUploadToken: imgTok });
                } else {
                  await pageFetch(`https://api.spotify.com/v1/playlists/${encodeURIComponent(pl.id)}/images`, {
                    method: 'PUT',
                    headers: { ...spHeaders(false), 'Content-Type': 'image/jpeg' },
                    body: b64,
                  }).catch(() => { });
                }
              }
            } catch { }
          }
          const body = {};
          if (typeof name === 'string' && name.trim()) body.name = name.trim();
          if (typeof description === 'string') body.description = description.trim();
          if (typeof isPublic === 'boolean') body.public = isPublic;
          if (Object.keys(body).length) {
            await pageFetch(`https://api.spotify.com/v1/playlists/${encodeURIComponent(pl.id)}`, {
              method: 'PUT',
              headers: spHeaders(true),
              body: JSON.stringify(body),
            }).catch(() => { });
          }
          if (body.name || typeof body.description === 'string') {
            const attrVals = {};
            if (body.name) attrVals.name = body.name;
            if (typeof body.description === 'string') attrVals.description = body.description;
            await pageFetch(`https://spclient.wg.spotify.com/playlist/v2/playlist/${encodeURIComponent(pl.id)}/changes`, {
              method: 'POST',
              headers: spHeaders(true),
              body: JSON.stringify({
                deltas: [{
                  ops: [{
                    kind: 'UPDATE_LIST_ATTRIBUTES',
                    updateListAttributes: { newAttributes: { values: attrVals, noValue: [] } },
                  }],
                  info: { source: { client: 'WEBPLAYER' } },
                }],
              }),
            }).catch(() => { });
          }
        } catch { }
      }
      saveSpotifyCache();
    } else {
      saveLocalMeta();
    }
    return true;
  }

  function normalizeArtistKey(name) {
    return String(name || '')
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^\p{L}\p{N}]+/gu, ' ')
      .trim();
  }

  function artistNamesMatch(a, b) {
    const ka = normalizeArtistKey(a);
    const kb = normalizeArtistKey(b);
    return Boolean(ka && kb && ka === kb);
  }

  function trackMatchesArtistName(track, artistName) {
    const targetKey = normalizeArtistKey(artistName);
    if (!targetKey || !track) return false;
    const parts = String(track.artist || '').split(',').map((s) => normalizeArtistKey(s)).filter(Boolean);
    return parts.includes(targetKey);
  }

  const artistInfoCache = new Map();
  async function fetchArtistDetails(track) {
    if (!track) return null;
    const primaryArtist = String(track.artist || '').split(',')[0].trim();
    if (isInvalidArtistName(primaryArtist)) return null;
    const cacheKey = normalizeArtistKey(primaryArtist) || primaryArtist.toLowerCase();
    if (!cacheKey) return null;
    const cached = artistInfoCache.get(cacheKey);
    if (cached && !cached.unverified && (cached.topTracks?.length || cached.albums?.length)) return cached;

    let artistUri = '';
    if (track.artistUri && (!track.title || artistNamesMatch(track.verifiedArtistName || primaryArtist, primaryArtist))) {
      const lead = String(track.leadArtist || track.artist || '').split(',')[0].trim();
      if (!lead || artistNamesMatch(lead, primaryArtist)) {
        artistUri = track.artistUri;
      }
    }
    const token = await ensureToken();
    const marketCc = (AUTH.country || 'US').toUpperCase();

    try {
      // 1. Resolve exact artistUri from Spotify Track API (matching artist name strictly)
      if (!artistUri && token && track.id && /^[A-Za-z0-9]{22}$/.test(track.id)) {
        const tr = await pageFetch(`https://api.spotify.com/v1/tracks/${encodeURIComponent(track.id)}`, {
          headers: spHeaders(false),
        });
        if (tr.ok) {
          const td = await tr.json();
          if (td?.preview_url && !track.previewUrl) track.previewUrl = td.preview_url;
          const matchedArtist = (td?.artists || []).find((a) => artistNamesMatch(a?.name, primaryArtist));
          if (matchedArtist?.id) artistUri = `spotify:artist:${matchedArtist.id}`;
        }
      }

      // 2. Exact-match search for artist by name (reject fuzzy non-matching hits)
      let searchMatchedImg = '';
      let searchMatchedFollowers = 0;
      let searchMatchedGenres = [];
      if (!artistUri && token) {
        const sr = await pageFetch(
          `https://api.spotify.com/v1/search?q=${encodeURIComponent(primaryArtist)}&type=artist&limit=8&market=${encodeURIComponent(marketCc)}`,
          { headers: spHeaders(false) }
        );
        if (sr.ok) {
          const sd = await sr.json();
          const aMatch = (sd?.artists?.items || []).find((a) => artistNamesMatch(a?.name, primaryArtist));
          if (aMatch?.id) {
            artistUri = `spotify:artist:${aMatch.id}`;
            searchMatchedImg = pickBestImage(aMatch.images);
            searchMatchedFollowers = Number(aMatch.followers?.total || 0);
            searchMatchedGenres = Array.isArray(aMatch.genres) ? aMatch.genres : [];
          }
        }
      }

      const validateAndBuildInfo = (resolvedName, uri, id, bio, monthlyListeners, image, extra = {}) => {
        if (!artistNamesMatch(resolvedName, primaryArtist)) return null;
        return {
          uri,
          id,
          name: resolvedName || primaryArtist,
          bio: String(bio || '').trim(),
          monthlyListeners: Number(monthlyListeners || 0),
          verified: extra.verified !== false,
          image: image || searchMatchedImg || track.cover || '',
          topTracks: Array.isArray(extra.topTracks) ? extra.topTracks : [],
          albums: Array.isArray(extra.albums) ? extra.albums : [],
          relatedArtists: Array.isArray(extra.relatedArtists) ? extra.relatedArtists : [],
        };
      };

      if (artistUri) {
        const aid = artistUri.split(':').pop();
        let gqlInfo = null;
        try {
          const gql = await pathfinderQuery(
            'queryArtistOverview',
            GQL_OPS.queryArtistOverview,
            { uri: artistUri, locale: '', preReleaseV2: false }
          ).catch(() => null);
          const au = gql?.data?.artistUnion;
          if (au && au.profile) {
            const avatarImg = pickBestImage(
              au.visuals?.avatarImage?.sources ||
              au.headerImage?.data?.sources ||
              au.visuals?.headerImage?.sources ||
              []
            );
            const cleanBio = (au.profile.biography?.text || '').replace(/<[^>]+>/g, '').trim();
            const gTopTracks = (au.discography?.topTracks?.items || [])
              .map((it) => normalizeTrackData(it?.track || it, avatarImg))
              .filter(Boolean);
            const rawAlbums = [
              ...(au.discography?.popularReleasesAlbums?.items || []),
              ...(au.discography?.albums?.items || []),
            ];
            const gAlbums = rawAlbums
              .flatMap((grp) => grp?.releases?.items || [grp])
              .map((al) => al?.name ? ({
                id: (al.uri || '').split(':').pop() || ('alb_' + hue(al.name)),
                uri: al.uri || '',
                name: al.name,
                artist: au.profile.name || primaryArtist,
                image: pickBestImage(al.coverArt?.sources),
                releaseDate: al.date?.isoString || (al.date?.year ? String(al.date.year) : ''),
                totalTracks: Number(al.tracksV2?.totalCount || al.tracks?.totalCount || 0),
              }) : null)
              .filter(Boolean)
              .filter((a, i, arr) => arr.findIndex((x) => x.name === a.name) === i)
              .slice(0, 12);
            const gRelated = (au.relatedContent?.relatedArtists?.items || [])
              .map((ra) => ra?.profile?.name ? ({
                id: (ra.uri || '').split(':').pop() || ('art_' + hue(ra.profile.name)),
                uri: ra.uri || '',
                name: ra.profile.name,
                image: pickBestImage(ra.visuals?.avatarImage?.sources),
                followers: Number(ra.stats?.followers || 0),
              }) : null)
              .filter(Boolean)
              .slice(0, 10);
            const isVerifiedArt = Boolean(
              au.onPlatformReputationTrait?.verification?.isVerified ??
              (au.profile.verified !== false)
            );
            gqlInfo = validateAndBuildInfo(
              au.profile.name,
              artistUri,
              aid,
              cleanBio,
              au.stats?.monthlyListeners || searchMatchedFollowers,
              avatarImg,
              { verified: isVerifiedArt, topTracks: gTopTracks, albums: gAlbums, relatedArtists: gRelated }
            );
            if (gqlInfo && artistUri && AUTH.isAnonymous !== true) {
              try {
                const libCheck = await callSpotifyService('LibraryAPI', 'contains', artistUri);
                const followedOnServer = Array.isArray(libCheck) ? Boolean(libCheck[0]) : false;
                gqlInfo.followed = followedOnServer;
                if (followedOnServer) {
                  const fk = String(gqlInfo.name || '').split(',')[0].trim().toLowerCase();
                  if (fk && !PR.followedArtists.includes(fk)) {
                    PR.followedArtists.unshift(fk);
                    savePR();
                  }
                }
              } catch { }
            }
          }
        } catch { }

        if (token && aid && (!gqlInfo || !gqlInfo.topTracks.length || !gqlInfo.albums.length)) {
          const [arRes, topRes, albRes, relRes] = await Promise.allSettled([
            !gqlInfo ? pageFetch(`https://api.spotify.com/v1/artists/${encodeURIComponent(aid)}`, { headers: spHeaders(false) }).then((r) => (r.ok ? r.json() : null)) : null,
            (!gqlInfo || !gqlInfo.topTracks.length) ? pageFetch(`https://api.spotify.com/v1/artists/${encodeURIComponent(aid)}/top-tracks?market=${encodeURIComponent(marketCc)}`, { headers: spHeaders(false) }).then((r) => (r.ok ? r.json() : null)) : null,
            (!gqlInfo || !gqlInfo.albums.length) ? pageFetch(`https://api.spotify.com/v1/artists/${encodeURIComponent(aid)}/albums?include_groups=album,single&limit=12&market=${encodeURIComponent(marketCc)}`, { headers: spHeaders(false) }).then((r) => (r.ok ? r.json() : null)) : null,
            (!gqlInfo || !gqlInfo.relatedArtists.length) ? pageFetch(`https://api.spotify.com/v1/artists/${encodeURIComponent(aid)}/related-artists`, { headers: spHeaders(false) }).then((r) => (r.ok ? r.json() : null)) : null,
          ]);
          const ad = arRes.status === 'fulfilled' ? arRes.value : null;
          if (!gqlInfo && ad && artistNamesMatch(ad.name, primaryArtist)) {
            const gBio = (ad.genres || []).length ? `${ad.name || primaryArtist} · ${ad.genres.slice(0, 3).join(', ')}` : (searchMatchedGenres.length ? `${primaryArtist} · ${searchMatchedGenres.slice(0, 3).join(', ')}` : '');
            gqlInfo = validateAndBuildInfo(ad.name, artistUri, aid, gBio, ad.followers?.total || searchMatchedFollowers, pickBestImage(ad.images));
          }
          if (gqlInfo) {
            const topTracks = (topRes.status === 'fulfilled' && Array.isArray(topRes.value?.tracks))
              ? topRes.value.tracks.map((t) => normalizeTrackData(t)).filter(Boolean)
              : gqlInfo.topTracks;
            const albums = (albRes.status === 'fulfilled' && Array.isArray(albRes.value?.items))
              ? albRes.value.items.map((al) => ({
                  id: al.id,
                  uri: al.uri || `spotify:album:${al.id}`,
                  name: al.name,
                  artist: gqlInfo.name,
                  image: pickBestImage(al.images),
                  releaseDate: al.release_date || '',
                  totalTracks: Number(al.total_tracks || 0),
                }))
              : gqlInfo.albums;
            const relatedArtists = (relRes.status === 'fulfilled' && Array.isArray(relRes.value?.artists))
              ? relRes.value.artists.slice(0, 10).map((ra) => ({
                  id: ra.id,
                  uri: ra.uri || `spotify:artist:${ra.id}`,
                  name: ra.name,
                  image: pickBestImage(ra.images),
                  followers: Number(ra.followers?.total || 0),
                }))
              : gqlInfo.relatedArtists;
            gqlInfo.topTracks = topTracks;
            gqlInfo.albums = albums;
            gqlInfo.relatedArtists = relatedArtists;
          }
        }
        if (gqlInfo && (!gqlInfo.albums.length || !gqlInfo.topTracks.length)) {
          try {
            const cat = await searchSpotifyCatalog(gqlInfo.name || primaryArtist);
            if (!gqlInfo.albums.length && Array.isArray(cat.albums)) {
              gqlInfo.albums = cat.albums.filter((al) =>
                artistNamesMatch(al.artist, primaryArtist) ||
                String(al.name || '').toLowerCase().includes(primaryArtist.toLowerCase())
              ).slice(0, 12);
            }
            if (!gqlInfo.topTracks.length && Array.isArray(cat.tracks)) {
              gqlInfo.topTracks = cat.tracks.filter((tr) => trackMatchesArtistName(tr, primaryArtist)).slice(0, 15);
            }
            if (!gqlInfo.relatedArtists.length && Array.isArray(cat.artists)) {
              gqlInfo.relatedArtists = cat.artists.filter((a) => !artistNamesMatch(a.name, primaryArtist)).slice(0, 10);
            }
            if (!gqlInfo.image && cat.artists?.[0]?.image) {
              gqlInfo.image = cat.artists[0].image;
            }
          } catch { }
        }
        if (gqlInfo) {
          track.artistUri = artistUri;
          artistInfoCache.set(cacheKey, gqlInfo);
          return gqlInfo;
        }
      }
    } catch { }

    // Second-chance catalog lookup if artist URI couldn't be resolved via REST
    try {
      const catFallback = await searchSpotifyCatalog(primaryArtist);
      const artHit = (catFallback.artists || []).find((a) => artistNamesMatch(a.name, primaryArtist));
      const artTracks = (catFallback.tracks || []).filter((tr) => trackMatchesArtistName(tr, primaryArtist));
      const artAlbums = (catFallback.albums || []).filter((al) =>
        artistNamesMatch(al.artist, primaryArtist) ||
        String(al.name || '').toLowerCase().includes(primaryArtist.toLowerCase())
      );
      if (artHit || artTracks.length || artAlbums.length) {
        const info = {
          uri: artHit?.uri || '',
          id: artHit?.id || ('art_' + hue(primaryArtist)),
          name: artHit?.name || primaryArtist,
          bio: `${artHit?.name || primaryArtist} · Verified Spotify Artist`,
          monthlyListeners: Number(artHit?.followers || 0),
          verified: true,
          image: artHit?.image || artTracks[0]?.cover || artAlbums[0]?.image || track.cover || '',
          topTracks: artTracks.slice(0, 15),
          albums: artAlbums.slice(0, 12),
          relatedArtists: (catFallback.artists || []).filter((a) => !artistNamesMatch(a.name, primaryArtist)).slice(0, 10),
        };
        artistInfoCache.set(cacheKey, info);
        return info;
      }
    } catch { }

    const fallback = {
      uri: '',
      id: '',
      name: primaryArtist,
      bio: '',
      monthlyListeners: 0,
      verified: false,
      image: track.cover || '',
      topTracks: [],
      albums: [],
      relatedArtists: [],
      unverified: true,
    };
    try {
      const mCc = (AUTH.country || 'us').toLowerCase();
      const [albItRes, songItRes] = await Promise.all([
        pageFetch(`https://itunes.apple.com/search?term=${encodeURIComponent(primaryArtist)}&entity=album&limit=12&country=${mCc}`).then((r) => (r.ok ? r.json() : null)).catch(() => null),
        pageFetch(`https://itunes.apple.com/search?term=${encodeURIComponent(primaryArtist)}&entity=song&limit=15&country=${mCc}`).then((r) => (r.ok ? r.json() : null)).catch(() => null),
      ]);
      const itAlbs = (albItRes?.results || [])
        .filter((a) => a.collectionName && artistNamesMatch(a.artistName, primaryArtist))
        .map((a) => ({
          id: 'it_alb_' + (a.collectionId || hue(a.collectionName)),
          uri: '',
          name: a.collectionName,
          artist: a.artistName || primaryArtist,
          image: String(a.artworkUrl100 || '').replace('100x100bb', '600x600bb'),
          releaseDate: String(a.releaseDate || '').slice(0, 10),
          totalTracks: Number(a.trackCount || 0),
        }));
      const itSongs = (songItRes?.results || [])
        .filter((s) => s.trackName && artistNamesMatch(s.artistName, primaryArtist))
        .map((s) => {
          const id = 'it_tr_' + (s.trackId || hue(`${s.trackName}|${s.artistName}`));
          const cov = String(s.artworkUrl100 || '').replace('100x100bb', '600x600bb');
          const trObj = {
            id,
            title: s.trackName,
            artist: s.artistName || primaryArtist,
            album: s.collectionName || 'Single',
            cover: cov,
            duration: Math.max(30, Math.round((s.trackTimeMillis || 180000) / 1000)),
            src: s.previewUrl || '',
            previewUrl: s.previewUrl || '',
            source: 'itunes',
            verified: true,
          };
          registerTrack(trObj);
          return trObj;
        });
      if (itAlbs.length || itSongs.length) {
        const itInfo = {
          uri: '',
          id: 'it_art_' + hue(primaryArtist),
          name: primaryArtist,
          bio: `${primaryArtist} · Discography`,
          monthlyListeners: 0,
          verified: true,
          image: itSongs[0]?.cover || itAlbs[0]?.image || track.cover || '',
          topTracks: itSongs,
          albums: itAlbs,
          relatedArtists: [],
        };
        artistInfoCache.set(cacheKey, itInfo);
        return itInfo;
      }
    } catch { }
    artistInfoCache.set(cacheKey, fallback);
    return fallback;
  }

  async function deleteSpotifyPlaylistFromRootlist(playlistUri) {
    if (!playlistUri) return false;
    try {
      await callSpotifyService('RootlistAPI', 'remove', [{ uri: playlistUri }]);
      return true;
    } catch { }
    const token = await ensureToken();
    const username = await resolveUsername();
    if (!token || !username) return false;
    try {
      const r = await pageFetch(
        `https://spclient.wg.spotify.com/playlist/v2/user/${encodeURIComponent(username)}/rootlist/changes`,
        {
          method: 'POST',
          headers: spHeaders(true),
          body: JSON.stringify({
            deltas: [{
              ops: [{ kind: 'REM', rem: { itemsAsKey: true, items: [{ uri: playlistUri }] } }],
              info: { source: { client: 'WEBPLAYER' } },
            }],
          }),
        }
      );
      return r.ok;
    } catch {
      return false;
    }
  }
  async function setSpotifyTrackLiked(trackUri, shouldLike) {
    if (!trackUri || AUTH.isAnonymous === true) return false;
    try {
      await callSpotifyService('LibraryAPI', shouldLike ? 'add' : 'remove', { uris: [trackUri] });
      return true;
    } catch { }
    const token = await ensureToken();
    if (!token) return false;
    try {
      const res = await pathfinderQuery(
        shouldLike ? 'addToLibrary' : 'removeFromLibrary',
        GQL_OPS.addToLibrary,
        { uris: [trackUri] }
      );
      if (res) return true;
    } catch { }
    return false;
  }

  const SEARCH_HISTORY_KEY = 'mp_search_history_v1';

  function getSearchHistory() {
    try {
      const raw = pageWin.localStorage.getItem(SEARCH_HISTORY_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.filter((s) => typeof s === 'string' && s.trim()) : [];
    } catch {
      return [];
    }
  }

  function saveSearchHistory(list) {
    try {
      pageWin.localStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify((list || []).slice(0, 12)));
    } catch { }
  }

  function addSearchHistory(queryText) {
    const q = String(queryText || '').trim();
    if (q.length < 2) return;
    const prev = getSearchHistory().filter((s) => s.toLowerCase() !== q.toLowerCase());
    prev.unshift(q);
    saveSearchHistory(prev.slice(0, 12));
  }

  function removeSearchHistory(queryText) {
    const low = String(queryText || '').trim().toLowerCase();
    saveSearchHistory(getSearchHistory().filter((s) => s.toLowerCase() !== low));
  }

  function clearSearchHistory() {
    saveSearchHistory([]);
  }

  async function searchSpotifyTracks(queryText) {
    const q = queryText.trim();
    if (!q) return [];
    const results = [];
    const seenIds = new Set();
    const pushTrack = (tr) => {
      if (!tr || !tr.id || seenIds.has(tr.id)) return;
      seenIds.add(tr.id);
      results.push(tr);
    };

    const token = await ensureToken();
    if (token && AUTH.isAnonymous !== true) {
      try {
        const gql = await pathfinderQuery(
          'searchTracks',
          GQL_OPS.searchTracks,
          {
            searchTerm: q,
            offset: 0,
            limit: 20,
            numberOfTopResults: 20,
            includeAudiobooks: true,
            includeAuthors: true,
            includePreReleases: false,
            includeAlbumPreReleases: false,
            includeEpisodeContentRatingsV2: true,
          }
        );
        const items = gql?.data?.searchV2?.tracksV2?.items || [];
        if (items.length) {
          for (const it of items) pushTrack(normalizeTrackData(it.item?.data || it));
        }
      } catch { }
      if (!results.length) {
        try {
          const r = await pageFetch(`https://api.spotify.com/v1/search?q=${encodeURIComponent(q)}&type=track&limit=15`, {
            headers: spHeaders(false),
          });
          if (r.ok) {
            const d = await r.json();
            for (const it of (d?.tracks?.items || [])) pushTrack(normalizeTrackData(it));
          }
        } catch { }
      }
    }
    return results;
  }

  async function searchSpotifyCatalog(queryText) {
    const q = String(queryText || '').trim();
    const out = { tracks: [], artists: [], albums: [], playlists: [] };
    if (!q) return out;
    const token = await ensureToken();
    const canSpotify = Boolean(token && AUTH.isAnonymous !== true);

    const extractArtistNode = (raw) => {
      const a = raw?.data || raw?.item?.data || raw;
      const uri = a?.uri || '';
      const id = uri.split(':').pop() || a?.id || '';
      const name = a?.profile?.name || a?.name || '';
      if (!name) return null;
      return {
        id: id || ('art_' + hue(name)),
        uri: uri || (id ? `spotify:artist:${id}` : ''),
        name,
        image: pickBestImage(a?.visuals?.avatarImage?.sources || a?.images),
        followers: Number(a?.stats?.followers || a?.followers?.total || 0),
        genres: Array.isArray(a?.genres) ? a.genres.slice(0, 3) : [],
      };
    };

    const extractAlbumNode = (raw) => {
      const al = raw?.data || raw?.item?.data || raw;
      const uri = al?.uri || '';
      const id = uri.split(':').pop() || al?.id || '';
      const name = al?.name || '';
      if (!name) return null;
      const artList = al?.artists?.items || al?.artists || [];
      const artName = Array.isArray(artList)
        ? artList.map((x) => x?.profile?.name || x?.name).filter(Boolean).join(', ')
        : '';
      const yr = al?.date?.year ? String(al.date.year) : (al?.release_date || '');
      return {
        id: id || ('alb_' + hue(name)),
        uri: uri || (id ? `spotify:album:${id}` : ''),
        name,
        artist: artName || 'Artist',
        image: pickBestImage(al?.coverArt?.sources || al?.images),
        releaseDate: yr,
        totalTracks: Number(al?.totalTracks || al?.total_tracks || 0),
      };
    };

    const extractPlaylistNode = (raw) => {
      const p = raw?.data || raw?.item?.data || raw;
      const uri = p?.uri || '';
      const id = uri.split(':').pop() || p?.id || '';
      const name = p?.name || '';
      if (!name) return null;
      const owner = p?.ownerV2?.data?.name || p?.ownerV2?.data?.username || p?.owner?.display_name || 'Spotify';
      const imgSources = p?.images?.items?.[0]?.sources || p?.images?.sources || p?.images;
      return {
        id: id || ('pl_' + hue(name)),
        uri: uri || (id ? `spotify:playlist:${id}` : ''),
        name,
        owner,
        image: pickBestImage(imgSources),
        count: Number(p?.tracks?.total || 0),
      };
    };

    if (canSpotify) {
      if (!out.tracks.length && !out.artists.length) {
        try {
          const desktopVars = {
            searchTerm: q,
            offset: 0,
            limit: 12,
            numberOfTopResults: 5,
            includeAudiobooks: false,
            includeArtistHasConcertsField: false,
            includePreReleases: true,
            includeLocalConcertsField: false,
            includeEpisodeContentRatingsV2: false,
            includeAuthors: false,
            includeAlbumPreReleases: false,
          };
          const gql = await pathfinderQuery(
            'searchDesktop',
            'eef7cc54888d91bdd6802623477873caa3948ae173a0c34fd86827b267e94c03',
            desktopVars
          );
          const sv2 = gql?.data?.searchV2;
          if (sv2) {
            out.tracks = (sv2.tracksV2?.items || []).map((it) => normalizeTrackData(it?.item?.data || it)).filter(Boolean);
            out.artists = (sv2.artists?.items || []).map(extractArtistNode).filter(Boolean);
            out.albums = (sv2.albumsV2?.items || []).map(extractAlbumNode).filter(Boolean);
            out.playlists = (sv2.playlists?.items || []).map(extractPlaylistNode).filter(Boolean);
          }
        } catch { }
      }

      if (!out.tracks.length || !out.artists.length || !out.albums.length || !out.playlists.length) {
        const baseVars = { searchTerm: q, offset: 0, limit: 12, numberOfTopResults: 5, includePreReleases: false, includeAlbumPreReleases: false };
        await Promise.allSettled([
          !out.tracks.length ? searchSpotifyTracks(q).then((r) => { out.tracks = r || []; }) : null,
          !out.artists.length ? pathfinderQuery('searchArtists', '7bf95d754fdbe32c8b161fbbe54d1ae50974900df4dce4c8f1afcbcad153224d', baseVars).then((g) => {
            out.artists = (g?.data?.searchV2?.artists?.items || []).map(extractArtistNode).filter(Boolean);
          }) : null,
          !out.albums.length ? pathfinderQuery('searchAlbums', '202cb3305e31e5a0767ba7925f28bd728cf8f8b0217e6da43909056071cd70e9', baseVars).then((g) => {
            out.albums = (g?.data?.searchV2?.albumsV2?.items || []).map(extractAlbumNode).filter(Boolean);
          }) : null,
          !out.playlists.length ? pathfinderQuery('searchPlaylists', 'd520014e748f9ea44f7707d8df1819867ac1205e8b7f3e28f22fe5fc858921b1', baseVars).then((g) => {
            out.playlists = (g?.data?.searchV2?.playlists?.items || []).map(extractPlaylistNode).filter(Boolean);
          }) : null,
        ]);
      }
    }

    // Fallback synthesis from resolved tracks & library playlists if any GraphQL sub-field came back empty
    if (!out.artists.length && out.tracks.length) {
      const seenA = new Set();
      for (const tr of out.tracks) {
        const nm = String(tr.artist || '').split(',')[0].trim();
        if (!nm || isInvalidArtistName(nm) || seenA.has(nm.toLowerCase())) continue;
        seenA.add(nm.toLowerCase());
        out.artists.push({ id: tr.artistUri?.split(':').pop() || ('art_' + hue(nm)), uri: tr.artistUri || '', name: nm, image: tr.cover || '', followers: 0, genres: [] });
      }
    }
    if (!out.albums.length && out.tracks.length) {
      const seenAl = new Set();
      for (const tr of out.tracks) {
        const alName = String(tr.album || '').trim();
        if (!alName || seenAl.has(alName.toLowerCase())) continue;
        seenAl.add(alName.toLowerCase());
        out.albums.push({ id: 'alb_' + hue(alName), uri: '', name: alName, artist: tr.artist || 'Artist', image: tr.cover || '', releaseDate: '', totalTracks: 0 });
      }
    }
    if (!out.playlists.length) {
      const ql = q.toLowerCase();
      for (const p of (S.spPl || [])) {
        if ((p.name || '').toLowerCase().includes(ql)) {
          out.playlists.push({ id: p.id, uri: p.uri, name: p.name, owner: p.owner || 'You', image: p.cover || '', count: p.count || (p.ids?.length || 0) });
        }
      }
    }
    return out;
  }

  async function fetchAlbumTracks(album) {
    if (!album) return [];
    const token = await ensureToken();
    if (!token) return [];
    const albumUri = album.uri || (album.id && !album.id.startsWith('alb_') ? `spotify:album:${album.id}` : '');
    if (albumUri) {
      try {
        const gql = await pathfinderQuery(
          'getAlbum',
          GQL_OPS.getAlbum,
          { uri: albumUri, locale: '', offset: 0, limit: 50 }
        );
        const rawItems = gql?.data?.albumUnion?.tracksV2?.items || [];
        if (rawItems.length) {
          const alName = gql?.data?.albumUnion?.name || album.name;
          const alImg = pickBestImage(gql?.data?.albumUnion?.coverArt?.sources) || album.image;
          const tracks = [];
          for (const it of rawItems) {
            const trObj = it?.track || it;
            if (!trObj) continue;
            const merged = normalizeTrackData({
              ...trObj,
              albumOfTrack: trObj.albumOfTrack || { name: alName, coverArt: { sources: alImg ? [{ url: alImg }] : [] } },
            });
            if (merged) tracks.push(merged);
          }
          if (tracks.length) return tracks;
        }
      } catch { }
    }
    if (album.id && !album.id.startsWith('alb_')) {
      try {
        const r = await pageFetch(`https://api.spotify.com/v1/albums/${encodeURIComponent(album.id)}/tracks?limit=50`, {
          headers: spHeaders(false),
        });
        if (r.ok) {
          const d = await r.json();
          const tracks = [];
          for (const it of (d?.items || [])) {
            if (!it || !it.id) continue;
            const merged = normalizeTrackData({
              ...it,
              album: { name: album.name, images: album.image ? [{ url: album.image }] : [] },
            });
            if (merged) tracks.push(merged);
          }
          if (tracks.length) return tracks;
        }
      } catch { }
    }
    return S.tracks.filter((t) => t.album && album.name && t.album.toLowerCase() === album.name.toLowerCase());
  }

  async function fetchExternalPlaylistTracks(plItem) {
    if (!plItem) return [];
    const token = await ensureToken();
    if (!token) return [];
    const plUri = plItem.uri || (plItem.id ? `spotify:playlist:${plItem.id}` : '');
    if (plUri) {
      try {
        const gql = await pathfinderQuery(
          'fetchPlaylist',
          '21ea11a6ac75a5f3e01fd365d29c18e0a4a8b7dc09f89bbb5d73910190c6acaf',
          { uri: plUri, offset: 0, limit: 50, enableWatchFeedEntrypoint: false }
        );
        const items = gql?.data?.playlistV2?.content?.items || [];
        if (items.length) {
          const tracks = items
            .map((x) => normalizeTrackData(x?.itemV2?.data || x?.item?.data || x))
            .filter(Boolean);
          if (tracks.length) return tracks;
        }
      } catch { }
    }
    if (plItem.id) {
      try {
        const r = await pageFetch(`https://api.spotify.com/v1/playlists/${encodeURIComponent(plItem.id)}/tracks?limit=50`, {
          headers: spHeaders(false),
        });
        if (r.ok) {
          const d = await r.json();
          return (d?.items || [])
            .map((x) => normalizeTrackData(x?.track || x))
            .filter(Boolean);
        }
      } catch { }
    }
    const localMatch = findPlaylist(plItem.id);
    return localMatch ? (localMatch.ids || []).map((id) => getTrack(id)).filter(Boolean) : [];
  }

  /* ================== SPOTIFY PLAYBACK BRIDGE ================== */
  let cachedMwebBridges = {
    store: null,
    mwebStore: null,
    history: null,
    playerApi: null,
    platform: null,
    graphql: null,
    registryByName: Object.create(null),
    registryRef: null,
    subscribedStore: null,
    subscribedPlayer: null,
    lastScanTs: 0,
  };
  let storeSyncTimer = null;
  let spRestPremiumBlocked = false;

  function getSpotifyService(name) {
    try {
      const bridges = getMwebBridges();
      const keySym = bridges.registryByName && bridges.registryByName[name];
      const reg = bridges.registryRef;
      if (keySym && reg && typeof reg.resolve === 'function') {
        return reg.resolve(keySym);
      }
      if (name === 'PlayerAPI' && bridges.playerApi) return bridges.playerApi;
      if (name === 'History' && bridges.history) return bridges.history;
    } catch { }
    return null;
  }

  async function callSpotifyService(name, method, ...args) {
    const svc = getSpotifyService(name);
    if (!svc || typeof svc[method] !== 'function') {
      throw new Error(`Spotify service unavailable: ${name}.${method}`);
    }
    return await svc[method](...args);
  }

  function isMwebPlaybackStore(st) {
    try {
      if (!st || typeof st.dispatch !== 'function' || typeof st.getState !== 'function') return false;
      const s = st.getState();
      return Boolean(s && s.playback && typeof s.playback === 'object' && 'current' in s.playback);
    } catch {
      return false;
    }
  }

  function isDesktopPlayerApi(obj) {
    try {
      return Boolean(
        obj &&
        typeof obj === 'object' &&
        typeof obj.play === 'function' &&
        (typeof obj.pause === 'function' || typeof obj.resume === 'function' || typeof obj.skipToNext === 'function')
      );
    } catch {
      return false;
    }
  }

  function resetMwebBridgeRefs() {
    cachedMwebBridges.store = null;
    cachedMwebBridges.mwebStore = null;
    cachedMwebBridges.history = null;
    cachedMwebBridges.playerApi = null;
    cachedMwebBridges.adManagers = null;
    cachedMwebBridges.lastScanTs = 0;
  }

  function invalidatePlaybackBridges() {
    resetMwebBridgeRefs();
  }

  function scheduleStorePoll() {
    if (storeSyncTimer) return;
    storeSyncTimer = setTimeout(() => {
      storeSyncTimer = null;
      try { pollSpotifyRuntime(); } catch { }
    }, 40);
  }

  function ensureMwebStoreSubscription(store) {
    if (!store || typeof store.subscribe !== 'function' || cachedMwebBridges.subscribedStore === store) return;
    cachedMwebBridges.subscribedStore = store;
    try {
      let lastKey = '';
      let lastPaused = null;
      store.subscribe(() => {
        try {
          const pc = store.getState()?.playback?.current;
          const tr = pc?.track_window?.current_track;
          const k = tr ? `${tr.uri || ''}|${tr.name || ''}` : '';
          const p = typeof pc?.paused === 'boolean' ? pc.paused : null;
          if (k !== lastKey || p !== lastPaused) {
            lastKey = k;
            lastPaused = p;
            scheduleStorePoll();
          }
        } catch { }
      });
    } catch { }
  }

  function ensureDesktopPlayerSubscription(playerApi) {
    if (!playerApi || cachedMwebBridges.subscribedPlayer === playerApi) return;
    cachedMwebBridges.subscribedPlayer = playerApi;
    try {
      const pp = playerApi?._harmony?._streamer?._playerPromise;
      if (pp && typeof pp.then === 'function') {
        pp.then((sp) => {
          if (sp) SP_MEDIA.streamerPlayer = sp;
        }).catch(() => { });
      }
    } catch { }
    try {
      const localDevId = playerApi?._harmony?._controller?._playerClient?._localDeviceId ||
        playerApi?._harmony?._lastDeviceList?.find?.((x) => x && (x.is_active || x.local))?.id || '';
      if (localDevId) AUTH.deviceId = localDevId;
    } catch { }
    try {
      const evs = typeof playerApi.getEvents === 'function' ? playerApi.getEvents() : playerApi._events;
      if (evs && typeof evs.addListener === 'function') {
        evs.addListener('update', (ev) => {
          try {
            const d = ev?.data || ev;
            const item = d?.item || d?.track;
            if (item && item.uri) {
              if (PR.adBlock !== false && isSpotifyAdData({ uri: item.uri, title: item.name, track: item })) {
                SP_MEDIA.adActive = true;
                if (!SP_MEDIA.adActiveSince) SP_MEDIA.adActiveSince = Date.now();
                muteSpotifyMediaForAd(true);
                handleSpotifyAudioAds(true, item.uri);
                schedulePlaybackSync();
                return;
              }
              SP_MEDIA.adActive = false;
              SP_MEDIA.adActiveSince = 0;
              muteSpotifyMediaForAd(false);
              const artists = Array.isArray(item.artists) ? item.artists : [];
              SP_MEDIA.lastConnectState = {
                ...(SP_MEDIA.lastConnectState || {}),
                is_paused: typeof d.isPaused === 'boolean' ? d.isPaused : undefined,
                is_buffering: Boolean(d.isBuffering),
                duration: Number(d.duration || item.duration?.milliseconds || 0),
                position_as_of_timestamp: typeof d.positionAsOfTimestamp === 'number' ? d.positionAsOfTimestamp : Number(d.position || 0),
                timestamp: Number(d.timestamp || Date.now()),
                playback_speed: typeof d.playbackSpeed === 'number' ? d.playbackSpeed : 1,
                context: (d.context?.uri || d.contextUri) ? { uri: d.context?.uri || d.contextUri } : SP_MEDIA.lastConnectState?.context,
                track: {
                  uri: item.uri,
                  metadata: {
                    title: item.name || '',
                    artist_name: artists.map((a) => a?.name || '').filter(Boolean).join(', '),
                    image_xlarge_url: item.images?.[0]?.url || '',
                  },
                },
              };
              SP_MEDIA.lastConnectTs = Date.now();
              if (typeof d.positionAsOfTimestamp === 'number') SP_MEDIA.lastConnectPosMs = d.positionAsOfTimestamp;
              if (typeof d.isPaused === 'boolean') SP_MEDIA.playbackState = d.isPaused ? 'paused' : 'playing';
              if (d.duration > 0) SP_MEDIA.duration = d.duration / 1000;
              scheduleStorePoll();
            }
          } catch { }
        });
      }
    } catch { }
  }

  function getMwebBridges() {
    const out = cachedMwebBridges;
    if ((out.mwebStore || out.playerApi) && out.history) {
      if (out.mwebStore && out.subscribedStore !== out.mwebStore) ensureMwebStoreSubscription(out.mwebStore);
      if (out.playerApi && out.subscribedPlayer !== out.playerApi) ensureDesktopPlayerSubscription(out.playerApi);
      return out;
    }
    const now = Date.now();
    if (now - (out.lastScanTs || 0) < 1200) return out;
    out.lastScanTs = now;
    try {
      const roots = [
        document.getElementById('main'),
        document.querySelector('[data-testid="root"]'),
        document.body?.firstElementChild,
      ].filter(Boolean);
      const queue = [];
      const visited = new Set();
      for (const node of roots) {
        const fiberKey = Object.keys(node).find((k) => k.startsWith('__reactContainer$') || k.startsWith('__reactFiber$'));
        if (fiberKey && node[fiberKey]) queue.push(node[fiberKey]);
      }
      const inspectObj = (obj) => {
        if (!obj || typeof obj !== 'object') return;
        const candStore =
          (typeof obj.dispatch === 'function' && typeof obj.getState === 'function' ? obj : null) ||
          (obj.store && typeof obj.store.dispatch === 'function' && typeof obj.store.getState === 'function' ? obj.store : null);
        if (candStore) {
          if (!out.store) out.store = candStore;
          if (!out.mwebStore && isMwebPlaybackStore(candStore)) out.mwebStore = candStore;
        }
        if (typeof obj.getRegistry === 'function') {
          try {
            if (!out.platform) out.platform = obj;
            if (!out.graphql && typeof obj.getGraphQLLoader === 'function') {
              out.graphql = obj.getGraphQLLoader();
            }
            if (obj.version) AUTH.appVersion = String(obj.version);
            const reg = obj.getRegistry();
            if (reg) out.registryRef = reg;
            const mapKeys = reg && typeof reg._map?.keys === 'function' ? reg._map.keys() : null;
            if (mapKeys) {
              for (const k of mapKeys) {
                if (k && k.description) out.registryByName[k.description] = k;
              }
            }
            const mapEntries = reg && typeof reg._map?.entries === 'function'
              ? reg._map.entries()
              : (reg && typeof reg.entries === 'function' ? reg.entries() : null);
            if (mapEntries) {
              for (const [k, v] of mapEntries) {
                const name = String(k?.description || k || '');
                const inst = v?.instance || v;
                if (!out.playerApi && (name === 'PlayerAPI' || isDesktopPlayerApi(inst)) && isDesktopPlayerApi(inst)) {
                  out.playerApi = inst;
                } else if (!out.history && name === 'History' && inst && typeof inst.push === 'function') {
                  out.history = inst;
                } else if (!out.adManagers && (name === 'AdManagers' || (inst && typeof inst === 'object' && (inst.audio?.disable || inst.inStreamApi?.disable || inst.billboard?.disable))) && inst) {
                  out.adManagers = inst;
                  if (PR.adBlock !== false && !inst.__mpAdsDisabled) {
                    inst.__mpAdsDisabled = true;
                    try { inst.audio?.disable?.(); } catch { }
                    try { inst.inStreamApi?.disable?.(); } catch { }
                    try { inst.leaderboard?.disableLeaderboard?.(); } catch { }
                    try { inst.billboard?.disable?.(); } catch { }
                    try { inst.vto?.disable?.(); } catch { }
                    try { inst.sponsoredPlaylist?.disable?.(); } catch { }
                    try { inst.sponsoredSession?.disable?.(); } catch { }
                    try { inst.hpto?.disable?.(); } catch { }
                  }
                }
              }
            }
          } catch { }
          try {
            const trTok = obj.getTransport?.()?._lastToken?.accessToken;
            if (trTok && typeof trTok === 'string' && !AUTH.accessToken) {
              AUTH.accessToken = trTok;
              AUTH.isAnonymous = false;
            }
          } catch { }
        }
        const candPlatform =
          (typeof obj.getPlayerAPI === 'function' ? obj : null) ||
          (typeof obj.platform?.getPlayerAPI === 'function' ? obj.platform : null) ||
          (typeof pageWin.Platform?.getPlayerAPI === 'function' ? pageWin.Platform : null);
        const candPlayerApi =
          (candPlatform && typeof candPlatform.getPlayerAPI === 'function' ? candPlatform.getPlayerAPI() : null) ||
          (isDesktopPlayerApi(obj) ? obj : null) ||
          (isDesktopPlayerApi(obj.playerAPI) ? obj.playerAPI : null) ||
          (isDesktopPlayerApi(obj.player) ? obj.player : null);
        if (isDesktopPlayerApi(candPlayerApi) && !out.playerApi) {
          out.playerApi = candPlayerApi;
        }
        const candHist =
          (candPlatform && typeof candPlatform.getHistory === 'function' ? candPlatform.getHistory() : null) ||
          (typeof obj.push === 'function' && (typeof obj.replace === 'function' || typeof obj.createHref === 'function' || 'location' in obj) ? obj : null) ||
          (obj.history && typeof obj.history.push === 'function' ? obj.history : null) ||
          (obj.navigator && typeof obj.navigator.push === 'function' ? obj.navigator : null);
        if (candHist && !out.history) out.history = candHist;
      };

      let steps = 0;
      while (queue.length && steps++ < 2500) {
        const f = queue.shift();
        if (!f || visited.has(f)) continue;
        visited.add(f);
        const props = f.memoizedProps || f.pendingProps;
        inspectObj(props);
        inspectObj(props?.value);
        inspectObj(f.stateNode);
        inspectObj(f.type?._context?._currentValue);
        let ctxNode = f.dependencies?.firstContext;
        let ctxGuard = 0;
        while (ctxNode && ctxGuard++ < 12) {
          inspectObj(ctxNode.context?._currentValue);
          ctxNode = ctxNode.next;
        }

        if ((out.mwebStore || out.playerApi) && out.history) break;
        if (f.child) queue.push(f.child);
        if (f.sibling) queue.push(f.sibling);
      }
      if (out.mwebStore) ensureMwebStoreSubscription(out.mwebStore);
      if (out.playerApi) ensureDesktopPlayerSubscription(out.playerApi);
    } catch { }
    return out;
  }

  function getHarmonyState() {
    try {
      const bridges = getMwebBridges();
      const st = bridges.playerApi?.getState?.() || bridges.playerApi?._state || null;
      return st && typeof st === 'object' ? st : null;
    } catch {
      return null;
    }
  }

  function getMwebPlaybackCurrent() {
    try {
      const bridges = getMwebBridges();
      return bridges.mwebStore?.getState?.()?.playback?.current || null;
    } catch {
      return null;
    }
  }

  function getLiveSpotifyTrackInfo() {
    const hSt = getHarmonyState();
    const hUri = canonicalSpotifyTrackUri(hSt?.item?.uri);
    if (hUri) {
      return {
        uri: hUri,
        contextUri: hSt?.context?.uri || '',
        paused: typeof hSt?.isPaused === 'boolean' ? hSt.isPaused : undefined,
        buffering: Boolean(hSt?.isBuffering),
        title: hSt?.item?.name || '',
      };
    }
    const pc = getMwebPlaybackCurrent();
    const pcTrack = pc?.track_window?.current_track;
    const pcUri = canonicalSpotifyTrackUri(pcTrack?.uri);
    if (pcUri) {
      return {
        uri: pcUri,
        contextUri: pc?.context?.uri || '',
        paused: typeof pc?.paused === 'boolean' ? pc.paused : undefined,
        buffering: false,
        title: pcTrack?.name || '',
      };
    }
    const ps = SP_MEDIA.lastConnectState;
    const psFresh = Boolean(ps?.track?.uri && Date.now() - (SP_MEDIA.lastConnectTs || 0) < 12000);
    if (psFresh) {
      return {
        uri: canonicalSpotifyTrackUri(ps.track.uri),
        contextUri: ps?.context?.uri || '',
        paused: typeof ps?.is_paused === 'boolean' ? ps.is_paused : undefined,
        buffering: Boolean(ps?.is_buffering),
        title: ps?.track?.metadata?.title || '',
      };
    }
    const domHref =
      document.querySelector('[data-testid="now-playing-widget-v2"] a[href*="/track/"], [data-testid="now-playing-widget"] a[href*="/track/"], [data-testid="context-item-info-title"] a[href*="/track/"]')?.getAttribute('href') ||
      '';
    const domUri = canonicalSpotifyTrackUri(domHref);
    return {
      uri: domUri,
      contextUri: '',
      paused: undefined,
      buffering: false,
      title: SP_MEDIA.liveMeta?.title || '',
    };
  }

  function canonicalSpotifyTrackUri(value) {
    if (!value) return '';
    const s = String(value).trim();
    if (/^spotify:track:[a-zA-Z0-9]{22}$/.test(s)) return s;
    const m = s.match(/(?:spotify:track:|\/track\/|track[:/])([a-zA-Z0-9]{22})/);
    if (m) return `spotify:track:${m[1]}`;
    if (/^[a-zA-Z0-9]{22}$/.test(s)) return `spotify:track:${s}`;
    return '';
  }

  function findQueueIndexForId(id, preferredQi) {
    if (!id || !Array.isArray(S.queue) || !S.queue.length) return -1;
    const pref = typeof preferredQi === 'number' ? preferredQi : (S.qi || 0);
    let best = -1;
    let bestDist = Infinity;
    for (let i = 0; i < S.queue.length; i++) {
      if (S.queue[i] === id) {
        const dist = Math.abs(i - pref);
        if (dist < bestDist) {
          best = i;
          bestDist = dist;
        }
      }
    }
    return best;
  }

  function lyricsTrackKey(t) {
    if (!t) return '';
    const uri = canonicalSpotifyTrackUri(t.uri || t.id);
    if (uri) return uri;
    return `${t.title || ''}|${t.artist || ''}`;
  }

  function dispatchSpotifyStoreAction(action) {
    if (!action) return false;
    try {
      const st = getMwebBridges().mwebStore;
      if (st && typeof st.dispatch === 'function') {
        st.dispatch(action);
        return true;
      }
    } catch { }
    return false;
  }

  function navigateSpotifySPA(pathname) {
    try {
      if (pageWin.location.pathname === pathname) return;
      const bridges = getMwebBridges();
      if (bridges.history && typeof bridges.history.push === 'function') {
        bridges.history.push(pathname);
        return;
      }
      pageWin.history.pushState({}, '', pathname);
      pageWin.dispatchEvent(new pageWin.PopStateEvent('popstate'));
    } catch { }
  }

  const DWP_SKIP_FWD = ['[data-testid="control-button-skip-forward"]', '[data-testid="npv-skip-forward-button"]'];
  const DWP_SKIP_BACK = ['[data-testid="control-button-skip-back"]', '[data-testid="npv-skip-previous-button"]'];
  const DWP_PLAYPAUSE = [
    '[data-testid="now-playing-bar"] [data-testid="control-button-playpause"]',
    '[data-testid="control-button-playpause"]',
    '[data-testid="npv-play-button"]',
    '[data-testid="floating-now-playing-bar"] [data-test-id="play-pause-button"]',
    '[data-test-id="play-pause-button"]',
    '[data-testid="floating-now-playing-bar"] [data-testid="play-button"]',
  ];

  function spClickSelector(selectors) {
    for (const sel of selectors) {
      const node = document.querySelector(sel);
      if (node) {
        try {
          node.removeAttribute('disabled');
          node.setAttribute('aria-disabled', 'false');
          node.click();
          return true;
        } catch { }
      }
    }
    return false;
  }

  let hookedStreamerPromiseRef = null;
  function getSpotifyAudioEl() {
    try {
      const pp = cachedMwebBridges.playerApi?._harmony?._streamer?._playerPromise;
      if (pp && pp !== hookedStreamerPromiseRef && typeof pp.then === 'function') {
        hookedStreamerPromiseRef = pp;
        pp.then((sp) => {
          if (sp) {
            SP_MEDIA.streamerPlayer = sp;
            if (sp._player && !isCanvasVideoEl(sp._player)) SP_MEDIA.audioEl = sp._player;
          }
        }).catch(() => { });
      }
    } catch { }
    const spEl = SP_MEDIA.streamerPlayer && SP_MEDIA.streamerPlayer._player;
    if (spEl && (!spEl.dataset || spEl.dataset.mpLocal !== '1') && !isCanvasVideoEl(spEl)) {
      SP_MEDIA.audioEl = spEl;
      return spEl;
    }
    if (SP_MEDIA.mediaEls && SP_MEDIA.mediaEls.size) {
      let best = null;
      for (const m of SP_MEDIA.mediaEls) {
        if (!m || (m.dataset && m.dataset.mpLocal === '1') || isCanvasVideoEl(m)) continue;
        if (!m.paused && isFinite(m.duration) && m.duration > 20) return (SP_MEDIA.audioEl = m);
        if (isFinite(m.duration) && m.duration > 20) best = m;
      }
      if (best) return (SP_MEDIA.audioEl = best);
    }
    const cur = SP_MEDIA.audioEl;
    if (cur && (!cur.dataset || cur.dataset.mpLocal !== '1') && !isCanvasVideoEl(cur)) {
      return cur;
    }
    const found = findSpotifyAudioEl();
    if (found) SP_MEDIA.audioEl = found;
    return found;
  }

  function sendConnectPlaybackCommand(endpoint, extra) {
    if (!AUTH.accessToken) return false;
    let devId = AUTH.deviceId || '';
    if (!devId) {
      try {
        const bridges = getMwebBridges();
        const st = (bridges.mwebStore || bridges.store)?.getState?.();
        devId = st?.playback?.device?.id || '';
      } catch { }
    }
    if (!devId) return false;
    const cmdOrigin = SP_MEDIA.spclientOrigin || 'https://gae2-spclient.spotify.com';
    const command = { endpoint, ...(extra || {}) };
    pageFetch(
      `${cmdOrigin}/connect-state/v1/player/command/from/${encodeURIComponent(devId)}/to/${encodeURIComponent(devId)}`,
      {
        method: 'POST',
        headers: {
          ...spHeaders(true),
          'app-platform': 'WebPlayer',
        },
        body: JSON.stringify({ command }),
      }
    ).catch(() => { });
    return true;
  }

  function pauseSpotifyEngine() {
    SP_MEDIA.explicitPauseTs = Date.now();
    SP_MEDIA.intendedPlayTs = 0;
    const bridges = getMwebBridges();
    if (bridges.playerApi && typeof bridges.playerApi.pause === 'function') {
      try { Promise.resolve(bridges.playerApi.pause()).catch(() => { }); return; } catch { }
    }
    if (SP_MEDIA.handlers.pause) {
      try { SP_MEDIA.handlers.pause({ action: 'pause' }); return; } catch { }
    }
    const audio = getSpotifyAudioEl();
    if (audio && !audio.paused) {
      try { audio.pause(); return; } catch { }
    }
    if (sendConnectPlaybackCommand('pause')) return;
    const label = getSpotifyPlayButtonState();
    if (label === 'playing') {
      spClickSelector(DWP_PLAYPAUSE);
    }
  }

  function findSpotifyAudioEl() {
    const spEl = SP_MEDIA.streamerPlayer?._player;
    if (spEl && (!spEl.dataset || spEl.dataset.mpLocal !== '1') && !isCanvasVideoEl(spEl)) {
      return spEl;
    }
    if (SP_MEDIA.mediaEls && SP_MEDIA.mediaEls.size) {
      for (const mEl of SP_MEDIA.mediaEls) {
        if (mEl && (!mEl.dataset || mEl.dataset.mpLocal !== '1') && !isCanvasVideoEl(mEl) && !mEl.ended) {
          return mEl;
        }
      }
    }
    const audios = document.querySelectorAll('audio');
    for (const a of audios) {
      if (!a.dataset || a.dataset.mpLocal !== '1') return a;
    }
    const videos = document.querySelectorAll('video');
    for (const v of videos) {
      if ((!v.dataset || v.dataset.mpLocal !== '1') && !isCanvasVideoEl(v)) return v;
    }
    return null;
  }

  function getSpotifyPlayButtonState() {
    for (const sel of DWP_PLAYPAUSE) {
      const btn = document.querySelector(sel);
      if (!btn) continue;
      const label = (btn.getAttribute('aria-label') || btn.getAttribute('title') || '').toLowerCase();
      if (label.includes('pause')) return 'playing';
      if (label.includes('play')) return 'paused';
      if (btn.querySelector('[data-testid*="pause"]')) return 'playing';
    }
    if (SP_MEDIA.playbackState === 'playing') return 'playing';
    if (SP_MEDIA.playbackState === 'paused') return 'paused';
    const sa = SP_MEDIA.audioEl || findSpotifyAudioEl();
    if (sa) return sa.paused ? 'paused' : 'playing';
    return 'unknown';
  }

  async function discoverDeviceId() {
    if (AUTH.deviceId) return AUTH.deviceId;
    const tok = await ensureToken();
    if (!tok || AUTH.isAnonymous === true) return null;
    try {
      const r = await pageFetch('https://api.spotify.com/v1/me/player/devices', {
        headers: spHeaders(false),
      });
      if (r.ok) {
        const d = await r.json();
        const devs = d?.devices || [];
        const picked =
          devs.find((x) => x.is_active) ||
          devs.find((x) => /web\s*player|spotify/i.test(x.name || '')) ||
          devs[0];
        if (picked && picked.id) AUTH.deviceId = picked.id;
      }
    } catch { }
    return AUTH.deviceId;
  }

  async function addToUpNext(t, opts = {}) {
    if (!t || !t.id) return false;
    upsertTrack(t);
    const front = Boolean(opts && opts.front);
    if (!S.queue.length && !getCurrentTrack()) {
      S.queue = [t.id];
      S.origQueue = [t.id];
      S.qi = 0;
    } else if (front) {
      S.upNext = [t.id, ...(S.upNext || []).filter((x) => x !== t.id)];
    } else {
      S.upNext.push(t.id);
    }
    if (t.uri && AUTH.isAnonymous !== true) {
      let queuedViaBridge = false;
      try {
        await callSpotifyService('PlayerAPI', 'addToQueue', [{ uri: t.uri }]);
        queuedViaBridge = true;
      } catch { }
      if (!queuedViaBridge && !spRestPremiumBlocked) {
        try {
          const tok = await ensureToken();
          const devId = AUTH.deviceId || (await discoverDeviceId());
          if (tok) {
            const qs = `uri=${encodeURIComponent(t.uri)}${devId ? `&device_id=${encodeURIComponent(devId)}` : ''}`;
            await pageFetch(`https://api.spotify.com/v1/me/player/queue?${qs}`, {
              method: 'POST',
              headers: spHeaders(false),
            });
          }
        } catch { }
      }
    }
    toast(front ? `Playing “${t.title}” next` : `Added “${t.title}” to Up Next`);
    return true;
  }

  let activePlayRequestToken = 0;
  async function startSpotifyPlayback(trackOrContext) {
    if (!trackOrContext) return;

    const uri = trackOrContext.uri || `spotify:track:${trackOrContext.id}`;
    // Validate: must be a recognisable Spotify URI before we do anything
    if (!uri || (
      !uri.includes(':playlist:') &&
      !uri.includes(':collection') &&
      !/^spotify:track:[a-zA-Z0-9]{22}$/.test(uri)
    )) {
      console.error('[Chordly] Invalid track URI – aborting playback:', uri, trackOrContext);
      return toast('Could not play – invalid track link');
    }

    if (!A.paused) {
      try { A.pause(); } catch { }
    }
    S.engine = 'spotify';

    const trackId = uri.split(':').pop();
    const isPlaylist = uri.includes(':playlist:');
    const isCollection = uri.includes(':collection');
    const wantExactTrack = !isPlaylist && !isCollection && /^spotify:track:[a-zA-Z0-9]{22}$/.test(uri);
    const contextUri =
      isPlaylist || isCollection
        ? uri
        : trackOrContext.contextUri || null;
    if (contextUri) S.activeContextUri = contextUri;
    else if (!isPlaylist && !isCollection && trackOrContext.clearContext) S.activeContextUri = null;

    const bridges = getMwebBridges();
    let storeState = null;
    try { storeState = (bridges.mwebStore || bridges.store)?.getState?.() || null; } catch { }
    const storeAnon = storeState?.session?.isAnonymous;
    if (AUTH.isAnonymous === true && storeAnon !== false) {
      toast('Sign in to Spotify to stream full tracks');
      openLoginSheet();
      return;
    }

    if (typeof invalidatePlaybackBridges === 'function' && cachedMwebBridges.playerApi) {
      try {
        if (typeof cachedMwebBridges.playerApi.getState !== 'function') {
          invalidatePlaybackBridges();
        }
      } catch { invalidatePlaybackBridges(); }
    }
    try {
      const stCheck = bridges.playerApi?.getState?.();
      if (stCheck?.item && !isSpotifyAdData({ uri: stCheck.item.uri, title: stCheck.item.name, track: stCheck.item })) {
        SP_MEDIA.adActive = false;
        SP_MEDIA.adActiveSince = 0;
        muteSpotifyMediaForAd(false);
      }
    } catch { }
    if (typeof resumeAudioContextSafe === 'function') resumeAudioContextSafe();

    const reqId = ++activePlayRequestToken;
    const nowReqTs = Date.now();
    SP_MEDIA.intendedPlayTs = nowReqTs;
    SP_MEDIA.explicitPauseTs = 0;
    SP_MEDIA.trackSwitchTs = nowReqTs;
    SP_MEDIA.userSeekTs = 0;
    SP_MEDIA.trackZeroUri = uri;
    SP_MEDIA.trackZeroSinceTs = 0;
    SP_MEDIA.stallRecoveryCount = 0;
    SP_MEDIA.lastStallRecoveryTs = 0;
    SP_MEDIA.adEscapedUntilTs = 0;
    SP_MEDIA.dspBridgeActiveUntil = 0;
    SP_MEDIA.position = 0;
    if (typeof scheduleJamSync === 'function') scheduleJamSync(false);
    SP_MEDIA.lastReportedTrackKey = uri || '';
    SP_MEDIA.lastReportedPos = 0;
    if (wantExactTrack && typeof resetLyricsForTrackSwitch === 'function') {
      resetLyricsForTrackSwitch({
        id: trackOrContext.id || trackId,
        uri,
        title: trackOrContext.title || '',
        artist: trackOrContext.artist || '',
      });
    }
    const liveTrackUri = () => getLiveSpotifyTrackInfo().uri;
    const prevLiveUri = liveTrackUri();
    S.pendingSpPlay = {
      id: trackOrContext.id || trackId,
      uri,
      prevUri: prevLiveUri,
      title: trackOrContext.title || '',
      artist: trackOrContext.artist || '',
      oneOff: Boolean(trackOrContext.oneOff),
      retried: Boolean(trackOrContext._retried),
      ts: nowReqTs,
      exactTrack: wantExactTrack,
    };
    highlightPlayingRowOnly();

    const isTargetPlayingNow = () => {
      const info = getLiveSpotifyTrackInfo();
      const pc = getMwebPlaybackCurrent();
      const saLive = getSpotifyAudioEl();
      const mediaAdvancing = Boolean(saLive && !saLive.paused && isFinite(saLive.currentTime) && saLive.currentTime > 0.25 && saLive.readyState >= 2);
      const notPaused = info.paused === false || mediaAdvancing;
      if (!notPaused && !mediaAdvancing) return false;
      if (wantExactTrack) {
        return Boolean(info.uri && info.uri === uri && (mediaAdvancing || !info.buffering));
      }
      if ((isPlaylist || isCollection) && (contextUri || uri)) {
        const ctx = info.contextUri || pc?.context?.uri;
        return Boolean(info.uri && ctx && (ctx === contextUri || ctx === uri) && (mediaAdvancing || !info.buffering));
      }
      if (trackOrContext.preferContextPlay && contextUri) {
        return Boolean(info.uri && (info.contextUri || pc?.context?.uri) === contextUri && (mediaAdvancing || !info.buffering));
      }
      return false;
    };

    const dispatchReduxPlay = (targetUri, options) => {
      if (!bridges.mwebStore || typeof bridges.mwebStore.dispatch !== 'function') return false;
      try {
        bridges.mwebStore.dispatch({
          type: 'PLAY_URI',
          uri: targetUri,
          deviceId: null,
          options: {
            shuffle: false,
            playOrigin: { referrerIdentifier: isPlaylist ? 'playlist' : 'chordly' },
            ...(options || {}),
          },
          deviceType: 'smartphone',
        });
        return true;
      } catch {
        return false;
      }
    };

    const wantShuffle = (S.shuffleMode || 'off') !== 'off';
    const sessProd = storeState?.session?.product || storeState?.session?.productState?.product || storeState?.session?.user?.product || null;
    if (sessProd && !AUTH.product) AUTH.product = sessProd;
    const isFreeTier = Boolean(sessProd && sessProd !== 'premium');
    const preferContext = Boolean(trackOrContext.preferContextPlay && contextUri && !wantExactTrack);
    const isOneOff = Boolean(trackOrContext.oneOff || (wantExactTrack && (!contextUri || trackOrContext.clearContext)));
    const spShuffleFlag = ((isPlaylist || isCollection) && !wantExactTrack) ? wantShuffle : false;

    const dispatchPrimaryPlay = () => {
      if ((isPlaylist || isCollection || preferContext) && !wantExactTrack) {
        const ctxTarget = (isPlaylist || isCollection) ? uri : contextUri;
        const ok = dispatchReduxPlay(ctxTarget, {
          shuffle: spShuffleFlag,
          playOrigin: { referrerIdentifier: isPlaylist || preferContext ? 'playlist' : 'collection' },
        });
        if (ok && bridges.mwebStore && typeof bridges.mwebStore.dispatch === 'function') {
          try { bridges.mwebStore.dispatch({ type: 'SET_SHUFFLE', shuffle: spShuffleFlag }); } catch { }
        }
        return ok;
      }
      if (wantExactTrack && contextUri && !trackOrContext.clearContext && !isOneOff && !isFreeTier) {
        return dispatchReduxPlay(contextUri, {
          trackURI: uri,
          skipToUri: uri,
          offset: { uri },
          shuffle: false,
          playOrigin: { referrerIdentifier: 'playlist' },
        });
      }
      if (wantExactTrack) {
        return dispatchReduxPlay(uri, {
          shuffle: false,
          playOrigin: { referrerIdentifier: 'track' },
        });
      }
      return false;
    };

    // Stage 0 (0ms, synchronous inside tap): fire Harmony PlayerClient / mweb Redux / Connect BEFORE any UI work
    const devId =
      bridges.playerApi?._harmony?._controller?._playerClient?._localDeviceId ||
      bridges.playerApi?._harmony?._lastDeviceList?.find?.((x) => x && (x.is_active || x.local))?.id ||
      AUTH.deviceId ||
      storeState?.playback?.device?.id ||
      '';
    if (devId && !AUTH.deviceId) AUTH.deviceId = devId;
    const cmdOrigin = SP_MEDIA.spclientOrigin || 'https://gae2-spclient.spotify.com';
    let fastHarmonySent = false;
    let fastConnectSent = false;

    const useContextSkipTo = Boolean(
      wantExactTrack &&
      contextUri &&
      contextUri !== uri &&
      !trackOrContext.clearContext &&
      !isOneOff &&
      !isFreeTier
    );
    const resolvedPlayCtxUri =
      (isPlaylist || isCollection || preferContext) && !wantExactTrack
        ? ((isPlaylist || isCollection) ? uri : contextUri)
        : (useContextSkipTo ? contextUri : uri);
    const playViaPlayerApi = (api) => {
      const opts = useContextSkipTo ? { skipTo: { uri } } : {};
      return Promise.resolve(api.play({ uri: resolvedPlayCtxUri }, {}, opts)).catch((err) => {
        if (useContextSkipTo && resolvedPlayCtxUri !== uri) {
          return Promise.resolve(api.play({ uri }, {}, {}));
        }
        throw err;
      });
    };

    const sendConnectPlayFast = () => {
      if (!devId || !AUTH.accessToken) return false;
      const body = {
        command: {
          context: {
            uri: resolvedPlayCtxUri,
            url: `context://${resolvedPlayCtxUri}`,
            metadata: {},
          },
          play_origin: {
            feature_identifier: isPlaylist || isCollection || preferContext ? 'playlist' : 'track',
            feature_version: 'web-player',
            referrer_identifier: 'deeplink',
          },
          options: {
            ...(isFreeTier || !sessProd ? { license: 'tft' } : {}),
            skip_to: useContextSkipTo ? { track_uri: uri } : {},
            player_options_override:
              (isPlaylist || isCollection || preferContext) && !wantExactTrack && spShuffleFlag
                ? { shuffling_context: true }
                : {},
          },
          endpoint: 'play',
        },
      };
      pageFetch(
        `${cmdOrigin}/connect-state/v1/player/command/from/${encodeURIComponent(devId)}/to/${encodeURIComponent(devId)}`,
        {
          method: 'POST',
          headers: {
            ...spHeaders(true),
            'app-platform': 'WebPlayer',
          },
          body: JSON.stringify(body),
        }
      ).then(() => {
        if (reqId === activePlayRequestToken) {
          setTimeout(pollSpotifyRuntime, 90);
          setTimeout(pollSpotifyRuntime, 260);
          setTimeout(pollSpotifyRuntime, 550);
        }
      }).catch(() => { });
      return true;
    };

    const dispatchDesktopHarmonyPlay = () => {
      try {
        const pApi = bridges.playerApi;
        const h = pApi?._harmony;
        if (!pApi && !h) return false;
        const pc = h?._controller?._playerClient;
        const localDev =
          pc?._localDeviceId ||
          h?._lastDeviceList?.find?.((x) => x && (x.is_active || x.local))?.id ||
          devId ||
          null;
        if (localDev) AUTH.deviceId = localDev;
        try {
          if (typeof h?.activateElement === 'function') Promise.resolve(h.activateElement()).catch(() => { });
          else if (h?._autoActivateElement && typeof h._activateElement === 'function') h._activateElement();
        } catch { }
        const devActive = Boolean(h?._localPlayerEnabled && h?._lastDeviceList?.some?.((d) => d && (d.is_active || d.is_controllable)));
        const license = (typeof pc?.getDeviceLicense === 'function' ? pc.getDeviceLicense() : '') || (isFreeTier || !sessProd ? 'tft' : '');
        const onPlayDispatched = () => {
          if (reqId === activePlayRequestToken) {
            setTimeout(pollSpotifyRuntime, 80);
            setTimeout(pollSpotifyRuntime, 250);
            setTimeout(pollSpotifyRuntime, 600);
          }
        };
        const onPlayError = () => {
          if (reqId === activePlayRequestToken && !isTargetPlayingNow() && !SP_MEDIA.adActive) {
            sendConnectPlayFast();
          }
        };
        if (!useContextSkipTo && devActive && pc && typeof pc.play === 'function') {
          const payload = {
            context: {
              uri: resolvedPlayCtxUri,
              url: `context://${resolvedPlayCtxUri}`,
              metadata: {},
            },
            play_origin: {
              feature_identifier: isPlaylist || isCollection || preferContext ? 'playlist' : 'track',
              feature_version: pApi._defaultFeatureVersion || 'web-player',
            },
            options: {
              ...(license ? { license } : {}),
              skip_to: {},
              ...(spShuffleFlag ? { player_options_override: { shuffling_context: true } } : {}),
            },
            logging_params: {
              command_initiated_time: Date.now(),
            },
          };
          pc.play(payload, localDev).then(onPlayDispatched).catch(() => {
            if (typeof pApi.play === 'function') {
              playViaPlayerApi(pApi).then(onPlayDispatched).catch(onPlayError);
            } else {
              onPlayError();
            }
          });
          return true;
        }
        if (typeof pApi?.play === 'function') {
          playViaPlayerApi(pApi)
            .then(onPlayDispatched)
            .catch(onPlayError);
          return true;
        }
        if (typeof h?.playURI === 'function') {
          Promise.resolve(h.playURI(useContextSkipTo ? uri : resolvedPlayCtxUri, null, {}))
            .then(onPlayDispatched)
            .catch(onPlayError);
          return true;
        }
        return false;
      } catch {
        return false;
      }
    };

    const isDesktopHarmony = Boolean(bridges.playerApi?._harmony || typeof bridges.playerApi?.play === 'function');
    const dispatchedRedux = isDesktopHarmony ? false : dispatchPrimaryPlay();
    if (!dispatchedRedux) {
      fastHarmonySent = dispatchDesktopHarmonyPlay();
      if (!fastHarmonySent) fastConnectSent = sendConnectPlayFast();
    } else {
      setTimeout(pollSpotifyRuntime, 160);
      setTimeout(pollSpotifyRuntime, 420);
    }

    if (wantExactTrack && trackOrContext.title && !String(trackOrContext.title).startsWith('Loading')) {
      SP_MEDIA.lastReportedTrackKey = uri || trackOrContext.title;
      SP_MEDIA.lastReportedPos = 0;
      S.spActiveTrack = {
        id: trackOrContext.id || trackId,
        uri,
        title: trackOrContext.title,
        artist: trackOrContext.artist || 'Spotify',
        cover: trackOrContext.cover || '',
        dur: Number(trackOrContext.dur || 0),
        pos: 0,
        paused: false,
        source: 'spotify',
      };
      fadeInTrackKey = uri || trackOrContext.title;
      Promise.resolve().then(() => {
        if (reqId === activePlayRequestToken) {
          updateUI();
          refreshQueueViewsIfOpen();
        }
      });
    }

    const startDomFallback = () => {
      if (reqId !== activePlayRequestToken) return;
      if (isTargetPlayingNow()) {
        S.pendingSpPlay = null;
        return;
      }

      const targetPath = isPlaylist
        ? `/playlist/${trackId}`
        : isCollection
          ? '/collection/tracks'
          : `/track/${trackId}`;

      const prevMainH1 = (document.querySelector('[data-testid="track-page"] h1, [data-testid="entityTitle"] h1, [data-testid="track-view"] h1')?.textContent || '').trim();
      const prevLocPath = String(pageWin.location?.pathname || '');
      navigateSpotifySPA(targetPath);

      let attempts = 0;
      let switchedStandalone = false;
      let rowClickedAtAttempt = -1;
      const tryClickPlay = () => {
        if (reqId !== activePlayRequestToken) return;
        if (isTargetPlayingNow()) {
          S.pendingSpPlay = null;
          return;
        }
        attempts++;
        const mainRoot = document.getElementById('main') || document.querySelector('[data-testid="root"]') || document.body;
        if (!mainRoot) return;

        const isCtxPlay = Boolean((isPlaylist || isCollection || preferContext) && !wantExactTrack);
        if (!isCtxPlay && !switchedStandalone) {
          const linkEl = mainRoot.querySelector(`a[href*="/track/${trackId}"]`);
          const rowNode =
            (linkEl && linkEl.closest('[data-testid="tracklist-row"], [data-testid="track-row"]')) ||
            mainRoot.querySelector(`[data-testid="track-row"][id*="${uri}"]`) ||
            mainRoot.querySelector(`[id*="${uri}"]`);
          if (rowNode) {
            const isRowDisabled =
              rowNode.hasAttribute('disabled') ||
              rowNode.getAttribute('aria-disabled') === 'true' ||
              Boolean(rowNode.querySelector('[disabled], [aria-disabled="true"]'));
            if (isRowDisabled && targetPath !== `/track/${trackId}`) {
              switchedStandalone = true;
              navigateSpotifySPA(`/track/${trackId}`);
              setTimeout(tryClickPlay, 220);
              return;
            }
            if (rowClickedAtAttempt < 0) {
              rowClickedAtAttempt = attempts;
              try { rowNode.scrollIntoView({ block: 'center' }); } catch { }
              const rowPlayBtn = rowNode.querySelector('[data-testid="play-button"], button[aria-label*="Play" i]');
              if (rowPlayBtn) {
                try { rowPlayBtn.click(); } catch { }
              } else {
                try {
                  rowNode.click();
                  if (typeof pageWin.MouseEvent === 'function') {
                    rowNode.dispatchEvent(new pageWin.MouseEvent('dblclick', { bubbles: true, cancelable: true }));
                  }
                } catch { }
              }
              setTimeout(pollSpotifyRuntime, 200);
              setTimeout(pollSpotifyRuntime, 520);
              setTimeout(tryClickPlay, 550);
              return;
            }
            if (targetPath !== `/track/${trackId}`) {
              switchedStandalone = true;
              navigateSpotifySPA(`/track/${trackId}`);
              setTimeout(tryClickPlay, 220);
              return;
            }
          }
          if (targetPath !== `/track/${trackId}` && attempts >= 3) {
            switchedStandalone = true;
            navigateSpotifySPA(`/track/${trackId}`);
            setTimeout(tryClickPlay, 220);
            return;
          }
        }

        const scopedSelectors = isCtxPlay
          ? [
              '[data-testid="playlist-page"] [data-testid="action-bar-row"] [data-testid="play-button"]',
              '[data-testid="album-page"] [data-testid="action-bar-row"] [data-testid="play-button"]',
              '[data-testid="action-bar-row"] [data-testid="play-button"]',
              '[data-testid="entity-play-button"] button',
              '[data-testid="entity-play-button"]',
            ]
          : [
              '[data-testid="track-page"] [data-testid="action-bar-row"] [data-testid="play-button"]',
              '[data-testid="track-view"] [data-testid="entity-play-button"] button',
              '[data-testid="track-view"] [data-testid="play-button"]',
              '[data-testid="track-page"] [data-testid="entity-play-button"] button',
              '[data-testid="track-page"] [data-testid="play-button"]',
              '[data-testid="action-bar-row"] [data-testid="play-button"]',
              '[data-testid="entity-play-button"] button',
            ];
        let playBtn = null;
        for (const sel of scopedSelectors) {
          for (const cand of mainRoot.querySelectorAll(sel)) {
            if (cand && !cand.closest('[data-testid="left-sidebar"], [class*="legacy-list-row"], [data-testid="now-playing-bar"], [data-testid="floating-now-playing-bar"], [data-testid="tracklist-row"], [data-testid="card"], [role="listitem"]') && !/liked songs/i.test(cand.getAttribute('aria-label') || '')) {
              playBtn = cand;
              break;
            }
          }
          if (playBtn) break;
        }
        const curPath = String(pageWin.location?.pathname || '');
        const curH1 = (mainRoot.querySelector('[data-testid="track-page"] h1, [data-testid="entityTitle"] h1, [data-testid="track-view"] h1')?.textContent || '').trim();
        const hasTrackDom = wantExactTrack && trackId
          ? (curPath.includes(trackId) && Boolean(mainRoot.querySelector('[data-testid="track-page"], [data-testid="track-view"]')))
          : Boolean(mainRoot.querySelector(`[data-testid="track-view"], [data-testid="track-page"], a[href*="/track/${trackId}"]`));
        const wantedTitlePrefix = String(trackOrContext.title || '').trim().toLowerCase().slice(0, 12);
        const titleMatches = Boolean(wantedTitlePrefix && wantedTitlePrefix !== 'loading trac' && curH1.toLowerCase().includes(wantedTitlePrefix));
        const pageTransitioned = (!wantExactTrack || !trackId || curPath.includes(trackId)) && (prevLocPath === targetPath || titleMatches || (curH1 && curH1 !== prevMainH1) || hasTrackDom || attempts >= 16);
        if (attempts === 3 && !pageTransitioned && !bridges.history) {
          bridges.lastScanTs = 0;
          const refreshed = getMwebBridges();
          if (refreshed.history && typeof refreshed.history.push === 'function') {
            try { refreshed.history.push(targetPath); } catch { }
          }
        }
        const trackPageReady = !isCtxPlay && curPath.includes(`/track/${trackId}`) && pageTransitioned;
        if (playBtn && (isCtxPlay || trackPageReady)) {
          const lbl = (playBtn.getAttribute('aria-label') || playBtn.getAttribute('title') || '').toLowerCase();
          if (lbl.includes('pause')) {
            if (!isPlaylist && !isCollection) {
              setTimeout(pollSpotifyRuntime, 140);
              return;
            }
          } else {
            try {
              playBtn.removeAttribute('disabled');
              playBtn.setAttribute('aria-disabled', 'false');
              playBtn.click();
            } catch { }
          }
          setTimeout(pollSpotifyRuntime, 180);
          setTimeout(pollSpotifyRuntime, 520);
          return;
        }
        if (attempts < 32) {
          setTimeout(tryClickPlay, 140);
        } else {
          S.pendingSpPlay = null;
        }
      };
      setTimeout(tryClickPlay, 60);
    };

    const tryRestPlay = async () => {
      const restProduct = AUTH.product || storeState?.session?.product || storeState?.session?.productState?.product || storeState?.session?.user?.product;
      if (spRestPremiumBlocked || (restProduct && restProduct !== 'premium')) return false;
      const token = await ensureToken();
      const devId = await discoverDeviceId();
      if (reqId !== activePlayRequestToken || !token || !devId) return false;
      const sendPlayBody = async (body) => {
        const res = await pageFetch(
          `https://api.spotify.com/v1/me/player/play?device_id=${encodeURIComponent(devId)}`,
          {
            method: 'PUT',
            headers: spHeaders(true),
            body: JSON.stringify(body),
          }
        );
        if (res.status === 403) {
          spRestPremiumBlocked = true;
          return 'blocked';
        }
        if (res.ok || res.status === 204 || res.status === 202) return 'ok';
        return 'fail';
      };
      try {
        const body = wantExactTrack
          ? { uris: [uri] }
          : isPlaylist || isCollection
            ? { context_uri: uri }
            : contextUri && !isOneOff
              ? { context_uri: contextUri, offset: { uri } }
              : { uris: [uri] };
        const sendIfActive = async (body) => {
          if (reqId !== activePlayRequestToken) return 'stale';
          return sendPlayBody(body);
        };
        let status = await sendIfActive(body);
        if (status === 'fail' && wantExactTrack === false && contextUri && !isPlaylist && !isCollection && !isOneOff) {
          status = await sendIfActive({ uris: [uri] });
        }
        if (status === 'ok') {
          setTimeout(pollSpotifyRuntime, 180);
          setTimeout(pollSpotifyRuntime, 550);
          return true;
        }
      } catch { }
      return false;
    };

    const spotifySwitchedToOtherTrack = () => {
      const cur = liveTrackUri();
      return Boolean(wantExactTrack && cur && cur !== uri && cur !== prevLiveUri && !isCurrentPaused());
    };

    if (dispatchedRedux || fastHarmonySent || fastConnectSent) {
      const isTargetBuffering = (allowZeroStallFallback = false) => {
        const curU = liveTrackUri();
        const saLive = getSpotifyAudioEl();
        if (allowZeroStallFallback && saLive && saLive.readyState === 0 && (!saLive.currentTime || saLive.currentTime <= 0.1)) {
          return false;
        }
        const stM = (bridges.mwebStore || bridges.store)?.getState?.();
        if (stM?.playback?.isBuffering && (!wantExactTrack || curU === uri || !curU)) return true;
        const hSt = bridges.playerApi?.getState?.();
        return Boolean(hSt?.isBuffering && (!wantExactTrack || curU === uri || !curU));
      };
      // Stage 1 verification: wait for buffering/Harmony transition before retrying via pApi.play or DOM navigation.
      setTimeout(async () => {
        if (reqId !== activePlayRequestToken) return;
        if (isTargetPlayingNow() || isTargetBuffering(false) || spotifySwitchedToOtherTrack() || SP_MEDIA.adActive) return;
        if (typeof resetMwebBridgeRefs === 'function') resetMwebBridgeRefs();
        const freshB = getMwebBridges();
        if (freshB.playerApi?._harmony && typeof freshB.playerApi._harmony._activateElement === 'function') {
          try { freshB.playerApi._harmony._activateElement(); } catch { }
        }
        if (dispatchedRedux) dispatchPrimaryPlay();
        else if (fastHarmonySent && freshB.playerApi && typeof freshB.playerApi.play === 'function') {
          try {
            playViaPlayerApi(freshB.playerApi).catch(() => { });
          } catch {
            dispatchDesktopHarmonyPlay();
          }
        } else if (fastHarmonySent) dispatchDesktopHarmonyPlay();
        else sendConnectPlayFast();
        setTimeout(async () => {
          if (reqId !== activePlayRequestToken) return;
          if (isTargetPlayingNow() || isTargetBuffering(true) || spotifySwitchedToOtherTrack() || SP_MEDIA.adActive) return;
          const okRest = await tryRestPlay();
          if (!okRest && reqId === activePlayRequestToken && !isTargetPlayingNow() && !isTargetBuffering(true) && !spotifySwitchedToOtherTrack() && !SP_MEDIA.adActive) {
            startDomFallback();
          }
        }, 1200);
      }, 1500);
      return;
    }

    const okRest = await tryRestPlay();
    if (!okRest && reqId === activePlayRequestToken) {
      startDomFallback();
    }
  }

  /* ================== LOCAL + HYBRID AUDIO ENGINE ================== */
  const A =
    typeof Audio === 'function'
      ? new Audio()
      : {
          dataset: {},
          volume: 1,
          playbackRate: 1,
          paused: true,
          currentTime: 0,
          duration: 0,
          play: () => Promise.resolve(),
          pause() {},
          removeAttribute() {},
        };
  A.dataset.mpLocal = '1';
  try { A.crossOrigin = 'anonymous'; } catch { }

  let CTX = [];
  let seeking = false;
  let sleepT = null;
  let sleepEndOfTrack = false;
  let abLoop = { a: null, b: null, lastJumpTs: 0 };

  function checkAbLoopTick(pos) {
    if (abLoop.a === null || abLoop.b === null) return;
    const nowLoopTs = Date.now();
    if (pos >= abLoop.b - 0.15 && nowLoopTs - (abLoop.lastJumpTs || 0) > 1100) {
      abLoop.lastJumpTs = nowLoopTs;
      doSeek(abLoop.a);
    }
  }

  function cycleSleepTimer() {
    const steps = [0, 5, 15, 30, 60, 'eot'];
    const curKey = sleepEndOfTrack ? 'eot' : (S.sleep || 0);
    const nextKey = steps[(steps.indexOf(curKey) + 1) % steps.length];
    clearTimeout(sleepT);
    if (nextKey === 'eot') {
      sleepEndOfTrack = true;
      S.sleep = 0;
      toast('Sleep timer: Stop after current song');
    } else {
      sleepEndOfTrack = false;
      S.sleep = nextKey;
      if (S.sleep > 0) {
        sleepT = setTimeout(() => {
          togglePlayPause('pause');
          S.sleep = 0;
          toast('Sleep timer ended');
        }, S.sleep * 60000);
      }
      toast(S.sleep ? `Sleep timer: ${S.sleep} min` : 'Sleep timer off');
    }
  }

  function attachHorizontalSwipeSkip(targetEl, onSwiped) {
    if (!targetEl) return;
    let sx = 0;
    let sy = 0;
    targetEl.addEventListener('touchstart', (e) => {
      const pt = e.touches?.[0];
      sx = pt ? pt.clientX : 0;
      sy = pt ? pt.clientY : 0;
    }, { passive: true });
    targetEl.addEventListener('touchend', (e) => {
      const pt = e.changedTouches?.[0];
      if (!sx || !pt) {
        sx = 0;
        sy = 0;
        return;
      }
      const dx = pt.clientX - sx;
      const dy = pt.clientY - sy;
      sx = 0;
      sy = 0;
      if (Math.abs(dx) > 54 && Math.abs(dy) < 42) {
        if (onSwiped) onSwiped();
        haptic('light');
        step(dx < 0 ? 1 : -1);
      }
    }, { passive: true });
  }
  let lastVol = 1;
  let volDragging = false;
  const artHueCache = new Map();
  const pendingHueCallbacks = new Map();

  pageWin.__mpOnArtHue = function (callbackId, extractedHue) {
    const cb = pendingHueCallbacks.get(callbackId);
    if (cb) {
      pendingHueCallbacks.delete(callbackId);
      cb(Number(extractedHue) || 12);
    }
  };

  function resolveCoverHue(coverUrl, title) {
    if (!coverUrl) {
      applyHue(hue(title || 'Music'));
      return;
    }
    if (artHueCache.has(coverUrl)) {
      applyHue(artHueCache.get(coverUrl));
      return;
    }
    if (pageWin.AndroidMedia && typeof pageWin.AndroidMedia.extractArtHue === 'function') {
      const cid = 'hue_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
      pendingHueCallbacks.set(cid, (h) => {
        artHueCache.set(coverUrl, h);
        applyHue(h);
      });
      try { pageWin.AndroidMedia.extractArtHue(coverUrl, cid); return; } catch { }
    }
    applyHue(hue(title || coverUrl));
  }

  function applyHue(hVal) {
    if (typeof applyChordlyPalette === 'function') {
      const h1 = ((Number(hVal) || 0) % 360 + 360) % 360;
      const h2 = (h1 + 145) % 360;
      applyChordlyPalette(`hsl(${h1},78%,58%)`, `hsl(${h2},72%,48%)`);
    }
  }

  function shuffleArrayCopy(arr) {
    const out = [...(arr || [])];
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  function buildQueueForShuffleMode(baseIds, currentId, mode) {
    const clean = [...(baseIds || [])].filter(Boolean);
    if (!clean.length) return { queue: [], qi: 0 };
    if (mode !== 'shuffle' && mode !== 'smart') {
      const idx = currentId && clean.includes(currentId) ? clean.indexOf(currentId) : 0;
      return { queue: clean, qi: idx };
    }
    const curIdx = currentId ? clean.indexOf(currentId) : -1;
    const rest = curIdx >= 0 ? [...clean.slice(0, curIdx), ...clean.slice(curIdx + 1)] : [...clean];
    const shuffledRest = shuffleArrayCopy(rest);
    if (mode === 'smart' && S.tracks.length > clean.length) {
      const inSet = new Set(clean);
      const extras = shuffleArrayCopy(
        S.tracks.filter((t) => t && t.id && !inSet.has(t.id) && t.source === 'spotify').map((t) => t.id)
      ).slice(0, 6);
      for (let eIdx = 0; eIdx < extras.length; eIdx++) {
        const insertAt = Math.min(shuffledRest.length, (eIdx + 1) * 4 + eIdx);
        shuffledRest.splice(insertAt, 0, extras[eIdx]);
      }
    }
    const nextQueue = [currentId, ...shuffledRest];
    return { queue: nextQueue, qi: 0 };
  }

  function playResolvedTrackById(targetId, playbackOpts = {}) {
    const target = getTrack(targetId) || (targetId && !targetId.startsWith('loc_') ? {
      id: targetId,
      uri: `spotify:track:${targetId}`,
      title: 'Track',
      artist: 'Spotify',
      cover: '',
      source: 'spotify',
    } : null);
    if (!target) return false;
    if (playbackOpts.oneOff || !S.queue.length || S.queue[S.qi] !== target.id) {
      const idx = playbackOpts.oneOff ? -1 : S.queue.indexOf(target.id);
      if (idx >= 0) {
        S.qi = idx;
      } else {
        S.origQueue = [target.id];
        S.queue = [target.id];
        S.qi = 0;
        S.activeContextUri = null;
      }
    }
    recordRecentTrack(target.id);
    if (target.source === 'local') {
      pauseSpotifyEngine();
      S.engine = 'local';
      S.localActiveTrack = target;
      loadLocalTrack(target);
    } else if (pageWin.navigator && pageWin.navigator.onLine === false && S.downloadedIds.has(target.id)) {
      pauseSpotifyEngine();
      const offUri = pageWin.AndroidMedia && typeof pageWin.AndroidMedia.getOfflineAudioUri === 'function'
        ? pageWin.AndroidMedia.getOfflineAudioUri(target.id)
        : (target.offlineSrc || '');
      if (offUri) {
        target.src = offUri;
        S.engine = 'local';
        S.localActiveTrack = target;
        loadLocalTrack(target);
      } else {
        toast('Offline audio preview unavailable while disconnected');
      }
    } else {
      S.localActiveTrack = null;
      startSpotifyPlayback({
        ...target,
        contextUri: playbackOpts.contextUri || null,
        preferContextPlay: Boolean(playbackOpts.preferContextPlay),
        clearContext: playbackOpts.clearContext !== undefined ? playbackOpts.clearContext : !playbackOpts.contextUri,
        oneOff: Boolean(playbackOpts.oneOff),
      });
    }
    savePlaybackResumeState(true);
    updateUI();
    return true;
  }

  function refreshQueueViewsIfOpen() {
    const full = document.getElementById('full');
    const qPane = document.getElementById('q');
    if (qPane && full && full.classList.contains('open') && S.mode === 'q') {
      renderQueuePane();
    }
    if (SPN.queueOpen && typeof renderNormalQueue === 'function') {
      renderNormalQueue();
    }
  }

  function playIds(ids, index, options = {}) {
    if (!ids || !ids.length) return toast('Nothing to play');
    const cleanIdx = Math.max(0, Math.min(index, ids.length - 1));
    const chosenId = ids[cleanIdx];
    const prevCur = getCurrentTrack();
    if (prevCur?.id && prevCur.id !== chosenId) {
      pushPlayedHistory(prevCur.id);
    }
    if (options.oneOff) {
      S.origQueue = [chosenId];
      S.queue = [chosenId];
      S.qi = 0;
      S.activeContextUri = null;
    } else if (options.preserveOrder) {
      S.queue = [...ids];
      if (!S.origQueue || !S.origQueue.length) S.origQueue = [...ids];
      S.qi = cleanIdx;
    } else {
      S.origQueue = [...ids];
      const built = buildQueueForShuffleMode(ids, chosenId, S.shuffleMode || 'off');
      S.queue = built.queue;
      S.qi = built.qi;
    }
    S.hist = [];
    const targetId = S.queue[S.qi] || chosenId;
    playResolvedTrackById(targetId, {
      contextUri: options.oneOff ? null : (options.contextUri || null),
      preferContextPlay: Boolean(!options.oneOff && options.preferContextPlay),
      clearContext: options.oneOff ? true : (options.clearContext !== undefined ? options.clearContext : !options.contextUri),
      oneOff: Boolean(options.oneOff),
    });
    refreshQueueViewsIfOpen();
  }

  function playOneOffTrack(t) {
    if (!t || !t.id) return toast('Nothing to play');
    upsertTrack(t);
    playIds([t.id], 0, { oneOff: true });
  }

  function loadLocalTrack(t) {
    if (!t || !t.src) return;
    lastLocalStatTime = 0;
    S.localActiveTrack = t;
    A.src = t.src;
    A.playbackRate = S.speed;
    A.play().catch(() => { });
    recordPlayStat(t, 0);
    ensureLyricsForCurrent();
  }

  let stepReqToken = 0;
  let lastPrevTapTs = 0;
  let lastStepTapTs = 0;

  function triggerNativeSpotifyStep(dir) {
    let triggered = false;
    SP_MEDIA.trackSwitchTs = Date.now();
    SP_MEDIA.userSeekTs = 0;
    SP_MEDIA.position = 0;
    SP_MEDIA.lastReportedPos = 0;
    if (typeof resetLyricsForTrackSwitch === 'function') {
      resetLyricsForTrackSwitch(null);
    }
    const bridges = getMwebBridges();
    const pc = getMwebPlaybackCurrent();
    if (dir > 0) {
      if (bridges.playerApi && typeof bridges.playerApi.skipToNext === 'function') {
        try { Promise.resolve(bridges.playerApi.skipToNext()).catch(() => { }); triggered = true; } catch { }
      }
      if (!triggered && bridges.mwebStore && !bridges.playerApi?._harmony && typeof bridges.mwebStore.dispatch === 'function' && !pc?.disallows?.skipping_next) {
        try { bridges.mwebStore.dispatch({ type: 'NEXT_TRACK' }); triggered = true; } catch { }
      }
      if (!triggered && SP_MEDIA.handlers.nexttrack) {
        try { SP_MEDIA.handlers.nexttrack({ action: 'nexttrack' }); triggered = true; } catch { }
      }
      if (!triggered) triggered = spClickSelector(DWP_SKIP_FWD);
      if (!triggered && !spRestPremiumBlocked && AUTH.accessToken && AUTH.deviceId) {
        pageFetch(`https://api.spotify.com/v1/me/player/next?device_id=${encodeURIComponent(AUTH.deviceId)}`, {
          method: 'POST',
          headers: spHeaders(false),
        }).then((r) => { if (r.status === 403) spRestPremiumBlocked = true; }).catch(() => { });
      }
      setTimeout(pollSpotifyRuntime, 220);
      setTimeout(pollSpotifyRuntime, 580);
      return triggered;
    }
    if (bridges.playerApi && typeof bridges.playerApi.skipToPrevious === 'function') {
      try { Promise.resolve(bridges.playerApi.skipToPrevious()).catch(() => { }); triggered = true; } catch { }
    }
    if (!triggered && bridges.mwebStore && !bridges.playerApi?._harmony && typeof bridges.mwebStore.dispatch === 'function' && !pc?.disallows?.skipping_prev) {
      try { bridges.mwebStore.dispatch({ type: 'PREV_TRACK' }); triggered = true; } catch { }
    }
    if (!triggered && SP_MEDIA.handlers.previoustrack) {
      try { SP_MEDIA.handlers.previoustrack({ action: 'previoustrack' }); triggered = true; } catch { }
    }
    if (!triggered) triggered = spClickSelector(DWP_SKIP_BACK);
    if (!triggered && !spRestPremiumBlocked && AUTH.accessToken && AUTH.deviceId) {
      pageFetch(`https://api.spotify.com/v1/me/player/previous?device_id=${encodeURIComponent(AUTH.deviceId)}`, {
        method: 'POST',
        headers: spHeaders(false),
      }).then((r) => { if (r.status === 403) spRestPremiumBlocked = true; }).catch(() => { });
    }
    setTimeout(pollSpotifyRuntime, 220);
    setTimeout(pollSpotifyRuntime, 580);
    return triggered;
  }

  function step(dir, auto = false) {
    const nowStep = Date.now();
    if (!auto && nowStep - lastStepTapTs < 180) return;
    if (!auto) lastStepTapTs = nowStep;
    ++stepReqToken;
    if (typeof resumeAudioContextSafe === 'function') resumeAudioContextSafe();
    const curTrack = getCurrentTrack();
    const hasAppQueue = (S.queue && S.queue.length > 0) || (S.upNext && S.upNext.length > 0);

    if (auto && S.rep === 2) {
      doSeek(0);
      if (S.engine === 'local') A.play().catch(() => { });
      return;
    }

    if (dir > 0) {
      if (S.upNext.length > 0) {
        if (curTrack?.id) pushPlayedHistory(curTrack.id);
        const nextId = S.upNext.shift();
        const played = playResolvedTrackById(nextId, {
          contextUri: S.activeContextUri || null,
          clearContext: !S.activeContextUri,
          oneOff: !S.activeContextUri,
        });
        if (played) {
          refreshQueueViewsIfOpen();
          return;
        }
      }

      const n = S.queue.length;
      if (n > 1) {
        if (curTrack?.id) pushPlayedHistory(curTrack.id);
        let targetIdx = S.qi + 1;
        if (targetIdx >= n) {
          if (S.rep === 1 || !auto) {
            targetIdx = 0;
          } else {
            if (S.engine === 'local') {
              A.pause();
              A.currentTime = 0;
            }
            return;
          }
        }
        S.qi = targetIdx;
        if (playResolvedTrackById(S.queue[S.qi], { contextUri: S.activeContextUri || null, clearContext: !S.activeContextUri })) {
          refreshQueueViewsIfOpen();
          return;
        }
      }

      if (n === 1) {
        if (S.engine === 'spotify' && !auto && triggerNativeSpotifyStep(1)) return;
        if (S.rep === 1 || !auto) doSeek(0);
        else if (S.engine === 'local') { A.pause(); A.currentTime = 0; }
        return;
      }
      if (!hasAppQueue && S.engine === 'spotify' && triggerNativeSpotifyStep(1)) return;
      return;
    }

    // Backward navigation (dir < 0): seek to 0:00 if > 4s (unless rapid double-tap), else step chronological history or queue
    const nowTap = Date.now();
    const rapidPrev = nowTap - lastPrevTapTs < 2600;
    lastPrevTapTs = nowTap;
    if (getCurrentPosition() > 4 && !rapidPrev) {
      doSeek(0);
      return;
    }

    const hist = S.playedHistory || [];
    while (hist.length > 0) {
      const prevId = hist.pop();
      if (prevId && prevId !== curTrack?.id && getTrack(prevId)) {
        const qIdx = findQueueIndexForId(prevId, Math.max(0, (S.qi || 0) - 1));
        if (qIdx >= 0) S.qi = qIdx;
        playResolvedTrackById(prevId, {
          contextUri: S.activeContextUri || null,
          clearContext: !S.activeContextUri,
          oneOff: !S.activeContextUri,
        });
        refreshQueueViewsIfOpen();
        return;
      }
    }

    const n = S.queue.length;
    if (n > 1) {
      const targetIdx = S.qi > 0 ? S.qi - 1 : (S.rep === 1 ? n - 1 : 0);
      if (targetIdx === S.qi && S.qi === 0) {
        doSeek(0);
        return;
      }
      S.qi = targetIdx;
      playResolvedTrackById(S.queue[S.qi], { contextUri: S.activeContextUri || null, clearContext: !S.activeContextUri });
      refreshQueueViewsIfOpen();
      return;
    }

    if ((!hasAppQueue || n <= 1) && S.engine === 'spotify' && triggerNativeSpotifyStep(-1)) return;
    doSeek(0);
  }

  function isCurrentPaused() {
    if (S.engine === 'spotify') {
      const pc = getMwebPlaybackCurrent();
      if (pc && typeof pc.paused === 'boolean') return pc.paused;
      const hSt = getHarmonyState();
      if (hSt && typeof hSt.isPaused === 'boolean') return hSt.isPaused;
      const ps = SP_MEDIA.lastConnectState;
      if (ps && typeof ps.is_paused === 'boolean' && Date.now() - (SP_MEDIA.lastConnectTs || 0) < 8000) {
        return ps.is_paused;
      }
      const btnState = getSpotifyPlayButtonState();
      if (btnState === 'playing') return false;
      if (btnState === 'paused') return true;
      const sa = getSpotifyAudioEl();
      if (sa) return sa.paused;
      return S.spActiveTrack ? Boolean(S.spActiveTrack.paused) : true;
    }
    return A.paused;
  }

  let lastDomDurReadTs = 0;
  let lastDomPosReadTs = 0;
  let lastDomPosVal = -1;
  function getCurrentDuration() {
    if (S.engine === 'spotify') {
      const pc = getMwebPlaybackCurrent();
      if (pc && pc.duration > 0) return pc.duration / 1000;
      const hSt = getHarmonyState();
      const hDurMs = Number(hSt?.duration || hSt?.item?.duration?.milliseconds || 0);
      if (hDurMs > 0) return hDurMs / 1000;
      if (SP_MEDIA.duration > 0) return SP_MEDIA.duration;
      const sa = getSpotifyAudioEl();
      if (sa && isUsableSpotifyAudioEl(sa) && isFinite(sa.duration) && sa.duration > 0) return sa.duration;
      if (S.spActiveTrack?.dur > 0) return S.spActiveTrack.dur;
      const nowD = Date.now();
      if (nowD - lastDomDurReadTs >= 1000) {
        lastDomDurReadTs = nowD;
        const durEl = document.querySelector('[data-testid="playback-duration"], [data-testid="npv-progress-bar-time-labels"] > :last-child');
        if (durEl) {
          const parsed = toSec(durEl.textContent);
          if (parsed > 0) return parsed;
        }
      }
      return 0;
    }
    return isFinite(A.duration) ? A.duration : 0;
  }

  function getCurrentPosition() {
    if (S.engine === 'spotify') {
      const hSt = getHarmonyState();
      const hUri = canonicalSpotifyTrackUri(hSt?.item?.uri);
      const pendingUri = S.pendingSpPlay ? canonicalSpotifyTrackUri(S.pendingSpPlay.uri) : '';
      const sa = getSpotifyAudioEl();
      const trackDur = getCurrentDuration();
      const saReadyPlaying = Boolean(sa && isUsableSpotifyAudioEl(sa, trackDur) && isFinite(sa.currentTime) && sa.currentTime > 0.25);
      if (pendingUri && hUri && hUri !== pendingUri && !saReadyPlaying && Date.now() - (S.pendingSpPlay.ts || 0) < 1800) {
        return 0;
      }
      const trackKey = S.spActiveTrack?.uri || S.spActiveTrack?.title || hUri || '';
      let rawPos = -1;
      if (sa && isUsableSpotifyAudioEl(sa, trackDur) && isFinite(sa.currentTime) && sa.currentTime > 0) {
        rawPos = sa.currentTime;
      } else {
        const nowP = Date.now();
        if (nowP - lastDomPosReadTs >= 850) {
          lastDomPosReadTs = nowP;
          const posEl = document.querySelector('[data-testid="playback-position"], [data-testid="npv-progress-bar-time-labels"] > :first-child');
          lastDomPosVal = posEl ? toSec(posEl.textContent) : -1;
        }
        const parsedDom = lastDomPosVal;
        const pc = getMwebPlaybackCurrent();
        const hCtrl = cachedMwebBridges.playerApi?._harmony?._controller;
        const ctrlProgSec = hCtrl && typeof hCtrl._progressPosition === 'number' && hCtrl._progressPosition > 0
          ? hCtrl._progressPosition / 1000
          : -1;

        if (hSt) {
          const isBuf = Boolean(hSt.isBuffering);
          const posAsOf = typeof hSt.positionAsOfTimestamp === 'number' ? hSt.positionAsOfTimestamp : -1;
          if (!hSt.isPaused && isBuf && !(posAsOf > 0)) {
            rawPos = 0;
          } else if (posAsOf > 0) {
            const ageSec = hSt.isPaused ? 0 : Math.max(0, (Date.now() - (hSt.timestamp || Date.now())) / 1000);
            rawPos = (posAsOf / 1000) + ageSec * (Number(hSt.playbackSpeed) || 1);
          } else if (!isBuf && parsedDom > 0) {
            if (!hSt.isPaused && ctrlProgSec > 0 && Math.abs(ctrlProgSec - parsedDom) < 1.6) {
              rawPos = Math.max(parsedDom, ctrlProgSec);
            } else {
              rawPos = parsedDom;
            }
          } else if (!isBuf && ctrlProgSec > 0) {
            rawPos = ctrlProgSec;
          } else {
            rawPos = 0;
          }
        } else if (parsedDom > 0) {
          rawPos = parsedDom;
        } else if (pc && typeof pc.position === 'number' && pc.position > 0) {
          rawPos = pc.position / 1000;
        } else {
          const ps = SP_MEDIA.lastConnectState;
          const psAgeMs = Date.now() - (SP_MEDIA.lastConnectTs || 0);
          if (ps && psAgeMs < 15000 && !ps.is_buffering && typeof ps.position_as_of_timestamp === 'number' && ps.position_as_of_timestamp > 0) {
            const baseSec = ps.position_as_of_timestamp / 1000;
            const speed = typeof ps.playback_speed === 'number' && ps.playback_speed > 0 ? ps.playback_speed : 1;
            rawPos = ps.is_paused ? baseSec : baseSec + (psAgeMs / 1000) * speed;
          } else {
            rawPos = SP_MEDIA.position || S.spActiveTrack?.pos || 0;
          }
        }
      }

      const isRecentSeek = SP_MEDIA.userSeekTs && (Date.now() - SP_MEDIA.userSeekTs < 1200) && typeof SP_MEDIA.userSeekTarget === 'number' && SP_MEDIA.userSeekTarget >= 0;
      const elapsedSinceSeek = isRecentSeek ? Math.max(0, (Date.now() - SP_MEDIA.userSeekTs) / 1000) * (S.speed || 1) : 0;
      if (isRecentSeek && (rawPos < 0 || Math.abs(rawPos - SP_MEDIA.userSeekTarget) > 1.8)) {
        rawPos = SP_MEDIA.userSeekTarget + elapsedSinceSeek;
      }

      if (trackDur > 0 && rawPos > trackDur) rawPos = trackDur;
      if (rawPos < 0 || !isFinite(rawPos)) rawPos = 0;
      const elapsedSwitchMs = SP_MEDIA.trackSwitchTs ? (Date.now() - SP_MEDIA.trackSwitchTs) : 999999;
      const inFreshSwitch = elapsedSwitchMs >= 0 && elapsedSwitchMs < 4200 && (!SP_MEDIA.userSeekTs || SP_MEDIA.userSeekTs < SP_MEDIA.trackSwitchTs);
      if (inFreshSwitch && rawPos > (elapsedSwitchMs / 1000) + 1.15) {
        rawPos = 0;
      }
      const allowBackwardsAfterSeek = SP_MEDIA.userSeekTs && (Date.now() - SP_MEDIA.userSeekTs < 3500);
      if (trackKey && SP_MEDIA.lastReportedTrackKey === trackKey) {
        if (!allowBackwardsAfterSeek && rawPos < SP_MEDIA.lastReportedPos && SP_MEDIA.lastReportedPos - rawPos <= 2.2) {
          rawPos = SP_MEDIA.lastReportedPos;
        }
      } else if (trackKey) {
        SP_MEDIA.lastReportedTrackKey = trackKey;
        SP_MEDIA.lastReportedPos = 0;
      }
      if (rawPos > 0) SP_MEDIA.lastReportedPos = rawPos;
      return rawPos;
    }
    return isFinite(A.currentTime) ? A.currentTime : 0;
  }

  function doSeek(sec) {
    if (SP_MEDIA.adActive) return;
    const dur = getCurrentDuration();
    const clampedSec = dur > 0 ? Math.max(0, Math.min(dur - 0.15, sec)) : Math.max(0, sec);
    SP_MEDIA.userSeekTs = Date.now();
    SP_MEDIA.trackSwitchTs = 0;
    if (typeof resumeAudioContextSafe === 'function') resumeAudioContextSafe();

    if (S.engine === 'spotify') {
      const targetSec = clampedSec;
      const targetMs = Math.round(targetSec * 1000);
      const bridges = getMwebBridges();
      let harmonySeekSent = false;
      if (bridges.playerApi && typeof bridges.playerApi.seekTo === 'function') {
        try {
          Promise.resolve(bridges.playerApi.seekTo(targetMs)).catch(() => null);
          harmonySeekSent = true;
        } catch { }
      }
      if (!harmonySeekSent && bridges.playerApi?._harmony?._streamer?._listPlayer?.seek) {
        try {
          Promise.resolve(bridges.playerApi._harmony._streamer._listPlayer.seek(targetMs)).catch(() => { });
          harmonySeekSent = true;
        } catch { }
      }
      if (!harmonySeekSent) {
        if (bridges.mwebStore && typeof bridges.mwebStore.dispatch === 'function') {
          try { bridges.mwebStore.dispatch({ type: 'SEEK', position: targetMs }); } catch { }
        }
        if (SP_MEDIA.handlers.seekto) {
          try { SP_MEDIA.handlers.seekto({ action: 'seekto', seekTime: targetSec }); } catch { }
        }
        const range = document.querySelector('[data-testid="playback-progressbar"] input[type="range"], [data-testid="npv-progress-bar-wrapper"] input[type="range"]');
        if (range) {
          try {
            const rangeMax = Number(range.max || 0);
            const rangeVal = rangeMax > 5000 ? targetMs : targetSec;
            const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
            setter.call(range, rangeVal);
            range.dispatchEvent(new Event('input', { bubbles: true }));
            range.dispatchEvent(new Event('change', { bubbles: true }));
          } catch { }
        }
        const sa = getSpotifyAudioEl();
        if (sa && isFinite(sa.duration) && sa.duration > 1) {
          try { sa.currentTime = Math.min(sa.duration - 0.1, targetSec); } catch { }
        }
        if (!spRestPremiumBlocked && AUTH.accessToken && AUTH.deviceId) {
          pageFetch(
            `https://api.spotify.com/v1/me/player/seek?position_ms=${targetMs}&device_id=${encodeURIComponent(AUTH.deviceId)}`,
            { method: 'PUT', headers: spHeaders(false) }
          ).then((r) => { if (r.status === 403) spRestPremiumBlocked = true; }).catch(() => { });
        }
      }
      SP_MEDIA.userSeekTs = Date.now();
      SP_MEDIA.userSeekTarget = targetSec;
      SP_MEDIA.position = targetSec;
      SP_MEDIA.lastReportedPos = targetSec;
      SP_MEDIA.lastReportedTrackKey = S.spActiveTrack?.uri || S.spActiveTrack?.title || SP_MEDIA.lastReportedTrackKey || '';
      if (S.spActiveTrack) S.spActiveTrack.pos = targetSec;
      lastNativeReportSig = '';
      lastObservedRawPos = targetSec;
      lastInterpolatedPos = targetSec;
      lastInterpolatedWallMs = Date.now();
      activeLyricIdx = -1;
      updateSeekDisplay();
      syncLyricsHighlight(true, targetSec);
      if (typeof scheduleJamSync === 'function') scheduleJamSync(true);
      setTimeout(pollSpotifyRuntime, 220);
      setTimeout(() => { activeLyricIdx = -1; syncLyricsHighlight(true); }, 650);
      setTimeout(notifyNativeMediaState, 240);
      return;
    }
    if (isFinite(A.duration) && A.duration > 0) {
      A.currentTime = Math.max(0, Math.min(clampedSec, A.duration));
      lastObservedRawPos = A.currentTime;
      lastInterpolatedPos = A.currentTime;
      lastInterpolatedWallMs = Date.now();
      activeLyricIdx = -1;
      updateSeekDisplay();
      syncLyricsHighlight(true, A.currentTime);
      if (typeof scheduleJamSync === 'function') scheduleJamSync(true);
    }
  }

  function togglePlayPause(explicit) {
    haptic('light');
    if (typeof resumeAudioContextSafe === 'function') resumeAudioContextSafe();
    if (S.engine === 'spotify') {
      if (S.spActiveTrack && S.spActiveTrack.isRestored) {
        if (explicit === 'pause') return;
        const resumeAt = S.restoredPos || S.spActiveTrack.pos || 0;
        const restored = { ...S.spActiveTrack, contextUri: S.activeContextUri || null };
        S.spActiveTrack.isRestored = false;
        startSpotifyPlayback(restored);
        if (resumeAt > 3) setTimeout(() => doSeek(resumeAt), 950);
        return;
      }
      const pausedNow = isCurrentPaused();
      if (explicit === 'play' && !pausedNow) return;
      if (explicit === 'pause' && pausedNow) return;
      const targetPlay = explicit ? explicit === 'play' : pausedNow;
      if (targetPlay) {
        SP_MEDIA.intendedPlayTs = Date.now();
        SP_MEDIA.explicitPauseTs = 0;
        SP_MEDIA.stallRecoveryCount = 0;
      } else {
        SP_MEDIA.explicitPauseTs = Date.now();
        SP_MEDIA.intendedPlayTs = 0;
      }
      if (S.spActiveTrack) S.spActiveTrack.paused = !targetPlay;
      SP_MEDIA.playbackState = targetPlay ? 'playing' : 'paused';
      updatePlayStateOnly();
      if (typeof scheduleJamSync === 'function') scheduleJamSync(true);
      const bridges = getMwebBridges();
      if (targetPlay && S.spActiveTrack?.uri && /^spotify:track:/.test(S.spActiveTrack.uri)) {
        const stPlay = bridges.playerApi?.getState?.();
        const saPlay = getSpotifyAudioEl();
        const noLoadedStream = !stPlay?.item?.uri || (stPlay?.isBuffering && getCurrentPosition() <= 0.1 && saPlay && saPlay.readyState === 0 && !saPlay.currentTime);
        if (noLoadedStream) {
          startSpotifyPlayback({ ...S.spActiveTrack, contextUri: S.activeContextUri || null });
          return;
        }
      }
      if (bridges.playerApi) {
        try {
          if (targetPlay && typeof bridges.playerApi.resume === 'function') {
            Promise.resolve(bridges.playerApi.resume()).catch(() => {
              spClickSelector(DWP_PLAYPAUSE);
            });
            setTimeout(pollSpotifyRuntime, 150);
            return;
          }
          if (!targetPlay && typeof bridges.playerApi.pause === 'function') {
            Promise.resolve(bridges.playerApi.pause()).catch(() => {
              spClickSelector(DWP_PLAYPAUSE);
            });
            setTimeout(pollSpotifyRuntime, 150);
            return;
          }
        } catch { }
      }
      if (bridges.mwebStore && !bridges.playerApi?._harmony && typeof bridges.mwebStore.dispatch === 'function') {
        try {
          bridges.mwebStore.dispatch({ type: 'TOGGLE_PLAY', label: 'chordly' });
          setTimeout(pollSpotifyRuntime, 150);
          return;
        } catch { }
      }
      let triggered = false;
      if (targetPlay && SP_MEDIA.handlers.play) {
        try { SP_MEDIA.handlers.play({ action: 'play' }); triggered = true; } catch { }
      } else if (!targetPlay && SP_MEDIA.handlers.pause) {
        try { SP_MEDIA.handlers.pause({ action: 'pause' }); triggered = true; } catch { }
      }
      if (!triggered) {
        spClickSelector(DWP_PLAYPAUSE);
      }
      sendConnectPlaybackCommand(targetPlay ? 'resume' : 'pause');
      const sa = getSpotifyAudioEl();
      if (sa) {
        try { targetPlay ? (sa.paused && sa.play().catch(() => { })) : (!sa.paused && sa.pause()); } catch { }
      }
      setTimeout(pollSpotifyRuntime, 150);
      return;
    }

    const t = getCurrentTrack();
    if (!t) {
      if (S.tracks.length) {
        playIds(S.tracks.map((x) => x.id), 0);
      } else {
        const fInput = document.getElementById('mp-file');
        if (fInput) fInput.click();
      }
      return;
    }
    if (explicit === 'play') A.play().catch(() => { });
    else if (explicit === 'pause') A.pause();
    else A.paused ? A.play().catch(() => { }) : A.pause();
    updatePlayStateOnly();
    if (typeof scheduleJamSync === 'function') scheduleJamSync(true);
  }

  function setActivePlaybackSpeed(spd) {
    S.speed = spd;
    PR.playbackSpeed = spd;
    savePR();
    A.playbackRate = spd;
    const sa = getSpotifyAudioEl();
    if (sa) {
      try { sa.playbackRate = spd; } catch { }
    }
  }

  function setVolumePct(pct) {
    const v = Math.max(0, Math.min(1, pct / 100));
    PR.vol = v;
    savePR();
    applyEqAndFxSettings();
    const aWired = Boolean(masterGainNode && wiredMediaMap.get(A));
    A.volume = aWired ? 1 : v;
    const sa = getSpotifyAudioEl();
    const saWired = Boolean(sa && masterGainNode && wiredMediaMap.get(sa));
    if (sa) {
      try { sa.volume = saWired ? 1 : v; } catch { }
    }
    if (masterGainNode) {
      try { masterGainNode.gain.value = v; } catch { }
    }
    if (SP_MEDIA.streamerPlayer && typeof SP_MEDIA.streamerPlayer._setAudioGain === 'function') {
      try { SP_MEDIA.streamerPlayer._setAudioGain(saWired ? 1 : v); } catch { }
    }
  }

  /* ================== FREE MULTI-PROVIDER LYRICS ENGINE ================== */
  const LYR_OFFLINE_KEY = 'mp_lyr_offline_cache_v1';
  const lyrCache = new Map(); // trackKey -> { text, provider, label, synced, candidates }
  let lyrOfflineMap = {};
  try {
    const rawOff = pageWin.localStorage.getItem(LYR_OFFLINE_KEY);
    const parsedOff = rawOff ? JSON.parse(rawOff) : {};
    if (parsedOff && typeof parsedOff === 'object') {
      lyrOfflineMap = parsedOff;
      for (const [k, v] of Object.entries(lyrOfflineMap)) {
        if (v && typeof v.text === 'string' && v.text.trim()) {
          lyrCache.set(k, v);
        }
      }
    }
  } catch { }

  function saveOfflineLyricsEntry(keys, entry) {
    if (!entry || !entry.text || !entry.text.trim()) return;
    try {
      const rec = {
        text: entry.text,
        label: entry.label || entry.provider || 'Offline Cache',
        provider: entry.provider || '',
        synced: Boolean(entry.synced),
        ts: Date.now(),
      };
      for (const k of (keys || [])) {
        if (k) lyrOfflineMap[k] = rec;
      }
      const entries = Object.entries(lyrOfflineMap);
      if (entries.length > 150) {
        entries.sort((a, b) => (b[1]?.ts || 0) - (a[1]?.ts || 0));
        lyrOfflineMap = Object.fromEntries(entries.slice(0, 150));
      }
      pageWin.localStorage.setItem(LYR_OFFLINE_KEY, JSON.stringify(lyrOfflineMap));
    } catch { }
  }

  function romanizeLyricLine(input) {
    const s = String(input || '');
    if (!s) return s;
    if (/^[\u0000-\u024F\s\d\p{P}]*$/u.test(s)) return s;

    // Devanagari (Hindi / Marathi / Sanskrit)
    if (/[\u0900-\u097F]/.test(s)) {
      const vowelsInd = {
        'अ': 'a', 'आ': 'aa', 'इ': 'i', 'ई': 'ee', 'उ': 'u', 'ऊ': 'oo', 'ऋ': 'ri',
        'ए': 'e', 'ऐ': 'ai', 'ओ': 'o', 'औ': 'au', 'अं': 'an', 'अः': 'ah', 'ऑ': 'o', 'ऍ': 'e',
      };
      const cons = {
        'क': 'k', 'ख': 'kh', 'ग': 'g', 'घ': 'gh', 'ङ': 'ng',
        'च': 'ch', 'छ': 'chh', 'ज': 'j', 'झ': 'jh', 'ञ': 'ny',
        'ट': 't', 'ठ': 'th', 'ड': 'd', 'ढ': 'dh', 'ण': 'n',
        'त': 't', 'थ': 'th', 'द': 'd', 'ध': 'dh', 'न': 'n',
        'प': 'p', 'फ': 'ph', 'ब': 'b', 'भ': 'bh', 'म': 'm',
        'य': 'y', 'र': 'r', 'ल': 'l', 'व': 'v', 'श': 'sh', 'ष': 'sh', 'स': 's', 'ह': 'h',
        'क़': 'q', 'ख़': 'kh', 'ग़': 'gh', 'ज़': 'z', 'ड़': 'r', 'ढ़': 'rh', 'फ़': 'f', 'य़': 'y',
        'ळ': 'l',
      };
      const matras = {
        '\u093E': 'aa', '\u093F': 'i', '\u0940': 'ee', '\u0941': 'u', '\u0942': 'oo',
        '\u0943': 'ri', '\u0947': 'e', '\u0948': 'ai', '\u094B': 'o', '\u094C': 'au',
        '\u0949': 'o', '\u0945': 'e',
      };
      let out = '';
      const chars = Array.from(s);
      for (let i = 0; i < chars.length; i++) {
        const ch = chars[i];
        const nx = chars[i + 1] || '';
        const pair = ch + nx;
        if (cons[pair]) {
          const nnx = chars[i + 2] || '';
          if (nnx === '\u094D') { out += cons[pair]; i += 2; continue; }
          if (matras[nnx]) { out += cons[pair] + matras[nnx]; i += 2; continue; }
          out += cons[pair] + (/\s|$|[.,!?;:\u0964]/.test(nnx) ? '' : 'a');
          i += 1;
          continue;
        }
        if (vowelsInd[ch]) { out += vowelsInd[ch]; continue; }
        if (cons[ch]) {
          if (nx === '\u094D') { out += cons[ch]; i += 1; continue; }
          if (matras[nx]) { out += cons[ch] + matras[nx]; i += 1; continue; }
          out += cons[ch] + (!nx || /[\s.,!?;:\u0964]/.test(nx) ? '' : 'a');
          continue;
        }
        if (ch === '\u0902' || ch === '\u0901') { out += 'n'; continue; }
        if (ch === '\u0903') { out += 'h'; continue; }
        if (ch === '\u0964') { out += '.'; continue; }
        if (ch === '\u093C') continue;
        out += ch;
      }
      return out;
    }

    // Gurmukhi (Punjabi)
    if (/[\u0A00-\u0A7F]/.test(s)) {
      const gV = { 'ਅ': 'a', 'ਆ': 'aa', 'ਇ': 'i', 'ਈ': 'ee', 'ਉ': 'u', 'ਊ': 'oo', 'ਏ': 'e', 'ਐ': 'ai', 'ਓ': 'o', 'ਔ': 'au' };
      const gC = {
        'ਕ': 'k', 'ਖ': 'kh', 'ਗ': 'g', 'ਘ': 'gh', 'ਙ': 'ng',
        'ਚ': 'ch', 'ਛ': 'chh', 'ਜ': 'j', 'ਝ': 'jh', 'ਞ': 'ny',
        'ਟ': 't', 'ਠ': 'th', 'ਡ': 'd', 'ਢ': 'dh', 'ਣ': 'n',
        'ਤ': 't', 'ਥ': 'th', 'ਦ': 'd', 'ਧ': 'dh', 'ਨ': 'n',
        'ਪ': 'p', 'ਫ': 'ph', 'ਬ': 'b', 'ਭ': 'bh', 'ਮ': 'm',
        'ਯ': 'y', 'ਰ': 'r', 'ਲ': 'l', 'ਵ': 'v', 'ੜ': 'r', 'ਸ': 's', 'ਹ': 'h',
        'ਸ਼': 'sh', 'ਖ਼': 'kh', 'ਗ਼': 'gh', 'ਜ਼': 'z', 'ਫ਼': 'f', 'ਲ਼': 'l',
      };
      const gM = { '\u0A3E': 'aa', '\u0A3F': 'i', '\u0A40': 'ee', '\u0A41': 'u', '\u0A42': 'oo', '\u0A47': 'e', '\u0A48': 'ai', '\u0A4B': 'o', '\u0A4C': 'au' };
      let out = '';
      const chars = Array.from(s);
      for (let i = 0; i < chars.length; i++) {
        const ch = chars[i];
        const nx = chars[i + 1] || '';
        if (gV[ch]) { out += gV[ch]; continue; }
        if (gC[ch]) {
          if (nx === '\u0A4D') { out += gC[ch]; i += 1; continue; }
          if (gM[nx]) { out += gC[ch] + gM[nx]; i += 1; continue; }
          out += gC[ch] + (!nx || /[\s.,!?;:]/.test(nx) ? '' : 'a');
          continue;
        }
        if (ch === '\u0A02' || ch === '\u0A70') { out += 'n'; continue; }
        if (ch === '\u0A71' && gC[nx]) { out += gC[nx]; continue; }
        out += ch;
      }
      return out;
    }

    // Japanese Hiragana / Katakana
    if (/[\u3040-\u30FF]/.test(s)) {
      const hiraNorm = s.replace(/[\u30A1-\u30F6]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
      const kana = {
        'きゃ': 'kya', 'きゅ': 'kyu', 'きょ': 'kyo', 'しゃ': 'sha', 'しゅ': 'shu', 'しょ': 'sho',
        'ちゃ': 'cha', 'ちゅ': 'chu', 'ちょ': 'cho', 'にゃ': 'nya', 'にゅ': 'nyu', 'にょ': 'nyo',
        'ひゃ': 'hya', 'ひゅ': 'hyu', 'ひょ': 'hyo', 'みゃ': 'mya', 'みゅ': 'myu', 'みょ': 'myo',
        'りゃ': 'rya', 'りゅ': 'ryu', 'りょ': 'ryo', 'ぎゃ': 'gya', 'ぎゅ': 'gyu', 'ぎょ': 'gyo',
        'じゃ': 'ja', 'じゅ': 'ju', 'じょ': 'jo', 'びゃ': 'bya', 'びゅ': 'byu', 'びょ': 'byo',
        'ぴゃ': 'pya', 'ぴゅ': 'pyu', 'ぴょ': 'pyo',
        'あ': 'a', 'い': 'i', 'う': 'u', 'え': 'e', 'お': 'o',
        'か': 'ka', 'き': 'ki', 'く': 'ku', 'け': 'ke', 'こ': 'ko',
        'さ': 'sa', 'し': 'shi', 'す': 'su', 'せ': 'se', 'そ': 'so',
        'た': 'ta', 'ち': 'chi', 'つ': 'tsu', 'て': 'te', 'と': 'to',
        'な': 'na', 'に': 'ni', 'ぬ': 'nu', 'ね': 'ne', 'の': 'no',
        'は': 'ha', 'ひ': 'hi', 'ふ': 'fu', 'へ': 'he', 'ほ': 'ho',
        'ま': 'ma', 'み': 'mi', 'む': 'mu', 'め': 'me', 'も': 'mo',
        'や': 'ya', 'ゆ': 'yu', 'よ': 'yo',
        'ら': 'ra', 'り': 'ri', 'る': 'ru', 'れ': 're', 'ろ': 'ro',
        'わ': 'wa', 'を': 'o', 'ん': 'n',
        'が': 'ga', 'ぎ': 'gi', 'ぐ': 'gu', 'げ': 'ge', 'ご': 'go',
        'ざ': 'za', 'じ': 'ji', 'ず': 'zu', 'ぜ': 'ze', 'ぞ': 'zo',
        'だ': 'da', 'ぢ': 'ji', 'づ': 'zu', 'で': 'de', 'ど': 'do',
        'ば': 'ba', 'び': 'bi', 'ぶ': 'bu', 'べ': 'be', 'ぼ': 'bo',
        'ぱ': 'pa', 'ぴ': 'pi', 'ぷ': 'pu', 'ぺ': 'pe', 'ぽ': 'po',
        'ぁ': 'a', 'ぃ': 'i', 'ぅ': 'u', 'ぇ': 'e', 'ぉ': 'o',
      };
      let res = '';
      for (let i = 0; i < hiraNorm.length; i++) {
        const two = hiraNorm.slice(i, i + 2);
        const ch = hiraNorm[i];
        if (ch === 'っ') {
          const nextRo = kana[hiraNorm.slice(i + 1, i + 3)] || kana[hiraNorm[i + 1]] || '';
          if (nextRo) res += nextRo[0];
          continue;
        }
        if (ch === 'ー') {
          if (res.length) res += res[res.length - 1];
          continue;
        }
        if (kana[two]) { res += kana[two]; i += 1; continue; }
        if (kana[ch]) { res += kana[ch]; continue; }
        res += ch;
      }
      return res;
    }

    // Cyrillic
    if (/[\u0400-\u04FF]/.test(s)) {
      const cy = {
        'а': 'a', 'б': 'b', 'в': 'v', 'г': 'g', 'д': 'd', 'е': 'e', 'ё': 'yo', 'ж': 'zh', 'з': 'z',
        'и': 'i', 'й': 'y', 'к': 'k', 'л': 'l', 'м': 'm', 'н': 'n', 'о': 'o', 'п': 'p', 'р': 'r',
        'с': 's', 'т': 't', 'у': 'u', 'ф': 'f', 'х': 'kh', 'ц': 'ts', 'ч': 'ch', 'ш': 'sh', 'щ': 'shch',
        'ъ': '', 'ы': 'y', 'ь': '', 'э': 'e', 'ю': 'yu', 'я': 'ya',
      };
      return Array.from(s).map((c) => cy[c.toLowerCase()] ?? c).join('');
    }
    return s;
  }

  const pendingLyrCbs = new Map();
  let currentLyricsKey = '';
  let lyricsRequestToken = 0;
  let LY = [];
  let activeLyricIdx = -1;

  pageWin.__bcOnLyricsResult = function (callbackId, rawJson) {
    const cb = pendingLyrCbs.get(callbackId);
    if (!cb) return;
    pendingLyrCbs.delete(callbackId);
    try {
      cb(rawJson ? JSON.parse(rawJson) : null);
    } catch {
      cb(null);
    }
  };

  function isSyncedText(raw) {
    return /\[\d{1,2}:\d{2}(?:\.\d+)?\]/.test(raw || '');
  }

  let lyricRafId = 0;
  let lastInterpolatedPos = 0;
  let lastInterpolatedWallMs = 0;
  let lastObservedRawPos = -1;

  function parseLrcTime(minStr, secStr) {
    return parseInt(minStr, 10) * 60 + parseFloat(secStr);
  }

  function buildLineWords(lineText, lineStart, lineEnd, explicitTags) {
    const rawWords = lineText.split(/\s+/).filter(Boolean);
    if (!rawWords.length) return [];
    if (explicitTags && explicitTags.length >= 2 && lineStart !== null) {
      return explicitTags.map((wt, idx) => {
        const nextWt = idx + 1 < explicitTags.length ? explicitTags[idx + 1].t : (lineEnd || wt.t + 0.6);
        return {
          w: wt.w,
          t0: wt.t,
          t1: Math.max(wt.t + 0.14, nextWt),
        };
      });
    }
    if (lineStart === null) {
      return rawWords.map((w) => ({ w, t0: null, t1: null }));
    }
    const span = Math.max(0.8, Math.min(7.5, ((lineEnd != null ? lineEnd : lineStart + 3.6) - lineStart) * 0.92));
    const weights = rawWords.map((w) => Math.max(2, w.length) + 1.5);
    const totalWeight = weights.reduce((a, b) => a + b, 0) || 1;
    let cursor = lineStart + 0.04;
    return rawWords.map((w, idx) => {
      const durW = (weights[idx] / totalWeight) * span;
      const item = { w, t0: cursor, t1: cursor + Math.max(0.14, durW) };
      cursor += durW;
      return item;
    });
  }

  function getActiveLyricOffset(t) {
    const tr = t || getCurrentTrack();
    if (tr) {
      const k = `off:${lyricsTrackKey(tr) || `${tr.title}|${tr.artist || ''}`}`;
      if (typeof lyrOverrides[k] === 'number' && isFinite(lyrOverrides[k])) return lyrOverrides[k];
    }
    return Number(S.off ?? PR.lyrOff ?? 0) || 0;
  }

  function setActiveLyricOffset(t, nextVal) {
    const clean = Math.max(-5, Math.min(5, Math.round((Number(nextVal) || 0) * 10) / 10));
    const tr = t || getCurrentTrack();
    if (tr) {
      const k = `off:${lyricsTrackKey(tr) || `${tr.title}|${tr.artist || ''}`}`;
      lyrOverrides[k] = clean;
      saveLyrOverrides();
    }
    S.off = clean;
    PR.lyrOff = clean;
    savePR();
    syncLyricsHighlight(true);
    return clean;
  }

  function getLyricsSpotifyTrackId(t) {
    const tr = t || getCurrentTrack();
    if (!tr) return '';
    const can = canonicalSpotifyTrackUri(tr.uri || tr.id || '');
    const id = can ? can.split(':').pop() : String(tr.id || '');
    return /^[a-zA-Z0-9]{22}$/.test(id) ? id : '';
  }

  function getPlainLyricsText() {
    if (Array.isArray(LY) && LY.length) {
      return LY.map((l) => l.s).filter((s) => s && !/^null$/i.test(s) && s !== '♪').join('\n');
    }
    return '';
  }

  function isGarbageLyricLine(txt) {
    const s = String(txt || '').trim();
    if (!s) return true;
    const low = s.toLowerCase();
    if (low === 'null' || low === 'undefined' || low === '(null)' || low === '[null]') return true;
    return /^(?:\[by:|作[词曲]\s*[:：]|编曲\s*[:：]|混音\s*[:：]|母带\s*[:：]|制作人?\s*[:：]|录音\s*[:：]|和声\s*[:：]|监制\s*[:：]|统筹\s*[:：]|出品\s*[:：]|翻译\s*[:：])/i.test(s);
  }

  function parseLyrics(raw) {
    const cleanLines = String(raw || '')
      .split('\n')
      .map((s) => s.trim())
      .filter((s) => !isGarbageLyricLine(s));
    const parsedTimed = [];
    for (const l of cleanLines) {
      const m = /^\[(\d{1,2}):(\d{2}(?:\.\d+)?)\]\s*(.*)/.exec(l);
      if (!m) continue;
      const t = parseLrcTime(m[1], m[2]);
      let body = (m[3] || '').trim();
      const explicitWords = [];
      const tagRe = /<(\d{1,2}):(\d{2}(?:\.\d+)?)>([^<]*)/g;
      let tm;
      while ((tm = tagRe.exec(body)) !== null) {
        const wt = parseLrcTime(tm[1], tm[2]);
        const seg = tm[3].trim();
        if (seg && !isGarbageLyricLine(seg)) {
          for (const subW of seg.split(/\s+/).filter(Boolean)) {
            explicitWords.push({ t: wt, w: subW });
          }
        }
      }
      body = body.replace(/<\d{1,2}:\d{2}(?:\.\d+)?>/g, '').replace(/\s+/g, ' ').trim();
      if (isGarbageLyricLine(body)) {
        if (m[3] && m[3].trim()) continue;
        parsedTimed.push({ t, s: '♪', explicitWords });
        continue;
      }
      parsedTimed.push({ t, s: body, explicitWords });
    }

    if (parsedTimed.length >= 2) {
      parsedTimed.sort((a, b) => a.t - b.t);
      return parsedTimed.map((line, idx) => {
        const nextT = idx + 1 < parsedTimed.length ? parsedTimed[idx + 1].t : line.t + 4.2;
        return {
          t: line.t,
          endT: Math.max(line.t + 0.5, nextT),
          s: line.s,
          words: buildLineWords(line.s, line.t, nextT, line.explicitWords),
        };
      });
    }

    const plainLines = cleanLines.filter((s) => !isGarbageLyricLine(s));
    return plainLines.map((s) => ({
      t: null,
      endT: null,
      s,
      words: buildLineWords(s, null, null, null),
    }));
  }

  async function querySpotifyColorLyrics(trackId, title, artist) {
    if (!trackId || !/^[a-zA-Z0-9]{22}$/.test(trackId)) return null;
    if (AUTH.isAnonymous === true && !AUTH.accessToken) return null;
    const tok = AUTH.accessToken || (await ensureToken());
    if (!tok) return null;
    await ensureClientToken();
    try {
      const res = await pageFetch(
        `https://spclient.wg.spotify.com/color-lyrics/v2/track/${encodeURIComponent(trackId)}?format=json&market=from_token`,
        {
          headers: {
            ...spHeaders(false),
            'app-platform': 'WebPlayer',
          },
        }
      );
      if (!res || !res.ok) return null;
      const data = await res.json();
      const lyr = data?.lyrics;
      const lines = Array.isArray(lyr?.lines) ? lyr.lines : [];
      if (!lines.length) return null;
      const isSynced = lyr.syncType === 'LINE_SYNCED' || lyr.syncType === 'SYLLABLE_SYNCED';
      const formatted = [];
      for (const ln of lines) {
        const words = String(ln?.words ?? '').trim();
        if (isGarbageLyricLine(words)) continue;
        if (isSynced && ln.startTimeMs !== undefined && ln.startTimeMs !== null) {
          const ms = Math.max(0, Number(ln.startTimeMs) || 0);
          const mins = Math.floor(ms / 60000);
          const secs = ((ms % 60000) / 1000).toFixed(2).padStart(5, '0');
          formatted.push(`[${String(mins).padStart(2, '0')}:${secs}] ${words}`);
        } else {
          formatted.push(words);
        }
      }
      const text = formatted.join('\n').trim();
      if (!text) return null;
      const firstClean = formatted[0].replace(/^\[[^\]]+\]\s*/, '').trim();
      return {
        provider: 'spotify',
        label: 'Spotify',
        title: title || 'Spotify Track',
        artist: artist || '',
        synced: isSynced && isSyncedText(text),
        preview: firstClean,
        text,
      };
    } catch {
      return null;
    }
  }

  async function queryLyricsProvider(provider, title, artist, opts = {}) {
    if (!title) return { ok: false, candidates: [] };
    const prov = provider || 'auto';
    const curTr = getCurrentTrack();
    const explicitId = opts.trackId || (curTr && curTr.title === title ? getLyricsSpotifyTrackId(curTr) : '');

    const wantSpotify = prov === 'auto' || prov === 'all' || prov === 'spotify';
    const spPromise = wantSpotify && explicitId
      ? querySpotifyColorLyrics(explicitId, title, artist || '')
      : Promise.resolve(null);

    if (prov === 'spotify') {
      const spCand = await spPromise;
      const candidates = spCand ? [spCand] : [];
      return {
        ok: candidates.length > 0,
        provider: 'spotify',
        label: spCand?.label || '',
        text: spCand?.text || '',
        candidates,
      };
    }

    const fetchNative = async () => {
      if (pageWin.AndroidMedia && typeof pageWin.AndroidMedia.fetchLyricsFromProvider === 'function') {
        return new Promise((resolve) => {
          const cid = 'lyr_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
          pendingLyrCbs.set(cid, (res) => resolve(res || { ok: false, candidates: [] }));
          try {
            pageWin.AndroidMedia.fetchLyricsFromProvider(prov, title, artist || '', cid);
          } catch {
            pendingLyrCbs.delete(cid);
            resolve({ ok: false, candidates: [] });
          }
          setTimeout(() => {
            if (pendingLyrCbs.has(cid)) {
              pendingLyrCbs.delete(cid);
              resolve({ ok: false, candidates: [] });
            }
          }, prov === 'all' ? 4500 : 3200);
        });
      }

      const candidates = [];
      const want = (p) => prov === 'auto' || prov === 'all' || prov === p;
      const jobs = [];
      if (want('lrclib')) {
        jobs.push((async () => {
          try {
            const u = `https://lrclib.net/api/get?artist_name=${encodeURIComponent(artist || '')}&track_name=${encodeURIComponent(title)}`;
            const r = await window.fetch(u);
            if (r.ok) {
              const d = await r.json();
              const sTxt = d.syncedLyrics && d.syncedLyrics !== 'null' ? String(d.syncedLyrics).trim() : '';
              const pTxt = d.plainLyrics && d.plainLyrics !== 'null' ? String(d.plainLyrics).trim() : '';
              const txt = sTxt || pTxt;
              if (txt) {
                candidates.push({
                  provider: 'lrclib',
                  label: 'LRCLIB',
                  title: d.trackName || title,
                  artist: d.artistName || artist,
                  synced: Boolean(sTxt),
                  preview: txt.split('\n')[0].replace(/^\[[^\]]+\]\s*/, ''),
                  text: txt,
                });
                if (sTxt && prov !== 'all') return;
              }
            }
          } catch { }
          try {
            const u = `https://lrclib.net/api/search?q=${encodeURIComponent((title + ' ' + (artist || '')).trim())}`;
            const r = await window.fetch(u);
            if (r.ok) {
              const arr = await r.json();
              if (Array.isArray(arr)) {
                for (const d of arr.slice(0, 3)) {
                  const sTxt = d.syncedLyrics && d.syncedLyrics !== 'null' ? String(d.syncedLyrics).trim() : '';
                  const pTxt = d.plainLyrics && d.plainLyrics !== 'null' ? String(d.plainLyrics).trim() : '';
                  const txt = sTxt || pTxt;
                  if (txt && !candidates.some((c) => c.text === txt)) {
                    candidates.push({
                      provider: 'lrclib',
                      label: 'LRCLIB',
                      title: d.trackName || title,
                      artist: d.artistName || artist,
                      synced: Boolean(sTxt),
                      preview: txt.split('\n')[0].replace(/^\[[^\]]+\]\s*/, ''),
                      text: txt,
                    });
                  }
                }
              }
            }
          } catch { }
        })());
      }
      if (want('lyrics.ovh') && artist) {
        jobs.push((async () => {
          try {
            const u = `https://api.lyrics.ovh/v1/${encodeURIComponent(artist)}/${encodeURIComponent(title)}`;
            const r = await window.fetch(u);
            if (r.ok) {
              const d = await r.json();
              const txt = d.lyrics && d.lyrics !== 'null' ? String(d.lyrics).trim() : '';
              if (txt) {
                candidates.push({
                  provider: 'lyrics.ovh',
                  label: 'Lyrics.ovh',
                  title,
                  artist,
                  synced: false,
                  preview: txt.split('\n')[0],
                  text: txt,
                });
              }
            }
          } catch { }
        })());
      }
      await Promise.allSettled(jobs);
      candidates.sort((a, b) => (b.synced ? 1 : 0) - (a.synced ? 1 : 0));
      return { ok: candidates.length > 0, candidates };
    };

    const [spCand, nativeRes] = await Promise.all([spPromise, fetchNative()]);
    const rawNative = Array.isArray(nativeRes?.candidates) ? nativeRes.candidates : [];
    const candidates = [];
    if (spCand && spCand.synced) candidates.push(spCand);
    for (const c of rawNative) {
      if (c && c.text && !isGarbageLyricLine(c.text) && !candidates.some((x) => x.text === c.text)) {
        candidates.push(c);
      }
    }
    if (spCand && !spCand.synced && !candidates.some((x) => x.text === spCand.text)) {
      const insertAt = candidates.findIndex((c) => !c.synced);
      if (insertAt < 0) candidates.push(spCand);
      else candidates.splice(insertAt, 0, spCand);
    }
    const best = candidates[0] || null;
    return {
      ok: Boolean(best),
      provider: best?.provider || prov,
      label: best?.label || '',
      text: best?.text || '',
      candidates,
    };
  }

  /* ================== CHORDLY LYRICS RENDERING & WORD SYNC ================== */
  function trackColors(t) {
    const h = hue((t?.title || 'Chordly') + (t?.artist || ''));
    return [`hsl(${h},78%,58%)`, `hsl(${(h + 135) % 360},72%,48%)`];
  }

  function setDataAttr(node, name, val) {
    if (!node) return;
    if (node.dataset) node.dataset[name] = String(val);
    if (typeof node.setAttribute === 'function') node.setAttribute(`data-${name}`, String(val));
  }

  function applyChordlyPalette(c1, c2) {
    const app = document.getElementById('app');
    if (app) {
      app.style.setProperty('--c1', c1);
      app.style.setProperty('--c2', c2);
    }
    const nLyr = document.getElementById('sp-norm-lyrics');
    if (nLyr) {
      nLyr.style.setProperty('--c1', c1);
      nLyr.style.setProperty('--c2', c2);
    }
  }

  function buildLyricsOptionsBar(t, opts = {}) {
    const isNorm = Boolean(PR.peekWeb);
    const chipCls = 'mp-lyr-pill';
    const curOff = getActiveLyricOffset(t);
    const curSize = PR.lyrSize || 'md';
    const sizeNext = curSize === 'sm' ? 'md' : curSize === 'md' ? 'lg' : 'sm';
    const sizeLabel = curSize === 'sm' ? 'Text: S' : curSize === 'lg' ? 'Text: L' : 'Text: M';
    const autoOn = PR.lyrAutoScroll !== false;

    const decBtn = el('button', { type: 'button', className: chipCls, text: '-0.5s' });
    decBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const n = setActiveLyricOffset(t, getActiveLyricOffset(t) - 0.5);
      offBtn.textContent = `Sync ${n > 0 ? '+' : ''}${n.toFixed(1).replace(/\.0$/, '')}s`;
    });

    const offBtn = el('button', {
      type: 'button',
      className: `${chipCls}${curOff !== 0 ? ' on' : ''}`,
      text: curOff === 0 ? 'Sync 0s' : `Sync ${curOff > 0 ? '+' : ''}${curOff.toFixed(1).replace(/\.0$/, '')}s`,
    });
    offBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      setActiveLyricOffset(t, 0);
      offBtn.textContent = 'Sync 0s';
      offBtn.classList.remove('on');
      toast('Lyrics sync reset to 0s');
    });

    const incBtn = el('button', { type: 'button', className: chipCls, text: '+0.5s' });
    incBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const n = setActiveLyricOffset(t, getActiveLyricOffset(t) + 0.5);
      offBtn.textContent = `Sync ${n > 0 ? '+' : ''}${n.toFixed(1).replace(/\.0$/, '')}s`;
      offBtn.classList.toggle('on', n !== 0);
    });

    const sizeBtn = el('button', { type: 'button', className: chipCls, text: sizeLabel });
    sizeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      PR.lyrSize = sizeNext;
      savePR();
      renderLyricsStage();
      toast(`Lyrics text size: ${PR.lyrSize.toUpperCase()}`);
    });

    const scrollBtn = el('button', {
      type: 'button',
      className: `${chipCls}${autoOn ? ' on' : ''}`,
      text: autoOn ? 'Auto-scroll: On' : 'Auto-scroll: Off',
    });
    scrollBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      PR.lyrAutoScroll = !(PR.lyrAutoScroll !== false);
      savePR();
      renderLyricsStage();
      toast(`Auto-scroll ${PR.lyrAutoScroll !== false ? 'enabled' : 'paused'}`);
    });

    const copyBtn = el('button', { type: 'button', className: chipCls, text: 'Copy' });
    copyBtn.addEventListener('click', async (e) => {
      e.stopPropagation();
      const plain = getPlainLyricsText();
      if (!plain) return toast('No lyrics to copy');
      try {
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          await navigator.clipboard.writeText(`${t?.title || ''}${t?.artist ? ` - ${t.artist}` : ''}\n\n${plain}`);
          toast('Lyrics copied');
          return;
        }
      } catch { }
      toast('Copy unavailable on this device');
    });

    const srcBtn = el('button', { type: 'button', className: chipCls, text: opts.sourceText || 'Change Source / Search' });
    srcBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      openLyricsChooserSheet();
    });

    const romOn = Boolean(PR.lyrRomanize);
    const romBtn = el('button', {
      type: 'button',
      className: `${chipCls}${romOn ? ' on' : ''}`,
      text: romOn ? 'Romanize: On' : 'Romanize',
    });
    romBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      PR.lyrRomanize = !PR.lyrRomanize;
      savePR();
      renderLyricsStage(t);
      toast(PR.lyrRomanize ? 'Phonetic Romanization on' : 'Original script restored');
    });

    return el('div', {
      className: 'mp-lyr-bar',
      'data-norm': isNorm ? '1' : '0',
    }, [srcBtn, romBtn, decBtn, offBtn, incBtn, sizeBtn, scrollBtn, copyBtn]);
  }

  function renderLyricsTarget(container, opts = {}) {
    if (!container) return;
    clearEl(container);
    container._lyrRows = null;
    container._lastActiveIdx = -1;
    container.dataset.lyrSize = PR.lyrSize || 'md';
    const t = (opts && opts.track && opts.track.title) ? opts.track : getCurrentTrack();
    if (!t) return;
    const key = `${t.title}|${t.artist || ''}`;
    const fullKey = lyricsTrackKey(t) || key;
    const picked = lyrOverrides[key];
    const cached = lyrCache.get(fullKey) || lyrCache.get(key);
    const activeRaw = picked?.text || cached?.text || '';
    const staleLyricLines = Boolean(currentLyricsKey && currentLyricsKey !== key && currentLyricsKey !== fullKey);

    if (!activeRaw.trim() || !LY.length || staleLyricLines) {
      const btn = el('button', {
        type: 'button',
        className: opts.emptyBtnClass || 'ch-btn',
        text: 'Search & Choose Lyrics',
      });
      btn.addEventListener('click', () => openLyricsChooserSheet());
      container.appendChild(
        el('div', { className: opts.emptyClass || 'ch-lyr-empty' }, [
          el('p', { style: 'margin-bottom:14px;opacity:.72', text: 'No lyrics found for this song yet.' }),
          btn,
        ])
      );
      return;
    }

    const lineClass = opts.lineClass || 'ln';
    const doRom = Boolean(PR.lyrRomanize);
    const frag = document.createDocumentFragment();
    LY.forEach((line, lIdx) => {
      const children = [];
      const words = line.words && line.words.length ? line.words : [{ w: line.s, t0: line.t, t1: line.endT }];
      words.forEach((wObj, wIdx) => {
        const wordText = doRom ? romanizeLyricLine(wObj.w) : wObj.w;
        children.push(el('span', { 'data-wi': String(wIdx), text: wordText }));
        if (wIdx < words.length - 1) children.push(' ');
      });
      const btn = el('button', {
        type: 'button',
        className: `${lineClass}${line.t === null ? ' plain' : ''}`,
        'data-li': String(lIdx),
      }, children);
      btn.addEventListener('click', () => {
        if (line.t !== null) {
          haptic('light');
          doSeek(Math.max(0, line.t - getActiveLyricOffset(t)));
          if (typeof resetIdleTimer === 'function') resetIdleTimer();
        }
      });
      frag.appendChild(btn);
    });
    container.appendChild(frag);
    container._lyrRows = Array.from(container.querySelectorAll('.ln'));
    container._lastActiveIdx = -1;

    const provLabel = picked?.label || cached?.label || 'Spotify / LRCLIB';
    const crBtn = el('button', {
      type: 'button',
      className: opts.crClass || 'cr',
      text: `Lyrics via ${provLabel} · Change`,
    });
    crBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      openLyricsChooserSheet();
    });
    container.appendChild(crBtn);
    if (!opts.compact) {
      container.appendChild(buildLyricsOptionsBar(t, { sourceText: `Source: ${provLabel}` }));
    }
  }

  function renderNormalNpLyricsPreview(prevEl, centerIdx = activeLyricIdx, fallbackMsg = '') {
    if (!prevEl) return;
    const len = Array.isArray(LY) ? LY.length : 0;
    if (!len) {
      const msg = fallbackMsg || (getCurrentTrack() ? 'Tap to view synced lyrics' : '');
      if (prevEl.dataset.stateKey === `empty:${msg}`) return;
      prevEl.dataset.stateKey = `empty:${msg}`;
      clearEl(prevEl);
      if (msg) prevEl.appendChild(el('div', { className: 'spn-lyr-line empty', text: msg }));
      return;
    }
    const cur = centerIdx >= 0 && centerIdx < len ? centerIdx : 0;
    const count = Math.min(5, len);
    const start = Math.max(0, Math.min(cur, len - count));
    const end = Math.min(len, start + count);
    const stateKey = `${len}|${start}|${cur}|${LY[start]?.s || ''}|${LY[cur]?.s || ''}`;
    if (prevEl.dataset.stateKey === stateKey && prevEl.childElementCount === (end - start)) return;
    prevEl.dataset.stateKey = stateKey;
    clearEl(prevEl);
    for (let i = start; i < end; i++) {
      const cls = i === cur ? 'spn-lyr-line cur' : (i < cur ? 'spn-lyr-line' : 'spn-lyr-line next');
      prevEl.appendChild(el('div', { className: cls, text: LY[i]?.s || '' }));
    }
  }

  function clearLyricsContainersForLoading(statusMsg = 'Searching online lyrics…') {
    const boxes = [
      ['lyr', 'ch-lyr-empty', true],
      ['sp-norm-lyrics-list', 'spn-lyr-empty', false],
      ['spn-npv-lyr-list', 'spn-lyr-empty', false],
      ['spn-lbody', 'spn-empty', true],
    ];
    for (const [id, cls, wrapP] of boxes) {
      const node = document.getElementById(id);
      if (!node) continue;
      clearEl(node);
      try { node.scrollTop = 0; } catch { }
      if (wrapP) {
        node.appendChild(el('div', { className: cls }, [el('p', { style: 'opacity:.72', text: statusMsg })]));
      } else {
        node.appendChild(el('div', { className: cls, text: statusMsg }));
      }
    }
    const clBtn = document.getElementById('cl');
    if (clBtn) clBtn.textContent = statusMsg;
    const npPrev = document.getElementById('spn-np-lyr-prev');
    if (npPrev) renderNormalNpLyricsPreview(npPrev, -1, statusMsg);
    if (IS_DESKTOP_EXT && pageWin.__mpDesktopUi && typeof pageWin.__mpDesktopUi.onLyricsLoading === 'function') {
      try { pageWin.__mpDesktopUi.onLyricsLoading(statusMsg); } catch { }
    }
  }

  function resetLyricsForTrackSwitch(targetTrack) {
    const reqTok = ++lyricsRequestToken;
    activeLyricIdx = -1;
    lastObservedRawPos = -1;
    lastInterpolatedPos = 0;
    lastInterpolatedWallMs = Date.now();
    const tr = targetTrack && targetTrack.title ? targetTrack : null;
    if (tr) {
      const titleArtistKey = `${tr.title}|${tr.artist || ''}`;
      const fullKey = lyricsTrackKey(tr) || titleArtistKey;
      if (SPN.lyricsOpen) {
        const lyrTitle = document.getElementById('spn-lyr-title');
        const lyrArtist = document.getElementById('spn-lyr-artist');
        if (lyrTitle) lyrTitle.textContent = tr.title || 'Lyrics';
        if (lyrArtist) lyrArtist.textContent = tr.artist || 'Spotify';
      }
      const cached = lyrOverrides[titleArtistKey] || lyrCache.get(fullKey) || lyrCache.get(titleArtistKey);
      const inlineLyricsText = (!cached || !cached.text) && typeof tr.lyrics === 'string' && tr.lyrics.trim() ? tr.lyrics : '';
      const activeText = cached?.text || inlineLyricsText;
      if (activeText) {
        if (inlineLyricsText) {
          const hasTs = /\[\d+:\d+/.test(inlineLyricsText);
          const inlineCand = { text: inlineLyricsText, label: 'Embedded', synced: hasTs };
          const inlineEntry = { ...inlineCand, candidates: [inlineCand] };
          lyrCache.set(fullKey, inlineEntry);
          lyrCache.set(titleArtistKey, inlineEntry);
        }
        currentLyricsKey = fullKey;
        LY = parseLyrics(activeText);
        if (SPN.lyricsOpen || IS_DESKTOP_EXT || document.getElementById('full')?.classList.contains('open')) {
          renderLyricsStage(tr);
        }
        return;
      }
      currentLyricsKey = fullKey;
      LY = [];
      clearLyricsContainersForLoading('Searching online lyrics…');
      ensureLyricsForCurrent(false, tr, reqTok);
      return;
    }
    currentLyricsKey = '';
    LY = [];
    clearLyricsContainersForLoading('Searching online lyrics…');
  }

  function renderLyricsStage(explicitTrack = null) {
    activeLyricIdx = -1;
    const t = (explicitTrack && explicitTrack.title) ? explicitTrack : getCurrentTrack();
    const key = t ? `${t.title}|${t.artist || ''}` : '';
    const fullKey = t ? (lyricsTrackKey(t) || key) : '';
    const picked = key ? lyrOverrides[key] : null;
    const cached = fullKey ? (lyrCache.get(fullKey) || lyrCache.get(key)) : null;
    const activeRaw = picked?.text || cached?.text || '';
    LY = activeRaw.trim() ? parseLyrics(activeRaw) : [];

    const lyrBox = document.getElementById('lyr');
    renderLyricsTarget(lyrBox, {
      track: t,
      lineClass: 'ln',
      crClass: 'cr',
      emptyClass: 'ch-lyr-empty',
      emptyBtnClass: 'ch-btn',
    });
    if (lyrBox) try { lyrBox.scrollTop = 0; } catch { }

    const clBtn = document.getElementById('cl');
    if (clBtn) {
      clBtn.textContent = LY.length ? LY[0].s : (t ? 'Tap to load lyrics' : '');
    }
    const npPrev = document.getElementById('spn-np-lyr-prev');
    if (npPrev) {
      renderNormalNpLyricsPreview(npPrev, activeLyricIdx, t ? 'Tap to view synced lyrics' : '');
    }

    const normList = document.getElementById('sp-norm-lyrics-list');
    if (normList) {
      renderLyricsTarget(normList, {
        track: t,
        lineClass: 'spn-ln ln',
        crClass: 'spn-cr',
        emptyClass: 'spn-lyr-empty',
        emptyBtnClass: 'spn-green-btn',
      });
    }

    const npvMiniList = document.getElementById('spn-npv-lyr-list');
    if (npvMiniList) {
      renderLyricsTarget(npvMiniList, {
        track: t,
        lineClass: 'spn-ln ln',
        crClass: 'spn-cr',
        emptyClass: 'spn-lyr-empty',
        emptyBtnClass: 'spn-pill-btn',
        compact: true,
      });
    }

    const spnLbody = document.getElementById('spn-lbody');
    if (spnLbody) {
      renderLyricsTarget(spnLbody, {
        track: t,
        lineClass: 'spn-ll ln',
        crClass: 'spn-cr',
        emptyClass: 'spn-empty',
        emptyBtnClass: 'spn-green-btn',
      });
      try { spnLbody.scrollTop = 0; } catch { }
    }

    syncLyricsHighlight(true);
    ensureLyricWordLoop();
    if (IS_DESKTOP_EXT && pageWin.__mpDesktopUi && typeof pageWin.__mpDesktopUi.onLyricsReady === 'function') {
      try { pageWin.__mpDesktopUi.onLyricsReady(t, LY); } catch { }
    }
  }

  async function ensureLyricsForCurrent(force = false, explicitTrack = null, existingTok = 0) {
    const t = explicitTrack && explicitTrack.title ? explicitTrack : getCurrentTrack();
    if (!t || !t.title) return;
    const titleArtistKey = `${t.title}|${t.artist || ''}`;
    const key = lyricsTrackKey(t) || titleArtistKey;
    const reqTok = existingTok || ++lyricsRequestToken;
    if (currentLyricsKey === key && !force && !existingTok && (lyrOverrides[titleArtistKey] || lyrCache.has(key) || lyrCache.has(titleArtistKey))) {
      renderLyricsStage(t);
      return;
    }
    currentLyricsKey = key;
    activeLyricIdx = -1;

    if (!force && lyrOverrides[titleArtistKey]) {
      renderLyricsStage(t);
      return;
    }
    const cachedHit = !force && (lyrCache.get(key) || lyrCache.get(titleArtistKey));
    if (cachedHit) {
      renderLyricsStage(t);
      return;
    }
    if (!force && t.lyrics && typeof t.lyrics === 'string' && t.lyrics.trim()) {
      const hasTs = /\[\d+:\d+/.test(t.lyrics);
      const inlineCand = { text: t.lyrics, label: 'Embedded', synced: hasTs };
      const inlineEntry = { ...inlineCand, candidates: [inlineCand] };
      lyrCache.set(key, inlineEntry);
      lyrCache.set(titleArtistKey, inlineEntry);
      renderLyricsStage(t);
      return;
    }

    LY = [];
    clearLyricsContainersForLoading('Searching online lyrics…');

    const spId = getLyricsSpotifyTrackId(t);
    const res = await queryLyricsProvider(PR.lyrProv || 'auto', t.title, t.artist || '', { trackId: spId });
    if (reqTok !== lyricsRequestToken) return;
    const best = res?.candidates?.[0] || null;
    if (best) {
      const cacheEntry = { ...best, candidates: res.candidates || [] };
      lyrCache.set(key, cacheEntry);
      lyrCache.set(titleArtistKey, cacheEntry);
      saveOfflineLyricsEntry([key, titleArtistKey], cacheEntry);
    } else if (!lyrCache.has(key)) {
      lyrCache.set(key, { text: '', label: 'Not found', synced: false, candidates: [] });
    }

    const nowCur = explicitTrack && S.pendingSpPlay && canonicalSpotifyTrackUri(S.pendingSpPlay.uri) === canonicalSpotifyTrackUri(t.uri)
      ? t
      : getCurrentTrack();
    const nowKey = nowCur ? (lyricsTrackKey(nowCur) || `${nowCur.title}|${nowCur.artist || ''}`) : '';
    if (nowCur && (nowKey === key || `${nowCur.title}|${nowCur.artist || ''}` === titleArtistKey)) {
      if (best) lyrCache.set(`${nowCur.title}|${nowCur.artist || ''}`, { ...best, candidates: res.candidates || [] });
      renderLyricsStage(nowCur);
    }

    // Quietly prefetch next track in queue so Forward switches show lyrics instantly
    const nextTrackId = S.upNext[0] || (S.queue.length > 1 ? S.queue[(S.qi + 1) % S.queue.length] : null);
    const nextTr = nextTrackId ? getTrack(nextTrackId) : null;
    if (nextTr && nextTr.title) {
      const nextTaKey = `${nextTr.title}|${nextTr.artist || ''}`;
      const nextKey = lyricsTrackKey(nextTr) || nextTaKey;
      if (nextKey !== key && !lyrOverrides[nextTaKey] && !lyrCache.has(nextKey)) {
        queryLyricsProvider(PR.lyrProv || 'auto', nextTr.title, nextTr.artist || '', { trackId: getLyricsSpotifyTrackId(nextTr) }).then((nRes) => {
          const nb = nRes?.candidates?.[0] || null;
          if (nb && !lyrCache.has(nextKey)) {
            const nextEntry = { ...nb, candidates: nRes.candidates || [] };
            lyrCache.set(nextKey, nextEntry);
            lyrCache.set(nextTaKey, nextEntry);
            saveOfflineLyricsEntry([nextKey, nextTaKey], nextEntry);
          }
        }).catch(() => { });
      }
    }
  }

  function getSmoothLyricPos() {
    const rawPos = getCurrentPosition();
    const paused = isCurrentPaused();
    if (S.engine === 'local' || paused) {
      lastObservedRawPos = rawPos;
      lastInterpolatedPos = rawPos;
      lastInterpolatedWallMs = Date.now();
      return rawPos;
    }
    const now = Date.now();
    if (Math.abs(rawPos - lastObservedRawPos) > 0.04) {
      lastObservedRawPos = rawPos;
      lastInterpolatedPos = rawPos;
      lastInterpolatedWallMs = now;
      return rawPos;
    }
    const elapsedSec = Math.max(0, Math.min(2.2, (now - lastInterpolatedWallMs) / 1000)) * (S.speed || 1);
    const dur = getCurrentDuration();
    const est = lastInterpolatedPos + elapsedSec;
    return dur > 0 ? Math.min(dur, est) : est;
  }

  function applyLyricHighlightToBox(box, idx, effPos, forceScroll, allowSmooth = true) {
    if (!box || !LY.length) return;
    if (!box._lyrRows || box._lyrRows.length !== LY.length) {
      box._lyrRows = Array.from(box.querySelectorAll('.ln'));
      box._lastActiveIdx = -1;
    }
    const rows = box._lyrRows;
    if (!rows.length) return;
    const prevBoxIdx = typeof box._lastActiveIdx === 'number' ? box._lastActiveIdx : -1;
    const idxChanged = idx !== prevBoxIdx || forceScroll;

    if (idx !== prevBoxIdx || prevBoxIdx < 0) {
      if (prevBoxIdx < 0 || Math.abs(idx - prevBoxIdx) > 1) {
        for (let i = 0; i < rows.length; i++) {
          rows[i].classList.toggle('cur', i === idx);
          rows[i].classList.toggle('past', idx >= 0 && i < idx);
        }
      } else {
        if (rows[prevBoxIdx]) {
          rows[prevBoxIdx].classList.remove('cur');
          rows[prevBoxIdx].classList.toggle('past', idx > prevBoxIdx);
        }
        if (idx >= 0 && rows[idx]) {
          rows[idx].classList.remove('past');
          rows[idx].classList.add('cur');
        }
      }
      box._lastActiveIdx = idx;
    }

    if ((forceScroll || PR.lyrAutoScroll !== false) && idxChanged && idx >= 0 && rows[idx] && typeof box.scrollTo === 'function') {
      const e = rows[idx];
      try {
        box.scrollTo({
          top: Math.max(0, (e.offsetTop || 0) - (box.clientHeight || 360) * 0.3),
          behavior: (forceScroll || !allowSmooth) ? 'auto' : 'smooth',
        });
      } catch { }
    }

    if (idx >= 0 && rows[idx]) {
      const line = LY[idx];
      const words = line?.words || [];
      if (line && line.t !== null && words.length > 1) {
        if (!rows[idx]._wordSpans) rows[idx]._wordSpans = rows[idx].querySelectorAll('span');
        const spans = rows[idx]._wordSpans;
        for (let wIdx = 0; wIdx < spans.length; wIdx++) {
          const wObj = words[wIdx];
          const lit = Boolean(wObj && wObj.t0 !== null && effPos >= wObj.t0 - 0.03);
          spans[wIdx].classList.toggle('on', lit);
        }
      } else if (idxChanged) {
        if (!rows[idx]._wordSpans) rows[idx]._wordSpans = rows[idx].querySelectorAll('span');
        rows[idx]._wordSpans.forEach((sp) => sp.classList.add('on'));
      }
    }
  }

  function centerLyrics(smooth = true) {
    const lyrBox = document.getElementById('lyr');
    if (!lyrBox || activeLyricIdx < 0) return;
    const rows = lyrBox.querySelectorAll('.ln');
    const e = rows[activeLyricIdx];
    if (e && typeof lyrBox.scrollTo === 'function') {
      try {
        lyrBox.scrollTo({
          top: Math.max(0, (e.offsetTop || 0) - (lyrBox.clientHeight || 360) * 0.3),
          behavior: smooth ? 'smooth' : 'auto',
        });
      } catch { }
    }
  }

  function syncLyricsHighlight(force = false, overridePosSec = null) {
    if (!LY.length) return;
    if (seeking && overridePosSec === null && !force) return;
    const rawLyrPos = overridePosSec !== null ? overridePosSec : getSmoothLyricPos();
    const effPos = rawLyrPos + getActiveLyricOffset(getCurrentTrack());
    let idx = -1;
    for (let i = 0; i < LY.length; i++) {
      if (LY[i].t !== null && LY[i].t <= effPos) idx = i;
    }
    if (idx < 0 && LY.some((l) => l.t !== null)) idx = 0;

    const allowSmooth = overridePosSec === null && !seeking;
    const lyrBox = document.getElementById('lyr');
    const full = document.getElementById('full');
    const shouldScrollChordly = Boolean(full && full.classList.contains('open') && S.mode === 'lyr');
    if (lyrBox) {
      applyLyricHighlightToBox(lyrBox, idx, effPos, force || (shouldScrollChordly && idx !== activeLyricIdx && PR.lyrAutoScroll !== false), allowSmooth);
    }

    const normList = document.getElementById('sp-norm-lyrics-list');
    const normPanel = document.getElementById('sp-norm-lyrics');
    if (normList && normPanel && normPanel.classList.contains('open')) {
      applyLyricHighlightToBox(normList, idx, effPos, force || idx !== activeLyricIdx, allowSmooth);
    }

    const npvMiniList = document.getElementById('spn-npv-lyr-list');
    if (npvMiniList) {
      applyLyricHighlightToBox(npvMiniList, idx, effPos, force || idx !== activeLyricIdx, allowSmooth);
    }

    const spnLyrBody = document.getElementById('spn-lbody');
    const spnLyricsView = document.getElementById('spn-lyrics');
    if (spnLyrBody && spnLyricsView && spnLyricsView.classList.contains('on')) {
      applyLyricHighlightToBox(spnLyrBody, idx, effPos, force || idx !== activeLyricIdx, allowSmooth);
    }

    if (IS_DESKTOP_EXT && pageWin.__mpDesktopUi && typeof pageWin.__mpDesktopUi.onSyncLyrics === 'function') {
      try { pageWin.__mpDesktopUi.onSyncLyrics(idx, effPos, force, allowSmooth, LY); } catch { }
    }

    if (idx !== activeLyricIdx || force) {
      activeLyricIdx = idx;
      const clBtn = document.getElementById('cl');
      const curLine = idx >= 0 && LY[idx] ? LY[idx].s : '';
      if (clBtn && curLine) clBtn.textContent = curLine;
      const spnPrev = document.getElementById('spn-np-lyr-prev');
      if (spnPrev && LY.length) {
        renderNormalNpLyricsPreview(spnPrev, idx);
      }
      if (allowSmooth && curLine && pageWin.AndroidMedia && typeof pageWin.AndroidMedia.updateWidgetLyric === 'function') {
        try { pageWin.AndroidMedia.updateWidgetLyric(curLine); } catch { }
      }
    }
  }

  const MP_PERF = {
    displayHz: 60,
    maxHz: 60,
    measuredHz: 60,
    supportedRates: [60],
    preferredHz: 0,
    lastRafTs: 0,
    avgDeltaMs: 16.67,
    samples: 0,
    uiRafId: 0,
  };

  function applyPerfCssMetrics() {
    const hz = Math.max(30, Math.min(240, Number(MP_PERF.displayHz || MP_PERF.measuredHz || 60)));
    const frameMs = +(1000 / hz).toFixed(2);
    // Keep motion crisp and zero-lag across 60Hz, 90Hz, 120Hz, 144Hz+ displays without altering animation feel
    const motionScale = hz >= 115 ? 0.78 : (hz >= 85 ? 0.88 : 1.0);
    const rootEl = document.documentElement;
    if (rootEl) {
      rootEl.style.setProperty('--mp-hz', String(Math.round(hz)));
      rootEl.style.setProperty('--mp-frame-ms', `${frameMs}ms`);
      rootEl.style.setProperty('--mp-motion-scale', String(motionScale));
    }
    const mpRoot = document.getElementById('mp-root');
    if (mpRoot) {
      mpRoot.style.setProperty('--mp-hz', String(Math.round(hz)));
      mpRoot.style.setProperty('--mp-frame-ms', `${frameMs}ms`);
      mpRoot.style.setProperty('--mp-motion-scale', String(motionScale));
      setDataAttr(mpRoot, 'hz', String(Math.round(hz)));
    }
  }

  pageWin.__mpOnDisplayRefreshRate = function (activeHz, maxHz, supportedArr, preferredHz) {
    const aHz = Number(activeHz);
    if (isFinite(aHz) && aHz >= 30) MP_PERF.displayHz = aHz;
    const mHz = Number(maxHz);
    if (isFinite(mHz) && mHz >= 30) MP_PERF.maxHz = Math.max(mHz, MP_PERF.displayHz);
    if (Array.isArray(supportedArr) && supportedArr.length) {
      MP_PERF.supportedRates = supportedArr.map((x) => Math.round(Number(x))).filter((x) => isFinite(x) && x >= 30);
    }
    if (preferredHz !== undefined) MP_PERF.preferredHz = Number(preferredHz) || 0;
    applyPerfCssMetrics();
  };

  pageWin.__mpGetPerfState = function () {
    return { ...MP_PERF };
  };

  function syncNativeDisplayRefreshInfo() {
    try {
      if (pageWin.AndroidMedia && typeof pageWin.AndroidMedia.getSupportedRefreshRatesJson === 'function') {
        const info = JSON.parse(pageWin.AndroidMedia.getSupportedRefreshRatesJson() || '{}');
        if (info.current) {
          pageWin.__mpOnDisplayRefreshRate(info.current, info.max || info.current, info.supported, info.preferred);
        }
      } else if (pageWin.AndroidMedia && typeof pageWin.AndroidMedia.getDisplayRefreshRate === 'function') {
        const hz = Number(pageWin.AndroidMedia.getDisplayRefreshRate() || 60);
        if (isFinite(hz) && hz >= 30) {
          MP_PERF.displayHz = hz;
          applyPerfCssMetrics();
        }
      }
    } catch { }
  }

  function stopLyricWordLoop() {
    if (lyricRafId && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(lyricRafId);
    }
    lyricRafId = 0;
  }

  function ensureLyricWordLoop() {
    ensureUiFrameLoop();
  }

  function stopUiFrameLoop() {
    if (lyricRafId && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(lyricRafId);
    }
    lyricRafId = 0;
    MP_PERF.uiRafId = 0;
    MP_PERF.lastRafTs = 0;
  }

  function ensureUiFrameLoop() {
    if (typeof requestAnimationFrame !== 'function') return;
    if (lyricRafId) return;
    const isHidden = typeof pageWin.__mpNativeHidden === 'function' ? pageWin.__mpNativeHidden() : Boolean(document.hidden);
    if (isHidden) return;
    const isLyrOpen = () => {
      const f = document.getElementById('full');
      if (f && f.classList.contains('open') && (S.mode === 'lyr' || S.mode === 'art')) return true;
      const n = document.getElementById('sp-norm-lyrics');
      const spnL = document.getElementById('spn-lyrics');
      const mini = document.getElementById('spn-npv-lyr-list');
      return Boolean((n && n.classList.contains('open')) || (spnL && spnL.classList.contains('on')) || mini);
    };
    const isActiveAudio = () => {
      if (isCurrentPaused()) return false;
      if (S.engine === 'spotify') {
        const sa = getSpotifyAudioEl();
        if (sa && sa.paused) return false;
      }
      return true;
    };
    if (!isActiveAudio() && !seeking && MP_PERF.samples >= 12) return;

    const tick = (nowTs) => {
      lyricRafId = 0;
      MP_PERF.uiRafId = 0;
      const hiddenNow = typeof pageWin.__mpNativeHidden === 'function' ? pageWin.__mpNativeHidden() : Boolean(document.hidden);
      if (hiddenNow) {
        MP_PERF.lastRafTs = 0;
        return;
      }
      if (MP_PERF.lastRafTs > 0) {
        const dt = nowTs - MP_PERF.lastRafTs;
        if (dt >= 2 && dt <= 60) {
          MP_PERF.avgDeltaMs = MP_PERF.samples < 4 ? dt : (MP_PERF.avgDeltaMs * 0.85 + dt * 0.15);
          MP_PERF.samples++;
          const estHz = Math.round(1000 / MP_PERF.avgDeltaMs);
          if (estHz >= 45 && estHz <= 245) {
            MP_PERF.measuredHz = estHz;
            // If native bridge is absent (browser) or adaptive VSync exceeds stale reading, track measured live Hz
            if (!pageWin.AndroidMedia && Math.abs(MP_PERF.displayHz - estHz) >= 4) {
              MP_PERF.displayHz = estHz;
              applyPerfCssMetrics();
            }
          }
        }
      }
      MP_PERF.lastRafTs = nowTs;

      const playingNow = isActiveAudio();
      if (!seeking && playingNow) {
        updateSeekDisplay();
        checkAbLoopTick(getCurrentPosition());
        if (LY.length && isLyrOpen()) {
          syncLyricsHighlight();
        }
      }
      if (playingNow || seeking || MP_PERF.samples < 12) {
        lyricRafId = requestAnimationFrame(tick);
        MP_PERF.uiRafId = lyricRafId;
      } else {
        MP_PERF.lastRafTs = 0;
      }
    };
    lyricRafId = requestAnimationFrame(tick);
    MP_PERF.uiRafId = lyricRafId;
  }

  /* ================== CHORDLY STYLES + NORMAL SPOTIFY OVERLAY STYLES ================== */
  function buildStyles() {
    return `
      html:not([data-mp-adblock="0"]) [data-testid="ad-slot-container"],
      html:not([data-mp-adblock="0"]) [data-testid*="ad-slot"],
      html:not([data-mp-adblock="0"]) [data-testid*="hpto"],
      html:not([data-mp-adblock="0"]) .ButtonInner-sc-14ud5tc-0.fcsOIN,
      html:not([data-mp-adblock="0"]) [data-testid="upgrade-button"],
      html:not([data-mp-adblock="0"]) [aria-label*="Explore Premium" i],
      html:not([data-mp-adblock="0"]) [title*="Explore Premium" i],
      html:not([data-mp-adblock="0"]) [data-testid="download-button"],
      html:not([data-mp-adblock="0"]) [data-testid="upsell-container"],
      html:not([data-mp-adblock="0"]) [data-testid*="premium-upsell"],
      html:not([data-mp-adblock="0"]) [data-testid="upsell-dialog"],
      html:not([data-mp-adblock="0"]) [data-testid="upsell-download-app-button"],
      html:not([data-mp-adblock="0"]) [data-testid="mobile-web-upsell"],
      html:not([data-mp-adblock="0"]) [data-sp-norm-hidden="1"] {
        display: none !important;
      }

      html[data-mp-ext-native="1"] #mp-root:not([data-ext-host="1"]),
      html[data-mp-ext-native="1"] #spn-shell,
      #mp-root[data-peek="1"],
      html[data-mp-peek="1"] #mp-root:not([data-ext-host="1"]) {
        display: none !important;
      }
      #mp-root[data-ext-host="1"] {
        position: fixed;
        inset: 0;
        background: transparent !important;
        pointer-events: none;
        z-index: 2147483500;
        display: block !important;
        overflow: visible;
      }
      #mp-root[data-ext-host="1"] .ch-modal {
        position: fixed;
        align-items: center;
      }
      #mp-root[data-ext-host="1"] .ch-modal.open {
        pointer-events: auto;
      }
      #mp-root[data-ext-host="1"] .ch-modal-card {
        max-width: 560px;
        max-height: 86vh;
      }
      #mp-root[data-ext-host="1"] .toast {
        position: fixed;
        bottom: 98px;
      }
      html:not([data-mp-ext-native="1"]) #main,
      html:not([data-mp-ext-native="1"]) [data-testid="root"] {
        position: fixed !important;
        inset: 0 !important;
        width: 100% !important;
        height: 100% !important;
        overflow: hidden !important;
        opacity: 0 !important;
        visibility: hidden !important;
        pointer-events: none !important;
        z-index: 0 !important;
        contain: layout style size !important;
      }
      #spn-shell {
        display: none;
        position: fixed;
        inset: 0;
        z-index: 2147483000;
        --bg: #121212;
        --fg: #ffffff;
        --mut: #b3b3b3;
        --card: rgba(255, 255, 255, 0.08);
        --glass: rgba(24, 24, 24, 0.94);
        --ac: #1ed760;
        background: #121212;
        color: #fff;
        font-family: "SpotifyMixUI", "Circular Std", "Helvetica Neue", -apple-system, Inter, Arial, sans-serif;
        overflow: hidden;
        scrollbar-width: none !important;
        padding-top: env(safe-area-inset-top, 0px);
        padding-bottom: env(safe-area-inset-bottom, 0px);
      }
      #spn-shell, #spn-shell * {
        scrollbar-width: none !important;
        -ms-overflow-style: none !important;
      }
      #spn-shell::-webkit-scrollbar,
      #spn-shell *::-webkit-scrollbar {
        display: none !important;
        width: 0 !important;
        height: 0 !important;
      }
      html[data-mp-peek="1"]:not([data-mp-ext-native="1"]) #spn-shell {
        display: block !important;
      }
      @media (min-width: 540px) {
        #mp-root #app,
        #spn-shell #spn-app {
          box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.08), 0 24px 64px rgba(0, 0, 0, 0.7);
          border-radius: 18px;
          margin-top: 8px;
          height: calc(100% - 16px) !important;
        }
      }
      #mp-root[data-amoled="1"][data-theme="dark"] {
        --bg: #000000 !important;
        --glass: rgba(8, 8, 10, 0.92) !important;
      }

      /* Chordly Exact Design Tokens & Rules (scoped cleanly to #mp-root) */
      #mp-root {
        position: fixed;
        inset: 0;
        z-index: 2147483000;
        --mp-hz: 60;
        --mp-frame-ms: 16.67ms;
        --mp-motion-scale: 1;
        --bg: #f2f2f5;
        --fg: #111;
        --mut: #0009;
        --card: #0000000d;
        --glass: #ffffffcc;
        --ac: #fa2d48;
        box-sizing: border-box;
        padding-top: env(safe-area-inset-top, 0px);
        padding-bottom: env(safe-area-inset-bottom, 0px);
        height: 100%;
        background: var(--bg);
        color: var(--fg);
        font-family: -apple-system, "SF Pro Display", Inter, Segoe UI, Roboto, sans-serif;
        overflow: hidden;
      }
      #mp-root .row, #mp-root .sq, #mp-root .pc, #mp-root .st-acc { contain: layout style; }
      #mp-root .full { will-change: opacity, transform; transition: opacity calc(.30s * var(--mp-motion-scale, 1)) ease, visibility 0s calc(.30s * var(--mp-motion-scale, 1)); }
      #mp-root .full.open { transition: opacity calc(.24s * var(--mp-motion-scale, 1)) ease; }
      #mp-root .mid, #mp-root .foot { will-change: transform, opacity; }
      #mp-root #seek .fill { will-change: transform; }
      @media (prefers-color-scheme: dark) {
        #mp-root:not([data-theme="light"]) {
          --bg: #000;
          --fg: #fff;
          --mut: #fff9;
          --card: #ffffff17;
          --glass: #1c1c1ecc;
        }
      }
      #mp-root[data-theme="dark"] {
        --bg: #000;
        --fg: #fff;
        --mut: #fff9;
        --card: #ffffff17;
        --glass: #1c1c1ecc;
      }
      #mp-root[data-theme="light"] {
        --bg: #f2f2f5;
        --fg: #111;
        --mut: #0009;
        --card: #ffffff;
        --glass: #ffffffcc;
      }
      #mp-root[data-theme="light"] .st-acc { background: #fff; border-color: rgba(0, 0, 0, .09); box-shadow: 0 2px 10px rgba(0, 0, 0, .04); }
      #mp-root[data-theme="light"] .st-acc-body { border-top-color: rgba(0, 0, 0, .08); }
      #mp-root[data-theme="light"] .st-row { border-bottom-color: rgba(0, 0, 0, .08); }
      #mp-root[data-theme="light"] .st-swatch { border-color: rgba(0, 0, 0, .2); }
      #mp-root[data-theme="light"] .st-swatch.on { border-color: #111; }
      #mp-root[data-theme="light"] .ch-seg { background: rgba(0, 0, 0, .07); }
      #mp-root[data-theme="light"] .ch-btn.sec { background: rgba(0, 0, 0, .08); color: #111; }
      #mp-root[data-theme="light"] .ch-modal-card { background: #fbfbfd; border-color: rgba(0, 0, 0, .1); box-shadow: 0 24px 56px rgba(0, 0, 0, .2); }
      #mp-root[data-theme="light"] .eq-spatial-card,
      #mp-root[data-theme="light"] .eq-preset-chip,
      #mp-root[data-theme="light"] .eq-bands-card,
      #mp-root[data-theme="light"] .eq-curve-box,
      #mp-root[data-theme="light"] .eq-tabs { background: rgba(0, 0, 0, .045); border-color: rgba(0, 0, 0, .09); color: #1d1d1f; }
      #mp-root[data-theme="light"] .eq-tab.on { background: #fff; color: #1d1d1f; }
      #mp-root[data-theme="light"] .eq-preset-chip.on { background: var(--ac, #fa2d55); border-color: var(--ac, #fa2d55); color: #fff; }
      #mp-root[data-theme="light"] .eq-readout-pill { background: rgba(0, 0, 0, .05); }
      #mp-root[data-theme="light"] .eq-readout-pill b { color: #1d1d1f; }
      #mp-root[data-theme="light"] .in { background: #fff; color: #111; box-shadow: 0 1px 4px rgba(0, 0, 0, .07); }
      #mp-root[data-theme="light"] .nav-tab { color: #333; }
      #mp-root[data-theme="light"] .nav-tab.is-active { color: #111; }
      #mp-root[data-theme="light"] .dock-orb { color: #111; }
      #mp-root[data-theme="light"] .player-artist { color: #444; }
      #mp-root *,
      #mp-root *::before,
      #mp-root *::after {
        box-sizing: border-box;
        margin: 0;
        -webkit-tap-highlight-color: transparent;
      }
      #mp-root button {
        font: inherit;
        color: inherit;
        background: none;
        border: 0;
        cursor: pointer;
        text-align: left;
      }
      #mp-root .ic { width: 24px; height: 24px; fill: currentColor; flex: none; }
      #mp-root #app { position: relative; height: 100%; max-width: 460px; margin: auto; overflow: hidden; --c1: #7c5cff; --c2: #18d6c4; }
      #mp-root #scroll { position: relative; z-index: 1; height: 100%; overflow-y: auto; overscroll-behavior: contain; padding: 0 20px; scrollbar-width: none; }
      #mp-root #scroll::-webkit-scrollbar { display: none; }
      #mp-root header { display: flex; justify-content: space-between; align-items: center; padding: 26px 0 14px; gap: 12px; }
      #mp-root h1 { font-size: 34px; letter-spacing: -.6px; }
      #mp-root h3 { font-size: 22px; margin: 22px 0 12px; display: flex; justify-content: space-between; align-items: baseline; }
      #mp-root h3 a,
      #mp-root h3 .ch-see { font-size: 15px; font-weight: 400; color: var(--mut); background: none; border: 0; padding: 0; }
      #mp-root .av, #spn-shell .av {
        width: 42px;
        height: 42px;
        border-radius: 50%;
        background: conic-gradient(#ff7a59, #7c5cff, #18d6c4, #ff7a59);
        overflow: hidden;
        padding: 0;
        flex: none;
        display: grid;
        place-items: center;
      }
      #mp-root .av img, #spn-shell .av img { width: 100%; height: 100%; object-fit: cover; border-radius: 50%; display: block; }
      #mp-root .cv {
        position: relative;
        overflow: hidden;
        container-type: inline-size;
        background: radial-gradient(circle at 25% 15%, #fff6, transparent 45%), linear-gradient(145deg, var(--a, #7c5cff), var(--b, #18d6c4));
      }
      #mp-root .cv::after {
        content: attr(data-l);
        position: absolute;
        inset: 0;
        display: grid;
        place-items: center;
        font: italic 800 55cqw/1 Georgia, serif;
        color: #fff4;
      }
      #mp-root .cv.has-art::after { content: none; }
      .cv { position: relative; overflow: hidden; }
      .cv img.cv-img {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        object-fit: cover;
        object-position: center;
        display: block;
        border-radius: inherit;
      }
      #mp-root .hs {
        display: flex;
        gap: 14px;
        overflow-x: auto;
        scroll-snap-type: x mandatory;
        margin: 0 -20px;
        padding: 0 20px;
        scrollbar-width: none;
      }
      #mp-root .hs::-webkit-scrollbar { display: none; }
      @keyframes mpTopPickIn {
        from { opacity: 0; transform: translate3d(0, 12px, 0) scale(0.96); }
        to { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }
      }
      #mp-root .pc {
        flex: none;
        width: 76%;
        aspect-ratio: 3/4;
        border-radius: 22px;
        position: relative;
        overflow: hidden;
        scroll-snap-align: start;
        box-shadow: 0 10px 26px rgba(0, 0, 0, 0.34);
        transition: transform .22s cubic-bezier(.22, .61, .36, 1), box-shadow .22s ease;
        animation: mpTopPickIn .38s cubic-bezier(.22, .61, .36, 1) both;
      }
      #mp-root .pc:nth-child(2) { animation-delay: 45ms; }
      #mp-root .pc:nth-child(3) { animation-delay: 90ms; }
      #mp-root .pc:nth-child(4) { animation-delay: 135ms; }
      #mp-root .pc:active { transform: scale(.965); box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3); }
      #mp-root .pc .cv { position: absolute; inset: 0; }
      #mp-root .pc p { position: absolute; left: 18px; right: 18px; bottom: 16px; z-index: 2; color: #fff; }
      #mp-root .pc small { opacity: .82; display: block; font-size: 15px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      #mp-root .pc b { font-size: 19px; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      #mp-root .pc::before { content: ""; position: absolute; inset: 48% 0 0; background: linear-gradient(transparent, #000b); z-index: 1; }
      #mp-root .st { background: linear-gradient(135deg, #f08a4b, #e8435a 55%, #ee6aa5); }
      #mp-root .st::after { content: ""; position: absolute; inset: 0; background: conic-gradient(from 90deg at 100% 50%, #fff0 0 20%, #fff3 20% 22%, #fff0 22% 30%, #fff2 30% 32%, #fff0 32%); }
      #mp-root .row-wrap { position: relative; overflow: hidden; border-radius: 12px; }
      #mp-root .row-swipe-bg {
        position: absolute;
        inset: 0;
        display: flex;
        align-items: center;
        padding-left: 16px;
        background: linear-gradient(90deg, var(--c1), var(--ac));
        color: #fff;
        font-size: 13px;
        font-weight: 700;
        opacity: 0;
        pointer-events: none;
        border-radius: 12px;
        transition: opacity .15s;
      }
      #mp-root .row-wrap.swiping .row-swipe-bg { opacity: 1; }
      #mp-root .row-wrap.swiping .row { transition: none; background: var(--bg); }
      #mp-root .row {
        display: flex;
        align-items: center;
        gap: 14px;
        width: 100%;
        padding: 6px 0;
        border-radius: 12px;
        position: relative;
        z-index: 1;
        cursor: pointer;
        transition: transform .22s cubic-bezier(.22, 1.12, .36, 1), background .18s ease;
      }
      #mp-root .row:active { transform: scale(.975); }
      #mp-root .row .cv { width: 56px; height: 56px; border-radius: 10px; flex: none; }
      #mp-root .row .row-meta { flex: 1; min-width: 0; }
      #mp-root .row b,
      #mp-root .row small { display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      #mp-root .row small { color: var(--mut); }
      #mp-root .row.on b { color: var(--ac); }
      #mp-root .row-dots {
        flex: none;
        width: 36px;
        height: 36px;
        border-radius: 50%;
        display: grid;
        place-items: center;
        color: var(--mut);
      }
      #mp-root .row-dots:active { background: var(--card); }
      #mp-root .sq > * { flex: none; width: 44%; scroll-snap-align: start; }
      #mp-root .sq .cv,
      #mp-root .md { width: 100%; aspect-ratio: 1; border-radius: 20px; display: block; }
      #mp-root .sq p { margin-top: 8px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      #mp-root .sq small { color: var(--mut); font-weight: 400; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      #mp-root .md { display: grid; place-items: center; background: var(--a); transition: transform .25s; }
      #mp-root .md:active { transform: scale(.96); }
      #mp-root .md svg { width: 58%; fill: none; stroke: #fff8; stroke-width: 1.6; }
      #mp-root .in, #spn-shell .in { width: 100%; padding: 12px 16px; border-radius: 14px; border: 0; background: var(--card, rgba(255,255,255,.09)); color: var(--fg, #fff); font-size: 15px; outline: 0; margin-bottom: 12px; user-select: text; }

      /* Responsive 120Hz GPU Liquid Glass Floating Bottom Dock */
      #mp-root {
        --spring: cubic-bezier(0.22, 1.12, 0.36, 1);
        --ease-out: cubic-bezier(0.25, 1, 0.5, 1);
        --orb-size: clamp(46px, 13.5vw, 54px);
        --dock-gap: 8px;
      }
      @media (max-width: 360px) {
        #mp-root { --orb-size: 46px; --dock-gap: 6px; }
      }
      #mp-root #scroll {
        position: relative;
        z-index: 1;
        height: 100%;
        overflow-y: auto;
        padding: 14px 20px calc(180px + env(safe-area-inset-bottom, 0px));
        -webkit-overflow-scrolling: touch;
        isolation: isolate;
      }
      #mp-root .liquid-dock {
        position: absolute;
        left: 50%;
        bottom: max(12px, env(safe-area-inset-bottom, 0px));
        transform: translate3d(-50%, 0, 0);
        width: calc(100% - 20px);
        max-width: 420px;
        height: 122px;
        z-index: 22;
        pointer-events: none;
        contain: layout style;
        user-select: none;
      }
      #mp-root .liquid-glass {
        background: rgba(24, 24, 29, 0.92);
        border: 1px solid rgba(255, 255, 255, 0.16);
        box-shadow:
          0 10px 26px rgba(0, 0, 0, 0.44),
          inset 0 1px 0 rgba(255, 255, 255, 0.22);
      }
      #mp-root[data-theme="light"] .liquid-glass {
        background: rgba(255, 255, 255, 0.64);
        border-color: rgba(255, 255, 255, 0.78);
        box-shadow: 0 10px 26px rgba(0, 0, 0, 0.14), inset 0 1px 0 rgba(255, 255, 255, 0.9);
      }
      #mp-root[data-theme="light"] .dock-player {
        background: rgba(255, 255, 255, 0.8);
        color: #111;
        border-color: rgba(0, 0, 0, 0.08);
      }
      #mp-root[data-theme="light"] .player-title { color: #111; }
      #mp-root[data-theme="light"] .player-artist,
      #mp-root[data-theme="light"] .nav-tab { color: rgba(17, 17, 17, 0.72); text-shadow: none; }
      #mp-root[data-theme="light"] .nav-tab.is-active,
      #mp-root[data-theme="light"] .nav-tab.on,
      #mp-root[data-theme="light"] .dock-orb,
      #mp-root[data-theme="light"] .player-btn { color: #111; }
      #mp-root[data-theme="light"] .nav-indicator { background: rgba(0, 0, 0, 0.08); border-color: rgba(0, 0, 0, 0.12); }

      #mp-root .dock-player {
        position: absolute;
        left: 0;
        right: 0;
        bottom: 68px;
        height: 54px;
        z-index: 15;
        border-radius: 16px;
        padding: 0 10px 0 8px;
        display: flex;
        align-items: center;
        gap: 10px;
        pointer-events: auto;
        contain: layout style;
        will-change: transform, left, right, border-radius;
        background: rgba(24, 24, 29, 0.93);
        border: 1px solid rgba(255, 255, 255, 0.15);
        box-shadow: 0 8px 22px rgba(0, 0, 0, 0.46), inset 0 1px 0 rgba(255, 255, 255, 0.16);
        transform: translate3d(0, 0, 0);
        transition:
          left 0.44s var(--spring),
          right 0.44s var(--spring),
          transform 0.44s var(--spring),
          border-radius 0.38s var(--ease-out),
          background 0.3s ease;
      }
      #mp-root .liquid-dock.is-morphed .dock-player {
        left: calc(var(--orb-size) + var(--dock-gap));
        right: calc(var(--orb-size) + var(--dock-gap));
        transform: translate3d(0, 68px, 0);
        border-radius: 999px;
        background: rgba(28, 28, 32, 0.68);
      }
      #mp-root .dock-player .cv {
        width: 38px;
        height: 38px;
        border-radius: 8px;
        flex: none;
        transition: border-radius 0.36s var(--ease-out);
      }
      #mp-root .liquid-dock.is-morphed .dock-player .cv { border-radius: 50%; }
      #mp-root .player-meta {
        flex: 1;
        min-width: 0;
        overflow: hidden;
        text-align: left;
        -webkit-mask-image: linear-gradient(90deg, #000 84%, transparent 100%);
        mask-image: linear-gradient(90deg, #000 84%, transparent 100%);
      }
      #mp-root .player-title {
        display: block;
        font-size: 13px;
        font-weight: 600;
        color: #fff;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        line-height: 1.25;
      }
      #mp-root .player-artist {
        display: block;
        font-size: 11.5px;
        color: rgba(255, 255, 255, 0.64);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        line-height: 1.25;
      }
      #mp-root .player-controls { display: flex; align-items: center; gap: 4px; flex: none; }
      #mp-root .player-btn {
        width: 32px;
        height: 32px;
        border-radius: 50%;
        display: grid;
        place-items: center;
        color: #fff;
        padding: 0;
        transition: transform 0.2s var(--spring), width 0.3s var(--ease-out), opacity 0.22s ease;
      }
      #mp-root .player-btn .ic { width: 19px; height: 19px; }
      #mp-root .player-btn:active { transform: scale(0.86); }
      #mp-root .liquid-dock.is-morphed .btn-next { width: 0; opacity: 0; overflow: hidden; pointer-events: none; }

      #mp-root .dock-nav-pill {
        position: absolute;
        left: 0;
        right: 0;
        bottom: 0;
        height: 60px;
        z-index: 15;
        border-radius: 999px;
        padding: 4px;
        display: grid;
        grid-template-columns: repeat(5, 1fr);
        align-items: center;
        pointer-events: auto;
        contain: layout style;
        will-change: transform, opacity;
        transform-origin: center bottom;
        transition: opacity 0.24s ease, transform 0.42s var(--spring);
      }
      #mp-root .liquid-dock.is-morphed .dock-nav-pill {
        opacity: 0;
        transform: translate3d(0, 6px, 0) scale(0.88, 0.85);
        pointer-events: none;
      }
      #mp-root .nav-indicator {
        position: absolute;
        top: 4px;
        left: 4px;
        width: calc((100% - 8px) / 5);
        height: calc(100% - 8px);
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.16);
        border: 1px solid rgba(255, 255, 255, 0.24);
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.38);
        transform: translate3d(0, 0, 0);
        will-change: transform;
        transition: transform 0.42s var(--spring);
        pointer-events: none;
      }
      #mp-root .nav-tab {
        position: relative;
        z-index: 1;
        height: 100%;
        color: rgba(255, 255, 255, 0.78);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 3px;
        padding: 0;
        transition: color 0.18s ease, transform 0.18s var(--spring);
      }
      #mp-root .nav-tab:active { transform: scale(0.9); }
      #mp-root .nav-tab.is-active,
      #mp-root .nav-tab.on { color: #fff; }
      #mp-root .nav-tab svg { width: 20px; height: 20px; filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.35)); }
      #mp-root .nav-tab span { font-size: 10px; font-weight: 500; letter-spacing: 0.01em; text-shadow: 0 1px 2px rgba(0, 0, 0, 0.45); }

      #mp-root .dock-orb {
        position: absolute;
        bottom: 0;
        width: var(--orb-size);
        height: var(--orb-size);
        z-index: 15;
        border-radius: 50%;
        display: grid;
        place-items: center;
        color: #fff;
        padding: 0;
        opacity: 0;
        pointer-events: none;
        will-change: transform, opacity;
        transform: scale(0.65);
        transition: opacity 0.26s ease, transform 0.44s var(--spring);
      }
      #mp-root .dock-orb-left { left: 0; }
      #mp-root .dock-orb-right { right: 0; }
      #mp-root .dock-orb svg { width: 21px; height: 21px; filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.35)); }
      #mp-root .liquid-dock.is-morphed .dock-orb { opacity: 1; pointer-events: auto; transform: scale(1); }
      #mp-root .liquid-dock.is-morphed .dock-orb:active { transform: scale(0.88); }
      #mp-root .ib { width: 44px; height: 44px; border-radius: 50%; display: grid; place-items: center; flex: none; transition: transform .2s, background .3s; }
      #mp-root .ib:active { transform: scale(.85); }

      #mp-root .pp { position: relative; width: 28px; height: 28px; display: grid; place-items: center; }
      #mp-root .pp svg { width: 24px; height: 24px; display: block; fill: currentColor; transition: transform .18s cubic-bezier(.22, .61, .36, 1); }
      #mp-root .pp.play svg { transform: translateX(1px); }

      #mp-root .full {
        position: absolute;
        inset: 0;
        z-index: 25;
        display: flex;
        flex-direction: column;
        padding: 10px 22px 18px;
        color: #fff;
        --mut: #fffa;
        --card: #ffffff26;
        background: #101014;
        opacity: 0;
        visibility: hidden;
        transition: opacity .22s ease, visibility 0s .22s;
        overflow: hidden;
        isolation: isolate;
      }
      #mp-root .full > *:not(.f-blur-bg):not(.glow):not(.scrim):not(.menu) {
        position: relative;
        z-index: 1;
      }
      #mp-root .full.open { opacity: 1; visibility: visible; transition: opacity .22s ease; }
      #mp-root .f-blur-bg {
        position: absolute;
        inset: 0;
        z-index: 0;
        background-size: cover;
        background-position: center;
        transform: translate3d(0, 0, 0) scale(1.18);
        backface-visibility: hidden;
        contain: layout style paint;
        will-change: opacity;
        filter: blur(42px) saturate(1.45) brightness(0.8);
        opacity: 0;
        transition: opacity .35s ease;
        pointer-events: none;
      }
      #mp-root .f-blur-bg::after {
        content: "";
        position: absolute;
        inset: 0;
        background: linear-gradient(180deg, rgba(16, 16, 20, 0.28) 0%, rgba(16, 16, 20, 0.72) 60%, #101014 100%);
      }
      #mp-root[data-player-bg="blur"] .f-blur-bg.has-img { opacity: 0.86; }
      #mp-root[data-player-bg="blur"] .glow { opacity: 0.34; }
      #mp-root .glow {
        position: absolute;
        inset: -10%;
        z-index: 0;
        background: radial-gradient(circle at 20% 15%, var(--c1), transparent 55%), radial-gradient(circle at 85% 75%, var(--c2), transparent 60%);
        opacity: .82;
        pointer-events: none;
      }
      #mp-root .grab { align-self: center; width: 44px; height: 5px; border-radius: 9px; background: #fff7; margin: 4px 0; }
      #mp-root .pf { text-align: center; font-size: 13px; color: var(--mut); margin: 6px 0 0; }
      #mp-root .hd { display: flex; align-items: center; gap: 14px; margin-top: 10px; }
      #mp-root .full #art { width: 62px; height: 62px; border-radius: 12px; flex: none; box-shadow: 0 12px 30px #0005; }
      #mp-root .full[data-m="art"] .hd { flex-direction: column; align-items: stretch; gap: 20px; }
      #mp-root .full[data-m="art"] #art { width: min(100%, 42vh); height: auto; aspect-ratio: 1; margin: 8px auto 0; border-radius: 18px; }
      #mp-root .full:not([data-m="art"]) .pf,
      #mp-root .full:not([data-m="art"]) .cl { display: none; }
      #mp-root .tx { flex: 1; min-width: 0; display: flex; align-items: center; gap: 8px; position: relative; }
      #mp-root .tx > div { flex: 1; min-width: 0; }
      #mp-root .tx h2 { font-size: 21px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      #mp-root .tx p { color: var(--mut); font-size: 18px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      #mp-root .rb { width: 42px; height: 42px; border-radius: 50%; background: var(--card); display: grid; place-items: center; flex: none; transition: transform .2s; }
      #mp-root .rb:active { transform: scale(.88); }
      #mp-root .rb.on svg { fill: #fff; }
      #mp-root .mid { flex: 1; min-height: 0; position: relative; margin-top: 6px; opacity: 0; transform: translateY(24px); transition: opacity .5s .1s, transform .5s .1s, margin-bottom .6s cubic-bezier(.2, .9, .2, 1); }
      #mp-root .full.open .mid,
      #mp-root .full.open .foot { opacity: 1; transform: none; }
      #mp-root .cl { position: absolute; left: 0; right: 0; bottom: 6px; font-size: 21px; font-weight: 700; color: var(--mut); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      #mp-root .cl::after { content: " ›"; }
      #mp-root .pane { position: absolute; inset: 0; opacity: 0; pointer-events: none; transition: opacity .4s; }
      #mp-root .full[data-m="lyr"] .lyr,
      #mp-root .full[data-m="q"] .q { opacity: 1; pointer-events: auto; }
      #mp-root .lyr { overflow-y: auto; padding: 36% 0 40%; scrollbar-width: none; mask-image: linear-gradient(transparent, #000 14%, #000 82%, transparent); -webkit-mask-image: linear-gradient(transparent, #000 14%, #000 82%, transparent); }
      #mp-root .lyr::-webkit-scrollbar { display: none; }
      #mp-root .ln { display: block; width: 100%; font-size: 27px; font-weight: 800; line-height: 1.18; letter-spacing: -.4px; padding: 12px 0; opacity: .34; transform: scale(.94); transform-origin: left; transition: opacity .32s, transform .38s cubic-bezier(.2, .9, .2, 1); }
      #mp-root [data-lyr-size="sm"] .ln { font-size: 21px; padding: 9px 0; }
      #mp-root [data-lyr-size="lg"] .ln { font-size: 33px; line-height: 1.15; padding: 14px 0; }
      #mp-root .ln.cur { opacity: 1; filter: none; transform: none; }
      #mp-root .ln.past { opacity: .45; }
      #mp-root .ln.plain { opacity: .75; filter: none; transform: none; }
      #mp-root .ln span { opacity: .5; transition: opacity .25s; }
      #mp-root .ln.cur span.on,
      #mp-root .ln.past span,
      #mp-root .ln.plain span { opacity: 1; }
      #mp-root .cr { display: inline-block; margin-top: 16px; font-size: 13px; text-decoration: underline; color: var(--mut); }
      .mp-lyr-bar { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 14px; margin-bottom: 10px; }
      .mp-lyr-pill { padding: 6px 11px; border-radius: 99px; background: rgba(255, 255, 255, .12); color: #fff; font-size: 12px; font-weight: 600; border: 1px solid rgba(255, 255, 255, .14); cursor: pointer; }
      .mp-lyr-pill.on { background: #1ed760; color: #000; border-color: #1ed760; }
      #mp-root .ch-lyr-empty { padding: 48px 8px; text-align: center; font-size: 16px; }
      #mp-root .q { overflow-y: auto; scrollbar-width: none; padding-bottom: 16px; }
      #mp-root .q::-webkit-scrollbar { display: none; }
      #mp-root .q .row small { color: var(--mut); }
      #mp-root .qh { display: flex; gap: 8px; margin-bottom: 14px; flex-wrap: wrap; }
      #mp-root .qh button { padding: 8px 16px; border-radius: 99px; background: var(--card); font-size: 14px; font-weight: 600; }
      #mp-root .qh .on { background: #fff; color: #111; }
      #mp-root .ib { transition: transform .2s cubic-bezier(.22, 1.12, .36, 1), background .18s ease, color .18s ease, opacity .18s ease; }
      #mp-root .ib:active { transform: scale(.9); }
      #mp-root .foot { opacity: 0; transform: translateY(30px); transition: opacity .42s .1s cubic-bezier(.22, 1, .36, 1), transform .42s .1s cubic-bezier(.22, 1.12, .36, 1); }
      #mp-root .bar { height: 7px; border-radius: 9px; background: var(--card); overflow: visible; cursor: pointer; touch-action: none; transition: transform .2s cubic-bezier(.22, 1.12, .36, 1); position: relative; }
      #mp-root .bar::before { content: ""; position: absolute; left: 0; right: 0; top: -13px; bottom: -13px; }
      #mp-root .bar.hot { transform: scaleY(1.7); }
      #mp-root .fill { position: absolute; inset: 0; background: #fffe; transform-origin: left; transform: scaleX(0); border-radius: 9px; }
      #mp-root .tm { display: flex; justify-content: space-between; font-size: 13px; color: var(--mut); margin-top: 7px; font-variant-numeric: tabular-nums; }
      #mp-root .ctl { display: flex; justify-content: space-around; align-items: center; margin: 14px 0 18px; }
      #mp-root .ctl .ib { width: 72px; height: 72px; }
      #mp-root .ctl .ic { width: 42px; height: 42px; }
      #mp-root .ctl .pp { width: 46px; height: 46px; }
      #mp-root .ctl .pp svg { width: 38px; height: 38px; }
      #mp-root .vr { display: flex; align-items: center; gap: 12px; margin: 6px 0 14px; }
      #mp-root .vr .ic { width: 20px; height: 20px; opacity: .7; }
      #mp-root .vr .bar { flex: 1; }
      #mp-root .bt { display: flex; justify-content: space-around; }
      #mp-root .bt .ib.on { background: #fff; color: #111; }
      #mp-root .dev { text-align: center; font-size: 13px; color: var(--mut); margin-top: 6px; }
      #mp-root .toast { position: absolute; left: 50%; bottom: 110px; transform: translate(-50%, 20px); background: rgba(28, 28, 32, 0.94); color: #fff; padding: 10px 16px; border-radius: 99px; font-size: 14px; opacity: 0; transition: .35s; z-index: 40; pointer-events: none; max-width: 90%; display: flex; align-items: center; gap: 10px; border: 1px solid rgba(255,255,255,0.12); box-shadow: 0 10px 26px rgba(0,0,0,0.45); }
      #mp-root .toast.s { opacity: 1; transform: translate(-50%, 0); }
      #mp-root .toast.s.has-action { pointer-events: auto; }
      #mp-root .toast-msg { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0; }
      #mp-root .toast-act { background: #1ed760; color: #000; border: 0; border-radius: 99px; padding: 5px 12px; font-size: 12.5px; font-weight: 800; flex: none; cursor: pointer; pointer-events: auto; }

      #mp-root .so { fill: none; stroke: currentColor; stroke-width: 1.9; stroke-linecap: round; stroke-linejoin: round; }
      #mp-root #star svg { fill: none; }
      #mp-root #star.on svg { fill: #fff; animation: mp-pop .45s; }
      @keyframes mp-pop { 40% { transform: scale(1.35); } }
      #mp-root #more .sh { display: none; }
      #mp-root .fs #more .d { display: none; }
      #mp-root .fs #more .sh { display: block; }
      #mp-root .full.fs .mid { margin-bottom: calc(-1 * var(--fh, 0px)); }
      #mp-root .full.fs .foot { opacity: 0; transform: translateY(70px); pointer-events: none; transition-delay: 0s; }
      #mp-root .full.fs .ln { opacity: .42; }
      #mp-root .full.fs .ln.cur { opacity: 1; }

      #mp-root .scrim { position: absolute; inset: 0; z-index: 20; background: #0006; opacity: 0; pointer-events: none; transition: opacity .25s; }
      #mp-root .menu-o .scrim { opacity: 1; pointer-events: auto; }
      #mp-root .menu {
        position: absolute;
        z-index: 21;
        right: 14px;
        top: 8%;
        width: min(310px, 82%);
        max-height: 86%;
        overflow-y: auto;
        border-radius: 28px;
        padding: 8px 6px;
        background: rgba(24, 24, 30, 0.96);
        border: 1px solid rgba(255, 255, 255, 0.14);
        box-shadow: 0 22px 54px rgba(0, 0, 0, 0.65);
        transform-origin: 100% 0;
        transform: scale(.86);
        opacity: 0;
        pointer-events: none;
        will-change: transform, opacity;
        contain: layout style;
        transition: transform .22s cubic-bezier(.2, .9, .2, 1), opacity .18s ease;
        scrollbar-width: none;
      }
      #mp-root .menu::-webkit-scrollbar { display: none; }
      #mp-root .menu-o .menu { transform: none; opacity: 1; pointer-events: auto; }
      #mp-root .mt3 { display: flex; padding: 14px 4px 10px; }
      #mp-root .mt3 button { display: flex; flex-direction: column; align-items: center; gap: 8px; font-size: 15px; flex: 1; }
      #mp-root .mt3 .ic { width: 28px; height: 28px; }
      #mp-root .mt3 .on svg { fill: #fff; }
      #mp-root .mh { height: 1px; background: #fff3; margin: 4px 14px; }
      #mp-root .mi { display: flex; align-items: center; gap: 16px; width: 100%; padding: 13px 16px; border-radius: 16px; font-size: 18px; }
      #mp-root .mi:active { background: #fff2; }
      #mp-root .mi small { display: block; font-size: 13px; color: var(--mut); }
      #mp-root .mi .ic { width: 24px; height: 24px; }

      /* Clean Chordly helper modals (Settings, Equalizer, Playlist picker, Track options — shared identically across #mp-root & #spn-shell) */
      #mp-root .ch-banner, #spn-shell .ch-banner {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding: 12px 14px;
        border-radius: 18px;
        background: var(--card);
        margin-bottom: 10px;
      }
      #mp-root .ch-btn, #spn-shell .ch-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        padding: 12px 18px;
        border-radius: 99px;
        background: var(--ac);
        color: #fff;
        font-weight: 700;
        font-size: 15px;
        text-align: center;
      }
      #mp-root .ch-btn.sec, #spn-shell .ch-btn.sec { background: var(--card); color: var(--fg); }
      #mp-root .ch-btn.danger, #spn-shell .ch-btn.danger { background: rgba(250, 45, 72, .16); color: var(--ac); }
      #mp-root .ch-modal {
        position: absolute;
        inset: 0;
        z-index: 30;
        background: rgba(0, 0, 0, .72);
        display: flex;
        align-items: flex-end;
        justify-content: center;
        padding: 12px;
        opacity: 0;
        pointer-events: none;
        transition: opacity .2s ease;
      }
      #mp-root .ch-modal.open { opacity: 1; pointer-events: auto; }
      #mp-root .ch-modal-card {
        width: 100%;
        max-height: 82%;
        overflow-y: auto;
        border-radius: 24px;
        padding: 18px;
        background: #1a1a1f;
        color: var(--fg);
        border: 1px solid rgba(255, 255, 255, 0.12);
        box-shadow: 0 24px 56px #0009;
        transform: translateY(18px);
        transition: transform .24s cubic-bezier(.2, .9, .2, 1);
      }
      #mp-root .ch-modal.open .ch-modal-card { transform: none; }
      #mp-root .ch-mh { display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; }
      #mp-root .ch-mh h2 { font-size: 20px; font-weight: 700; }
      #mp-root .ch-grp, #spn-shell .ch-grp { border-radius: 18px; background: var(--card); overflow: hidden; margin-bottom: 12px; }
      #mp-root .ch-li, #spn-shell .ch-li {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        width: 100%;
        padding: 13px 16px;
        border-bottom: 1px solid #8882;
        font-size: 15.5px;
        text-align: left;
      }
      #mp-root .ch-li:last-child, #spn-shell .ch-li:last-child { border-bottom: 0; }
      #mp-root .ch-li small, #spn-shell .ch-li small { color: var(--mut); display: block; font-size: 13px; }
      #mp-root .ch-seg, #spn-shell .ch-seg { display: flex; gap: 4px; padding: 4px; border-radius: 14px; background: var(--card); margin-bottom: 12px; }
      #mp-root .ch-seg button, #spn-shell .ch-seg button { flex: 1; text-align: center; padding: 9px 6px; border-radius: 10px; font-size: 13px; font-weight: 600; color: var(--mut); }
      #mp-root .ch-seg button.on, #spn-shell .ch-seg button.on { background: var(--ac); color: #fff; }
      /* Minimalist Equalizer & Audio FX UI */
      .eq-sec-lbl { font-size: 12px; font-weight: 600; color: var(--mut, #a1a1aa); margin: 14px 2px 8px; display: flex; align-items: center; justify-content: space-between; }
      .eq-spatial-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; margin-bottom: 12px; }
      .eq-spatial-card { position: relative; padding: 13px 8px; border-radius: 14px; background: rgba(255,255,255,.05); border: 1px solid rgba(255,255,255,.08); display: flex; flex-direction: column; align-items: center; text-align: center; gap: 3px; transition: background .15s ease, border-color .15s ease, transform .12s ease; }
      .eq-spatial-card:active { transform: scale(0.97); }
      .eq-spatial-card.on { border-color: rgba(255,255,255,.85); background: rgba(255,255,255,.13); }
      .eq-spatial-card b { font-size: 13.5px; font-weight: 700; line-height: 1.2; color: var(--fg, #fff); }
      .eq-spatial-card small { font-size: 11px; color: var(--mut, #a1a1aa); line-height: 1.25; }
      .eq-preset-grid { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 12px; }
      .eq-preset-chip { padding: 7px 13px; border-radius: 99px; background: rgba(255,255,255,.06); border: 1px solid rgba(255,255,255,.09); color: var(--fg, #fff); font-size: 12.5px; font-weight: 600; transition: background .15s, color .15s; }
      .eq-preset-chip.on { background: #ffffff; color: #111111; border-color: #ffffff; }
      .eq-tabs { display: grid; grid-template-columns: 1fr 1fr; gap: 4px; padding: 4px; border-radius: 12px; background: rgba(255,255,255,.06); margin-bottom: 14px; }
      .eq-tab { height: 34px; border-radius: 9px; font-size: 13px; font-weight: 600; color: var(--mut, #a1a1aa); transition: background .15s ease, color .15s ease; }
      .eq-tab.on { background: rgba(255,255,255,.16); color: #ffffff; }
      .eq-curve-box { position: relative; border-radius: 14px; background: rgba(255,255,255,.04); border: 1px solid rgba(255,255,255,.08); padding: 12px 10px 10px; margin-bottom: 12px; touch-action: none; user-select: none; }
      .eq-svg { width: 100%; height: 186px; display: block; overflow: visible; touch-action: none; cursor: ns-resize; }
      .eq-readout-row { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 6px; margin-top: 8px; }
      .eq-readout-pill { display: flex; flex-direction: column; align-items: center; padding: 6px 4px; border-radius: 8px; background: rgba(255,255,255,.05); }
      .eq-readout-pill b { font-size: 11.5px; font-weight: 700; color: #ffffff; font-variant-numeric: tabular-nums; }
      .eq-readout-pill span { font-size: 10.5px; font-weight: 500; color: var(--mut, #a1a1aa); margin-top: 2px; }
      /* Full Settings Page with Dropdown Accordions, Sliding Toggles, Accent Swatches & Blurry Cover Option */
      #mp-root .st-page, #spn-shell .st-page { padding: 6px 0 156px; }
      #mp-root .st-hdr, #spn-shell .st-hdr { display: flex; align-items: center; gap: 14px; margin-bottom: 20px; }
      #mp-root .st-back, #spn-shell .st-back { width: 42px; height: 42px; border-radius: 50%; background: var(--card, rgba(255,255,255,.1)); display: grid; place-items: center; flex: none; color: inherit; }
      #mp-root .st-acc, #spn-shell .st-acc { border-radius: 22px; background: var(--card, rgba(255,255,255,.08)); margin-bottom: 16px; overflow: hidden; border: 1px solid rgba(255,255,255,.09); }
      #mp-root .st-acc-hd, #spn-shell .st-acc-hd { display: flex; align-items: center; justify-content: space-between; gap: 14px; width: 100%; padding: 18px 20px; text-align: left; color: inherit; min-height: 68px; }
      #mp-root .st-acc-hd > div, #spn-shell .st-acc-hd > div { min-width: 0; flex: 1; }
      #mp-root .st-acc-hd b, #spn-shell .st-acc-hd b { display: block; font-size: 16.5px; font-weight: 700; line-height: 1.3; }
      #mp-root .st-acc-hd small, #spn-shell .st-acc-hd small { display: block; font-size: 13px; color: var(--mut, #b3b3b3); margin-top: 4px; line-height: 1.35; }
      #mp-root .st-acc-chev, #spn-shell .st-acc-chev { width: 22px; height: 22px; display: grid; place-items: center; transition: transform .22s ease; color: var(--mut, #b3b3b3); flex: none; }
      #mp-root .st-acc.open .st-acc-chev, #spn-shell .st-acc.open .st-acc-chev { transform: rotate(180deg); color: var(--ac, #fa2d48); }
      #mp-root .st-acc-body, #spn-shell .st-acc-body { display: none; padding: 6px 18px 18px; border-top: 1px solid rgba(255,255,255,.08); }
      #mp-root .st-acc.open .st-acc-body, #spn-shell .st-acc.open .st-acc-body { display: block; }
      #mp-root .st-row, #spn-shell .st-row { display: flex; align-items: center; justify-content: space-between; gap: 16px; width: 100%; padding: 15px 4px; min-height: 60px; border-bottom: 1px solid rgba(255,255,255,.08); text-align: left; color: inherit; }
      #mp-root .st-row:last-child, #spn-shell .st-row:last-child { border-bottom: 0; }
      #mp-root .st-row > div, #spn-shell .st-row > div { min-width: 0; flex: 1; }
      #mp-root .st-row b, #spn-shell .st-row b { display: block; font-size: 15.5px; font-weight: 600; line-height: 1.3; }
      #mp-root .st-row small, #spn-shell .st-row small { display: block; font-size: 13px; color: var(--mut, #b3b3b3); margin-top: 4px; line-height: 1.38; }
      #mp-root .mp-tg, #spn-shell .mp-tg { width: 50px; height: 28px; border-radius: 99px; background: rgba(140,140,150,.38); position: relative; transition: background .2s ease; flex: none; }
      #mp-root .mp-tg::after, #spn-shell .mp-tg::after { content: ""; position: absolute; top: 3px; left: 3px; width: 22px; height: 22px; border-radius: 50%; background: #fff; box-shadow: 0 2px 5px rgba(0,0,0,.3); transition: transform .2s ease; }
      #mp-root .mp-tg.on, #spn-shell .mp-tg.on { background: var(--ac, #fa2d48); }
      #mp-root .mp-tg.on::after, #spn-shell .mp-tg.on::after { transform: translateX(22px); }
      #mp-root .st-swatches, #spn-shell .st-swatches { display: flex; flex-wrap: wrap; gap: 12px; padding: 10px 0 8px; }
      #mp-root .st-swatch, #spn-shell .st-swatch { width: 36px; height: 36px; border-radius: 50%; border: 2px solid rgba(255,255,255,.22); position: relative; cursor: pointer; flex: none; transition: transform .15s; }
      #mp-root .st-swatch.on, #spn-shell .st-swatch.on { border-color: #fff; box-shadow: 0 0 0 2.5px var(--ac, #fa2d48); transform: scale(1.08); }
      /* Alexa-style Voice Assistant Translucent Overlay */
      #mp-voice-overlay {
        position: fixed;
        inset: 0;
        z-index: 2147483000;
        display: none;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 28px;
        background: rgba(10, 12, 18, 0.92);
        color: #fff;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        text-align: center;
        opacity: 0;
        transition: opacity .22s ease;
      }
      #mp-voice-overlay.on { display: flex; opacity: 1; }
      .mp-vo-orb-wrap { position: relative; width: 138px; height: 138px; display: grid; place-items: center; margin-bottom: 22px; }
      .mp-vo-ring {
        position: absolute;
        inset: 0;
        border-radius: 50%;
        border: 2px solid var(--ac, #fa2d48);
        opacity: .55;
        animation: mp-vo-pulse 1.5s ease-out infinite;
      }
      .mp-vo-ring.r2 { animation-delay: .55s; }
      .mp-vo-logo {
        width: 84px;
        height: 84px;
        border-radius: 50%;
        background: radial-gradient(circle at 30% 30%, color-mix(in srgb, var(--ac, #fa2d48) 80%, #fff), var(--ac, #fa2d48));
        display: grid;
        place-items: center;
        box-shadow: 0 0 38px color-mix(in srgb, var(--ac, #fa2d48) 65%, transparent);
        overflow: hidden;
        animation: mp-vo-breathe 1.8s ease-in-out infinite;
      }
      .mp-vo-logo img { width: 54px; height: 54px; border-radius: 14px; object-fit: cover; display: block; }
      .mp-vo-bars { display: flex; align-items: center; justify-content: center; gap: 6px; height: 32px; margin: 10px 0 14px; }
      .mp-vo-bars i { width: 4px; height: 28px; border-radius: 99px; background: var(--ac, #fa2d48); transform-origin: center; transform: scaleY(0.18); transition: transform 65ms linear; display: block; }
      .mp-vo-heard { font-size: 20px; font-weight: 700; min-height: 28px; max-width: 90%; margin-bottom: 12px; text-shadow: 0 2px 14px rgba(0,0,0,.6); }
      .mp-vo-hints { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; max-width: 340px; }
      .mp-vo-hints span { font-size: 12px; font-weight: 600; padding: 6px 11px; border-radius: 99px; background: rgba(255,255,255,.12); border: 1px solid rgba(255,255,255,.18); }
      @keyframes mp-vo-pulse { 0% { transform: scale(.68); opacity: .75; } 100% { transform: scale(1.42); opacity: 0; } }
      @keyframes mp-vo-breathe { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.07); } }
      .vd-step { display: flex; align-items: center; gap: 10px; padding: 10px 12px; border-radius: 12px; background: rgba(255,255,255,.06); margin-bottom: 8px; border: 1px solid rgba(255,255,255,.08); }
      .vd-step.ok { background: rgba(29, 185, 84, 0.16); border-color: rgba(29, 185, 84, 0.55); }
      .vd-dot { width: 22px; height: 22px; border-radius: 50%; background: rgba(255,255,255,.15); display: grid; place-items: center; font-size: 12px; font-weight: 800; flex: none; }
      .vd-step.ok .vd-dot { background: #1db954; color: #000; }
      #mp-root.rm *,
      #mp-root.rm *::before,
      #mp-root.rm *::after {
        transition-duration: .01s !important;
        animation: none !important;
      }

      /* ================== SHARED QUEUE 3-LINE DRAG, SLIDER & ARTIST PAGE ================== */
      .ch-range {
        width: 100%;
        accent-color: var(--ac, #1ed760);
        height: 6px;
        cursor: pointer;
      }
      .q-drag-list {
        position: relative;
      }
      .q-drag-row {
        display: flex;
        align-items: center;
        gap: 12px;
        width: 100%;
        padding: 10px 8px;
        margin-bottom: 4px;
        border-radius: 12px;
        background: transparent;
        user-select: none;
        position: relative;
        will-change: transform, opacity;
        transition: background .18s ease, transform .26s cubic-bezier(0.22, 1, 0.36, 1), opacity .22s ease, box-shadow .18s ease;
      }
      .q-drag-row.q-entering {
        opacity: 0;
        transform: translate3d(0, 14px, 0);
        transition: none;
      }
      .q-drag-row.q-now-enter {
        background: transparent;
        box-shadow: none;
      }
      .q-drag-row.q-exiting-prep {
        pointer-events: none;
        overflow: hidden;
      }
      .q-drag-row.q-exiting {
        pointer-events: none;
        overflow: hidden;
        max-height: 0 !important;
        padding-top: 0 !important;
        padding-bottom: 0 !important;
        margin-top: 0 !important;
        margin-bottom: 0 !important;
        opacity: 0 !important;
        transform: translate3d(-92%, 0, 0) scale(0.94) !important;
        transition: transform 270ms cubic-bezier(0.22, 1, 0.36, 1), opacity 210ms ease, max-height 270ms cubic-bezier(0.22, 1, 0.36, 1), padding 270ms ease, margin 270ms ease !important;
      }
      .q-drag-row.dragging {
        background: rgba(255, 255, 255, 0.14);
        box-shadow: 0 12px 28px rgba(0, 0, 0, 0.48);
        transition: none;
        z-index: 6;
      }
      .q-drag-main {
        flex: 1;
        min-width: 0;
        display: flex;
        align-items: center;
        gap: 12px;
        text-align: left;
        cursor: pointer;
      }
      .q-drag-main .cv,
      .q-drag-main .spn-c {
        width: 48px;
        height: 48px;
        border-radius: 6px;
        flex: none;
        overflow: hidden;
      }
      .q-drag-meta {
        flex: 1;
        min-width: 0;
      }
      .q-drag-meta b,
      .q-drag-meta small {
        display: block;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .q-drag-meta b { font-size: 15px; font-weight: 600; }
      .q-drag-row.on .q-drag-meta b,
      .q-drag-row.cur .q-drag-meta b { color: var(--ac, #1ed760); }
      .q-drag-meta small { font-size: 12.5px; color: var(--mut, #b3b3b3); }
      .q-grip {
        width: 40px;
        height: 40px;
        flex: none;
        display: grid;
        place-items: center;
        color: var(--mut, #b3b3b3);
        cursor: grab;
        touch-action: none;
        border-radius: 10px;
      }
      .q-grip:active { cursor: grabbing; color: #fff; background: rgba(255, 255, 255, 0.1); }
      .q-grip svg { width: 20px; height: 20px; }
      .q-rem {
        width: 28px;
        height: 28px;
        flex: none;
        display: grid;
        place-items: center;
        border-radius: 50%;
        color: var(--mut, #b3b3b3);
        cursor: pointer;
        transition: background .15s, color .15s, transform .15s;
      }
      .q-rem:active { transform: scale(0.88); color: #fff; background: rgba(255, 255, 255, 0.14); }
      .q-rem svg { width: 14px; height: 14px; }
      .q-drag-row.cur .q-rem { visibility: hidden; pointer-events: none; }
      .q-drag-row.cur .q-grip { opacity: 0.22; pointer-events: none; }
      .ch-art-avatar {
        width: 100%;
        aspect-ratio: 1;
        border-radius: 50% !important;
        overflow: hidden;
      }
      .ch-art-hero {
        position: relative;
        margin: 0 -20px 14px;
        padding: 18px 20px 20px;
        background: linear-gradient(180deg, color-mix(in srgb, var(--pl-c1, #3b82f6) 46%, #16161a), var(--bg, #000) 100%);
        text-align: center;
      }
      .ch-art-pic {
        width: 168px;
        height: 168px;
        border-radius: 50%;
        overflow: hidden;
        margin: 8px auto 12px;
        background: #282828;
        box-shadow: 0 14px 36px rgba(0, 0, 0, 0.45);
        display: grid;
        place-items: center;
        font-size: 46px;
        font-weight: 800;
      }
      .ch-art-pic img { width: 100%; height: 100%; object-fit: cover; display: block; }
      .spn-art {
        width: 48px;
        height: 48px;
        border-radius: 8px;
        overflow: hidden;
        flex: none;
        background: #282828;
        display: grid;
        place-items: center;
        font-weight: 800;
      }
      .spn-art img { width: 100%; height: 100%; object-fit: cover; display: block; }
      .spn-green-btn {
        background: #1ed760;
        color: #000;
        border: 0;
        border-radius: 99px;
        padding: 10px 18px;
        font-weight: 700;
        font-size: 14px;
        cursor: pointer;
      }
      .spn-pill-btn {
        background: #ffffff1f;
        color: #fff;
        border: 0;
        border-radius: 99px;
        padding: 8px 14px;
        font-weight: 600;
        font-size: 13px;
        cursor: pointer;
      }

      /* Chordly New UI Playlist Hero (Image 5 Style) & Badges */
      #mp-root .ch-pl-hero {
        position: relative;
        margin: 0 -20px 14px;
        padding: 14px 20px 18px;
        background: linear-gradient(180deg, color-mix(in srgb, var(--pl-c1, var(--c1)) 46%, #181412) 0%, var(--bg) 100%);
        text-align: center;
      }
      #mp-root .ch-pl-topbar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 16px;
      }
      #mp-root .ch-pl-circle {
        width: 40px;
        height: 40px;
        border-radius: 50%;
        background: rgba(24, 24, 28, 0.72);
        border: 1px solid rgba(255, 255, 255, 0.16);
        display: grid;
        place-items: center;
        color: #fff;
      }
      #mp-root .ch-pl-pill {
        display: flex;
        align-items: center;
        gap: 4px;
        padding: 4px 8px;
        border-radius: 999px;
        background: rgba(24, 24, 28, 0.72);
        border: 1px solid rgba(255, 255, 255, 0.16);
        color: #fff;
      }
      #mp-root .ch-pl-pill button {
        width: 34px;
        height: 32px;
        display: grid;
        place-items: center;
        border-radius: 50%;
      }
      #mp-root .ch-pl-pill .ic,
      #mp-root .ch-pl-circle .ic { width: 19px; height: 19px; }
      #mp-root .ch-pl-cover {
        width: min(215px, 56vw);
        aspect-ratio: 1;
        margin: 0 auto 14px;
        border-radius: 16px;
        overflow: hidden;
        background: #222;
        box-shadow: 0 18px 40px rgba(0, 0, 0, 0.45);
      }
      #mp-root .ch-pl-cover img,
      #mp-root .ch-pl-cover .ch-pl-fallback { width: 100%; height: 100%; object-fit: cover; display: block; }
      #mp-root .ch-pl-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        grid-template-rows: 1fr 1fr;
        width: 100%;
        height: 100%;
      }
      #mp-root .ch-pl-grid img { width: 100%; height: 100%; object-fit: cover; display: block; }
      #mp-root .ch-pl-title { font-size: 22px; font-weight: 800; letter-spacing: -0.3px; margin-bottom: 4px; }
      #mp-root .ch-pl-sub1 { font-size: 15px; opacity: 0.85; font-weight: 500; }
      #mp-root .ch-pl-sub2 { font-size: 13px; color: var(--mut); margin-top: 3px; }
      #mp-root .ch-pl-desc { font-size: 13px; color: var(--mut); margin-top: 6px; padding: 0 8px; }
      #mp-root .ch-pl-btns {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 14px;
        margin-top: 16px;
      }
      #mp-root .ch-pl-act {
        width: 48px;
        height: 48px;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.14);
        border: 1px solid rgba(255, 255, 255, 0.16);
        display: grid;
        place-items: center;
      }
      #mp-root .ch-pl-act.on { background: var(--ac); color: #fff; border-color: transparent; }
      #mp-root .ch-pl-play {
        min-width: 170px;
        height: 48px;
        padding: 0 28px;
        border-radius: 999px;
        background: #ffffff;
        color: #111111;
        font-size: 16px;
        font-weight: 700;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        box-shadow: 0 8px 20px rgba(0, 0, 0, 0.25);
      }
      #mp-root[data-theme="light"] .ch-pl-play { background: #111; color: #fff; }
      #mp-root .ch-pl-play .ic { width: 18px; height: 18px; }
      #mp-root .row-dur {
        font-size: 13px;
        color: var(--mut);
        font-variant-numeric: tabular-nums;
        flex: none;
        margin-right: 2px;
      }
      .dl-dot {
        display: inline-grid;
        place-items: center;
        width: 14px;
        height: 14px;
        border-radius: 50%;
        background: #1db954;
        color: #000;
        font-size: 9px;
        font-weight: 900;
        margin-right: 5px;
        vertical-align: middle;
      }
      .ch-brand-grid { display: flex; gap: 10px; margin: 8px 0 14px; }
      .ch-brand-opt {
        flex: 1;
        padding: 10px;
        border-radius: 16px;
        background: var(--card, #ffffff14);
        border: 2px solid transparent;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 8px;
        color: inherit;
        font-size: 13px;
        font-weight: 600;
      }
      .ch-brand-opt.on { border-color: var(--ac, #fa2d48); background: color-mix(in srgb, var(--ac, #fa2d48) 14%, transparent); }
      .ch-brand-opt img { width: 52px; height: 52px; border-radius: 12px; display: block; object-fit: cover; }

      /* ================== SPOTIFY ANDROID 9.0.44.478 ENCORE NORMAL UI (#spn-shell) ================== */
      #spn-shell {
        --bg: #121212;
        --bg-base: #121212;
        --bg-elevated: #1f1f1f;
        --bg-elevated-highlight: #2a2a2a;
        --bg-elevated-press: #191919;
        --surface: #1f1f1f;
        --surface2: #2a2a2a;
        --gray-15: #282828;
        --opacity-white-10: rgba(255, 255, 255, 0.10);
        --opacity-white-15: rgba(255, 255, 255, 0.15);
        --opacity-white-07: rgba(255, 255, 255, 0.07);
        --bright-accent: #1ed760;
        --green: #1ed760;
        --ac: #1ed760;
        --announcement-blue: #4cb3ff;
        --episodes-emerald: #006450;
        --negative: #ed2c3f;
        --text: #ffffff;
        --text-base: #ffffff;
        --fg: #ffffff;
        --sub: #b3b3b3;
        --text-subdued: #b3b3b3;
        --mut: #ffffff99;
        --card: #ffffff17;
        --glass: #1c1c1ee8;
        --ease-encore-btn: cubic-bezier(0.3, 0, 0, 1);
        --ease-encore-box: cubic-bezier(0.3, 0, 0.4, 1);
        --ease-decel: cubic-bezier(0, 0, 0.2, 1);
        --ease-accel: cubic-bezier(0.4, 0, 1, 1);
        --mini-player-h: 56px;
        --mini-player-margin: 8px;
        --bottom-nav-h: 56px;
        --gesture-bar-h: env(safe-area-inset-bottom, 0px);
        --dynamic-header-color: #1f4e5f;
        --npbg: #3d2c5e;
        box-sizing: border-box;
        font-family: 'SpotifyMixUI', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        color: var(--text-base);
        background: var(--bg-base);
      }
      #spn-shell[data-amoled="1"][data-theme="dark"] { --bg: #000000; --bg-base: #000000; --surface: #141416; --bg-elevated: #141416; }
      #spn-shell[data-theme="light"] {
        --bg: #f4f4f7; --bg-base: #f4f4f7; --surface: #ffffff; --bg-elevated: #ffffff;
        --surface2: #e7e7ec; --bg-elevated-highlight: #e7e7ec; --gray-15: #e4e4e9;
        --opacity-white-10: rgba(0, 0, 0, 0.08); --opacity-white-15: rgba(0, 0, 0, 0.13); --opacity-white-07: rgba(0, 0, 0, 0.05);
        --text: #111111; --text-base: #111111; --fg: #111111; --sub: #555555; --text-subdued: #555555; --mut: rgba(0, 0, 0, 0.58);
        --card: rgba(0, 0, 0, 0.055); --glass: rgba(255, 255, 255, 0.94);
        background: #f4f4f7; color: #111111;
      }
      #spn-shell[data-theme="light"] .bottom-gradient-overlay { background: linear-gradient(180deg, rgba(244,244,247,0) 0%, rgba(244,244,247,0.88) 42%, #f4f4f7 78%); }
      #spn-shell[data-theme="light"] .nav-item.active { color: #111111; }
      #spn-shell[data-theme="light"] .account-drawer, #spn-shell[data-theme="light"] .bottom-sheet { background: #ffffff; color: #111111; }
      #spn-shell[data-theme="light"] .drawer-profile { border-color: rgba(0, 0, 0, 0.09); }
      #spn-shell[data-theme="light"] .home-header.scrolled, #spn-shell[data-theme="light"] .push-sticky-topbar { background: rgba(244, 244, 247, 0.94); color: #111111; }
      #spn-shell[data-theme="light"] .mini-player { background: #ffffff !important; color: #111111 !important; box-shadow: 0 6px 20px rgba(0,0,0,0.14); }
      #spn-shell[data-theme="light"] .mini-artist { color: #555555 !important; }
      #spn-shell[data-theme="light"] .mini-progress-track { background: rgba(0,0,0,0.14); }
      #spn-shell[data-theme="light"] .mini-progress-fill { background: var(--ac, #1ed760); }
      #spn-shell[data-theme="light"] .spn-np { background: linear-gradient(180deg, color-mix(in srgb, var(--npbg, #e2e4ea) 26%, #f4f4f7) 0%, #f4f4f7 72%) !important; color: #111111 !important; }
      #spn-shell[data-theme="light"] .spn-np .spn-times, #spn-shell[data-theme="light"] .spn-np .npv-context-label, #spn-shell[data-theme="light"] .spn-np .npv-track-artist-row { color: #555555 !important; }
      #spn-shell[data-theme="light"] .spn-np .npv-context-name { color: #111111; }
      #spn-shell[data-theme="light"] .spn-np .spn-seek { background: rgba(0,0,0,0.18); }
      #spn-shell[data-theme="light"] .spn-np .spn-seek i, #spn-shell[data-theme="light"] .spn-np .spn-seek u, #spn-shell[data-theme="light"] .npv-play-btn { background: #111111; color: #ffffff; }
      #spn-shell[data-theme="light"] .spn-lyrics .spn-ll.cur { color: #111111; }
      #spn-shell[data-theme="light"] .spn-lyrics .spn-ll { color: rgba(0,0,0,0.45); }
      #spn-shell[data-theme="light"] .spn-lyrics .spn-ll.past { color: rgba(0,0,0,0.78); }
      #spn-shell[data-theme="light"] .npv-lyrics-card, #spn-shell[data-theme="light"] .spn-lyrics { background: #e8e6f0; color: #111111; }
      #spn-shell[data-theme="light"] .lyric-line.past, #spn-shell[data-theme="light"] .lyric-line.current { color: #111111; }
      #spn-shell[data-theme="light"] .lyric-line.future { color: rgba(0,0,0,0.52); }
      #spn-shell[data-theme="light"] .spn-round { background: rgba(0,0,0,0.08); color: #111111; }
      #spn-shell[data-theme="light"] .spn-fld, #spn-shell[data-theme="light"] .in { background: #e8e8ee; color: #111111; }
      #spn-shell[data-theme="light"] .spn-modal-card { background: #ffffff; color: #111111; border-color: rgba(0,0,0,0.12); }
      #spn-shell[data-theme="light"] .st-acc { background: #ffffff; border-color: rgba(0,0,0,0.09); box-shadow: 0 2px 10px rgba(0,0,0,0.04); }
      #spn-shell[data-theme="light"] .st-acc-body, #spn-shell[data-theme="light"] .st-row { border-color: rgba(0,0,0,0.08); }
      #spn-shell[data-theme="light"] .ch-seg { background: rgba(0,0,0,0.07); }
      #spn-shell[data-theme="light"] .ch-btn.sec { background: rgba(0,0,0,0.08); color: #111111; }
      #spn-shell[data-theme="light"] .follow-pill { border-color: rgba(0,0,0,0.35); color: #111111; }
      #spn-shell[data-theme="light"] .artist-hero-overlay { background: linear-gradient(180deg, rgba(244,244,247,0.1) 0%, rgba(244,244,247,0.55) 65%, #f4f4f7 100%); }
      #spn-shell[data-theme="light"] .verified-badge-row, #spn-shell[data-theme="light"] .artist-name-xl { color: #111111; }

      #spn-shell *, #spn-shell *::before, #spn-shell *::after { box-sizing: border-box; margin: 0; padding: 0; -webkit-tap-highlight-color: transparent; }
      #spn-shell, #spn-shell *, #mp-root, #mp-root * { scrollbar-width: none !important; -ms-overflow-style: none !important; }
      #spn-shell::-webkit-scrollbar, #spn-shell *::-webkit-scrollbar, #mp-root::-webkit-scrollbar, #mp-root *::-webkit-scrollbar { display: none !important; width: 0 !important; height: 0 !important; background: transparent !important; }
      #spn-shell button { background: none; border: 0; color: inherit; font: inherit; cursor: pointer; }
      #spn-shell .ch-btn { background: var(--ac, #1ed760); color: #fff; }
      #spn-shell .ch-btn.sec { background: var(--card); color: var(--fg); }
      #spn-shell .ch-btn.danger { background: rgba(250, 45, 72, .16); color: var(--ac, #fa2d48); }
      #spn-shell .ch-seg button.on { background: var(--ac, #1ed760); color: #fff; }
      #spn-shell svg.ic { width: 22px; height: 22px; flex: none; display: block; fill: currentColor; }
      #spn-shell #spn-app { position: relative; height: 100%; width: 100%; max-width: 480px; margin: 0 auto; background: var(--bg-base); overflow: hidden; display: flex; flex-direction: column; }
      #spn-shell .main-viewport { position: relative; flex: 1; overflow: hidden; background: var(--bg-base); }
      #spn-shell .spn-view { position: absolute; inset: 0; overflow-y: auto; overflow-x: hidden; padding: 0 0 calc(154px + var(--gesture-bar-h)); scrollbar-width: none; opacity: 0; visibility: hidden; pointer-events: none; transition: opacity .18s ease; }
      #spn-shell .spn-view::-webkit-scrollbar { display: none; }
      #spn-shell .spn-view.on { opacity: 1; visibility: visible; pointer-events: auto; z-index: 2; }
      #spn-shell .push-screen {
        position: absolute; inset: 0; z-index: 23; background: var(--bg-base);
        transform: translateX(100%); visibility: hidden; pointer-events: none;
        transition: transform 220ms var(--ease-encore-box), visibility 0s linear 220ms;
        overflow-y: auto; padding-top: max(6px, env(safe-area-inset-top, 6px)); padding-bottom: calc(154px + var(--gesture-bar-h)); scrollbar-width: none;
      }
      #spn-shell .push-screen::-webkit-scrollbar { display: none; }
      #spn-shell .push-screen.on { transform: translateX(0); visibility: visible; pointer-events: auto; transition: transform 220ms var(--ease-encore-box), visibility 0s; }

      /* Ambient Home Header + Chips */
      #spn-shell .home-ambient-bg {
        position: absolute; top: -40px; left: 0; right: 0; height: 290px;
        background: linear-gradient(180deg, var(--dynamic-header-color) 0%, rgba(18, 18, 18, 0.55) 60%, var(--bg-base) 100%);
        pointer-events: none; transition: background 450ms ease; z-index: 0;
      }
      #spn-shell .home-header {
        position: sticky; top: 0; z-index: 20; display: flex; align-items: center; gap: 8px;
        padding: max(12px, env(safe-area-inset-top, 12px)) 16px 12px;
        background: linear-gradient(180deg, rgba(18, 18, 18, 0.94) 0%, rgba(18, 18, 18, 0.72) 72%, rgba(18, 18, 18, 0) 100%);
        transition: background-color 200ms ease;
      }
      #spn-shell .home-header.scrolled { background: rgba(18, 18, 18, 0.98); }
      #spn-shell .avatar-btn {
        width: 32px; height: 32px; border-radius: 50%; background: #b49bc8; color: #000000;
        font-weight: 800; font-size: 14px; display: inline-flex; align-items: center; justify-content: center;
        flex-shrink: 0; margin-right: 4px; overflow: hidden; transition: transform 120ms var(--ease-encore-btn);
      }
      #spn-shell .avatar-btn:active { transform: scale(0.9); }
      #spn-shell .avatar-btn img { width: 100%; height: 100%; object-fit: cover; display: block; }
      #spn-shell .chips-scroll { display: flex; align-items: center; gap: 8px; overflow-x: auto; scrollbar-width: none; flex: 1; }
      #spn-shell .chips-scroll::-webkit-scrollbar { display: none; }
      #spn-shell .filter-chip {
        height: 32px; padding: 0 14px; border-radius: 9999px; background: var(--opacity-white-10); color: var(--text-base);
        font-size: 13px; font-weight: 500; white-space: nowrap; display: inline-flex; align-items: center; gap: 6px;
        transition: background-color 150ms ease, color 150ms ease, transform 120ms var(--ease-encore-btn);
      }
      #spn-shell .filter-chip:active { transform: scale(0.94); }
      #spn-shell .filter-chip.active { background: var(--green); color: #000000; font-weight: 700; }

      /* 2x4 Shortcuts Grid + 3-bar Equalizer */
      #spn-shell .shortcuts-grid { position: relative; z-index: 2; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; padding: 4px 16px 20px; }
      #spn-shell .shortcut-card {
        height: 56px; background: var(--opacity-white-10); border-radius: 4px; overflow: hidden;
        display: flex; align-items: center; text-align: left; transition: background-color 150ms ease, transform 150ms var(--ease-encore-box);
      }
      #spn-shell .shortcut-card:active { transform: scale(0.97); }
      #spn-shell .shortcut-art { width: 56px; height: 56px; flex-shrink: 0; object-fit: cover; display: grid; place-items: center; }
      #spn-shell .shortcut-title { flex: 1; padding: 0 8px; font-size: 12.5px; font-weight: 700; line-height: 1.25; color: var(--text-base); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
      #spn-shell .shortcut-accessory { padding-right: 10px; display: flex; align-items: center; justify-content: center; }
      #spn-shell .play-eq { width: 12px; height: 12px; display: none; align-items: flex-end; justify-content: space-between; gap: 2px; flex-shrink: 0; margin-right: 4px; }
      #spn-shell .play-eq s { width: 2.5px; height: 12px; background: var(--green); border-radius: 1px; transform-origin: bottom; display: block; }
      #spn-shell.playing .play-eq.show { display: flex; }
      #spn-shell .play-eq.show.paused { display: flex; }
      #spn-shell.playing .play-eq.show s:nth-child(1) { animation: spnEq1 1.25s linear infinite; }
      #spn-shell.playing .play-eq.show s:nth-child(2) { animation: spnEq2 1.25s linear infinite; }
      #spn-shell.playing .play-eq.show s:nth-child(3) { animation: spnEq3 1.25s linear infinite; }
      #spn-shell .play-eq.paused s:nth-child(1) { transform: scaleY(0.45); animation: none; }
      #spn-shell .play-eq.paused s:nth-child(2) { transform: scaleY(0.75); animation: none; }
      #spn-shell .play-eq.paused s:nth-child(3) { transform: scaleY(0.35); animation: none; }
      @keyframes spnEq1 { 0%, 100% { transform: scaleY(0.66); } 20% { transform: scaleY(0.20); } 40% { transform: scaleY(0.66); } 60% { transform: scaleY(0.42); } 80% { transform: scaleY(0.95); } }
      @keyframes spnEq2 { 0%, 100% { transform: scaleY(0.95); } 20% { transform: scaleY(0.66); } 40% { transform: scaleY(0.42); } 60% { transform: scaleY(0.66); } 80% { transform: scaleY(0.20); } }
      @keyframes spnEq3 { 0%, 100% { transform: scaleY(0.42); } 20% { transform: scaleY(0.66); } 40% { transform: scaleY(0.20); } 60% { transform: scaleY(0.95); } 80% { transform: scaleY(0.66); } }

      /* Sections & Carousels */
      #spn-shell .section-block { position: relative; z-index: 2; margin-bottom: 24px; }
      #spn-shell .section-header { padding: 0 16px 12px; display: flex; align-items: baseline; justify-content: space-between; }
      #spn-shell .section-title { font-size: 21px; font-weight: 800; letter-spacing: -0.02em; color: var(--text-base); }
      #spn-shell .carousel-row { display: flex; gap: 14px; overflow-x: auto; padding: 0 16px; scrollbar-width: none; }
      #spn-shell .carousel-row::-webkit-scrollbar { display: none; }
      #spn-shell .media-card { width: 148px; flex-shrink: 0; text-align: left; transition: transform 150ms var(--ease-encore-box); }
      #spn-shell .media-card:active { transform: scale(0.96); }
      #spn-shell .media-card-art-wrap { position: relative; width: 148px; height: 148px; margin-bottom: 8px; border-radius: 4px; overflow: hidden; background: var(--bg-elevated); }
      #spn-shell .media-card-art-wrap.circle { border-radius: 50%; }
      #spn-shell .media-card-art { width: 100%; height: 100%; object-fit: cover; display: block; }
      #spn-shell .media-card-title { font-size: 13.5px; font-weight: 700; color: var(--text-base); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; margin-bottom: 3px; }
      #spn-shell .media-card.artist .media-card-title { text-align: center; }
      #spn-shell .media-card-sub { font-size: 12px; color: var(--text-subdued); line-height: 1.35; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }

      /* Search Screen & Live Search Overlay */
      #spn-shell .search-top-header { padding: max(14px, env(safe-area-inset-top, 14px)) 16px 10px; display: flex; align-items: center; justify-content: space-between; }
      #spn-shell .search-top-left { display: flex; align-items: center; gap: 12px; }
      #spn-shell .page-title-xl { font-size: 24px; font-weight: 800; letter-spacing: -0.02em; }
      #spn-shell .search-pill-wrap { position: sticky; top: 0; z-index: 20; padding: 6px 16px 12px; background: var(--bg-base); }
      #spn-shell .search-pill-trigger {
        width: 100%; height: 48px; border-radius: 4px; background: #ffffff; color: #121212;
        padding: 0 14px; display: flex; align-items: center; gap: 10px; font-size: 15px; font-weight: 700;
      }
      #spn-shell .browse-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; padding: 0 16px 20px; }
      #spn-shell .genre-card { position: relative; height: 98px; border-radius: 6px; padding: 12px; overflow: hidden; text-align: left; transition: transform 150ms var(--ease-encore-box); }
      #spn-shell .genre-card:active { transform: scale(0.96); }
      #spn-shell .genre-card-title { position: relative; z-index: 2; font-size: 15.5px; font-weight: 800; line-height: 1.2; max-width: 74%; color: #ffffff; }
      #spn-shell .genre-card-art { position: absolute; right: -12px; bottom: -6px; width: 64px; height: 64px; border-radius: 4px; background: rgba(0,0,0,0.28); transform: rotate(25deg); box-shadow: 0 4px 12px rgba(0, 0, 0, 0.35); }
      #spn-shell .live-search-overlay {
        position: absolute; inset: 0; z-index: 21; background: var(--bg-base); display: flex; flex-direction: column;
        opacity: 0; visibility: hidden; pointer-events: none; transform: translateY(8px);
        transition: opacity 150ms ease, transform 150ms var(--ease-encore-box), visibility 0s linear 150ms;
      }
      #spn-shell .live-search-overlay.on { opacity: 1; visibility: visible; pointer-events: auto; transform: translateY(0); transition: opacity 150ms ease, transform 150ms var(--ease-encore-box), visibility 0s; }
      #spn-shell .modern-search-bar { display: flex; align-items: center; gap: 4px; padding: 10px 10px 8px 4px; background: var(--bg-elevated); }
      #spn-shell .modern-search-input-box { flex: 1; height: 40px; background: var(--gray-15); border-radius: 8px; display: flex; align-items: center; padding: 0 12px; gap: 8px; }
      #spn-shell .modern-search-input { flex: 1; border: none; outline: none; background: transparent; color: var(--text-base); caret-color: var(--green); font-size: 15px; user-select: text; min-width: 0; }
      #spn-shell .modern-search-input::placeholder { color: var(--text-subdued); }
      #spn-shell .live-search-results { flex: 1; overflow-y: auto; padding: 8px 16px 160px; scrollbar-width: none; }

      /* Library Screen */
      #spn-shell .library-sticky-header { position: sticky; top: 0; z-index: 20; background: var(--bg-base); box-shadow: 0 6px 16px rgba(0, 0, 0, 0.35); padding-bottom: 10px; }
      #spn-shell .library-top-row { display: flex; align-items: center; justify-content: space-between; padding: 12px 16px 10px; }
      #spn-shell .library-top-left { display: flex; align-items: center; gap: 12px; }
      #spn-shell .library-top-actions { display: flex; align-items: center; gap: 2px; }
      #spn-shell .icon-btn { width: 40px; height: 40px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; color: var(--text-base); transition: transform 120ms var(--ease-encore-btn), background-color 150ms ease; }
      #spn-shell .icon-btn:active { transform: scale(0.9); }
      #spn-shell .icon-btn.subdued { color: var(--text-subdued); }
      #spn-shell .icon-btn.active-green { color: var(--green); }
      #spn-shell .library-sort-row { display: flex; align-items: center; justify-content: space-between; padding: 10px 16px 6px; }
      #spn-shell .sort-trigger { display: inline-flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 700; padding: 4px 0; }
      #spn-shell .library-list { padding: 4px 16px 16px; display: flex; flex-direction: column; gap: 12px; }
      #spn-shell .library-list.grid-mode { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px 10px; }
      #spn-shell .spn-lib { display: flex; align-items: center; gap: 12px; width: 100%; padding: 4px 0; text-align: left; transition: transform 140ms var(--ease-encore-box); }
      #spn-shell .spn-lib:active { transform: scale(0.98); }
      #spn-shell .spn-lib .spn-c { width: 64px; height: 64px; border-radius: 4px; flex: none; }
      #spn-shell .spn-lib.is-artist .spn-c { border-radius: 50%; }
      #spn-shell .spn-lib > div:last-child { flex: 1; min-width: 0; }
      #spn-shell .spn-lib b { display: block; font-size: 15px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; margin-bottom: 3px; }
      #spn-shell .spn-lib span, #spn-shell .spn-sub { display: inline-flex; align-items: center; gap: 5px; font-size: 12.5px; color: var(--text-subdued); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      #spn-shell .library-list.grid-mode .spn-lib { flex-direction: column; align-items: flex-start; gap: 6px; }
      #spn-shell .library-list.grid-mode .spn-lib .spn-c { width: 100%; height: auto; aspect-ratio: 1 / 1; }
      #spn-shell .library-list.grid-mode .spn-lib b { font-size: 13px; font-weight: 700; width: 100%; }

      /* Covers, Detail, Track Rows */
      #spn-shell .spn-c { background: var(--g, linear-gradient(135deg, #2b2b30, #161618)); position: relative; overflow: hidden; display: grid; place-items: center; color: #ffffffc8; font-weight: 800; }
      #spn-shell .spn-c img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; display: block; }
      #spn-shell .detail-hero { padding: 14px 16px 16px; background: linear-gradient(180deg, var(--detail-color, #2c4a52) 0%, rgba(18, 18, 18, 0.85) 85%, var(--bg-base) 100%); }
      #spn-shell .detail-back-row { display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px; }
      #spn-shell .detail-art-box { display: flex; justify-content: center; margin-bottom: 18px; }
      #spn-shell .detail-art { width: 204px; height: 204px; border-radius: 4px; box-shadow: 0 14px 36px rgba(0, 0, 0, 0.55); overflow: hidden; }
      #spn-shell .detail-art img, #spn-shell .detail-art .ch-pl-fallback { width: 100%; height: 100%; object-fit: cover; display: block; }
      #spn-shell .detail-art .ch-pl-grid { display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: 1fr 1fr; width: 100%; height: 100%; }
      #spn-shell .detail-title { font-size: 24px; font-weight: 800; letter-spacing: -0.02em; margin-bottom: 6px; }
      #spn-shell .detail-stats { font-size: 12px; color: var(--text-subdued); margin-bottom: 14px; }
      #spn-shell .detail-action-bar { display: flex; align-items: center; justify-content: space-between; }
      #spn-shell .detail-action-left, #spn-shell .detail-action-right { display: flex; align-items: center; gap: 8px; }
      #spn-shell .detail-play-fab { width: 48px; height: 48px; border-radius: 50%; background: var(--green); color: #000000; display: inline-flex; align-items: center; justify-content: center; transition: transform 120ms var(--ease-encore-btn); }
      #spn-shell .detail-play-fab:active { transform: scale(0.9); }

      #spn-shell .spn-track { display: flex; align-items: center; gap: 12px; width: 100%; padding: 7px 0; text-align: left; }
      #spn-shell .spn-track .spn-c { width: 48px; height: 48px; border-radius: 3px; flex: none; }
      #spn-shell .spn-track > .spn-tmeta { min-width: 0; flex: 1; }
      #spn-shell .spn-track b { display: block; font-size: 15px; font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; margin-bottom: 2px; }
      #spn-shell .spn-track.cur b { color: var(--green); font-weight: 700; }
      #spn-shell .popular-rank { width: 18px; text-align: center; font-size: 13px; color: var(--text-subdued); font-variant-numeric: tabular-nums; flex-shrink: 0; }

      /* Artist Page */
      #spn-shell .artist-hero { position: relative; height: 270px; display: flex; flex-direction: column; justify-content: space-between; padding: 12px 16px 18px; background-size: cover; background-position: center; }
      #spn-shell .artist-hero-overlay { position: absolute; inset: 0; background: linear-gradient(180deg, rgba(0,0,0,0.35) 0%, rgba(18,18,18,0.2) 45%, rgba(18,18,18,0.95) 95%, #121212 100%); pointer-events: none; }
      #spn-shell .artist-hero-top { position: relative; z-index: 2; display: flex; justify-content: space-between; align-items: center; }
      #spn-shell .artist-hero-bottom { position: relative; z-index: 2; }
      #spn-shell .artist-name-xl { font-size: 36px; font-weight: 800; letter-spacing: -0.03em; line-height: 1.05; }
      #spn-shell .artist-controls-bar { padding: 4px 16px 14px; display: flex; align-items: center; justify-content: space-between; }
      #spn-shell .follow-pill { height: 32px; padding: 0 16px; border-radius: 9999px; border: 1px solid rgba(255,255,255,0.45); background: transparent; color: #ffffff; font-size: 13px; font-weight: 700; }
      #spn-shell .follow-pill.following { border-color: var(--green); color: var(--green); }
      #spn-shell .about-artist-card { margin: 0 16px 24px; padding: 18px; border-radius: 10px; background: linear-gradient(155deg, #2a2a2a 0%, #181818 100%); }

      /* Bottom Gradient, 56px Floating Mini Player & 4-Tab Nav */
      #spn-shell .bottom-gradient-overlay { position: absolute; left: 0; right: 0; bottom: 0; height: 148px; background: linear-gradient(180deg, rgba(0, 0, 0, 0) 0%, rgba(0, 0, 0, 0.80) 42%, #000000 74%); pointer-events: none; z-index: 15; }
      #spn-shell .mini-player-wrap { position: absolute; left: var(--mini-player-margin); right: var(--mini-player-margin); bottom: calc(var(--bottom-nav-h) + var(--gesture-bar-h) + 4px); z-index: 18; }
      #spn-shell .mini-player {
        position: relative; height: var(--mini-player-h); background: var(--minibg, #2b3a42); border-radius: 6px; padding: 8px;
        display: flex; align-items: center; gap: 10px; cursor: pointer; box-shadow: 0 6px 20px rgba(0, 0, 0, 0.45);
        transition: background-color 300ms ease, transform 120ms var(--ease-encore-btn); overflow: hidden;
      }
      #spn-shell .mini-player .spn-c { width: 40px; height: 40px; border-radius: 4px; flex-shrink: 0; }
      #spn-shell .mini-meta { flex: 1; min-width: 0; text-align: left; }
      #spn-shell .mini-title { font-size: 13px; font-weight: 700; color: var(--text-base); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      #spn-shell .mini-artist { font-size: 12px; color: rgba(255, 255, 255, 0.78); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      #spn-shell .mini-actions { display: flex; align-items: center; gap: 2px; }
      #spn-shell .mini-progress-track { position: absolute; left: 8px; right: 8px; bottom: 0; height: 2px; background: rgba(255, 255, 255, 0.25); border-radius: 2px; overflow: hidden; }
      #spn-shell .mini-progress-fill { height: 100%; width: 100%; background: #ffffff; border-radius: 2px; transform-origin: left center; transform: scaleX(0); will-change: transform; }
      #spn-shell .bottom-nav-wrap { position: absolute; left: 0; right: 0; bottom: 0; z-index: 18; padding-bottom: var(--gesture-bar-h); }
      #spn-shell .bottom-nav { height: var(--bottom-nav-h); display: grid; grid-template-columns: repeat(4, 1fr); align-items: center; padding: 0 8px; }
      #spn-shell .nav-item { height: 100%; color: var(--text-subdued); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; font-size: 11px; transition: color 120ms ease, transform 120ms var(--ease-encore-btn); }
      #spn-shell .nav-item:active { transform: scale(0.9); }
      #spn-shell .nav-item.active { color: var(--text-base); font-weight: 700; }

      /* Save Morph (+) -> Checkmark (✓) */
      #spn-shell .save-morph-btn { width: 34px; height: 34px; border-radius: 50%; color: var(--text-base); display: inline-flex; align-items: center; justify-content: center; transition: transform 120ms var(--ease-encore-btn); }
      #spn-shell .save-morph-btn.saved { color: var(--green); }
      #spn-shell .save-morph-btn.animating svg { animation: spnSavePop 366ms cubic-bezier(0.2, 0, 0.8, 1); }
      @keyframes spnSavePop { 0% { transform: scale(1) rotate(0deg); } 45% { transform: scale(0.72) rotate(90deg); } 75% { transform: scale(1.16) rotate(135deg); } 100% { transform: scale(1) rotate(0deg); } }

      /* Full-Screen Now Playing Sheet & Lyrics */
      #spn-shell .spn-np {
        position: absolute; inset: 0; z-index: 45;
        background: linear-gradient(180deg, var(--npbg, #3d2c5e) 0%, #1c1824 55%, #121212 100%);
        transform: translateY(105%); visibility: hidden; pointer-events: none;
        transition: transform 200ms var(--ease-accel), visibility 0s linear 200ms;
        overflow-x: hidden; overflow-y: auto; scrollbar-width: none; display: flex; flex-direction: column; padding: max(18px, env(safe-area-inset-top, 18px)) 20px calc(28px + var(--gesture-bar-h));
      }
      #spn-shell .spn-np.on { transform: translateY(0); visibility: visible; pointer-events: auto; transition: transform 150ms var(--ease-decel), visibility 0s; }
      #spn-shell .spn-np-blur { position: absolute; inset: 0; z-index: 0; background-size: cover; background-position: center; filter: blur(42px) saturate(1.45) brightness(0.8); transform: translate3d(0, 0, 0) scale(1.16); backface-visibility: hidden; will-change: opacity; opacity: 0; pointer-events: none; transition: opacity .3s ease; }
      #spn-shell .spn-np-blur::after { content: ""; position: absolute; inset: 0; background: linear-gradient(180deg, rgba(18, 18, 18, 0.28) 0%, rgba(18, 18, 18, 0.72) 62%, #121212 100%); }
      html[data-player-bg="blur"] #spn-shell .spn-np-blur.has-img { opacity: 0.86; }
      #spn-shell .spn-np > *:not(.spn-np-blur) { position: relative; z-index: 1; flex-shrink: 0; }
      #spn-shell .npv-topbar { display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px; }
      #spn-shell .npv-context { text-align: center; flex: 1; min-width: 0; padding: 0 8px; }
      #spn-shell .npv-context-label { font-size: 10px; letter-spacing: 0.1em; text-transform: uppercase; color: rgba(255, 255, 255, 0.78); margin-bottom: 2px; }
      #spn-shell .npv-context-name { font-size: 12.5px; font-weight: 700; color: #ffffff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      #spn-shell .npv-art-stage { width: min(100%, 38dvh); max-width: 340px; aspect-ratio: 1 / 1; margin: 0 auto 18px; border-radius: 8px; overflow: hidden; box-shadow: 0 20px 50px rgba(0, 0, 0, 0.55); transition: transform 280ms var(--ease-encore-box); flex-shrink: 0; }
      #spn-shell:not(.playing) .npv-art-stage { transform: scale(0.92); }
      #spn-shell .npv-track-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 14px; flex-shrink: 0; }
      #spn-shell .npv-track-meta { flex: 1; min-width: 0; }
      #spn-shell .npv-track-title { font-size: 22px; font-weight: 800; letter-spacing: -0.02em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; margin-bottom: 4px; }
      #spn-shell .npv-track-artist-row { display: inline-flex; align-items: center; gap: 6px; font-size: 15px; color: rgba(255, 255, 255, 0.78); cursor: pointer; }
      #spn-shell .spn-seek { width: 100%; height: 4px; min-height: 4px; flex-shrink: 0; border-radius: 2px; background: rgba(255, 255, 255, .28); position: relative; margin-bottom: 6px; cursor: pointer; touch-action: none; display: block; }
      #spn-shell .spn-seek::before { content: ""; position: absolute; left: 0; right: 0; top: -14px; bottom: -14px; }
      #spn-shell .spn-seek i { position: absolute; inset: 0; background: #fff; border-radius: 2px; transform-origin: left center; transform: scaleX(0); will-change: transform; }
      #spn-shell .spn-seek u { position: absolute; top: -4px; left: 0; width: 12px; height: 12px; border-radius: 50%; background: #fff; margin-left: -6px; transform: translate3d(0, 0, 0); will-change: transform; }
      #spn-shell .spn-times { display: flex; justify-content: space-between; font-size: 11px; color: rgba(255, 255, 255, 0.68); margin-bottom: 14px; font-variant-numeric: tabular-nums; flex-shrink: 0; }
      #spn-shell .npv-controls { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; flex-shrink: 0; }
      #spn-shell .npv-ctrl-btn { position: relative; width: 44px; height: 44px; color: #ffffff; display: inline-flex; align-items: center; justify-content: center; transition: transform 120ms var(--ease-encore-btn), color 150ms ease; }
      #spn-shell .npv-ctrl-btn.active { color: var(--green); }
      #spn-shell .npv-ctrl-btn.active::after { content: ''; position: absolute; bottom: 4px; width: 4px; height: 4px; border-radius: 50%; background: var(--green); }
      #spn-shell .npv-play-btn { width: 64px; height: 64px; border-radius: 50%; background: #ffffff; color: #000000; display: inline-flex; align-items: center; justify-content: center; transition: transform 120ms var(--ease-encore-btn); }
      #spn-shell .npv-play-btn:active { transform: scale(0.9); }
      #spn-shell .npv-bottom-utils { display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px; flex-shrink: 0; }
      #spn-shell .npv-lyrics-card { border-radius: 16px; background: color-mix(in srgb, var(--npbg, #4f3a75) 85%, #1a1a1d); padding: 16px; cursor: pointer; min-height: 175px; margin-bottom: 16px; flex-shrink: 0; }
      #spn-shell .npv-lyrics-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; font-size: 15px; font-weight: 800; }
      #spn-shell .spn-lyr-prev { font-size: 18px; font-weight: 800; line-height: 1.4; color: #ffffff; display: -webkit-box; -webkit-line-clamp: 4; -webkit-box-orient: vertical; overflow: hidden; }
      #spn-shell .spn-lyrics { z-index: 48; }
      #spn-shell .spn-lbody { flex: 1; overflow-y: auto; padding: 6px 0 20px; scrollbar-width: none; }
      #spn-shell .spn-lbody::-webkit-scrollbar { display: none; }
      #spn-shell .spn-ll { display: block; width: 100%; text-align: left; font-size: 21px; font-weight: 800; line-height: 1.24; margin: 0 0 14px; color: rgba(255, 255, 255, .44); transition: color .25s, transform .25s; transform-origin: left; }
      #spn-shell .spn-ll.cur { color: #ffffff; transform: scale(1.03); }
      #spn-shell .spn-ll.past { color: rgba(255, 255, 255, .82); }
      #spn-shell .spn-lfoot { padding-top: 8px; }

      /* Sheets, Drawer, Modals, Push Sticky Topbar, AI Hero */
      #spn-shell .spn-scrim { position: absolute; inset: 0; background: rgba(0, 0, 0, .65); z-index: 50; opacity: 0; visibility: hidden; pointer-events: none; transition: opacity 220ms ease, visibility 0s linear 220ms; }
      #spn-shell .spn-scrim.on { opacity: 1; visibility: visible; pointer-events: auto; transition: opacity 220ms ease, visibility 0s; }
      #spn-shell .account-drawer {
        position: absolute; top: 0; bottom: 0; left: 0; width: 82%; max-width: 330px; z-index: 56; background: #1f1f1f;
        transform: translateX(-100%); visibility: hidden; pointer-events: none;
        transition: transform 240ms var(--ease-encore-btn), visibility 0s linear 240ms;
        padding: max(42px, env(safe-area-inset-top, 42px)) 18px 28px; display: flex; flex-direction: column; overflow-y: auto;
      }
      #spn-shell .account-drawer.on { transform: translateX(0); visibility: visible; pointer-events: auto; transition: transform 240ms var(--ease-encore-btn), visibility 0s; }
      #spn-shell .drawer-profile { display: flex; align-items: center; gap: 12px; padding-bottom: 18px; border-bottom: 1px solid rgba(255, 255, 255, 0.1); margin-bottom: 14px; cursor: pointer; text-align: left; }
      #spn-shell .drawer-item { display: flex; align-items: center; gap: 14px; padding: 13px 4px; font-size: 15px; font-weight: 500; color: var(--text-base); cursor: pointer; text-align: left; width: 100%; }
      #spn-shell .bottom-sheet {
        position: absolute; left: 0; right: 0; bottom: 0; z-index: 55; background: #1f1f1f;
        border-radius: 16px 16px 0 0; padding: 10px 18px calc(28px + var(--gesture-bar-h));
        transform: translateY(100%); opacity: 0; visibility: hidden; pointer-events: none;
        transition: transform 300ms var(--ease-encore-btn), opacity 220ms ease, visibility 0s linear 300ms;
        max-height: 82%; overflow-y: auto; scrollbar-width: none;
      }
      #spn-shell .bottom-sheet.on { transform: translateY(0); opacity: 1; visibility: visible; pointer-events: auto; transition: transform 300ms var(--ease-encore-btn), opacity 220ms ease, visibility 0s; }
      #spn-shell .sheet-handle { width: 36px; height: 4px; border-radius: 2px; background: rgba(255, 255, 255, 0.3); margin: 0 auto 14px; }
      #spn-shell .create-item { display: flex; align-items: center; gap: 14px; padding: 12px 4px; cursor: pointer; border-radius: 8px; width: 100%; text-align: left; }
      #spn-shell .create-icon-circle { width: 48px; height: 48px; border-radius: 50%; background: #2c2c2c; display: flex; align-items: center; justify-content: center; color: #a7a7a7; flex-shrink: 0; }
      #spn-shell .create-title-row { display: flex; align-items: center; gap: 8px; font-size: 16px; font-weight: 700; color: var(--text-base); margin-bottom: 2px; }
      #spn-shell .beta-pill { font-size: 10px; font-weight: 700; padding: 2px 6px; border-radius: 4px; background: var(--opacity-white-15); color: #ffffff; }
      #spn-shell .create-desc { font-size: 12.5px; color: var(--text-subdued); }
      #spn-shell .push-sticky-topbar { position: sticky; top: 0; z-index: 10; height: 52px; padding: 0 12px; background: rgba(18, 18, 18, 0.97); display: flex; align-items: center; gap: 8px; }
      #spn-shell .spn-round { width: 38px; height: 38px; border-radius: 50%; background: rgba(0, 0, 0, .48); display: grid; place-items: center; flex: none; }
      #spn-shell .spn-fld { width: 100%; padding: 12px; border-radius: 8px; border: 0; background: var(--surface2); color: #fff; font-size: 15px; margin: 8px 0 12px; outline: 0; user-select: text; }
      #spn-shell .spn-go, #spn-shell .btn-primary-green { width: 100%; background: var(--green); color: #000; text-align: center; border-radius: 999px; font-weight: 800; padding: 12px 18px; font-size: 14px; }
      #spn-shell .btn-secondary { height: 38px; padding: 0 18px; border-radius: 999px; border: 1px solid rgba(255,255,255,0.35); color: #fff; font-weight: 700; font-size: 13px; }
      #spn-shell .ai-hero-card { margin: 10px 16px 16px; padding: 16px; border-radius: 12px; background: linear-gradient(145deg, #1b3b2b 0%, #1c1f2e 60%, #181818 100%); border: 1px solid rgba(30, 215, 96, 0.25); }
      #spn-shell .ai-prompt-box { width: 100%; min-height: 76px; border-radius: 8px; border: 1px solid rgba(255,255,255,0.15); background: rgba(0,0,0,0.45); color: #fff; padding: 10px 12px; resize: none; font-size: 14px; outline: none; user-select: text; }
      #spn-shell .spn-modal-back { position: absolute; inset: 0; z-index: 60; background: rgba(0, 0, 0, .74); display: none; align-items: flex-end; justify-content: center; padding: 12px; }
      #spn-shell .spn-modal-back.on { display: flex; }
      #spn-shell .spn-modal-card { width: 100%; max-height: 84%; overflow-y: auto; background: #1c1c20; color: var(--fg, #fff); border-radius: 24px; padding: 18px; border: 1px solid rgba(255,255,255,0.12); box-shadow: 0 24px 56px rgba(0, 0, 0, .62); }
      #spn-shell[data-theme="light"] .eq-spatial-card { background: rgba(0,0,0,0.045); border-color: rgba(0,0,0,0.09); }
      #spn-shell[data-theme="light"] .eq-spatial-ico { background: rgba(0,0,0,0.08); }
      #spn-shell[data-theme="light"] .eq-preset-chip, #spn-shell[data-theme="light"] .eq-bands-card { background: rgba(0,0,0,0.045); border-color: rgba(0,0,0,0.09); color: #111111; }
      #spn-shell[data-theme="light"] .eq-preset-chip.on { background: var(--ac, #1ed760); color: #fff; }
      #spn-shell[data-theme="light"] .eq-spatial-card.on .eq-spatial-ico { color: #fff; }
      #spn-shell .spn-empty { text-align: center; padding: 36px 12px; color: var(--sub); }
      #spn-shell .spn-empty b { display: block; color: var(--text-base); font-size: 17px; margin-bottom: 6px; }
      #spn-shell .spn-toast { position: absolute; left: 50%; bottom: 138px; transform: translate(-50%, 18px); background: #fff; color: #000; padding: 10px 16px; border-radius: 6px; font-size: 13px; font-weight: 700; opacity: 0; pointer-events: none; transition: .22s; z-index: 70; max-width: 90%; }
      #spn-shell .spn-toast.s { opacity: 1; transform: translate(-50%, 0); }
      #spn-shell .spn-tophd { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
      #spn-shell .spn-stat-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 16px; }
      #spn-shell .spn-stat-card { background: var(--surface); border-radius: 12px; padding: 14px; }
      #spn-shell .spn-stat-card b { font-size: 24px; display: block; color: var(--green); }
      #spn-shell .spn-edit-head { display: flex; align-items: center; justify-content: space-between; padding: 10px 16px; }
      #spn-shell .spn-edit-inp { width: 86%; margin: 10px auto 12px; display: block; background: transparent; border: 0; border-bottom: 1px solid #ffffff38; color: var(--text-base); font-size: 22px; font-weight: 800; text-align: center; padding: 8px 4px; outline: 0; }
      /* 1:1 Spotify v9.0.44 Spotlight, Episode Card, Explore Clips, Inline Search, Canvas & Share Cards */
      #spn-shell .picked-card { position: relative; z-index: 2; margin: 0 16px 24px; padding: 14px; border-radius: 8px; background: linear-gradient(135deg, #2b2338 0%, #1c1c20 100%); display: flex; gap: 14px; align-items: center; cursor: pointer; transition: transform 150ms var(--ease-encore-box); animation: mpTopPickIn 320ms cubic-bezier(.22, .61, .36, 1) both; }
      #spn-shell .picked-card:active { transform: scale(0.98); }
      #spn-shell .picked-art { width: 104px; height: 104px; border-radius: 4px; flex-shrink: 0; overflow: hidden; box-shadow: 0 6px 18px rgba(0, 0, 0, 0.45); }
      #spn-shell .picked-art .spn-c { width: 100%; height: 100%; border-radius: 4px; }
      #spn-shell .picked-meta { flex: 1; min-width: 0; display: flex; flex-direction: column; justify-content: space-between; min-height: 104px; text-align: left; }
      #spn-shell .picked-actions { display: flex; align-items: center; justify-content: space-between; margin-top: 8px; }
      #spn-shell .ep-play-pill { width: 34px; height: 34px; border-radius: 50%; border: none; background: #ffffff; color: #000000; display: flex; align-items: center; justify-content: center; cursor: pointer; transition: transform 120ms var(--ease-encore-btn); }
      #spn-shell .ep-play-pill:active { transform: scale(0.9); }
      #spn-shell .episode-feature-card { position: relative; z-index: 2; margin: 0 16px 24px; padding: 16px; border-radius: 10px; background: linear-gradient(145deg, #27323f 0%, #191d22 100%); cursor: pointer; text-align: left; transition: transform 150ms var(--ease-encore-box); }
      #spn-shell .episode-feature-card:active { transform: scale(0.98); }
      #spn-shell .ep-top { display: flex; gap: 12px; align-items: center; margin-bottom: 12px; }
      #spn-shell .ep-art { width: 64px; height: 64px; border-radius: 6px; flex-shrink: 0; overflow: hidden; }
      #spn-shell .ep-meta-tag { font-size: 11px; color: var(--text-subdued); margin-bottom: 4px; }
      #spn-shell .ep-title { font-size: 15px; font-weight: 700; line-height: 1.25; margin-bottom: 3px; }
      #spn-shell .ep-show { font-size: 12px; color: var(--text-subdued); }
      #spn-shell .ep-desc { font-size: 12.5px; color: #d6d6d6; line-height: 1.4; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; margin-bottom: 14px; }
      #spn-shell .ep-actions { display: flex; align-items: center; justify-content: space-between; }
      #spn-shell .section-subtitle { font-size: 11px; color: var(--text-subdued); text-transform: uppercase; letter-spacing: 0.06em; margin-bottom: 2px; display: block; }
      #spn-shell .media-card.compact { width: 114px; }
      #spn-shell .media-card.compact .media-card-art-wrap { width: 114px; height: 114px; }
      #spn-shell .explore-clips-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; padding: 0 16px 20px; }
      #spn-shell .clip-card { position: relative; aspect-ratio: 9 / 15; border-radius: 8px; overflow: hidden; cursor: pointer; display: flex; flex-direction: column; justify-content: flex-end; padding: 10px; text-align: left; transition: transform 150ms var(--ease-encore-box); }
      #spn-shell .clip-card:active { transform: scale(0.96); }
      #spn-shell .clip-card::before { content: ''; position: absolute; inset: 0; background: linear-gradient(180deg, rgba(0, 0, 0, 0.08) 35%, rgba(0, 0, 0, 0.82) 100%); z-index: 1; }
      #spn-shell .clip-card-tag { position: relative; z-index: 2; font-size: 13px; font-weight: 700; color: #ffffff; }
      #spn-shell .lib-inline-search { display: none; padding: 4px 16px 10px; gap: 8px; align-items: center; }
      #spn-shell .lib-inline-search.open { display: flex; }
      #spn-shell .lib-add-tile { width: 64px; height: 64px; background: #242424; display: flex; align-items: center; justify-content: center; color: #b3b3b3; flex-shrink: 0; }
      #spn-shell .library-list.grid-mode .lib-add-tile { width: 100%; height: auto; aspect-ratio: 1 / 1; }
      #spn-shell .chip-close-btn { width: 32px; height: 32px; border-radius: 50%; border: none; background: var(--opacity-white-10); color: var(--text-base); display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; cursor: pointer; }
      #spn-shell .npv-sheet.canvas-on, #spn-shell .spn-np.canvas-on { --spn-canvas-on: 1; }
      #spn-shell .npv-device-pill { display: inline-flex; align-items: center; gap: 6px; background: transparent; border: none; color: var(--green); font-size: 12px; font-weight: 700; cursor: pointer; padding: 6px 0; }
      #spn-shell .npv-card { border-radius: 14px; background: #242424; padding: 16px; margin-top: 14px; cursor: pointer; text-align: left; }
      #spn-shell .share-targets-row { display: flex; justify-content: space-between; gap: 6px; overflow-x: auto; padding: 12px 2px 6px; }
      #spn-shell .share-target { display: flex; flex-direction: column; align-items: center; gap: 7px; flex: 1 0 54px; cursor: pointer; }
      #spn-shell .share-target-icon { width: 46px; height: 46px; border-radius: 50%; background: #2c2c2c; display: flex; align-items: center; justify-content: center; color: #ffffff; }
      #spn-shell .share-target-label { font-size: 11px; color: var(--text-subdued); text-align: center; white-space: nowrap; }
      .spn-minus-btn { width: 28px; height: 28px; border: 0; background: transparent; color: #b3b3b3; display: grid; place-items: center; cursor: pointer; flex: none; }
      #spn-shell .npv-lyrics-card { height: auto; min-height: 112px; padding: 16px 16px 18px; margin-bottom: 16px; transition: background-color 220ms ease; }
      #spn-shell .spn-lyr-prev { display: flex; flex-direction: column; gap: 8px; font-size: 17px; font-weight: 800; line-height: 1.32; color: #ffffff; -webkit-line-clamp: unset; overflow: visible; }
      #spn-shell .spn-lyr-line { font-size: 17px; font-weight: 800; line-height: 1.32; color: rgba(255, 255, 255, 0.56); transition: color 180ms ease; word-break: break-word; }
      #spn-shell .spn-lyr-line.cur { color: #ffffff; }
      #spn-shell .spn-lyr-line.next { color: rgba(255, 255, 255, 0.72); }
      #spn-shell .spn-lyr-line.empty { font-size: 15px; font-weight: 700; color: rgba(255, 255, 255, 0.78); }
      #spn-shell[data-theme="light"] .spn-lyr-line { color: rgba(17, 17, 17, 0.52); }
      #spn-shell[data-theme="light"] .spn-lyr-line.cur { color: #111111; }
      #spn-shell[data-theme="light"] .spn-lyr-line.next { color: rgba(17, 17, 17, 0.74); }
      #spn-shell[data-theme="light"] .spn-lyr-line.empty { color: rgba(17, 17, 17, 0.7); }
      #spn-shell #spn-queue { background: #121212; padding: 0; overflow: hidden; display: flex; flex-direction: column; }
      #spn-shell[data-theme="light"] #spn-queue { background: #f4f4f7 !important; color: #111111 !important; }
      #spn-shell .spnq-topbar { flex: none; display: flex; align-items: center; justify-content: space-between; padding: calc(var(--status-bar-h, 0px) + 12px) 14px 10px; gap: 8px; }
      #spn-shell .spnq-close-btn { width: 40px; height: 40px; border-radius: 50%; display: grid; place-items: center; color: #ffffff; background: transparent; flex: none; }
      #spn-shell[data-theme="light"] .spnq-close-btn { color: #111111; }
      #spn-shell .spnq-title { flex: 1; min-width: 0; text-align: center; font-size: 15px; font-weight: 700; color: #ffffff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      #spn-shell[data-theme="light"] .spnq-title { color: #111111; }
      #spn-shell .spnq-body { flex: 1; min-height: 0; overflow-y: auto; overscroll-behavior: contain; padding: 4px 16px 20px; scrollbar-width: none; }
      #spn-shell .spnq-body::-webkit-scrollbar { display: none; }
      #spn-shell .spnq-sec-head { display: flex; align-items: center; justify-content: space-between; margin: 18px 0 8px; gap: 10px; }
      #spn-shell .spnq-sec-head:first-child { margin-top: 6px; }
      #spn-shell .spnq-sec-title { font-size: 16px; font-weight: 800; color: #ffffff; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      #spn-shell[data-theme="light"] .spnq-sec-title { color: #111111; }
      #spn-shell .spnq-clear-btn { border: 0; background: transparent; color: #b3b3b3; font-size: 13px; font-weight: 700; padding: 6px 4px; cursor: pointer; flex: none; }
      #spn-shell .spnq-clear-btn:active { opacity: 0.7; }
      #spn-shell .spnq-now { display: flex; align-items: center; gap: 12px; padding: 6px 0 10px; }
      #spn-shell .spnq-now .spn-c { width: 46px; height: 46px; border-radius: 4px; flex: none; }
      #spn-shell .spnq-now-meta { flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: flex-start; gap: 3px; cursor: pointer; text-align: left; padding: 0; }
      #spn-shell .spnq-now-trow { display: flex; align-items: center; gap: 5px; min-width: 0; width: 100%; }
      #spn-shell .spnq-now-title { font-size: 15px; font-weight: 700; color: #1ed760; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; text-align: left; }
      #spn-shell #spn-queue .play-eq s { background: #1ed760; }
      #spn-shell[data-theme="light"] .spnq-now-title { color: #118c44; }
      #spn-shell[data-theme="light"] #spn-queue .play-eq s { background: #118c44; }
      #spn-shell .spnq-sub { width: 100%; font-size: 13px; color: #b3b3b3; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; text-align: left; }
      #spn-shell[data-theme="light"] .spnq-sub { color: #555555; }
      #spn-shell .spnq-now-more { width: 38px; height: 38px; border-radius: 50%; display: grid; place-items: center; color: #b3b3b3; flex: none; }
      #spn-shell .spnq-list { position: relative; display: flex; flex-direction: column; }
      #spn-shell .spnq-row { display: flex; align-items: center; gap: 14px; padding: 10px 0; min-height: 58px; box-sizing: border-box; position: relative; transition: transform .12s ease, opacity .12s ease; }
      #spn-shell .spnq-row.dragging { opacity: 0.96; z-index: 4; background: rgba(40, 40, 44, 0.96); border-radius: 8px; padding-left: 6px; padding-right: 6px; box-shadow: 0 10px 24px rgba(0, 0, 0, 0.45); }
      #spn-shell .spnq-chk { width: 34px; height: 34px; display: grid; place-items: center; flex: none; padding: 0; border: 0; background: transparent; cursor: pointer; margin-left: -6px; }
      #spn-shell .spnq-circle { width: 22px; height: 22px; border-radius: 50%; border: 1.8px solid rgba(255, 255, 255, 0.46); display: grid; place-items: center; transition: background-color .15s ease, border-color .15s ease, transform .14s ease; }
      #spn-shell .spnq-chk.on .spnq-circle { background: #ffffff; border-color: #ffffff; color: #121212; transform: scale(1.04); }
      #spn-shell[data-theme="light"] .spnq-circle { border-color: rgba(0, 0, 0, 0.35); }
      #spn-shell[data-theme="light"] .spnq-chk.on .spnq-circle { background: #1ed760; border-color: #1ed760; color: #000000; }
      #spn-shell .spnq-chk .ic { width: 14px; height: 14px; }
      #spn-shell .spnq-meta { flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: flex-start; gap: 3px; cursor: pointer; text-align: left; padding: 0; }
      #spn-shell .spnq-title { width: 100%; font-size: 15px; font-weight: 600; color: #ffffff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; text-align: left; }
      #spn-shell[data-theme="light"] .spnq-title { color: #111111; }
      #spn-shell .spnq-grip { width: 36px; height: 38px; display: grid; place-items: center; color: #8c8c8c; flex: none; touch-action: none; cursor: grab; margin-right: -6px; }
      #spn-shell .spnq-grip .ic { width: 20px; height: 20px; }
      #spn-shell .spnq-bottom { flex: none; background: linear-gradient(180deg, rgba(18, 18, 18, 0.88) 0%, #121212 24%); padding: 12px 20px calc(18px + var(--gesture-bar-h, 0px)); display: flex; align-items: center; justify-content: space-between; border-top: 1px solid rgba(255, 255, 255, 0.06); min-height: 82px; }
      #spn-shell[data-theme="light"] .spnq-bottom { background: #f4f4f7; border-top-color: rgba(0, 0, 0, 0.08); }
      #spn-shell .spnq-bottom.selecting { justify-content: center; gap: 14px; }
      #spn-shell .spnq-remove-btn { background: transparent; border: 1px solid rgba(255, 255, 255, 0.3); color: #ffffff; font-size: 13px; font-weight: 800; letter-spacing: 0.09em; text-transform: uppercase; padding: 11px 28px; border-radius: 999px; cursor: pointer; transition: transform .12s ease, background-color .15s ease; }
      #spn-shell .spnq-remove-btn:active { transform: scale(0.95); background: rgba(255, 255, 255, 0.12); }
      #spn-shell[data-theme="light"] .spnq-remove-btn { border-color: rgba(0, 0, 0, 0.25); color: #111111; }
      #spn-shell .spnq-cancel-btn { background: transparent; border: 0; color: #b3b3b3; font-size: 13px; font-weight: 700; padding: 10px 14px; cursor: pointer; }
      #spn-shell .spnq-play-btn { width: 54px; height: 54px; border-radius: 50%; background: #ffffff; color: #000000; display: grid; place-items: center; cursor: pointer; transition: transform .12s ease; }
      #spn-shell .spnq-play-btn:active { transform: scale(0.92); }
      #spn-shell[data-theme="light"] .spnq-play-btn { background: #111111; color: #ffffff; }
      #spn-shell .spnq-ctl-btn { width: 42px; height: 42px; border-radius: 50%; display: grid; place-items: center; color: #ffffff; background: transparent; cursor: pointer; }
      #spn-shell[data-theme="light"] .spnq-ctl-btn { color: #111111; }
      #spn-shell .spnq-ctl-btn.dim { color: rgba(255, 255, 255, 0.65); }
      #spn-shell[data-theme="light"] .spnq-ctl-btn.dim { color: rgba(0, 0, 0, 0.55); }
      /* Center text-input modals cleanly above Android IME without shifting Audio FX sliders or shrinking root viewport */
      #mp-root .ch-modal:has(input:not([type="range"]):not([type="checkbox"]):not([type="radio"]):not([type="file"]):not([type="color"]), textarea) {
        align-items: center;
        padding-top: calc(var(--status-bar-h, 0px) + 16px);
        padding-bottom: calc(16px + var(--ime-inset, 0px));
      }
      #mp-root .ch-modal:has(input:not([type="range"]):not([type="checkbox"]):not([type="radio"]):not([type="file"]):not([type="color"]), textarea) .ch-modal-card {
        border-radius: 22px;
        margin: auto 0;
        max-height: calc(100% - var(--status-bar-h, 0px) - var(--ime-inset, 0px) - 32px);
        transform: none;
      }
      #spn-shell .spn-modal-back:has(input:not([type="range"]):not([type="checkbox"]):not([type="radio"]):not([type="file"]):not([type="color"]), textarea) {
        align-items: center;
        padding-top: calc(var(--status-bar-h, 0px) + 16px);
        padding-bottom: calc(16px + var(--ime-inset, 0px));
      }
      #spn-shell .spn-modal-back:has(input:not([type="range"]):not([type="checkbox"]):not([type="radio"]):not([type="file"]):not([type="color"]), textarea) .spn-modal-card {
        border-radius: 22px;
        margin: auto 0;
        max-height: calc(100% - var(--status-bar-h, 0px) - var(--ime-inset, 0px) - 32px);
      }
      html.kb-open #spn-shell .bottom-sheet.on {
        max-height: calc(100% - var(--status-bar-h, 0px) - var(--ime-inset, 0px) - 12px);
        padding-bottom: calc(16px + var(--ime-inset, 0px));
      }
      /* 4-Stage Audio Signal Pipeline Card (Track Info -> Decoder -> Resampler -> DSP) */
      #mp-root .pipe-wrap, #spn-shell .pipe-wrap {
        margin-top: 12px;
        border-radius: 16px;
        background: rgba(255, 255, 255, 0.05);
        border: 1px solid rgba(255, 255, 255, 0.1);
        padding: 12px;
      }
      #mp-root[data-theme="light"] .pipe-wrap, #spn-shell[data-theme="light"] .pipe-wrap {
        background: rgba(0, 0, 0, 0.04);
        border-color: rgba(0, 0, 0, 0.09);
      }
      #mp-root .pipe-title, #spn-shell .pipe-title {
        font-size: 12px;
        font-weight: 800;
        text-transform: uppercase;
        letter-spacing: 0.08em;
        color: #1ed760;
        margin-bottom: 10px;
        display: flex;
        align-items: center;
        justify-content: space-between;
      }
      #mp-root .pipe-stage, #spn-shell .pipe-stage {
        border-radius: 12px;
        background: rgba(0, 0, 0, 0.28);
        border: 1px solid rgba(255, 255, 255, 0.08);
        padding: 10px 12px;
      }
      #mp-root[data-theme="light"] .pipe-stage, #spn-shell[data-theme="light"] .pipe-stage {
        background: rgba(255, 255, 255, 0.72);
        border-color: rgba(0, 0, 0, 0.08);
      }
      #mp-root .pipe-stage-hd, #spn-shell .pipe-stage-hd {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        margin-bottom: 4px;
      }
      #mp-root .pipe-stage-name, #spn-shell .pipe-stage-name {
        font-size: 13px;
        font-weight: 800;
        color: var(--fg, #fff);
      }
      #mp-root .pipe-badge, #spn-shell .pipe-badge {
        font-size: 10.5px;
        font-weight: 700;
        padding: 2px 8px;
        border-radius: 999px;
        background: rgba(30, 215, 96, 0.16);
        color: #1ed760;
        white-space: nowrap;
      }
      #mp-root[data-theme="light"] .pipe-badge, #spn-shell[data-theme="light"] .pipe-badge {
        color: #118c44;
        background: rgba(17, 140, 68, 0.14);
      }
      #mp-root .pipe-sub, #spn-shell .pipe-sub {
        font-size: 12px;
        line-height: 1.4;
        color: rgba(255, 255, 255, 0.74);
        word-break: break-word;
      }
      #mp-root[data-theme="light"] .pipe-sub, #spn-shell[data-theme="light"] .pipe-sub {
        color: rgba(17, 17, 17, 0.74);
      }
      #mp-root .pipe-arrow, #spn-shell .pipe-arrow {
        text-align: center;
        font-size: 12px;
        font-weight: 800;
        color: #1ed760;
        line-height: 16px;
        opacity: 0.85;
      }
    `;
  }

  let stylesInjected = false;
  function injectStyles() {
    if (!IS_DESKTOP_EXT && document.head && typeof document.querySelector === 'function') {
      try {
        let vp = document.querySelector('meta[name="viewport"]');
        if (!vp) {
          vp = document.createElement('meta');
          vp.setAttribute('name', 'viewport');
          document.head.appendChild(vp);
        }
        vp.setAttribute('content', 'width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover');
      } catch { }
    }
    if (stylesInjected || document.getElementById('mp-player-style')) {
      stylesInjected = true;
      return;
    }
    const parent = document.head || document.documentElement;
    if (!parent) return;
    const style = document.createElement('style');
    style.id = 'mp-player-style';
    style.textContent = buildStyles();
    parent.appendChild(style);
    stylesInjected = true;
    injectAdBlockStyle();
  }

  function injectAdBlockStyle() {
    if (PR.adBlock === false) {
      try { document.getElementById('mp-adblock-style')?.remove(); } catch { }
      return;
    }
    if (document.getElementById('mp-adblock-style')) return;
    const parent = document.head || document.documentElement;
    if (!parent) return;
    const adStyle = document.createElement('style');
    adStyle.id = 'mp-adblock-style';
    adStyle.textContent = `
      .HomeNativeAdsSection-root,
      .HomePromotionSection-root,
      .HomeSpotlightSection-root,
      .AdContainer-root,
      .VideoTakeover-root,
      .spc-highlight-focal-point-container,
      [data-testid="ad-slot-container"],
      [data-testid*="ad-slot"],
      [data-testid*="hpto"],
      [data-testadtype]:not([data-testadtype="ad-type-none"]),
      [data-ad-id],
      [aria-label*="Advertisement" i],
      [aria-label*="Sponsored" i],
      [aria-label*="Upgrade to Premium" i],
      [aria-label*="Explore Premium" i],
      [title*="Explore Premium" i],
      a[href*="/ad/"],
      .ButtonInner-sc-14ud5tc-0.fcsOIN,
      [data-testid="upsell-dialog"],
      [data-testid="upsell-download-app-button"],
      [data-testid="mobile-web-upsell"],
      [data-testid*="premium-upsell"] {
        display: none !important;
        visibility: hidden !important;
        pointer-events: none !important;
        height: 0 !important;
        max-height: 0 !important;
        overflow: hidden !important;
      }
    `;
    parent.appendChild(adStyle);
  }

  /* ================== PREFERENCES, TOAST & IDLE ================== */
  let rootMounted = false;
  const mqDark = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : { matches: true };

  let lastSyncedVoiceCmd = null;
  let lastSyncedWakeWord = null;
  function syncHardwareControlsToNative() {
    if (pageWin.AndroidMedia && typeof pageWin.AndroidMedia.setHardwareControls === 'function') {
      try { pageWin.AndroidMedia.setHardwareControls(Boolean(PR.shakeSkip)); } catch { }
    }
    const targetWake = String(PR.voiceWakeWord || 'music').toLowerCase();
    if (pageWin.AndroidMedia && typeof pageWin.AndroidMedia.setVoiceWakeWord === 'function' && lastSyncedWakeWord !== targetWake) {
      lastSyncedWakeWord = targetWake;
      try { pageWin.AndroidMedia.setVoiceWakeWord(targetWake); } catch { }
    }
    if (pageWin.AndroidMedia && typeof pageWin.AndroidMedia.setVoiceCommands === 'function') {
      const targetVoice = Boolean(PR.voiceCmd);
      if (lastSyncedVoiceCmd !== targetVoice) {
        lastSyncedVoiceCmd = targetVoice;
        try { pageWin.AndroidMedia.setVoiceCommands(targetVoice); } catch { }
      }
    }
  }

  function applyPreferences() {
    const root = document.getElementById('mp-root');
    const resolvedTheme = PR.th === 'auto' ? (mqDark.matches ? 'dark' : 'light') : PR.th;
    const accent = PR.ac || '#fa2d48';
    const bgMode = PR.playerBg === 'blur' ? 'blur' : 'default';
    document.documentElement.style.setProperty('--ac', accent);
    document.documentElement.dataset.playerBg = bgMode;
    if (root) {
      setDataAttr(root, 'theme', resolvedTheme);
      root.dataset.th = resolvedTheme;
      setDataAttr(root, 'amoled', PR.amoled ? '1' : '0');
      setDataAttr(root, 'playerBg', bgMode);
      root.style.setProperty('--ac', accent);
      root.classList.toggle('rm', Boolean(PR.rm));
      setDataAttr(root, 'peek', PR.peekWeb ? '1' : '0');
    }
    const spnShell = document.getElementById('spn-shell');
    if (spnShell) {
      setDataAttr(spnShell, 'theme', resolvedTheme);
      setDataAttr(spnShell, 'amoled', PR.amoled ? '1' : '0');
      spnShell.style.setProperty('--ac', accent);
      spnShell.style.setProperty('--green', accent);
      spnShell.style.setProperty('--bright-accent', accent);
    }
    document.documentElement.dataset.mpPeek = PR.peekWeb ? '1' : '0';
    document.documentElement.dataset.mpExtNative = PR.extNative ? '1' : '0';
    document.documentElement.dataset.mpAdblock = PR.adBlock === false ? '0' : '1';
    if (IS_DESKTOP_EXT) {
      document.documentElement.dataset.theme = resolvedTheme;
      document.documentElement.dataset.mpDesktopUi = PR.desktopUi === 'normal' ? 'normal' : 'tidewater';
    }
    if (pageWin.AndroidMedia && typeof pageWin.AndroidMedia.setThemeLight === 'function') {
      try { pageWin.AndroidMedia.setThemeLight(resolvedTheme === 'light' && !PR.extNative); } catch { }
    }
    if (pageWin.AndroidMedia && typeof pageWin.AndroidMedia.onExtStateChanged === 'function') {
      try {
        pageWin.AndroidMedia.onExtStateChanged(JSON.stringify({
          uiMode: IS_DESKTOP_EXT ? (PR.desktopUi === 'normal' ? 'normal' : 'tidewater') : (PR.extNative ? 'native' : (PR.peekWeb ? 'normal' : 'chordly')),
          theme: resolvedTheme,
          amoled: Boolean(PR.amoled),
          adBlock: PR.adBlock !== false,
        }));
      } catch { }
    }
    if (IS_DESKTOP_EXT && pageWin.__mpDesktopUi && typeof pageWin.__mpDesktopUi.onPrefsChanged === 'function') {
      try { pageWin.__mpDesktopUi.onPrefsChanged(); } catch { }
    }
    if (pageWin.AndroidMedia && typeof pageWin.AndroidMedia.setAdBlockEnabled === 'function') {
      try { pageWin.AndroidMedia.setAdBlockEnabled(PR.adBlock !== false); } catch { }
    }
    const micBtn = document.getElementById('mp-mic-btn');
    if (micBtn) micBtn.style.display = PR.voiceCmd ? '' : 'none';
    if (typeof S !== 'undefined') S.open = S.open || null;
    if (PR.adBlock === false) {
      if (SP_MEDIA.adActive) {
        SP_MEDIA.adActive = false;
        SP_MEDIA.adActiveSince = 0;
        adAttemptByUri.clear();
      }
      muteSpotifyMediaForAd(false);
    } else {
      adAttemptByUri.clear();
      lastAdDomCleanTs = 0;
      lastPromoDomScanTs = 0;
      removeSpotifyAdElements(true);
      setTimeout(() => { try { pollSpotifyRuntime(); } catch { } }, 80);
    }
    syncNativeDisplayRefreshInfo();
    applyPerfCssMetrics();
    if (pageWin.AndroidMedia && typeof pageWin.AndroidMedia.setPreferredRefreshRate === 'function') {
      try { pageWin.AndroidMedia.setPreferredRefreshRate(Number(PR.refreshRateHz || 0)); } catch { }
    }
    applyEqAndFxSettings();
    syncHardwareControlsToNative();
    enforceCacheLimitMb(PR.cacheLimitMb || 500, true);
    savePR();
    if (PR.peekWeb && !PR.extNative) {
      refreshNormalSpotifyOverlays();
    } else {
      closeNormalSpotifyOverlays();
    }
  }

  /* ================== SHARED ENGINE: SHUFFLE (3-WAY), CACHE LIMIT, EQ, STATS, ALARM, LOCAL SCAN, ARTIST PAGE, QUEUE DRAG ================== */
  const SHUFFLE_MODES = ['off', 'shuffle', 'smart'];
  const SHUFFLE_LABELS = {
    off: 'No Shuffle',
    shuffle: 'Playlist Shuffle',
    smart: 'Smart Shuffle',
  };

  function setShuffleMode(nextMode) {
    const mode = SHUFFLE_MODES.includes(nextMode) ? nextMode : 'off';
    S.shuffleMode = mode;
    S.shuffle = mode !== 'off';
    PR.shuffleMode = mode;
    savePR();

    // Sync queue order immediately with active shuffle mode so Queue UI reflects upcoming songs
    if (S.queue.length > 0) {
      const curId = getCurrentTrack()?.id || S.queue[S.qi] || '';
      if (!S.origQueue || !S.origQueue.length) S.origQueue = [...S.queue];
      const built = buildQueueForShuffleMode(S.origQueue, curId, mode);
      if (built.queue.length) {
        S.queue = built.queue;
        S.qi = built.qi;
        S.hist = [];
      }
      savePlaybackResumeState(true);
    }

    if (S.engine === 'spotify') {
      try {
        const pApi = getMwebBridges().playerApi;
        if (pApi && typeof pApi.setShuffle === 'function') Promise.resolve(pApi.setShuffle(mode !== 'off')).catch(() => { });
      } catch { }
      dispatchSpotifyStoreAction({ type: 'SET_SHUFFLE', shuffle: mode !== 'off' });
      if (!spRestPremiumBlocked && AUTH.accessToken && AUTH.deviceId) {
        pageFetch(`https://api.spotify.com/v1/me/player/shuffle?state=${mode !== 'off' ? 'true' : 'false'}&device_id=${encodeURIComponent(AUTH.deviceId)}`, {
          method: 'PUT',
          headers: spHeaders(false),
        }).then((r) => { if (r.status === 403) spRestPremiumBlocked = true; }).catch(() => { });
      }
    }
    document.querySelectorAll('#mp-root [data-shuf-mode]').forEach((btn) => {
      btn.setAttribute('data-shuf-mode', mode);
      btn.classList.toggle('on', mode !== 'off');
      btn.setAttribute('aria-label', SHUFFLE_LABELS[mode] || 'No Shuffle');
      if (btn.id === 'bshuf') {
        btn.style.color = mode === 'smart' ? '#4aa3ff' : (mode === 'shuffle' ? 'var(--ac, #1ed760)' : '');
      }
    });
    const qPane = document.getElementById('q');
    if (qPane && (S.mode === 'q' || qPane.childElementCount > 0)) {
      renderQueuePane();
    }
    if (SPN.queueOpen && typeof renderNormalQueue === 'function') {
      renderNormalQueue();
    }
    if (PR.peekWeb && typeof renderNormalShellPlaylist === 'function') {
      try {
        if (SPN.view === 'playlist') renderNormalShellPlaylist();
        if (SPN.npOpen) { lastNormalNpSig = ''; renderNormalNP(); }
      } catch { }
    }
  }

  function cycleShuffleMode(silent = false) {
    haptic('light');
    const curIdx = Math.max(0, SHUFFLE_MODES.indexOf(S.shuffleMode || 'off'));
    const next = SHUFFLE_MODES[(curIdx + 1) % SHUFFLE_MODES.length];
    setShuffleMode(next);
    updateUI();
    if (!silent) toast(SHUFFLE_LABELS[next]);
    return next;
  }

  // Web Audio Equalizer + Bass Boost + 8D Binaural Orbit + Dolby Atmos Spatial Audio + Crossfade Pipeline
  let audioCtx = null;
  let eqFilters = [];
  let masterGainNode = null;
  let spatialHeadShadowFilter = null;
  let spatialDepthGain = null;
  let spatialDelayL = null;
  let spatialDelayR = null;
  let spatialPannerNode = null;
  let msSplitterNode = null;
  let msMergerNode = null;
  let msMidGainL = null;
  let msMidGainR = null;
  let msSideGainL = null;
  let msSideGainR = null;
  let spatialDryGain = null;
  let spatialWetGain = null;
  let spatialConvolver = null;
  let spatialCompressor = null;
  let lastBuiltIrMode = '';
  let orbitRafId = 0;
  let orbitTheta = 0;
  let orbitLastMs = 0;
  let dspMirrorInFlightUri = '';
  const wiredMediaMap = new WeakMap();
  const EQ_BAND_FREQS = [60, 230, 910, 3600, 14000];
  const EQ_BAND_LABELS = ['60Hz', '230Hz', '910Hz', '3.6k', '14k'];
  const EQ_PRESETS = {
    flat: [0, 0, 0, 0, 0],
    bass: [8.5, 5.5, 0.5, -0.5, 1.0],
    vocal: [-3.0, 0.5, 5.0, 6.0, 2.0],
    treble: [-1.5, 0, 2.5, 5.5, 8.0],
    electronic: [6.0, 3.0, -1.5, 4.0, 6.0],
    rock: [4.5, 2.0, -1.5, 3.5, 5.5],
    atmos: [4.0, -1.5, 1.5, 3.5, 4.5],
  };

  function getActiveEqBands() {
    if (PR.eqPreset === 'custom' && Array.isArray(PR.customEq) && PR.customEq.length === 5) {
      return PR.customEq.map((v) => Math.max(-12, Math.min(12, Number(v) || 0)));
    }
    return EQ_PRESETS[PR.eqPreset || 'flat'] || EQ_PRESETS.flat;
  }

  function hasNonFlatAudioDsp() {
    const sm = PR.spatialMode === '8d' ? '8d' : (PR.spatialMode === 'atmos' ? 'atmos' : 'off');
    const b = getActiveEqBands();
    const anyEq = (PR.eqPreset && PR.eqPreset !== 'flat') || b.some((x) => Math.abs(Number(x) || 0) > 0.2);
    return sm !== 'off' || Boolean(PR.bassBoost) || Boolean(PR.monoAudio) || anyEq;
  }

  function buildSpatialImpulseBuffer(ctx, mode) {
    try {
      const sr = ctx.sampleRate || 44100;
      const is8d = mode === '8d';
      const durSec = is8d ? 1.12 : 0.52;
      const len = Math.max(1024, Math.floor(sr * durSec));
      const buf = ctx.createBuffer(2, len, sr);
      const decay = is8d ? 2.8 : 4.8;
      let seedL = 1337;
      let seedR = 7331;
      for (let ch = 0; ch < 2; ch++) {
        const data = buf.getChannelData(ch);
        let seed = ch === 0 ? seedL : seedR;
        let lp = 0;
        for (let i = 0; i < len; i++) {
          seed = (seed * 16807) % 2147483647;
          const white = (seed / 1073741823.5) - 1.0;
          const t = i / len;
          const env = Math.pow(1 - t, decay) * (i < sr * 0.015 ? i / (sr * 0.015) : 1);
          lp = lp * (is8d ? 0.62 : 0.48) + white * (is8d ? 0.38 : 0.52);
          data[i] = lp * env * (is8d ? 0.72 : 0.65);
        }
      }
      return buf;
    } catch {
      return null;
    }
  }

  let orbitTimerId = 0;
  let last8dAngleDeg = 0;
  let last8dPan = 0;
  let last8dItdUs = 0;
  let songInfoPipelineTimer = 0;

  function stopSongInfoPipelineTimer() {
    if (songInfoPipelineTimer) {
      clearInterval(songInfoPipelineTimer);
      songInfoPipelineTimer = 0;
    }
  }

  function stopSpatial8dOrbit() {
    if (orbitTimerId) {
      clearInterval(orbitTimerId);
      orbitTimerId = 0;
    }
    if (orbitRafId) {
      try { cancelAnimationFrame(orbitRafId); } catch { }
      orbitRafId = 0;
    }
    orbitLastMs = 0;
    last8dAngleDeg = 0;
    last8dPan = 0;
    last8dItdUs = 0;
    try {
      if (spatialPannerNode && audioCtx) spatialPannerNode.pan.setValueAtTime(0, audioCtx.currentTime);
      if (spatialHeadShadowFilter && audioCtx) spatialHeadShadowFilter.gain.setValueAtTime(0, audioCtx.currentTime);
      if (spatialDepthGain && audioCtx) spatialDepthGain.gain.setValueAtTime(1, audioCtx.currentTime);
      if (spatialDelayL && audioCtx) spatialDelayL.delayTime.setValueAtTime(0, audioCtx.currentTime);
      if (spatialDelayR && audioCtx) {
        spatialDelayR.delayTime.setValueAtTime(PR.spatialMode === 'atmos' && !PR.monoAudio ? 0.004 : 0, audioCtx.currentTime);
      }
    } catch { }
  }

  function startSpatial8dOrbit() {
    if (orbitTimerId || PR.spatialMode !== '8d' || !spatialPannerNode || !audioCtx) return;
    orbitLastMs = Date.now();
    orbitTimerId = setInterval(() => {
      if (PR.spatialMode !== '8d' || !spatialPannerNode || !audioCtx || S.engine !== 'local') {
        stopSpatial8dOrbit();
        return;
      }
      const nowMs = Date.now();
      const dt = Math.min(0.12, Math.max(0.01, (nowMs - (orbitLastMs || nowMs)) / 1000));
      orbitLastMs = nowMs;
      if (isCurrentPaused()) return;
      const period = PR.audio8dSpeed === 'fast' ? 4.2 : (PR.audio8dSpeed === 'slow' ? 10.5 : 6.8);
      orbitTheta = (orbitTheta + (2 * Math.PI * dt) / period) % (2 * Math.PI);
      const sinT = Math.sin(orbitTheta);
      const cosT = Math.cos(orbitTheta);
      const panVal = sinT * 0.94;
      const maxItd = 0.00052;
      const itdL = sinT > 0 ? sinT * maxItd : 0;
      const itdR = sinT < 0 ? (-sinT) * maxItd : 0;
      last8dAngleDeg = Math.round((orbitTheta * 180) / Math.PI) % 360;
      last8dPan = Number(panVal.toFixed(2));
      last8dItdUs = Math.round(Math.max(itdL, itdR) * 1e6);
      try {
        const nowT = audioCtx.currentTime;
        spatialPannerNode.pan.setTargetAtTime(panVal, nowT, 0.035);
        if (spatialDelayL) spatialDelayL.delayTime.setTargetAtTime(itdL, nowT, 0.025);
        if (spatialDelayR) spatialDelayR.delayTime.setTargetAtTime(itdR, nowT, 0.025);
        if (spatialHeadShadowFilter) {
          spatialHeadShadowFilter.gain.setTargetAtTime(cosT < 0 ? cosT * 6.2 : cosT * 1.1, nowT, 0.035);
        }
        if (spatialDepthGain) {
          spatialDepthGain.gain.setTargetAtTime(0.92 + cosT * 0.1, nowT, 0.035);
        }
      } catch { }
    }, 85);
  }

  function resumeAudioContextSafe() {
    if (audioCtx && audioCtx.state === 'suspended') {
      try { audioCtx.resume().catch(() => { }); } catch { }
    }
  }

  function isDrmOrVideoMedia(mediaEl) {
    if (!mediaEl) return true;
    if (mediaEl.dataset && mediaEl.dataset.mpLocal === '1') return false;
    try {
      if (mediaEl.mediaKeys) return true;
      if (SP_MEDIA.streamerPlayer?._currentContent?._protection) return true;
      if (String(mediaEl.tagName || '').toUpperCase() === 'VIDEO') return true;
      const srcStr = String(mediaEl.currentSrc || mediaEl.src || '');
      if (srcStr.startsWith('blob:')) return true;
    } catch { }
    return false;
  }

  function ensureWebAudioPipeline(mediaEl) {
    // Only process Lucent's local/regional <audio> element in Web Audio.
    // Never capture Spotify's Harmony/EME/MSE elements — doing so stalls or glitches hardware audio decoders.
    if (!mediaEl || !mediaEl.dataset || mediaEl.dataset.mpLocal !== '1') return false;
    if (mediaEl.dataset.mpAdMuted === '1') return false;
    try {
      const AC = pageWin.AudioContext || pageWin.webkitAudioContext || window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      if (!audioCtx) {
        try { audioCtx = new AC({ latencyHint: 'playback' }); }
        catch { audioCtx = new AC(); }
      }
      if (!eqFilters.length && audioCtx) {
        eqFilters = EQ_BAND_FREQS.map((f, idx) => {
          const biq = audioCtx.createBiquadFilter();
          biq.type = idx === 0 ? 'lowshelf' : (idx === EQ_BAND_FREQS.length - 1 ? 'highshelf' : 'peaking');
          biq.frequency.value = f;
          biq.Q.value = 1.05;
          return biq;
        });
        for (let i = 0; i < eqFilters.length - 1; i++) {
          eqFilters[i].connect(eqFilters[i + 1]);
        }

        spatialHeadShadowFilter = audioCtx.createBiquadFilter();
        spatialHeadShadowFilter.type = 'highshelf';
        spatialHeadShadowFilter.frequency.value = 3400;
        spatialHeadShadowFilter.gain.value = 0;
        eqFilters[eqFilters.length - 1].connect(spatialHeadShadowFilter);

        // Stereo Mid-Side Widener (Dolby Atmos) + Binaural ITD Delay (8D/Atmos) + StereoPanner
        msSplitterNode = audioCtx.createChannelSplitter(2);
        msMergerNode = audioCtx.createChannelMerger(2);
        msMidGainL = audioCtx.createGain();
        msMidGainR = audioCtx.createGain();
        msSideGainL = audioCtx.createGain();
        msSideGainR = audioCtx.createGain();
        spatialDelayL = typeof audioCtx.createDelay === 'function' ? audioCtx.createDelay(0.05) : null;
        spatialDelayR = typeof audioCtx.createDelay === 'function' ? audioCtx.createDelay(0.05) : null;
        spatialDepthGain = audioCtx.createGain();

        spatialHeadShadowFilter.connect(msSplitterNode);
        msSplitterNode.connect(msMidGainL, 0);
        msSplitterNode.connect(msMidGainR, 1);
        msSplitterNode.connect(msSideGainL, 0);
        msSplitterNode.connect(msSideGainR, 1);
        const mixL = audioCtx.createGain();
        const mixR = audioCtx.createGain();
        msMidGainL.connect(mixL);
        msSideGainR.connect(mixL);
        msMidGainR.connect(mixR);
        msSideGainL.connect(mixR);
        if (spatialDelayL && spatialDelayR) {
          mixL.connect(spatialDelayL);
          mixR.connect(spatialDelayR);
          spatialDelayL.connect(msMergerNode, 0, 0);
          spatialDelayR.connect(msMergerNode, 0, 1);
        } else {
          mixL.connect(msMergerNode, 0, 0);
          mixR.connect(msMergerNode, 0, 1);
        }

        spatialPannerNode = typeof audioCtx.createStereoPanner === 'function' ? audioCtx.createStereoPanner() : audioCtx.createGain();
        msMergerNode.connect(spatialDepthGain);
        spatialDepthGain.connect(spatialPannerNode);

        spatialDryGain = audioCtx.createGain();
        spatialWetGain = audioCtx.createGain();
        spatialConvolver = typeof audioCtx.createConvolver === 'function' ? audioCtx.createConvolver() : null;
        spatialDryGain.gain.value = 1;
        spatialWetGain.gain.value = 0;

        spatialCompressor = typeof audioCtx.createDynamicsCompressor === 'function' ? audioCtx.createDynamicsCompressor() : audioCtx.createGain();
        if (spatialCompressor.threshold) {
          spatialCompressor.threshold.value = -1;
          spatialCompressor.knee.value = 30;
          spatialCompressor.ratio.value = 1;
          spatialCompressor.attack.value = 0.01;
          spatialCompressor.release.value = 0.2;
        }

        masterGainNode = audioCtx.createGain();
        masterGainNode.gain.value = Math.max(0, Math.min(1, Number(PR.vol ?? 1)));

        spatialPannerNode.connect(spatialDryGain);
        spatialDryGain.connect(spatialCompressor);
        if (spatialConvolver) {
          spatialPannerNode.connect(spatialConvolver);
          spatialConvolver.connect(spatialWetGain);
          spatialWetGain.connect(spatialCompressor);
        }
        spatialCompressor.connect(masterGainNode);
        masterGainNode.connect(audioCtx.destination);
      }
      if (audioCtx && !wiredMediaMap.has(mediaEl) && typeof audioCtx.createMediaElementSource === 'function') {
        const spAp = SP_MEDIA.streamerPlayer?._audioProcessor;
        if (spAp && spAp._mediaElementSource?.mediaElement === mediaEl && spAp._audioContext) {
          wiredMediaMap.set(mediaEl, null);
        } else {
          const srcNode = audioCtx.createMediaElementSource(mediaEl);
          srcNode.connect(eqFilters[0] || masterGainNode || audioCtx.destination);
          wiredMediaMap.set(mediaEl, srcNode);
        }
      }
      resumeAudioContextSafe();
      return Boolean(audioCtx);
    } catch {
      return false;
    }
  }

  function applyEqAndFxSettings() {
    const preset = getActiveEqBands();
    const spatialMode = PR.spatialMode === '8d' ? '8d' : (PR.spatialMode === 'atmos' ? 'atmos' : 'off');
    const bassBoostDb = PR.bassBoost ? 6.5 : 0;
    const atmosExtra = spatialMode === 'atmos' ? [3.5, -1.8, 1.0, 2.5, 4.0] : [0, 0, 0, 0, 0];
    const fxRequested = hasNonFlatAudioDsp() || Number(PR.crossfadeSec || 0) > 0;
    try {
      if (fxRequested || audioCtx) {
        if (typeof A !== 'undefined' && A && typeof A.addEventListener === 'function') {
          ensureWebAudioPipeline(A);
        }
      }
      if (audioCtx && eqFilters.length) {
        eqFilters.forEach((f, i) => {
          f.gain.value = Math.max(-15, Math.min(15, (preset[i] || 0) + (i === 0 ? bassBoostDb : i === 1 ? Math.round(bassBoostDb * 0.5) : 0) + (atmosExtra[i] || 0)));
        });
        audioCtx.destination.channelCount = PR.monoAudio ? 1 : Math.min(2, audioCtx.destination.maxChannelCount || 2);

        if (msMidGainL && msMidGainR && msSideGainL && msSideGainR) {
          const wide = spatialMode === 'atmos' && !PR.monoAudio;
          const direct = wide ? 1.28 : 1.0;
          const cross = wide ? -0.32 : 0.0;
          msMidGainL.gain.value = direct;
          msMidGainR.gain.value = direct;
          msSideGainL.gain.value = cross;
          msSideGainR.gain.value = cross;
        }
        if (spatialDelayL && spatialDelayR && spatialMode !== '8d') {
          spatialDelayL.delayTime.value = 0;
          spatialDelayR.delayTime.value = spatialMode === 'atmos' && !PR.monoAudio ? 0.0055 : 0;
        }
        if (spatialDepthGain && spatialMode !== '8d') {
          spatialDepthGain.gain.value = spatialMode === 'atmos' ? 1.06 : 1.0;
        }

        if (spatialConvolver && spatialDryGain && spatialWetGain) {
          if ((spatialMode === '8d' || spatialMode === 'atmos') && !PR.monoAudio) {
            if (lastBuiltIrMode !== spatialMode || !spatialConvolver.buffer) {
              const ir = buildSpatialImpulseBuffer(audioCtx, spatialMode);
              if (ir) {
                spatialConvolver.buffer = ir;
                lastBuiltIrMode = spatialMode;
              }
            }
            spatialDryGain.gain.value = spatialMode === '8d' ? 0.84 : 0.90;
            spatialWetGain.gain.value = spatialMode === '8d' ? 0.28 : 0.22;
          } else {
            spatialDryGain.gain.value = 1.0;
            spatialWetGain.gain.value = 0.0;
          }
        }

        if (spatialCompressor && spatialCompressor.threshold) {
          if (spatialMode === 'atmos') {
            spatialCompressor.threshold.value = -15;
            spatialCompressor.knee.value = 16;
            spatialCompressor.ratio.value = 3.0;
            spatialCompressor.attack.value = 0.007;
            spatialCompressor.release.value = 0.15;
          } else if (PR.eqPreset === 'bass' || PR.bassBoost) {
            spatialCompressor.threshold.value = -9;
            spatialCompressor.knee.value = 20;
            spatialCompressor.ratio.value = 2.0;
          } else {
            spatialCompressor.threshold.value = -1;
            spatialCompressor.knee.value = 30;
            spatialCompressor.ratio.value = 1;
          }
        }

        if (spatialMode === '8d' && !PR.monoAudio && S.engine === 'local') {
          startSpatial8dOrbit();
        } else {
          stopSpatial8dOrbit();
        }
      }
      if (pageWin.AndroidMedia) {
        try {
          if (typeof pageWin.AndroidMedia.applyNativeAudioFxCustom === 'function') {
            pageWin.AndroidMedia.applyNativeAudioFxCustom(
              String(PR.eqPreset || 'flat'),
              Boolean(PR.bassBoost),
              spatialMode,
              JSON.stringify(preset),
              String(PR.audio8dSpeed || 'normal'),
              !isCurrentPaused()
            );
          } else if (typeof pageWin.AndroidMedia.applyNativeAudioFx === 'function') {
            pageWin.AndroidMedia.applyNativeAudioFx(String(PR.eqPreset || 'flat'), Boolean(PR.bassBoost), spatialMode);
          }
        } catch { }
      }
    } catch { }
  }

  function getNativeAudioPipelineTelemetry() {
    try {
      if (pageWin.AndroidMedia && typeof pageWin.AndroidMedia.getAudioPipelineJson === 'function') {
        const raw = pageWin.AndroidMedia.getAudioPipelineJson();
        if (raw) return JSON.parse(raw);
      }
    } catch { }
    return null;
  }

  function getAudioPipelineReport(track) {
    const t = track || getCurrentTrack() || {};
    const nat = getNativeAudioPipelineTelemetry();
    const bands = getActiveEqBands();
    const spatialMode = PR.spatialMode === '8d' ? '8d' : (PR.spatialMode === 'atmos' ? 'atmos' : 'off');
    const isLocalEngine = S.engine === 'local';
    const sa = isLocalEngine ? A : getSpotifyAudioEl();
    const srcKind = t.source === 'regional' ? `Regional ${t.region || 'PK'} Stream` : (t.source === 'local' ? 'Local Audio File' : 'Spotify Streaming');
    const fmtLabel = t.source === 'local'
      ? String(t.mime || t.ext || (t.name || '').split('.').pop() || 'Audio File').toUpperCase()
      : (t.source === 'regional' ? 'AAC / MP3 Stream' : 'Widevine EME / Ogg-AAC');
    const outRate = nat?.outputSampleRateHz || audioCtx?.sampleRate || 48000;
    const srcRate = t.sampleRate || (t.source === 'spotify' ? 44100 : (audioCtx?.sampleRate || 44100));
    const ctxRate = isLocalEngine ? (audioCtx?.sampleRate || outRate) : outRate;
    const frames = nat?.framesPerBuffer || 256;
    const chStr = PR.monoAudio ? 'Mono 1.0 (Summed)' : 'Stereo 2.0 (48k Frame Sync)';
    const spd = Number(S.speed || 1);
    const orbitDeg = isLocalEngine ? last8dAngleDeg : (nat?.orbitAngleDeg ?? 0);
    const orbitPan = isLocalEngine ? last8dPan : Number(nat?.orbitPan ?? 0);
    const panSide = orbitPan > 0.08 ? `R +${Math.round(orbitPan * 100)}%` : (orbitPan < -0.08 ? `L ${Math.round(orbitPan * 100)}%` : 'Center');

    const dspNodes = [];
    const eqSummary = EQ_BAND_LABELS.map((lbl, idx) => `${lbl}:${bands[idx] >= 0 ? '+' : ''}${Number(bands[idx] || 0).toFixed(1)}`).join(' · ');
    dspNodes.push(`5-Band EQ (${String(PR.eqPreset || 'flat').toUpperCase()}): ${eqSummary}`);
    if (PR.bassBoost) dspNodes.push('Bass Boost (+5.0 to +6.5 dB Low-Shelf)');
    if (spatialMode === '8d') {
      dspNodes.push(`8D Binaural Orbit (${String(PR.audio8dSpeed || 'normal').toUpperCase()}) · Azimuth ${orbitDeg}° · Pan ${panSide}${isLocalEngine && last8dItdUs ? ` · ITD ${last8dItdUs}µs` : ' · Dual-Ch HRTF Shadow'}`);
    } else if (spatialMode === 'atmos') {
      dspNodes.push(`Dolby Atmos Spatial (${isLocalEngine ? 'M/S Widener + Haas + Convolver' : 'Virtualizer + Presence Curve'})`);
    } else {
      dspNodes.push('Spatializer: Stereo Direct');
    }
    if (PR.crossfadeSec > 0) dspNodes.push(`Crossfade: ${PR.crossfadeSec}s`);

    return [
      {
        stage: 'Track Info',
        badge: fmtLabel,
        summary: `${t.title || 'No track loaded'} · ${t.artist || 'Unknown Artist'}`,
        detail: `${srcKind} · Duration ${fmt(getCurrentDuration())}${t.album ? ` · ${t.album}` : ''}`,
      },
      {
        stage: 'Decoder',
        badge: isLocalEngine ? (audioCtx ? 'MediaElement Float32' : 'HTMLAudio Decoder') : 'Widevine CDM AudioTrack',
        summary: isLocalEngine
          ? `Decoded ${chStr} (${sa?.readyState >= 2 ? 'Ready · Buffered' : 'Buffering'})`
          : `Hardware DRM Stream Decoder · ${chStr}`,
        detail: nat?.outputDevice ? `Routing -> ${nat.outputDevice}` : 'Active Web Audio / Media Pipeline',
      },
      {
        stage: 'Resampler',
        badge: `${(outRate / 1000).toFixed(1)} kHz`,
        summary: srcRate !== outRate
          ? `${(srcRate / 1000).toFixed(1)} kHz -> ${(ctxRate / 1000).toFixed(1)} kHz -> ${(outRate / 1000).toFixed(1)} kHz Sinc`
          : `Bit-Matched ${(outRate / 1000).toFixed(1)} kHz Pass-through`,
        detail: `Buffer ${frames} frames · Tempo ${spd}x · Pitch-preserved`,
      },
      {
        stage: 'DSP',
        badge: isLocalEngine
          ? (audioCtx ? 'WebAudio Float32' : 'Bypassed')
          : (nat?.backend || 'Native DSP'),
        summary: dspNodes[0],
        detail: dspNodes.slice(1).join(' | '),
      },
    ];
  }

  function renderPipelineStagesInto(container, track) {
    if (!container) return;
    const stages = getAudioPipelineReport(track);
    clearEl(container);
    container.appendChild(el('div', { className: 'pipe-title' }, [
      el('span', { text: 'Audio Signal Pipeline' }),
      el('span', { style: 'font-size:11px;opacity:.85', text: PR.spatialMode === '8d' ? '8D LIVE' : '4-STAGE' }),
    ]));
    stages.forEach((st, idx) => {
      container.appendChild(el('div', { className: 'pipe-stage' }, [
        el('div', { className: 'pipe-stage-hd' }, [
          el('span', { className: 'pipe-stage-name', text: `${idx + 1}. ${st.stage}` }),
          el('span', { className: 'pipe-badge', text: st.badge }),
        ]),
        el('div', { className: 'pipe-sub', text: st.summary }),
        st.detail ? el('div', { className: 'pipe-sub', style: 'opacity:.76;margin-top:2px', text: st.detail }) : null,
      ]));
      if (idx < stages.length - 1) {
        container.appendChild(el('div', { className: 'pipe-arrow', text: '↓' }));
      }
    });
  }

  function buildLiveAudioPipelineCard(track) {
    const wrap = el('div', { className: 'pipe-wrap', id: 'mp-audio-pipeline-card' });
    renderPipelineStagesInto(wrap, track);
    stopSongInfoPipelineTimer();
    songInfoPipelineTimer = setInterval(() => {
      if (!wrap.isConnected) {
        stopSongInfoPipelineTimer();
        return;
      }
      renderPipelineStagesInto(wrap, track);
    }, 350);
    return wrap;
  }

  function reconnectAudioEngine(silent = false) {
    try {
      SP_MEDIA.adActive = false;
      SP_MEDIA.stallRecoveryCount = 0;
      stallWatchRecoveryAttempts = 0;
      stallWatchSinceTs = 0;
      SP_MEDIA.trackSwitchTs = 0;
      if (typeof invalidatePlaybackBridges === 'function') invalidatePlaybackBridges();
      else if (typeof resetMwebBridgeRefs === 'function') resetMwebBridgeRefs();
      getMwebBridges();
      if (typeof ensureDesktopPlayerSubscription === 'function') {
        ensureDesktopPlayerSubscription(true);
      }
      if (SP_MEDIA.streamerPlayer && typeof SP_MEDIA.streamerPlayer._activateElement === 'function') {
        Promise.resolve(SP_MEDIA.streamerPlayer._activateElement()).catch(() => { });
      }
      applyEqAndFxSettings();
      resumeAudioContextSafe();
      pollSpotifyRuntime();
      if (!silent) toast('Audio engine reconnected');
      return true;
    } catch {
      return false;
    }
  }

  function exportLibraryBackup(format = 'json') {
    const pls = getAllPlaylists();
    const liked = getLikedTrackIds().map((id) => getTrack(id)).filter(Boolean);
    let body = '';
    if (format === 'm3u') {
      const lines = ['#EXTM3U'];
      for (const t of [...liked, ...S.tracks.slice(0, 200)]) {
        lines.push(`#EXTINF:${Math.round(t.dur || 180)},${t.artist || 'Artist'} - ${t.title || 'Track'}`);
        lines.push(t.uri || t.src || t.id);
      }
      body = lines.join('\n');
    } else {
      body = JSON.stringify({
        exportedAt: new Date().toISOString(),
        liked: liked.map((t) => ({ id: t.id, title: t.title, artist: t.artist, uri: t.uri })),
        playlists: pls.map((p) => ({ name: p.name, owner: p.owner, isLocal: Boolean(p.isLocal), ids: p.ids || [] })),
        stats: STATS,
      }, null, 2);
    }
    if (pageWin.AndroidMedia && typeof pageWin.AndroidMedia.shareSong === 'function') {
      pageWin.AndroidMedia.shareSong(`Lucent Backup (${format.toUpperCase()})`, body.slice(0, 6000), '');
      toast(`Backup ready (${format.toUpperCase()})`);
      return;
    }
    try {
      const blob = new Blob([body], { type: format === 'm3u' ? 'audio/x-mpegurl' : 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = el('a', { href: url, download: `lucent-backup.${format}` });
      document.body.appendChild(a);
      a.click();
      a.remove();
      toast(`Exported lucent-backup.${format}`);
    } catch { toast('Export prepared'); }
  }

  pageWin.__mpOnImageSaved = function (ok, fileName, err) {
    if (ok) toast(`Saved to Pictures/Lucent/${fileName || 'card.png'}`);
    else toast(err || 'Could not save image');
  };

  function openImageCardPreviewModal(title, dataUrl, fileName, caption) {
    if (!dataUrl) return toast('Could not render image');
    const previewImg = el('img', {
      src: dataUrl,
      alt: title,
      style: 'width:100%;max-height:54dvh;object-fit:contain;border-radius:16px;margin-bottom:14px;display:block;background:#0a0a0d',
    });
    const isNorm = Boolean(PR.peekWeb);
    const shareBtn = el('button', {
      type: 'button',
      className: isNorm ? 'btn-primary-green' : 'ch-btn',
      style: 'flex:1',
      text: 'Share Image',
    });
    shareBtn.addEventListener('click', () => {
      if (pageWin.AndroidMedia && typeof pageWin.AndroidMedia.shareImageDataUrl === 'function') {
        pageWin.AndroidMedia.shareImageDataUrl(dataUrl, caption || title);
        toast('Opening share sheet…');
      } else if (navigator.share) {
        fetch(dataUrl).then((r) => r.blob()).then((b) => {
          const file = new File([b], fileName || 'lucent-card.png', { type: 'image/png' });
          navigator.share({ title, text: caption || title, files: [file] }).catch(() => { });
        }).catch(() => { });
      } else {
        toast('Save the image to share from device gallery');
      }
    });
    const saveBtn = el('button', {
      type: 'button',
      className: isNorm ? 'spn-pill-btn' : 'ch-btn sec',
      style: 'flex:1',
      text: 'Save to Device',
    });
    saveBtn.addEventListener('click', () => {
      if (pageWin.AndroidMedia && typeof pageWin.AndroidMedia.saveImageDataUrl === 'function') {
        pageWin.AndroidMedia.saveImageDataUrl(dataUrl, fileName || `lucent_${Date.now()}.png`);
      } else {
        const a = el('a', { href: dataUrl, download: fileName || 'lucent-card.png' });
        a.click();
        toast('Downloading PNG…');
      }
    });
    const nodes = [
      previewImg,
      el('div', { style: 'display:flex;gap:10px' }, [saveBtn, shareBtn]),
    ];
    if (isNorm && typeof openNormalModal === 'function') openNormalModal(title, nodes);
    else openModal(title, nodes);
  }

  async function renderLyricQuotePosterDataUrl(t, selectedLines) {
    const W = 820;
    const H = 1040;
    const cvs = document.createElement('canvas');
    cvs.width = W;
    cvs.height = H;
    const ctx = cvs.getContext('2d');
    if (!ctx) return '';
    const [c1, c2] = trackColors(t);
    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, c1 || '#2c3e50');
    grad.addColorStop(0.55, '#121216');
    grad.addColorStop(1, c2 || '#0b0b0e');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = 'rgba(0,0,0,0.42)';
    ctx.beginPath();
    ctx.roundRect(42, 42, W - 84, H - 84, 34);
    ctx.fill();

    const covImg = await loadImageForCanvas(t.cover || '');
    if (covImg) {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(78, 82, 86, 86, 16);
      ctx.clip();
      ctx.drawImage(covImg, 78, 82, 86, 86);
      ctx.restore();
    } else {
      ctx.fillStyle = '#27272e';
      ctx.beginPath();
      ctx.roundRect(78, 82, 86, 86, 16);
      ctx.fill();
    }
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 34px sans-serif';
    ctx.fillText(String(t.title || 'Song').slice(0, 24), 184, 120);
    ctx.fillStyle = '#d4d4d8';
    ctx.font = '24px sans-serif';
    ctx.fillText(String(t.artist || 'Artist').slice(0, 32), 184, 156);

    const linesToDraw = (Array.isArray(selectedLines) && selectedLines.length ? selectedLines : [t.title || '♪']).slice(0, 6);
    ctx.fillStyle = '#ffffff';
    ctx.font = linesToDraw.length >= 4 ? 'bold 34px sans-serif' : 'bold 42px sans-serif';
    const lineH = linesToDraw.length >= 4 ? 46 : 56;
    const maxW = W - 156;
    const wrapped = [];
    for (const rawL of linesToDraw) {
      const words = String(rawL || '').trim().split(/\s+/).filter(Boolean);
      let cur = '';
      for (const w of words) {
        const test = cur ? `${cur} ${w}` : w;
        if (ctx.measureText(test).width > maxW && cur) {
          wrapped.push(cur);
          cur = w;
        } else {
          cur = test;
        }
      }
      if (cur) wrapped.push(cur);
      if (wrapped.length >= 11) break;
    }
    const blockH = wrapped.length * lineH;
    let y = Math.max(255, Math.round(540 - blockH / 2));
    for (const ln of wrapped.slice(0, 12)) {
      ctx.fillText(ln, 78, y);
      y += lineH;
    }

    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.font = '600 20px sans-serif';
    ctx.fillText('Shared from Lucent', 78, H - 84);
    ctx.fillStyle = '#1ed760';
    ctx.font = '800 22px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('LUCENT', W - 78, H - 84);
    try { return cvs.toDataURL('image/png'); } catch { return ''; }
  }

  function shareLyricQuoteCard(track, lyricLine) {
    const t = track || getCurrentTrack();
    if (!t) return toast('Play a song first');
    const taKey = `${t.title}|${t.artist || ''}`;
    const fullKey = lyricsTrackKey(t) || taKey;
    const picked = lyrOverrides[taKey] || lyrCache.get(fullKey) || lyrCache.get(taKey);
    let parsedLines = [];
    if (picked && picked.text) {
      parsedLines = parseLyrics(picked.text);
    } else if (t.id && getCurrentTrack()?.id === t.id && Array.isArray(LY) && LY.length) {
      parsedLines = LY;
    }
    let allLines = parsedLines.map((l) => String(l.s || '').trim()).filter(Boolean);
    const startIdx = Math.max(0, activeLyricIdx || 0);
    const chosenIndices = new Set();
    if (lyricLine) {
      const idx = allLines.findIndex((s) => s === lyricLine);
      if (idx >= 0) chosenIndices.add(idx);
    }
    if (!chosenIndices.size && allLines.length) {
      for (let i = startIdx; i < Math.min(allLines.length, startIdx + 3); i++) chosenIndices.add(i);
    }

    const srcRow = el('div', { style: 'display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px;font-size:12px;color:var(--mut,#a1a1aa)' }, [
      el('span', { id: 'mp-share-lyr-prov', text: `Lyrics: ${picked?.label || (PR.lyrProv && PR.lyrProv !== 'auto' ? PR.lyrProv.toUpperCase() : 'Auto')}` }),
      el('button', {
        type: 'button',
        style: 'color:var(--ac,#1ed760);font-weight:700;font-size:12px;cursor:pointer',
        text: 'Switch provider ›',
      }),
    ]);
    srcRow.querySelector('button')?.addEventListener('click', () => {
      if (PR.peekWeb && typeof closeNormalModal === 'function') closeNormalModal();
      else closeModal();
      openLyricsChooserSheet();
    });

    const customInp = el('input', {
      type: 'text',
      className: PR.peekWeb ? 'spn-fld' : 'in',
      placeholder: 'Or type custom lyric quote…',
      value: allLines.length ? '' : (lyricLine || t.title),
      style: 'margin:0 0 10px',
    });
    const listWrap = el('div', { style: 'max-height:240px;overflow-y:auto;margin-bottom:12px;border-radius:12px;background:rgba(255,255,255,.04);padding:6px' });
    const countLbl = el('small', { style: 'display:block;color:var(--mut,#a1a1aa);margin-bottom:8px' });

    const refreshList = () => {
      clearEl(listWrap);
      countLbl.textContent = allLines.length
        ? `Select 1–6 lyric lines (${chosenIndices.size} selected)`
        : 'Loading lyrics for selected provider…';
      allLines.forEach((lineTxt, idx) => {
        const picked = chosenIndices.has(idx);
        const row = el('button', {
          type: 'button',
          style: `width:100%;display:flex;align-items:center;gap:10px;padding:9px 10px;border-radius:10px;text-align:left;margin-bottom:4px;background:${picked ? 'rgba(255,255,255,0.14)' : 'transparent'};color:#fff;font-size:13.5px;line-height:1.3`,
        }, [
          el('span', {
            style: `width:18px;height:18px;border-radius:50%;border:1.5px solid ${picked ? '#fff' : 'rgba(255,255,255,.35)'};background:${picked ? '#fff' : 'transparent'};color:#000;display:grid;place-items:center;font-size:11px;font-weight:800;flex:none`,
            text: picked ? '✓' : '',
          }),
          el('span', { style: 'flex:1', text: lineTxt }),
        ]);
        row.addEventListener('click', () => {
          if (chosenIndices.has(idx)) {
            chosenIndices.delete(idx);
          } else {
            if (chosenIndices.size >= 6) return toast('Select up to 6 lines');
            chosenIndices.add(idx);
          }
          refreshList();
        });
        listWrap.appendChild(row);
      });
    };
    refreshList();

    const makeCardBtn = el('button', {
      type: 'button',
      className: PR.peekWeb ? 'btn-primary-green' : 'ch-btn',
      style: 'width:100%',
      text: 'Create Lyric Image',
    });
    makeCardBtn.addEventListener('click', async () => {
      const picked = allLines.length
        ? Array.from(chosenIndices).sort((a, b) => a - b).map((i) => allLines[i]).filter(Boolean)
        : [];
      const custom = (customInp.value || '').trim();
      const lines = custom ? [custom, ...picked] : (picked.length ? picked : [lyricLine || t.title]);
      makeCardBtn.disabled = true;
      makeCardBtn.textContent = 'Rendering Card…';
      const dataUrl = await renderLyricQuotePosterDataUrl(t, lines);
      makeCardBtn.disabled = false;
      makeCardBtn.textContent = 'Create Lyric Image';
      const safeSlug = String(t.title || 'lyrics').replace(/[^a-zA-Z0-9]+/g, '_').slice(0, 24);
      openImageCardPreviewModal('Lyric Quote Card', dataUrl, `lucent_lyrics_${safeSlug}.png`, `${t.title} – ${t.artist}`);
    });

    const modalNodes = [srcRow, countLbl, listWrap, customInp, makeCardBtn];
    if (!allLines.length) listWrap.style.display = 'none';
    if (!allLines.length && t.title) {
      queryLyricsProvider(PR.lyrProv || 'auto', t.title, t.artist || '', { trackId: getLyricsSpotifyTrackId(t) }).then((res) => {
        const best = res?.candidates?.[0] || null;
        if (best?.text && listWrap.isConnected) {
          const entry = { ...best, candidates: res.candidates || [] };
          lyrCache.set(fullKey, entry);
          lyrCache.set(taKey, entry);
          allLines = parseLyrics(best.text).map((l) => String(l.s || '').trim()).filter(Boolean);
          chosenIndices.clear();
          for (let i = 0; i < Math.min(allLines.length, 3); i++) chosenIndices.add(i);
          listWrap.style.display = '';
          const lbl = document.getElementById('mp-share-lyr-prov');
          if (lbl) lbl.textContent = `Lyrics: ${best.label || (PR.lyrProv || 'Auto')}`;
          refreshList();
        }
      }).catch(() => { });
    }
    if (PR.peekWeb && typeof openNormalModal === 'function') openNormalModal('Select Lyrics to Share', modalNodes);
    else openModal('Select Lyrics to Share', modalNodes);
  }

  function buildCacheLimitControl(onChanged) {
    const valMb = getCacheLimitMb();
    const st = getOfflineCacheStats();
    const statsLine = (limitMb, curSt) => `Cache Limit: ${formatSizeMbLabel(limitMb)} · Used ${formatSizeMbLabel(curSt.totalMb)} (${curSt.trackCount} files)`;
    const labelEl = el('small', {
      style: 'display:block;color:var(--mut,#b3b3b3);margin-bottom:6px',
      text: statsLine(valMb, st),
    });
    const range = el('input', {
      type: 'range',
      className: 'ch-range',
      min: '100',
      max: '4096',
      step: '50',
      value: String(Math.max(100, Math.min(4096, valMb))),
      'aria-label': 'Cache size limit in MB',
    });
    range.addEventListener('input', () => {
      const next = Number(range.value) || 500;
      labelEl.textContent = statsLine(next, getOfflineCacheStats());
    });
    range.addEventListener('change', () => {
      const next = Number(range.value) || 500;
      enforceCacheLimitMb(next, false);
      labelEl.textContent = statsLine(getCacheLimitMb(), getOfflineCacheStats());
      if (typeof onChanged === 'function') onChanged(next);
    });
    return el('div', { style: 'padding:10px 4px 14px' }, [labelEl, range]);
  }

  function buildQueueOrderFromState() {
    const up = [...(S.upNext || [])];
    const filtered = [...(S.queue || [])];
    const curId = getCurrentTrack()?.id || (S.qi >= 0 ? S.queue[S.qi] : '') || '';
    const curPos = curId ? filtered.indexOf(curId) : -1;
    const main = curPos > 0 ? [...filtered.slice(curPos), ...filtered.slice(0, curPos)] : filtered;
    const headId = curId || main[0] || '';
    const tailContext = headId ? main.slice(main[0] === headId ? 1 : 0) : main;
    const all = headId ? [headId, ...up, ...tailContext] : [...up, ...tailContext];
    return {
      headId,
      hasCurHead: Boolean(headId),
      upStart: headId ? 1 : 0,
      up,
      main,
      all,
    };
  }

  function commitReorderedQueueList(newAllIds, upCount, upStart = 0) {
    const curId = getCurrentTrack()?.id || '';
    const safeStart = Math.max(0, Math.min(upStart, newAllIds.length));
    const clampedUp = Math.max(0, Math.min(upCount, newAllIds.length - safeStart));
    if (clampedUp === 0) {
      S.upNext = [];
      S.queue = [...newAllIds];
    } else {
      S.upNext = newAllIds.slice(safeStart, safeStart + clampedUp);
      S.queue = [...newAllIds.slice(0, safeStart), ...newAllIds.slice(safeStart + clampedUp)];
    }
    if ((S.shuffleMode || 'off') === 'off') {
      S.origQueue = [...S.queue];
    }
    if (curId && S.queue.includes(curId)) {
      S.qi = S.queue.indexOf(curId);
    } else if (S.qi >= S.queue.length) {
      S.qi = Math.max(0, S.queue.length - 1);
    }
    savePlaybackResumeState(true);
  }

  function makeQueueReorderList(containerEl, opts = {}) {
    if (!containerEl) return;

    const shufMode = S.shuffleMode || 'off';
    const state = buildQueueOrderFromState();
    const overflowTail = state.all.slice(42);
    const orderedIds = state.all.slice(0, 42);
    const upStart = state.upStart || 0;
    const upBoundary = Math.min(state.up.length, Math.max(0, orderedIds.length - upStart));
    const curTrack = getCurrentTrack();
    const nextHeadId = curTrack?.id || orderedIds[0] || '';
    const qSig = `${orderedIds.join(',')}|${nextHeadId}|${upStart}|${upBoundary}|${shufMode}|${S.rep || 0}|${opts.headClass || 'qh'}`;

    let qState = containerEl._mpQState;
    if (!qState || !qState.listWrap || qState.listWrap.parentNode !== containerEl || qState.headClass !== (opts.headClass || 'qh')) {
      clearEl(containerEl);
      const shufBtn = el('button', {
        type: 'button',
        className: shufMode !== 'off' ? 'on' : '',
        'data-q-shuf': shufMode,
        text: SHUFFLE_LABELS[shufMode] || 'No Shuffle',
      });
      shufBtn.addEventListener('click', () => {
        cycleShuffleMode();
        makeQueueReorderList(containerEl, { ...opts, force: true });
      });

      const rpBtn = el('button', {
        type: 'button',
        className: S.rep ? 'on' : '',
        'data-q-rep': String(S.rep || 0),
        text: 'Repeat' + ['', ': all', ': one'][S.rep || 0],
      });
      rpBtn.addEventListener('click', () => {
        ACT.rep();
        makeQueueReorderList(containerEl, { ...opts, force: true });
      });

      const clrBtn = el('button', {
        type: 'button',
        'data-q-clr': '1',
        text: 'Clear Up Next',
      });
      clrBtn.addEventListener('click', () => {
        S.upNext = [];
        savePlaybackResumeState(true);
        makeQueueReorderList(containerEl, { ...opts, force: true });
        toast('Up Next cleared');
      });

      const headEl = el('div', { className: opts.headClass || 'qh', 'data-q-head': '1' }, [shufBtn, rpBtn, clrBtn]);
      const emptyEl = el('p', { style: 'color:var(--mut,#b3b3b3);padding:14px 0;display:none', text: 'Queue is empty.' });
      const listWrap = el('div', { className: 'q-drag-list', 'data-q-list': '1' });
      containerEl.appendChild(headEl);
      containerEl.appendChild(emptyEl);
      containerEl.appendChild(listWrap);

      qState = {
        headClass: opts.headClass || 'qh',
        headEl,
        shufBtn,
        rpBtn,
        emptyEl,
        listWrap,
        orderedIds: [],
        overflowTail: [],
        upStart: 0,
        upBoundary: 0,
        prevHeadId: '',
        sig: '',
        onReorder: opts.onReorder,
      };
      containerEl._mpQState = qState;
    } else {
      if (!opts.force && qState.sig === qSig) return;
      qState.onReorder = opts.onReorder;
      qState.shufBtn.className = shufMode !== 'off' ? 'on' : '';
      qState.shufBtn.setAttribute('data-q-shuf', shufMode);
      qState.shufBtn.textContent = SHUFFLE_LABELS[shufMode] || 'No Shuffle';
      qState.rpBtn.className = S.rep ? 'on' : '';
      qState.rpBtn.setAttribute('data-q-rep', String(S.rep || 0));
      qState.rpBtn.textContent = 'Repeat' + ['', ': all', ': one'][S.rep || 0];
    }

    const listWrap = qState.listWrap;
    const prevHeadId = qState.prevHeadId;
    qState.orderedIds = [...orderedIds];
    qState.overflowTail = overflowTail;
    qState.upStart = upStart;
    qState.upBoundary = upBoundary;
    qState.prevHeadId = nextHeadId;
    qState.sig = qSig;

    if (!orderedIds.length) {
      clearEl(listWrap);
      qState.emptyEl.style.display = 'block';
      return;
    }
    qState.emptyEl.style.display = 'none';

    let dragState = null;

    const syncLiveRowIndices = () => {
      const liveRows = Array.from(listWrap.querySelectorAll('.q-drag-row:not(.q-exiting):not(.q-exiting-prep)'));
      liveRows.forEach((node, i) => {
        node._mpIdx = i;
        const gb = node.querySelector('.q-grip');
        if (gb) gb.setAttribute('data-q-grip', String(i));
      });
    };

    const getMinDragIdx = () => {
      const cId = getCurrentTrack()?.id || '';
      return (cId && qState.orderedIds[0] === cId) ? 1 : 0;
    };

    const removeQueueRow = (rowNode) => {
      if (!rowNode || rowNode.classList.contains('cur')) return;
      const trackId = rowNode._mpId || rowNode.dataset?.qId || '';
      const rowIdx = Number(rowNode._mpIdx);
      if (rowNode._mpIsUp) {
        const upIdx = Math.max(0, rowIdx - (qState.upStart || 0));
        if (S.upNext[upIdx] === trackId) {
          S.upNext.splice(upIdx, 1);
        } else {
          const fallbackUp = S.upNext.indexOf(trackId);
          if (fallbackUp >= 0) S.upNext.splice(fallbackUp, 1);
        }
      } else {
        const startAt = Math.max(0, (S.qi || 0) + 1);
        let qIdx = S.queue.indexOf(trackId, startAt);
        if (qIdx < 0 && S.queue.length > 0 && S.queue[S.qi] !== trackId) {
          qIdx = S.queue.indexOf(trackId);
        }
        if (qIdx >= 0) {
          S.queue.splice(qIdx, 1);
          if (qIdx < S.qi) S.qi = Math.max(0, S.qi - 1);
        }
        if (Array.isArray(S.origQueue) && S.origQueue.length) {
          const oIdx = S.origQueue.lastIndexOf(trackId);
          if (oIdx >= 0 && oIdx !== S.qi) S.origQueue.splice(oIdx, 1);
        }
      }
      savePlaybackResumeState(true);
      haptic('light');
      makeQueueReorderList(containerEl, { ...opts, force: true });
      if (typeof qState.onReorder === 'function') qState.onReorder(qState.orderedIds);
    };

    const swapPositions = (fromIdx, toIdx) => {
      const minIdx = getMinDragIdx();
      const ids = qState.orderedIds;
      if (fromIdx === toIdx || fromIdx < minIdx || toIdx < minIdx || fromIdx >= ids.length || toIdx >= ids.length) return false;
      const moved = ids.splice(fromIdx, 1)[0];
      ids.splice(toIdx, 0, moved);
      const rows = Array.from(listWrap.querySelectorAll('.q-drag-row:not(.q-exiting):not(.q-exiting-prep)'));
      const movedNode = rows[fromIdx];
      const displacedNode = rows[toIdx];
      const refNode = fromIdx < toIdx ? displacedNode?.nextSibling : displacedNode;
      if (movedNode) listWrap.insertBefore(movedNode, refNode || null);
      if (displacedNode && dragState) {
        const shiftPx = (fromIdx < toIdx ? 1 : -1) * (dragState.rowHeight || 56);
        displacedNode.style.transition = 'none';
        displacedNode.style.transform = `translate3d(0, ${shiftPx}px, 0)`;
        void displacedNode.offsetHeight;
        displacedNode.style.transition = 'transform 180ms cubic-bezier(0.22, 1, 0.36, 1)';
        displacedNode.style.transform = '';
      }
      syncLiveRowIndices();
      commitReorderedQueueList([...ids, ...(qState.overflowTail || [])], qState.upBoundary, qState.upStart);
      const cId = getCurrentTrack()?.id || ids[0] || '';
      qState.sig = `${ids.join(',')}|${cId}|${qState.upStart}|${qState.upBoundary}|${S.shuffleMode || 'off'}|${S.rep || 0}|${qState.headClass}`;
      haptic('light');
      if (typeof qState.onReorder === 'function') qState.onReorder(ids);
      return true;
    };

    const createRowEl = (tr) => {
      const cv = makeCv(tr);
      try {
        const cvImg = cv && cv.querySelector('img');
        if (cvImg) {
          cvImg.loading = 'lazy';
          cvImg.decoding = 'async';
        }
      } catch { }
      const bEl = el('b', { text: tr.title });
      const smEl = el('small', { text: tr.artist || 'Spotify' });
      const remBtn = el('button', {
        type: 'button',
        className: 'q-rem',
        'aria-label': `Remove ${tr.title} from queue`,
      }, [svgIcSize('spX', 14)]);
      remBtn.addEventListener('click', (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        removeQueueRow(rowEl);
      });
      const mainBtn = el('button', { type: 'button', className: 'q-drag-main' }, [
        cv,
        el('div', { className: 'q-drag-meta' }, [bEl, smEl]),
      ]);
      const gripBtn = el('button', {
        type: 'button',
        className: 'q-grip',
        'data-q-grip': '0',
        'aria-label': `Drag to reorder ${tr.title}`,
      }, [svgIc('grip')]);

      const rowEl = el('div', {
        className: 'q-drag-row',
        'data-q-id': tr.id,
        'data-track-id': tr.id,
      }, [remBtn, mainBtn, gripBtn]);
      rowEl._mpRem = remBtn;
      rowEl._mpTitleEl = bEl;
      rowEl._mpSubEl = smEl;
      rowEl._mpGrip = gripBtn;

      mainBtn.addEventListener('click', () => {
        const trackObj = getTrack(rowEl._mpId) || tr;
        if (rowEl._mpIsUp) {
          const upIdx = (rowEl._mpIdx || 0) - (qState.upStart || 0);
          const curT = getCurrentTrack();
          if (curT?.id) pushPlayedHistory(curT.id);
          S.upNext = (S.upNext || []).slice(Math.max(0, upIdx) + 1);
          playResolvedTrackById(trackObj.id, {
            contextUri: S.activeContextUri || null,
            clearContext: !S.activeContextUri,
            oneOff: !S.activeContextUri,
          });
          refreshQueueViewsIfOpen();
          return;
        }
        const ctxMain = buildQueueOrderFromState().main;
        const jumpIdx = ctxMain.indexOf(trackObj.id);
        if (jumpIdx >= 0) {
          playIds(ctxMain, jumpIdx, { contextUri: S.activeContextUri || null, preserveOrder: true });
        } else {
          playOneOffTrack(trackObj);
        }
      });

      const getClientY = (ev) => ev?.touches?.[0]?.clientY ?? ev?.changedTouches?.[0]?.clientY ?? ev?.clientY ?? 0;

      const startDrag = (ev) => {
        const evKind = ev?.type?.startsWith('touch') ? 'touch' : 'pointer';
        if (dragState && dragState.kind !== evKind) return;
        if (ev.cancelable && typeof ev.preventDefault === 'function') ev.preventDefault();
        ev.stopPropagation();
        if (evKind === 'pointer' && typeof gripBtn.setPointerCapture === 'function' && ev.pointerId !== undefined) {
          try { gripBtn.setPointerCapture(ev.pointerId); } catch { }
        }
        const liveRows = Array.from(listWrap.querySelectorAll('.q-drag-row:not(.q-exiting):not(.q-exiting-prep)'));
        const curIdx = liveRows.indexOf(rowEl);
        if (curIdx < getMinDragIdx()) return;
        const rectH = typeof rowEl.getBoundingClientRect === 'function' ? rowEl.getBoundingClientRect().height : 56;
        dragState = {
          kind: evKind,
          rowEl,
          idx: curIdx,
          anchorY: getClientY(ev),
          rowHeight: rectH || 56,
        };
        rowEl.classList.add('dragging');
        rowEl.style.transition = 'none';
        rowEl.style.transform = 'translate3d(0, 0, 0) scale(1.02)';
        haptic('medium');
      };

      const moveDrag = (ev) => {
        if (!dragState || dragState.rowEl !== rowEl) return;
        if (ev.cancelable && typeof ev.preventDefault === 'function') ev.preventDefault();
        const y = getClientY(ev);
        const rowH = dragState.rowHeight || 56;
        const stepPx = Math.max(24, Math.min(60, rowH * 0.52));
        const maxLen = qState.orderedIds.length;
        const minIdx = getMinDragIdx();
        let dy = y - dragState.anchorY;
        if (dy > stepPx && dragState.idx < maxLen - 1) {
          while (dy > stepPx && dragState.idx < maxLen - 1) {
            swapPositions(dragState.idx, dragState.idx + 1);
            dragState.idx += 1;
            dragState.anchorY += rowH;
            dy = y - dragState.anchorY;
          }
        } else if (dy < -stepPx && dragState.idx > minIdx) {
          while (dy < -stepPx && dragState.idx > minIdx) {
            swapPositions(dragState.idx, dragState.idx - 1);
            dragState.idx -= 1;
            dragState.anchorY -= rowH;
            dy = y - dragState.anchorY;
          }
        }
        const clampedDy = Math.max(-rowH, Math.min(rowH, dy));
        rowEl.style.transform = `translate3d(0, ${clampedDy.toFixed(1)}px, 0) scale(1.02)`;
      };

      const endDrag = () => {
        if (!dragState || dragState.rowEl !== rowEl) return;
        rowEl.style.transition = 'transform 200ms cubic-bezier(0.22, 1, 0.36, 1), background 150ms, box-shadow 150ms';
        rowEl.style.transform = '';
        rowEl.classList.remove('dragging');
        setTimeout(() => {
          if (!dragState || dragState.rowEl !== rowEl) rowEl.style.transition = '';
        }, 210);
        dragState = null;
      };

      gripBtn.addEventListener('pointerdown', startDrag);
      gripBtn.addEventListener('pointermove', moveDrag);
      gripBtn.addEventListener('pointerup', endDrag);
      gripBtn.addEventListener('pointercancel', endDrag);
      gripBtn.addEventListener('touchstart', startDrag, { passive: false });
      gripBtn.addEventListener('touchmove', moveDrag, { passive: false });
      gripBtn.addEventListener('touchend', endDrag, { passive: true });
      gripBtn.addEventListener('touchcancel', endDrag, { passive: true });

      gripBtn.addEventListener('keydown', (ev) => {
        const liveRows = Array.from(listWrap.querySelectorAll('.q-drag-row:not(.q-exiting):not(.q-exiting-prep)'));
        const curIdx = liveRows.indexOf(rowEl);
        const minIdx = getMinDragIdx();
        if (ev.key === 'ArrowUp' && curIdx > minIdx) {
          ev.preventDefault();
          swapPositions(curIdx, curIdx - 1);
        } else if (ev.key === 'ArrowDown' && curIdx >= minIdx && curIdx < qState.orderedIds.length - 1) {
          ev.preventDefault();
          swapPositions(curIdx, curIdx + 1);
        }
      });

      return rowEl;
    };

    // FLIP reconcile existing rows cleanly without flashing/rebuilding covers (animate only visible top rows for 60fps)
    listWrap.querySelectorAll('.q-exiting, .q-exiting-prep').forEach((n) => n.remove());
    const prevRows = Array.from(listWrap.querySelectorAll('.q-drag-row'));
    const hadRowsBefore = prevRows.length > 0;
    const firstTopByRow = new Map();
    const rowBuckets = new Map();
    const maxFlipRows = 16;
    prevRows.forEach((rEl, rIdx) => {
      rEl.classList.remove('q-now-enter');
      rEl.style.transition = 'none';
      rEl.style.transform = '';
      if (rIdx < maxFlipRows) firstTopByRow.set(rEl, rEl.getBoundingClientRect().top);
      const qid = rEl.dataset.qId || '';
      if (!rowBuckets.has(qid)) rowBuckets.set(qid, []);
      rowBuckets.get(qid).push(rEl);
    });

    const headSwitched = Boolean(hadRowsBefore && prevHeadId && nextHeadId && prevHeadId !== nextHeadId);
    let exitGhost = null;
    if (headSwitched && prevRows[0]?.dataset.qId === prevHeadId) {
      try {
        const exitH = Math.round(prevRows[0].getBoundingClientRect().height || 64);
        exitGhost = prevRows[0].cloneNode(true);
        exitGhost.classList.remove('on', 'cur', 'dragging', 'q-now-enter');
        exitGhost.classList.add('q-exiting-prep');
        exitGhost.style.maxHeight = `${exitH}px`;
      } catch {
        exitGhost = null;
      }
    }

    const desiredNodes = [];
    const enterNodes = [];
    let newHeadNode = null;
    if (exitGhost) desiredNodes.push(exitGhost);

    orderedIds.forEach((id, idx) => {
      const tr = getTrack(id);
      if (!tr) return;
      const isCur = Boolean(curTrack && curTrack.id === tr.id && idx === 0);
      const isUpNextRow = idx >= upStart && idx < upStart + upBoundary;
      const bucket = rowBuckets.get(id);
      let rowEl = bucket && bucket.length ? bucket.shift() : null;
      if (!rowEl) {
        rowEl = createRowEl(tr);
        if (hadRowsBefore && idx < maxFlipRows) {
          rowEl.classList.add('q-entering');
          enterNodes.push(rowEl);
        }
      }
      if (isCur && headSwitched) {
        rowEl.classList.add('q-now-enter');
        newHeadNode = rowEl;
      }
      rowEl.classList.toggle('on', isCur);
      rowEl.classList.toggle('cur', isCur);
      rowEl._mpIdx = idx;
      rowEl._mpIsUp = isUpNextRow;
      rowEl._mpId = tr.id;
      if (rowEl._mpTitleEl && rowEl._mpTitleEl.textContent !== tr.title) {
        rowEl._mpTitleEl.textContent = tr.title;
      }
      const nextSub = `${isCur ? 'Now Playing · ' : (isUpNextRow ? 'Up Next · ' : '')}${tr.artist || 'Spotify'}`;
      if (rowEl._mpSubEl && rowEl._mpSubEl.textContent !== nextSub) {
        rowEl._mpSubEl.textContent = nextSub;
      }
      if (rowEl._mpRem) {
        rowEl._mpRem.disabled = isCur;
      }
      if (rowEl._mpGrip) {
        rowEl._mpGrip.disabled = isCur;
        rowEl._mpGrip.setAttribute('data-q-grip', String(idx));
      }
      desiredNodes.push(rowEl);
    });

    for (const leftovers of rowBuckets.values()) {
      for (const stale of leftovers) {
        try { stale.remove(); } catch { }
      }
    }

    let cursor = listWrap.firstChild;
    for (const node of desiredNodes) {
      if (cursor === node) {
        cursor = cursor.nextSibling;
      } else {
        listWrap.insertBefore(node, cursor || null);
      }
    }
    while (cursor) {
      const next = cursor.nextSibling;
      if (!desiredNodes.includes(cursor)) {
        try { cursor.remove(); } catch { }
      }
      cursor = next;
    }

    if (hadRowsBefore && (exitGhost || enterNodes.length || firstTopByRow.size)) {
      const flipRows = [];
      let visCheckIdx = 0;
      for (const node of desiredNodes) {
        if (node === exitGhost) continue;
        if (visCheckIdx++ >= maxFlipRows || !firstTopByRow.has(node)) {
          node.style.transition = '';
          continue;
        }
        const firstTop = firstTopByRow.get(node);
        const lastTop = node.getBoundingClientRect().top;
        const dy = firstTop - lastTop;
        if (Math.abs(dy) > 1 && Math.abs(dy) < 900) {
          node.style.transition = 'none';
          node.style.transform = `translate3d(0, ${dy.toFixed(1)}px, 0)`;
          flipRows.push(node);
        } else {
          node.style.transition = '';
        }
      }
      void listWrap.offsetHeight;
      const rafFn = typeof requestAnimationFrame === 'function' ? requestAnimationFrame : (fn) => setTimeout(fn, 16);
      rafFn(() => {
        if (exitGhost && exitGhost.parentNode) {
          exitGhost.classList.remove('q-exiting-prep');
          exitGhost.classList.add('q-exiting');
          setTimeout(() => {
            try { if (exitGhost.parentNode) exitGhost.remove(); } catch { }
          }, 290);
        }
        if (newHeadNode) {
          setTimeout(() => {
            try { newHeadNode.classList.remove('q-now-enter'); } catch { }
          }, 600);
        }
        for (const r of enterNodes) {
          r.classList.remove('q-entering');
        }
        for (const r of flipRows) {
          r.style.transition = 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)';
          r.style.transform = '';
          setTimeout(() => {
            if (!dragState || dragState.rowEl !== r) r.style.transition = '';
          }, 280);
        }
      });
    }
  }

  function buildArtistPageNode(artistName, opts = {}) {
    const cleanName = String(artistName || 'Artist').split(',')[0].trim() || 'Artist';
    const matchingTracks = S.tracks.filter((t) => trackMatchesArtistName(t, cleanName));
    const exactLeadTrack = matchingTracks.find((t) =>
      artistNamesMatch(String(t.artist || '').split(',')[0].trim(), cleanName)
    ) || null;
    const heroImgUrlInit = matchingTracks.find((t) => t.cover)?.cover || '';
    const seedTrack = exactLeadTrack
      ? { ...exactLeadTrack, artist: cleanName }
      : { title: cleanName, artist: cleanName, cover: heroImgUrlInit };
    const cachedArt = artistInfoCache.get(normalizeArtistKey(cleanName) || cleanName.toLowerCase());
    const heroImgUrl = (cachedArt && !cachedArt.unverified && cachedArt.image) || heroImgUrlInit;
    const [ac1] = trackColors({ title: cleanName, cover: heroImgUrl });

    const wrap = el('div', { className: opts.spn ? 'spn-artist-page' : 'ch-artist-page' });
    const backBtn = el('button', {
      type: 'button',
      className: opts.spn ? 'spn-round' : 'ch-pl-circle',
      'aria-label': 'Back',
    }, [svgIc(opts.spn ? 'spArrowLeft' : 'back')]);
    backBtn.addEventListener('click', () => {
      haptic('light');
      if (typeof opts.onBack === 'function') opts.onBack();
    });

    const picBox = el('div', { className: 'ch-art-pic' }, [
      heroImgUrl ? el('img', { src: heroImgUrl, alt: cleanName }) : cleanName[0].toUpperCase(),
    ]);

    const verifiedBadgeRow = el('div', {
      className: 'verified-badge-row',
      style: `display:${cachedArt && cachedArt.verified ? 'inline-flex' : 'none'};align-items:center;gap:6px;font-size:12px;font-weight:700;color:#fff;margin-bottom:4px`,
    }, [
      el('span', { style: 'color:#4cb3ff;display:inline-flex' }, [svgIc('spVerified')]),
      'Verified Artist',
    ]);

    const listenersTxt = cachedArt && !cachedArt.unverified && cachedArt.monthlyListeners > 0
      ? `${cachedArt.monthlyListeners >= 1e6 ? `${(cachedArt.monthlyListeners / 1e6).toFixed(1)}M` : cachedArt.monthlyListeners.toLocaleString()} monthly listeners`
      : '';
    const statsSub = el('p', {
      className: 'ch-pl-sub2',
      text: listenersTxt || `${matchingTracks.length} track${matchingTracks.length === 1 ? '' : 's'} in library`,
    });
    const verifiedBio = cachedArt && !cachedArt.unverified && cachedArt.bio ? cachedArt.bio : '';

    const followBtn = el('button', {
      type: 'button',
      className: opts.spn ? `follow-pill ${isArtistFollowed(cleanName) ? 'following' : ''}` : `ch-btn ${isArtistFollowed(cleanName) ? '' : 'sec'}`,
      text: isArtistFollowed(cleanName) ? 'Following' : 'Follow',
    });
    followBtn.addEventListener('click', () => {
      const nowFol = toggleFollowArtist(cleanName, cachedArt?.uri || seedTrack.artistUri || '');
      followBtn.textContent = nowFol ? 'Following' : 'Follow';
      followBtn.className = opts.spn
        ? `follow-pill ${nowFol ? 'following' : ''}`
        : `ch-btn ${nowFol ? '' : 'sec'}`;
    });

    const playBtn = el('button', {
      type: 'button',
      className: opts.spn ? 'detail-play-fab' : 'ch-pl-play',
      'aria-label': 'Play Artist',
    }, opts.spn ? [svgIc('spPlay')] : [svgIc('play'), 'Play']);

    const shufBtn = el('button', {
      type: 'button',
      className: opts.spn ? `icon-btn ${S.shuffleMode && S.shuffleMode !== 'off' ? 'active-green' : 'subdued'}` : 'ch-pl-act',
      'aria-label': 'Shuffle mode',
    }, [svgIc(opts.spn ? (S.shuffleMode === 'smart' ? 'spShuffleSmart' : 'spShuffle') : 'shuf')]);
    shufBtn.addEventListener('click', () => {
      const m = cycleShuffleMode();
      if (opts.spn) {
        clearEl(shufBtn);
        shufBtn.appendChild(svgIc(m === 'smart' ? 'spShuffleSmart' : 'spShuffle'));
        shufBtn.className = `icon-btn ${m !== 'off' ? 'active-green' : 'subdued'}`;
      } else {
        shufBtn.classList.toggle('on', m !== 'off');
      }
    });

    const spnShareBtn = el('button', { type: 'button', className: 'spn-round', style: 'background:rgba(0,0,0,0.45)', 'aria-label': 'Share Artist' }, [svgIc('spShareAndroid')]);
    spnShareBtn.addEventListener('click', () => toast(`Share ${cleanName}`));

    const hero = opts.spn
      ? el('div', { className: 'artist-hero', style: heroImgUrl ? `background-image:url("${heroImgUrl.replace(/"/g, '\\"')}")` : `background:linear-gradient(155deg,${ac1},#121212)` }, [
          el('div', { className: 'artist-hero-overlay' }),
          el('div', { className: 'artist-hero-top' }, [backBtn, spnShareBtn]),
          el('div', { className: 'artist-hero-bottom' }, [
            verifiedBadgeRow,
            el('h1', { className: 'artist-name-xl', text: cleanName }),
          ]),
        ])
      : el('div', { className: 'ch-art-hero', style: `--pl-c1:${ac1}` }, [
          el('div', { className: 'ch-pl-topbar', style: 'display:flex;justify-content:space-between;align-items:center' }, [backBtn, followBtn]),
          picBox,
          verifiedBadgeRow,
          el('h2', { className: 'ch-pl-title', text: cleanName }),
          statsSub,
          el('div', { style: 'display:flex;justify-content:center;gap:12px;margin-top:14px' }, [shufBtn, playBtn]),
        ]);
    wrap.appendChild(hero);

    if (opts.spn) {
      wrap.appendChild(el('div', { style: 'padding:4px 16px 10px;font-size:13px;color:var(--text-subdued)', id: 'spn-art-listeners', text: listenersTxt || 'Artist' }));
      wrap.appendChild(el('div', { className: 'artist-controls-bar' }, [
        el('div', { style: 'display:flex;align-items:center;gap:12px' }, [followBtn]),
        el('div', { style: 'display:flex;align-items:center;gap:10px' }, [shufBtn, playBtn]),
      ]));
    }

    const tracksWrap = el('div', { style: opts.spn ? 'padding:0 16px' : 'padding:6px 0' });
    const albumsWrap = el('div', { style: opts.spn ? 'padding:14px 16px 0' : 'padding:12px 0 0' });
    const relatedWrap = el('div', { style: opts.spn ? 'padding:14px 16px 0' : 'padding:12px 0 0' });
    const bioCardWrap = el('div', { style: opts.spn ? 'padding:14px 16px 24px' : 'padding:12px 0 24px' });

    const renderTracks = (tracks) => {
      clearEl(tracksWrap);
      const ids = tracks.map((x) => x.id);
      playBtn.onclick = () => {
        if (!ids.length) return toast('No songs loaded yet for artist');
        playIds(ids, S.shuffleMode && S.shuffleMode !== 'off' ? ((Math.random() * ids.length) | 0) : 0);
      };
      if (!tracks.length) {
        tracksWrap.appendChild(el('p', { style: 'color:var(--mut,#b3b3b3);padding:12px 0', text: 'Searching catalog for artist tracks…' }));
        return;
      }
      tracksWrap.appendChild(el('h3', { text: 'Popular', style: opts.spn ? 'font-size:18px;font-weight:700;margin:4px 0 12px' : 'margin:10px 0 8px' }));
      tracks.slice(0, 15).forEach((tr, idx) => {
        tracksWrap.appendChild(opts.spn ? makeNormalTrackRow(tr, ids, null, idx + 1) : makeChordlyRow(tr, { ctxIds: ids }));
      });
    };

    const renderAlbums = (albums) => {
      clearEl(albumsWrap);
      if (!albums || !albums.length) return;
      albumsWrap.appendChild(el('h3', { text: 'Discography', style: opts.spn ? 'font-size:18px;font-weight:700;margin:0 0 12px' : 'margin:6px 0 8px' }));
      const row = el('div', { className: opts.spn ? 'carousel-row' : 'hs sq', style: opts.spn ? 'padding:0' : '' });
      for (const al of albums.slice(0, 12)) {
        const card = el('button', { type: 'button', className: opts.spn ? 'media-card' : 'pc', style: opts.spn ? 'text-align:left' : 'width:136px;flex:none;text-align:left' }, [
          opts.spn
            ? el('div', { className: 'media-card-art-wrap' }, [al.image ? el('img', { className: 'media-card-art', src: al.image, alt: al.name }) : makeSpnCover(al.name, '', al.id)])
            : makeCv({ title: al.name, cover: al.image, id: al.id }),
          el('div', { className: opts.spn ? 'media-card-title' : '', style: opts.spn ? '' : 'font-weight:700;font-size:13px;margin-top:6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis', text: al.name }),
          el('div', { className: opts.spn ? 'media-card-sub' : '', style: opts.spn ? '' : 'font-size:11.5px;color:var(--mut,#b3b3b3)', text: `${al.releaseDate ? al.releaseDate.slice(0, 4) : 'Release'}${al.totalTracks ? ` · ${al.totalTracks} tracks` : ''}` }),
        ]);
        card.addEventListener('click', () => {
          if (al.uri) openCatalogAlbumModal(al, Boolean(opts.spn));
          else {
            const albumTracks = S.tracks.filter((x) => x.album && x.album.toLowerCase() === al.name.toLowerCase());
            if (albumTracks.length) playIds(albumTracks.map((x) => x.id), 0);
            else searchSpotifyTracks(`${cleanName} ${al.name}`).then((hits) => hits.length && playOneOffTrack(hits[0]));
          }
        });
        row.appendChild(card);
      }
      albumsWrap.appendChild(row);
    };

    const renderRelated = (related) => {
      clearEl(relatedWrap);
      if (!related || !related.length) return;
      relatedWrap.appendChild(el('h3', { text: 'Fans also like', style: opts.spn ? 'font-size:18px;font-weight:700;margin:0 0 12px' : 'margin:6px 0 8px' }));
      const row = el('div', { className: opts.spn ? 'carousel-row' : 'hs', style: opts.spn ? 'padding:0' : '' });
      for (const ra of related.slice(0, 10)) {
        const card = el('button', { type: 'button', className: opts.spn ? 'media-card artist' : 'pc', style: opts.spn ? '' : 'width:118px;flex:none;text-align:center' }, [
          el('div', { className: opts.spn ? 'media-card-art-wrap circle' : '', style: opts.spn ? '' : 'width:98px;height:98px;border-radius:50%;overflow:hidden;margin:0 auto 6px;background:#ffffff18' }, [
            ra.image ? el('img', { className: opts.spn ? 'media-card-art' : '', style: opts.spn ? '' : 'width:100%;height:100%;object-fit:cover', src: ra.image, alt: ra.name }) : el('span', { style: 'display:grid;place-items:center;height:100%;font-weight:800', text: (ra.name || 'A')[0].toUpperCase() }),
          ]),
          el('div', { className: opts.spn ? 'media-card-title' : '', style: opts.spn ? '' : 'font-weight:700;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis', text: ra.name }),
        ]);
        card.addEventListener('click', () => {
          const infoObj = { uri: ra.uri, id: ra.id, name: ra.name, image: ra.image, monthlyListeners: ra.followers || 0, verified: true, bio: '' };
          if (opts.spn) openNormalArtistView(ra.name, infoObj);
          else openArtistPage(ra.name, infoObj);
        });
        row.appendChild(card);
      }
      relatedWrap.appendChild(row);
    };

    const renderBioCard = (infoObj) => {
      clearEl(bioCardWrap);
      const bio = infoObj?.bio || verifiedBio;
      const lst = Number(infoObj?.monthlyListeners || cachedArt?.monthlyListeners || 0);
      if (!bio && !lst) return;
      bioCardWrap.appendChild(el('h3', { text: 'About', style: opts.spn ? 'font-size:18px;font-weight:700;margin:0 0 12px' : 'margin:6px 0 8px' }));
      bioCardWrap.appendChild(el('div', {
        className: 'about-artist-card',
        style: opts.spn ? 'margin:0' : 'padding:16px;border-radius:12px;background:var(--card,#ffffff14)',
      }, [
        ...(lst > 0 ? [el('div', { style: 'font-size:11px;font-weight:700;letter-spacing:.08em;color:var(--mut,#b3b3b3);margin-bottom:6px', text: `${lst.toLocaleString()} MONTHLY LISTENERS` })] : []),
        ...(bio ? [el('div', { style: 'font-size:13.5px;line-height:1.45', text: bio })] : []),
      ]));
    };

    renderTracks(matchingTracks);
    if (cachedArt && !cachedArt.unverified) {
      renderAlbums(cachedArt.albums);
      renderRelated(cachedArt.relatedArtists);
      renderBioCard(cachedArt);
    }
    wrap.appendChild(tracksWrap);
    wrap.appendChild(albumsWrap);
    wrap.appendChild(relatedWrap);
    wrap.appendChild(bioCardWrap);

    if (!isInvalidArtistName(cleanName) && typeof fetchArtistDetails === 'function') {
      fetchArtistDetails(seedTrack).then((info) => {
        if (!info || !artistNamesMatch(info.name, cleanName) || !wrap.parentNode) return;
        if (info.uri) seedTrack.artistUri = info.uri;
        if (typeof info.followed === 'boolean') {
          followBtn.textContent = info.followed ? 'Following' : 'Follow';
          followBtn.className = opts.spn
            ? `follow-pill ${info.followed ? 'following' : ''}`
            : `ch-btn ${info.followed ? '' : 'sec'}`;
        }
        if (info.image) {
          if (opts.spn) {
            hero.style.backgroundImage = `url("${info.image.replace(/"/g, '\\"')}")`;
          } else if (!picBox.querySelector('img')) {
            clearEl(picBox);
            picBox.appendChild(el('img', { src: info.image, alt: cleanName }));
          }
        }
        verifiedBadgeRow.style.display = info.verified ? 'inline-flex' : 'none';
        if (info.monthlyListeners > 0) {
          const fmtLst = `${info.monthlyListeners >= 1e6 ? `${(info.monthlyListeners / 1e6).toFixed(1)}M` : info.monthlyListeners.toLocaleString()} monthly listeners`;
          statsSub.textContent = fmtLst;
          const spnLst = document.getElementById('spn-art-listeners');
          if (spnLst) spnLst.textContent = fmtLst;
        }
        if (Array.isArray(info.topTracks) && info.topTracks.length) {
          const merged = [...info.topTracks];
          for (const t of matchingTracks) {
            if (!merged.some((x) => x.id === t.id)) merged.push(t);
          }
          renderTracks(merged);
        }
        renderAlbums(info.albums);
        renderRelated(info.relatedArtists);
        renderBioCard(info);
      }).catch(() => { });
    }
    searchSpotifyTracks(cleanName).then((hits) => {
      if (!hits.length || !wrap.parentNode) return;
      const combined = [...matchingTracks];
      for (const h of hits) {
        if (trackMatchesArtistName(h, cleanName) && !combined.some((x) => x.id === h.id)) {
          combined.push(h);
        }
      }
      if (combined.length > matchingTracks.length && !cachedArt?.topTracks?.length) renderTracks(combined);
    }).catch(() => { });
    return wrap;
  }

  function openArtistPage(name, infoOpt = null) {
    if (!name) return;
    if (infoOpt && infoOpt.name) {
      const aKey = normalizeArtistKey(infoOpt.name) || infoOpt.name.toLowerCase();
      const prevCached = artistInfoCache.get(aKey);
      if (!prevCached || infoOpt.verified || infoOpt.topTracks?.length) {
        artistInfoCache.set(aKey, {
          ...prevCached,
          ...infoOpt,
          image: (prevCached?.verified && prevCached?.image) ? prevCached.image : (infoOpt.verified ? infoOpt.image : (prevCached?.image || '')),
        });
      }
    }
    if (IS_DESKTOP_EXT && pageWin.__mpDesktopUi && typeof pageWin.__mpDesktopUi.openArtist === 'function') {
      pageWin.__mpDesktopUi.openArtist(name, infoOpt);
      return;
    }
    S.openArtist = name;
    go('lib');
  }

  function fmtStatDur(sec) {
    const s = Math.max(0, Math.round(sec || 0));
    if (s < 60) return `${s}s`;
    const mins = Math.round(s / 60);
    if (mins < 60) return `${mins}m`;
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return m ? `${h}h ${m}m` : `${h}h`;
  }

  let statsPeriodView = 'week';

  function shiftIsoDay(isoDay, deltaDays) {
    try {
      const [y, m, d] = String(isoDay).split('-').map(Number);
      const dt = new Date(Date.UTC(y, (m || 1) - 1, d || 1));
      dt.setUTCDate(dt.getUTCDate() + deltaDays);
      return dt.toISOString().slice(0, 10);
    } catch {
      return isoDay;
    }
  }

  function computePeriodStatsData(period = 'week') {
    const todayKey = todayIsoKey();
    const dailySec = STATS.dailySeconds || {};
    const dailyPl = STATS.dailyPlays || {};
    const dailyTr = STATS.dailyTracks || {};
    const trackMap = STATS.trackCounts || {};
    const artistMap = STATS.artistCounts || {};
    const filterValidArtists = (arr) => arr.filter((a) => {
      const low = String(a?.name || '').trim().toLowerCase();
      return Boolean(low && low !== 'spotify' && low !== 'artist' && low !== 'unknown artist');
    });

    if (period === 'week') {
      const buckets = [];
      let periodSec = 0;
      let periodPlays = 0;
      let activeDays = 0;
      const trackSecAcc = new Map();
      const weekStart = shiftIsoDay(todayKey, -6);
      const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      for (let i = 6; i >= 0; i--) {
        const dk = shiftIsoDay(todayKey, -i);
        const sec = Math.max(0, Number(dailySec[dk] || 0));
        const pl = Math.max(0, Number(dailyPl[dk] || 0));
        if (sec >= 3 || pl > 0) activeDays += 1;
        periodSec += sec;
        periodPlays += pl;
        const perDayTracks = dailyTr[dk] || {};
        for (const [tid, sVal] of Object.entries(perDayTracks)) {
          trackSecAcc.set(tid, (trackSecAcc.get(tid) || 0) + Number(sVal || 0));
        }
        const [yy, mm, dd] = dk.split('-').map(Number);
        const wd = new Date(Date.UTC(yy, (mm || 1) - 1, dd || 1)).getUTCDay();
        buckets.push({ key: dk, label: dayNames[wd] || dk.slice(5), sec, plays: pl });
      }
      if (!periodPlays && periodSec > 0) periodPlays = Math.max(1, Math.round(periodSec / 180));
      let topTracks = Array.from(trackSecAcc.entries())
        .map(([tid, sec]) => {
          const base = trackMap[tid] || getTrack(tid);
          return base ? { ...base, seconds: sec, count: base.count || Math.max(1, Math.round(sec / 180)) } : null;
        })
        .filter(Boolean)
        .sort((a, b) => b.seconds - a.seconds)
        .slice(0, 6);
      if (!topTracks.length) {
        topTracks = Object.values(trackMap)
          .filter((x) => !x.lastDay || x.lastDay >= weekStart)
          .sort((a, b) => (b.seconds || 0) - (a.seconds || 0))
          .slice(0, 6);
      }
      const artAcc = new Map();
      for (const tr of topTracks) {
        const nm = String(tr.artist || '').split(',')[0].trim();
        if (isInvalidArtistName(nm)) continue;
        const k = nm.toLowerCase();
        const ex = artAcc.get(k) || { name: nm, seconds: 0, count: 0, cover: tr.cover || artistMap[k]?.cover || '' };
        ex.seconds += Number(tr.seconds || 0);
        ex.count += Number(tr.count || 1);
        if (!ex.cover && tr.cover) ex.cover = tr.cover;
        artAcc.set(k, ex);
      }
      let topArtists = filterValidArtists(Array.from(artAcc.values())).sort((a, b) => b.seconds - a.seconds).slice(0, 5);
      if (!topArtists.length) {
        topArtists = filterValidArtists(Object.values(artistMap))
          .filter((a) => !a.lastDay || a.lastDay >= weekStart)
          .sort((a, b) => (b.seconds || 0) - (a.seconds || 0))
          .slice(0, 5);
      }
      return {
        period: 'week',
        badge: 'WEEKLY WRAPPED',
        subtitle: `${weekStart.slice(5)} → ${todayKey.slice(5)}`,
        periodSec,
        periodPlays,
        activeDays,
        activeOutOf: 7,
        buckets,
        topTracks,
        topArtists,
      };
    }

    if (period === 'year') {
      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const [curY, curM] = todayKey.split('-').map(Number);
      const buckets = [];
      const bucketMap = new Map();
      for (let mOff = 11; mOff >= 0; mOff--) {
        const dt = new Date(Date.UTC(curY, (curM || 1) - 1 - mOff, 1));
        const ymKey = `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}`;
        const item = { key: ymKey, label: monthNames[dt.getUTCMonth()], sec: 0, plays: 0 };
        buckets.push(item);
        bucketMap.set(ymKey, item);
      }
      const yearStart = buckets[0]?.key ? `${buckets[0].key}-01` : `${curY - 1}-01-01`;
      let periodSec = 0;
      let periodPlays = 0;
      const activeDaySet = new Set();
      for (const [dk, sVal] of Object.entries(dailySec)) {
        const s = Math.max(0, Number(sVal || 0));
        const b = bucketMap.get(dk.slice(0, 7));
        if (b && s > 0) {
          b.sec += s;
          periodSec += s;
          if (s >= 3) activeDaySet.add(dk);
        }
      }
      for (const [dk, pVal] of Object.entries(dailyPl)) {
        const p = Math.max(0, Number(pVal || 0));
        const b = bucketMap.get(dk.slice(0, 7));
        if (b && p > 0) {
          b.plays += p;
          periodPlays += p;
        }
      }
      if (!periodPlays && periodSec > 0) periodPlays = STATS.totalPlays || Math.max(1, Math.round(periodSec / 180));
      const trackSecAcc = new Map();
      for (const [dk, perDay] of Object.entries(dailyTr)) {
        if (dk < yearStart) continue;
        for (const [tid, sVal] of Object.entries(perDay || {})) {
          trackSecAcc.set(tid, (trackSecAcc.get(tid) || 0) + Number(sVal || 0));
        }
      }
      let topTracks = Array.from(trackSecAcc.entries())
        .map(([tid, sec]) => {
          const base = trackMap[tid] || getTrack(tid);
          return base ? { ...base, seconds: sec, count: base.count || Math.max(1, Math.round(sec / 180)) } : null;
        })
        .filter(Boolean)
        .sort((a, b) => b.seconds - a.seconds)
        .slice(0, 6);
      if (!topTracks.length) {
        topTracks = Object.values(trackMap)
          .filter((x) => !x.lastDay || x.lastDay >= yearStart)
          .sort((a, b) => ((b.seconds || (b.count || 0) * 180) - (a.seconds || (a.count || 0) * 180)))
          .slice(0, 6);
      }
      let topArtists = filterValidArtists(Object.values(artistMap))
        .filter((a) => !a.lastDay || a.lastDay >= yearStart)
        .sort((a, b) => ((b.seconds || (b.count || 0) * 180) - (a.seconds || (a.count || 0) * 180)))
        .slice(0, 5);
      return {
        period: 'year',
        badge: 'YEARLY WRAPPED',
        subtitle: `Past 12 Months (${buckets[0]?.key} – ${todayKey.slice(0, 7)})`,
        periodSec: Math.max(periodSec, Number(STATS.totalSeconds || 0)),
        periodPlays: Math.max(periodPlays, Number(STATS.totalPlays || 0)),
        activeDays: activeDaySet.size,
        activeOutOf: 365,
        buckets,
        topTracks,
        topArtists,
      };
    }

    // All-time overview + last-7-day spark chart
    const weekPreview = computePeriodStatsData('week');
    const topTracks = Object.values(trackMap)
      .sort((a, b) => ((b.seconds || (b.count || 0) * 180) - (a.seconds || (a.count || 0) * 180)))
      .slice(0, 6);
    const topArtists = filterValidArtists(Object.values(artistMap))
      .sort((a, b) => ((b.seconds || (b.count || 0) * 180) - (a.seconds || (a.count || 0) * 180)))
      .slice(0, 5);
    return {
      period: 'all',
      badge: 'ALL-TIME STATS',
      subtitle: 'Lifetime Listening Summary',
      periodSec: Math.max(0, Number(STATS.totalSeconds || 0)),
      periodPlays: Math.max(0, Number(STATS.totalPlays || 0)),
      activeDays: Object.keys(dailySec).filter((k) => (dailySec[k] || 0) >= 3).length,
      activeOutOf: Math.max(1, Object.keys(dailySec).length),
      buckets: weekPreview.buckets,
      topTracks,
      topArtists,
    };
  }

  async function loadImageForCanvas(srcUrl) {
    if (!srcUrl) return null;
    return new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      let done = false;
      const timer = setTimeout(() => { if (!done) { done = true; resolve(null); } }, 1800);
      img.onload = () => { if (!done) { done = true; clearTimeout(timer); resolve(img); } };
      img.onerror = () => { if (!done) { done = true; clearTimeout(timer); resolve(null); } };
      img.src = srcUrl;
    });
  }

  function drawRoundedRect(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  async function generateStatsPosterDataUrl(statsData) {
    const W = 900;
    const H = 1220;
    const cvs = document.createElement('canvas');
    cvs.width = W;
    cvs.height = H;
    const ctx = cvs.getContext('2d');
    if (!ctx) return '';

    // Rich Spotify Wrapped Carbon + Emerald gradient background
    const bgGrad = ctx.createLinearGradient(0, 0, W, H);
    bgGrad.addColorStop(0, '#091a11');
    bgGrad.addColorStop(0.38, '#111113');
    bgGrad.addColorStop(1, '#09090b');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    const orb = ctx.createRadialGradient(160, 140, 20, 160, 140, 440);
    orb.addColorStop(0, 'rgba(30,215,96,0.34)');
    orb.addColorStop(1, 'rgba(30,215,96,0)');
    ctx.fillStyle = orb;
    ctx.fillRect(0, 0, W, 620);

    const orb2 = ctx.createRadialGradient(780, 1020, 20, 780, 1020, 380);
    orb2.addColorStop(0, 'rgba(139,92,246,0.22)');
    orb2.addColorStop(1, 'rgba(139,92,246,0)');
    ctx.fillStyle = orb2;
    ctx.fillRect(280, 620, 620, 600);

    // Header: Avatar + User + Period pill
    const pfpImg = await loadImageForCanvas(AUTH.pfpUrl || '');
    ctx.save();
    ctx.beginPath();
    ctx.arc(82, 82, 34, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    if (pfpImg) {
      ctx.drawImage(pfpImg, 48, 48, 68, 68);
    } else {
      ctx.fillStyle = '#1ed760';
      ctx.fillRect(48, 48, 68, 68);
      ctx.fillStyle = '#000';
      ctx.font = '800 30px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText((AUTH.displayName || 'S')[0].toUpperCase(), 82, 84);
    }
    ctx.restore();

    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#1ed760';
    ctx.font = '800 20px sans-serif';
    ctx.fillText(statsData.badge, 134, 72);
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 34px sans-serif';
    ctx.fillText((AUTH.displayName || 'Spotify Listener').slice(0, 24), 134, 110);

    ctx.fillStyle = '#b3b3b3';
    ctx.font = '500 21px sans-serif';
    ctx.fillText(statsData.subtitle, 48, 160);

    // 4 Hero Metric Cards
    const totMins = Math.round((statsData.periodSec || 0) / 60);
    const streak = Math.max(0, Number(STATS.dayStreak || 0));
    const cards = [
      [statsData.periodSec > 0 && statsData.periodSec < 60 ? `${Math.round(statsData.periodSec)}s` : `${totMins}m`, 'Time Listened'],
      [String(statsData.periodPlays || 0), 'Tracks Played'],
      [`${streak}d Streak`, `${statsData.activeDays} Active Day${statsData.activeDays === 1 ? '' : 's'}`],
      [statsData.topArtists[0]?.name?.slice(0, 16) || 'Fresh Mix', '#1 Top Artist'],
    ];
    cards.forEach(([val, lbl], idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const cx = 48 + col * 412;
      const cy = 190 + row * 126;
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      drawRoundedRect(ctx, cx, cy, 392, 110, 22);
      ctx.fill();
      ctx.fillStyle = idx === 3 ? '#ffffff' : '#1ed760';
      ctx.font = '800 36px sans-serif';
      ctx.fillText(String(val), cx + 22, cy + 56);
      ctx.fillStyle = '#b3b3b3';
      ctx.font = '600 19px sans-serif';
      ctx.fillText(lbl, cx + 22, cy + 88);
    });

    // Activity Bar Chart
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    drawRoundedRect(ctx, 48, 456, 804, 210, 22);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 22px sans-serif';
    ctx.fillText(statsData.period === 'year' ? 'Monthly Activity' : 'Daily Activity', 72, 496);
    const bList = statsData.buckets || [];
    const maxSec = Math.max(60, ...bList.map((b) => b.sec || 0));
    const chartLeft = 74;
    const chartW = 752;
    const barSlot = chartW / Math.max(1, bList.length);
    const barW = Math.min(46, Math.max(18, barSlot * 0.56));
    bList.forEach((bk, bi) => {
      const bx = chartLeft + bi * barSlot + (barSlot - barW) / 2;
      const frac = Math.max(0.06, Math.min(1, (bk.sec || 0) / maxSec));
      const bh = Math.round(frac * 102);
      const by = 622 - bh;
      const barGrad = ctx.createLinearGradient(0, by, 0, 622);
      barGrad.addColorStop(0, '#1ed760');
      barGrad.addColorStop(1, 'rgba(30,215,96,0.28)');
      ctx.fillStyle = (bk.sec || 0) > 0 ? barGrad : 'rgba(255,255,255,0.12)';
      drawRoundedRect(ctx, bx, by, barW, bh, 8);
      ctx.fill();
      ctx.fillStyle = '#b3b3b3';
      ctx.font = '600 16px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(bk.label, bx + barW / 2, 648);
    });
    ctx.textAlign = 'left';

    // Top Artists & Top Tracks Columns
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 24px sans-serif';
    ctx.fillText('Top Artists', 48, 712);
    ctx.fillText('Most Played Tracks', 460, 712);

    const artRows = statsData.topArtists.slice(0, 5);
    const trRows = statsData.topTracks.slice(0, 5);
    const artImgs = await Promise.all(artRows.map((a) => loadImageForCanvas(a.cover || '')));
    const trImgs = await Promise.all(trRows.map((t) => loadImageForCanvas(t.cover || '')));

    artRows.forEach((a, i) => {
      const ry = 738 + i * 76;
      ctx.fillStyle = '#1ed760';
      ctx.font = '800 22px sans-serif';
      ctx.fillText(String(i + 1), 50, ry + 38);
      ctx.save();
      ctx.beginPath();
      ctx.arc(106, ry + 30, 26, 0, Math.PI * 2);
      ctx.clip();
      if (artImgs[i]) ctx.drawImage(artImgs[i], 80, ry + 4, 52, 52);
      else { ctx.fillStyle = '#2a2a2e'; ctx.fillRect(80, ry + 4, 52, 52); }
      ctx.restore();
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 21px sans-serif';
      ctx.fillText(String(a.name || '').slice(0, 22), 146, ry + 26);
      ctx.fillStyle = '#b3b3b3';
      ctx.font = '500 17px sans-serif';
      ctx.fillText(`${a.count || 1} plays · ${fmtStatDur(a.seconds || 0)}`, 146, ry + 50);
    });

    trRows.forEach((tr, i) => {
      const ry = 738 + i * 76;
      ctx.fillStyle = '#b3b3b3';
      ctx.font = '800 22px sans-serif';
      ctx.fillText(String(i + 1), 462, ry + 38);
      ctx.save();
      drawRoundedRect(ctx, 494, ry + 4, 52, 52, 10);
      ctx.clip();
      if (trImgs[i]) ctx.drawImage(trImgs[i], 494, ry + 4, 52, 52);
      else { ctx.fillStyle = '#2a2a2e'; ctx.fillRect(494, ry + 4, 52, 52); }
      ctx.restore();
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 21px sans-serif';
      ctx.fillText(String(tr.title || '').slice(0, 22), 560, ry + 26);
      ctx.fillStyle = '#b3b3b3';
      ctx.font = '500 17px sans-serif';
      ctx.fillText(`${String(tr.artist || '').slice(0, 18)} · ${tr.count || 1}×`, 560, ry + 50);
    });

    // Footer watermark
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.font = '600 19px sans-serif';
    ctx.fillText('Generated live from Lucent Listening Tracker', 48, 1172);
    ctx.fillStyle = '#1ed760';
    ctx.textAlign = 'right';
    ctx.font = '800 20px sans-serif';
    ctx.fillText('Lucent Stats Card', W - 48, 1172);

    try { return cvs.toDataURL('image/png'); } catch { return ''; }
  }

  function buildStatsNodes(onRefresh = null) {
    const isNorm = Boolean(PR.peekWeb);
    const refreshSelf = () => {
      if (typeof onRefresh === 'function') onRefresh();
      else if (isNorm) renderNormalStats();
      else openListeningStatsModal();
    };
    const data = computePeriodStatsData(statsPeriodView);
    const todayKey = todayIsoKey();
    const todaySec = Math.max(0, Number(STATS.dailySeconds?.[todayKey] || 0));
    const streak = Math.max(0, Number(STATS.dayStreak || 0));
    const totSec = data.periodSec || 0;
    const mins = Math.max(0, Math.round(totSec / 60));

    const periodSeg = el('div', { className: 'ch-seg', style: 'margin-bottom:14px' }, [
      ['week', 'Weekly'],
      ['year', 'Yearly'],
      ['all', 'All Time'],
    ].map(([pKey, lbl]) => {
      const b = el('button', { type: 'button', className: statsPeriodView === pKey ? 'on' : '', text: lbl });
      b.addEventListener('click', () => {
        haptic('light');
        statsPeriodView = pKey;
        refreshSelf();
      });
      return b;
    }));

    const mkCard = (val, lbl, sub) => el('div', { style: 'background:var(--card,#ffffff14);padding:14px;border-radius:14px' }, [
      el('b', { style: 'font-size:24px;display:block;color:var(--ac,#1ed760)', text: val }),
      el('small', { style: 'color:var(--mut,#b3b3b3);display:block', text: lbl }),
      ...(sub ? [el('small', { style: 'color:var(--mut,#888);font-size:11px;display:block;margin-top:2px', text: sub })] : []),
    ]);

    const grid = el('div', { style: 'display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:14px' }, [
      mkCard(totSec > 0 && totSec < 60 ? `${Math.round(totSec)}s` : `${mins}`, data.period === 'week' ? 'Minutes this week' : (data.period === 'year' ? 'Minutes this year' : 'Minutes listened'), `Total: ${fmtStatDur(totSec)}`),
      mkCard(String(data.periodPlays || 0), data.period === 'week' ? 'Plays this week' : (data.period === 'year' ? 'Plays this year' : 'Songs played'), data.subtitle),
      mkCard(fmtStatDur(todaySec), 'Listened today', `${data.activeDays} active day${data.activeDays === 1 ? '' : 's'}`),
      mkCard(`${streak}d`, 'Listening streak', streak >= 2 ? 'Active daily streak' : 'Listen daily to grow'),
    ]);

    // Interactive Weekly / Yearly Bar Chart
    const bList = data.buckets || [];
    const maxBucketSec = Math.max(60, ...bList.map((b) => b.sec || 0));
    const chartBars = el('div', { style: 'display:flex;align-items:flex-end;gap:6px;height:112px;padding-top:16px' }, bList.map((bk) => {
      const pct = Math.max(6, Math.round(((bk.sec || 0) / maxBucketSec) * 100));
      const col = el('div', { style: 'flex:1;display:flex;flex-direction:column;align-items:center;gap:5px;min-width:0;height:100%;justify-content:flex-end' }, [
        el('span', { style: 'font-size:9.5px;color:var(--mut,#b3b3b3);font-variant-numeric:tabular-nums', text: bk.sec >= 60 ? `${Math.round(bk.sec / 60)}m` : (bk.sec > 0 ? `${Math.round(bk.sec)}s` : '') }),
        el('div', { style: `width:100%;max-width:28px;height:${Math.round(pct * 0.72)}px;border-radius:6px 6px 2px 2px;background:${bk.sec > 0 ? 'linear-gradient(180deg,#1ed760,rgba(30,215,96,0.34))' : 'rgba(255,255,255,0.10)'}` }),
        el('span', { style: 'font-size:10px;font-weight:700;color:var(--mut,#b3b3b3)', text: bk.label }),
      ]);
      return col;
    }));
    const chartCard = el('div', { style: 'background:var(--card,#ffffff14);padding:14px;border-radius:16px;margin-bottom:14px' }, [
      el('div', { style: 'display:flex;justify-content:space-between;align-items:center' }, [
        el('b', { style: 'font-size:14px', text: data.period === 'year' ? 'Yearly Listening Trend (12 Months)' : '7-Day Listening Activity' }),
        el('span', { style: 'font-size:11px;color:var(--ac,#1ed760);font-weight:700', text: data.badge }),
      ]),
      chartBars,
    ]);

    const out = [periodSeg, grid, chartCard];
    const topArtists = data.topArtists;
    const topTracks = data.topTracks;

    if (topArtists.length) {
      out.push(el('p', { style: 'font-weight:700;margin:12px 0 6px', text: 'Top Artists' }));
      for (const art of topArtists) {
        const artBtn = el('button', {
          type: 'button',
          style: 'width:100%;display:flex;align-items:center;gap:10px;padding:8px 4px;border-bottom:1px solid #ffffff12;text-align:left;background:transparent;color:inherit',
        }, [
          el('div', {
            style: 'width:38px;height:38px;border-radius:50%;overflow:hidden;background:#ffffff18;display:grid;place-items:center;font-weight:700;flex-shrink:0',
          }, art.cover ? [el('img', { src: art.cover, alt: art.name, style: 'width:100%;height:100%;object-fit:cover' })] : [(art.name || 'A')[0].toUpperCase()]),
          el('div', { style: 'min-width:0;flex:1' }, [
            el('b', { style: 'display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis', text: art.name }),
            el('small', {
              style: 'color:var(--mut,#b3b3b3)',
              text: `${art.count || 1} play${(art.count || 1) === 1 ? '' : 's'}${(art.seconds || 0) >= 5 ? ` · ${fmtStatDur(art.seconds)}` : ''}`,
            }),
          ]),
        ]);
        artBtn.addEventListener('click', () => {
          closeModal();
          if (typeof closeNormalModal === 'function') closeNormalModal();
          if (isNorm) openNormalArtistView(art.name);
          else openArtistPage(art.name);
        });
        out.push(artBtn);
      }
    }

    if (topTracks.length) {
      out.push(el('p', { style: 'font-weight:700;margin:14px 0 6px', text: 'Most Played Tracks' }));
      for (const tr of topTracks) {
        const trBtn = el('button', {
          type: 'button',
          style: 'width:100%;display:flex;align-items:center;gap:10px;padding:8px 4px;border-bottom:1px solid #ffffff12;text-align:left;background:transparent;color:inherit',
        }, [
          el('div', {
            style: 'width:38px;height:38px;border-radius:6px;overflow:hidden;background:#ffffff18;display:grid;place-items:center;font-weight:700;flex-shrink:0',
          }, tr.cover ? [el('img', { src: tr.cover, alt: tr.title, style: 'width:100%;height:100%;object-fit:cover' })] : [(tr.title || '♪')[0].toUpperCase()]),
          el('div', { style: 'min-width:0;flex:1' }, [
            el('b', { style: 'display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis', text: tr.title }),
            el('small', { style: 'color:var(--mut,#b3b3b3)', text: tr.artist }),
          ]),
          el('span', {
            style: 'color:var(--mut,#b3b3b3);font-size:12.5px;flex-shrink:0',
            text: `${tr.count || 1}×${(tr.seconds || 0) >= 5 ? ` · ${fmtStatDur(tr.seconds)}` : ''}`,
          }),
        ]);
        trBtn.addEventListener('click', () => {
          const resolved = (tr.id && getTrack(tr.id)) || S.tracks.find((x) => x.title === tr.title && x.artist === tr.artist);
          if (resolved) {
            closeModal();
            playOneOffTrack(resolved);
          } else {
            toast('Track not in current session library');
          }
        });
        out.push(trBtn);
      }
    }

    if (!topTracks.length && !topArtists.length) {
      out.push(el('p', { style: 'color:var(--mut,#b3b3b3);padding:14px 0', text: 'Play songs for a few seconds to build your Weekly & Yearly Wrapped stats.' }));
    }

    const shareImgBtn = el('button', {
      type: 'button',
      className: isNorm ? 'btn-primary-green' : 'ch-btn',
      style: 'flex:1.6',
      text: 'Share Stats Image',
    });
    shareImgBtn.addEventListener('click', async () => {
      shareImgBtn.disabled = true;
      shareImgBtn.textContent = 'Rendering Card…';
      const dataUrl = await generateStatsPosterDataUrl(data);
      shareImgBtn.disabled = false;
      shareImgBtn.textContent = 'Share Stats Image';
      const cap = `${data.badge}: ${fmtStatDur(totSec)} · ${data.periodPlays || 0} plays`;
      openImageCardPreviewModal('Listening Stats Card', dataUrl, `lucent-${data.period}-stats.png`, cap);
    });

    const resetBtn = el('button', {
      type: 'button',
      className: isNorm ? 'spn-pill-btn' : 'ch-btn sec',
      style: 'color:#ff6b81',
      text: 'Reset',
    });
    resetBtn.addEventListener('click', () => {
      STATS = { totalPlays: 0, totalSeconds: 0, dailySeconds: {}, dailyPlays: {}, dailyTracks: {}, dayStreak: 0, lastStatDay: '', trackCounts: {}, artistCounts: {}, recentHistory: [] };
      lastRecordedStatSig = '';
      statCandidateSig = '';
      statCandidateSec = 0;
      saveStats(true);
      refreshSelf();
      toast('Listening stats reset');
    });

    out.push(el('div', { style: 'display:flex;gap:10px;margin-top:16px' }, [shareImgBtn, resetBtn]));
    return out;
  }

  function openListeningStatsModal() {
    const nodes = buildStatsNodes();
    openModal('Listening Stats', nodes);
  }

  function buildEqSvgCurveGraph(onBandsChanged) {
    const W = 320;
    const H = 180;
    const PAD_X = 24;
    const PAD_TOP = 16;
    const PAD_BOT = 18;
    const USABLE_H = H - PAD_TOP - PAD_BOT;
    const xs = EQ_BAND_LABELS.map((_, i) => PAD_X + (i * (W - PAD_X * 2)) / (EQ_BAND_LABELS.length - 1));
    const dbToY = (db) => PAD_TOP + ((12 - Math.max(-12, Math.min(12, db))) / 24) * USABLE_H;
    const yToDb = (y) => Math.round(Math.max(-12, Math.min(12, 12 - ((y - PAD_TOP) / USABLE_H) * 24)));

    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.setAttribute('class', 'eq-svg');

    const defs = document.createElementNS(SVG_NS, 'defs');
    const grad = document.createElementNS(SVG_NS, 'linearGradient');
    grad.setAttribute('id', 'spEqAreaGrad');
    grad.setAttribute('x1', '0');
    grad.setAttribute('y1', '0');
    grad.setAttribute('x2', '0');
    grad.setAttribute('y2', '1');
    const s1 = document.createElementNS(SVG_NS, 'stop');
    s1.setAttribute('offset', '0%');
    s1.setAttribute('stop-color', '#1ed760');
    s1.setAttribute('stop-opacity', '0.40');
    const s2 = document.createElementNS(SVG_NS, 'stop');
    s2.setAttribute('offset', '100%');
    s2.setAttribute('stop-color', '#1ed760');
    s2.setAttribute('stop-opacity', '0.02');
    grad.appendChild(s1);
    grad.appendChild(s2);
    defs.appendChild(grad);
    svg.appendChild(defs);

    // Horizontal reference lines (+12, +6, 0, -6, -12 dB)
    for (const refDb of [12, 6, 0, -6, -12]) {
      const ry = dbToY(refDb);
      const ln = document.createElementNS(SVG_NS, 'line');
      ln.setAttribute('x1', '4');
      ln.setAttribute('x2', String(W - 4));
      ln.setAttribute('y1', ry.toFixed(1));
      ln.setAttribute('y2', ry.toFixed(1));
      ln.setAttribute('stroke', refDb === 0 ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.08)');
      ln.setAttribute('stroke-width', refDb === 0 ? '1.3' : '1');
      if (refDb !== 0) ln.setAttribute('stroke-dasharray', '3 3');
      svg.appendChild(ln);

      if (refDb === 12 || refDb === 0 || refDb === -12) {
        const lbl = document.createElementNS(SVG_NS, 'text');
        lbl.setAttribute('x', '4');
        lbl.setAttribute('y', String(ry - 3));
        lbl.setAttribute('fill', 'rgba(255,255,255,0.42)');
        lbl.setAttribute('font-size', '8.5');
        lbl.setAttribute('font-weight', '700');
        lbl.textContent = refDb > 0 ? `+${refDb}` : String(refDb);
        svg.appendChild(lbl);
      }
    }

    // Vertical frequency guides
    xs.forEach((xPos) => {
      const vl = document.createElementNS(SVG_NS, 'line');
      vl.setAttribute('x1', String(xPos));
      vl.setAttribute('x2', String(xPos));
      vl.setAttribute('y1', String(PAD_TOP));
      vl.setAttribute('y2', String(H - PAD_BOT));
      vl.setAttribute('stroke', 'rgba(255,255,255,0.07)');
      vl.setAttribute('stroke-width', '1');
      svg.appendChild(vl);
    });

    const areaPath = document.createElementNS(SVG_NS, 'path');
    areaPath.setAttribute('fill', 'url(#spEqAreaGrad)');
    svg.appendChild(areaPath);

    const glowPath = document.createElementNS(SVG_NS, 'path');
    glowPath.setAttribute('fill', 'none');
    glowPath.setAttribute('stroke', 'rgba(255,255,255,0.12)');
    glowPath.setAttribute('stroke-width', '5');
    glowPath.setAttribute('stroke-linecap', 'round');
    svg.appendChild(glowPath);

    const linePath = document.createElementNS(SVG_NS, 'path');
    linePath.setAttribute('fill', 'none');
    linePath.setAttribute('stroke', '#ffffff');
    linePath.setAttribute('stroke-width', '2.2');
    linePath.setAttribute('stroke-linecap', 'round');
    svg.appendChild(linePath);

    const readoutPills = EQ_BAND_LABELS.map((freqLbl) => {
      const valNode = el('b', { text: '0dB' });
      const pill = el('div', { className: 'eq-readout-pill' }, [
        valNode,
        el('span', { text: freqLbl }),
      ]);
      return { pill, valNode };
    });

    const nodeRings = [];
    const nodeDots = [];
    const buildSmoothSpline = (pts) => {
      if (!pts.length) return '';
      let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
      for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[Math.max(0, i - 1)];
        const p1 = pts[i];
        const p2 = pts[i + 1];
        const p3 = pts[Math.min(pts.length - 1, i + 2)];
        const cp1x = p1.x + (p2.x - p0.x) / 6;
        const cp1y = Math.max(PAD_TOP - 4, Math.min(H - PAD_BOT + 4, p1.y + (p2.y - p0.y) / 6));
        const cp2x = p2.x - (p3.x - p1.x) / 6;
        const cp2y = Math.max(PAD_TOP - 4, Math.min(H - PAD_BOT + 4, p2.y - (p3.y - p1.y) / 6));
        d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
      }
      return d;
    };

    const renderCurveState = (bands) => {
      const pts = bands.map((db, idx) => ({ x: xs[idx], y: dbToY(db) }));
      const strokeD = buildSmoothSpline(pts);
      const baseD = `${strokeD} L ${pts[pts.length - 1].x.toFixed(1)} ${(H - PAD_BOT).toFixed(1)} L ${pts[0].x.toFixed(1)} ${(H - PAD_BOT).toFixed(1)} Z`;
      linePath.setAttribute('d', strokeD);
      glowPath.setAttribute('d', strokeD);
      areaPath.setAttribute('d', baseD);
      pts.forEach((pt, idx) => {
        nodeRings[idx].setAttribute('cx', String(pt.x));
        nodeRings[idx].setAttribute('cy', pt.y.toFixed(1));
        nodeDots[idx].setAttribute('cx', String(pt.x));
        nodeDots[idx].setAttribute('cy', pt.y.toFixed(1));
        const v = Number(bands[idx] || 0);
        readoutPills[idx].valNode.textContent = `${v > 0 ? '+' : ''}${v}dB`;
      });
    };

    let activeBand = -1;
    const applyPointerY = (clientX, clientY, isCommit = false) => {
      const rect = svg.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const svgX = ((clientX - rect.left) / rect.width) * W;
      const svgY = ((clientY - rect.top) / rect.height) * H;
      if (activeBand < 0) {
        let bestIdx = 0;
        let bestDist = Infinity;
        xs.forEach((bx, idx) => {
          const d = Math.abs(svgX - bx);
          if (d < bestDist) { bestDist = d; bestIdx = idx; }
        });
        activeBand = bestIdx;
      }
      const nextDb = yToDb(svgY);
      const base = getActiveEqBands();
      if (base[activeBand] !== nextDb || isCommit) {
        base[activeBand] = nextDb;
        PR.customEq = base;
        PR.eqPreset = 'custom';
        renderCurveState(base);
        applyEqAndFxSettings();
        if (typeof onBandsChanged === 'function') onBandsChanged(base, isCommit);
      }
    };

    EQ_BAND_LABELS.forEach((_, idx) => {
      const ring = document.createElementNS(SVG_NS, 'circle');
      ring.setAttribute('r', '10');
      ring.setAttribute('fill', 'rgba(255,255,255,0.16)');
      const dot = document.createElementNS(SVG_NS, 'circle');
      dot.setAttribute('r', '5.5');
      dot.setAttribute('fill', '#ffffff');
      dot.setAttribute('stroke', '#18181c');
      dot.setAttribute('stroke-width', '2');
      nodeRings.push(ring);
      nodeDots.push(dot);
      svg.appendChild(ring);
      svg.appendChild(dot);

      const lane = document.createElementNS(SVG_NS, 'rect');
      const laneW = (W - PAD_X * 2) / (EQ_BAND_LABELS.length - 1);
      lane.setAttribute('x', String(xs[idx] - laneW * 0.48));
      lane.setAttribute('y', '0');
      lane.setAttribute('width', String(laneW * 0.96));
      lane.setAttribute('height', String(H));
      lane.setAttribute('fill', 'transparent');
      lane.style.cursor = 'ns-resize';
      lane.addEventListener('pointerdown', (ev) => {
        ev.preventDefault();
        activeBand = idx;
        try { svg.setPointerCapture(ev.pointerId); } catch { }
        applyPointerY(ev.clientX, ev.clientY, false);
      });
      svg.appendChild(lane);
    });

    svg.addEventListener('pointerdown', (ev) => {
      if (activeBand < 0) applyPointerY(ev.clientX, ev.clientY, false);
    });
    svg.addEventListener('pointermove', (ev) => {
      if (activeBand >= 0) {
        ev.preventDefault();
        applyPointerY(ev.clientX, ev.clientY, false);
      }
    });
    const finishDrag = (ev) => {
      if (activeBand >= 0) {
        applyPointerY(ev.clientX, ev.clientY, true);
        activeBand = -1;
        savePR();
      }
    };
    svg.addEventListener('pointerup', finishDrag);
    svg.addEventListener('pointercancel', () => { activeBand = -1; });

    const initialBands = getActiveEqBands();
    renderCurveState(initialBands);

    return el('div', { className: 'eq-curve-box' }, [
      svg,
      el('div', { className: 'eq-readout-row' }, readoutPills.map((r) => r.pill)),
    ]);
  }

  function buildEqModeSwitcherTabs(activeTab, onBack) {
    const eqTab = el('button', { type: 'button', className: `eq-tab ${activeTab === 'eq' ? 'on' : ''}`.trim(), text: 'Equalizer' });
    const fxTab = el('button', { type: 'button', className: `eq-tab ${activeTab === 'fx' ? 'on' : ''}`.trim(), text: 'Audio FX (8D & Atmos)' });
    eqTab.addEventListener('click', () => { if (activeTab !== 'eq') { haptic('light'); openEqualizerModal(onBack); } });
    fxTab.addEventListener('click', () => { if (activeTab !== 'fx') { haptic('light'); openAudioFxModal(onBack); } });
    return el('div', { className: 'eq-tabs' }, [eqTab, fxTab]);
  }

  function openEqualizerModal(onBack) {
    const presetTag = el('span', { style: 'color:var(--fg,#fff)', text: (PR.eqPreset || 'flat').toUpperCase() });
    const nodes = [
      buildEqModeSwitcherTabs('eq', onBack),
      el('div', { className: 'eq-sec-lbl', style: 'margin-top:2px' }, [
        el('span', { text: 'Frequency Response' }),
        presetTag,
      ]),
    ];

    const presetKeys = [...Object.keys(EQ_PRESETS), 'custom'];
    const presetRow = el('div', { className: 'eq-preset-grid' }, presetKeys.map((k) => {
      const b = el('button', {
        type: 'button',
        className: `eq-preset-chip ${(PR.eqPreset || 'flat') === k ? 'on' : ''}`.trim(),
        text: k[0].toUpperCase() + k.slice(1),
      });
      b.addEventListener('click', () => {
        haptic('light');
        PR.eqPreset = k;
        applyEqAndFxSettings();
        savePR();
        openEqualizerModal(onBack);
        toast(`Equalizer: ${b.textContent}`);
      });
      return b;
    }));
    nodes.push(presetRow);

    nodes.push(buildEqSvgCurveGraph((_, isCommit) => {
      presetTag.textContent = 'CUSTOM';
      if (isCommit) openEqualizerModal(onBack);
    }));

    const resetBtn = el('button', { type: 'button', className: 'ch-btn sec', style: 'width:100%', text: 'Reset to Flat' });
    resetBtn.addEventListener('click', () => {
      haptic('light');
      PR.eqPreset = 'flat';
      PR.customEq = [0, 0, 0, 0, 0];
      applyEqAndFxSettings();
      savePR();
      openEqualizerModal(onBack);
      toast('Equalizer reset');
    });
    nodes.push(resetBtn);

    if (PR.peekWeb && typeof openNormalModal === 'function') {
      openNormalModal('Equalizer', nodes);
    } else {
      openModal('Equalizer', nodes);
    }
  }

  function openAudioFxModal(onBack) {
    const curSpatial = PR.spatialMode === '8d' ? '8d' : (PR.spatialMode === 'atmos' ? 'atmos' : 'off');
    const spatialLbl = el('div', { className: 'eq-sec-lbl', style: 'margin-top:2px' }, [
      el('span', { text: 'Spatial Mode' }),
    ]);
    const spatialOptions = [
      ['off', 'Stereo', 'Direct mix'],
      ['8d', '8D Audio', 'Earphone orbit'],
      ['atmos', 'Dolby Atmos', 'Wide spatial'],
    ];
    const spatialGrid = el('div', { className: 'eq-spatial-grid' }, spatialOptions.map(([modeKey, title, sub]) => {
      const isOn = curSpatial === modeKey;
      const card = el('button', { type: 'button', className: `eq-spatial-card ${isOn ? 'on' : ''}`.trim() }, [
        el('b', { text: title }),
        el('small', { text: sub }),
      ]);
      card.addEventListener('click', () => {
        haptic('light');
        PR.spatialMode = modeKey;
        if (modeKey !== 'off') PR.monoAudio = false;
        if (modeKey === 'atmos' && (PR.eqPreset === 'flat' || !PR.eqPreset)) PR.eqPreset = 'atmos';
        applyEqAndFxSettings();
        savePR();
        openAudioFxModal(onBack);
        toast(modeKey === '8d' ? '8D Audio enabled' : (modeKey === 'atmos' ? 'Dolby Atmos enabled' : 'Stereo restored'));
      });
      return card;
    }));

    const nodes = [buildEqModeSwitcherTabs('fx', onBack), spatialLbl, spatialGrid];

    if (curSpatial === '8d') {
      const speedSeg = el('div', { className: 'ch-seg', style: 'margin-bottom:12px' }, [
        ['slow', 'Slow'],
        ['normal', 'Normal'],
        ['fast', 'Fast'],
      ].map(([spdKey, lbl]) => {
        const b = el('button', { type: 'button', className: (PR.audio8dSpeed || 'normal') === spdKey ? 'on' : '', text: lbl });
        b.addEventListener('click', () => {
          PR.audio8dSpeed = spdKey;
          applyEqAndFxSettings();
          savePR();
          openAudioFxModal(onBack);
        });
        return b;
      }));
      nodes.push(speedSeg);
    }

    const mkFxToggle = (title, sub, val, onClick) => {
      const r = el('button', { type: 'button', className: 'st-row', style: 'padding:13px 14px;min-height:54px' }, [
        el('div', null, [el('b', { text: title }), el('small', { text: sub })]),
        el('span', { className: `mp-tg ${val ? 'on' : ''}`.trim() }),
      ]);
      r.addEventListener('click', () => {
        haptic('light');
        onClick();
        applyEqAndFxSettings();
        savePR();
        openAudioFxModal(onBack);
      });
      return r;
    };

    const bassRow = mkFxToggle('Bass Boost', 'Low-frequency enhancement (+6.5dB)', Boolean(PR.bassBoost), () => {
      PR.bassBoost = !PR.bassBoost;
    });
    const monoRow = mkFxToggle('Mono Audio', 'Combine left & right channels', Boolean(PR.monoAudio), () => {
      PR.monoAudio = !PR.monoAudio;
      if (PR.monoAudio && PR.spatialMode !== 'off') PR.spatialMode = 'off';
    });
    nodes.push(el('div', { className: 'ch-grp' }, [bassRow, monoRow]));

    const crossLbl = el('b', { style: 'font-size:14.5px', text: `Crossfade · ${PR.crossfadeSec || 0}s` });
    const crossSlider = el('input', { type: 'range', className: 'ch-range', min: '0', max: '12', step: '1', value: String(PR.crossfadeSec || 0), style: 'margin-top:8px' });
    crossSlider.addEventListener('input', () => {
      PR.crossfadeSec = Number(crossSlider.value) || 0;
      crossLbl.textContent = `Crossfade · ${PR.crossfadeSec}s`;
      applyEqAndFxSettings();
    });
    crossSlider.addEventListener('change', () => {
      applyEqAndFxSettings();
      savePR();
    });

    const spValEl = el('span', { style: 'font-weight:700;font-size:13px', text: `${S.speed || 1}x` });
    const speedSeg = el('div', { className: 'ch-seg', style: 'margin:8px 0 0' }, [0.75, 1, 1.25, 1.5, 2].map((spd) => {
      const sb = el('button', {
        type: 'button',
        className: Math.abs((S.speed || 1) - spd) < 0.05 ? 'on' : '',
        text: `${spd}x`,
      });
      sb.addEventListener('click', () => {
        setActivePlaybackSpeed(spd);
        spValEl.textContent = `${spd}x`;
        openAudioFxModal(onBack);
        toast(`Speed: ${spd}x`);
      });
      return sb;
    }));
    nodes.push(el('div', { className: 'ch-grp', style: 'padding:13px 14px' }, [
      crossLbl,
      crossSlider,
      el('div', { style: 'display:flex;justify-content:space-between;align-items:center;margin-top:12px' }, [
        el('b', { style: 'font-size:14.5px', text: 'Playback Speed' }),
        spValEl,
      ]),
      speedSeg,
    ]));

    if (PR.peekWeb && typeof openNormalModal === 'function') {
      openNormalModal('Audio FX', nodes);
    } else {
      openModal('Audio FX', nodes);
    }
  }

  let toastTimer = null;
  function toast(msg, opts = null) {
    const hasAction = Boolean(opts && typeof opts === 'object' && typeof opts.onAction === 'function' && opts.actionLabel);
    const hideToast = () => {
      document.getElementById('toast')?.classList.remove('s', 'has-action');
      document.getElementById('spn-toast')?.classList.remove('s', 'has-action');
    };
    const fillToast = (node) => {
      if (!node) return;
      clearEl(node);
      node.appendChild(el('span', { className: 'toast-msg', text: String(msg) }));
      if (hasAction) {
        const actBtn = el('button', { type: 'button', className: 'toast-act', text: String(opts.actionLabel) });
        actBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          clearTimeout(toastTimer);
          hideToast();
          try { Promise.resolve(opts.onAction()).catch(() => { }); } catch { }
        });
        node.appendChild(actBtn);
      }
      node.classList.toggle('has-action', hasAction);
      node.classList.add('s');
    };
    fillToast(document.getElementById('toast'));
    fillToast(document.getElementById('spn-toast'));
    clearTimeout(toastTimer);
    toastTimer = setTimeout(hideToast, Number(opts?.durationMs) || (hasAction ? 5000 : 1700));
  }

  let idleTimer = null;
  function clearIdleTimer() {
    clearTimeout(idleTimer);
    idleTimer = null;
    const f = document.getElementById('full');
    if (f) f.classList.remove('fs');
  }

  function resetIdleTimer() {
    clearTimeout(idleTimer);
    idleTimer = null;
    const f = document.getElementById('full');
    if (!f) return;
    if (f.classList.contains('fs')) {
      f.classList.remove('fs');
      setTimeout(() => centerLyrics(false), 450);
    }
    const modalOpen = Boolean(document.getElementById('ch-modal')?.classList.contains('open'));
    if (S.mode === 'lyr' && f.classList.contains('open') && !f.classList.contains('menu-o') && !seeking && !volDragging && !modalOpen) {
      idleTimer = setTimeout(() => {
        const fullEl = document.getElementById('full');
        const foot = fullEl ? fullEl.querySelector('.foot') : null;
        if (!fullEl || !fullEl.classList.contains('open') || S.mode !== 'lyr' || fullEl.classList.contains('menu-o')) return;
        if (foot) fullEl.style.setProperty('--fh', (foot.offsetHeight || 220) + 'px');
        fullEl.classList.add('fs');
        setTimeout(() => centerLyrics(false), 450);
      }, 4000);
    }
  }

  /* ================== CHORDLY UI BUILDERS ================== */
  function makeCv(item, extraClass = '') {
    const label = item?.title || item?.name || 'C';
    const [c1, c2] = trackColors(item);
    const cover = item?.cover || '';
    const initial = (String(label).trim()[0] || '♪').toUpperCase();
    const div = el('div', {
      className: `cv ${cover ? 'has-art' : ''} ${extraClass}`.trim(),
      'data-l': cover ? '' : initial,
      style: `--a:${c1};--b:${c2}`,
    });
    if (cover) {
      const img = el('img', { className: 'cv-img', src: cover, alt: String(label) });
      img.addEventListener('error', () => {
        div.classList.remove('has-art');
        div.setAttribute('data-l', initial);
        img.remove();
      });
      div.appendChild(img);
    }
    return div;
  }

  function makeAvatarButton() {
    const btn = el('button', {
      type: 'button',
      className: 'av',
      'aria-label': AUTH.displayName ? `${AUTH.displayName} · Settings` : 'Settings',
    });
    if (AUTH.pfpUrl) {
      const img = el('img', { src: AUTH.pfpUrl, alt: AUTH.displayName || 'Profile' });
      img.addEventListener('error', () => img.remove());
      btn.appendChild(img);
    }
    btn.addEventListener('click', () => {
      haptic('light');
      openSettingsModal();
    });
    return btn;
  }

  function getLikedTrackIds() {
    const all = S.tracks.filter((t) => S.liked.has(t.id)).map((t) => t.id);
    for (const id of S.spLikedIds) {
      if (!all.includes(id) && getTrack(id)) all.push(id);
    }
    return all;
  }

  function getOpenedIds() {
    if (S.open === 'liked') return getLikedTrackIds();
    const pl = findPlaylist(S.open);
    return pl ? (pl.ids || []) : [];
  }

  function makeChordlyRow(t, opts = {}) {
    const cur = getCurrentTrack();
    const isOn = Boolean(cur && (cur.id === t.id || (cur.uri && t.uri && cur.uri === t.uri)));
    const dotsBtn = el('button', {
      type: 'button',
      className: 'row-dots',
      'data-track-menu': t.id,
      'aria-label': 'Track options',
    }, [svgIc(opts.verticalDots ? 'vDots' : 'dots')]);
    dotsBtn.addEventListener('pointerdown', (e) => e.stopPropagation());
    dotsBtn.addEventListener('touchstart', (e) => e.stopPropagation(), { passive: true });
    dotsBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      openTrackOptionsModal(t);
    });

    const subChildren = [t.artist || 'Spotify'];

    const rowChildren = [
      makeCv(t),
      el('div', { className: 'row-meta' }, [
        el('b', { text: t.title || 'Unknown Title' }),
        el('small', null, subChildren),
      ]),
    ];
    if (opts.showDuration && t.dur > 0) {
      rowChildren.push(el('span', { className: 'row-dur', text: fmt(t.dur) }));
    }
    rowChildren.push(dotsBtn);

    const rowNode = el('div', {
      className: `row ${isOn ? 'on' : ''}`.trim(),
      role: 'button',
      tabindex: '0',
      'data-track-id': t.id,
    }, rowChildren);

    const onPlayRow = () => {
      if (rowNode.dataset.swipeTs && Date.now() - Number(rowNode.dataset.swipeTs) < 380) return;
      if (typeof opts.onClick === 'function') {
        opts.onClick();
        return;
      }
      if (opts.oneOff || !(opts.ctxIds && opts.ctxIds.length)) {
        playOneOffTrack(t);
        return;
      }
      const ctx = opts.ctxIds;
      const idx = ctx.indexOf(t.id);
      if (idx < 0) {
        // Track not in context list – play as one-off so we don't silently play ctx[0]
        playOneOffTrack(t);
        return;
      }
      playIds(ctx, idx, { contextUri: opts.contextUri || null });
    };

    rowNode.addEventListener('click', (e) => {
      if (e.target && e.target.closest('.row-dots, #tabs, #mini, .mini, .cbtn')) return;
      onPlayRow();
    });
    rowNode.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onPlayRow();
      }
    });

    if (!opts.swipeQueue) return rowNode;

    const wrap = el('div', { className: 'row-wrap', 'data-swipe-queue': '1' }, [
      el('div', { className: 'row-swipe-bg', text: '+ Up Next' }),
      rowNode,
    ]);
    let startX = 0;
    let startY = 0;
    let swiping = false;
    let lastDx = 0;
    const resetSwipe = () => {
      const triggered = swiping && lastDx >= 62;
      if (swiping) rowNode.dataset.swipeTs = String(Date.now());
      startX = 0;
      startY = 0;
      swiping = false;
      lastDx = 0;
      wrap.classList.remove('swiping');
      rowNode.style.transform = '';
      if (triggered) {
        haptic('medium');
        addToUpNext(t);
      }
    };
    wrap.addEventListener('touchstart', (ev) => {
      if ((ev.target && ev.target.closest('.row-dots')) || !ev.touches || !ev.touches[0]) return;
      startX = ev.touches[0].clientX;
      startY = ev.touches[0].clientY;
      swiping = false;
      lastDx = 0;
    }, { passive: true });
    wrap.addEventListener('touchmove', (ev) => {
      if (!ev.touches || !ev.touches[0] || (!startX && !startY)) return;
      const dx = ev.touches[0].clientX - startX;
      const dy = ev.touches[0].clientY - startY;
      if (!swiping) {
        if (dx > 14 && dx > Math.abs(dy) * 1.35) {
          swiping = true;
          wrap.classList.add('swiping');
        } else if (Math.abs(dy) > 14) {
          startX = 0;
          startY = 0;
          return;
        }
      }
      if (swiping) {
        if (ev.cancelable && typeof ev.preventDefault === 'function') ev.preventDefault();
        lastDx = Math.max(0, Math.min(104, dx));
        rowNode.style.transform = `translateX(${lastDx}px)`;
        const bgEl = wrap.querySelector('.row-swipe-bg');
        if (bgEl) bgEl.textContent = lastDx >= 62 ? 'Release to queue' : '+ Up Next';
      }
    }, { passive: false });
    wrap.addEventListener('touchend', resetSwipe, { passive: true });
    wrap.addEventListener('touchcancel', resetSwipe, { passive: true });
    return wrap;
  }

  /* ================== CHORDLY MOODS (EXACT VISUAL SVG SHAPES) ================== */
  const CHORDLY_MOODS = [
    ['Energy', '#1fbf3a', [['path', { d: 'M16 3L5 14h6l-3 7 11-12h-6z' }]]],
    ['Relax', '#2eaaf0', [['ellipse', { cx: '12', cy: '6', rx: '4', ry: '2.5' }], ['ellipse', { cx: '12', cy: '11', rx: '6.5', ry: '3' }], ['ellipse', { cx: '12', cy: '17', rx: '9', ry: '4' }]]],
    ['Feeling Blue', '#2536b8', [['ellipse', { cx: '12', cy: '4', rx: '9', ry: '2' }], ['ellipse', { cx: '13', cy: '9', rx: '7', ry: '2' }], ['ellipse', { cx: '11', cy: '14', rx: '6', ry: '2' }], ['ellipse', { cx: '13', cy: '19', rx: '5', ry: '2' }]]],
  ];

  function makeMoodTile([name, color, elems], wrapStyle = '') {
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    for (const elem of elems) svg.appendChild(buildSvgChild(elem));
    const btn = el('button', {
      type: 'button',
      className: 'md',
      'data-mood': name,
      style: `--a:${color}`,
    }, [svg]);
    btn.addEventListener('click', async () => {
      haptic('light');
      toast(`${name} mix`);
      const qTerm = name === 'Energy' ? 'upbeat workout energy' : name === 'Relax' ? 'chill acoustic relax' : 'sad ambient indie';
      if (S.tracks.length) {
        const ids = S.tracks.map((x) => x.id);
        for (let i = ids.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [ids[i], ids[j]] = [ids[j], ids[i]];
        }
        playIds(ids, 0);
        return;
      }
      const hits = await searchSpotifyTracks(qTerm);
      if (hits.length) {
        playIds(hits.map((h) => h.id), 0);
      } else {
        go('search');
      }
    });
    return el('div', wrapStyle ? { style: wrapStyle } : null, [btn, el('p', { text: name })]);
  }

  function makeShelfItemCard(item, opts = {}) {
    const isSq = opts.square !== false;
    const title = item.title || item.name || 'Playlist';
    const sub = item.subtitle || item.artist || item.owner || 'Spotify';
    const cvNode = makeCv({ title, cover: item.cover || '', artist: sub });

    const onSelect = () => {
      haptic('light');
      if (item.source === 'local' || item.type === 'track' || String(item.uri || '').includes(':track:')) {
        const tid = item.id || String(item.uri || '').split(':').pop();
        if (getTrack(tid)) {
          playIds([tid], 0, { oneOff: true });
          return;
        }
      }
      const plMatch = item.id ? findPlaylist(item.id) : null;
      if (plMatch) {
        S.open = plMatch.id;
        go('lib');
        return;
      }
      if (item.uri) {
        const isTrackUri = String(item.uri).includes(':track:') || item.type === 'track';
        startSpotifyPlayback({ id: item.id || item.uri.split(':').pop(), uri: item.uri, title, artist: sub, cover: item.cover || '', oneOff: isTrackUri, clearContext: isTrackUri });
      }
    };

    if (!isSq) {
      const card = el('button', { type: 'button', className: 'pc' }, [
        cvNode,
        el('p', null, [
          el('small', { text: item.kicker || (item.type === 'track' ? 'Track' : 'Made for You') }),
          el('b', { text: title }),
          el('small', { text: sub }),
        ]),
      ]);
      card.addEventListener('click', onSelect);
      return card;
    }

    const sqBtn = el('button', { type: 'button', style: 'width:100%' }, [cvNode]);
    sqBtn.addEventListener('click', onSelect);
    return el('div', opts.grid ? { style: 'width:48%' } : null, [
      sqBtn,
      el('p', null, [title, el('small', { text: sub })]),
    ]);
  }

  /* ================== CHORDLY VIEWS (HOME / EXPLORE / LIB / SEARCH) ================== */
  function renderHomeView(view) {
    view.appendChild(el('header', null, [el('h1', { text: 'Home' }), makeAvatarButton()]));

    if (AUTH.isAnonymous === true && !S.guestDismissed) {
      const signBtn = el('button', { type: 'button', className: 'ch-btn', style: 'padding:8px 14px;font-size:13px', text: 'Sign in' });
      signBtn.addEventListener('click', () => startSpotifyLoginFlow());
      view.appendChild(
        el('div', { className: 'ch-banner' }, [
          el('div', null, [
            el('b', { style: 'display:block;font-size:15px', text: 'Connect Spotify' }),
            el('small', { style: 'color:var(--mut)', text: 'Stream your playlists & songs' }),
          ]),
          signBtn,
        ])
      );
    }

    view.appendChild(el('h3', { text: 'Top Picks for You' }));
    const topScroll = el('div', { className: 'hs' });
    const stationBtn = el('button', { type: 'button', className: 'pc st', 'data-s': '1' }, [
      el('p', null, [
        el('small', { text: 'Made for You' }),
        el('b', { text: 'Your Mix Station' }),
      ]),
    ]);
    stationBtn.addEventListener('click', () => {
      haptic('light');
      const ids = S.tracks.map((t) => t.id);
      if (!ids.length && S.spPl.length) {
        const pl = S.spPl[0];
        startSpotifyPlayback({ id: pl.id, uri: pl.uri, title: pl.name, cover: pl.cover });
        return;
      }
      if (!ids.length) return toast('Sign in or add local songs first');
      for (let i = ids.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [ids[i], ids[j]] = [ids[j], ids[i]];
      }
      playIds(ids, 0);
      toast('Station started');
    });
    topScroll.appendChild(stationBtn);

    const shelfItems = S.spHomeShelves.flatMap((sh) => sh.items || []);
    const heroCandidates = [
      ...shelfItems.slice(0, 6),
      ...S.spPl.slice(0, 4).map((p) => ({ id: p.id, uri: p.uri, name: p.name, subtitle: p.owner || 'Playlist', cover: p.cover, kicker: 'Playlist' })),
      ...S.tracks.slice(0, 4).map((t) => ({ id: t.id, uri: t.uri, title: t.title, subtitle: t.artist, cover: t.cover, type: 'track', kicker: 'Song', source: t.source })),
    ];
    const seenHero = new Set();
    let heroCount = 0;
    for (const item of heroCandidates) {
      const hk = item.uri || item.id || item.name || item.title;
      if (!hk || seenHero.has(hk)) continue;
      seenHero.add(hk);
      topScroll.appendChild(makeShelfItemCard(item, { square: false }));
      heroCount++;
      if (heroCount >= 8) break;
    }
    if (heroCount > 0) view.appendChild(topScroll);

    view.appendChild(el('h3', { text: 'Recents' }));
    const recentIds = S.spRecent.length ? S.spRecent : S.tracks.slice(0, 5).map((t) => t.id);
    const recentTracks = recentIds.map((id) => getTrack(id)).filter(Boolean).slice(0, 5);
    if (recentTracks.length) {
      for (const tr of recentTracks) {
        view.appendChild(makeChordlyRow(tr, { oneOff: true }));
      }
    } else {
      view.appendChild(
        el('p', { style: 'color:var(--mut);font-size:15px', text: AUTH.isAnonymous === true ? 'Sign in above or add local audio in Library.' : 'Syncing your recent Spotify songs…' })
      );
    }

    view.appendChild(el('h3', { text: 'Popular Artists' }));
    const artScroll = el('div', { className: 'hs' });
    const topArtMap = new Map();
    for (const t of S.tracks) {
      const aName = String(t.artist || '').split(',')[0].trim();
      if (isInvalidArtistName(aName)) continue;
      const k = aName.toLowerCase();
      if (!topArtMap.has(k)) topArtMap.set(k, { name: aName, uri: t.artistUri || '', cover: t.cover || '' });
      if (topArtMap.size >= 8) break;
    }
    for (const aItem of topArtMap.values()) {
      const aCard = el('button', { type: 'button', className: 'pc', style: 'width:112px;text-align:center' }, [
        el('div', { style: 'width:92px;height:92px;border-radius:50%;overflow:hidden;margin:0 auto 8px;background:#ffffff18;display:grid;place-items:center;font-weight:800' }, [
          aItem.cover ? el('img', { src: aItem.cover, alt: aItem.name, style: 'width:100%;height:100%;object-fit:cover' }) : aItem.name[0].toUpperCase(),
        ]),
        el('p', { style: 'text-align:center' }, [el('b', { text: aItem.name }), el('small', { text: 'Artist' })]),
      ]);
      aCard.addEventListener('click', () => openArtistPage(aItem.name, { uri: aItem.uri, name: aItem.name, image: aItem.cover }));
      artScroll.appendChild(aCard);
    }
    if (topArtMap.size) view.appendChild(artScroll);

    view.appendChild(el('h3', { text: 'Albums & singles' }));
    const albumScroll = el('div', { className: 'hs sq' });
    const albumCandidates = [
      ...shelfItems.slice(2, 10),
      ...S.tracks.slice(0, 8).map((t) => ({ id: t.id, uri: t.uri, title: t.title, subtitle: t.artist, cover: t.cover, type: 'track', source: t.source })),
      ...S.spPl.slice(0, 6).map((p) => ({ id: p.id, uri: p.uri, name: p.name, subtitle: p.owner || 'Spotify', cover: p.cover })),
    ];
    const seenAlb = new Set();
    let albCount = 0;
    for (const item of albumCandidates) {
      const ak = (item.uri || item.id || item.name || item.title) + '_sq';
      if (seenAlb.has(ak)) continue;
      seenAlb.add(ak);
      albumScroll.appendChild(makeShelfItemCard(item, { square: true }));
      albCount++;
      if (albCount >= 10) break;
    }
    if (!albCount) {
      albumScroll.appendChild(el('p', { style: 'color:var(--mut);font-size:15px', text: 'Your Spotify releases & albums will appear here.' }));
    }
    view.appendChild(albumScroll);
  }

  function renderExploreView(view) {
    view.appendChild(el('header', null, [el('h1', { text: 'New' })]));
    const grid = el('div', {
      className: 'hs sq',
      style: 'flex-wrap:wrap;overflow:visible;margin:0;padding:0;gap:16px 4%',
    });
    const items = [
      ...S.spHomeShelves.flatMap((sh) => sh.items || []),
      ...S.spPl.map((p) => ({ id: p.id, uri: p.uri, name: p.name, subtitle: p.owner || 'Playlist', cover: p.cover })),
      ...S.tracks.slice(0, 12).map((t) => ({ id: t.id, uri: t.uri, title: t.title, subtitle: t.artist, cover: t.cover, type: 'track', source: t.source })),
    ];
    const seen = new Set();
    let count = 0;
    for (const item of items) {
      const k = item.uri || item.id || item.name || item.title;
      if (!k || seen.has(k)) continue;
      seen.add(k);
      grid.appendChild(makeShelfItemCard(item, { square: true, grid: true }));
      count++;
      if (count >= 14) break;
    }
    view.appendChild(grid);
  }

  function renderRadioView(view) {
    view.appendChild(el('header', null, [el('h1', { text: 'Radio' }), makeAvatarButton()]));
    const stCard = el('button', { type: 'button', className: 'pc st', style: 'width:100%;aspect-ratio:16/9;margin-bottom:18px' }, [
      el('p', null, [
        el('small', { text: 'Personal Mix Station' }),
        el('b', { text: AUTH.displayName ? `${AUTH.displayName}'s Radio` : 'Infinite Shuffle Station' }),
      ]),
    ]);
    stCard.addEventListener('click', () => {
      haptic('light');
      const ids = S.tracks.map((x) => x.id);
      if (!ids.length) return toast('Sign in or add local music first');
      for (let i = ids.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [ids[i], ids[j]] = [ids[j], ids[i]];
      }
      S.shuffle = true;
      playIds(ids, 0);
      toast('Radio started');
    });
    view.appendChild(stCard);

    view.appendChild(el('h3', { text: 'Playlist & Mix Radios' }));
    const stationItems = [
      ...S.spPl.slice(0, 6).map((p) => ({ id: p.id, uri: p.uri, name: `${p.name} Radio`, subtitle: `${p.count || (p.ids?.length || 0)} tracks`, cover: p.cover })),
      ...S.tracks.slice(0, 6).map((t) => ({ id: t.id, uri: t.uri, title: `${t.artist || t.title} Mix`, subtitle: `Based on ${t.title}`, cover: t.cover, type: 'track', source: t.source })),
    ];
    if (stationItems.length) {
      const grid = el('div', { className: 'hs sq', style: 'flex-wrap:wrap;overflow:visible;margin:0;padding:0;gap:16px 4%' });
      stationItems.slice(0, 8).forEach((item) => grid.appendChild(makeShelfItemCard(item, { square: true, grid: true })));
      view.appendChild(grid);
    } else {
      view.appendChild(el('p', { style: 'color:var(--mut)', text: 'Sign in or play a song to unlock personal radio stations.' }));
    }
  }

  async function applyPlaylistReorderDiff(pl, beforeIds, afterIds) {
    if (!pl) return;
    if (!pl.isSpotify) {
      saveLocalMeta();
      return;
    }
    const work = [...beforeIds.filter((id) => afterIds.includes(id))];
    for (let targetIdx = 0; targetIdx < afterIds.length; targetIdx++) {
      const wantId = afterIds[targetIdx];
      const curIdx = work.indexOf(wantId);
      if (curIdx >= 0 && curIdx !== targetIdx) {
        const spTo = targetIdx > curIdx ? targetIdx + 1 : targetIdx;
        await mutateSpotifyPlaylistTracks(pl.id, 'MOV', [], { fromIndex: curIdx, length: 1, toIndex: spTo });
        const [mv] = work.splice(curIdx, 1);
        work.splice(targetIdx, 0, mv);
      } else if (curIdx === -1) {
        break;
      }
    }
    saveSpotifyCache();
  }

  function renderPlaylistReorderContainer(container, idsArr, opts = {}) {
    clearEl(container);
    if (!idsArr.length) {
      container.appendChild(el('p', { style: 'color:var(--mut,#b3b3b3);padding:12px 0;text-align:center', text: 'No tracks to reorder.' }));
      return;
    }
    const listWrap = el('div', { className: 'q-drag-list', 'data-pl-reorder': '1' });
    let dragSt = null;

    const getRows = () => Array.from(listWrap.querySelectorAll('.q-drag-row'));
    const syncRowIndices = () => {
      getRows().forEach((r, i) => {
        r.setAttribute('data-pl-idx', String(i));
      });
    };

    const swapIdx = (fromIdx, toIdx) => {
      if (fromIdx === toIdx || fromIdx < 0 || toIdx < 0 || fromIdx >= idsArr.length || toIdx >= idsArr.length) return;
      const rows = getRows();
      const dragged = rows[fromIdx];
      const displaced = rows[toIdx];
      const [moved] = idsArr.splice(fromIdx, 1);
      idsArr.splice(toIdx, 0, moved);
      if (dragged && displaced) {
        if (fromIdx < toIdx) listWrap.insertBefore(dragged, displaced.nextSibling);
        else listWrap.insertBefore(dragged, displaced);
      }
      syncRowIndices();
    };

    idsArr.forEach((tid, idx) => {
      const tr = getTrack(tid);
      if (!tr) return;
      const rowKids = [];
      if (typeof opts.onRemove === 'function') {
        const rmBtn = el('button', { type: 'button', className: 'spn-minus-btn', 'aria-label': `Remove ${tr.title}` }, [svgIc('minusCircle')]);
        rmBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          const curIdx = getRows().indexOf(rowEl);
          opts.onRemove(curIdx >= 0 ? curIdx : idx, tr);
        });
        rowKids.push(rmBtn);
      }
      const coverNode = opts.isNorm ? makeSpnCover(tr.title, tr.cover, tr.id) : makeCv(tr);
      const mainBtn = el('button', { type: 'button', className: 'q-drag-main', style: 'min-width:0;flex:1' }, [
        coverNode,
        el('div', { className: 'q-drag-meta' }, [
          el('b', { text: tr.title }),
          el('small', { text: tr.artist || 'Spotify' }),
        ]),
      ]);
      mainBtn.addEventListener('click', () => {
        if (typeof opts.onPlayTrack === 'function') opts.onPlayTrack(tr);
      });
      const gripBtn = el('button', {
        type: 'button',
        className: 'q-grip',
        'aria-label': `Drag to reorder ${tr.title}`,
      }, [svgIc('grip')]);

      rowKids.push(mainBtn, gripBtn);
      const rowEl = el('div', { className: 'q-drag-row', 'data-pl-idx': String(idx), 'data-track-id': tid }, rowKids);

      const getY = (ev) => (ev.touches && ev.touches[0] ? ev.touches[0].clientY : ev.clientY);
      const startDrag = (ev) => {
        if (ev.cancelable) ev.preventDefault();
        ev.stopPropagation();
        haptic('light');
        const rows = getRows();
        const curIdx = rows.indexOf(rowEl);
        if (curIdx < 0) return;
        const rect = rowEl.getBoundingClientRect();
        dragSt = {
          rowEl,
          origIdx: curIdx,
          idx: curIdx,
          anchorY: getY(ev),
          rowH: Math.max(46, rect.height || 58),
          moved: false,
        };
        rowEl.classList.add('dragging');
        if (ev.pointerId != null && gripBtn.setPointerCapture) {
          try { gripBtn.setPointerCapture(ev.pointerId); } catch { }
        }
      };
      const moveDrag = (ev) => {
        if (!dragSt || dragSt.rowEl !== rowEl) return;
        if (ev.cancelable) ev.preventDefault();
        const y = getY(ev);
        let dy = y - dragSt.anchorY;
        const rowH = dragSt.rowH || 58;
        const stepPx = rowH * 0.56;
        if (Math.abs(dy) > 4) dragSt.moved = true;
        while (dy > stepPx && dragSt.idx < idsArr.length - 1) {
          swapIdx(dragSt.idx, dragSt.idx + 1);
          dragSt.idx += 1;
          dragSt.anchorY += rowH;
          dy = y - dragSt.anchorY;
        }
        while (dy < -stepPx && dragSt.idx > 0) {
          swapIdx(dragSt.idx, dragSt.idx - 1);
          dragSt.idx -= 1;
          dragSt.anchorY -= rowH;
          dy = y - dragSt.anchorY;
        }
      };
      const endDrag = () => {
        if (!dragSt || dragSt.rowEl !== rowEl) return;
        const { origIdx, idx: finalIdx, moved } = dragSt;
        dragSt = null;
        rowEl.classList.remove('dragging');
        if (moved && origIdx !== finalIdx && typeof opts.onDrop === 'function') {
          opts.onDrop(origIdx, finalIdx);
        }
      };

      gripBtn.addEventListener('pointerdown', startDrag);
      gripBtn.addEventListener('pointermove', moveDrag);
      gripBtn.addEventListener('pointerup', endDrag);
      gripBtn.addEventListener('pointercancel', endDrag);
      gripBtn.addEventListener('touchstart', startDrag, { passive: false });
      gripBtn.addEventListener('touchmove', moveDrag, { passive: false });
      gripBtn.addEventListener('touchend', endDrag, { passive: true });
      gripBtn.addEventListener('touchcancel', endDrag, { passive: true });

      listWrap.appendChild(rowEl);
    });

    container.appendChild(listWrap);
  }

  function openChordlyPlaylistMoreModal(pl, isLiked) {
    const isVirtLocal = Boolean(pl && pl.isVirtualLocal);
    const rows = [
      makeModalLi(isVirtLocal ? '+ Import audio files' : '+ Add songs', '', () => {
        closeModal();
        if (isVirtLocal) ACT.add();
        else openAddSongsToPlaylistModal();
      }),
    ];
    if (!isLiked && pl) {
      if ((pl.editable || pl.isLocal) && !isVirtLocal) {
        rows.push(makeModalLi(S.plReordering ? 'Done reordering' : 'Reorder songs', 'Drag tracks into custom order', () => {
          S.plReordering = !S.plReordering;
          if (S.plReordering) S.plSort = 'default';
          closeModal();
          renderLibViewOrCurrent();
        }));
      }
      if (!isVirtLocal) {
        rows.push(makeModalLi('Edit playlist', 'Title, description & songs', () => { closeModal(); openChordlyEditPlaylistModal(pl); }));
      }
      rows.push(makeModalLi('Share playlist', '', () => {
        closeModal();
        const url = pl.uri?.includes(':playlist:') ? `https://open.spotify.com/playlist/${pl.id}` : '';
        if (pageWin.AndroidMedia && typeof pageWin.AndroidMedia.shareSong === 'function') {
          pageWin.AndroidMedia.shareSong(pl.name || 'Playlist', pl.owner || 'Lucent', url);
        } else {
          toast('Share ready');
        }
      }));
      if ((pl.editable || pl.isLocal) && !isVirtLocal) {
        rows.push(makeModalLi('Delete playlist', '', () => { closeModal(); ACT.delpl(); }, true));
      }
    }
    openModal(isLiked ? 'Liked Songs' : (pl?.name || 'Playlist'), [el('div', { className: 'ch-grp' }, rows)]);
  }

  function openChordlyEditPlaylistModal(pl) {
    if (!pl) return;
    const origIds = [...(pl.ids || [])];
    let draftName = pl.name || '';
    let draftDesc = pl.description || '';
    let draftImgData = '';
    const draftIds = [...origIds];
    const previewCover = makePlaylistCollageEl(pl, draftIds.map((id) => getTrack(id)).filter(Boolean), 'ch-pl-cover');
    previewCover.style.width = '140px';
    previewCover.style.margin = '0 auto 10px';
    const imgInp = el('input', { type: 'file', accept: 'image/*', style: 'display:none' });
    imgInp.addEventListener('change', () => {
      const f = imgInp.files && imgInp.files[0];
      if (!f || typeof FileReader === 'undefined') return;
      const reader = new FileReader();
      reader.onload = () => {
        const res = String(reader.result || '');
        if (!res) return;
        draftImgData = res;
        clearEl(previewCover);
        previewCover.appendChild(el('img', { src: res, alt: 'Cover' }));
      };
      reader.readAsDataURL(f);
    });
    const changeImgBtn = el('button', { type: 'button', className: 'ch-btn sec', style: 'display:block;margin:0 auto 10px;padding:7px 14px;font-size:13px', text: 'Change Cover Image' });
    changeImgBtn.addEventListener('click', () => imgInp.click());

    const nameInp = el('input', { type: 'text', className: 'in', value: draftName, placeholder: 'Playlist name' });
    const descInp = el('input', { type: 'text', className: 'in', value: draftDesc, placeholder: 'Add description (optional)' });
    const listWrap = el('div', { className: 'ch-grp' });
    const drawTracks = () => {
      renderPlaylistReorderContainer(listWrap, draftIds, {
        isNorm: false,
        onRemove: (rmIdx, tr) => {
          const [removedId] = draftIds.splice(rmIdx, 1);
          drawTracks();
          toast(`Removed "${tr.title}"`, {
            actionLabel: 'Undo',
            onAction: () => {
              if (removedId && !draftIds.includes(removedId)) {
                draftIds.splice(Math.min(rmIdx, draftIds.length), 0, removedId);
                drawTracks();
                toast('Song restored');
              }
            },
          });
        },
      });
    };
    drawTracks();
    const saveBtn = el('button', { type: 'button', className: 'ch-btn', style: 'width:100%;margin-top:8px', text: 'Save changes' });
    saveBtn.addEventListener('click', async () => {
      const removedUris = origIds.filter((id) => !draftIds.includes(id)).map((id) => getTrack(id)?.uri).filter(Boolean);
      pl.ids = draftIds;
      await updateSpotifyPlaylistDetails(pl, { name: nameInp.value, description: descInp.value, customImageDataUrl: draftImgData || undefined });
      if (pl.isSpotify && removedUris.length) await mutateSpotifyPlaylistTracks(pl.id, 'REM', removedUris);
      await applyPlaylistReorderDiff(pl, origIds, draftIds);
      closeModal();
      renderLibViewOrCurrent();
      toast('Playlist saved');
    });
    openModal('Edit Playlist', [imgInp, previewCover, changeImgBtn, nameInp, descInp, listWrap, saveBtn]);
  }

  let showPlSearchInput = false;
  function renderLibView(view) {
    if (S.openArtist) {
      view.appendChild(buildArtistPageNode(S.openArtist, {
        spn: false,
        onBack: () => {
          S.openArtist = null;
          renderLibViewOrCurrent();
        },
      }));
      return;
    }
    if (S.open !== null) {
      const isLiked = S.open === 'liked';
      const pl = isLiked ? null : findPlaylist(S.open);
      const rawIds = getOpenedIds();
      const contextUri = isLiked
        ? (AUTH.username ? `spotify:user:${AUTH.username}:collection` : 'spotify:collection')
        : (pl?.uri || null);
      const rawTracks = rawIds.map((id) => getTrack(id)).filter(Boolean);
      const stats = computePlaylistStats(rawIds, isLiked ? (S.spLikedCount || rawIds.length) : pl?.count);

      // Filter & sort tracks cleanly while keeping original playback ctx
      let displayTracks = [...rawTracks];
      if (S.plFilter) {
        const q = S.plFilter.trim().toLowerCase();
        if (q) displayTracks = displayTracks.filter((tr) => `${tr.title} ${tr.artist} ${tr.album || ''}`.toLowerCase().includes(q));
      }
      if (S.plSort === 'title') displayTracks.sort((a, b) => (a.title || '').localeCompare(b.title || ''));
      else if (S.plSort === 'artist') displayTracks.sort((a, b) => (a.artist || '').localeCompare(b.artist || ''));
      else if (S.plSort === 'dur') displayTracks.sort((a, b) => (b.dur || 0) - (a.dur || 0));

      const backBtn = el('button', { type: 'button', className: 'ch-pl-circle', 'aria-label': 'Back to Library' }, [svgIc('back')]);
      backBtn.addEventListener('click', () => {
        haptic('light');
        S.open = null;
        S.plFilter = '';
        showPlSearchInput = false;
        renderLibViewOrCurrent();
      });

      const searchToggleBtn = el('button', { type: 'button', 'aria-label': 'Search playlist' }, [svgIc('search')]);
      searchToggleBtn.addEventListener('click', () => {
        showPlSearchInput = !showPlSearchInput;
        if (!showPlSearchInput) S.plFilter = '';
        renderLibViewOrCurrent();
      });

      const sortBtn = el('button', { type: 'button', 'aria-label': 'Sort playlist' }, [svgIc('sort')]);
      sortBtn.addEventListener('click', () => {
        openModal('Sort & Offline', [
          el('div', { className: 'ch-grp' }, [
            makeModalLi('Custom order', S.plSort === 'default' ? 'Active' : '', () => { S.plSort = 'default'; closeModal(); renderLibViewOrCurrent(); }),
            makeModalLi('Title (A–Z)', S.plSort === 'title' ? 'Active' : '', () => { S.plSort = 'title'; closeModal(); renderLibViewOrCurrent(); }),
            makeModalLi('Artist (A–Z)', S.plSort === 'artist' ? 'Active' : '', () => { S.plSort = 'artist'; closeModal(); renderLibViewOrCurrent(); }),
            makeModalLi('Duration (Longest)', S.plSort === 'dur' ? 'Active' : '', () => { S.plSort = 'dur'; closeModal(); renderLibViewOrCurrent(); }),
          ]),
        ]);
      });

      const morePlBtn = el('button', { type: 'button', 'aria-label': 'Playlist options' }, [svgIc('dots')]);
      morePlBtn.addEventListener('pointerdown', (e) => e.stopPropagation());
      morePlBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        openChordlyPlaylistMoreModal(pl, isLiked);
      });

      const shufModeCur = S.shuffleMode || 'off';
      const shufCircleBtn = el('button', {
        type: 'button',
        className: `ch-pl-act ${shufModeCur !== 'off' ? 'on' : ''}`.trim(),
        style: shufModeCur === 'smart' ? 'background:#4aa3ff;color:#000;border-color:transparent' : (shufModeCur === 'shuffle' ? 'background:#1ed760;color:#000;border-color:transparent' : ''),
        'aria-label': `Shuffle mode (${SHUFFLE_LABELS[shufModeCur]})`,
        'data-shuf-mode': shufModeCur,
      }, [svgIc('shuf')]);
      shufCircleBtn.addEventListener('click', () => {
        const nextMode = cycleShuffleMode();
        shufCircleBtn.setAttribute('data-shuf-mode', nextMode);
        shufCircleBtn.classList.toggle('on', nextMode !== 'off');
        shufCircleBtn.style.background = nextMode === 'smart' ? '#4aa3ff' : (nextMode === 'shuffle' ? '#1ed760' : '');
        shufCircleBtn.style.color = nextMode === 'off' ? '' : '#000';
      });

      const playPillBtn = el('button', { type: 'button', className: 'ch-pl-play' }, [svgIc('play'), 'Play']);
      playPillBtn.addEventListener('click', async () => {
        let idsToPlay = getOpenedIds();
        if ((!idsToPlay.length || !idsToPlay.some((id) => Boolean(getTrack(id)))) && pl?.isSpotify) {
          toast('Loading playlist songs…');
          idsToPlay = await fetchSpotifyPlaylistTracks(pl);
        }
        const resolvedIds = idsToPlay.filter((id) => Boolean(getTrack(id)));
        const playPool = resolvedIds.length ? resolvedIds : idsToPlay;
        if (!playPool.length) {
          if (pl?.uri) {
            startSpotifyPlayback({ id: pl.id, uri: pl.uri, title: pl.name || 'Playlist', cover: pl.cover || '', contextUri: pl.uri });
            return;
          }
          return toast('Playlist is empty');
        }
        const curT = getCurrentTrack();
        if (curT && idsToPlay.includes(curT.id) && !isCurrentPaused()) {
          togglePlayPause('pause');
          return;
        }
        if (curT && idsToPlay.includes(curT.id) && isCurrentPaused()) {
          togglePlayPause('play');
          return;
        }
        const startIdx = (S.shuffleMode && S.shuffleMode !== 'off') ? ((Math.random() * playPool.length) | 0) : 0;
        playIds(idsToPlay, Math.max(0, idsToPlay.indexOf(playPool[startIdx])), { contextUri });
      });

      const addCircleBtn = el('button', { type: 'button', className: 'ch-pl-act', 'aria-label': isLiked === false && pl?.id === 'local_songs' ? 'Import audio' : 'Add songs' }, [svgIc('plus')]);
      addCircleBtn.addEventListener('click', () => {
        if (pl?.id === 'local_songs') ACT.add();
        else openAddSongsToPlaylistModal();
      });

      const ownerLabel = isLiked ? (AUTH.displayName || AUTH.username || 'You') : (pl?.owner || AUTH.displayName || 'Spotify');
      const heroChildren = [
        el('div', { className: 'ch-pl-topbar' }, [
          backBtn,
          el('div', { className: 'ch-pl-pill' }, [searchToggleBtn, sortBtn, morePlBtn]),
        ]),
        isLiked
          ? el('div', { className: 'ch-pl-cover', style: 'background:linear-gradient(135deg,#450af5,#c4efd9);display:grid;place-items:center;font-size:64px' }, ['♥'])
          : makePlaylistCollageEl(pl, rawTracks, 'ch-pl-cover'),
        el('h2', { className: 'ch-pl-title', text: isLiked ? 'Liked Songs' : (pl?.name || 'Playlist') }),
        el('p', { className: 'ch-pl-sub1', text: `${ownerLabel}, ${stats.count} track${stats.count === 1 ? '' : 's'}` }),
        el('p', { className: 'ch-pl-sub2', text: `${isLiked ? 'Collection' : 'Playlist'} · ${stats.count} Tracks · ${stats.durationText}` }),
      ];
      if (!isLiked && pl?.description) {
        heroChildren.push(el('p', { className: 'ch-pl-desc', text: pl.description }));
      }
      heroChildren.push(el('div', { className: 'ch-pl-btns' }, [shufCircleBtn, playPillBtn, addCircleBtn]));

      const [hc1] = trackColors({ title: isLiked ? 'Liked Songs' : (pl?.name || 'Playlist'), cover: pl?.cover });
      const heroBox = el('div', { className: 'ch-pl-hero', style: `--pl-c1:${hc1}` }, heroChildren);
      view.appendChild(heroBox);

      if (showPlSearchInput) {
        const fInp = el('input', {
          type: 'text',
          className: 'in',
          id: 'ch-pl-search',
          placeholder: 'Filter songs in playlist…',
          value: S.plFilter || '',
        });
        fInp.addEventListener('input', () => {
          S.plFilter = fInp.value || '';
          renderLibViewOrCurrent();
          const curEl = document.getElementById('ch-pl-search');
          if (curEl) { curEl.focus(); curEl.selectionStart = curEl.selectionEnd = curEl.value.length; }
        });
        view.appendChild(fInp);
      }

      if (S.plReordering && !isLiked && pl && (pl.editable || pl.isLocal) && Array.isArray(pl.ids) && pl.ids.length) {
        const dragWrap = el('div');
        renderPlaylistReorderContainer(dragWrap, pl.ids, {
          isNorm: false,
          onDrop: async (fromIdx, toIdx) => {
            if (pl.isSpotify) {
              const spTo = toIdx > fromIdx ? toIdx + 1 : toIdx;
              await mutateSpotifyPlaylistTracks(pl.id, 'MOV', [], { fromIndex: fromIdx, length: 1, toIndex: spTo });
              saveSpotifyCache();
            } else {
              saveLocalMeta();
            }
            toast('Playlist order saved');
          },
        });
        view.appendChild(dragWrap);
      } else if (displayTracks.length) {
        const ctxIds = displayTracks.map((tr) => tr.id);
        for (const tr of displayTracks) {
          view.appendChild(makeChordlyRow(tr, { swipeQueue: true, ctxIds, contextUri, showDuration: true, verticalDots: true }));
        }
        if (pl?.isSpotify && getPlaylistMissingCount(pl) > 0) {
          if (pl._tracksLoading || ensurePlaylistFullTracksLoaded(pl, () => { if (S.open === pl.id) renderLibViewOrCurrent(); })) {
            view.appendChild(el('p', {
              style: 'color:var(--mut);padding:12px 0;text-align:center',
              text: `Loading all ${Math.max(pl.count || 0, rawIds.length)} playlist songs…`,
            }));
          }
        }
      } else {
        view.appendChild(el('p', {
          style: 'color:var(--mut);padding:16px 0;text-align:center',
          text: pl?.isSpotify && !pl._tracksLoaded ? 'Loading playlist songs…' : (S.plFilter ? 'No matching tracks in playlist.' : 'No songs yet. Tap + above to add songs.'),
        }));
        if (pl?.isSpotify) {
          ensurePlaylistFullTracksLoaded(pl, () => { if (S.open === pl.id) renderLibViewOrCurrent(); });
        }
      }
      return;
    }

    const addBtn = el('button', { type: 'button', className: 'ib', id: 'ch-lib-add', 'aria-label': 'Create playlist or add music' }, [svgIc('plus')]);
    addBtn.addEventListener('click', () => openCreateMenuModal());
    view.appendChild(el('header', null, [el('h1', { text: 'Library' }), addBtn]));

    const likedIds = getLikedTrackIds();
    const seeLikedBtn = el('button', { type: 'button', className: 'ch-see', text: `See all (${S.spLikedCount || likedIds.length})` });
    seeLikedBtn.addEventListener('click', () => {
      S.open = 'liked';
      renderLibViewOrCurrent();
    });
    view.appendChild(el('h3', null, ['Favorites', seeLikedBtn]));
    const likedTracks = likedIds.map((id) => getTrack(id)).filter(Boolean);
    if (likedTracks.length) {
      for (const lt of likedTracks.slice(0, 5)) {
        view.appendChild(makeChordlyRow(lt, { ctxIds: likedIds, contextUri: AUTH.username ? `spotify:user:${AUTH.username}:collection` : 'spotify:collection' }));
      }
    } else {
      view.appendChild(el('p', { style: 'color:var(--mut)', text: 'Tap the star in the player to add songs here.' }));
    }

    const locPl = getLocalSongsPlaylist();
    const locPlRow = el('div', { className: 'row', role: 'button', tabindex: '0', 'data-open-pl': 'local_songs' }, [
      makeCv({ title: 'Local Songs', cover: locPl.cover || '', artist: 'This Device' }),
      el('div', { className: 'row-meta' }, [
        el('b', { text: 'Local Songs' }),
        el('small', { text: `${locPl.ids.length} song${locPl.ids.length === 1 ? '' : 's'} · On Device` }),
      ]),
      el('button', { type: 'button', className: 'ch-see', style: 'margin:0', text: '+ Import' }),
    ]);
    locPlRow.querySelector('button').addEventListener('click', (e) => { e.stopPropagation(); ACT.add(); });
    locPlRow.addEventListener('click', () => {
      haptic('light');
      S.open = 'local_songs';
      renderLibViewOrCurrent();
    });

    const newPlBtn = el('button', { type: 'button', className: 'ch-see', text: '+ New playlist' });
    newPlBtn.addEventListener('click', () => openCreatePlaylistModal());
    view.appendChild(el('h3', null, ['Playlists', newPlBtn]));
    view.appendChild(locPlRow);
    const allPls = getAllPlaylists();
    if (allPls.length) {
      for (const pl of allPls) {
        const cnt = pl.ids?.length || pl.count || 0;
        const plRow = el('div', { className: 'row', role: 'button', tabindex: '0', 'data-open-pl': pl.id }, [
          makeCv({ title: pl.name, cover: pl.cover || '', artist: pl.owner || 'Playlist' }),
          el('div', { className: 'row-meta' }, [
            el('b', { text: pl.name }),
            el('small', { text: `${cnt} songs · ${pl.isSpotify ? 'Spotify' : 'Local'}` }),
          ]),
          svgIc('dots'),
        ]);
        plRow.addEventListener('click', (e) => {
          if (e.target && e.target.closest('#tabs, #mini, .mini, .cbtn')) return;
          haptic('light');
          S.open = pl.id;
          if (pl.isSpotify && getPlaylistMissingCount(pl) > 0) {
            pl._fetchAttempted = false;
            pl._forceRefetch = true;
          }
          renderLibViewOrCurrent();
        });
        view.appendChild(plRow);
      }
    } else {
      view.appendChild(el('p', { style: 'color:var(--mut)', text: 'Create a playlist or sign in to sync Spotify playlists.' }));
    }

    const importBtn = el('button', { type: 'button', className: 'ch-see', text: '+ Local audio' });
    importBtn.addEventListener('click', () => ACT.add());
    view.appendChild(el('h3', null, ['All songs', importBtn]));
    if (S.tracks.length) {
      const allIds = S.tracks.map((t) => t.id);
      for (const tr of S.tracks.slice(0, 80)) {
        view.appendChild(makeChordlyRow(tr, { ctxIds: allIds }));
      }
    } else {
      view.appendChild(el('p', { style: 'color:var(--mut)', text: 'No synced or local tracks loaded yet.' }));
    }
  }

  function makeArtistCardRow(art, isNorm, onPick) {
    const sub = art.followers > 0
      ? `Artist · ${art.followers >= 1e6 ? `${(art.followers / 1e6).toFixed(1)}M` : art.followers.toLocaleString()} followers`
      : 'Artist';
    const av = el('div', {
      style: 'width:46px;height:46px;border-radius:50%;overflow:hidden;background:#ffffff18;display:grid;place-items:center;font-weight:700;flex-shrink:0',
    }, art.image ? [el('img', { src: art.image, alt: art.name, style: 'width:100%;height:100%;object-fit:cover' })] : [(art.name || 'A')[0].toUpperCase()]);
    const row = el('button', {
      type: 'button',
      className: isNorm ? 'spn-track' : 'row',
      style: 'width:100%;text-align:left;background:transparent',
    }, [
      av,
      el('div', { className: isNorm ? 'spn-tmeta' : 'row-meta' }, [
        el('b', { text: art.name }),
        el(isNorm ? 'span' : 'small', { className: isNorm ? 'spn-sub' : '', text: sub }),
      ]),
    ]);
    row.addEventListener('click', onPick);
    return row;
  }

  function makeCatalogMediaRow(item, subText, isNorm, onPick) {
    const coverEl = isNorm
      ? makeSpnCover(item.name, item.image, item.id)
      : makeCv({ title: item.name, cover: item.image, id: item.id });
    const row = el('button', {
      type: 'button',
      className: isNorm ? 'spn-track' : 'row',
      style: 'width:100%;text-align:left;background:transparent',
    }, [
      coverEl,
      el('div', { className: isNorm ? 'spn-tmeta' : 'row-meta' }, [
        el('b', { text: item.name }),
        el(isNorm ? 'span' : 'small', { className: isNorm ? 'spn-sub' : '', text: subText }),
      ]),
    ]);
    row.addEventListener('click', onPick);
    return row;
  }

  async function openCatalogAlbumModal(album, isNorm) {
    if (!album) return;
    const statusP = el('p', { style: 'color:var(--mut,#b3b3b3);font-size:13px;padding:12px 0', text: 'Loading album tracks…' });
    const listWrap = el('div', null, [statusP]);
    const playAllBtn = el('button', {
      type: 'button',
      className: isNorm ? 'spn-green-btn' : 'ch-btn',
      style: 'width:100%;margin-bottom:12px',
      text: 'Play Album',
    });
    const head = el('div', { style: 'display:flex;align-items:center;gap:12px;margin-bottom:12px' }, [
      isNorm ? makeSpnCover(album.name, album.image, album.id) : makeCv({ title: album.name, cover: album.image, id: album.id }),
      el('div', { style: 'min-width:0;flex:1' }, [
        el('b', { style: 'display:block;font-size:16px', text: album.name }),
        el('small', { style: 'color:var(--mut,#b3b3b3)', text: `${album.artist}${album.releaseDate ? ` · ${album.releaseDate.slice(0, 4)}` : ''}` }),
      ]),
    ]);
    if (isNorm) openNormalModal('Album', [head, playAllBtn, listWrap]);
    else openModal('Album', [head, playAllBtn, listWrap]);

    const tracks = await fetchAlbumTracks(album);
    clearEl(listWrap);
    if (!tracks.length) {
      listWrap.appendChild(el('p', { style: 'color:var(--mut,#b3b3b3);padding:10px 0', text: 'No playable album tracks loaded.' }));
      playAllBtn.addEventListener('click', () => {
        if (album.uri) startSpotifyPlayback({ id: album.id, uri: album.uri, title: album.name, artist: album.artist, cover: album.image, contextUri: album.uri });
      });
      return;
    }
    const ctxIds = tracks.map((x) => x.id);
    playAllBtn.addEventListener('click', () => {
      if (isNorm) closeNormalModal(); else closeModal();
      playIds(ctxIds, 0, { contextUri: album.uri || null });
    });
    for (const tr of tracks) {
      listWrap.appendChild(isNorm ? makeNormalTrackRow(tr, ctxIds, album.uri) : makeChordlyRow(tr, { ctxIds, contextUri: album.uri }));
    }
  }

  async function openCatalogPlaylistModal(plItem, isNorm) {
    if (!plItem) return;
    const statusP = el('p', { style: 'color:var(--mut,#b3b3b3);font-size:13px;padding:12px 0', text: 'Loading playlist tracks…' });
    const listWrap = el('div', null, [statusP]);
    const playAllBtn = el('button', {
      type: 'button',
      className: isNorm ? 'spn-green-btn' : 'ch-btn',
      style: 'width:100%;margin-bottom:12px',
      text: 'Play Playlist',
    });
    const head = el('div', { style: 'display:flex;align-items:center;gap:12px;margin-bottom:12px' }, [
      isNorm ? makeSpnCover(plItem.name, plItem.image, plItem.id) : makeCv({ title: plItem.name, cover: plItem.image, id: plItem.id }),
      el('div', { style: 'min-width:0;flex:1' }, [
        el('b', { style: 'display:block;font-size:16px', text: plItem.name }),
        el('small', { style: 'color:var(--mut,#b3b3b3)', text: `By ${plItem.owner || 'Spotify'}${plItem.count ? ` · ${plItem.count} songs` : ''}` }),
      ]),
    ]);
    if (isNorm) openNormalModal('Playlist', [head, playAllBtn, listWrap]);
    else openModal('Playlist', [head, playAllBtn, listWrap]);

    const tracks = await fetchExternalPlaylistTracks(plItem);
    clearEl(listWrap);
    if (!tracks.length) {
      listWrap.appendChild(el('p', { style: 'color:var(--mut,#b3b3b3);padding:10px 0', text: 'Could not load playlist tracks.' }));
      playAllBtn.addEventListener('click', () => {
        if (plItem.uri) startSpotifyPlayback({ id: plItem.id, uri: plItem.uri, title: plItem.name, artist: plItem.owner, cover: plItem.image, contextUri: plItem.uri });
      });
      return;
    }
    const ctxIds = tracks.map((x) => x.id);
    playAllBtn.addEventListener('click', () => {
      if (isNorm) closeNormalModal(); else closeModal();
      playIds(ctxIds, 0, { contextUri: plItem.uri || null });
    });
    for (const tr of tracks) {
      listWrap.appendChild(isNorm ? makeNormalTrackRow(tr, ctxIds, plItem.uri) : makeChordlyRow(tr, { ctxIds, contextUri: plItem.uri }));
    }
  }

  function renderSearchHistorySection(container, { isNorm, onPickQuery, onChanged }) {
    const hist = getSearchHistory();
    if (!hist.length) return false;
    const clrAllBtn = el('button', {
      type: 'button',
      className: isNorm ? 'spn-chip' : 'mp-lyr-pill',
      style: 'font-size:12px;padding:4px 10px',
      text: 'Clear history',
    });
    clrAllBtn.addEventListener('click', () => {
      clearSearchHistory();
      onChanged();
    });
    container.appendChild(el('div', { style: 'display:flex;align-items:center;justify-content:space-between;margin:8px 0 6px' }, [
      el(isNorm ? 'h2' : 'h3', { style: 'font-size:15px;margin:0', text: 'Recent searches' }),
      clrAllBtn,
    ]));
    const chipWrap = el('div', { style: 'display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px' });
    for (const hq of hist) {
      const rm = el('span', { style: 'margin-left:6px;opacity:.7;font-weight:700', text: '×' });
      rm.addEventListener('click', (e) => {
        e.stopPropagation();
        removeSearchHistory(hq);
        onChanged();
      });
      const chip = el('button', {
        type: 'button',
        className: isNorm ? 'spn-chip' : 'mp-lyr-pill',
      }, [hq, rm]);
      chip.addEventListener('click', () => onPickQuery(hq));
      chipWrap.appendChild(chip);
    }
    container.appendChild(chipWrap);
    return true;
  }

  function renderSearchFilterBar(container, activeType, onPickType, isNorm) {
    const tabs = [
      ['all', 'All'],
      ['tracks', 'Songs'],
      ['artists', 'Artists'],
      ['albums', 'Albums'],
      ['playlists', 'Playlists'],
    ];
    const row = el('div', {
      className: isNorm ? 'spn-chips' : 'spn-pills',
      style: 'display:flex;gap:8px;overflow-x:auto;margin:6px 0 10px;scrollbar-width:none',
    });
    for (const [id, lbl] of tabs) {
      const on = activeType === id;
      const b = el('button', {
        type: 'button',
        className: isNorm ? `spn-chip ${on ? 'on' : ''}`.trim() : `mp-lyr-pill ${on ? 'on' : ''}`.trim(),
        'data-search-tab': id,
        text: lbl,
      });
      b.addEventListener('click', () => onPickType(id));
      row.appendChild(b);
    }
    container.appendChild(row);
  }

  function renderRichSearchSections(container, { q, activeType, catalog, localTracks, searching, isNorm }) {
    const qLow = String(q || '').trim().toLowerCase();
    const locHits = (localTracks || []).filter((t) => `${t.title} ${t.artist} ${t.album || ''}`.toLowerCase().includes(qLow));
    const tracks = [...locHits];
    for (const h of (catalog?.tracks || [])) {
      if (!tracks.some((x) => x.id === h.id)) tracks.push(h);
    }
    const artists = catalog?.artists || [];
    const albums = catalog?.albums || [];
    const playlists = catalog?.playlists || [];

    const want = (k) => activeType === 'all' || activeType === k;
    let renderedCount = 0;

    if (want('tracks') && tracks.length) {
      const lim = activeType === 'tracks' ? 35 : 8;
      container.appendChild(el(isNorm ? 'h2' : 'h3', { style: 'font-size:16px;margin:10px 0 6px', text: 'Songs' }));
      for (const tr of tracks.slice(0, lim)) {
        const node = isNorm ? makeNormalTrackRow(tr, null, '__oneoff__') : makeChordlyRow(tr, { oneOff: true });
        node.addEventListener('click', () => addSearchHistory(q));
        container.appendChild(node);
        renderedCount++;
      }
    }

    if (want('artists') && artists.length) {
      const lim = activeType === 'artists' ? 20 : 5;
      container.appendChild(el(isNorm ? 'h2' : 'h3', { style: 'font-size:16px;margin:12px 0 6px', text: 'Artists' }));
      for (const art of artists.slice(0, lim)) {
        container.appendChild(makeArtistCardRow(art, isNorm, () => {
          addSearchHistory(q);
          const infoObj = {
            uri: art.uri,
            id: art.id,
            name: art.name,
            bio: art.genres?.length ? `${art.name} · ${art.genres.join(', ')}` : '',
            monthlyListeners: art.followers || 0,
            image: art.image || '',
            unverified: false,
          };
          if (isNorm) openNormalArtistView(art.name, infoObj);
          else openArtistPage(art.name, infoObj);
        }));
        renderedCount++;
      }
    }

    if (want('albums') && albums.length) {
      const lim = activeType === 'albums' ? 20 : 5;
      container.appendChild(el(isNorm ? 'h2' : 'h3', { style: 'font-size:16px;margin:12px 0 6px', text: 'Albums' }));
      for (const al of albums.slice(0, lim)) {
        const sub = `Album · ${al.artist}${al.totalTracks ? ` · ${al.totalTracks} tracks` : ''}`;
        container.appendChild(makeCatalogMediaRow(al, sub, isNorm, () => {
          addSearchHistory(q);
          openCatalogAlbumModal(al, isNorm);
        }));
        renderedCount++;
      }
    }

    if (want('playlists') && playlists.length) {
      const lim = activeType === 'playlists' ? 20 : 5;
      container.appendChild(el(isNorm ? 'h2' : 'h3', { style: 'font-size:16px;margin:12px 0 6px', text: 'Playlists' }));
      for (const pl of playlists.slice(0, lim)) {
        const sub = `Playlist · ${pl.owner}${pl.count ? ` · ${pl.count} songs` : ''}`;
        container.appendChild(makeCatalogMediaRow(pl, sub, isNorm, () => {
          addSearchHistory(q);
          openCatalogPlaylistModal(pl, isNorm);
        }));
        renderedCount++;
      }
    }

    if (!renderedCount) {
      container.appendChild(el('p', {
        className: isNorm ? 'spn-sub' : '',
        style: isNorm ? 'padding:12px 0' : 'color:var(--mut);padding:12px 0',
        text: searching ? 'Searching Spotify…' : 'No matching results found',
      }));
    }
  }

  let searchDebounce = null;
  function populateSearchResultsBox(srBox) {
    if (!srBox) return;
    clearEl(srBox);
    const q = (S.q || '').trim();
    const applyQuery = (picked) => {
      S.q = picked;
      const inp = document.getElementById('si');
      if (inp) inp.value = picked;
      addSearchHistory(picked);
      S.searching = true;
      populateSearchResultsBox(srBox);
      searchSpotifyCatalog(picked).then((cat) => {
        S.searching = false;
        S.searchCatalog = cat;
        S.searchResults = cat.tracks || [];
        populateSearchResultsBox(document.getElementById('sr'));
      });
    };

    if (!q) {
      const hadHist = renderSearchHistorySection(srBox, {
        isNorm: false,
        onPickQuery: applyQuery,
        onChanged: () => populateSearchResultsBox(srBox),
      });
      const quickCats = ['Pop', 'Hindi', 'Hip-Hop', 'Chill', 'Workout', 'Punjabi'];
      srBox.appendChild(el('h3', { style: 'font-size:15px;margin:8px 0 6px', text: hadHist ? 'Browse suggestions' : 'Quick search' }));
      const brow = el('div', { style: 'display:flex;flex-wrap:wrap;gap:8px' }, quickCats.map((c) => {
        const b = el('button', { type: 'button', className: 'mp-lyr-pill', text: c });
        b.addEventListener('click', () => applyQuery(c));
        return b;
      }));
      srBox.appendChild(brow);
      return;
    }

    renderSearchFilterBar(srBox, S.searchType || 'all', (t) => {
      S.searchType = t;
      populateSearchResultsBox(srBox);
    }, false);
    renderRichSearchSections(srBox, {
      q,
      activeType: S.searchType || 'all',
      catalog: S.searchCatalog,
      localTracks: S.tracks,
      searching: S.searching,
      isNorm: false,
    });
  }

  function renderSearchView(view) {
    view.appendChild(el('header', null, [el('h1', { text: 'Search' })]));
    const inp = el('input', {
      type: 'text',
      className: 'in',
      id: 'si',
      placeholder: 'Search songs, artists, albums, or playlists',
      autocomplete: 'off',
      value: S.q || '',
    });
    const srBox = el('div', { id: 'sr' });
    inp.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && inp.value.trim().length >= 2) {
        addSearchHistory(inp.value.trim());
      }
    });
    inp.addEventListener('input', () => {
      S.q = inp.value;
      populateSearchResultsBox(srBox);
      clearTimeout(searchDebounce);
      const qTrim = S.q.trim();
      if (qTrim.length >= 2) {
        S.searching = true;
        searchDebounce = setTimeout(async () => {
          const cat = await searchSpotifyCatalog(qTrim);
          S.searching = false;
          S.searchCatalog = cat;
          S.searchResults = cat.tracks || [];
          populateSearchResultsBox(document.getElementById('sr'));
        }, 220);
      } else {
        S.searchResults = [];
        S.searchCatalog = { tracks: [], artists: [], albums: [], playlists: [] };
        S.searching = false;
        populateSearchResultsBox(srBox);
      }
    });
    view.appendChild(inp);
    view.appendChild(srBox);
    populateSearchResultsBox(srBox);
  }

  function renderView(tab) {
    const view = document.getElementById('view');
    if (!view) return;
    clearEl(view);
    if (tab === 'home') renderHomeView(view);
    else if (tab === 'explore') renderExploreView(view);
    else if (tab === 'radio') renderRadioView(view);
    else if (tab === 'lib') renderLibView(view);
    else if (tab === 'search') renderSearchView(view);
    else if (tab === 'settings') renderChordlySettingsPage(view);
  }

  function refreshSpnIfActive(targets) {
    if (!PR.peekWeb || !spnInitialRendered) return;
    if (targets.includes(SPN.view)) spnShow(SPN.view);
  }
  function renderLibViewOrCurrent() {
    if (S.view === 'lib') renderView('lib');
    refreshSpnIfActive(['library', 'playlist']);
  }
  function renderAllViews() {
    if (!IS_DESKTOP_EXT) renderView(S.view);
    refreshSpnIfActive(['home', 'search', 'library', 'playlist', 'artist', 'stats']);
    if (IS_DESKTOP_EXT && pageWin.__mpDesktopUi && typeof pageWin.__mpDesktopUi.onRenderViews === 'function') {
      try { pageWin.__mpDesktopUi.onRenderViews(); } catch { }
    }
  }
  function renderHomeIfVisible() {
    if (!IS_DESKTOP_EXT && S.view === 'home') renderView('home');
    if (PR.peekWeb && spnInitialRendered) renderNormalHome();
    if (IS_DESKTOP_EXT && pageWin.__mpDesktopUi && typeof pageWin.__mpDesktopUi.onRenderViews === 'function') {
      try { pageWin.__mpDesktopUi.onRenderViews('home'); } catch { }
    }
  }
  function renderLibIfVisible() {
    if (!IS_DESKTOP_EXT && S.view === 'lib') renderView('lib');
    refreshSpnIfActive(['library', 'playlist']);
    if (IS_DESKTOP_EXT && pageWin.__mpDesktopUi && typeof pageWin.__mpDesktopUi.onRenderViews === 'function') {
      try { pageWin.__mpDesktopUi.onRenderViews('lib'); } catch { }
    }
  }
  function renderHomeAndLibIfVisible() {
    if (!IS_DESKTOP_EXT && (S.view === 'home' || S.view === 'lib')) renderView(S.view);
    refreshSpnIfActive(['home', 'library', 'playlist']);
    if (IS_DESKTOP_EXT && pageWin.__mpDesktopUi && typeof pageWin.__mpDesktopUi.onRenderViews === 'function') {
      try { pageWin.__mpDesktopUi.onRenderViews(); } catch { }
    }
  }
  function renderHome() { renderView('home'); }
  function renderLibrary() { renderView('lib'); }
  function renderSearchResults() { populateSearchResultsBox(document.getElementById('sr')); }

  const DOCK_TAB_ORDER = ['home', 'explore', 'radio', 'lib', 'search'];
  function setDockMorphed(morphed) {
    const dock = document.getElementById('liquidDock');
    if (dock) dock.classList.toggle('is-morphed', Boolean(morphed));
  }

  function go(tab) {
    const normalized = tab === 'library' ? 'lib' : (tab || 'home');
    if (normalized !== 'lib') S.openArtist = null;
    S.view = normalized;
    renderView(normalized);
    const sc = document.getElementById('scroll');
    if (sc) sc.scrollTop = 0;
    const app = document.getElementById('app');
    if (app) app.classList.remove('col');
    setDockMorphed(false);
    const tabBtns = Array.from(document.querySelectorAll('#tabs button'));
    let activeIdx = Math.max(0, DOCK_TAB_ORDER.indexOf(normalized));
    let activeBtn = null;
    tabBtns.forEach((b, i) => {
      const match = b.dataset.t === normalized;
      b.classList.toggle('on', match);
      b.classList.toggle('is-active', match);
      if (match) {
        activeIdx = Number(b.dataset.index ?? i);
        activeBtn = b;
      }
    });
    const ind = document.getElementById('navIndicator');
    if (ind) ind.style.transform = `translate3d(${activeIdx * 100}%, 0, 0)`;
    const leftOrb = document.getElementById('hb');
    if (leftOrb && activeBtn) {
      const iconSvg = activeBtn.querySelector('svg');
      if (iconSvg) {
        clearEl(leftOrb);
        leftOrb.appendChild(iconSvg.cloneNode(true));
      }
    }
  }
  function nav(tab) { go(tab); }

  /* ================== CHORDLY FULL PLAYER MORPHS, QUEUE & LIQUID MENU ================== */
  function flipEl(node, fromRect, dur = 650) {
    if (!node || !fromRect || PR.rm || typeof node.animate !== 'function' || typeof node.getBoundingClientRect !== 'function') return;
    try {
      const to = node.getBoundingClientRect();
      if (!to.width || !fromRect.width) return;
      const s = fromRect.width / to.width;
      const r = typeof getComputedStyle === 'function' ? getComputedStyle(node).borderRadius : '12px';
      node.animate(
        [
          { transformOrigin: '0 0', transform: `translate(${fromRect.left - to.left}px,${fromRect.top - to.top}px) scale(${s})`, borderRadius: `${(parseFloat(r) || 12) / s}px` },
          { transformOrigin: '0 0', transform: 'none', borderRadius: r },
        ],
        { duration: dur, easing: 'cubic-bezier(.2,.9,.2,1)' }
      );
    } catch { }
  }

  function openFull() {
    const t = getCurrentTrack();
    if (!t) return toast('Pick a song to open the player');
    haptic('light');
    const full = document.getElementById('full');
    const mth = document.getElementById('mth');
    const art = document.getElementById('art');
    if (!full) return;
    const fromRect = mth && typeof mth.getBoundingClientRect === 'function' ? mth.getBoundingClientRect() : null;
    full.classList.add('open');
    flipEl(art, fromRect, 650);
    renderQueuePane();
    ensureLyricsForCurrent();
    ensureLyricWordLoop();
    resetIdleTimer();
  }

  function closeFull() {
    const full = document.getElementById('full');
    const art = document.getElementById('art');
    const mth = document.getElementById('mth');
    if (!full) return;
    haptic('light');
    clearIdleTimer();
    stopLyricWordLoop();
    full.classList.remove('menu-o', 'fs');
    if (!PR.rm && art && mth && typeof art.animate === 'function' && typeof art.getBoundingClientRect === 'function') {
      try {
        const f = art.getBoundingClientRect();
        const t = mth.getBoundingClientRect();
        if (f.width > 0 && t.width > 0) {
          const s = t.width / f.width;
          art.animate(
            [
              { transformOrigin: '0 0', transform: 'none' },
              { transformOrigin: '0 0', transform: `translate(${t.left - f.left}px,${t.top - f.top}px) scale(${s})` },
            ],
            { duration: 450, easing: 'cubic-bezier(.5,0,.2,1)' }
          );
        }
      } catch { }
    }
    full.classList.remove('open');
  }

  function setMode(m) {
    const full = document.getElementById('full');
    const art = document.getElementById('art');
    if (!full) return;
    haptic('light');
    const fromRect = art && typeof art.getBoundingClientRect === 'function' ? art.getBoundingClientRect() : null;
    S.mode = S.mode === m ? 'art' : m;
    setDataAttr(full, 'm', S.mode);
    flipEl(art, fromRect, 600);
    const bl = document.getElementById('bl');
    const bq = document.getElementById('bq');
    if (bl) bl.classList.toggle('on', S.mode === 'lyr');
    if (bq) bq.classList.toggle('on', S.mode === 'q');
    if (S.mode === 'lyr') {
      ensureLyricsForCurrent();
      activeLyricIdx = -1;
      syncLyricsHighlight(true);
      setTimeout(() => { activeLyricIdx = -1; syncLyricsHighlight(true); }, 80);
    } else if (S.mode === 'q') {
      renderQueuePane();
    }
    ensureLyricWordLoop();
    resetIdleTimer();
  }

  function renderQueuePane() {
    const qPane = document.getElementById('q');
    if (!qPane) return;
    makeQueueReorderList(qPane, {
      headClass: 'qh',
      onReorder: () => {
        highlightPlayingRowOnly();
      },
    });
  }

  function restartPlaybackEngine() {
    const cur = getCurrentTrack();
    const resumePos = Math.max(0, getCurrentPosition() || 0);
    SP_MEDIA.trackSwitchTs = 0;
    SP_MEDIA.stallRecoveryCount = 0;
    SP_MEDIA.adActive = false;
    S.pendingSpPlay = null;
    activePlayRequestToken++;
    try { resumeAudioContextSafe(); } catch { }
    try { applyEqAndFxSettings(); } catch { }
    if (S.engine === 'local' && cur?.src) {
      try {
        A.pause();
        A.load();
        A.currentTime = resumePos;
        A.play().catch(() => { });
      } catch { }
    } else if (cur?.id) {
      playResolvedTrackById(cur.id, {
        oneOff: !S.activeContextUri,
        contextUri: S.activeContextUri || null,
      });
      if (resumePos > 2) {
        setTimeout(() => { try { doSeek(resumePos); } catch { } }, 900);
      }
    } else {
      pollSpotifyRuntime();
    }
    updateUI();
    toast('Playback engine restarted');
  }

  function buildPopMenu() {
    const pop = document.getElementById('pop');
    if (!pop) return;
    clearEl(pop);
    const t = getCurrentTrack();
    if (!t) return;
    const isLiked = S.liked.has(t.id);

    const likeBtn = el('button', { type: 'button', className: isLiked ? 'on' : '' }, [svgIc('star', 'so'), 'Like']);
    likeBtn.addEventListener('click', () => {
      ACT.like();
      buildPopMenu();
    });
    const shBtn = el('button', { type: 'button' }, [svgIc('share', 'so'), 'Share']);
    shBtn.addEventListener('click', () => {
      document.getElementById('full')?.classList.remove('menu-o');
      ACT.share_track_id({ id: t.id });
    });
    pop.appendChild(el('div', { className: 'mt3' }, [likeBtn, shBtn]));

    const addDiv = () => pop.appendChild(el('div', { className: 'mh' }));
    const addMi = (iconName, label, subText, handler) => {
      const children = [svgIc(iconName, 'so')];
      const textWrap = el('span', null, [label]);
      if (subText) textWrap.appendChild(el('small', { text: subText }));
      children.push(textWrap);
      const b = el('button', { type: 'button', className: 'mi' }, children);
      b.addEventListener('click', () => handler());
      pop.appendChild(b);
    };
    const closeMenu = () => document.getElementById('full')?.classList.remove('menu-o');

    addDiv();
    addMi('plist', 'Add to playlist', '', () => { closeMenu(); openPickPlaylistForTrack(t); });
    addDiv();
    addMi('pnext', 'Play next', '', () => {
      closeMenu();
      addToUpNext(t, { front: true });
      renderQueuePane();
    });
    addMi('aqueue', 'Add to queue', '', () => { closeMenu(); addToUpNext(t); renderQueuePane(); });
    addMi('wave', 'Shuffle mode', SHUFFLE_LABELS[S.shuffleMode || 'off'] || 'No Shuffle', () => { ACT.shuf(); buildPopMenu(); });
    addMi('spark', 'Repeat', ['Off', 'All', 'One'][S.rep || 0], () => { ACT.rep(); buildPopMenu(); });
    addMi('sliders', 'Equalizer (Curve)', `${(PR.eqPreset || 'flat').toUpperCase()}`, () => { closeMenu(); openEqualizerModal(); });
    addMi('wave', 'Audio FX (8D & Atmos)', PR.spatialMode === '8d' ? '8D Orbit' : (PR.spatialMode === 'atmos' ? 'Dolby Atmos' : `${S.speed || 1}x`), () => { closeMenu(); openAudioFxModal(); });
    addMi('wave', 'Playback speed', `${S.speed || 1}x`, () => {
      const spds = [0.75, 1, 1.25, 1.5, 2];
      const nextSpd = spds[(spds.indexOf(S.speed || 1) + 1) % spds.length];
      setActivePlaybackSpeed(nextSpd);
      toast(`Playback speed: ${nextSpd}x`);
      buildPopMenu();
    });
    const abSub = abLoop.a !== null && abLoop.b !== null
      ? `Active: ${fmt(abLoop.a)} – ${fmt(abLoop.b)}`
      : (abLoop.a !== null ? `Point A set (${fmt(abLoop.a)}) — tap for B` : 'Off');
    addMi('rep', 'A–B Repeat Loop', abSub, () => {
      const curSec = getCurrentPosition();
      if (abLoop.a === null) {
        abLoop.a = Math.max(0, curSec);
        abLoop.b = null;
        toast(`Loop Point A set at ${fmt(abLoop.a)}`);
      } else if (abLoop.b === null) {
        if (curSec > abLoop.a + 1.5) {
          abLoop.b = curSec;
          toast(`A–B Loop active: ${fmt(abLoop.a)} → ${fmt(abLoop.b)}`);
        } else {
          abLoop = { a: null, b: null, lastJumpTs: 0 };
          toast('Point B must be after A — Loop cleared');
        }
      } else {
        abLoop = { a: null, b: null, lastJumpTs: 0 };
        toast('A–B Loop cleared');
      }
      buildPopMenu();
    });
    addMi('share', 'Share lyric quote card', '', () => { closeMenu(); shareLyricQuoteCard(t); });
    addMi('plus', 'Add local audio', '', () => { closeMenu(); ACT.add(); });
    addDiv();
    addMi('album', 'Open song in Search', t.title, () => {
      closeMenu();
      closeFull();
      S.q = t.title;
      go('search');
      searchSpotifyTracks(t.title).then((hits) => { S.searchResults = hits; renderSearchResults(); });
    });
    addMi('chart', 'Listening stats', `${Math.round((STATS.totalSeconds || 0) / 60)} min total`, () => {
      closeMenu();
      openListeningStatsModal();
    });
    if (t.artist && !isInvalidArtistName(t.artist)) {
      addMi('artist', 'Go to artist', t.artist.split(',')[0].trim(), () => {
        closeMenu();
        closeFull();
        openArtistPage(t.artist.split(',')[0].trim(), { uri: t.artistUri || '', name: t.artist.split(',')[0].trim(), image: t.cover || '' });
      });
    }
    addMi('info', 'Song info', `${t.source === 'spotify' ? 'Spotify' : (t.source === 'regional' ? `Regional ${t.region || 'PK'}` : 'Local')} · ${fmt(getCurrentDuration())}`, () => {
      closeMenu();
      openSongInfoModal(t);
    });
    addDiv();
    addMi('moon', 'Sleep timer', sleepEndOfTrack ? 'End of track' : (S.sleep ? `${S.sleep} min` : 'Off'), () => {
      cycleSleepTimer();
      buildPopMenu();
    });
    const curT = getCurrentTrack();
    const curOff = getActiveLyricOffset(curT);
    addMi('quote', 'Lyrics Options & Search', `${String(PR.lyrProv || 'auto').toUpperCase()} · Size ${(PR.lyrSize || 'md').toUpperCase()}`, () => {
      closeMenu();
      openLyricsChooserSheet();
    });
    addMi('sliders', 'Lyrics offset', curOff ? `${curOff > 0 ? '+' : ''}${curOff}s` : '0s', () => {
      const next = curOff >= 1.5 ? -1.5 : Math.round((curOff + 0.5) * 10) / 10;
      const applied = setActiveLyricOffset(curT, next);
      toast(`Lyrics offset ${applied > 0 ? '+' : ''}${applied}s`);
      buildPopMenu();
    });
    addMi('rep', 'Restart Engine', 'Reset audio & sync', () => {
      closeMenu();
      restartPlaybackEngine();
    });
    addDiv();
    addMi('cast', 'Normal Spotify UI', 'Switch view', () => {
      closeMenu();
      closeFull();
      PR.peekWeb = true;
      applyPreferences();
      toast('Switched to Normal Spotify UI');
    });
    addMi('gear', 'Settings & Account', AUTH.displayName || (AUTH.isAnonymous === false ? 'Signed in' : 'Guest'), () => {
      closeMenu();
      openSettingsModal();
    });
  }

  /* ================== UI UPDATE / SYNC HELPERS ================== */
  function highlightPlayingRowOnly() {
    const cur = getCurrentTrack();
    const curId = cur?.id || '';
    const curUri = cur?.uri || '';
    document.querySelectorAll('#mp-root .row[data-track-id]').forEach((row) => {
      const tid = row.dataset.trackId;
      const isOn = Boolean(cur && (tid === curId || (curUri && getTrack(tid)?.uri === curUri)));
      row.classList.toggle('on', isOn);
    });
  }

  function updatePlayStateOnly() {
    const paused = isCurrentPaused();
    const pKey = paused ? '1' : '0';
    document.querySelectorAll('#mp-root .pp').forEach((pp) => {
      pp.classList.toggle('play', paused);
      if (pp.dataset.paused !== pKey) {
        pp.dataset.paused = pKey;
        clearEl(pp);
        pp.appendChild(svgIc(paused ? 'play' : 'pause'));
      }
    });
    const mppBtn = document.getElementById('mpp');
    if (mppBtn && mppBtn.dataset.paused !== pKey) {
      mppBtn.dataset.paused = pKey;
      clearEl(mppBtn);
      mppBtn.appendChild(svgIc(paused ? 'play' : 'pause'));
    }
    const spnShell = document.getElementById('spn-shell');
    if (spnShell) spnShell.classList.toggle('playing', !paused);
    if (typeof syncNormalPlayButtons === 'function') syncNormalPlayButtons(paused);
    ensureLyricWordLoop();
    notifyNativeMediaState();
  }

  let lastPreviewLyricTs = 0;
  let lastSeekTxtSec = -1;
  let lastSeekDurSec = -1;
  let _seekFillNode = null;
  let _seekCurNode = null;
  let _seekRemNode = null;
  let _spnMiniBarNode = null;

  function applySeekBarTransforms(ratio) {
    const r = Math.max(0, Math.min(1, ratio));
    const scaleStr = `scaleX(${r.toFixed(4)})`;
    if (!_seekFillNode || !_seekFillNode.isConnected) _seekFillNode = document.querySelector('#seek .fill');
    if (_seekFillNode) _seekFillNode.style.transform = scaleStr;
    if (!_spnMiniBarNode || !_spnMiniBarNode.isConnected) _spnMiniBarNode = document.querySelector('#spn-mini .mini-progress-fill, #spn-mini .spn-bar i');
    if (_spnMiniBarNode) _spnMiniBarNode.style.transform = scaleStr;
    if (PR.peekWeb) {
      document.querySelectorAll('#spn-np .spn-seek, #spn-lyrics .spn-seek').forEach((bar) => {
        const elFill = bar.querySelector('i');
        const knob = bar.querySelector('u');
        if (elFill) elFill.style.transform = scaleStr;
        if (knob) {
          const w = bar.clientWidth || 0;
          if (w > 0) {
            knob.style.left = '0px';
            knob.style.transform = `translate3d(${(r * w).toFixed(2)}px, 0, 0)`;
          } else {
            knob.style.transform = '';
            knob.style.left = `${(r * 100).toFixed(2)}%`;
          }
        }
      });
    }
  }

  function previewSeekRatio(pct) {
    const dur = getCurrentDuration();
    const ratio = Math.max(0, Math.min(1, Number(pct) || 0));
    const pos = dur * ratio;
    applySeekBarTransforms(ratio);
    if (!_seekCurNode || !_seekCurNode.isConnected) _seekCurNode = document.getElementById('cur');
    if (!_seekRemNode || !_seekRemNode.isConnected) _seekRemNode = document.getElementById('rem');
    if (_seekCurNode) _seekCurNode.textContent = fmt(pos);
    if (_seekRemNode && dur > 0) _seekRemNode.textContent = '-' + fmt(Math.max(0, dur - pos));
    lastSeekTxtSec = Math.floor(pos);
    if (PR.peekWeb) {
      document.querySelectorAll('#spn-np .spn-cur, #spn-lyrics .spn-cur').forEach((n) => { n.textContent = fmt(pos); });
    }
    const now = Date.now();
    if (LY.length && now - lastPreviewLyricTs >= 55) {
      lastPreviewLyricTs = now;
      syncLyricsHighlight(true, pos);
    }
  }

  function updateSeekDisplay() {
    const pos = getCurrentPosition();
    const dur = getCurrentDuration();
    const ratio = dur > 0 ? Math.max(0, Math.min(1, pos / dur)) : 0;
    applySeekBarTransforms(ratio);
    const posSec = Math.floor(pos);
    const durSec = Math.floor(dur);
    if (posSec !== lastSeekTxtSec || durSec !== lastSeekDurSec) {
      lastSeekTxtSec = posSec;
      lastSeekDurSec = durSec;
      if (!_seekCurNode || !_seekCurNode.isConnected) _seekCurNode = document.getElementById('cur');
      if (!_seekRemNode || !_seekRemNode.isConnected) _seekRemNode = document.getElementById('rem');
      if (_seekCurNode) _seekCurNode.textContent = fmt(pos);
      if (_seekRemNode) _seekRemNode.textContent = '-' + fmt(Math.max(0, dur - pos));
      if (PR.peekWeb) {
        const curText = fmt(pos);
        const durText = dur > 0 ? fmt(dur) : '0:00';
        document.querySelectorAll('#spn-np .spn-cur, #spn-lyrics .spn-cur').forEach((n) => { n.textContent = curText; });
        document.querySelectorAll('#spn-np .spn-dur, #spn-lyrics .spn-dur').forEach((n) => { n.textContent = durText; });
      }
    }
  }

  let lastNativeReportSig = '';
  function notifyNativeMediaState() {
    const t = getCurrentTrack();
    if (!t || !t.title) return;
    const paused = isCurrentPaused();
    const liked = Boolean(S.liked.has(t.id));
    const durMs = Math.round((getCurrentDuration() || 0) * 1000);
    const posMs = Math.round((getCurrentPosition() || 0) * 1000);
    const sig = `${t.title}|${t.artist}|${paused}|${liked}|${Math.floor(posMs / 2000)}`;
    if (sig === lastNativeReportSig) return;
    lastNativeReportSig = sig;
    try {
      if (pageWin.AndroidMedia && typeof pageWin.AndroidMedia.updateTrackRich === 'function') {
        pageWin.AndroidMedia.updateTrackRich(t.title, t.artist || 'Spotify', !paused, durMs, posMs, t.cover || '', liked);
      } else if (pageWin.AndroidMedia && typeof pageWin.AndroidMedia.updateTrackWithArt === 'function') {
        pageWin.AndroidMedia.updateTrackWithArt(t.title, t.artist || 'Spotify', !paused, durMs, posMs, t.cover || '');
        if (typeof pageWin.AndroidMedia.updateLikedState === 'function') {
          pageWin.AndroidMedia.updateLikedState(liked);
        }
      } else if (pageWin.AndroidMedia && typeof pageWin.AndroidMedia.updateTrack === 'function') {
        pageWin.AndroidMedia.updateTrack(t.title, t.artist || 'Spotify', !paused);
      }
    } catch { }
  }

  function applyCoverToNode(cvNode, track) {
    if (!cvNode) return;
    const title = track?.title || 'Not playing';
    const cover = track?.cover || '';
    const sig = `${cover}|${title}`;
    if (cvNode.dataset.lastCoverKey === sig) return;
    cvNode.dataset.lastCoverKey = sig;
    clearEl(cvNode);
    const [c1, c2] = trackColors(track);
    cvNode.style.setProperty('--a', c1);
    cvNode.style.setProperty('--b', c2);
    const initial = (title.trim()[0] || '♪').toUpperCase();
    if (cover) {
      cvNode.classList.add('has-art');
      cvNode.setAttribute('data-l', '');
      const img = el('img', { className: 'cv-img', src: cover, alt: title });
      img.addEventListener('error', () => {
        cvNode.classList.remove('has-art');
        cvNode.setAttribute('data-l', initial);
        img.remove();
      });
      cvNode.appendChild(img);
    } else {
      cvNode.classList.remove('has-art');
      cvNode.setAttribute('data-l', initial);
    }
  }

  function updateUI() {
    const t = getCurrentTrack();
    const paused = isCurrentPaused();
    const mt = document.getElementById('mt');
    const ma = document.getElementById('ma');
    const ft = document.getElementById('ft');
    const fa = document.getElementById('fa');
    if (mt) mt.textContent = t ? t.title : 'Not playing';
    if (ft) ft.textContent = t ? t.title : 'Not playing';
    if (ma) ma.textContent = t ? (t.artist || 'Spotify') : 'Tap a song';
    if (fa) fa.textContent = t ? (t.artist || 'Spotify') : '';

    applyCoverToNode(document.getElementById('mth'), t);
    applyCoverToNode(document.getElementById('art'), t);
    const fBlurBg = document.getElementById('f-blur-bg');
    if (fBlurBg) {
      const covUrl = t?.cover || '';
      if (fBlurBg.dataset.lastBg !== covUrl) {
        fBlurBg.dataset.lastBg = covUrl;
        if (covUrl) {
          fBlurBg.style.backgroundImage = `url("${covUrl.replace(/"/g, '\\"')}")`;
          fBlurBg.classList.add('has-img');
        } else {
          fBlurBg.style.backgroundImage = '';
          fBlurBg.classList.remove('has-img');
        }
      }
    }

    const paletteKey = `${t?.title || ''}|${t?.cover || ''}`;
    if (document.documentElement.dataset.mpLastPalette !== paletteKey) {
      document.documentElement.dataset.mpLastPalette = paletteKey;
      const [c1, c2] = trackColors(t);
      applyChordlyPalette(c1, c2);
      if (t?.cover) resolveCoverHue(t.cover, t.title);
    }

    const pf = document.querySelector('#full .pf');
    if (pf) {
      let ctxText = t ? (t.source === 'spotify' ? 'Playing from Spotify' : 'Playing from Device') : 'Chordly';
      if (S.activeContextUri) {
        if (S.activeContextUri.includes(':collection')) ctxText = 'Playing from Liked Songs';
        else {
          const pl = getAllPlaylists().find((p) => p.uri === S.activeContextUri);
          if (pl) ctxText = `Playing from ${pl.name}`;
        }
      }
      pf.textContent = ctxText;
    }

    const starBtn = document.getElementById('star');
    if (starBtn) starBtn.classList.toggle('on', Boolean(t && S.liked.has(t.id)));

    const shufMode = S.shuffleMode || 'off';
    const bshuf = document.getElementById('bshuf');
    if (bshuf) {
      bshuf.classList.toggle('on', shufMode !== 'off');
      bshuf.setAttribute('data-shuf-mode', shufMode);
      bshuf.setAttribute('aria-label', SHUFFLE_LABELS[shufMode] || 'No Shuffle');
      bshuf.style.color = shufMode === 'smart' ? '#4aa3ff' : (shufMode === 'shuffle' ? 'var(--ac, #1ed760)' : '');
    }

    const dev = document.getElementById('dev');
    if (dev) {
      const devParts = [];
      if (PR.spatialMode === '8d') devParts.push(`8D ${String(PR.audio8dSpeed || 'normal').toUpperCase()}`);
      else if (PR.spatialMode === 'atmos') devParts.push('Dolby Atmos');
      if (t?.source === 'local') devParts.push('Device Audio');
      if (shufMode !== 'off') devParts.push(SHUFFLE_LABELS[shufMode]);
      dev.textContent = devParts.join(' · ');
      dev.style.display = dev.textContent ? '' : 'none';
    }

    const pKey = paused ? '1' : '0';
    document.querySelectorAll('#mp-root .pp').forEach((pp) => {
      pp.classList.toggle('play', paused);
      if (pp.dataset.paused !== pKey) {
        pp.dataset.paused = pKey;
        clearEl(pp);
        pp.appendChild(svgIc(paused ? 'play' : 'pause'));
      }
    });
    const mppBtn = document.getElementById('mpp');
    if (mppBtn && mppBtn.dataset.paused !== pKey) {
      mppBtn.dataset.paused = pKey;
      clearEl(mppBtn);
      mppBtn.appendChild(svgIc(paused ? 'play' : 'pause'));
    }

    const volFill = document.querySelector('#vol .fill');
    if (volFill) volFill.style.transform = `scaleX(${Math.max(0, Math.min(1, Number(PR.vol ?? 1)))})`;

    updateSeekDisplay();
    ensureUiFrameLoop();
    highlightPlayingRowOnly();
    notifyNativeMediaState();
    savePlaybackResumeState();

    if (typeof syncNormalShellOnTrackUpdate === 'function') syncNormalShellOnTrackUpdate(t, paused);
    if (PR.peekWeb) refreshNormalSpotifyOverlays();
    if (IS_DESKTOP_EXT && pageWin.__mpDesktopUi && typeof pageWin.__mpDesktopUi.onUpdateUI === 'function') {
      try { pageWin.__mpDesktopUi.onUpdateUI(t, paused); } catch { }
    }
  }

  /* ================== CHORDLY MODALS & SHEETS ================== */
  let pendingPickTrack = null;
  function openModal(titleText, bodyChildren, afterFn) {
    const wrap = document.getElementById('ch-modal');
    const card = document.getElementById('ch-modal-card');
    if (!wrap || !card) return;
    clearEl(card);
    const closeBtn = el('button', { type: 'button', className: 'ib', 'aria-label': 'Close' }, [svgIc('x')]);
    closeBtn.addEventListener('click', () => closeModal());
    card.appendChild(el('div', { className: 'ch-mh' }, [el('h2', { text: titleText }), closeBtn]));
    for (const c of bodyChildren) {
      if (c) card.appendChild(c);
    }
    wrap.classList.add('open');
    clearIdleTimer();
    if (typeof afterFn === 'function') afterFn();
  }

  function closeModal() {
    stopSongInfoPipelineTimer();
    const wrap = document.getElementById('ch-modal');
    if (wrap) wrap.classList.remove('open');
    resetIdleTimer();
  }

  function makeModalLi(label, subOrBadge, handler, danger = false) {
    const left = el('div', null, [el('b', { style: danger ? 'color:var(--ac)' : '', text: label })]);
    const children = [left];
    if (subOrBadge) children.push(el('span', { style: 'color:var(--mut);font-size:14px', text: subOrBadge }));
    const btn = el('button', { type: 'button', className: 'ch-li' }, children);
    btn.addEventListener('click', handler);
    return btn;
  }

  function startSpotifyLoginFlow() {
    syncSavedAccountProfile();
    if (AUTH.isAnonymous === false && pageWin.AndroidMedia && typeof pageWin.AndroidMedia.addAnotherAccount === 'function') {
      clearSpotifySessionStorageKeepPrefs();
      pageWin.AndroidMedia.addAnotherAccount();
      return;
    }
    try {
      if (pageWin.AndroidMedia && typeof pageWin.AndroidMedia.prepareLoginUa === 'function') {
        pageWin.AndroidMedia.prepareLoginUa();
      }
    } catch { }
    pageWin.location.href = 'https://accounts.spotify.com/login?continue=https%3A%2F%2Fopen.spotify.com%2F';
  }

  function openAccountSwitcherModal() {
    syncSavedAccountProfile();
    const accounts = getSavedAccountsList();
    const isNorm = Boolean(PR.peekWeb);

    const listWrap = el('div', { style: 'display:flex;flex-direction:column;gap:8px;margin-bottom:14px' });
    if (accounts.length) {
      for (const acc of accounts) {
        const isActive = AUTH.isAnonymous === false && ((AUTH.username && acc.username === AUTH.username) || acc.active);
        const avNode = acc.pfpUrl
          ? el('img', {
              src: acc.pfpUrl,
              alt: acc.displayName || acc.username,
              style: 'width:40px;height:40px;border-radius:50%;object-fit:cover;flex-shrink:0',
            })
          : el('div', {
              style: 'width:40px;height:40px;border-radius:50%;background:rgba(29,185,84,.22);color:#1ed760;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:16px;flex-shrink:0',
              text: String(acc.displayName || acc.username || 'S').charAt(0).toUpperCase(),
            });

        const rmBtn = el('button', {
          type: 'button',
          'aria-label': 'Remove saved account',
          style: 'background:transparent;border:none;color:var(--mut,#b3b3b3);font-size:18px;padding:4px 8px;cursor:pointer;line-height:1',
          text: '×',
        });
        rmBtn.addEventListener('click', (ev) => {
          ev.stopPropagation();
          try {
            if (pageWin.AndroidMedia && typeof pageWin.AndroidMedia.removeSavedAccount === 'function') {
              pageWin.AndroidMedia.removeSavedAccount(acc.username);
            }
          } catch { }
          if (isActive) {
            ACT.sp_logout();
          } else {
            openAccountSwitcherModal();
            toast(`Removed ${acc.displayName || acc.username}`);
          }
        });

        const badge = isActive
          ? el('span', {
              style: 'font-size:11px;font-weight:700;padding:3px 8px;border-radius:999px;background:rgba(30,215,96,.18);color:#1ed760;flex-shrink:0',
              text: 'Active',
            })
          : el('span', { style: 'font-size:12px;color:var(--mut,#b3b3b3);flex-shrink:0', text: 'Switch' });

        const row = el('div', {
          className: isNorm ? 'spn-sr' : 'ch-li',
          style: 'display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:12px;background:rgba(255,255,255,.06);cursor:pointer;width:100%;text-align:left',
        }, [
          avNode,
          el('div', { style: 'min-width:0;flex:1' }, [
            el('div', { style: 'font-weight:700;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis', text: acc.displayName || acc.username }),
            el('div', { style: 'font-size:12px;color:var(--mut,#b3b3b3);white-space:nowrap;overflow:hidden;text-overflow:ellipsis', text: `@${acc.username}` }),
          ]),
          badge,
          rmBtn,
        ]);

        row.addEventListener('click', () => {
          if (isActive) {
            closeModal();
            closeNormalModal();
            return;
          }
          clearSpotifySessionStorageKeepPrefs();
          closeModal();
          closeNormalModal();
          toast(`Switching to ${acc.displayName || acc.username}...`);
          try {
            if (pageWin.AndroidMedia && typeof pageWin.AndroidMedia.switchAccount === 'function') {
              const ok = pageWin.AndroidMedia.switchAccount(acc.username);
              if (!ok) toast('Session expired — please sign in again');
            }
          } catch {
            toast('Could not switch account');
          }
        });
        listWrap.appendChild(row);
      }
    } else {
      listWrap.appendChild(el('p', {
        style: 'color:var(--mut,#b3b3b3);font-size:14px;margin:2px 0 6px',
        text: AUTH.isAnonymous === false
          ? 'Current account session is being saved. You can add another account below without logging out.'
          : 'No saved Spotify accounts yet. Sign in to save an account for instant switching.',
      }));
    }

    const addBtn = el('button', {
      type: 'button',
      className: isNorm ? 'spn-go' : 'ch-btn',
      style: 'width:100%;margin-bottom:10px',
      text: '+ Add another Spotify account',
    });
    addBtn.addEventListener('click', () => {
      syncSavedAccountProfile();
      clearSpotifySessionStorageKeepPrefs();
      closeModal();
      closeNormalModal();
      if (pageWin.AndroidMedia && typeof pageWin.AndroidMedia.addAnotherAccount === 'function') {
        pageWin.AndroidMedia.addAnotherAccount();
      } else {
        startSpotifyLoginFlow();
      }
    });

    const kids = [listWrap, addBtn];
    if (AUTH.isAnonymous === false) {
      const signOutBtn = el('button', {
        type: 'button',
        className: isNorm ? 'spn-pill-btn' : 'ch-btn danger',
        style: isNorm ? 'width:100%;color:#ff6b81;border-color:rgba(255,107,129,.4)' : 'width:100%',
        text: 'Sign out of current account',
      });
      signOutBtn.addEventListener('click', () => ACT.sp_logout());
      kids.push(signOutBtn);
    }

    if (isNorm) {
      openNormalModal('Switch account', kids);
    } else {
      openModal('Switch account', kids);
    }
  }

  function openLoginSheet() {
    S.loginGateShown = true;
    const saved = getSavedAccountsList();
    const loginBtn = el('button', { type: 'button', className: 'ch-btn', style: 'width:100%;margin-bottom:10px', text: 'Sign in with Spotify' });
    loginBtn.addEventListener('click', () => startSpotifyLoginFlow());
    const kids = [
      el('p', { style: 'color:var(--mut);margin-bottom:14px;font-size:15px', text: 'Sign in to stream Spotify playlists and songs, or listen to local files.' }),
      loginBtn,
    ];
    if (saved.length) {
      const savedBtn = el('button', { type: 'button', className: 'ch-btn sec', style: 'width:100%;margin-bottom:10px', text: `Switch saved account (${saved.length})` });
      savedBtn.addEventListener('click', () => openAccountSwitcherModal());
      kids.push(savedBtn);
    }
    const guestBtn = el('button', { type: 'button', className: 'ch-btn sec', style: 'width:100%', text: 'Use offline / local audio' });
    guestBtn.addEventListener('click', () => {
      S.guestDismissed = true;
      try { pageWin.sessionStorage.setItem(GUEST_DISMISS_KEY, '1'); } catch { }
      closeModal();
    });
    kids.push(guestBtn);
    openModal('Welcome to Spotify', kids);
  }

  function makeInlineBrandLogoSvg(kind) {
    if (kind === 'lucent') {
      const svg = document.createElementNS(SVG_NS, 'svg');
      svg.setAttribute('viewBox', '0 0 64 64');
      svg.setAttribute('width', '44');
      svg.setAttribute('height', '44');
      const defs = document.createElementNS(SVG_NS, 'defs');
      const g = document.createElementNS(SVG_NS, 'linearGradient');
      g.setAttribute('id', 'luc_g_inline');
      g.setAttribute('x1', '0.15'); g.setAttribute('y1', '0.15'); g.setAttribute('x2', '0.88'); g.setAttribute('y2', '0.9');
      const s1 = document.createElementNS(SVG_NS, 'stop'); s1.setAttribute('offset', '0%'); s1.setAttribute('stop-color', '#ff4066');
      const s2 = document.createElementNS(SVG_NS, 'stop'); s2.setAttribute('offset', '58%'); s2.setAttribute('stop-color', '#ff2f8e');
      const s3 = document.createElementNS(SVG_NS, 'stop'); s3.setAttribute('offset', '100%'); s3.setAttribute('stop-color', '#9438ff');
      g.appendChild(s1); g.appendChild(s2); g.appendChild(s3); defs.appendChild(g); svg.appendChild(defs);
      svg.appendChild(buildSvgChild(['rect', { x: '2', y: '2', width: '60', height: '60', rx: '14', fill: '#0b040c' }]));
      svg.appendChild(buildSvgChild(['path', { d: 'M27 19.5l19-4.5c1.8-.4 3.2.9 3.2 2.7V40a6.6 6.6 0 1 1-4.2-6V23.8l-14 3.4v15.6a6.6 6.6 0 1 1-4-6V19.5z', fill: 'url(#luc_g_inline)' }]));
      return svg;
    }
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 64 64');
    svg.setAttribute('width', '44');
    svg.setAttribute('height', '44');
    svg.appendChild(buildSvgChild(['rect', { x: '2', y: '2', width: '60', height: '60', rx: '14', fill: '#0b0b0e' }]));
    svg.appendChild(buildSvgChild(['circle', { cx: '32', cy: '32', r: '21', fill: '#1ed760' }]));
    svg.appendChild(buildSvgChild(['path', { d: 'M21 26c7-2 16-1.5 22 2M23 33c5.5-1.5 13-1 18 1.8M24.5 39.5c4.5-1 10-.7 14 1.4', fill: 'none', stroke: '#0b0b0e', 'stroke-width': '3', 'stroke-linecap': 'round' }]));
    return svg;
  }

  function buildBrandingSection() {
    const logoNode = BRAND_INFO.lucentLogoUrl
      ? el('img', { src: BRAND_INFO.lucentLogoUrl, alt: 'Lucent', style: 'width:40px;height:40px;border-radius:10px;object-fit:cover' })
      : makeInlineBrandLogoSvg('lucent');
    return [
      el('div', { style: 'display:flex;align-items:center;gap:12px;padding:6px 2px 10px' }, [
        logoNode,
        el('div', null, [
          el('b', { style: 'display:block;font-size:15px', text: 'Lucent' }),
          el('small', { style: 'color:var(--mut,#a1a1aa);font-size:12.5px', text: 'Default app name and launcher icon active' }),
        ]),
      ]),
    ];
  }

  const VOICE_DIAG_STATE = {
    active: false,
    wakeOk: false,
    cmdOk: false,
    pauseOrPlayOk: false,
    lastHeard: '',
    onUpdate: null,
  };

  function openVoiceDiagnosticsModal() {
    VOICE_DIAG_STATE.active = true;
    VOICE_DIAG_STATE.wakeOk = false;
    VOICE_DIAG_STATE.cmdOk = false;
    VOICE_DIAG_STATE.pauseOrPlayOk = false;
    VOICE_DIAG_STATE.lastHeard = '';

    if (pageWin.AndroidMedia && typeof pageWin.AndroidMedia.setVoiceCommands === 'function') {
      if (!PR.voiceCmd) {
        PR.voiceCmd = true;
        savePR();
        applyPreferences();
      }
      if (typeof pageWin.AndroidMedia.setVoiceDiagnosticMode === 'function') {
        try { pageWin.AndroidMedia.setVoiceDiagnosticMode(true); } catch { }
      }
    }

    const renderDiagBody = () => {
      let status = { enabled: PR.voiceCmd, supported: false, onDeviceAvailable: false, usingOnDevice: false, permissionGranted: false };
      if (pageWin.AndroidMedia && typeof pageWin.AndroidMedia.getVoiceStatusJson === 'function') {
        try { status = JSON.parse(pageWin.AndroidMedia.getVoiceStatusJson() || '{}'); } catch { }
      }
      const allPassed = VOICE_DIAG_STATE.wakeOk && VOICE_DIAG_STATE.cmdOk && VOICE_DIAG_STATE.pauseOrPlayOk;
      if (allPassed && !PR.voiceDiagDone) {
        PR.voiceDiagDone = true;
        savePR();
      }

      const infoCard = el('div', { className: 'ch-grp', style: 'padding:12px 14px;margin-bottom:12px' }, [
        el('div', { style: 'display:flex;justify-content:space-between;font-size:13px;margin-bottom:6px' }, [
          el('span', { style: 'color:var(--mut,#b3b3b3)', text: 'Mic Permission' }),
          el('b', { style: `color:${status.permissionGranted ? '#1db954' : '#ff6b81'}`, text: status.permissionGranted ? 'Granted' : 'Needed' }),
        ]),
        el('div', { style: 'display:flex;justify-content:space-between;font-size:13px;margin-bottom:6px' }, [
          el('span', { style: 'color:var(--mut,#b3b3b3)', text: 'Speech Engine' }),
          el('b', { text: status.usingOnDevice ? 'On-Device (Fast)' : (status.supported ? 'Standard Speech' : 'Unavailable') }),
        ]),
        el('div', { style: 'font-size:12.5px;color:var(--mut,#b3b3b3);margin-top:6px;padding-top:6px;border-top:1px solid rgba(255,255,255,.08)' }, [
          el('span', { text: 'Live Heard: ' }),
          el('b', { id: 'vd-heard-txt', style: 'color:var(--fg,#fff)', text: VOICE_DIAG_STATE.lastHeard ? `“${VOICE_DIAG_STATE.lastHeard}”` : 'Listening… speak cleanly into mic' }),
        ]),
      ]);

      const mkStep = (ok, num, title, sub) => el('div', { className: `vd-step ${ok ? 'ok' : ''}`.trim() }, [
        el('div', { className: 'vd-dot', text: ok ? '✓' : String(num) }),
        el('div', null, [
          el('b', { style: 'display:block;font-size:14px', text: title }),
          el('small', { style: 'color:var(--mut,#b3b3b3);font-size:12px', text: sub }),
        ]),
      ]);

      const wakeDisplay = (PR.voiceWakeWord || 'music').replace(/^./, (c) => c.toUpperCase());
      const stepsBox = el('div', { id: 'vd-steps-box' }, [
        mkStep(VOICE_DIAG_STATE.wakeOk, 1, `Say “${wakeDisplay}” or “Hey ${wakeDisplay}”`, 'Checks hands-free wake word trigger (keeps music playing)'),
        mkStep(VOICE_DIAG_STATE.cmdOk, 2, 'Say “skip” or “next”', 'Checks track navigation recognition'),
        mkStep(VOICE_DIAG_STATE.pauseOrPlayOk, 3, 'Say “pause” or “play kesariya”', 'Checks playback control & voice song search'),
      ]);

      const retryBtn = el('button', { type: 'button', className: 'ch-btn sec', style: 'flex:1', text: 'Restart Mic' });
      retryBtn.addEventListener('click', () => {
        if (pageWin.AndroidMedia && typeof pageWin.AndroidMedia.restartVoiceRecognizer === 'function') {
          pageWin.AndroidMedia.restartVoiceRecognizer();
        }
        toast('Microphone restarted — speak now');
      });

      const doneBtn = el('button', {
        type: 'button',
        className: 'ch-btn',
        style: 'flex:1',
        text: allPassed ? 'All Working ✓' : 'Finish',
      });
      doneBtn.addEventListener('click', () => {
        PR.voiceDiagDone = true;
        savePR();
        VOICE_DIAG_STATE.active = false;
        VOICE_DIAG_STATE.onUpdate = null;
        if (pageWin.AndroidMedia && typeof pageWin.AndroidMedia.setVoiceDiagnosticMode === 'function') {
          try { pageWin.AndroidMedia.setVoiceDiagnosticMode(false); } catch { }
        }
        if (PR.peekWeb) { closeNormalModal(); renderNormalSettings(); }
        else { closeModal(); if (S.view === 'settings') renderView('settings'); }
      });

      return [infoCard, stepsBox, el('div', { style: 'display:flex;gap:8px;margin-top:12px' }, [retryBtn, doneBtn])];
    };

    const refreshModal = () => {
      if (!VOICE_DIAG_STATE.active) return;
      const bodyNodes = renderDiagBody();
      if (PR.peekWeb && typeof openNormalModal === 'function') {
        openNormalModal('Voice Assistant Diagnostics', bodyNodes);
      } else {
        openModal('Voice Assistant Diagnostics', bodyNodes);
      }
      const stopDiagMode = () => {
        VOICE_DIAG_STATE.active = false;
        VOICE_DIAG_STATE.onUpdate = null;
        if (pageWin.AndroidMedia && typeof pageWin.AndroidMedia.setVoiceDiagnosticMode === 'function') {
          try { pageWin.AndroidMedia.setVoiceDiagnosticMode(false); } catch { }
        }
      };
      const closeBtn = document.querySelector('#ch-modal .ch-mh .ib, #spn-modal .spn-modal-back button');
      if (closeBtn && !closeBtn.dataset.diagBound) {
        closeBtn.dataset.diagBound = '1';
        closeBtn.addEventListener('click', stopDiagMode);
      }
      const backdropEl = document.querySelector('#ch-modal, #spn-modal');
      if (backdropEl && !backdropEl.dataset.diagBound) {
        backdropEl.dataset.diagBound = '1';
        backdropEl.addEventListener('click', (ev) => {
          if (ev.target === backdropEl) stopDiagMode();
        });
      }
    };
    VOICE_DIAG_STATE.onUpdate = refreshModal;
    refreshModal();
  }

  function buildSettingsAccordionUI(targetContainer, opts = {}) {
    const isNorm = Boolean(opts.isNorm);
    const rerender = typeof opts.onRerender === 'function' ? opts.onRerender : () => {};
    if (!PR.settingsOpenSec || typeof PR.settingsOpenSec !== 'object') {
      PR.settingsOpenSec = { acct: false, theme: true, voice: true, audio: false, lyr: false, storage: false };
    }

    const mkToggleRow = (title, sub, val, onToggle) => {
      const btn = el('button', { type: 'button', className: 'st-row' }, [
        el('div', null, [el('b', { text: title }), ...(sub ? [el('small', { text: sub })] : [])]),
        el('span', { className: `mp-tg ${val ? 'on' : ''}`.trim() }),
      ]);
      btn.addEventListener('click', () => {
        haptic('light');
        onToggle();
        savePR();
        applyPreferences();
        rerender();
      });
      return btn;
    };

    const mkActionRow = (title, sub, handler, danger = false) => {
      const btn = el('button', { type: 'button', className: 'st-row', style: danger ? 'color:#ff6b81' : '' }, [
        el('div', null, [el('b', { text: title }), ...(sub ? [el('small', { text: sub })] : [])]),
        el('span', { style: 'color:var(--mut,#b3b3b3);font-size:18px;font-weight:700', text: '›' }),
      ]);
      btn.addEventListener('click', () => {
        haptic('light');
        handler();
      });
      return btn;
    };

    const mkDropdownSection = (key, title, summaryText, children) => {
      const isOpen = Boolean(PR.settingsOpenSec[key]);
      const card = el('div', { className: `st-acc ${isOpen ? 'open' : ''}`.trim() });
      const head = el('button', { type: 'button', className: 'st-acc-hd' }, [
        el('div', null, [el('b', { text: title }), el('small', { text: summaryText })]),
        el('span', { className: 'st-acc-chev' }, [svgIc('chevDown')]),
      ]);
      head.addEventListener('click', () => {
        haptic('light');
        PR.settingsOpenSec[key] = !PR.settingsOpenSec[key];
        savePR();
        card.classList.toggle('open', Boolean(PR.settingsOpenSec[key]));
      });
      const body = el('div', { className: 'st-acc-body' }, children);
      card.appendChild(head);
      card.appendChild(body);
      return card;
    };

    // 1. Account & UI Section
    const isSignedIn = AUTH.isAnonymous === false;
    const hasSavedVault = getSavedAccountsList().length > 0;
    const profSummary = el('div', { style: 'display:flex;align-items:center;gap:12px;padding:12px 2px;border-bottom:1px solid rgba(255,255,255,.07)' }, [
      el('div', { className: 'av', style: 'width:44px;height:44px' }, AUTH.pfpUrl ? [el('img', { src: AUTH.pfpUrl, alt: 'Avatar' })] : []),
      el('div', { style: 'min-width:0;flex:1' }, [
        el('b', { style: 'display:block;font-size:15px', text: AUTH.displayName || (isSignedIn ? 'Spotify Account' : 'Guest') }),
        el('small', { style: 'color:var(--mut,#b3b3b3)', text: isSignedIn ? (AUTH.username || 'Connected') : 'Sign in to stream Spotify playlists' }),
      ]),
    ]);
    const switchUiRow = IS_DESKTOP_EXT
      ? el('div', { style: 'padding:10px 2px 6px' }, [
          el('small', { style: 'display:block;color:var(--mut,#b3b3b3);margin-bottom:8px', text: 'Desktop Interface Layout' }),
          el('div', { className: 'ch-seg', style: 'margin-bottom:4px' }, [
            ['tidewater', 'Tidewater (New UI)'],
            ['normal', 'Spotify Normal UI'],
          ].map(([modeVal, lbl]) => {
            const curD = PR.desktopUi === 'normal' ? 'normal' : 'tidewater';
            const b = el('button', { type: 'button', className: curD === modeVal ? 'on' : '', text: lbl });
            b.addEventListener('click', () => {
              PR.desktopUi = modeVal;
              PR.extNative = modeVal === 'normal';
              PR.peekWeb = false;
              applyPreferences();
              pageWin.__mpDesktopUi?.syncMode?.();
              rerender();
              toast(modeVal === 'normal' ? 'Switched to Spotify Normal UI (Ad-Blocked)' : 'Switched to Tidewater UI');
            });
            return b;
          })),
        ])
      : mkActionRow(
          isNorm ? 'Switch to Chordly Player UI' : 'Switch to Normal Spotify UI',
          isNorm ? 'Modern liquid glass dock & full screen' : 'Classic Spotify mobile shell',
          () => {
            if (isNorm) {
              closeNormalSpotifyOverlays();
              PR.peekWeb = false;
              applyPreferences();
              go('home');
              toast('Switched to Chordly UI');
            } else {
              PR.peekWeb = true;
              applyPreferences();
              toast('Switched to Normal Spotify UI');
            }
          }
        );
    const acctChildren = [
      profSummary,
      switchUiRow,
      ...(isSignedIn || hasSavedVault ? [mkActionRow('Switch account', 'Switch between saved accounts or add another', () => openAccountSwitcherModal())] : []),
      mkActionRow(
        isSignedIn ? 'Sign out of Spotify' : 'Sign in with Spotify',
        AUTH.displayName || (isSignedIn ? 'Active Spotify account' : 'Tap to sign in'),
        () => { if (isSignedIn) ACT.sp_logout(); else startSpotifyLoginFlow(); },
        isSignedIn
      ),
      ...(!IS_DESKTOP_EXT ? [el('div', { style: 'padding-top:10px' }, buildBrandingSection(rerender))] : []),
    ];
    targetContainer.appendChild(mkDropdownSection('acct', IS_DESKTOP_EXT ? 'Account & Desktop UI' : 'Account & App Identity', isSignedIn ? (AUTH.displayName || 'Connected') : 'Guest & UI switcher', acctChildren));

    // 2. Theme Color & Player Background Section
    const swatches = [
      ['#fa2d48', 'Crimson Red'],
      ['#1db954', 'Spotify Green'],
      ['#8b5cf6', 'Violet'],
      ['#3b82f6', 'Ocean Blue'],
      ['#f97316', 'Sunset Orange'],
      ['#ec4899', 'Rose Pink'],
      ['#eab308', 'Amber Gold'],
      ['#06b6d4', 'Cyan Teal'],
    ];
    const curAc = String(PR.ac || '#fa2d48').toLowerCase();
    const swatchRow = el('div', { className: 'st-swatches' }, swatches.map(([hex, label]) => {
      const b = el('button', {
        type: 'button',
        className: `st-swatch ${curAc === hex.toLowerCase() ? 'on' : ''}`.trim(),
        style: `background:${hex}`,
        'aria-label': label,
        title: label,
      });
      b.addEventListener('click', () => {
        haptic('light');
        PR.ac = hex;
        applyPreferences();
        rerender();
        toast(`Theme color: ${label}`);
      });
      return b;
    }));
    const customColorInp = el('input', {
      type: 'color',
      value: /^#[0-9a-f]{6}$/i.test(curAc) ? curAc : '#fa2d48',
      'aria-label': 'Custom theme color',
      style: 'width:32px;height:32px;border:0;border-radius:50%;background:transparent;cursor:pointer;padding:0',
    });
    customColorInp.addEventListener('change', () => {
      PR.ac = customColorInp.value || '#fa2d48';
      applyPreferences();
      rerender();
      toast(`Custom theme color applied`);
    });
    swatchRow.appendChild(customColorInp);

    const themeModeSeg = el('div', { className: 'ch-seg', style: 'margin:10px 0 8px' }, ['auto', 'light', 'dark'].map((v) => {
      const b = el('button', { type: 'button', className: PR.th === v ? 'on' : '', text: v[0].toUpperCase() + v.slice(1) });
      b.addEventListener('click', () => {
        PR.th = v;
        applyPreferences();
        rerender();
      });
      return b;
    }));

    const bgModeSeg = el('div', { className: 'ch-seg', style: 'margin:8px 0 6px' }, [
      ['default', 'Default Theme'],
      ['blur', 'Blurry Song Cover'],
    ].map(([val, lbl]) => {
      const b = el('button', { type: 'button', className: (PR.playerBg || 'default') === val ? 'on' : '', text: lbl });
      b.addEventListener('click', () => {
        haptic('light');
        PR.playerBg = val;
        applyPreferences();
        updateUI();
        rerender();
        toast(`Player background: ${lbl}`);
      });
      return b;
    }));

    const themeChildren = [
      el('small', { style: 'display:block;color:var(--mut,#b3b3b3);margin-top:10px', text: 'Accent Theme Color' }),
      swatchRow,
      el('small', { style: 'display:block;color:var(--mut,#b3b3b3);margin-top:10px', text: 'Player Background' }),
      bgModeSeg,
      el('small', { style: 'display:block;color:var(--mut,#b3b3b3);margin-top:8px', text: 'App Brightness Mode' }),
      themeModeSeg,
      mkToggleRow('AMOLED Pure Black', 'True #000 background for OLED screens', Boolean(PR.amoled), () => { PR.amoled = !PR.amoled; }),
    ];
    if (!IS_DESKTOP_EXT) {
      syncNativeDisplayRefreshInfo();
      const rateChoices = [0, ...Array.from(new Set((MP_PERF.supportedRates && MP_PERF.supportedRates.length ? MP_PERF.supportedRates : [60, 90, 120]).concat([60])))].sort((a, b) => a - b);
      const activePrefHz = Number(PR.refreshRateHz || 0);
      const hzSeg = el('div', { className: 'ch-seg', style: 'margin:8px 0 6px;flex-wrap:wrap' }, rateChoices.map((hzVal) => {
        const lbl = hzVal === 0 ? `Adaptive (${Math.round(MP_PERF.displayHz || 60)} Hz)` : `${hzVal} Hz`;
        const isSelected = hzVal === 0 ? activePrefHz <= 0 : Math.abs(activePrefHz - hzVal) < 2;
        const b = el('button', { type: 'button', className: isSelected ? 'on' : '', text: lbl });
        b.addEventListener('click', () => {
          haptic('light');
          PR.refreshRateHz = hzVal;
          applyPreferences();
          ensureUiFrameLoop();
          rerender();
          toast(hzVal === 0 ? `Refresh rate: Adaptive (${Math.round(MP_PERF.displayHz || 60)} Hz)` : `Refresh rate: ${hzVal} Hz`);
        });
        return b;
      }));
      themeChildren.push(
        el('small', { style: 'display:block;color:var(--mut,#b3b3b3);margin-top:8px', text: `Display Refresh Rate · Live ${Math.round(MP_PERF.displayHz || 60)} Hz` }),
        hzSeg
      );
    }
    const themeLabel = PR.th === 'light' ? 'Light' : (PR.th === 'auto' ? 'Auto' : 'Dark');
    targetContainer.appendChild(mkDropdownSection('theme', 'Theme & Display', IS_DESKTOP_EXT ? `${themeLabel} · ${curAc}` : `${(PR.playerBg === 'blur' ? 'Blurry Cover' : 'Default')} · ${Math.round(MP_PERF.displayHz || 60)} Hz · ${curAc}`, themeChildren));

    // 3. Voice Assistant (Android APK only — removed on Desktop Extension)
    if (!IS_DESKTOP_EXT) {
      const curWake = String(PR.voiceWakeWord || 'music').toLowerCase();
      const wakeCap = curWake.charAt(0).toUpperCase() + curWake.slice(1);
      const wakeSeg = el('div', { className: 'ch-seg', style: 'margin:6px 0 8px' }, [
        ['music', 'Music'],
        ['buddy', 'Buddy'],
        ['jarvis', 'Jarvis'],
        ['player', 'Player'],
      ].map(([wk, lbl]) => {
        const b = el('button', { type: 'button', className: curWake === wk ? 'on' : '', text: lbl });
        b.addEventListener('click', () => {
          haptic('light');
          PR.voiceWakeWord = wk;
          savePR();
          applyPreferences();
          rerender();
          toast(`Wake word set to “${lbl}”`);
        });
        return b;
      }));
      const voiceChildren = [
        mkToggleRow(
          'Hands-Free Wake Word & Mic',
          'Works on speaker & earphones without pausing your song; say wake word + “skip”, “pause”, “volume up”, or “play <song>”',
          Boolean(PR.voiceCmd),
          () => {
            const turningOn = !PR.voiceCmd;
            PR.voiceCmd = turningOn;
          }
        ),
        el('div', { style: 'padding:10px 4px 4px;border-bottom:1px solid rgba(255,255,255,.08)' }, [
          el('b', { style: 'display:block;font-size:14.5px;margin-bottom:4px', text: 'Easy Wake Word' }),
          el('small', { style: 'display:block;color:var(--mut,#b3b3b3);font-size:12.5px;margin-bottom:6px', text: 'Say “hey music”, “music”, or your selected word' }),
          wakeSeg,
        ]),
        mkActionRow(
          'Speak Command Now',
          'Starts listening immediately while keeping your song playing',
          () => {
            if (pageWin.AndroidMedia && typeof pageWin.AndroidMedia.triggerVoiceCommand === 'function') {
              pageWin.AndroidMedia.triggerVoiceCommand();
            } else {
              openVoiceDiagnosticsModal();
            }
          }
        ),
        mkActionRow(
          'Voice Diagnostics & Mic Test',
          PR.voiceDiagDone ? `Verified ✓ — tap to test “${wakeCap}”, “skip”, “pause”, “play”` : 'Test microphone & command detection live',
          () => openVoiceDiagnosticsModal()
        ),
      ];
      targetContainer.appendChild(mkDropdownSection('voice', 'Voice Assistant (Hands-Free)', PR.voiceCmd ? (PR.voiceDiagDone ? 'Enabled · Tested ✓' : 'Enabled · Listening') : 'Off', voiceChildren));
    }

    // 6. Audio, Playback & Ad Blocker Section
    const spBadge = PR.spatialMode === '8d' ? '8D Audio' : (PR.spatialMode === 'atmos' ? 'Dolby Atmos' : 'Stereo');
    const audioChildren = [
      mkActionRow('Equalizer (Curve Graph)', `Preset: ${(PR.eqPreset || 'flat').toUpperCase()} · 60Hz–14kHz interactive graph`, () => openEqualizerModal(rerender)),
      mkActionRow('Audio FX (8D & Dolby Atmos)', `${spBadge}${PR.bassBoost ? ' · Bass+' : ''} · Crossfade ${PR.crossfadeSec || 0}s · ${S.speed || 1}x`, () => openAudioFxModal(rerender)),
      mkToggleRow('Gapless Playback', 'Smoothly transition between queued tracks', PR.gapless !== false, () => { PR.gapless = !(PR.gapless !== false); }),
      mkToggleRow('Normalize Volume', 'Consistent loudness across tracks', PR.normalizeVolume !== false, () => { PR.normalizeVolume = !(PR.normalizeVolume !== false); }),
      mkToggleRow('Ad Blocker', 'Mute & auto-skip audio/banner ads', PR.adBlock !== false, () => { PR.adBlock = !(PR.adBlock !== false); }),
      mkToggleRow('Autoplay', 'Keep playing similar songs', PR.autoplay !== false, () => { PR.autoplay = !(PR.autoplay !== false); }),
      ...(!IS_DESKTOP_EXT ? [mkToggleRow('Shake Phone to Shuffle', 'Shake device to jump to next track', Boolean(PR.shakeSkip), () => { PR.shakeSkip = !PR.shakeSkip; })] : []),
      mkToggleRow('Data Saver', 'Lower bitrate & save mobile data', Boolean(PR.dataSaver), () => { PR.dataSaver = !PR.dataSaver; }),
      mkToggleRow('Allow Explicit Content', 'Show explicit tracks', PR.explicit !== false, () => { PR.explicit = !(PR.explicit !== false); }),
      mkActionRow('Import Local Audio Files', 'Add MP3 / M4A / FLAC to Local Songs playlist', () => ACT.add()),
    ];
    targetContainer.appendChild(mkDropdownSection('audio', 'Audio, Playback & Ad Blocker', `EQ ${(PR.eqPreset || 'flat').toUpperCase()} · Crossfade ${PR.crossfadeSec || 0}s`, audioChildren));

    // 7. Lyrics & Stats Section
    const provSeg = el('div', { className: 'ch-seg', style: 'flex-wrap:wrap;margin:8px 0' }, [
      ['auto', 'Auto'],
      ['spotify', 'Spotify'],
      ['lrclib', 'LRCLIB'],
      ['lyrics.ovh', 'OVH'],
      ['netease', 'NetEase'],
      ['kugou', 'Kugou'],
    ].map(([val, lbl]) => {
      const b = el('button', {
        type: 'button',
        className: (PR.lyrProv || 'auto') === val ? 'on' : '',
        style: 'min-width:calc(33% - 4px)',
        text: lbl,
      });
      b.addEventListener('click', () => {
        PR.lyrProv = val;
        savePR();
        const t = getCurrentTrack();
        if (t) {
          lyrCache.delete(`${t.title}|${t.artist || ''}`);
          lyrCache.delete(lyricsTrackKey(t));
        }
        ensureLyricsForCurrent(true);
        rerender();
        toast(`Lyrics source: ${lbl}`);
      });
      return b;
    }));
    const lyrChildren = [
      el('small', { style: 'display:block;color:var(--mut,#b3b3b3);margin-top:8px', text: 'Online Lyrics Source' }),
      provSeg,
      mkToggleRow('Show Lyrics Preview', 'Show live lyric snippet on player', PR.showLyricsPreview !== false, () => { PR.showLyricsPreview = !(PR.showLyricsPreview !== false); }),
      mkToggleRow('Phonetic Romanize Lyrics', 'Convert non-Latin lyrics to readable English script', Boolean(PR.lyrRomanize), () => { PR.lyrRomanize = !PR.lyrRomanize; renderLyricsTarget(document.getElementById('lyr')); }),
      mkToggleRow('Private Session', 'Pause on-device play history logging', Boolean(PR.privateSession), () => { PR.privateSession = !PR.privateSession; }),
      mkActionRow('Repair Listening Stats Metadata', 'Verify track titles & artist names via Spotify catalog', async () => {
        toast('Repairing stats metadata…');
        await repairCorruptedStats(true);
        rerender();
        toast('Listening stats verified ✓');
      }),
      mkActionRow('Listening Stats (Weekly, Yearly & Image)', `${Math.round((STATS.totalSeconds || 0) / 60)} min listened · Weekly & Yearly charts`, () => {
        if (isNorm) spnShow('stats', 'settings'); else openListeningStatsModal();
      }),
    ];
    targetContainer.appendChild(mkDropdownSection('lyr', 'Lyrics & Listening Stats', `${String(PR.lyrProv || 'auto').toUpperCase()} · ${Math.round((STATS.totalSeconds || 0) / 60)}m`, lyrChildren));

    // 6. Backup & Storage Section
    const storageChildren = [
      el('div', { style: 'padding:10px 2px 4px' }, [buildCacheLimitControl(() => { })]),
      mkActionRow('Export Backup (JSON)', 'Save playlists & Liked Songs locally', () => exportLibraryBackup('json')),
      mkActionRow('Export Playlist (M3U)', 'Portable playlist format', () => exportLibraryBackup('m3u')),
      mkActionRow('Reconnect Audio Engine', 'Fix stuck or silent Spotify playback without restarting', () => reconnectAudioEngine()),
      mkActionRow('Clear Local Cache', 'Remove cached audio files and metadata', async () => {
        await idbClearAll();
        clearAllSpotifyCaches();
        try {
          if (pageWin.AndroidMedia && typeof pageWin.AndroidMedia.clearOfflineAudioCache === 'function') {
            pageWin.AndroidMedia.clearOfflineAudioCache();
          }
        } catch { }
        S.downloadedIds.clear();
        PR.downloadedIds = [];
        savePR();
        S.tracks = S.tracks.filter((x) => x.source === 'spotify');
        S.trackMap.clear();
        S.tracks.forEach((x) => S.trackMap.set(x.id, x));
        renderAllViews();
        rerender();
        toast('Local cache cleared');
      }, true),
    ];
    targetContainer.appendChild(mkDropdownSection('storage', 'Backup, Engine & Cache', `Limit ${formatSizeMbLabel(getCacheLimitMb())}`, storageChildren));
  }

  let preSettingsTab = 'home';
  function renderChordlySettingsPage(view) {
    if (!view) return;
    const page = el('div', { className: 'st-page' });
    const backBtn = el('button', { type: 'button', className: 'st-back', 'aria-label': 'Back' }, [svgIc('back')]);
    backBtn.addEventListener('click', () => {
      haptic('light');
      go(preSettingsTab && preSettingsTab !== 'settings' ? preSettingsTab : 'home');
    });
    page.appendChild(el('div', { className: 'st-hdr' }, [
      backBtn,
      el('h1', { style: 'font-size:26px;font-weight:800;margin:0', text: 'Settings' }),
    ]));
    buildSettingsAccordionUI(page, {
      isNorm: false,
      onRerender: () => {
        if (S.view === 'settings') renderView('settings');
      },
    });
    view.appendChild(page);
  }

  function openSettingsModal() {
    if (IS_DESKTOP_EXT) {
      const renderDesktopSettings = () => {
        const box = el('div');
        buildSettingsAccordionUI(box, { isNorm: false, onRerender: renderDesktopSettings });
        openModal('Settings', [box]);
      };
      renderDesktopSettings();
      return;
    }
    closeModal();
    closeFull();
    if (S.view && S.view !== 'settings') preSettingsTab = S.view;
    go('settings');
  }

  function openCreateMenuModal() {
    openModal('Create', [
      el('div', { className: 'ch-grp' }, [
        makeModalLi('New playlist', 'Build a playlist with songs or local files', () => openCreatePlaylistModal()),
        makeModalLi('Import audio to Local Songs', 'MP3, M4A, WAV, FLAC', () => { closeModal(); ACT.add(); }),
        makeModalLi('Search songs', 'Catalog search', () => { closeModal(); go('search'); setTimeout(() => document.getElementById('si')?.focus(), 200); }),
      ]),
    ]);
  }

  function openCreatePlaylistModal(onCreated) {
    const pls = getAllPlaylists();
    const inp = el('input', {
      type: 'text',
      className: 'in',
      id: 'ch-pl-name',
      placeholder: `My playlist #${pls.length + 1}`,
    });
    const btn = el('button', { type: 'button', className: 'ch-btn', style: 'width:100%', text: 'Create playlist' });
    btn.addEventListener('click', async () => {
      const name = (inp.value || '').trim() || `My playlist #${getAllPlaylists().length + 1}`;
      closeModal();
      toast('Creating playlist…');
      const spCreated = await createSpotifyPlaylist(name);
      if (spCreated) S.spPl.unshift(spCreated);
      else {
        S.localPl.unshift({ id: 'loc_' + Date.now(), name, ids: [], isLocal: true });
        saveLocalMeta();
      }
      renderAllViews();
      toast(`Created "${name}"`);
      if (typeof onCreated === 'function') onCreated(spCreated || S.localPl[0]);
    });
    openModal('New Playlist', [inp, btn], () => setTimeout(() => inp.focus(), 180));
  }

  function normalizeTrackIdForCompare(tOrId) {
    if (!tOrId) return '';
    const raw = typeof tOrId === 'string' ? tOrId : (tOrId.id || tOrId.uri || '');
    const s = String(raw).trim();
    if (!s) return '';
    const m = /spotify:track:([a-zA-Z0-9]{22})/i.exec(s);
    return m ? m[1] : s;
  }

  function isTrackInPlaylist(pl, tr) {
    if (!pl || !tr) return false;
    const targetId = normalizeTrackIdForCompare(tr);
    if (!targetId) return false;
    return (pl.ids || []).some((x) => normalizeTrackIdForCompare(x) === targetId);
  }

  async function ensurePlaylistIdsLoadedForDupCheck(pl) {
    if (!pl || !pl.isSpotify || pl._tracksLoaded || typeof getPlaylistMissingCount !== 'function' || getPlaylistMissingCount(pl) <= 0) {
      return;
    }
    await new Promise((resolve) => {
      let settled = false;
      const done = () => {
        if (settled) return;
        settled = true;
        resolve();
      };
      const timer = setTimeout(done, 1500);
      const started = ensurePlaylistFullTracksLoaded(pl, () => {
        clearTimeout(timer);
        done();
      });
      if (!started) {
        clearTimeout(timer);
        done();
      }
    });
  }

  function showDuplicatePlaylistPopup(targetName, tr) {
    const titleTxt = tr?.title ? `"${tr.title}"` : 'This song';
    const bodyMsg = `${titleTxt} is already in ${targetName || 'this playlist'}.`;
    if (PR.peekWeb) {
      const okBtn = el('button', { type: 'button', className: 'spn-go', style: 'margin-top:12px', text: 'Got it' });
      okBtn.addEventListener('click', () => closeNormalModal());
      openNormalModal('Already in Playlist', [
        el('p', { style: 'color:#e5e5e7;font-size:15px;line-height:1.45', text: bodyMsg }),
        okBtn,
      ]);
    } else {
      const okBtn = el('button', { type: 'button', className: 'ch-btn', style: 'width:100%;margin-top:12px', text: 'Got it' });
      okBtn.addEventListener('click', () => closeModal());
      openModal('Already in Playlist', [
        el('p', { style: 'color:var(--mut);font-size:15px;line-height:1.45', text: bodyMsg }),
        okBtn,
      ]);
    }
  }

  function openPickPlaylistForTrack(t) {
    if (!t) return;
    pendingPickTrack = t;
    const pls = getAllPlaylists();
    const rows = pls.map((p) => {
      const dupNow = isTrackInPlaylist(p, t);
      const countTxt = `${p.ids?.length || p.count || 0} songs${dupNow ? ' · In playlist' : ''}`;
      return makeModalLi(p.name, countTxt, async () => {
        if (!p.ids) p.ids = [];
        if (isTrackInPlaylist(p, t)) {
          closeModal();
          showDuplicatePlaylistPopup(p.name, t);
          return;
        }
        await ensurePlaylistIdsLoadedForDupCheck(p);
        if (isTrackInPlaylist(p, t)) {
          closeModal();
          showDuplicatePlaylistPopup(p.name, t);
          return;
        }
        await addTrackToTargetPlaylist(p, t);
        closeModal();
        renderLibIfVisible();
        toast(`Added to ${p.name}`);
      });
    });
    rows.push(makeModalLi('+ Create new playlist', '', () => openCreatePlaylistModal(async (newPl) => {
      if (newPl) {
        await addTrackToTargetPlaylist(newPl, t);
      }
    })));
    openModal('Add to Playlist', [el('div', { className: 'ch-grp' }, rows)]);
  }

  function openTrackOptionsModal(t) {
    if (!t) return;
    haptic('light');
    const isLiked = S.liked.has(t.id);
    const inOpenPl = S.view === 'lib' && S.open !== null;
    const openPl = inOpenPl && S.open !== 'liked' ? findPlaylist(S.open) : null;
    const rows = [
      makeModalLi('Play now', '', () => { closeModal(); playOneOffTrack(t); }),
      makeModalLi('Play next', '', () => { closeModal(); addToUpNext(t, { front: true }); renderQueuePane(); }),
      makeModalLi('Add to Up Next', '', () => { closeModal(); addToUpNext(t); renderQueuePane(); }),
      makeModalLi('Add to playlist', '', () => openPickPlaylistForTrack(t)),
      ...(t.artist && !isInvalidArtistName(t.artist) ? [
        makeModalLi('Go to artist', t.artist.split(',')[0].trim(), () => {
          closeModal();
          openArtistPage(t.artist.split(',')[0].trim(), { uri: t.artistUri || '', name: t.artist.split(',')[0].trim(), image: t.cover || '' });
        }),
      ] : []),
      makeModalLi(isLiked ? 'Remove from Liked Songs' : 'Save to Liked Songs', '', () => {
        ACT.toggle_like_id({ id: t.id });
        closeModal();
      }),
      makeModalLi('Share', '', () => { closeModal(); ACT.share_track_id({ id: t.id }); }),
    ];
    if (inOpenPl) {
      rows.push(makeModalLi(
        S.open === 'liked' ? 'Remove from Liked Songs' : `Remove from ${openPl?.name || 'playlist'}`,
        '',
        async () => { closeModal(); await ACT.rm_from_open({ id: t.id }); },
        true
      ));
    } else {
      rows.push(makeModalLi('Remove from library', '', async () => { closeModal(); await removeTrackCompletely(t); }, true));
    }
    openModal(t.title, [el('div', { className: 'ch-grp' }, rows)]);
  }

  function openAddSongsToPlaylistModal() {
    const isLiked = S.open === 'liked';
    const pl = isLiked ? null : findPlaylist(S.open);
    if (!isLiked && !pl) return;
    const searchInput = el('input', { type: 'text', className: 'in', placeholder: 'Search songs to add…' });
    const grp = el('div', { className: 'ch-grp' });
    const fill = (items) => {
      clearEl(grp);
      if (!items.length) {
        grp.appendChild(el('div', { className: 'ch-li', text: 'No matching songs.' }));
        return;
      }
      const existing = new Set((isLiked ? getLikedTrackIds() : (pl.ids || [])).map(normalizeTrackIdForCompare));
      for (const tr of items.slice(0, 25)) {
        const normTrId = normalizeTrackIdForCompare(tr);
        const added = Boolean(normTrId && existing.has(normTrId));
        grp.appendChild(makeModalLi(tr.title, added ? 'Added' : '+ Add', async () => {
          if (added || (!isLiked && isTrackInPlaylist(pl, tr))) {
            showDuplicatePlaylistPopup(isLiked ? 'Liked Songs' : pl.name, tr);
            return;
          }
          if (isLiked) {
            S.liked.add(tr.id);
            if (tr.uri) setSpotifyTrackLiked(tr.uri, true);
            saveLocalMeta();
          } else {
            await addTrackToTargetPlaylist(pl, tr);
          }
          toast(`Added to ${isLiked ? 'Liked Songs' : pl.name}`);
          renderLibIfVisible();
          fill(items);
        }));
      }
    };
    let deb = null;
    searchInput.addEventListener('input', () => {
      const qVal = searchInput.value.trim();
      const loc = S.tracks.filter((x) => !qVal || `${x.title} ${x.artist}`.toLowerCase().includes(qVal.toLowerCase()));
      fill(loc);
      clearTimeout(deb);
      if (qVal.length >= 2) {
        deb = setTimeout(async () => {
          const hits = await searchSpotifyTracks(qVal);
          const merged = [...loc];
          for (const h of hits) if (!merged.some((m) => m.id === h.id)) merged.push(h);
          fill(merged);
        }, 220);
      }
    });
    fill(S.tracks);
    openModal(`Add to ${isLiked ? 'Liked Songs' : pl.name}`, [searchInput, grp], () => setTimeout(() => searchInput.focus(), 180));
  }

  function openSongInfoModal(t) {
    openModal('Song Info', [
      el('div', { className: 'ch-grp' }, [
        makeModalLi('Title', t.title || '', () => {}),
        makeModalLi('Artist', t.artist || 'Artist', () => {}),
        makeModalLi('Source', t.source === 'local' ? 'Local Audio' : 'Streaming', () => {}),
        makeModalLi('Duration', fmt(getCurrentDuration()), () => {}),
      ]),
      buildLiveAudioPipelineCard(t),
    ]);
  }

  async function openLyricsChooserSheet() {
    const t = getCurrentTrack();
    if (!t || !t.title) return toast('Play a song first');
    const taKey = `${t.title}|${t.artist || ''}`;
    const fullKey = lyricsTrackKey(t) || taKey;
    const spId = getLyricsSpotifyTrackId(t);
    const isNorm = Boolean(PR.peekWeb);

    const searchWrap = el('div', { style: 'display:flex;flex-direction:column;gap:8px;margin-bottom:10px' });
    const titleInput = el('input', {
      type: 'text',
      className: isNorm ? 'spn-fld' : 'ch-inp',
      style: 'margin:0;padding:10px 12px;border-radius:10px;width:100%;box-sizing:border-box;background:rgba(255,255,255,.08);color:#fff;border:1px solid rgba(255,255,255,.14);font-size:14px',
      value: t.title || '',
      placeholder: 'Song title',
    });
    const artistInput = el('input', {
      type: 'text',
      className: isNorm ? 'spn-fld' : 'ch-inp',
      style: 'margin:0;padding:10px 12px;border-radius:10px;width:100%;box-sizing:border-box;background:rgba(255,255,255,.08);color:#fff;border:1px solid rgba(255,255,255,.14);font-size:14px',
      value: t.artist && t.artist !== 'Spotify' ? t.artist : '',
      placeholder: 'Artist name (optional)',
    });
    const searchBtn = el('button', {
      type: 'button',
      className: isNorm ? 'spn-go' : 'ch-btn',
      style: 'width:100%;padding:10px 14px;font-size:14px',
      text: 'Search All Lyrics Sources',
    });
    searchWrap.appendChild(titleInput);
    searchWrap.appendChild(artistInput);
    searchWrap.appendChild(searchBtn);

    const optsBar = buildLyricsOptionsBar(t, { sourceText: `Source: ${PR.lyrProv || 'auto'}` });
    const resetOverrideBtn = el('button', {
      type: 'button',
      className: 'mp-lyr-pill',
      text: 'Reset Match',
    });
    resetOverrideBtn.addEventListener('click', () => {
      delete lyrOverrides[taKey];
      saveLyrOverrides();
      lyrCache.delete(fullKey);
      lyrCache.delete(taKey);
      if (isNorm) closeNormalModal();
      else closeModal();
      ensureLyricsForCurrent(true);
      toast('Reset to automatic lyrics match');
    });
    optsBar.appendChild(resetOverrideBtn);

    let activeFilter = 'all';
    let lastCandidates = [];
    const filterBar = el('div', { style: 'display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 10px' });
    const listBox = el('div', { className: 'ch-grp' }, [el('div', { className: 'ch-li', text: 'Searching Spotify, LRCLIB, Lyrics.ovh, NetEase, Kugou…' })]);

    const applyPicker = (cand) => {
      const pickedObj = {
        provider: cand.provider,
        label: cand.label || cand.provider,
        synced: Boolean(cand.synced),
        text: cand.text,
      };
      lyrOverrides[taKey] = pickedObj;
      saveLyrOverrides();
      lyrCache.set(fullKey, { ...cand, label: pickedObj.label });
      lyrCache.set(taKey, { ...cand, label: pickedObj.label });
      saveOfflineLyricsEntry([fullKey, taKey], pickedObj);
      renderLyricsStage();
      if (isNorm) closeNormalModal();
      else closeModal();
      toast(`Applied ${pickedObj.label} lyrics`);
    };

    const renderFilterChips = () => {
      clearEl(filterBar);
      const defs = [
        ['all', 'All'],
        ['spotify', 'Spotify'],
        ['lrclib', 'LRCLIB'],
        ['lyrics.ovh', 'OVH'],
        ['netease', 'NetEase'],
        ['kugou', 'Kugou'],
      ];
      for (const [id, lbl] of defs) {
        const chip = el('button', {
          type: 'button',
          className: `mp-lyr-pill${activeFilter === id ? ' on' : ''}`,
          text: lbl,
        });
        chip.addEventListener('click', () => {
          activeFilter = id;
          renderFilterChips();
          renderCandidateRows();
        });
        filterBar.appendChild(chip);
      }
    };

    const renderCandidateRows = () => {
      clearEl(listBox);
      const visible = activeFilter === 'all'
        ? lastCandidates
        : lastCandidates.filter((c) => c.provider === activeFilter);
      if (!visible.length) {
        listBox.appendChild(el('div', { className: 'ch-li', text: 'No matches found for this filter. Try editing title/artist above.' }));
        return;
      }
      for (const c of visible) {
        const subText = [
          c.artist || '',
          c.synced ? 'Synced' : 'Plain',
          c.preview ? `"${String(c.preview).slice(0, 48)}"` : '',
        ].filter(Boolean).join(' · ');
        const btn = el('button', {
          type: 'button',
          className: isNorm ? 'spn-sr' : 'ch-li',
          style: 'width:100%;text-align:left;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:11px 12px',
        }, [
          el('div', { style: 'min-width:0;flex:1' }, [
            el('div', {
              style: 'font-weight:700;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis',
              text: `${c.label || c.provider} · ${c.title || t.title}`,
            }),
            el('div', {
              style: 'font-size:12px;color:var(--mut,#b3b3b3);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:2px',
              text: subText,
            }),
          ]),
          el('span', {
            style: `font-size:11px;font-weight:700;padding:3px 8px;border-radius:99px;flex-shrink:0;${c.synced ? 'background:rgba(30,215,96,.18);color:#1ed760' : 'background:rgba(255,255,255,.1);color:#ccc'}`,
            text: c.synced ? 'SYNCED' : 'PLAIN',
          }),
        ]);
        btn.addEventListener('click', () => applyPicker(c));
        listBox.appendChild(btn);
      }
    };

    const runSearch = async () => {
      const qTitle = titleInput.value.trim() || t.title;
      const qArtist = artistInput.value.trim();
      clearEl(listBox);
      listBox.appendChild(el('div', { className: 'ch-li', text: `Searching for "${qTitle}"…` }));
      const res = await queryLyricsProvider('all', qTitle, qArtist, { trackId: qTitle === t.title ? spId : '' });
      lastCandidates = Array.isArray(res?.candidates) ? res.candidates : [];
      renderCandidateRows();
    };

    searchBtn.addEventListener('click', runSearch);
    renderFilterChips();

    const modalChildren = [searchWrap, optsBar, filterBar, listBox];
    if (isNorm) {
      openNormalModal(`Lyrics Options · ${t.title}`, modalChildren);
    } else {
      openModal(`Lyrics Options · ${t.title}`, modalChildren);
    }

    const res = await queryLyricsProvider('all', t.title, t.artist || '', { trackId: spId });
    lastCandidates = Array.isArray(res?.candidates) ? res.candidates : [];
    renderCandidateRows();
  }

  /* ================== GLOBAL ACTION DISPATCHER (COMPATIBLE WITH AUDIO & BRIDGES) ================== */
  const ACT = {
    nav: (d) => go(d.t),
    add: () => {
      const fInput = document.getElementById('mp-file');
      if (fInput) fInput.click();
    },
    delpl: async () => {
      const pl = findPlaylist(S.open);
      if (!pl) return;
      haptic('medium');
      if (pl.isSpotify) {
        await deleteSpotifyPlaylistFromRootlist(pl.uri);
        S.spPl = S.spPl.filter((p) => p.id !== pl.id);
      } else {
        S.localPl = S.localPl.filter((p) => p.id !== pl.id);
        saveLocalMeta();
      }
      S.open = null;
      renderAllViews();
      toast('Playlist deleted');
    },
    rm_from_open: async (d) => {
      const trackId = d.id;
      const normRemoveId = normalizeTrackIdForCompare(trackId);
      const t = getTrack(trackId);
      haptic('medium');
      if (S.open === 'liked') {
        const prevIdx = S.spLikedIds.findIndex((x) => normalizeTrackIdForCompare(x) === normRemoveId);
        S.liked.delete(trackId);
        S.spLikedIds = S.spLikedIds.filter((x) => normalizeTrackIdForCompare(x) !== normRemoveId);
        saveLocalMeta();
        if (t && t.uri) setSpotifyTrackLiked(t.uri, false);
        renderLibIfVisible();
        if (PR.peekWeb && SPN.view === 'playlist') renderNormalShellPlaylist();
        updateUI();
        toast('Removed from Liked Songs', {
          actionLabel: 'Undo',
          onAction: async () => {
            S.liked.add(trackId);
            if (trackId && !S.spLikedIds.some((x) => normalizeTrackIdForCompare(x) === normRemoveId)) {
              const at = prevIdx >= 0 ? Math.min(prevIdx, S.spLikedIds.length) : 0;
              S.spLikedIds.splice(at, 0, trackId);
            }
            saveLocalMeta();
            if (t && t.uri) await setSpotifyTrackLiked(t.uri, true);
            renderLibIfVisible();
            if (PR.peekWeb && SPN.view === 'playlist') renderNormalShellPlaylist();
            updateUI();
            toast('Restored to Liked Songs');
          },
        });
        return;
      }
      const pl = findPlaylist(S.open);
      if (!pl) return;
      const origIdx = (pl.ids || []).findIndex((x) => normalizeTrackIdForCompare(x) === normRemoveId);
      pl.ids = (pl.ids || []).filter((x) => normalizeTrackIdForCompare(x) !== normRemoveId);
      if (pl.isSpotify && (t?.uri || normRemoveId)) {
        await mutateSpotifyPlaylistTracks(pl.id, 'REM', [t?.uri || `spotify:track:${normRemoveId}`]);
      } else {
        saveLocalMeta();
      }
      renderLibIfVisible();
      if (PR.peekWeb && SPN.view === 'playlist') renderNormalShellPlaylist();
      updateUI();
      toast(`Removed from ${pl.name}`, {
        actionLabel: 'Undo',
        onAction: async () => {
          if (!pl.ids) pl.ids = [];
          if (!isTrackInPlaylist(pl, t || trackId)) {
            const insertAt = origIdx >= 0 ? Math.min(origIdx, pl.ids.length) : pl.ids.length;
            pl.ids.splice(insertAt, 0, trackId);
          }
          if (pl.isSpotify && (t?.uri || normRemoveId)) {
            await mutateSpotifyPlaylistTracks(pl.id, 'ADD', [t?.uri || `spotify:track:${normRemoveId}`]);
          } else {
            saveLocalMeta();
          }
          renderLibIfVisible();
          if (PR.peekWeb && SPN.view === 'playlist') renderNormalShellPlaylist();
          updateUI();
          toast(`Restored to ${pl.name}`);
        },
      });
    },
    play: (d) => {
      const id = d.id;
      const list = S.tracks.length > 1 ? S.tracks.map((x) => x.id) : [id];
      const idx = Math.max(0, list.indexOf(id));
      playIds(list, idx);
    },
    toggle_like_id: (d) => {
      const t = getTrack(d.id) || getCurrentTrack();
      if (!t) return;
      haptic('light');
      const nowLiked = !S.liked.has(t.id);
      if (nowLiked) {
        S.liked.add(t.id);
        if (t.source === 'spotify' && !S.spLikedIds.includes(t.id)) S.spLikedIds.unshift(t.id);
      } else {
        S.liked.delete(t.id);
        S.spLikedIds = S.spLikedIds.filter((x) => x !== t.id);
      }
      saveLocalMeta();
      if (t.uri) setSpotifyTrackLiked(t.uri, nowLiked);
      updateUI();
      renderLibIfVisible();
      toast(nowLiked ? 'Added to Favorites' : 'Removed from Favorites');
    },
    like: () => {
      const t = getCurrentTrack();
      if (!t) return;
      ACT.toggle_like_id({ id: t.id });
    },
    share_track_id: async (d) => {
      const t = getTrack(d.id) || getCurrentTrack();
      if (!t) return;
      const shareUrl = t.uri ? `https://open.spotify.com/track/${t.uri.split(':').pop()}` : '';
      if (pageWin.AndroidMedia && typeof pageWin.AndroidMedia.shareSong === 'function') {
        pageWin.AndroidMedia.shareSong(t.title, t.artist || '', shareUrl);
        return;
      }
      const txt = shareUrl ? `${t.title} – ${t.artist}\n${shareUrl}` : `${t.title} – ${t.artist}`;
      try {
        if (navigator.share) await navigator.share({ title: t.title, text: txt, url: shareUrl || undefined });
        else if (navigator.clipboard) { await navigator.clipboard.writeText(txt); toast('Copied to clipboard'); }
      } catch { toast('Sharing unavailable'); }
    },
    shuf: (d) => {
      if (d && d.mode) {
        setShuffleMode(d.mode);
        updateUI();
        toast(SHUFFLE_LABELS[S.shuffleMode] || 'No Shuffle');
      } else {
        cycleShuffleMode();
      }
    },
    rep: () => {
      haptic('light');
      S.rep = (S.rep + 1) % 3;
      PR.repeatMode = S.rep;
      savePR();
      if (S.engine === 'spotify') {
        try {
          const pApi = getMwebBridges().playerApi;
          if (pApi && typeof pApi.setRepeat === 'function') Promise.resolve(pApi.setRepeat(S.rep)).catch(() => { });
        } catch { }
        dispatchSpotifyStoreAction({ type: 'SET_REPEAT', repeat: S.rep });
        if (!spRestPremiumBlocked && AUTH.accessToken && AUTH.deviceId) {
          const repState = ['off', 'context', 'track'][S.rep] || 'off';
          pageFetch(`https://api.spotify.com/v1/me/player/repeat?state=${repState}&device_id=${encodeURIComponent(AUTH.deviceId)}`, {
            method: 'PUT',
            headers: spHeaders(false),
          }).then((r) => { if (r.status === 403) spRestPremiumBlocked = true; }).catch(() => { });
        }
      }
      savePlaybackResumeState(true);
      refreshQueueViewsIfOpen();
      updateUI();
      toast(['Repeat off', 'Repeat all', 'Repeat one'][S.rep]);
    },
    sp_logout: () => {
      haptic('medium');
      AUTH.accessToken = null;
      AUTH.clientToken = null;
      AUTH.isAnonymous = true;
      AUTH.username = '';
      AUTH.displayName = '';
      AUTH.pfpUrl = '';
      S.spPl = [];
      S.spRecent = [];
      S.spHomeShelves = [];
      S.spLikedIds = [];
      S.spActiveTrack = null;
      S.tracks = S.tracks.filter((x) => x.source === 'local');
      S.trackMap.clear();
      S.tracks.forEach((x) => S.trackMap.set(x.id, x));
      S.queue = [];
      S.upNext = [];
      S.qi = -1;
      S.open = null;
      clearSpotifySessionStorageKeepPrefs();
      S.guestDismissed = false;
      closeModal();
      closeNormalModal();
      closeNormalSpotifyOverlays();
      renderAllViews();
      updateUI();
      if (pageWin.AndroidMedia && typeof pageWin.AndroidMedia.signOut === 'function') {
        pageWin.AndroidMedia.signOut();
      } else {
        toast('Signed out');
      }
    },
  };

  async function removeTrackCompletely(t) {
    if (!t) return;
    S.tracks = S.tracks.filter((x) => x.id !== t.id);
    S.trackMap.delete(t.id);
    S.queue = S.queue.filter((x) => x !== t.id);
    S.upNext = S.upNext.filter((x) => x !== t.id);
    S.liked.delete(t.id);
    S.spLikedIds = S.spLikedIds.filter((x) => x !== t.id);
    for (const pl of [...S.spPl, ...S.localPl]) {
      pl.ids = (pl.ids || []).filter((x) => x !== t.id);
    }
    if (t.source === 'local') await idbDeleteTrack(t.id);
    else if (t.uri) setSpotifyTrackLiked(t.uri, false);
    saveLocalMeta();
    renderAllViews();
    updateUI();
    toast(`Removed “${t.title}”`);
  }

  /* ================== SPOTIFY ANDROID 9.0.44.478 ENCORE NORMAL UI (#spn-shell) ================== */
  const SPN = {
    view: 'home',
    homeChip: 'All',
    libChip: 'All',
    libSort: 'Recents',
    libGrid: false,
    libFilter: '',
    searchQ: '',
    searchType: 'all',
    searchHits: [],
    searchCatalog: { tracks: [], artists: [], albums: [], playlists: [] },
    liveSearchOpen: false,
    openPlId: null,
    openArtistName: '',
    plSort: 'default',
    plFilter: '',
    plReordering: false,
    drawerOpen: false,
    sheetOpen: false,
    npOpen: false,
    lyricsOpen: false,
    queueOpen: false,
    whatsNewFilter: 'all',
    savedAnimTrackId: '',
    canvasMode: true,
  };

  function createNormalBlendPlaylist() {
    toggleNormalCreateSheet(false);
    const friendInp = el('input', { type: 'text', className: 'spn-fld', value: 'Maya', placeholder: "Friend's name or artist taste (e.g. Arijit, Weeknd)" });
    const goBtn = el('button', { type: 'button', className: 'btn-primary-green', style: 'width:100%', text: 'Create Shared Blend' });
    goBtn.addEventListener('click', async () => {
      const friendName = (friendInp.value || '').trim() || 'Maya';
      goBtn.disabled = true;
      goBtn.textContent = 'Blending Tastes…';
      const myTop = S.tracks.slice(0, 6);
      const friendHits = await searchSpotifyTracks(`${friendName} top hits`).catch(() => []);
      const merged = [];
      const seen = new Set();
      for (let i = 0; i < 8; i++) {
        if (myTop[i] && !seen.has(myTop[i].id)) { seen.add(myTop[i].id); merged.push(myTop[i]); }
        if (friendHits[i] && !seen.has(friendHits[i].id)) { seen.add(friendHits[i].id); merged.push(friendHits[i]); }
      }
      const matchPct = 76 + (hue(friendName) % 21);
      const plName = `${AUTH.displayName || 'Your'} + ${friendName} Blend`;
      const ids = merged.map((t) => t.id);
      const pl = {
        id: 'loc_blend_' + Date.now(),
        name: plName,
        owner: `${matchPct}% Taste Match · Blend`,
        description: `Shared Blend · ${matchPct}% taste match`,
        cover: merged[0]?.cover || '',
        ids,
        isLocal: true,
      };
      S.localPl.unshift(pl);
      saveLocalMeta();
      closeNormalModal();
      openNormalLibraryOverlay(pl.id);
      toast(`Blend created — ${matchPct}% taste match!`);
    });
    openNormalModal('Create a Blend', [
      el('p', { style: 'font-size:13px;color:var(--mut,#b3b3b3);margin-bottom:8px', text: 'Merge your listening history with a friend or favorite vibe into a shared playlist.' }),
      friendInp,
      goBtn,
    ]);
  }

  function openNormalScannerSheet() {
    const t = getCurrentTrack() || S.tracks[0];
    const bars = [14, 24, 34, 20, 42, 28, 16, 38, 46, 30, 18, 40, 26, 34, 16, 28, 38, 22, 14];
    const waveSvg = document.createElementNS(SVG_NS, 'svg');
    waveSvg.setAttribute('width', '200');
    waveSvg.setAttribute('height', '48');
    waveSvg.setAttribute('viewBox', '0 0 220 52');
    bars.forEach((h, i) => {
      const r = document.createElementNS(SVG_NS, 'rect');
      r.setAttribute('x', String(24 + i * 9));
      r.setAttribute('y', String(26 - h / 2));
      r.setAttribute('width', '5');
      r.setAttribute('height', String(h));
      r.setAttribute('rx', '2.5');
      r.setAttribute('fill', '#1ed760');
      waveSvg.appendChild(r);
    });
    const codeInp = el('input', { type: 'text', className: 'spn-fld', placeholder: 'Paste Spotify track/playlist URI or song name…' });
    const goScan = el('button', { type: 'button', className: 'btn-primary-green', style: 'width:100%', text: 'Scan & Play Match' });
    goScan.addEventListener('click', () => {
      const v = (codeInp.value || '').trim();
      closeNormalModal();
      if (v) {
        if (v.startsWith('spotify:track:')) startSpotifyPlayback({ uri: v });
        else openNormalLiveSearch(v);
      } else if (t) {
        playOneOffTrack(t);
        toast(`Played Spotify Code: ${t.title}`);
      }
    });
    openNormalModal('Scan a Spotify Code', [
      el('div', { style: 'text-align:center' }, [
        el('div', { style: 'font-size:12.5px;color:#b3b3b3;margin-bottom:14px', text: 'Scan a Spotify Wave Code or paste any track/playlist link.' }),
        el('div', { style: 'height:142px;border-radius:14px;background:#0a0a0a;border:2px dashed rgba(30,215,96,0.55);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;margin-bottom:14px' }, [
          waveSvg,
          el('span', { style: 'font-size:11px;color:#b3b3b3', text: t ? `Code: ${t.title} · ${t.artist || 'Spotify'}` : 'Spotify Code Ready' }),
        ]),
        codeInp,
        goScan,
      ]),
    ]);
  }

  function openNormalCreditsSheet(tr) {
    if (!tr) return;
    openNormalModal('Song Info & Pipeline', [
      el('div', { style: 'font-size:17px;font-weight:700;margin-bottom:12px', text: tr.title }),
      el('div', { style: 'margin-bottom:10px' }, [
        el('div', { style: 'font-size:12px;color:#b3b3b3;margin-bottom:2px', text: 'Performed by' }),
        el('div', { style: 'font-size:15px;font-weight:700', text: tr.artist || 'Artist' }),
      ]),
      el('div', { style: 'margin-bottom:10px' }, [
        el('div', { style: 'font-size:12px;color:#b3b3b3;margin-bottom:2px', text: 'Album / Release' }),
        el('div', { style: 'font-size:15px', text: tr.album || 'Single' }),
      ]),
      buildLiveAudioPipelineCard(tr),
    ]);
  }

  function openNormalShareSheet(tr) {
    if (!tr) return;
    const shareUrl = tr.uri ? `https://open.spotify.com/track/${tr.uri.split(':').pop()}` : '';
    const targets = [
      ['spCopyAlt', 'Copy link'],
      ['spWhatsApp', 'WhatsApp'],
      ['spInstagram', 'Instagram'],
      ['spTiktok', 'Stories'],
      ['spTwitterX', 'X'],
      ['spFacebook', 'More'],
    ];
    const [c1] = trackColors(tr);
    const card = el('div', { style: `display:flex;flex-direction:column;align-items:center;padding:16px;border-radius:12px;background:linear-gradient(155deg,${c1 || '#2b476b'},#181818);margin-bottom:14px` }, [
      makeSpnCover(tr.title, tr.cover, tr.id),
      el('div', { style: 'font-size:16px;font-weight:800;text-align:center;margin-top:10px', text: tr.title }),
      el('div', { style: 'font-size:12px;color:rgba(255,255,255,.78);margin-top:2px', text: `Song · ${tr.artist || 'Spotify'}` }),
    ]);
    card.querySelector('.spn-c').style.width = '88px';
    card.querySelector('.spn-c').style.height = '88px';
    card.querySelector('.spn-c').style.borderRadius = '6px';

    const row = el('div', { className: 'share-targets-row' }, targets.map(([icName, lbl]) => {
      const item = el('button', { type: 'button', className: 'share-target' }, [
        el('div', { className: 'share-target-icon' }, [svgIc(icName)]),
        el('span', { className: 'share-target-label', text: lbl }),
      ]);
      item.addEventListener('click', () => {
        closeNormalModal();
        if (lbl === 'Copy link') {
          try { navigator.clipboard?.writeText(shareUrl || `${tr.title} - ${tr.artist}`); } catch { }
          toast('Link copied to clipboard');
        } else if (lbl === 'Instagram' || lbl === 'Stories') {
          shareLyricQuoteCard(tr);
        } else {
          ACT.share_track_id({ id: tr.id });
        }
      });
      return item;
    }));
    openNormalModal('Share', [card, row]);
  }

  function openNormalDevicesAndFxSheet() {
    const spBadge = PR.spatialMode === '8d' ? '8D Orbit' : (PR.spatialMode === 'atmos' ? 'Dolby Atmos' : 'Standard');
    const eqLbl = (PR.eqPreset || 'flat').toUpperCase();
    const eqBtn = el('button', { type: 'button', className: 'st-row' }, [
      el('div', null, [el('b', { text: 'Equalizer (Curve Graph)' }), el('small', { text: `Current preset: ${eqLbl}` })]),
      el('span', { style: 'color:#1ed760;font-weight:700', text: 'Open ›' }),
    ]);
    eqBtn.addEventListener('click', () => openEqualizerModal());
    const fxBtn = el('button', { type: 'button', className: 'st-row' }, [
      el('div', null, [el('b', { text: 'Audio FX (8D & Dolby Atmos)' }), el('small', { text: `Active spatial: ${spBadge}${PR.bassBoost ? ' · Bass+' : ''}` })]),
      el('span', { style: 'color:#1ed760;font-weight:700', text: 'Open ›' }),
    ]);
    fxBtn.addEventListener('click', () => openAudioFxModal());
    const restartBtn = el('button', { type: 'button', className: 'st-row' }, [
      el('div', null, [el('b', { text: 'Restart Playback Engine' }), el('small', { text: 'Reset audio decoder & sync if stalled' })]),
      el('span', { style: 'color:#1ed760;font-weight:700', text: 'Restart' }),
    ]);
    restartBtn.addEventListener('click', () => {
      closeNormalModal();
      restartPlaybackEngine();
    });
    const connectSlot = el('div', { className: 'ch-grp', style: 'margin-bottom:12px' });
    openNormalModal('Connect to a device & Audio', [
      el('div', { style: 'display:flex;align-items:center;gap:12px;padding:12px;border-radius:12px;background:rgba(30,215,96,0.14);border:1px solid rgba(30,215,96,0.45);margin-bottom:12px' }, [
        svgIc('spDevices'),
        el('div', null, [
          el('div', { style: 'font-size:14.5px;font-weight:800;color:#1ed760', text: 'This Phone' }),
          el('div', { style: 'font-size:12px;color:#b3b3b3', text: `${spBadge} · EQ ${eqLbl}` }),
        ]),
      ]),
      connectSlot,
      el('div', { className: 'ch-grp' }, [eqBtn, fxBtn, restartBtn]),
    ]);
    callSpotifyService('ConnectDevicesAPI', 'getDevices').then((devs) => {
      if (!connectSlot.isConnected || !Array.isArray(devs) || !devs.length) return;
      clearEl(connectSlot);
      for (const dev of devs) {
        if (!dev?.id) continue;
        const row = el('button', { type: 'button', className: 'st-row' }, [
          el('div', null, [el('b', { text: dev.name || dev.type || 'Device' }), el('small', { text: dev.isActive ? 'Active Connect Device' : `${dev.type || 'Speaker'} · Tap to transfer` })]),
          el('span', { style: `font-weight:700;color:${dev.isActive ? '#1ed760' : '#b3b3b3'}`, text: dev.isActive ? 'Active' : 'Connect' }),
        ]);
        row.addEventListener('click', async () => {
          try {
            if (dev.isLocal) await callSpotifyService('ConnectTransferAPI', 'pullToLocalDevice', {});
            else await callSpotifyService('ConnectTransferAPI', 'transferPlayback', dev.id, { playOnTransfer: true });
            toast(`Switched playback to ${dev.name || 'device'}`);
            closeNormalModal();
          } catch {
            toast('Could not transfer device');
          }
        });
        connectSlot.appendChild(row);
      }
    }).catch(() => { });
  }

  let normalFixesInstalled = false;
  let spnSearchDebounce = null;
  let lastNpvArtistKey = '';

  function spnGrad(seed) {
    const h = hue(String(seed || 'spotify'));
    return `linear-gradient(135deg,hsl(${h} 60% 42%),hsl(${(h + 52) % 360} 55% 22%))`;
  }

  function makeSpnCover(title, cover, seed, cls = '') {
    const box = el('div', { className: `spn-c ${cls}`.trim(), style: `--g:${spnGrad(seed || title)}` });
    if (cover) {
      const img = el('img', { src: cover, alt: title || '' });
      img.addEventListener('error', () => {
        img.remove();
        box.textContent = (String(title || '♪').trim()[0] || '♪').toUpperCase();
      });
      box.appendChild(img);
    } else if (title) {
      box.textContent = (String(title).trim()[0] || '♪').toUpperCase();
    }
    return box;
  }

  function spnSaveBtn(trackId, onAfter) {
    const saved = Boolean(trackId && S.liked.has(trackId));
    const animating = SPN.savedAnimTrackId === trackId;
    const btn = el('button', {
      type: 'button',
      className: `save-morph-btn ${saved ? 'saved' : ''} ${animating ? 'animating' : ''}`.trim(),
      'aria-label': saved ? 'Remove from Liked Songs' : 'Save to Liked Songs',
    }, [svgIc(saved ? 'spCheckAltFill' : 'spPlusAlt')]);
    if (animating) {
      setTimeout(() => {
        if (SPN.savedAnimTrackId === trackId) SPN.savedAnimTrackId = '';
      }, 420);
    }
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (!trackId) return;
      SPN.savedAnimTrackId = trackId;
      ACT.toggle_like_id({ id: trackId });
      if (typeof onAfter === 'function') onAfter();
    });
    return btn;
  }

  function makeNormalTrackRow(tr, ctxIds, ctxUri = null, rankNum = null, showPlays = false) {
    const cur = getCurrentTrack();
    const isCur = Boolean(cur && cur.id === tr.id);
    const eqNode = el('span', { className: `play-eq ${isCur ? 'show' : ''} ${isCur && isCurrentPaused() ? 'paused' : ''}`.trim() }, [el('s'), el('s'), el('s')]);
    const dotsBtn = el('button', { type: 'button', className: 'icon-btn subdued', style: 'width:32px;height:32px', 'aria-label': `Options for ${tr.title}` }, [svgIc('spMoreAndroid')]);
    dotsBtn.addEventListener('pointerdown', (e) => e.stopPropagation());
    dotsBtn.addEventListener('touchstart', (e) => e.stopPropagation(), { passive: true });
    dotsBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      openNormalTrackSheet(tr);
    });
    const subParts = [];
    if (tr.explicit) {
      const exp = svgIc('spExplicit');
      exp.style.width = '13px';
      exp.style.height = '13px';
      exp.style.flexShrink = '0';
      subParts.push(exp);
    }
    const artistTxt = tr.artist || 'Spotify';
    subParts.push(artistTxt);

    const kids = [];
    if (rankNum !== null) {
      kids.push(el('div', { className: 'popular-rank', style: isCur ? 'color:var(--green);font-weight:700' : '' }, [String(rankNum)]));
    }
    kids.push(makeSpnCover(tr.title, tr.cover, tr.id));
    kids.push(el('div', { className: 'spn-tmeta' }, [
      el('div', { style: 'display:flex;align-items:center;gap:6px;min-width:0' }, [eqNode, el('b', { text: tr.title, style: 'flex:1;min-width:0' })]),
      el('span', { className: 'spn-sub', style: 'display:flex;align-items:center;gap:5px' }, subParts),
    ]));
    kids.push(spnSaveBtn(tr.id));
    kids.push(dotsBtn);

    const row = el('div', {
      className: `spn-track ${isCur ? 'cur' : ''}`.trim(),
      role: 'button',
      tabindex: '0',
      'data-track-id': tr.id,
    }, kids);
    row.addEventListener('click', () => {
      haptic('light');
      if (ctxUri === '__oneoff__' || !(Array.isArray(ctxIds) && ctxIds.length)) {
        playOneOffTrack(tr);
      } else {
        const idx = ctxIds.indexOf(tr.id);
        if (idx < 0) playOneOffTrack(tr);
        else playIds(ctxIds, idx, { contextUri: ctxUri });
      }
      updateUI();
    });
    return row;
  }

  function ensureNormalShell() {
    let shell = document.getElementById('spn-shell');
    if (shell) return shell;
    if (!document.body) return null;

    const views = [
      el('section', { className: 'spn-view on', id: 'spn-home' }),
      el('section', { className: 'spn-view', id: 'spn-search' }),
      el('section', { className: 'spn-view', id: 'spn-library' }),
      el('div', { className: 'live-search-overlay', id: 'spn-live-search' }),
      el('section', { className: 'push-screen', id: 'spn-playlist' }),
      el('section', { className: 'push-screen', id: 'spn-artist' }),
      el('section', { className: 'push-screen', id: 'spn-stats' }),
      el('section', { className: 'push-screen', id: 'spn-edit' }),
      el('section', { className: 'push-screen', id: 'spn-settings' }),
      el('section', { className: 'push-screen', id: 'spn-profile' }),
      el('section', { className: 'push-screen', id: 'spn-whatsnew' }),
      el('section', { className: 'push-screen', id: 'spn-recents' }),
    ];
    const mainViewport = el('div', { className: 'main-viewport' }, views);

    const scrim = el('div', { className: 'spn-scrim', id: 'spn-scrim' });
    scrim.addEventListener('click', () => {
      closeNormalDrawer();
      toggleNormalCreateSheet(false);
    });
    const drawer = el('aside', { className: 'account-drawer', id: 'spn-drawer' });

    const mini = el('div', { className: 'mini-player', id: 'spn-mini' });
    mini.addEventListener('pointerdown', (e) => e.stopPropagation());
    mini.addEventListener('touchstart', (e) => e.stopPropagation(), { passive: true });
    const miniWrap = el('div', { className: 'mini-player-wrap' }, [mini]);

    const navTabs = [
      ['home', 'Home', 'spHome', 'spHomeActive'],
      ['search', 'Search', 'spSearch', 'spSearchActive'],
      ['library', 'Your Library', 'spLibrary', 'spLibraryActive'],
      ['create', 'Create', 'spPlus', 'spPlus'],
    ].map(([v, label, icNorm, icAct]) => {
      const b = el('button', {
        type: 'button',
        className: `nav-item ${v === 'home' ? 'active' : ''}`.trim(),
        'data-v': v,
        'aria-label': label,
      }, [svgIc(v === 'home' ? icAct : icNorm), el('span', { text: label })]);
      b._icNorm = icNorm;
      b._icAct = icAct;
      b.addEventListener('pointerdown', (e) => e.stopPropagation());
      b.addEventListener('touchstart', (e) => e.stopPropagation(), { passive: true });
      b.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        haptic('light');
        if (v === 'create') {
          toggleNormalCreateSheet(!SPN.sheetOpen);
          return;
        }
        toggleNormalCreateSheet(false);
        SPN.liveSearchOpen = false;
        document.getElementById('spn-live-search')?.classList.remove('on');
        spnShow(v);
      });
      return b;
    });
    const nav = el('nav', { className: 'bottom-nav', id: 'spn-nav', 'aria-label': 'Primary Navigation' }, navTabs);
    const navWrap = el('div', { className: 'bottom-nav-wrap' }, [nav]);
    navWrap.addEventListener('pointerdown', (e) => e.stopPropagation());
    navWrap.addEventListener('touchstart', (e) => e.stopPropagation(), { passive: true });

    const np = el('div', { className: 'spn-np', id: 'spn-np' });
    const lyr = el('div', { className: 'spn-np spn-lyrics', id: 'spn-lyrics' });
    const qOverlay = el('div', { className: 'spn-np', id: 'spn-queue' });

    const sheet = el('div', { className: 'bottom-sheet', id: 'spn-sheet' });
    sheet.appendChild(el('div', { className: 'sheet-handle' }));
    const sheetRows = [
      ['spPlaylist', 'Playlist', 'Build a playlist with songs or local files', '', () => { toggleNormalCreateSheet(false); openNormalCreatePlaylistModal(); }],
      ['spAddToPlaylist', 'Import Local Audio', 'Add MP3, M4A, WAV, or FLAC to Local Songs', '', () => { toggleNormalCreateSheet(false); ACT.add(); }],
      ['spBlend', 'Blend', 'Combine tastes in a shared playlist', '', () => createNormalBlendPlaylist()],
    ];
    for (const [icName, t, sub, betaTxt, fn] of sheetRows) {
      const titleRow = el('div', { className: 'create-title-row' }, [
        t,
        ...(betaTxt ? [el('span', { className: 'beta-pill', text: betaTxt })] : []),
      ]);
      const btn = el('button', { type: 'button', className: 'create-item' }, [
        el('div', { className: 'create-icon-circle' }, [svgIc(icName)]),
        el('div', null, [
          titleRow,
          el('div', { className: 'create-desc', text: sub }),
        ]),
      ]);
      btn.addEventListener('click', fn);
      sheet.appendChild(btn);
    }

    const modal = el('div', { className: 'spn-modal-back', id: 'spn-modal' });
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeNormalModal();
    });

    const app = el('div', { id: 'spn-app' }, [
      mainViewport,
      el('div', { className: 'bottom-gradient-overlay' }),
      miniWrap,
      navWrap,
      scrim,
      drawer,
      np,
      lyr,
      qOverlay,
      sheet,
      modal,
      el('div', { className: 'spn-toast', id: 'spn-toast' }),
    ]);

    app.addEventListener('click', (e) => {
      if (SPN.sheetOpen && !e.target.closest('#spn-sheet') && !e.target.closest('[data-v="create"]')) {
        toggleNormalCreateSheet(false);
      }
    });

    shell = el('div', { id: 'spn-shell', 'data-amoled': PR.amoled ? '1' : '0' }, [app]);
    document.body.appendChild(shell);
    const resolvedTheme = PR.th === 'auto' ? (mqDark.matches ? 'dark' : 'light') : PR.th;
    const accent = PR.ac || '#fa2d48';
    setDataAttr(shell, 'theme', resolvedTheme);
    setDataAttr(shell, 'amoled', PR.amoled ? '1' : '0');
    shell.style.setProperty('--ac', accent);
    shell.style.setProperty('--green', accent);
    shell.style.setProperty('--bright-accent', accent);
    const attachSwipeDown = (panel, onClose) => {
      let sy = 0;
      panel.addEventListener('touchstart', (e) => {
        sy = (panel.scrollTop <= 2 && e.touches?.[0]) ? e.touches[0].clientY : 0;
      }, { passive: true });
      panel.addEventListener('touchend', (e) => {
        if (sy && e.changedTouches?.[0] && e.changedTouches[0].clientY - sy > 75) onClose();
        sy = 0;
      }, { passive: true });
    };
    attachSwipeDown(np, closeNormalNP);
    attachSwipeDown(lyr, () => { SPN.lyricsOpen = false; lyr.classList.remove('on'); });
    attachHorizontalSwipeSkip(mini);
    return shell;
  }

  function ensureNormalRoot() { return ensureNormalShell(); }

  function toggleNormalCreateSheet(open) {
    ensureNormalShell();
    SPN.sheetOpen = Boolean(open);
    document.getElementById('spn-sheet')?.classList.toggle('on', SPN.sheetOpen);
    document.getElementById('spn-scrim')?.classList.toggle('on', SPN.sheetOpen || SPN.drawerOpen);
  }

  function openNormalDrawer() {
    ensureNormalShell();
    renderNormalDrawer();
    SPN.drawerOpen = true;
    document.getElementById('spn-drawer')?.classList.add('on');
    document.getElementById('spn-scrim')?.classList.add('on');
  }

  function closeNormalDrawer() {
    SPN.drawerOpen = false;
    document.getElementById('spn-drawer')?.classList.remove('on');
    if (!SPN.sheetOpen) document.getElementById('spn-scrim')?.classList.remove('on');
  }

  function closeNormalModal() {
    stopSongInfoPipelineTimer();
    const m = document.getElementById('spn-modal');
    if (m) m.classList.remove('on');
  }

  function closeNormalSpotifyOverlays() {
    spnInitialRendered = false;
    lastNormalMiniSig = '';
    lastNormalNpSig = '';
    SPN.drawerOpen = false;
    SPN.sheetOpen = false;
    SPN.npOpen = false;
    SPN.lyricsOpen = false;
    SPN.queueOpen = false;
    SPN.liveSearchOpen = false;
    ['spn-drawer', 'spn-scrim', 'spn-sheet', 'spn-modal', 'spn-np', 'spn-lyrics', 'spn-queue', 'spn-live-search'].forEach((id) => {
      document.getElementById(id)?.classList.remove('on');
    });
  }

  function openNormalModal(title, bodyNodes) {
    ensureNormalShell();
    const wrap = document.getElementById('spn-modal');
    if (!wrap) return;
    clearEl(wrap);
    const closeBtn = el('button', { type: 'button', className: 'icon-btn', 'aria-label': 'Close' }, [svgIc('spX')]);
    closeBtn.addEventListener('click', closeNormalModal);
    const card = el('div', { className: 'spn-modal-card' }, [
      el('div', { style: 'display:flex;align-items:center;justify-content:space-between;margin-bottom:14px' }, [
        el('b', { style: 'font-size:18px', text: title }),
        closeBtn,
      ]),
      ...bodyNodes,
    ]);
    wrap.appendChild(card);
    wrap.classList.add('on');
  }

  const SPN_PUSH_VIEWS = new Set(['playlist', 'artist', 'stats', 'edit', 'settings', 'ai', 'profile', 'whatsnew', 'recents']);

  function spnShow(v, navKey) {
    ensureNormalShell();
    SPN.view = v || 'home';
    const isPush = SPN_PUSH_VIEWS.has(SPN.view);
    const baseTab = isPush ? (navKey || (SPN.view === 'playlist' || SPN.view === 'edit' ? 'library' : (SPN.view === 'artist' ? 'search' : 'home'))) : SPN.view;

    document.querySelectorAll('#spn-shell .spn-view').forEach((node) => {
      node.classList.toggle('on', node.id === `spn-${baseTab}`);
    });
    document.querySelectorAll('#spn-shell .push-screen').forEach((node) => {
      node.classList.toggle('on', node.id === `spn-${SPN.view}`);
    });
    document.querySelectorAll('#spn-nav button').forEach((b) => {
      const act = b.dataset.v === (navKey || baseTab);
      b.classList.toggle('active', act);
      if (b._icNorm && b._icAct) {
        const ic = svgIc(act ? b._icAct : b._icNorm);
        const old = b.querySelector('svg');
        if (old) b.replaceChild(ic, old);
      }
    });
    const viewEl = document.getElementById(`spn-${SPN.view}`);
    if (viewEl) viewEl.scrollTop = 0;

    if (SPN.view === 'home') renderNormalHome();
    else if (SPN.view === 'search') renderNormalSearch();
    else if (SPN.view === 'library') renderNormalLibrary();
    else if (SPN.view === 'playlist') renderNormalShellPlaylist();
    else if (SPN.view === 'artist') renderNormalArtist();
    else if (SPN.view === 'stats') renderNormalStats();
    else if (SPN.view === 'settings') renderNormalSettings();
    else if (SPN.view === 'profile') renderNormalProfile();
    else if (SPN.view === 'whatsnew') renderNormalWhatsNew();
    else if (SPN.view === 'recents') renderNormalRecents();
  }

  function openNormalArtistView(name, infoOpt = null) {
    if (!name) return;
    if (infoOpt && infoOpt.name) {
      const aKey = normalizeArtistKey(infoOpt.name) || infoOpt.name.toLowerCase();
      const prevCached = artistInfoCache.get(aKey);
      if (!prevCached || infoOpt.verified || infoOpt.topTracks?.length) {
        artistInfoCache.set(aKey, {
          ...prevCached,
          ...infoOpt,
          image: (prevCached?.verified && prevCached?.image) ? prevCached.image : (infoOpt.verified ? infoOpt.image : (prevCached?.image || '')),
        });
      }
    }
    SPN.openArtistName = name;
    SPN.liveSearchOpen = false;
    document.getElementById('spn-live-search')?.classList.remove('on');
    spnShow('artist', 'search');
  }

  function renderNormalArtist() {
    const box = document.getElementById('spn-artist');
    if (!box) return;
    clearEl(box);
    if (!SPN.openArtistName) {
      spnShow('home');
      return;
    }
    box.appendChild(buildArtistPageNode(SPN.openArtistName, {
      spn: true,
      onBack: () => {
        SPN.openArtistName = '';
        spnShow('home');
      },
    }));
  }

  function renderNormalStats() {
    const box = document.getElementById('spn-stats');
    if (!box) return;
    clearEl(box);
    const backBtn = el('button', { type: 'button', className: 'icon-btn', 'aria-label': 'Back' }, [svgIc('spArrowLeft')]);
    backBtn.addEventListener('click', () => spnShow('home'));
    box.appendChild(el('div', { className: 'push-sticky-topbar' }, [
      backBtn,
      el('span', { style: 'font-size:17px;font-weight:700', text: 'Listening stats' }),
    ]));
    const body = el('div', { style: 'padding:10px 16px 24px' }, buildStatsNodes());
    box.appendChild(body);
  }

  function renderNormalProfile() {
    const box = document.getElementById('spn-profile');
    if (!box) return;
    clearEl(box);
    const backBtn = el('button', { type: 'button', className: 'icon-btn', 'aria-label': 'Back' }, [svgIc('spArrowLeft')]);
    backBtn.addEventListener('click', () => spnShow('home'));
    const gearBtn = el('button', { type: 'button', className: 'icon-btn', 'aria-label': 'Settings' }, [svgIc('spGears')]);
    gearBtn.addEventListener('click', () => spnShow('settings', 'home'));
    const dName = AUTH.displayName || AUTH.username || 'Listener';
    const userPls = getAllPlaylists();
    const followed = Array.isArray(PR.followedArtists) ? PR.followedArtists : [];

    box.appendChild(el('div', { className: 'detail-hero', style: '--detail-color:#5b4275' }, [
      el('div', { className: 'detail-back-row' }, [backBtn, gearBtn]),
      el('div', { style: 'display:flex;align-items:center;gap:16px;margin-bottom:10px' }, [
        el('div', { className: 'avatar-btn', style: 'width:76px;height:76px;font-size:30px;margin:0' }, [
          AUTH.pfpUrl ? el('img', { src: AUTH.pfpUrl, alt: dName }) : dName[0].toUpperCase(),
        ]),
        el('div', null, [
          el('h1', { style: 'font-size:24px;font-weight:800', text: dName }),
          el('div', { style: 'font-size:12.5px;color:var(--text-subdued);margin-top:4px', text: `${userPls.length} playlists · ${followed.length} following` }),
        ]),
      ]),
    ]));

    if (userPls.length) {
      box.appendChild(el('div', { className: 'section-header', style: 'padding-top:10px' }, [el('h2', { className: 'section-title', style: 'font-size:18px', text: 'Playlists' })]));
      const list = el('div', { style: 'padding:0 16px 18px;display:flex;flex-direction:column;gap:10px' });
      for (const p of userPls.slice(0, 8)) {
        const row = el('button', { type: 'button', className: 'spn-lib' }, [
          makeSpnCover(p.name, p.cover, p.id),
          el('div', null, [el('b', { text: p.name }), el('span', { text: `${p.ids?.length || p.count || 0} songs` })]),
        ]);
        row.addEventListener('click', () => openNormalLibraryOverlay(p.id));
        list.appendChild(row);
      }
      box.appendChild(list);
    }

    if (followed.length) {
      box.appendChild(el('div', { className: 'section-header' }, [el('h2', { className: 'section-title', style: 'font-size:18px', text: 'Following' })]));
      const row = el('div', { className: 'carousel-row' });
      for (const fName of followed.slice(0, 12)) {
        const cap = fName.split(' ').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
        const trHit = S.tracks.find((x) => trackMatchesArtistName(x, cap));
        const card = el('button', { type: 'button', className: 'media-card artist' }, [
          el('div', { className: 'media-card-art-wrap circle' }, [
            trHit?.cover ? el('img', { className: 'media-card-art', src: trHit.cover, alt: cap }) : el('div', { style: 'display:grid;place-items:center;height:100%;font-weight:800;font-size:28px', text: cap[0] }),
          ]),
          el('div', { className: 'media-card-title', text: cap }),
        ]);
        card.addEventListener('click', () => openNormalArtistView(cap));
        row.appendChild(card);
      }
      box.appendChild(row);
    }
  }

  function renderNormalWhatsNew() {
    const box = document.getElementById('spn-whatsnew');
    if (!box) return;
    clearEl(box);
    const backBtn = el('button', { type: 'button', className: 'icon-btn', 'aria-label': 'Back' }, [svgIc('spArrowLeft')]);
    backBtn.addEventListener('click', () => spnShow('home'));
    box.appendChild(el('div', { className: 'push-sticky-topbar' }, [
      backBtn,
      el('span', { style: 'font-size:18px;font-weight:700', text: "What's New" }),
    ]));
    box.appendChild(el('p', { style: 'padding:6px 16px 14px;font-size:13px;color:var(--text-subdued)', text: 'Recent additions and tracks from artists & playlists in your library.' }));
    const list = el('div', { style: 'padding:0 16px 24px' });
    const recentTracks = (S.tracks || []).slice(0, 20);
    const ids = recentTracks.map((x) => x.id);
    if (recentTracks.length) {
      for (const tr of recentTracks) list.appendChild(makeNormalTrackRow(tr, ids, null));
    } else {
      list.appendChild(el('div', { className: 'spn-empty' }, [el('b', { text: 'Nothing new yet' }), el('p', { text: 'Play or search tracks to populate your updates.' })]));
    }
    box.appendChild(list);
  }

  function renderNormalRecents() {
    const box = document.getElementById('spn-recents');
    if (!box) return;
    clearEl(box);
    const backBtn = el('button', { type: 'button', className: 'icon-btn', 'aria-label': 'Back' }, [svgIc('spArrowLeft')]);
    backBtn.addEventListener('click', () => spnShow('home'));
    box.appendChild(el('div', { className: 'push-sticky-topbar' }, [
      backBtn,
      el('span', { style: 'font-size:18px;font-weight:700', text: 'Recents' }),
    ]));
    const recIds = [...new Set([...(STATS.recentHistory || []), ...(S.spRecent || [])])];
    const recTracks = recIds.map((id) => getTrack(id)).filter(Boolean);
    const list = el('div', { style: 'padding:8px 16px 24px' });
    if (recTracks.length) {
      const ctxIds = recTracks.map((x) => x.id);
      for (const tr of recTracks) list.appendChild(makeNormalTrackRow(tr, ctxIds, null));
    } else {
      list.appendChild(el('div', { className: 'spn-empty' }, [el('b', { text: 'No recent plays' }), el('p', { text: 'Songs you listen to will appear here.' })]));
    }
    box.appendChild(list);
  }

  let lastNormalQueueSig = '';

  function getNormalQueueContextTitle() {
    const uri = S.activeContextUri || '';
    if (uri.includes(':collection')) return 'Liked Songs';
    if (uri) {
      const hit = (typeof getAllPlaylists === 'function' ? getAllPlaylists() : []).find((p) => p.uri === uri || p.id === uri);
      if (hit?.name) return hit.name;
    }
    if (SPN.openPlId) {
      const hitPl = (typeof getAllPlaylists === 'function' ? getAllPlaylists() : []).find((p) => p.id === SPN.openPlId || p.uri === SPN.openPlId);
      if (hitPl?.name) return hitPl.name;
    }
    const cur = getCurrentTrack();
    if (cur?.album && !isInvalidArtistName(cur.album)) return cur.album;
    return 'Queue';
  }

  function ensureNormalQueueSelectionSet() {
    if (!(SPN.queueSelected instanceof Set)) SPN.queueSelected = new Set();
    return SPN.queueSelected;
  }

  function pruneStaleNormalQueueSelections(upItems, ctxItems) {
    const sel = ensureNormalQueueSelectionSet();
    if (!sel.size) return;
    const valid = new Set();
    upItems.forEach((item) => valid.add(`up:${item.upIdx}:${item.id}`));
    ctxItems.forEach((item) => valid.add(`ctx:${item.qIdx}:${item.id}`));
    for (const key of [...sel]) {
      if (!valid.has(key)) sel.delete(key);
    }
  }

  function renderNormalQueueBottom() {
    const bottom = document.getElementById('spn-queue-bottom');
    if (!bottom) return;
    clearEl(bottom);
    const sel = ensureNormalQueueSelectionSet();
    if (sel.size > 0) {
      bottom.classList.add('selecting');
      const cancelBtn = el('button', { type: 'button', className: 'spnq-cancel-btn', text: 'Cancel' });
      cancelBtn.addEventListener('click', () => {
        sel.clear();
        renderNormalQueue({ force: true });
      });
      const removeBtn = el('button', {
        type: 'button',
        className: 'spnq-remove-btn',
        id: 'spnq-remove-btn',
        text: sel.size > 1 ? `REMOVE (${sel.size})` : 'REMOVE',
      });
      removeBtn.addEventListener('click', () => removeSelectedFromNormalQueue());
      bottom.appendChild(cancelBtn);
      bottom.appendChild(removeBtn);
      return;
    }
    bottom.classList.remove('selecting');
    const paused = isCurrentPaused();
    const shufMode = S.shuffleMode || 'off';
    const shufActive = shufMode !== 'off';
    const shufBtn = el('button', {
      type: 'button',
      className: `spnq-ctl-btn ${shufActive ? '' : 'dim'}`.trim(),
      'aria-label': SHUFFLE_LABELS[shufMode] || 'Shuffle',
      style: shufMode === 'smart' ? 'color:#4aa3ff' : (shufMode === 'shuffle' ? 'color:var(--green,#1ed760)' : ''),
    }, [svgIc(shufMode === 'smart' ? 'spShuffleSmart' : 'spShuffle')]);
    shufBtn.addEventListener('click', () => {
      cycleShuffleMode();
      renderNormalQueue({ force: true });
    });

    const prevBtn = el('button', { type: 'button', className: 'spnq-ctl-btn', 'aria-label': 'Previous' }, [svgIc('spSkipBack')]);
    prevBtn.addEventListener('click', () => {
      step(-1);
      setTimeout(() => { if (SPN.queueOpen) renderNormalQueue({ force: true }); }, 40);
    });

    const playBtn = el('button', {
      type: 'button',
      className: 'spnq-play-btn spn-lp',
      id: 'spnq-play-btn',
      'aria-label': paused ? 'Play' : 'Pause',
    }, [svgIc(paused ? 'spPlay' : 'spPause')]);
    playBtn.addEventListener('click', () => {
      ACT.play();
      if (SPN.queueOpen) renderNormalQueue({ force: true });
    });

    const nextBtn = el('button', { type: 'button', className: 'spnq-ctl-btn', 'aria-label': 'Next' }, [svgIc('spSkipForward')]);
    nextBtn.addEventListener('click', () => {
      step(1);
      setTimeout(() => { if (SPN.queueOpen) renderNormalQueue({ force: true }); }, 40);
    });

    const repMode = S.rep || 0;
    const repBtn = el('button', {
      type: 'button',
      className: `spnq-ctl-btn ${repMode > 0 ? '' : 'dim'}`.trim(),
      'aria-label': 'Repeat',
      style: repMode > 0 ? 'color:var(--green,#1ed760)' : '',
    }, [svgIc(repMode === 2 ? 'spRepeatOnce' : 'spRepeat')]);
    repBtn.addEventListener('click', () => {
      ACT.rep();
      renderNormalQueueBottom();
    });

    bottom.appendChild(shufBtn);
    bottom.appendChild(prevBtn);
    bottom.appendChild(playBtn);
    bottom.appendChild(nextBtn);
    bottom.appendChild(repBtn);
  }

  function removeSelectedFromNormalQueue() {
    const sel = ensureNormalQueueSelectionSet();
    if (!sel.size) return;
    const upIdxToDel = [];
    const ctxIdxToDel = [];
    for (const token of sel) {
      const firstColon = token.indexOf(':');
      const secondColon = token.indexOf(':', firstColon + 1);
      if (firstColon < 0 || secondColon < 0) continue;
      const kind = token.slice(0, firstColon);
      const idx = Number(token.slice(firstColon + 1, secondColon));
      const trackId = token.slice(secondColon + 1);
      if (!Number.isInteger(idx) || idx < 0) continue;
      if (kind === 'up' && S.upNext[idx] === trackId) upIdxToDel.push(idx);
      else if (kind === 'ctx' && idx > (S.qi || 0) && S.queue[idx] === trackId) ctxIdxToDel.push(idx);
    }
    let removed = 0;
    upIdxToDel.sort((a, b) => b - a).forEach((idx) => {
      if (idx >= 0 && idx < S.upNext.length) {
        S.upNext.splice(idx, 1);
        removed++;
      }
    });
    ctxIdxToDel.sort((a, b) => b - a).forEach((idx) => {
      if (idx > (S.qi || 0) && idx < S.queue.length) {
        const [removedId] = S.queue.splice(idx, 1);
        removed++;
        if (removedId && Array.isArray(S.origQueue)) {
          const origIdx = S.origQueue.lastIndexOf(removedId);
          if (origIdx >= 0 && !S.queue.includes(removedId)) S.origQueue.splice(origIdx, 1);
        }
      }
    });
    sel.clear();
    savePlaybackResumeState(true);
    lastNormalQueueSig = '';
    renderNormalQueue({ force: true });
    const qPane = document.getElementById('q');
    if (qPane && document.getElementById('full')?.classList.contains('open') && S.mode === 'q') {
      renderQueuePane();
    }
    if (SPN.npOpen) renderNormalNP();
    if (removed > 0) toast(`Removed ${removed} song${removed > 1 ? 's' : ''} from queue`);
  }

  function attachSpnqDragHandlers(listEl, gripEl, rowEl, fromIndex, onMove) {
    gripEl.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const rows = [...listEl.querySelectorAll('.spnq-row')];
      if (rows.length < 2) return;
      const rowH = Math.max(52, rows[0].getBoundingClientRect().height || 58);
      const startY = e.clientY;
      let targetIdx = fromIndex;
      rowEl.classList.add('dragging');
      try { gripEl.setPointerCapture(e.pointerId); } catch { }

      const onMovePtr = (ev) => {
        const dy = ev.clientY - startY;
        rowEl.style.transform = `translate3d(0, ${dy}px, 0)`;
        const nextIdx = Math.max(0, Math.min(rows.length - 1, fromIndex + Math.round(dy / rowH)));
        targetIdx = nextIdx;
        rows.forEach((r, idx) => {
          if (r === rowEl) return;
          if (fromIndex < nextIdx && idx > fromIndex && idx <= nextIdx) {
            r.style.transform = `translate3d(0, ${-rowH}px, 0)`;
          } else if (fromIndex > nextIdx && idx < fromIndex && idx >= nextIdx) {
            r.style.transform = `translate3d(0, ${rowH}px, 0)`;
          } else {
            r.style.transform = '';
          }
        });
      };

      const cleanup = (ev) => {
        try { gripEl.releasePointerCapture(ev.pointerId); } catch { }
        window.removeEventListener('pointermove', onMovePtr);
        window.removeEventListener('pointerup', finishDrag);
        window.removeEventListener('pointercancel', finishDrag);
        rows.forEach((r) => { r.style.transform = ''; });
        rowEl.classList.remove('dragging');
      };

      const finishDrag = (ev) => {
        cleanup(ev);
        if (targetIdx !== fromIndex) onMove(fromIndex, targetIdx);
      };

      window.addEventListener('pointermove', onMovePtr);
      window.addEventListener('pointerup', finishDrag);
      window.addEventListener('pointercancel', finishDrag);
    });
  }

  function buildSpnqItemRow(track, token, listEl, itemIdx, onTapRow, onReorderItem) {
    const sel = ensureNormalQueueSelectionSet();
    const isChecked = sel.has(token);
    const rowEl = el('div', { className: 'spnq-row', 'data-q-token': token });

    const circleEl = el('span', { className: 'spnq-circle' }, isChecked ? [svgIcSize('check', 14)] : []);
    const chkBtn = el('button', {
      type: 'button',
      className: `spnq-chk ${isChecked ? 'on' : ''}`.trim(),
      'aria-label': isChecked ? 'Deselect song' : 'Select song to remove',
    }, [circleEl]);
    chkBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (sel.has(token)) {
        sel.delete(token);
        chkBtn.classList.remove('on');
        clearEl(circleEl);
      } else {
        sel.add(token);
        chkBtn.classList.add('on');
        clearEl(circleEl);
        circleEl.appendChild(svgIcSize('check', 14));
      }
      renderNormalQueueBottom();
    });

    const metaBtn = el('button', { type: 'button', className: 'spnq-meta' }, [
      el('div', { className: 'spnq-title', text: track?.title || 'Unknown track' }),
      el('div', { className: 'spnq-sub', text: track?.artist || 'Spotify' }),
    ]);
    metaBtn.addEventListener('click', onTapRow);

    const gripEl = el('span', { className: 'spnq-grip', role: 'button', 'aria-label': 'Drag to reorder' }, [svgIcSize('grip', 20)]);
    attachSpnqDragHandlers(listEl, gripEl, rowEl, itemIdx, onReorderItem);

    rowEl.appendChild(chkBtn);
    rowEl.appendChild(metaBtn);
    rowEl.appendChild(gripEl);
    return rowEl;
  }

  function renderNormalQueue(opts = {}) {
    ensureNormalShell();
    const box = document.getElementById('spn-queue');
    const qBody = document.getElementById('spn-queue-body');
    const titleEl = document.getElementById('spn-queue-title');
    if (!box || !qBody) return;

    const cur = getCurrentTrack();
    const curQi = Math.max(0, Number(S.qi || 0));
    const upItems = (S.upNext || [])
      .map((id, upIdx) => ({ id, upIdx, tr: getTrack(id) }))
      .filter((x) => Boolean(x.tr));
    const ctxItems = (S.queue || [])
      .slice(curQi + 1)
      .map((id, off) => ({ id, qIdx: curQi + 1 + off, tr: getTrack(id) }))
      .filter((x) => Boolean(x.tr));
    const ctxTitle = getNormalQueueContextTitle();
    if (titleEl) titleEl.textContent = ctxTitle;

    pruneStaleNormalQueueSelections(upItems, ctxItems);
    const paused = isCurrentPaused();
    const sig = `${cur?.id || ''}|${curQi}|${ctxTitle}|${upItems.map((x) => `${x.upIdx}:${x.id}`).join(',')}|${ctxItems.map((x) => `${x.qIdx}:${x.id}`).join(',')}`;
    if (!opts.force && sig === lastNormalQueueSig && qBody.childElementCount > 0) {
      const nowEq = qBody.querySelector('.spnq-now .play-eq');
      if (nowEq) nowEq.classList.toggle('paused', paused);
      renderNormalQueueBottom();
      return;
    }
    lastNormalQueueSig = sig;
    const prevScroll = qBody.scrollTop;
    clearEl(qBody);

    if (cur) {
      qBody.appendChild(el('div', { className: 'spnq-sec-head' }, [
        el('div', { className: 'spnq-sec-title', text: 'Now playing' }),
      ]));
      const nowMeta = el('button', { type: 'button', className: 'spnq-now-meta' }, [
        el('div', { className: 'spnq-now-trow' }, [
          el('span', { className: `play-eq show ${paused ? 'paused' : ''}`.trim() }, [el('s'), el('s'), el('s')]),
          el('span', { className: 'spnq-now-title', text: cur.title || 'Unknown track' }),
        ]),
        el('span', { className: 'spnq-sub', text: cur.artist || 'Spotify' }),
      ]);
      nowMeta.addEventListener('click', () => {
        ACT.play();
        renderNormalQueue({ force: true });
      });
      const moreBtn = el('button', { type: 'button', className: 'spnq-now-more', 'aria-label': 'Track options' }, [svgIcSize('spMoreAndroid', 20)]);
      moreBtn.addEventListener('pointerdown', (e) => e.stopPropagation());
      moreBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        openNormalTrackSheet(cur);
      });
      qBody.appendChild(el('div', { className: 'spnq-now' }, [
        makeSpnCover(cur.title, cur.cover, cur.id),
        nowMeta,
        moreBtn,
      ]));
    }

    if (upItems.length > 0) {
      const clearBtn = el('button', { type: 'button', className: 'spnq-clear-btn', text: 'Clear queue' });
      clearBtn.addEventListener('click', () => {
        S.upNext = [];
        const sel = ensureNormalQueueSelectionSet();
        for (const k of [...sel]) { if (k.startsWith('up:')) sel.delete(k); }
        savePlaybackResumeState(true);
        renderNormalQueue({ force: true });
        if (SPN.npOpen) renderNormalNP();
        toast('Cleared up next queue');
      });
      qBody.appendChild(el('div', { className: 'spnq-sec-head' }, [
        el('div', { className: 'spnq-sec-title', text: 'Next in queue' }),
        clearBtn,
      ]));
      const upList = el('div', { className: 'spnq-list', id: 'spnq-upnext-list' });
      upItems.forEach((item, pos) => {
        const token = `up:${item.upIdx}:${item.id}`;
        const row = buildSpnqItemRow(item.tr, token, upList, pos, () => {
          const sel = ensureNormalQueueSelectionSet();
          sel.clear();
          S.upNext = upItems.slice(pos + 1).map((x) => x.id);
          playResolvedTrackById(item.id, {
            contextUri: S.activeContextUri || null,
            clearContext: !S.activeContextUri,
            oneOff: !S.activeContextUri,
          });
          renderNormalQueue({ force: true });
        }, (fromIdx, toIdx) => {
          const next = upItems.map((x) => x.id);
          const [moved] = next.splice(fromIdx, 1);
          next.splice(toIdx, 0, moved);
          S.upNext = next;
          ensureNormalQueueSelectionSet().clear();
          savePlaybackResumeState(true);
          renderNormalQueue({ force: true });
        });
        upList.appendChild(row);
      });
      qBody.appendChild(upList);
    }

    if (ctxItems.length > 0) {
      const fromTitle = ctxTitle && ctxTitle !== 'Queue' ? ctxTitle : 'Playlist';
      qBody.appendChild(el('div', { className: 'spnq-sec-head' }, [
        el('div', { className: 'spnq-sec-title', text: `Next from: ${fromTitle}` }),
      ]));
      const ctxList = el('div', { className: 'spnq-list', id: 'spnq-context-list' });
      ctxItems.forEach((item, ctxPos) => {
        const token = `ctx:${item.qIdx}:${item.id}`;
        const row = buildSpnqItemRow(item.tr, token, ctxList, ctxPos, () => {
          ensureNormalQueueSelectionSet().clear();
          S.upNext = [];
          playIds(S.queue, item.qIdx, { contextUri: S.activeContextUri || null, preserveOrder: true });
          renderNormalQueue({ force: true });
        }, (fromIdx, toIdx) => {
          const reordered = ctxItems.map((x) => x.id);
          const [moved] = reordered.splice(fromIdx, 1);
          reordered.splice(toIdx, 0, moved);
          S.queue = [...S.queue.slice(0, curQi + 1), ...reordered];
          if ((S.shuffleMode || 'off') === 'off') S.origQueue = [...S.queue];
          ensureNormalQueueSelectionSet().clear();
          savePlaybackResumeState(true);
          renderNormalQueue({ force: true });
        });
        ctxList.appendChild(row);
      });
      qBody.appendChild(ctxList);
    }

    if (!cur && !upItems.length && !ctxItems.length) {
      qBody.appendChild(el('div', { className: 'spn-empty' }, [
        el('b', { text: 'Nothing queued yet' }),
        el('p', { text: 'Play a song or add tracks to your queue.' }),
      ]));
    } else if (cur && !upItems.length && !ctxItems.length) {
      qBody.appendChild(el('div', { style: 'padding:26px 0;text-align:center;color:var(--text-subdued);font-size:13px', text: 'No upcoming songs in queue' }));
    }

    if (prevScroll > 0) {
      try { qBody.scrollTop = prevScroll; } catch { }
    }
    renderNormalQueueBottom();
  }

  function openNormalQueue() {
    ensureNormalShell();
    const box = document.getElementById('spn-queue');
    if (!box) return;
    ensureNormalQueueSelectionSet().clear();
    let qBody = document.getElementById('spn-queue-body');
    let qBottom = document.getElementById('spn-queue-bottom');
    if (!qBody || !qBottom || qBody.parentNode !== box) {
      clearEl(box);
      const closeBtn = el('button', { type: 'button', className: 'spnq-close-btn', 'aria-label': 'Close Queue' }, [svgIcSize('spX', 22)]);
      closeBtn.addEventListener('click', () => {
        SPN.queueOpen = false;
        ensureNormalQueueSelectionSet().clear();
        box.classList.remove('on');
      });
      const titleEl = el('div', { className: 'spnq-title', id: 'spn-queue-title', text: getNormalQueueContextTitle() });
      box.appendChild(el('div', { className: 'spnq-topbar' }, [
        closeBtn,
        titleEl,
        el('span', { style: 'width:40px;flex:none' }),
      ]));
      qBody = el('div', { className: 'spnq-body', id: 'spn-queue-body' });
      qBottom = el('div', { className: 'spnq-bottom', id: 'spn-queue-bottom' });
      box.appendChild(qBody);
      box.appendChild(qBottom);
    }
    SPN.queueOpen = true;
    lastNormalQueueSig = '';
    renderNormalQueue({ force: true });
    box.classList.add('on');
  }

  function openNormalTrackSheet(tr) {
    if (!tr) return;
    const isLiked = S.liked.has(tr.id);
    const hdr = el('div', { style: 'display:flex;align-items:center;gap:12px;padding-bottom:14px;border-bottom:1px solid rgba(255,255,255,0.1);margin-bottom:8px' }, [
      makeSpnCover(tr.title, tr.cover, tr.id),
      el('div', { style: 'min-width:0;flex:1' }, [
        el('div', { style: 'font-size:15px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis', text: tr.title }),
        el('div', { style: 'font-size:12.5px;color:var(--text-subdued)', text: tr.artist || 'Spotify' }),
      ]),
    ]);
    const btns = [hdr];
    const addAction = (icName, lbl, fn, danger = false) => {
      const b = el('button', { type: 'button', className: 'drawer-item', style: danger ? 'color:#ff6b81' : '' }, [
        svgIc(icName),
        el('span', { text: lbl }),
      ]);
      b.addEventListener('click', fn);
      btns.push(b);
    };
    addAction('spPlay', 'Play now', () => { closeNormalModal(); playOneOffTrack(tr); });
    addAction('spAddToQueue', 'Play next', () => { closeNormalModal(); addToUpNext(tr, { front: true }); });
    addAction(isLiked ? 'spCheckAltFill' : 'spPlusAlt', isLiked ? 'Remove from Liked Songs' : 'Add to Liked Songs', () => {
      closeNormalModal();
      SPN.savedAnimTrackId = tr.id;
      ACT.toggle_like_id({ id: tr.id });
    });
    addAction('spAddToPlaylist', 'Add to playlist', () => {
      closeNormalModal();
      const pls = getAllPlaylists();
      const rows = pls.map((p) => {
        const inPl = isTrackInPlaylist(p, tr);
        return el('button', { type: 'button', className: 'spn-lib' }, [
          makeSpnCover(p.name, p.cover, p.id),
          el('div', null, [
            el('b', { text: p.name }),
            el('span', { text: `${p.ids?.length || p.count || 0} songs${inPl ? ' · Already in playlist' : ''}` }),
          ]),
        ]);
      });
      rows.forEach((btn, i) => btn.addEventListener('click', async () => {
        const p = pls[i];
        if (!p.ids) p.ids = [];
        if (isTrackInPlaylist(p, tr)) {
          closeNormalModal();
          showDuplicatePlaylistPopup(p.name, tr);
          return;
        }
        await ensurePlaylistIdsLoadedForDupCheck(p);
        if (isTrackInPlaylist(p, tr)) {
          closeNormalModal();
          showDuplicatePlaylistPopup(p.name, tr);
          return;
        }
        await addTrackToTargetPlaylist(p, tr);
        closeNormalModal();
        if (SPN.view === 'playlist' && SPN.openPlId === p.id) renderNormalShellPlaylist();
        toast(`Added to ${p.name}`);
      }));
      openNormalModal(`Add "${tr.title}" to…`, rows.length ? rows : [el('p', { style: 'color:var(--sub)', text: 'Create a playlist first.' })]);
    });
    addAction('spQueue', 'Add to queue', () => { closeNormalModal(); addToUpNext(tr); });
    addAction('spRadio', 'Go to song radio', () => {
      closeNormalModal();
      openNormalLiveSearch(`${tr.artist || ''} ${tr.title} mix`.trim());
    });
    if (tr.artist && !isInvalidArtistName(tr.artist)) {
      const leadArtist = tr.artist.split(',')[0].trim();
      addAction('spArtist', `Go to artist (${leadArtist})`, () => {
        closeNormalModal();
        openNormalArtistView(leadArtist, { uri: tr.artistUri || '', name: leadArtist, image: tr.cover || '' });
      });
    }
    if (tr.album) {
      addAction('spAlbum', `Go to album (${tr.album})`, () => {
        closeNormalModal();
        openNormalLiveSearch(tr.album);
      });
    }
    addAction('spSongCredits', 'Song info & audio pipeline', () => { closeNormalModal(); openNormalCreditsSheet(tr); });
    addAction('spMoonOff', (S.sleep || sleepEndOfTrack) ? 'Sleep timer (Active)' : 'Sleep timer', () => { closeNormalModal(); cycleSleepTimer(); });
    addAction('spShareAndroid', 'Share', () => { closeNormalModal(); openNormalShareSheet(tr); });
    if (SPN.view === 'playlist' && SPN.openPlId) {
      addAction('trash', SPN.openPlId === 'liked' ? 'Remove from Liked Songs' : 'Remove from this playlist', async () => {
        closeNormalModal();
        S.open = SPN.openPlId;
        await ACT.rm_from_open({ id: tr.id });
        renderNormalShellPlaylist();
      }, true);
    }
    openNormalModal(tr.title, btns);
  }

  function renderNormalHome() {
    const box = document.getElementById('spn-home');
    if (!box) return;
    clearEl(box);

    const curT = getCurrentTrack();
    const [ambC1] = trackColors(curT || { title: 'Spotify' });
    const ambBg = el('div', { className: 'home-ambient-bg' });
    const shell = document.getElementById('spn-shell');
    if (shell) shell.style.setProperty('--dynamic-header-color', ambC1 || '#1f4e5f');
    box.appendChild(ambBg);

    const avBtn = el('button', { type: 'button', className: 'avatar-btn', 'aria-label': 'Open profile menu' }, [
      AUTH.pfpUrl ? el('img', { src: AUTH.pfpUrl, alt: 'Profile' }) : ((AUTH.displayName || AUTH.username || 'N')[0] || 'N').toUpperCase(),
    ]);
    avBtn.addEventListener('click', openNormalDrawer);

    const chipRow = el('div', { className: 'chips-scroll' }, ['All', 'Music', 'Podcasts'].map((c) => {
      const btn = el('button', { type: 'button', className: `filter-chip ${SPN.homeChip === c ? 'active' : ''}`.trim(), text: c });
      btn.addEventListener('click', () => {
        SPN.homeChip = c;
        renderNormalHome();
      });
      return btn;
    }));

    // Exact 1:1 Spotify 9.0 Home Header (Avatar + All/Music/Podcasts ONLY — no custom gear/mic icons)
    const hdrEl = el('header', { className: 'home-header' }, [avBtn, chipRow]);
    box.onscroll = () => hdrEl.classList.toggle('scrolled', box.scrollTop > 20);
    box.appendChild(hdrEl);

    // 2x4 Shortcuts Grid (Pinned Liked Songs + Top 7 Synced Playlists with 3-bar active equalizer)
    const pls = getAllPlaylists();
    const quickItems = [{ id: 'liked', name: 'Liked Songs', isLiked: true, uri: AUTH.username ? `spotify:user:${AUTH.username}:collection` : 'spotify:collection' }, ...pls.slice(0, 7)];
    const grid2 = el('div', { className: 'shortcuts-grid' });
    for (const item of quickItems) {
      const isPlayingThis = Boolean(S.activeContextUri && item.uri && S.activeContextUri === item.uri);
      const artNode = item.isLiked
        ? el('div', { className: 'shortcut-art', style: 'background:linear-gradient(135deg,#450af5,#c4efd9);color:#fff' }, [svgIc('spHeartActive')])
        : el('div', { className: 'shortcut-art spn-c', style: `--g:${spnGrad(item.name)}` }, item.cover ? [el('img', { src: item.cover, alt: item.name, style: 'width:100%;height:100%;object-fit:cover' })] : [item.name[0]?.toUpperCase() || '♪']);
      const card = el('button', { type: 'button', className: 'shortcut-card', 'data-open-pl': item.id }, [
        artNode,
        el('div', { className: 'shortcut-title', text: item.name }),
        el('div', { className: 'shortcut-accessory' }, [
          el('span', { className: `play-eq ${isPlayingThis ? 'show' : ''} ${isPlayingThis && isCurrentPaused() ? 'paused' : ''}`.trim() }, [el('s'), el('s'), el('s')]),
        ]),
      ]);
      card.addEventListener('click', () => openNormalLibraryOverlay(item.id));
      grid2.appendChild(card);
    }
    box.appendChild(grid2);

    const recentIds = S.spRecent.length ? S.spRecent : S.tracks.slice(0, 12).map((t) => t.id);
    const recTracks = recentIds.map((id) => getTrack(id)).filter(Boolean);
    const homeTracks = recTracks.length ? recTracks : S.tracks.slice(0, 12);

    // Picked for you Spotlight Card (Music & All filters)
    if (SPN.homeChip !== 'Podcasts' && (homeTracks.length || pls.length)) {
      const spotPl = pls[0] || null;
      const spotTr = (spotPl?.ids?.[0] ? getTrack(spotPl.ids[0]) : null) || homeTracks[0] || null;
      const spotTitle = spotPl?.name || spotTr?.album || spotTr?.title || 'Daily Mix';
      const spotSub = spotPl ? `Playlist · ${spotPl.owner || 'Spotify'}` : `Track · ${spotTr?.artist || 'Spotify'}`;
      const spotCov = spotPl?.cover || spotTr?.cover || '';
      const spotUri = spotPl?.uri || spotTr?.uri || '';
      const isSpotPlaying = Boolean(spotUri && (S.activeContextUri === spotUri || curT?.id === spotTr?.id) && !isCurrentPaused());
      const spotPlayBtn = el('button', { type: 'button', className: 'ep-play-pill', 'aria-label': isSpotPlaying ? 'Pause' : 'Play' }, [svgIcSize(isSpotPlaying ? 'spPause' : 'spPlay', 16)]);
      spotPlayBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (isSpotPlaying) togglePlayPause('pause');
        else if (spotPl && spotPl.ids?.length) playIds(spotPl.ids, 0, { contextUri: spotPl.uri || null });
        else if (spotTr) playOneOffTrack(spotTr);
        else if (spotPl) openNormalLibraryOverlay(spotPl.id);
      });
      const pickedCard = el('div', { className: 'picked-card', role: 'button', tabindex: '0' }, [
        el('div', { className: 'picked-art' }, [makeSpnCover(spotTitle, spotCov, spotPl?.id || spotTr?.id)]),
        el('div', { className: 'picked-meta' }, [
          el('div', null, [
            el('div', { style: 'font-size:11px;color:var(--text-subdued);margin-bottom:3px', text: spotSub }),
            el('div', { style: 'font-size:16px;font-weight:700;margin-bottom:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis', text: spotTitle }),
            el('div', { style: 'font-size:12px;color:var(--text-subdued)', text: spotTr?.artist ? `Because you listen to ${spotTr.artist.split(',')[0]}` : 'Picked from your library' }),
          ]),
          el('div', { className: 'picked-actions' }, [
            spotTr ? spnSaveBtn(spotTr.id) : el('span'),
            spotPlayBtn,
          ]),
        ]),
      ]);
      pickedCard.addEventListener('click', () => {
        if (spotPl) openNormalLibraryOverlay(spotPl.id);
        else if (spotTr) playOneOffTrack(spotTr);
      });
      box.appendChild(el('div', { className: 'section-header', style: 'padding-bottom:8px;position:relative;z-index:2' }, [el('h2', { className: 'section-title', style: 'font-size:19px', text: 'Picked for you' })]));
      box.appendChild(pickedCard);
    }

    if (SPN.homeChip === 'Podcasts') {
      const epPlayBtn = el('button', { type: 'button', className: 'ep-play-pill', 'aria-label': 'Play episode' }, [svgIcSize('spPlay', 16)]);
      epPlayBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (homeTracks[0]) playOneOffTrack(homeTracks[0]);
      });
      box.appendChild(el('div', { className: 'episode-feature-card' }, [
        el('div', { className: 'ep-top' }, [
          el('div', { className: 'ep-art', style: 'background:linear-gradient(135deg,#006450,#1ed760);display:grid;place-items:center;color:#fff' }, [svgIc('spBookmark')]),
          el('div', null, [
            el('div', { className: 'ep-meta-tag', text: 'YOUR EPISODES · PODCASTS & SHOWS' }),
            el('div', { className: 'ep-title', text: 'Saved Episodes & Shows' }),
            el('div', { className: 'ep-show', text: AUTH.displayName || 'Spotify Podcasts' }),
          ]),
        ]),
        el('div', { className: 'ep-desc', text: 'Listen to your saved podcast episodes, tech talks, and audio stories synced with your Spotify account.' }),
        el('div', { className: 'ep-actions' }, [
          el('span', { style: 'font-size:12px;color:var(--text-subdued);font-weight:700', text: `${pls.filter((p) => /pod|show|talk/i.test(p.name || '')).length} shows` }),
          epPlayBtn,
        ]),
      ]));
    }

    const mkCarouselSection = (title, items, opts = {}) => {
      if (!items || !items.length) return;
      const head = el('div', { className: 'section-header' }, [
        el('div', null, [
          ...(opts.subtitle ? [el('span', { className: 'section-subtitle', text: opts.subtitle })] : []),
          el('h2', { className: 'section-title', text: title }),
        ]),
      ]);
      const row = el('div', { className: 'carousel-row', style: 'margin-bottom:24px' });
      for (const it of items.slice(0, 12)) {
        const cardTitle = it.title || it.name || 'Mix';
        const isArt = Boolean(opts.artist || it.isArtist);
        const card = el('button', { type: 'button', className: `media-card ${isArt ? 'artist' : ''} ${opts.compact ? 'compact' : ''}`.trim() }, [
          el('div', { className: `media-card-art-wrap ${isArt ? 'circle' : ''}`.trim() }, [makeSpnCover(cardTitle, it.cover || '', it.id || cardTitle)]),
          el('div', { className: 'media-card-title', text: cardTitle }),
          ...(opts.compact ? [] : [el('div', { className: 'media-card-sub', text: isArt ? 'Artist' : (it.subtitle || it.sub || it.artist || 'Spotify') })]),
        ]);
        card.querySelector('.spn-c').style.width = '100%';
        card.querySelector('.spn-c').style.height = '100%';
        card.addEventListener('click', () => {
          if (isArt) openNormalArtistView(cardTitle, { uri: it.uri || '', name: cardTitle, image: it.cover || '' });
          else if (it.isPl || (it.uri && it.uri.includes(':playlist:'))) openNormalLibraryOverlay(it.id);
          else if (it.id && getTrack(it.id)) playOneOffTrack(getTrack(it.id));
          else if (it.uri) playOneOffTrack({ id: it.id || ('sp_' + hue(cardTitle)), uri: it.uri, title: cardTitle, cover: it.cover || '', artist: it.artist || 'Spotify' });
          else openNormalLiveSearch(cardTitle);
        });
        row.appendChild(card);
      }
      box.appendChild(el('div', { className: 'section-block' }, [head, row]));
    };

    if (SPN.homeChip !== 'Podcasts') {
      mkCarouselSection('Jump back in', homeTracks);

      const userFirst = (AUTH.displayName || 'You').split(' ')[0];
      const madeForItems = [
        ...S.spHomeShelves.flatMap((sh) => sh.items || []),
        ...pls.slice(0, 6).map((p) => ({ id: p.id, name: p.name, subtitle: `${p.ids?.length || p.count || 0} songs · Playlist`, cover: p.cover, isPl: true, uri: p.uri })),
      ];
      mkCarouselSection(`Made For ${userFirst}`, madeForItems, { subtitle: 'Pick up where you left off' });

      const topArtMap = new Map();
      for (const tr of S.tracks) {
        const aName = String(tr.artist || '').split(',')[0].trim();
        if (isInvalidArtistName(aName)) continue;
        const k = aName.toLowerCase();
        if (!topArtMap.has(k)) topArtMap.set(k, { id: 'art_' + hue(aName), name: aName, uri: tr.artistUri || '', cover: tr.cover || '', isArtist: true });
        if (topArtMap.size >= 10) break;
      }
      if (topArtMap.size) {
        const radioItems = Array.from(topArtMap.values()).slice(0, 6).map((a) => ({
          id: 'rad_' + hue(a.name),
          title: `${a.name} Radio`,
          subtitle: `With ${a.name} & similar artists`,
          cover: a.cover,
        }));
        mkCarouselSection('Popular radio', radioItems);
        mkCarouselSection('Your favorite artists', Array.from(topArtMap.values()), { artist: true });
      }
    }

    const recentCompact = [
      ...pls.slice(0, 4).map((p) => ({ id: p.id, name: p.name, cover: p.cover, isPl: true, uri: p.uri })),
      ...homeTracks.slice(0, 6),
    ];
    mkCarouselSection('Recently played', recentCompact, { compact: true });
  }

  function renderNormalLiveSearchOverlay() {
    const overlay = document.getElementById('spn-live-search');
    if (!overlay) return;
    clearEl(overlay);

    const backBtn = el('button', { type: 'button', className: 'icon-btn', 'aria-label': 'Back' }, [svgIc('spArrowLeft')]);
    backBtn.addEventListener('click', () => {
      SPN.liveSearchOpen = false;
      overlay.classList.remove('on');
    });
    const inp = el('input', {
      type: 'text',
      className: 'modern-search-input',
      id: 'spn-search-inp',
      placeholder: 'What do you want to listen to?',
      value: SPN.searchQ || '',
      autocomplete: 'off',
    });
    const clrBtn = el('button', {
      type: 'button',
      className: 'icon-btn',
      style: `width:28px;height:28px;display:${SPN.searchQ ? 'inline-flex' : 'none'}`,
      'aria-label': 'Clear search',
    }, [svgIc('spX')]);

    overlay.appendChild(el('div', { className: 'modern-search-bar' }, [
      backBtn,
      el('div', { className: 'modern-search-input-box' }, [inp, clrBtn]),
    ]));
    const resultsArea = el('div', { className: 'live-search-results', id: 'spn-search-results' });
    overlay.appendChild(resultsArea);

    let spnSearching = false;
    const drawResults = () => {
      clearEl(resultsArea);
      clrBtn.style.display = SPN.searchQ ? 'inline-flex' : 'none';
      const q = (SPN.searchQ || '').trim();
      if (!q) {
        renderSearchHistorySection(resultsArea, {
          isNorm: true,
          onPickQuery: (picked) => {
            SPN.searchQ = picked;
            inp.value = picked;
            addSearchHistory(picked);
            runLiveSearch(picked);
          },
          onChanged: drawResults,
        });
        if (!getSearchHistory().length) {
          resultsArea.appendChild(el('div', { className: 'spn-empty' }, [
            el('b', { text: 'Play what you love' }),
            el('p', { text: 'Search for artists, songs, podcasts, and more.' }),
          ]));
        }
        return;
      }

      renderSearchFilterBar(resultsArea, SPN.searchType || 'all', (t) => {
        SPN.searchType = t;
        drawResults();
      }, true);
      renderRichSearchSections(resultsArea, {
        q,
        activeType: SPN.searchType || 'all',
        catalog: SPN.searchCatalog,
        localTracks: S.tracks,
        searching: spnSearching,
        isNorm: true,
      });
    };

    const runLiveSearch = (qStr) => {
      clearTimeout(spnSearchDebounce);
      const qTrim = qStr.trim();
      if (qTrim.length >= 2) {
        spnSearching = true;
        drawResults();
        spnSearchDebounce = setTimeout(async () => {
          const cat = await searchSpotifyCatalog(qTrim);
          spnSearching = false;
          SPN.searchCatalog = cat;
          SPN.searchHits = cat.tracks || [];
          drawResults();
        }, 200);
      } else {
        spnSearching = false;
        SPN.searchHits = [];
        SPN.searchCatalog = { tracks: [], artists: [], albums: [], playlists: [] };
        drawResults();
      }
    };

    inp.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && inp.value.trim().length >= 2) {
        addSearchHistory(inp.value.trim());
        runLiveSearch(inp.value);
      }
    });
    clrBtn.addEventListener('click', () => {
      SPN.searchQ = '';
      SPN.searchHits = [];
      SPN.searchCatalog = { tracks: [], artists: [], albums: [], playlists: [] };
      inp.value = '';
      drawResults();
      inp.focus();
    });
    inp.addEventListener('input', () => {
      SPN.searchQ = inp.value || '';
      runLiveSearch(SPN.searchQ);
    });
    drawResults();
  }

  function openNormalLiveSearch(prefill = '') {
    ensureNormalShell();
    if (prefill) SPN.searchQ = prefill;
    SPN.liveSearchOpen = true;
    renderNormalLiveSearchOverlay();
    const overlay = document.getElementById('spn-live-search');
    if (overlay) overlay.classList.add('on');
    setTimeout(() => document.getElementById('spn-search-inp')?.focus(), 90);
    if (prefill && prefill.trim().length >= 2) {
      addSearchHistory(prefill.trim());
      searchSpotifyCatalog(prefill.trim()).then((cat) => {
        SPN.searchCatalog = cat;
        SPN.searchHits = cat.tracks || [];
        renderNormalLiveSearchOverlay();
      });
    }
  }

  function renderNormalSearch() {
    const box = document.getElementById('spn-search');
    if (!box) return;
    clearEl(box);

    const avBtn = el('button', { type: 'button', className: 'avatar-btn', 'aria-label': 'Open profile menu' }, [
      AUTH.pfpUrl ? el('img', { src: AUTH.pfpUrl, alt: 'Profile' }) : ((AUTH.displayName || AUTH.username || 'N')[0] || 'N').toUpperCase(),
    ]);
    avBtn.addEventListener('click', openNormalDrawer);

    const camBtn = el('button', { type: 'button', className: 'icon-btn', id: 'spn-open-scanner', 'aria-label': 'Scan Spotify Code' }, [svgIc('spCamera')]);
    camBtn.addEventListener('click', () => openNormalScannerSheet());

    box.appendChild(el('div', { className: 'search-top-header' }, [
      el('div', { className: 'search-top-left' }, [avBtn, el('h1', { className: 'page-title-xl', text: 'Search' })]),
      camBtn,
    ]));

    const triggerBtn = el('button', { type: 'button', className: 'search-pill-trigger', id: 'spn-open-live-search' }, [
      svgIc('spSearch'),
      el('span', { text: 'What do you want to listen to?' }),
    ]);
    triggerBtn.addEventListener('click', () => openNormalLiveSearch());
    box.appendChild(el('div', { className: 'search-pill-wrap' }, [triggerBtn]));

    box.appendChild(el('div', { className: 'section-header', style: 'padding-top:4px' }, [
      el('h2', { className: 'section-title', style: 'font-size:16px', text: 'Explore your genres' }),
    ]));
    const exploreClips = [
      ['#pakindie', 'Pakistani Indie', '#0f766e', '#090d16'],
      ['#synthwave', 'Synthwave', '#701a75', '#1e3a8a'],
      ['#latenight', 'Late Night', '#6b21a8', '#be185d'],
    ];
    const clipsGrid = el('div', { className: 'explore-clips-grid' }, exploreClips.map(([tag, queryStr, c1, c2]) => {
      const card = el('button', {
        type: 'button',
        className: 'clip-card',
        style: `background:linear-gradient(155deg,${c1},${c2})`,
      }, [
        el('div', { style: 'position:relative;z-index:2;margin-bottom:auto;display:flex;justify-content:flex-end' }, [
          el('span', { style: 'background:rgba(0,0,0,0.45);padding:3px 7px;border-radius:999px;font-size:10px;font-weight:700', text: 'Preview' }),
        ]),
        el('div', { className: 'clip-card-tag', text: tag }),
      ]);
      card.addEventListener('click', () => openNormalLiveSearch(queryStr));
      return card;
    }));
    box.appendChild(clipsGrid);

    box.appendChild(el('div', { className: 'section-header', style: 'padding-top:2px' }, [
      el('h2', { className: 'section-title', style: 'font-size:16px', text: 'Browse all' }),
    ]));

    const genres = [
      ['Music', '#dc148c'],
      ['Podcasts', '#006450'],
      ['Made For You', '#1e3264'],
      ['Pakistani & Sufi', '#0d9488'],
      ['New Releases', '#e8115b'],
      ['Pop', '#148a08'],
      ['Hindi Hits', '#e1118c'],
      ['Punjabi', '#b02897'],
      ['Hip-Hop', '#bc5900'],
      ['Indie', '#e91429'],
      ['Chill', '#477d95'],
      ['Workout', '#777777'],
    ];
    const grid = el('div', { className: 'browse-grid' });
    for (const [gName, gColor] of genres) {
      const card = el('button', { type: 'button', className: 'genre-card', style: `background:${gColor}` }, [
        el('div', { className: 'genre-card-title', text: gName }),
        el('div', { className: 'genre-card-art' }),
      ]);
      card.addEventListener('click', () => openNormalLiveSearch(gName));
      grid.appendChild(card);
    }
    box.appendChild(grid);
  }

  let showSpnLibSearch = false;
  function renderNormalLibrary() {
    const box = document.getElementById('spn-library');
    if (!box) return;
    clearEl(box);

    const avBtn = el('button', { type: 'button', className: 'avatar-btn', 'aria-label': 'Open profile menu' }, [
      AUTH.pfpUrl ? el('img', { src: AUTH.pfpUrl, alt: 'Profile' }) : ((AUTH.displayName || AUTH.username || 'N')[0] || 'N').toUpperCase(),
    ]);
    avBtn.addEventListener('click', openNormalDrawer);

    const findBtn = el('button', { type: 'button', className: 'icon-btn', 'aria-label': 'Search Your Library' }, [svgIc('spSearch')]);
    findBtn.addEventListener('click', () => {
      showSpnLibSearch = !showSpnLibSearch;
      if (!showSpnLibSearch) SPN.libFilter = '';
      renderNormalLibrary();
    });
    const createBtn = el('button', { type: 'button', className: 'icon-btn', 'aria-label': 'Create playlist' }, [svgIc('spPlus')]);
    createBtn.addEventListener('click', () => toggleNormalCreateSheet(true));

    const libChipsList = ['Playlists', 'Podcasts', 'Albums', 'Artists', 'Downloaded'];
    const chipItems = [];
    if (SPN.libChip && SPN.libChip !== 'All') {
      const clrChip = el('button', { type: 'button', className: 'chip-close-btn', 'aria-label': 'Clear filter' }, [svgIcSize('spX', 16)]);
      clrChip.addEventListener('click', () => { SPN.libChip = 'All'; renderNormalLibrary(); });
      chipItems.push(clrChip);
    }
    for (const c of libChipsList) {
      const ch = el('button', { type: 'button', className: `filter-chip ${SPN.libChip === c ? 'active' : ''}`.trim(), text: c });
      ch.addEventListener('click', () => {
        SPN.libChip = SPN.libChip === c ? 'All' : c;
        renderNormalLibrary();
      });
      chipItems.push(ch);
    }
    const chipRow = el('div', { className: 'chips-scroll', style: 'padding:0 16px' }, chipItems);

    const searchInputBox = el('div', { className: 'modern-search-input-box' });
    const fInp = el('input', { type: 'text', className: 'modern-search-input', placeholder: 'Search Your Library', value: SPN.libFilter || '' });
    fInp.addEventListener('input', () => { SPN.libFilter = fInp.value || ''; renderNormalLibrary(); });
    const closeLibBtn = el('button', { type: 'button', className: 'icon-btn', style: 'width:26px;height:26px', 'aria-label': 'Close library search' }, [svgIcSize('spX', 16)]);
    closeLibBtn.addEventListener('click', () => { showSpnLibSearch = false; SPN.libFilter = ''; renderNormalLibrary(); });
    searchInputBox.appendChild(svgIcSize('spSearch', 16));
    searchInputBox.appendChild(fInp);
    searchInputBox.appendChild(closeLibBtn);

    const stickyHdr = el('div', { className: 'library-sticky-header' }, [
      el('div', { className: 'library-top-row' }, [
        el('div', { className: 'library-top-left' }, [avBtn, el('h1', { className: 'page-title-xl', text: 'Your Library' })]),
        el('div', { className: 'library-top-actions' }, [findBtn, createBtn]),
      ]),
      el('div', { className: `lib-inline-search ${showSpnLibSearch ? 'open' : ''}`.trim() }, [searchInputBox]),
      chipRow,
    ]);
    box.appendChild(stickyHdr);
    if (showSpnLibSearch && document.activeElement !== fInp) setTimeout(() => fInp.focus(), 40);

    const sortBtn = el('button', { type: 'button', className: 'sort-trigger' }, [
      svgIcSize('spSortBy', 16),
      el('span', { text: SPN.libSort || 'Recents' }),
    ]);
    sortBtn.addEventListener('click', () => {
      const opts = ['Recents', 'Recently Added', 'Alphabetical', 'Creator'];
      openNormalModal('Sort by', opts.map((o) => {
        const b = el('button', {
          type: 'button',
          className: 'drawer-item',
          style: `justify-content:space-between;color:${SPN.libSort === o ? 'var(--green)' : 'inherit'};font-weight:${SPN.libSort === o ? '700' : '400'}`,
        }, [el('span', { text: o }), ...(SPN.libSort === o ? [svgIc('spCheckAltFill')] : [])]);
        b.addEventListener('click', () => { SPN.libSort = o; closeNormalModal(); renderNormalLibrary(); });
        return b;
      }));
    });
    const viewBtn = el('button', { type: 'button', className: 'icon-btn subdued', 'aria-label': 'Toggle view mode' }, [svgIcSize(SPN.libGrid ? 'spListView' : 'spGridView', 18)]);
    viewBtn.addEventListener('click', () => { SPN.libGrid = !SPN.libGrid; renderNormalLibrary(); });
    box.appendChild(el('div', { className: 'library-sort-row' }, [sortBtn, viewBtn]));

    const listEl = el('div', { className: `library-list ${SPN.libGrid ? 'grid-mode' : ''}`.trim() });
    const fLow = (SPN.libFilter || '').trim().toLowerCase();

    if (SPN.libChip === 'All' || SPN.libChip === 'Playlists' || SPN.libChip === 'Downloaded') {
      const likedMatch = !fLow || 'liked songs'.includes(fLow);
      if (likedMatch && SPN.libChip !== 'Downloaded') {
        const pinIc = svgIc('spPinActive');
        pinIc.style.width = '13px';
        pinIc.style.height = '13px';
        pinIc.style.color = 'var(--green)';
        const likedRow = el('button', { type: 'button', className: 'spn-lib', 'data-open-pl': 'liked' }, [
          el('div', { className: 'spn-c', style: 'background:linear-gradient(135deg,#450af5,#c4efd9);color:#fff' }, [svgIc('spHeartActive')]),
          el('div', null, [
            el('b', { text: 'Liked Songs' }),
            el('span', null, [pinIc, `Playlist · ${S.spLikedCount || getLikedTrackIds().length} songs`]),
          ]),
        ]);
        likedRow.addEventListener('click', () => openNormalLibraryOverlay('liked'));
        listEl.appendChild(likedRow);
      }

      const locPl = getLocalSongsPlaylist();
      if (!fLow || 'local songs'.includes(fLow)) {
        const locRow = el('button', { type: 'button', className: 'spn-lib', 'data-open-pl': 'local_songs' }, [
          el('div', { className: 'spn-c', style: 'background:linear-gradient(135deg,#0f4c3a,#1ed760);color:#fff' }, [svgIc('spMusic')]),
          el('div', null, [
            el('b', { text: 'Local Songs' }),
            el('span', { text: `Device Playlist · ${locPl.ids.length} song${locPl.ids.length === 1 ? '' : 's'}` }),
          ]),
        ]);
        locRow.addEventListener('click', () => openNormalLibraryOverlay('local_songs'));
        listEl.appendChild(locRow);
      }

      if ((SPN.libChip === 'All' || SPN.libChip === 'Podcasts') && (!fLow || 'your episodes'.includes(fLow))) {
        const epRow = el('button', { type: 'button', className: 'spn-lib' }, [
          el('div', { className: 'spn-c', style: 'background:#006450;color:#1ed760' }, [svgIc('spBookmark')]),
          el('div', null, [
            el('b', { text: 'Your Episodes' }),
            el('span', { text: 'Saved & downloaded episodes' }),
          ]),
        ]);
        epRow.addEventListener('click', () => openNormalLiveSearch('podcast'));
        listEl.appendChild(epRow);
      }

      let pls = [...getAllPlaylists()];
      if (SPN.libChip === 'Downloaded') pls = pls.filter((p) => (p.ids || []).some((id) => S.downloadedIds.has(id)));
      if (fLow) pls = pls.filter((p) => (p.name || '').toLowerCase().includes(fLow) || (p.owner || '').toLowerCase().includes(fLow));
      if (SPN.libSort === 'Alphabetical') pls.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
      else if (SPN.libSort === 'Creator') pls.sort((a, b) => (a.owner || '').localeCompare(b.owner || ''));

      for (const pl of pls) {
        const row = el('button', { type: 'button', className: 'spn-lib', 'data-open-pl': pl.id }, [
          makeSpnCover(pl.name, pl.cover, pl.id),
          el('div', null, [
            el('b', { text: pl.name }),
            el('span', { text: `Playlist · ${pl.owner || 'You'} · ${pl.ids?.length || pl.count || 0} songs` }),
          ]),
        ]);
        row.addEventListener('click', () => openNormalLibraryOverlay(pl.id));
        listEl.appendChild(row);
      }
    }

    if (SPN.libChip === 'Albums') {
      const albMap = new Map();
      for (const t of S.tracks) {
        if (!t.album) continue;
        const k = t.album.toLowerCase();
        if (!albMap.has(k)) albMap.set(k, { name: t.album, artist: t.artist || 'Spotify', cover: t.cover || '' });
      }
      const albums = Array.from(albMap.values()).filter((a) => !fLow || `${a.name} ${a.artist}`.toLowerCase().includes(fLow));
      for (const al of albums.slice(0, 30)) {
        const row = el('button', { type: 'button', className: 'spn-lib' }, [
          makeSpnCover(al.name, al.cover, al.name),
          el('div', null, [el('b', { text: al.name }), el('span', { text: `Album · ${al.artist}` })]),
        ]);
        row.addEventListener('click', () => openNormalLiveSearch(al.name));
        listEl.appendChild(row);
      }
    }

    if (SPN.libChip === 'Artists' || SPN.libChip === 'All') {
      const followed = Array.isArray(PR.followedArtists) ? PR.followedArtists : [];
      for (const fName of followed) {
        const cap = fName.split(' ').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
        if (fLow && !cap.toLowerCase().includes(fLow)) continue;
        const trHit = S.tracks.find((x) => trackMatchesArtistName(x, cap));
        const row = el('button', { type: 'button', className: 'spn-lib is-artist' }, [
          makeSpnCover(cap, trHit?.cover || '', cap),
          el('div', null, [el('b', { text: cap }), el('span', { text: 'Artist' })]),
        ]);
        row.addEventListener('click', () => openNormalArtistView(cap));
        listEl.appendChild(row);
      }
      if (SPN.libChip === 'Artists' && !followed.length) {
        listEl.appendChild(el('div', { className: 'spn-empty' }, [el('b', { text: 'No followed artists yet' }), el('p', { text: 'Tap Follow on any artist page to add them here.' })]));
      }
    }

    if (!fLow && SPN.libChip === 'All') {
      const addArtRow = el('button', { type: 'button', className: 'spn-lib' }, [
        el('div', { className: 'lib-add-tile', style: 'border-radius:50%' }, [svgIc('spPlus')]),
        el('div', null, [el('b', { text: 'Add artists' })]),
      ]);
      addArtRow.addEventListener('click', () => openNormalLiveSearch(''));
      const addPodRow = el('button', { type: 'button', className: 'spn-lib' }, [
        el('div', { className: 'lib-add-tile', style: 'border-radius:6px' }, [svgIc('spPlus')]),
        el('div', null, [el('b', { text: 'Add podcasts' })]),
      ]);
      addPodRow.addEventListener('click', () => openNormalLiveSearch('podcast'));
      listEl.appendChild(addArtRow);
      listEl.appendChild(addPodRow);
    }

    box.appendChild(listEl);
  }

  function openNormalAddSongsToPlaylist(openPlId) {
    const isLiked = openPlId === 'liked';
    const pl = isLiked ? null : findPlaylist(openPlId);
    if (!isLiked && !pl) return;
    const inp = el('input', { type: 'text', className: 'spn-fld', placeholder: 'Search songs to add…' });
    const listBox = el('div', { style: 'max-height:300px;overflow-y:auto' });
    const fill = (items) => {
      clearEl(listBox);
      const existing = new Set((isLiked ? getLikedTrackIds() : (pl.ids || [])).map(normalizeTrackIdForCompare));
      if (!items.length) {
        listBox.appendChild(el('p', { className: 'spn-sub', text: 'No matching tracks.' }));
        return;
      }
      for (const tr of items.slice(0, 25)) {
        const normTrId = normalizeTrackIdForCompare(tr);
        const added = Boolean(normTrId && existing.has(normTrId));
        const r = el('button', { type: 'button', className: 'spn-lib' }, [
          makeSpnCover(tr.title, tr.cover, tr.id),
          el('div', null, [el('b', { text: tr.title }), el('span', { text: tr.artist || 'Spotify' })]),
          el('span', { className: 'spn-pill-btn', style: added ? 'background:#1ed760;color:#000' : '', text: added ? 'Added' : '+ Add' }),
        ]);
        r.addEventListener('click', async () => {
          if (added || (!isLiked && isTrackInPlaylist(pl, tr))) {
            showDuplicatePlaylistPopup(isLiked ? 'Liked Songs' : pl.name, tr);
            return;
          }
          if (isLiked) {
            S.liked.add(tr.id);
            if (tr.uri) setSpotifyTrackLiked(tr.uri, true);
            saveLocalMeta();
          } else {
            await addTrackToTargetPlaylist(pl, tr);
          }
          if (normTrId) existing.add(normTrId);
          fill(items);
          if (SPN.view === 'playlist') renderNormalShellPlaylist();
          toast(`Added "${tr.title}"`);
        });
        listBox.appendChild(r);
      }
    };
    let deb = null;
    inp.addEventListener('input', () => {
      const q = inp.value.trim();
      const loc = S.tracks.filter((x) => !q || `${x.title} ${x.artist}`.toLowerCase().includes(q.toLowerCase()));
      fill(loc);
      clearTimeout(deb);
      if (q.length >= 2) {
        deb = setTimeout(async () => {
          const hits = await searchSpotifyTracks(q);
          const merged = [...loc];
          for (const h of hits) if (!merged.some((m) => m.id === h.id)) merged.push(h);
          fill(merged);
        }, 220);
      }
    });
    fill(S.tracks);
    openNormalModal(`Add to ${isLiked ? 'Liked Songs' : pl.name}`, [inp, listBox]);
    setTimeout(() => inp.focus(), 140);
  }

  function openNormalCreatePlaylistModal(isCollab = false) {
    toggleNormalCreateSheet(false);
    const inp = el('input', {
      type: 'text',
      className: 'spn-fld',
      id: 'spn-pname',
      placeholder: isCollab ? `Collab Mix #${getAllPlaylists().length + 1}` : `My playlist #${getAllPlaylists().length + 1}`,
    });
    const submit = el('button', { type: 'button', className: 'spn-go', text: isCollab ? 'Create Collaborative Playlist' : 'Create playlist' });
    submit.addEventListener('click', async () => {
      const name = (inp.value || '').trim() || (isCollab ? `Collab Mix #${getAllPlaylists().length + 1}` : `My playlist #${getAllPlaylists().length + 1}`);
      closeNormalModal();
      const created = await createSpotifyPlaylist(name);
      if (created) {
        S.spPl.unshift(created);
        openNormalLibraryOverlay(created.id);
      } else {
        const loc = { id: 'loc_' + Date.now(), name, owner: isCollab ? `${AUTH.displayName || 'You'} · Collab` : 'You', ids: [], isLocal: true };
        S.localPl.unshift(loc);
        saveLocalMeta();
        openNormalLibraryOverlay(loc.id);
      }
      toast(`Created "${name}"`);
    });
    openNormalModal(isCollab ? 'Name your Collaborative Playlist' : 'Give your playlist a name', [inp, submit]);
    setTimeout(() => inp.focus(), 140);
  }

  function openNormalEditPlaylist(pl) {
    ensureNormalShell();
    const box = document.getElementById('spn-edit');
    if (!box || !pl) return;
    clearEl(box);

    const origIds = [...(pl.ids || [])];
    let draftImgData = '';
    const draftIds = [...origIds];

    const cancelBtn = el('button', { type: 'button', className: 'spn-pill-btn', text: 'Cancel' });
    cancelBtn.addEventListener('click', () => openNormalLibraryOverlay(pl.id));
    const saveBtn = el('button', { type: 'button', className: 'spn-green-btn', style: 'padding:7px 14px', text: 'Save' });

    box.appendChild(el('div', { className: 'spn-edit-head' }, [
      cancelBtn,
      el('b', { style: 'font-size:16px', text: 'Edit Playlist' }),
      saveBtn,
    ]));

    const rawTracks = draftIds.map((id) => getTrack(id)).filter(Boolean);
    const previewCoverWrap = makePlaylistCollageEl(pl, rawTracks, 'spn-cover');
    previewCoverWrap.style.width = '156px';
    box.appendChild(previewCoverWrap);

    const imgFileInp = el('input', { type: 'file', accept: 'image/*', style: 'display:none' });
    imgFileInp.addEventListener('change', () => {
      const f = imgFileInp.files && imgFileInp.files[0];
      if (!f || typeof FileReader === 'undefined') return;
      const reader = new FileReader();
      reader.onload = () => {
        const res = String(reader.result || '');
        if (!res) return;
        draftImgData = res;
        clearEl(previewCoverWrap);
        previewCoverWrap.appendChild(el('img', { src: res, alt: 'Cover' }));
      };
      reader.readAsDataURL(f);
    });
    const changeImgBtn = el('button', { type: 'button', className: 'spn-pill-btn', style: 'display:block;margin:0 auto 12px', text: 'Change Image' });
    changeImgBtn.addEventListener('click', () => imgFileInp.click());
    box.appendChild(imgFileInp);
    box.appendChild(changeImgBtn);

    const titleInp = el('input', { type: 'text', className: 'spn-edit-inp', value: pl.name || '', placeholder: 'Playlist name' });
    const descInp = el('input', { type: 'text', className: 'spn-fld', value: pl.description || '', placeholder: 'Write a description…' });
    box.appendChild(titleInp);
    box.appendChild(descInp);

    const trackListBox = el('div');
    const drawDraft = () => {
      renderPlaylistReorderContainer(trackListBox, draftIds, {
        isNorm: true,
        onRemove: (rmIdx, tr) => {
          const [removedId] = draftIds.splice(rmIdx, 1);
          drawDraft();
          toast(`Removed "${tr.title}"`, {
            actionLabel: 'Undo',
            onAction: () => {
              if (removedId && !draftIds.includes(removedId)) {
                draftIds.splice(Math.min(rmIdx, draftIds.length), 0, removedId);
                drawDraft();
                toast('Song restored');
              }
            },
          });
        },
      });
    };
    drawDraft();
    box.appendChild(trackListBox);

    saveBtn.addEventListener('click', async () => {
      const removedUris = origIds.filter((id) => !draftIds.includes(id)).map((id) => getTrack(id)?.uri).filter(Boolean);
      pl.ids = draftIds;
      await updateSpotifyPlaylistDetails(pl, {
        name: titleInp.value,
        description: descInp.value,
        customImageDataUrl: draftImgData || undefined,
      });
      if (pl.isSpotify && removedUris.length) await mutateSpotifyPlaylistTracks(pl.id, 'REM', removedUris);
      await applyPlaylistReorderDiff(pl, origIds, draftIds);
      toast('Playlist updated');
      openNormalLibraryOverlay(pl.id);
    });
    spnShow('edit', 'library');
  }

  let showSpnPlSearch = false;
  function renderNormalShellPlaylist() {
    const box = document.getElementById('spn-playlist');
    if (!box) return;
    clearEl(box);

    const openPlId = SPN.openPlId || 'liked';
    const isLiked = openPlId === 'liked';
    const pl = isLiked ? null : findPlaylist(openPlId);
    const rawIds = isLiked ? getLikedTrackIds() : (pl?.ids || []);
    const ctxUri = isLiked ? (AUTH.username ? `spotify:user:${AUTH.username}:collection` : 'spotify:collection') : (pl?.uri || null);
    let tracks = rawIds.map((id) => getTrack(id)).filter(Boolean);
    if (SPN.plFilter) {
      const fq = SPN.plFilter.trim().toLowerCase();
      if (fq) tracks = tracks.filter((tr) => `${tr.title} ${tr.artist} ${tr.album || ''}`.toLowerCase().includes(fq));
    }
    if (SPN.plSort === 'title') tracks.sort((a, b) => (a.title || '').localeCompare(b.title || ''));
    else if (SPN.plSort === 'artist') tracks.sort((a, b) => (a.artist || '').localeCompare(b.artist || ''));
    else if (SPN.plSort === 'dur') tracks.sort((a, b) => (b.dur || 0) - (a.dur || 0));

    const stats = computePlaylistStats(rawIds, isLiked ? (S.spLikedCount || rawIds.length) : pl?.count);
    const [plc] = trackColors({ title: isLiked ? 'Liked Songs' : (pl?.name || 'Playlist'), cover: pl?.cover });

    const backBtn = el('button', { type: 'button', className: 'icon-btn', 'aria-label': 'Back' }, [svgIc('spArrowLeft')]);
    backBtn.addEventListener('click', () => spnShow('library'));

    const moreBtn = el('button', { type: 'button', className: 'icon-btn', 'aria-label': 'Playlist options' }, [svgIc('spMoreAndroid')]);
    moreBtn.addEventListener('pointerdown', (e) => e.stopPropagation());
    moreBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const items = [];
      const addOpt = (lbl, fn, danger = false) => {
        const b = el('button', { type: 'button', className: 'drawer-item', style: `${danger ? 'color:#ff6b81' : ''}` }, [el('span', { text: lbl })]);
        b.addEventListener('click', fn);
        items.push(b);
      };
      addOpt('+ Add songs', () => { closeNormalModal(); openNormalAddSongsToPlaylist(openPlId); });
      if (!isLiked && pl) {
        addOpt('Edit playlist', () => { closeNormalModal(); openNormalEditPlaylist(pl); });
        addOpt('Export playlist backup', () => { closeNormalModal(); exportLibraryBackup('m3u'); });
        if (pl.editable || pl.isLocal) {
          addOpt('Delete playlist', async () => {
            closeNormalModal();
            S.open = pl.id;
            await ACT.delpl();
            SPN.openPlId = null;
            spnShow('library');
          }, true);
        }
      }
      openNormalModal(isLiked ? 'Liked Songs' : (pl?.name || 'Playlist'), items);
    });

    const isAllDl = Boolean(rawIds.length && rawIds.every((id) => S.downloadedIds.has(id)));
    const dlBtn = el('button', { type: 'button', className: `icon-btn ${isAllDl ? 'active-green' : 'subdued'}`, 'aria-label': 'Download' }, [svgIc(isAllDl ? 'spDownloaded' : 'spDownload')]);
    dlBtn.addEventListener('click', () => {
      if (!rawIds.length) return toast('No songs in playlist');
      if (isAllDl) {
        for (const id of rawIds) S.downloadedIds.delete(id);
        toast('Removed offline mark');
      } else {
        for (const id of rawIds) {
          S.downloadedIds.add(id);
          const tr = getTrack(id);
          if (tr) cacheTrackAudioQuiet(tr);
        }
        toast(`Saved "${isLiked ? 'Liked Songs' : (pl?.name || 'Playlist')}" to Downloads`);
      }
      saveLocalMeta();
      renderNormalShellPlaylist();
    });

    const addOneBtn = el('button', { type: 'button', className: 'icon-btn subdued', 'aria-label': openPlId === 'local_songs' ? 'Import audio' : 'Add songs' }, [svgIc('spPlusAlt')]);
    addOneBtn.addEventListener('click', () => {
      if (openPlId === 'local_songs') ACT.add();
      else openNormalAddSongsToPlaylist(openPlId);
    });

    const shBtn = el('button', { type: 'button', className: 'icon-btn subdued', 'aria-label': 'Share playlist' }, [svgIc('spShareAndroid')]);
    shBtn.addEventListener('click', () => {
      const url = pl?.uri?.includes(':playlist:') ? `https://open.spotify.com/playlist/${pl.id}` : '';
      if (pageWin.AndroidMedia && typeof pageWin.AndroidMedia.shareSong === 'function') {
        pageWin.AndroidMedia.shareSong(isLiked ? 'Liked Songs' : (pl?.name || 'Playlist'), pl?.owner || 'Spotify', url);
      } else toast('Share ready');
    });

    const shufMode = S.shuffleMode || 'off';
    const shufBtn = el('button', {
      type: 'button',
      className: `icon-btn ${shufMode !== 'off' ? 'active-green' : 'subdued'}`,
      'data-spn-pl-shuf': shufMode,
      style: shufMode === 'smart' ? 'color:#4aa3ff' : '',
      'aria-label': SHUFFLE_LABELS[shufMode],
    }, [svgIc(shufMode === 'smart' ? 'spShuffleSmart' : 'spShuffle')]);
    shufBtn.addEventListener('click', () => {
      cycleShuffleMode();
      renderNormalShellPlaylist();
    });

    const cur = getCurrentTrack();
    const isThisPlPlaying = Boolean(cur && !isCurrentPaused() && rawIds.includes(cur.id));
    const bigPlayBtn = el('button', {
      type: 'button',
      className: 'detail-play-fab spn-lp',
      id: 'spn-pl-play',
      'aria-label': isThisPlPlaying ? 'Pause' : 'Play',
    }, [svgIc(isThisPlPlaying ? 'spPause' : 'spPlay')]);
    bigPlayBtn.addEventListener('click', async () => {
      let idsToPlay = isLiked ? getLikedTrackIds() : (pl?.ids || []);
      if ((!idsToPlay.length || !idsToPlay.some((id) => Boolean(getTrack(id)))) && pl?.isSpotify) {
        toast('Loading playlist songs…');
        idsToPlay = await fetchSpotifyPlaylistTracks(pl);
      }
      const resolvedIds = idsToPlay.filter((id) => Boolean(getTrack(id)));
      const playPool = resolvedIds.length ? resolvedIds : idsToPlay;
      if (!playPool.length) {
        if (pl?.uri) {
          startSpotifyPlayback({ id: pl.id, uri: pl.uri, title: pl.name || 'Playlist', cover: pl.cover || '', contextUri: pl.uri });
          return;
        }
        return toast('Playlist is empty');
      }
      const nowCur = getCurrentTrack();
      if (nowCur && idsToPlay.includes(nowCur.id)) {
        togglePlayPause();
      } else {
        const startIdx = (S.shuffleMode && S.shuffleMode !== 'off') ? ((Math.random() * playPool.length) | 0) : 0;
        playIds(idsToPlay, Math.max(0, idsToPlay.indexOf(playPool[startIdx])), { contextUri: ctxUri });
      }
    });

    box.style.background = '';
    const detailHero = el('div', { className: 'detail-hero', style: `--detail-color:${plc || '#2c4a52'}` }, [
      el('div', { className: 'detail-back-row' }, [backBtn, moreBtn]),
      el('div', { className: 'detail-art-box' }, [
        isLiked
          ? el('div', { className: 'detail-art', style: 'background:linear-gradient(135deg,#450af5,#c4efd9);display:grid;place-items:center;color:#fff' }, [svgIc('spHeartActive')])
          : makePlaylistCollageEl(pl, tracks, 'detail-art'),
      ]),
      el('div', { className: 'detail-title', text: isLiked ? 'Liked Songs' : (pl?.name || 'Playlist') }),
      ...(pl?.description ? [el('div', { className: 'detail-desc', text: pl.description })] : []),
      el('div', { className: 'detail-creator' }, [
        el('div', { className: 'avatar-btn', style: 'width:22px;height:22px;font-size:11px;margin:0' }, [((isLiked ? AUTH.displayName : pl?.owner) || 'S')[0].toUpperCase()]),
        el('span', { text: isLiked ? (AUTH.displayName || 'You') : (pl?.owner || 'Spotify') }),
      ]),
      el('div', { className: 'detail-stats', text: `${stats.count} songs · ${stats.durationText}` }),
      el('div', { className: 'detail-action-bar' }, [
        el('div', { className: 'detail-action-left' }, [dlBtn, addOneBtn, shBtn, moreBtn.cloneNode(true)]),
        el('div', { className: 'detail-action-right' }, [shufBtn, bigPlayBtn]),
      ]),
    ]);
    const clonedMore = detailHero.querySelector('.detail-action-left button:last-child');
    if (clonedMore) clonedMore.addEventListener('click', () => moreBtn.click());
    box.appendChild(detailHero);

    const pillsRow = el('div', { className: 'chips-scroll', style: 'padding:4px 16px 12px' });
    const mkPill = (icName, label, fn) => {
      const p = el('button', { type: 'button', className: 'filter-chip' }, [svgIc(icName), label]);
      p.addEventListener('click', fn);
      return p;
    };
    pillsRow.appendChild(mkPill('spPlus', openPlId === 'local_songs' ? 'Import Audio' : 'Add songs', () => {
      if (openPlId === 'local_songs') ACT.add();
      else openNormalAddSongsToPlaylist(openPlId);
    }));
    pillsRow.appendChild(mkPill('spSearch', showSpnPlSearch ? 'Hide find' : 'Find', () => {
      showSpnPlSearch = !showSpnPlSearch;
      if (!showSpnPlSearch) SPN.plFilter = '';
      renderNormalShellPlaylist();
      if (showSpnPlSearch) setTimeout(() => document.getElementById('spn-pl-search')?.focus(), 40);
    }));
    if (!isLiked && pl && !pl.isVirtualLocal) {
      pillsRow.appendChild(mkPill('edit', 'Edit', () => openNormalEditPlaylist(pl)));
      if (pl.editable || pl.isLocal) {
        pillsRow.appendChild(mkPill('grip', SPN.plReordering ? 'Done' : 'Reorder', () => {
          SPN.plReordering = !SPN.plReordering;
          if (SPN.plReordering) {
            SPN.plSort = 'default';
            SPN.plFilter = '';
          }
          renderNormalShellPlaylist();
        }));
      }
    }
    pillsRow.appendChild(mkPill('spSortBy', `Sort (${SPN.plSort})`, () => {
      const orders = ['default', 'title', 'artist', 'dur'];
      SPN.plSort = orders[(orders.indexOf(SPN.plSort) + 1) % orders.length];
      SPN.plReordering = false;
      renderNormalShellPlaylist();
    }));
    pillsRow.appendChild(mkPill('spQueue', 'Queue', () => openNormalQueue()));
    box.appendChild(pillsRow);

    if (showSpnPlSearch) {
      const plFindInp = el('input', {
        type: 'text',
        className: 'spn-fld',
        id: 'spn-pl-search',
        style: 'margin:0 16px 12px;width:calc(100% - 32px)',
        placeholder: 'Find in playlist…',
        value: SPN.plFilter || '',
        autocomplete: 'off',
      });
      plFindInp.addEventListener('input', () => {
        SPN.plFilter = plFindInp.value || '';
        renderNormalShellPlaylist();
        const curEl = document.getElementById('spn-pl-search');
        if (curEl) { curEl.focus(); curEl.selectionStart = curEl.selectionEnd = curEl.value.length; }
      });
      box.appendChild(plFindInp);
    }

    const tracksContainer = el('div', { style: 'padding:0 16px 24px' });
    box.appendChild(tracksContainer);
    const trackAppendTarget = tracksContainer;
    void trackAppendTarget;

    if (SPN.plReordering && !isLiked && pl && (pl.editable || pl.isLocal) && Array.isArray(pl.ids) && pl.ids.length) {
      const dragHost = el('div');
      renderPlaylistReorderContainer(dragHost, pl.ids, {
        isNorm: true,
        onDrop: async (fromIdx, toIdx) => {
          if (pl.isSpotify) {
            const spTo = toIdx > fromIdx ? toIdx + 1 : toIdx;
            await mutateSpotifyPlaylistTracks(pl.id, 'MOV', [], { fromIndex: fromIdx, length: 1, toIndex: spTo });
            saveSpotifyCache();
          } else {
            saveLocalMeta();
          }
          toast('Playlist order saved');
        },
      });
      tracksContainer.appendChild(dragHost);
    } else if (tracks.length) {
      const playCtxIds = tracks.map((x) => x.id);
      for (const tr of tracks) {
        tracksContainer.appendChild(makeNormalTrackRow(tr, playCtxIds, ctxUri));
      }
      if (pl?.isSpotify && getPlaylistMissingCount(pl) > 0) {
        if (pl._tracksLoading || ensurePlaylistFullTracksLoaded(pl, () => {
          if (SPN.view === 'playlist' && SPN.openPlId === pl.id) renderNormalShellPlaylist();
        })) {
          tracksContainer.appendChild(el('p', {
            className: 'spn-sub',
            style: 'text-align:center;padding:12px 0',
            text: `Loading all ${Math.max(pl.count || 0, rawIds.length)} songs…`,
          }));
        }
      }
    } else {
      tracksContainer.appendChild(el('div', { className: 'spn-empty' }, [
        el('b', { text: "Let's find something for your playlist" }),
        el('p', { text: pl?.isSpotify && !pl._tracksLoaded ? 'Loading playlist tracks…' : 'Tap Add songs to put music here.' }),
      ]));
      if (pl?.isSpotify) {
        ensurePlaylistFullTracksLoaded(pl, () => {
          if (SPN.view === 'playlist' && SPN.openPlId === pl.id) renderNormalShellPlaylist();
        });
      }
    }
  }

  function renderNormalDrawer() {
    const drawer = document.getElementById('spn-drawer');
    if (!drawer) return;
    clearEl(drawer);

    const dName = AUTH.displayName || (AUTH.isAnonymous === false ? 'Spotify Listener' : 'Guest');
    const profBtn = el('button', { type: 'button', className: 'drawer-profile' }, [
      el('div', { className: 'avatar-btn', style: 'width:44px;height:44px;font-size:18px;margin:0' }, [
        AUTH.pfpUrl ? el('img', { src: AUTH.pfpUrl, alt: dName }) : dName[0].toUpperCase(),
      ]),
      el('div', null, [
        el('div', { style: 'font-size:18px;font-weight:700', text: dName }),
        el('div', { style: 'font-size:12.5px;color:var(--text-subdued)', text: 'View profile' }),
      ]),
    ]);
    profBtn.addEventListener('click', () => { closeNormalDrawer(); spnShow('profile', 'home'); });
    drawer.appendChild(profBtn);

    const hasSavedVault = getSavedAccountsList().length > 0;
    const addAccBtn = el('button', { type: 'button', className: 'drawer-item' }, [
      svgIc('spPlusAlt'),
      el('span', { text: AUTH.isAnonymous === false || hasSavedVault ? 'Add / Switch account' : 'Sign in with Spotify' }),
    ]);
    addAccBtn.addEventListener('click', () => {
      closeNormalDrawer();
      if (AUTH.isAnonymous === false || hasSavedVault) openAccountSwitcherModal();
      else startSpotifyLoginFlow();
    });
    drawer.appendChild(addAccBtn);

    const items = [
      ['spNotificationNew', "What's new", () => { closeNormalDrawer(); spnShow('whatsnew', 'home'); }],
      ['spRecentlyPlayed', 'Recents', () => { closeNormalDrawer(); spnShow('recents', 'home'); }],
      ['spGears', 'Settings and privacy', () => { closeNormalDrawer(); spnShow('settings', 'home'); }],
    ];
    for (const [icName, label, fn] of items) {
      const btn = el('button', { type: 'button', className: 'drawer-item' }, [
        svgIc(icName),
        el('span', { text: label }),
      ]);
      btn.addEventListener('click', fn);
      drawer.appendChild(btn);
    }
  }

  function renderNormalSettings() {
    const box = document.getElementById('spn-settings');
    if (!box) return;
    clearEl(box);

    const pageWrap = el('div', { className: 'st-page', style: 'padding:max(10px,env(safe-area-inset-top,10px)) 20px 156px' });
    const backBtn = el('button', { type: 'button', className: 'st-back', 'aria-label': 'Back' }, [svgIc('back')]);
    backBtn.addEventListener('click', () => {
      haptic('light');
      spnShow('home');
    });
    pageWrap.appendChild(el('div', { className: 'st-hdr' }, [
      backBtn,
      el('h1', { style: 'font-size:26px;font-weight:800;margin:0', text: 'Settings' }),
    ]));
    buildSettingsAccordionUI(pageWrap, {
      isNorm: true,
      onRerender: () => renderNormalSettings(),
    });
    box.appendChild(pageWrap);
  }

  function openNormalSettingsModal() {
    ensureNormalShell();
    PR.peekWeb = true;
    spnShow('settings', 'home');
  }

  function openNormalLibraryOverlay(openPlId = null) {
    ensureNormalShell();
    if (openPlId) {
      SPN.openPlId = openPlId;
      S.open = openPlId;
      const pl = openPlId === 'liked' ? null : findPlaylist(openPlId);
      if (pl?.isSpotify && getPlaylistMissingCount(pl) > 0) {
        pl._fetchAttempted = false;
        pl._forceRefetch = true;
      }
      spnShow('playlist', 'library');
    } else {
      SPN.openPlId = null;
      spnShow('library', 'library');
    }
  }

  function openNormalLyricsOverlay() {
    ensureNormalShell();
    const panel = document.getElementById('spn-lyrics');
    if (!panel) return;
    const t = getCurrentTrack();
    const [c1] = trackColors(t);
    panel.style.setProperty('--npbg', `color-mix(in srgb, ${c1 || '#4f3a75'} 72%, #121212)`);

    clearEl(panel);
    const downBtn = el('button', { type: 'button', className: 'icon-btn', 'data-sp-norm-back': '1', 'aria-label': 'Close Lyrics' }, [svgIc('spChevronDown')]);
    downBtn.addEventListener('click', () => { SPN.lyricsOpen = false; panel.classList.remove('on'); });
    const flagBtn = el('button', { type: 'button', className: 'icon-btn', 'aria-label': 'Lyrics source' }, [svgIc('flag')]);
    flagBtn.addEventListener('click', () => openLyricsChooserSheet());

    panel.appendChild(el('div', { className: 'npv-topbar' }, [
      downBtn,
      el('div', { className: 'npv-context' }, [
        el('div', { className: 'npv-context-name', id: 'spn-lyr-title', text: t ? t.title : 'Lyrics' }),
        el('div', { style: 'font-size:11px;opacity:0.75', id: 'spn-lyr-artist', text: t ? (t.artist || 'Spotify') : '' }),
      ]),
      flagBtn,
    ]));

    const lbody = el('div', { className: 'spn-lbody', id: 'spn-lbody' });
    panel.appendChild(lbody);

    const seekEl = el('div', { className: 'spn-seek' }, [el('i'), el('u')]);
    bindPointerBar(
      seekEl,
      (p) => { seeking = false; const d = getCurrentDuration(); if (d > 0) doSeek(p * d); },
      (p) => { seeking = true; previewSeekRatio(p); }
    );
    const ppBtn = el('button', { type: 'button', className: 'npv-play-btn spn-lp', 'aria-label': 'Play or pause' }, [svgIc(isCurrentPaused() ? 'spPlay' : 'spPause')]);
    ppBtn.addEventListener('click', () => togglePlayPause());
    const shareQuoteBtn = el('button', { type: 'button', className: 'icon-btn', 'aria-label': 'Share Lyric Story Card' }, [svgIc('spShareAndroid')]);
    shareQuoteBtn.addEventListener('click', () => shareLyricQuoteCard(t));

    panel.appendChild(el('div', { className: 'spn-lfoot' }, [
      seekEl,
      el('div', { className: 'spn-times' }, [el('span', { className: 'spn-cur', text: fmt(getCurrentPosition()) }), el('span', { className: 'spn-dur', text: fmt(getCurrentDuration()) })]),
      el('div', { className: 'npv-controls', style: 'margin:8px 0 0;justify-content:space-between' }, [el('span', { style: 'width:44px' }), ppBtn, shareQuoteBtn]),
    ]));

    SPN.lyricsOpen = true;
    panel.classList.add('on');
    updateSeekDisplay();
    if (t) {
      ensureLyricsForCurrent();
      renderLyricsTarget(lbody, {
        lineClass: 'spn-ll ln',
        crClass: 'spn-cr',
        emptyClass: 'spn-empty',
        emptyBtnClass: 'btn-primary-green',
      });
      syncLyricsHighlight(true);
      ensureLyricWordLoop();
    } else {
      lbody.appendChild(el('div', { className: 'spn-empty' }, [el('b', { text: 'No song playing' }), el('p', { text: 'Play a song to see synced lyrics.' })]));
    }
  }

  function renderNormalMini() {
    const mini = document.getElementById('spn-mini');
    if (!mini) return;
    clearEl(mini);
    const t = getCurrentTrack();
    const paused = isCurrentPaused();
    const [c1] = trackColors(t);
    mini.style.setProperty('--minibg', `color-mix(in srgb, ${c1 || '#2b3a42'} 48%, #202024)`);

    const metaBtn = el('button', { type: 'button', className: 'mini-meta' }, [
      el('div', { className: 'mini-title', text: t ? t.title : 'Tap a song to play' }),
      el('div', { className: 'mini-artist', text: t ? (t.artist || 'Spotify') : 'Your library & Spotify ready' }),
    ]);
    metaBtn.addEventListener('click', (e) => { e.stopPropagation(); openNormalNP(); });

    const devBtn = el('button', {
      type: 'button',
      className: `icon-btn ${hasNonFlatAudioDsp() ? 'active-green' : 'subdued'}`.trim(),
      style: 'width:34px;height:34px',
      'aria-label': 'Devices & Audio',
    }, [svgIc('spDevices')]);
    devBtn.addEventListener('click', (e) => { e.stopPropagation(); openNormalDevicesAndFxSheet(); });

    const saveEl = spnSaveBtn(t?.id);

    const ppBtn = el('button', { type: 'button', className: 'icon-btn spn-lp', style: 'width:36px;height:36px', 'aria-label': paused ? 'Play' : 'Pause' }, [svgIc(paused ? 'spPlay' : 'spPause')]);
    ppBtn.addEventListener('click', (e) => { e.stopPropagation(); togglePlayPause(); });

    mini.appendChild(makeSpnCover(t?.title || '♪', t?.cover || '', t?.id || 'mini'));
    mini.appendChild(metaBtn);
    mini.appendChild(el('div', { className: 'mini-actions' }, [devBtn, saveEl, ppBtn]));
    mini.appendChild(el('div', { className: 'mini-progress-track' }, [el('div', { className: 'mini-progress-fill' })]));
    mini.onclick = () => openNormalNP();
    _spnMiniBarNode = null;
    updateSeekDisplay();
  }

  function openNormalNP() {
    ensureNormalShell();
    renderNormalNP();
    SPN.npOpen = true;
    document.getElementById('spn-np')?.classList.add('on');
    if (typeof requestAnimationFrame === 'function') requestAnimationFrame(() => updateSeekDisplay());
  }

  function closeNormalNP() {
    SPN.npOpen = false;
    document.getElementById('spn-np')?.classList.remove('on');
  }

  function renderNormalNP() {
    const np = document.getElementById('spn-np');
    if (!np) return;
    const t = getCurrentTrack();
    const paused = isCurrentPaused();
    const [c1] = trackColors(t);
    np.style.setProperty('--npbg', `color-mix(in srgb, ${c1 || '#3d2c5e'} 65%, #121212)`);
    np.classList.toggle('canvas-on', Boolean(SPN.canvasMode && !paused));
    clearEl(np);
    const covUrl = t?.cover || '';
    const blurBg = el('div', {
      className: `spn-np-blur ${covUrl ? 'has-img' : ''}`.trim(),
      style: covUrl ? `background-image:url("${covUrl.replace(/"/g, '\\"')}")` : '',
    });
    np.appendChild(blurBg);

    const downBtn = el('button', { type: 'button', className: 'icon-btn', 'aria-label': 'Close Now Playing' }, [svgIc('spChevronDown')]);
    downBtn.addEventListener('click', closeNormalNP);

    const ctxPl = S.activeContextUri ? getAllPlaylists().find((p) => p.uri === S.activeContextUri) : null;
    const ctxLabel = S.activeContextUri?.includes(':collection')
      ? 'Liked Songs'
      : (ctxPl?.name || (t?.source === 'local' ? 'Local Songs' : 'Lucent'));

    const canvasBtn = el('button', {
      type: 'button',
      className: `icon-btn ${SPN.canvasMode ? 'active-green' : ''}`.trim(),
      'aria-label': 'Toggle Canvas',
      title: 'Toggle Canvas Mode',
    }, [svgIcSize('spPreview', 20)]);
    canvasBtn.addEventListener('click', () => {
      SPN.canvasMode = !SPN.canvasMode;
      renderNormalNP();
      toast(SPN.canvasMode ? 'Canvas visual enabled' : 'Canvas visual off');
    });
    const moreBtn = el('button', { type: 'button', className: 'icon-btn', 'aria-label': 'Track options' }, [svgIc('spMoreAndroid')]);
    moreBtn.addEventListener('pointerdown', (e) => e.stopPropagation());
    moreBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      openNormalTrackSheet(t);
    });

    np.appendChild(el('div', { className: 'npv-topbar' }, [
      downBtn,
      el('div', { className: 'npv-context' }, [
        el('div', { className: 'npv-context-label', text: 'PLAYING FROM PLAYLIST' }),
        el('div', { className: 'npv-context-name', text: ctxLabel }),
      ]),
      el('div', { style: 'display:flex;align-items:center' }, [canvasBtn, moreBtn]),
    ]));

    const artWrap = el('div', { className: 'npv-art-stage' }, [makeSpnCover(t?.title || '♪', t?.cover || '', t?.id || 'np')]);
    artWrap.querySelector('.spn-c').style.width = '100%';
    artWrap.querySelector('.spn-c').style.height = '100%';
    attachHorizontalSwipeSkip(artWrap);
    np.appendChild(artWrap);

    const artRowKids = [];
    if (t?.explicit) {
      const exp = svgIc('spExplicit');
      exp.style.width = '15px';
      exp.style.height = '15px';
      artRowKids.push(exp);
    }
    artRowKids.push(el('span', { text: t ? (t.artist || 'Spotify') : '' }));
    const artTap = el('div', { className: 'npv-track-artist-row' }, artRowKids);
    if (t?.artist && !isInvalidArtistName(t.artist)) {
      artTap.addEventListener('click', () => {
        closeNormalNP();
        const leadArtist = t.artist.split(',')[0].trim();
        openNormalArtistView(leadArtist, { uri: t.artistUri || '', name: leadArtist, image: t.cover || '' });
      });
    }

    np.appendChild(el('div', { className: 'npv-track-row' }, [
      el('div', { className: 'npv-track-meta' }, [
        el('div', { className: 'npv-track-title', text: t ? t.title : 'Not playing' }),
        artTap,
      ]),
      spnSaveBtn(t?.id),
    ]));

    const seekBar = el('div', { className: 'spn-seek', id: 'spn-np-seek' }, [el('i'), el('u')]);
    bindPointerBar(
      seekBar,
      (p) => { seeking = false; const d = getCurrentDuration(); if (d > 0) doSeek(p * d); },
      (p) => { seeking = true; previewSeekRatio(p); }
    );
    np.appendChild(seekBar);
    np.appendChild(el('div', { className: 'spn-times' }, [
      el('span', { className: 'spn-cur', text: fmt(getCurrentPosition()) }),
      el('span', { className: 'spn-dur', text: fmt(getCurrentDuration()) }),
    ]));

    const shufMode = S.shuffleMode || 'off';
    const shufBtn = el('button', {
      type: 'button',
      className: `npv-ctrl-btn ${shufMode !== 'off' ? 'active' : ''}`.trim(),
      'data-spn-np-shuf': shufMode,
      style: shufMode === 'smart' ? 'color:#4aa3ff' : '',
      'aria-label': SHUFFLE_LABELS[shufMode],
    }, [svgIc(shufMode === 'smart' ? 'spShuffleSmart' : 'spShuffle')]);
    shufBtn.addEventListener('click', () => { cycleShuffleMode(); renderNormalNP(); });

    const prevBtn = el('button', { type: 'button', className: 'npv-ctrl-btn', 'aria-label': 'Previous' }, [svgIc('spSkipBack')]);
    prevBtn.addEventListener('click', () => step(-1));
    const bigPpBtn = el('button', { type: 'button', className: 'npv-play-btn spn-lp', 'aria-label': paused ? 'Play' : 'Pause' }, [svgIc(paused ? 'spPlay' : 'spPause')]);
    bigPpBtn.addEventListener('click', () => togglePlayPause());
    const nextBtn = el('button', { type: 'button', className: 'npv-ctrl-btn', 'aria-label': 'Next' }, [svgIc('spSkipForward')]);
    nextBtn.addEventListener('click', () => step(1));
    const repMode = S.rep || 0;
    const repBtn = el('button', {
      type: 'button',
      className: `npv-ctrl-btn ${repMode > 0 ? 'active' : ''}`.trim(),
      'aria-label': 'Repeat',
    }, [svgIc(repMode === 2 ? 'spRepeatOnce' : 'spRepeat')]);
    repBtn.addEventListener('click', () => { ACT.rep(); renderNormalNP(); });
    np.appendChild(el('div', { className: 'npv-controls' }, [shufBtn, prevBtn, bigPpBtn, nextBtn, repBtn]));

    const devText = (PR.eqPreset && PR.eqPreset !== 'flat') ? `This Phone · EQ ${PR.eqPreset.toUpperCase()}` : 'This Phone';
    const devBtn = el('button', { type: 'button', className: 'npv-device-pill', 'aria-label': 'Connect to a device' }, [
      svgIcSize('spDevices', 18),
      el('span', { text: devText }),
    ]);
    devBtn.addEventListener('click', () => openNormalDevicesAndFxSheet());

    const shBtn = el('button', { type: 'button', className: 'icon-btn', 'aria-label': 'Share' }, [svgIcSize('spShareAndroid', 20)]);
    shBtn.addEventListener('click', () => openNormalShareSheet(t));
    const qBtn = el('button', { type: 'button', className: 'icon-btn', id: 'spn-np-queue-btn', 'aria-label': 'Queue' }, [svgIcSize('spQueue', 20)]);
    qBtn.addEventListener('click', () => openNormalQueue());
    np.appendChild(el('div', { className: 'npv-bottom-utils' }, [
      devBtn,
      el('div', { style: 'display:flex;gap:4px;align-items:center' }, [shBtn, qBtn]),
    ]));

    if (PR.showLyricsPreview !== false) {
      const expBtn = el('button', { type: 'button', 'aria-label': 'Expand lyrics' }, [svgIc('expand')]);
      const prevEl = el('div', { className: 'spn-lyr-prev', id: 'spn-np-lyr-prev' });
      renderNormalNpLyricsPreview(prevEl, activeLyricIdx, 'Tap to view synced lyrics');
      const lyrBox = el('div', { className: 'npv-lyrics-card', id: 'spn-np-lyr-box' }, [
        el('div', { className: 'npv-lyrics-head' }, [el('span', { text: 'Lyrics' }), expBtn]),
        prevEl,
      ]);
      lyrBox.addEventListener('click', () => openNormalLyricsOverlay());
      np.appendChild(lyrBox);
    }

    // About the artist & Credits cards inside NPV scroll (synced with real artist data!)
    if (t && t.artist && !isInvalidArtistName(t.artist)) {
      const leadArtist = t.artist.split(',')[0].trim();
      const cacheKey = normalizeArtistKey(leadArtist) || leadArtist.toLowerCase();
      const cachedArt = artistInfoCache.get(cacheKey);
      const isFol = isArtistFollowed(leadArtist);
      const artAvatar = makeSpnCover(leadArtist, cachedArt?.image || t.cover || '', leadArtist);
      artAvatar.style.width = '48px';
      artAvatar.style.height = '48px';
      artAvatar.style.borderRadius = '50%';
      artAvatar.style.flexShrink = '0';
      const lstText = cachedArt?.monthlyListeners
        ? `${Number(cachedArt.monthlyListeners).toLocaleString()} monthly listeners`
        : 'Verified Artist';
      const folBtn = el('button', { type: 'button', className: `follow-pill ${isFol ? 'following' : ''}`.trim(), text: isFol ? 'Following' : 'Follow' });
      folBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleFollowArtist(leadArtist);
        renderNormalNP();
      });
      const bioEl = el('div', { style: 'font-size:13px;color:#d8d8d8;line-height:1.4', text: cachedArt?.bio || `${leadArtist} · Verified Artist` });
      const lstSub = el('div', { style: 'font-size:12px;color:var(--text-subdued)', text: lstText });
      const aboutCard = el('div', { className: 'npv-card', role: 'button', tabindex: '0' }, [
        el('div', { style: 'font-size:15px;font-weight:700;margin-bottom:12px', text: 'About the artist' }),
        el('div', { style: 'display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:10px' }, [
          el('div', { style: 'display:flex;align-items:center;gap:10px;min-width:0' }, [
            artAvatar,
            el('div', { style: 'min-width:0' }, [
              el('div', { style: 'font-weight:700;font-size:15px;display:flex;align-items:center;gap:5px' }, [
                el('span', { text: leadArtist }),
                el('span', { style: 'color:#3d91f4;display:inline-flex' }, [svgIcSize('spVerified', 14)]),
              ]),
              lstSub,
            ]),
          ]),
          folBtn,
        ]),
        bioEl,
      ]);
      aboutCard.addEventListener('click', () => {
        closeNormalNP();
        openNormalArtistView(leadArtist, cachedArt || { uri: t.artistUri || '', name: leadArtist, image: t.cover || '' });
      });
      np.appendChild(aboutCard);
      if (!cachedArt && typeof fetchArtistDetails === 'function') {
        fetchArtistDetails(t).then((info) => {
          if (!info || !aboutCard.parentNode) return;
          if (info.monthlyListeners) lstSub.textContent = `${Number(info.monthlyListeners).toLocaleString()} monthly listeners`;
          if (info.bio) bioEl.textContent = info.bio;
          if (info.image && !artAvatar.querySelector('img')) {
            clearEl(artAvatar);
            artAvatar.appendChild(el('img', { src: info.image, alt: leadArtist, style: 'width:100%;height:100%;object-fit:cover' }));
          }
        }).catch(() => { });
      }
    }

    if (t) {
      const credCard = el('div', { className: 'npv-card', role: 'button', tabindex: '0' }, [
        el('div', { style: 'display:flex;justify-content:space-between;align-items:center;margin-bottom:12px' }, [
          el('span', { style: 'font-size:15px;font-weight:700', text: 'Credits' }),
          el('span', { style: 'font-size:12px;font-weight:700;color:var(--green)', text: 'Show all' }),
        ]),
        el('div', { style: 'font-size:13.5px;font-weight:700;margin-bottom:2px', text: t.artist || 'Spotify Artist' }),
        el('div', { style: 'font-size:12px;color:var(--text-subdued);margin-bottom:10px', text: 'Main Artist' }),
        el('div', { style: 'font-size:13.5px;font-weight:700;margin-bottom:2px', text: t.album || 'Studio Release' }),
        el('div', { style: 'font-size:12px;color:var(--text-subdued)', text: 'Album / Production' }),
      ]);
      credCard.addEventListener('click', () => openNormalCreditsSheet(t));
      np.appendChild(credCard);
    }

    updateSeekDisplay();
  }

  function syncNormalPlayButtons(paused) {
    document.querySelectorAll('#spn-shell .spn-lp').forEach((btn) => {
      clearEl(btn);
      btn.appendChild(svgIc(paused ? 'spPlay' : 'spPause'));
    });
  }

  let lastNormalMiniSig = '';
  let lastNormalNpSig = '';
  let lastAdScanTs = 0;

  function syncNormalShellOnTrackUpdate(t, paused) {
    const shell = document.getElementById('spn-shell');
    if (shell) shell.classList.toggle('playing', !paused);

    const miniSig = `${t?.id || ''}|${t?.title || ''}|${t?.artist || ''}|${t?.cover || ''}|${Boolean(t && S.liked.has(t.id))}`;
    if (miniSig !== lastNormalMiniSig || !document.querySelector('#spn-mini .mini-meta')) {
      lastNormalMiniSig = miniSig;
      renderNormalMini();
    }
    if (SPN.npOpen) {
      const npSig = `${miniSig}|${S.shuffleMode || 'off'}|${S.rep || 0}|${sleepEndOfTrack ? 'eot' : (S.sleep || 0)}|${PR.voiceCmd ? 1 : 0}|${S.activeContextUri || ''}`;
      if (npSig !== lastNormalNpSig || !document.getElementById('spn-np-seek')) {
        lastNormalNpSig = npSig;
        renderNormalNP();
      }
    }
    document.querySelectorAll('#spn-shell .spn-track[data-track-id]').forEach((row) => {
      const isCur = Boolean(t && row.dataset.trackId === t.id);
      row.classList.toggle('cur', isCur);
      const eq = row.querySelector('.play-eq');
      if (eq) {
        eq.classList.toggle('show', isCur);
        eq.classList.toggle('paused', isCur && paused);
      }
    });
    if (SPN.lyricsOpen) {
      const lyrTitle = document.getElementById('spn-lyr-title');
      const lyrArtist = document.getElementById('spn-lyr-artist');
      if (lyrTitle) lyrTitle.textContent = t ? t.title : 'Lyrics';
      if (lyrArtist) lyrArtist.textContent = t ? (t.artist || 'Spotify') : '';
    }
    if (SPN.queueOpen && typeof renderNormalQueue === 'function') {
      renderNormalQueue();
    }
    syncNormalPlayButtons(paused);
  }

  function renderNormalShellAll() {
    ensureNormalShell();
    spnShow(SPN.view || 'home');
    lastNormalMiniSig = '';
    renderNormalMini();
    if (SPN.npOpen) {
      lastNormalNpSig = '';
      renderNormalNP();
    }
  }

  let spnInitialRendered = false;
  function refreshNormalSpotifyOverlays() {
    if (!PR.peekWeb) return;
    ensureNormalShell();
    if (!spnInitialRendered) {
      spnInitialRendered = true;
      renderNormalShellAll();
    }
    const now = Date.now();
    if (now - lastAdScanTs > 6000) {
      lastAdScanTs = now;
      removeSpotifyAdElements();
    }
  }

  function installNormalSpotifyFixes() {
    if (normalFixesInstalled) return;
    normalFixesInstalled = true;
    if (PR.peekWeb) refreshNormalSpotifyOverlays();
  }

  /* ================== MOUNT CHORDLY ROOT SHELL ================== */
  function bindPointerBar(barEl, cb, onPreview = null) {
    if (!barEl) return;
    let active = false;
    let lastPct = 0;
    let lastCommitTs = 0;
    const computePct = (e) => {
      const r = typeof barEl.getBoundingClientRect === 'function' ? barEl.getBoundingClientRect() : { left: 0, width: 300 };
      const w = r.width || 300;
      return Math.min(1, Math.max(0, (Number(e.clientX || 0) - r.left) / w));
    };
    barEl.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      if (e.cancelable) e.preventDefault();
      active = true;
      if (typeof barEl.setPointerCapture === 'function' && e.pointerId !== undefined) {
        try { barEl.setPointerCapture(e.pointerId); } catch { }
      }
      barEl.classList.add('hot');
      lastPct = computePct(e);
      if (typeof onPreview === 'function') onPreview(lastPct);
      else cb(lastPct);
      lastCommitTs = Date.now();
    });
    let dragRafPending = false;
    barEl.addEventListener('pointermove', (e) => {
      if (!active) return;
      e.stopPropagation();
      if (e.cancelable) e.preventDefault();
      lastPct = computePct(e);
      if (typeof onPreview === 'function') {
        if (!dragRafPending) {
          dragRafPending = true;
          const runPrev = () => {
            dragRafPending = false;
            if (active) onPreview(lastPct);
          };
          if (typeof requestAnimationFrame === 'function') requestAnimationFrame(runPrev);
          else runPrev();
        }
      } else {
        const now = Date.now();
        if (now - lastCommitTs > 80) {
          lastCommitTs = now;
          cb(lastPct);
        }
      }
    });
    const end = (e) => {
      if (!active) return;
      if (e) e.stopPropagation();
      active = false;
      barEl.classList.remove('hot');
      cb(lastPct);
    };
    barEl.addEventListener('pointerup', end);
    barEl.addEventListener('pointercancel', end);
  }

  function mountRootUI() {
    if (rootMounted || document.getElementById('mp-root')) {
      rootMounted = true;
      return;
    }
    if (!document.body) return;
    rootMounted = true;

    const fileInput = el('input', {
      id: 'mp-file',
      type: 'file',
      accept: 'audio/*',
      multiple: 'multiple',
      style: 'display:none',
    });
    fileInput.addEventListener('change', async () => {
      const files = Array.from(fileInput.files || []);
      if (!files.length) return;
      const addedIds = [];
      for (const f of files) {
        const cleanTitle = (f.name || 'Local Track').replace(/\.[^.]+$/, '');
        const id = 'loc_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
        const src = URL.createObjectURL(f);
        upsertTrack({ id, uri: '', title: cleanTitle, artist: 'Local file', cover: '', dur: 0, source: 'local', src });
        await idbPutTrack({ id, title: cleanTitle, artist: 'Local file', blob: f });
        addedIds.push(id);
      }
      fileInput.value = '';
      renderAllViews();
      if (addedIds.length) playIds(addedIds, 0);
      toast(`Added ${addedIds.length} local track${addedIds.length > 1 ? 's' : ''}`);
    });

    if (IS_DESKTOP_EXT) {
      const modalWrap = el('div', { className: 'ch-modal', id: 'ch-modal' }, [
        el('div', { className: 'ch-modal-card', id: 'ch-modal-card' }),
      ]);
      modalWrap.addEventListener('click', (e) => {
        if (e.target === modalWrap) closeModal();
      });
      const extHostRoot = el('div', { id: 'mp-root', 'data-ext-host': '1' }, [
        fileInput,
        modalWrap,
        el('div', { className: 'toast', id: 'toast' }),
      ]);
      document.body.appendChild(extHostRoot);
      applyPreferences();
      return;
    }

    const scrollBox = el('div', { id: 'scroll' }, [
      el('div', { id: 'view' }),
      el('div', { style: 'height:190px' }),
    ]);

    const hb = el('button', { type: 'button', className: 'dock-orb dock-orb-left liquid-glass', id: 'hb', 'aria-label': 'Expand Navigation' }, [svgIc('home')]);
    hb.addEventListener('click', (e) => {
      e.stopPropagation();
      haptic('light');
      setDockMorphed(false);
    });
    const sb = el('button', { type: 'button', className: 'dock-orb dock-orb-right liquid-glass', id: 'sb', 'aria-label': 'Search' }, [svgIc('search')]);
    sb.addEventListener('click', (e) => {
      e.stopPropagation();
      haptic('light');
      go('search');
    });

    const mppBtn = el('button', { type: 'button', className: 'player-btn', id: 'mpp', 'aria-label': 'Play or pause' }, [svgIc('play')]);
    mppBtn.addEventListener('click', (e) => { e.stopPropagation(); togglePlayPause(); });
    const mnxBtn = el('button', { type: 'button', className: 'player-btn btn-next', id: 'mnx', 'aria-label': 'Next Track' }, [svgIc('ff')]);
    mnxBtn.addEventListener('click', (e) => { e.stopPropagation(); step(1); });

    const miniBtn = el('div', { className: 'dock-player', id: 'mini', role: 'button', tabindex: '0' }, [
      el('div', { className: 'cv', id: 'mth', 'data-l': '♪' }),
      el('div', { className: 'player-meta t' }, [
        el('div', { className: 'player-title', id: 'mt', text: 'Not playing' }),
        el('div', { className: 'player-artist', id: 'ma', text: 'Tap a song' }),
      ]),
      el('div', { className: 'player-controls' }, [mppBtn, mnxBtn]),
    ]);
    let miniSwipeTs = 0;
    miniBtn.addEventListener('click', (e) => {
      if (Date.now() - miniSwipeTs < 340) return;
      if (e.target && e.target.closest('.player-controls')) return;
      openFull();
    });
    attachHorizontalSwipeSkip(miniBtn, () => { miniSwipeTs = Date.now(); });

    const navIndicator = el('div', { className: 'nav-indicator', id: 'navIndicator' });
    const tabsNav = el('nav', { className: 'dock-nav-pill liquid-glass', id: 'tabs', 'aria-label': 'Primary Navigation' }, [
      navIndicator,
      ...[
        ['home', 'Home', 'home'],
        ['explore', 'Explore', 'grid'],
        ['radio', 'Radio', 'radio'],
        ['lib', 'Library', 'lib'],
        ['search', 'Search', 'search'],
      ].map(([tKey, label, iconName], idx) =>
        el('button', {
          type: 'button',
          className: `nav-tab ${tKey === 'home' ? 'is-active on' : ''}`.trim(),
          'data-index': String(idx),
          'data-t': tKey,
        }, [svgIc(iconName), el('span', { text: label })])
      ),
    ]);

    const liquidDock = el('div', { className: 'liquid-dock', id: 'liquidDock' }, [
      miniBtn,
      tabsNav,
      hb,
      sb,
    ]);

    const grabBtn = el('button', { type: 'button', className: 'grab', id: 'close', 'aria-label': 'Close' });
    grabBtn.addEventListener('click', closeFull);

    const starBtn = el('button', { type: 'button', className: 'rb', id: 'star', 'aria-label': 'Favorite' }, [svgIc('star')]);
    starBtn.addEventListener('click', () => ACT.like());

    const moreBtn = el('button', { type: 'button', className: 'rb', id: 'more', 'aria-label': 'More' }, [
      svgIc('dots', 'd'),
      svgIc('share', 'sh so'),
    ]);
    moreBtn.addEventListener('pointerdown', (e) => e.stopPropagation());
    moreBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const f = document.getElementById('full');
      if (!f) return;
      if (f.classList.contains('fs')) {
        const cur = getCurrentTrack();
        if (cur) ACT.share_track_id({ id: cur.id });
        return;
      }
      if (!f.classList.contains('menu-o')) buildPopMenu();
      f.classList.toggle('menu-o');
      resetIdleTimer();
    });

    const scrim = el('div', { className: 'scrim', id: 'scrim' });
    scrim.addEventListener('click', () => document.getElementById('full')?.classList.remove('menu-o'));
    const popMenu = el('div', { className: 'menu', id: 'pop' });

    const clBtn = el('button', { type: 'button', className: 'cl', id: 'cl' });
    clBtn.addEventListener('click', () => setMode('lyr'));

    const seekBar = el('div', { className: 'bar', id: 'seek' }, [el('i', { className: 'fill' })]);
    bindPointerBar(
      seekBar,
      (p) => {
        seeking = false;
        const dur = getCurrentDuration();
        if (dur > 0) doSeek(p * dur);
      },
      (p) => {
        seeking = true;
        previewSeekRatio(p);
      }
    );

    const prevBtn = el('button', { type: 'button', className: 'ib', id: 'prev', 'aria-label': 'Previous' }, [svgIc('rw')]);
    prevBtn.addEventListener('click', () => step(-1));
    const ppBtn = el('button', { type: 'button', className: 'ib', id: 'pp', 'aria-label': 'Play or pause' }, [
      el('span', { className: 'pp play', id: 'pp-ic' }, [svgIc('play')]),
    ]);
    ppBtn.addEventListener('click', () => togglePlayPause());
    const nextBtn = el('button', { type: 'button', className: 'ib', id: 'next', 'aria-label': 'Next' }, [svgIc('ff')]);
    nextBtn.addEventListener('click', () => step(1));

    const volBar = el('div', { className: 'bar', id: 'vol' }, [
      el('i', { className: 'fill', style: `transform:scaleX(${Math.max(0, Math.min(1, Number(PR.vol ?? 1)))})` }),
    ]);
    bindPointerBar(volBar, (p) => {
      volDragging = true;
      PR.vol = p;
      savePR();
      const vf = volBar.querySelector('.fill');
      if (vf) vf.style.transform = `scaleX(${p})`;
      setVolumePct(p * 100);
      volDragging = false;
    });

    const blBtn = el('button', { type: 'button', className: 'ib', id: 'bl', 'aria-label': 'Lyrics' }, [svgIc('quote')]);
    blBtn.addEventListener('click', () => setMode('lyr'));
    const micBtn = el('button', {
      type: 'button',
      className: 'ib',
      id: 'mp-mic-btn',
      'aria-label': 'Voice Command',
      style: PR.voiceCmd ? '' : 'display:none',
    }, [svgIc('mic')]);
    micBtn.addEventListener('click', () => {
      haptic('light');
      startRecognition();
    });
    const initShufMode = S.shuffleMode || 'off';
    const bshufBtn = el('button', {
      type: 'button',
      className: `ib ${initShufMode !== 'off' ? 'on' : ''}`.trim(),
      id: 'bshuf',
      'data-shuf-mode': initShufMode,
      style: initShufMode === 'smart' ? 'color:#4aa3ff' : (initShufMode === 'shuffle' ? 'color:var(--ac, #1ed760)' : ''),
      'aria-label': SHUFFLE_LABELS[initShufMode] || 'No Shuffle',
    }, [svgIc('shuf')]);
    bshufBtn.addEventListener('click', () => cycleShuffleMode());
    const bqBtn = el('button', { type: 'button', className: 'ib', id: 'bq', 'aria-label': 'Queue' }, [svgIc('list')]);
    bqBtn.addEventListener('click', () => setMode('q'));

    const faEl = el('p', { id: 'fa', text: '', style: 'cursor:pointer' });
    faEl.addEventListener('click', () => {
      const curT = getCurrentTrack();
      if (curT && curT.artist && !isInvalidArtistName(curT.artist)) {
        closeFull();
        openArtistPage(curT.artist.split(',')[0].trim(), { uri: curT.artistUri || '', name: curT.artist.split(',')[0].trim(), image: curT.cover || '' });
      }
    });
    const fullEl = el('div', { className: 'full', id: 'full', 'data-m': 'art' }, [
      el('div', { className: 'f-blur-bg', id: 'f-blur-bg' }),
      el('div', { className: 'glow' }),
      grabBtn,
      el('p', { className: 'pf', text: 'Chordly' }),
      el('div', { className: 'hd' }, [
        el('div', { className: 'cv', id: 'art', 'data-l': '♪' }),
        el('div', { className: 'tx' }, [
          el('div', null, [el('h2', { id: 'ft', text: 'Not playing' }), faEl]),
          starBtn,
          moreBtn,
        ]),
      ]),
      scrim,
      popMenu,
      el('div', { className: 'mid' }, [
        clBtn,
        el('div', { className: 'pane lyr', id: 'lyr' }),
        el('div', { className: 'pane q', id: 'q' }),
      ]),
      el('div', { className: 'foot' }, [
        seekBar,
        el('div', { className: 'tm' }, [el('span', { id: 'cur', text: '0:00' }), el('span', { id: 'rem', text: '-0:00' })]),
        el('div', { className: 'ctl' }, [prevBtn, ppBtn, nextBtn]),
        el('div', { className: 'vr' }, [svgIc('vl'), volBar, svgIc('vh')]),
        el('div', { className: 'bt' }, [blBtn, micBtn, bshufBtn, bqBtn]),
        el('p', { className: 'dev', id: 'dev', text: '', style: 'display:none' }),
      ]),
    ]);

    ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart'].forEach((ev) => {
      fullEl.addEventListener(ev, resetIdleTimer, { passive: true });
    });

    // Swipe down on grab / player header to close full player
    let fsStartY = 0;
    fullEl.addEventListener('touchstart', (e) => {
      if (e.touches && e.touches[0] && e.target && e.target.closest('.grab, .hd, .pf')) {
        fsStartY = e.touches[0].clientY;
      } else {
        fsStartY = 0;
      }
    }, { passive: true });
    fullEl.addEventListener('touchend', (e) => {
      if (fsStartY && e.changedTouches && e.changedTouches[0] && e.changedTouches[0].clientY - fsStartY > 75) {
        closeFull();
      }
      fsStartY = 0;
    }, { passive: true });

    const modalWrap = el('div', { className: 'ch-modal', id: 'ch-modal' }, [
      el('div', { className: 'ch-modal-card', id: 'ch-modal-card' }),
    ]);
    modalWrap.addEventListener('click', (e) => {
      if (e.target === modalWrap) closeModal();
    });

    const app = el('div', { id: 'app' }, [
      scrollBox,
      liquidDock,
      fullEl,
      modalWrap,
      el('div', { className: 'toast', id: 'toast' }),
    ]);

    // 120Hz rAF-throttled Liquid Glass dock collapse animation
    let lastScrollY = 0;
    let scrollTick = 0;
    const rafFn = typeof requestAnimationFrame === 'function' ? requestAnimationFrame : (fn) => setTimeout(fn, 16);
    scrollBox.addEventListener('scroll', () => {
      if (scrollTick) return;
      scrollTick = rafFn(() => {
        scrollTick = 0;
        const y = scrollBox.scrollTop || 0;
        if (y > lastScrollY + 10 && y > 44) {
          setDockMorphed(true);
          app.classList.add('col');
        } else if (y < lastScrollY - 10 || y <= 20) {
          setDockMorphed(false);
          app.classList.remove('col');
        }
        lastScrollY = y;
      });
    }, { passive: true });

    tabsNav.addEventListener('pointerdown', (e) => e.stopPropagation());
    tabsNav.addEventListener('touchstart', (e) => e.stopPropagation(), { passive: true });
    tabsNav.addEventListener('click', (e) => {
      e.stopPropagation();
      const tabBtn = e.target && e.target.closest ? e.target.closest('[data-t]') : null;
      if (tabBtn) {
        haptic('light');
        go(tabBtn.dataset.t);
      }
    });
    miniBtn.addEventListener('pointerdown', (e) => e.stopPropagation());
    miniBtn.addEventListener('touchstart', (e) => e.stopPropagation(), { passive: true });

    app.addEventListener('click', (e) => {
      if (e.target && e.target.closest && e.target.closest('#tabs')) return;
      const tabBtn = e.target && e.target.closest ? e.target.closest('[data-t]') : null;
      if (tabBtn && !tabBtn.closest('#ch-modal')) {
        haptic('light');
        go(tabBtn.dataset.t);
      }
    });

    const root = el('div', { id: 'mp-root' }, [fileInput, app]);
    document.body.appendChild(root);
    applyPreferences();
    go(S.view || 'home');
    updateUI();
  }

  /* ================== SPOTIFY ADBLOCKER & UA SYNC ================== */
  let lastAdSkipTs = 0;
  let adBlockerInstalled = false;
  const seenAdUris = new Set();
  const adAttemptByUri = new Map();
  let adSkipTokens = 20;
  let lastAdTokenRefillTs = Date.now();

  let lastAdDomCleanTs = 0;
  let lastPromoDomScanTs = 0;
  function removeSpotifyAdElements(force = false) {
    if (PR.adBlock === false) return;
    injectAdBlockStyle();
    const nowClean = Date.now();
    if (!force && nowClean - lastAdDomCleanTs < 2200) return;
    lastAdDomCleanTs = nowClean;
    try {
      const adNodes = document.querySelectorAll(
        '.HomeNativeAdsSection-root, .HomePromotionSection-root, .HomeSpotlightSection-root, ' +
        '.AdContainer-root, .VideoTakeover-root, .spc-highlight-focal-point-container, ' +
        '[data-testid="ad-slot-container"], [data-testid*="ad-slot"], [data-testid*="hpto"], ' +
        '[data-testadtype]:not([data-testadtype="ad-type-none"]), .ButtonInner-sc-14ud5tc-0.fcsOIN, ' +
        '[data-testid="upgrade-button"], [aria-label*="Explore Premium" i], [title*="Explore Premium" i], ' +
        '[aria-label="Upgrade to Premium"], [data-testid="upsell-dialog"], [data-testid="upsell-download-app-button"], ' +
        '[data-testid="mobile-web-upsell"], [data-testid*="premium-upsell"]'
      );
      if (adNodes && adNodes.length) {
        adNodes.forEach((node) => {
          if (node && !node.closest('#mp-root, #spn-shell, #sp-norm-root')) {
            try {
              node.dataset.spNormHidden = '1';
              node.style.setProperty('display', 'none', 'important');
            } catch { }
          }
        });
      }

      // Scan Normal Spotify Home promo cards & Explore Premium header buttons when Normal/Peek UI is active
      if (((PR.peekWeb && !PR.extNative) || (IS_DESKTOP_EXT && PR.desktopUi === 'normal')) && (force || nowClean - lastPromoDomScanTs >= 4500)) {
        lastPromoDomScanTs = nowClean;
        const headerUpsells = document.querySelectorAll('header a, header button, [data-testid="global-nav-bar"] a, [data-testid="global-nav-bar"] button');
        for (const btn of headerUpsells) {
          if (btn.closest('#mp-root, #tw-shell, #tw-norm-toolbar, [data-sp-norm-hidden="1"]')) continue;
          const bt = (btn.textContent || '').trim();
          if (/^(explore premium|upgrade to premium|get premium)$/i.test(bt)) {
            btn.dataset.spNormHidden = '1';
            btn.style.setProperty('display', 'none', 'important');
          }
        }
        const mainRoot = document.getElementById('main');
        if (mainRoot) {
          const promoTextRe = /listen without limits|try \d+ months? of premium|premium standard only|view all plans|offer ends/i;
          const candidates = mainRoot.querySelectorAll('h2, h3, p, span, a, button');
          for (const leaf of candidates) {
            if (leaf.closest('#mp-root, #spn-shell, #sp-norm-root, [data-sp-norm-hidden="1"], [data-testid="bottom-tab-navigation"], [data-testid="floating-now-playing-bar"]')) continue;
            const t = (leaf.textContent || '').trim();
            if (t.length < 10 || t.length > 220 || !promoTextRe.test(t)) continue;
            let cur = leaf.parentNode;
            let bestCard = leaf;
            for (let depth = 0; depth < 6 && cur && cur !== mainRoot && cur !== document.body; depth++) {
              const cText = (cur.textContent || '').trim();
              if (
                cText.length <= 780 &&
                !cur.querySelector('[data-testid="bottom-tab-navigation"], [data-testid="floating-now-playing-bar"], a[href*="/playlist/"], a[href*="/album/"], a[href*="/track/"], a[href*="/episode/"]')
              ) {
                bestCard = cur;
              } else {
                break;
              }
              cur = cur.parentNode;
            }
            if (bestCard && bestCard !== mainRoot && bestCard !== document.body) {
              bestCard.dataset.spNormHidden = '1';
              bestCard.style.setProperty('display', 'none', 'important');
            }
          }
        }
      }
    } catch { }
  }

  let adRepollTimer = null;
  function handleSpotifyAudioAds(forceAdHint = false, hintAdUri = '') {
    if (PR.adBlock === false) {
      if (SP_MEDIA.adActive) {
        SP_MEDIA.adActive = false;
        SP_MEDIA.adActiveSince = 0;
        adAttemptByUri.clear();
        muteSpotifyMediaForAd(false);
      }
      return;
    }
    try {
      const nowTokenTs = Date.now();
      if (nowTokenTs - lastAdTokenRefillTs >= 3000) {
        const refill = Math.floor((nowTokenTs - lastAdTokenRefillTs) / 3000);
        adSkipTokens = Math.min(20, adSkipTokens + refill);
        lastAdTokenRefillTs += refill * 3000;
      }
      let directAdElementFound = false;
      const allAudios = document.querySelectorAll('audio, video');
      if (allAudios && allAudios.length) {
        allAudios.forEach((adEl) => {
          if (adEl.dataset && adEl.dataset.mpLocal === '1') return;
          const adSrc = String((adEl.getAttribute && adEl.getAttribute('src')) || adEl.currentSrc || adEl.src || '');
          if (adSrc.includes('spotify.com/ad')) {
            directAdElementFound = true;
            try {
              adEl.muted = true;
              adEl.src = '';
              if (typeof adEl.pause === 'function') adEl.pause();
            } catch { }
          }
        });
      }
      const sa = SP_MEDIA.audioEl || findSpotifyAudioEl();
      const hSt = getHarmonyState();
      const hItem = hSt?.item || null;
      const psTrack = SP_MEDIA.lastConnectState?.track;
      const pcTrack = getMwebPlaybackCurrent()?.track_window?.current_track;
      const msMeta = pageWin.navigator?.mediaSession?.metadata;
      const npTrackEl = document.querySelector('.now-playing__track');
      const npUri = npTrackEl?.dataset?.uri || '';
      const npAdLink = document.querySelector('.now-playing > a');
      const npAdHref = String(npAdLink?.getAttribute('href') || '');
      const npAdIsRealMedia = /\/(track|album|playlist|artist|episode|show)\//i.test(npAdHref);
      const npBarAdActive = Boolean(npAdLink && npAdHref && (!npAdIsRealMedia || /\/ad\b|advert|campaign|sponsored/i.test(npAdHref)));
      const dwpT = document.querySelector('[data-testid="context-item-info-title"] a, [data-testid="now-playing-widget"] [data-testid="context-item-link"]')?.textContent?.trim() || '';
      const dwpH = document.querySelector('[data-testid="now-playing-widget"] a[href*="/track/"], [data-testid="context-item-info-title"] a[href*="/track/"]')?.getAttribute('href') || '';
      const hItemIsReal = Boolean(
        hItem &&
        hItem.type === 'track' &&
        canonicalSpotifyTrackUri(hItem.uri) &&
        !isSpotifyAdData({ uri: hItem.uri, title: hItem.name, track: hItem })
      );
      const detectedAdUri = String(
        hintAdUri ||
        (isSpotifyAdData({ uri: hItem?.uri, title: hItem?.name, track: hItem }) ? hItem?.uri : '') ||
        (!hItemIsReal && isSpotifyAdData({ uri: psTrack?.uri, track: psTrack, meta: psTrack?.metadata }) ? psTrack?.uri : '') ||
        (!hItemIsReal && isSpotifyAdData({ uri: pcTrack?.uri, title: pcTrack?.name, track: pcTrack }) ? pcTrack?.uri : '') ||
        (!hItemIsReal && (npUri.startsWith('spotify:ad:') || npUri.startsWith('spotify:interruption:')) ? npUri : '') ||
        (!hItemIsReal && npBarAdActive ? (npAdHref || 'spotify:ad:nowplaying') : '') ||
        ''
      ).trim();
      const isAdTrack = Boolean(
        directAdElementFound ||
        forceAdHint ||
        detectedAdUri ||
        (!hItemIsReal && (
          isSpotifyAdData({ uri: dwpH, title: dwpT }) ||
          (msMeta && isSpotifyAdData({ title: msMeta.title, artist: msMeta.artist }))
        ))
      );
      if (isAdTrack && SP_MEDIA.adActiveSince && (Date.now() - SP_MEDIA.adActiveSince > 42000) && !detectedAdUri) {
        SP_MEDIA.adActive = false;
        SP_MEDIA.adActiveSince = 0;
        adAttemptByUri.clear();
        muteSpotifyMediaForAd(false);
        return;
      }
      if (isAdTrack) {
        SP_MEDIA.adActive = true;
        if (!SP_MEDIA.adActiveSince) SP_MEDIA.adActiveSince = Date.now();
        const bridges = getMwebBridges();
        const pApi = bridges.playerApi;
        try {
          if (!SP_MEDIA.streamerPlayer && pApi?._harmony?._streamer?._playerPromise) {
            pApi._harmony._streamer._playerPromise.then((sp) => {
              if (sp) {
                SP_MEDIA.streamerPlayer = sp;
                if (SP_MEDIA.adActive) muteSpotifyMediaForAd(true);
              }
            }).catch(() => { });
          }
        } catch { }
        muteSpotifyMediaForAd(true);

        const adMediaEls = [];
        if (sa) adMediaEls.push(sa);
        if (SP_MEDIA.streamerPlayer?._player && !adMediaEls.includes(SP_MEDIA.streamerPlayer._player)) {
          adMediaEls.push(SP_MEDIA.streamerPlayer._player);
        }
        if (SP_MEDIA.mediaEls && SP_MEDIA.mediaEls.size) {
          for (const mEl of SP_MEDIA.mediaEls) {
            if (mEl && !adMediaEls.includes(mEl)) adMediaEls.push(mEl);
          }
        }
        const now = Date.now();
        const adKey = detectedAdUri || '__ad_generic__';
        const attemptsForUri = adAttemptByUri.get(adKey) || 0;
        const disallowList = hSt?.restrictions?.disallowSkippingNextReasons;
        const serverDisallowSkip = Boolean(
          (Array.isArray(disallowList) && disallowList.length > 0) ||
          hSt?.restrictions?.canSkipNext === false
        );

        for (const mel of adMediaEls) {
          try {
            mel.muted = true;
            try { mel.volume = 0; } catch { }
            const melSrc = String(mel.currentSrc || mel.src || '');
            const isDrmBlob = melSrc.startsWith('blob:') || isDrmOrVideoMedia(mel);
            if (melSrc.includes('spotify.com/ad') && !melSrc.startsWith('blob:')) {
              try { mel.src = ''; mel.pause(); } catch { }
            } else if (!isDrmBlob && melSrc && isFinite(mel.duration) && mel.duration > 0 && mel.duration < 45.0) {
              try { mel.currentTime = mel.duration; } catch { }
            } else if (isDrmBlob && isFinite(mel.duration) && mel.duration > 1 && mel.duration < 45.0) {
              try {
                mel.playbackRate = 8;
                mel.currentTime = Math.max(0, mel.duration - 0.1);
              } catch {
                try { mel.pause(); } catch { }
              }
            }
          } catch { }
        }

        const pickNextNonAdTrack = () => {
          const candidates = [];
          if (S.pendingSpPlay?.uri) candidates.push(getTrack(S.pendingSpPlay.id) || S.pendingSpPlay);
          if (Array.isArray(S.upNext) && S.upNext.length) candidates.push(getTrack(S.upNext[0]));
          if (Array.isArray(S.queue) && S.queue.length > 1) candidates.push(getTrack(S.queue[(S.qi + 1) % S.queue.length]));
          const hNext = hSt?.nextTracks?.[0] || SP_MEDIA.lastConnectState?.next_tracks?.[0];
          if (hNext?.uri) {
            const hId = canonicalSpotifyTrackUri(hNext.uri)?.split(':').pop();
            candidates.push(getTrack(hId) || normalizeTrackData(hNext) || { id: hId, uri: canonicalSpotifyTrackUri(hNext.uri), title: hNext.name || hNext.metadata?.title || 'Next Track', artist: hNext.artists?.[0]?.name || hNext.metadata?.artist_name || 'Spotify', source: 'spotify' });
          }
          for (const t of (S.tracks || [])) {
            if (t && t.id && t.id !== S.spActiveTrack?.id && !isInvalidArtistName(t.artist)) {
              candidates.push(t);
              break;
            }
          }
          return candidates.find((c) => c && !isSpotifyAdData({ uri: c.uri, title: c.title })) || null;
        };

        const nextTrackObj = pickNextNonAdTrack();
        const nextUri = canonicalSpotifyTrackUri(nextTrackObj?.uri || S.spActiveTrack?.uri);
        const adAgeMs = now - (SP_MEDIA.adActiveSince || now);
        const adStuck = Boolean((hSt?.isBuffering || hSt?.playbackSpeed === 0) && adAgeMs >= 1600);

        // Myspoti SpotifyPlayer pattern: refused/blocked ad sits buffering at 0:00 — jump directly to next real Spotify song in context
        if ((adStuck || adAgeMs >= 2600) && pApi && typeof pApi.play === 'function' && nextUri && (now - lastAdSkipTs > 900)) {
          lastAdSkipTs = now;
          const ctxUri = hSt?.context?.uri || S.activeContextUri || nextUri;
          try {
            if (ctxUri && ctxUri !== nextUri) {
              Promise.resolve(pApi.play({ uri: ctxUri }, {}, { skipTo: { uri: nextUri } })).catch(() => {
                Promise.resolve(pApi.play({ uri: nextUri }, {}, {})).catch(() => { });
              });
            } else {
              Promise.resolve(pApi.play({ uri: nextUri }, {}, {})).catch(() => { });
            }
          } catch { }
          adAttemptByUri.set(adKey, attemptsForUri + 1);
          if (!adRepollTimer) {
            adRepollTimer = setTimeout(() => {
              adRepollTimer = null;
              try { pollSpotifyRuntime(); } catch { }
            }, 600);
          }
          return;
        }

        const canSkip = adSkipTokens > 0 && attemptsForUri < 3 && (now - lastAdSkipTs > 650);
        if (canSkip) {
          adSkipTokens--;
          lastAdSkipTs = now;
          adAttemptByUri.set(adKey, attemptsForUri + 1);
          if (detectedAdUri) seenAdUris.add(detectedAdUri);
          let jumped = false;
          try {
            const ctxUri = hSt?.context?.uri || S.activeContextUri || '';
            if (pApi && typeof pApi.play === 'function' && nextUri && ctxUri) {
              Promise.resolve(pApi.play({ uri: ctxUri }, {}, { skipTo: { uri: nextUri } })).catch(() => {
                if (typeof pApi.skipToNext === 'function') Promise.resolve(pApi.skipToNext()).catch(() => { });
              });
              jumped = true;
            } else if (pApi && typeof pApi.skipToNext === 'function') {
              Promise.resolve(pApi.skipToNext()).catch(() => { });
              jumped = true;
            }
          } catch { }
          if (!jumped && bridges.mwebStore && !pApi?._harmony && typeof bridges.mwebStore.dispatch === 'function') {
            try {
              bridges.mwebStore.dispatch({ type: 'NEXT_TRACK' });
              jumped = true;
            } catch { }
          }
          spClickSelector([...DWP_SKIP_FWD, '.button.icon.icon-skip']);
          if (SP_MEDIA.handlers.nexttrack) {
            try { SP_MEDIA.handlers.nexttrack({ action: 'nexttrack' }); } catch { }
          }
        }
        if (!adRepollTimer) {
          adRepollTimer = setTimeout(() => {
            adRepollTimer = null;
            try { pollSpotifyRuntime(); } catch { }
          }, 550);
        }
      } else {
        if (SP_MEDIA.adActive) adAttemptByUri.clear();
        SP_MEDIA.adActive = false;
        SP_MEDIA.adActiveSince = 0;
        muteSpotifyMediaForAd(false);
      }
    } catch { }
  }

  let adMoTimer = null;
  function installAdBlocker() {
    if (adBlockerInstalled || !document.body) return;
    adBlockerInstalled = true;
    injectAdBlockStyle();
    removeSpotifyAdElements(true);
    handleSpotifyAudioAds();
    if (typeof MutationObserver === 'function') {
      try {
        const adMo = new MutationObserver(() => {
          if (adMoTimer) return;
          adMoTimer = setTimeout(() => {
            adMoTimer = null;
            removeSpotifyAdElements();
            handleSpotifyAudioAds();
            if (PR.peekWeb && !spnInitialRendered) refreshNormalSpotifyOverlays();
          }, 1200);
        });
        adMo.observe(document.body, { childList: true, subtree: true });
      } catch { }
    }
    const timerFn = typeof setInterval === 'function' ? setInterval : (pageWin.setInterval ? pageWin.setInterval.bind(pageWin) : null);
    if (timerFn) {
      timerFn(() => {
        removeSpotifyAdElements();
        handleSpotifyAudioAds();
      }, 2600);
    }
  }

  /* ================== SPOTIFY POLLING & RUNTIME SYNC ================== */
  function extractCssBgUrl(node) {
    if (!node || !node.style) return '';
    const raw = node.style.backgroundImage || '';
    const m = /url\(["']?([^"')]+)["']?\)/.exec(raw);
    return m && m[1] ? m[1] : '';
  }

  function pickCenterCarouselChild(carousel) {
    if (!carousel || !carousel.children || !carousel.children.length) return null;
    const kids = Array.from(carousel.children);
    if (kids.length === 1) return kids[0];
    try {
      const cRect = typeof carousel.getBoundingClientRect === 'function' ? carousel.getBoundingClientRect() : null;
      if (cRect && cRect.width > 0) {
        const cMid = cRect.left + cRect.width / 2;
        let best = kids[0];
        let bestDist = Infinity;
        for (const k of kids) {
          const r = k.getBoundingClientRect();
          const kMid = r.left + r.width / 2;
          const dist = Math.abs(kMid - cMid);
          if (dist < bestDist) {
            bestDist = dist;
            best = k;
          }
        }
        return best;
      }
    } catch { }
    return kids.length === 3 ? kids[1] : kids[0];
  }

  function readMwebNowPlayingDom() {
    const out = { title: '', artist: '', art: '' };
    // 1. Mobile NPV metadata container (title + artist; never npv-header-title which is playlist name)
    const npvMeta = document.querySelector('[data-testid="npv-metadata-container"]');
    if (npvMeta) {
      const box = npvMeta.querySelector('.laAN3vJ_ucDOj1UM1aPi') || npvMeta;
      const kids = box.children ? Array.from(box.children) : [];
      const titleEl = kids[0] || null;
      const artEl = npvMeta.querySelector('.yQkma5J5NCBMBu54Wypp') || kids[1] || null;
      if (titleEl && titleEl.textContent) out.title = titleEl.textContent.trim();
      if (artEl && artEl.textContent) out.artist = artEl.textContent.trim();
    }
    const npvCoverCar = document.querySelector('[data-testid="npv-container"] .adcgsL7nwCqhsba_yS6w');
    const npvSlide = npvCoverCar ? pickCenterCarouselChild(npvCoverCar) : null;
    const npvCover = (npvSlide && npvSlide.querySelector('[data-testid="npv-cover-art"]')) || document.querySelector('[data-testid="npv-cover-art"]');
    if (npvCover) {
      const bgUrl = extractCssBgUrl(npvCover);
      if (bgUrl) out.art = upgradeSpotifyArtUrl(bgUrl);
    }

    // 2. Mobile floating now-playing bar active slide
    const floatBar = document.querySelector('[data-testid="floating-now-playing-bar"]');
    if (floatBar) {
      if (!out.title) {
        const carousel = floatBar.querySelector('.adcgsL7nwCqhsba_yS6w');
        const activeSlide = carousel ? pickCenterCarouselChild(carousel) : floatBar;
        const tNode = activeSlide && (activeSlide.querySelector('.wn3jVXqyps7i_aVofJgp') || activeSlide.querySelector('span, p'));
        const aNode = activeSlide && (activeSlide.querySelector('.H4lQwLNvtA2B6VXDpmJU') || activeSlide.querySelector('[class*="bodySmall"]'));
        if (tNode && tNode.textContent) out.title = tNode.textContent.trim();
        if (aNode && aNode.textContent) out.artist = aNode.textContent.trim();
      }
      if (!out.art) {
        const imgSrc = floatBar.querySelector('img')?.getAttribute('src') || '';
        if (imgSrc) out.art = upgradeSpotifyArtUrl(imgSrc);
      }
    }
    return out;
  }

  let lastPollUiSig = '';
  let lastRepeatOneSeekTs = 0;
  let lastAutoStepTs = 0;
  let fadeInTrackKey = '';
  let lastCrossfadeStepKey = '';
  let lastStatPollWallMs = Date.now();
  let stallWatchUri = '';
  let stallWatchLastPos = -1;
  let stallWatchSinceTs = 0;
  let stallWatchRecoveryAttempts = 0;
  let lastSpGainApplied = -1;
  function applyCrossfadeVolume(audioEl, pos, dur, isPaused, trackKey) {
    const baseVol = Math.max(0, Math.min(1, Number(PR.vol ?? 1)));
    const cf = Number(PR.crossfadeSec || 0);
    let factor = 1;
    if (cf > 0 && !isPaused && !SP_MEDIA.adActive && dur > cf + 2) {
      const rem = dur - pos;
      if (rem > 0 && rem <= cf) {
        factor = Math.max(0.06, rem / cf);
      } else {
        const fadeInDur = Math.min(cf, 2.5);
        if (trackKey && fadeInTrackKey === trackKey && pos >= 0 && pos < fadeInDur) {
          factor = Math.max(0.12, Math.min(1, pos / fadeInDur));
        }
      }
    }
    const targetVol = baseVol * factor;
    if (audioEl?.dataset?.mpLocal === '1') {
      if (cf > 0 || PR.eqPreset !== 'flat' || PR.bassBoost || PR.monoAudio) {
        ensureWebAudioPipeline(audioEl);
      }
      const isWiredMaster = Boolean(masterGainNode && wiredMediaMap.get(audioEl));
      if (isWiredMaster && !SP_MEDIA.adActive) {
        try { masterGainNode.gain.value = targetVol; } catch { }
        if (Math.abs((audioEl.volume ?? 1) - 1) > 0.02) {
          try { audioEl.volume = 1; } catch { }
        }
        return;
      }
      if (!SP_MEDIA.adActive && Math.abs((audioEl.volume ?? 1) - targetVol) > 0.02) {
        try { audioEl.volume = targetVol; } catch { }
      }
      return;
    }
    // For Spotify Harmony playback: only touch gain when fading/attenuating or user lowered volume (avoid 650ms gain-setter churn!)
    if (!SP_MEDIA.adActive) {
      if (SP_MEDIA.streamerPlayer && typeof SP_MEDIA.streamerPlayer._setAudioGain === 'function') {
        if (lastSpGainApplied < 0 || Math.abs(lastSpGainApplied - targetVol) > 0.025) {
          lastSpGainApplied = targetVol;
          try { SP_MEDIA.streamerPlayer._setAudioGain(targetVol); } catch { }
        }
      }
      if (audioEl) {
        if (!isCanvasVideoEl(audioEl) && audioEl.muted && baseVol > 0) {
          try { audioEl.muted = false; } catch { }
        }
        if (Math.abs((audioEl.volume ?? 1) - targetVol) > 0.025) {
          try { audioEl.volume = targetVol; } catch { }
        }
      }
    }
  }
  function pollSpotifyRuntime() {
    readInitialSessionState();
    handleSpotifyAudioAds();
    if (PR.peekWeb && !spnInitialRendered) refreshNormalSpotifyOverlays();

    // Show Login sheet on first visit if user is unauthenticated & hasn't picked guest mode
    if (!PR.peekWeb && AUTH.isAnonymous === true && !S.guestDismissed && !S.loginGateShown) {
      const shw = document.getElementById('ch-modal');
      if (shw && !shw.classList.contains('open')) {
        openLoginSheet();
      }
    }

    if ((AUTH.isAnonymous === false || AUTH.accessToken) && AUTH.isAnonymous !== true && !spotifyLoadedOnce && !spotifyLoadingInFlight && spotifySyncAttempts < 6) {
      loadSpotifyData(true);
    }

    // Read Spotify playback metadata in freshness priority order:
    // 1. Live Desktop Harmony PlayerAPI state (hSt.item) / Mobile Web store (pcTrack)
    // 2. Live MediaSession metadata (hooked at document-start)
    // 3. Fresh WebSocket/Connect state (within 12s) or live Desktop/Mobile DOM
    // 4. Stale Connect State only as last fallback
    const hSt = getHarmonyState();
    const hItem = hSt?.item || null;
    const hUri = canonicalSpotifyTrackUri(hItem?.uri);
    const hArtist = Array.isArray(hItem?.artists)
      ? hItem.artists.map((a) => a?.name || '').filter(Boolean).join(', ')
      : '';
    const hArt = upgradeSpotifyArtUrl(hItem?.images?.[0]?.url || '');

    const liveMs = SP_MEDIA.liveMeta || pageWin.navigator?.mediaSession?.metadata;
    const ps = SP_MEDIA.lastConnectState;
    const psFresh = Boolean(ps?.track?.metadata?.title && Date.now() - (SP_MEDIA.lastConnectTs || 0) < 12000);
    const psMeta = ps?.track?.metadata;
    const pc = getMwebPlaybackCurrent();
    const pcTrack = pc?.track_window?.current_track;
    const pcArtist = Array.isArray(pcTrack?.artists)
      ? pcTrack.artists.map((a) => a?.name || a?.profile?.name || '').filter(Boolean).join(', ')
      : '';
    const pcArt = Array.isArray(pcTrack?.album?.images) && pcTrack.album.images.length
      ? upgradeSpotifyArtUrl(pcTrack.album.images[0]?.url || '')
      : '';

    let dwpArtists = '';
    const dwpArtistNodes = document.querySelectorAll('[data-testid="context-item-info-subtitles"] a, [data-testid="context-item-info-artist"] a, [data-testid="now-playing-widget-v2-byline"] a, [data-testid="now-playing-widget-v2-byline"]');
    if (dwpArtistNodes.length) {
      dwpArtists = Array.from(dwpArtistNodes).map((a) => a.textContent.trim()).filter(Boolean).join(', ');
    }
    const dwpTitle =
      document.querySelector('[data-testid="context-item-info-title"] a, [data-testid="now-playing-widget"] [data-testid="context-item-link"], [data-testid="now-playing-widget-v2"] a[href*="/track/"]')?.textContent?.trim() ||
      '';
    const mwebDom = (!hItem && !pcTrack && !dwpTitle && !psFresh) ? readMwebNowPlayingDom() : { title: '', artist: '', art: '' };

    const domHref =
      document.querySelector('[data-testid="now-playing-widget-v2"] a[href*="/track/"], [data-testid="now-playing-widget"] a[href*="/track/"], [data-testid="context-item-info-title"] a[href*="/track/"]')?.getAttribute('href') ||
      '';
    const domHrefUri = canonicalSpotifyTrackUri(domHref);
    const connectUri = canonicalSpotifyTrackUri(ps?.track?.uri);
    const pcUri = canonicalSpotifyTrackUri(pcTrack?.uri);
    const candidateUri = hUri || pcUri || (connectUri && psFresh ? connectUri : '') || domHrefUri || '';
    const candidateId = candidateUri ? candidateUri.split(':').pop() : '';
    const matchedTrack = candidateUri
      ? S.tracks.find((x) => canonicalSpotifyTrackUri(x.uri || x.id) === candidateUri)
      : null;

    // Select an atomic metadata snapshot so track B's URI never mixes with track A's artist/cover
    const useHItem = Boolean(hItem && hItem.name && (!candidateUri || !hUri || hUri === candidateUri));
    const usePc = !useHItem && Boolean(pcTrack && pcTrack.name && (!candidateUri || !pcUri || pcUri === candidateUri));
    const usePs = !useHItem && !usePc && Boolean(psFresh && psMeta?.title && (!candidateUri || !connectUri || connectUri === candidateUri));
    const domConsistent = !candidateUri || !domHrefUri || domHrefUri === candidateUri;

    const pickedSourceTitle = useHItem
      ? hItem.name
      : (usePc ? pcTrack.name : (usePs ? psMeta.title : ''));
    const liveMsCompatible = Boolean(
      liveMs &&
      liveMs.title &&
      (!pickedSourceTitle || liveMs.title === pickedSourceTitle)
    );
    const matchedVerifiedOk = Boolean(
      matchedTrack &&
      matchedTrack.verified === true &&
      (!pickedSourceTitle || matchedTrack.title === pickedSourceTitle)
    );

    const domTitle =
      pickedSourceTitle ||
      (matchedVerifiedOk ? matchedTrack.title : '') ||
      (liveMsCompatible ? liveMs.title : '') ||
      (domConsistent ? (dwpTitle || mwebDom.title) : '') ||
      (!candidateUri && psMeta?.title ? psMeta.title : '') ||
      '';

    const pickedSourceArtist = useHItem
      ? hArtist
      : (usePc ? pcArtist : (usePs ? psMeta?.artist_name : ''));
    const domArtist =
      pickedSourceArtist ||
      (matchedVerifiedOk && !isInvalidArtistName(matchedTrack.artist) ? matchedTrack.artist : '') ||
      (liveMsCompatible && !isInvalidArtistName(liveMs.artist) ? liveMs.artist : '') ||
      (domConsistent && !isInvalidArtistName(dwpArtists || mwebDom.artist) ? (dwpArtists || mwebDom.artist) : '') ||
      '';

    const domImgSrc =
      document.querySelector('[data-testid="now-playing-widget-v2"] img, [data-testid="now-playing-widget"] [data-testid="cover-art-image"], [data-testid="now-playing-bar"] img[data-testid="cover-art-image"]')?.getAttribute('src') ||
      '';
    const connectImg = psMeta?.image_xlarge_url || psMeta?.image_large_url || psMeta?.image_url || '';
    const bestMsArt = liveMsCompatible ? pickBestImage(liveMs?.artwork) : '';
    const pickedSourceArt = useHItem
      ? hArt
      : (usePc ? pcArt : (usePs ? upgradeSpotifyArtUrl(connectImg) : ''));
    const domArt =
      pickedSourceArt ||
      (matchedVerifiedOk && matchedTrack.cover ? matchedTrack.cover : '') ||
      bestMsArt ||
      (domConsistent ? (upgradeSpotifyArtUrl(domImgSrc) || mwebDom.art) : '') ||
      '';

    if (candidateId && /^[A-Za-z0-9]{22}$/.test(candidateId) && !verifiedTrackIdSet.has(candidateId) && (!matchedTrack || !matchedTrack.verified)) {
      verifyAndHealTrackById(candidateId);
    }

    const sa = getSpotifyAudioEl();
    const spPaused = isCurrentPaused();

    if (S.engine === 'local') {
      const escapedLock = SP_MEDIA.adEscapedUntilTs && Date.now() < SP_MEDIA.adEscapedUntilTs;
      const mirrorLock = S.localActiveTrack?.isDspBridge && hasNonFlatAudioDsp();
      const saIsRealAudio = Boolean(
        sa && !sa.paused && !sa.muted && !SP_MEDIA.adActive && domTitle &&
        !isSpotifyAdData({ uri: candidateUri || connectUri || pcUri, title: domTitle, track: hItem || pcTrack || ps?.track, meta: psMeta })
      );
      if (saIsRealAudio && !escapedLock && !mirrorLock) {
        A.pause();
        S.engine = 'spotify';
      } else {
        return;
      }
    }

    const hItemIsRealTrack = Boolean(
      hItem &&
      hItem.type === 'track' &&
      canonicalSpotifyTrackUri(hItem.uri) &&
      !isSpotifyAdData({ uri: hItem.uri, title: hItem.name, track: hItem })
    );
    if (hItemIsRealTrack && SP_MEDIA.adActive) {
      SP_MEDIA.adActive = false;
      SP_MEDIA.adActiveSince = 0;
      SP_MEDIA.intendedPlayTs = Date.now();
      SP_MEDIA.stallRecoveryCount = 0;
      muteSpotifyMediaForAd(false);
    }
    const rawAdMeta = isSpotifyAdData({
      uri: candidateUri || connectUri || pcUri,
      title: domTitle,
      track: hItem || pcTrack || ps?.track,
      meta: psMeta,
    });
    const isActualAdNow = !hItemIsRealTrack && rawAdMeta;
    const liveIsAd =
      PR.adBlock !== false &&
      !hItemIsRealTrack &&
      (SP_MEDIA.adActive || rawAdMeta);
    if (liveIsAd) {
      handleSpotifyAudioAds(true);
      updatePlayStateOnly();
      return;
    }

    if (isActualAdNow) {
      // Ad Block is OFF: display clean non-blocking UI status for the ad, but NEVER add ads into Recents, Track Cache, or Listening Stats
      S.spActiveTrack = {
        id: 'sp_ad_active',
        uri: '',
        title: domTitle || 'Advertisement',
        artist: 'Spotify Ad (Ad Block Off)',
        cover: domArt || S.spActiveTrack?.cover || '',
        dur: getCurrentDuration(),
        pos: getCurrentPosition(),
        paused: spPaused,
        source: 'spotify',
        isAd: true,
      };
      scrubAdsFromHistory();
      updateUI();
      return;
    }

    if (domTitle || pcTrack || hItem) {
      const prevUri = canonicalSpotifyTrackUri(S.spActiveTrack?.uri);
      const prevId = S.spActiveTrack?.id || '';
      const uri = candidateUri;
      const id = uri ? uri.split(':').pop() : '';
      const title = domTitle;
      const artist = domArtist || (!isInvalidArtistName(S.spActiveTrack?.artist) && id && id === prevId ? S.spActiveTrack.artist : 'Spotify');
      const changed = (uri && prevUri) ? (uri !== prevUri) : (`${title}|${artist}` !== `${S.spActiveTrack?.title || ''}|${S.spActiveTrack?.artist || ''}`);
      const finalArt = domArt || (!changed ? (S.spActiveTrack?.cover || '') : '');

      const hadPendingPlay = Boolean(S.pendingSpPlay);
      if (S.pendingSpPlay) {
        const pendingUri = canonicalSpotifyTrackUri(S.pendingSpPlay.uri);
        const pendingIsTrack = Boolean(pendingUri);
        const elapsed = Date.now() - S.pendingSpPlay.ts;
        if (pendingIsTrack) {
          if (uri && uri === pendingUri) {
            S.pendingSpPlay = null;
          } else if (elapsed > 12000) {
            S.pendingSpPlay = null;
          } else if (uri && uri !== pendingUri && (!S.pendingSpPlay.prevUri || uri === S.pendingSpPlay.prevUri) && elapsed < 1600) {
            return;
          } else if (uri && uri !== pendingUri && (!S.pendingSpPlay.prevUri || uri !== S.pendingSpPlay.prevUri) && elapsed > 900) {
            if (!S.pendingSpPlay.warned) {
              S.pendingSpPlay.warned = true;
              toast(`Spotify is playing “${title}” instead of the requested track (Free/radio limits)`);
            }
            if (!spPaused || elapsed > 2200) S.pendingSpPlay = null;
          }
        } else if ((hSt?.context?.uri || pc?.context?.uri || ps?.context?.uri) === S.pendingSpPlay.uri || elapsed > 8000) {
          S.pendingSpPlay = null;
        }
      }

      if (changed) {
        if (prevUri || prevId) SP_MEDIA.trackSwitchTs = Date.now();
        if (prevUri && uri !== prevUri) {
          abLoop = { a: null, b: null, lastJumpTs: 0 };
          if (sleepEndOfTrack && !hadPendingPlay && (!SP_MEDIA.intendedPlayTs || Date.now() - SP_MEDIA.intendedPlayTs > 3500)) {
            sleepEndOfTrack = false;
            setTimeout(() => {
              togglePlayPause('pause');
              toast('Sleep timer: Stopped at end of track');
              updateUI();
            }, 180);
          }
        }
        SP_MEDIA.position = 0;
        SP_MEDIA.lastReportedTrackKey = uri || title;
        SP_MEDIA.lastReportedPos = 0;
        if (uri && SP_MEDIA.trackZeroUri !== uri) {
          SP_MEDIA.trackZeroUri = uri;
          SP_MEDIA.trackZeroSinceTs = 0;
          SP_MEDIA.stallRecoveryCount = 0;
        }
      }

      if (id && S.queue.length && !S.pendingSpPlay) {
        const qMatch = findQueueIndexForId(id, S.qi);
        if (qMatch >= 0 && S.qi !== qMatch) S.qi = qMatch;
      }

      if (uri || title) {
        const idChanged = Boolean(id && prevId && id !== prevId);
        const titleChanged = Boolean(title && S.spActiveTrack?.title && title !== S.spActiveTrack.title);
        S.spActiveTrack = {
          id: id || (!titleChanged ? (S.spActiveTrack?.id || '') : ''),
          uri: uri || (!titleChanged ? (S.spActiveTrack?.uri || '') : ''),
          title: title || (!idChanged ? (S.spActiveTrack?.title || '') : ''),
          artist: artist,
          cover: finalArt,
          dur: getCurrentDuration(),
          pos: changed ? 0 : getCurrentPosition(),
          paused: spPaused,
          source: 'spotify',
        };
      }
      if (sa && Math.abs((sa.playbackRate || 1) - S.speed) > 0.05) {
        try { sa.playbackRate = S.speed; } catch { }
      }
      if (!spPaused && S.spActiveTrack) {
        const nowWall = Date.now();
        const wallDt = lastStatPollWallMs ? Math.min(6, Math.max(0, (nowWall - lastStatPollWallMs) / 1000)) : 0;
        lastStatPollWallMs = nowWall;
        if (changed) {
          recordPlayStat(S.spActiveTrack, 0);
        } else if (!hSt?.isBuffering && !S.spActiveTrack.isRestored) {
          recordPlayStat(S.spActiveTrack, wallDt > 0 ? wallDt : 0.65);
        }
      } else {
        lastStatPollWallMs = Date.now();
      }
      if (changed && (uri || title)) {
        fadeInTrackKey = uri || title;
        lastCrossfadeStepKey = '';
        applyEqAndFxSettings();
        upsertTrack(S.spActiveTrack);
        recordRecentTrack(id);
        ensureLyricsForCurrent();
        refreshQueueViewsIfOpen();
      }
      const curPos = getCurrentPosition();
      const curDur = getCurrentDuration();
      const nowPollTs = Date.now();
      try {
        const hm = getMwebBridges().playerApi?._harmony;
        if (hm?._streamer && hm._streamer._stopOnBackground === true) {
          hm._streamer._stopOnBackground = false;
        }
      } catch { }
      const notInSwitchGrace = !SP_MEDIA.trackSwitchTs || (nowPollTs - SP_MEDIA.trackSwitchTs) >= 6000;
      const userPausedRecently = SP_MEDIA.explicitPauseTs > SP_MEDIA.intendedPlayTs || (nowPollTs - (SP_MEDIA.explicitPauseTs || 0)) < 20000;
      // Myspoti SpotifyPlayer.stallOf rules: only recover when paused at the end of a track with a next item,
      // buffering > 18s, or clock past duration — NEVER interrupt healthy mid-track playback!
      const mediaEndedOrStalledAtEnd = Boolean(
        sa && (sa.ended || (sa.paused && curDur > 15 && curPos >= curDur - 1.5))
      );
      const pausedAtEndStall = Boolean(
        uri &&
        (spPaused || mediaEndedOrStalledAtEnd) &&
        !userPausedRecently &&
        !voicePausedPlayback &&
        !hSt?.isBuffering &&
        !SP_MEDIA.adActive &&
        !S.pendingSpPlay &&
        !S.spActiveTrack?.isRestored &&
        curDur > 15 &&
        curPos >= curDur - 2.2
      );
      if (curPos > 0.25 && !spPaused && !(sa && sa.paused) && !hSt?.isBuffering) {
        SP_MEDIA.position = curPos;
        SP_MEDIA.trackZeroSinceTs = 0;
        SP_MEDIA.stallRecoveryCount = 0;
        SP_MEDIA.unexpectedPauseSinceTs = 0;
        stallWatchSinceTs = 0;
        stallWatchRecoveryAttempts = 0;
      } else if (pausedAtEndStall && notInSwitchGrace && SP_MEDIA.stallRecoveryCount < 2 && (nowPollTs - SP_MEDIA.lastStallRecoveryTs) >= 2500) {
        SP_MEDIA.stallRecoveryCount += 1;
        SP_MEDIA.lastStallRecoveryTs = nowPollTs;
        step(1, true);
      } else if (uri && !spPaused && notInSwitchGrace && !SP_MEDIA.adActive && !S.spActiveTrack?.isRestored) {
        const watchPos = (sa && isFinite(sa.currentTime) && sa.currentTime > 0) ? Math.max(curPos, sa.currentTime) : curPos;
        const pastEnd = Boolean(curDur > 10 && watchPos > curDur + 2.0);
        const zeroBuffering = Boolean(watchPos <= 0.15 && (hSt?.isBuffering || (sa && sa.paused)));
        if (stallWatchUri !== uri || (!pastEnd && !zeroBuffering && Math.abs(watchPos - stallWatchLastPos) > 0.2)) {
          stallWatchUri = uri;
          stallWatchLastPos = watchPos;
          stallWatchSinceTs = nowPollTs;
          stallWatchRecoveryAttempts = 0;
        } else if (
          stallWatchSinceTs &&
          ((pastEnd && nowPollTs - stallWatchSinceTs > 1500) || (zeroBuffering && nowPollTs - stallWatchSinceTs > (sa && sa.paused ? 3500 : 14000))) &&
          stallWatchRecoveryAttempts < 2
        ) {
          stallWatchRecoveryAttempts++;
          stallWatchSinceTs = nowPollTs;
          if (pastEnd) {
            step(1, true);
          } else {
            try {
              if (sa && sa.paused && typeof sa.play === 'function') {
                Promise.resolve(sa.play()).catch(() => { });
              }
              const pApi = getMwebBridges().playerApi;
              if (pApi?.play && /^spotify:track:/.test(uri)) {
                const ctx = hSt?.context?.uri || S.activeContextUri || uri;
                Promise.resolve(pApi.play({ uri: ctx }, {}, ctx !== uri ? { skipTo: { uri } } : {})).catch(() => { });
              }
            } catch { }
          }
        }
      }

      applyCrossfadeVolume(sa, curPos, curDur, spPaused, uri || title);

      // Crossfade early transition cleanly into next queued song
      const cfSec = Number(PR.crossfadeSec || 0);
      if (
        cfSec > 0 &&
        !spPaused &&
        !SP_MEDIA.adActive &&
        !S.pendingSpPlay &&
        S.rep !== 2 &&
        curDur > cfSec + 6 &&
        curPos > 5 &&
        curDur - curPos <= Math.min(1.35, cfSec * 0.45) &&
        (S.queue.length > 1 || S.upNext.length > 0) &&
        lastCrossfadeStepKey !== (uri || title)
      ) {
        lastCrossfadeStepKey = uri || title;
        step(1, true);
      }

      if (!spPaused && curDur > 8 && curPos >= curDur - 0.65 && !S.pendingSpPlay) {
        if (S.rep === 2 && nowPollTs - lastRepeatOneSeekTs > 2500) {
          lastRepeatOneSeekTs = nowPollTs;
          doSeek(0);
        }
      }
      if (!spPaused && !SP_MEDIA.adActive && !S.pendingSpPlay) {
        checkAbLoopTick(curPos);
      }
      const uiSig = `${id}|${uri}|${title}|${artist}|${finalArt}|${spPaused}|${S.shuffleMode || 'off'}`;
      if (changed || uiSig !== lastPollUiSig) {
        lastPollUiSig = uiSig;
        updateUI();
      } else if (!document.hidden) {
        updateSeekDisplay();
      }
      if (!document.hidden) {
        syncLyricsHighlight();
      }
    }
  }

  notifyPlaybackCb = () => {
    try { pollSpotifyRuntime(); } catch { }
  };

  /* ================== GLOBAL BRIDGES (ANDROID BACK & MEDIA CONTROLS) ================== */
  pageWin.__bcHandleBackPress = pageWin.__mpHandleBackPress = function () {
    const vo = document.getElementById('mp-voice-overlay');
    if (vo && vo.classList.contains('on')) {
      hideVoiceOverlay(true);
      return true;
    }
    if (PR.peekWeb) {
      const m = document.getElementById('spn-modal');
      if (m && m.classList.contains('on')) {
        closeNormalModal();
        return true;
      }
      if (SPN.sheetOpen || document.getElementById('spn-sheet')?.classList.contains('on')) {
        toggleNormalCreateSheet(false);
        return true;
      }
      const lyr = document.getElementById('spn-lyrics');
      if (lyr && lyr.classList.contains('on')) {
        SPN.lyricsOpen = false;
        lyr.classList.remove('on');
        return true;
      }
      const q = document.getElementById('spn-queue');
      if (q && q.classList.contains('on')) {
        SPN.queueOpen = false;
        ensureNormalQueueSelectionSet().clear();
        q.classList.remove('on');
        return true;
      }
      const np = document.getElementById('spn-np');
      if (np && np.classList.contains('on')) {
        closeNormalNP();
        return true;
      }
      const dr = document.getElementById('spn-drawer');
      if (dr && dr.classList.contains('on')) {
        closeNormalDrawer();
        return true;
      }
      if (SPN.view === 'edit' && SPN.openPlId) {
        openNormalLibraryOverlay(SPN.openPlId);
        return true;
      }
      if (SPN.view === 'playlist') {
        spnShow('library');
        return true;
      }
      if (SPN.view === 'settings' || SPN.view === 'artist' || SPN.view === 'stats') {
        spnShow('home');
        return true;
      }
      if (SPN.view !== 'home') {
        spnShow('home');
        return true;
      }
      return false;
    }
    const chModal = document.getElementById('ch-modal');
    if (chModal && chModal.classList.contains('open')) {
      closeModal();
      return true;
    }
    const full = document.getElementById('full');
    if (full && full.classList.contains('menu-o')) {
      full.classList.remove('menu-o');
      return true;
    }
    if (full && full.classList.contains('open')) {
      closeFull();
      return true;
    }
    if (S.view === 'lib' && S.openArtist) {
      S.openArtist = null;
      renderLibrary();
      return true;
    }
    if (S.view === 'lib' && S.open !== null) {
      S.open = null;
      renderLibrary();
      return true;
    }
    if (S.view === 'settings') {
      go(preSettingsTab && preSettingsTab !== 'settings' ? preSettingsTab : 'home');
      return true;
    }
    if (S.view !== 'home') {
      nav('home');
      return true;
    }
    return false;
  };

  pageWin.__mpMediaAction = pageWin.__bcMediaAction = function (action) {
    if (!action) return;
    if (action.startsWith('seek:')) {
      const ms = parseFloat(action.slice(5));
      if (!isNaN(ms)) doSeek(ms / 1000);
      return;
    }
    if (action === 'play') togglePlayPause('play');
    else if (action === 'pause') togglePlayPause('pause');
    else if (action === 'playPause') togglePlayPause();
    else if (action === 'next') step(1);
    else if (action === 'prev') step(-1);
    else if (action === 'toggleLike') ACT.like();
    else if (action === 'toggleShuffle') cycleShuffleMode();
    else if (action === 'toggleRepeat') ACT.rep();
  };

  let voicePausedPlayback = false;
  let voiceHideTimer = null;

  function setVoiceBarRms(norm = 0) {
    const bars = document.querySelectorAll('#mp-voice-overlay .mp-vo-bars i');
    if (!bars.length) return;
    const weights = [0.45, 0.78, 1.0, 0.74, 0.48];
    const lvl = Math.max(0, Math.min(1, Number(norm) || 0));
    bars.forEach((b, idx) => {
      const targetScale = 0.16 + lvl * 0.84 * (weights[idx] || 0.7);
      b.style.transform = `scaleY(${targetScale.toFixed(3)})`;
    });
  }

  pageWin.__mpOnVoiceRms = function (norm) {
    setVoiceBarRms(norm);
  };

  function ensureVoiceOverlay() {
    let ov = document.getElementById('mp-voice-overlay');
    if (ov) return ov;
    const logoUrl = BRAND_INFO.lucentLogoUrl || '';
    const logoNode = logoUrl
      ? el('img', { src: logoUrl, alt: 'Lucent' })
      : makeInlineBrandLogoSvg('lucent');

    ov = el('div', { id: 'mp-voice-overlay', role: 'dialog', 'aria-label': 'Voice Assistant' }, [
      el('div', { className: 'mp-vo-orb-wrap' }, [
        el('div', { className: 'mp-vo-ring' }),
        el('div', { className: 'mp-vo-ring r2' }),
        el('div', { className: 'mp-vo-logo' }, [logoNode]),
      ]),
      el('div', { className: 'mp-vo-bars' }, [el('i'), el('i'), el('i'), el('i'), el('i')]),
      el('div', { className: 'mp-vo-heard', id: 'mp-vo-status', text: 'Speak now…' }),
      el('div', { className: 'mp-vo-hints' }, [
        el('span', { text: '“skip”' }),
        el('span', { text: '“pause”' }),
        el('span', { text: '“volume up”' }),
        el('span', { text: '“play <song> by <artist>”' }),
        el('span', { id: 'mp-vo-wake-hint', text: `state: idle · wake: “${WAKE_WORDS[0]}”` }),
      ]),
    ]);
    ov.addEventListener('click', () => {
      try {
        if (pageWin.AndroidMedia && typeof pageWin.AndroidMedia.cancelVoiceCommand === 'function') {
          pageWin.AndroidMedia.cancelVoiceCommand();
        }
      } catch { }
      hideVoiceOverlay(true);
    });
    document.body.appendChild(ov);
    return ov;
  }

  /* ==========================================================================
   * VOICE COMMAND ENGINE (Wake Words + Regex Matching + Speech Synthesis)
   * --------------------------------------------------------------------------
   * How to add a new wake word:
   *   Add any lowercase phrase to `WAKE_WORDS` below (e.g. 'hey player').
   *
   * How to add a new command:
   *   Push `{ pattern: /your regex/i, handler: (match) => { ... } }` into
   *   `commands` below. More specific patterns (like "play X by Y") must stay
   *   ABOVE more general patterns (like "play X").
   * ========================================================================== */
  const WAKE_WORDS = [
    'hey music',
    'hey jarvis',
    'ok tunes',
    'hey beat',
  ];

  const VOICE_COMMAND_WINDOW_MS = 5000;
  let voiceUiState = 'idle'; // 'idle' | 'listening for command' | 'processing'
  let voiceWindowTimer = null;
  let webSpeechRec = null;

  function setVoiceUiState(nextState, statusText) {
    voiceUiState = nextState;
    const stNode = document.getElementById('mp-vo-status');
    const wakeHint = document.getElementById('mp-vo-wake-hint');
    if (stNode && statusText) stNode.textContent = statusText;
    if (wakeHint) wakeHint.textContent = `state: ${nextState} · wake: “${WAKE_WORDS[0]}”`;
  }

  function speak(text) {
    const msg = String(text || '').trim();
    if (!msg) return;
    const stNode = document.getElementById('mp-vo-status');
    if (stNode) stNode.textContent = msg;
    try {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance === 'function') {
        window.speechSynthesis.cancel();
        const utt = new SpeechSynthesisUtterance(msg);
        utt.rate = 1.02;
        window.speechSynthesis.speak(utt);
      }
    } catch { }
  }

  // Player action handlers connected to Lucent/Spotify player (clearly marked for reuse)
  const voicePlayerActions = {
    async play(song, artist) {
      await voiceSearchAndPlay(song, artist || '');
    },
    async playArtist(artist) {
      const cleanArtist = String(artist || '').trim();
      if (!cleanArtist) return;
      const al = cleanArtist.toLowerCase();
      showVoiceOverlay(`Playing songs by ${cleanArtist}…`);
      try {
        const cat = await searchSpotifyCatalog(cleanArtist);
        const artistsList = Array.isArray(cat?.artists) ? cat.artists : [];
        const matchedArtist =
          artistsList.find((a) => (a.name || '').toLowerCase() === al) ||
          artistsList.find((a) => (a.name || '').toLowerCase().includes(al)) ||
          artistsList[0] ||
          null;

        let artistTracks = [];
        if (matchedArtist?.id) {
          try {
            const details = await fetchArtistDetails(matchedArtist.name || cleanArtist, matchedArtist.id);
            if (Array.isArray(details?.topTracks) && details.topTracks.length) {
              artistTracks = details.topTracks;
            }
          } catch { }
        }
        if (!artistTracks.length) {
          const allTracks = Array.isArray(cat?.tracks) ? cat.tracks : [];
          artistTracks = allTracks.filter((tr) => (tr.artist || '').toLowerCase().includes(al));
          if (!artistTracks.length && matchedArtist?.name) {
            const ml = matchedArtist.name.toLowerCase();
            artistTracks = allTracks.filter((tr) => (tr.artist || '').toLowerCase().includes(ml));
          }
        }
        if (artistTracks.length) {
          artistTracks.forEach((tr) => upsertTrack(tr));
          playIds(artistTracks.map((tr) => tr.id), 0);
          showVoiceOverlay(`▶ Playing ${matchedArtist?.name || cleanArtist}`);
          voiceHideTimer = setTimeout(() => hideVoiceOverlay(false), 950);
        } else if (matchedArtist?.uri) {
          startSpotifyPlayback({ uri: matchedArtist.uri, title: matchedArtist.name || cleanArtist, cover: matchedArtist.image || '' });
          showVoiceOverlay(`▶ Playing ${matchedArtist.name || cleanArtist}`);
          voiceHideTimer = setTimeout(() => hideVoiceOverlay(false), 950);
        } else {
          await voiceSearchAndPlay(cleanArtist, cleanArtist);
        }
      } catch {
        hideVoiceOverlay(true);
      }
    },
    next() {
      voicePausedPlayback = false;
      step(1);
      showVoiceOverlay('⏭ Next track');
      voiceHideTimer = setTimeout(() => hideVoiceOverlay(false), 750);
    },
    previous() {
      voicePausedPlayback = false;
      step(-1);
      showVoiceOverlay('⏮ Previous track');
      voiceHideTimer = setTimeout(() => hideVoiceOverlay(false), 750);
    },
    pause() {
      voicePausedPlayback = false;
      SP_MEDIA.explicitPauseTs = Date.now();
      togglePlayPause('pause');
      showVoiceOverlay('⏸ Paused');
      voiceHideTimer = setTimeout(() => hideVoiceOverlay(false), 750);
    },
    resume() {
      voicePausedPlayback = false;
      togglePlayPause('play');
      showVoiceOverlay('▶ Resumed');
      voiceHideTimer = setTimeout(() => hideVoiceOverlay(false), 750);
    },
    volumeUp() {
      const curPct = Math.round(Math.max(0, Math.min(1, Number(PR.vol ?? 1))) * 100);
      const nextPct = Math.min(100, curPct + 15);
      setVolumePct(nextPct);
      try { pageWin.AndroidMedia?.adjustMediaVolume?.(1); } catch { }
      showVoiceOverlay(`🔊 Volume ${nextPct}%`);
      voiceHideTimer = setTimeout(() => hideVoiceOverlay(voicePausedPlayback), 800);
    },
    volumeDown() {
      const curPct = Math.round(Math.max(0, Math.min(1, Number(PR.vol ?? 1))) * 100);
      const nextPct = Math.max(5, curPct - 15);
      setVolumePct(nextPct);
      try { pageWin.AndroidMedia?.adjustMediaVolume?.(-1); } catch { }
      showVoiceOverlay(`🔉 Volume ${nextPct}%`);
      voiceHideTimer = setTimeout(() => hideVoiceOverlay(voicePausedPlayback), 800);
    },
  };

  // Ordered command table: more specific patterns ("by") MUST come before plain "play [song]".
  const commands = [
    {
      pattern: /^(?:play\s+)?(?:a\s+)?(?:songs?|tracks?|music)\s+(?:by|of|from)\s+(.+)$/i,
      handler: (match) => voicePlayerActions.playArtist(match[1].trim()),
    },
    {
      pattern: /^play\s+(.+?)\s+by\s+(.+)$/i,
      handler: (match) => voicePlayerActions.play(match[1].trim(), match[2].trim()),
    },
    {
      pattern: /^play\s+(.+)$/i,
      handler: (match) => voicePlayerActions.play(match[1].trim(), ''),
    },
    {
      pattern: /\b(?:next|skip)\b/i,
      handler: () => voicePlayerActions.next(),
    },
    {
      pattern: /\b(?:previous|go back)\b/i,
      handler: () => voicePlayerActions.previous(),
    },
    {
      pattern: /\b(?:pause|stop)\b/i,
      handler: () => voicePlayerActions.pause(),
    },
    {
      pattern: /\b(?:resume|continue)\b/i,
      handler: () => voicePlayerActions.resume(),
    },
    {
      pattern: /\bvolume\s+up\b/i,
      handler: () => voicePlayerActions.volumeUp(),
    },
    {
      pattern: /\bvolume\s+down\b/i,
      handler: () => voicePlayerActions.volumeDown(),
    },
  ];

  function detectWakeWord(text) {
    const lower = String(text || '').toLowerCase().trim();
    const customWake = String(PR.voiceWakeWord || '').toLowerCase().trim();
    const activeList = customWake
      ? [...WAKE_WORDS, `hey ${customWake}`, `ok ${customWake}`, customWake]
      : WAKE_WORDS;
    for (const wake of activeList) {
      const idx = lower.indexOf(wake);
      if (idx >= 0) {
        const remainingText = lower.slice(idx + wake.length).replace(/^[,.\s]+/, '').trim();
        return { matched: true, wakeWord: wake, remainingText };
      }
    }
    return { matched: false, wakeWord: '', remainingText: lower };
  }

  function parseCommand(text) {
    const clean = String(text || '').trim().replace(/[.!?]+$/, '');
    if (!clean) {
      speak("Sorry, I didn't get that.");
      setVoiceUiState('idle', "Sorry, I didn't get that.");
      voiceHideTimer = setTimeout(() => hideVoiceOverlay(true), 1200);
      return false;
    }
    setVoiceUiState('processing', `Processing “${clean}”…`);
    for (const cmd of commands) {
      const m = clean.match(cmd.pattern);
      if (m) {
        cmd.handler(m);
        setVoiceUiState('idle');
        return true;
      }
    }
    speak("Sorry, I didn't get that.");
    setVoiceUiState('idle', "Sorry, I didn't get that.");
    voiceHideTimer = setTimeout(() => hideVoiceOverlay(true), 1200);
    return false;
  }

  function armFiveSecondCommandWindow() {
    clearTimeout(voiceWindowTimer);
    setVoiceUiState('listening for command', 'Listening for command (5s)…');
    showVoiceOverlay('Listening for command…');
    voiceWindowTimer = setTimeout(() => {
      if (voiceUiState === 'listening for command') {
        setVoiceUiState('idle', 'Timed out');
        hideVoiceOverlay(true);
      }
    }, VOICE_COMMAND_WINDOW_MS);
  }

  function handleVoiceTranscript(rawText) {
    const wakeInfo = detectWakeWord(rawText);
    if (wakeInfo.matched) {
      if (wakeInfo.remainingText) {
        clearTimeout(voiceWindowTimer);
        parseCommand(wakeInfo.remainingText);
      } else {
        armFiveSecondCommandWindow();
      }
      return;
    }
    if (voiceUiState === 'listening for command' || document.getElementById('mp-voice-overlay')?.classList.contains('on')) {
      clearTimeout(voiceWindowTimer);
      parseCommand(rawText);
    }
  }

  function startRecognition() {
    if (pageWin.AndroidMedia && typeof pageWin.AndroidMedia.triggerVoiceCommand === 'function') {
      armFiveSecondCommandWindow();
      pageWin.AndroidMedia.triggerVoiceCommand();
      return;
    }
    const SR = pageWin.SpeechRecognition || pageWin.webkitSpeechRecognition || window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      toast('SpeechRecognition is not supported in this browser');
      setVoiceUiState('idle', 'SpeechRecognition unsupported');
      return;
    }
    try {
      if (webSpeechRec) { try { webSpeechRec.abort(); } catch { } }
      webSpeechRec = new SR();
      webSpeechRec.lang = 'en-US';
      webSpeechRec.interimResults = false;
      webSpeechRec.maxAlternatives = 1;
      armFiveSecondCommandWindow();
      webSpeechRec.onresult = (ev) => {
        const transcript = ev?.results?.[0]?.[0]?.transcript || '';
        handleVoiceTranscript(transcript);
      };
      webSpeechRec.onerror = (ev) => {
        if (ev?.error === 'not-allowed' || ev?.error === 'service-not-allowed') {
          toast('Microphone permission denied');
          setVoiceUiState('idle', 'Mic permission denied');
          hideVoiceOverlay(false);
          return;
        }
        setVoiceUiState('idle', 'Didn\'t catch that');
        hideVoiceOverlay(true);
      };
      webSpeechRec.start();
    } catch {
      toast('Could not start voice recognition');
      setVoiceUiState('idle');
    }
  }

  pageWin.__mpVoiceHandleNativeTranscript = function (transcript, isFinal) {
    if (!transcript) return;
    if (isFinal) {
      if (!document.getElementById('mp-voice-overlay')?.classList.contains('on')) {
        showVoiceOverlay(`“${transcript}”`);
      }
      handleVoiceTranscript(transcript);
    }
  };

  pageWin.__mpVoiceController = {
    WAKE_WORDS,
    commands,
    startRecognition,
    detectWakeWord,
    parseCommand,
    speak,
    actions: voicePlayerActions,
  };

  function showVoiceOverlay(statusText = 'Speak now…') {
    clearTimeout(voiceHideTimer);
    const ov = ensureVoiceOverlay();
    const wakeHint = document.getElementById('mp-vo-wake-hint');
    if (wakeHint) wakeHint.textContent = `state: ${voiceUiState} · wake: “${WAKE_WORDS[0]}”`;
    const stNode = document.getElementById('mp-vo-status');
    if (stNode) stNode.textContent = statusText;
    ov.classList.add('on');
  }

  function hideVoiceOverlay(resumeIfPausedByVoice = false) {
    clearTimeout(voiceHideTimer);
    setVoiceBarRms(0);
    const ov = document.getElementById('mp-voice-overlay');
    if (ov) ov.classList.remove('on');
    if (resumeIfPausedByVoice && voicePausedPlayback) {
      voicePausedPlayback = false;
      if (isCurrentPaused()) {
        togglePlayPause('play');
      }
    } else if (!resumeIfPausedByVoice) {
      voicePausedPlayback = false;
    }
  }

  async function voiceSearchAndPlay(queryText, artistFilter = '') {
    const q = String(queryText || '').trim();
    const a = String(artistFilter || '').trim();
    if (!q) return;
    const searchStr = a ? `${q} ${a}` : q;
    showVoiceOverlay(a ? `Searching “${q}” by ${a}…` : `Searching “${q}”…`);
    voicePausedPlayback = false;
    try {
      const ql = q.toLowerCase();
      const al = a.toLowerCase();
      const matchTrack = (t) => {
        const tt = (t.title || '').toLowerCase();
        const ta = (t.artist || '').toLowerCase();
        if (al) return tt.includes(ql) && ta.includes(al);
        return tt === ql;
      };
      // Check local & cached tracks first for instant hit
      let best = (S.tracks || []).find(matchTrack) || null;
      if (!best) {
        const cat = await searchSpotifyCatalog(searchStr);
        const list = Array.isArray(cat?.tracks) ? cat.tracks : [];
        if (al) {
          best =
            list.find((t) => (t.title || '').toLowerCase() === ql && (t.artist || '').toLowerCase().includes(al)) ||
            list.find((t) => (t.title || '').toLowerCase().includes(ql) && (t.artist || '').toLowerCase().includes(al)) ||
            list.find((t) => (t.artist || '').toLowerCase().includes(al)) ||
            list[0] ||
            null;
        } else {
          best =
            list.find((t) => (t.title || '').toLowerCase() === ql) ||
            list.find((t) => (t.title || '').toLowerCase().includes(ql)) ||
            list[0] ||
            null;
        }
      }
      if (!best) {
        best = (S.tracks || []).find((t) => `${t.title} ${t.artist}`.toLowerCase().includes(ql) && (!al || (t.artist || '').toLowerCase().includes(al))) || null;
      }
      if (best) {
        upsertTrack(best);
        showVoiceOverlay(`▶ Playing ${best.title}`);
        playOneOffTrack(best);
        voiceHideTimer = setTimeout(() => hideVoiceOverlay(false), 950);
      } else {
        showVoiceOverlay(a ? `No match for “${q}” by ${a}` : `No match for “${q}”`);
        voiceHideTimer = setTimeout(() => hideVoiceOverlay(true), 1200);
      }
    } catch {
      hideVoiceOverlay(true);
    }
  }

  pageWin.__mpVoicePlayQuery = function (query) {
    voiceSearchAndPlay(query);
  };

  pageWin.__mpOnVoiceState = function (st) {
    if (!st || typeof st !== 'object') return;
    if (st.error === 'permission') {
      PR.voiceCmd = false;
      savePR();
      hideVoiceOverlay(false);
      toast('Allow Microphone permission to use voice commands');
      return;
    }
    if (st.error === 'unsupported') {
      PR.voiceCmd = false;
      savePR();
      hideVoiceOverlay(false);
      toast('Voice recognition service unavailable on this device');
      return;
    }

    // Live update Voice Diagnostics modal when open
    if (st.diag && VOICE_DIAG_STATE.active) {
      if (st.heard) {
        VOICE_DIAG_STATE.lastHeard = st.heard;
        const heardEl = document.getElementById('vd-heard-txt');
        if (heardEl) heardEl.textContent = `“${st.heard}”`;
      }
      let changedDiag = false;
      if ((st.diagWake || /\b(music|musics|buddy|jarvis|player|echo|spotify|song|songs)\b/i.test(st.heard || '')) && !VOICE_DIAG_STATE.wakeOk) {
        VOICE_DIAG_STATE.wakeOk = true;
        changedDiag = true;
      }
      if ((st.diagAction === 'next' || st.diagAction === 'prev' || /\b(skip|next|back|previous)\b/i.test(st.heard || '')) && !VOICE_DIAG_STATE.cmdOk) {
        VOICE_DIAG_STATE.cmdOk = true;
        changedDiag = true;
      }
      if ((st.diagAction === 'pause' || st.diagAction === 'play' || st.diagAction === 'playQuery' || /\b(pause|stop|play)\b/i.test(st.heard || '')) && !VOICE_DIAG_STATE.pauseOrPlayOk) {
        VOICE_DIAG_STATE.pauseOrPlayOk = true;
        changedDiag = true;
      }
      if (changedDiag && typeof VOICE_DIAG_STATE.onUpdate === 'function') {
        VOICE_DIAG_STATE.onUpdate();
      }
      return;
    }

    if (st.armed) {
      // Never pause playback or stamp explicitPauseTs on passive wake-word triggers.
      const heardLabel = st.heard && !/^(hey\s+|ok\s+|okay\s+|hi\s+)?(music|musics|buddy|jarvis|player|echo|spotify|song|songs)$/i.test(st.heard.trim())
        ? `“${st.heard}”`
        : 'Listening…';
      showVoiceOverlay(heardLabel);
      return;
    }

    if (st.error === 'no_match' || st.error === 'mic_error') {
      showVoiceOverlay(st.error === 'mic_error' ? 'Mic unavailable' : 'Didn\'t catch that');
      voiceHideTimer = setTimeout(() => hideVoiceOverlay(true), 850);
      return;
    }

    if (st.timedOut) {
      hideVoiceOverlay(true);
      return;
    }

    if (st.cmd) {
      if (st.query) {
        // playQuery already runs via __mpVoicePlayQuery
        return;
      }
      if (st.cmd === 'pause' || st.cmd === 'stop') {
        voicePausedPlayback = false;
      } else {
        const shouldResumeAfterSeek = voicePausedPlayback;
        voicePausedPlayback = false;
        if (shouldResumeAfterSeek) {
          setTimeout(() => {
            if (isCurrentPaused() && !SP_MEDIA.adActive) togglePlayPause('play');
          }, 260);
        }
      }
      showVoiceOverlay(`✓ ${String(st.cmd).toUpperCase()}`);
      voiceHideTimer = setTimeout(() => hideVoiceOverlay(false), 750);
    }
  };

  // Track explicit user taps on Spotify's native DOM play/pause button so mid-track watchdog respects manual pauses
  if (typeof document !== 'undefined' && !pageWin.__mpDomPauseCaptureInstalled) {
    pageWin.__mpDomPauseCaptureInstalled = true;
    document.addEventListener('click', (ev) => {
      try {
        const btn = ev.target && ev.target.closest ? ev.target.closest('[data-testid="control-button-playpause"], button[title="Pause"], button[title="Play"]') : null;
        if (btn && !btn.closest('#mp-root, #spn-shell')) {
          const lbl = String(btn.getAttribute('aria-label') || btn.getAttribute('title') || '').toLowerCase();
          if (lbl.includes('pause')) {
            SP_MEDIA.explicitPauseTs = Date.now();
            SP_MEDIA.intendedPlayTs = 0;
          } else if (lbl.includes('play')) {
            SP_MEDIA.intendedPlayTs = Date.now();
            SP_MEDIA.explicitPauseTs = 0;
          }
        }
      } catch { }
    }, true);
  }

  /* ================== LOCAL AUDIO EVENTS, DEEP LINKS & INIT ================== */
  let lastLocalStatTime = 0;
  A.onplay = A.onpause = () => {
    if (!A.paused) {
      applyEqAndFxSettings();
      recordPlayStat(getCurrentTrack(), 0);
      lastLocalStatTime = A.currentTime || 0;
    }
    updatePlayStateOnly();
  };
  A.onended = () => {
    try { A.volume = Math.max(0, Math.min(1, Number(PR.vol ?? 1))); } catch { }
    if (S.engine === 'local') step(1, true);
  };
  A.ontimeupdate = () => {
    if (S.engine !== 'local') return;
    const nowT = A.currentTime || 0;
    const dur = A.duration || 0;
    const dt = nowT - lastLocalStatTime;
    if (!A.paused && (dt >= 0.45 || dt < -0.5)) {
      const deltaSec = (dt > 0 && dt < 5) ? dt : 0.45;
      recordPlayStat(getCurrentTrack(), deltaSec);
      lastLocalStatTime = nowT;
    }
    const curLoc = getCurrentTrack();
    applyCrossfadeVolume(A, nowT, dur, A.paused, curLoc?.id || '');
    updateSeekDisplay();
    syncLyricsHighlight();
    notifyNativeMediaState();
  };
  A.onloadedmetadata = () => {
    A.playbackRate = S.speed;
    try { A.volume = Math.max(0, Math.min(1, Number(PR.vol ?? 1))); } catch { }
    updateSeekDisplay();
  };
  A.onerror = async () => {
    if (S.engine !== 'local') return;
    const cur = getCurrentTrack();
    if (cur && (cur.source === 'regional' || cur.regionalFallback) && !cur._retryFallback && cur.previewUrl && A.src !== cur.previewUrl) {
      cur._retryFallback = true;
      A.src = cur.previewUrl;
      A.play().catch(() => { });
    }
  };

  pageWin.__mpHandleDeepLink = function (rawUrl) {
    const u = String(rawUrl || '').trim();
    if (!u) return;
    if (u.includes('shortcut/search')) {
      if (PR.peekWeb) spnShow('search'); else go('search');
      return;
    }
    if (u.includes('shortcut/library')) {
      if (PR.peekWeb) spnShow('library'); else go('lib');
      return;
    }
    if (u.includes('shortcut/stats')) {
      if (PR.peekWeb) spnShow('stats', 'home'); else openListeningStatsModal();
      return;
    }
    const plM = u.match(/playlist[:/]([a-zA-Z0-9]+)/);
    if (plM) {
      const plId = plM[1];
      if (PR.peekWeb) openNormalLibraryOverlay(plId);
      else { S.open = plId; go('lib'); }
      return;
    }
    const trM = u.match(/track[:/]([a-zA-Z0-9]+)/);
    if (trM) {
      const tid = trM[1];
      const existing = getTrack(tid);
      if (existing) playIds([existing.id], 0);
      else startSpotifyPlayback({ id: tid, uri: `spotify:track:${tid}`, title: 'Loading track…', cover: '' });
    }
  };

  if (mqDark && typeof mqDark.addEventListener === 'function') {
    mqDark.addEventListener('change', applyPreferences);
  }

  pageWin.__mpExt = {
    getState() {
      const t = getCurrentTrack();
      const sa = getSpotifyAudioEl();
      return {
        uiMode: IS_DESKTOP_EXT ? (PR.desktopUi === 'normal' ? 'normal' : 'tidewater') : (PR.extNative ? 'native' : (PR.peekWeb ? 'normal' : 'chordly')),
        theme: PR.th || 'dark',
        amoled: Boolean(PR.amoled),
        adBlock: PR.adBlock !== false,
        shuffleMode: S.shuffleMode || 'off',
        paused: isCurrentPaused(),
        id: t ? (t.id || '') : '',
        uri: t ? (t.uri || '') : '',
        title: t ? (t.title || '') : '',
        artist: t ? (t.artist || '') : '',
        cover: t ? (t.cover || '') : '',
        pos: Number(getCurrentPosition().toFixed(2)),
        dur: Number(getCurrentDuration().toFixed(2)),
        speed: Number(S.speed || 1),
        sleep: S.sleep || 0,
        sleepEndOfTrack: Boolean(sleepEndOfTrack),
        abLoop: { a: abLoop.a, b: abLoop.b },
        adActive: Boolean(SP_MEDIA.adActive),
        detectedAdUri: SP_MEDIA.detectedAdUri || '',
        melPaused: sa ? Boolean(sa.paused) : null,
        melMuted: sa ? Boolean(sa.muted) : null,
        melRate: sa ? Number(sa.playbackRate || 1) : null,
        fps: MP_PERF.measuredHz || MP_PERF.displayHz || 0,
        avgFrameMs: Number((MP_PERF.avgDeltaMs || 0).toFixed(2)),
        downloadedCount: S.downloadedIds ? S.downloadedIds.size : 0,
        ollamaUrl: PR.ollamaUrl || '',
        ollamaModel: PR.ollamaModel || '',
        engine: S.engine || 'local',
        source: t ? (t.source || '') : '',
        eqPreset: PR.eqPreset || 'flat',
        spatialMode: PR.spatialMode || 'off',
        bassBoost: Boolean(PR.bassBoost),
        voiceWakeWord: PR.voiceWakeWord || 'music',
        voiceCmd: Boolean(PR.voiceCmd),
      };
    },
    getStats() {
      return STATS;
    },
    getAudioPipeline() {
      return getAudioPipelineReport(getCurrentTrack());
    },
    repairStats(force = false) {
      return repairCorruptedStats(force);
    },
    setSpatial(mode) {
      PR.spatialMode = mode === '8d' ? '8d' : (mode === 'atmos' ? 'atmos' : 'off');
      if (PR.spatialMode !== 'off') PR.monoAudio = false;
      applyEqAndFxSettings();
      savePR();
      return this.getState();
    },
    setWakeWord(word) {
      PR.voiceWakeWord = String(word || 'music').toLowerCase().trim() || 'music';
      savePR();
      applyPreferences();
      return this.getState();
    },
    searchCatalog(q) {
      return searchSpotifyCatalog(q);
    },
    openArtist(name) {
      if (PR.peekWeb) openNormalArtistView(name);
      else openArtistPage(name);
      return this.getState();
    },
    playTrackById(id) {
      if (getTrack(id)) {
        playIds([id], 0, { oneOff: true });
        return true;
      }
      return playResolvedTrackById(id, { oneOff: true });
    },
    setBrandingUrls(spotifyLogoUrl, lucentLogoUrl) {
      if (spotifyLogoUrl) BRAND_INFO.spotifyLogoUrl = spotifyLogoUrl;
      if (lucentLogoUrl) BRAND_INFO.lucentLogoUrl = lucentLogoUrl;
    },
    setUiMode(mode) {
      if (IS_DESKTOP_EXT) {
        const dm = (mode === 'normal' || mode === 'native') ? 'normal' : 'tidewater';
        PR.desktopUi = dm;
        PR.extNative = dm === 'normal';
        PR.peekWeb = false;
        applyPreferences();
        pageWin.__mpDesktopUi?.syncMode?.();
        if (PR.adBlock !== false) {
          lastAdDomCleanTs = 0;
          lastPromoDomScanTs = 0;
          removeSpotifyAdElements(true);
        }
        return this.getState();
      }
      const m = mode === 'native' ? 'native' : (mode === 'normal' ? 'normal' : 'chordly');
      PR.extNative = m === 'native';
      PR.peekWeb = m === 'normal';
      applyPreferences();
      renderAllViews();
      updateUI();
      return this.getState();
    },
    command(cmd, payload) {
      if (cmd === 'setUiMode') return this.setUiMode(payload?.mode || payload);
      if (cmd === 'playPause') { togglePlayPause(); return this.getState(); }
      if (cmd === 'next') { step(1); return this.getState(); }
      if (cmd === 'prev') { step(-1); return this.getState(); }
      if (cmd === 'cycleShuffle') { cycleShuffleMode(); return this.getState(); }
      if (cmd === 'toggleTheme') {
        PR.th = payload?.theme === 'light' ? 'light' : (payload?.theme === 'dark' ? 'dark' : (PR.th === 'light' ? 'dark' : 'light'));
        applyPreferences();
        return this.getState();
      }
      if (cmd === 'toggleAmoled') {
        PR.amoled = !PR.amoled;
        applyPreferences();
        return this.getState();
      }
      if (cmd === 'toggleAdBlock') {
        PR.adBlock = typeof payload?.enabled === 'boolean' ? payload.enabled : (PR.adBlock === false);
        applyPreferences();
        if (PR.adBlock !== false) {
          lastAdDomCleanTs = 0;
          lastPromoDomScanTs = 0;
          removeSpotifyAdElements(true);
          handleSpotifyAudioAds();
        }
        return this.getState();
      }
      if (cmd === 'toggleFullscreen') {
        if (IS_DESKTOP_EXT && pageWin.__mpDesktopUi?.toggleFullscreen) pageWin.__mpDesktopUi.toggleFullscreen();
        return this.getState();
      }
      if (cmd === 'openLyrics') {
        if (IS_DESKTOP_EXT && pageWin.__mpDesktopUi?.openLyrics) pageWin.__mpDesktopUi.openLyrics();
        return this.getState();
      }
      if (cmd === 'openSettings') {
        if (!IS_DESKTOP_EXT && PR.extNative) this.setUiMode('chordly');
        if (!IS_DESKTOP_EXT && PR.peekWeb) openNormalSettingsModal(); else openSettingsModal();
        return this.getState();
      }
      if (cmd === 'openEq') {
        if (!IS_DESKTOP_EXT && PR.extNative) this.setUiMode('chordly');
        openEqualizerModal();
        return this.getState();
      }
      if (cmd === 'openFx') {
        if (!IS_DESKTOP_EXT && PR.extNative) this.setUiMode('chordly');
        openAudioFxModal();
        return this.getState();
      }
      if (cmd === 'openQueue') {
        if (IS_DESKTOP_EXT && pageWin.__mpDesktopUi?.openQueue) {
          pageWin.__mpDesktopUi.openQueue();
          return this.getState();
        }
        if (PR.extNative) this.setUiMode('chordly');
        if (PR.peekWeb) openNormalQueue();
        else { openFull(); setMode('q'); }
        return this.getState();
      }
      if (cmd === 'restartEngine') {
        restartPlaybackEngine();
        return this.getState();
      }
      return this.getState();
    },
  };

  if (IS_DESKTOP_EXT) {
    pageWin.__mpDesktopBridge = {
      S,
      PR,
      AUTH,
      STATS,
      BRAND_INFO,
      getLY: () => LY,
      getActiveLyricIdx: () => activeLyricIdx,
      getActiveLyricOffset,
      el,
      clearEl,
      svgIc,
      fmt,
      hue,
      trackColors,
      toast,
      savePR,
      applyPreferences,
      openModal,
      closeModal,
      getCurrentTrack,
      getCurrentPosition,
      getCurrentDuration,
      isCurrentPaused,
      getTrack,
      getAllPlaylists,
      findPlaylist,
      getLocalSongsPlaylist,
      getLikedTrackIds,
      buildQueueOrderFromState,
      buildArtistPageNode,
      togglePlayPause,
      step,
      doSeek,
      setVolumePct,
      cycleShuffleMode,
      setShuffleMode,
      ACT,
      startSpotifyPlayback,
      playIds,
      playOneOffTrack,
      addToUpNext,
      fetchSpotifyPlaylistTracks,
      loadSpotifyData,
      createSpotifyPlaylist,
      mutateSpotifyPlaylistTracks,
      setSpotifyTrackLiked,
      toggleFollowArtist,
      fetchHomeShelvesData,
      searchSpotifyCatalog,
      fetchArtistDetails,
      fetchAlbumTracks,
      getArtistCache: (name) => artistInfoCache.get(normalizeArtistKey(name) || String(name || '').toLowerCase()) || null,
      renderLyricsTarget,
      ensureLyricsForCurrent,
      openLyricsChooserSheet,
      openLyricShareCardModal: shareLyricQuoteCard,
      openSettingsModal,
      openEqualizerModal,
      openAudioFxModal,
      openListeningStatsModal,
      openCreatePlaylistModal,
      openChordlyEditPlaylistModal,
      openAddSongsToPlaylistModal,
      openTrackOptionsModal,
      openPickPlaylistForTrack,
      openCatalogAlbumModal,
      openCatalogPlaylistModal,
      openAccountSwitcherModal,
      makeQueueReorderList,
      startSpotifyLoginFlow,
      callSpotifyService,
      hasNonFlatAudioDsp,
      SHUFFLE_LABELS,
    };
  }

  async function init() {
    document.documentElement.dataset.mpExtNative = PR.extNative ? '1' : '0';
    document.documentElement.dataset.mpAdblock = PR.adBlock === false ? '0' : '1';
    injectStyles();
    readInitialSessionState();
    hydrateSpotifyCache();
    restorePlaybackResumeState();
    mountRootUI();
    installNormalSpotifyFixes();
    if (PR.peekWeb && !PR.extNative) refreshNormalSpotifyOverlays();
    installAdBlocker();
    try {
      if (pageWin.AndroidMedia && typeof pageWin.AndroidMedia.notifyUiReady === 'function') {
        pageWin.AndroidMedia.notifyUiReady();
      }
      if (pageWin.AndroidMedia && typeof pageWin.AndroidMedia.consumePendingDeepLink === 'function') {
        const pendingLink = pageWin.AndroidMedia.consumePendingDeepLink();
        if (pendingLink) setTimeout(() => pageWin.__mpHandleDeepLink(pendingLink), 120);
      }
    } catch { }
    // Ensure input dialogs (Create Playlist, Search, Settings, AI Playlist) never hide behind touch keyboard.
    try {
      let baseInnerH = window.innerHeight || 0;
      const syncKbClass = (imeDp) => {
        const dp = Math.max(0, Number(imeDp) || 0);
        const vv = window.visualViewport;
        const vvShrink = vv && baseInnerH > 320 ? Math.max(0, baseInnerH - vv.height) : 0;
        const activeInp = document.activeElement && /^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName);
        const isOpen = dp > 40 || vvShrink > 110 || Boolean(activeInp && vvShrink > 60);
        document.documentElement.classList.toggle('kb-open', isOpen);
        document.documentElement.style.setProperty('--ime-inset', `${Math.max(dp, vvShrink)}px`);
      };
      pageWin.__mpOnImeChange = (imeDp) => {
        syncKbClass(imeDp);
        const active = document.activeElement;
        if (imeDp > 40 && active && /^(INPUT|TEXTAREA)$/.test(active.tagName)) {
          setTimeout(() => { try { active.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch { } }, 90);
        }
      };
      if (window.visualViewport && typeof window.visualViewport.addEventListener === 'function') {
        window.visualViewport.addEventListener('resize', () => {
          if (!document.documentElement.classList.contains('kb-open') && (window.innerHeight || 0) > baseInnerH) {
            baseInnerH = window.innerHeight || baseInnerH;
          }
          syncKbClass(0);
        });
      }
      document.addEventListener('focusin', (e) => {
        const t = e.target;
        if (t && /^(INPUT|TEXTAREA)$/.test(t.tagName) && t.closest('#mp-root, #spn-shell')) {
          setTimeout(() => { try { t.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch { } }, 120);
          setTimeout(() => { try { t.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch { } }, 320);
        }
      });
      document.addEventListener('focusout', () => {
        setTimeout(() => {
          if (!document.activeElement || !/^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName)) {
            syncKbClass(0);
          }
        }, 120);
      });
    } catch { }
    try { applyEqAndFxSettings(); } catch { }
    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      const saveOnExit = () => { savePlaybackResumeState(true); savePR(); };
      window.addEventListener('pagehide', saveOnExit);
      window.addEventListener('beforeunload', saveOnExit);
      if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
        document.addEventListener('visibilitychange', () => {
          if (document.visibilityState === 'hidden') {
            stopUiFrameLoop();
            savePlaybackResumeState(true);
            saveStats();
          } else if (document.visibilityState === 'visible') {
            syncNativeDisplayRefreshInfo();
            resumeAudioContextSafe();
            ensureUiFrameLoop();
            pollSpotifyRuntime();
          }
        });
      }
      syncNativeDisplayRefreshInfo();
      applyPerfCssMetrics();
      ensureUiFrameLoop();
    }

    // Dismiss Spotify cookie banner behind overlay if present so it never blocks controls, and stagger heavy data sync
    setTimeout(() => {
      try { document.getElementById('onetrust-accept-btn-handler')?.click(); } catch { }
    }, 1200);

    setTimeout(async () => {
      try {
        rebuildArtistCountsFromTracks();
        saveStats(true);
      } catch { }
      const savedLocal = await idbLoadAllTracks();
      if (savedLocal.length) {
        for (const rec of savedLocal) {
          const src = rec.blob ? URL.createObjectURL(rec.blob) : '';
          if (!src) continue;
          const tKey = `${rec.title}|${rec.artist || 'Local file'}`;
          const cachedPick = lyrOverrides[tKey];
          upsertTrack({
            id: rec.id,
            uri: '',
            title: rec.title,
            artist: rec.artist || 'Local file',
            cover: '',
            dur: 0,
            source: 'local',
            src,
            lyrics: typeof cachedPick === 'string' ? cachedPick : (cachedPick?.text || ''),
          });
        }
        renderAllViews();
        updateUI();
      }
      loadSpotifyData();
      setTimeout(() => { repairCorruptedStats().catch(() => { }); }, 2500);
    }, 350);

    window.addEventListener('offline', () => toast("You're offline — local songs stay playable"));
    window.addEventListener('online', () => {
      toast('Back online');
      loadSpotifyData(true);
    });

    document.addEventListener('keydown', (e) => {
      if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return;
      if (e.code === 'Space') { e.preventDefault(); togglePlayPause(); }
      else if (e.key === 'ArrowRight') step(1);
      else if (e.key === 'ArrowLeft') step(-1);
    });

    const timerFn = typeof setInterval === 'function' ? setInterval : (pageWin.setInterval ? pageWin.setInterval.bind(pageWin) : null);
    if (timerFn) {
      timerFn(() => {
        pollSpotifyRuntime();
      }, 650);
    }

    if (typeof MutationObserver === 'function' && document.documentElement) {
      const mo = new MutationObserver(() => {
        if (!document.getElementById('mp-player-style')) {
          stylesInjected = false;
          injectStyles();
        }
        if (!document.getElementById('mp-root') && document.body) {
          rootMounted = false;
          mountRootUI();
        }
      });
      mo.observe(document.documentElement, { childList: true, subtree: false });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
