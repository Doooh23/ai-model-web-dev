/* ============================================================================
 *  home.js — 시작하기
 *
 *  발표 첫 화면입니다. 글을 읽게 하기보다 세 가지를 '보여' 줍니다.
 *    ① 큰 질문 하나 — "AI는 내일 주가를 맞힐 수 있을까?"
 *    ② 실험의 규모 — 모델 수·기간·종목 수가 숫자로 올라갑니다
 *    ③ 진행 순서 — 누르고 싶게 생긴 단계 카드 일곱 장
 * ==========================================================================*/
(function (root) {
  'use strict';
  const U = root.U, App = root.App, DATA = root.DATA, REG = root.REG, PRED = root.PRED;

  const ORDER = [
    { id: 'models',   n: 1, c: '#7c3aed', rgb: '124,58,237', t: '모델 도감',   d: '30개 모델이 각각 어떤 원리로 답을 내는지 그림으로 봅니다.' },
    { id: 'universe', n: 2, c: '#0369a1', rgb: '3,105,161',  t: '종목 선정',   d: '나스닥100에서 기준을 통과한 종목만 골라 시험지를 만듭니다.' },
    { id: 'lab',      n: 3, c: '#0f766e', rgb: '15,118,110', t: '학습 실험실', d: '버튼 하나로 모든 모델을 똑같은 조건에서 한꺼번에 학습시킵니다. 이 사이트의 심장입니다.', featured: true },
    { id: 'trade',    n: 4, c: '#c2410c', rgb: '194,65,12',  t: '모의투자',    d: '모델 말대로 사고팔았다면 돈을 벌었을까?' },
    { id: 'regime',   n: 5, c: '#1d4ed8', rgb: '29,78,216',  t: '국면 분석',   d: '상승장·횡보장·고변동장으로 나누면 순위가 바뀔까?' },
    { id: 'score',    n: 6, c: '#a16207', rgb: '161,98,7',   t: '종합 점수표', d: '기준선을 0점으로 놓고 네 가지 축으로 채점합니다.' },
    { id: 'learn',    n: 7, c: '#15803d', rgb: '21,128,61',  t: '배우기',      d: 'AUC, p값, 샤프지수… 막히는 말은 여기서.' }
  ];
  const ICON_OF = { models: 'models', universe: 'universe', lab: 'lab', trade: 'trade', regime: 'regime', score: 'score', learn: 'learn' };

  let hostRef = null;

  function journey() {
    const g = U.el('div', 'journey');
    ORDER.forEach(function (s, i) {
      const b = U.el('button', 'jcard reveal' + (s.featured ? ' featured' : ''));
      b.style.setProperty('--jc', s.c);
      b.style.setProperty('--jc-rgb', s.rgb);
      b.style.setProperty('--d', (i * 0.06) + 's');
      b.innerHTML =
        '<span class="jn">' + s.n + '</span>' +
        '<span class="jic">' + App.icon(ICON_OF[s.id]) + '</span>' +
        '<span class="jt">' + U.escape(s.t) + '</span>' +
        '<span class="jd">' + U.escape(s.d) + '</span>' +
        '<span class="jgo">열어 보기 →</span>';
      b.addEventListener('click', function () { App.go(s.id); });
      g.appendChild(b);
    });
    return g;
  }

  function tile(icon, t, d, color, tint) {
    const el = U.el('div', 'tile reveal');
    if (color) { el.style.setProperty('--tc', color); el.style.setProperty('--tc-t', tint); }
    el.innerHTML = '<span class="tic">' + App.icon(icon) + '</span>' +
      '<div><div class="tt">' + t + '</div><div class="td">' + d + '</div></div>';
    return el;
  }

  function draw(host) {
    hostRef = host;
    host.innerHTML = '';

    /* ① 큰 질문 */
    host.appendChild(App.hero({
      lead: '모델 <b>30개</b>에게 똑같은 문제를 내고, <b>공정하게</b> 채점했습니다.',
      more: '이 사이트는 "가장 좋은 모델" 하나를 뽑지 않습니다. 동전 던지기나 "그냥 사서 들고 있기" 같은 ' +
        '<b>기준선</b>을 0점으로 놓고, 그보다 나은지를 봅니다. 방향 예측·변동성 예측·국면별로 승자가 다를 수 있기 때문입니다.',
      moreLabel: '어떻게 비교하나요?',
      actions: [
        { text: '실험 시작하기', primary: true, onClick: function () { App.go('lab'); } },
        { text: '모델 도감 보기', onClick: function () { App.go('models'); } }
      ]
    }));

    /* ② 실험 규모 */
    const m = DATA.state.meta || {};
    const sum = REG.summary();
    const d0 = m.first_date || DATA.state.dates[0], d1 = m.last_date || DATA.state.dates[DATA.state.dates.length - 1];
    const years = (d0 && d1) ? Math.round((new Date(d1) - new Date(d0)) / (365.25 * 864e5)) : NaN;
    host.appendChild(App.bigstats([
      { k: '비교한 모델', v: sum.total, unit: '개', icon: 'models', color: '#7c3aed',
        d: '선형회귀부터 딥러닝·기준선까지' },
      { k: '주가 데이터', v: years, unit: '년', icon: 'calendar', color: '#0369a1',
        d: (d0 || '—') + ' ~ ' + (d1 || '—') },
      { k: '나스닥 종목', v: +(m.n_tickers || DATA.state.tickers.length), unit: '개', icon: 'building', color: '#0f766e',
        d: '나스닥100 + 시장 지표' },
      { k: '거래일', v: +(m.n_days || DATA.state.dates.length), unit: '일', icon: 'chart', color: '#c2410c', sep: true,
        d: '평일마다 자동으로 갱신' }
    ]));

    /* ③ 진행 순서 */
    host.appendChild(App.sect('이 순서대로 둘러보세요', '카드를 누르면 그 단계로 갑니다'));
    host.appendChild(journey());

    /* ④ 알아 둘 것 */
    host.appendChild(App.sect('공정하게 비교하려고 지킨 것', '결과를 보기 전에 먼저 알아 두세요'));
    const tiles = U.el('div', 'tiles');
    tiles.appendChild(tile('eyeoff', '미래 정보 차단',
      '학습과 시험은 항상 시간순. 데이터를 뒤섞는 기능은 아예 없습니다.', '#0f766e', '#e3f5f2'));
    tiles.appendChild(tile('scale', '모두 같은 조건',
      '같은 종목·같은 기간·같은 입력값·같은 시드로 겨룹니다.', '#4f46e5', '#eef0ff'));
    tiles.appendChild(tile('coin', '거래비용 반영',
      '사고팔 때마다 0.1%씩, 모든 모델에 똑같이 뗍니다.', '#c2410c', '#fdeee4'));
    tiles.appendChild(tile('warn', '생존 편향 있음',
      '지금 나스닥100에 남은 회사만 담겨 있어 과거가 실제보다 좋아 보입니다.', '#a15c00', '#fff5e3'));
    host.appendChild(tiles);

    /* ⑤ 더 보기 */
    const duo = U.el('div', 'duo');
    const g1 = U.el('button', 'dcard reveal');
    g1.innerHTML = '<span class="dic">' + App.icon('guide') + '</span><span><span class="dt">사용설명서</span>' +
      '<span class="dd" style="display:block">주식·AI·통계를 몰라도 10분이면 따라올 수 있습니다.</span></span>';
    g1.addEventListener('click', function () { App.go('guide'); });
    duo.appendChild(g1);
    const g2 = U.el('a', 'dcard reveal');
    g2.href = 'verdict.html';
    g2.innerHTML = '<span class="dic">' + App.icon('flag') + '</span><span><span class="dt">결론만 빠르게</span>' +
      '<span class="dd" style="display:block">LSTM·ARIMA·랜덤포레스트·로지스틱 네 모델만 놓고 판정합니다.</span></span>';
    duo.appendChild(g2);
    host.appendChild(duo);

    if (PRED && PRED.state.loaded && !PRED.state.ok) {
      host.appendChild(App.note('사전 학습 결과 파일(<code>data/predictions.json</code>)이 아직 없습니다. ' +
        '브라우저에서 직접 돌리는 모델만 비교할 수 있습니다.', 'warn'));
    }
    host.appendChild(App.note('교육·연구용 사이트입니다. 이 결과로 실제 투자를 하면 안 됩니다.', 'bad'));

    App.animate(host);
  }

  App.register('home', {
    render: function (host) { draw(host); },
    onFullData: function () { if (hostRef && root.App.screen === 'home') draw(hostRef); }
  });
})(window.QL = window.QL || {});
