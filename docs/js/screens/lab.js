/* ============================================================================
 *  lab.js — 3단계: 학습 실험실
 *
 *  실험 방법 → 실험 조건 → 모델 고르기 → 학습 → 방향 예측 → 변동성 예측
 *  제목에 나오는 결론은 전부 방금 돌린 결과에서 계산합니다. 미리 써 두지 않습니다.
 * ==========================================================================*/
(function (root) {
  'use strict';
  const App = root.App, RUN = root.RUN, REG = root.REG, PRED = root.PRED, FACTS = root.FACTS, EXP = root.EXP, U = root.U;
  const D = function () { return root.DET.lab; };

  /* ------------------------------------------------------------------------
   *  실험 방법 — 과거로 배우고 그다음 기간을 맞히기(워크포워드)
   * ----------------------------------------------------------------------*/
  function method(el) {
    if (!App.needFullData(el)) return;
    const prep = EXP.prepare(Object.assign({}, EXP.DEFAULT, RUN.cfg)), splits = prep.splits, n = splits[splits.length - 1].testHi;
    App.head(el, '과거로 배우고, 그다음을 맞힙니다', splits.length + '번 나누어 시험을 봅니다. 배울수록 아는 것이 많아지는 실제 투자와 같습니다');
    const box = App.add(el, '', 'walk');
    splits.forEach(function (s, i) {
      const pct = function (x) { return (x / n * 100).toFixed(2) + '%'; };
      const row = App.add(box, '<b>' + (i + 1) + '회</b><div class="walk-bar"><i class="tr" style="width:' + pct(s.trainHi - s.trainLo) +
        '">학습 ' + U.comma(s.trainHi - s.trainLo) + '일</i><i class="te" style="left:' + pct(s.testLo) + ';width:' + pct(s.testHi - s.testLo) +
        '"><span>시험&nbsp;</span>' + (s.testHi - s.testLo) + '일</i></div>', 'walk-row');
      row.style.setProperty('--i', i);
    });
    App.add(el, '학습과 시험 사이 ' + (splits[0].testLo - splits[0].trainHi) + '일은 비워 둡니다. 미래가 섞여 들지 않게 하려는 것입니다.', 'lead', 'p');
  }

  /* ------------------------------------------------------------------------
   *  조건
   * ----------------------------------------------------------------------*/
  const ROWS = [
    { key: 'folds', name: '시간순 분할 수', opts: [[3, '3겹'], [5, '5겹'], [7, '7겹']] },
    { key: 'seeds', name: '시드 반복 횟수', opts: [[1, '1회'], [3, '3회'], [5, '5회'], [10, '10회']] },
    { key: 'costBps', name: '거래비용(편도)', opts: [[0, '없음'], [10, '0.10%'], [25, '0.25%'], [50, '0.50%']] }
  ];
  function setup(el) {
    if (!App.needFullData(el)) return;
    App.head(el, '실험 조건', '모든 모델에 똑같이 적용됩니다');
    const box = App.add(el, '', 'setup');
    const pre = Object.keys((PRED.state.data && PRED.state.data.models.lstm.pred) || {});
    const base = pre.length ? pre : ['AAPL'];
    const tickers = base.indexOf(RUN.cfg.ticker) >= 0 ? base : base.concat([RUN.cfg.ticker]);
    const line = function (name, node) { App.add(box, '<b>' + name + '</b>', 'setup-row').appendChild(node); };
    const seg = App.seg(tickers.map(function (t) { return [t, t]; }), RUN.cfg.ticker, function (v) { RUN.setCfg({ ticker: v }); }, '종목');
    const other = App.add(seg, '다른 종목', '', 'button');
    other.type = 'button';
    other.addEventListener('click', function () { App.go('universe', 1); });
    line('종목', seg);
    ROWS.forEach(function (r) {
      line(r.name, App.seg(r.opts, RUN.cfg[r.key], function (v) { RUN.setCfg({ [r.key]: v }); }, r.name));
    });
  }

  /* ------------------------------------------------------------------------
   *  모델 고르기
   * ----------------------------------------------------------------------*/
  function pick(el) {
    if (!App.needFullData(el)) return;
    const title = App.head(el, '').querySelector('h1');
    const count = function () { title.textContent = '비교할 모델 ' + RUN.ids().length + '종 + 기준선'; };
    [['direction', '방향 예측 · 내일 오를까?'], ['volatility', '변동성 예측 · 내일 얼마나 출렁일까?']].forEach(function (g) {
      App.add(el, g[1], 'group-t', 'p');
      const box = App.add(el, '', 'picker');
      REG.list({ task: g[0] }).filter(function (d) { return !d.baseline; }).forEach(function (d) {
        const can = RUN.can(d.id);
        const f = App.face(d.id, { onClick: function () {
          const usable = RUN.picked[g[0]].filter(RUN.can);
          if (usable.length === 1 && usable[0] === d.id) return;    // 과제마다 하나는 남깁니다
          const on = RUN.toggle(g[0], d.id);
          f.classList.toggle('on', on);
          f.setAttribute('aria-pressed', on ? 'true' : 'false');
          root.FX.hop(f);
          count();
        } });
        const on = can && RUN.picked[g[0]].indexOf(d.id) >= 0;
        f.insertAdjacentHTML('beforeend', '<i class="tick">' + App.icon('check') + '</i>');
        f.classList.toggle('on', on);
        f.setAttribute('aria-pressed', on ? 'true' : 'false');
        f.disabled = !can;
        if (!can) f.title = RUN.cfg.ticker + ' 은(는) 미리 학습해 둔 종목이 아닙니다';
        box.appendChild(f);
      });
    });
    count();
  }

  function exam(el) {
    if (!App.needFullData(el)) return null;
    return RUN.classroom(el);
  }

  /* ------------------------------------------------------------------------
   *  결과
   * ----------------------------------------------------------------------*/
  function direction(el, run) {
    const ai = run.results.filter(function (r) { return r.task === 'direction' && !r.baseline && isFinite(r.agg.auc.mean); })
      .sort(function (a, b) { return b.agg.auc.mean - a.agg.auc.mean; });
    if (!ai.length) { App.head(el, '방향을 예측한 모델이 없습니다'); return null; }
    const f = FACTS.of(run).dir;
    App.head(el, f.sure ? '우연을 넘은 모델은 ' + f.sure + '종' : '우연을 넘은 모델은 없습니다',
      run.config.ticker + ' 방향 예측. AUC 0.5(동전)를 넘은 모델은 ' + f.n + '종 중 ' + f.over + '종, 통계로 확인된 모델은 ' + f.sure + '종입니다');
    const tw = App.towers(el, ai.map(function (r) {
      return { id: r.id, v: r.agg.auc.mean - .5, text: r.agg.auc.mean.toFixed(3) };
    }), '동전<br>0.5');
    App.row(el, [
      App.more('자세한 성적표', function () { return D().direction(run); }),
      App.more('시험 구간별 점수', function () { return D().folds(run); }),
      App.more('공정성 점검표', function () { return D().fair(run); })
    ]);
    return tw.stop;
  }

  function volatility(el, run) {
    const f = FACTS.of(run).vol;
    if (!f.n) { App.head(el, '변동성을 예측한 모델이 없습니다'); return null; }
    App.head(el, f.better ? '변동성은 ' + f.n + '종 중 ' + f.better + '종이 나아졌습니다' : '변동성 모델은 기준선을 못 이겼습니다',
      '기준선 EWMA보다 오차를 얼마나 줄였을까요? ' + (f.sure ? '통계로 확인된 모델은 ' + f.sure + '종입니다' : '다만 통계로 확인된 모델은 아직 없습니다'));
    const tw = App.towers(el, f.rows.map(function (x) {
      return { id: x.id, v: x.gain, text: (x.gain >= 0 ? '+' : '−') + Math.abs(x.gain * 100).toFixed(1) + '%' };
    }), 'EWMA');
    App.row(el, [App.more('자세한 성적표', function () { return D().volatility(run); })]);
    return tw.stop;
  }

  App.register('lab', { scenes: [
    { t: '실험 방법', full: true, draw: method },
    { t: '실험 조건', full: true, draw: setup },
    { t: '모델 고르기', full: true, draw: pick },
    { t: '학습하기', full: true, draw: exam },
    RUN.scene('방향 예측 결과', direction),
    RUN.scene('변동성 예측 결과', volatility)
  ] });
})(window.QL = window.QL || {});
