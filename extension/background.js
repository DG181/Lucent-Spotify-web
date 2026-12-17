'use strict';

const ALARM_KEY = 'mp_ext_alarm_v1';
const STORAGE_STATE_KEY = 'mp_ext_state_v1';
const mvCache = new Map();

async function fetchJsonWithTimeout(url, options = {}, timeoutMs = 4500) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...options, signal: ctrl.signal });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function decodeBase64Utf8(b64) {
  try {
    const clean = String(b64 || '').replace(/\s+/g, '');
    if (!clean) return '';
    const bin = atob(clean);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder('utf-8').decode(bytes).trim();
  } catch {
    return '';
  }
}

function makeLyricCandidate(provider, label, title, artist, text) {
  const cleanText = String(text || '').trim();
  if (!cleanText) return null;
  const synced = /\[\d{1,2}:\d{2}(?:\.\d{1,3})?\]/.test(cleanText);
  const firstLine = cleanText
    .split('\n')
    .map((line) => line.replace(/^\[[^\]]+\]\s*/, '').trim())
    .find(Boolean) || '';
  return {
    provider,
    label,
    title: title || 'Track',
    artist: artist || '',
    synced,
    preview: firstLine.slice(0, 90),
    text: cleanText,
  };
}

async function queryLrclib(title, artist) {
  const out = [];
  if (!title) return out;
  const direct = await fetchJsonWithTimeout(
    `https://lrclib.net/api/get?artist_name=${encodeURIComponent(artist || '')}&track_name=${encodeURIComponent(title)}`
  );
  if (direct) {
    const cand = makeLyricCandidate(
      'lrclib',
      'LRCLIB',
      direct.trackName || title,
      direct.artistName || artist,
      direct.syncedLyrics || direct.plainLyrics
    );
    if (cand) out.push(cand);
  }
  if (!out.some((c) => c.synced)) {
    const list = await fetchJsonWithTimeout(
      `https://lrclib.net/api/search?q=${encodeURIComponent(`${title} ${artist || ''}`.trim())}`
    );
    if (Array.isArray(list)) {
      for (const item of list.slice(0, 3)) {
        const cand = makeLyricCandidate(
          'lrclib',
          'LRCLIB',
          item.trackName || title,
          item.artistName || artist,
          item.syncedLyrics || item.plainLyrics
        );
        if (cand && !out.some((x) => x.text === cand.text)) out.push(cand);
      }
    }
  }
  return out;
}

async function queryKugou(title, artist) {
  const out = [];
  if (!title) return out;
  const q = artist ? `${artist} - ${title}` : title;
  const search = await fetchJsonWithTimeout(
    `https://lyrics.kugou.com/search?ver=1&man=yes&client=pc&keyword=${encodeURIComponent(q)}`
  );
  const candidates = Array.isArray(search?.candidates) ? search.candidates : [];
  for (const item of candidates.slice(0, 2)) {
    if (!item?.id || !item?.accesskey) continue;
    const dl = await fetchJsonWithTimeout(
      `https://lyrics.kugou.com/download?ver=1&client=pc&id=${encodeURIComponent(item.id)}&accesskey=${encodeURIComponent(item.accesskey)}&fmt=lrc&charset=utf8`
    );
    const decoded = decodeBase64Utf8(dl?.content);
    const cand = makeLyricCandidate('kugou', 'Kugou', item.song || title, item.singer || artist, decoded);
    if (cand) out.push(cand);
  }
  return out;
}

async function queryNetease(title, artist) {
  const out = [];
  if (!title) return out;
  const search = await fetchJsonWithTimeout(
    `https://music.163.com/api/search/get?s=${encodeURIComponent(`${title} ${artist || ''}`.trim())}&type=1&offset=0&limit=3`
  );
  const songs = Array.isArray(search?.result?.songs) ? search.result.songs : [];
  for (const song of songs.slice(0, 2)) {
    if (!song?.id) continue;
    const lyr = await fetchJsonWithTimeout(
      `https://music.163.com/api/song/lyric?os=pc&id=${encodeURIComponent(song.id)}&lv=-1&kv=-1&tv=-1`
    );
    const rawLrc = lyr?.lrc?.lyric || '';
    const artName = song?.artists?.[0]?.name || artist || '';
    const cand = makeLyricCandidate('netease', 'NetEase', song.name || title, artName, rawLrc);
    if (cand) out.push(cand);
  }
  return out;
}

async function queryLyricsOvh(title, artist) {
  if (!title || !artist) return [];
  const data = await fetchJsonWithTimeout(
    `https://api.lyrics.ovh/v1/${encodeURIComponent(artist)}/${encodeURIComponent(title)}`
  );
  const cand = makeLyricCandidate('lyrics.ovh', 'Lyrics.ovh', title, artist, data?.lyrics);
  return cand ? [cand] : [];
}

async function resolveLyrics(provider, title, artist) {
  const p = String(provider || 'auto').toLowerCase();
  const tasks = [];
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

  const settled = await Promise.allSettled(tasks);
  const all = [];
  const seen = new Set();
  for (const res of settled) {
    if (res.status !== 'fulfilled' || !Array.isArray(res.value)) continue;
    for (const c of res.value) {
      if (c && !seen.has(c.text)) {
        seen.add(c.text);
        all.push(c);
      }
    }
  }
  const rank = { lrclib: 0, kugou: 1, netease: 2, 'lyrics.ovh': 3 };
  all.sort((a, b) => {
    if (a.synced !== b.synced) return a.synced ? -1 : 1;
    return (rank[a.provider] ?? 9) - (rank[b.provider] ?? 9);
  });
  return { ok: all.length > 0, candidates: all };
}

async function downloadAudioTrack({ audioUrl, trackId, title, artist }) {
  const safeId = String(trackId || '').replace(/[^a-zA-Z0-9_-]/g, '');
  if (!safeId || !audioUrl) {
    return { ok: false, error: 'Missing audio URL' };
  }
  try {
    const resp = await fetch(audioUrl);
    if (!resp.ok) return { ok: false, error: `HTTP ${resp.status}` };
    const buf = await resp.arrayBuffer();
    if (buf.byteLength < 1024) return { ok: false, error: 'Audio payload empty' };

    const safeFileName = (
      `${title || 'Track'} - ${artist || 'Spotify'}`
        .replace(/[\\/:*?"<>|]/g, '_')
        .trim()
        .slice(0, 60) || safeId
    ) + '.mp3';

    let savedToDownloads = false;
    try {
      await chrome.downloads.download({
        url: audioUrl,
        filename: `Lucent/${safeFileName}`,
        conflictAction: 'uniquify',
        saveAs: false,
      });
      savedToDownloads = true;
    } catch {
      savedToDownloads = false;
    }

    let dataUrl = '';
    if (buf.byteLength <= 12 * 1024 * 1024) {
      const bytes = new Uint8Array(buf);
      let bin = '';
      const chunk = 0x8000;
      for (let i = 0; i < bytes.length; i += chunk) {
        bin += String.fromCharCode(...bytes.subarray(i, i + chunk));
      }
      dataUrl = `data:audio/mpeg;base64,${btoa(bin)}`;
    }

    return {
      ok: true,
      trackId: safeId,
      sizeBytes: buf.byteLength,
      savedToDownloads,
      dataUrl,
    };
  } catch (err) {
    return { ok: false, error: String(err?.message || 'Download failed') };
  }
}

async function applyAdBlockRuleset(enabled) {
  try {
    await chrome.declarativeNetRequest.updateEnabledRulesets(
      enabled
        ? { enableRulesetIds: ['spotify_ads'] }
        : { disableRulesetIds: ['spotify_ads'] }
    );
  } catch { }
}

async function syncAlarmSchedule(hour, minute, enabled) {
  const h = Math.max(0, Math.min(23, Number(hour) || 7));
  const m = Math.max(0, Math.min(59, Number(minute) || 30));
  const en = Boolean(enabled);
  const payload = { hour: h, minute: m, enabled: en };
  await chrome.storage.local.set({ [ALARM_KEY]: payload });
  await chrome.alarms.clear('lucent_music_alarm');
  if (en) {
    const now = new Date();
    const next = new Date(now);
    next.setHours(h, m, 0, 0);
    if (next.getTime() <= now.getTime()) next.setDate(next.getDate() + 1);
    chrome.alarms.create('lucent_music_alarm', {
      when: next.getTime(),
      periodInMinutes: 24 * 60,
    });
  }
  return payload;
}

async function resolveMusicVideo(title, artist) {
  const norm = (s) => String(s || '')
    .toLowerCase()
    .replace(/\([^)]*\)|\[[^\]]*\]/g, ' ')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
  const qTitle = norm(title);
  if (!qTitle) return { ok: false, url: '' };
  const rawArtists = String(artist || '').split(/,|&|\bfeat\.?\b|\bft\.?\b/i).map((a) => norm(a)).filter(Boolean);
  const qPrimaryArtist = rawArtists[0] || norm(artist);
  const cacheKey = `${qTitle}|${qPrimaryArtist}`;
  if (mvCache.has(cacheKey)) return mvCache.get(cacheKey);

  const q = `${String(title || '').replace(/\([^)]*\)/g, '').trim()} ${String(artist || '').split(',')[0].trim()}`.trim();
  const countries = ['IN', 'US'];
  let bestUrl = '';
  let bestScore = -1;

  for (const country of countries) {
    const data = await fetchJsonWithTimeout(
      `https://itunes.apple.com/search?term=${encodeURIComponent(q)}&media=musicVideo&entity=musicVideo&country=${country}&limit=10`,
      {},
      5000
    );
    const items = Array.isArray(data?.results) ? data.results : [];
    for (const item of items) {
      const url = String(item?.previewUrl || '').trim();
      if (!url || !/\.(?:m4v|mp4)(?:$|\?)/i.test(url)) continue;
      const tNorm = norm(item.trackName || '');
      const aNorm = norm(item.artistName || '');
      let tScore = 0;
      if (tNorm === qTitle) tScore = 60;
      else if (qTitle.length >= 4 && (tNorm.includes(qTitle) || qTitle.includes(tNorm))) tScore = 36;
      else {
        const qWords = qTitle.split(' ').filter((w) => w.length > 2);
        const hits = qWords.filter((w) => tNorm.includes(w)).length;
        if (qWords.length && hits === qWords.length) tScore = 30;
      }
      if (tScore < 28) continue;

      let aScore = 0;
      if (!qPrimaryArtist) aScore = 20;
      else if (rawArtists.some((a) => a && (aNorm.includes(a) || a.includes(aNorm)))) aScore = 50;
      else {
        const aWords = qPrimaryArtist.split(' ').filter((w) => w.length > 2);
        if (aWords.some((w) => aNorm.includes(w))) aScore = 32;
      }
      if (qPrimaryArtist && aScore < 30) continue;

      let resScore = 0;
      const resMatch = url.match(/\.(\d{3,4})(?:w|x\d+)\./i);
      const resW = resMatch ? Number(resMatch[1]) : 0;
      if (resW >= 1920) resScore = 45;
      else if (resW >= 1280) resScore = 30;
      else if (resW >= 960) resScore = 15;
      else if (resW > 0 && resW <= 720) resScore = -30;

      const total = tScore + aScore + resScore;
      if (total > bestScore) {
        bestScore = total;
        bestUrl = url;
      }
    }
    if (bestUrl && bestScore >= 135) break;
  }

  const res = { ok: Boolean(bestUrl), url: bestUrl, source: bestUrl ? 'itunes_mv' : '' };
  if (mvCache.size > 100) mvCache.delete(mvCache.keys().next().value);
  mvCache.set(cacheKey, res);
  return res;
}

chrome.runtime.onInstalled.addListener(async () => {
  const stored = await chrome.storage.local.get(STORAGE_STATE_KEY);
  const st = stored[STORAGE_STATE_KEY] || {};
  await applyAdBlockRuleset(st.adBlock !== false);
});

chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm?.name !== 'lucent_music_alarm') return;
  try {
    chrome.notifications.create('lucent_alarm_notif', {
      type: 'basic',
      iconUrl: 'icons/icon128.png',
      title: 'Chordly Music Alarm',
      message: 'Time for your music — click to open Spotify Web.',
      priority: 2,
    });
  } catch { }
});

chrome.notifications.onClicked.addListener(async (notifId) => {
  if (notifId !== 'lucent_alarm_notif') return;
  const tabs = await chrome.tabs.query({ url: 'https://open.spotify.com/*' });
  if (tabs.length && tabs[0].id) {
    await chrome.tabs.update(tabs[0].id, { active: true });
    if (tabs[0].windowId) await chrome.windows.update(tabs[0].windowId, { focused: true });
  } else {
    await chrome.tabs.create({ url: 'https://open.spotify.com/' });
  }
});

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (!msg || typeof msg !== 'object') return false;

  if (msg.type === 'EXT_FETCH_JSON') {
    const url = String(msg.url || '');
    if (!/^https:\/\/[a-z0-9.-]*spotify\.com\//i.test(url)) {
      sendResponse({ ok: false, status: 403, data: null });
      return false;
    }
    fetch(url, {
      method: msg.method || 'GET',
      headers: msg.headers || {},
    })
      .then(async (r) => {
        const text = await r.text().catch(() => '');
        let data = null;
        try { data = text ? JSON.parse(text) : null; } catch { }
        sendResponse({ ok: r.ok, status: r.status, data });
      })
      .catch(() => sendResponse({ ok: false, status: 0, data: null }));
    return true;
  }

  if (msg.type === 'EXT_FETCH_LYRICS') {
    resolveLyrics(msg.provider, msg.title, msg.artist)
      .then((res) => sendResponse(res))
      .catch(() => sendResponse({ ok: false, candidates: [] }));
    return true;
  }

  if (msg.type === 'EXT_FETCH_MUSIC_VIDEO') {
    resolveMusicVideo(msg.title, msg.artist)
      .then((res) => sendResponse(res))
      .catch(() => sendResponse({ ok: false, url: '' }));
    return true;
  }

  if (msg.type === 'EXT_DOWNLOAD_AUDIO') {
    downloadAudioTrack(msg)
      .then((res) => sendResponse(res))
      .catch(() => sendResponse({ ok: false, error: 'Download failed' }));
    return true;
  }

  if (msg.type === 'EXT_SET_ALARM') {
    syncAlarmSchedule(msg.hour, msg.minute, msg.enabled)
      .then((res) => sendResponse(res))
      .catch(() => sendResponse({ hour: 7, minute: 30, enabled: false }));
    return true;
  }

  if (msg.type === 'EXT_TOGGLE_ADBLOCK') {
    const enabled = msg.enabled !== false;
    applyAdBlockRuleset(enabled)
      .then(async () => {
        const stored = await chrome.storage.local.get(STORAGE_STATE_KEY);
        const cur = stored[STORAGE_STATE_KEY] || {};
        await chrome.storage.local.set({ [STORAGE_STATE_KEY]: { ...cur, adBlock: enabled } });
        sendResponse({ ok: true, adBlock: enabled });
      })
      .catch(() => sendResponse({ ok: false }));
    return true;
  }

  if (msg.type === 'EXT_SAVE_STATE') {
    chrome.storage.local.set({ ...(msg.patch || {}) })
      .then(() => sendResponse({ ok: true }))
      .catch(() => sendResponse({ ok: false }));
    return true;
  }

  if (msg.type === 'EXT_LOAD_ALL') {
    chrome.storage.local.get(null)
      .then((data) => sendResponse({ ok: true, data: data || {} }))
      .catch(() => sendResponse({ ok: false, data: {} }));
    return true;
  }

  if (msg.type === 'EXT_DOWNLOAD_DATA_URL') {
    if (!msg.dataUrl) {
      sendResponse({ ok: false });
      return false;
    }
    chrome.downloads.download({
      url: msg.dataUrl,
      filename: msg.filename || 'Lucent/lyric-card.png',
      conflictAction: 'uniquify',
      saveAs: false,
    })
      .then(() => sendResponse({ ok: true }))
      .catch(() => sendResponse({ ok: false }));
    return true;
  }

  return false;
});
