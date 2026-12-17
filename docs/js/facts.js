/* ============================================================================
 *  facts.js — 결과 한 번에서 뽑는 "몇 종 중 몇 종"
 *
 *  포스터의 결론은 "비교 모델 14종 가운데 몇 종이 …" 꼴입니다.
 *  같은 수를 여러 화면이 따로 세면 어긋나기 쉬우므로 여기서 한 번만 셉니다.
 *  숫자는 전부 방금 돌린 결과(EXP.run)에서 나오고, 미리 적어 둔 값은 없습니다.
 * ==========================================================================*/
(function (root) {
  'use strict';
  const U = root.U, SCORE = root.SCORE;
  let memo = { run: null, out: null };

  const finite = function (x) { return x !== null && isFinite(x); };
  //  AUC 가 0.5 보다 높고, 그 차이를 우연으로 보기 어려운가 (Hanley–McNeil)
  const aucReal = function (r) { return !!(r.stats.auc && r.stats.auc.significant && r.agg.auc.mean > .5); };
  //  EWMA 보다 오차가 작고, 그 차이를 우연으로 보기 어려운가 (Diebold–Mariano)
  const volReal = function (r) { const d = r.stats.dmVsBaseline; return !!(d && d.significant && d.winner === 'A'); };

  function direction(rows) {
    const ai = rows.filter(function (r) { return !r.baseline && finite(r.agg.auc.mean); });
    const hold = rows.filter(function (r) { return r.id === 'buyhold'; })[0];
    const acc = rows.filter(function (r) { return r.id !== 'buyhold' && finite(r.agg.acc.mean); })
      .sort(function (a, b) { return b.agg.acc.mean - a.agg.acc.mean; })[0];
    return {
      n: ai.length,
      over: ai.filter(function (r) { return r.agg.auc.mean > .5; }).length,
      sure: ai.filter(aucReal).length,
      beat: hold ? ai.filter(function (r) { return r.agg.total.mean > hold.agg.total.mean; }).length : 0,
      meanAuc: ai.length ? U.mean(ai.map(function (r) { return r.agg.auc.mean; })) : NaN,
      topAcc: acc || null
    };
  }

  function volatility(rows) {
    const ref = rows.filter(function (r) { return r.id === 'ewma'; })[0];
    const ai = !ref ? [] : rows.filter(function (r) { return !r.baseline && finite(r.agg.mse.mean); }).map(function (r) {
      return { id: r.id, gain: 1 - r.agg.mse.mean / ref.agg.mse.mean, sure: volReal(r) };
    }).sort(function (a, b) { return b.gain - a.gain; });
    return {
      n: ai.length, rows: ai, best: ai[0] || null,
      better: ai.filter(function (x) { return x.gain > 0; }).length,
      sure: ai.filter(function (x) { return x.sure; }).length
    };
  }

  root.FACTS = {
    aucReal: aucReal,
    of: function (run) {
      if (memo.run !== run) {
        const g = SCORE.build(run, SCORE.DEFAULT_WEIGHTS).groups;
        memo = { run: run, out: { dir: direction(g.direction || []), vol: volatility(g.volatility || []) } };
      }
      return memo.out;
    }
  };
})(window.QL = window.QL || {});
