/* ============================================================================
 *  details/lab.js — 실험 결과의 자세한 표
 *  무대(화면)에는 큰 그림과 한 문장만 두고, 근거가 되는 표·검정·수식은
 *  「자세히」를 눌렀을 때 뜨는 시트로 보여 줍니다. 이 파일은 그 시트 내용입니다.
 *  숫자를 만드는 계산은 여기 없습니다(experiment.js · score.js).
 * ==========================================================================*/
(function (root) {
  'use strict';
  const U = root.U, C = root.C, M = root.M, App = root.App, REG = root.REG;

  function pm(a, d, mul) {
    if (!a || !isFinite(a.mean)) return '—';
    const m = (a.mean * (mul || 1)).toFixed(d);
    if (!a.sd || a.sd < 1e-9) return m;
    return m + ' <span class="tiny">±' + (a.sd * (mul || 1)).toFixed(d) + '</span>';
  }

  function pval(p) {
    if (!isFinite(p)) return '—';
    const cls = p < 0.05 ? 'up' : '';
    return '<span class="' + cls + '">' + p.toFixed(3) + '</span>';
  }
  function ms(x) { return x < 1000 ? Math.round(x) + 'ms' : (x / 1000).toFixed(1) + '초'; }

  function nameCell(r) {
    const w = U.el('span');
    w.appendChild(U.el('span', '', r.name + ' '));
    const def = REG.get(r.id);
    if (def.exec === 'pre') w.appendChild(App.badge('사전', 'badge-pre'));
    if (r.baseline) w.appendChild(App.badge('기준선', 'badge-base'));
    if (r.auto) w.appendChild(App.badge('자동 추가', 'badge-soon'));
    return w;
  }

  //  공정성 점검표 — 방금 돌린 결과의 자동 점검까지 한 장에 담습니다
  function fair(run) {
    const p = App.panel('공정성 점검표', { sub: '모든 모델에 똑같이 적용됩니다' });
    const d = run.describe;
    p.body.appendChild(App.checklist([
      { ok: true, text: '<b>같은 종목 · 같은 기간 · 같은 입력값 · 같은 시드</b> — ' + U.escape(d.ticker) + ' · ' +
        run.dataset.from + '~' + run.dataset.to + ' · 입력값 ' + run.dataset.cols.length + '개 · ' + d.seeds },
      { ok: true, text: '<b>시간 순서대로만 나눕니다</b> — ' + d.split + '. 무작위로 섞는 기능은 아예 없습니다.' },
      { ok: true, text: '<b>입력값은 오늘까지, 정답은 내일</b> — 미래 정보가 새면 모든 결과가 무의미해집니다.' },
      { ok: true, text: '<b>평균·표준편차는 학습 구간에서만</b> 계산해 시험 구간에 적용합니다.' },
      { ok: run.leak.pass, text: '<b>정보 누출 자동 점검</b> — ' + (run.leak.pass ? '학습·시험 구간이 겹치지 않고 날짜 순서도 정상입니다.'
        : '문제가 발견되었습니다: ' + U.escape(run.leak.issues.join(' '))) },
      { ok: true, text: '<b>' + d.cost + '</b> — 모든 모델에 똑같이 뺍니다. ' + d.threshold },
      { ok: true, text: '<b>기준선 7종을 항상 함께 돌립니다</b> — 고르지 않아도 자동으로 들어갑니다.' },
      { ok: null, text: '<b>생존 편향 있음</b> — 나스닥100 <b>현재</b> 구성종목만 들어 있습니다. ' +
        '중간에 지수에서 빠진 회사가 없어 과거 성적이 실제보다 좋아 보입니다.' }
    ]));
    return p;
  }

  function dirPanel(run) {
    const rows0 = run.results.filter(function (r) { return r.task === 'direction'; });
    if (!rows0.length) return null;
    rows0.sort(function (a, b) { return (b.agg.auc.mean || 0) - (a.agg.auc.mean || 0); });

    const p = App.panel('방향 예측 성적표', { sub: '내일 오를지 맞히는 문제 · ' + run.config.ticker });

    App.summary(p,
      'AUC는 <b>오를 날과 내릴 날을 구별하는 능력</b>입니다. 0.5면 실력이 없다는 뜻이고 ' +
      '1에 가까울수록 좋습니다. 정확도는 함께 보되 혼자 믿으면 안 됩니다 — 상승일이 ' +
      '조금 더 많아서 "무조건 오른다"만 찍어도 ' +
      U.pct(Math.max(run.dataset.upRate, 1 - run.dataset.upRate), 1) + '가 나옵니다.');

    const rows = rows0.map(function (r) {
      const upRate = U.mean(r.folds.map(function (f) { return f.upRate; }));
      const aucs = r.folds.map(function (f) { return f.auc; }).filter(isFinite);
      const won = aucs.filter(function (a) { return a > 0.5; }).length;
      let nPos = 0, nAll = 0;
      r.folds.forEach(function (f) { nAll += f.n; nPos += Math.round(f.n * f.posRate); });
      const t = root.SCORE.aucTest(r.agg.auc.mean, nPos, nAll - nPos);
      const row = [
        nameCell(r),
        pm(r.agg.auc, 4),
        pm(r.agg.acc, 4),
        pm(r.agg.precision, 4),
        U.pct(upRate, 0),
        won + '/' + aucs.length,
        pval(t.p),
        ms(r.ms)
      ];
      if (r.baseline) row.__cls = 'muted';
      return row;
    });

    p.body.appendChild(App.table([
      { label: '모델', width: '26%' },
      { label: 'AUC ' + App.dir('up'), num: true },
      { label: '정확도 ' + App.dir('up'), num: true },
      { label: '상승 정밀도 ' + App.dir('up'), num: true },
      { label: '상승 예측 비율', num: true },
      { label: '폴드 승률 ' + App.dir('up'), num: true },
      { label: 'p값 ' + App.dir('down'), num: true },
      { label: '학습 시간 ' + App.dir('down'), num: true }
    ], rows, { scroll: true }));

    p.body.appendChild(App.formula(
      '<b>AUC</b> — 오른 날 하나와 내린 날 하나를 무작위로 뽑았을 때, 모델이 오른 날에 ' +
      '더 높은 확률을 준 비율입니다. 그래서 0.5가 "아무 실력 없음"입니다.<br>' +
      '<b>상승 정밀도</b> — 모델이 "오른다"고 한 날 중 실제로 오른 날의 비율.<br>' +
      '<b>p값</b> — 실력이 전혀 없는데 우연히 이 정도 AUC가 나올 확률(Hanley–McNeil). ' +
      '0.05보다 작아야 "우연이라 보기 어렵다"고 말할 수 있습니다. ' +
      '이 표에서 0.05 밑으로 내려가는 모델이 있는지 꼭 확인하세요.',
      '이 숫자들이 무슨 뜻인가'));

    // 경고 — 결과를 잘못 읽지 않도록
    const warns = [];
    rows0.forEach(function (r) {
      if (r.baseline) return;
      const upRate = U.mean(r.folds.map(function (f) { return f.upRate; }));
      const w = M.warnings({ upRate: upRate, auc: r.agg.auc.mean, acc: r.agg.acc.mean,
        baseline: Math.max(run.dataset.upRate, 1 - run.dataset.upRate) });
      w.forEach(function (x) { warns.push('<b>' + U.escape(r.name) + '</b> — ' + x); });
    });
    if (warns.length) {
      p.body.appendChild(App.note(warns.slice(0, 6).join('<br>') +
        (warns.length > 6 ? '<br><span class="tiny">… 외 ' + (warns.length - 6) + '건</span>' : ''), 'warn'));
    }

    // ROC 곡선
    const curves = [], legend = [];
    rows0.slice(0, 6).forEach(function (r, i) {
      if (!r.pred) return;
      curves.push({ points: M.rocCurve(r.pred.y, r.pred.proba), color: C.seriesColor(i) });
      legend.push({ name: r.name + ' (' + U.fmt(r.agg.auc.mean, 3) + ')', color: C.seriesColor(i) });
    });
    if (curves.length) {
      const box = U.el('div');
      box.style.cssText = 'margin-top:6px';
      const cv = U.el('canvas');
      cv.style.height = '24rem';
      box.appendChild(cv);
      box.appendChild(C.legend(legend));
      box.appendChild(App.note('점선(대각선)이 <b>실력 없음</b>입니다. 선이 점선 위로 ' +
        '올라와 있을수록 좋습니다. 대부분의 모델이 점선에 딱 붙어 있다면 그것이 이 실험의 ' +
        '정직한 결과입니다 — 일간 방향 예측은 원래 이렇게 어렵습니다.'));
      p.body.appendChild(box);
      setTimeout(function () { C.roc(cv, curves); }, 0);
    }
    return p;
  }

  function volPanel(run) {
    const rows0 = run.results.filter(function (r) { return r.task === 'volatility'; });
    if (!rows0.length) return null;
    const ewma = rows0.filter(function (r) { return r.id === 'ewma'; })[0];
    const base = ewma ? ewma.agg.mse.mean : NaN;
    rows0.sort(function (a, b) { return (a.agg.mse.mean || 9e9) - (b.agg.mse.mean || 9e9); });

    const p = App.panel('변동성 예측 성적표', { sub: '내일 얼마나 출렁일지 맞히는 문제' });
    App.summary(p,
      '여기서는 방향을 묻지 않습니다. <b>움직임의 크기</b>만 맞히면 됩니다. ' +
      '변동성은 뭉쳐서 오기 때문에 방향보다 실마리가 많습니다. ' +
      '기준선은 금융회사들이 실제로 쓰는 <b>EWMA</b>이고, 그보다 오차(MSE)가 작으면 이긴 것입니다.');

    const ewmaFold = ewma ? ewma.folds.map(function (f) { return f.mse; }) : null;
    const rows = rows0.map(function (r) {
      const rel = isFinite(base) && base > 0 ? (1 - r.agg.mse.mean / base) * 100 : NaN;
      let won = 0, tot = 0;
      if (ewmaFold) r.folds.forEach(function (f, k) {
        if (isFinite(f.mse) && isFinite(ewmaFold[k])) { tot++; if (f.mse < ewmaFold[k]) won++; }
      });
      const row = [
        nameCell(r),
        r.agg.mse.mean.toExponential(3),
        isFinite(rel) ? (rel >= 0 ? '+' : '') + rel.toFixed(1) + '%' : '—',
        U.fmt(r.agg.qlike.mean, 3),
        won + '/' + tot,
        ms(r.ms)
      ];
      if (r.baseline) row.__cls = 'muted';
      return row;
    });

    p.body.appendChild(App.table([
      { label: '모델', width: '30%' },
      { label: 'MSE ' + App.dir('down'), num: true },
      { label: 'EWMA 대비 ' + App.dir('up'), num: true },
      { label: 'QLIKE ' + App.dir('down'), num: true },
      { label: '폴드 승률 ' + App.dir('up'), num: true },
      { label: '학습 시간 ' + App.dir('down'), num: true }
    ], rows));

    p.body.appendChild(App.formula(
      '<b>MSE</b> — 예측한 분산과 실제로 일어난 제곱수익률의 차이를 제곱해 평균 낸 값.<br>' +
      '<b>QLIKE</b> — 변동성 평가에 더 알맞다고 알려진 다른 손실 함수입니다. ' +
      'MSE는 큰 값에 많이 끌려가는데 QLIKE는 덜 그렇습니다. 둘 다 낮을수록 좋고, ' +
      '두 지표의 순위가 다르면 그 차이는 견고하지 않다는 신호입니다.',
      'MSE와 QLIKE'));
    return p;
  }

  function foldPanel(run) {
    const dir = run.results.filter(function (r) { return r.task === 'direction'; });
    if (!dir.length) return null;
    const p = App.panel('시험 구간별 점수', {
      sub: '평균만 보여 주면 어느 구간에서 벌었는지 숨길 수 있습니다'
    });

    App.summary(p,
      run.splits.length + '개 구간의 성적을 따로 펼쳐 봅니다. <b>칸마다 값이 들쭉날쭉하다면</b> 평균이 ' +
      '아무리 좋아도 믿기 어렵습니다 — 한 구간에서만 잘 맞은 모델이기 때문입니다.');

    const heads = [{ label: '모델', width: '24%' }];
    run.splits.forEach(function (sp, k) {
      const f = dir[0].folds[k];
      heads.push({ label: (k + 1) + '회<br><span class="tiny">' + (f ? f.from.slice(2, 7) + '~' + f.to.slice(2, 7) : '') + '</span>', num: true });
    });
    heads.push({ label: '평균', num: true });

    const rows = dir.map(function (r) {
      const cells = [nameCell(r)];
      r.folds.forEach(function (f) {
        const good = isFinite(f.auc) && f.auc > 0.5;
        cells.push('<span class="' + (good ? 'up' : 'down') + '">' + U.fmt(f.auc, 3) + '</span>');
      });
      cells.push('<b>' + U.fmt(r.agg.auc.mean, 3) + '</b>');
      if (r.baseline) cells.__cls = 'muted';
      return cells;
    });

    p.body.appendChild(App.table(heads, rows, { scroll: true }));
    p.body.appendChild(App.note(
      '빨간 숫자가 그 구간에서 기준선(0.5)을 넘은 것입니다. <b>칸마다 값이 들쭉날쭉하다면</b> ' +
      '평균이 아무리 좋아도 믿기 어렵습니다. 한 구간에서만 잘 맞은 모델은 대개 ' +
      '그 구간에 우연히 맞아떨어진 것입니다.'));
    return p;
  }


  root.DET = root.DET || {};
  root.DET.lab = { fair: fair, direction: dirPanel, volatility: volPanel, folds: foldPanel };
})(window.QL = window.QL || {});
