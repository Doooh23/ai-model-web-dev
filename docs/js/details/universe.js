/* ============================================================================
 *  details/universe.js — 종목 선정의 자세한 표
 *  무대(화면)에는 큰 그림과 한 문장만 두고, 근거가 되는 표·검정·수식은
 *  「자세히」를 눌렀을 때 뜨는 시트로 보여 줍니다. 이 파일은 그 시트 내용입니다.
 *  숫자를 만드는 계산은 여기 없습니다(experiment.js · score.js).
 * ==========================================================================*/
(function (root) {
  'use strict';
  const U = root.U, App = root.App, FEAT = root.FEAT;

  function money(x) {
    if (!isFinite(x)) return '—';
    if (x >= 1e9) return (x / 1e9).toFixed(1) + 'B';
    if (x >= 1e6) return (x / 1e6).toFixed(0) + 'M';
    return U.compact(x);
  }

  function rules(sel) {
    const R = sel.rule;
    const p0 = App.panel('선정 기준', { sub: '사람은 기준만 정하고 손을 뗍니다' });
    App.setPreview(p0, App.chips([
      '① 자료 기간 ' + U.pct(R.minCoverage, 0) + ' 이상',
      '② 결측 ' + U.pct(R.maxMissing, 0) + ' 미만',
      '③ 한 업종 최대 ' + R.perSector + '종목',
      '④ 목표 ' + R.target + '종목'
    ]));
    p0.body.appendChild(App.checklist([
      { ok: true, text: '<b>① 데이터 기간</b> — 전체 기간의 ' + U.pct(R.minCoverage, 0) +
        ' 이상 거래된 종목만. 최근 상장 종목은 학습에 쓸 과거가 모자랍니다.' },
      { ok: true, text: '<b>② 결측치</b> — 상장 이후 값이 빠진 날이 ' + U.pct(R.maxMissing, 0) +
        ' 미만. 구멍이 많으면 지표 계산이 어긋납니다.' },
      { ok: true, text: '<b>③ 한 업종 최대 ' + R.perSector + '종목</b> — ' +
        '반도체만 15개 고르면 AI 모델 비교가 아니라 반도체 업황 맞히기가 됩니다.' },
      { ok: true, text: '<b>④ 목표 ' + R.target + '종목</b> — 남은 종목 중 평균 ' +
        App.tipHTML('거래대금', '하루에 사고팔린 금액(가격 × 거래량). 클수록 사고팔 때 가격이 밀리지 않아 백테스트가 현실에 가깝습니다.') +
        '이 큰 순서로 채웁니다. 거래가 적은 종목은 "샀다고 치자"는 가정 자체가 무너집니다.' },
      { ok: null, text: '<b>생존 편향은 이 기준으로도 못 없앱니다</b> — 애초에 데이터에 ' +
        '망해서 지수에서 빠진 회사가 없기 때문입니다. 없앨 수 없으니 밝혀 둡니다.' }
    ]));
    return p0;
  }

  function inputs() {
    const p = App.panel('입력값 ' + FEAT.cols().length + '개', { sub: '30종 모두 같은 값을 받습니다. 정답은 다음 거래일에 올랐는지입니다. 200일 평균을 내려면 과거 기록이 필요해서, 맨 앞 ' + FEAT.WARMUP + '일은 학습과 시험에 쓰지 않습니다' });
    p.body.appendChild(App.table([{ label: '이름', width: '24%' }, { label: '코드', width: '20%' }, { label: '뜻' }],
      FEAT.list().map(function (f) { return ['<b>' + U.escape(f.name) + '</b>', f.key, U.escape(f.tip)]; })));
    return p;
  }

  /* ------------------------------------------------------------------------
   *  힌트 카드를 누르면 나오는 쉬운 풀이. [무엇을 재나, 예를 들면]
   * ----------------------------------------------------------------------*/
  const EASY = {
    ret1: ['어제보다 오늘 얼마나 올랐거나 내렸나', '100달러가 102달러가 되면 +2%'],
    ret5: ['최근 일주일(거래일 5일) 동안 얼마나 움직였나', '하루 흔들림에 덜 휘둘립니다'],
    ret21: ['최근 한 달(거래일 21일) 동안 얼마나 움직였나', '한 달 동안 꾸준히 올랐는지 보입니다'],
    ma5_vs_ma20: ['최근 5일 평균 가격을 20일 평균과 비교', '5일 평균이 더 높으면 요즘 오르는 흐름입니다'],
    ma50_vs_ma200: ['최근 50일 평균 가격을 200일 평균과 비교', '50일 평균이 더 높으면 길게 봐서 오름세입니다'],
    rsi14: ['최근 14일 움직임 가운데 오른 폭이 차지하는 비율', '70을 넘으면 너무 오른 상태, 30 아래면 너무 내린 상태로 봅니다'],
    vol20: ['최근 한 달(거래일 20일) 동안 하루하루 얼마나 출렁였나', '클수록 오르내림이 심한 주식입니다'],
    vol60: ['최근 석 달(거래일 60일) 동안 하루하루 얼마나 출렁였나', '평소에 얼마나 출렁이는 주식인지 보입니다'],
    vol_ratio: ['최근 20일 출렁임을 60일 출렁임과 비교', '0보다 크면 요즘 들어 더 출렁이고 있습니다'],
    dd126: ['최근 6개월 최고가에서 얼마나 내려와 있나', '최고가가 100달러였는데 지금 80달러면 -20%'],
    vratio: ['최근 5일 거래량을 평소(60일)와 비교', '갑자기 많이 거래되면 무슨 일이 생겼다는 신호일 수 있습니다'],
    mkt_ret5: ['나스닥 시장 전체가 최근 일주일 동안 얼마나 움직였나', '이 주식만 오른 건지, 다 같이 오른 건지 알 수 있습니다'],
    mkt_vol20: ['나스닥 시장 전체가 최근 한 달 동안 얼마나 출렁였나', '클수록 시장 전체가 불안합니다'],
    vix: ['투자자들이 앞으로 얼마나 불안해하는지 나타내는 공포지수(VIX)', '20 아래면 평온, 30 위면 크게 불안한 상태로 봅니다'],
    vix_chg5: ['공포지수가 최근 일주일 동안 얼마나 변했나', '오르고 있으면 불안이 커지는 중입니다']
  };
  function hints(keys) {
    const list = U.el('div', 'hint-list');
    FEAT.list().filter(function (f) { return keys.indexOf(f.key) >= 0; }).forEach(function (f) {
      const e = EASY[f.key] || [f.tip, ''];
      App.add(list, '<b>' + U.escape(f.name) + '</b><p>' + e[0] + '</p>' + (e[1] ? '<small>' + e[1] + '</small>' : ''), 'hint');
    });
    return list;
  }

  function all(sel) {
    const p2 = App.panel('전체 ' + sel.nAll + '개 종목과 탈락 사유', {
      sub: '왜 빠졌는지 확인할 수 없으면 "기준이 골랐다"는 말을 믿을 수 없습니다'
    });
    App.summary(p2,
      '후보 <b>' + sel.nAll + '개</b> 전부와, 떨어진 종목이 <b>어느 기준에서</b> 걸렸는지를 ' +
      '한 줄씩 공개합니다. 손으로 고르지 않았다는 것을 확인할 수 있는 자리입니다.');
    const rows = sel.rows.map(function (r) {
      const row = [
        r.status === 'in' ? '<span class="up">선정</span>' : '<span class="tiny">탈락</span>',
        '<b>' + r.ticker + '</b>',
        r.sector,
        U.pct(r.coverage, 0),
        U.pct(r.missing, 2),
        money(r.dollarVol),
        U.pct(r.vol, 1),
        '<span class="tiny">' + U.escape(r.reason) + '</span>'
      ];
      if (r.status !== 'in') row.__cls = 'muted';
      return row;
    });
    p2.body.appendChild(App.table([
      { label: '', width: '6%' },
      { label: '종목', width: '8%' },
      { label: '섹터' },
      { label: '데이터 기간', num: true },
      { label: '결측', num: true },
      { label: '거래대금', num: true },
      { label: '변동성', num: true },
      { label: '사유', width: '28%' }
    ], rows, { scroll: true }));
    return p2;
  }

  root.DET = root.DET || {};
  root.DET.universe = { rules: rules, inputs: inputs, hints: hints, all: all };
})(window.QL = window.QL || {});
