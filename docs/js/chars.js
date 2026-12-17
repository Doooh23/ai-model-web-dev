/* ============================================================================
 *  chars.js — 모델 30개를 캐릭터로
 *
 *  멀리 앉은 청중은 "그래디언트부스팅"이라는 글자보다 그림을 먼저 알아봅니다.
 *  그래서 모델마다 원리를 닮은 캐릭터를 하나씩 줍니다.
 *    랜덤포레스트 = 숲, EGARCH = 달걀(egg), HMM = 숨은 상태라서 유령 …
 *
 *  CHAR.svg(id, mood) 하나만 부르면 됩니다.
 *    mood: happy(기본) · sad · flat · wow
 *  움직임(눈 깜빡임·통통 튀기)은 stage.css 의 .ch 규칙이 맡습니다.
 * ==========================================================================*/
(function (root) {
  'use strict';
  const INK = '#16181d';

  /* ------------------------------------------------------------------------
   *  몸에 붙는 부품
   * ----------------------------------------------------------------------*/
  function legs(x1, x2, y) {
    const leg = function (x, d) {
      return '<path d="M' + x + ' ' + y + 'V200" stroke="' + INK + '" stroke-width="8"/>' +
        '<path d="M' + x + ' 201h' + (d * 12) + '" stroke="' + INK + '" stroke-width="11"/>';
    };
    return '<g stroke-linecap="round" fill="none">' + leg(x1, -1) + leg(x2, 1) + '</g>';
  }
  function arms(x1, x2, y, mood) {
    const up = mood === 'happy' || mood === 'wow';
    const dy = up ? -26 : 22;
    return '<g stroke="' + INK + '" stroke-width="8" stroke-linecap="round" fill="none">' +
      '<path d="M' + x1 + ' ' + y + 'q-16 ' + (up ? 2 : 4) + ' -22 ' + dy + '"/>' +
      '<path d="M' + x2 + ' ' + y + 'q16 ' + (up ? 2 : 4) + ' 22 ' + dy + '"/></g>';
  }
  function face(cx, cy, s, mood) {
    const e = 17 * s, r = 7 * s;
    const eye = function (x) {
      return '<g class="eye" style="transform-origin:' + x + 'px ' + cy + 'px">' +
        '<circle cx="' + x + '" cy="' + cy + '" r="' + r + '" fill="' + INK + '"/>' +
        '<circle cx="' + (x + r * .32) + '" cy="' + (cy - r * .34) + '" r="' + (r * .34) + '" fill="#fff"/></g>';
    };
    const my = cy + 15 * s, w = 11 * s;
    let mouth;
    if (mood === 'sad') mouth = '<path d="M' + (cx - w) + ' ' + (my + 7 * s) + 'q' + w + ' ' + (-11 * s) + ' ' + (2 * w) + ' 0"';
    else if (mood === 'flat') mouth = '<path d="M' + (cx - w * .8) + ' ' + (my + 3 * s) + 'h' + (1.6 * w) + '"';
    else if (mood === 'wow') mouth = '<ellipse cx="' + cx + '" cy="' + (my + 5 * s) + '" rx="' + (6 * s) + '" ry="' + (8 * s) + '" style="fill:' + INK + '"';
    else mouth = '<path d="M' + (cx - w) + ' ' + my + 'q' + w + ' ' + (14 * s) + ' ' + (2 * w) + ' 0"';
    return eye(cx - e) + eye(cx + e) + mouth + ' fill="none" stroke="' + INK + '" stroke-width="' + (5 * s) + '" stroke-linecap="round"/>';
  }
  const rect = function (x, y, w, h, r, c) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + r + '" fill="' + c + '"/>'; };
  const circ = function (x, y, r, c) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + c + '"/>'; };
  const path = function (d, c) { return '<path d="' + d + '" fill="' + c + '"/>'; };
  const line = function (d, c, w) { return '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>'; };

  /* ------------------------------------------------------------------------
   *  캐릭터 — c: 대표색, d(m): 그림
   * ----------------------------------------------------------------------*/
  const L = {
    /* 선형 — 자(ruler) 삼형제 */
    logistic: { c: '#3f6df6', d: function (m) {
      return legs(82, 118, 168) + arms(58, 142, 120, m) + rect(58, 34, 84, 140, 16, '#3f6df6') +
        line('M66 150C96 150 104 58 134 58', '#bcd0ff', 9) + face(100, 100, 1, m);
    } },
    ridge: { c: '#2b4fc4', d: function (m) {
      return legs(82, 118, 168) + arms(50, 150, 124, m) + path('M40 172 78 70q22-38 44 0l38 102z', '#2b4fc4') +
        path('M78 70q22-38 44 0l8 22-16-8-14 10-14-10-16 8z', '#fff') + face(100, 124, 1, m);
    } },
    elastic: { c: '#7aa2ff', d: function (m) {
      return legs(82, 118, 168) + arms(52, 148, 118, m) +
        line('M62 58h76M62 84h76M62 110h76M62 136h76M62 160h76', '#7aa2ff', 22) + line('M64 46l72 24M64 124l72 24', '#4b78ea', 7) + face(100, 98, 1, m);
    } },
    /* 거리 기반 — 친구들과 붙어 다님 */
    knn: { c: '#14a3b8', d: function (m) {
      return circ(40, 160, 21, '#8fe0ea') + circ(164, 162, 18, '#8fe0ea') + circ(158, 62, 15, '#8fe0ea') +
        line('M100 112 40 160M100 112 164 162M100 112 158 62', '#0c7c8d', 5) +
        legs(84, 116, 160) + circ(100, 112, 55, '#14a3b8') + face(100, 106, 1.1, m) +
        circ(34, 158, 3, INK) + circ(46, 158, 3, INK) + circ(159, 160, 3, INK) + circ(169, 160, 3, INK);
    } },
    /* 확률 — 종 모양 */
    gnb: { c: '#9a5cf0', d: function (m) {
      return legs(82, 118, 166) + path('M22 172c30 0 34-126 78-126s48 126 78 126z', '#9a5cf0') +
        line('M100 60V50', '#d9c2ff', 8) + arms(58, 142, 124, m) + face(100, 112, 1, m);
    } },
    /* 커널 — 휘어진 경계로 둘로 나뉨 */
    svm: { c: '#e84f9a', d: function (m) {
      return legs(82, 118, 168) + arms(46, 154, 118, m) + rect(42, 46, 116, 126, 40, '#e84f9a') +
        path('M82 46c44 34-34 78 22 126h14a40 40 0 0 0 40-40V86a40 40 0 0 0-40-40z', '#ffb3d6') + face(100, 106, 1.05, m);
    } },
    /* 트리 — 숲 · 쌓아 올린 나무 · 폭풍 속 나무 */
    forest: { c: '#1f9d57', d: function (m) {
      return rect(38, 140, 14, 62, 6, '#8a5a34') + rect(148, 140, 14, 62, 6, '#8a5a34') + rect(90, 150, 20, 52, 8, '#70451f') +
        path('M45 62 82 152H8z', '#57c785') + path('M155 62l37 90h-74z', '#57c785') +
        path('M100 20l34 56h-14l36 84H44l36-84H66z', '#1f9d57') + face(100, 120, 1, m);
    } },
    boosting: { c: '#0f7a4d', d: function (m) {
      return legs(84, 116, 170) + rect(34, 132, 132, 42, 16, '#0f7a4d') + rect(50, 92, 100, 48, 16, '#1fa567') + rect(68, 58, 64, 42, 16, '#5fd39a') +
        line('M100 58V30M86 42l14-14 14 14', '#0f7a4d', 9) + arms(36, 164, 150, m) + face(100, 108, 1, m);
    } },
    rf_vol: { c: '#1b8f80', d: function (m) {
      return rect(90, 146, 20, 56, 8, '#70451f') + circ(62, 104, 34, '#1b8f80') + circ(138, 104, 34, '#1b8f80') + circ(100, 78, 42, '#1b8f80') + circ(100, 120, 40, '#1b8f80') +
        line('M30 168q12-14 24 0t24 0M122 168q12-14 24 0t24 0', '#0d5c52', 7) + face(100, 98, 1.1, m);
    } },
    /* 신경망 — 전구 머리와 연결점 */
    mlp: { c: '#f08a1d', d: function (m) {
      return line('M60 34 100 74M100 24v50M140 34 100 74', '#a75a07', 6) + circ(60, 32, 12, '#ffc27a') + circ(100, 20, 12, '#ffc27a') + circ(140, 32, 12, '#ffc27a') +
        legs(82, 118, 166) + arms(46, 154, 122, m) + circ(100, 116, 56, '#f08a1d') + face(100, 112, 1.1, m);
    } },
    /* 앙상블 — 셋이 어깨동무 */
    ensemble: { c: '#0f9f95', d: function (m) {
      return legs(46, 62, 160) + legs(138, 154, 160) + circ(52, 124, 42, '#7fdad2') + circ(148, 124, 42, '#4cc4ba') + legs(90, 110, 164) +
        circ(100, 112, 48, '#0f9f95') + face(100, 108, .95, m) + circ(34, 112, 5, INK) + circ(50, 110, 5, INK) + circ(150, 110, 5, INK) + circ(166, 112, 5, INK) +
        line('M34 128q8 8 16 0M150 128q8 8 16 0', INK, 4);
    } },
    /* 순환 신경망 — 기억하는 코끼리 · 작은 코끼리 · 우비 입은 코끼리 */
    lstm: { c: '#4b7bec', d: function (m) { return elephant('#4b7bec', '#a9c1ff', m) + line('M150 30a15 15 0 1 1-4-10M150 12v10h-10', INK, 5); } },
    gru: { c: '#45aaf2', d: function (m) { return '<g transform="translate(16 34) scale(.84)">' + elephant('#45aaf2', '#b6e0ff', m) + '</g>'; } },
    lstm_vol: { c: '#3867d6', d: function (m) { return elephant('#3867d6', '#9db6f5', m) + path('M48 66Q100 4 152 66z', '#ffd93b') + line('M36 66h128', '#d9a400', 8); } },
    /* 합성곱 — 무늬를 찾는 카메라 */
    tcn: { c: '#7048e8', d: function (m) {
      return legs(82, 118, 168) + arms(36, 164, 124, m) + rect(72, 42, 42, 24, 10, '#4c2bb8') + rect(34, 58, 132, 114, 26, '#7048e8') +
        rect(46, 70, 108, 90, 16, '#efe9ff') + line('M82 70v90M118 70v90M46 100h108M46 130h108', '#c9b8fb', 4) + face(100, 110, 1.05, m);
    } },
    /* 어텐션 — 커다란 외눈 */
    transformer: { c: '#f0433a', d: function (m) {
      return line('M74 48 62 22M126 48l12-26', '#a81f18', 7) + circ(61, 20, 9, '#ffb4ae') + circ(139, 20, 9, '#ffb4ae') + legs(82, 118, 168) + arms(40, 160, 122, m) +
        rect(38, 44, 124, 130, 48, '#f0433a') + circ(100, 98, 36, '#fff') +
        '<g class="eye" style="transform-origin:100px 98px">' + circ(100, 98, 19, INK) + circ(107, 91, 6, '#fff') + '</g>' +
        line(m === 'sad' ? 'M84 156q16-12 32 0' : (m === 'flat' ? 'M86 152h28' : 'M84 148q16 14 32 0'), INK, 6);
    } },

    /* 사람 — 모델이 아니라, 맞혀 보기에서 답을 고르는 청중 */
    person: { c: '#2f9e6e', d: function (m) {
      return legs(82, 118, 168) + arms(54, 146, 146, m) + rect(54, 116, 92, 62, 26, '#2f9e6e') + circ(100, 78, 50, '#ffdcb5') +
        path('M50 78a50 50 0 0 1 100 0q-18-4-28-22-26 22-72 22z', '#6b4226') + face(100, 90, 1, m);
    } },

    /* 기준선 */
    coin: { c: '#f5b301', d: function (m) {
      return legs(82, 118, 170) + arms(38, 162, 120, m) + circ(100, 106, 70, '#d48f00') + circ(100, 102, 68, '#ffc928') + '<circle cx="100" cy="102" r="54" fill="none" stroke="#d48f00" stroke-width="5" stroke-dasharray="4 11" stroke-linecap="round"/>' + face(100, 98, 1.2, m);
    } },
    buyhold: { c: '#ff8fab', d: function (m) {
      return rect(60, 160, 20, 42, 8, '#c94f70') + rect(122, 160, 20, 42, 8, '#c94f70') + path('M52 74 44 40l34 16zM130 56l30-16-4 36z', '#e06a8b') +
        '<ellipse cx="100" cy="118" rx="72" ry="58" fill="#ff8fab"/>' + rect(82, 54, 36, 9, 4, INK) + '<ellipse cx="100" cy="124" rx="24" ry="17" fill="#e06a8b"/>' +
        circ(92, 124, 4.5, INK) + circ(108, 124, 4.5, INK) + circ(70, 100, 7, INK) + circ(130, 100, 7, INK) +
        line(m === 'sad' ? 'M86 158q14-10 28 0' : 'M86 150q14 11 28 0', INK, 5) + '<g class="hop">' + circ(100, 28, 17, '#ffc928') + line('M100 20v16', '#b87900', 5) + '</g>';
    } },
    alwaysup: { c: '#ff5a5f', d: function (m) {
      return legs(84, 116, 168) + arms(64, 136, 136, m) + path('M100 16 168 92q6 12-8 12h-24v62q0 8-8 8H72q-8 0-8-8v-62H40q-14 0-8-12z', '#ff5a5f') + face(100, 106, 1, m);
    } },
    rw: { c: '#8a94a6', d: function (m) {
      return legs(78, 122, 166) + '<g transform="rotate(-9 100 108)">' + arms(44, 156, 118, m) + rect(42, 50, 116, 116, 24, '#dfe4ec') + circ(64, 72, 7, '#8a94a6') + circ(136, 72, 7, '#8a94a6') + circ(64, 144, 7, '#8a94a6') + circ(136, 144, 7, '#8a94a6') + face(100, 104, 1.05, m) + '</g>';
    } },
    momentum: { c: '#ff7a2f', d: function (m) {
      return line('M14 96h26M6 122h30M18 148h24', '#c9c3b8', 8) + legs(90, 122, 128) + path('M50 60h62V36q0-10 9-4l62 66q7 8 0 16l-62 60q-9 6-9-4v-24H50q-10 0-10-10V70q0-10 10-10z', '#ff7a2f') + face(104, 98, 1, m);
    } },
    arima: { c: '#a98253', d: function (m) {
      return legs(82, 118, 170) + arms(46, 154, 126, m) + rect(46, 56, 108, 118, 34, '#e7cfa8') + path('M42 70q58-54 116 0l-8 10q-50-30-100 0z', '#8b6a3d') +
        face(100, 104, 1, m === 'happy' ? 'flat' : m) + '<g fill="none" stroke="' + INK + '" stroke-width="4"><circle cx="83" cy="104" r="15"/><circle cx="117" cy="104" r="15"/></g>' +
        path('M100 126c-10-8-30-6-36 8 14 6 28 2 36-4 8 6 22 10 36 4-6-14-26-16-36-8z', '#fff');
    } },
    ewma: { c: '#5b6b86', d: function (m) {
      return rect(20, 146, 20, 56, 7, '#ccd5e3') + rect(45, 118, 22, 84, 7, '#a9b6cb') + rect(158, 150, 18, 52, 7, '#ccd5e3') + legs(96, 130, 168) + rect(72, 44, 80, 130, 24, '#5b6b86') + face(112, 94, 1, m);
    } },

    /* 변동성 — 파도 · 번개 파도 · 달걀 · 하루/일주일/한 달 눈사람 */
    garch: { c: '#1c7ed6', d: function (m) { return wave('#1c7ed6', '#8ecbff', m); } },
    gjr: { c: '#1864ab', d: function (m) { return wave('#1864ab', '#74b5ee', m) + path('M150 6l-22 34h15l-9 28 31-38h-16l12-24z', '#ffd93b'); } },
    egarch: { c: '#f2c879', d: function (m) {
      return legs(84, 116, 170) + arms(48, 152, 128, m) + path('M100 26c36 0 58 52 58 86s-24 62-58 62-58-28-58-62 22-86 58-86z', '#fff3d6') +
        path('M43 122l17-12 18 14 22-15 22 15 18-14 17 12c-3 30-26 52-57 52s-54-22-57-52z', '#f2b84b') + face(100, 90, 1, m);
    } },
    har: { c: '#74c0fc', d: function (m) {
      return circ(100, 158, 44, '#4dabf7') + circ(100, 104, 35, '#8fd0ff') + circ(100, 58, 27, '#d6eeff') + face(100, 54, .72, m) +
        line('M66 104 40 84M134 104l26-20', INK, 7) + line('M78 78q22 12 44 0', '#e8590c', 10) + circ(100, 148, 4, INK) + circ(100, 166, 4, INK);
    } },

    /* 국면 — 유령(숨은 상태) · 세 빛깔 공 · 혼자 떨어진 나무 */
    hmm3: { c: '#b197fc', d: function (m) {
      return '<g class="hop">' + path('M42 190V100a58 58 0 0 1 116 0v90l-19-16-20 16-19-16-19 16-20-16z', '#e9e1ff') + path('M42 190V100a58 58 0 0 1 18-42c-8 40-4 90 2 116z', '#b197fc') + face(102, 100, 1.1, m === 'happy' ? 'wow' : m) + '</g>';
    } },
    kmeans3: { c: '#20c997', d: function (m) {
      return legs(84, 116, 166) + arms(44, 156, 118, m) + path('M100 112 46 82a62 62 0 0 1 108 0z', '#ffd43b') + path('M100 112 46 82a62 62 0 0 0 54 92z', '#20c997') + path('M100 112l54-30a62 62 0 0 1-54 92z', '#ff8787') + face(100, 106, 1.1, m);
    } },
    iforest: { c: '#d6336c', d: function (m) {
      return rect(26, 150, 8, 50, 3, '#8a5a34') + rect(50, 156, 8, 44, 3, '#8a5a34') + path('M30 100l22 60H8zM54 110l20 54H34z', '#b7dfc4') +
        rect(126, 152, 18, 50, 7, '#70451f') + path('M135 34l52 124H83z', '#d6336c') + face(135, 122, .95, m) + line('M135 8v12M108 18l7 10M162 18l-7 10', '#d6336c', 6);
    } }
  };

  function elephant(c, c2, m) {
    return legs(72, 128, 168) + '<ellipse cx="42" cy="94" rx="31" ry="40" fill="' + c2 + '"/><ellipse cx="158" cy="94" rx="31" ry="40" fill="' + c2 + '"/>' +
      rect(48, 44, 104, 130, 48, c) + '<g>' + circ(80, 92, 7.5, INK) + circ(120, 92, 7.5, INK) + circ(82.5, 89.5, 2.5, '#fff') + circ(122.5, 89.5, 2.5, '#fff') + '</g>' +
      line('M100 108v30q0 20 22 16', c2, 19) + line(m === 'sad' ? 'M66 142q9-9 18 0' : (m === 'flat' ? 'M66 138h18' : 'M66 134q9 9 18 0'), INK, 5);
  }
  function wave(c, c2, m) {
    return path('M16 202q-4-96 62-134 64-34 96 14 12 24-8 34-12-28-38-18-20 12 2 46 18 28 58 30v28z', c) +
      line('M166 116q-12-28-38-18-20 12 2 46', c2, 9) + line('M34 178q16-12 32 0t32 0 32 0 32 0', c2, 8) + face(74, 122, 1, m);
  }

  /* ------------------------------------------------------------------------
   *  테두리 — 같은 그림을 굵은 검정으로 한 번 더 밑에 깝니다
   *
   *  바탕색은 단계마다 다르고 캐릭터 색은 서른 가지라, 주황 위의 주황이나 흰
   *  카드 위의 흰 유령처럼 묻히는 짝이 꼭 생깁니다. 테두리가 있으면 어떤 바탕
   *  에서도 모양이 보입니다. (CSS filter 는 스탠바이미에서 무거워 쓰지 않습니다)
   * ----------------------------------------------------------------------*/
  const EDGE = 9;            // 원래 굵기에 더하는 값. 절반만 밖으로 보입니다
  function outline(art) {
    const ink = art.replace(/ class="eye"/g, '').replace(/<(path|circle|rect|ellipse)([^>]*)\/>/g, function (_, tag, attrs) {
      if (attrs.indexOf(INK) >= 0) return '';      // 이미 검은 선은 더 굵히면 뭉개집니다
      const w = /stroke-width="([\d.]+)"/.exec(attrs);
      const dark = attrs.replace(/(fill|stroke)="#[0-9a-f]+"/gi, '$1="' + INK + '"');
      if (w) return '<' + tag + dark.replace(w[0], 'stroke-width="' + (parseFloat(w[1]) + EDGE) + '"') + '/>';
      if (!/fill="#/.test(attrs)) return '<' + tag + attrs + '/>';       // 굵기를 묶음에서 물려받는 팔·다리
      return '<' + tag + dark + ' stroke="' + INK + '" stroke-width="' + EDGE + '"/>';
    });
    return '<g stroke-linejoin="round">' + ink + '</g>' + art;
  }

  const CHAR = {};
  CHAR.has = function (id) { return !!L[id]; };
  CHAR.color = function (id) { return (L[id] && L[id].c) || '#5b6b86'; };
  CHAR.svg = function (id, mood) {
    const ch = L[id] || L.coin;
    return '<svg class="ch" viewBox="0 0 200 210" aria-hidden="true">' + outline(ch.d(mood || 'happy')) + '</svg>';
  };
  root.CHAR = CHAR;
})(window.QL = window.QL || {});
