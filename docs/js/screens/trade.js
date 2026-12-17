/* ============================================================================
 *  trade.js — 4단계: 모의투자
 *
 *  시험 성적을 돈으로 바꿔 봅니다. 여러 번 반복한 모델은 반복마다의 자산을
 *  평균 낸 곡선을 그리므로, 경주의 도착점이 성적표의 총수익률과 일치합니다.
 * ==========================================================================*/
(function (root) {
  'use strict';
  const U = root.U, App = root.App, FX = root.FX, RUN = root.RUN, EXP = root.EXP, CHAR = root.CHAR;
  const D = function () { return root.DET.trade; };

  const START = 1000;        // 만 원
  const RACERS = 4;          // 경주에 나오는 모델 수
  //  캐릭터 색을 그대로 쓰면 파랑 셋이 한꺼번에 달리기도 합니다. 서로 확실히 다른
  //  다섯 색에서, 캐릭터 색과 가장 가까운 것을 하나씩 나눠 줍니다.
  const LANES = ['#1f55d6', '#0f8a4f', '#dd6b00', '#8a2fc9', '#d11a6b'];
  const rgb = function (hex) { return [1, 3, 5].map(function (i) { return parseInt(hex.slice(i, i + 2), 16); }); };
  const apart = function (a, b) { const x = rgb(a), y = rgb(b); return x.reduce(function (s, v, i) { return s + (v - y[i]) * (v - y[i]); }, 0); };
  function laneColors(ids) {
    return ids.reduce(function (used, id) {
      const own = CHAR.color(id), free = LANES.filter(function (c) { return used.indexOf(c) < 0; });
      return used.concat(free.reduce(function (best, c) { return apart(c, own) < apart(best, own) ? c : best; }));
    }, []);
  }
  const man = function (x) { return Math.round(x * START).toLocaleString('ko-KR') + '만'; };
  const traders = function (run) { return run.results.filter(function (r) { return r.task === 'direction' && r.daily; }); };

  function rule(el) {
    App.head(el, 'AI 말대로 사고팔아 봅니다', '시작은 1,000만 원');
    const g = App.add(el, '', 'steps3');
    const step = function (ch, mood, b, p) { App.add(g, CHAR.svg(ch, mood) + '<b>' + b + '</b><p>' + p + '</p>', 'card'); };
    const arrow = function () { App.add(g, App.icon('arrow'), 'ic', 'i'); };
    step('mlp', 'happy', '“내일 오른다!”', '전부 주식을 삽니다'); arrow();
    step('mlp', 'sad', '“내릴 것 같아”', '전부 팔고 현금으로 쉽니다'); arrow();
    step('coin', 'flat', '사고팔 때마다', RUN.cfg.costBps ? '거래비용 ' + RUN.fee(RUN.cfg.costBps) + '를 냅니다' : '거래비용은 없다고 칩니다');
  }

  /* ------------------------------------------------------------------------
   *  자산 경주
   * ----------------------------------------------------------------------*/
  function meanCurve(r) {
    const curves = r.runs.map(function (x) {
      let c = 1;
      return Array.from(x.daily.ret, function (v) { c *= 1 + v; return c; });
    });
    return [1].concat(curves[0].map(function (_, i) { return U.mean(curves.map(function (c) { return c[i]; })); }));
  }
  function race(el, run) {
    const all = traders(run), hold = all.filter(function (r) { return r.id === 'buyhold'; })[0];
    const ai = all.filter(function (r) { return !r.baseline; })
      .sort(function (a, b) { return b.agg.total.mean - a.agg.total.mean; }).slice(0, RACERS);
    const colors = ['#16181d'].concat(laneColors(ai.map(function (r) { return r.id; })));
    const lines = [hold].concat(ai).map(function (r, i) {
      return { id: r.id, values: meanCurve(r), color: colors[i], dash: r === hold, svg: CHAR.svg(r.id) };
    });
    const lead = ai[0], name = App.short(lead.id), win = lead.agg.total.mean > hold.agg.total.mean;
    const head = App.head(el, '출발!', run.config.ticker + ' · 가장 많이 번 모델 ' + ai.length + '종과 바이앤홀드(사서 그냥 들고 있기, 검은 점선)');
    const title = head.querySelector('h1');
    const box = App.add(el, '', 'race');
    const r = FX.race(box, lines, {
      dates: [hold.daily.dates[0]].concat(Array.from(hold.daily.dates)), fmt: man, seconds: 10,
      onEnd: function () { title.textContent = win ? name + App.josa(name, '이', '가') + ' 1등으로 들어왔습니다' : '바이앤홀드가 이겼습니다'; }
    });
    const go = function () { title.textContent = '출발!'; r.play(); };
    App.row(el, [App.btn('다시 달리기', { kind: 'soft', icon: 'replay', onClick: go }),
      App.more('투자 성과 표', function () { return D().perf(run); }),
      App.more('날짜별 자산곡선', function () { return D().curves(run); })]);
    const t = setTimeout(go, 350);
    return function () { clearTimeout(t); r.stop(); };
  }

  /* ------------------------------------------------------------------------
   *  거래비용을 바꾸면
   * ----------------------------------------------------------------------*/
  //  시험(폴드)마다 현금에서 새로 시작하므로, 성적표와 똑같이 시험별로 끊어 계산합니다
  function totalAt(r, bps, threshold) {
    return U.mean(r.runs.map(function (x) {
      let at = 0, c = 1;
      x.folds.forEach(function (f) {
        const to = at + f.n;
        EXP.backtest(x.pred.proba.slice(at, to), x.daily.bh.slice(at, to), threshold, bps).ret.forEach(function (v) { c *= 1 + v; });
        at = to;
      });
      return c;
    }));
  }
  function fees(el, run) {
    const all = traders(run), hold = all.filter(function (r) { return r.id === 'buyhold'; })[0];
    const others = all.filter(function (r) { return !r.baseline; });
    const compute = function (bps) {
      const base = totalAt(hold, bps, run.config.threshold);
      return { base: base, items: others.map(function (r) {
        const v = totalAt(r, bps, run.config.threshold);
        return { id: r.id, v: v - base, text: man(v) };
      }).sort(function (a, b) { return b.v - a.v; }) };
    };
    const first = compute(run.config.costBps);
    const title = App.head(el, '', '거래비용만 바꿔 다시 계산합니다. 자주 사고파는 모델일수록 빨리 무너집니다').querySelector('h1');
    const order = first.items.map(function (x) { return x.id; });
    const label = function (c) { return '바이앤홀드<br>' + man(c.base); };
    const say = function (c) {
      const n = c.items.filter(function (x) { return x.v > 0; }).length;
      title.textContent = n ? '바이앤홀드보다 더 번 모델은 ' + n + '종' : '바이앤홀드를 넘은 모델이 없습니다';
    };
    App.row(el, [App.add(U.el('div'), '거래비용', 'fee-t', 'b'), App.seg([[0, '없음'], [5, '0.05%'], [10, '0.10%'], [25, '0.25%'], [50, '0.50%']], run.config.costBps, function (bps) {
      const c = compute(bps);
      say(c);
      tw.update(order.map(function (id) { return c.items.filter(function (x) { return x.id === id; })[0]; }), label(c));
    }, '거래비용')], 'fee-row');
    const tw = App.towers(el, first.items, label(first));
    say(first);
    App.row(el, [App.more('거래비용별 연수익 표', function () { return D().costs(run); })]);
    return tw.stop;
  }

  App.register('trade', { scenes: [
    { t: '투자 규칙', draw: rule },
    RUN.scene('자산 경주', race),
    RUN.scene('거래비용의 힘', fees)
  ] });
})(window.QL = window.QL || {});
