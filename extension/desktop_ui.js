'use strict';

(function () {
  if (!window.__MP_DESKTOP_EXT__) return;
  if (window.__mpDesktopUiBooted) return;
  window.__mpDesktopUiBooted = true;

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
    return svgEl('0 0 24 24', [['path', { d: 'M7.5 4.8a1.1 1.1 0 0 1 1.65-.95l11.2 6.7a1.1 1.1 0 0 1 0 1.9l-11.2 6.7A1.1 1.1 0 0 1 7.5 18.2V4.8z' }]], { fill: 'currentColor' });
  }
  function icPause() {
    return svgEl('0 0 24 24', [
      ['rect', { x: '6', y: '4.5', width: '4.2', height: '15', rx: '1.4' }],
      ['rect', { x: '13.8', y: '4.5', width: '4.2', height: '15', rx: '1.4' }],
    ], { fill: 'currentColor' });
  }
  function icHome() {
    return svgEl('0 0 24 24', [
      ['path', { d: 'M3.5 10.5 12 3.8l8.5 6.7v8.7a1.8 1.8 0 0 1-1.8 1.8H5.3a1.8 1.8 0 0 1-1.8-1.8z' }],
      ['path', { d: 'M9.5 21v-6.2a1.5 1.5 0 0 1 1.5-1.5h2a1.5 1.5 0 0 1 1.5 1.5V21' }],
    ], {
      fill: 'none', stroke: 'currentColor', strokeWidth: '1.85', strokeLinecap: 'round', strokeLinejoin: 'round',
    });
  }
  function icBrowse() {
    return svgEl('0 0 24 24', [
      ['rect', { x: '3.5', y: '3.5', width: '7.2', height: '7.2', rx: '2' }],
      ['rect', { x: '13.3', y: '3.5', width: '7.2', height: '7.2', rx: '2' }],
      ['rect', { x: '3.5', y: '13.3', width: '7.2', height: '7.2', rx: '2' }],
      ['rect', { x: '13.3', y: '13.3', width: '7.2', height: '7.2', rx: '2' }],
    ], { fill: 'none', stroke: 'currentColor', strokeWidth: '1.85', strokeLinecap: 'round', strokeLinejoin: 'round' });
  }
  function icLib() {
    return svgEl('0 0 24 24', [
      ['path', { d: 'M4.5 5v14' }],
      ['path', { d: 'M9.5 4.5v15' }],
      ['path', { d: 'M14.5 5.2 19.5 6.5v12.8l-5-1.3z' }],
    ], { fill: 'none', stroke: 'currentColor', strokeWidth: '1.9', strokeLinecap: 'round', strokeLinejoin: 'round' });
  }
  function icSearch() {
    return svgEl('0 0 24 24', [
      ['circle', { cx: '10.8', cy: '10.8', r: '6.8' }],
      ['path', { d: 'm19.8 19.8-3.9-3.9' }],
    ], { fill: 'none', stroke: 'currentColor', strokeWidth: '2', strokeLinecap: 'round' });
  }
  function icShuf() {
    return svgEl('0 0 24 24', [
      ['path', { d: 'M16.5 4h3.5v3.5M4 17h3.2c1.2 0 2.3-.6 3-1.6l3.6-5.2c.7-1 1.8-1.6 3-1.6H20' }],
      ['path', { d: 'M16.5 20H20v-3.5M4 7h3.2c1.2 0 2.3.6 3 1.6l.8 1.2M14.2 14.5l.6.9c.7 1 1.8 1.6 3 1.6H20' }],
    ], { fill: 'none', stroke: 'currentColor', strokeWidth: '1.9', strokeLinecap: 'round', strokeLinejoin: 'round' });
  }
  function icPrev() {
    return svgEl('0 0 24 24', [
      ['rect', { x: '5', y: '5.5', width: '2.4', height: '13', rx: '1.1' }],
      ['path', { d: 'M9.2 12.7a.9.9 0 0 1 0-1.4l8.8-5.6a.9.9 0 0 1 1.4.75v11.1a.9.9 0 0 1-1.4.75z' }],
    ], { fill: 'currentColor' });
  }
  function icNext() {
    return svgEl('0 0 24 24', [
      ['rect', { x: '16.6', y: '5.5', width: '2.4', height: '13', rx: '1.1' }],
      ['path', { d: 'M14.8 12.7a.9.9 0 0 0 0-1.4L6 5.7a.9.9 0 0 0-1.4.75v11.1a.9.9 0 0 0 1.4.75z' }],
    ], { fill: 'currentColor' });
  }
  function icRep(one = false) {
    const paths = [
      ['path', { d: 'M17 3.8 20.2 7 17 10.2M4 11V9.2A2.2 2.2 0 0 1 6.2 7h13.5' }],
      ['path', { d: 'M7 20.2 3.8 17 7 13.8M20 13v1.8A2.2 2.2 0 0 1 17.8 17H4.3' }],
    ];
    if (one) paths.push(['path', { d: 'M12.2 9.5v5m-1.3-3.8 1.3-1.2' }]);
    return svgEl('0 0 24 24', paths, { fill: 'none', stroke: 'currentColor', strokeWidth: '1.9', strokeLinecap: 'round', strokeLinejoin: 'round' });
  }
  function icHeart(filled = false) {
    return svgEl('0 0 24 24', [
      ['path', { d: 'M12 2.55c.44 0 .84.25 1.03.65l2.22 4.68 5.14.72c.44.06.8.37.94.79s.02.88-.3 1.18l-3.75 3.62.9 5.12c.08.43-.1.87-.45 1.13s-.82.29-1.2.09L12 17.95l-4.53 2.58c-.38.2-.85.17-1.2-.09s-.53-.7-.45-1.13l.9-5.12-3.75-3.62a1.15 1.15 0 0 1-.3-1.18c.14-.42.5-.73.94-.79l5.14-.72 2.22-4.68c.19-.4.59-.65 1.03-.65z' }],
    ], {
      fill: filled ? 'currentColor' : 'none',
      stroke: 'currentColor',
      strokeWidth: '1.85',
      strokeLinejoin: 'round',
    });
  }
  function icGrip() {
    return svgEl('0 0 24 24', [
      ['path', { d: 'M5 8.5h14M5 12h14M5 15.5h14' }],
    ], { fill: 'none', stroke: 'currentColor', strokeWidth: '1.9', strokeLinecap: 'round' });
  }
  function icUpload() {
    return svgEl('0 0 24 24', [
      ['path', { d: 'M12 15.5V4.5M8.2 8.2 12 4.4l3.8 3.8M5 15.5v2.3A2.2 2.2 0 0 0 7.2 20h9.6a2.2 2.2 0 0 0 2.2-2.2v-2.3' }],
    ], { fill: 'none', stroke: 'currentColor', strokeWidth: '1.85', strokeLinecap: 'round', strokeLinejoin: 'round' });
  }
  function icPanel() {
    return svgEl('0 0 24 24', [
      ['rect', { x: '3.2', y: '4.2', width: '17.6', height: '15.6', rx: '3.2' }],
      ['path', { d: 'M15 4.5v15' }],
    ], { fill: 'none', stroke: 'currentColor', strokeWidth: '1.85', strokeLinecap: 'round' });
  }
  function icVol(muted = false) {
    if (muted) {
      return svgEl('0 0 24 24', [
        ['path', { d: 'M3.5 9.5v5h3.8l4.7 3.8V5.7L7.3 9.5z' }],
        ['path', { d: 'M16 9.5l4.5 5m0-5-4.5 5', stroke: 'currentColor', 'stroke-width': '1.9', 'stroke-linecap': 'round', fill: 'none' }],
      ], { fill: 'currentColor' });
    }
    return svgEl('0 0 24 24', [
      ['path', { d: 'M3.5 9.5v5h3.8l4.7 3.8V5.7L7.3 9.5z' }],
      ['path', { d: 'M15.4 8.8a4.5 4.5 0 0 1 0 6.4M18 6.4a7.8 7.8 0 0 1 0 11.2', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.85', 'stroke-linecap': 'round' }],
    ], { fill: 'currentColor' });
  }
  function icFullscreen(exit = false) {
    if (exit) {
      return svgEl('0 0 24 24', [
        ['path', { d: 'M9 4v3.2A1.8 1.8 0 0 1 7.2 9H4M20 9h-3.2A1.8 1.8 0 0 1 15 7.2V4M15 20v-3.2a1.8 1.8 0 0 1 1.8-1.8H20M4 15h3.2A1.8 1.8 0 0 1 9 16.8V20' }],
      ], { fill: 'none', stroke: 'currentColor', strokeWidth: '1.9', strokeLinecap: 'round', strokeLinejoin: 'round' });
    }
    return svgEl('0 0 24 24', [
      ['path', { d: 'M15 4h5v5M9 20H4v-5M20 4l-6.2 6.2M4 20l6.2-6.2' }],
    ], { fill: 'none', stroke: 'currentColor', strokeWidth: '1.9', strokeLinecap: 'round', strokeLinejoin: 'round' });
  }
  function icSettings() {
    return svgEl('0 0 24 24', [
      ['circle', { cx: '12', cy: '12', r: '3.1' }],
      ['path', { d: 'M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 0 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 0 1-4 0v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 0 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 0 1 0-4h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 0 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3h.1a1.7 1.7 0 0 0 1-1.5V3a2 2 0 0 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 0 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8v.1a1.7 1.7 0 0 0 1.5 1H21a2 2 0 0 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z' }],
    ], { fill: 'none', stroke: 'currentColor', strokeWidth: '1.8', strokeLinecap: 'round', strokeLinejoin: 'round' });
  }
  function icQueue() {
    return svgEl('0 0 24 24', [
      ['path', { d: 'M4 5.2l5.2 2.9L4 11z', fill: 'currentColor', stroke: 'none' }],
      ['path', { d: 'M12 8.1h8M4 13.6h16M4 18.8h16', fill: 'none', stroke: 'currentColor', strokeWidth: '1.9', strokeLinecap: 'round' }],
    ]);
  }
  function icEq() {
    return svgEl('0 0 24 24', [
      ['path', { d: 'M5 20v-6M5 10V4M12 20v-8M12 8V4M19 20v-4M19 12V4' }],
      ['circle', { cx: '5', cy: '12', r: '1.8' }],
      ['circle', { cx: '12', cy: '10', r: '1.8' }],
      ['circle', { cx: '19', cy: '14', r: '1.8' }],
    ], { fill: 'none', stroke: 'currentColor', strokeWidth: '1.85', strokeLinecap: 'round' });
  }
  function icDevice() {
    return svgEl('0 0 24 24', [
      ['rect', { x: '3', y: '4.5', width: '18', height: '12', rx: '2.2' }],
      ['path', { d: 'M8 20h8M12 16.5V20' }],
    ], { fill: 'none', stroke: 'currentColor', strokeWidth: '1.85', strokeLinecap: 'round', strokeLinejoin: 'round' });
  }
  function icPlus() {
    return svgEl('0 0 24 24', [['path', { d: 'M12 5v14M5 12h14' }]], {
      fill: 'none', stroke: 'currentColor', strokeWidth: '2.1', strokeLinecap: 'round',
    });
  }
  function icBack() {
    return svgEl('0 0 24 24', [['path', { d: 'M15 18l-6-6 6-6' }]], {
      fill: 'none', stroke: 'currentColor', strokeWidth: '2.1', strokeLinecap: 'round', strokeLinejoin: 'round',
    });
  }
  function icLyrics() {
    return svgEl('0 0 24 24', [
      ['rect', { x: '3.4', y: '3.8', width: '17.2', height: '13.6', rx: '3.6' }],
      ['path', { d: 'M7.4 17.4v2.8a.65.65 0 0 0 1.05.5l4.15-3.3' }],
      ['path', { d: 'M7.6 8.8h8.8M7.6 12.4h6' }],
    ], { fill: 'none', stroke: 'currentColor', strokeWidth: '1.85', strokeLinecap: 'round', strokeLinejoin: 'round' });
  }
  function icLayoutMorph() {
    return svgEl('0 0 24 24', [
      ['rect', { x: '3.5', y: '4.5', width: '17', height: '15', rx: '3' }],
      ['path', { d: 'M10.5 4.8v14.4' }],
    ], { fill: 'none', stroke: 'currentColor', strokeWidth: '1.85', strokeLinecap: 'round' });
  }
  function icClose() {
    return svgEl('0 0 24 24', [['path', { d: 'M6 6l12 12M18 6L6 18' }]], {
      fill: 'none', stroke: 'currentColor', strokeWidth: '2', strokeLinecap: 'round',
    });
  }
  function icVideo() {
    return svgEl('0 0 24 24', [
      ['rect', { x: '3', y: '5.5', width: '13', height: '13', rx: '2.5' }],
      ['path', { d: 'm16 10 5-3v10l-5-3z' }],
    ], { fill: 'none', stroke: 'currentColor', strokeWidth: '1.85', strokeLinecap: 'round', strokeLinejoin: 'round' });
  }
  function icQueuePlus() {
    return svgEl('0 0 24 24', [
      ['path', { d: 'M6 4v5M3.5 6.5h5M11.5 6.5H20M4 12.5h16M4 18.2h16' }],
    ], { fill: 'none', stroke: 'currentColor', strokeWidth: '1.9', strokeLinecap: 'round' });
  }
  function icTimer() {
    return svgEl('0 0 24 24', [
      ['circle', { cx: '12', cy: '13', r: '7.2' }],
      ['path', { d: 'M12 13V9.3M9.5 3.2h5M17.5 6.5l1.6-1.6' }],
    ], { fill: 'none', stroke: 'currentColor', strokeWidth: '1.85', strokeLinecap: 'round', strokeLinejoin: 'round' });
  }
  function icShare() {
    return svgEl('0 0 24 24', [
      ['path', { d: 'M12 15V4.5M8.2 8.2 12 4.4l3.8 3.8M5 13.5v4.3A2.2 2.2 0 0 0 7.2 20h9.6a2.2 2.2 0 0 0 2.2-2.2v-4.3' }],
    ], { fill: 'none', stroke: 'currentColor', strokeWidth: '1.85', strokeLinecap: 'round', strokeLinejoin: 'round' });
  }
  function icEdit() {
    return svgEl('0 0 24 24', [
      ['path', { d: 'M16.5 3.8a2.1 2.1 0 0 1 3 3L7.6 18.7 3.5 20l1.3-4.1z' }],
    ], { fill: 'none', stroke: 'currentColor', strokeWidth: '1.85', strokeLinecap: 'round', strokeLinejoin: 'round' });
  }
  function icBackspaceDel() {
    return svgEl('0 0 24 24', [
      ['path', { d: 'M9 5.5h10.2a1.8 1.8 0 0 1 1.8 1.8v9.4a1.8 1.8 0 0 1-1.8 1.8H9L3.5 12z' }],
      ['path', { d: 'M12.5 9.5l5 5M17.5 9.5l-5 5' }],
    ], { fill: 'none', stroke: 'currentColor', strokeWidth: '1.7', strokeLinecap: 'round', strokeLinejoin: 'round' });
  }
  function icDownloadCircle() {
    return svgEl('0 0 24 24', [
      ['circle', { cx: '12', cy: '12', r: '8.5' }],
      ['path', { d: 'M12 8.2v6.6M9.2 12.2 12 15l2.8-2.8' }],
    ], { fill: 'none', stroke: 'currentColor', strokeWidth: '1.8', strokeLinecap: 'round', strokeLinejoin: 'round' });
  }
  function icPlaylistPlus() {
    return svgEl('0 0 24 24', [
      ['path', { d: 'M4 6h11M4 11h7M4 16h7M17.5 10.5v7M14 14h7' }],
    ], { fill: 'none', stroke: 'currentColor', strokeWidth: '1.9', strokeLinecap: 'round' });
  }
  function icFolder() {
    return svgEl('0 0 24 24', [
      ['path', { d: 'M3.5 6.5A2 2 0 0 1 5.5 4.5h4.2l2 2.2h6.8a2 2 0 0 1 2 2v8.8a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z' }],
    ], { fill: 'none', stroke: 'currentColor', strokeWidth: '1.85', strokeLinecap: 'round', strokeLinejoin: 'round' });
  }
  function icPin(filled = false) {
    return svgEl('0 0 24 24', [
      ['path', { d: 'M14.8 4.2 19.8 9.2 17.7 11.3 16.5 10.5 13 14l.6 2.8-1.4 1.4-3.7-3.7-4 4-.9-.9 4-4-3.7-3.7 1.4-1.4 2.8.6 3.5-3.5-.8-1.2z' }],
    ], {
      fill: filled ? 'currentColor' : 'none',
      stroke: 'currentColor',
      strokeWidth: '1.7',
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
    });
  }
  function icChevronRight() {
    return svgEl('0 0 24 24', [['path', { d: 'M9 6.5l6.5 5.5L9 17.5z' }]], { fill: 'currentColor' });
  }
  function icCheck() {
    return svgEl('0 0 24 24', [['path', { d: 'M5 12.5l4.6 4.6L19 7.5' }]], {
      fill: 'none', stroke: 'currentColor', strokeWidth: '2.2', strokeLinecap: 'round', strokeLinejoin: 'round',
    });
  }
  function icLikedBadge() {
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    const defs = document.createElementNS(SVG_NS, 'defs');
    const grad = document.createElementNS(SVG_NS, 'linearGradient');
    grad.setAttribute('id', 'tw-liked-grad');
    grad.setAttribute('x1', '0%');
    grad.setAttribute('y1', '0%');
    grad.setAttribute('x2', '100%');
    grad.setAttribute('y2', '100%');
    const s1 = document.createElementNS(SVG_NS, 'stop');
    s1.setAttribute('offset', '0%');
    s1.setAttribute('stop-color', '#4c26f5');
    const s2 = document.createElementNS(SVG_NS, 'stop');
    s2.setAttribute('offset', '100%');
    s2.setAttribute('stop-color', '#b9d8d3');
    grad.appendChild(s1);
    grad.appendChild(s2);
    defs.appendChild(grad);
    svg.appendChild(defs);
    const rect = document.createElementNS(SVG_NS, 'rect');
    rect.setAttribute('x', '2');
    rect.setAttribute('y', '2');
    rect.setAttribute('width', '20');
    rect.setAttribute('height', '20');
    rect.setAttribute('rx', '4');
    rect.setAttribute('fill', 'url(#tw-liked-grad)');
    svg.appendChild(rect);
    const path = document.createElementNS(SVG_NS, 'path');
    path.setAttribute('d', 'M12 5.4l1.85 3.9 4.25.6-3.1 3 .75 4.25L12 15.1l-3.75 2.05.75-4.25-3.1-3 4.25-.6z');
    path.setAttribute('fill', '#ffffff');
    svg.appendChild(path);
    return svg;
  }

  function buildStyles() {
    return `
      :root {
        --tw-bg: #e1e4ec;
        --tw-panel: #f2f4f8;
        --tw-text: #16161b;
        --tw-mute: #5a5e6b;
        --tw-line: rgba(0,0,0,.09);
        --tw-hover: rgba(0,0,0,.06);
        --tw-accent: #d62849;
        --tw-bar: rgba(242,244,248,.9);
        --tw-track: rgba(0,0,0,.15);
        --tw-c1: #7d3c4e;
        --tw-c2: #3a4f66;
        --tw-c3: #5b4d78;
        --tw-ease: cubic-bezier(.22,1,.36,1);
        --tw-spring: cubic-bezier(.34,1.35,.64,1);
      }
      :root[data-theme="dark"],
      #tw-shell[data-theme="dark"] {
        --tw-bg: #0b0b0d;
        --tw-panel: #151519;
        --tw-text: #f5f5f7;
        --tw-mute: #9a9aa6;
        --tw-line: rgba(255,255,255,.08);
        --tw-hover: rgba(255,255,255,.065);
        --tw-accent: #e03e5c;
        --tw-bar: rgba(26,26,32,.78);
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
        font: 500 14px/1.4 "SpotifyMixUI", "SF Pro Display", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        overflow: hidden;
        user-select: none;
      }
      #tw-shell[data-rm="1"] *, #tw-fs[data-rm="1"] *, #tw-ctx-root[data-anim="none"] *,
      #tw-shell[data-anim="none"] *, #tw-fs[data-anim="none"] * {
        transition: none !important;
        animation: none !important;
      }
      #tw-shell[data-anim="minimum"] *, #tw-fs[data-anim="minimum"] *, #tw-ctx-root[data-anim="minimum"] * {
        transition-duration: .12s !important;
        transition-timing-function: ease-out !important;
        animation-duration: .12s !important;
      }
      #tw-shell[data-anim="minimum"] .tw-card:hover,
      #tw-shell[data-anim="minimum"] button:active,
      #tw-shell[data-anim="minimum"] .tw-ln.on {
        transform: none !important;
      }
      @keyframes twMorphIn {
        from { opacity: 0; transform: translateY(10px) scale(.988); }
        to { opacity: 1; transform: translateY(0) scale(1); }
      }
      #tw-shell:not([data-anim="none"]) #tw-main-body > * {
        animation: twMorphIn .32s var(--tw-ease);
      }
      #tw-shell[data-hidden="1"],
      #tw-shell.fs-behind {
        display: none !important;
      }
      #tw-shell *, #tw-shell *::before, #tw-shell *::after,
      #tw-fs *, #tw-fs *::before, #tw-fs *::after,
      #tw-norm-qdrawer, #tw-norm-qdrawer * {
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
        transition: transform .28s var(--tw-spring), color .2s, background .2s, opacity .2s;
      }
      #tw-shell button:active { transform: scale(.93); }
      #tw-shell svg { display: block; }

      #tw-shell .tw-app {
        display: grid;
        grid-template-columns: var(--tw-left-w, 276px) minmax(0,1fr) var(--tw-right-w, 344px);
        grid-template-rows: minmax(0,1fr) 82px;
        gap: 8px;
        padding: 8px;
        height: 100%;
        width: 100%;
        transition: grid-template-columns .36s var(--tw-ease);
      }
      #tw-shell .tw-app.resizing { transition: none !important; }
      #tw-shell .tw-app.noright {
        grid-template-columns: var(--tw-left-w, 276px) minmax(0,1fr);
      }
      #tw-shell .tw-app.left-col {
        grid-template-columns: 74px minmax(0,1fr) var(--tw-right-w, 344px);
      }
      #tw-shell .tw-app.left-col.noright {
        grid-template-columns: 74px minmax(0,1fr);
      }
      #tw-shell .tw-resizer {
        position: absolute;
        top: 12px;
        bottom: 12px;
        width: 6px;
        cursor: col-resize;
        z-index: 20;
        border-radius: 3px;
        transition: background .15s;
      }
      #tw-shell .tw-resizer:hover, #tw-shell .tw-resizer.on { background: rgba(255,255,255,.22); }
      #tw-shell .tw-resizer-l { right: 0; }
      #tw-shell .tw-resizer-r { left: 0; }
      #tw-shell .tw-app.left-col .tw-resizer-l { display: none; }
      #tw-shell .tw-app.noright .tw-right {
        display: none;
      }
      #tw-shell .tw-lib,
      #tw-shell .tw-main,
      #tw-shell .tw-right {
        background: var(--tw-panel);
        border-radius: 18px;
        border: 1px solid var(--tw-line);
        min-height: 0;
        overflow: auto;
        overscroll-behavior: contain;
        position: relative;
        scrollbar-width: thin;
        transition: background .28s var(--tw-ease), border-color .28s var(--tw-ease);
      }
      #tw-shell .tw-lib {
        display: flex;
        flex-direction: column;
        overflow: hidden;
      }
      #tw-shell .tw-lyr-card {
        flex: 1 1 auto;
        min-height: 150px;
        max-height: 360px;
        border-radius: 14px;
        border: 1px solid var(--tw-line);
        background: var(--tw-hover);
        display: flex;
        flex-direction: column;
        overflow: hidden;
        cursor: pointer;
        position: relative;
      }
      #tw-shell .tw-lyr-card-hd {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 8px 12px 2px;
        font-size: 11px;
        font-weight: 800;
        letter-spacing: .04em;
        text-transform: uppercase;
        color: var(--tw-mute);
        flex: none;
      }
      #tw-shell[data-theme="light"] .tw-card,
      #tw-shell[data-theme="light"] .tw-shortcut {
        background: rgba(0,0,0,.04);
        border: 1px solid rgba(0,0,0,.06);
      }
      #tw-shell[data-theme="light"] .tw-search {
        background: rgba(0,0,0,.06);
      }

      /* Artwork tiles matching Tidewater */
      #tw-shell .tw-art,
      #tw-fs .tw-art,
      #tw-norm-qdrawer .tw-art {
        border-radius: 10px;
        background: linear-gradient(140deg, var(--c1, var(--tw-c1, #262630)), var(--c2, var(--tw-c2, #181820)) 55%, var(--c3, var(--tw-c3, #e03e5c)));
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

      /* Left sidebar + Collapsible Rail (Image 2) */
      #tw-shell .tw-lib {
        padding: 14px 10px;
        display: flex;
        flex-direction: column;
        gap: 4px;
        transition: padding .28s var(--tw-ease);
      }
      #tw-shell .tw-app.left-col .tw-lib {
        padding: 14px 8px;
        align-items: center;
      }
      #tw-shell .tw-app.left-col .tw-brand-name,
      #tw-shell .tw-app.left-col .tw-nav-lbl,
      #tw-shell .tw-app.left-col .tw-lh-lbl,
      #tw-shell .tw-app.left-col .tw-lib-pills,
      #tw-shell .tw-app.left-col .tw-pl-meta {
        display: none;
      }
      #tw-shell .tw-app.left-col .tw-brand {
        flex-direction: column;
        gap: 10px;
        padding: 0 0 8px;
      }
      #tw-shell .tw-app.left-col .tw-nav {
        width: 48px;
        height: 44px;
        padding: 0;
        justify-content: center;
      }
      #tw-shell .tw-app.left-col .tw-lh {
        flex-direction: column;
        gap: 10px;
        padding: 10px 0 8px;
      }
      #tw-shell .tw-pli {
        display: flex !important;
        align-items: center;
        justify-content: flex-start !important;
        text-align: left !important;
        gap: 10px;
        width: 100%;
        padding: 6px 10px;
        border-radius: 10px;
      }
      #tw-shell .tw-pli .tw-art { width: 40px; height: 40px; border-radius: 8px; flex: none; }
      #tw-shell .tw-pli .tw-pl-meta { min-width: 0; flex: 1; }
      #tw-shell .tw-pli .tw-pl-meta b { display: block; font-size: 13.5px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      #tw-shell .tw-pli .tw-pl-meta small { display: block; font-size: 11.5px; color: var(--tw-mute); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      #tw-shell .tw-app.left-col .tw-pli {
        padding: 4px;
        width: 54px;
        justify-content: center !important;
      }
      #tw-shell .tw-app.left-col .tw-pli .tw-art {
        width: 46px;
        height: 46px;
        border-radius: 10px;
      }
      #tw-shell .tw-app.left-col #tw-add-pl {
        width: 42px !important;
        height: 42px !important;
        border-radius: 50%;
        background: var(--tw-hover);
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
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 6px 12px;
        border-radius: 99px;
        background: var(--tw-hover);
        font-size: 12px;
        font-weight: 700;
        color: var(--tw-text);
        white-space: nowrap;
      }
      #tw-shell .tw-chip-badge svg { width: 14px; height: 14px; flex: none; }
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
        border-radius: 12px;
        cursor: pointer;
        transition: background .18s var(--tw-ease), transform .24s var(--tw-spring);
      }
      #tw-shell .tw-row:hover { background: var(--tw-hover); transform: translateX(2px); }
      #tw-shell .tw-row.on { background: var(--tw-hover); }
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
        border-radius: 16px;
        background: var(--tw-hover);
        border: 1px solid var(--tw-line);
        gap: 10px;
        transition: background .2s var(--tw-ease), transform .32s var(--tw-spring), box-shadow .24s var(--tw-ease);
      }
      #tw-shell .tw-card:hover { background: var(--tw-track); transform: translateY(-3px) scale(1.015); box-shadow: 0 14px 28px rgba(0,0,0,.22); }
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
        min-height: 0;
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
      #tw-shell .tw-rh-acts button.on { color: var(--tw-accent); background: var(--tw-hover); }
      #tw-shell .tw-rh-acts svg { width: 16px; height: 16px; }
      #tw-shell .tw-r-stage {
        position: relative;
        width: min(100%, 34vh);
        aspect-ratio: 1;
        margin: 0 auto;
        border-radius: 16px;
        overflow: hidden;
        flex: none;
        box-shadow: 0 24px 50px -12px rgba(0,0,0,.45);
        transition: transform .7s var(--tw-spring), box-shadow .7s var(--tw-ease), width .45s var(--tw-ease), max-height .45s var(--tw-ease), aspect-ratio .45s var(--tw-ease), border-radius .45s var(--tw-ease);
      }
      #tw-shell .tw-right.has-video .tw-r-stage {
        width: 100%;
        max-height: 44vh;
        aspect-ratio: 4 / 5;
        border-radius: 18px 18px 0 0;
        box-shadow: none;
        -webkit-mask-image: linear-gradient(180deg, transparent 0%, #000 6%, #000 56%, transparent 100%);
        mask-image: linear-gradient(180deg, transparent 0%, #000 6%, #000 56%, transparent 100%);
      }
      #tw-shell .tw-rart {
        width: 100%;
        height: 100%;
        margin: 0;
        border-radius: inherit;
        transition: opacity .5s var(--tw-ease);
      }
      #tw-shell .tw-r-stage video {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        object-fit: cover;
        z-index: 2;
        opacity: 0;
        pointer-events: none;
        transition: opacity .52s var(--tw-ease);
      }
      #tw-shell .tw-right.has-video .tw-r-stage video.has-vid { opacity: 1; }
      #tw-shell .tw-right.has-video .tw-rart { opacity: .22; }
      #tw-shell .tw-right.paused .tw-r-stage {
        transform: scale(.92);
        box-shadow: 0 8px 20px -10px rgba(0,0,0,.4);
      }
      #tw-shell .tw-rt { display: flex; align-items: center; gap: 10px; position: relative; z-index: 3; transition: margin-top .45s var(--tw-ease); }
      #tw-shell .tw-right.has-video .tw-rt { margin-top: -32px; padding-top: 8px; }
      #tw-shell[data-theme="dark"] .tw-right.has-video .tw-rt b,
      #tw-shell[data-theme="dark"] .tw-right.has-video .tw-rt small {
        text-shadow: 0 2px 14px rgba(0,0,0,.8);
      }
      #tw-shell .tw-right.has-video .tw-lyr {
        margin-top: -8px;
        -webkit-mask-image: linear-gradient(transparent, #000 24%, #000 82%, transparent);
        mask-image: linear-gradient(transparent, #000 24%, #000 82%, transparent);
      }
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
        min-height: 110px;
        overflow-y: auto;
        overscroll-behavior: contain;
        scrollbar-width: none;
        border-radius: 14px;
        color: #fff;
        padding: 36px 14px;
        background: transparent;
        -webkit-mask-image: linear-gradient(transparent,#000 18%,#000 82%,transparent);
        mask-image: linear-gradient(transparent,#000 18%,#000 82%,transparent);
        text-align: left;
      }
      #tw-shell[data-theme="light"] .tw-lyr { color: #16161b; }
      #tw-shell[data-theme="light"] .tw-lyr-empty { color: var(--tw-mute); }
      .tw-lyr::-webkit-scrollbar { display: none; }
      .tw-ln {
        display: block !important;
        width: 100%;
        text-align: left !important;
        white-space: normal;
        font-size: 18px;
        font-weight: 800;
        line-height: 1.28;
        letter-spacing: -.015em;
        padding: 7px 0;
        opacity: .36;
        transform-origin: left center !important;
        transition: opacity .26s var(--tw-ease), transform .32s var(--tw-spring);
        cursor: pointer;
        color: #fff;
        background: none;
        border: 0;
      }
      .tw-ln.plain { opacity: .82; }
      #tw-shell[data-theme="light"] .tw-ln { color: #16161b; opacity: .45; }
      .tw-ln.on {
        opacity: 1;
        transform: scale(1.03);
        will-change: opacity, transform;
        text-shadow: 0 0 18px rgba(255,255,255,.36), 0 0 6px rgba(255,255,255,.22);
      }
      #tw-shell[data-theme="light"] .tw-ln.on { color: #0b0b0f; opacity: 1; text-shadow: none; }
      .tw-ln .tw-w { opacity: .48; transition: opacity .16s linear; }
      .tw-ln.on .tw-w.on, .tw-ln.plain .tw-w { opacity: 1; }
      .tw-ln.on .tw-w.on { text-shadow: 0 0 20px rgba(255,255,255,.65), 0 0 8px rgba(255,255,255,.35); }
      #tw-shell[data-theme="light"] .tw-ln.on .tw-w.on { text-shadow: none; }
      /* Shared In-Place Queue View (#tw-shell, #tw-fs-qdrawer, #tw-norm-qdrawer — Image 6 + Android features) */
      #tw-shell .tw-np-pane { display: flex; flex-direction: column; gap: 14px; height: 100%; min-height: 0; overflow: hidden; }
      #tw-shell .tw-rq-wrap,
      #tw-fs .tw-rq-wrap,
      #tw-norm-qdrawer .tw-rq-wrap { display: none; flex-direction: column; height: 100%; min-height: 0; overflow: hidden; }
      #tw-shell .tw-right[data-mode="queue"] .tw-np-pane { display: none !important; }
      #tw-shell .tw-right[data-mode="queue"] .tw-rq-wrap { flex: 1 1 auto; min-height: 0; overflow: hidden; }
      #tw-shell .tw-right[data-mode="queue"] .tw-rq-wrap,
      #tw-fs .tw-fs-qdrawer,
      #tw-norm-qdrawer { display: flex; }
      #tw-shell .tw-rq-head,
      #tw-fs .tw-rq-head,
      #tw-norm-qdrawer .tw-rq-head { display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid rgba(255,255,255,.1); padding-bottom: 10px; margin-bottom: 10px; flex: none; }
      #tw-shell .tw-rq-tabs,
      #tw-fs .tw-rq-tabs,
      #tw-norm-qdrawer .tw-rq-tabs { display: flex; gap: 18px; }
      #tw-shell .tw-rq-tab,
      #tw-fs .tw-rq-tab,
      #tw-norm-qdrawer .tw-rq-tab { font-size: 14px; font-weight: 700; color: rgba(255,255,255,.6); padding-bottom: 6px; position: relative; background: none; border: 0; cursor: pointer; }
      #tw-shell .tw-rq-tab.on,
      #tw-fs .tw-rq-tab.on,
      #tw-norm-qdrawer .tw-rq-tab.on { color: #fff; }
      #tw-shell[data-theme="light"] .tw-rq-tab { color: var(--tw-mute); }
      #tw-shell[data-theme="light"] .tw-rq-tab.on { color: var(--tw-text); }
      #tw-shell .tw-rq-tab.on::after,
      #tw-fs .tw-rq-tab.on::after,
      #tw-norm-qdrawer .tw-rq-tab.on::after { content: ""; position: absolute; left: 0; right: 0; bottom: -1px; height: 2px; border-radius: 2px; background: var(--tw-accent, #e03e5c); }
      #tw-shell .tw-rq-list,
      #tw-fs .tw-rq-list,
      #tw-norm-qdrawer .tw-rq-list { flex: 1 1 auto; min-height: 0; overflow-y: auto !important; overflow-x: hidden; scrollbar-width: thin; display: flex; flex-direction: column; gap: 4px; padding-right: 4px; }
      #tw-shell .tw-rq-lbl,
      #tw-fs .tw-rq-lbl,
      #tw-norm-qdrawer .tw-rq-lbl { font-size: 12px; font-weight: 800; color: var(--tw-mute, #9a9aa6); letter-spacing: .02em; margin: 10px 0 6px; text-align: left; }
      #tw-shell .tw-rq-item,
      #tw-fs .tw-rq-item,
      #tw-norm-qdrawer .tw-rq-item {
        display: flex !important;
        align-items: center;
        justify-content: flex-start !important;
        gap: 10px;
        padding: 7px 8px;
        border-radius: 12px;
        text-align: left !important;
        width: 100%;
        background: transparent;
        border: 0;
        cursor: pointer;
        color: inherit;
        flex: none;
        transition: background .16s ease, transform .24s var(--tw-spring), opacity .16s ease, box-shadow .18s ease;
      }
      #tw-shell .tw-rq-item.dragging,
      #tw-fs .tw-rq-item.dragging,
      #tw-norm-qdrawer .tw-rq-item.dragging {
        opacity: .94;
        background: rgba(255,255,255,.16);
        box-shadow: 0 14px 32px rgba(0,0,0,.48);
        z-index: 8;
        position: relative;
        transition: none !important;
      }
      #tw-shell .tw-rq-item.drop-above,
      #tw-fs .tw-rq-item.drop-above,
      #tw-norm-qdrawer .tw-rq-item.drop-above {
        box-shadow: inset 0 2px 0 var(--tw-accent, #e03e5c);
      }
      #tw-shell .tw-rq-item.drop-below,
      #tw-fs .tw-rq-item.drop-below,
      #tw-norm-qdrawer .tw-rq-item.drop-below {
        box-shadow: inset 0 -2px 0 var(--tw-accent, #e03e5c);
      }
      #tw-shell .tw-rq-item.drop-now-above,
      #tw-fs .tw-rq-item.drop-now-above,
      #tw-norm-qdrawer .tw-rq-item.drop-now-above {
        box-shadow: inset 0 3px 0 #1ed760, 0 0 18px rgba(30,215,96,.28);
        background: rgba(30,215,96,.12);
      }
      #tw-shell[data-anim="none"] .tw-rq-item,
      #tw-fs[data-anim="none"] .tw-rq-item {
        transition: none !important;
      }
      #tw-shell .tw-rq-item.drop-below,
      #tw-fs .tw-rq-item.drop-below {
        box-shadow: inset 0 -2px 0 var(--tw-accent, #e03e5c);
      }
      .tw-rq-grip {
        width: 24px;
        height: 28px;
        flex: none;
        display: inline-grid;
        place-items: center;
        color: rgba(255,255,255,.45);
        cursor: grab;
        border-radius: 6px;
        touch-action: none;
      }
      .tw-rq-grip:hover { color: rgba(255,255,255,.88); background: rgba(255,255,255,.08); }
      .tw-rq-grip:active { cursor: grabbing; }
      .tw-rq-grip svg { width: 15px; height: 15px; }
      #tw-shell[data-theme="light"] .tw-rq-grip { color: rgba(0,0,0,.42); }
      #tw-shell[data-theme="light"] .tw-rq-grip:hover { color: rgba(0,0,0,.85); background: rgba(0,0,0,.07); }
      #tw-shell .tw-rq-item:hover,
      #tw-fs .tw-rq-item:hover,
      #tw-norm-qdrawer .tw-rq-item:hover { background: rgba(255,255,255,.07); }
      #tw-shell .tw-rq-item .tw-art,
      #tw-fs .tw-rq-item .tw-art,
      #tw-norm-qdrawer .tw-rq-item .tw-art { width: 42px !important; height: 42px !important; border-radius: 7px !important; flex: none; overflow: hidden; }
      #tw-fs .tw-rq-item .tw-art img,
      #tw-norm-qdrawer .tw-rq-item .tw-art img { width: 100%; height: 100%; object-fit: cover; display: block; }
      #tw-shell .tw-rq-item > div,
      #tw-fs .tw-rq-item > div,
      #tw-norm-qdrawer .tw-rq-item > div { min-width: 0; flex: 1; text-align: left; }
      #tw-shell .tw-rq-item b,
      #tw-fs .tw-rq-item b,
      #tw-norm-qdrawer .tw-rq-item b { display: block; font-size: 13.5px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; color: inherit; }
      #tw-shell .tw-rq-item.now b,
      #tw-fs .tw-rq-item.now b,
      #tw-norm-qdrawer .tw-rq-item.now b { color: #e03e5c; }
      #tw-shell .tw-rq-item small,
      #tw-fs .tw-rq-item small,
      #tw-norm-qdrawer .tw-rq-item small { display: block; font-size: 12px; color: rgba(255,255,255,.65); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      #tw-shell .tw-rq-item .tw-rq-rm,
      #tw-fs .tw-rq-item .tw-rq-rm,
      #tw-norm-qdrawer .tw-rq-item .tw-rq-rm { width: 24px; height: 24px; border-radius: 50%; color: rgba(255,255,255,.55); flex: none; display: inline-grid; place-items: center; }
      #tw-shell .tw-rq-item .tw-rq-rm:hover,
      #tw-fs .tw-rq-item .tw-rq-rm:hover { background: rgba(255,255,255,.14); color: #fff; }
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

      /* Fullscreen Lyrics Player (Images 3, 4, 5 — Video/Cover Split & Compact Top+Hover) */
      #tw-fs {
        position: fixed;
        inset: 0;
        z-index: 2147482900;
        background: #0b0b0e;
        color: #fff;
        display: none;
        flex-direction: column;
        overflow: hidden;
        padding: 20px 34px 24px;
        font-family: "SpotifyMixUI", "SF Pro Display", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      }
      #tw-fs.on { display: flex; animation: twFsIn .28s var(--tw-ease); }
      @keyframes twFsIn { from { opacity: 0; } to { opacity: 1; } }
      #tw-fs-bg {
        position: absolute;
        inset: 0;
        background-size: cover;
        background-position: center;
        filter: blur(28px) saturate(1.75) brightness(0.46);
        transform: scale(1.16);
        pointer-events: none;
        z-index: 0;
        contain: strict;
        transition: background-image .5s ease;
      }
      #tw-fs-amb-cvs {
        position: fixed;
        inset: 0;
        width: 100vw;
        height: 100vh;
        filter: saturate(2.1) brightness(0.56);
        pointer-events: none;
        z-index: 0;
        opacity: 0;
        transition: opacity .55s var(--tw-ease);
      }
      #tw-fs.has-video #tw-fs-amb-cvs.on { opacity: .94; }
      #tw-fs-bg::after {
        content: "";
        position: absolute;
        inset: 0;
        background: radial-gradient(circle at 22% 28%, rgba(255,255,255,.05), transparent 55%), linear-gradient(180deg, rgba(8,8,12,.22), rgba(8,8,12,.76));
      }
      #tw-fs .tw-fs-top, #tw-fs .tw-fs-grid { position: relative; z-index: 1; }
      #tw-fs .tw-fs-pillbar, #tw-fs .tw-fs-top, #tw-fs .tw-fs-dock, #tw-fs .tw-fs-ctl {
        transition: opacity .45s var(--tw-ease), transform .35s var(--tw-ease);
      }
      #tw-fs.fs-idle .tw-fs-top,
      #tw-fs.fs-idle .tw-fs-dock,
      #tw-fs.fs-idle .tw-fs-ctl,
      #tw-fs.fs-idle .tw-fs-hover-ctl {
        opacity: 0 !important;
        pointer-events: none !important;
      }
      #tw-fs.fs-idle { cursor: none; }
      #tw-fs .tw-fs-pillbar {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 6px 10px;
        border-radius: 99px;
        background: rgba(20,20,26,.68);
        border: 1px solid rgba(255,255,255,.16);
      }
      #tw-fs .tw-fs-src-pill {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 6px 12px;
        border-radius: 99px;
        font-size: 11.5px;
        font-weight: 700;
        letter-spacing: .04em;
        color: rgba(255,255,255,.86);
        background: rgba(20,20,26,.62);
        border: 1px solid rgba(255,255,255,.16);
        cursor: pointer;
        transition: background .18s, color .18s;
      }
      #tw-fs .tw-fs-src-pill:hover { background: rgba(255,255,255,.18); color: #fff; }
      #tw-fs .tw-fs-pillbar button { width: 30px; height: 30px; border-radius: 50%; color: rgba(255,255,255,.88); transition: background .18s, color .18s, opacity .18s, transform .2s var(--tw-spring); }
      #tw-fs .tw-fs-pillbar button:hover:not(.unavail) { background: rgba(255,255,255,.18); color: #fff; }
      #tw-fs .tw-fs-pillbar button.on { background: rgba(255,255,255,.92); color: #111; }
      #tw-fs .tw-fs-pillbar button.unavail,
      #tw-shell .tw-rh-acts button.unavail {
        opacity: .28 !important;
        cursor: not-allowed !important;
        background: none !important;
        color: var(--tw-mute) !important;
      }
      #tw-fs .tw-fs-pillbar button.unavail {
        color: rgba(255,255,255,.5) !important;
      }
      #tw-fs .tw-fs-pillbar button svg { width: 16px; height: 16px; }
      #tw-fs .tw-fs-top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; }
      #tw-fs .tw-fs-grid {
        flex: 1;
        min-height: 0;
        display: grid;
        grid-template-columns: minmax(320px, 46%) minmax(340px, 1fr);
        align-items: center;
        gap: 42px;
        max-width: 1340px;
        width: 100%;
        margin: 0 auto;
      }
      #tw-fs[data-layout="right"] .tw-fs-grid { grid-template-columns: minmax(340px, 1fr) minmax(320px, 46%); }
      #tw-fs[data-layout="right"] .tw-fs-left { order: 2; }
      #tw-fs[data-layout="right"] .tw-fs-lyr-wrap { order: 1; }
      #tw-fs .tw-fs-left {
        display: flex;
        flex-direction: column;
        justify-content: flex-end;
        height: min(78vh, 660px);
        position: relative;
        border-radius: 22px;
        overflow: hidden;
      }
      #tw-fs .tw-fs-stage {
        position: relative;
        flex: 1;
        min-height: 0;
        border-radius: 20px;
        overflow: hidden;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: -webkit-mask-image .45s ease, mask-image .45s ease;
      }
      #tw-fs .tw-fs-stage .tw-art,
      #tw-fs .tw-fs-stage video {
        width: 100%;
        height: 100%;
        object-fit: cover;
        border-radius: 20px;
        transition: transform .5s var(--tw-ease), opacity .52s var(--tw-ease), filter .4s ease;
      }
      #tw-fs .tw-fs-stage video {
        position: absolute;
        inset: 0;
        z-index: 1;
        display: block;
        opacity: 0;
        pointer-events: none;
      }
      #tw-fs.has-video .tw-fs-stage video.has-vid {
        opacity: 1;
        -webkit-mask-image: linear-gradient(180deg, transparent 0%, #000 10%, #000 86%, transparent 100%);
        mask-image: linear-gradient(180deg, transparent 0%, #000 10%, #000 86%, transparent 100%);
      }
      #tw-fs.has-video .tw-fs-stage .tw-art { opacity: .08; }
      #tw-fs.has-video:not([data-layout="top"]) { padding: 0; }
      #tw-fs.has-video:not([data-layout="top"]) .tw-fs-top {
        position: fixed;
        top: 20px;
        left: 24px;
        right: 24px;
        margin: 0;
        z-index: 6;
      }
      #tw-fs.has-video:not([data-layout="top"]) .tw-fs-grid {
        max-width: none;
        width: 100%;
        height: 100%;
        grid-template-columns: 48vw minmax(360px, 1fr);
        gap: 0;
      }
      #tw-fs.has-video[data-layout="right"] .tw-fs-grid {
        grid-template-columns: minmax(360px, 1fr) 48vw;
      }
      #tw-fs.has-video:not([data-layout="top"]) .tw-fs-left {
        position: relative;
        height: 100vh;
        border-radius: 0;
        overflow: visible;
      }
      #tw-fs.has-video[data-layout="split"] .tw-fs-stage {
        position: fixed;
        top: 0;
        bottom: 0;
        left: 0;
        width: 54vw;
        height: 100vh;
        border-radius: 0;
        z-index: 1;
        -webkit-mask-image: linear-gradient(90deg, #000 0%, #000 50%, rgba(0,0,0,.72) 72%, transparent 96%);
        mask-image: linear-gradient(90deg, #000 0%, #000 50%, rgba(0,0,0,.72) 72%, transparent 96%);
      }
      #tw-fs.has-video[data-layout="right"] .tw-fs-stage {
        position: fixed;
        top: 0;
        bottom: 0;
        right: 0;
        left: auto;
        width: 54vw;
        height: 100vh;
        border-radius: 0;
        z-index: 1;
        -webkit-mask-image: linear-gradient(270deg, #000 0%, #000 50%, rgba(0,0,0,.72) 72%, transparent 96%);
        mask-image: linear-gradient(270deg, #000 0%, #000 50%, rgba(0,0,0,.72) 72%, transparent 96%);
      }
        mask-image: linear-gradient(270deg, #000 0%, #000 44%, rgba(0,0,0,.72) 66%, transparent 96%);
      }
      #tw-fs.has-video:not([data-layout="top"]) .tw-fs-stage .tw-art,
      #tw-fs.has-video:not([data-layout="top"]) .tw-fs-stage video {
        border-radius: 0;
      }
      #tw-fs.has-video:not([data-layout="top"]) .tw-fs-stage video.has-vid {
        -webkit-mask-image: none;
        mask-image: none;
      }
      #tw-fs.has-video:not([data-layout="top"]) .tw-fs-stage::after {
        content: "";
        position: absolute;
        left: 0;
        right: 0;
        bottom: 0;
        height: 230px;
        z-index: 2;
        pointer-events: none;
        background: linear-gradient(180deg, transparent, rgba(0,0,0,.72));
      }
      #tw-fs.has-video[data-layout="top"] .tw-fs-stage {
        -webkit-mask-image: linear-gradient(180deg, #000 0%, #000 62%, transparent 100%);
        mask-image: linear-gradient(180deg, #000 0%, #000 62%, transparent 100%);
      }
      #tw-fs.has-video:not([data-layout="top"]) .tw-fs-lyr-wrap {
        position: relative;
        z-index: 3;
        height: 100vh;
        margin: 0;
        padding: 58px 54px 72px 12px;
      }
      #tw-fs.has-video[data-layout="right"] .tw-fs-lyr-wrap {
        padding: 58px 12px 72px 54px;
      }
      #tw-fs.has-video:not([data-layout="top"]) .tw-fs-lyr-wrap .tw-ln {
        font-size: clamp(28px, 2.55vw, 38px);
        line-height: 1.24;
        text-shadow: 0 2px 18px rgba(0,0,0,.38);
      }
      #tw-fs.has-video:not([data-layout="top"]) .tw-fs-meta-bar {
        position: fixed;
        left: 28px;
        bottom: 22px;
        width: min(390px, 36vw);
        z-index: 5;
        padding: 18px 8px 6px;
        text-shadow: 0 2px 12px rgba(0,0,0,.85);
      }
      #tw-fs.has-video[data-vid-aspect="portrait"][data-layout="split"] .tw-fs-stage {
        width: min(44vw, 60vh);
        left: 2vw;
        -webkit-mask-image: linear-gradient(90deg, transparent 0%, #000 14%, #000 72%, transparent 98%);
        mask-image: linear-gradient(90deg, transparent 0%, #000 14%, #000 72%, transparent 98%);
      }
      #tw-fs.has-video[data-vid-aspect="portrait"][data-layout="right"] .tw-fs-stage {
        width: min(44vw, 60vh);
        right: 2vw;
        -webkit-mask-image: linear-gradient(270deg, transparent 0%, #000 14%, #000 72%, transparent 98%);
        mask-image: linear-gradient(270deg, transparent 0%, #000 14%, #000 72%, transparent 98%);
      }
      #tw-fs.has-video[data-layout="right"] .tw-fs-meta-bar {
        left: auto;
        right: 28px;
        bottom: 74px;
      }
      #tw-fs .tw-fs-meta-bar {
        padding: 14px 4px 4px;
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      #tw-fs .tw-fs-meta h1 { font-size: 22px; font-weight: 800; letter-spacing: -.02em; line-height: 1.15; }
      #tw-fs .tw-fs-meta p { font-size: 14.5px; color: rgba(255,255,255,.72); margin-top: 2px; }
      #tw-fs .tw-fs-hover-ctl { display: none; }
      /* Top Compact Layout (Images 3 & 4 — Cover moves up, Hover-only overlay) */
      #tw-fs[data-layout="top"] .tw-fs-grid {
        grid-template-columns: 1fr;
        grid-template-rows: auto minmax(0, 1fr);
        max-width: 900px;
        gap: 14px;
        align-items: stretch;
      }
      #tw-fs[data-layout="top"] .tw-fs-left {
        height: auto;
        flex-direction: row;
        align-items: center;
        justify-content: flex-start;
        gap: 18px;
        overflow: visible;
        padding: 4px 0;
      }
      #tw-fs[data-layout="top"] .tw-fs-stage {
        width: 82px;
        height: 82px;
        flex: none;
        border-radius: 14px;
        box-shadow: 0 12px 32px rgba(0,0,0,.45);
        transition: width .42s var(--tw-spring), height .42s var(--tw-spring), border-radius .35s ease;
      }
      #tw-fs[data-layout="top"] .tw-fs-left:hover .tw-fs-stage {
        width: 210px;
        height: 210px;
        border-radius: 18px;
      }
      #tw-fs[data-layout="top"] .tw-fs-meta-bar .tw-fs-split-ctl { display: none; }
      #tw-fs[data-layout="top"] .tw-fs-hover-ctl {
        position: absolute;
        inset: 0;
        z-index: 4;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: space-between;
        padding: 12px 14px;
        background: rgba(0,0,0,.38);
        opacity: 0;
        pointer-events: none;
        transition: opacity .26s var(--tw-ease);
      }
      #tw-fs[data-layout="top"] .tw-fs-stage:hover .tw-fs-hover-ctl {
        opacity: 1;
        pointer-events: auto;
      }
      #tw-fs .tw-fs-lyr-wrap {
        height: 100%;
        min-height: 0;
        display: flex;
        flex-direction: column;
        position: relative;
        z-index: 3;
      }
      #tw-fs .tw-fs-lyr-wrap .tw-lyr {
        padding: 120px 36px 120px 28px;
        background: transparent;
        border: 0;
      }
      #tw-fs .tw-fs-lyr-wrap .tw-ln {
        font-size: 31px;
        padding: 11px 0;
        line-height: 1.24;
        text-align: left !important;
        transform-origin: left center !important;
      }
      #tw-fs .tw-fs-ctl { display: flex; align-items: center; gap: 16px; }
      #tw-fs button {
        background: none;
        border: 0;
        color: #fff;
        cursor: pointer;
        display: inline-grid;
        place-items: center;
      }
      #tw-fs .tw-fs-ic { width: 36px; height: 36px; border-radius: 50%; background: rgba(255,255,255,.12); transition: background .18s, transform .2s var(--tw-spring); }
      #tw-fs .tw-fs-ic:hover { background: rgba(255,255,255,.22); transform: scale(1.06); }
      #tw-fs .tw-fs-ic svg { width: 18px; height: 18px; }
      #tw-fs .tw-fs-big { width: 44px; height: 44px; border-radius: 50%; background: #fff; color: #111; }
      #tw-fs .tw-fs-big svg { width: 20px; height: 20px; }
      #tw-fs .tw-fs-dock {
        position: fixed !important;
        right: 24px;
        left: auto !important;
        bottom: 20px;
        width: fit-content !important;
        height: fit-content !important;
        z-index: 9;
        display: inline-flex !important;
        align-items: center;
        gap: 6px;
        padding: 6px;
        border-radius: 99px;
        background: rgba(22,22,28,.72);
        border: 1px solid rgba(255,255,255,.18);
        box-shadow: 0 12px 32px rgba(0,0,0,.35);
      }
      #tw-fs .tw-fs-dock button {
        width: 34px;
        height: 34px;
        border-radius: 50%;
        color: rgba(255,255,255,.78);
      }
      #tw-fs .tw-fs-dock button svg { width: 17px; height: 17px; }
      #tw-fs .tw-fs-dock button.on { background: rgba(255,255,255,.92); color: #111; }
      #tw-fs .tw-fs-qdrawer {
        position: fixed;
        top: 16px;
        right: 16px;
        bottom: 72px;
        width: 340px;
        z-index: 8;
        background: rgba(24,24,30,.76);
        backdrop-filter: blur(34px) saturate(190%);
        -webkit-backdrop-filter: blur(34px) saturate(190%);
        border: 1px solid rgba(255,255,255,.16);
        box-shadow: 0 24px 56px rgba(0,0,0,.52);
        border-radius: 20px;
        padding: 16px;
        display: none;
        flex-direction: column;
        overflow: hidden;
      }
      #tw-fs .tw-fs-qdrawer.on { display: flex; animation: twFsIn .24s var(--tw-ease); }
      #tw-fs input[type="range"]::-webkit-slider-runnable-track {
        height: 4px;
        border-radius: 2px;
        background: linear-gradient(90deg, #fff var(--p), rgba(255,255,255,.26) var(--p));
      }
      #tw-fs input[type="range"]::-webkit-slider-thumb {
        -webkit-appearance: none;
        width: 12px;
        height: 12px;
        border-radius: 50%;
        background: #fff;
        margin-top: -4px;
      }

      /* Normal Spotify Desktop toolbar buttons (Ad-Blocked Native Layout Mode) */
      a[href="/download"],
      a[href*="/download"],
      [data-testid="download-button"],
      [data-testid*="download-app" i],
      [data-testid*="install-app" i],
      [aria-label*="Install App" i],
      [title*="Install App" i] {
        display: none !important;
      }
      #tw-norm-toolbar {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        position: relative;
        z-index: 2147482600;
        pointer-events: auto !important;
      }
      #tw-norm-toolbar.is-float {
        position: fixed;
        bottom: 96px;
        right: 20px;
        padding: 6px;
        border-radius: 99px;
        background: rgba(20, 22, 28, .78);
        backdrop-filter: blur(28px) saturate(180%);
        -webkit-backdrop-filter: blur(28px) saturate(180%);
        border: 1px solid rgba(255,255,255,.16);
        box-shadow: 0 12px 34px rgba(0,0,0,.55);
      }
      #tw-norm-toolbar button.is-tw-primary {
        background: var(--tw-accent, #fa2d48);
        border-color: rgba(255,255,255,.22);
        color: #fff;
      }
      #tw-norm-toolbar button.is-tw-primary:hover {
        filter: brightness(1.08);
        background: var(--tw-accent, #fa2d48);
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

      /* Floating Apple Frosted Glass Right-Click Context Menu */
      #tw-ctx-root {
        position: fixed;
        inset: 0;
        z-index: 2147483646;
        pointer-events: none;
        font: 500 13.5px/1.35 "SpotifyMixUI", "SF Pro Display", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      }
      .tw-ctx-menu {
        position: fixed;
        pointer-events: auto;
        min-width: 248px;
        max-width: 320px;
        max-height: calc(100vh - 16px);
        overflow-y: auto;
        overflow-x: hidden;
        padding: 6px;
        border-radius: 16px;
        background: rgba(28, 28, 34, 0.72);
        color: rgba(255,255,255,.94);
        border: 1px solid rgba(255,255,255,.16);
        box-shadow: 0 24px 56px rgba(0,0,0,.56), inset 0 1px 0 rgba(255,255,255,.16);
        backdrop-filter: blur(36px) saturate(195%);
        -webkit-backdrop-filter: blur(36px) saturate(195%);
        scrollbar-width: thin;
        animation: twCtxIn .18s cubic-bezier(.34,1.35,.64,1);
        transform-origin: top left;
      }
      #tw-ctx-root[data-theme="light"] .tw-ctx-menu {
        background: rgba(248, 249, 253, 0.78);
        color: #16161b;
        border: 1px solid rgba(0,0,0,.1);
        box-shadow: 0 22px 48px rgba(0,0,0,.2), inset 0 1px 0 rgba(255,255,255,.78);
      }
      @keyframes twCtxIn {
        from { opacity: 0; transform: scale(.93) translateY(-4px); }
        to { opacity: 1; transform: scale(1) translateY(0); }
      }
      .tw-ctx-item {
        width: 100%;
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 8.5px 10px;
        border: 0;
        border-radius: 10px;
        background: transparent;
        color: inherit;
        font: inherit;
        text-align: left;
        cursor: pointer;
        transition: background .14s ease, transform .18s var(--tw-spring), color .12s ease;
      }
      .tw-ctx-item:hover:not(:disabled),
      .tw-ctx-item.open:not(:disabled),
      .tw-ctx-item.kbd:not(:disabled) {
        background: rgba(255,255,255,.14);
        color: #fff;
      }
      .tw-ctx-item:active:not(:disabled) { transform: scale(.975); }
      #tw-ctx-root[data-theme="light"] .tw-ctx-item:hover:not(:disabled),
      #tw-ctx-root[data-theme="light"] .tw-ctx-item.open:not(:disabled),
      #tw-ctx-root[data-theme="light"] .tw-ctx-item.kbd:not(:disabled) {
        background: rgba(0,0,0,.08);
        color: #0b0b0f;
      }
      .tw-ctx-item:disabled {
        opacity: .38;
        cursor: not-allowed;
      }
      .tw-ctx-item.danger { color: #ff6b81; }
      .tw-ctx-ic {
        width: 16px;
        height: 16px;
        flex: none;
        display: inline-grid;
        place-items: center;
        color: rgba(255,255,255,.78);
      }
      #tw-ctx-root[data-theme="light"] .tw-ctx-ic { color: rgba(0,0,0,.65); }
      .tw-ctx-ic svg { width: 16px; height: 16px; display: block; }
      .tw-ctx-lbl {
        flex: 1;
        min-width: 0;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .tw-ctx-key {
        flex: none;
        font-size: 11.5px;
        font-weight: 600;
        color: rgba(255,255,255,.48);
        margin-left: 8px;
        display: inline-flex;
        align-items: center;
      }
      #tw-ctx-root[data-theme="light"] .tw-ctx-key { color: rgba(0,0,0,.45); }
      .tw-ctx-key svg { width: 14px; height: 14px; }
      .tw-ctx-arr {
        flex: none;
        width: 12px;
        height: 12px;
        color: rgba(255,255,255,.72);
        display: inline-grid;
        place-items: center;
      }
      #tw-ctx-root[data-theme="light"] .tw-ctx-arr { color: rgba(0,0,0,.62); }
      .tw-ctx-arr svg { width: 11px; height: 11px; }
      .tw-ctx-sep {
        height: 1px;
        margin: 5px 8px;
        background: rgba(255,255,255,.11);
      }
      #tw-ctx-root[data-theme="light"] .tw-ctx-sep { background: rgba(0,0,0,.1); }
      .tw-ctx-sub-lbl {
        padding: 6px 10px 4px;
        font-size: 10.5px;
        font-weight: 800;
        text-transform: uppercase;
        letter-spacing: .05em;
        color: rgba(255,255,255,.48);
      }
      #tw-ctx-root[data-theme="light"] .tw-ctx-sub-lbl { color: rgba(0,0,0,.48); }
      .tw-ctx-search-wrap {
        padding: 4px 4px 6px;
      }
      .tw-ctx-search {
        width: 100%;
        box-sizing: border-box;
        height: 32px;
        padding: 0 11px;
        border-radius: 10px;
        border: 1px solid rgba(255,255,255,.14);
        background: rgba(255,255,255,.09);
        color: inherit;
        font: 500 12.5px/1 inherit;
        outline: none;
      }
      .tw-ctx-search:focus { border-color: rgba(255,255,255,.32); }
      #tw-ctx-root[data-theme="light"] .tw-ctx-search {
        background: rgba(0,0,0,.05);
        border-color: rgba(0,0,0,.12);
      }

      /* Apple Music Style Artist Page Hero (Zoomed Top Image + Smooth Bottom Fade) */
      #tw-shell .tw-artist-wrap {
        position: relative;
        min-height: 100%;
      }
      #tw-shell .tw-artist-hero {
        position: relative;
        height: clamp(290px, 40vh, 410px);
        margin: -68px -24px 12px;
        overflow: hidden;
        display: flex;
        align-items: flex-end;
        padding: 28px 28px 24px;
      }
      #tw-shell .tw-artist-bg {
        position: absolute;
        inset: 0;
        overflow: hidden;
        pointer-events: none;
        -webkit-mask-image: linear-gradient(180deg, #000 40%, rgba(0,0,0,.68) 68%, transparent 100%);
        mask-image: linear-gradient(180deg, #000 40%, rgba(0,0,0,.68) 68%, transparent 100%);
      }
      #tw-shell .tw-artist-bg img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        object-position: center 22%;
        transform: scale(1.08);
        transition: transform .8s var(--tw-ease);
      }
      #tw-shell .tw-artist-bg-fallback {
        width: 100%;
        height: 100%;
        background: radial-gradient(circle at 50% 25%, var(--tw-c1), var(--tw-c2) 65%, transparent);
      }
      #tw-shell .tw-artist-shade {
        position: absolute;
        inset: 0;
        pointer-events: none;
        background: linear-gradient(180deg, rgba(0,0,0,.18) 0%, rgba(0,0,0,.1) 42%, var(--tw-panel) 100%);
      }
      #tw-shell[data-theme="light"] .tw-artist-shade {
        background: linear-gradient(180deg, rgba(255,255,255,.06) 0%, rgba(255,255,255,.15) 45%, var(--tw-panel) 100%);
      }
      #tw-shell .tw-artist-fg {
        position: relative;
        z-index: 2;
        width: 100%;
        display: flex;
        flex-wrap: wrap;
        align-items: flex-end;
        justify-content: space-between;
        gap: 16px;
      }
      #tw-shell .tw-artist-fg h1 {
        font-size: clamp(32px, 4.5vw, 54px);
        font-weight: 900;
        letter-spacing: -.03em;
        line-height: 1.02;
        margin: 4px 0 6px;
      }
      #tw-shell .tw-artist-verified {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        font-size: 12px;
        font-weight: 700;
        color: #4cb3ff;
        text-shadow: 0 2px 10px rgba(0,0,0,.35);
      }
      #tw-shell .tw-artist-lst {
        font-size: 13.5px;
        color: var(--tw-mute);
        font-weight: 600;
      }
      #tw-shell .tw-artist-acts {
        display: flex;
        align-items: center;
        gap: 12px;
      }
      #tw-shell .tw-artist-about {
        padding: 18px 20px;
        border-radius: 16px;
        background: rgba(255,255,255,.05);
        border: 1px solid var(--tw-line);
        backdrop-filter: blur(18px);
        line-height: 1.55;
      }
      #tw-shell[data-theme="light"] .tw-artist-about {
        background: rgba(0,0,0,.035);
      }
      #tw-shell .tw-artist-about-lbl {
        font-size: 11px;
        font-weight: 800;
        letter-spacing: .07em;
        color: var(--tw-mute);
        margin-bottom: 8px;
        text-transform: uppercase;
      }
      #tw-shell .tw-artist-rel-card {
        text-align: center;
      }
      #tw-shell .tw-artist-rel-card .tw-art {
        border-radius: 50%;
      }

      /* Sidebar Folders & Pinned indicator */
      #tw-shell .tw-pli-pin {
        width: 12px;
        height: 12px;
        color: #1ed760;
        flex: none;
        display: inline-flex;
        margin-right: 5px;
        vertical-align: -1px;
      }
      #tw-shell .tw-folder-hd {
        display: flex;
        align-items: center;
        gap: 10px;
        width: 100%;
        padding: 7px 10px;
        border-radius: 8px;
        text-align: left;
        color: var(--tw-text);
        transition: background .12s;
      }
      #tw-shell .tw-folder-hd:hover { background: var(--tw-hover); }
      #tw-shell .tw-folder-ic {
        width: 44px;
        height: 44px;
        border-radius: 8px;
        background: var(--tw-hover);
        display: grid;
        place-items: center;
        flex: none;
        color: var(--tw-mute);
      }
      #tw-shell .tw-folder-ic svg { width: 20px; height: 20px; }
      #tw-shell .tw-folder-children { padding-left: 14px; }

      /* User Profile Hero & Links */
      #tw-shell .tw-by-link { cursor: pointer; display: inline-block; transition: color .14s ease, opacity .14s ease; }
      #tw-shell .tw-by-link:hover { color: #fff; text-decoration: underline; }
      #tw-shell[data-theme="light"] .tw-by-link:hover { color: #111; }
      #tw-shell .tw-prof-hero {
        position: relative;
        display: flex;
        align-items: flex-end;
        gap: 24px;
        padding: 42px 26px 26px;
        border-radius: 18px 18px 0 0;
        background: linear-gradient(180deg, rgba(114, 130, 178, .55) 0%, rgba(72, 82, 114, .22) 70%, transparent 100%);
      }
      #tw-shell .tw-prof-av {
        width: 164px;
        height: 164px;
        border-radius: 50%;
        flex: none;
        overflow: hidden;
        background: linear-gradient(135deg, rgba(255,255,255,.16), rgba(255,255,255,.04));
        box-shadow: 0 20px 50px rgba(0,0,0,.55);
        display: grid;
        place-items: center;
        font-size: 56px;
        font-weight: 800;
        color: #fff;
      }
      #tw-shell .tw-prof-av img { width: 100%; height: 100%; object-fit: cover; display: block; }
      #tw-shell .tw-prof-badge {
        font-size: 12px;
        font-weight: 700;
        color: rgba(255,255,255,.88);
        margin-bottom: 4px;
      }
      #tw-shell .tw-prof-meta h1 {
        font-size: clamp(34px, 4.8vw, 60px);
        font-weight: 900;
        margin: 0 0 10px;
        line-height: 1.02;
        letter-spacing: -.03em;
      }
      #tw-shell .tw-prof-stats {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        align-items: center;
        color: rgba(255,255,255,.88);
        font-size: 13.5px;
        font-weight: 600;
      }
      #tw-shell .tw-prof-acts {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 10px;
        padding: 10px 26px 20px;
      }
      #tw-shell .tw-prof-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(146px, 1fr));
        gap: 14px;
      }
      #tw-shell .tw-prof-grid .tw-card {
        padding: 10px;
        border-radius: 12px;
      }
      #tw-shell .tw-prof-grid .tw-card b { font-size: 13.5px; margin-top: 8px; }
      #tw-shell .tw-prof-grid .tw-card small { font-size: 11.5px; }
      #tw-shell .tw-prof-showall {
        font-size: 12px;
        font-weight: 700;
        color: var(--tw-mute);
        background: transparent;
        border: 0;
        cursor: pointer;
      }
      #tw-shell .tw-prof-showall:hover { color: #fff; text-decoration: underline; }
      #tw-shell .tw-prof-sec-sub {
        font-size: 12px;
        color: var(--tw-mute);
        margin-top: -10px;
        margin-bottom: 12px;
      }
      #tw-shell .tw-al-link { cursor: pointer; transition: color .14s ease; }
      #tw-shell .tw-al-link:hover { color: #fff; text-decoration: underline; }
      #tw-shell[data-theme="light"] .tw-al-link:hover { color: #111; }

      /* Desktop In-Page Settings UI (#tw-settings-host) */
      #tw-shell #tw-settings-host {
        --card: rgba(255, 255, 255, 0.06);
        --mut: var(--tw-mute, #a0a0aa);
        --ac: var(--tw-accent, #fa2d48);
        --fg: var(--tw-text, #f5f5f7);
        --bg: #18181d;
        display: flex;
        flex-direction: column;
        gap: 14px;
      }
      #tw-shell[data-theme="light"] #tw-settings-host {
        --card: rgba(0, 0, 0, 0.045);
        --bg: #ffffff;
      }
      #tw-shell #tw-settings-host .st-acc {
        border-radius: 20px;
        background: rgba(255, 255, 255, 0.045);
        border: 1px solid var(--tw-line);
        overflow: hidden;
        backdrop-filter: blur(22px);
      }
      #tw-shell[data-theme="light"] #tw-settings-host .st-acc {
        background: rgba(255, 255, 255, 0.85);
      }
      #tw-shell #tw-settings-host .st-acc-hd {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 14px;
        width: 100%;
        padding: 16px 20px;
        text-align: left;
        color: inherit;
        transition: background .14s ease;
      }
      #tw-shell #tw-settings-host .st-acc-hd:hover { background: var(--tw-hover); }
      #tw-shell #tw-settings-host .st-acc-hd > div { min-width: 0; flex: 1; }
      #tw-shell #tw-settings-host .st-acc-hd b { display: block; font-size: 16px; font-weight: 800; }
      #tw-shell #tw-settings-host .st-acc-hd small { display: block; font-size: 12.5px; color: var(--tw-mute); margin-top: 3px; }
      #tw-shell #tw-settings-host .st-acc-chev {
        width: 22px; height: 22px; display: grid; place-items: center; color: var(--tw-mute);
        transition: transform .22s ease; flex: none;
      }
      #tw-shell #tw-settings-host .st-acc.open .st-acc-chev { transform: rotate(180deg); color: var(--tw-accent, #fa2d48); }
      #tw-shell #tw-settings-host .st-acc-body {
        display: none;
        padding: 6px 20px 20px;
        border-top: 1px solid var(--tw-line);
      }
      #tw-shell #tw-settings-host .st-acc.open .st-acc-body { display: block; }
      #tw-shell #tw-settings-host .av {
        width: 46px;
        height: 46px;
        border-radius: 50%;
        overflow: hidden;
        background: rgba(255, 255, 255, 0.1);
        flex: none;
      }
      #tw-shell #tw-settings-host .av img { width: 100%; height: 100%; object-fit: cover; display: block; }
      #tw-shell #tw-settings-host .ch-li {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 14px;
        width: 100%;
        padding: 12px 14px;
        margin-top: 8px;
        border-radius: 14px;
        background: rgba(255, 255, 255, 0.05);
        border: 1px solid var(--tw-line);
        text-align: left;
        color: inherit;
        transition: background .14s ease;
      }
      #tw-shell #tw-settings-host .ch-li:hover { background: var(--tw-hover); }
      #tw-shell #tw-settings-host .ch-li b { display: block; font-size: 14px; font-weight: 700; }
      #tw-shell #tw-settings-host .ch-li small { display: block; font-size: 12px; color: var(--tw-mute); margin-top: 2px; }
      #tw-shell #tw-settings-host .ch-seg {
        display: flex;
        gap: 4px;
        padding: 4px;
        border-radius: 12px;
        background: rgba(255, 255, 255, 0.06);
        border: 1px solid var(--tw-line);
      }
      #tw-shell[data-theme="light"] #tw-settings-host .ch-seg { background: rgba(0, 0, 0, 0.05); }
      #tw-shell #tw-settings-host .ch-seg button {
        flex: 1;
        text-align: center;
        padding: 8px 10px;
        border-radius: 9px;
        font-size: 12.5px;
        font-weight: 700;
        color: var(--tw-mute);
        transition: background .14s ease, color .14s ease;
      }
      #tw-shell #tw-settings-host .ch-seg button.on {
        background: var(--tw-accent, #fa2d48);
        color: #fff;
      }
      #tw-shell #tw-settings-host .st-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
        width: 100%;
        padding: 13px 2px;
        border-bottom: 1px solid var(--tw-line);
        text-align: left;
        color: inherit;
      }
      #tw-shell #tw-settings-host .st-row b { display: block; font-size: 14px; font-weight: 700; }
      #tw-shell #tw-settings-host .st-row small { display: block; font-size: 12px; color: var(--tw-mute); margin-top: 2px; }
      #tw-shell #tw-settings-host .tg {
        width: 44px;
        height: 25px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.2);
        position: relative;
        flex: none;
        transition: background .18s ease;
      }
      #tw-shell[data-theme="light"] #tw-settings-host .tg { background: rgba(0, 0, 0, 0.18); }
      #tw-shell #tw-settings-host .tg::after {
        content: "";
        position: absolute;
        top: 3px;
        left: 3px;
        width: 19px;
        height: 19px;
        border-radius: 50%;
        background: #fff;
        box-shadow: 0 2px 6px rgba(0, 0, 0, .35);
        transition: transform .18s cubic-bezier(.22, 1, .36, 1);
      }
      #tw-shell #tw-settings-host .tg.on { background: var(--tw-accent, #fa2d48); }
      #tw-shell #tw-settings-host .tg.on::after { transform: translateX(19px); }
      #tw-shell #tw-settings-host .st-swches { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; margin: 8px 0 6px; }
      #tw-shell #tw-settings-host .st-sw {
        width: 30px; height: 30px; border-radius: 50%;
        border: 2px solid transparent; transition: transform .14s ease, border-color .14s ease;
      }
      #tw-shell #tw-settings-host .st-sw.on { border-color: #fff; transform: scale(1.1); box-shadow: 0 0 0 2px rgba(255,255,255,.22); }
      #tw-shell #tw-settings-host .ch-btn {
        display: inline-flex; align-items: center; justify-content: center;
        padding: 10px 16px; border-radius: 999px; background: var(--tw-accent, #fa2d48); color: #fff;
        font-weight: 700; font-size: 13.5px; margin-top: 8px;
      }
      #tw-shell #tw-settings-host .ch-btn.sec { background: rgba(255,255,255,.1); color: var(--tw-text); }
      #tw-shell #tw-settings-host .mp-lyr-pill {
        padding: 6px 12px; border-radius: 999px; background: rgba(255,255,255,.08); font-size: 12px; font-weight: 700;
      }
      #tw-shell #tw-settings-host .mp-lyr-pill.on { background: var(--tw-accent, #fa2d48); color: #fff; }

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
    const host = document.head || document.documentElement || document.body;
    if (!host) return;
    const style = document.createElement('style');
    style.id = 'tw-desktop-style';
    style.textContent = buildStyles();
    host.appendChild(style);
  }

  function waitForBridge(cb) {
    if (window.__mpDesktopBridge) { cb(window.__mpDesktopBridge); return; }
    let done = false;
    const finish = () => {
      if (done || !window.__mpDesktopBridge) return;
      done = true;
      clearInterval(id);
      window.removeEventListener('mp-desktop-bridge-ready', finish);
      cb(window.__mpDesktopBridge);
    };
    window.addEventListener('mp-desktop-bridge-ready', finish);
    let tries = 0;
    const id = setInterval(() => {
      tries++;
      if (window.__mpDesktopBridge) {
        finish();
      } else if (tries > 3000) {
        clearInterval(id);
      }
    }, 30);
  }

  waitForBridge((B) => {
    injectDesktopStyles();

    const TW = {
      nav: 'home', // 'home' | 'browse' | 'library' | 'profile' | 'settings'
      libFilter: 'all', // 'all' | 'playlists' | 'local'
      openType: 'playlist', // 'playlist' | 'extPlaylist' | 'artist' | 'album' | 'radio' | 'profile' | 'all'
      openPlId: 'liked',
      openExtPl: null,
      openProfileId: '',
      openProfileInfo: null,
      openArtistName: '',
      openArtistInfo: null,
      openAlbumInfo: null,
      openRadioSeed: null,
      rightHidden: false,
      leftCollapsed: false,
      rightMode: 'np', // 'np' | 'queue'
      queueTab: 'queue', // 'queue' | 'recent'
      fsLayout: 'split', // 'split' | 'right' | 'top'
      fsQueueOpen: false,
      fullscreen: false,
      videoEnabled: B.PR.desktopCanvasVideo !== false,
      videoAvailable: false,
      playlistSearch: '',
      globalSearch: '',
      searchCatalog: { tracks: [], artists: [], albums: [], playlists: [] },
      searching: false,
      history: [],
      seeking: false,
      volDragging: false,
      lastArtKey: '',
      _lastHeroKey: '',
      _renderRaf: 0,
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
        const img = B.el('img', { src: coverUrl, alt: '', loading: 'lazy', decoding: 'async' });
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
        openExtPl: TW.openExtPl,
        openProfileId: TW.openProfileId,
        openProfileInfo: TW.openProfileInfo,
        openArtistName: TW.openArtistName,
        openArtistInfo: TW.openArtistInfo,
        openAlbumInfo: TW.openAlbumInfo,
        openRadioSeed: TW.openRadioSeed,
      });
      if (TW.history.length > 24) TW.history.shift();
    }

    function goBack() {
      const prev = TW.history.pop();
      if (!prev) return;
      TW.nav = prev.nav;
      TW.openType = prev.openType;
      TW.openPlId = prev.openPlId;
      TW.openExtPl = prev.openExtPl || null;
      TW.openProfileId = prev.openProfileId || '';
      TW.openProfileInfo = prev.openProfileInfo || null;
      TW.openArtistName = prev.openArtistName;
      TW.openArtistInfo = prev.openArtistInfo;
      TW.openAlbumInfo = prev.openAlbumInfo || null;
      TW.openRadioSeed = prev.openRadioSeed || null;
      renderAll();
    }

    function openExternalPlaylistInMain(plItem) {
      if (!plItem) return;
      const pid = plItem.id || (plItem.uri ? String(plItem.uri).split(':').pop() : '');
      const ownedMatch = pid ? B.findPlaylist(pid) : null;
      if (ownedMatch) {
        openPlaylistInMain(ownedMatch.id);
        return;
      }
      pushHistory();
      TW.nav = 'library';
      TW.openType = 'extPlaylist';
      TW.openExtPl = plItem;
      TW.playlistSearch = '';
      renderSidebar();
      renderMain();
      document.getElementById('tw-main')?.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function openProfileInMain(userIdOpt = '', infoOpt = null) {
      pushHistory();
      TW.nav = 'profile';
      TW.openType = 'profile';
      TW.openProfileId = String(userIdOpt || '').trim();
      TW.openProfileInfo = infoOpt || null;
      renderSidebar();
      renderMain();
      document.getElementById('tw-main')?.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function openSettingsInMain() {
      if (TW.fullscreen || B.PR.desktopUi === 'normal') {
        B.openSettingsModal();
        return;
      }
      pushHistory();
      TW.nav = 'settings';
      renderSidebar();
      renderMain();
      document.getElementById('tw-main')?.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function openAlbumInMain(albumOrTrack) {
      if (!albumOrTrack) return;
      pushHistory();
      TW.nav = 'library';
      TW.openType = 'album';
      TW.openAlbumInfo = albumOrTrack;
      renderMain();
      renderSidebar();
      document.getElementById('tw-main')?.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function openSongRadioInMain(tr) {
      if (!tr) return;
      pushHistory();
      TW.nav = 'library';
      TW.openType = 'radio';
      TW.openRadioSeed = tr;
      renderMain();
      renderSidebar();
      document.getElementById('tw-main')?.scrollTo({ top: 0, behavior: 'smooth' });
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
        const needRefresh = Boolean(pl && pl.isSpotify && (!pl._sessionRefreshed || !pl.ids || !pl.ids.length));
        if (needRefresh) {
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

    /* ================== FLOATING SPOTIFY CONTEXT MENU ENGINE ================== */
    let activeCtxState = null;

    function closeContextMenu() {
      if (!activeCtxState) return;
      const st = activeCtxState;
      activeCtxState = null;
      if (st.hoverTimer) clearTimeout(st.hoverTimer);
      if (st.cleanup) st.cleanup();
      if (st.root && st.root.parentNode) st.root.remove();
    }

    function positionPopupAt(el, x, y, anchorRect = null) {
      el.style.left = '-9999px';
      el.style.top = '-9999px';
      el.style.visibility = 'hidden';
      const vw = window.innerWidth || 1280;
      const vh = window.innerHeight || 720;
      const rect = el.getBoundingClientRect();
      const pad = 8;
      let left = x;
      let top = y;
      if (anchorRect) {
        left = anchorRect.right + 2;
        if (left + rect.width > vw - pad) {
          left = anchorRect.left - rect.width - 2;
        }
        top = anchorRect.top - 4;
      }
      if (left + rect.width > vw - pad) left = Math.max(pad, vw - rect.width - pad);
      if (left < pad) left = pad;
      if (top + rect.height > vh - pad) top = Math.max(pad, vh - rect.height - pad);
      if (top < pad) top = pad;
      el.style.left = `${Math.round(left)}px`;
      el.style.top = `${Math.round(top)}px`;
      el.style.visibility = 'visible';
    }

    function openContextMenu(items, x, y) {
      closeContextMenu();
      const shellEl = document.getElementById('tw-shell');
      const theme = shellEl?.dataset.theme === 'light' ? 'light' : 'dark';
      const animMode = B.PR.animMode || (B.PR.rm ? 'none' : 'all');
      const root = B.el('div', { id: 'tw-ctx-root', 'data-theme': theme, 'data-anim': animMode });
      document.body.appendChild(root);

      const state = {
        root,
        hoverTimer: null,
        menus: [],
        shortcuts: new Map(),
        cleanup: null,
      };
      activeCtxState = state;

      const trimSubmenusFrom = (level) => {
        while (state.menus.length > level) {
          const popped = state.menus.pop();
          if (popped?.parentItem) popped.parentItem.classList.remove('open');
          if (popped?.el && popped.el.parentNode) popped.el.remove();
        }
      };

      const renderMenuBox = (menuItems, level, posX, posY, anchorRect = null, parentItem = null) => {
        trimSubmenusFrom(level);
        const box = B.el('div', { className: 'tw-ctx-menu', role: 'menu' });
        const listWrap = B.el('div', { className: 'tw-ctx-list' });
        let searchInput = null;
        const searchableEntries = [];

        const buildItemRow = (it) => {
          if (!it) return null;
          if (it.type === 'sep') {
            return B.el('div', { className: 'tw-ctx-sep', role: 'separator' });
          }
          if (it.type === 'label') {
            return B.el('div', { className: 'tw-ctx-sub-lbl', text: it.label || '' });
          }
          if (it.type === 'search') {
            searchInput = B.el('input', {
              type: 'search',
              className: 'tw-ctx-search',
              placeholder: it.placeholder || 'Find…',
            });
            searchInput.addEventListener('click', (ev) => ev.stopPropagation());
            searchInput.addEventListener('keydown', (ev) => {
              ev.stopPropagation();
              if (ev.key === 'Escape') closeContextMenu();
            });
            searchInput.addEventListener('input', () => {
              const q = searchInput.value.trim().toLowerCase();
              for (const entry of searchableEntries) {
                const match = !q || entry.label.toLowerCase().includes(q);
                entry.btn.style.display = match ? '' : 'none';
              }
            });
            return B.el('div', { className: 'tw-ctx-search-wrap' }, [searchInput]);
          }

          const hasSub = typeof it.submenu === 'function' || Array.isArray(it.submenu);
          const icSpan = B.el('span', { className: 'tw-ctx-ic' });
          if (it.icon) {
            const icNode = typeof it.icon === 'function' ? it.icon() : it.icon;
            if (icNode) icSpan.appendChild(icNode);
          } else if (it.checked) {
            icSpan.appendChild(icCheck());
          }
          const rowKids = [
            icSpan,
            B.el('span', { className: 'tw-ctx-lbl', text: it.label || '' }),
          ];
          if (it.shortcutIcon) {
            rowKids.push(B.el('span', { className: 'tw-ctx-key' }, [it.shortcutIcon()]));
          } else if (it.shortcut) {
            rowKids.push(B.el('span', { className: 'tw-ctx-key', text: it.shortcut }));
          }
          if (hasSub) {
            rowKids.push(B.el('span', { className: 'tw-ctx-arr' }, [icChevronRight()]));
          }

          const btn = B.el('button', {
            type: 'button',
            role: 'menuitem',
            className: `tw-ctx-item ${it.danger ? 'danger' : ''}`.trim(),
            ...(it.disabled ? { disabled: true } : {}),
            title: it.title || '',
          }, rowKids);
          btn.disabled = Boolean(it.disabled);

          if (it.searchable) {
            searchableEntries.push({ label: String(it.label || ''), btn });
          }
          if (level === 0 && it.shortcutKey && !it.disabled && typeof it.onClick === 'function') {
            state.shortcuts.set(String(it.shortcutKey).toLowerCase(), it.onClick);
          }

          const openSub = () => {
            if (!hasSub || it.disabled) return;
            const subItems = typeof it.submenu === 'function' ? it.submenu() : it.submenu;
            if (!Array.isArray(subItems) || !subItems.length) return;
            btn.classList.add('open');
            renderMenuBox(subItems, level + 1, 0, 0, btn.getBoundingClientRect(), btn);
          };

          btn.addEventListener('mouseenter', () => {
            if (state.hoverTimer) clearTimeout(state.hoverTimer);
            state.hoverTimer = setTimeout(() => {
              if (hasSub && !it.disabled) openSub();
              else trimSubmenusFrom(level + 1);
            }, 65);
          });

          btn.addEventListener('click', (ev) => {
            ev.stopPropagation();
            if (it.disabled) return;
            if (hasSub && typeof it.onClick !== 'function') {
              openSub();
              return;
            }
            if (typeof it.onClick === 'function') {
              closeContextMenu();
              it.onClick(ev);
            }
          });
          return btn;
        };

        for (const it of menuItems) {
          const node = buildItemRow(it);
          if (!node) continue;
          if (it.type === 'search') box.appendChild(node);
          else listWrap.appendChild(node);
        }
        box.appendChild(listWrap);
        box.addEventListener('contextmenu', (ev) => { ev.preventDefault(); ev.stopPropagation(); });
        box.addEventListener('pointerdown', (ev) => ev.stopPropagation());
        root.appendChild(box);
        state.menus.push({ el: box, parentItem });
        if (parentItem) parentItem.classList.add('open');
        positionPopupAt(box, posX, posY, anchorRect);
        if (searchInput) setTimeout(() => { try { searchInput.focus(); } catch { } }, 20);
      };

      renderMenuBox(items, 0, x, y, null, null);

      const onOutsideDown = (ev) => {
        if (!ev.target || !root.contains(ev.target)) closeContextMenu();
      };
      const onKey = (ev) => {
        if (ev.key === 'Escape') {
          ev.preventDefault();
          closeContextMenu();
          return;
        }
        if (ev.target && (/INPUT|TEXTAREA/.test(ev.target.tagName) || ev.target.isContentEditable)) return;
        const k = String(ev.key || '').toLowerCase();
        if (state.shortcuts.has(k)) {
          ev.preventDefault();
          const fn = state.shortcuts.get(k);
          closeContextMenu();
          fn();
        }
      };
      const onScroll = (ev) => {
        if (ev.target && root.contains(ev.target)) return;
        closeContextMenu();
      };

      setTimeout(() => {
        if (activeCtxState !== state) return;
        document.addEventListener('pointerdown', onOutsideDown, true);
        document.addEventListener('keydown', onKey, true);
        window.addEventListener('resize', closeContextMenu);
        window.addEventListener('scroll', onScroll, true);
      }, 0);

      state.cleanup = () => {
        document.removeEventListener('pointerdown', onOutsideDown, true);
        document.removeEventListener('keydown', onKey, true);
        window.removeEventListener('resize', closeContextMenu);
        window.removeEventListener('scroll', onScroll, true);
      };
    }

    function openCreditsModal(tr) {
      if (!tr) return;
      const body = B.el('div', { className: 'ch-grp' }, [
        B.el('div', { className: 'ch-li' }, [B.el('b', { text: tr.title || 'Track' }), B.el('small', { text: 'Loading full credits…' })]),
      ]);
      B.openModal('Credits', [body]);
      B.fetchTrackCredits(tr).then((cr) => {
        if (!body.isConnected) return;
        B.clearEl(body);
        const addRow = (lbl, val) => {
          if (!val) return;
          body.appendChild(B.el('div', { className: 'ch-li' }, [
            B.el('div', null, [
              B.el('small', { style: 'display:block;opacity:.7', text: lbl }),
              B.el('b', { text: val }),
            ]),
          ]));
        };
        addRow('Track', cr.title);
        addRow('Performed by', (cr.performers || []).join(', ') || tr.artist || 'Spotify');
        addRow('Written by', (cr.writers || []).join(', '));
        addRow('Produced by', (cr.producers || []).join(', '));
        addRow('Album', cr.album);
        addRow('Release Date', cr.releaseDate);
        addRow('Source / Label', cr.sourceLabel);
      }).catch(() => { });
    }

    function openEmbedModal(kind, id, title) {
      const cleanId = String(id || '').split(':').pop();
      const url = `https://open.spotify.com/embed/${kind}/${encodeURIComponent(cleanId)}`;
      const code = `<iframe style="border-radius:12px" src="${url}" width="100%" height="${kind === 'track' ? '152' : '352'}" frameBorder="0" allowfullscreen="" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"></iframe>`;
      const ta = B.el('textarea', {
        className: 'in',
        readonly: 'readonly',
        style: 'width:100%;height:110px;resize:none;font-family:monospace;font-size:12px',
      });
      ta.value = code;
      const copyBtn = B.el('button', { type: 'button', className: 'ch-li' }, [
        B.el('div', null, [B.el('b', { text: 'Copy Embed HTML' }), B.el('small', { text: 'Paste into any website or blog' })]),
        B.el('span', { style: 'color:var(--ac);font-weight:700', text: 'Copy ›' }),
      ]);
      copyBtn.addEventListener('click', async () => {
        try { await navigator.clipboard?.writeText(code); B.toast('Embed code copied'); } catch { }
        B.closeModal();
      });
      B.openModal(`Embed ${title || kind}`, [
        B.el('div', { className: 'ch-grp' }, [
          B.el('div', { style: 'padding:12px' }, [ta]),
          copyBtn,
        ]),
      ]);
    }

    function openCreateFolderModal(onCreated) {
      const folders = B.getPlaylistFolders();
      const inp = B.el('input', { type: 'text', className: 'in', placeholder: `New Folder #${folders.length + 1}` });
      const createRow = B.el('button', { type: 'button', className: 'ch-li' }, [
        B.el('div', null, [B.el('b', { text: 'Create Folder' }), B.el('small', { text: 'Organize sidebar playlists cleanly' })]),
        B.el('span', { style: 'color:var(--ac);font-weight:700', text: 'Create ›' }),
      ]);
      createRow.addEventListener('click', async () => {
        const name = (inp.value || '').trim() || `New Folder #${folders.length + 1}`;
        B.closeModal();
        const f = await B.createPlaylistFolder(name);
        renderSidebar();
        if (typeof onCreated === 'function') onCreated(f);
      });
      B.openModal('Create Folder', [
        B.el('div', { className: 'ch-grp' }, [
          B.el('div', { style: 'padding:12px' }, [inp]),
          createRow,
        ]),
      ], () => setTimeout(() => inp.focus(), 140));
    }

    function openRenameFolderModal(folder) {
      if (!folder) return;
      const inp = B.el('input', { type: 'text', className: 'in', value: folder.name || '' });
      const saveRow = B.el('button', { type: 'button', className: 'ch-li' }, [
        B.el('div', null, [B.el('b', { text: 'Save Folder Name' }), B.el('small', { text: 'Updates sidebar folder immediately' })]),
        B.el('span', { style: 'color:var(--ac);font-weight:700', text: 'Save ›' }),
      ]);
      saveRow.addEventListener('click', () => {
        B.renamePlaylistFolder(folder.id, inp.value);
        B.closeModal();
        renderSidebar();
      });
      B.openModal('Rename Folder', [
        B.el('div', { className: 'ch-grp' }, [
          B.el('div', { style: 'padding:12px' }, [inp]),
          saveRow,
        ]),
      ], () => setTimeout(() => inp.focus(), 140));
    }

    function openConfirmDeletePlaylistModal(pl) {
      if (!pl) return;
      const delRow = B.el('button', { type: 'button', className: 'ch-li' }, [
        B.el('div', null, [B.el('b', { style: 'color:#ff5c77', text: 'Delete from Library' }), B.el('small', { text: `Remove "${pl.name || 'Playlist'}" permanently` })]),
        B.el('span', { style: 'color:#ff5c77;font-weight:700', text: 'Delete ›' }),
      ]);
      delRow.addEventListener('click', async () => {
        B.closeModal();
        const wasOpen = TW.openType === 'playlist' && TW.openPlId === pl.id;
        await B.deletePlaylistById(pl);
        if (wasOpen) {
          TW.openPlId = 'liked';
          renderMain();
        }
        renderSidebar();
      });
      const cancelRow = B.el('button', { type: 'button', className: 'ch-li' }, [
        B.el('div', null, [B.el('b', { text: 'Keep Playlist' }), B.el('small', { text: 'Cancel and return to library' })]),
        B.el('span', { style: 'color:var(--mut);font-weight:700', text: 'Cancel' }),
      ]);
      cancelRow.addEventListener('click', () => B.closeModal());
      B.openModal('Delete Playlist', [
        B.el('div', { className: 'ch-banner' }, [
          B.el('div', null, [
            B.el('b', { style: 'display:block', text: pl.name || 'Playlist' }),
            B.el('small', { style: 'color:var(--mut)', text: `${pl.count || (pl.ids ? pl.ids.length : 0)} songs · This action cannot be undone` }),
          ]),
        ]),
        B.el('div', { className: 'ch-grp' }, [delRow, cancelRow]),
      ]);
    }

    function openTrackContextMenu(tr, evOrPos, ctx = {}) {
      if (!tr) return;
      const x = typeof evOrPos?.clientX === 'number' ? evOrPos.clientX : (evOrPos?.x || 120);
      const y = typeof evOrPos?.clientY === 'number' ? evOrPos.clientY : (evOrPos?.y || 120);
      const isLiked = B.S.liked.has(tr.id);
      const isExcluded = B.isTrackExcludedFromTaste(tr);
      const sleepSt = B.getSleepTimerState();
      const sleepActive = Boolean(sleepSt.endOfTrack || sleepSt.minutes > 0);
      const curPlId = ctx.playlistId || (TW.nav === 'library' && TW.openType === 'playlist' ? TW.openPlId : '');
      const curPl = curPlId && curPlId !== 'liked' && curPlId !== 'local_songs' ? B.findPlaylist(curPlId) : null;
      const isLocalTrack = Boolean(tr.source === 'local' || String(tr.id || '').startsWith('loc'));
      const canRemoveFromThisPl = Boolean(
        ctx.playlistId &&
        ctx.playlistId !== 'liked' && (
          ctx.playlistId === 'local_songs' ||
          (curPl && curPl.editable !== false)
        )
      );

      const tid = tr.uri ? String(tr.uri).split(':').pop() : (tr.id || '');
      const shareUrl = tid && !String(tid).startsWith('loc') ? `https://open.spotify.com/track/${tid}` : '';
      const artists = isLocalTrack ? [] : String(tr.artist || '').split(',').map((s) => s.trim()).filter(Boolean);
      const curPlaying = B.getCurrentTrack();
      const isCurrent = Boolean(curPlaying && (curPlaying.id === tr.id || (curPlaying.uri && tr.uri && curPlaying.uri === tr.uri)));

      const buildPlaylistSubmenu = () => {
        const pls = B.getAllPlaylists();
        const sub = [
          { type: 'search', placeholder: 'Find a playlist' },
          {
            icon: icPlus,
            label: 'New playlist',
            onClick: () => B.openCreatePlaylistModal(async (created) => {
              if (created) {
                await B.addTrackToTargetPlaylist(created, tr);
                renderSidebar();
                B.toast(`Added to ${created.name}`);
              }
            }),
          },
          { type: 'sep' },
        ];
        for (const p of pls) {
          const alreadyIn = B.isTrackInPlaylist(p, tr);
          sub.push({
            searchable: true,
            label: p.name || 'Playlist',
            checked: alreadyIn,
            onClick: async () => {
              await B.ensurePlaylistIdsLoadedForDupCheck(p);
              if (B.isTrackInPlaylist(p, tr)) {
                B.showDuplicatePlaylistPopup(p.name, tr);
                return;
              }
              await B.addTrackToTargetPlaylist(p, tr);
              renderSidebar();
              if (TW.nav === 'library' && TW.openType === 'playlist' && TW.openPlId === p.id) renderMain();
              B.toast(`Added to ${p.name}`);
            },
          });
        }
        return sub;
      };

      const buildSleepSubmenu = () => {
        const opts = [
          [5, '5 minutes'],
          [15, '15 minutes'],
          [30, '30 minutes'],
          [45, '45 minutes'],
          [60, '1 hour'],
          ['eot', 'End of track'],
        ];
        const sub = [
          { type: 'label', label: 'Stop audio in' },
          ...opts.map(([val, lbl]) => ({
            label: lbl,
            checked: val === 'eot' ? sleepSt.endOfTrack : sleepSt.minutes === val,
            onClick: () => B.setSleepTimer(val),
          })),
        ];
        if (sleepActive) {
          sub.push({ type: 'sep' });
          sub.push({ label: 'Turn off timer', danger: true, onClick: () => B.setSleepTimer(0) });
        }
        return sub;
      };

      const items = [
        {
          icon: icPlus,
          label: 'Add to playlist',
          shortcut: 'P',
          shortcutKey: 'p',
          submenu: buildPlaylistSubmenu,
        },
        ...(canRemoveFromThisPl ? [{
          label: ctx.playlistId === 'liked' ? 'Remove from Liked Songs' : 'Remove from this playlist',
          shortcutIcon: icBackspaceDel,
          shortcutKey: 'backspace',
          onClick: async () => {
            await B.removeTrackFromSpecificPlaylist(ctx.playlistId, tr);
            renderSidebar();
            renderMain();
          },
        }] : []),
        {
          icon: icLikedBadge,
          label: isLiked ? 'Remove from Liked Songs' : 'Add to Liked Songs',
          shortcut: 'L',
          shortcutKey: 'l',
          onClick: () => {
            B.ACT.toggle_like_id({ id: tr.id });
            renderMain();
            updateNowPlaying();
          },
        },
        {
          icon: icQueuePlus,
          label: 'Add to queue',
          shortcut: 'Q',
          shortcutKey: 'q',
          onClick: () => {
            B.addToUpNext(tr);
            refreshOpenQueues();
          },
        },
        {
          label: isExcluded ? 'Include in your taste profile' : 'Exclude from your taste profile',
          onClick: () => B.toggleTrackTasteProfile(tr),
        },
        {
          icon: icTimer,
          label: sleepActive ? (sleepSt.endOfTrack ? 'Sleep timer · End of track' : `Sleep timer · ${sleepSt.minutes}m`) : 'Sleep timer',
          submenu: buildSleepSubmenu,
        },
        ...(!isLocalTrack ? [
          { type: 'sep' },
          {
            label: 'Go to song radio',
            shortcut: 'R',
            shortcutKey: 'r',
            onClick: () => openSongRadioInMain(tr),
          },
          ...(artists.length ? [{
            label: 'Go to artist',
            submenu: artists.length > 1
              ? () => artists.map((aName) => ({
                  label: aName,
                  onClick: () => openArtistInMain(aName, { name: aName, uri: tr.artistUri || '', image: tr.cover || '' }),
                }))
              : null,
            onClick: () => openArtistInMain(artists[0], { name: artists[0], uri: tr.artistUri || '', image: tr.cover || '' }),
          }] : []),
          {
            label: 'Go to album',
            shortcut: 'A',
            shortcutKey: 'a',
            onClick: async () => {
              const alb = await B.resolveTrackAlbumInfo(tr);
              if (alb) openAlbumInMain(alb);
            },
          },
          {
            label: 'View credits',
            onClick: () => openCreditsModal(tr),
          },
        ] : []),
        { type: 'sep' },
        {
          icon: icShare,
          label: 'Share',
          shortcut: 'S',
          shortcutKey: 's',
          submenu: () => [
            {
              label: 'Copy song link',
              onClick: async () => {
                const txt = shareUrl || `${tr.title} — ${tr.artist || 'Spotify'}`;
                try { await navigator.clipboard?.writeText(txt); B.toast('Link copied to clipboard'); } catch { }
              },
            },
            ...(tid && !String(tid).startsWith('loc') ? [{
              label: 'Embed track',
              onClick: () => openEmbedModal('track', tid, tr.title),
            }] : []),
            {
              label: 'Share lyric quote card',
              onClick: () => B.openLyricShareCardModal(tr),
            },
            {
              label: 'Share via system…',
              onClick: () => B.ACT.share_track_id({ id: tr.id }),
            },
          ],
        },
        { type: 'sep' },
        { type: 'label', label: 'Extension Options' },
        {
          icon: icPlay,
          label: 'Play next',
          onClick: () => {
            B.addToUpNext(tr, { front: true });
            refreshOpenQueues();
          },
        },
        {
          icon: icEq,
          label: 'Equalizer & Audio FX',
          onClick: () => B.openAudioFxModal(),
        },
        {
          icon: icLyrics,
          label: 'Lyrics Options & Search',
          onClick: () => {
            if (isCurrent) {
              B.openLyricsChooserSheet();
            } else {
              B.playOneOffTrack(tr);
              setTimeout(() => B.openLyricsChooserSheet(), 450);
            }
          },
        },
        {
          label: 'Song info & audio pipeline',
          onClick: () => B.openSongInfoModal(tr),
        },
      ];

      openContextMenu(items, x, y);
    }

    function openPlaylistContextMenu(plOrId, evOrPos) {
      const plId = typeof plOrId === 'string' ? plOrId : (plOrId?.id || '');
      if (!plId) return;
      const x = typeof evOrPos?.clientX === 'number' ? evOrPos.clientX : (evOrPos?.x || 120);
      const y = typeof evOrPos?.clientY === 'number' ? evOrPos.clientY : (evOrPos?.y || 120);
      const isLiked = plId === 'liked';
      const isLocalSongs = plId === 'local_songs';
      const pl = (!isLiked && !isLocalSongs) ? (B.findPlaylist(plId) || (typeof plOrId === 'object' ? plOrId : null)) : null;
      const isUserOwnedPl = Boolean(pl && !isLiked && !isLocalSongs);
      const isEditable = Boolean(isUserOwnedPl && pl.editable !== false);
      const isPinned = B.isPlaylistPinned(plId);
      const isExcluded = B.isPlaylistExcludedFromTaste(plId);
      const inProfile = isUserOwnedPl ? B.isPlaylistInProfile(pl) : true;
      const isPublic = isUserOwnedPl ? (pl.isPublic !== false && !(B.PR.privatePlIds || []).includes(pl.id)) : true;
      const curFolderId = B.PR.plFolderMap?.[plId] || '';
      const shareUrl = pl?.uri?.includes(':playlist:') ? `https://open.spotify.com/playlist/${pl.id}` : '';

      const resolvePlTracks = async () => {
        if (pl && pl.isSpotify && (!pl.ids || !pl.ids.length)) {
          await B.fetchSpotifyPlaylistTracks(pl);
        }
        return getTracksForPlaylist(plId);
      };

      const buildMoveToFolderSubmenu = () => {
        const folders = B.getPlaylistFolders();
        const sub = [
          {
            icon: icPlus,
            label: 'Create new folder',
            onClick: () => openCreateFolderModal((newF) => {
              if (newF) {
                B.movePlaylistToFolder(plId, newF.id);
                renderSidebar();
              }
            }),
          },
        ];
        if (curFolderId) {
          sub.push({
            label: 'Remove from folder',
            onClick: () => {
              B.movePlaylistToFolder(plId, '');
              renderSidebar();
            },
          });
        }
        if (folders.length) sub.push({ type: 'sep' });
        for (const f of folders) {
          sub.push({
            icon: icFolder,
            label: f.name || 'Folder',
            checked: curFolderId === f.id,
            onClick: () => {
              B.movePlaylistToFolder(plId, f.id);
              renderSidebar();
            },
          });
        }
        return sub;
      };

      const buildAddToOtherPlaylistSubmenu = () => {
        const others = B.getAllPlaylists().filter((p) => p.id !== plId);
        const sub = [
          { type: 'search', placeholder: 'Find a playlist' },
          {
            icon: icPlus,
            label: 'New playlist',
            onClick: () => B.openCreatePlaylistModal(async (created) => {
              if (created) {
                const trs = await resolvePlTracks();
                await B.addTracksToPlaylistBulk(created, trs);
                renderSidebar();
              }
            }),
          },
          { type: 'sep' },
        ];
        for (const target of others) {
          sub.push({
            searchable: true,
            label: target.name || 'Playlist',
            onClick: async () => {
              const trs = await resolvePlTracks();
              await B.addTracksToPlaylistBulk(target, trs);
              renderSidebar();
              if (TW.nav === 'library' && TW.openType === 'playlist' && TW.openPlId === target.id) renderMain();
            },
          });
        }
        return sub;
      };

      const items = [
        {
          icon: icQueuePlus,
          label: 'Add to queue',
          shortcut: 'Q',
          shortcutKey: 'q',
          onClick: async () => {
            const trs = await resolvePlTracks();
            if (!trs.length) return B.toast('No songs in this playlist');
            for (const tr of trs.slice(0, 60)) {
              await B.addToUpNext(tr);
            }
            refreshOpenQueues();
            B.toast(`Added ${Math.min(trs.length, 60)} songs to queue`);
          },
        },
        {
          label: inProfile ? 'Remove from profile' : 'Add to profile',
          disabled: !isUserOwnedPl,
          onClick: () => B.togglePlaylistProfileVisibility(pl),
        },
        ...(pl?.owner && !isLocalSongs ? [{
          label: `View ${pl.owner}'s profile`,
          onClick: () => openProfileInMain(pl.ownerId || pl.owner, { displayName: pl.owner }),
        }] : []),
        { type: 'sep' },
        {
          icon: icEdit,
          label: 'Edit details',
          disabled: !isEditable || isLocalSongs,
          onClick: () => B.openChordlyEditPlaylistModal(pl),
        },
        {
          icon: icBackspaceDel,
          label: 'Delete',
          shortcutKey: 'backspace',
          disabled: !isEditable || isLocalSongs,
          onClick: () => openConfirmDeletePlaylistModal(pl),
        },
        { type: 'sep' },
        {
          icon: icPlaylistPlus,
          label: 'Create playlist',
          onClick: () => B.openCreatePlaylistModal((created) => {
            if (created?.id) openPlaylistInMain(created.id);
          }),
        },
        {
          icon: icFolder,
          label: 'Create folder',
          onClick: () => openCreateFolderModal(),
        },
        { type: 'sep' },
        {
          label: isPublic ? 'Make private' : 'Make public',
          disabled: !isEditable || isLocalSongs,
          onClick: async () => {
            await B.updateSpotifyPlaylistDetails(pl, { isPublic: !isPublic });
            B.toast(!isPublic ? 'Playlist is now public' : 'Playlist is now private');
          },
        },
        {
          label: (pl?.collaborative || (B.PR.collabPlIds || []).includes(plId)) ? 'Disable collaborators' : 'Invite collaborators',
          disabled: !isEditable || !pl?.isSpotify,
          onClick: async () => {
            await B.togglePlaylistCollaborative(pl);
          },
        },
        {
          label: isExcluded ? 'Include in your taste profile' : 'Exclude from your taste profile',
          onClick: () => B.togglePlaylistTasteProfile(plId),
        },
        {
          label: 'Move to folder',
          disabled: isLiked || isLocalSongs,
          submenu: buildMoveToFolderSubmenu,
        },
        {
          label: 'Add to other playlist',
          shortcut: 'P',
          shortcutKey: 'p',
          submenu: buildAddToOtherPlaylistSubmenu,
        },
        {
          icon: () => icPin(isPinned),
          label: isPinned ? 'Unpin playlist' : 'Pin playlist',
          onClick: async () => {
            await B.togglePinPlaylist(plId);
            renderSidebar();
          },
        },
        { type: 'sep' },
        {
          icon: icShare,
          label: 'Share',
          shortcut: 'S',
          shortcutKey: 's',
          submenu: () => [
            {
              label: 'Copy link to playlist',
              disabled: !shareUrl,
              onClick: async () => {
                if (!shareUrl) return;
                try { await navigator.clipboard?.writeText(shareUrl); B.toast('Link copied to clipboard'); } catch { }
              },
            },
            {
              label: 'Embed playlist',
              disabled: !pl?.isSpotify,
              onClick: () => openEmbedModal('playlist', pl.id, pl.name),
            },
            {
              label: 'Share playlist',
              onClick: () => {
                const name = isLiked ? 'Liked Songs' : (pl?.name || 'Playlist');
                const owner = pl?.owner || B.AUTH.displayName || 'Spotify';
                if (window.AndroidMedia?.shareSong) window.AndroidMedia.shareSong(name, owner, shareUrl);
                else if (shareUrl) navigator.clipboard?.writeText(shareUrl).then(() => B.toast('Link copied')).catch(() => { });
              },
            },
          ],
        },
        { type: 'sep' },
        { type: 'label', label: 'Extension Options' },
        {
          icon: icPlus,
          label: isLocalSongs ? 'Import local audio' : 'Add songs to playlist',
          disabled: isLiked,
          onClick: () => {
            B.S.open = plId;
            if (isLocalSongs) B.ACT.add();
            else B.openAddSongsToPlaylistModal();
          },
        },
        {
          icon: icEq,
          label: 'Equalizer & Audio FX',
          onClick: () => B.openAudioFxModal(),
        },
      ];

      openContextMenu(items, x, y);
    }

    function openFolderContextMenu(folder, evOrPos) {
      if (!folder) return;
      const x = typeof evOrPos?.clientX === 'number' ? evOrPos.clientX : 120;
      const y = typeof evOrPos?.clientY === 'number' ? evOrPos.clientY : 120;
      openContextMenu([
        {
          icon: icEdit,
          label: 'Rename folder',
          onClick: () => openRenameFolderModal(folder),
        },
        {
          icon: icPlaylistPlus,
          label: 'Create playlist in folder',
          onClick: () => B.openCreatePlaylistModal((created) => {
            if (created?.id) {
              B.movePlaylistToFolder(created.id, folder.id);
              openPlaylistInMain(created.id);
            }
          }),
        },
        { type: 'sep' },
        {
          icon: icBackspaceDel,
          label: 'Delete folder',
          danger: true,
          onClick: () => {
            B.deletePlaylistFolder(folder.id);
            renderSidebar();
          },
        },
      ], x, y);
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

      const entries = [];
      const likedTracks = getTracksForPlaylist('liked');
      if (TW.libFilter !== 'local' && TW.libFilter !== 'artists') {
        entries.push({
          id: 'liked',
          kind: 'playlist',
          title: 'Liked Songs',
          sub: `Playlist · ${B.S.spLikedCount || likedTracks.length} songs`,
          cover: likedTracks.find((x) => x.cover)?.cover || '',
        });
      }
      const locPl = B.getLocalSongsPlaylist();
      if (TW.libFilter === 'all' || TW.libFilter === 'local') {
        const locCount = locPl?.ids?.length || 0;
        entries.push({
          id: 'local_songs',
          kind: 'playlist',
          title: 'Local Songs',
          sub: locCount ? `Device · ${locCount} songs` : 'Upload MP3 / M4A / FLAC',
          cover: '',
        });
      }
      if (TW.libFilter === 'all' || TW.libFilter === 'playlists') {
        for (const pl of B.getAllPlaylists()) {
          entries.push({
            id: pl.id,
            kind: 'playlist',
            title: pl.name || 'Playlist',
            sub: `${pl.owner || 'Playlist'} · ${pl.count || (pl.ids ? pl.ids.length : 0)} songs`,
            cover: pl.cover || ((pl.ids || []).map((id) => B.getTrack(id)?.cover).find(Boolean) || ''),
          });
        }
      }
      const artistEntries = (TW.libFilter === 'all' || TW.libFilter === 'artists') && typeof B.getFollowedArtistsEntries === 'function'
        ? B.getFollowedArtistsEntries()
        : [];
      for (const ar of artistEntries) {
        entries.push({
          id: `art:${ar.name}`,
          kind: 'artist',
          artistData: ar,
          title: ar.name,
          sub: 'Artist',
          cover: ar.image || '',
        });
      }

      const pinnedList = Array.isArray(B.PR.pinnedPlIds) ? B.PR.pinnedPlIds : [];
      const folders = B.getPlaylistFolders();
      const folderMap = B.PR.plFolderMap || {};
      const sidebarSig = JSON.stringify({
        f: TW.libFilter,
        pins: pinnedList,
        fl: folders.map((x) => `${x.id}:${x.name}:${x.expanded !== false ? 1 : 0}`),
        fm: folderMap,
        items: entries.map((e) => `${e.id}|${e.kind}|${e.title}|${e.sub}|${e.cover}`),
      });
      if (plsBox.dataset.twSig === sidebarSig) {
        plsBox.querySelectorAll('.tw-pli').forEach((row) => {
          const isAct = row.dataset.plKind === 'artist'
            ? (TW.nav === 'library' && TW.openType === 'artist' && TW.openArtistName === row.dataset.artistName)
            : (TW.nav === 'library' && TW.openType === 'playlist' && TW.openPlId === row.dataset.plId);
          row.classList.toggle('on', isAct);
        });
        return;
      }
      plsBox.dataset.twSig = sidebarSig;
      B.clearEl(plsBox);

      const renderPlRow = (item) => {
        if (item.kind === 'artist') {
          const isArtActive = TW.nav === 'library' && TW.openType === 'artist' && TW.openArtistName === item.title;
          const artEl = B.el('div', { className: 'tw-art', style: 'border-radius:50%' });
          setArt(artEl, item.cover, item.title);
          const aRow = B.el('button', {
            type: 'button',
            className: `tw-pli ${isArtActive ? 'on' : ''}`.trim(),
            'data-pl-kind': 'artist',
            'data-artist-name': item.title,
            title: item.title,
          }, [
            artEl,
            B.el('div', { className: 'tw-pl-meta', style: 'min-width:0' }, [
              B.el('b', { text: item.title }),
              B.el('small', { text: 'Artist' }),
            ]),
          ]);
          aRow.addEventListener('click', () => openArtistInMain(item.title, item.artistData));
          return aRow;
        }
        const isActive = TW.nav === 'library' && TW.openType === 'playlist' && TW.openPlId === item.id;
        const pinned = B.isPlaylistPinned(item.id);
        const subChildren = [];
        if (pinned) {
          const pinIc = icPin(true);
          const wrap = B.el('span', { className: 'tw-pli-pin' }, [pinIc]);
          subChildren.push(wrap);
        }
        subChildren.push(item.sub);
        const row = B.el('button', { type: 'button', className: `tw-pli ${isActive ? 'on' : ''}`.trim(), 'data-pl-id': item.id, title: item.title }, [
          B.el('div', { className: 'tw-art' }),
          B.el('div', { className: 'tw-pl-meta', style: 'min-width:0' }, [
            B.el('b', { text: item.title }),
            B.el('small', null, subChildren),
          ]),
        ]);
        setArt(row.querySelector('.tw-art'), item.cover, item.title);
        row.addEventListener('click', () => openPlaylistInMain(item.id));
        row.addEventListener('contextmenu', (e) => {
          e.preventDefault();
          e.stopPropagation();
          openPlaylistContextMenu(item.id, e);
        });
        return row;
      };

      const pinnedItems = [];
      const folderItemsMap = new Map();
      const looseItems = [];
      for (const item of entries) {
        if (pinnedList.includes(item.id)) {
          pinnedItems.push(item);
        } else if (folderMap[item.id] && folders.some((f) => f.id === folderMap[item.id])) {
          const fid = folderMap[item.id];
          if (!folderItemsMap.has(fid)) folderItemsMap.set(fid, []);
          folderItemsMap.get(fid).push(item);
        } else {
          looseItems.push(item);
        }
      }
      pinnedItems.sort((a, b) => pinnedList.indexOf(a.id) - pinnedList.indexOf(b.id));

      for (const item of pinnedItems) {
        plsBox.appendChild(renderPlRow(item));
      }
      if (TW.libFilter !== 'local') {
        for (const f of folders) {
          const kids = folderItemsMap.get(f.id) || [];
          const fRow = B.el('button', { type: 'button', className: 'tw-folder-hd', title: f.name }, [
            B.el('div', { className: 'tw-folder-ic' }, [icFolder()]),
            B.el('div', { className: 'tw-pl-meta', style: 'min-width:0;flex:1' }, [
              B.el('b', { text: f.name || 'Folder', style: 'display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:13.5px' }),
              B.el('small', { text: `Folder · ${kids.length} playlist${kids.length === 1 ? '' : 's'}`, style: 'color:var(--tw-mute);font-size:12px' }),
            ]),
          ]);
          fRow.addEventListener('click', () => {
            f.expanded = !f.expanded;
            B.savePR();
            renderSidebar();
          });
          fRow.addEventListener('contextmenu', (e) => {
            e.preventDefault();
            e.stopPropagation();
            openFolderContextMenu(f, e);
          });
          plsBox.appendChild(fRow);
          if (f.expanded !== false && kids.length) {
            const subBox = B.el('div', { className: 'tw-folder-children' });
            for (const kid of kids) subBox.appendChild(renderPlRow(kid));
            plsBox.appendChild(subBox);
          }
        }
      }
      for (const item of looseItems) {
        plsBox.appendChild(renderPlRow(item));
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

        const isLocalRow = Boolean(tr.source === 'local' || String(tr.id || '').startsWith('loc'));
        const artistNode = B.el('small', {
          className: (!isLocalRow && tr.artist) ? 'tw-artist-link' : '',
          text: tr.artist || (isLocalRow ? 'Local audio' : 'Spotify'),
        });
        if (!isLocalRow && tr.artist) {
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
          const rect = moreBtn.getBoundingClientRect();
          openTrackContextMenu(tr, { x: rect.left, y: rect.bottom + 4 }, { playlistId: opts.playlistId || '' });
        });

        const albumText = tr.album || opts.fallbackAlbum || 'Spotify';
        const canOpenAlbum = Boolean(!isLocalRow && tr.album && albumText !== 'Spotify');
        const albumNode = B.el('div', {
          className: `tw-al ${canOpenAlbum ? 'tw-al-link' : ''}`.trim(),
          text: albumText,
        });
        if (canOpenAlbum) {
          albumNode.addEventListener('click', (e) => {
            e.stopPropagation();
            openAlbumInMain({
              id: tr.albumUri ? String(tr.albumUri).split(':').pop() : ('alb_' + B.hue(albumText)),
              uri: tr.albumUri || '',
              name: albumText,
              title: albumText,
              artist: tr.artist || 'Spotify',
              image: tr.cover || '',
              cover: tr.cover || '',
              _seedTrack: tr,
            });
          });
        }

        const row = B.el('div', {
          className: `tw-row ${isOn ? 'on' : ''}`.trim(),
          'data-track-id': tr.id || '',
          'data-track-uri': tr.uri || '',
          'data-track-title': tr.title || '',
          role: 'button',
          tabindex: '0',
        }, [
          B.el('div', { className: 'tw-n' }, [B.el('span', { text: String(idx + 1) }), playTri, eq]),
          B.el('div', { className: 'tw-ti' }, [
            artBox,
            B.el('div', { style: 'min-width:0' }, [B.el('b', { text: tr.title || 'Unknown Title' }), artistNode]),
          ]),
          albumNode,
          B.el('div', { className: 'tw-du-box' }, [likeBtn, B.el('span', { text: tr.dur ? B.fmt(tr.dur) : '--:--' }), moreBtn]),
        ]);

        const playRow = () => {
          if (row.classList.contains('on')) {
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
        row.addEventListener('contextmenu', (e) => {
          e.preventDefault();
          e.stopPropagation();
          openTrackContextMenu(tr, e, { playlistId: opts.playlistId || '' });
        });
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
      if (item.type === 'user' || String(item.uri || '').includes(':user:')) {
        const uid = String(item.uri || '').split(':').pop() || item.id || '';
        openProfileInMain(uid, item);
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
      const openAsPage = B.PR.externalPlOpenMode !== 'modal';
      if (String(item.uri || '').includes(':album:')) {
        const alObj = { id: item.id, uri: item.uri, name: item.title || item.name, title: item.title || item.name, artist: item.subtitle || item.artist || 'Album', image: item.cover || item.image || '', cover: item.cover || item.image || '' };
        if (openAsPage) openAlbumInMain(alObj);
        else B.openCatalogAlbumModal(alObj, false);
        return;
      }
      if (String(item.uri || '').includes(':playlist:')) {
        const plObj = { id: item.id, uri: item.uri, title: item.title || item.name, name: item.title || item.name, owner: item.subtitle || item.owner || 'Spotify', ownerId: item.ownerId || '', image: item.cover || item.image || '', cover: item.cover || item.image || '' };
        if (openAsPage) openExternalPlaylistInMain(plObj);
        else B.openCatalogPlaylistModal(plObj, false);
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
          btn.addEventListener('contextmenu', (e) => {
            e.preventDefault();
            e.stopPropagation();
            openPlaylistContextMenu(sc.id, e);
          });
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
            card.addEventListener('contextmenu', (e) => {
              const uri = String(item.uri || '');
              if (item.source === 'local' || item.type === 'track' || uri.includes(':track:')) {
                e.preventDefault();
                e.stopPropagation();
                const tid = item.id || uri.split(':').pop();
                const tr = B.getTrack(tid) || { id: tid, uri, title: item.title || item.name, artist: item.subtitle || item.artist || '', cover: item.cover || '' };
                openTrackContextMenu(tr, e);
              } else if (uri.includes(':playlist:') || (item.id && B.findPlaylist(item.id))) {
                e.preventDefault();
                e.stopPropagation();
                openPlaylistContextMenu(B.findPlaylist(item.id) || { id: item.id, uri, name: item.title || item.name, owner: item.subtitle || 'Spotify', cover: item.cover || '' }, e);
              }
            });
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
        renderTrackRowList(rWrap, recentTracks, { preserveOrder: true });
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
        renderTrackRowList(listBox, tracks.slice(0, 12), { preserveOrder: true });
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
          const alTitle = al.name || al.title || 'Album';
          const alCover = al.image || al.cover || '';
          const art = B.el('div', { className: 'tw-art' });
          setArt(art, alCover, alTitle);
          const card = B.el('button', { type: 'button', className: 'tw-card' }, [
            art,
            B.el('b', { text: alTitle }),
            B.el('small', { text: al.artist || 'Album' }),
          ]);
          card.addEventListener('click', () => openCatalogEntry({ ...al, type: 'album', uri: al.uri || (al.id ? `spotify:album:${al.id}` : ''), name: alTitle, title: alTitle, subtitle: al.artist || 'Album', image: alCover, cover: alCover }));
          alGrid.appendChild(card);
        }
        sec.appendChild(alGrid);
      }

      const playlists = TW.searchCatalog.playlists || [];
      if (playlists.length) {
        sec.appendChild(B.el('div', { className: 'tw-sec-hd' }, [B.el('h2', { style: 'font-size:16px', text: 'Playlists' })]));
        const plGrid = B.el('div', { className: 'tw-card-grid' });
        for (const p of playlists.slice(0, 6)) {
          const plTitle = p.name || p.title || 'Playlist';
          const plCover = p.image || p.cover || '';
          const art = B.el('div', { className: 'tw-art' });
          setArt(art, plCover, plTitle);
          const card = B.el('button', { type: 'button', className: 'tw-card' }, [
            art,
            B.el('b', { text: plTitle }),
            B.el('small', { text: p.owner || 'Playlist' }),
          ]);
          card.addEventListener('click', () => openCatalogEntry({ ...p, type: 'playlist', uri: p.uri || (p.id ? `spotify:playlist:${p.id}` : ''), name: plTitle, title: plTitle, subtitle: p.owner || 'Playlist', ownerId: p.ownerId || '', image: plCover, cover: plCover }));
          card.addEventListener('contextmenu', (e) => {
            e.preventDefault();
            e.stopPropagation();
            openPlaylistContextMenu(B.findPlaylist(p.id) || { id: p.id, uri: p.uri, name: plTitle, owner: p.owner || 'Spotify', ownerId: p.ownerId || '', cover: plCover, isSpotify: true }, e);
          });
          plGrid.appendChild(card);
        }
        sec.appendChild(plGrid);
      }

      const users = TW.searchCatalog.users || [];
      if (users.length) {
        sec.appendChild(B.el('div', { className: 'tw-sec-hd' }, [B.el('h2', { style: 'font-size:16px', text: 'Profiles' })]));
        const uGrid = B.el('div', { className: 'tw-card-grid' });
        for (const u of users.slice(0, 6)) {
          const uName = u.displayName || u.name || u.id || 'Profile';
          const art = B.el('div', { className: 'tw-art', style: 'border-radius:50%' });
          setArt(art, u.image || '', uName);
          const card = B.el('button', { type: 'button', className: 'tw-card tw-artist-rel-card' }, [
            art,
            B.el('b', { text: uName }),
            B.el('small', { text: 'Profile' }),
          ]);
          card.addEventListener('click', () => openProfileInMain(u.id || uName, { displayName: uName, image: u.image || '' }));
          uGrid.appendChild(card);
        }
        sec.appendChild(uGrid);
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
      const knownSec = rawTracks.reduce((acc, x) => acc + (Number(x.dur) || 0), 0);
      const cachedSec = isLiked ? Number(B.S.spLikedTotalDur || 0) : Number(pl?.totalDur || 0);
      const totalCount = isLiked ? (B.S.spLikedCount || rawTracks.length) : (pl?.count || rawTracks.length);
      const totalSec = knownSec > 0
        ? (totalCount > rawTracks.length && rawTracks.length > 0
          ? Math.round(knownSec + (totalCount - rawTracks.length) * (knownSec / rawTracks.length))
          : knownSec)
        : cachedSec;
      const mins = Math.round(totalSec / 60);
      const durText = mins >= 60 ? `${Math.floor(mins / 60)} hr ${mins % 60} min` : (mins ? `${mins} min` : '');

      const [hc1, hc2] = B.trackColors({ title, cover });
      applyRootPalette(hc1, hc2);

      const heroKey = `${plId}|${cover}`;
      const doHeroPulse = TW._lastHeroKey !== heroKey;
      TW._lastHeroKey = heroKey;
      const heroArt = B.el('div', { className: 'tw-art' });
      setArt(heroArt, cover, title, doHeroPulse);
      const canClickOwner = !isLocal && owner && owner !== 'Playlist' && (isLiked || owner.toLowerCase() !== 'spotify' || pl?.ownerId);
      const byNode = B.el('div', { className: `tw-by ${canClickOwner ? 'tw-by-link' : ''}`.trim(), text: owner });
      if (canClickOwner) {
        byNode.title = `View ${owner}'s profile`;
        byNode.addEventListener('click', () => {
          openProfileInMain(isLiked ? '' : (pl?.ownerId || owner), { displayName: owner });
        });
      }
      const heroSec = B.el('section', { className: 'tw-hero' }, [
        heroArt,
        B.el('div', { className: 'tw-meta' }, [
          B.el('h1', { text: title }),
          byNode,
          B.el('div', { className: 'tw-sub', text: `${totalCount} songs${durText ? ` · ${durText}` : ''}` }),
        ]),
      ]);
      heroSec.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        e.stopPropagation();
        openPlaylistContextMenu(plId, e);
      });
      body.appendChild(heroSec);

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
          if (isLocal) B.uploadLocalSongsToPlaylist('local_songs');
          else B.openAddSongsToPlaylistModal();
        });
        actChildren.push(addBtn);

        if (!isLocal) {
          const upPlBtn = B.el('button', { type: 'button', className: 'tw-chip-badge', text: '+ Upload Audio' });
          upPlBtn.addEventListener('click', () => B.uploadLocalSongsToPlaylist(plId));
          actChildren.push(upPlBtn);

          const editBtn = B.el('button', { type: 'button', className: 'tw-chip-badge', text: 'Edit Playlist' });
          editBtn.addEventListener('click', () => B.openChordlyEditPlaylistModal(pl));
          actChildren.push(editBtn);
        }
      }
      const plMoreBtn = B.el('button', { type: 'button', className: 'tw-ic', title: 'More options for playlist', text: '⋯', style: 'font-size:20px;font-weight:700' });
      plMoreBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const r = plMoreBtn.getBoundingClientRect();
        openPlaylistContextMenu(plId, { x: r.left, y: r.bottom + 4 });
      });
      actChildren.push(plMoreBtn);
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
        playlistId: plId,
        fallbackAlbum: title,
        emptyText: TW.playlistSearch
          ? 'No songs match that filter. Press Enter to search Spotify globally.'
          : (isLocal ? 'No local songs yet — click "+ Import Local Audio" above to upload MP3, M4A, WAV, or FLAC files.' : (pl?.isSpotify ? 'Loading playlist tracks from Spotify…' : 'Empty playlist — add songs above.')),
      });
      body.appendChild(listWrap);
    }

    function renderArtistInMain(body) {
      const cleanName = String(TW.openArtistName || 'Artist').split(',')[0].trim() || 'Artist';
      const infoOpt = TW.openArtistInfo || null;
      const cached = B.getArtistCache?.(cleanName) || null;
      const matchingTracks = B.S.tracks.filter((t) =>
        String(t.artist || '').split(',').some((p) => p.trim().toLowerCase() === cleanName.toLowerCase())
      );
      const seedTrack = matchingTracks[0]
        ? { ...matchingTracks[0], artist: cleanName }
        : { title: cleanName, artist: cleanName, artistUri: infoOpt?.uri || '', cover: infoOpt?.image || '' };

      const initImg = (cached && !cached.unverified && cached.image) || infoOpt?.image || matchingTracks.find((x) => x.cover)?.cover || '';
      const [ac1, ac2] = B.trackColors({ title: cleanName, cover: initImg });
      applyRootPalette(ac1, ac2);

      const wrap = B.el('div', { className: 'tw-artist-wrap' });
      const bgBox = B.el('div', { className: 'tw-artist-bg' });
      const setHeroImg = (imgUrl) => {
        B.clearEl(bgBox);
        if (imgUrl) {
          const img = B.el('img', { src: imgUrl, alt: cleanName });
          img.addEventListener('error', () => {
            B.clearEl(bgBox);
            bgBox.appendChild(B.el('div', { className: 'tw-artist-bg-fallback' }));
          });
          bgBox.appendChild(img);
        } else {
          bgBox.appendChild(B.el('div', { className: 'tw-artist-bg-fallback' }));
        }
      };
      setHeroImg(initImg);

      const verBadge = B.el('div', {
        className: 'tw-artist-verified',
        style: `display:${cached && cached.verified ? 'inline-flex' : 'none'}`,
        text: '✓ Verified Artist',
      });
      const lstEl = B.el('div', {
        className: 'tw-artist-lst',
        text: cached?.monthlyListeners > 0
          ? `${Number(cached.monthlyListeners).toLocaleString()} monthly listeners`
          : `${matchingTracks.length} track${matchingTracks.length === 1 ? '' : 's'} in library`,
      });

      const playFab = B.el('button', { type: 'button', className: 'tw-fab', 'aria-label': 'Play Artist' }, [icPlay()]);
      const shufBtn = B.el('button', {
        type: 'button',
        className: `tw-ic ${(B.S.shuffleMode || 'off') !== 'off' ? 'on' : ''}`.trim(),
        'aria-label': 'Shuffle',
      }, [icShuf()]);
      shufBtn.addEventListener('click', () => {
        const mode = B.cycleShuffleMode();
        shufBtn.classList.toggle('on', mode !== 'off');
      });

      const isArtistFol = () => Array.isArray(B.PR.followedArtists) && B.PR.followedArtists.includes(cleanName.toLowerCase());
      const folBtn = B.el('button', {
        type: 'button',
        className: `tw-chip-badge ${isArtistFol() ? 'on' : ''}`.trim(),
        text: isArtistFol() ? 'Following' : 'Follow',
      });
      let activeArtistUri = cached?.uri || infoOpt?.uri || seedTrack.artistUri || '';
      folBtn.addEventListener('click', () => {
        const nowFol = B.toggleFollowArtist(cleanName, activeArtistUri);
        folBtn.textContent = nowFol ? 'Following' : 'Follow';
        folBtn.classList.toggle('on', nowFol);
      });

      wrap.appendChild(B.el('section', { className: 'tw-artist-hero' }, [
        bgBox,
        B.el('div', { className: 'tw-artist-shade' }),
        B.el('div', { className: 'tw-artist-fg' }, [
          B.el('div', { style: 'min-width:0;flex:1' }, [
            verBadge,
            B.el('h1', { text: cleanName }),
            lstEl,
          ]),
          B.el('div', { className: 'tw-artist-acts' }, [playFab, shufBtn, folBtn]),
        ]),
      ]));

      const secTracks = B.el('div', { className: 'tw-sec', style: 'padding-top:8px' });
      const secAlbums = B.el('div', { className: 'tw-sec', style: 'padding-top:8px' });
      const secRelated = B.el('div', { className: 'tw-sec', style: 'padding-top:8px' });
      const secAbout = B.el('div', { className: 'tw-sec', style: 'padding-top:8px;padding-bottom:32px' });

      const paintTracks = (tracks) => {
        B.clearEl(secTracks);
        const listTracks = (tracks || []).slice(0, 15);
        playFab.onclick = () => {
          if (!listTracks.length) return B.toast('No songs loaded yet for this artist');
          const startIdx = (B.S.shuffleMode || 'off') !== 'off' ? Math.floor(Math.random() * listTracks.length) : 0;
          B.playIds(listTracks.map((x) => x.id), startIdx);
        };
        if (!listTracks.length) {
          secTracks.appendChild(B.el('div', { className: 'tw-empty', text: 'Loading top songs…' }));
          return;
        }
        secTracks.appendChild(B.el('div', { className: 'tw-sec-hd' }, [B.el('h2', { text: 'Top Songs' })]));
        const listBox = B.el('div', { className: 'tw-list', style: 'padding:0' });
        renderTrackRowList(listBox, listTracks, { oneOff: false, fallbackAlbum: cleanName });
        secTracks.appendChild(listBox);
      };

      const paintAlbums = (albums) => {
        B.clearEl(secAlbums);
        if (!Array.isArray(albums) || !albums.length) return;
        secAlbums.appendChild(B.el('div', { className: 'tw-sec-hd' }, [B.el('h2', { text: 'Albums & Discography' })]));
        const grid = B.el('div', { className: 'tw-card-grid' });
        for (const al of albums.slice(0, 14)) {
          const alTitle = al.name || al.title || 'Album';
          const alImg = al.image || al.cover || '';
          const art = B.el('div', { className: 'tw-art' });
          setArt(art, alImg, alTitle);
          const sub = `${al.releaseDate ? String(al.releaseDate).slice(0, 4) : 'Release'}${al.totalTracks ? ` · ${al.totalTracks} songs` : ''}`;
          const card = B.el('button', { type: 'button', className: 'tw-card' }, [
            art,
            B.el('b', { text: alTitle }),
            B.el('small', { text: sub }),
          ]);
          card.addEventListener('click', () => openAlbumInMain({ ...al, name: alTitle, image: alImg, artist: al.artist || cleanName }));
          grid.appendChild(card);
        }
        secAlbums.appendChild(grid);
      };

      const paintRelated = (related) => {
        B.clearEl(secRelated);
        if (!Array.isArray(related) || !related.length) return;
        secRelated.appendChild(B.el('div', { className: 'tw-sec-hd' }, [B.el('h2', { text: 'Fans also like' })]));
        const grid = B.el('div', { className: 'tw-card-grid' });
        for (const ra of related.slice(0, 12)) {
          const art = B.el('div', { className: 'tw-art', style: 'border-radius:50%' });
          setArt(art, ra.image || '', ra.name || 'Artist');
          const card = B.el('button', { type: 'button', className: 'tw-card tw-artist-rel-card' }, [
            art,
            B.el('b', { text: ra.name || 'Artist' }),
            B.el('small', { text: 'Artist' }),
          ]);
          card.addEventListener('click', () => openArtistInMain(ra.name, { uri: ra.uri, id: ra.id, name: ra.name, image: ra.image }));
          grid.appendChild(card);
        }
        secRelated.appendChild(grid);
      };

      const paintAbout = (info) => {
        B.clearEl(secAbout);
        const bio = info?.bio || '';
        const lst = Number(info?.monthlyListeners || 0);
        if (!bio && !lst) return;
        secAbout.appendChild(B.el('div', { className: 'tw-sec-hd' }, [B.el('h2', { text: 'About' })]));
        secAbout.appendChild(B.el('div', { className: 'tw-artist-about' }, [
          ...(lst > 0 ? [B.el('div', { className: 'tw-artist-about-lbl', text: `${lst.toLocaleString()} monthly listeners` })] : []),
          ...(bio ? [B.el('p', { style: 'font-size:13.5px;margin:0', text: bio })] : []),
        ]));
      };

      paintTracks(cached && !cached.unverified && cached.topTracks?.length ? cached.topTracks : matchingTracks);
      if (cached && !cached.unverified) {
        paintAlbums(cached.albums);
        paintRelated(cached.relatedArtists);
        paintAbout(cached);
      }
      wrap.appendChild(secTracks);
      wrap.appendChild(secAlbums);
      wrap.appendChild(secRelated);
      wrap.appendChild(secAbout);
      body.appendChild(wrap);

      B.fetchArtistDetails(seedTrack).then((info) => {
        if (!info || !wrap.isConnected) return;
        if (info.uri) activeArtistUri = info.uri;
        if (info.image) {
          setHeroImg(info.image);
          const [nc1, nc2] = B.trackColors({ title: cleanName, cover: info.image });
          applyRootPalette(nc1, nc2);
        }
        if (info.verified) verBadge.style.display = 'inline-flex';
        if (info.monthlyListeners > 0) {
          lstEl.textContent = `${Number(info.monthlyListeners).toLocaleString()} monthly listeners`;
        }
        if (typeof info.followed === 'boolean') {
          folBtn.textContent = info.followed ? 'Following' : 'Follow';
          folBtn.classList.toggle('on', info.followed);
        }
        const mergedTracks = [];
        const seenT = new Set();
        for (const tr of [...(info.topTracks || []), ...matchingTracks]) {
          if (tr?.id && !seenT.has(tr.id)) {
            seenT.add(tr.id);
            mergedTracks.push(tr);
          }
        }
        paintTracks(mergedTracks);
        paintAlbums(info.albums);
        paintRelated(info.relatedArtists);
        paintAbout(info);
      }).catch(() => { });
    }

    function renderAlbumInMain(body) {
      const al = TW.openAlbumInfo;
      if (!al) return renderPlaylistInMain(body);
      const title = al.name || al.title || 'Album';
      const artist = al.artist || 'Spotify';
      const cover = al.image || al.cover || '';
      const [hc1, hc2] = B.trackColors({ title, cover });
      applyRootPalette(hc1, hc2);

      const heroArt = B.el('div', { className: 'tw-art' });
      setArt(heroArt, cover, title, true);
      const subEl = B.el('div', { className: 'tw-sub', text: `Album${al.releaseDate ? ` · ${String(al.releaseDate).slice(0, 4)}` : ''}` });
      const byNode = B.el('div', { className: `tw-by ${artist && artist !== 'Spotify' ? 'tw-by-link' : ''}`.trim(), text: artist });
      if (artist && artist !== 'Spotify') {
        byNode.addEventListener('click', () => openArtistInMain(artist.split(',')[0].trim()));
      }
      body.appendChild(B.el('section', { className: 'tw-hero' }, [
        heroArt,
        B.el('div', { className: 'tw-meta' }, [
          B.el('h1', { text: title }),
          byNode,
          subEl,
        ]),
      ]));

      const listWrap = B.el('div', { className: 'tw-list' }, [
        B.el('div', { className: 'tw-head' }, [
          B.el('span', { style: 'text-align:center', text: '#' }),
          B.el('span', { text: 'Title' }),
          B.el('span', { text: 'Album' }),
          B.el('span', { style: 'text-align:right', text: 'Time' }),
        ]),
      ]);
      const playFab = B.el('button', { type: 'button', className: 'tw-fab', 'aria-label': 'Play album' }, [icPlay()]);
      const shufBtn = B.el('button', { type: 'button', className: 'tw-ic', 'aria-label': 'Shuffle' }, [icShuf()]);
      body.appendChild(B.el('div', { className: 'tw-acts' }, [playFab, shufBtn]));
      listWrap.appendChild(B.el('div', { className: 'tw-empty', text: 'Loading album tracks…' }));
      body.appendChild(listWrap);

      (async () => {
        let resolvedAl = al;
        if ((!al.uri || String(al.id || '').startsWith('alb_')) && al._seedTrack && typeof B.resolveTrackAlbumInfo === 'function') {
          const info = await B.resolveTrackAlbumInfo(al._seedTrack).catch(() => null);
          if (info && (info.uri || info.id)) resolvedAl = { ...al, ...info };
        }
        return { resolvedAl, tracks: await B.fetchAlbumTracks(resolvedAl) };
      })().then(({ resolvedAl, tracks }) => {
        if (!listWrap.isConnected) return;
        const head = listWrap.firstElementChild;
        B.clearEl(listWrap);
        if (head) listWrap.appendChild(head);
        if (resolvedAl.image && !cover) setArt(heroArt, resolvedAl.image, title, false);
        subEl.textContent = `Album${resolvedAl.releaseDate ? ` · ${String(resolvedAl.releaseDate).slice(0, 4)}` : ''} · ${tracks.length} songs`;
        renderTrackRowList(listWrap, tracks, { contextUri: resolvedAl.uri || undefined, fallbackAlbum: title, emptyText: 'No album tracks found.' });
        playFab.addEventListener('click', () => {
          if (tracks.length) B.playIds(tracks.map((x) => x.id), 0, { contextUri: resolvedAl.uri || undefined });
        });
        shufBtn.addEventListener('click', () => {
          if (!tracks.length) return;
          if (B.S.shuffleMode === 'off') B.setShuffleMode('shuffle');
          B.playIds(tracks.map((x) => x.id), Math.floor(Math.random() * tracks.length), { contextUri: resolvedAl.uri || undefined });
        });
      }).catch(() => { });
    }

    function renderRadioInMain(body) {
      const seed = TW.openRadioSeed;
      if (!seed) return renderPlaylistInMain(body);
      const title = `${seed.title} Radio`;
      const cover = seed.cover || '';
      const [hc1, hc2] = B.trackColors({ title, cover });
      applyRootPalette(hc1, hc2);

      const heroArt = B.el('div', { className: 'tw-art' });
      setArt(heroArt, cover, title, true);
      const subEl = B.el('div', { className: 'tw-sub', text: 'Generating Spotify radio mix…' });
      body.appendChild(B.el('section', { className: 'tw-hero' }, [
        heroArt,
        B.el('div', { className: 'tw-meta' }, [
          B.el('h1', { text: title }),
          B.el('div', { className: 'tw-by', text: `Based on ${seed.artist || seed.title}` }),
          subEl,
        ]),
      ]));

      const listWrap = B.el('div', { className: 'tw-list' }, [
        B.el('div', { className: 'tw-head' }, [
          B.el('span', { style: 'text-align:center', text: '#' }),
          B.el('span', { text: 'Title' }),
          B.el('span', { text: 'Album' }),
          B.el('span', { style: 'text-align:right', text: 'Time' }),
        ]),
      ]);
      const playFab = B.el('button', { type: 'button', className: 'tw-fab', 'aria-label': 'Play radio' }, [icPlay()]);
      const shufBtn = B.el('button', { type: 'button', className: 'tw-ic', 'aria-label': 'Shuffle' }, [icShuf()]);
      body.appendChild(B.el('div', { className: 'tw-acts' }, [playFab, shufBtn]));
      listWrap.appendChild(B.el('div', { className: 'tw-empty', text: 'Loading radio tracks…' }));
      body.appendChild(listWrap);

      B.fetchSongRadioTracks(seed).then((tracks) => {
        if (!listWrap.isConnected) return;
        const head = listWrap.firstElementChild;
        B.clearEl(listWrap);
        if (head) listWrap.appendChild(head);
        subEl.textContent = `Song Radio · ${tracks.length} songs`;
        renderTrackRowList(listWrap, tracks, { oneOff: false, emptyText: 'Could not load radio tracks for this song.' });
        playFab.addEventListener('click', () => {
          if (tracks.length) B.playIds(tracks.map((x) => x.id), 0);
        });
        shufBtn.addEventListener('click', () => {
          if (!tracks.length) return;
          if (B.S.shuffleMode === 'off') B.setShuffleMode('shuffle');
          B.playIds(tracks.map((x) => x.id), Math.floor(Math.random() * tracks.length));
        });
      }).catch(() => { });
    }

    function renderExternalPlaylistInMain(body) {
      const ext = TW.openExtPl;
      if (!ext) return renderPlaylistInMain(body);
      const pid = ext.id || (ext.uri ? String(ext.uri).split(':').pop() : '');
      const uri = ext.uri || (pid ? `spotify:playlist:${pid}` : '');
      const meta = ext._meta || {};
      const title = meta.title || ext.name || ext.title || 'Playlist';
      const owner = meta.owner || ext.owner || ext.subtitle || 'Spotify';
      const ownerId = meta.ownerId || ext.ownerId || '';
      const cover = meta.cover || ext.image || ext.cover || '';
      const [hc1, hc2] = B.trackColors({ title, cover });
      applyRootPalette(hc1, hc2);

      const heroKey = `ext:${pid || uri}|${cover}`;
      const heroArt = B.el('div', { className: 'tw-art' });
      setArt(heroArt, cover, title, TW._lastHeroKey !== heroKey);
      TW._lastHeroKey = heroKey;

      const byNode = B.el('div', { className: 'tw-by' + (owner && owner.toLowerCase() !== 'spotify' || ownerId ? ' tw-by-link' : ''), text: owner });
      if (ownerId || (owner && owner.toLowerCase() !== 'spotify')) {
        byNode.addEventListener('click', () => openProfileInMain(ownerId || owner, { displayName: owner }));
      }
      const subEl = B.el('div', { className: 'tw-sub', text: 'Loading tracks…' });
      const heroSec = B.el('section', { className: 'tw-hero' }, [
        heroArt,
        B.el('div', { className: 'tw-meta' }, [
          B.el('div', { className: 'tw-prof-badge', text: 'Playlist' }),
          B.el('h1', { text: title }),
          byNode,
          subEl,
        ]),
      ]);
      heroSec.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        e.stopPropagation();
        openPlaylistContextMenu({ id: pid, uri, name: title, owner, ownerId, cover, editable: false }, e);
      });
      body.appendChild(heroSec);

      const playFab = B.el('button', { type: 'button', className: 'tw-fab', 'aria-label': 'Play' }, [icPlay()]);
      const shufBtn = B.el('button', { type: 'button', className: 'tw-ic', 'aria-label': 'Shuffle' }, [icShuf()]);
      let inLib = Boolean(pid && B.findPlaylist(pid));
      const libBtn = B.el('button', {
        type: 'button',
        className: `tw-chip-badge ${inLib ? 'on' : ''}`.trim(),
        text: inLib ? '✓ In Your Library' : '+ Add to Library',
      });
      libBtn.addEventListener('click', async () => {
        libBtn.disabled = true;
        const saved = await B.togglePlaylistInLibrary(ext);
        libBtn.disabled = false;
        inLib = Boolean(saved);
        libBtn.textContent = inLib ? '✓ In Your Library' : '+ Add to Library';
        libBtn.classList.toggle('on', inLib);
        renderSidebar();
      });
      const moreBtn = B.el('button', { type: 'button', className: 'tw-ic', title: 'More options', text: '⋯', style: 'font-size:20px;font-weight:700' });
      moreBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const r = moreBtn.getBoundingClientRect();
        openPlaylistContextMenu({ id: pid, uri, name: title, owner, ownerId, cover, editable: false }, { x: r.left, y: r.bottom + 4 });
      });
      body.appendChild(B.el('div', { className: 'tw-acts' }, [playFab, shufBtn, libBtn, moreBtn]));

      const listWrap = B.el('div', { className: 'tw-list' }, [
        B.el('div', { className: 'tw-head' }, [
          B.el('span', { style: 'text-align:center', text: '#' }),
          B.el('span', { text: 'Title' }),
          B.el('span', { text: 'Album' }),
          B.el('span', { style: 'text-align:right', text: 'Time' }),
        ]),
      ]);
      listWrap.appendChild(B.el('div', { className: 'tw-empty', text: 'Loading tracks from Spotify…' }));
      body.appendChild(listWrap);

      B.fetchExternalPlaylistTracks(ext).then((tracks) => {
        if (!listWrap.isConnected) return;
        const m = ext._meta || {};
        if (m.cover && !cover) setArt(heroArt, m.cover, title, false);
        if (m.owner && m.owner !== owner) byNode.textContent = m.owner;
        const totalSec = tracks.reduce((acc, x) => acc + (Number(x.dur) || 0), 0);
        const mins = Math.round(totalSec / 60);
        const durText = mins >= 60 ? `${Math.floor(mins / 60)} hr ${mins % 60} min` : (mins ? `${mins} min` : '');
        subEl.textContent = `${m.totalCount || tracks.length} songs${durText ? ` · ${durText}` : ''}`;

        const head = listWrap.firstElementChild;
        B.clearEl(listWrap);
        if (head) listWrap.appendChild(head);
        renderTrackRowList(listWrap, tracks, { contextUri: uri || undefined, fallbackAlbum: title, emptyText: 'No tracks available for this playlist.' });
        playFab.addEventListener('click', () => {
          if (tracks.length) B.playIds(tracks.map((x) => x.id), 0, { contextUri: uri || undefined });
          else if (uri) B.startSpotifyPlayback({ id: pid, uri, title, owner, cover });
        });
        shufBtn.addEventListener('click', () => {
          if (!tracks.length) return;
          if (B.S.shuffleMode === 'off') B.setShuffleMode('shuffle');
          B.playIds(tracks.map((x) => x.id), Math.floor(Math.random() * tracks.length), { contextUri: uri || undefined });
        });
      }).catch(() => { });
    }

    function renderProfileInMain(body) {
      const targetId = TW.openProfileId || '';
      const infoOpt = TW.openProfileInfo || null;
      const isOwn = !targetId || (B.AUTH?.username && targetId.toLowerCase() === String(B.AUTH.username).toLowerCase());
      const initName = isOwn ? (B.AUTH?.displayName || B.AUTH?.username || 'Your Profile') : (infoOpt?.displayName || targetId || 'Spotify User');
      const initImg = isOwn ? (B.AUTH?.pfpUrl || '') : (infoOpt?.image || '');
      const [pc1, pc2] = B.trackColors({ title: initName, cover: initImg });
      applyRootPalette(pc1, pc2);

      const avBox = B.el('div', { className: 'tw-prof-av' });
      const drawAv = (url, nm) => {
        B.clearEl(avBox);
        if (url) {
          const im = B.el('img', { src: url, alt: nm });
          im.addEventListener('error', () => { B.clearEl(avBox); avBox.textContent = (nm || 'S')[0].toUpperCase(); });
          avBox.appendChild(im);
        } else {
          avBox.textContent = (nm || 'S')[0].toUpperCase();
        }
      };
      drawAv(initImg, initName);

      const nameEl = B.el('h1', { text: initName });
      const statsEl = B.el('div', { className: 'tw-prof-stats', text: isOwn ? 'Loading your profile & public playlists…' : 'Loading profile…' });
      const heroSec = B.el('section', {
        className: 'tw-prof-hero',
        style: `background: linear-gradient(180deg, ${pc1} 0%, ${pc2}66 72%, transparent 100%)`,
      }, [
        avBox,
        B.el('div', { className: 'tw-prof-meta' }, [
          B.el('div', { className: 'tw-prof-badge', text: 'Profile' }),
          nameEl,
          statsEl,
        ]),
      ]);
      body.appendChild(heroSec);

      const actsRow = B.el('div', { className: 'tw-prof-acts' });
      if (isOwn) {
        const acctBtn = B.el('button', { type: 'button', className: 'tw-chip-badge on', text: 'Account Settings ↗' });
        acctBtn.addEventListener('click', () => B.openAccountOverviewPage());
        const setBtn = B.el('button', { type: 'button', className: 'tw-ic-btn', title: 'App Settings & Audio FX' }, [icSettings()]);
        setBtn.addEventListener('click', () => openSettingsInMain());
        const swBtn = B.el('button', { type: 'button', className: 'tw-chip-badge', text: 'Switch Account' });
        swBtn.addEventListener('click', () => {
          if (B.AUTH?.isAnonymous === false) B.openAccountSwitcherModal();
          else B.startSpotifyLoginFlow();
        });
        const stBtn = B.el('button', { type: 'button', className: 'tw-chip-badge', text: 'Stats' });
        stBtn.addEventListener('click', () => B.openListeningStatsModal());
        const authBtn = B.el('button', { type: 'button', className: 'tw-chip-badge', text: B.AUTH?.isAnonymous === false ? 'Sign Out' : 'Sign In' });
        authBtn.addEventListener('click', () => {
          if (B.AUTH?.isAnonymous === false) B.ACT.sp_logout();
          else B.startSpotifyLoginFlow();
        });
        actsRow.append(acctBtn, setBtn, swBtn, stBtn, authBtn);
      } else {
        const copyProfBtn = B.el('button', { type: 'button', className: 'tw-chip-badge', text: 'Copy Profile Link' });
        copyProfBtn.addEventListener('click', async () => {
          const url = `https://open.spotify.com/user/${encodeURIComponent(targetId)}`;
          try { await navigator.clipboard?.writeText(url); B.toast('Profile link copied'); } catch { B.toast(url); }
        });
        actsRow.append(copyProfBtn);
      }
      body.appendChild(actsRow);

      const contentSec = B.el('div', { className: 'tw-sec' });
      body.appendChild(contentSec);

      B.fetchSpotifyUserProfile(targetId).then((prof) => {
        if (!contentSec.isConnected || !prof) return;
        nameEl.textContent = prof.displayName || initName;
        if (prof.image) {
          drawAv(prof.image, prof.displayName || initName);
          const [nc1, nc2] = B.trackColors({ title: prof.displayName || initName, cover: prof.image });
          heroSec.style.background = `linear-gradient(180deg, ${nc1} 0%, ${nc2}66 72%, transparent 100%)`;
        }
        const plCount = prof.totalPublicPlaylists || prof.playlists.length;
        statsEl.textContent = `${plCount} Public Playlist${plCount === 1 ? '' : 's'} · ${Number(prof.followersCount || 0).toLocaleString()} Follower${prof.followersCount === 1 ? '' : 's'} · ${Number(prof.followingCount || 0).toLocaleString()} Following`;

        B.clearEl(contentSec);
        const drawPersonGrid = (secTitle, list, fallbackRole, emptySub = '') => {
          if (!list || !list.length) return;
          let expanded = false;
          const hdRight = list.length > 8
            ? B.el('button', { type: 'button', className: 'tw-prof-showall', text: 'Show all' })
            : null;
          contentSec.appendChild(B.el('div', { className: 'tw-sec-hd', style: 'margin-top:24px' }, [
            B.el('h2', { text: secTitle }),
            ...(hdRight ? [hdRight] : []),
          ]));
          if (emptySub) contentSec.appendChild(B.el('div', { className: 'tw-prof-sec-sub', text: emptySub }));
          const aGrid = B.el('div', { className: 'tw-prof-grid' });
          const renderCards = () => {
            B.clearEl(aGrid);
            const slice = expanded ? list : list.slice(0, 8);
            for (const item of slice) {
              const nm = item.displayName || item.name || 'User';
              const isArtist = item.type === 'artist' || String(item.uri || '').includes(':artist:');
              const art = B.el('div', { className: 'tw-art', style: 'border-radius:50%' });
              setArt(art, item.image || '', nm);
              const card = B.el('button', { type: 'button', className: 'tw-card tw-artist-rel-card' }, [
                art,
                B.el('b', { text: nm }),
                B.el('small', { text: isArtist ? 'Artist' : (fallbackRole || 'Profile') }),
              ]);
              card.addEventListener('click', () => {
                if (isArtist) openArtistInMain(nm, item);
                else openProfileInMain(item.id || nm, { displayName: nm, image: item.image || '' });
              });
              aGrid.appendChild(card);
            }
          };
          renderCards();
          if (hdRight) {
            hdRight.addEventListener('click', () => {
              expanded = !expanded;
              hdRight.textContent = expanded ? 'Show less' : 'Show all';
              renderCards();
            });
          }
          contentSec.appendChild(aGrid);
        };

        // 1. Top artists this month (own profile)
        if (prof.isSelf && prof.topArtists && prof.topArtists.length) {
          drawPersonGrid('Top artists this month', prof.topArtists, 'Artist', 'Only visible to you');
        }

        // 2. Top tracks this month (own profile)
        if (prof.isSelf && prof.topTracks && prof.topTracks.length) {
          contentSec.appendChild(B.el('div', { className: 'tw-sec-hd', style: 'margin-top:24px' }, [B.el('h2', { text: 'Top tracks this month' })]));
          contentSec.appendChild(B.el('div', { className: 'tw-prof-sec-sub', text: 'Only visible to you' }));
          const tWrap = B.el('div', { className: 'tw-list', style: 'padding:0' });
          renderTrackRowList(tWrap, prof.topTracks.slice(0, 6), { preserveOrder: true });
          contentSec.appendChild(tWrap);
        }

        // 3. Public Playlists
        let plExpanded = false;
        const plShowAll = prof.playlists.length > 8
          ? B.el('button', { type: 'button', className: 'tw-prof-showall', text: 'Show all' })
          : null;
        contentSec.appendChild(B.el('div', { className: 'tw-sec-hd', style: prof.isSelf && (prof.topArtists?.length || prof.topTracks?.length) ? 'margin-top:24px' : '' }, [
          B.el('h2', { text: 'Public Playlists' }),
          ...(plShowAll ? [plShowAll] : []),
        ]));
        if (prof.playlists.length) {
          const grid = B.el('div', { className: 'tw-prof-grid' });
          const drawPlGrid = () => {
            B.clearEl(grid);
            const slice = plExpanded ? prof.playlists : prof.playlists.slice(0, 8);
            for (const pl of slice) {
              const art = B.el('div', { className: 'tw-art' });
              setArt(art, pl.cover || '', pl.title);
              const card = B.el('button', { type: 'button', className: 'tw-card' }, [
                art,
                B.el('b', { text: pl.title || 'Playlist' }),
                B.el('small', { text: `By ${pl.owner || prof.displayName}` }),
              ]);
              card.addEventListener('click', () => {
                const owned = B.findPlaylist(pl.id);
                if (owned) openPlaylistInMain(owned.id);
                else openCatalogEntry(pl);
              });
              card.addEventListener('contextmenu', (e) => {
                e.preventDefault();
                e.stopPropagation();
                openPlaylistContextMenu(B.findPlaylist(pl.id) || { id: pl.id, uri: pl.uri, name: pl.title, owner: prof.displayName, ownerId: prof.id, cover: pl.cover, editable: false }, e);
              });
              grid.appendChild(card);
            }
          };
          drawPlGrid();
          if (plShowAll) {
            plShowAll.addEventListener('click', () => {
              plExpanded = !plExpanded;
              plShowAll.textContent = plExpanded ? 'Show less' : 'Show all';
              drawPlGrid();
            });
          }
          contentSec.appendChild(grid);
        } else {
          contentSec.appendChild(B.el('div', { className: 'tw-empty', text: 'No public playlists visible on this profile.' }));
        }

        // 4. Recently played artists
        if (prof.recentArtists && prof.recentArtists.length) {
          drawPersonGrid('Recently played artists', prof.recentArtists, 'Artist');
        }

        // 5. Followers
        if (prof.followersList && prof.followersList.length) {
          drawPersonGrid('Followers', prof.followersList, 'Profile');
        }

        // 6. Following (both users & artists)
        const followingDisplay = (prof.followingList && prof.followingList.length) ? prof.followingList : (!prof.isSelf ? prof.topArtists : []);
        if (followingDisplay && followingDisplay.length) {
          drawPersonGrid('Following', followingDisplay, 'Profile');
        }
      }).catch(() => {
        if (statsEl.isConnected) statsEl.textContent = isOwn ? 'Your Account' : 'Spotify User';
      });
    }

    function renderSettingsInMain(body) {
      const wrap = B.el('div', { className: 'tw-sec', style: 'max-width:780px' });
      wrap.appendChild(B.el('div', { className: 'tw-sec-hd', style: 'margin-bottom:14px' }, [
        B.el('h2', { text: 'Settings & Preferences', style: 'font-size:26px;font-weight:900;letter-spacing:-.02em' }),
      ]));
      const host = B.el('div', { id: 'tw-settings-host' });
      const drawSettings = () => {
        B.clearEl(host);
        if (typeof B.buildSettingsAccordionUI === 'function') {
          B.buildSettingsAccordionUI(host, { isNorm: false, onRerender: drawSettings });
        }
      };
      drawSettings();
      wrap.appendChild(host);
      body.appendChild(wrap);
    }

    function renderMain() {
      const body = document.getElementById('tw-main-body');
      if (!body) return;
      B.clearEl(body);

      const backBtn = document.getElementById('tw-back');
      if (backBtn) backBtn.style.display = TW.history.length ? 'inline-grid' : 'none';

      if (TW.nav === 'home') renderHomeInMain(body);
      else if (TW.nav === 'browse') renderBrowseInMain(body);
      else if (TW.nav === 'settings') renderSettingsInMain(body);
      else if (TW.nav === 'profile' || TW.openType === 'profile') renderProfileInMain(body);
      else if (TW.openType === 'extPlaylist' && TW.openExtPl) renderExternalPlaylistInMain(body);
      else if (TW.openType === 'all') {
        const sec = B.el('div', { className: 'tw-sec' });
        sec.appendChild(B.el('div', { className: 'tw-sec-hd' }, [B.el('h2', { text: 'Your Library' })]));
        const grid = B.el('div', { className: 'tw-card-grid' });
        const liked = getTracksForPlaylist('liked');
        const items = [{ id: 'liked', name: 'Liked Songs', sub: `Playlist · ${B.S.spLikedCount || liked.length} songs`, cover: liked.find((x) => x.cover)?.cover || '' }];
        const loc = B.getLocalSongsPlaylist();
        if (loc && loc.ids.length) items.push({ id: 'local_songs', name: 'Local Songs', sub: `Device · ${loc.ids.length} songs`, cover: '' });
        for (const pl of B.getAllPlaylists()) {
          items.push({ id: pl.id, name: pl.name || 'Playlist', sub: `${pl.owner || 'Playlist'} · ${pl.count || (pl.ids ? pl.ids.length : 0)} songs`, cover: pl.cover || ((pl.ids || []).map((id) => B.getTrack(id)?.cover).find(Boolean) || '') });
        }
        for (const it of items) {
          const art = B.el('div', { className: 'tw-art' });
          setArt(art, it.cover, it.name);
          const card = B.el('button', { type: 'button', className: 'tw-card' }, [art, B.el('b', { text: it.name }), B.el('small', { text: it.sub })]);
          card.addEventListener('click', () => openPlaylistInMain(it.id));
          card.addEventListener('contextmenu', (e) => {
            e.preventDefault();
            e.stopPropagation();
            openPlaylistContextMenu(it.id, e);
          });
          grid.appendChild(card);
        }
        sec.appendChild(grid);
        const followedArts = typeof B.getFollowedArtistsEntries === 'function' ? B.getFollowedArtistsEntries() : [];
        if (followedArts.length) {
          sec.appendChild(B.el('div', { className: 'tw-sec-hd', style: 'margin-top:24px' }, [B.el('h2', { text: 'Followed Artists' })]));
          const aGrid = B.el('div', { className: 'tw-card-grid' });
          for (const ar of followedArts) {
            const art = B.el('div', { className: 'tw-art', style: 'border-radius:50%' });
            setArt(art, ar.image || '', ar.name);
            const card = B.el('button', { type: 'button', className: 'tw-card tw-artist-rel-card' }, [
              art,
              B.el('b', { text: ar.name }),
              B.el('small', { text: 'Artist' }),
            ]);
            card.addEventListener('click', () => openArtistInMain(ar.name, ar));
            aGrid.appendChild(card);
          }
          sec.appendChild(aGrid);
        }
        body.appendChild(sec);
      }
      else if (TW.openType === 'album' && TW.openAlbumInfo) {
        renderAlbumInMain(body);
      }
      else if (TW.openType === 'radio' && TW.openRadioSeed) {
        renderRadioInMain(body);
      }
      else if (TW.openType === 'artist' && TW.openArtistName) {
        renderArtistInMain(body);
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

      const srcPill = document.getElementById('tw-fs-lyr-src');
      if (srcPill) {
        const pv = String(B.PR.lyrProv || 'auto').toUpperCase();
        srcPill.textContent = `LYRICS · ${pv} ▾`;
      }
      if (!t) {
        box.appendChild(B.el('div', { className: 'tw-lyr-empty', text: 'Play a song to load synced lyrics.' }));
        return;
      }
      if (!lines || !lines.length) {
        const chooseBtn = B.el('button', { type: 'button', className: 'tw-lyr-pick', text: 'Search & Choose Lyrics' });
        chooseBtn.addEventListener('click', (e) => { e.stopPropagation(); B.openLyricsChooserSheet(); });
        box.appendChild(B.el('div', { className: 'tw-lyr-empty' }, [
          B.el('span', { text: 'No lyrics loaded yet for this song.' }),
          chooseBtn,
        ]));
        return;
      }

      const frag = document.createDocumentFragment();
      for (let i = 0; i < lines.length; i++) {
        const ln = lines[i];
        const parts = String(ln.s || '').split(/(\s+)/);
        const wordSpans = [];
        const wordNodes = parts.map((part) => {
          if (!part) return null;
          if (/^\s+$/.test(part)) return document.createTextNode(part);
          const sp = B.el('span', { className: 'tw-w', text: part });
          wordSpans.push(sp);
          return sp;
        }).filter(Boolean);
        const btn = B.el('button', {
          type: 'button',
          className: `tw-ln ${ln.t === null ? 'plain' : ''}`.trim(),
        }, wordNodes);
        btn._twWords = wordSpans;
        btn._twTime = ln.t;
        btn._twNextTime = (i + 1 < lines.length && lines[i + 1].t !== null) ? lines[i + 1].t : null;
        btn.addEventListener('click', (e) => {
          if (!isFs) {
            e.stopPropagation();
            toggleFullscreen(true);
            return;
          }
          if (ln.t !== null) {
            B.doSeek(Math.max(0, ln.t - B.getActiveLyricOffset(t)));
          }
        });
        frag.appendChild(btn);
      }
      box.appendChild(frag);
      box._twRows = Array.from(box.querySelectorAll('.tw-ln'));

      if (isFs) {
        const shareBtn = B.el('button', { type: 'button', className: 'tw-lyr-cr', text: 'Share lyric quote card' });
        shareBtn.addEventListener('click', (e) => { e.stopPropagation(); B.openLyricShareCardModal(t); });
        box.appendChild(shareBtn);
      } else {
        const chg = B.el('button', { type: 'button', className: 'tw-lyr-cr', text: 'Switch lyrics provider · Share quote card' });
        chg.addEventListener('click', (e) => { e.stopPropagation(); B.openLyricsChooserSheet(); });
        box.appendChild(chg);
      }
    }

    function syncWordSweepForRow(row, effPos) {
      if (!row || !row._twWords || !row._twWords.length) return;
      const words = row._twWords;
      if (row._twTime === null || row._twTime === undefined) {
        if (row._twLastLit !== words.length) {
          row._twLastLit = words.length;
          for (const w of words) w.classList.add('on');
        }
        return;
      }
      const start = row._twTime;
      const end = (row._twNextTime !== null && row._twNextTime > start) ? row._twNextTime : (start + 4.2);
      const frac = Math.max(0, Math.min(1, (effPos - start) / Math.max(0.6, end - start)));
      const litCount = Math.max(1, Math.ceil(frac * words.length));
      if (row._twLastLit === litCount) return;
      row._twLastLit = litCount;
      for (let i = 0; i < words.length; i++) {
        words[i].classList.toggle('on', i < litCount);
      }
    }

    function syncTidewaterLyricBox(box, idx, force = false, allowSmooth = true, effPos = null) {
      if (!box) return;
      const rows = box._twRows || Array.from(box.querySelectorAll('.tw-ln'));
      if (!rows.length) return;
      const clamped = idx >= 0 && idx < rows.length ? idx : -1;
      const curPos = typeof effPos === 'number' ? effPos : B.getCurrentPosition();
      if (clamped >= 0 && rows[clamped]) {
        syncWordSweepForRow(rows[clamped], curPos);
      }
      if (clamped === box._twLastIdx && !force) return;
      if (box._twLastIdx >= 0 && rows[box._twLastIdx]) {
        rows[box._twLastIdx].classList.remove('on');
        (rows[box._twLastIdx]._twWords || []).forEach((w) => w.classList.remove('on'));
      }
      if (clamped >= 0 && rows[clamped]) {
        rows[clamped].classList.add('on');
        syncWordSweepForRow(rows[clamped], curPos);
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
        const hSeek = document.getElementById('tw-fs-hseek');
        const hCur = document.getElementById('tw-fs-hcur');
        const hDur = document.getElementById('tw-fs-hdur');
        if (hCur) hCur.textContent = B.fmt(pos);
        if (hDur) hDur.textContent = B.fmt(dur);
        if (hSeek) {
          hSeek.value = String(Math.round(pct * 10));
          hSeek.style.setProperty('--p', `${pct.toFixed(2)}%`);
        }
      }
      const curLyrIdx = B.getActiveLyricIdx();
      if (curLyrIdx >= 0) {
        const eff = pos + (B.getActiveLyricOffset(B.getCurrentTrack()) || 0);
        if (TW.fullscreen) syncTidewaterLyricBox(document.getElementById('tw-fs-lyr'), curLyrIdx, false, true, eff);
        else if (!TW.rightHidden && TW.rightMode === 'np') syncTidewaterLyricBox(document.getElementById('tw-lyr'), curLyrIdx, false, true, eff);
      }
    }

    function clearCanvasVideoEl(vidEl) {
      if (!vidEl) return;
      vidEl.classList.remove('has-vid');
      if (!vidEl.paused) {
        try { vidEl.pause(); } catch { }
      }
      if (vidEl.dataset.lastSrc || vidEl.hasAttribute('src') || vidEl.srcObject) {
        vidEl.dataset.lastSrc = '';
        vidEl._twSourceEl = null;
        vidEl.removeAttribute('src');
        try { vidEl.srcObject = null; } catch { }
        try { vidEl.load(); } catch { }
      }
    }

    function applyCanvasToVideoEl(vidEl, cvInfo, shouldPlay, paused) {
      if (!vidEl) return false;
      const spEl = (cvInfo && cvInfo.el) ? cvInfo.el : null;
      const desiredSrc = (cvInfo && (cvInfo.directUrl || cvInfo.src)) ? (cvInfo.directUrl || cvInfo.src) : '';
      if (!TW.videoEnabled || (!desiredSrc && !spEl)) {
        clearCanvasVideoEl(vidEl);
        return false;
      }
      const key = desiredSrc || (spEl ? 'stream' : '');
      vidEl._twSourceEl = spEl;
      if (!vidEl.__twErrBound) {
        vidEl.__twErrBound = true;
        vidEl.addEventListener('error', () => {
          try {
            const s = vidEl._twSourceEl;
            if (s && typeof s.captureStream === 'function' && !vidEl.srcObject) {
              vidEl.removeAttribute('src');
              vidEl.srcObject = s.captureStream();
              vidEl.play().catch(() => { });
            }
          } catch { }
        });
      }
      if (vidEl.dataset.lastSrc !== key) {
        vidEl.dataset.lastSrc = key;
        vidEl.muted = true;
        vidEl.loop = true;
        vidEl.playsInline = true;
        if (desiredSrc) {
          try { vidEl.srcObject = null; } catch { }
          vidEl.src = desiredSrc;
        } else if (spEl && typeof spEl.captureStream === 'function') {
          try { vidEl.removeAttribute('src'); vidEl.srcObject = spEl.captureStream(); } catch { }
        }
      }
      vidEl.classList.add('has-vid');
      if (shouldPlay && !paused) {
        try { if (spEl && spEl.paused) spEl.play().catch(() => { }); } catch { }
        if (vidEl.paused) vidEl.play().catch(() => { });
        if (desiredSrc.startsWith('blob:') && spEl && spEl.readyState >= 2 && vidEl.readyState === 0 && typeof spEl.captureStream === 'function') {
          setTimeout(() => {
            try {
              if (TW.videoEnabled && vidEl.dataset.lastSrc === key && vidEl.readyState === 0 && spEl.captureStream && !vidEl.srcObject) {
                vidEl.removeAttribute('src');
                vidEl.srcObject = spEl.captureStream();
                vidEl.play().catch(() => { });
              }
            } catch { }
          }, 420);
        }
      } else if (!vidEl.paused) {
        try { vidEl.pause(); } catch { }
      }
      return true;
    }

    function isTrackRowMatch(row, cur) {
      if (!row || !cur) return false;
      const rId = row.dataset.trackId || '';
      const rUri = row.dataset.trackUri || '';
      const rTitle = (row.dataset.trackTitle || '').toLowerCase();
      if (cur.id && rId && cur.id === rId) return true;
      if (cur.uri && rUri && cur.uri === rUri) return true;
      const cTid = cur.uri ? String(cur.uri).split(':').pop() : '';
      const rTid = rUri ? String(rUri).split(':').pop() : '';
      if (cTid && (cTid === rId || cTid === rTid)) return true;
      if (cur.title && rTitle && rTitle === String(cur.title).toLowerCase()) return true;
      return false;
    }

    function syncActiveTrackRows(cur) {
      document.querySelectorAll('#tw-main .tw-row').forEach((row) => {
        row.classList.toggle('on', isTrackRowMatch(row, cur));
      });
    }

    function refreshOpenQueues() {
      if (TW.rightMode === 'queue' && !TW.rightHidden) {
        const rp = document.getElementById('tw-right');
        renderInPlaceQueue(document.getElementById('tw-rq-wrap'), () => {
          TW.rightMode = 'np';
          if (rp) rp.dataset.mode = 'np';
        });
      }
      if (TW.fullscreen && TW.fsQueueOpen) {
        const drw = document.getElementById('tw-fs-qdrawer');
        if (drw) renderInPlaceQueue(drw, () => { TW.fsQueueOpen = false; drw.classList.remove('on'); });
      }
      const nd = document.getElementById('tw-norm-qdrawer');
      if (nd && nd.classList.contains('on')) {
        renderInPlaceQueue(nd, () => nd.classList.remove('on'));
      }
    }

    function syncCanvasVideos(paused) {
      if (typeof paused !== 'boolean') paused = B.isCurrentPaused();
      if (typeof B.ensureNativeSpotifyCanvasLoaded === 'function') {
        B.ensureNativeSpotifyCanvasLoaded({ probeOnly: !TW.videoEnabled });
      }
      const cvInfo = typeof B.getSpotifyCanvasVideoInfo === 'function'
        ? B.getSpotifyCanvasVideoInfo()
        : (() => {
            const el = document.querySelector('[data-testid="canvas-video"] video, video[data-testid="canvas-video"]');
            const s = el ? (el.currentSrc || el.src || '') : '';
            return { el, src: s, directUrl: '', hasVideo: Boolean(el && (s || (el.readyState >= 2 && el.videoWidth > 0))) };
          })();
      const hasAvail = Boolean(cvInfo && (cvInfo.hasVideo !== undefined ? cvInfo.hasVideo : (cvInfo.el || cvInfo.directUrl || cvInfo.src)));
      TW.videoAvailable = hasAvail;
      const activeCvInfo = (TW.videoEnabled && hasAvail) ? cvInfo : { el: null, src: '', directUrl: '' };
      const rVid = document.getElementById('tw-r-video');
      const fsVid = document.getElementById('tw-fs-video');
      if (fsVid && !fsVid.__twMetaBound) {
        fsVid.__twMetaBound = true;
        fsVid.addEventListener('loadedmetadata', () => {
          const fsEl = document.getElementById('tw-fs');
          if (fsEl && fsVid.videoWidth && fsVid.videoHeight) {
            fsEl.dataset.vidAspect = fsVid.videoHeight > fsVid.videoWidth ? 'portrait' : 'landscape';
          }
        });
      }
      const isRightVis = Boolean(!TW.fullscreen && !TW.rightHidden && TW.rightMode === 'np' && B.PR.desktopUi !== 'normal');
      const isFsVis = Boolean(TW.fullscreen);
      const hasR = applyCanvasToVideoEl(rVid, activeCvInfo, isRightVis, paused);
      const hasFs = applyCanvasToVideoEl(fsVid, activeCvInfo, isFsVis, paused);
      const ambCvs = document.getElementById('tw-fs-amb-cvs');
      if (ambCvs) {
        ambCvs.classList.toggle('on', Boolean(hasFs && isFsVis && B.PR.rm !== true));
      }
      document.getElementById('tw-right')?.classList.toggle('has-video', hasR);
      const fsEl = document.getElementById('tw-fs');
      if (fsEl) {
        fsEl.classList.toggle('has-video', hasFs);
        if (hasFs && fsVid && fsVid.videoWidth && fsVid.videoHeight) {
          fsEl.dataset.vidAspect = fsVid.videoHeight > fsVid.videoWidth ? 'portrait' : 'landscape';
        }
      }
      const showOn = Boolean(hasAvail && TW.videoEnabled);
      [document.getElementById('tw-r-vid-btn'), document.getElementById('tw-fs-vid-btn')].forEach((btn) => {
        if (!btn) return;
        btn.disabled = !hasAvail;
        btn.classList.toggle('unavail', !hasAvail);
        btn.classList.toggle('on', showOn);
        btn.setAttribute('aria-pressed', showOn ? 'true' : 'false');
        btn.title = hasAvail
          ? (TW.videoEnabled ? 'Music Video / Canvas: On (Click to turn off)' : 'Music Video / Canvas: Off (Click to turn on)')
          : 'No Music Video or Canvas available for this song';
      });
    }

    function toggleMusicVideo(forceVal) {
      if (!TW.videoAvailable && forceVal !== false) {
        syncCanvasVideos(B.isCurrentPaused());
        if (typeof B.toast === 'function') B.toast('No music video or Canvas available for this song');
        return;
      }
      TW.videoEnabled = typeof forceVal === 'boolean' ? forceVal : !TW.videoEnabled;
      B.PR.desktopCanvasVideo = TW.videoEnabled;
      if (typeof B.savePR === 'function') B.savePR();
      syncCanvasVideos(B.isCurrentPaused());
      if (typeof B.toast === 'function') B.toast(TW.videoEnabled ? 'Music Video / Canvas On' : 'Music Video / Canvas Off');
    }

    function updateNowPlaying() {
      const t = B.getCurrentTrack();
      const paused = B.isCurrentPaused();
      const [c1, c2] = B.trackColors(t);
      const artKey = `${t?.id || ''}|${t?.title || ''}|${t?.cover || ''}`;
      const trackChanged = artKey !== TW.lastArtKey;
      TW.lastArtKey = artKey;
      if (trackChanged) {
        TW.videoAvailable = false;
        clearCanvasVideoEl(document.getElementById('tw-r-video'));
        clearCanvasVideoEl(document.getElementById('tw-fs-video'));
        document.getElementById('tw-right')?.classList.remove('has-video');
        document.getElementById('tw-fs')?.classList.remove('has-video');
        const ambCvs = document.getElementById('tw-fs-amb-cvs');
        if (ambCvs) {
          ambCvs.classList.remove('on');
          try { ambCvs.getContext('2d')?.clearRect(0, 0, ambCvs.width, ambCvs.height); } catch { }
        }
      }

      const rPanel = document.getElementById('tw-right');
      if (rPanel) rPanel.classList.toggle('paused', paused);

      const brandText = typeof B.getBrandNameText === 'function' ? B.getBrandNameText() : 'Spotify';
      setArt(document.getElementById('tw-now-art'), t?.cover || '', t?.title || brandText, trackChanged);
      setArt(document.getElementById('tw-r-art'), t?.cover || '', t?.title || brandText, trackChanged);
      setArt(document.getElementById('tw-fs-art'), t?.cover || '', t?.title || brandText, trackChanged);

      syncCanvasVideos(paused);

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
      syncActiveTrackRows(t);
      if (trackChanged) {
        renderLyricsContainer(document.getElementById('tw-lyr'), false);
        renderLyricsContainer(document.getElementById('tw-fs-lyr'), true);
        refreshOpenQueues();
      }
    }

    function openDesktopDevicesAndFx() {
      const renderControlCenter = () => {
        const spMode = B.PR.spatialMode === '8d' ? '8d' : (B.PR.spatialMode === 'atmos' ? 'atmos' : 'stereo');
        const spBadge = spMode === '8d' ? '8D Audio' : (spMode === 'atmos' ? 'Dolby Atmos' : 'Stereo');
        const eqCur = String(B.PR.eqPreset || 'flat').toLowerCase();
        const eqLbl = eqCur.toUpperCase();

        const eqBtn = B.el('button', { type: 'button', className: 'ch-li' }, [
          B.el('div', { style: 'display:flex;align-items:center;gap:12px' }, [
            B.el('div', { className: 'ch-row-ic' }, [icEq()]),
            B.el('div', null, [B.el('b', { text: 'Equalizer (5-Band Curve)' }), B.el('small', { text: `Active Preset: ${eqLbl}` })]),
          ]),
          B.el('span', { className: 'ch-pill-badge ac', text: 'Adjust ›' }),
        ]);
        eqBtn.addEventListener('click', () => B.openEqualizerModal(renderControlCenter));

        const fxBtn = B.el('button', { type: 'button', className: 'ch-li' }, [
          B.el('div', { style: 'display:flex;align-items:center;gap:12px' }, [
            B.el('div', { className: 'ch-row-ic' }, [icDevice()]),
            B.el('div', null, [B.el('b', { text: 'Audio FX & Crossfade' }), B.el('small', { text: `${spBadge}${B.PR.bassBoost ? ' · Bass Boost' : ''}` })]),
          ]),
          B.el('span', { className: 'ch-pill-badge ac', text: 'Open ›' }),
        ]);
        fxBtn.addEventListener('click', () => B.openAudioFxModal(renderControlCenter));

        const spatialBar = B.el('div', { className: 'ch-cc-pills' }, [
          ['stereo', 'Stereo'],
          ['8d', '8D Audio'],
          ['atmos', 'Dolby Atmos'],
        ].map(([val, lbl]) => {
          const b = B.el('button', { type: 'button', className: `ch-cc-pill ${spMode === val ? 'on' : ''}`.trim(), text: lbl });
          b.addEventListener('click', () => {
            B.PR.spatialMode = val;
            B.applyPreferences();
            B.toast(`Spatial Audio: ${lbl}`);
            renderControlCenter();
          });
          return b;
        }));

        const eqPresetBar = B.el('div', { className: 'ch-cc-pills', style: 'padding-top:0' }, [
          ['flat', 'Flat'],
          ['bass', 'Bass'],
          ['vocal', 'Vocal'],
          ['rock', 'Rock'],
          ['electronic', 'Electronic'],
        ].map(([val, lbl]) => {
          const b = B.el('button', { type: 'button', className: `ch-cc-pill ${eqCur === val ? 'on' : ''}`.trim(), text: lbl });
          b.addEventListener('click', () => {
            B.PR.eqPreset = val;
            B.applyPreferences();
            B.toast(`EQ Preset: ${lbl}`);
            renderControlCenter();
          });
          return b;
        }));

        const vidAvail = Boolean(TW.videoAvailable);
        const vidOn = Boolean(vidAvail && TW.videoEnabled);
        const vidSwitch = B.el('div', { className: `ch-switch ${vidOn ? 'on' : ''}`.trim() });
        const vidRow = B.el('button', {
          type: 'button',
          className: 'ch-li',
          disabled: !vidAvail,
          style: vidAvail ? '' : 'opacity:0.46;cursor:not-allowed',
        }, [
          B.el('div', { style: 'display:flex;align-items:center;gap:12px' }, [
            B.el('div', { className: 'ch-row-ic' }, [icVideo()]),
            B.el('div', null, [
              B.el('b', { text: 'Music Video / Canvas' }),
              B.el('small', { text: vidAvail ? 'Looping Canvas backdrop & fade' : 'Unavailable for this track' }),
            ]),
          ]),
          vidSwitch,
        ]);
        vidRow.addEventListener('click', () => {
          if (!TW.videoAvailable) return;
          toggleMusicVideo();
          const nowOn = Boolean(TW.videoAvailable && TW.videoEnabled);
          vidSwitch.classList.toggle('on', nowOn);
        });

        const devSlot = B.el('div', { className: 'ch-grp' });
        B.openModal('Sound & Devices', [
          B.el('div', { className: 'ch-banner' }, [
            B.el('div', { style: 'display:flex;align-items:center;gap:12px' }, [
              B.el('div', { className: 'ch-row-ic', style: 'background:rgba(30,215,96,.16);color:#1ed760' }, [icDevice()]),
              B.el('div', null, [
                B.el('b', { style: 'display:block', text: 'This Computer (Web Audio)' }),
                B.el('small', { style: 'color:var(--mut)', text: `${spBadge} · EQ ${eqLbl}` }),
              ]),
            ]),
            B.el('span', { className: 'ch-pill-badge live', text: 'Active' }),
          ]),
          devSlot,
          B.el('div', { className: 'ch-grp' }, [
            B.el('div', { style: 'padding:10px 14px 2px;font-size:11px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--mut)', text: 'Quick Spatial & EQ' }),
            spatialBar,
            eqPresetBar,
          ]),
          B.el('div', { className: 'ch-grp' }, [vidRow, eqBtn, fxBtn]),
        ], null, { dockBottomRight: !TW.fullscreen });

        B.callSpotifyService('ConnectDevicesAPI', 'getDevices').then((devs) => {
          if (!devSlot.isConnected || !Array.isArray(devs) || !devs.length) return;
          B.clearEl(devSlot);
          for (const dev of devs) {
            if (!dev?.id) continue;
            const row = B.el('button', { type: 'button', className: 'ch-li' }, [
              B.el('div', { style: 'display:flex;align-items:center;gap:12px' }, [
                B.el('div', { className: 'ch-row-ic' }, [icDevice()]),
                B.el('div', null, [
                  B.el('b', { text: dev.name || dev.type || 'Spotify Connect Device' }),
                  B.el('small', { text: dev.isActive ? 'Currently Playing' : 'Tap to transfer playback' }),
                ]),
              ]),
              B.el('span', { className: `ch-pill-badge ${dev.isActive ? 'live' : ''}`.trim(), text: dev.isActive ? 'Active' : 'Connect' }),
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
      };
      renderControlCenter();
    }

    function renderInPlaceQueue(targetBox, onClose) {
      if (!targetBox) return;
      B.clearEl(targetBox);
      const mkTabBtn = (key, lbl) => {
        const b = B.el('button', { type: 'button', className: `tw-rq-tab ${TW.queueTab === key ? 'on' : ''}`.trim(), text: lbl });
        b.addEventListener('click', () => {
          TW.queueTab = key;
          renderInPlaceQueue(targetBox, onClose);
        });
        return b;
      };
      const closeQ = B.el('button', { type: 'button', className: 'tw-ic-btn', style: 'width:28px;height:28px', title: 'Close Queue' }, [icClose()]);
      closeQ.addEventListener('click', () => {
        if (typeof onClose === 'function') onClose();
      });
      targetBox.appendChild(B.el('div', { className: 'tw-rq-head' }, [
        B.el('div', { className: 'tw-rq-tabs' }, [mkTabBtn('queue', 'Queue'), mkTabBtn('recent', 'Recently played')]),
        closeQ,
      ]));

      const list = B.el('div', { className: 'tw-rq-list' });
      const mkQItem = (tr, isNow = false, onPlay = null, onRemove = null, upIdx = -1) => {
        const art = B.el('div', { className: 'tw-art' });
        setArt(art, tr?.cover || '', tr?.title || 'Music');
        const rowChildren = [];
        let gripBtn = null;
        if (!isNow && upIdx >= 0) {
          gripBtn = B.el('button', { type: 'button', className: 'tw-rq-grip', title: 'Drag to reorder' }, [icGrip()]);
          gripBtn.addEventListener('click', (e) => e.stopPropagation());
          rowChildren.push(gripBtn);
        }
        rowChildren.push(
          art,
          B.el('div', null, [
            B.el('b', { text: tr?.title || 'Unknown Track' }),
            B.el('small', { text: tr?.artist || 'Spotify' }),
          ])
        );
        if (typeof onRemove === 'function') {
          const rmBtn = B.el('button', { type: 'button', className: 'tw-rq-rm', title: 'Remove from queue' }, [icClose()]);
          rmBtn.addEventListener('click', (e) => { e.stopPropagation(); onRemove(); });
          rowChildren.push(rmBtn);
        }
        const btn = B.el('div', {
          role: 'button',
          tabindex: '0',
          className: `tw-rq-item ${isNow ? 'now' : ''}`.trim(),
          'data-q-up-idx': upIdx >= 0 ? String(upIdx) : '',
        }, rowChildren);
        if (typeof onPlay === 'function') btn.addEventListener('click', onPlay);
        if (tr) {
          btn.addEventListener('contextmenu', (e) => {
            e.preventDefault();
            e.stopPropagation();
            openTrackContextMenu(tr, e);
          });
        }
        if (gripBtn && upIdx >= 0) {
          gripBtn.addEventListener('pointerdown', (e) => {
            e.preventDefault();
            e.stopPropagation();
            const nowRow = list.querySelector('.tw-rq-item.now');
            const rows = Array.from(list.querySelectorAll('.tw-rq-item[data-q-up-idx]')).filter((el) => el.dataset.qUpIdx !== '');
            const allRows = nowRow ? [nowRow, ...rows] : [...rows];
            const fromIdx = rows.indexOf(btn);
            if (fromIdx < 0) return;

            const noAnim = B.PR.animMode === 'none' || B.PR.rm;
            const startY = e.clientY;
            const startScroll = list.scrollTop;
            const rowRect = btn.getBoundingClientRect();
            const rowStep = Math.max(46, rowRect.height + 4);
            let lastY = e.clientY;
            let dropMode = 'up'; // 'up' | 'now'
            let targetIdx = fromIdx;
            let scrollRaf = 0;

            const baseTops = rows.map((r) => r.offsetTop);
            const baseHeights = rows.map((r) => r.offsetHeight || 52);
            const nowTop = nowRow ? nowRow.offsetTop : 0;
            const nowHeight = nowRow ? (nowRow.offsetHeight || 52) : 0;

            btn.classList.add('dragging');
            const clearDragVisuals = () => {
              allRows.forEach((r) => {
                r.classList.remove('drop-above', 'drop-below', 'drop-now-above');
                r.style.transform = '';
              });
            };

            const applyLayoutForPointer = () => {
              const listRect = list.getBoundingClientRect();
              const scrollDelta = list.scrollTop - startScroll;
              const dy = (lastY - startY) + scrollDelta;
              btn.style.transform = `translateY(${dy}px) scale(1.02)`;

              allRows.forEach((r) => {
                r.classList.remove('drop-above', 'drop-below', 'drop-now-above');
                if (r !== btn) r.style.transform = '';
              });

              const pointerContentY = (lastY - listRect.top) + list.scrollTop;
              if (nowRow && pointerContentY <= nowTop + nowHeight * 0.72) {
                dropMode = 'now';
                targetIdx = 0;
                nowRow.classList.add('drop-now-above');
                if (!noAnim) {
                  nowRow.style.transform = `translateY(${rowStep}px)`;
                  for (let i = 0; i < fromIdx; i++) rows[i].style.transform = `translateY(${rowStep}px)`;
                }
                return;
              }

              dropMode = 'up';
              targetIdx = fromIdx;
              if (rows.length) {
                if (pointerContentY < baseTops[0]) {
                  targetIdx = 0;
                } else if (pointerContentY > baseTops[rows.length - 1] + baseHeights[rows.length - 1]) {
                  targetIdx = rows.length - 1;
                } else {
                  for (let i = 0; i < rows.length; i++) {
                    const top = baseTops[i];
                    const bot = top + baseHeights[i] + 4;
                    if (pointerContentY >= top && pointerContentY <= bot) {
                      targetIdx = i;
                      break;
                    }
                  }
                }
              }

              if (!noAnim) {
                for (let i = 0; i < rows.length; i++) {
                  if (i === fromIdx) continue;
                  if (fromIdx < targetIdx && i > fromIdx && i <= targetIdx) {
                    rows[i].style.transform = `translateY(-${rowStep}px)`;
                  } else if (fromIdx > targetIdx && i >= targetIdx && i < fromIdx) {
                    rows[i].style.transform = `translateY(${rowStep}px)`;
                  }
                }
              }
              if (rows[targetIdx] && targetIdx !== fromIdx) {
                rows[targetIdx].classList.add(targetIdx < fromIdx ? 'drop-above' : 'drop-below');
              }
            };

            const tickScroll = () => {
              if (!btn.isConnected || !btn.classList.contains('dragging')) {
                scrollRaf = 0;
                return;
              }
              const lr = list.getBoundingClientRect();
              const edgePx = Math.min(44, Math.max(24, lr.height * 0.16));
              let delta = 0;
              if (lastY < lr.top + edgePx && list.scrollTop > 0) {
                delta = -Math.max(1.5, ((lr.top + edgePx - lastY) / edgePx) * 5.2);
              } else if (lastY > lr.bottom - edgePx && list.scrollTop + list.clientHeight < list.scrollHeight - 1) {
                delta = Math.max(1.5, ((lastY - (lr.bottom - edgePx)) / edgePx) * 5.2);
              }
              if (delta !== 0) {
                list.scrollTop += delta;
                applyLayoutForPointer();
              }
              scrollRaf = requestAnimationFrame(tickScroll);
            };
            scrollRaf = requestAnimationFrame(tickScroll);

            const onMove = (ev) => {
              lastY = ev.clientY;
              applyLayoutForPointer();
            };
            const onUp = () => {
              if (scrollRaf) {
                cancelAnimationFrame(scrollRaf);
                scrollRaf = 0;
              }
              btn.classList.remove('dragging');
              clearDragVisuals();
              window.removeEventListener('pointermove', onMove);
              window.removeEventListener('pointerup', onUp);
              window.removeEventListener('pointercancel', onUp);
              if (dropMode === 'now') {
                B.promoteQueueItemToNow(fromIdx);
                renderInPlaceQueue(targetBox, onClose);
              } else if (targetIdx !== fromIdx) {
                B.reorderUpcomingQueue(fromIdx, targetIdx);
                renderInPlaceQueue(targetBox, onClose);
              }
            };
            window.addEventListener('pointermove', onMove);
            window.addEventListener('pointerup', onUp);
            window.addEventListener('pointercancel', onUp);
          });
        }
        return btn;
      };

      if (TW.queueTab === 'recent') {
        const recIds = Array.isArray(B.S.spRecent) && B.S.spRecent.length ? B.S.spRecent : (B.S.playedHistory || []).slice().reverse();
        const recTracks = recIds.map((id) => B.getTrack(id)).filter(Boolean).slice(0, 25);
        if (!recTracks.length) {
          list.appendChild(B.el('div', { className: 'tw-empty', text: 'No recently played songs yet.' }));
        } else {
          list.appendChild(B.el('div', { className: 'tw-rq-lbl', text: 'Recently played' }));
          for (const rt of recTracks) {
            list.appendChild(mkQItem(rt, false, () => B.playIds([rt.id], 0, { oneOff: true })));
          }
        }
      } else {
        const cur = B.getCurrentTrack();
        const qOrder = B.buildQueueOrderFromState();
        if (cur) {
          list.appendChild(B.el('div', { className: 'tw-rq-lbl', text: 'Now playing' }));
          list.appendChild(mkQItem(cur, true, () => B.togglePlayPause()));
        }
        const upIds = (qOrder.all || []).filter((id) => id && id !== qOrder.headId);
        if (upIds.length) {
          const hdRow = B.el('div', { style: 'display:flex;align-items:center;justify-content:space-between' }, [
            B.el('div', { className: 'tw-rq-lbl', text: `Next in queue (${upIds.length})` }),
          ]);
          const clrBtn = B.el('button', { type: 'button', style: 'font-size:11.5px;font-weight:700;color:rgba(255,255,255,.72);background:none;border:0;cursor:pointer;padding:2px 6px', text: 'Clear' });
          clrBtn.addEventListener('click', () => {
            B.clearUpcomingQueue();
            renderInPlaceQueue(targetBox, onClose);
          });
          hdRow.appendChild(clrBtn);
          list.appendChild(hdRow);
          upIds.slice(0, 60).forEach((id, upIdx) => {
            const tr = B.getTrack(id);
            if (!tr) return;
            list.appendChild(mkQItem(
              tr,
              false,
              () => {
                B.playFromQueueAt(upIdx);
                renderInPlaceQueue(targetBox, onClose);
              },
              () => {
                B.removeUpcomingQueueAt(upIdx);
                renderInPlaceQueue(targetBox, onClose);
              },
              upIdx
            ));
          });
        } else if (!cur) {
          list.appendChild(B.el('div', { className: 'tw-empty', text: 'Queue is empty.' }));
        }
      }
      targetBox.appendChild(list);
    }

    function openDesktopQueue() {
      if (TW.fullscreen) {
        TW.fsQueueOpen = !TW.fsQueueOpen;
        const drw = document.getElementById('tw-fs-qdrawer');
        if (drw) {
          drw.classList.toggle('on', TW.fsQueueOpen);
          if (TW.fsQueueOpen) renderInPlaceQueue(drw, () => { TW.fsQueueOpen = false; drw.classList.remove('on'); });
        }
        return;
      }
      if (B.PR.desktopUi === 'normal') {
        B.openSettingsModal();
        return;
      }
      const isCurrentlyQueue = !TW.rightHidden && TW.rightMode === 'queue';
      if (isCurrentlyQueue) {
        TW.rightMode = 'np';
      } else {
        TW.rightHidden = false;
        TW.rightMode = 'queue';
        document.getElementById('tw-app')?.classList.remove('noright');
        document.getElementById('tw-panel')?.classList.add('on');
      }
      const rp = document.getElementById('tw-right');
      if (rp) {
        rp.dataset.mode = TW.rightMode;
        if (TW.rightMode === 'queue') {
          renderInPlaceQueue(document.getElementById('tw-rq-wrap'), () => {
            TW.rightMode = 'np';
            rp.dataset.mode = 'np';
          });
        }
      }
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
      document.getElementById('tw-shell')?.classList.toggle('fs-behind', next);
      if (fs) {
        fs.classList.toggle('on', next);
        if (next) {
          updateNowPlaying();
          renderLyricsContainer(document.getElementById('tw-fs-lyr'), true);
          syncTidewaterLyricBox(document.getElementById('tw-fs-lyr'), B.getActiveLyricIdx(), true, false);
        } else {
          syncCanvasVideos(B.isCurrentPaused());
        }
        if (typeof TW.wakeFsControls === 'function') TW.wakeFsControls();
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

    function switchDesktopUiMode(modeVal) {
      const target = modeVal === 'normal' ? 'normal' : 'tidewater';
      B.PR.desktopUi = target;
      B.PR.extNative = target === 'normal';
      B.PR.peekWeb = false;
      B.applyPreferences();
      window.__mpDesktopUi?.syncMode?.();
      B.toast(target === 'normal' ? 'Switched to Spotify Normal UI (Ctrl+Shift+U to switch back)' : 'Switched to Tidewater UI');
    }

    function ensureNormalToolbar() {
      if (B.PR.desktopUi !== 'normal') {
        document.getElementById('tw-norm-toolbar')?.remove();
        return;
      }
      let bar = document.getElementById('tw-norm-toolbar');
      if (!bar) {
        const twBtn = B.el('button', { type: 'button', className: 'is-tw-primary', title: 'Switch to Tidewater UI (Ctrl+Shift+U)' }, [
          icLayoutMorph(),
          B.el('span', { text: 'Tidewater UI' }),
        ]);
        twBtn.addEventListener('click', () => switchDesktopUiMode('tidewater'));

        const setBtn = B.el('button', { type: 'button', title: 'Open Extension Settings & Branding' }, [
          icSettings(),
          B.el('span', { text: 'Settings' }),
        ]);
        setBtn.addEventListener('click', () => B.openSettingsModal());

        bar = B.el('div', { id: 'tw-norm-toolbar' }, [twBtn, setBtn]);
      }

      const candidates = [
        document.querySelector('[data-testid="global-nav-bar"] > div:last-child'),
        document.querySelector('[data-testid="topbar-content-wrapper"] > div:last-child'),
        document.querySelector('header[data-testid="topbar"] > div:last-child'),
      ];
      const headerSlot = candidates.find((el) => el && el.offsetWidth > 0 && el.offsetHeight > 0);
      if (headerSlot) {
        bar.classList.remove('is-float');
        if (bar.parentNode !== headerSlot) headerSlot.prepend(bar);
      } else if (document.body) {
        bar.classList.add('is-float');
        if (bar.parentNode !== document.body) document.body.appendChild(bar);
      }
    }

    function mountDesktopShell() {
      if (document.getElementById('tw-shell')) return;

      const colBtn = B.el('button', { type: 'button', className: 'tw-ic-btn', id: 'tw-col-btn', title: 'Collapse / Expand Sidebar' }, [icPanel()]);
      colBtn.addEventListener('click', () => {
        TW.leftCollapsed = !TW.leftCollapsed;
        document.getElementById('tw-app')?.classList.toggle('left-col', TW.leftCollapsed);
      });

      const navHome = B.el('button', { type: 'button', className: 'tw-nav', 'data-tw-nav': 'home', title: 'Home' }, [icHome(), B.el('span', { className: 'tw-nav-lbl', text: 'Home' })]);
      const navBrowse = B.el('button', { type: 'button', className: 'tw-nav', 'data-tw-nav': 'browse', title: 'Browse' }, [icBrowse(), B.el('span', { className: 'tw-nav-lbl', text: 'Browse' })]);
      navHome.addEventListener('click', () => { pushHistory(); TW.nav = 'home'; renderSidebar(); renderMain(); });
      navBrowse.addEventListener('click', () => { pushHistory(); TW.nav = 'browse'; renderSidebar(); renderMain(); });

      const uploadSideBtn = B.el('button', { type: 'button', className: 'tw-ic-btn', id: 'tw-upload-btn', style: 'width:26px;height:26px', title: 'Upload Local Songs (MP3, M4A, FLAC, WAV)' }, [icUpload()]);
      uploadSideBtn.addEventListener('click', () => B.uploadLocalSongsToPlaylist(''));

      const addPlBtn = B.el('button', { type: 'button', className: 'tw-ic-btn', id: 'tw-add-pl', style: 'width:26px;height:26px', title: 'Create Playlist' }, [icPlus()]);
      addPlBtn.addEventListener('click', () => B.openCreatePlaylistModal((created) => {
        if (created?.id) openPlaylistInMain(created.id);
      }));

      const filterPills = B.el('div', { className: 'tw-lib-pills' }, [
        ['all', 'All'],
        ['playlists', 'Playlists'],
        ['artists', 'Artists'],
        ['local', 'Local'],
      ].map(([k, lbl]) => {
        const b = B.el('button', { type: 'button', className: 'tw-pill', 'data-tw-filter': k, text: lbl });
        b.addEventListener('click', () => { TW.libFilter = k; renderSidebar(); });
        return b;
      }));

      const libOpenBtn = B.el('button', { type: 'button', className: 'tw-lh-title', style: 'padding:0;justify-content:flex-start', title: 'Open Your Library' }, [icLib(), B.el('span', { className: 'tw-lh-lbl', text: 'Your library' })]);
      libOpenBtn.addEventListener('click', () => {
        pushHistory();
        TW.nav = 'library';
        TW.openType = 'all';
        renderSidebar();
        renderMain();
      });

      const brandNameText = typeof B.getBrandNameText === 'function' ? B.getBrandNameText() : 'Spotify';
      const brandLogoEl = B.el('span', { id: 'tw-brand-logo', style: 'display:inline-flex;align-items:center;justify-content:center;flex:none' }, [
        typeof B.makeBrandLogoNode === 'function' ? B.makeBrandLogoNode(24) : icLib(),
      ]);
      const brandNameEl = B.el('span', { className: 'tw-brand-name', id: 'tw-brand-name', text: brandNameText });
      const resizerL = B.el('div', { className: 'tw-resizer tw-resizer-l', title: 'Drag to resize sidebar' });
      const asideLib = B.el('aside', { className: 'tw-lib' }, [
        resizerL,
        B.el('div', { className: 'tw-brand' }, [
          B.el('div', { className: 'tw-brand-left' }, [brandLogoEl, brandNameEl]),
          colBtn,
        ]),
        navHome,
        navBrowse,
        B.el('div', { className: 'tw-lh' }, [
          libOpenBtn,
          B.el('div', { style: 'display:flex;align-items:center;gap:4px' }, [uploadSideBtn, addPlBtn]),
        ]),
        filterPills,
        B.el('div', { id: 'tw-pls' }),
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

      const switchUiTopBtn = B.el('button', { type: 'button', className: 'tw-chip-badge', id: 'tw-switch-ui-btn', title: 'Switch to Spotify Normal UI (Ctrl+Shift+U)' }, [
        icLayoutMorph(),
        B.el('span', { text: 'Normal UI' }),
      ]);
      switchUiTopBtn.addEventListener('click', () => switchDesktopUiMode('normal'));

      const topSettingsBtn = B.el('button', { type: 'button', className: 'tw-ic-btn', title: 'Settings, Brand Logo & UI Mode' }, [icSettings()]);
      topSettingsBtn.addEventListener('click', () => openSettingsInMain());

      const avBtn = B.el('button', { type: 'button', className: 'tw-av', id: 'tw-av', title: 'View Profile & Account' }, ['N']);
      avBtn.addEventListener('click', () => {
        if (B.AUTH.isAnonymous === false) openProfileInMain('');
        else B.startSpotifyLoginFlow();
      });

      const mainCol = B.el('main', { className: 'tw-main', id: 'tw-main' }, [
        B.el('div', { className: 'tw-glow' }),
        B.el('div', { className: 'tw-top' }, [
          B.el('div', { className: 'tw-top-left' }, [
            backBtn,
            B.el('label', { className: 'tw-search' }, [icSearch(), searchInp]),
          ]),
          B.el('div', { className: 'tw-top-right' }, [switchUiTopBtn, statsBtn, topSettingsBtn, avBtn]),
        ]),
        B.el('div', { id: 'tw-main-body' }),
      ]);

      const rhVidBtn = B.el('button', {
        type: 'button',
        id: 'tw-r-vid-btn',
        className: 'unavail',
        disabled: true,
        'aria-pressed': 'false',
        title: 'No Music Video or Canvas available for this song',
      }, [icVideo()]);
      rhVidBtn.addEventListener('click', () => toggleMusicVideo());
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

      const rightLyrCard = B.el('div', { className: 'tw-lyr-card', id: 'tw-lyr-card', title: 'Click to open Full Screen Lyrics' }, [
        B.el('div', { className: 'tw-lyr-card-hd' }, [
          B.el('span', { text: 'Lyrics' }),
          B.el('span', { text: 'Full Screen ↗' }),
        ]),
        B.el('div', { className: 'tw-lyr', id: 'tw-lyr' }),
      ]);
      rightLyrCard.addEventListener('click', () => toggleFullscreen(true));

      const rightVideo = B.el('video', { id: 'tw-r-video', 'data-mp-local': '1', autoplay: true, loop: true, muted: true, playsinline: true });
      const resizerR = B.el('div', { className: 'tw-resizer tw-resizer-r', title: 'Drag to resize panel' });
      const rightTrackMeta = B.el('div', { className: 'tw-rt' }, [
        B.el('div', null, [B.el('b', { id: 'tw-r-title', text: 'Not playing' }), rByNode]),
        rLikeBtn,
      ]);
      rightTrackMeta.addEventListener('contextmenu', (e) => {
        const cur = B.getCurrentTrack();
        if (!cur) return;
        e.preventDefault();
        e.stopPropagation();
        openTrackContextMenu(cur, e);
      });
      const rightCol = B.el('aside', { className: 'tw-right', id: 'tw-right', 'data-mode': 'np' }, [
        resizerR,
        B.el('div', { className: 'tw-np-pane' }, [
          B.el('div', { className: 'tw-rh' }, [
            B.el('span', { text: 'Now playing' }),
            B.el('div', { className: 'tw-rh-acts' }, [rhVidBtn, rhLyrOptBtn, rhQBtn]),
          ]),
          B.el('div', { className: 'tw-r-stage' }, [
            B.el('div', { className: 'tw-art tw-rart', id: 'tw-r-art' }),
            rightVideo,
          ]),
          rightTrackMeta,
          rightLyrCard,
          upBtn,
        ]),
        B.el('div', { className: 'tw-rq-wrap', id: 'tw-rq-wrap' }),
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
        syncCanvasVideos(B.isCurrentPaused());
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

      const nowBox = B.el('div', { className: 'tw-now' }, [
        nowArt,
        B.el('div', { style: 'min-width:0' }, [B.el('b', { id: 'tw-n-title', text: 'Not playing' }), nByNode]),
      ]);
      nowBox.addEventListener('contextmenu', (e) => {
        const cur = B.getCurrentTrack();
        if (!cur) return;
        e.preventDefault();
        e.stopPropagation();
        openTrackContextMenu(cur, e);
      });

      const footer = B.el('footer', { className: 'tw-bar' }, [
        nowBox,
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
      const bindResizer = (handle, side) => {
        if (!handle) return;
        handle.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          appGrid.classList.add('resizing');
          handle.classList.add('on');
          const onMove = (ev) => {
            if (side === 'left') {
              const w = Math.max(200, Math.min(420, ev.clientX - 8));
              appGrid.style.setProperty('--tw-left-w', `${w}px`);
            } else {
              const w = Math.max(280, Math.min(480, window.innerWidth - ev.clientX - 8));
              appGrid.style.setProperty('--tw-right-w', `${w}px`);
            }
          };
          const onUp = () => {
            appGrid.classList.remove('resizing');
            handle.classList.remove('on');
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('pointerup', onUp);
          };
          window.addEventListener('pointermove', onMove);
          window.addEventListener('pointerup', onUp);
        });
      };
      bindResizer(resizerL, 'left');
      bindResizer(resizerR, 'right');
      const shell = B.el('div', { id: 'tw-shell' }, [appGrid]);
      document.body.appendChild(shell);

      // Mount Fullscreen Lyrics Player Overlay (Images 3, 4, 5)
      const fsExitBtn = B.el('button', { type: 'button', title: 'Exit Full Screen (Esc)' }, [icClose()]);
      fsExitBtn.addEventListener('click', () => toggleFullscreen(false));
      const fsLayoutBtn = B.el('button', { type: 'button', id: 'tw-fs-layout-btn', title: 'Switch Video/Cover Position (Left ↔ Right ↔ Top)' }, [icLayoutMorph()]);
      fsLayoutBtn.addEventListener('click', () => {
        TW.fsLayout = TW.fsLayout === 'split' ? 'right' : (TW.fsLayout === 'right' ? 'top' : 'split');
        const fsEl = document.getElementById('tw-fs');
        if (fsEl) fsEl.dataset.layout = TW.fsLayout;
      });
      const fsVidBtn = B.el('button', {
        type: 'button',
        id: 'tw-fs-vid-btn',
        className: 'unavail',
        disabled: true,
        'aria-pressed': 'false',
        title: 'No Music Video or Canvas available for this song',
      }, [icVideo()]);
      fsVidBtn.addEventListener('click', () => toggleMusicVideo());
      const fsLyrBtn = B.el('button', { type: 'button', id: 'tw-fs-lyr-btn', title: 'Change Lyrics Provider / Source' }, [icLyrics()]);
      fsLyrBtn.addEventListener('click', () => B.openLyricsChooserSheet());
      const fsFxBtn = B.el('button', { type: 'button', title: 'Equalizer & Audio FX' }, [icEq()]);
      fsFxBtn.addEventListener('click', openDesktopDevicesAndFx);
      const fsSetBtn = B.el('button', { type: 'button', title: 'Settings' }, [icSettings()]);
      fsSetBtn.addEventListener('click', () => B.openSettingsModal());
      const fsLikeBtn = B.el('button', { type: 'button', className: 'tw-fs-ic', id: 'tw-fs-like', title: 'Like' }, [icHeart(false)]);
      fsLikeBtn.addEventListener('click', () => B.ACT.like());
      const fsHoverLikeBtn = B.el('button', { type: 'button', style: 'width:58px;height:58px;color:#fff', title: 'Like' }, [icHeart(true)]);
      fsHoverLikeBtn.addEventListener('click', () => B.ACT.like());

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

      const hPrev = B.el('button', { type: 'button', style: 'width:26px;height:26px' }, [icPrev()]);
      hPrev.addEventListener('click', (e) => { e.stopPropagation(); B.step(-1); });
      const hPlay = B.el('button', { type: 'button', style: 'width:30px;height:30px' }, [icPlay()]);
      hPlay.addEventListener('click', (e) => { e.stopPropagation(); B.togglePlayPause(); });
      const hNext = B.el('button', { type: 'button', style: 'width:26px;height:26px' }, [icNext()]);
      hNext.addEventListener('click', (e) => { e.stopPropagation(); B.step(1); });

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

      const fsHSeek = B.el('input', { type: 'range', id: 'tw-fs-hseek', min: '0', max: '1000', value: '0', 'aria-label': 'Seek' });
      fsHSeek.addEventListener('input', () => {
        const dur = B.getCurrentDuration();
        const p = Number(fsHSeek.value) / 1000;
        fsHSeek.style.setProperty('--p', `${(p * 100).toFixed(2)}%`);
        if (dur > 0) B.doSeek(p * dur);
      });

      const fsDockLyr = B.el('button', { type: 'button', className: 'on', title: 'Lyrics' }, [icLyrics()]);
      fsDockLyr.addEventListener('click', () => {
        TW.fsQueueOpen = false;
        document.getElementById('tw-fs-qdrawer')?.classList.remove('on');
      });
      const fsDockQ = B.el('button', { type: 'button', title: 'Queue' }, [icQueue()]);
      fsDockQ.addEventListener('click', openDesktopQueue);

      const fsVideo = B.el('video', { id: 'tw-fs-video', 'data-mp-local': '1', autoplay: true, loop: true, muted: true, playsinline: true });
      const fsAmbCvs = B.el('canvas', { id: 'tw-fs-amb-cvs', width: '32', height: '18' });
      const fsLyrSrcBtn = B.el('button', { type: 'button', id: 'tw-fs-lyr-src', className: 'tw-fs-src-pill', title: 'Change Lyrics Provider', text: 'LYRICS · SOURCE ▾' });
      fsLyrSrcBtn.addEventListener('click', () => B.openLyricsChooserSheet());

      const fsOverlay = B.el('div', { id: 'tw-fs', 'data-layout': TW.fsLayout, role: 'dialog', 'aria-label': 'Full Screen Player' }, [
        B.el('div', { id: 'tw-fs-bg' }),
        fsAmbCvs,
        B.el('div', { className: 'tw-fs-top' }, [
          B.el('div', { className: 'tw-fs-pillbar' }, [fsLayoutBtn, fsVidBtn, fsLyrBtn, fsFxBtn, fsSetBtn, fsExitBtn]),
          fsLyrSrcBtn,
        ]),
        B.el('div', { className: 'tw-fs-grid' }, [
          B.el('div', { className: 'tw-fs-left' }, [
            B.el('div', { className: 'tw-fs-stage' }, [
              B.el('div', { className: 'tw-art', id: 'tw-fs-art' }),
              fsVideo,
              B.el('div', { className: 'tw-fs-hover-ctl' }, [
                B.el('div', { style: 'font-size:11px;font-weight:700;opacity:.8', text: 'Hover Controls' }),
                fsHoverLikeBtn,
                B.el('div', { style: 'width:100%;display:flex;flex-direction:column;gap:6px' }, [
                  B.el('div', { style: 'display:flex;justify-content:center;align-items:center;gap:14px' }, [hPrev, hPlay, hNext]),
                  B.el('div', { style: 'display:flex;align-items:center;gap:6px;font-size:10.5px;opacity:.85;font-variant-numeric:tabular-nums' }, [
                    B.el('span', { id: 'tw-fs-hcur', text: '0:00' }),
                    fsHSeek,
                    B.el('span', { id: 'tw-fs-hdur', text: '0:00' }),
                  ]),
                ]),
              ]),
            ]),
            B.el('div', { className: 'tw-fs-meta-bar' }, [
              B.el('div', { style: 'display:flex;align-items:center;justify-content:space-between;gap:12px' }, [
                B.el('div', { className: 'tw-fs-meta', style: 'min-width:0;flex:1' }, [
                  B.el('h1', { id: 'tw-fs-title', text: 'Not playing' }),
                  B.el('p', { id: 'tw-fs-by', text: 'Spotify' }),
                ]),
                fsLikeBtn,
              ]),
              B.el('div', { className: 'tw-fs-split-ctl', style: 'display:flex;flex-direction:column;gap:8px' }, [
                B.el('div', { style: 'display:flex;align-items:center;gap:10px;font-size:12px;color:rgba(255,255,255,.75);font-variant-numeric:tabular-nums' }, [
                  B.el('span', { id: 'tw-fs-cur', text: '0:00' }),
                  fsSeek,
                  B.el('span', { id: 'tw-fs-dur', text: '0:00' }),
                ]),
                B.el('div', { className: 'tw-fs-ctl' }, [fsShuf, fsPrev, fsPlay, fsNext, fsRep]),
              ]),
            ]),
          ]),
          B.el('div', { className: 'tw-fs-lyr-wrap' }, [
            B.el('div', { className: 'tw-lyr', id: 'tw-fs-lyr' }),
          ]),
        ]),
        B.el('div', { className: 'tw-fs-qdrawer', id: 'tw-fs-qdrawer' }),
        B.el('div', { className: 'tw-fs-dock' }, [fsDockLyr, fsDockQ]),
      ]);
      document.body.appendChild(fsOverlay);

      let fsIdleTimer = null;
      const wakeFsControls = () => {
        fsOverlay.classList.remove('fs-idle');
        if (fsIdleTimer) clearTimeout(fsIdleTimer);
        if (!TW.fullscreen) return;
        fsIdleTimer = setTimeout(() => {
          if (TW.fullscreen && !TW.fsQueueOpen) fsOverlay.classList.add('fs-idle');
        }, 3800);
      };
      TW.wakeFsControls = wakeFsControls;
      ['mousemove', 'pointerdown', 'keydown', 'touchstart'].forEach((evNm) => {
        fsOverlay.addEventListener(evNm, wakeFsControls, { passive: true });
      });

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

    function syncBrandHeader() {
      const logoHost = document.getElementById('tw-brand-logo');
      if (logoHost && typeof B.makeBrandLogoNode === 'function') {
        B.clearEl(logoHost);
        logoHost.appendChild(B.makeBrandLogoNode(24));
      }
      const nameHost = document.getElementById('tw-brand-name');
      if (nameHost && typeof B.getBrandNameText === 'function') {
        nameHost.textContent = B.getBrandNameText();
      }
    }

    function syncThemeAttributes() {
      syncBrandHeader();
      const shell = document.getElementById('tw-shell');
      const fs = document.getElementById('tw-fs');
      if (!shell) return;
      const mq = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
      const th = B.PR.th === 'auto' ? (mq ? 'dark' : 'light') : (B.PR.th === 'light' ? 'light' : 'dark');
      const animMode = B.PR.animMode === 'none' || B.PR.animMode === 'minimum' || B.PR.animMode === 'all'
        ? B.PR.animMode
        : (B.PR.rm ? 'none' : 'all');
      shell.dataset.theme = th;
      shell.dataset.amoled = B.PR.amoled ? '1' : '0';
      shell.dataset.rm = animMode === 'none' ? '1' : '0';
      shell.dataset.anim = animMode;
      if (fs) {
        fs.dataset.rm = animMode === 'none' ? '1' : '0';
        fs.dataset.anim = animMode;
      }
      const ctxRoot = document.getElementById('tw-ctx-root');
      if (ctxRoot) {
        ctxRoot.dataset.theme = th;
        ctxRoot.dataset.anim = animMode;
      }
      if (B.PR.ac) shell.style.setProperty('--tw-accent', B.PR.ac);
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
        if (TW.normToolbarObserver) {
          TW.normToolbarObserver.disconnect();
          TW.normToolbarObserver = null;
        }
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
        if (B.PR.desktopUi === 'normal') return;
        if (TW._renderRaf) return;
        TW._renderRaf = requestAnimationFrame(() => {
          TW._renderRaf = 0;
          if (!scope || scope === 'lib') renderSidebar();
          const curMainSig = TW.nav === 'home' ? 'home' : (TW.nav === 'library' ? `${TW.openType}:${TW.openPlId}` : TW.nav);
          if (TW.nav === 'home' || (TW.nav === 'library' && (TW.openType === 'playlist' || TW.openType === 'all'))) {
            renderMain();
          }
          TW._lastMainSig = curMainSig;
        });
      },
      openProfile(userIdOpt, infoOpt) {
        openProfileInMain(userIdOpt || '', infoOpt || null);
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
      onQueueChanged() {
        refreshOpenQueues();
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
      const typing = Boolean(e.target && (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.target.isContentEditable));
      if (!typing && (e.key === 'u' || e.key === 'U') && ((e.ctrlKey && e.shiftKey) || e.altKey)) {
        e.preventDefault();
        switchDesktopUiMode(B.PR.desktopUi === 'normal' ? 'tidewater' : 'normal');
        return;
      }
      if (e.key === 'Escape' && TW.fullscreen && !activeCtxState) toggleFullscreen(false);
      if (B.PR.desktopUi !== 'normal' && (e.key === 'f' || e.key === 'F') && !typing) {
        toggleFullscreen();
      }
    });
    document.addEventListener('fullscreenchange', () => {
      if (!document.fullscreenElement && TW.fullscreen) {
        TW.fullscreen = false;
        document.getElementById('tw-shell')?.classList.remove('fs-behind');
        document.getElementById('tw-fs')?.classList.remove('on');
        const fsBtn = document.getElementById('tw-fs-btn');
        if (fsBtn) {
          fsBtn.classList.remove('on');
          B.clearEl(fsBtn);
          fsBtn.appendChild(icFullscreen(false));
        }
        syncCanvasVideos(B.isCurrentPaused());
      }
    });

    let bodyObserverAttached = false;
    const ensureBodyObserver = () => {
      if (bodyObserverAttached || typeof MutationObserver !== 'function') return;
      const obsTarget = document.documentElement || document.body;
      if (!obsTarget) return;
      bodyObserverAttached = true;
      let remountTimer = 0;
      const bodyObserver = new MutationObserver(() => {
        if (!document.body || document.getElementById('tw-shell')) return;
        if (remountTimer) return;
        remountTimer = setTimeout(() => {
          remountTimer = 0;
          if (document.body && !document.getElementById('tw-shell')) {
            safeMountDesktopShell();
          }
        }, 120);
      });
      bodyObserver.observe(obsTarget, { childList: true, subtree: true });
    };

    const safeMountDesktopShell = () => {
      try {
        injectDesktopStyles();
        ensureBodyObserver();
        mountDesktopShell();
      } catch (err) {
        try { console.error('[TW] mountDesktopShell error', err); } catch { }
        const orphan = document.getElementById('tw-shell');
        if (orphan && !document.getElementById('tw-app')) orphan.remove();
      }
    };

    if (document.body) safeMountDesktopShell();
    else {
      document.addEventListener('DOMContentLoaded', safeMountDesktopShell, { once: true });
      window.addEventListener('load', () => {
        if (!document.getElementById('tw-shell')) safeMountDesktopShell();
      }, { once: true });
    }
    ensureBodyObserver();

    setInterval(updateSeekVisual, 250);
    setInterval(() => {
      if (!TW.fullscreen || !TW.videoEnabled || B.PR.rm === true || B.isCurrentPaused()) return;
      const vid = document.getElementById('tw-fs-video');
      const cvs = document.getElementById('tw-fs-amb-cvs');
      if (!vid || !cvs || vid.readyState < 2) return;
      try {
        const ctx = cvs.getContext('2d', { alpha: false });
        if (!ctx) return;
        ctx.globalAlpha = 0.22;
        ctx.drawImage(vid, 0, 0, cvs.width, cvs.height);
        ctx.globalAlpha = 1;
      } catch { }
    }, 90);
    setInterval(() => {
      if (B.PR.desktopUi === 'normal') {
        ensureNormalToolbar();
        return;
      }
      if (TW.fullscreen || (!TW.rightHidden && TW.rightMode === 'np')) {
        syncCanvasVideos(B.isCurrentPaused());
      }
    }, 1200);
  });
})();
