'use strict';

(function () {
  if (!window.__MP_DESKTOP_EXT__) return;

  const SVG_NS = 'http://www.w3.org/2000/svg';

  function svgEl(viewBox, paths, extra = {}) {
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', viewBox || '0 0 24 24');
    if (extra.fill) svg.setAttribute('fill', extra.fill);
    if (extra.stroke) svg.setAttribute('stroke', extra.stroke);
    if (extra.strokeWidth) svg.setAttribute('stroke-width', extra.strokeWidth);
    if (extra.strokeLinecap) svg.setAttribute('stroke-linecap', extra.strokeLinecap);
    if (extra.strokeLinejoin) svg.setAttribute('stroke-linejoin', extra.strokeLinejoin);
    if (extra.className) svg.setAttribute('class', extra.className);
    for (const [tag, attrs] of paths) {
      const node = document.createElementNS(SVG_NS, tag);
      for (const [k, v] of Object.entries(attrs)) {
        node.setAttribute(k, String(v));
      }
      svg.appendChild(node);
    }
    return svg;
  }

  function icPlay() {
    return svgEl('0 0 24 24', [['path', { d: 'M7 4.5v15l13-7.5z' }]], { fill: 'currentColor' });
  }
  function icPause() {
    return svgEl('0 0 24 24', [['path', { d: 'M6 4h4v16H6zm8 0h4v16h-4z' }]], { fill: 'currentColor' });
  }
  function icHome() {
    return svgEl('0 0 24 24', [['path', { d: 'M3 11 12 4l9 7v9H3z' }]], {
      fill: 'none', stroke: 'currentColor', strokeWidth: '1.9', strokeLinecap: 'round', strokeLinejoin: 'round',
    });
  }
  function icBrowse() {
    return svgEl('0 0 24 24', [
      ['circle', { cx: '12', cy: '12', r: '9' }],
      ['path', { d: 'm15.5 8.5-2 5-5 2 2-5z' }],
    ], { fill: 'none', stroke: 'currentColor', strokeWidth: '1.9', strokeLinecap: 'round', strokeLinejoin: 'round' });
  }
  function icLib() {
    return svgEl('0 0 24 24', [
      ['rect', { x: '3', y: '4', width: '4', height: '16', rx: '1' }],
      ['rect', { x: '10', y: '4', width: '4', height: '16', rx: '1' }],
      ['path', { d: 'm17 5 3.5 1-3.5 13-3.5-1z' }],
    ], { fill: 'none', stroke: 'currentColor', strokeWidth: '1.9', strokeLinecap: 'round', strokeLinejoin: 'round' });
  }
  function icSearch() {
    return svgEl('0 0 24 24', [
      ['circle', { cx: '11', cy: '11', r: '7' }],
      ['path', { d: 'm20 20-3.5-3.5' }],
    ], { fill: 'none', stroke: 'currentColor', strokeWidth: '2', strokeLinecap: 'round' });
  }
  function icShuf() {
    return svgEl('0 0 24 24', [
      ['path', { d: 'M16 3h5v5l-2-2-4 4-1.5-1.5 4-4zM3 6h4l9 12h5l-2-2 1.5-1.5L21 19l-3.5 3.5L16 21l2-2h-3L6 7H3z' }],
    ], { fill: 'currentColor' });
  }
  function icPrev() {
    return svgEl('0 0 24 24', [['path', { d: 'M6 5h2v14H6zm3 7 11-7v14z' }]], { fill: 'currentColor' });
  }
  function icNext() {
    return svgEl('0 0 24 24', [['path', { d: 'M16 5h2v14h-2zM4 5l11 7L4 19z' }]], { fill: 'currentColor' });
  }
  function icRep(one = false) {
    const paths = [['path', { d: 'M7 7h10v3l4-4-4-4v3H5v6h2zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2z' }]];
    if (one) paths.push(['circle', { cx: '12', cy: '12', r: '2.3' }]);
    return svgEl('0 0 24 24', paths, { fill: 'currentColor' });
  }
  function icHeart(filled = false) {
    return svgEl('0 0 24 24', [
      ['path', { d: 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.6-7 10-7 10z' }],
    ], {
      fill: filled ? 'currentColor' : 'none',
      stroke: 'currentColor',
      strokeWidth: '2',
      strokeLinejoin: 'round',
    });
  }
  function icPanel() {
    return svgEl('0 0 24 24', [
      ['rect', { x: '3', y: '4', width: '18', height: '16', rx: '3' }],
      ['path', { d: 'M15 4v16' }],
    ], { fill: 'none', stroke: 'currentColor', strokeWidth: '2', strokeLinecap: 'round' });
  }
  function icVol(muted = false) {
    if (muted) {
      return svgEl('0 0 24 24', [
        ['path', { d: 'M3 9v6h4l5 4V5L7 9z' }],
        ['path', { d: 'M16 9l5 6m0-6-5 6', stroke: 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round', fill: 'none' }],
      ], { fill: 'currentColor' });
    }
    return svgEl('0 0 24 24', [
      ['path', { d: 'M3 9v6h4l5 4V5L7 9zm13.5 3a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4z' }],
    ], { fill: 'currentColor' });
  }
  function icFullscreen(exit = false) {
    if (exit) {
      return svgEl('0 0 24 24', [
        ['path', { d: 'M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3' }],
      ], { fill: 'none', stroke: 'currentColor', strokeWidth: '2', strokeLinecap: 'round', strokeLinejoin: 'round' });
    }
    return svgEl('0 0 24 24', [
      ['path', { d: 'M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7' }],
    ], { fill: 'none', stroke: 'currentColor', strokeWidth: '2', strokeLinecap: 'round', strokeLinejoin: 'round' });
  }
  function icSettings() {
    return svgEl('0 0 24 24', [
      ['circle', { cx: '12', cy: '12', r: '3' }],
      ['path', { d: 'M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 0 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 0 1-4 0v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 0 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 0 1 0-4h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 0 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3h.1a1.7 1.7 0 0 0 1-1.5V3a2 2 0 0 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 0 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8v.1a1.7 1.7 0 0 0 1.5 1H21a2 2 0 0 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z' }],
    ], { fill: 'none', stroke: 'currentColor', strokeWidth: '1.8', strokeLinecap: 'round', strokeLinejoin: 'round' });
  }
  function icQueue() {
    return svgEl('0 0 24 24', [
      ['path', { d: 'M4 6h16M4 12h16M4 18h10M18 15v6M15 18h6' }],
    ], { fill: 'none', stroke: 'currentColor', strokeWidth: '2', strokeLinecap: 'round' });
  }
  function icEq() {
    return svgEl('0 0 24 24', [
      ['path', { d: 'M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6' }],
    ], { fill: 'none', stroke: 'currentColor', strokeWidth: '2', strokeLinecap: 'round' });
  }
  function icPlus() {
    return svgEl('0 0 24 24', [['path', { d: 'M12 5v14M5 12h14' }]], {
      fill: 'none', stroke: 'currentColor', strokeWidth: '2.2', strokeLinecap: 'round',
    });
  }
  function icBack() {
    return svgEl('0 0 24 24', [['path', { d: 'M15 18l-6-6 6-6' }]], {
      fill: 'none', stroke: 'currentColor', strokeWidth: '2.2', strokeLinecap: 'round', strokeLinejoin: 'round',
    });
  }
  function icLyrics() {
    return svgEl('0 0 24 24', [
      ['path', { d: 'M4 5h16v12H9l-5 4z' }],
      ['path', { d: 'M8 10h8M8 13h5' }],
    ], { fill: 'none', stroke: 'currentColor', strokeWidth: '1.9', strokeLinecap: 'round', strokeLinejoin: 'round' });
  }

  function buildStyles() {
    return `
      :root {
        --tw-bg: #e9e9ee;
        --tw-panel: #fbfbfd;
        --tw-text: #1d1d1f;
        --tw-mute: #6e6e76;
        --tw-line: rgba(0,0,0,.08);
        --tw-hover: rgba(0,0,0,.055);
        --tw-accent: #fa2d55;
        --tw-bar: rgba(255,255,255,.78);
        --tw-track: rgba(0,0,0,.14);
        --tw-c1: #ff6a88;
        --tw-c2: #ff99ac;
        --tw-c3: #6a5cff;
        --tw-ease: cubic-bezier(.32,.72,0,1);
        --tw-spring: cubic-bezier(.34,1.45,.64,1);
      }
      :root[data-theme="dark"],
      #tw-shell[data-theme="dark"] {
        --tw-bg: #0b0b0e;
        --tw-panel: #17171c;
        --tw-text: #f4f4f6;
        --tw-mute: #9a9aa5;
        --tw-line: rgba(255,255,255,.09);
        --tw-hover: rgba(255,255,255,.075);
        --tw-accent: #ff4d6d;
        --tw-bar: rgba(34,34,42,.74);
        --tw-track: rgba(255,255,255,.22);
      }
      #tw-shell[data-amoled="1"][data-theme="dark"] {
        --tw-bg: #000000;
        --tw-panel: #0a0a0d;
        --tw-bar: rgba(12,12,16,.84);
      }

      #tw-shell {
        position: fixed;
        inset: 0;
        z-index: 2147482500;
        background: var(--tw-bg);
        color: var(--tw-text);
        font: 500 14px/1.4 "SpotifyMixUI", "Segoe UI Variable", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        overflow: hidden;
        user-select: none;
      }
      #tw-shell[data-hidden="1"] {
        display: none !important;
      }
      #tw-shell *, #tw-shell *::before, #tw-shell *::after {
        box-sizing: border-box;
        margin: 0;
      }
      #tw-shell button {
        font: inherit;
        color: inherit;
        background: none;
        border: 0;
        cursor: pointer;
        display: inline-grid;
        place-items: center;
        transition: transform .25s var(--tw-spring), color .2s, background .2s, opacity .2s;
      }
      #tw-shell button:active { transform: scale(.92); }
      #tw-shell svg { display: block; }

      #tw-shell .tw-app {
        display: grid;
        grid-template-columns: 300px minmax(0,1fr) 340px;
        grid-template-rows: minmax(0,1fr) 84px;
        gap: 8px;
        padding: 8px;
        height: 100%;
        width: 100%;
      }
      #tw-shell .tw-app.noright {
        grid-template-columns: 300px minmax(0,1fr);
      }
      #tw-shell .tw-app.noright .tw-right {
        display: none;
      }
      #tw-shell .tw-lib,
      #tw-shell .tw-main,
      #tw-shell .tw-right {
        background: var(--tw-panel);
        border-radius: 14px;
        overflow: auto;
        position: relative;
        scrollbar-width: thin;
      }

      /* Artwork tiles matching Tidewater */
      #tw-shell .tw-art,
      #tw-fs .tw-art {
        border-radius: 10px;
        background: linear-gradient(140deg, var(--c1, var(--tw-c1)), var(--c2, var(--tw-c2)) 55%, var(--c3, var(--tw-c3)));
        position: relative;
        overflow: hidden;
        flex: none;
      }
      #tw-shell .tw-art:not(.has-img)::before,
      #tw-fs .tw-art:not(.has-img)::before {
        content: "";
        position: absolute;
        width: 62%;
        aspect-ratio: 1;
        border-radius: 50%;
        right: -14%;
        bottom: -14%;
        background: var(--c3, var(--tw-c3));
        opacity: .55;
        mix-blend-mode: soft-light;
      }
      #tw-shell .tw-art:not(.has-img)::after,
      #tw-fs .tw-art:not(.has-img)::after {
        content: "";
        position: absolute;
        width: 34%;
        aspect-ratio: 1;
        border-radius: 50%;
        left: 14%;
        top: 16%;
        border: 3px solid rgba(255,255,255,.55);
      }
      #tw-shell .tw-art img,
      #tw-fs .tw-art img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }
      #tw-shell .tw-art.sw {
        animation: twSwap .65s var(--tw-ease);
      }
      @keyframes twSwap {
        from { opacity: 0; filter: blur(10px); }
        to { opacity: 1; filter: blur(0); }
      }

      /* Left sidebar */
      #tw-shell .tw-lib {
        padding: 16px 10px;
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      #tw-shell .tw-brand {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 0 10px 10px;
        font-weight: 800;
        font-size: 19px;
        letter-spacing: -.02em;
      }
      #tw-shell .tw-brand-left {
        display: flex;
        align-items: center;
        gap: 10px;
      }
      #tw-shell .tw-brand-dot {
        width: 28px;
        height: 28px;
        border-radius: 9px;
        background: linear-gradient(135deg, var(--tw-accent), #ff9a5a);
        position: relative;
        overflow: hidden;
        flex: none;
      }
      #tw-shell .tw-brand-dot img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }
      #tw-shell .tw-nav {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 9px 10px;
        border-radius: 10px;
        cursor: pointer;
        font-weight: 700;
        color: var(--tw-mute);
        justify-content: flex-start;
        width: 100%;
        text-align: left;
      }
      #tw-shell .tw-nav svg, #tw-shell .tw-lh svg {
        width: 20px;
        height: 20px;
      }
      #tw-shell .tw-nav:hover, #tw-shell .tw-nav.on {
        color: var(--tw-text);
        background: var(--tw-hover);
      }
      #tw-shell .tw-lh {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 16px 10px 6px;
        color: var(--tw-mute);
        font-weight: 700;
      }
      #tw-shell .tw-lh-title {
        display: flex;
        align-items: center;
        gap: 10px;
      }
      #tw-shell .tw-lib-pills {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        padding: 4px 10px 8px;
      }
      #tw-shell .tw-pill {
        padding: 5px 11px;
        border-radius: 99px;
        background: var(--tw-hover);
        font-size: 12px;
        font-weight: 600;
        color: var(--tw-mute);
      }
      #tw-shell .tw-pill.on {
        background: var(--tw-accent);
        color: #fff;
      }
      #tw-shell #tw-pls {
        flex: 1;
        min-height: 0;
        overflow: auto;
        scrollbar-width: thin;
      }
      #tw-shell .tw-pli {
        display: grid;
        grid-template-columns: 52px 1fr;
        gap: 12px;
        align-items: center;
        padding: 7px 10px;
        border-radius: 12px;
        cursor: pointer;
        width: 100%;
        text-align: left;
      }
      #tw-shell .tw-pli:hover, #tw-shell .tw-pli.on {
        background: var(--tw-hover);
      }
      #tw-shell .tw-pli .tw-art {
        width: 52px;
        height: 52px;
        border-radius: 9px;
        transition: transform .35s var(--tw-spring);
      }
      #tw-shell .tw-pli:hover .tw-art {
        transform: scale(1.05);
      }
      #tw-shell .tw-pli b {
        display: block;
        font-weight: 700;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      #tw-shell .tw-pli.on b { color: var(--tw-accent); }
      #tw-shell .tw-pli small {
        color: var(--tw-mute);
        display: block;
        font-size: 12.5px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      #tw-shell .tw-theme {
        margin-top: auto;
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 12px 10px 2px;
        color: var(--tw-mute);
        font-size: 13px;
        border-top: 1px solid var(--tw-line);
      }
      #tw-shell .tw-theme-sw {
        width: 52px;
        height: 30px;
        border-radius: 15px;
        background: var(--tw-track);
        position: relative;
      }
      #tw-shell .tw-theme-sw::after {
        content: "";
        position: absolute;
        left: 3px;
        top: 3px;
        width: 24px;
        height: 24px;
        border-radius: 50%;
        background: #fff;
        box-shadow: 0 1px 4px rgba(0,0,0,.3);
        transition: transform .4s var(--tw-spring);
      }
      #tw-shell[data-theme="dark"] .tw-theme-sw {
        background: var(--tw-accent);
      }
      #tw-shell[data-theme="dark"] .tw-theme-sw::after {
        transform: translateX(22px);
      }

      /* Main center pane */
      #tw-shell .tw-glow {
        position: absolute;
        inset: 0 0 auto 0;
        height: 380px;
        pointer-events: none;
        background: radial-gradient(80% 100% at 20% 0, var(--tw-c1), transparent 72%);
        opacity: .34;
        transition: background .6s ease;
      }
      #tw-shell .tw-top {
        position: sticky;
        top: 0;
        z-index: 4;
        padding: 14px 28px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        backdrop-filter: blur(18px);
        -webkit-backdrop-filter: blur(18px);
      }
      #tw-shell .tw-top-left {
        display: flex;
        align-items: center;
        gap: 10px;
        flex: 1;
        min-width: 0;
      }
      #tw-shell .tw-search {
        position: relative;
        width: min(380px, 100%);
      }
      #tw-shell .tw-search input {
        width: 100%;
        height: 38px;
        border-radius: 19px;
        border: 0;
        background: var(--tw-hover);
        color: var(--tw-text);
        padding: 0 16px 0 40px;
        font: inherit;
        outline: 0;
        user-select: text;
      }
      #tw-shell .tw-search input::placeholder { color: var(--tw-mute); }
      #tw-shell .tw-search svg {
        position: absolute;
        left: 14px;
        top: 10px;
        width: 18px;
        height: 18px;
        color: var(--tw-mute);
        pointer-events: none;
      }
      #tw-shell .tw-top-right {
        display: flex;
        align-items: center;
        gap: 8px;
        flex: none;
      }
      #tw-shell .tw-ic-btn {
        width: 34px;
        height: 34px;
        border-radius: 50%;
        background: var(--tw-hover);
        color: var(--tw-text);
      }
      #tw-shell .tw-ic-btn:hover { background: var(--tw-track); }
      #tw-shell .tw-ic-btn svg { width: 17px; height: 17px; }
      #tw-shell .tw-av {
        width: 34px;
        height: 34px;
        border-radius: 50%;
        background: var(--tw-accent);
        color: #fff;
        font-weight: 800;
        font-size: 13px;
        overflow: hidden;
      }
      #tw-shell .tw-av img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }
      #tw-shell .tw-chip-badge {
        padding: 5px 11px;
        border-radius: 99px;
        background: var(--tw-hover);
        font-size: 12px;
        font-weight: 700;
        color: var(--tw-text);
      }
      #tw-shell .tw-chip-badge.on {
        background: var(--tw-accent);
        color: #fff;
      }

      /* Playlist Hero & Tracklist (exact Tidewater layout) */
      #tw-shell .tw-hero {
        position: relative;
        display: flex;
        gap: 26px;
        align-items: flex-end;
        padding: 10px 28px 20px;
      }
      #tw-shell .tw-hero .tw-art {
        width: 190px;
        height: 190px;
        border-radius: 14px;
        box-shadow: 0 18px 44px rgba(0,0,0,.28);
      }
      #tw-shell .tw-meta { min-width: 0; flex: 1; }
      #tw-shell .tw-meta h1 {
        font-size: clamp(28px, 3.6vw, 50px);
        font-weight: 800;
        letter-spacing: -.035em;
        line-height: 1.05;
        word-break: break-word;
      }
      #tw-shell .tw-meta .tw-by { font-weight: 700; margin-top: 10px; }
      #tw-shell .tw-meta .tw-sub { color: var(--tw-mute); margin-top: 3px; }
      #tw-shell .tw-acts {
        position: relative;
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 14px;
        padding: 4px 28px 16px;
      }
      #tw-shell .tw-fab {
        width: 58px;
        height: 58px;
        border-radius: 50%;
        background: var(--tw-accent);
        color: #fff;
        box-shadow: 0 8px 22px -6px var(--tw-accent);
      }
      #tw-shell .tw-fab:hover { transform: scale(1.08); }
      #tw-shell .tw-fab svg { width: 24px; height: 24px; }
      #tw-shell .tw-acts .tw-ic {
        width: 40px;
        height: 40px;
        border-radius: 50%;
        color: var(--tw-mute);
      }
      #tw-shell .tw-acts .tw-ic:hover { color: var(--tw-text); background: var(--tw-hover); }
      #tw-shell .tw-acts .tw-ic.on { color: var(--tw-accent); }
      #tw-shell .tw-ic svg { width: 20px; height: 20px; }
      #tw-shell .tw-list { position: relative; padding: 0 18px 28px; }
      #tw-shell .tw-head, #tw-shell .tw-row {
        display: grid;
        grid-template-columns: 40px minmax(0,1.6fr) minmax(0,1fr) 92px;
        align-items: center;
        gap: 12px;
        padding: 0 12px;
      }
      #tw-shell .tw-head {
        height: 34px;
        color: var(--tw-mute);
        font-size: 12px;
        font-weight: 600;
        border-bottom: 1px solid var(--tw-line);
        margin-bottom: 6px;
      }
      #tw-shell .tw-row {
        height: 58px;
        border-radius: 10px;
        cursor: pointer;
        transition: background .18s;
      }
      #tw-shell .tw-row:hover, #tw-shell .tw-row.on { background: var(--tw-hover); }
      #tw-shell .tw-row .tw-n {
        color: var(--tw-mute);
        font-variant-numeric: tabular-nums;
        display: grid;
        place-items: center;
        width: 28px;
        height: 28px;
      }
      #tw-shell .tw-row .tw-pl { display: none; width: 14px; height: 14px; }
      #tw-shell .tw-row:hover .tw-n span { display: none; }
      #tw-shell .tw-row:hover .tw-pl { display: block; }
      #tw-shell .tw-row:hover .tw-eq { display: none; }
      #tw-shell .tw-row .tw-ti { display: flex; align-items: center; gap: 12px; min-width: 0; }
      #tw-shell .tw-row .tw-art { width: 42px; height: 42px; border-radius: 8px; }
      #tw-shell .tw-row b {
        display: block;
        font-weight: 700;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      #tw-shell .tw-row.on b { color: var(--tw-accent); }
      #tw-shell .tw-row small {
        color: var(--tw-mute);
        display: block;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        font-size: 12.5px;
      }
      #tw-shell .tw-artist-link:hover {
        text-decoration: underline;
        color: var(--tw-text);
      }
      #tw-shell .tw-row .tw-al {
        color: var(--tw-mute);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      #tw-shell .tw-row .tw-du-box {
        display: flex;
        align-items: center;
        justify-content: flex-end;
        gap: 8px;
        color: var(--tw-mute);
        font-variant-numeric: tabular-nums;
      }
      #tw-shell .tw-row-act {
        opacity: 0;
        width: 26px;
        height: 26px;
        border-radius: 50%;
      }
      #tw-shell .tw-row:hover .tw-row-act,
      #tw-shell .tw-row-act.liked { opacity: 1; }
      #tw-shell .tw-row-act.liked { color: var(--tw-accent); }
      #tw-shell .tw-eq { display: none; gap: 2px; align-items: flex-end; height: 14px; }
      #tw-shell .tw-eq s {
        width: 3px;
        background: var(--tw-accent);
        border-radius: 1px;
        height: 100%;
        animation: twEq .9s ease-in-out infinite;
        transform-origin: bottom;
      }
      #tw-shell .tw-eq s:nth-child(2) { animation-delay: -.3s; }
      #tw-shell .tw-eq s:nth-child(3) { animation-delay: -.6s; }
      @keyframes twEq { 0%,100%{transform:scaleY(.25)} 50%{transform:scaleY(1)} }
      #tw-shell .tw-row.on .tw-eq { display: flex; }
      #tw-shell .tw-row.on .tw-n span { display: none; }
      #tw-shell .paused .tw-eq s { animation-play-state: paused; }
      #tw-shell .tw-empty { padding: 40px 18px; text-align: center; color: var(--tw-mute); }

      /* Home, Browse, Search Grid Cards */
      #tw-shell .tw-sec { position: relative; padding: 6px 28px 26px; }
      #tw-shell .tw-sec-hd {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin: 18px 0 12px;
      }
      #tw-shell .tw-sec-hd h2 { font-size: 20px; font-weight: 800; letter-spacing: -.02em; }
      #tw-shell .tw-shortcut-grid {
        display: grid;
        grid-template-columns: repeat(4, minmax(0,1fr));
        gap: 10px;
        margin-bottom: 18px;
      }
      #tw-shell .tw-sc {
        display: flex;
        align-items: center;
        gap: 12px;
        border-radius: 10px;
        background: var(--tw-hover);
        overflow: hidden;
        padding-right: 12px;
        text-align: left;
        justify-content: flex-start;
        height: 58px;
        font-weight: 700;
      }
      #tw-shell .tw-sc:hover { background: var(--tw-track); }
      #tw-shell .tw-sc .tw-art { width: 58px; height: 58px; border-radius: 0; }
      #tw-shell .tw-sc span {
        overflow: hidden;
        text-overflow: ellipsis;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        font-size: 13px;
      }
      #tw-shell .tw-card-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(168px, 1fr));
        gap: 14px;
      }
      #tw-shell .tw-card {
        display: flex;
        flex-direction: column;
        align-items: stretch;
        text-align: left;
        padding: 12px;
        border-radius: 14px;
        background: var(--tw-hover);
        gap: 10px;
      }
      #tw-shell .tw-card:hover { background: var(--tw-track); transform: translateY(-2px); }
      #tw-shell .tw-card .tw-art { width: 100%; aspect-ratio: 1; border-radius: 10px; }
      #tw-shell .tw-card b {
        font-size: 14px;
        font-weight: 700;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      #tw-shell .tw-card small {
        font-size: 12.5px;
        color: var(--tw-mute);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      #tw-shell .tw-genre-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(170px, 1fr));
        gap: 12px;
      }
      #tw-shell .tw-genre {
        height: 92px;
        border-radius: 12px;
        padding: 14px;
        color: #fff;
        font-weight: 800;
        font-size: 16px;
        display: flex;
        align-items: flex-start;
        justify-content: flex-start;
        text-align: left;
      }

      /* Right panel + EXACT Tidewater Lyrics Menu */
      #tw-shell .tw-right {
        padding: 16px 18px;
        display: flex;
        flex-direction: column;
        gap: 14px;
        overflow: hidden;
      }
      #tw-shell .tw-rh {
        display: flex;
        align-items: center;
        justify-content: space-between;
        font-weight: 800;
        font-size: 16px;
      }
      #tw-shell .tw-rh-acts { display: flex; align-items: center; gap: 6px; }
      #tw-shell .tw-rh-acts button {
        width: 30px;
        height: 30px;
        border-radius: 50%;
        color: var(--tw-mute);
      }
      #tw-shell .tw-rh-acts button:hover { color: var(--tw-text); background: var(--tw-hover); }
      #tw-shell .tw-rh-acts svg { width: 16px; height: 16px; }
      #tw-shell .tw-rart {
        width: min(100%, 34vh);
        aspect-ratio: 1;
        margin: 0 auto;
        border-radius: 16px;
        box-shadow: 0 24px 50px -12px rgba(0,0,0,.45);
        transition: transform .7s var(--tw-spring), box-shadow .7s var(--tw-ease);
      }
      #tw-shell .tw-right.paused .tw-rart {
        transform: scale(.86);
        box-shadow: 0 8px 20px -10px rgba(0,0,0,.4);
      }
      #tw-shell .tw-rt { display: flex; align-items: center; gap: 10px; }
      #tw-shell .tw-rt > div { flex: 1; min-width: 0; }
      #tw-shell .tw-rt b {
        display: block;
        font-size: 19px;
        font-weight: 800;
        letter-spacing: -.02em;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      #tw-shell .tw-rt small {
        color: var(--tw-mute);
        font-size: 13.5px;
        display: block;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        cursor: pointer;
      }
      #tw-shell .tw-rt .tw-ic { width: 34px; height: 34px; border-radius: 50%; color: var(--tw-mute); }
      #tw-shell .tw-rt .tw-ic.on { color: var(--tw-accent); }
      .tw-lyr {
        flex: 1;
        min-height: 120px;
        overflow: auto;
        scrollbar-width: none;
        border-radius: 16px;
        color: #fff;
        padding: 90px 18px;
        background: linear-gradient(rgba(0,0,0,.5),rgba(0,0,0,.5)), linear-gradient(160deg,var(--c1, var(--tw-c1)),var(--c2, var(--tw-c2)));
        -webkit-mask-image: linear-gradient(transparent,#000 22%,#000 78%,transparent);
        mask-image: linear-gradient(transparent,#000 22%,#000 78%,transparent);
        text-align: left;
      }
      .tw-lyr::-webkit-scrollbar { display: none; }
      .tw-ln {
        display: block;
        width: 100%;
        text-align: left;
        font-size: 21px;
        font-weight: 800;
        line-height: 1.25;
        letter-spacing: -.01em;
        padding: 7px 0;
        opacity: .34;
        filter: blur(1.4px);
        transform-origin: left center;
        transition: opacity .5s var(--tw-ease), filter .5s var(--tw-ease), transform .5s var(--tw-spring);
        cursor: pointer;
        color: #fff;
        background: none;
        border: 0;
      }
      .tw-ln.plain { opacity: .82; filter: none; }
      .tw-ln.on { opacity: 1; filter: none; transform: scale(1.05); }
      .tw-lyr-empty {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        text-align: center;
        gap: 10px;
        min-height: 110px;
        color: rgba(255,255,255,.78);
        font-size: 13.5px;
      }
      .tw-lyr-pick {
        padding: 7px 14px;
        border-radius: 99px;
        background: rgba(255,255,255,.16);
        color: #fff;
        font-size: 12px;
        font-weight: 700;
      }
      .tw-lyr-cr {
        display: inline-block;
        margin-top: 18px;
        font-size: 12px;
        color: rgba(255,255,255,.68);
        text-decoration: underline;
      }
      #tw-shell .tw-up {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 10px;
        border-radius: 12px;
        background: var(--tw-hover);
        cursor: pointer;
        width: 100%;
        text-align: left;
        justify-content: flex-start;
      }
      #tw-shell .tw-up .tw-art { width: 44px; height: 44px; border-radius: 8px; }
      #tw-shell .tw-up small { color: var(--tw-mute); display: block; font-size: 12px; }
      #tw-shell .tw-up b {
        display: block;
        font-weight: 700;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      #tw-shell .tw-up div:last-child { min-width: 0; flex: 1; }

      /* Frosted Bottom Player Bar (exact 84px) */
      #tw-shell .tw-bar {
        grid-column: 1 / -1;
        display: grid;
        grid-template-columns: 1fr minmax(320px,560px) 1fr;
        align-items: center;
        gap: 20px;
        padding: 0 22px;
        background: var(--tw-bar);
        backdrop-filter: blur(28px) saturate(1.8);
        -webkit-backdrop-filter: blur(28px) saturate(1.8);
        border: 1px solid var(--tw-line);
        border-radius: 16px;
        box-shadow: 0 10px 30px -14px rgba(0,0,0,.35);
      }
      #tw-shell .tw-now { display: flex; align-items: center; gap: 12px; min-width: 0; }
      #tw-shell .tw-now .tw-art { width: 56px; height: 56px; border-radius: 9px; cursor: pointer; }
      #tw-shell .tw-now b {
        display: block;
        font-weight: 700;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      #tw-shell .tw-now small {
        color: var(--tw-mute);
        display: block;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        cursor: pointer;
      }
      #tw-shell .tw-mid { display: flex; flex-direction: column; gap: 4px; }
      #tw-shell .tw-ctl { display: flex; justify-content: center; align-items: center; gap: 14px; }
      #tw-shell .tw-ctl button { width: 34px; height: 34px; border-radius: 50%; color: var(--tw-mute); }
      #tw-shell .tw-ctl button:hover { color: var(--tw-text); }
      #tw-shell .tw-ctl button.on { color: var(--tw-accent); }
      #tw-shell .tw-ctl svg { width: 18px; height: 18px; }
      #tw-shell .tw-ctl .tw-big { width: 46px; height: 46px; background: var(--tw-text); color: var(--tw-panel); }
      #tw-shell .tw-ctl .tw-big:hover { color: var(--tw-panel); transform: scale(1.08); }
      #tw-shell .tw-ctl .tw-big svg { width: 20px; height: 20px; }
      #tw-shell .tw-seek {
        display: flex;
        align-items: center;
        gap: 10px;
        font-size: 12px;
        color: var(--tw-mute);
        font-variant-numeric: tabular-nums;
      }
      #tw-shell .tw-seek span { width: 38px; }
      #tw-shell .tw-seek span:last-child { text-align: right; }
      #tw-shell input[type="range"],
      #tw-fs input[type="range"] {
        -webkit-appearance: none;
        appearance: none;
        flex: 1;
        height: 18px;
        background: transparent;
        cursor: pointer;
        --p: 0%;
      }
      #tw-shell input[type="range"]::-webkit-slider-runnable-track {
        height: 4px;
        border-radius: 2px;
        background: linear-gradient(90deg, var(--tw-text) var(--p), var(--tw-track) var(--p));
      }
      #tw-shell input[type="range"]::-webkit-slider-thumb {
        -webkit-appearance: none;
        width: 12px;
        height: 12px;
        border-radius: 50%;
        background: var(--tw-text);
        margin-top: -4px;
        transform: scale(0);
        transition: transform .25s var(--tw-spring);
      }
      #tw-shell input[type="range"]:hover::-webkit-slider-thumb { transform: scale(1); }
      #tw-shell .tw-vol { display: flex; align-items: center; gap: 6px; justify-content: flex-end; }
      #tw-shell .tw-vol .tw-ic { width: 34px; height: 34px; border-radius: 50%; color: var(--tw-mute); }
      #tw-shell .tw-vol .tw-ic:hover { color: var(--tw-text); background: var(--tw-hover); }
      #tw-shell .tw-vol .tw-ic.on { color: var(--tw-accent); }
      #tw-shell .tw-vol svg { width: 17px; height: 17px; }
      #tw-shell .tw-vol input { flex: 0 0 88px; }

      /* Fullscreen Player Overlay (works in BOTH Tidewater & Normal Spotify Desktop UI) */
      #tw-fs {
        position: fixed;
        inset: 0;
        z-index: 2147482900;
        background: #0e0e12;
        color: #fff;
        display: none;
        flex-direction: column;
        overflow: hidden;
        padding: 24px 36px 26px;
        font-family: "SpotifyMixUI", "Segoe UI Variable", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      }
      #tw-fs.on { display: flex; }
      #tw-fs-bg {
        position: absolute;
        inset: 0;
        background-size: cover;
        background-position: center;
        filter: blur(52px) saturate(1.5) brightness(0.55);
        transform: scale(1.18);
        pointer-events: none;
        z-index: 0;
      }
      #tw-fs-bg::after {
        content: "";
        position: absolute;
        inset: 0;
        background: radial-gradient(circle at 25% 30%, rgba(255,255,255,.06), transparent 60%), linear-gradient(180deg, rgba(10,10,14,.35), rgba(10,10,14,.88));
      }
      #tw-fs > *:not(#tw-fs-bg) { position: relative; z-index: 1; }
      #tw-fs .tw-fs-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 16px;
      }
      #tw-fs .tw-fs-grid {
        flex: 1;
        min-height: 0;
        display: grid;
        grid-template-columns: minmax(280px, 440px) minmax(300px, 1fr);
        align-items: center;
        gap: 44px;
        max-width: 1180px;
        width: 100%;
        margin: auto;
      }
      #tw-fs .tw-fs-left { display: flex; flex-direction: column; gap: 18px; }
      #tw-fs .tw-fs-left .tw-art {
        width: min(100%, 380px);
        aspect-ratio: 1;
        border-radius: 18px;
        box-shadow: 0 28px 64px rgba(0,0,0,.55);
      }
      #tw-fs .tw-fs-meta h1 { font-size: 32px; font-weight: 800; letter-spacing: -.03em; line-height: 1.1; }
      #tw-fs .tw-fs-meta p { font-size: 18px; color: rgba(255,255,255,.76); margin-top: 6px; }
      #tw-fs .tw-fs-lyr-wrap {
        height: min(64vh, 560px);
        display: flex;
        flex-direction: column;
      }
      #tw-fs .tw-fs-lyr-wrap .tw-lyr {
        font-size: 28px;
        padding: 120px 28px;
        background: rgba(0,0,0,.28);
        border: 1px solid rgba(255,255,255,.1);
      }
      #tw-fs .tw-fs-lyr-wrap .tw-ln { font-size: 28px; padding: 10px 0; }
      #tw-fs .tw-fs-ctlbar {
        max-width: 820px;
        width: 100%;
        margin: 14px auto 0;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      #tw-fs .tw-fs-ctl { display: flex; justify-content: center; align-items: center; gap: 20px; }
      #tw-fs button {
        background: none;
        border: 0;
        color: #fff;
        cursor: pointer;
        display: inline-grid;
        place-items: center;
      }
      #tw-fs .tw-fs-ic { width: 40px; height: 40px; border-radius: 50%; background: rgba(255,255,255,.12); }
      #tw-fs .tw-fs-ic:hover { background: rgba(255,255,255,.22); }
      #tw-fs .tw-fs-ic svg { width: 20px; height: 20px; }
      #tw-fs .tw-fs-big { width: 54px; height: 54px; border-radius: 50%; background: #fff; color: #111; }
      #tw-fs .tw-fs-big svg { width: 24px; height: 24px; }
      #tw-fs input[type="range"]::-webkit-slider-runnable-track {
        height: 5px;
        border-radius: 3px;
        background: linear-gradient(90deg, #fff var(--p), rgba(255,255,255,.26) var(--p));
      }
      #tw-fs input[type="range"]::-webkit-slider-thumb {
        -webkit-appearance: none;
        width: 14px;
        height: 14px;
        border-radius: 50%;
        background: #fff;
        margin-top: -4.5px;
      }

      /* Normal Spotify Desktop toolbar buttons (Ad-Blocked Native Layout Mode) */
      #tw-norm-toolbar {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        z-index: 2147482600;
      }
      #tw-norm-toolbar.is-float {
        position: fixed;
        top: 10px;
        right: 170px;
      }
      #tw-norm-toolbar button {
        height: 32px;
        padding: 0 12px;
        border-radius: 99px;
        border: 1px solid rgba(255,255,255,.14);
        background: #1f1f1f;
        color: #fff;
        font: 700 12px/1 "SpotifyMixUI", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        cursor: pointer;
        transition: background .15s, transform .12s;
      }
      #tw-norm-toolbar button:hover { background: #2a2a2a; transform: scale(1.03); }
      #tw-norm-toolbar button svg { width: 15px; height: 15px; }

      @media (max-width: 1100px) {
        #tw-shell .tw-app { grid-template-columns: 250px minmax(0,1fr); }
        #tw-shell .tw-right { display: none; }
        #tw-shell .tw-shortcut-grid { grid-template-columns: repeat(2, minmax(0,1fr)); }
        #tw-fs .tw-fs-grid { grid-template-columns: 1fr; }
        #tw-fs .tw-fs-left .tw-art { width: 220px; }
      }
    `;
  }

  function injectDesktopStyles() {
    if (document.getElementById('tw-desktop-style')) return;
    const style = document.createElement('style');
    style.id = 'tw-desktop-style';
    style.textContent = buildStyles();
    (document.head || document.documentElement).appendChild(style);
  }

  function waitForBridge(cb) {
    if (window.__mpDesktopBridge) { cb(window.__mpDesktopBridge); return; }
    let tries = 0;
    const id = setInterval(() => {
      tries++;
      if (window.__mpDesktopBridge) {
        clearInterval(id);
        cb(window.__mpDesktopBridge);
      } else if (tries > 200) {
        clearInterval(id);
      }
    }, 30);
  }

  waitForBridge((B) => {
    injectDesktopStyles();

    const TW = {
      nav: 'library', // 'home' | 'browse' | 'library'
      libFilter: 'all', // 'all' | 'playlists' | 'local'
      openType: 'playlist', // 'playlist' | 'artist' | 'catalogAlbum'
      openPlId: 'liked',
      openArtistName: '',
      openArtistInfo: null,
      rightHidden: false,
      fullscreen: false,
      playlistSearch: '',
      globalSearch: '',
      searchCatalog: { tracks: [], artists: [], albums: [], playlists: [] },
      searching: false,
      history: [],
      seeking: false,
      volDragging: false,
      lastArtKey: '',
      normToolbarObserver: null,
    };

    const GENRES = [
      ['Pop', '#148a08'],
      ['Hindi Hits', '#e1118c'],
      ['Pakistani & Sufi', '#0d9488'],
      ['Punjabi', '#b02897'],
      ['Hip-Hop', '#bc5900'],
      ['Indie', '#e91429'],
      ['Synthwave', '#701a75'],
      ['Chill', '#477d95'],
      ['Workout', '#777777'],
      ['New Releases', '#e8115b'],
    ];

    function setArt(box, coverUrl, seedText, pulse = false) {
      if (!box) return;
      B.clearEl(box);
      const [c1, c2] = B.trackColors({ title: seedText || 'Music', artist: '' });
      const h = B.hue(String(seedText || 'Music'));
      box.style.setProperty('--c1', c1);
      box.style.setProperty('--c2', c2);
      box.style.setProperty('--c3', `hsl(${(h + 210) % 360},72%,56%)`);
      if (coverUrl) {
        box.classList.add('has-img');
        const img = B.el('img', { src: coverUrl, alt: '', loading: 'lazy' });
        img.addEventListener('error', () => {
          box.classList.remove('has-img');
          img.remove();
        });
        box.appendChild(img);
      } else {
        box.classList.remove('has-img');
      }
      if (pulse) {
        box.classList.remove('sw');
        void box.offsetWidth;
        box.classList.add('sw');
      }
    }

    function applyRootPalette(c1, c2) {
      const shell = document.getElementById('tw-shell');
      if (shell) {
        shell.style.setProperty('--tw-c1', c1);
        shell.style.setProperty('--tw-c2', c2);
      }
    }

    function pushHistory() {
      TW.history.push({
        nav: TW.nav,
        openType: TW.openType,
        openPlId: TW.openPlId,
        openArtistName: TW.openArtistName,
        openArtistInfo: TW.openArtistInfo,
      });
      if (TW.history.length > 24) TW.history.shift();
    }

    function goBack() {
      const prev = TW.history.pop();
      if (!prev) return;
      TW.nav = prev.nav;
      TW.openType = prev.openType;
      TW.openPlId = prev.openPlId;
      TW.openArtistName = prev.openArtistName;
      TW.openArtistInfo = prev.openArtistInfo;
      renderAll();
    }

    function openArtistInMain(name, infoOpt = null) {
      if (!name) return;
      if (B.PR.desktopUi === 'normal') {
        const box = B.buildArtistPageNode(name, { spn: false, onBack: () => B.closeModal() });
        B.openModal(name, [box]);
        return;
      }
      pushHistory();
      TW.nav = 'library';
      TW.openType = 'artist';
      TW.openArtistName = String(name).split(',')[0].trim();
      TW.openArtistInfo = infoOpt || null;
      renderMain();
      renderSidebar();
      document.getElementById('tw-main')?.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function openPlaylistInMain(plId) {
      pushHistory();
      TW.nav = 'library';
      TW.openType = 'playlist';
      TW.openPlId = plId;
      TW.playlistSearch = '';
      const qInp = document.getElementById('tw-q');
      if (qInp) qInp.value = '';
      renderSidebar();
      renderMain();
      document.getElementById('tw-main')?.scrollTo({ top: 0, behavior: 'smooth' });

      if (plId && plId !== 'liked' && plId !== 'local_songs') {
        const pl = B.findPlaylist(plId);
        if (pl && pl.isSpotify && (!pl.ids || !pl.ids.length)) {
          B.fetchSpotifyPlaylistTracks(pl).then(() => {
            if (TW.nav === 'library' && TW.openType === 'playlist' && TW.openPlId === plId) {
              renderMain();
            }
          }).catch(() => { });
        }
      }
    }

    function getTracksForPlaylist(plId) {
      if (plId === 'liked') {
        return B.getLikedTrackIds().map((id) => B.getTrack(id)).filter(Boolean);
      }
      if (plId === 'local_songs') {
        const locPl = B.getLocalSongsPlaylist();
        return (locPl?.ids || []).map((id) => B.getTrack(id)).filter(Boolean);
      }
      const pl = B.findPlaylist(plId);
      return pl ? (pl.ids || []).map((id) => B.getTrack(id)).filter(Boolean) : [];
    }

    function getPlaylistContextUri(plId) {
      if (plId === 'liked') {
        return B.AUTH.username ? `spotify:user:${B.AUTH.username}:collection` : 'spotify:collection';
      }
      const pl = B.findPlaylist(plId);
      return pl?.uri || null;
    }

    function renderSidebar() {
      const shell = document.getElementById('tw-shell');
      if (!shell) return;
      shell.querySelectorAll('.tw-nav').forEach((n) => {
        n.classList.toggle('on', n.dataset.twNav === TW.nav);
      });
      shell.querySelectorAll('.tw-lib-pills .tw-pill').forEach((p) => {
        p.classList.toggle('on', p.dataset.twFilter === TW.libFilter);
      });

      const plsBox = document.getElementById('tw-pls');
      if (!plsBox) return;
      B.clearEl(plsBox);

      const entries = [];
      const likedTracks = getTracksForPlaylist('liked');
      if (TW.libFilter !== 'local') {
        entries.push({
          id: 'liked',
          title: 'Liked Songs',
          sub: `Playlist · ${B.S.spLikedCount || likedTracks.length} songs`,
          cover: likedTracks.find((x) => x.cover)?.cover || '',
        });
      }
      const locPl = B.getLocalSongsPlaylist();
      if (locPl && locPl.ids.length && (TW.libFilter === 'all' || TW.libFilter === 'local')) {
        entries.push({
          id: 'local_songs',
          title: 'Local Songs',
          sub: `Device · ${locPl.ids.length} songs`,
          cover: '',
        });
      }
      if (TW.libFilter !== 'local') {
        for (const pl of B.getAllPlaylists()) {
          entries.push({
            id: pl.id,
            title: pl.name || 'Playlist',
            sub: `${pl.owner || 'Playlist'} · ${pl.count || (pl.ids ? pl.ids.length : 0)} songs`,
            cover: pl.cover || ((pl.ids || []).map((id) => B.getTrack(id)?.cover).find(Boolean) || ''),
          });
        }
      }

      for (const item of entries) {
        const isActive = TW.nav === 'library' && TW.openType === 'playlist' && TW.openPlId === item.id;
        const row = B.el('button', { type: 'button', className: `tw-pli ${isActive ? 'on' : ''}`.trim() }, [
          B.el('div', { className: 'tw-art' }),
          B.el('div', { style: 'min-width:0' }, [
            B.el('b', { text: item.title }),
            B.el('small', { text: item.sub }),
          ]),
        ]);
        setArt(row.querySelector('.tw-art'), item.cover, item.title);
        row.addEventListener('click', () => openPlaylistInMain(item.id));
        plsBox.appendChild(row);
      }
    }

    function renderTrackRowList(container, tracks, opts = {}) {
      const cur = B.getCurrentTrack();
      const paused = B.isCurrentPaused();
      container.classList.toggle('paused', paused);

      if (!tracks.length) {
        container.appendChild(B.el('div', {
          className: 'tw-empty',
          text: opts.emptyText || 'No songs match that filter.',
        }));
        return;
      }

      tracks.forEach((tr, idx) => {
        const isOn = Boolean(cur && (cur.id === tr.id || (cur.uri && tr.uri && cur.uri === tr.uri)));
        const isLiked = B.S.liked.has(tr.id);

        const artBox = B.el('div', { className: 'tw-art' });
        setArt(artBox, tr.cover || '', tr.title || tr.artist);

        const playTri = svgEl('0 0 24 24', [['path', { d: 'M7 4.5v15l13-7.5z' }]], {
          fill: 'currentColor', className: 'tw-pl',
        });
        const eq = B.el('div', { className: 'tw-eq' }, [B.el('s'), B.el('s'), B.el('s')]);

        const artistNode = B.el('small', {
          className: tr.artist ? 'tw-artist-link' : '',
          text: tr.artist || 'Spotify',
        });
        if (tr.artist) {
          artistNode.addEventListener('click', (e) => {
            e.stopPropagation();
            openArtistInMain(tr.artist.split(',')[0].trim(), { name: tr.artist.split(',')[0].trim(), uri: tr.artistUri || '', image: tr.cover || '' });
          });
        }

        const likeBtn = B.el('button', {
          type: 'button',
          className: `tw-row-act ${isLiked ? 'liked' : ''}`.trim(),
          'aria-label': isLiked ? 'Unlike' : 'Like',
        }, [icHeart(isLiked)]);
        likeBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          const nowLike = !B.S.liked.has(tr.id);
          if (nowLike) B.S.liked.add(tr.id);
          else B.S.liked.delete(tr.id);
          if (tr.uri) B.setSpotifyTrackLiked(tr.uri, nowLike);
          renderMain();
          updateNowPlaying();
        });

        const moreBtn = B.el('button', {
          type: 'button',
          className: 'tw-row-act',
          'aria-label': 'More options',
          text: '⋯',
        });
        moreBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          B.openTrackOptionsModal(tr);
        });

        const row = B.el('div', { className: `tw-row ${isOn ? 'on' : ''}`.trim(), role: 'button', tabindex: '0' }, [
          B.el('div', { className: 'tw-n' }, [B.el('span', { text: String(idx + 1) }), playTri, eq]),
          B.el('div', { className: 'tw-ti' }, [
            artBox,
            B.el('div', { style: 'min-width:0' }, [B.el('b', { text: tr.title || 'Unknown Title' }), artistNode]),
          ]),
          B.el('div', { className: 'tw-al', text: tr.album || opts.fallbackAlbum || 'Spotify' }),
          B.el('div', { className: 'tw-du-box' }, [likeBtn, B.el('span', { text: tr.dur ? B.fmt(tr.dur) : '--:--' }), moreBtn]),
        ]);

        const playRow = () => {
          if (isOn) {
            B.togglePlayPause();
            return;
          }
          const ids = tracks.map((x) => x.id);
          B.playIds(ids, idx, {
            contextUri: opts.contextUri || undefined,
            oneOff: Boolean(opts.oneOff),
          });
        };
        row.addEventListener('click', playRow);
        row.addEventListener('keydown', (e) => { if (e.key === 'Enter') playRow(); });
        container.appendChild(row);
      });
    }

    function openCatalogEntry(item) {
      if (!item) return;
      if (item.type === 'artist' || String(item.uri || '').includes(':artist:')) {
        openArtistInMain(item.name || item.title, item);
        return;
      }
      if (item.source === 'local' || item.type === 'track' || String(item.uri || '').includes(':track:')) {
        const tid = item.id || String(item.uri || '').split(':').pop();
        if (B.getTrack(tid)) B.playIds([tid], 0, { oneOff: true });
        else B.startSpotifyPlayback({ id: tid, uri: item.uri, title: item.title || item.name, artist: item.subtitle || item.artist || '', cover: item.cover || '', oneOff: true, clearContext: true });
        return;
      }
      const plMatch = item.id ? B.findPlaylist(item.id) : null;
      if (plMatch) {
        openPlaylistInMain(plMatch.id);
        return;
      }
      if (String(item.uri || '').includes(':album:')) {
        B.openCatalogAlbumModal({ id: item.id, uri: item.uri, title: item.title || item.name, artist: item.subtitle || 'Album', cover: item.cover || '' }, false);
        return;
      }
      if (String(item.uri || '').includes(':playlist:')) {
        B.openCatalogPlaylistModal({ id: item.id, uri: item.uri, title: item.title || item.name, owner: item.subtitle || 'Spotify', cover: item.cover || '' }, false);
        return;
      }
      if (item.uri) {
        B.startSpotifyPlayback({ id: item.id || '', uri: item.uri, title: item.title || item.name, cover: item.cover || '' });
      }
    }

    function renderHomeInMain(body) {
      const sec = B.el('div', { className: 'tw-sec' });
      const pls = B.getAllPlaylists();
      const liked = getTracksForPlaylist('liked');
      const shortcuts = [];
      if (liked.length || B.S.spLikedCount) {
        shortcuts.push({ id: 'liked', name: 'Liked Songs', cover: liked.find((x) => x.cover)?.cover || '' });
      }
      for (const p of pls.slice(0, 7)) {
        shortcuts.push({
          id: p.id,
          name: p.name,
          cover: p.cover || ((p.ids || []).map((id) => B.getTrack(id)?.cover).find(Boolean) || ''),
        });
      }
      if (shortcuts.length) {
        const scGrid = B.el('div', { className: 'tw-shortcut-grid' });
        for (const sc of shortcuts.slice(0, 8)) {
          const art = B.el('div', { className: 'tw-art' });
          setArt(art, sc.cover, sc.name);
          const btn = B.el('button', { type: 'button', className: 'tw-sc' }, [art, B.el('span', { text: sc.name })]);
          btn.addEventListener('click', () => openPlaylistInMain(sc.id));
          scGrid.appendChild(btn);
        }
        sec.appendChild(scGrid);
      }

      if (B.AUTH.isAnonymous === true) {
        const signBtn = B.el('button', {
          type: 'button',
          className: 'tw-chip-badge on',
          style: 'padding:9px 16px;font-size:13px',
          text: 'Connect Spotify Account',
        });
        signBtn.addEventListener('click', () => B.startSpotifyLoginFlow());
        sec.appendChild(B.el('div', {
          style: 'display:flex;align-items:center;justify-content:space-between;padding:16px 18px;border-radius:14px;background:var(--tw-hover);margin-bottom:18px',
        }, [
          B.el('div', null, [
            B.el('b', { style: 'display:block;font-size:15px', text: 'Sign in on open.spotify.com' }),
            B.el('small', { style: 'color:var(--tw-mute)', text: 'Sync playlists, Liked Songs, and full streaming cleanly' }),
          ]),
          signBtn,
        ]));
      }

      const shelves = Array.isArray(B.S.spHomeShelves) ? B.S.spHomeShelves : [];
      if (shelves.length) {
        for (const sh of shelves.slice(0, 5)) {
          if (!sh?.items?.length) continue;
          sec.appendChild(B.el('div', { className: 'tw-sec-hd' }, [B.el('h2', { text: sh.title || 'Made For You' })]));
          const grid = B.el('div', { className: 'tw-card-grid' });
          for (const item of sh.items.slice(0, 8)) {
            const art = B.el('div', { className: 'tw-art' });
            setArt(art, item.cover || '', item.title || item.name);
            const card = B.el('button', { type: 'button', className: 'tw-card' }, [
              art,
              B.el('b', { text: item.title || item.name || 'Mix' }),
              B.el('small', { text: item.subtitle || item.artist || item.owner || 'Spotify' }),
            ]);
            card.addEventListener('click', () => openCatalogEntry(item));
            grid.appendChild(card);
          }
          sec.appendChild(grid);
        }
      }

      const recentIds = (B.S.spRecent && B.S.spRecent.length) ? B.S.spRecent : B.S.tracks.slice(0, 8).map((x) => x.id);
      const recentTracks = recentIds.map((id) => B.getTrack(id)).filter(Boolean).slice(0, 10);
      if (recentTracks.length) {
        sec.appendChild(B.el('div', { className: 'tw-sec-hd' }, [B.el('h2', { text: 'Recently Played' })]));
        const rWrap = B.el('div', { className: 'tw-list', style: 'padding:0' });
        renderTrackRowList(rWrap, recentTracks, { oneOff: true });
        sec.appendChild(rWrap);
      }

      body.appendChild(sec);
    }

    function runGlobalCatalogSearch(qText) {
      const clean = String(qText || '').trim();
      TW.globalSearch = clean;
      if (!clean) {
        TW.searching = false;
        TW.searchCatalog = { tracks: [], artists: [], albums: [], playlists: [] };
        if (TW.nav === 'browse') renderMain();
        return;
      }
      TW.searching = true;
      if (TW.nav === 'browse') renderMain();
      B.searchSpotifyCatalog(clean).then((cat) => {
        if (TW.globalSearch !== clean) return;
        TW.searching = false;
        TW.searchCatalog = cat || { tracks: [], artists: [], albums: [], playlists: [] };
        if (TW.nav === 'browse') renderMain();
      }).catch(() => {
        TW.searching = false;
        if (TW.nav === 'browse') renderMain();
      });
    }

    function renderBrowseInMain(body) {
      const sec = B.el('div', { className: 'tw-sec' });
      const q = (TW.globalSearch || '').trim();
      if (!q) {
        sec.appendChild(B.el('div', { className: 'tw-sec-hd' }, [B.el('h2', { text: 'Browse All Genres' })]));
        const gGrid = B.el('div', { className: 'tw-genre-grid' });
        for (const [name, color] of GENRES) {
          const gBtn = B.el('button', { type: 'button', className: 'tw-genre', style: `background:${color}`, text: name });
          gBtn.addEventListener('click', () => {
            const inp = document.getElementById('tw-q');
            if (inp) inp.value = name;
            runGlobalCatalogSearch(name);
          });
          gGrid.appendChild(gBtn);
        }
        sec.appendChild(gGrid);
        body.appendChild(sec);
        return;
      }

      sec.appendChild(B.el('div', { className: 'tw-sec-hd' }, [
        B.el('h2', { text: TW.searching ? `Searching “${q}”…` : `Results for “${q}”` }),
      ]));

      const tracks = TW.searchCatalog.tracks || [];
      if (tracks.length) {
        sec.appendChild(B.el('div', { className: 'tw-sec-hd' }, [B.el('h2', { style: 'font-size:16px', text: 'Songs' })]));
        const listBox = B.el('div', { className: 'tw-list', style: 'padding:0' });
        renderTrackRowList(listBox, tracks.slice(0, 12), { oneOff: true });
        sec.appendChild(listBox);
      }

      const artists = TW.searchCatalog.artists || [];
      if (artists.length) {
        sec.appendChild(B.el('div', { className: 'tw-sec-hd' }, [B.el('h2', { style: 'font-size:16px', text: 'Artists' })]));
        const aGrid = B.el('div', { className: 'tw-card-grid' });
        for (const a of artists.slice(0, 6)) {
          const art = B.el('div', { className: 'tw-art', style: 'border-radius:50%' });
          setArt(art, a.image || '', a.name);
          const card = B.el('button', { type: 'button', className: 'tw-card' }, [
            art,
            B.el('b', { text: a.name }),
            B.el('small', { text: 'Artist' }),
          ]);
          card.addEventListener('click', () => openArtistInMain(a.name, a));
          aGrid.appendChild(card);
        }
        sec.appendChild(aGrid);
      }

      const albums = TW.searchCatalog.albums || [];
      if (albums.length) {
        sec.appendChild(B.el('div', { className: 'tw-sec-hd' }, [B.el('h2', { style: 'font-size:16px', text: 'Albums' })]));
        const alGrid = B.el('div', { className: 'tw-card-grid' });
        for (const al of albums.slice(0, 6)) {
          const art = B.el('div', { className: 'tw-art' });
          setArt(art, al.cover || '', al.title);
          const card = B.el('button', { type: 'button', className: 'tw-card' }, [
            art,
            B.el('b', { text: al.title }),
            B.el('small', { text: al.artist || 'Album' }),
          ]);
          card.addEventListener('click', () => B.openCatalogAlbumModal(al, false));
          alGrid.appendChild(card);
        }
        sec.appendChild(alGrid);
      }

      const playlists = TW.searchCatalog.playlists || [];
      if (playlists.length) {
        sec.appendChild(B.el('div', { className: 'tw-sec-hd' }, [B.el('h2', { style: 'font-size:16px', text: 'Playlists' })]));
        const plGrid = B.el('div', { className: 'tw-card-grid' });
        for (const p of playlists.slice(0, 6)) {
          const art = B.el('div', { className: 'tw-art' });
          setArt(art, p.cover || '', p.title);
          const card = B.el('button', { type: 'button', className: 'tw-card' }, [
            art,
            B.el('b', { text: p.title }),
            B.el('small', { text: p.owner || 'Playlist' }),
          ]);
          card.addEventListener('click', () => B.openCatalogPlaylistModal(p, false));
          plGrid.appendChild(card);
        }
        sec.appendChild(plGrid);
      }

      if (!tracks.length && !artists.length && !albums.length && !playlists.length && !TW.searching) {
        sec.appendChild(B.el('div', { className: 'tw-empty', text: 'No matching results found on Spotify.' }));
      }
      body.appendChild(sec);
    }

    function renderPlaylistInMain(body) {
      const plId = TW.openPlId || 'liked';
      const isLiked = plId === 'liked';
      const isLocal = plId === 'local_songs';
      const pl = isLiked ? null : B.findPlaylist(plId);
      const rawTracks = getTracksForPlaylist(plId);
      const contextUri = getPlaylistContextUri(plId);
      const title = isLiked ? 'Liked Songs' : (isLocal ? 'Local Songs' : (pl?.name || 'Playlist'));
      const owner = isLiked ? (B.AUTH.displayName || 'You') : (isLocal ? 'On This Computer' : (pl?.owner || 'Playlist'));
      const cover = pl?.cover || (rawTracks.find((x) => x.cover)?.cover || '');
      const totalSec = rawTracks.reduce((acc, x) => acc + (Number(x.dur) || 0), 0);
      const totalCount = isLiked ? (B.S.spLikedCount || rawTracks.length) : (pl?.count || rawTracks.length);
      const mins = Math.round(totalSec / 60);

      const [hc1, hc2] = B.trackColors({ title, cover });
      applyRootPalette(hc1, hc2);

      const heroArt = B.el('div', { className: 'tw-art' });
      setArt(heroArt, cover, title, true);
      body.appendChild(B.el('section', { className: 'tw-hero' }, [
        heroArt,
        B.el('div', { className: 'tw-meta' }, [
          B.el('h1', { text: title }),
          B.el('div', { className: 'tw-by', text: owner }),
          B.el('div', { className: 'tw-sub', text: `${totalCount} songs${mins ? `, ${mins} minutes` : ''}` }),
        ]),
      ]));

      const cur = B.getCurrentTrack();
      const paused = B.isCurrentPaused();
      const samePlPlaying = Boolean(!paused && cur && rawTracks.some((x) => x.id === cur.id));
      const playFab = B.el('button', { type: 'button', className: 'tw-fab', 'aria-label': samePlPlaying ? 'Pause' : 'Play' }, [
        samePlPlaying ? icPause() : icPlay(),
      ]);
      playFab.addEventListener('click', () => {
        if (!rawTracks.length) {
          if (contextUri) B.startSpotifyPlayback({ id: plId, uri: contextUri, title, cover });
          else B.toast('No songs in this playlist yet');
          return;
        }
        if (cur && rawTracks.some((x) => x.id === cur.id) && !B.S.activeContextUri) {
          B.togglePlayPause();
        } else if (cur && rawTracks.some((x) => x.id === cur.id) && B.S.activeContextUri === contextUri) {
          B.togglePlayPause();
        } else {
          B.playIds(rawTracks.map((x) => x.id), 0, { contextUri });
        }
      });

      const shufActive = (B.S.shuffleMode || 'off') !== 'off';
      const shufBtn = B.el('button', {
        type: 'button',
        className: `tw-ic ${shufActive ? 'on' : ''}`.trim(),
        'aria-label': 'Shuffle',
        title: B.SHUFFLE_LABELS[B.S.shuffleMode || 'off'] || 'Shuffle',
      }, [icShuf()]);
      shufBtn.addEventListener('click', () => {
        if (!rawTracks.length) return B.cycleShuffleMode();
        if (B.S.shuffleMode === 'off') B.setShuffleMode('shuffle');
        const idx = Math.floor(Math.random() * rawTracks.length);
        B.playIds(rawTracks.map((x) => x.id), idx, { contextUri });
      });

      const actChildren = [playFab, shufBtn];
      if (!isLiked && pl) {
        const addBtn = B.el('button', {
          type: 'button',
          className: 'tw-chip-badge',
          text: isLocal ? '+ Import Local Audio' : '+ Add Songs',
        });
        addBtn.addEventListener('click', () => {
          B.S.open = plId;
          if (isLocal) B.ACT.add();
          else B.openAddSongsToPlaylistModal();
        });
        actChildren.push(addBtn);

        if (!isLocal) {
          const editBtn = B.el('button', { type: 'button', className: 'tw-chip-badge', text: 'Edit Playlist' });
          editBtn.addEventListener('click', () => B.openChordlyEditPlaylistModal(pl));
          actChildren.push(editBtn);
        }
      }
      body.appendChild(B.el('div', { className: 'tw-acts' }, actChildren));

      let shown = rawTracks;
      if (TW.playlistSearch) {
        const fq = TW.playlistSearch.trim().toLowerCase();
        if (fq) shown = rawTracks.filter((x) => `${x.title} ${x.artist} ${x.album || ''}`.toLowerCase().includes(fq));
      }

      const listWrap = B.el('div', { className: 'tw-list' }, [
        B.el('div', { className: 'tw-head' }, [
          B.el('span', { style: 'text-align:center', text: '#' }),
          B.el('span', { text: 'Title' }),
          B.el('span', { text: 'Album' }),
          B.el('span', { style: 'text-align:right', text: 'Time' }),
        ]),
      ]);
      renderTrackRowList(listWrap, shown, {
        contextUri,
        fallbackAlbum: title,
        emptyText: TW.playlistSearch
          ? 'No songs match that filter. Press Enter to search Spotify globally.'
          : (pl?.isSpotify ? 'Loading playlist tracks from Spotify…' : 'Empty playlist — add songs above.'),
      });
      body.appendChild(listWrap);
    }

    function renderMain() {
      const body = document.getElementById('tw-main-body');
      if (!body) return;
      B.clearEl(body);

      const backBtn = document.getElementById('tw-back');
      if (backBtn) backBtn.style.display = TW.history.length ? 'inline-grid' : 'none';

      if (TW.nav === 'home') renderHomeInMain(body);
      else if (TW.nav === 'browse') renderBrowseInMain(body);
      else if (TW.openType === 'artist' && TW.openArtistName) {
        const artSec = B.el('div', { className: 'tw-sec', style: 'padding-top:12px' });
        artSec.appendChild(B.buildArtistPageNode(TW.openArtistName, {
          spn: false,
          onBack: () => {
            TW.openType = 'playlist';
            TW.openArtistName = '';
            renderMain();
          },
        }));
        body.appendChild(artSec);
      } else {
        renderPlaylistInMain(body);
      }
    }

    function renderLyricsContainer(box, isFs = false) {
      if (!box) return;
      B.clearEl(box);
      box._twRows = null;
      box._twLastIdx = -1;
      const t = B.getCurrentTrack();
      const lines = B.getLY();
      const [c1, c2] = B.trackColors(t);
      box.style.setProperty('--c1', c1);
      box.style.setProperty('--c2', c2);

      if (!t) {
        box.appendChild(B.el('div', { className: 'tw-lyr-empty', text: 'Play a song to load synced lyrics.' }));
        return;
      }
      if (!lines || !lines.length) {
        const chooseBtn = B.el('button', { type: 'button', className: 'tw-lyr-pick', text: 'Search & Choose Lyrics' });
        chooseBtn.addEventListener('click', () => B.openLyricsChooserSheet());
        box.appendChild(B.el('div', { className: 'tw-lyr-empty' }, [
          B.el('span', { text: 'No lyrics loaded yet for this song.' }),
          chooseBtn,
        ]));
        return;
      }

      const frag = document.createDocumentFragment();
      for (let i = 0; i < lines.length; i++) {
        const ln = lines[i];
        const btn = B.el('button', {
          type: 'button',
          className: `tw-ln ${ln.t === null ? 'plain' : ''}`.trim(),
          text: ln.s,
        });
        btn.addEventListener('click', () => {
          if (ln.t !== null) {
            B.doSeek(Math.max(0, ln.t - B.getActiveLyricOffset(t)));
          }
        });
        frag.appendChild(btn);
      }
      box.appendChild(frag);
      box._twRows = Array.from(box.querySelectorAll('.tw-ln'));

      const chg = B.el('button', { type: 'button', className: 'tw-lyr-cr', text: 'Switch lyrics provider · Share quote card' });
      chg.addEventListener('click', (e) => {
        e.stopPropagation();
        if (isFs) B.openLyricShareCardModal(t);
        else B.openLyricsChooserSheet();
      });
      box.appendChild(chg);
    }

    function syncTidewaterLyricBox(box, idx, force = false, allowSmooth = true) {
      if (!box) return;
      const rows = box._twRows || Array.from(box.querySelectorAll('.tw-ln'));
      if (!rows.length) return;
      const clamped = idx >= 0 && idx < rows.length ? idx : -1;
      if (clamped === box._twLastIdx && !force) return;
      if (box._twLastIdx >= 0 && rows[box._twLastIdx]) {
        rows[box._twLastIdx].classList.remove('on');
      }
      if (clamped >= 0 && rows[clamped]) {
        rows[clamped].classList.add('on');
        if (B.PR.lyrAutoScroll !== false && typeof box.scrollTo === 'function') {
          try {
            box.scrollTo({
              top: Math.max(0, rows[clamped].offsetTop - box.clientHeight / 2 + rows[clamped].clientHeight / 2),
              behavior: (force || !allowSmooth) ? 'auto' : 'smooth',
            });
          } catch { }
        }
      }
      box._twLastIdx = clamped;
    }

    function updateSeekVisual() {
      const pos = B.getCurrentPosition();
      const dur = Math.max(0, B.getCurrentDuration());
      const pct = dur > 0 ? Math.max(0, Math.min(100, (pos / dur) * 100)) : 0;

      if (!TW.seeking) {
        const curEl = document.getElementById('tw-cur');
        const durEl = document.getElementById('tw-dur');
        const seekEl = document.getElementById('tw-seek');
        if (curEl) curEl.textContent = B.fmt(pos);
        if (durEl) durEl.textContent = B.fmt(dur);
        if (seekEl) {
          seekEl.value = String(Math.round(pct * 10));
          seekEl.style.setProperty('--p', `${pct.toFixed(2)}%`);
        }
        const fCur = document.getElementById('tw-fs-cur');
        const fDur = document.getElementById('tw-fs-dur');
        const fSeek = document.getElementById('tw-fs-seek');
        if (fCur) fCur.textContent = B.fmt(pos);
        if (fDur) fDur.textContent = B.fmt(dur);
        if (fSeek) {
          fSeek.value = String(Math.round(pct * 10));
          fSeek.style.setProperty('--p', `${pct.toFixed(2)}%`);
        }
      }
    }

    function updateNowPlaying() {
      const t = B.getCurrentTrack();
      const paused = B.isCurrentPaused();
      const [c1, c2] = B.trackColors(t);
      const artKey = `${t?.id || ''}|${t?.title || ''}|${t?.cover || ''}`;
      const trackChanged = artKey !== TW.lastArtKey;
      TW.lastArtKey = artKey;

      const rPanel = document.getElementById('tw-right');
      if (rPanel) rPanel.classList.toggle('paused', paused);

      setArt(document.getElementById('tw-now-art'), t?.cover || '', t?.title || 'Lucent', trackChanged);
      setArt(document.getElementById('tw-r-art'), t?.cover || '', t?.title || 'Lucent', trackChanged);
      setArt(document.getElementById('tw-fs-art'), t?.cover || '', t?.title || 'Lucent', trackChanged);

      const fsBg = document.getElementById('tw-fs-bg');
      if (fsBg) {
        if (t?.cover) fsBg.style.backgroundImage = `url("${String(t.cover).replace(/"/g, '\\"')}")`;
        else fsBg.style.backgroundImage = `linear-gradient(145deg, ${c1}, ${c2})`;
      }

      const nTitle = document.getElementById('tw-n-title');
      const nBy = document.getElementById('tw-n-by');
      const rTitle = document.getElementById('tw-r-title');
      const rBy = document.getElementById('tw-r-by');
      const fTitle = document.getElementById('tw-fs-title');
      const fBy = document.getElementById('tw-fs-by');
      if (nTitle) nTitle.textContent = t?.title || 'Not playing';
      if (rTitle) rTitle.textContent = t?.title || 'Not playing';
      if (fTitle) fTitle.textContent = t?.title || 'Not playing';
      if (nBy) nBy.textContent = t?.artist || 'Tap any song';
      if (rBy) rBy.textContent = t?.artist || 'Tap any song';
      if (fBy) fBy.textContent = t?.artist || 'Spotify';

      const isLiked = Boolean(t && B.S.liked.has(t.id));
      const rLike = document.getElementById('tw-r-like');
      if (rLike) {
        rLike.classList.toggle('on', isLiked);
        B.clearEl(rLike);
        rLike.appendChild(icHeart(isLiked));
      }
      const fLike = document.getElementById('tw-fs-like');
      if (fLike) {
        fLike.classList.toggle('on', isLiked);
        B.clearEl(fLike);
        fLike.appendChild(icHeart(isLiked));
      }

      const ppBtn = document.getElementById('tw-play');
      if (ppBtn) {
        B.clearEl(ppBtn);
        ppBtn.appendChild(paused ? icPlay() : icPause());
        ppBtn.setAttribute('aria-label', paused ? 'Play' : 'Pause');
      }
      const fsPp = document.getElementById('tw-fs-play');
      if (fsPp) {
        B.clearEl(fsPp);
        fsPp.appendChild(paused ? icPlay() : icPause());
      }

      const shufMode = B.S.shuffleMode || 'off';
      [document.getElementById('tw-shuf'), document.getElementById('tw-fs-shuf')].forEach((b) => {
        if (!b) return;
        b.classList.toggle('on', shufMode !== 'off');
        b.style.color = shufMode === 'smart' ? '#4aa3ff' : '';
      });

      const repMode = B.S.rep || 0;
      [document.getElementById('tw-rep'), document.getElementById('tw-fs-rep')].forEach((b) => {
        if (!b) return;
        b.classList.toggle('on', repMode > 0);
        B.clearEl(b);
        b.appendChild(icRep(repMode === 2));
      });

      const qOrder = B.buildQueueOrderFromState();
      const nextId = qOrder.all[qOrder.headId ? 1 : 0] || '';
      const nextTr = nextId ? B.getTrack(nextId) : null;
      const upArt = document.getElementById('tw-up-art');
      const upT = document.getElementById('tw-up-t');
      setArt(upArt, nextTr?.cover || '', nextTr?.title || 'Queue');
      if (upT) upT.textContent = nextTr ? `${nextTr.title} · ${nextTr.artist || 'Spotify'}` : 'End of queue';

      const mainRows = document.querySelector('#tw-main .tw-list');
      if (mainRows) mainRows.classList.toggle('paused', paused);

      updateSeekVisual();
      if (trackChanged) {
        renderLyricsContainer(document.getElementById('tw-lyr'), false);
        renderLyricsContainer(document.getElementById('tw-fs-lyr'), true);
      }
    }

    function openDesktopDevicesAndFx() {
      const spBadge = B.PR.spatialMode === '8d' ? '8D Audio' : (B.PR.spatialMode === 'atmos' ? 'Dolby Atmos' : 'Stereo');
      const eqLbl = (B.PR.eqPreset || 'flat').toUpperCase();
      const eqBtn = B.el('button', { type: 'button', className: 'ch-li' }, [
        B.el('div', null, [B.el('b', { text: 'Equalizer (5-Band Curve)' }), B.el('small', { text: `Preset: ${eqLbl}` })]),
        B.el('span', { style: 'color:var(--ac);font-weight:700', text: 'Open ›' }),
      ]);
      eqBtn.addEventListener('click', () => B.openEqualizerModal());

      const fxBtn = B.el('button', { type: 'button', className: 'ch-li' }, [
        B.el('div', null, [B.el('b', { text: 'Audio FX (8D, Atmos & Crossfade)' }), B.el('small', { text: `Spatial: ${spBadge}${B.PR.bassBoost ? ' · Bass+' : ''}` })]),
        B.el('span', { style: 'color:var(--ac);font-weight:700', text: 'Open ›' }),
      ]);
      fxBtn.addEventListener('click', () => B.openAudioFxModal());

      const devSlot = B.el('div', { className: 'ch-grp' });
      B.openModal('Devices & Audio FX', [
        B.el('div', { className: 'ch-banner' }, [
          B.el('div', null, [
            B.el('b', { style: 'display:block', text: 'This Computer (Desktop Web)' }),
            B.el('small', { style: 'color:var(--mut)', text: `${spBadge} · EQ ${eqLbl}` }),
          ]),
        ]),
        devSlot,
        B.el('div', { className: 'ch-grp' }, [eqBtn, fxBtn]),
      ]);

      B.callSpotifyService('ConnectDevicesAPI', 'getDevices').then((devs) => {
        if (!devSlot.isConnected || !Array.isArray(devs) || !devs.length) return;
        B.clearEl(devSlot);
        for (const dev of devs) {
          if (!dev?.id) continue;
          const row = B.el('button', { type: 'button', className: 'ch-li' }, [
            B.el('div', null, [
              B.el('b', { text: dev.name || dev.type || 'Spotify Connect Device' }),
              B.el('small', { text: dev.isActive ? 'Currently Playing' : 'Click to transfer playback' }),
            ]),
            B.el('span', { style: `font-weight:700;color:${dev.isActive ? 'var(--ac)' : 'var(--mut)'}`, text: dev.isActive ? 'Active' : 'Transfer' }),
          ]);
          row.addEventListener('click', async () => {
            try {
              if (dev.isLocal) await B.callSpotifyService('ConnectTransferAPI', 'pullToLocalDevice', {});
              else await B.callSpotifyService('ConnectTransferAPI', 'transferPlayback', dev.id, { playOnTransfer: true });
              B.toast(`Switched to ${dev.name || 'device'}`);
              B.closeModal();
            } catch {
              B.toast('Could not switch device');
            }
          });
          devSlot.appendChild(row);
        }
      }).catch(() => { });
    }

    function openDesktopQueue() {
      const box = B.el('div');
      B.makeQueueReorderList(box, {
        headClass: 'ch-seg',
        onReorder: () => updateNowPlaying(),
      });
      B.openModal('Queue', [box]);
    }

    function openNormalFloatingLyrics() {
      const box = B.el('div', { style: 'padding-top:4px' });
      const lyrBox = B.el('div', { className: 'tw-lyr', id: 'tw-modal-lyr', style: 'height:56vh;padding:70px 20px' });
      renderLyricsContainer(lyrBox, false);
      box.appendChild(lyrBox);
      B.openModal('Synced Lyrics', [box], () => {
        syncTidewaterLyricBox(lyrBox, B.getActiveLyricIdx(), true, false);
      });
    }

    function toggleFullscreen(forceVal) {
      const next = typeof forceVal === 'boolean' ? forceVal : !TW.fullscreen;
      TW.fullscreen = next;
      const fs = document.getElementById('tw-fs');
      if (fs) {
        fs.classList.toggle('on', next);
        if (next) {
          updateNowPlaying();
          renderLyricsContainer(document.getElementById('tw-fs-lyr'), true);
          syncTidewaterLyricBox(document.getElementById('tw-fs-lyr'), B.getActiveLyricIdx(), true, false);
        }
      }
      const fsBtn = document.getElementById('tw-fs-btn');
      if (fsBtn) {
        fsBtn.classList.toggle('on', next);
        B.clearEl(fsBtn);
        fsBtn.appendChild(icFullscreen(next));
      }
      try {
        if (next && !document.fullscreenElement && document.documentElement.requestFullscreen) {
          document.documentElement.requestFullscreen().catch(() => { });
        } else if (!next && document.fullscreenElement && document.exitFullscreen) {
          document.exitFullscreen().catch(() => { });
        }
      } catch { }
    }

    function ensureNormalToolbar() {
      if (B.PR.desktopUi !== 'normal') {
        document.getElementById('tw-norm-toolbar')?.remove();
        return;
      }
      let bar = document.getElementById('tw-norm-toolbar');
      if (!bar) {
        const uiBtn = B.el('button', { type: 'button', title: 'Switch UI / Open Extension Settings' }, [
          icSettings(),
          B.el('span', { text: 'Settings / New UI' }),
        ]);
        uiBtn.addEventListener('click', () => B.openSettingsModal());

        const lyrBtn = B.el('button', { type: 'button', title: 'Synced Lyrics' }, [icLyrics()]);
        lyrBtn.addEventListener('click', () => openNormalFloatingLyrics());

        const fsBtn = B.el('button', { type: 'button', title: 'Full Screen Player' }, [icFullscreen(false)]);
        fsBtn.addEventListener('click', () => toggleFullscreen(true));

        bar = B.el('div', { id: 'tw-norm-toolbar' }, [lyrBtn, fsBtn, uiBtn]);
      }

      const headerSlot =
        document.querySelector('[data-testid="global-nav-bar"] > div:last-child') ||
        document.querySelector('[data-testid="topbar-content-wrapper"] > div:last-child') ||
        document.querySelector('header[data-testid="topbar"] > div:last-child');
      if (headerSlot && bar.parentNode !== headerSlot) {
        bar.classList.remove('is-float');
        headerSlot.prepend(bar);
      } else if (!headerSlot && document.body && !bar.isConnected) {
        bar.classList.add('is-float');
        document.body.appendChild(bar);
      }
    }

    function mountDesktopShell() {
      if (document.getElementById('tw-shell')) return;

      const logoDot = B.el('div', { className: 'tw-brand-dot' });
      if (B.BRAND_INFO?.lucentLogoUrl) logoDot.appendChild(B.el('img', { src: B.BRAND_INFO.lucentLogoUrl, alt: 'Lucent' }));

      const libSetBtn = B.el('button', { type: 'button', className: 'tw-ic-btn', title: 'Settings' }, [icSettings()]);
      libSetBtn.addEventListener('click', () => B.openSettingsModal());

      const navHome = B.el('button', { type: 'button', className: 'tw-nav', 'data-tw-nav': 'home' }, [icHome(), 'Home']);
      const navBrowse = B.el('button', { type: 'button', className: 'tw-nav', 'data-tw-nav': 'browse' }, [icBrowse(), 'Browse']);
      navHome.addEventListener('click', () => { pushHistory(); TW.nav = 'home'; renderSidebar(); renderMain(); });
      navBrowse.addEventListener('click', () => { pushHistory(); TW.nav = 'browse'; renderSidebar(); renderMain(); });

      const addPlBtn = B.el('button', { type: 'button', className: 'tw-ic-btn', style: 'width:26px;height:26px', title: 'Create Playlist' }, [icPlus()]);
      addPlBtn.addEventListener('click', () => B.openCreatePlaylistModal((created) => {
        if (created?.id) openPlaylistInMain(created.id);
      }));

      const filterPills = B.el('div', { className: 'tw-lib-pills' }, [
        ['all', 'All'],
        ['playlists', 'Playlists'],
        ['local', 'Local'],
      ].map(([k, lbl]) => {
        const b = B.el('button', { type: 'button', className: 'tw-pill', 'data-tw-filter': k, text: lbl });
        b.addEventListener('click', () => { TW.libFilter = k; renderSidebar(); });
        return b;
      }));

      const themeSw = B.el('button', { type: 'button', className: 'tw-theme-sw', id: 'tw-theme-btn', role: 'switch', 'aria-checked': 'true', 'aria-label': 'Toggle dark mode' });
      themeSw.addEventListener('click', () => {
        B.PR.th = (B.PR.th === 'light') ? 'dark' : 'light';
        B.applyPreferences();
        syncThemeAttributes();
      });

      const asideLib = B.el('aside', { className: 'tw-lib' }, [
        B.el('div', { className: 'tw-brand' }, [
          B.el('div', { className: 'tw-brand-left' }, [logoDot, 'Lucent']),
          libSetBtn,
        ]),
        navHome,
        navBrowse,
        B.el('div', { className: 'tw-lh' }, [
          B.el('div', { className: 'tw-lh-title' }, [icLib(), 'Your library']),
          addPlBtn,
        ]),
        filterPills,
        B.el('div', { id: 'tw-pls' }),
        B.el('div', { className: 'tw-theme' }, ['Dark mode', themeSw]),
      ]);

      const backBtn = B.el('button', { type: 'button', className: 'tw-ic-btn', id: 'tw-back', style: 'display:none', title: 'Back' }, [icBack()]);
      backBtn.addEventListener('click', goBack);

      const searchInp = B.el('input', { id: 'tw-q', type: 'search', placeholder: 'What do you want to play?', 'aria-label': 'Search playlist or Spotify' });
      let searchDeb = null;
      searchInp.addEventListener('input', () => {
        const val = searchInp.value || '';
        if (TW.nav === 'library' && TW.openType === 'playlist' && val.trim().length < 2) {
          TW.playlistSearch = val;
          renderMain();
          return;
        }
        TW.playlistSearch = val;
        if (TW.nav === 'library' && TW.openType === 'playlist') {
          renderMain();
          return;
        }
        clearTimeout(searchDeb);
        searchDeb = setTimeout(() => {
          TW.nav = 'browse';
          renderSidebar();
          runGlobalCatalogSearch(val);
        }, 280);
      });
      searchInp.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && (searchInp.value || '').trim()) {
          pushHistory();
          TW.nav = 'browse';
          renderSidebar();
          runGlobalCatalogSearch(searchInp.value);
        }
      });

      const statsBtn = B.el('button', { type: 'button', className: 'tw-chip-badge', text: 'Stats' });
      statsBtn.addEventListener('click', () => B.openListeningStatsModal());

      const topSettingsBtn = B.el('button', { type: 'button', className: 'tw-ic-btn', title: 'Settings & UI Mode' }, [icSettings()]);
      topSettingsBtn.addEventListener('click', () => B.openSettingsModal());

      const avBtn = B.el('button', { type: 'button', className: 'tw-av', id: 'tw-av', title: 'Account & Settings' }, ['N']);
      avBtn.addEventListener('click', () => {
        if (B.AUTH.isAnonymous === false) B.openAccountSwitcherModal();
        else B.startSpotifyLoginFlow();
      });

      const mainCol = B.el('main', { className: 'tw-main', id: 'tw-main' }, [
        B.el('div', { className: 'tw-glow' }),
        B.el('div', { className: 'tw-top' }, [
          B.el('div', { className: 'tw-top-left' }, [
            backBtn,
            B.el('label', { className: 'tw-search' }, [icSearch(), searchInp]),
          ]),
          B.el('div', { className: 'tw-top-right' }, [statsBtn, topSettingsBtn, avBtn]),
        ]),
        B.el('div', { id: 'tw-main-body' }),
      ]);

      const rhLyrOptBtn = B.el('button', { type: 'button', title: 'Lyrics Source & Options' }, [icLyrics()]);
      rhLyrOptBtn.addEventListener('click', () => B.openLyricsChooserSheet());
      const rhQBtn = B.el('button', { type: 'button', title: 'Queue' }, [icQueue()]);
      rhQBtn.addEventListener('click', openDesktopQueue);

      const rLikeBtn = B.el('button', { type: 'button', className: 'tw-ic', id: 'tw-r-like', 'aria-label': 'Like' }, [icHeart(false)]);
      rLikeBtn.addEventListener('click', () => B.ACT.like());

      const rByNode = B.el('small', { id: 'tw-r-by', text: 'Spotify' });
      rByNode.addEventListener('click', () => {
        const cur = B.getCurrentTrack();
        if (cur?.artist) openArtistInMain(cur.artist.split(',')[0].trim(), { name: cur.artist.split(',')[0].trim(), uri: cur.artistUri || '', image: cur.cover || '' });
      });

      const upBtn = B.el('button', { type: 'button', className: 'tw-up' }, [
        B.el('div', { className: 'tw-art', id: 'tw-up-art' }),
        B.el('div', null, [B.el('small', { text: 'Next in queue' }), B.el('b', { id: 'tw-up-t', text: 'End of queue' })]),
      ]);
      upBtn.addEventListener('click', openDesktopQueue);

      const rightCol = B.el('aside', { className: 'tw-right', id: 'tw-right' }, [
        B.el('div', { className: 'tw-rh' }, [
          B.el('span', { text: 'Now playing' }),
          B.el('div', { className: 'tw-rh-acts' }, [rhLyrOptBtn, rhQBtn]),
        ]),
        B.el('div', { className: 'tw-art tw-rart', id: 'tw-r-art' }),
        B.el('div', { className: 'tw-rt' }, [
          B.el('div', null, [B.el('b', { id: 'tw-r-title', text: 'Not playing' }), rByNode]),
          rLikeBtn,
        ]),
        B.el('div', { className: 'tw-lyr', id: 'tw-lyr' }),
        upBtn,
      ]);

      const nowArt = B.el('div', { className: 'tw-art', id: 'tw-now-art', title: 'Open Full Screen' });
      nowArt.addEventListener('click', () => toggleFullscreen(true));
      const nByNode = B.el('small', { id: 'tw-n-by', text: 'Spotify' });
      nByNode.addEventListener('click', () => {
        const cur = B.getCurrentTrack();
        if (cur?.artist) openArtistInMain(cur.artist.split(',')[0].trim());
      });

      const shufBtn = B.el('button', { type: 'button', id: 'tw-shuf', 'aria-label': 'Shuffle' }, [icShuf()]);
      shufBtn.addEventListener('click', () => B.cycleShuffleMode());
      const prevBtn = B.el('button', { type: 'button', id: 'tw-prev', 'aria-label': 'Previous' }, [icPrev()]);
      prevBtn.addEventListener('click', () => B.step(-1));
      const playBtn = B.el('button', { type: 'button', className: 'tw-big', id: 'tw-play', 'aria-label': 'Play' }, [icPlay()]);
      playBtn.addEventListener('click', () => B.togglePlayPause());
      const nextBtn = B.el('button', { type: 'button', id: 'tw-next', 'aria-label': 'Next' }, [icNext()]);
      nextBtn.addEventListener('click', () => B.step(1));
      const repBtn = B.el('button', { type: 'button', id: 'tw-rep', 'aria-label': 'Repeat' }, [icRep(false)]);
      repBtn.addEventListener('click', () => B.ACT.rep());

      const seekInp = B.el('input', { type: 'range', id: 'tw-seek', min: '0', max: '1000', value: '0', 'aria-label': 'Seek' });
      seekInp.addEventListener('pointerdown', () => { TW.seeking = true; });
      seekInp.addEventListener('input', () => {
        const dur = B.getCurrentDuration();
        const p = Number(seekInp.value) / 1000;
        seekInp.style.setProperty('--p', `${(p * 100).toFixed(2)}%`);
        const curEl = document.getElementById('tw-cur');
        if (curEl && dur > 0) curEl.textContent = B.fmt(p * dur);
      });
      const commitSeek = () => {
        if (!TW.seeking) return;
        TW.seeking = false;
        const dur = B.getCurrentDuration();
        if (dur > 0) B.doSeek((Number(seekInp.value) / 1000) * dur);
      };
      seekInp.addEventListener('change', commitSeek);
      seekInp.addEventListener('pointerup', commitSeek);

      const panelBtn = B.el('button', { type: 'button', className: 'tw-ic on', id: 'tw-panel', title: 'Toggle Now Playing & Lyrics' }, [icPanel()]);
      panelBtn.addEventListener('click', () => {
        TW.rightHidden = !TW.rightHidden;
        document.getElementById('tw-app')?.classList.toggle('noright', TW.rightHidden);
        panelBtn.classList.toggle('on', !TW.rightHidden);
      });

      const qBarBtn = B.el('button', { type: 'button', className: 'tw-ic', title: 'Queue' }, [icQueue()]);
      qBarBtn.addEventListener('click', openDesktopQueue);

      const eqBarBtn = B.el('button', { type: 'button', className: 'tw-ic', title: 'Devices, Equalizer & Audio FX' }, [icEq()]);
      eqBarBtn.addEventListener('click', openDesktopDevicesAndFx);

      let prevVol = Number(B.PR.vol ?? 1) || 1;
      const volMuteBtn = B.el('button', { type: 'button', className: 'tw-ic', id: 'tw-vol-btn', title: 'Mute / Unmute' }, [icVol(false)]);
      const volInp = B.el('input', {
        type: 'range', id: 'tw-vol', min: '0', max: '100',
        value: String(Math.round((B.PR.vol ?? 1) * 100)),
        'aria-label': 'Volume',
      });
      volInp.style.setProperty('--p', `${Math.round((B.PR.vol ?? 1) * 100)}%`);
      volMuteBtn.addEventListener('click', () => {
        const curV = Number(volInp.value);
        const nextV = curV > 0 ? 0 : Math.round((prevVol || 0.7) * 100);
        if (curV > 0) prevVol = curV / 100;
        volInp.value = String(nextV);
        volInp.style.setProperty('--p', `${nextV}%`);
        B.setVolumePct(nextV);
        B.clearEl(volMuteBtn);
        volMuteBtn.appendChild(icVol(nextV === 0));
      });
      volInp.addEventListener('input', () => {
        const v = Number(volInp.value);
        volInp.style.setProperty('--p', `${v}%`);
        B.setVolumePct(v);
        B.clearEl(volMuteBtn);
        volMuteBtn.appendChild(icVol(v === 0));
      });

      const setBarBtn = B.el('button', { type: 'button', className: 'tw-ic', title: 'Settings' }, [icSettings()]);
      setBarBtn.addEventListener('click', () => B.openSettingsModal());

      const fsBarBtn = B.el('button', { type: 'button', className: 'tw-ic', id: 'tw-fs-btn', title: 'Full Screen (F)' }, [icFullscreen(false)]);
      fsBarBtn.addEventListener('click', () => toggleFullscreen());

      const footer = B.el('footer', { className: 'tw-bar' }, [
        B.el('div', { className: 'tw-now' }, [
          nowArt,
          B.el('div', { style: 'min-width:0' }, [B.el('b', { id: 'tw-n-title', text: 'Not playing' }), nByNode]),
        ]),
        B.el('div', { className: 'tw-mid' }, [
          B.el('div', { className: 'tw-ctl' }, [shufBtn, prevBtn, playBtn, nextBtn, repBtn]),
          B.el('div', { className: 'tw-seek' }, [
            B.el('span', { id: 'tw-cur', text: '0:00' }),
            seekInp,
            B.el('span', { id: 'tw-dur', text: '0:00' }),
          ]),
        ]),
        B.el('div', { className: 'tw-vol' }, [panelBtn, qBarBtn, eqBarBtn, volMuteBtn, volInp, setBarBtn, fsBarBtn]),
      ]);

      const appGrid = B.el('div', { className: 'tw-app', id: 'tw-app' }, [asideLib, mainCol, rightCol, footer]);
      const shell = B.el('div', { id: 'tw-shell' }, [appGrid]);
      document.body.appendChild(shell);

      // Mount Fullscreen Player Overlay (works in BOTH Tidewater & Normal Spotify UI)
      const fsExitBtn = B.el('button', { type: 'button', className: 'tw-fs-ic', title: 'Exit Full Screen (Esc)' }, [icFullscreen(true)]);
      fsExitBtn.addEventListener('click', () => toggleFullscreen(false));
      const fsFxBtn = B.el('button', { type: 'button', className: 'tw-fs-ic', title: 'Equalizer & Audio FX' }, [icEq()]);
      fsFxBtn.addEventListener('click', openDesktopDevicesAndFx);
      const fsQBtn = B.el('button', { type: 'button', className: 'tw-fs-ic', title: 'Queue' }, [icQueue()]);
      fsQBtn.addEventListener('click', openDesktopQueue);
      const fsLikeBtn = B.el('button', { type: 'button', className: 'tw-fs-ic', id: 'tw-fs-like', title: 'Like' }, [icHeart(false)]);
      fsLikeBtn.addEventListener('click', () => B.ACT.like());

      const fsShuf = B.el('button', { type: 'button', className: 'tw-fs-ic', id: 'tw-fs-shuf' }, [icShuf()]);
      fsShuf.addEventListener('click', () => B.cycleShuffleMode());
      const fsPrev = B.el('button', { type: 'button', className: 'tw-fs-ic' }, [icPrev()]);
      fsPrev.addEventListener('click', () => B.step(-1));
      const fsPlay = B.el('button', { type: 'button', className: 'tw-fs-big', id: 'tw-fs-play' }, [icPlay()]);
      fsPlay.addEventListener('click', () => B.togglePlayPause());
      const fsNext = B.el('button', { type: 'button', className: 'tw-fs-ic' }, [icNext()]);
      fsNext.addEventListener('click', () => B.step(1));
      const fsRep = B.el('button', { type: 'button', className: 'tw-fs-ic', id: 'tw-fs-rep' }, [icRep(false)]);
      fsRep.addEventListener('click', () => B.ACT.rep());

      const fsSeek = B.el('input', { type: 'range', id: 'tw-fs-seek', min: '0', max: '1000', value: '0', 'aria-label': 'Seek' });
      fsSeek.addEventListener('pointerdown', () => { TW.seeking = true; });
      fsSeek.addEventListener('input', () => {
        const dur = B.getCurrentDuration();
        const p = Number(fsSeek.value) / 1000;
        fsSeek.style.setProperty('--p', `${(p * 100).toFixed(2)}%`);
        const curEl = document.getElementById('tw-fs-cur');
        if (curEl && dur > 0) curEl.textContent = B.fmt(p * dur);
      });
      const commitFsSeek = () => {
        if (!TW.seeking) return;
        TW.seeking = false;
        const dur = B.getCurrentDuration();
        if (dur > 0) B.doSeek((Number(fsSeek.value) / 1000) * dur);
      };
      fsSeek.addEventListener('change', commitFsSeek);
      fsSeek.addEventListener('pointerup', commitFsSeek);

      const fsOverlay = B.el('div', { id: 'tw-fs', role: 'dialog', 'aria-label': 'Full Screen Player' }, [
        B.el('div', { id: 'tw-fs-bg' }),
        B.el('div', { className: 'tw-fs-top' }, [
          B.el('span', { style: 'font-weight:800;font-size:15px;letter-spacing:.02em;opacity:.85', text: 'NOW PLAYING' }),
          B.el('div', { style: 'display:flex;gap:8px' }, [fsFxBtn, fsQBtn, fsExitBtn]),
        ]),
        B.el('div', { className: 'tw-fs-grid' }, [
          B.el('div', { className: 'tw-fs-left' }, [
            B.el('div', { className: 'tw-art', id: 'tw-fs-art' }),
            B.el('div', { style: 'display:flex;align-items:center;justify-content:space-between;gap:12px' }, [
              B.el('div', { className: 'tw-fs-meta', style: 'min-width:0;flex:1' }, [
                B.el('h1', { id: 'tw-fs-title', text: 'Not playing' }),
                B.el('p', { id: 'tw-fs-by', text: 'Spotify' }),
              ]),
              fsLikeBtn,
            ]),
          ]),
          B.el('div', { className: 'tw-fs-lyr-wrap' }, [
            B.el('div', { className: 'tw-lyr', id: 'tw-fs-lyr' }),
          ]),
        ]),
        B.el('div', { className: 'tw-fs-ctlbar' }, [
          B.el('div', { className: 'tw-fs-ctl' }, [fsShuf, fsPrev, fsPlay, fsNext, fsRep]),
          B.el('div', { style: 'display:flex;align-items:center;gap:12px;font-size:12.5px;color:rgba(255,255,255,.78);font-variant-numeric:tabular-nums' }, [
            B.el('span', { id: 'tw-fs-cur', text: '0:00' }),
            fsSeek,
            B.el('span', { id: 'tw-fs-dur', text: '0:00' }),
          ]),
        ]),
      ]);
      document.body.appendChild(fsOverlay);

      syncThemeAttributes();
      syncDesktopMode();
      renderSidebar();
      renderMain();
      updateNowPlaying();
    }

    function syncAvatar() {
      const av = document.getElementById('tw-av');
      if (!av) return;
      B.clearEl(av);
      if (B.AUTH?.pfpUrl) {
        av.appendChild(B.el('img', { src: B.AUTH.pfpUrl, alt: 'Avatar' }));
      } else {
        const ch = ((B.AUTH?.displayName || B.AUTH?.username || 'N')[0] || 'N').toUpperCase();
        av.textContent = ch;
      }
    }

    function syncThemeAttributes() {
      const shell = document.getElementById('tw-shell');
      if (!shell) return;
      const mq = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
      const th = B.PR.th === 'auto' ? (mq ? 'dark' : 'light') : (B.PR.th === 'light' ? 'light' : 'dark');
      shell.dataset.theme = th;
      shell.dataset.amoled = B.PR.amoled ? '1' : '0';
      if (B.PR.ac) shell.style.setProperty('--tw-accent', B.PR.ac);
      const tBtn = document.getElementById('tw-theme-btn');
      if (tBtn) tBtn.setAttribute('aria-checked', th === 'dark' ? 'true' : 'false');
    }

    function syncDesktopMode() {
      const shell = document.getElementById('tw-shell');
      const isNormal = B.PR.desktopUi === 'normal';
      if (shell) shell.dataset.hidden = isNormal ? '1' : '0';
      if (isNormal) {
        ensureNormalToolbar();
        if (!TW.normToolbarObserver && typeof MutationObserver === 'function' && document.body) {
          TW.normToolbarObserver = new MutationObserver(() => {
            if (B.PR.desktopUi === 'normal') ensureNormalToolbar();
          });
          TW.normToolbarObserver.observe(document.body, { childList: true, subtree: true });
        }
      } else {
        document.getElementById('tw-norm-toolbar')?.remove();
      }
    }

    window.__mpDesktopUi = {
      syncMode() {
        syncDesktopMode();
        renderSidebar();
        renderMain();
        updateNowPlaying();
      },
      onPrefsChanged() {
        syncThemeAttributes();
        syncDesktopMode();
      },
      onRenderViews(scope) {
        syncAvatar();
        if (B.PR.desktopUi !== 'normal') {
          if (!scope || scope === 'lib') renderSidebar();
          renderMain();
        }
      },
      onUpdateUI() {
        syncAvatar();
        updateNowPlaying();
      },
      openArtist(name, infoOpt) {
        openArtistInMain(name, infoOpt);
      },
      toggleFullscreen(v) {
        toggleFullscreen(v);
      },
      openQueue() {
        openDesktopQueue();
      },
      openLyrics() {
        if (B.PR.desktopUi === 'normal') {
          openNormalFloatingLyrics();
        } else {
          TW.rightHidden = false;
          document.getElementById('tw-app')?.classList.remove('noright');
          document.getElementById('tw-panel')?.classList.add('on');
        }
      },
      onLyricsLoading(msg) {
        [document.getElementById('tw-lyr'), document.getElementById('tw-fs-lyr'), document.getElementById('tw-modal-lyr')].forEach((b) => {
          if (!b) return;
          B.clearEl(b);
          b.appendChild(B.el('div', { className: 'tw-lyr-empty', text: msg || 'Loading lyrics…' }));
        });
      },
      onLyricsReady() {
        renderLyricsContainer(document.getElementById('tw-lyr'), false);
        renderLyricsContainer(document.getElementById('tw-fs-lyr'), true);
        const ml = document.getElementById('tw-modal-lyr');
        if (ml) renderLyricsContainer(ml, false);
      },
      onSyncLyrics(idx, _effPos, force, allowSmooth) {
        syncTidewaterLyricBox(document.getElementById('tw-lyr'), idx, force, allowSmooth);
        if (TW.fullscreen) syncTidewaterLyricBox(document.getElementById('tw-fs-lyr'), idx, force, allowSmooth);
        const ml = document.getElementById('tw-modal-lyr');
        if (ml) syncTidewaterLyricBox(ml, idx, force, allowSmooth);
      },
    };

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && TW.fullscreen) toggleFullscreen(false);
      if ((e.key === 'f' || e.key === 'F') && !(e.target && (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.target.isContentEditable))) {
        toggleFullscreen();
      }
    });
    document.addEventListener('fullscreenchange', () => {
      if (!document.fullscreenElement && TW.fullscreen) {
        TW.fullscreen = false;
        document.getElementById('tw-fs')?.classList.remove('on');
        const fsBtn = document.getElementById('tw-fs-btn');
        if (fsBtn) {
          fsBtn.classList.remove('on');
          B.clearEl(fsBtn);
          fsBtn.appendChild(icFullscreen(false));
        }
      }
    });

    if (document.body) mountDesktopShell();
    else document.addEventListener('DOMContentLoaded', mountDesktopShell, { once: true });

    setInterval(updateSeekVisual, 250);
  });
})();
