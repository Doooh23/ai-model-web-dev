/* ============================================================================
 *  details/trade.js — 모의투자의 자세한 표
 *  무대(화면)에는 큰 그림과 한 문장만 두고, 근거가 되는 표·검정·수식은
 *  「자세히」를 눌렀을 때 뜨는 시트로 보여 줍니다. 이 파일은 그 시트 내용입니다.
 *  숫자를 만드는 계산은 여기 없습니다(experiment.js · score.js).
 * ==========================================================================*/
(function (root) {
  'use strict';
  const U = root.U, C = root.C, M = root.M, App = root.App, REG = root.REG, EXP = root.EXP;

  const CAPITAL = 10000000;                 // 1,000만원으로 시작한다고 가정
  const COSTS = [0, 5, 10, 25, 50];         // 민감도 표에 쓸 편도 비용(bp)

  function nameCell(r) {
    const w = U.el('span');
    w.appendChild(U.el('span', '', r.name + ' '));
    const def = REG.get(r.id);
    if (def && def.exec === 'pre') w.appendChild(App.badge('사전', 'badge-pre'));
    if (r.baseline) w.appendChild(App.badge('기준선', 'badge-base'));
    return w;
  }

  function cumOf(ret) {
    const out = new Array(ret.length);
    let c = 1;
    for (let i = 0; i < ret.length; i++) { c *= (1 + ret[i]); out[i] = c; }
    return out;
  }

  function curves(run) {
    const dir = run.results.filter(function (r) { return r.task === 'direction' && r.daily; });
    const bh = dir[0].daily.bh;
    dir.sort(function (a, b) { return (b.agg.sharpe.mean || -9) - (a.agg.sharpe.mean || -9); });
    const dates = dir[0].daily.dates;
    const p1 = App.panel('자산곡선', {
      sub: CAPITAL.toLocaleString('ko-KR') + '원으로 시작해 ' + run.config.ticker + '을 매매했다면'
    });
    // 기준선은 아래 회색 점선 하나로 충분합니다(같은 선을 두 번 그리면 헷갈립니다).
    const series = [];
    dir.filter(function (r) { return !r.baseline; }).slice(0, 5).forEach(function (r, i) {
      series.push({ name: r.name, values: cumOf(r.daily.ret).map(function (v) { return v * CAPITAL; }),
        color: C.seriesColor(i) });
    });
    series.push({ name: '바이앤홀드(그냥 사서 들고 있기)',
      values: cumOf(bh).map(function (v) { return v * CAPITAL; }),
      color: C.mutedColor(), dash: [5, 4], width: 2 });

    const cv = U.el('canvas');
    cv.style.height = '26rem';
    p1.body.appendChild(cv);
    p1.body.appendChild(C.legend(series.map(function (s) {
      return { name: s.name, color: s.color, dash: s.dash };
    })));
    p1.body.appendChild(App.note(
      '회색 점선이 <b>아무것도 안 하고 그냥 들고 있었을 때</b>입니다. ' +
      '중간에 점선을 앞서는 구간이 있어도, <b>끝에서 점선 아래</b>라면 아무것도 안 한 쪽이 더 번 것입니다. ' +
      '아무 일도 안 하는 쪽이 수수료도 안 들고 마음도 편하니까요.'));
    p1.body.appendChild(App.note(
      '<b>' + run.splits.length + '개 시험 구간을 이어 붙인 곡선입니다.</b> 각 구간은 그 앞의 과거로만 학습한 ' +
      '모델이 만든 것이라, 실제로 그때그때 굴렸다면 이랬을 것이라는 뜻에 가깝습니다.'));
    setTimeout(function () {
      C.line(cv, { labels: dates, series: series, yFmt: function (v) { return U.compact(v); } });
    }, 0);
    return p1;
  }

  function perf(run) {
    const dir = run.results.filter(function (r) { return r.task === 'direction' && r.daily; });
    dir.sort(function (a, b) { return (b.agg.sharpe.mean || -9) - (a.agg.sharpe.mean || -9); });
    const p2 = App.panel('성과 비교', { sub: '거래비용 편도 ' + (run.config.costBps / 100).toFixed(2) + '% 적용 후' });
    const rows = dir.map(function (r) {
      const a = r.agg;
      const trades = Math.round(a.turnover.mean * a.n.mean);
      const row = [
        nameCell(r),
        U.won(CAPITAL * (1 + a.total.mean)),
        App.chg(a.total.mean, 1),
        U.pct(a.cagr.mean, 2),
        U.fmt(a.sharpe.mean, 2),
        U.pct(a.mdd.mean, 1),
        U.pct(a.exposure.mean, 0),
        U.comma(trades) + '회',
        U.fmt(r.agg.auc.mean, 3)
      ];
      if (r.baseline) row.__cls = 'muted';
      return row;
    });
    p2.body.appendChild(App.table([
      { label: '모델', width: '20%' },
      { label: '최종 자산 ' + App.dir('up'), num: true },
      { label: '총수익률 ' + App.dir('up'), num: true },
      { label: 'CAGR ' + App.dir('up'), num: true },
      { label: '샤프 ' + App.dir('up'), num: true },
      { label: 'MDD ' + App.dir('up'), num: true },
      { label: '투자 비중', num: true },
      { label: '매매 횟수 ' + App.dir('down'), num: true },
      { label: 'AUC ' + App.dir('up'), num: true }
    ], rows, { scroll: true }));

    p2.body.appendChild(App.formula(
      '<b>CAGR</b> — 연평균 복리 수익률. 총수익률을 기간으로 나눈 것이 아니라, ' +
      '"매년 몇 %씩 불어난 셈인가"입니다.<br>' +
      '<b>샤프지수</b> — 수익을 변동성으로 나눈 값. 같은 10%를 벌어도 마음 졸이며 번 10%와 ' +
      '편안하게 번 10%는 다르다는 뜻입니다. 1을 넘으면 훌륭합니다.<br>' +
      '<b>MDD(최대낙폭)</b> — 고점에서 얼마나 깊게 떨어졌는가. −40%면 자산이 한때 반토막 ' +
      '가까이 났다는 뜻입니다. 이걸 견딜 수 있는지가 실제로는 수익률보다 중요합니다.<br>' +
      '<b>투자 비중</b> — 전체 날 중 실제로 주식을 들고 있던 날의 비율. 100%면 늘 들고 있었다는 뜻.',
      '이 지표들이 무슨 뜻인가'));

    // AUC 순위와 샤프 순위가 다르다는 것을 직접 보여 줍니다.
    const byAuc = dir.slice().sort(function (a, b) { return b.agg.auc.mean - a.agg.auc.mean; });
    const bySharpe = dir.slice().sort(function (a, b) { return b.agg.sharpe.mean - a.agg.sharpe.mean; });
    const best = bySharpe.filter(function (r) { return U.fmt(r.agg.sharpe.mean, 2) === U.fmt(bySharpe[0].agg.sharpe.mean, 2); });   // 동점이면 함께 적습니다
    if (byAuc.length > 1 && !best.some(function (r) { return r.id === byAuc[0].id; })) {
      p2.body.appendChild(App.note(
        '<b>보세요.</b> 가장 잘 맞힌 모델은 <b>' + U.escape(byAuc[0].name) + '</b>(AUC ' +
        U.fmt(byAuc[0].agg.auc.mean, 3) + ')인데, 흔들림에 견줘 가장 잘 번 모델은 <b>' +
        U.escape(best.map(function (r) { return r.name; }).join(', ')) + '</b>(샤프 ' + U.fmt(bySharpe[0].agg.sharpe.mean, 2) + ')입니다. ' +
        '잘 맞히는 것과 잘 버는 것은 다릅니다. 이것이 이 화면의 핵심입니다.', 'ok'));
    }
    return p2;
  }

  function costs(run) {
    const dir = run.results.filter(function (r) { return r.task === 'direction' && r.daily; });
    const bh = dir[0].daily.bh;
    dir.sort(function (a, b) { return (b.agg.sharpe.mean || -9) - (a.agg.sharpe.mean || -9); });
    const bhPerf = M.perf(bh);
    const p3 = App.panel('거래비용을 바꾸면', {
      sub: '백테스트에서 살아남은 전략의 절반은 여기서 죽습니다'
    });
    p3.body.appendChild(App.note(
      '모델을 다시 학습하지 않습니다. 이미 나온 예측 확률에 <b>비용만 다시 물려</b> ' +
      '계산한 것입니다. 자주 갈아타는 모델일수록 오른쪽으로 갈수록 빠르게 무너집니다.'));

    const chead = [{ label: '모델', width: '20%' }];
    COSTS.forEach(function (c) {
      chead.push({ label: '편도 ' + (c / 100).toFixed(2) + '%', num: true });
    });
    chead.push({ label: '매매 횟수', num: true });

    const crows = dir.map(function (r) {
      const cells = [nameCell(r)];
      COSTS.forEach(function (cost) {
        const bt = EXP.backtest(r.pred.proba, r.daily.bh, run.config.threshold, cost);
        const perf = M.perf(bt.ret);
        const beat = perf.cagr > bhPerf.cagr;
        cells.push('<span class="' + (perf.cagr > 0 ? (beat ? 'up' : '') : 'down') + '">' +
          U.pct(perf.cagr, 1) + '</span>');
      });
      cells.push(U.comma(Math.round(r.agg.turnover.mean * r.agg.n.mean)) + '회');
      if (r.baseline) cells.__cls = 'muted';
      return cells;
    });
    p3.body.appendChild(App.table(chead, crows, { scroll: true }));
    p3.body.appendChild(App.note(
      '빨간 숫자는 그 비용에서도 바이앤홀드를 넘었다는 뜻입니다. ' +
      '현실의 개인 투자자 비용은 <b>편도 0.1~0.25%</b> 정도입니다(수수료 + 세금 + 슬리피지). ' +
      '그 칸에 빨간 숫자가 없다면, 이 전략들은 현실에서 돈을 벌지 못합니다.', 'warn'));
    return p3;
  }

  root.DET = root.DET || {};
  root.DET.trade = { curves: curves, perf: perf, costs: costs, CAPITAL: CAPITAL, COSTS: COSTS };
})(window.QL = window.QL || {});
