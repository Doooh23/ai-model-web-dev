/* ============================================================================
 *  icons.js — 아이콘과 모델 계열 그림
 *
 *  이 사이트는 보안 설정(CSP)상 바깥 이미지를 불러오지 않습니다. 그래서
 *  아이콘과 그림은 모두 여기서 SVG 문자열로 직접 그립니다.
 *  - ICON : 선 아이콘(24×24, 글자색을 따라감)
 *  - FAM  : 모델 계열별 작은 그림 + 고유색 (모델 도감 카드)
 * ==========================================================================*/
(function (root) {
  'use strict';

  const S = function (body, extra) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"' + (extra || '') + '>' + body + '</svg>';
  };

  const ICON = {
    home: S('<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/>'),
    models: S('<rect x="3" y="3" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="2"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="2"/><path d="M17.2 13.5v7.5M13.5 17.2H21"/>'),
    universe: S('<path d="M3 4h18l-7 8.5V19l-4 2v-8.5z"/>'),
    lab: S('<path d="M9 3h6"/><path d="M10 3v6.5L4.6 18.4A1.8 1.8 0 0 0 6.1 21h11.8a1.8 1.8 0 0 0 1.5-2.6L14 9.5V3"/><path d="M7.2 15h9.6"/>'),
    trade: S('<path d="M3 17l5-5 4 3 8-8"/><path d="M15 7h5v5"/><path d="M3 21h18"/>'),
    regime: S('<path d="M2 8c2.5-3 5-3 7.5 0s5 3 7.5 0 3.5-2 5-1"/><path d="M2 14c2.5-3 5-3 7.5 0s5 3 7.5 0 3.5-2 5-1"/><path d="M2 20c2.5-3 5-3 7.5 0s5 3 7.5 0 3.5-2 5-1"/>'),
    score: S('<path d="M8 21h8M12 17v4"/><path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>'),
    learn: S('<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5"/><path d="M22 9v6"/>'),
    guide: S('<path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v17H6.5A2.5 2.5 0 0 0 4 21.5z"/><path d="M4 21.5A2.5 2.5 0 0 1 6.5 19H20v3H6.5"/><path d="M9 7h7M9 11h5"/>'),
    expand: S('<path d="M15 3h6v6"/><path d="M9 21H3v-6"/><path d="M21 3l-7 7"/><path d="M3 21l7-7"/>'),
    arrow: S('<path d="M5 12h14"/><path d="M13 6l6 6-6 6"/>'),
    play: S('<path d="M7 4v16l13-8z" fill="currentColor"/>'),
    check: S('<path d="M4 12.5l5 5L20 6.5"/>'),
    shield: S('<path d="M12 3l8 3v6c0 4.5-3.4 8.2-8 9-4.6-.8-8-4.5-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>'),
    warn: S('<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17.5v.01"/>'),
    ban: S('<circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/>'),
    coin: S('<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6"/><path d="M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/>'),
    clock: S('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
    chart: S('<path d="M3 3v18h18"/><path d="M7 15l4-5 3 3 5-7"/>'),
    data: S('<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>'),
    cpu: S('<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>'),
    building: S('<path d="M4 21V5l8-3v19"/><path d="M12 8l8 3v10"/><path d="M2 21h20M7 8v.01M7 12v.01M7 16v.01M16 14v.01M16 17v.01"/>'),
    calendar: S('<rect x="3" y="4.5" width="18" height="16.5" rx="2"/><path d="M3 10h18M8 2.5v4M16 2.5v4"/>'),
    scale: S('<path d="M12 3v18M5 21h14"/><path d="M5 7h14"/><path d="M5 7l-3 7a3.5 3.5 0 0 0 6 0z"/><path d="M19 7l-3 7a3.5 3.5 0 0 0 6 0z"/>'),
    eyeoff: S('<path d="M3 3l18 18"/><path d="M10.6 5.2A10 10 0 0 1 12 5c5 0 9 4.5 10 7-.4 1-1.2 2.3-2.4 3.5M6.6 6.6C4.5 8 3 10.1 2 12c1 2.5 5 7 10 7 1.8 0 3.4-.5 4.8-1.3"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>'),
    spark: S('<path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M18.4 5.6l-2.8 2.8M8.4 15.6l-2.8 2.8"/>'),
    dice: S('<rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8.5" cy="8.5" r="1.2" fill="currentColor"/><circle cx="15.5" cy="15.5" r="1.2" fill="currentColor"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/>'),
    gap: S('<rect x="2" y="6" width="7" height="12" rx="1.5"/><rect x="15" y="6" width="7" height="12" rx="1.5"/><path d="M11 12h2" stroke-dasharray="1 2"/>'),
    sliders: S('<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>'),
    flag: S('<path d="M5 21V4"/><path d="M5 4h11l-2 4 2 4H5"/>')
  };

  /* 모델 계열 그림 — 24×24, 고유색은 카드 쪽에서 입힙니다 */
  const G = function (body) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + body + '</svg>';
  };
  const dot = function (x, y, r, fill) {
    return '<circle cx="' + x + '" cy="' + y + '" r="' + (r || 1.6) + '" fill="' + (fill || 'currentColor') + '" stroke="none"/>';
  };

  const FAM = {
    '선형':        { c: '#4f46e5', g: G(dot(4, 18) + dot(8, 15) + dot(11, 13.5) + dot(15, 10) + dot(19, 6) + '<path d="M3 19.5 21 5"/>') },
    '거리 기반':   { c: '#0891b2', g: G('<circle cx="12" cy="12" r="7" stroke-dasharray="2 2"/>' + dot(12, 12, 2.2) + dot(8, 9) + dot(15.5, 8.5) + dot(9, 15.5) + dot(20.5, 18, 1.4, 'none')) },
    '확률':        { c: '#9333ea', g: G('<path d="M2 20c3 0 4-1 6-6s3-9 4-9 2 4 4 9 3 6 6 6"/><path d="M12 5v15" stroke-dasharray="1.5 2"/>') },
    '커널':        { c: '#db2777', g: G('<path d="M3 20c4-1 4-9 9-9s5-7 9-8"/>' + dot(5, 8) + dot(8, 5) + dot(15, 18) + dot(19, 15)) },
    '트리 앙상블': { c: '#059669', g: G('<path d="M12 3v5M12 8 7 13M12 8l5 5M7 13l-3 5M7 13l3 5M17 13l-2 5M17 13l3 5"/>' + dot(12, 3, 1.8) + dot(4, 19) + dot(10, 19) + dot(15, 19) + dot(20, 19)) },
    '신경망':      { c: '#d97706', g: G('<path d="M4 6l8 6M4 18l8-6M4 6l8-6M12 12l8-6M12 12l8 6M4 18l8 0M12 18l8-12"/>' + dot(4, 6, 2) + dot(4, 18, 2) + dot(12, 12, 2) + dot(12, 18, 2) + dot(20, 6, 2) + dot(20, 18, 2)) },
    '앙상블':      { c: '#0d9488', g: G('<circle cx="8.5" cy="9" r="5"/><circle cx="15.5" cy="9" r="5"/><circle cx="12" cy="15.5" r="5"/>') },
    '순환 신경망': { c: '#2563eb', g: G('<path d="M5 12a7 7 0 1 1 3 5.7"/><path d="M5 17v-4h4"/>' + dot(12, 12, 2.4)) },
    '합성곱 신경망': { c: '#7c3aed', g: G('<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18M15 3v18M3 9h18M3 15h18"/><rect x="9" y="9" width="6" height="6" fill="currentColor" stroke="none" opacity=".45"/>') },
    '어텐션':      { c: '#e11d48', g: G('<path d="M2 12s3.5-6.5 10-6.5S22 12 22 12s-3.5 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>' + dot(12, 12, 1.2)) },
    '통계':        { c: '#475569', g: G('<path d="M17 4H6l6 8-6 8h11"/>') },
    '군집':        { c: '#0369a1', g: G(dot(5, 6) + dot(7.5, 8) + dot(5, 9.5) + dot(17, 5) + dot(19, 7.5) + dot(16.5, 8.5) + dot(11, 17) + dot(13.5, 19) + dot(10, 20) + '<circle cx="6" cy="8" r="4" stroke-dasharray="1.5 1.5"/><circle cx="17.5" cy="7" r="4" stroke-dasharray="1.5 1.5"/><circle cx="11.5" cy="18.5" r="4" stroke-dasharray="1.5 1.5"/>') },
    '이상 탐지':   { c: '#c62828', g: G(dot(6, 14) + dot(8, 16) + dot(9, 12.5) + dot(11, 15) + dot(7, 18) + dot(10, 18.5) + '<circle cx="18.5" cy="5.5" r="2.5" fill="currentColor" opacity=".25"/>' + dot(18.5, 5.5, 1.6)) },
    '확률 · 상태': { c: '#7c3aed', g: G('<circle cx="5" cy="12" r="3"/><circle cx="19" cy="6" r="3"/><circle cx="19" cy="18" r="3"/><path d="M8 11l8-4M8 13l8 4M19 9v6"/>') },
    '기준선':      { c: '#a15c00', g: G('<path d="M2 16h20"/><path d="M5 16v-3M9 16v-5M13 16v-3M17 16v-5M21 16v-3" stroke-width="1.5"/>') }
  };

  let FAM_BASE = null;
  /* 기준선은 저마다 하는 일이 달라 그림도 따로 둡니다 */
  const BASE = {
    coin:     G('<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="5" stroke-dasharray="2 2"/>'),
    buyhold:  G('<path d="M3 19c3-1 4-5 7-6s4 2 7-3 3-5 4-6"/><path d="M3 21h18"/><rect x="8.5" y="2.5" width="7" height="5" rx="1.2"/><path d="M10.5 2.5V1.5h3v1"/>'),
    alwaysup: G('<path d="M12 21V4"/><path d="M5.5 10.5 12 4l6.5 6.5"/>'),
    rw:       G('<path d="M4 15h6v-6h10"/><path d="M16 5l4 4-4 4"/>'),
    momentum: G('<path d="M3 18c4 0 6-3 9-7s5-6 9-6"/><path d="M3 20c4 0 7-2 10-5s5-4 8-4" stroke-dasharray="2 2"/>'),
    arima:    G('<path d="M17 4H6l6 8-6 8h11"/>'),
    ewma:     G('<path d="M3 20h3V9h3v11h3V13h3v7h3V16h3v4"/>')
  };
  FAM_BASE = BASE;

  function famOf(family) {
    if (!family) return FAM['기준선'];
    if (FAM[family]) return FAM[family];
    if (family.indexOf('기준선') === 0) return FAM['기준선'];
    const k = Object.keys(FAM).filter(function (x) { return family.indexOf(x) >= 0; })[0];
    return k ? FAM[k] : FAM['통계'];
  }

  function hexRgb(hex) {
    const h = hex.replace('#', '');
    return [0, 2, 4].map(function (i) { return parseInt(h.substr(i, 2), 16); }).join(',');
  }

  root.ICON = ICON;
  root.FAM = { of: famOf, rgb: hexRgb, base: function (id) { return FAM_BASE[id] || null; } };
})(window.QL = window.QL || {});
