'use strict';

(function () {
  if (window.self !== window.top) return;

  const CHANNEL = '__LCT_EXT__';
  const STORAGE_KEYS = [
    'mp_ext_state_v1',
    'mp_ext_alarm_v1',
    'mp_ext_brand_v1',
    'mp_ext_resume_v1',
    'mp_ext_stats_v1',
    'mp_ext_dl_ids_v1',
  ];

  const pendingPopupCmds = new Map();
  let cmdSeq = 0;

  function hasValidContext() {
    try {
      return typeof chrome !== 'undefined' && Boolean(chrome.runtime && chrome.runtime.id);
    } catch {
      return false;
    }
  }

  function postToMain(type, payload = {}) {
    try {
      window.postMessage({ channel: CHANNEL, from: 'isolated', type, ...payload }, window.location.origin);
    } catch { }
  }

  async function hydrateFromExtensionStorage() {
    if (!hasValidContext()) return;
    try {
      const data = await chrome.storage.local.get(STORAGE_KEYS);
      if (!hasValidContext()) return;
      postToMain('EXT_INIT_STATE', {
        data,
        icons: {
          spotifyLogoUrl: chrome.runtime.getURL('icons/spotify.png'),
          lucentLogoUrl: chrome.runtime.getURL('icons/lucent.png'),
        },
      });
    } catch { }
  }

  hydrateFromExtensionStorage();

  window.addEventListener('message', (ev) => {
    if (ev.source !== window) return;
    const msg = ev.data;
    if (!msg || msg.channel !== CHANNEL || msg.from !== 'main') return;

    if (msg.type === 'EXT_RPC') {
      const rpcId = msg.rpcId;
      if (!hasValidContext()) {
        postToMain('EXT_RPC_RES', { rpcId, ok: false, response: { ok: false, error: 'Extension updated — please refresh tab' } });
        return;
      }
      try {
        chrome.runtime.sendMessage(msg.payload, (response) => {
          let err = null;
          try { err = chrome.runtime?.lastError ? chrome.runtime.lastError.message : null; } catch { err = 'Extension context invalidated'; }
          postToMain('EXT_RPC_RES', {
            rpcId,
            ok: !err,
            response: err ? { ok: false, error: err } : response,
          });
        });
      } catch (e) {
        postToMain('EXT_RPC_RES', { rpcId, ok: false, response: { ok: false, error: e?.message || 'Extension context invalidated' } });
      }
      return;
    }

    if (msg.type === 'EXT_CMD_RES' && msg.cmdId && pendingPopupCmds.has(msg.cmdId)) {
      const resolve = pendingPopupCmds.get(msg.cmdId);
      pendingPopupCmds.delete(msg.cmdId);
      resolve(msg.state || null);
      return;
    }

    if (msg.type === 'EXT_UI_STATE_SYNC' && msg.state) {
      if (!hasValidContext()) return;
      try { chrome.storage?.local?.set({ mp_ext_state_v1: msg.state }).catch(() => { }); } catch { }
      try {
        chrome.runtime.sendMessage({
          type: 'EXT_TOGGLE_ADBLOCK',
          enabled: msg.state.adBlock !== false,
        }, () => { try { void chrome.runtime?.lastError; } catch { } });
      } catch { }
    }
  });

  try {
    if (hasValidContext()) chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (!msg || typeof msg !== 'object') return false;
    if (msg.type === 'POPUP_CMD' || msg.type === 'POPUP_GET_STATE') {
      const cmdId = `c_${++cmdSeq}`;
      const timer = setTimeout(() => {
        if (pendingPopupCmds.has(cmdId)) {
          pendingPopupCmds.delete(cmdId);
          sendResponse({ ok: false, state: null });
        }
      }, 1500);

      pendingPopupCmds.set(cmdId, (state) => {
        clearTimeout(timer);
        sendResponse({ ok: Boolean(state), state });
      });

      postToMain('EXT_CMD', {
        cmdId,
        cmd: msg.type === 'POPUP_GET_STATE' ? 'getState' : msg.cmd,
        payload: msg.payload || null,
      });
      return true;
    }
    return false;
  });
  } catch { }
})();
