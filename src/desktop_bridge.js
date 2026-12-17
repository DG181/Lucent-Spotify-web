'use strict';

(function () {
  if (window.self !== window.top) return;
  if (window.AndroidMedia) return;

  var h = (window.location && window.location.hostname) || '';
  if (h && h !== 'open.spotify.com') {
    var mountBackBtn = function () {
      if (!document.body || document.getElementById('tw-rust-back-player')) return;
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'tw-rust-back-player';
      btn.textContent = '\u2190 Back to Spotify Player';
      btn.style.cssText = 'position:fixed;right:20px;bottom:20px;z-index:2147483647;padding:11px 18px;border-radius:999px;border:1px solid rgba(255,255,255,.22);background:rgba(18,19,24,.88);backdrop-filter:blur(22px);color:#fff;font:700 13.5px -apple-system,Segoe UI,sans-serif;cursor:pointer;box-shadow:0 12px 32px rgba(0,0,0,.48)';
      btn.addEventListener('click', function () { window.location.href = 'https://open.spotify.com/'; });
      document.body.appendChild(btn);
    };
    if (document.body) mountBackBtn();
    else window.addEventListener('DOMContentLoaded', mountBackBtn, { once: true });
    return;
  }

  window.__MP_MOBILE_EXT__ = false;
  window.__MP_DESKTOP_EXT__ = true;
  window.__MP_RUST_HOST__ = true;

  var LS_PREFIX = 'mp_ext_cache_';
  var reqSeq = 0;
  var pendingHttp = new Map();
  var mvCache = new Map();

  function lsGet(k, fallback) {
    try {
      var v = window.localStorage.getItem(LS_PREFIX + k);
      return v === null ? (fallback || '') : v;
    } catch {
      return fallback || '';
    }
  }

  function lsSet(k, v) {
    try {
      window.localStorage.setItem(LS_PREFIX + k, String(v == null ? '' : v));
    } catch { }
  }

  window.__mpRustIpcReply = function (reqId, ok, status, bodyText) {
    var resolve = pendingHttp.get(reqId);
    if (!resolve) return;
    pendingHttp.delete(reqId);
    resolve({
      ok: Boolean(ok),
      status: Number(status) || 0,
      text: typeof bodyText === 'string' ? bodyText : '',
    });
  };

  function rustHttpFetch(url, opts) {
    opts = opts || {};
    var cleanUrl = String(url || '').replace(/[\r\n]+/g, '').trim();
    if (!cleanUrl || !cleanUrl.startsWith('https://')) {
      return Promise.resolve({ ok: false, status: 400, text: '' });
    }
    var method = String(opts.method || 'GET').toUpperCase() === 'POST' ? 'POST' : 'GET';
    var headers = opts.headers && typeof opts.headers === 'object' ? opts.headers : {};
    if (window.ipc && typeof window.ipc.postMessage === 'function') {
      return new Promise(function (resolve) {
        var reqId = 'rh_' + (++reqSeq);
        var timer = setTimeout(function () {
          if (pendingHttp.has(reqId)) {
            pendingHttp.delete(reqId);
            resolve({ ok: false, status: 408, text: '' });
          }
        }, Number(opts.timeoutMs) || 8500);
        pendingHttp.set(reqId, function (res) {
          clearTimeout(timer);
          resolve(res);
        });
        var lines = [reqId, method, cleanUrl];
        Object.keys(headers).forEach(function (k) {
          var cleanKey = String(k || '').replace(/[^A-Za-z0-9-]/g, '');
          var cleanVal = String(headers[k] == null ? '' : headers[k]).replace(/[\r\n]+/g, ' ').trim();
          if (cleanKey && cleanVal) lines.push(cleanKey + ': ' + cleanVal);
        });
        try {
          window.ipc.postMessage(lines.join('\n'));
        } catch {
          clearTimeout(timer);
          pendingHttp.delete(reqId);
          resolve({ ok: false, status: 0, text: '' });
        }
      });
    }
    if (typeof window.fetch === 'function') {
      return window.fetch(cleanUrl, { method: method, headers: headers })
        .then(function (r) {
          return r.text().catch(function () { return ''; }).then(function (text) {
            return { ok: r.ok, status: r.status, text: text };
          });
        })
        .catch(function () { return { ok: false, status: 0, text: '' }; });
    }
    return Promise.resolve({ ok: false, status: 0, text: '' });
  }

  function fetchJson(url, headers, timeoutMs) {
    return rustHttpFetch(url, { method: 'GET', headers: headers || {}, timeoutMs: timeoutMs || 6000 })
      .then(function (res) {
        if (!res || !res.ok || !res.text) return null;
        try { return JSON.parse(res.text); } catch { return null; }
      });
  }

  window.__mpExtFetchJson = function (url, headers) {
    return fetchJson(url, headers || {}, 9000);
  };

  function decodeBase64Utf8(b64) {
    try {
      var clean = String(b64 || '').replace(/\s+/g, '');
      if (!clean) return '';
      var bin = atob(clean);
      var bytes = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return new TextDecoder('utf-8').decode(bytes).trim();
    } catch {
      return '';
    }
  }

  function makeLyricCandidate(provider, label, title, artist, text) {
    var cleanText = String(text || '').trim();
    if (!cleanText) return null;
    var synced = /\[\d{1,2}:\d{2}(?:\.\d{1,3})?\]/.test(cleanText);
    var firstLine = cleanText
      .split('\n')
      .map(function (line) { return line.replace(/^\[[^\]]+\]\s*/, '').trim(); })
      .find(Boolean) || '';
    return {
      provider: provider,
      label: label,
      title: title || 'Track',
      artist: artist || '',
      synced: synced,
      preview: firstLine.slice(0, 90),
      text: cleanText,
    };
  }

  async function queryLrclib(title, artist) {
    var out = [];
    if (!title) return out;
    var direct = await fetchJson(
      'https://lrclib.net/api/get?artist_name=' + encodeURIComponent(artist || '') + '&track_name=' + encodeURIComponent(title)
    );
    if (direct) {
      var cand = makeLyricCandidate('lrclib', 'LRCLIB', direct.trackName || title, direct.artistName || artist, direct.syncedLyrics || direct.plainLyrics);
      if (cand) out.push(cand);
    }
    if (!out.some(function (c) { return c.synced; })) {
      var list = await fetchJson('https://lrclib.net/api/search?q=' + encodeURIComponent((title + ' ' + (artist || '')).trim()));
      if (Array.isArray(list)) {
        list.slice(0, 3).forEach(function (item) {
          var c = makeLyricCandidate('lrclib', 'LRCLIB', item.trackName || title, item.artistName || artist, item.syncedLyrics || item.plainLyrics);
          if (c && !out.some(function (x) { return x.text === c.text; })) out.push(c);
        });
      }
    }
    return out;
  }

  async function queryKugou(title, artist) {
    var out = [];
    if (!title) return out;
    var q = artist ? (artist + ' - ' + title) : title;
    var search = await fetchJson('https://lyrics.kugou.com/search?ver=1&man=yes&client=pc&keyword=' + encodeURIComponent(q));
    var candidates = Array.isArray(search && search.candidates) ? search.candidates : [];
    for (var i = 0; i < Math.min(2, candidates.length); i++) {
      var item = candidates[i];
      if (!item || !item.id || !item.accesskey) continue;
      var dl = await fetchJson(
        'https://lyrics.kugou.com/download?ver=1&client=pc&id=' + encodeURIComponent(item.id) + '&accesskey=' + encodeURIComponent(item.accesskey) + '&fmt=lrc&charset=utf8'
      );
      var decoded = decodeBase64Utf8(dl && dl.content);
      var cand = makeLyricCandidate('kugou', 'Kugou', item.song || title, item.singer || artist, decoded);
      if (cand) out.push(cand);
    }
    return out;
  }

  async function queryNetease(title, artist) {
    var out = [];
    if (!title) return out;
    var search = await fetchJson(
      'https://music.163.com/api/search/get?s=' + encodeURIComponent((title + ' ' + (artist || '')).trim()) + '&type=1&offset=0&limit=3',
      { Referer: 'https://music.163.com/' }
    );
    var songs = Array.isArray(search && search.result && search.result.songs) ? search.result.songs : [];
    for (var i = 0; i < Math.min(2, songs.length); i++) {
      var song = songs[i];
      if (!song || !song.id) continue;
      var lyr = await fetchJson(
        'https://music.163.com/api/song/lyric?os=pc&id=' + encodeURIComponent(song.id) + '&lv=-1&kv=-1&tv=-1',
        { Referer: 'https://music.163.com/' }
      );
      var rawLrc = (lyr && lyr.lrc && lyr.lrc.lyric) || '';
      var artName = (song.artists && song.artists[0] && song.artists[0].name) || artist || '';
      var cand = makeLyricCandidate('netease', 'NetEase', song.name || title, artName, rawLrc);
      if (cand) out.push(cand);
    }
    return out;
  }

  async function queryLyricsOvh(title, artist) {
    if (!title || !artist) return [];
    var data = await fetchJson('https://api.lyrics.ovh/v1/' + encodeURIComponent(artist) + '/' + encodeURIComponent(title));
    var cand = makeLyricCandidate('lyrics.ovh', 'Lyrics.ovh', title, artist, data && data.lyrics);
    return cand ? [cand] : [];
  }

  async function resolveLyrics(provider, title, artist) {
    var p = String(provider || 'auto').toLowerCase();
    var tasks = [];
    if (p === 'lrclib') tasks.push(queryLrclib(title, artist));
    else if (p === 'kugou') tasks.push(queryKugou(title, artist));
    else if (p === 'netease') tasks.push(queryNetease(title, artist));
    else if (p === 'lyrics.ovh') tasks.push(queryLyricsOvh(title, artist));
    else {
      tasks.push(
        queryLrclib(title, artist),
        queryKugou(title, artist),
        queryNetease(title, artist),
        queryLyricsOvh(title, artist)
      );
    }
    var settled = await Promise.allSettled(tasks);
    var all = [];
    var seen = new Set();
    settled.forEach(function (res) {
      if (res.status !== 'fulfilled' || !Array.isArray(res.value)) return;
      res.value.forEach(function (c) {
        if (c && !seen.has(c.text)) {
          seen.add(c.text);
          all.push(c);
        }
      });
    });
    var rank = { lrclib: 0, kugou: 1, netease: 2, 'lyrics.ovh': 3 };
    all.sort(function (a, b) {
      if (a.synced !== b.synced) return a.synced ? -1 : 1;
      return (rank[a.provider] == null ? 9 : rank[a.provider]) - (rank[b.provider] == null ? 9 : rank[b.provider]);
    });
    return { ok: all.length > 0, candidates: all };
  }

  async function resolveMusicVideo(title, artist) {
    var norm = function (s) {
      return String(s || '')
        .toLowerCase()
        .replace(/\([^)]*\)|\[[^\]]*\]/g, ' ')
        .replace(/[^\p{L}\p{N}]+/gu, ' ')
        .trim();
    };
    var qTitle = norm(title);
    if (!qTitle) return { ok: false, url: '' };
    var rawArtists = String(artist || '').split(/,|&|\bfeat\.?\b|\bft\.?\b/i).map(norm).filter(Boolean);
    var qPrimaryArtist = rawArtists[0] || norm(artist);
    var cacheKey = qTitle + '|' + qPrimaryArtist;
    if (mvCache.has(cacheKey)) return mvCache.get(cacheKey);

    var q = (String(title || '').replace(/\([^)]*\)/g, '').trim() + ' ' + String(artist || '').split(',')[0].trim()).trim();
    var countries = ['IN', 'US'];
    var bestUrl = '';
    var bestScore = -1;

    for (var c = 0; c < countries.length; c++) {
      var data = await fetchJson(
        'https://itunes.apple.com/search?term=' + encodeURIComponent(q) + '&media=musicVideo&entity=musicVideo&country=' + countries[c] + '&limit=10',
        {},
        5500
      );
      var items = Array.isArray(data && data.results) ? data.results : [];
      for (var i = 0; i < items.length; i++) {
        var item = items[i];
        var url = String((item && item.previewUrl) || '').trim();
        if (!url || !/\.(?:m4v|mp4)(?:$|\?)/i.test(url)) continue;
        var tNorm = norm(item.trackName || '');
        var aNorm = norm(item.artistName || '');
        var tScore = 0;
        if (tNorm === qTitle) tScore = 60;
        else if (qTitle.length >= 4 && (tNorm.includes(qTitle) || qTitle.includes(tNorm))) tScore = 36;
        else {
          var qWords = qTitle.split(' ').filter(function (w) { return w.length > 2; });
          var hits = qWords.filter(function (w) { return tNorm.includes(w); }).length;
          if (qWords.length && hits === qWords.length) tScore = 30;
        }
        if (tScore < 28) continue;

        var aScore = 0;
        if (!qPrimaryArtist) aScore = 20;
        else if (rawArtists.some(function (a) { return a && (aNorm.includes(a) || a.includes(aNorm)); })) aScore = 50;
        else {
          var aWords = qPrimaryArtist.split(' ').filter(function (w) { return w.length > 2; });
          if (aWords.some(function (w) { return aNorm.includes(w); })) aScore = 32;
        }
        if (qPrimaryArtist && aScore < 30) continue;

        var resScore = 0;
        var resMatch = url.match(/\.(\d{3,4})(?:w|x\d+)\./i);
        var resW = resMatch ? Number(resMatch[1]) : 0;
        if (resW >= 1920) resScore = 45;
        else if (resW >= 1280) resScore = 30;
        else if (resW >= 960) resScore = 15;
        else if (resW > 0 && resW <= 720) resScore = -30;

        var total = tScore + aScore + resScore;
        if (total > bestScore) {
          bestScore = total;
          bestUrl = url;
        }
      }
      if (bestUrl && bestScore >= 135) break;
    }

    var res = { ok: Boolean(bestUrl), url: bestUrl, source: bestUrl ? 'itunes_mv' : '' };
    if (mvCache.size > 100) mvCache.delete(mvCache.keys().next().value);
    mvCache.set(cacheKey, res);
    return res;
  }

  var brandCache = { appName: 'spotify', logoId: 'spotify', spotifyLogoUrl: '', lucentLogoUrl: '' };
  try {
    var savedBrand = JSON.parse(lsGet('brand', '{}'));
    if (savedBrand && typeof savedBrand === 'object') Object.assign(brandCache, savedBrand);
  } catch { }

  window.AndroidMedia = {
    getAppBrandingJson: function () { return JSON.stringify(brandCache); },
    setAppBranding: function () {
      brandCache.appName = 'spotify';
      brandCache.logoId = 'spotify';
      lsSet('brand', JSON.stringify(brandCache));
    },
    getPrefsJson: function () { return '{}'; },
    savePrefsJson: function () { },
    loadStatsJson: function () { return lsGet('stats', ''); },
    saveStatsJson: function (jsonStr) { if (jsonStr) lsSet('stats', jsonStr); },
    loadResumeStateJson: function () { return lsGet('resume', ''); },
    saveResumeStateJson: function (jsonStr) { if (jsonStr) lsSet('resume', jsonStr); },
    getDownloadedTrackIds: function () { return '[]'; },
    getOfflineCacheStatsJson: function () { return JSON.stringify({ count: 0, totalMb: 0, limitMb: 500 }); },
    setOfflineCacheLimitMb: function () { },
    saveAccountProfile: function (profileJson) {
      try {
        var prof = JSON.parse(profileJson || '{}');
        if (!prof || !prof.username) return;
        var list = JSON.parse(lsGet('accounts', '[]') || '[]').filter(function (x) { return x && x.username !== prof.username; });
        list.unshift(prof);
        lsSet('accounts', JSON.stringify(list.slice(0, 6)));
      } catch { }
    },
    getSavedAccountsJson: function () { return lsGet('accounts', '[]') || '[]'; },
    removeSavedAccount: function (username) {
      try {
        var list = JSON.parse(lsGet('accounts', '[]') || '[]').filter(function (x) { return x && x.username !== username; });
        lsSet('accounts', JSON.stringify(list));
      } catch { }
    },
    getMusicAlarmJson: function () { return lsGet('alarm', JSON.stringify({ hour: 7, minute: 30, enabled: false })); },
    setMusicAlarm: function (hour, minute, enabled) {
      var obj = {
        hour: Math.max(0, Math.min(23, Number(hour) || 7)),
        minute: Math.max(0, Math.min(59, Number(minute) || 30)),
        enabled: Boolean(enabled),
      };
      var j = JSON.stringify(obj);
      lsSet('alarm', j);
      return j;
    },
    fetchLyricsFromProvider: function (provider, title, artist, callbackId) {
      resolveLyrics(provider, title, artist)
        .then(function (res) {
          if (typeof window.__bcOnLyricsResult === 'function') {
            window.__bcOnLyricsResult(callbackId, JSON.stringify(res || { ok: false, candidates: [] }));
          }
        })
        .catch(function () {
          if (typeof window.__bcOnLyricsResult === 'function') {
            window.__bcOnLyricsResult(callbackId, JSON.stringify({ ok: false, candidates: [] }));
          }
        });
    },
    fetchMusicVideoFromFreeSources: function (title, artist) {
      return resolveMusicVideo(title, artist).catch(function () { return { ok: false, url: '' }; });
    },
    extractArtHue: function (coverUrl, callbackId) {
      try {
        var img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = function () {
          try {
            var cvs = document.createElement('canvas');
            cvs.width = 24;
            cvs.height = 24;
            var ctx = cvs.getContext('2d');
            if (!ctx) return window.__mpOnArtHue && window.__mpOnArtHue(callbackId, 210);
            ctx.drawImage(img, 0, 0, 24, 24);
            var data = ctx.getImageData(0, 0, 24, 24).data;
            var rSum = 0, gSum = 0, bSum = 0, wSum = 0;
            for (var i = 0; i < data.length; i += 4) {
              var r = data[i], g = data[i + 1], b = data[i + 2];
              var mx = Math.max(r, g, b), mn = Math.min(r, g, b);
              var sat = mx > 0 ? (mx - mn) / mx : 0;
              var w = 0.25 + sat * 2.5;
              rSum += r * w; gSum += g * w; bSum += b * w; wSum += w;
            }
            var rn = (rSum / (wSum || 1)) / 255;
            var gn = (gSum / (wSum || 1)) / 255;
            var bn = (bSum / (wSum || 1)) / 255;
            var max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn);
            var hue = 210;
            if (max !== min) {
              var d = max - min;
              var h2 = max === rn ? ((gn - bn) / d + (gn < bn ? 6 : 0)) / 6 : (max === gn ? ((bn - rn) / d + 2) / 6 : ((rn - gn) / d + 4) / 6);
              hue = Math.round(h2 * 360);
            }
            if (window.__mpOnArtHue) window.__mpOnArtHue(callbackId, hue);
          } catch {
            if (window.__mpOnArtHue) window.__mpOnArtHue(callbackId, 210);
          }
        };
        img.onerror = function () { if (window.__mpOnArtHue) window.__mpOnArtHue(callbackId, 210); };
        img.src = coverUrl;
      } catch {
        if (window.__mpOnArtHue) window.__mpOnArtHue(callbackId, 210);
      }
    },
    shareSong: function (title, artist, url) {
      var text = (title || 'Track') + ' \u2014 ' + (artist || 'Spotify') + (url ? '\n' + url : '');
      if (navigator.share) {
        navigator.share({ title: title || 'Spotify', text: text, url: url || undefined }).catch(function () { });
        return;
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).catch(function () { });
      }
    },
    shareImageDataUrl: function (dataUrl, caption) {
      if (!dataUrl || !document.body) return;
      try {
        var a = document.createElement('a');
        a.href = dataUrl;
        a.download = (String(caption || 'lyric-card').replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 40) || 'lyric-card') + '.png';
        a.style.display = 'none';
        document.body.appendChild(a);
        a.click();
        setTimeout(function () { a.remove(); }, 200);
      } catch { }
    },
    updateTrack: function () { },
    updateTrackWithArt: function () { },
    updateWidgetLyric: function () { },
    setThemeLight: function () { },
    setHardwareControls: function () { },
    openSystemEqualizer: function () { return false; },
    consumePendingDeepLink: function () { return ''; },
    scanLocalAudioFiles: function (callbackId) {
      try {
        var inp = document.createElement('input');
        inp.type = 'file';
        inp.accept = 'audio/*,.mp3,.m4a,.flac,.wav,.ogg';
        inp.multiple = true;
        inp.style.display = 'none';
        (document.body || document.documentElement).appendChild(inp);
        inp.addEventListener('change', function () {
          var tracks = [];
          for (var i = 0; i < (inp.files ? inp.files.length : 0); i++) {
            var f = inp.files[i];
            var base = String(f.name || ('Track ' + (i + 1))).replace(/\.[^/.]+$/, '');
            var parts = base.split(' - ');
            tracks.push({
              id: 'loc_ext_' + Date.now() + '_' + i,
              title: parts.length > 1 ? parts.slice(1).join(' - ').trim() : base,
              artist: parts.length > 1 ? parts[0].trim() : 'Local Audio',
              album: 'Device File',
              dur: 0,
              src: URL.createObjectURL(f),
            });
          }
          inp.remove();
          if (window.__mpOnLocalScanDone) {
            window.__mpOnLocalScanDone(callbackId, JSON.stringify({ ok: tracks.length > 0, tracks: tracks }));
          }
        });
        inp.click();
      } catch {
        if (window.__mpOnLocalScanDone) {
          window.__mpOnLocalScanDone(callbackId, JSON.stringify({ ok: false, tracks: [] }));
        }
      }
    },
    haptic: function () { },
    onExtStateChanged: function () { },
    signOut: function () {
      ['resume', 'stats', 'dl_ids', 'brand'].forEach(function (k) {
        try { window.localStorage.removeItem(LS_PREFIX + k); } catch { }
      });
      window.location.href = 'https://accounts.spotify.com/logout';
    },
  };
})();
