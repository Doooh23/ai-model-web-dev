/* ============================================================================
 *  universe.js — 2단계: 종목 선정
 *
 *  "결과가 좋은 종목만 고르는 것"이 가장 흔한 반칙입니다. 그래서 사람은 조건만
 *  정하고, 종목이 떨어져 나가는 과정을 눈앞에서 보여 줍니다.
 *  고르는 규칙과 계산은 js/universe.js(UNIV) 한 곳에 있습니다.
 * ==========================================================================*/
(function (root) {
  'use strict';
  const U = root.U, C = root.C, App = root.App, FX = root.FX, DATA = root.DATA, UNIV = root.UNIV, RUN = root.RUN, FEAT = root.FEAT;

  const YEAR = 252;          // 1년 거래일
  const because = function (words) {
    return function (r) { return words.some(function (w) { return String(r.reason).indexOf(w) === 0; }); };
  };

  function sieve(el) {
    if (!App.needFullData(el)) return;
    const sel = UNIV.selected();
    const steps = [
      { say: '자료 기간이 95%가 안 되거나 빠진 날이 1%를 넘으면 탈락', out: because(['데이터 기간 부족', '결측치 많음', '거래대금을 계산할 수 없음']) },
      { say: '한 업종에서 최대 ' + sel.rule.perSector + '종목씩, 모두 ' + sel.picked.length + '종목', out: function (r) { return r.status !== 'in'; } }
    ];
    App.head(el, '좋아 보이는 주식만 고르면 반칙!', '사람은 조건만 정하고 손을 뗍니다');
    const box = App.add(el, '', 'sieve');
    const grid = App.add(box, '', 'tickers');
    const tiles = sel.rows.map(function (r) { return { r: r, el: App.add(grid, U.escape(r.ticker), 'tk') }; });
    const side = App.add(box, '<strong>' + sel.nAll + '</strong><p>나스닥100 종목에서 시작</p>', 'sieve-side');
    const num = side.querySelector('strong'), say = side.querySelector('p');
    num.__v = sel.nAll;
    let at = 0;
    const btn = App.btn('조건 걸기', { kind: 'main giant', onClick: function () {
      if (at >= steps.length) { App.refresh(); return; }
      at++;
      const last = at === steps.length, gone = steps.slice(0, at);
      let left = 0;
      tiles.forEach(function (t) {
        const out = gone.some(function (s) { return s.out(t.r); });
        t.el.classList.toggle('out', out);
        t.el.classList.toggle('win', last && !out);
        if (!out) left++;
      });
      say.textContent = steps[at - 1].say;
      FX.countTo(num, left, null, 700);
      btn.querySelector('span').textContent = last ? '다시 보기' : '다음 조건';
    } });
    side.appendChild(btn);
  }

  function stockSheet(r) {
    const n = DATA.state.dates.length, box = U.el('div', 'stock-sheet'), cv = U.el('canvas');
    box.appendChild(cv);
    const same = RUN.cfg.ticker === r.ticker;
    App.row(box, [App.btn(same ? '지금 실험 종목입니다' : '이 종목으로 실험하기', { icon: 'lab', onClick: function () {
      RUN.setCfg({ ticker: r.ticker });
      App.go('lab', 1);
    } })]);
    App.sheet(box, { title: U.escape(r.ticker) + ' 최근 1년 주가' });
    C.line(cv, { labels: DATA.state.dates.slice(n - YEAR), yFmt: function (v) { return '$' + Math.round(v); },
      series: [{ name: r.ticker, values: DATA.state.close[r.ticker].slice(n - YEAR), color: '#16181d', width: 3 }] });
  }

  function stocks(el) {
    if (!App.needFullData(el)) return;
    const sel = UNIV.selected();
    App.head(el, '뽑힌 ' + sel.picked.length + '종목', '최근 1년 수익률입니다. 누르면 주가가 나옵니다');
    const g = App.add(el, '', 'stocks');
    sel.pickedRows.forEach(function (r) {
      const up = r.ret1y > 0;
      const b = App.add(g, '<b>' + U.escape(r.ticker) + '</b><em class="' + (up ? 'rise' : 'fall') + '">' + (up ? '+' : '') +
        (r.ret1y * 100).toFixed(0) + '%</em><span>' + U.escape(r.sector) + '</span>', 'card stock', 'button');
      b.type = 'button';
      b.addEventListener('click', function () { stockSheet(r); });
    });
    App.row(el, [
      App.more('선정 기준', function () { return root.DET.universe.rules(sel); }),
      App.more('전체 종목과 탈락 사유', function () { return root.DET.universe.all(sel); })
    ]);
  }

  /* ------------------------------------------------------------------------
   *  입력값 15개 — 여덟 묶음
   * ----------------------------------------------------------------------*/
  const GROUPS = [
    ['수익률', ['ret1', 'ret5', 'ret21'], '1일, 5일, 21일 동안<br>얼마나 올랐나'],
    ['추세', ['ma5_vs_ma20', 'ma50_vs_ma200'], '이동평균으로 본<br>단기·장기 흐름'],
    ['과열도', ['rsi14'], '14일 동안<br>너무 오르지 않았나'],
    ['변동성', ['vol20', 'vol60', 'vol_ratio'], '20일, 60일 동안<br>얼마나 출렁였나'],
    ['낙폭', ['dd126'], '6개월 최고가에서<br>얼마나 내려왔나'],
    ['거래량', ['vratio'], '평소보다<br>많이 거래됐나'],
    ['시장', ['mkt_ret5', 'mkt_vol20'], '나스닥 전체는<br>어떻게 움직였나'],
    ['공포지수', ['vix', 'vix_chg5'], 'VIX로 본<br>시장의 불안']
  ];
  function inputs(el) {
    if (!App.needFullData(el)) return;
    const cols = FEAT.cols();
    App.head(el, '모델이 받는 힌트 ' + cols.length + '개', '모든 모델에 똑같이 줍니다. 카드를 누르면 어떤 힌트인지 나옵니다');
    const g = App.add(el, '', 'hints');
    GROUPS.forEach(function (x) {
      const keys = x[1].filter(function (k) { return cols.indexOf(k) >= 0; });
      if (!keys.length) return;
      const b = App.add(g, '<b>' + x[0] + '</b><strong>' + keys.length + '개</strong><p>' + x[2] + '</p>', 'card', 'button');
      b.type = 'button';
      b.addEventListener('click', function () {
        App.sheet(root.DET.universe.hints(keys), { title: x[0] + ' 힌트 ' + keys.length + '개', cls: 'hint-sheet' });
      });
    });
    App.row(el, [App.more('입력값 ' + cols.length + '개의 뜻', function () { return root.DET.universe.inputs(); })]);
  }

  App.register('universe', { scenes: [
    { t: '종목 거르기', full: true, draw: sieve },
    { t: '뽑힌 종목', full: true, draw: stocks },
    { t: '입력값', full: true, draw: inputs }
  ] });
})(window.QL = window.QL || {});
