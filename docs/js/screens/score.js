/* ============================================================================
 *  score.js — 6단계: 종합 점수표
 *
 *  채점은 js/score.js(SCORE) 한 곳에서만 합니다. 여기서는 보여 주기만 합니다.
 *  1등이라도 기준선보다 못하면 "이겼다"고 쓰지 않습니다.
 * ==========================================================================*/
(function (root) {
  'use strict';
  const U = root.U, App = root.App, FX = root.FX, RUN = root.RUN, SCORE = root.SCORE, FACTS = root.FACTS, CHAR = root.CHAR;
  const D = function () { return root.DET.score; };

  const RANK_ROWS = 8;
  let weights = Object.assign({}, SCORE.DEFAULT_WEIGHTS);
  const build = function (run) { return SCORE.build(run, weights); };
  //  기준선까지 한 줄로 세웁니다. 공부하지 않는 규칙이 몇 위인지가 이 표의 핵심입니다
  const ranked = function (t) {
    return (t.groups.direction || []).filter(function (r) { return r.total !== null && isFinite(r.total); })
      .sort(function (a, b) { return b.total - a.total; });
  };
  const tag = function (r) { return r.baseline ? '<small class="base">기준선</small>' : ''; };
  const pts = function (v) { return (+v.toFixed(1) < 0 ? '−' : '') + Math.abs(v).toFixed(1); };
  const POD_AT = { 1: 760, 2: 420, 3: 120 };   // 3위 → 2위 → 1위 순서로 나옵니다(ms)
  const PODS = 4;            // 시상대에 서는 최대 수(3위가 동점이면 넷)

  const LOOK = { skill: ['check', '얼마나<br>잘 맞혔나'], profit: ['won', '실제로<br>돈이 됐나'],
    stability: ['shield', '여러 번 해도<br>비슷한가'], practical: ['clock', '빠르고<br>설명하기 쉬운가'] };

  function how(el) {
    App.head(el, '기준선과 똑같으면 0점', '예측력과 투자 성과의 0점입니다. 안정성과 실용성은 따로 채점해, 기준선도 총점을 얻을 수 있습니다');
    const g = App.add(el, '', 'axes4'), w = SCORE.normalizeWeights(weights);
    const sum = SCORE.AXES.reduce(function (s, a) { return s + w[a.id]; }, 0);
    SCORE.AXES.forEach(function (a) {
      App.add(g, '<i class="ic">' + App.icon(LOOK[a.id][0]) + '</i><b>' + U.escape(a.name) + '</b><p>' + LOOK[a.id][1] + '</p><strong>' +
        Math.round(w[a.id] / sum * 100) + '%</strong>', 'card axis');
    });
    App.row(el, [App.more('계산식 보기', function () { return D().calc({ weights: weights }); })]);
  }

  //  총점이 나오는 과정. 기준선을 뺀 1위 모델의 실제 값을 식에 넣어 보여 줍니다
  //  소수 둘째 자리까지 적어야 네 줄을 더한 값이 총점과 맞아떨어집니다
  const two = function (v) { return (+v.toFixed(2) < 0 ? '−' : '') + Math.abs(v).toFixed(2); };
  const sign = function (v) { return (+v.toFixed(2) > 0 ? '+' : '') + two(v); };
  const SUM_AT = 120, SUM_GAP = 170;          // 네 줄이 하나씩 더해지고 마지막에 총점(ms)
  function sumUp(el, run) {
    const t = build(run), r = ranked(t).filter(function (x) { return !x.baseline; })[0];
    if (!r) { App.head(el, '점수를 매길 모델이 없습니다'); return; }
    //  값이 없는 축은 총점에서도 빠지므로 여기서도 빼고 비중을 다시 나눕니다
    const axes = SCORE.AXES.filter(function (a) { return r.axes[a.id] !== null && isFinite(r.axes[a.id]); });
    const w = t.weights, sum = axes.reduce(function (s, a) { return s + w[a.id]; }, 0), f = r.stats.foldWin;
    const FROM = {
      skill: '(AUC ' + U.fmt(r.agg.auc.mean, 4) + ' − 0.5) ÷ ' + SCORE.ANCHOR.skillDirection + ' × 100',
      profit: '(샤프 ' + U.fmt(r.agg.sharpe.mean, 3) + ' − 바이앤홀드 ' + U.fmt(t.refs.sharpeBH, 3) + ') × ' + 100 / SCORE.ANCHOR.profitSharpe,
      stability: '시험 ' + f.total + '번 중 ' + f.won + '번 승리 + 점수가 흔들린 정도',
      practical: '학습 속도 + 설명 가능성 ' + r.interpret
    };
    App.head(el, '네 점수에 비중을 곱해 더합니다', 'AI 모델 중 1위인 ' + App.short(r.id) + '의 총점으로 계산해 봅니다');
    const box = App.add(el, '', 'sum');
    axes.forEach(function (a, i) {
      const v = r.axes[a.id], k = w[a.id] / sum, at = SUM_AT + i * SUM_GAP;
      const row = App.add(box, '<b>' + U.escape(a.name) + '</b><span>' + FROM[a.id] + '</span><em>' + two(v) + '점 × ' + Math.round(k * 100) + '%</em><strong></strong>', 'sum-row');
      row.dataset.at = at;
      FX.tally(row.lastChild, v * k, sign, at);
    });
    const all = App.add(box, CHAR.svg(r.id, 'happy') + '<b>' + App.short(r.id) + ' 총점</b><strong></strong>', 'sum-row all'), end = SUM_AT + axes.length * SUM_GAP;
    all.dataset.at = end;
    FX.tally(all.lastChild, r.total, function (x) { return pts(x) + '점'; }, end);
    App.row(el, [App.more('계산식 자세히', function () { return D().calc(t, r); })]);
  }

  function firstLine(first) {
    if (first.length > 3) return '종합 공동 1위가 ' + first.length + '종입니다';
    const names = first.map(function (r) { return App.short(r.id); }).join(', ');
    const base = first.every(function (r) { return r.baseline; });
    return '종합 ' + (first.length > 1 ? '공동 ' : '') + '1위는 ' + names + (base ? ', 기준선입니다' : '');
  }
  //  점수가 같으면 등수도 단 높이도 같습니다
  function podium(el, run) {
    const all = ranked(build(run)), places = SCORE.places(all), SHOW = 6;
    if (!all.length) { App.head(el, '점수를 매길 모델이 없습니다'); return; }
    const medal = all.filter(function (_, i) { return places[i] <= 3; }), top = medal.slice(0, PODS);
    const first = all.filter(function (_, i) { return places[i] === 1; });
    const nBase = all.slice(0, SHOW).filter(function (r) { return r.baseline; }).length;
    const title = App.head(el, FX.live ? '종합 1위는?' : firstLine(first), '방향 예측 ' + all.length + '종의 총점. 상위 ' + Math.min(SHOW, all.length) + '종 가운데 ' + nBase + '종이 기준선입니다' +
      (medal.length > PODS ? '. 동점이 많아 ' + PODS + '종만 세웠습니다' : '')).querySelector('h1');
    const box = App.add(el, '', 'podium' + (top.length > 3 ? ' four' : '')), ids = all.map(function (r) { return r.id; });
    [1, 0, 2, 3].forEach(function (i) {
      const r = top[i], at = places[i];
      if (!r) return;
      const tied = places.filter(function (p) { return p === at; }).length > 1;
      const b = App.add(box, CHAR.svg(r.id, at === 1 ? 'wow' : 'flat') + '<span class="pod-in"><em>' + (tied ? '공동 ' : '') + at + '위</em><b>' +
        App.short(r.id) + '</b><strong></strong>' + tag(r) + '</span>', 'pod p' + at, 'button');
      b.type = 'button';
      b.dataset.at = POD_AT[at];
      FX.tally(b.querySelector('strong'), r.total, function (v) { return pts(v) + '점'; }, POD_AT[at]);
      b.addEventListener('click', function () { App.card(r.id, ids); });
    });
    const cheer = first[0].total > 0 && !first.every(function (r) { return r.baseline; });
    const reveal = setTimeout(function () {                       // 1위가 설 때 이름을 밝힙니다
      title.innerHTML = firstLine(first);
      if (cheer) FX.confetti(el);
    }, FX.live ? POD_AT[1] + 250 : 0);
    return function () { clearTimeout(reveal); };
  }

  function tune(el, run) {
    App.head(el, '무엇을 중요하게 볼까요?');
    const box = App.add(el, '', 'tune'), left = App.add(box, ''), right = App.add(box, '', 'ranks'), rows = {};
    ranked(build(run)).forEach(function (r) {
      const b = App.add(right, '<i></i>' + CHAR.svg(r.id) + '<b>' + App.short(r.id) + tag(r) + '</b><strong></strong>', 'rank', 'button');
      b.type = 'button';
      b.addEventListener('click', function () { App.card(r.id); });
      rows[r.id] = b;
    });
    function paint() {
      FX.flip(right, function () {
        const now = ranked(build(run)), places = SCORE.places(now);
        now.forEach(function (r, i) {
          const b = rows[r.id];
          right.appendChild(b);
          b.querySelector('i').textContent = places[i];
          b.querySelector('strong').textContent = pts(r.total);
          b.style.display = i < RANK_ROWS ? '' : 'none';
        });
      });
    }
    SCORE.AXES.forEach(function (a) {
      const k = App.add(left, '<label><span>' + U.escape(a.name) + '</span><output>' + weights[a.id] + '</output></label>', 'knob');
      const inp = k.appendChild(U.el('input'));
      inp.type = 'range'; inp.min = 0; inp.max = 100; inp.step = 5; inp.value = weights[a.id];
      inp.style.setProperty('--p', inp.value + '%');
      inp.setAttribute('aria-label', a.name + ' 비중');
      inp.addEventListener('input', function () {
        weights = Object.assign({}, weights, { [a.id]: +inp.value });
        k.querySelector('output').textContent = inp.value;
        inp.style.setProperty('--p', inp.value + '%');
        if (SCORE.AXES.some(function (x) { return weights[x.id] > 0; })) paint();
      });
    });
    paint();
    App.row(el, [
      App.btn('기본 비중으로', { kind: 'soft', icon: 'replay', onClick: function () { weights = Object.assign({}, SCORE.DEFAULT_WEIGHTS); App.refresh(); } }),
      App.more('전체 점수표', function () { return D().group(build(run), 'direction'); })
    ]);
  }

  function luck(el, run) {
    const t = build(run), ai = ranked(t).filter(function (r) { return !r.baseline; });
    const n = ai.filter(FACTS.aucReal).length;
    App.head(el, n ? '우연이 아니라고 말할 수 있는 모델은 ' + n + '종' : '모두 우연일 수 있습니다', '동전도 가끔은 잘 맞힙니다. 그래서 점수가 우연인지 통계로 검사했습니다');
    const g = App.add(el, '', 'lucks'), ids = ai.map(function (x) { return x.id; });
    ai.forEach(function (r) {
      const ok = FACTS.aucReal(r), b = App.add(g, CHAR.svg(r.id, ok ? 'happy' : 'flat') + '<b>' + App.short(r.id) + '</b><i class="mark ' + (ok ? 'ok' : 'no') + '">' +
        App.icon(ok ? 'check' : 'cross') + '</i>', 'card luck', 'button');
      b.type = 'button';
      b.setAttribute('aria-label', App.short(r.id) + (ok ? ' 통과' : ' 통과 못 함'));
      b.addEventListener('click', function () { App.card(r.id, ids); });
    });
    App.row(el, [App.more('세 가지 검정 결과', function () { return D().stats(t); })]);
  }

  /* ------------------------------------------------------------------------
   *  종목 확장 — 포스터의 종목 비교 표. 다섯 종목을 한꺼번에 다시 돌리면 몇 분이
   *  걸려 포스터 값을 옮겨 적었습니다. 지금 계산한 값이 아니라고 화면에 밝힙니다.
   * ----------------------------------------------------------------------*/
  const FIVE = [
    { id: 'AAPL', up: 53.0, auc: .4949, best: '0.5072 (k-최근접 이웃)', sharpe: .71, vol: '+8.6% (GJR-GARCH)' },
    { id: 'MSFT', up: 53.6, auc: .5062, best: '0.5313 (그래디언트부스팅)', sharpe: .69, vol: '−0.0% (HAR-RV)' },
    { id: 'NVDA', up: 51.8, auc: .4939, best: '0.5074 (나이브베이즈)', sharpe: 1.24, vol: '+1.4% (GJR-GARCH)' },
    { id: 'GOOGL', up: 53.4, auc: .5011, best: '0.5202 (나이브베이즈)', sharpe: .94, vol: '−0.2% (GJR-GARCH)' },
    { id: 'TSLA', up: 51.6, auc: .5128, best: '0.5254 (나이브베이즈)', sharpe: .34, vol: '+1.2% (GJR-GARCH)' }
  ];
  function five(el) {
    App.head(el, '종목을 바꿔도 바이앤홀드를 못 넘었습니다', '모델 10종씩 시험한 연구 포스터의 결과입니다. 변동성은 세 종목에서만 기준선보다 나아졌습니다');
    const g = App.add(el, '', 'five');
    FIVE.forEach(function (s) {
      const ok = s.vol[0] === '+';
      App.add(g, '<b>' + s.id + '</b><p>모델 평균 AUC</p><strong>' + s.auc.toFixed(3) + '</strong><p>바이앤홀드 초과</p><strong>0 / 10</strong><p>변동성 최대 개선</p><strong class="' +
        (ok ? 'rise' : '') + '">' + (ok ? s.vol.split(' ')[0] : '없음') + '</strong>', 'card');
    });
    App.row(el, [App.more('종목별 자세한 표', function () { return D().five(FIVE); })]);
  }

  //  포스터 「결론」 ①②③. 숫자는 방금 돌린 결과에서 셉니다
  function finals(el, run) {
    const f = FACTS.of(run), d = f.dir, v = f.vol;
    const share = function (a, n) { return n ? a / n : 0; };
    App.head(el, share(v.better, v.n) > share(d.over, d.n) ? '모델보다 문제가 결과를 가를 수 있습니다' : '무엇을 맞히든 기준선은 높았습니다',
      'AI 예측을 무조건 믿지 말고, 기준 모델과 거래비용을 함께 봐야 합니다');
    const g = App.add(el, '', 'finals');
    const card = function (q, id, good, big, b, note) {
      App.add(g, '<p>' + q + '</p>' + CHAR.svg(id, good ? 'happy' : 'flat') + '<strong>' + big + '</strong><b>' + b + '</b><small>' + note + '</small>', 'card final');
    };
    card('방향 예측', 'coin', d.sure, d.sure + ' / ' + d.n, '통계적으로 유의한 모델', 'AUC 0.5(동전)와 비교');
    card('모의투자', 'buyhold', d.beat, d.beat + ' / ' + d.n, '바이앤홀드를 넘은 모델', run.config.costBps ? '거래비용 편도 ' + RUN.fee(run.config.costBps) + ' 적용' : '거래비용 없이 계산');
    card('변동성 예측', v.best ? v.best.id : 'ewma', v.better, v.better ? '+' + (v.best.gain * 100).toFixed(1) + '%' : '없음',
      v.better ? '기준선보다 오차 개선' : '기준선보다 나은 모델', (v.better ? App.short(v.best.id) + ', ' : '') + (v.sure ? '통계로 확인된 모델 ' + v.sure + '종' : '통계로 확인되지는 않음'));
    App.row(el, [App.more('축별 1위 자세히', function () { return D().verdict(build(run)); }),
      App.btn('네 모델 정밀 비교', { kind: 'line', icon: 'chart', href: 'verdict.html' })]);
  }

  //  포스터 「제언」 세 가지
  function next(el) {
    App.head(el, '다음에는 이렇게 해 보려 합니다', '종목 선정과 모델 설정에 한계가 있어, 이 결과를 일반화할 때는 조심해야 합니다');
    const g = App.add(el, '', 'finals asks3');
    [['입력 정보 늘리기', 'forest', '재무정보, 뉴스, 투자 심리를 더하면 예측이 나아지는지 확인합니다'],
      ['맞힐 대상 넓히기', 'garch', '주간·월간 예측이나 큰 폭의 주가 변동을 맞혀 봅니다'],
      ['새 모델 더하기', 'transformer', '이 웹앱에 새 모델과 입력값을 넣어 같은 조건에서 비교합니다']].forEach(function (x) {
      App.add(g, CHAR.svg(x[1]) + '<b>' + x[0] + '</b><small>' + x[2] + '</small>', 'card final');
    });
    App.row(el, [App.more('연구의 한계', function () { return D().limits(); })]);
  }

  App.register('score', { scenes: [
    { t: '채점 방법', draw: how }, RUN.scene('총점 계산', sumUp), RUN.scene('종합 순위', podium), RUN.scene('비중 바꿔 보기', tune),
    RUN.scene('우연일까?', luck), { t: '종목 바꿔 보기', draw: five }, RUN.scene('결론', finals), { t: '제언', draw: next }
  ] });
})(window.QL = window.QL || {});
