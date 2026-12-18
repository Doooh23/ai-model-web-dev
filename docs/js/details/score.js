/* ============================================================================
 *  details/score.js — 종합 점수표의 자세한 표
 *  무대(화면)에는 큰 그림과 한 문장만 두고, 근거가 되는 표·검정·수식은
 *  「자세히」를 눌렀을 때 뜨는 시트로 보여 줍니다. 이 파일은 그 시트 내용입니다.
 *  숫자를 만드는 계산은 여기 없습니다(experiment.js · score.js).
 * ==========================================================================*/
(function (root) {
  'use strict';
  const U = root.U, C = root.C, App = root.App, REG = root.REG, SCORE = root.SCORE;

  function fmtScore(v) {
    if (v === null || !isFinite(v)) return '<span class="tiny">해당 없음</span>';
    const cls = v > 0.5 ? 'up' : (v < -0.5 ? 'down' : 'flat');
    return '<span class="' + cls + '">' + (v > 0 ? '+' : '') + v.toFixed(1) + '</span>';
  }

  function nameCell(r) {
    const w = U.el('span');
    w.appendChild(U.el('span', '', r.name + ' '));
    const def = REG.get(r.id);
    if (def && def.exec === 'pre') w.appendChild(App.badge('사전', 'badge-pre'));
    if (r.baseline) w.appendChild(App.badge('기준선', 'badge-base'));
    return w;
  }

  function groupPanel(table, task) {
    const rows = table.groups[task];
    if (!rows || !rows.length) return null;
    const isDir = task === 'direction';
    const p = App.panel('종합 순위 — ' + SCORE.TASK_NAME[task], {
      sub: isDir ? '내일 오를지 맞히는 문제' : '내일 얼마나 출렁일지 맞히는 문제'
    });

    // 페이지에는 상위 세 줄만. 레이더와 전체 표는 팝업에서 봅니다.
    App.setPreview(p, App.chips(rows.slice(0, 3).map(function (r) {
      return r.rank + '위 ' + r.name + (r.baseline ? ' (기준선)' : '') +
        '  ' + (r.total >= 0 ? '+' : '') + r.total.toFixed(1);
    })));

    // --- 레이더 ---------------------------------------------------------
    const pick = rows.filter(function (r) { return !r.baseline; }).slice(0, 4);
    const base = rows.filter(function (r) { return r.baseline; })[0];
    if (base) pick.push(base);
    // ※ isFinite(null) 은 true 입니다. 해당 없는 축(변동성 모델의 '투자 성과')을
    //   걸러내려면 null 을 따로 확인해야 합니다. 이걸 빼먹으면 레이더에 있지도 않은
    //   축이 0점으로 그려져 "기준선과 같다"는 거짓말을 하게 됩니다.
    const has = function (r, id) { return r.axes[id] !== null && isFinite(r.axes[id]); };
    const axes = SCORE.AXES.filter(function (a) {
      return pick.some(function (r) { return has(r, a.id); });
    });
    if (axes.length >= 3 && pick.length) {
      const grid = U.el('div', 'grid g-1-2');
      const cvBox = U.el('div');
      const cv = U.el('canvas');
      cv.style.height = '22rem';
      cvBox.appendChild(cv);
      const series = pick.map(function (r, i) {
        return { name: r.name, color: C.seriesColor(i),
          values: axes.map(function (a) { return has(r, a.id) ? r.axes[a.id] : 0; }) };
      });
      cvBox.appendChild(C.legend(series.map(function (s) { return { name: s.name, color: s.color }; })));
      grid.appendChild(cvBox);

      const side = U.el('div');
      side.appendChild(App.note(
        '가운데 점선이 <b>0점</b>입니다. 예측력과 투자 성과가 그 안쪽이면 ' +
        '기준선보다 못하다는 뜻입니다.<br><br>' +
        '어느 모델도 모든 축에서 크지 않다는 것이 보일 겁니다. ' +
        '<b>잘 맞히면 느리고, 빠르면 못 맞히고, 잘 맞혀도 비용을 물면 남지 않습니다.</b> ' +
        '이 그림이 이 사이트가 하려는 말의 전부입니다.'));
      grid.appendChild(side);
      p.body.appendChild(grid);
      setTimeout(function () {
        C.radar(cv, { axes: axes.map(function (a) { return { label: a.name }; }), series: series,
          min: -100, max: 100, zero: 0 });
      }, 0);
    }

    // --- 표 -------------------------------------------------------------
    const heads = [
      { label: '#', num: true },
      { label: '모델', width: '20%' },
      { label: '총점 ' + App.dir('up'), num: true }
    ];
    SCORE.AXES.forEach(function (a) {
      if (!isDir && a.id === 'profit') return;
      heads.push({ label: a.name, num: true });
    });
    if (isDir) {
      heads.push({ label: 'AUC ' + App.dir('up'), num: true });
      heads.push({ label: '샤프 ' + App.dir('up'), num: true });
      heads.push({ label: 'CAGR ' + App.dir('up'), num: true });
      heads.push({ label: 'MDD ' + App.dir('up'), num: true });
      heads.push({ label: '회전율 ' + App.dir('down'), num: true });
    } else {
      heads.push({ label: 'MSE ' + App.dir('down'), num: true });
      heads.push({ label: 'QLIKE ' + App.dir('down'), num: true });
    }
    heads.push({ label: '폴드 승률 ' + App.dir('up'), num: true });

    const body = rows.map(function (r) {
      const cells = [
        String(r.rank),
        nameCell(r),
        '<b>' + (isFinite(r.total) ? (r.total > 0 ? '+' : '') + r.total.toFixed(1) : '—') + '</b>'
      ];
      SCORE.AXES.forEach(function (a) {
        if (!isDir && a.id === 'profit') return;
        cells.push(fmtScore(r.axes[a.id]));
      });
      if (isDir) {
        cells.push(U.fmt(r.agg.auc.mean, 4));
        cells.push(U.fmt(r.agg.sharpe.mean, 2));
        cells.push(U.pct(r.agg.cagr.mean, 1));
        cells.push(U.pct(r.agg.mdd.mean, 1));
        cells.push(U.fmt(r.agg.turnover.mean, 2));
      } else {
        cells.push(r.agg.mse.mean.toExponential(2));
        cells.push(U.fmt(r.agg.qlike.mean, 2));
      }
      cells.push(r.stats.foldWin.won + '/' + r.stats.foldWin.total);
      if (r.baseline) cells.__cls = 'muted';
      return cells;
    });

    p.body.appendChild(App.table(heads, body, { scroll: true }));
    p.body.appendChild(App.note(
      '<b>점수만 보지 말고 오른쪽 원시 지표를 함께 보세요.</b> 점수는 원시 지표를 ' +
      '정해진 공식으로 바꾼 것일 뿐입니다. 공식이 마음에 들지 않으면 원시 지표를 보고 ' +
      '직접 판단하면 됩니다. 그러라고 나란히 놓았습니다.'));
    return p;
  }

  function statsPanel(table) {
    const p = App.panel('우연이 아니라는 증거가 있는가', {
      sub: '점수가 높아도 이 구역이 전부 ✗ 라면 자랑할 수 없습니다'
    });
    App.summary(p,
      '"점수가 높다"와 "우연이 아니다"는 다릅니다. AUC는 <b>Hanley–McNeil</b>, ' +
      '수익은 <b>이동블록 부트스트랩</b>, 변동성 오차는 <b>Diebold–Mariano</b>로 ' +
      '하나씩 확인해 ✓ / ✗ 로 표시했습니다.');

    p.body.appendChild(App.note(
      '좋은 성적이 나왔을 때 물어야 할 마지막 질문은 "운이 좋았던 것 아닌가"입니다. ' +
      '아래는 그것을 확인하는 세 가지 장치입니다. 수식은 몰라도 되고 <b>✓ / ✗ 만 보면 됩니다.</b>'));

    p.body.appendChild(App.table([{ label: '확인 대상' }, { label: '검정 방법' }, { label: '판단 내용' }], [
      ['방향 예측 (AUC)', '<b>Hanley–McNeil 검정</b>', 'AUC가 0.5와 통계적으로 다른지'],
      ['변동성 예측 (오차)', '<b>Diebold–Mariano 검정</b>', '예측오차 차이가 기준선과 통계적으로 다른지'],
      ['투자 성과 (샤프지수·연수익)', '<b>이동블록 부트스트랩</b>', '초과수익의 신뢰구간이 0을 포함하는지']
    ]));

    const dir = table.groups.direction || [];
    if (dir.length) {
      const rows = dir.map(function (r) {
        const a = r.stats.auc || {};
        const e = r.stats.excess;
        const ok1 = a.significant;
        const ok2 = e && !e.crossesZero && e.annual > 0;
        const isBH = r.id === 'buyhold';
        return [
          nameCell(r),
          isFinite(a.p) ? a.p.toFixed(3) : '—',
          '<span class="' + (ok1 ? 'up' : 'down') + '">' + (ok1 ? '✓ 넘음' : '✗ 못 넘음') + '</span>',
          e ? U.signPct(e.annual, 1) : '—',
          e ? '[' + U.signPct(e.lo, 1) + ', ' + U.signPct(e.hi, 1) + ']' : '—',
          isBH ? '<span class="tiny">기준선 자신</span>'
            : '<span class="' + (ok2 ? 'up' : 'down') + '">' +
              (e ? (e.crossesZero ? '✗ 유의차 없음' : (e.annual > 0 ? '✓ 유의하게 나음' : '✗ 유의하게 못함')) : '—') + '</span>',
          r.stats.hparams === null ? '<span class="tiny">미기록</span>' : String(r.stats.hparams)
        ];
      });
      const h = U.el('div', 'small');
      h.style.cssText = 'font-weight:650;margin-bottom:4px';
      h.textContent = '방향 예측';
      p.body.appendChild(h);
      p.body.appendChild(App.table([
        { label: '모델', width: '20%' },
        { label: 'p값(AUC) ' + App.dir('down'), num: true },
        { label: '우연을 넘었는가', num: true },
        { label: '초과수익(연율)', num: true },
        { label: '95% 신뢰구간', num: true },
        { label: '바이앤홀드보다 나은가', num: true },
        { label: '하이퍼파라미터<br>시도 수', num: true }
      ], rows, { scroll: true }));
    }

    const vol = table.groups.volatility || [];
    if (vol.length) {
      const rows = vol.map(function (r) {
        const dm = r.stats.dmVsBaseline;
        const better = dm && dm.significant && dm.winner === 'A';
        return [
          nameCell(r),
          dm ? U.fmt(dm.stat, 2) : '—',
          dm ? dm.p.toFixed(3) : '—',
          dm ? '<span class="' + (better ? 'up' : 'down') + '">' +
            (dm.significant ? (better ? '✓ 유의하게 나음' : '✗ 유의하게 못함') : '✗ 차이 없음') + '</span>'
            : '<span class="tiny">기준선</span>',
          r.stats.hparams === null ? '<span class="tiny">미기록</span>' : String(r.stats.hparams)
        ];
      });
      const h = U.el('div', 'small');
      h.style.cssText = 'font-weight:650;margin:12px 0 4px';
      h.textContent = '변동성 예측 — EWMA와 직접 비교 (Diebold-Mariano)';
      p.body.appendChild(h);
      p.body.appendChild(App.table([
        { label: '모델', width: '24%' },
        { label: 'DM 통계량', num: true },
        { label: 'p값', num: true },
        { label: 'EWMA보다 나은가', num: true },
        { label: '하이퍼파라미터<br>시도 수', num: true }
      ], rows));
    }

    p.body.appendChild(App.formula(
      '<b>p값(AUC)</b> — 실력이 전혀 없는데 우연히 이만큼의 AUC가 나올 확률입니다. ' +
      'Hanley–McNeil 표준오차로 계산합니다. 0.05보다 작아야 "우연이라 보기 어렵다"고 말합니다.<br><br>' +
      '<b>신뢰구간</b> — 같은 실험을 여러 번 다시 했다면 결과가 어디쯤에 놓였을지의 범위입니다. ' +
      '수익률은 하루하루가 서로 얽혀 있어서 20일씩 덩어리째 다시 뽑는 방식(이동 블록 부트스트랩, ' +
      '2000회)을 씁니다. 구간이 0을 걸치면 "0일 수도 있다" → 유의차 없음.<br><br>' +
      '<b>Diebold-Mariano</b> — 두 모델이 하루하루 틀린 정도를 나란히 빼서, 그 차이의 평균이 ' +
      '0과 다르다고 볼 수 있는지 봅니다. 이웃 날짜끼리의 상관까지 반영합니다(Newey-West).<br><br>' +
      '<b>하이퍼파라미터 시도 수</b> — 설정을 여러 번 바꿔 가며 시도하면 그중 우연히 잘 나온 것 ' +
      '하나를 고를 확률이 올라갑니다(다중검정). 이 사이트의 브라우저 모델은 설정을 전혀 ' +
      '건드리지 않아 전부 1입니다. 숨기지 않고 밝히는 편이 신뢰도를 올립니다.',
      '이 검정들이 무엇을 하는가 — 수식은 몰라도 됩니다'));
    return p;
  }

  function verdictPanel(table) {
    const wn = SCORE.winners(table);
    const p = App.panel('축별 1위', { sub: '"1등 모델"은 뽑지 않습니다' });

    const v = U.el('div', 'intro');
    v.style.margin = '0';
    v.appendChild(U.el('div', 'intro-k', '축별 승자'));
    const t = U.el('div', 'intro-v');
    t.textContent = SCORE.verdict(table);
    v.appendChild(t);
    p.body.appendChild(v);

    Object.keys(wn).forEach(function (task) {
      const g = wn[task];
      const rows = g.axes.map(function (a) {
        return [a.axisName, a.winner.name,
          '<b>' + (a.winner.score > 0 ? '+' : '') + a.winner.score.toFixed(1) + '</b>',
          a.winner.score > 0 ? '<span class="up">기준선보다 나음</span>'
            : '<span class="down">기준선보다 못함 — 승자라 부르기 어려움</span>'];
      });
      const h = U.el('div', 'small');
      h.style.cssText = 'font-weight:650;margin:10px 0 4px';
      h.textContent = g.taskName + (g.overall ? ' · 기준선을 뺀 총점 1위 ' + g.overall.name : '');
      p.body.appendChild(h);
      p.body.appendChild(App.table([
        { label: '축', width: '18%' }, { label: '승자' }, { label: '점수', num: true }, { label: '해석' }
      ], rows));
    });

    p.body.appendChild(App.note(
      '<b>왜 1등을 뽑지 않는가.</b> "이 모델이 제일 좋다"는 한 줄은 거의 항상 틀립니다. ' +
      '방향을 잘 맞히는 모델과 변동성을 잘 맞히는 모델이 다르고, 잘 맞히는 모델과 ' +
      '돈을 버는 모델도 다릅니다. 축을 나눠 말해야 틀리지 않습니다.', 'ok'));

    p.body.appendChild(App.note(
      '<b>그리고 이 결과는 종목 하나(' + table.config.ticker + ')의 결과입니다.</b> ' +
      '다른 종목에서 순위가 그대로 유지되는지 확인하지 않으면 아직 아무것도 증명하지 않은 것입니다. ' +
      '학습 실험실에서 종목을 바꿔 다시 돌려 보세요.', 'warn'));
    return p;
  }

  //  총점 계산식. r 을 주면 그 모델의 안정성·실용성을 조각까지 풀어 보여 줍니다
  function calc(table, r) {
    const w = SCORE.normalizeWeights(table ? table.weights : null), A = SCORE.ANCHOR, M = SCORE.STABILITY_MIX;
    const sum = SCORE.AXES.reduce(function (s, a) { return s + w[a.id]; }, 0);
    const pc = function (id) { return Math.round(w[id] / sum * 100) + '%'; };
    const p = App.panel('총점 계산식', { sub: '네 점수에 비중을 곱해 더합니다. 방향 예측 모델 기준입니다' });
    p.body.appendChild(App.note('<b>총점 = ' + SCORE.AXES.map(function (a) { return a.name + ' × ' + pc(a.id); }).join(' + ') + '</b>'));
    p.body.appendChild(App.table([{ label: '점수' }, { label: '계산식' }, { label: '0점' }, { label: '100점' }], [
      ['<b>예측력</b>', '(AUC − 0.5) ÷ ' + A.skillDirection + ' × 100', 'AUC 0.5 (동전 던지기)', 'AUC ' + (0.5 + A.skillDirection)],
      ['<b>투자 성과</b>', '(모델 샤프 − 바이앤홀드 샤프) × ' + 100 / A.profitSharpe, '바이앤홀드와 같음', '바이앤홀드보다 ' + A.profitSharpe.toFixed(1) + ' 높음'],
      ['<b>안정성</b>', '승률 × ' + M.win * 100 + '% + 구간 편차 × ' + M.fold * 100 + '% + 반복 편차 × ' + M.seed * 100 + '%',
        '시험의 절반만 이기고 보통만큼 흔들림', '모두 이기고 흔들림 없음'],
      ['<b>실용성</b>', '속도 (−50~+50) + 설명 가능성 (상 +40, 중 0, 하 −40)', '학습 ' + A.timeMid / 1000 + '초, 설명 가능성 중', '최고점은 90점']
    ]));
    const s = r && SCORE.stabilityParts(r, table.refs);
    if (s) {
      const f = r.stats.foldWin, t = SCORE.timeScore(r.ms);
      p.body.appendChild(App.table([{ label: r.name + '의 값' }, { label: '뜻' }, { label: '점수', num: true }], [
        ['안정성 · 승률', '시험 ' + f.total + '번 중 ' + f.won + '번 AUC 0.5를 넘음', fmtScore(s.win)],
        ['안정성 · 구간 편차', '시험 기간이 바뀌어도 점수가 비슷한 정도', fmtScore(s.fold)],
        ['안정성 · 반복 편차', r.stochastic ? '난수를 바꿔 다시 돌려도 점수가 비슷한 정도' : '이 사이트에서 다시 돌려도 결과가 같아 만점', fmtScore(s.seed)],
        ['실용성 · 속도', '10배 빨라질 때마다 +' + A.timeDecade + '점', fmtScore(t)],
        ['실용성 · 설명 가능성', '왜 그렇게 예측했는지 알 수 있는 정도: ' + U.escape(r.interpret), fmtScore(r.axes.practical - t)]
      ]));
    }
    p.body.appendChild(App.note('100점은 1등의 점수가 아니라 <b>미리 정해 둔 기준</b>입니다. 그래서 모델을 더하거나 빼도 다른 모델의 점수는 그대로입니다. ' +
      '예측력과 투자 성과는 기준선보다 많이 못하면 −100점 아래로도 내려갑니다.'));
    return p;
  }

  //  포스터 결론 ③의 '종목 선정과 모델 설정의 한계'를 풀어 쓴 것
  function limits() {
    const p = App.panel('연구의 한계', { sub: '종목 선정과 모델 설정에 한계가 있어, 다른 경우에도 그대로 맞는다고 말할 수 없습니다' });
    p.body.appendChild(App.checklist([
      { ok: null, text: '<b>종목 선정</b> — 나스닥100의 현재 구성종목만 썼습니다. 크게 자란 회사만 남아 바이앤홀드가 실제보다 좋아 보이고, 모델이 이기기 어려운 쪽으로 기울었을 수 있습니다.' },
      { ok: null, text: '<b>모델 설정</b> — 종가에 사고판다고 가정했고 모델의 세부 설정은 기본값입니다. 따로 다듬으면 더 잘할 수도 있습니다.' },
      { ok: null, text: '<b>작은 신호는 못 잡습니다</b> — 시험 표본 약 1,400일로는 AUC 0.53 미만의 작은 신호를 통계로 가리기 어렵습니다. 신호가 전혀 없다고 단정할 수는 없습니다.' },
      { ok: null, text: '<b>별도의 최종 검증 기간</b> — 결과를 보며 도구를 여러 번 고쳤습니다. 다음에는 한 번도 쓰지 않은 기간으로 마지막 검증을 하는 편이 좋습니다.' }
    ]));
    return p;
  }

  //  포스터 「종목을 바꾸어도 결론이 유지되는지에 대한 검증」 표 그대로
  function five(rows) {
    const p = App.panel('종목별 실험 결과', { sub: '연구 포스터에 실은 값입니다. 오늘 다시 계산한 값이 아닙니다' });
    p.body.appendChild(App.table([
      { label: '종목' }, { label: '상승일 비율', num: true }, { label: '모델 평균 AUC', num: true }, { label: '최고 AUC (모델)', num: true },
      { label: '바이앤홀드 샤프', num: true }, { label: '바이앤홀드 초과 모델', num: true }, { label: '변동성 최대 개선', num: true }
    ], rows.map(function (s) {
      return ['<b>' + s.id + '</b>', s.up.toFixed(1) + '%', s.auc.toFixed(4), s.best, s.sharpe.toFixed(2), '0 / 10', s.vol];
    }), { scroll: true }));
    return p;
  }

  root.DET = root.DET || {};
  root.DET.score = { group: groupPanel, stats: statsPanel, verdict: verdictPanel, limits: limits, five: five, calc: calc };
})(window.QL = window.QL || {});
