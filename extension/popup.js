'use strict';

const SHUF_TEXT = {
  off: 'Shuffle: Off',
  shuffle: 'Playlist Shuffle',
  smart: 'Smart Shuffle',
};

const STORAGE_STATE_KEY = 'mp_ext_state_v1';

const elTabStatus = document.getElementById('tabStatus');
const elOpenSpBtn = document.getElementById('openSpBtn');
const elNpCard = document.getElementById('npCard');
const elNpCover = document.getElementById('npCover');
const elNpTitle = document.getElementById('npTitle');
const elNpArtist = document.getElementById('npArtist');
const elPpBtn = document.getElementById('ppBtn');
const elShufBtn = document.getElementById('shufBtn');
const elAdTg = document.getElementById('adBlockTg');
const elDarkTg = document.getElementById('darkTg');
const modeButtons = Array.from(document.querySelectorAll('.mode-btn'));

let activeSpotifyTabId = null;
let cachedState = {
  uiMode: 'tidewater',
  theme: 'dark',
  adBlock: true,
  amoled: false,
  shuffleMode: 'off',
  paused: true,
  title: '',
  artist: '',
  cover: '',
};

function renderState(st) {
  if (!st || typeof st !== 'object') return;
  cachedState = { ...cachedState, ...st };
  const resolvedMode = cachedState.uiMode === 'normal' || cachedState.uiMode === 'native' ? 'normal' : 'tidewater';

  modeButtons.forEach((btn) => {
    btn.classList.toggle('on', btn.dataset.mode === resolvedMode);
  });

  const adOn = cachedState.adBlock !== false;
  elAdTg.classList.toggle('on', adOn);
  elAdTg.setAttribute('aria-pressed', adOn ? 'true' : 'false');

  const darkOn = cachedState.theme !== 'light';
  elDarkTg.classList.toggle('on', darkOn);
  elDarkTg.setAttribute('aria-pressed', darkOn ? 'true' : 'false');

  elShufBtn.textContent = SHUF_TEXT[cachedState.shuffleMode] || 'Shuffle: Off';
  elPpBtn.textContent = cachedState.paused ? '\u25B6' : '\u275A\u275A';

  if (activeSpotifyTabId) {
    elTabStatus.textContent = 'Connected to open.spotify.com';
    elOpenSpBtn.textContent = 'Focus Tab';
    elNpCard.classList.remove('hidden');
    elNpTitle.textContent = cachedState.title || 'Not playing';
    elNpArtist.textContent = cachedState.artist || 'Ready on Spotify Web';
    if (cachedState.cover) {
      elNpCover.src = cachedState.cover;
      elNpCover.style.visibility = 'visible';
    } else {
      elNpCover.removeAttribute('src');
      elNpCover.style.visibility = 'hidden';
    }
  } else {
    elTabStatus.textContent = 'Open Spotify Web to control playback';
    elOpenSpBtn.textContent = 'Open Spotify';
    elNpCard.classList.add('hidden');
  }
}

async function persistExtensionState(patch) {
  cachedState = { ...cachedState, ...patch };
  await chrome.storage.local.set({ [STORAGE_STATE_KEY]: cachedState });
  renderState(cachedState);
}

async function sendTabCommand(cmd, payload = null) {
  if (!activeSpotifyTabId) return null;
  return new Promise((resolve) => {
    chrome.tabs.sendMessage(activeSpotifyTabId, { type: 'POPUP_CMD', cmd, payload }, (res) => {
      void chrome.runtime.lastError;
      if (res && res.state) renderState(res.state);
      resolve(res?.state || null);
    });
  });
}

async function findSpotifyTab() {
  const tabs = await chrome.tabs.query({ url: 'https://open.spotify.com/*' });
  const active = tabs.find((t) => t.active) || tabs[0] || null;
  activeSpotifyTabId = active?.id || null;
  return active;
}

async function initPopup() {
  const stored = await chrome.storage.local.get(STORAGE_STATE_KEY);
  if (stored[STORAGE_STATE_KEY]) renderState(stored[STORAGE_STATE_KEY]);

  await findSpotifyTab();
  if (activeSpotifyTabId) {
    chrome.tabs.sendMessage(activeSpotifyTabId, { type: 'POPUP_GET_STATE' }, (res) => {
      void chrome.runtime.lastError;
      if (res && res.state) renderState(res.state);
      else renderState(cachedState);
    });
  } else {
    renderState(cachedState);
  }
}

elOpenSpBtn.addEventListener('click', async () => {
  const tab = await findSpotifyTab();
  if (tab && tab.id) {
    await chrome.tabs.update(tab.id, { active: true });
    if (tab.windowId) await chrome.windows.update(tab.windowId, { focused: true });
  } else {
    await chrome.tabs.create({ url: 'https://open.spotify.com/' });
  }
  window.close();
});

modeButtons.forEach((btn) => {
  btn.addEventListener('click', async () => {
    const mode = btn.dataset.mode;
    await persistExtensionState({ uiMode: mode });
    await sendTabCommand('setUiMode', { mode });
  });
});

elAdTg.addEventListener('click', async () => {
  const next = cachedState.adBlock === false;
  await persistExtensionState({ adBlock: next });
  chrome.runtime.sendMessage({ type: 'EXT_TOGGLE_ADBLOCK', enabled: next }, () => { void chrome.runtime.lastError; });
  await sendTabCommand('toggleAdBlock', { enabled: next });
});

elDarkTg.addEventListener('click', async () => {
  const nextTheme = cachedState.theme === 'light' ? 'dark' : 'light';
  await persistExtensionState({ theme: nextTheme });
  await sendTabCommand('toggleTheme', { theme: nextTheme });
});

document.getElementById('prevBtn').addEventListener('click', () => sendTabCommand('prev'));
elPpBtn.addEventListener('click', () => sendTabCommand('playPause'));
document.getElementById('nextBtn').addEventListener('click', () => sendTabCommand('next'));
elShufBtn.addEventListener('click', () => sendTabCommand('cycleShuffle'));
document.getElementById('fsBtn').addEventListener('click', async () => {
  await sendTabCommand('toggleFullscreen');
  window.close();
});
document.getElementById('queueBtn').addEventListener('click', async () => {
  await sendTabCommand('openQueue');
  window.close();
});
document.getElementById('eqBtn').addEventListener('click', async () => {
  await sendTabCommand('openEq');
  window.close();
});
document.getElementById('lyrBtn').addEventListener('click', async () => {
  await sendTabCommand('openLyrics');
  window.close();
});
document.getElementById('settingsBtn').addEventListener('click', async () => {
  await sendTabCommand('openSettings');
  window.close();
});

initPopup();
