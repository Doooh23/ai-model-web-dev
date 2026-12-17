/* ============================================================================
 *  icons.js — 선 아이콘
 *
 *  이 사이트는 보안 설정(CSP)상 바깥 이미지를 불러오지 않습니다. 그래서
 *  아이콘은 모두 여기서 SVG 문자열로 직접 그립니다(24×24, 글자색을 따라감).
 *  모델 캐릭터는 chars.js 에 있습니다.
 * ==========================================================================*/
(function (root) {
  'use strict';

  const S = function (body, extra) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"' + (extra || '') + '>' + body + '</svg>';
  };

  const ICON = {
    full: S('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'),
    up: S('<path d="M12 4 21 19H3z" fill="currentColor"/>'),
    down: S('<path d="M12 20 3 5h18z" fill="currentColor"/>'),
    cross: S('<path d="M5 5l14 14M19 5 5 19" stroke-width="3.4"/>'),
    won: S('<circle cx="12" cy="12" r="9.5"/><path d="M6.8 8.5 9.3 16 12 9.5 14.7 16l2.5-7.5M6 11.8h12"/>'),
    replay: S('<path d="M4 12a8 8 0 1 0 2.6-5.9"/><path d="M4 3v5h5"/>'),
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

  root.ICON = ICON;
})(window.QL = window.QL || {});
