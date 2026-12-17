/* ============================================================================
 *  art.js — 화면 첫머리(히어로)의 움직이는 그림
 *
 *  글을 읽기 전에 "이 화면은 무엇에 관한 것인가"를 그림이 먼저 말하게 합니다.
 *  애니메이션은 CSS(style.css 의 .draw/.floaty/...)가 맡고, 여기서는 모양만
 *  그립니다. 움직임 줄이기 설정을 켜면 전부 멈춘 그림으로 보입니다.
 * ==========================================================================*/
(function (root) {
  'use strict';

  const svg = function (body) {
    return '<svg viewBox="0 0 420 280" role="img" aria-hidden="true">' + body + '</svg>';
  };
  const K = 'var(--k)';

  // 주가처럼 생긴 선(고정된 모양 — 매번 같은 그림)
  //  위로 조금씩 오르는(=y가 줄어드는) 들쭉날쭉한 선. lo~hi 안에 머뭅니다.
  function wiggle(x0, x1, y0, amp, seed, n, lo, hi) {
    let s = seed, y = y0, d = 'M' + x0 + ' ' + y0;
    const N = n || 26, step = (x1 - x0) / N;
    lo = lo || 60; hi = hi || 215;
    for (let i = 1; i <= N; i++) {
      s = (s * 9301 + 49297) % 233280;
      y += (s / 233280 - 0.62) * amp;
      y = Math.max(lo, Math.min(hi, y));
      d += ' L' + (x0 + i * step).toFixed(1) + ' ' + y.toFixed(1);
    }
    return d;
  }

  const ART = {
    /* 시작 — 오늘까지의 주가, 그리고 물음표가 걸린 내일 */
    home: function () {
      return svg(
        '<defs><linearGradient id="ah" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6366f1" stop-opacity=".28"/><stop offset="1" stop-color="#6366f1" stop-opacity="0"/></linearGradient></defs>' +
        '<rect x="20" y="20" width="380" height="240" rx="22" fill="#fff" stroke="#e2e6f0"/>' +
        '<path d="M40 210H380" stroke="#e6e9f1"/><path d="M40 160H380" stroke="#eef0f6"/><path d="M40 110H380" stroke="#eef0f6"/>' +
        '<path d="' + wiggle(40, 270, 200, 26, 11, 22) + ' L270 230 L40 230 Z" fill="url(#ah)" opacity=".9"/>' +
        '<path class="draw" style="--len:620" d="' + wiggle(40, 270, 200, 26, 11, 22) + '" stroke="#4f46e5" stroke-width="4" fill="none" stroke-linejoin="round"/>' +
        '<path d="M270 40V235" stroke="#94a3b8" stroke-width="2" stroke-dasharray="6 6"/>' +
        '<text x="262" y="252" font-size="15" font-weight="800" fill="#566174" text-anchor="end">오늘</text>' +
        '<text x="300" y="252" font-size="15" font-weight="800" fill="#4f46e5">내일</text>' +
        '<g class="floaty"><path d="M300 120 L360 80" stroke="#059669" stroke-width="4" stroke-dasharray="7 7"/><path d="M352 74l10 5-6 9" stroke="#059669" stroke-width="4" fill="none"/></g>' +
        '<g class="floaty f2"><path d="M300 150 L360 190" stroke="#e11d48" stroke-width="4" stroke-dasharray="7 7"/><path d="M350 195l11-2-3-10" stroke="#e11d48" stroke-width="4" fill="none"/></g>' +
        '<g class="pop-in" style="animation-delay:1.6s"><circle cx="330" cy="135" r="30" fill="#4f46e5"/><text x="330" y="148" font-size="38" font-weight="900" fill="#fff" text-anchor="middle">?</text></g>' +
        '<g class="coin" style="transform-origin:95px 70px"><circle cx="95" cy="70" r="24" fill="#fbbf24" stroke="#d97706" stroke-width="3"/><circle cx="95" cy="70" r="13" fill="none" stroke="#d97706" stroke-width="3"/></g>'
      );
    },

    /* 모델 도감 — 서로 다른 생김새의 모델들이 둥둥 */
    models: function () {
      const node = function (x, y, c) { return '<circle cx="' + x + '" cy="' + y + '" r="9" fill="' + c + '"/>'; };
      return svg(
        '<g class="floaty"><rect x="30" y="40" width="160" height="110" rx="20" fill="#fff" stroke="#e2e6f0"/>' +
          '<path d="M60 120 170 60" stroke="#4f46e5" stroke-width="4"/>' +
          [[62, 115], [85, 100], [104, 98], [125, 84], [150, 72], [165, 64]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="5" fill="#a5b4fc"/>'; }).join('') +
          '<text x="45" y="140" font-size="14" font-weight="800" fill="#4f46e5">선형</text></g>' +
        '<g class="floaty f2"><rect x="220" y="25" width="170" height="125" rx="20" fill="#fff" stroke="#e2e6f0"/>' +
          '<path d="M250 70l50-25 50 25M250 70l50 25 50-25M300 45v50M250 110l50-15 50 15M250 70v40M350 70v40" stroke="#f59e0b" stroke-width="3" fill="none"/>' +
          node(250, 70, '#f59e0b') + node(250, 110, '#f59e0b') + node(300, 45, '#fbbf24') + node(300, 95, '#fbbf24') + node(350, 70, '#d97706') + node(350, 110, '#d97706') +
          '<text x="235" y="140" font-size="14" font-weight="800" fill="#b45309">신경망</text></g>' +
        '<g class="floaty f3"><rect x="70" y="170" width="140" height="95" rx="20" fill="#fff" stroke="#e2e6f0"/>' +
          '<path d="M140 185v15M140 200l-30 22M140 200l30 22M110 222l-15 22M110 222l15 22M170 222l-12 22M170 222l14 22" stroke="#059669" stroke-width="3.5"/>' +
          '<circle cx="140" cy="185" r="7" fill="#059669"/><text x="85" y="258" font-size="14" font-weight="800" fill="#047857">트리</text></g>' +
        '<g class="floaty"><rect x="240" y="170" width="150" height="95" rx="20" fill="#fff" stroke="#e2e6f0"/>' +
          '<path d="M255 245c18 0 22-6 32-30s15-38 28-38 18 14 28 38 14 30 32 30" stroke="#9333ea" stroke-width="4" fill="none"/>' +
          '<text x="255" y="198" font-size="14" font-weight="800" fill="#7e22ce">확률</text></g>'
      );
    },

    /* 종목 선정 — 100개가 기준을 통과하며 걸러짐 */
    universe: function () {
      let dots = '';
      const cols = ['#0369a1', '#0ea5e9', '#38bdf8', '#7dd3fc'];
      for (let i = 0; i < 26; i++) {
        const x = 90 + (i % 13) * 19, y = 40 + Math.floor(i / 13) * 22;
        dots += '<circle cx="' + x + '" cy="' + y + '" r="7" fill="' + cols[i % 4] + '"/>';
      }
      return svg(
        dots +
        '<path d="M70 95H350L240 180V240L180 262V180Z" fill="#e6f3fb" stroke="#0369a1" stroke-width="4" stroke-linejoin="round"/>' +
        '<text x="210" y="132" font-size="20" font-weight="900" fill="#0369a1" text-anchor="middle">기준 통과?</text>' +
        '<g class="drop"><circle cx="210" cy="190" r="7" fill="#0369a1"/></g>' +
        '<g class="drop" style="animation-delay:.8s"><circle cx="210" cy="190" r="7" fill="#0ea5e9"/></g>' +
        '<g class="drop" style="animation-delay:1.6s"><circle cx="210" cy="190" r="7" fill="#38bdf8"/></g>' +
        '<g class="pop-in" style="animation-delay:.6s"><rect x="285" y="205" width="110" height="46" rx="23" fill="#0369a1"/><text x="340" y="235" font-size="18" font-weight="900" fill="#fff" text-anchor="middle">선정!</text></g>' +
        '<g class="pop-in" style="animation-delay:1s"><rect x="25" y="205" width="120" height="46" rx="23" fill="#fff" stroke="#c62828" stroke-width="3"/><text x="85" y="235" font-size="17" font-weight="900" fill="#c62828" text-anchor="middle">탈락 사유</text></g>'
      );
    },

    /* 학습 실험실 — 플라스크에서 거품, 모델들이 나란히 달리기 */
    lab: function () {
      const bars = [['#0f766e', 0], ['#14b8a6', .25], ['#5eead4', .5], ['#0d9488', .75]].map(function (b, i) {
        const y = 60 + i * 42;
        return '<rect x="230" y="' + y + '" width="160" height="22" rx="11" fill="#e3f5f2"/>' +
          '<rect class="grow-x" x="230" y="' + y + '" width="' + (90 + i * 17 % 60) + '" height="22" rx="11" fill="' + b[0] + '" style="transform-origin:230px 0;animation:grow 1.4s ' + b[1] + 's cubic-bezier(.2,.8,.2,1) both"/>';
      }).join('');
      return svg(
        '<g class="bob" style="transform-origin:110px 150px">' +
        '<path d="M88 40h44M95 40v70L50 205a18 18 0 0 0 16 27h88a18 18 0 0 0 16-27l-45-95V40" fill="#fff" stroke="#0f766e" stroke-width="5" stroke-linejoin="round"/>' +
        '<path d="M62 185h96l12 22a14 14 0 0 1-13 21H63a14 14 0 0 1-13-21z" fill="#14b8a6" opacity=".85"/>' +
        '<circle class="bubble" cx="95" cy="190" r="6" fill="#ccfbf1"/>' +
        '<circle class="bubble" style="animation-delay:.9s" cx="122" cy="198" r="8" fill="#ccfbf1"/>' +
        '<circle class="bubble" style="animation-delay:1.7s" cx="108" cy="205" r="5" fill="#ccfbf1"/></g>' +
        bars +
        '<text x="230" y="48" font-size="15" font-weight="900" fill="#0f766e">같은 조건으로 동시에 학습</text>' +
        '<path d="M230 240h160" stroke="#0f766e" stroke-width="3" stroke-dasharray="6 6"/><text x="310" y="262" font-size="14" font-weight="800" fill="#566174" text-anchor="middle">0.5 = 찍기</text>'
      );
    },

    /* 모의투자 — 모델 곡선 vs 회색 점선(그냥 들고 있기) */
    trade: function () {
      const b = wiggle(40, 380, 200, 30, 5, 30), a = wiggle(40, 380, 205, 24, 23, 30, 110);
      return svg(
        '<rect x="20" y="20" width="380" height="240" rx="22" fill="#fff" stroke="#e2e6f0"/>' +
        '<path class="draw" style="--len:800" d="' + b + '" stroke="#94a3b8" stroke-width="4" stroke-dasharray="9 7" fill="none"/>' +
        '<path class="draw d2" style="--len:800" d="' + a + '" stroke="#c2410c" stroke-width="4.5" fill="none" stroke-linejoin="round"/>' +
        '<g class="pop-in" style="animation-delay:2.4s"><rect x="40" y="36" width="150" height="34" rx="17" fill="#fdeee4"/><circle cx="58" cy="53" r="6" fill="#c2410c"/><text x="72" y="59" font-size="15" font-weight="800" fill="#9a3412">AI 따라 매매</text></g>' +
        '<g class="pop-in" style="animation-delay:2.7s"><rect x="40" y="76" width="190" height="34" rx="17" fill="#f1f5f9"/><path d="M52 93h14" stroke="#94a3b8" stroke-width="4" stroke-dasharray="5 3"/><text x="74" y="99" font-size="15" font-weight="800" fill="#475569">그냥 사서 들고 있기</text></g>' +
        '<g class="coin" style="transform-origin:350px 70px"><circle cx="350" cy="70" r="22" fill="#fbbf24" stroke="#d97706" stroke-width="3"/><text x="350" y="77" font-size="18" font-weight="900" fill="#92400e" text-anchor="middle">₩</text></g>'
      );
    },

    /* 국면 — 상승·횡보·고변동 세 가지 물결 */
    regime: function () {
      const band = function (y, amp, freq, c, label, dly, id) {
        let d = 'M0 ' + y;
        for (let x = 0; x <= 540; x += 10) d += ' L' + x + ' ' + (y + Math.sin(x / freq) * amp).toFixed(1);
        return '<g><rect x="20" y="' + (y - 34) + '" width="380" height="68" rx="16" fill="' + c + '" opacity=".1"/>' +
          '<g clip-path="url(#' + id + ')"><path class="wave" style="animation-delay:' + dly + 's" d="' + d + '" stroke="' + c + '" stroke-width="4" fill="none"/></g>' +
          '<rect x="30" y="' + (y - 14) + '" width="' + (label.length * 17 + 20) + '" height="28" rx="14" fill="' + c + '"/>' +
          '<text x="40" y="' + (y + 6) + '" font-size="15" font-weight="900" fill="#fff">' + label + '</text></g>';
      };
      return svg(
        '<defs><clipPath id="rgA"><rect x="20" y="20" width="380" height="68" rx="16"/></clipPath><clipPath id="rgB"><rect x="20" y="106" width="380" height="68" rx="16"/></clipPath><clipPath id="rgC"><rect x="20" y="192" width="380" height="68" rx="16"/></clipPath></defs>' +
        band(54, 7, 19.0986, '#059669', '상승', 0, 'rgA') + band(140, 3, 9.5493, '#64748b', '횡보', -2, 'rgB') + band(226, 17, 6.3662, '#c62828', '하락·고변동', -1, 'rgC')
      );
    },

    /* 종합 점수표 — 시상대와 트로피 */
    score: function () {
      return svg(
        '<rect class="grow-up" style="animation-delay:.3s" x="160" y="120" width="100" height="130" rx="10" fill="#a16207"/>' +
        '<rect class="grow-up" style="animation-delay:.6s" x="55" y="160" width="100" height="90" rx="10" fill="#ca8a04"/>' +
        '<rect class="grow-up" style="animation-delay:.9s" x="265" y="185" width="100" height="65" rx="10" fill="#eab308"/>' +
        '<text x="210" y="205" font-size="40" font-weight="900" fill="#fff" text-anchor="middle">1</text>' +
        '<text x="105" y="225" font-size="34" font-weight="900" fill="#fff" text-anchor="middle">2</text>' +
        '<text x="315" y="235" font-size="30" font-weight="900" fill="#fff" text-anchor="middle">3</text>' +
        '<path d="M30 250H390" stroke="#a16207" stroke-width="4"/>' +
        '<g class="floaty"><path d="M185 40h50v26a25 25 0 0 1-50 0z" fill="#fbbf24" stroke="#a16207" stroke-width="4"/><path d="M185 46h-14a12 12 0 0 0 16 18M235 46h14a12 12 0 0 1-16 18" stroke="#a16207" stroke-width="4" fill="none"/><path d="M210 92v14M196 110h28" stroke="#a16207" stroke-width="5"/></g>' +
        '<g class="pop-in" style="animation-delay:1.4s"><rect x="285" y="50" width="120" height="40" rx="20" fill="#fff" stroke="#a16207" stroke-width="3"/><text x="345" y="76" font-size="16" font-weight="900" fill="#a16207" text-anchor="middle">기준선 = 0점</text></g>'
      );
    },

    /* 배우기 — 펼친 책과 전구 */
    learn: function () {
      return svg(
        '<path d="M50 90c50-20 110-20 160 5v150c-50-25-110-25-160-5z" fill="#fff" stroke="#15803d" stroke-width="5" stroke-linejoin="round"/>' +
        '<path d="M370 90c-50-20-110-20-160 5v150c50-25 110-25 160-5z" fill="#e6f6eb" stroke="#15803d" stroke-width="5" stroke-linejoin="round"/>' +
        '<path d="M80 125c35-8 70-6 105 6M80 155c35-8 70-6 105 6M80 185c35-8 70-6 105 6" stroke="#86efac" stroke-width="5" fill="none"/>' +
        '<path d="M240 131c35-12 70-14 105-6M240 161c35-12 70-14 105-6" stroke="#4ade80" stroke-width="5" fill="none"/>' +
        '<g class="pulse" style="transform-origin:300px 60px"><circle cx="300" cy="55" r="30" fill="#fde68a"/><path d="M288 60a14 14 0 1 1 24 0c-3 4-4 6-4 10h-16c0-4-1-6-4-10z" fill="#fbbf24" stroke="#a16207" stroke-width="3"/><path d="M292 76h16" stroke="#a16207" stroke-width="3"/></g>' +
        '<g class="spin-slow" style="transform-origin:300px 55px"><path d="M300 12v8M300 90v8M257 55h8M335 55h8" stroke="#f59e0b" stroke-width="4"/></g>'
      );
    },

    guide: function () { return ART.learn(); }
  };

  root.ART = ART;
})(window.QL = window.QL || {});
