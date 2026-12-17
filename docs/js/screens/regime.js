/* ============================================================================
 *  regime.js — 5단계: 국면 분석
 *
 *  상승·횡보·하락(고변동) 국면을 맑음·흐림·폭풍 그림에 빗대어 보여 줍니다.
 *  숫자는 k-means 가 실제 주가를 보고 나눈 결과(DET.regime.analyze)입니다.
 * ==========================================================================*/
(function (root) {
  'use strict';
  const U = root.U, App = root.App, RUN = root.RUN;
  const D = function () { return root.DET.regime; };

  const WX = [
    '<circle cx="100" cy="70" r="34" fill="#ffd93b"/><g stroke="#ffd93b" stroke-width="9" stroke-linecap="round"><path d="M100 14v10M100 116v10M44 70h10M146 70h10M60 30l7 7M133 103l7 7M140 30l-7 7M67 103l-7 7"/></g>',
    '<circle cx="80" cy="62" r="26" fill="#ffd93b"/><path d="M62 112a26 26 0 0 1 4-52 36 36 0 0 1 68-2 27 27 0 0 1 4 54z" fill="#fff"/>',
    '<path d="M58 84a26 26 0 0 1 4-52 36 36 0 0 1 68-2 27 27 0 0 1 4 54z" fill="#fff"/><path d="M104 72 84 106h15l-9 28 32-38h-17l13-24z" fill="#ffd93b"/><path d="M66 100l-8 20M146 100l-8 20" stroke="#9db6f5" stroke-width="8" stroke-linecap="round"/>'
  ];
  const word = function (A, i) { return U.escape(A.summary[i].name.replace(' 국면', '')); };
  const sky = function (i) { return '<svg class="wx" viewBox="0 0 200 140" aria-hidden="true">' + WX[i] + '</svg>'; };
  const pct = function (x, d) { return (x > 0 ? '+' : (x < 0 ? '−' : '')) + Math.abs(x * 100).toFixed(d) + '%'; };

  //  분석은 무겁지 않지만 장면마다 다시 할 필요는 없어 결과 하나당 한 번만 합니다
  let memo = { run: null, A: null };
  const withA = function (draw) {
    return function (el, run) {
      if (memo.run !== run) memo = { run: run, A: D().analyze(run) };
      if (!memo.A) { App.head(el, '국면을 나누지 못했습니다', '학습 실험실에서 다시 돌려 주세요'); return null; }
      return draw(el, memo.A);
    };
  };

  function weather(el, A) {
    App.head(el, '시장에도 날씨가 있습니다', 'k-means가 수익률과 변동성만 보고 시험 기간을 셋으로 나눴습니다');
    const g = App.add(el, '', 'skies');
    A.summary.forEach(function (s, i) {
      App.add(g, sky(i) + '<b>' + U.escape(s.name) + '</b><strong>' + Math.round(s.share * 100) + '%</strong><p>' + U.comma(s.n) +
        '일</p><p>' + (isFinite(s.vol) ? '연 변동성 ' + (s.vol * 100).toFixed(1) + '%<br>' : '') + '상승일 ' + (s.upRate * 100).toFixed(1) + '%</p>', 'sky s' + i);
    });
    App.row(el, [App.more('국면별 성격 표', function () { return D().nature(A); })]);
  }

  function diary(el, A) {
    const COLORS = D().COLORS, years = {};
    A.dates.forEach(function (d, i) { const y = String(d).slice(0, 4); (years[y] = years[y] || []).push({ d: String(d), g: A.labels[i] }); });
    App.head(el, '국면 달력', '한 칸이 하루입니다. 파란 칸이 몰린 해를 찾아보세요');
    const box = App.add(el, '', 'years');
    Object.keys(years).forEach(function (y) {
      const cv = App.add(box, '<b>' + y + '</b>').appendChild(U.el('canvas')), DAYS = 366;
      cv.width = DAYS * 4; cv.height = 10;
      const c = cv.getContext('2d');
      years[y].forEach(function (x, k, a) {
        const day = function (s) { return (Date.parse(s) - Date.parse(y + '-01-01')) / 864e5; };
        const from = day(x.d), to = k + 1 < a.length ? day(a[k + 1].d) : from + 1;
        c.fillStyle = COLORS[x.g];
        c.fillRect(from * 4, 0, Math.max(4, (to - from) * 4), 10);
      });
    });
    App.add(el, A.summary.map(function (s, i) { return '<span><i style="background:' + COLORS[i] + '"></i>' + word(A, i) + '</span>'; }).join(''), 'key');
  }

  //  그 국면 모델들의 평균 AUC 가 0.5 보다 높고, 우연으로 보기 어려운가
  function beyondLuck(rows, s) {
    const mean = U.mean(rows.map(function (r) { return r.auc; })), up = Math.round(s.n * s.upRate);
    return mean > .5 && root.SCORE.aucTest(mean, up, s.n - up).significant;
  }
  //  국면별 방향 예측 — 비교 모델 전체의 평균 AUC 와 그 국면의 1위
  function scores(el, A) {
    const cells = [0, 1, 2].map(function (g) {
      const rows = A.perModel.filter(function (m) { return !m.r.baseline && isFinite(m.cells[g].auc); })
        .map(function (m) { return { id: m.r.id, auc: m.cells[g].auc }; }).sort(function (a, b) { return b.auc - a.auc; });
      return { n: rows.length, top: rows[0], mean: rows.length ? U.mean(rows.map(function (r) { return r.auc; })) : NaN,
        over: rows.filter(function (r) { return r.auc > .5; }).length, name: A.summary[g].name, sure: rows.length > 0 && beyondLuck(rows, A.summary[g]) };
    });
    const known = cells.filter(function (c) { return c.n; }).sort(function (a, b) { return b.mean - a.mean; });
    const good = known.filter(function (c) { return c.sure; }).length;
    App.head(el, !known.length ? '날수가 모자라 잴 수 없습니다' : (good ? '신호가 보인 국면은 ' + good + '개' :
      (known[0].mean < .5 ? '어느 국면에서도 동전을 못 넘었습니다' : '어느 국면에서도 뚜렷한 신호는 없었습니다')),
      known.length ? '모델 평균 AUC. 가장 높은 ' + known[0].name + (good ? '은 ' : '도 ') + known[0].mean.toFixed(3) + (good ? ', 동전은 0.5입니다' : '. “특정 장세에서는 맞힌다”고 보기 어렵습니다') : '');
    const g = App.add(el, '', 'skies');
    cells.forEach(function (c, i) {
      if (!c.n) { App.add(g, sky(i) + '<b>' + word(A, i) + '</b><p>날수가 너무 적습니다</p>', 'sky s' + i); return; }
      App.add(g, sky(i) + '<b>' + U.escape(A.summary[i].name) + '</b><strong>' + c.mean.toFixed(3) + '</strong><p>0.5를 넘은 모델 ' + c.n + '종 중 ' + c.over +
        '종</p><p>1위 ' + U.escape(App.short(c.top.id)) + ' ' + c.top.auc.toFixed(3) + '</p>', 'sky s' + i);
    });
    App.row(el, [App.more('모델별 국면 성적표', function () { return D().models(A); })]);
  }

  App.register('regime', { scenes: [
    RUN.scene('세 가지 국면', withA(weather)),
    RUN.scene('국면 달력', withA(diary)),
    RUN.scene('국면별 성적', withA(scores))
  ] });
})(window.QL = window.QL || {});
