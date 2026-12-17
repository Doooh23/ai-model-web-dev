/* ============================================================================
 *  details/regime.js — 국면 분석의 계산과 자세한 표
 *  무대(화면)에는 큰 그림과 한 문장만 두고, 근거가 되는 표·검정·수식은
 *  「자세히」를 눌렀을 때 뜨는 시트로 보여 줍니다. 이 파일은 그 시트 내용입니다.
 *  숫자를 만드는 계산은 여기 없습니다(experiment.js · score.js).
 * ==========================================================================*/
(function (root) {
  'use strict';
  const U = root.U, M = root.M, App = root.App;

  const COLORS = ['#f08a1d', '#7b8699', '#3b5bdb'];   // 상승 / 횡보 / 하락·고변동

  function nameCell(r) {
    const w = U.el('span');
    w.appendChild(U.el('span', '', r.name + ' '));
    if (r.baseline) w.appendChild(App.badge('기준선', 'badge-base'));
    return w;
  }

  function analyze(run) {
    const km = run.results.filter(function (r) { return r.id === 'kmeans3'; })[0];
    if (!km || !km.daily) return null;

    const labels = km.daily.labels, dates = km.daily.dates, ret = km.daily.ret;
    const byDate = {};
    for (let i = 0; i < dates.length; i++) byDate[dates[i]] = labels[i];

    // 국면별 이름 — 학습 구간에서 실제 평균을 보고 붙인 이름을 그대로 씁니다.
    const info = km.info || [];
    const names = [0, 1, 2].map(function (g) {
      return (info[g] && info[g].name) ? info[g].name : (g + 1) + '번 국면';
    });

    // 시험 구간에서의 국면별 실제 모습
    const summary = [0, 1, 2].map(function (g) {
      const rr = [];
      for (let i = 0; i < labels.length; i++) if (labels[i] === g) rr.push(ret[i]);
      const up = rr.filter(function (x) { return x > 0; }).length;
      return {
        g: g, name: names[g], n: rr.length,
        share: labels.length ? rr.length / labels.length : 0,
        mean: rr.length ? U.mean(rr) : NaN,
        vol: rr.length > 2 ? U.std(rr, 1) * Math.sqrt(252) : NaN,
        upRate: rr.length ? up / rr.length : NaN,
        fit: info[g] || null
      };
    });

    // 모델별 · 국면별 성적
    const models = run.results.filter(function (r) { return r.task === 'direction' && r.pred; });
    const perModel = models.map(function (r) {
      const cells = [0, 1, 2].map(function (g) {
        const y = [], p = [], sr = [];
        for (let i = 0; i < r.daily.dates.length; i++) {
          if (byDate[r.daily.dates[i]] !== g) continue;
          y.push(r.pred.y[i]); p.push(r.pred.proba[i]); sr.push(r.daily.ret[i]);
        }
        return {
          n: y.length,
          auc: y.length > 20 ? M.auc(y, p) : NaN,
          annual: sr.length ? U.mean(sr) * 252 : NaN
        };
      });
      return { r: r, cells: cells };
    });

    return { km: km, labels: labels, dates: dates, names: names,
      summary: summary, perModel: perModel };
  }

  function nature(A) {
    const p2 = App.panel('국면별 성격', { sub: '이름은 미리 정하지 않고, 무리마다 실제 수익률과 변동성을 보고 붙입니다' });
    App.summary(p2, '세 국면의 <b>평균 수익률 · 변동성 · 상승일 비율</b>을 표 하나로 나란히 놓고 비교합니다.');
    const rows = A.summary.map(function (s, i) {
      const dot = '<span class="legend-dot" style="background:' + COLORS[i] + ';display:inline-block;margin-right:6px"></span>';
      return [
        dot + '<b>' + s.name + '</b>',
        U.comma(s.n) + '일',
        U.pct(s.share, 0),
        s.fit ? U.pct(s.fit.ret, 1) : '—',
        s.fit ? U.pct(s.fit.vol, 0) : '—',
        App.chg(s.mean, 3),
        U.pct(s.vol, 0),
        U.pct(s.upRate, 1)
      ];
    });
    p2.body.appendChild(App.table([
      { label: '국면', width: '20%' },
      { label: '시험 구간 일수', num: true },
      { label: '비중', num: true },
      { label: '학습 구간<br>평균 21일 수익률', num: true },
      { label: '학습 구간<br>평균 변동성', num: true },
      { label: '다음날 평균 수익률', num: true },
      { label: '실현 변동성(연율)', num: true },
      { label: '상승일 비율', num: true }
    ], rows));
    // 숫자를 직접 읽어 문장을 만듭니다(그래야 데이터가 바뀌어도 설명이 틀리지 않습니다).
    const hv = A.summary[2], calm = A.summary[1];
    const ratio = (isFinite(hv.vol) && isFinite(calm.vol) && calm.vol > 0) ? hv.vol / calm.vol : NaN;
    p2.body.appendChild(App.note(
      '<b>' + hv.name + '을 ' + calm.name + '과 견줘 보세요.</b> 하루 움직임이 ' +
      (isFinite(ratio) ? '<b>' + ratio.toFixed(1) + '배</b> 큽니다(연율 ' + U.pct(hv.vol, 0) +
        ' vs ' + U.pct(calm.vol, 0) + ').' : '훨씬 큽니다.') +
      ' 그런데 상승일 비율은 ' + U.pct(hv.upRate, 1) + '(' + calm.name + '은 ' + U.pct(calm.upRate, 1) +
      ')입니다. <b>방향은 여전히 알기 어려운데 틀렸을 때 잃는 돈만 커집니다.</b>'));
    p2.body.appendChild(App.note(
      '<b>국면이 하루 단위로 자주 바뀌는 것은 이 방법의 한계입니다.</b> k-means는 날짜 순서를 모르고 그날의 ' +
      '숫자만 봅니다. 실제 장세는 하루아침에 바뀌지 않습니다. HMM은 "국면은 잘 안 바뀐다"는 성질까지 넣은 모델입니다.', 'warn'));
    return p2;
  }

  function models(A) {
    const p3 = App.panel('국면별 모델 성적', {
      sub: '평균 하나로 뭉뚱그리면 완전히 가려지는 부분입니다'
    });
    App.summary(p3,
      '같은 모델이라도 <b>장세에 따라 성적이 다릅니다.</b> 모델별·국면별 AUC와 ' +
      '연율 수익을 나란히 놓고, 특정 구간에서만 통하는 모델이 있는지 봅니다.');

    const heads = [{ label: '모델', width: '18%' }];
    A.summary.forEach(function (s, i) {
      heads.push({ label: '<span style="color:' + COLORS[i] + '">●</span> ' + s.name + '<br><span class="tiny">AUC</span>', num: true });
    });
    A.summary.forEach(function (s, i) {
      heads.push({ label: '<span style="color:' + COLORS[i] + '">●</span> ' + s.name + '<br><span class="tiny">연율 수익</span>', num: true });
    });

    const body = A.perModel.map(function (m) {
      const cells = [nameCell(m.r)];
      m.cells.forEach(function (c) {
        cells.push(isFinite(c.auc)
          ? '<span class="' + (c.auc > 0.5 ? 'up' : 'down') + '">' + U.fmt(c.auc, 3) + '</span>'
          : '<span class="tiny">표본 부족</span>');
      });
      m.cells.forEach(function (c) {
        cells.push(isFinite(c.annual)
          ? '<span class="' + (c.annual > 0 ? 'up' : 'down') + '">' + U.signPct(c.annual, 1) + '</span>'
          : '—');
      });
      if (m.r.baseline) cells.__cls = 'muted';
      return cells;
    });
    p3.body.appendChild(App.table(heads, body, { scroll: true }));

    // 국면별 승자 자동 문장
    const winners = A.summary.map(function (s, g) {
      let best = null;
      A.perModel.forEach(function (m) {
        if (m.r.baseline) return;
        const c = m.cells[g];
        if (!isFinite(c.auc)) return;
        if (!best || c.auc > best.auc) best = { name: m.r.name, auc: c.auc };
      });
      return { name: s.name, best: best };
    });
    const lines = winners.filter(function (w) { return w.best; }).map(function (w) {
      return '<b>' + U.escape(w.name) + '</b>에서는 ' + U.escape(w.best.name) +
        ' (AUC ' + U.fmt(w.best.auc, 3) + (w.best.auc > 0.5 ? '' : ' — 그래도 0.5 미만') + ')';
    });
    if (lines.length) {
      p3.body.appendChild(App.note('<b>국면별 1위</b><br>' + lines.join('<br>') +
        '<br><br>국면으로 나누면 날수가 줄어 우연이 섞이기 쉽습니다. 1위라도 0.5에 가까우면 ' +
        '그 국면에서만 예측이 된다고 말할 수 없습니다.', 'ok'));
    }
    return p3;
  }

  root.DET = root.DET || {};
  root.DET.regime = { COLORS: COLORS, analyze: analyze, nature: nature, models: models };
})(window.QL = window.QL || {});
