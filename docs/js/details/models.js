/* ============================================================================
 *  details/models.js — 모델 선정 기준표
 *  무대(화면)에는 큰 그림과 한 문장만 두고, 근거가 되는 표·검정·수식은
 *  「자세히」를 눌렀을 때 뜨는 시트로 보여 줍니다. 이 파일은 그 시트 내용입니다.
 *  숫자를 만드는 계산은 여기 없습니다(experiment.js · score.js).
 * ==========================================================================*/
(function (root) {
  'use strict';
  const U = root.U, App = root.App;

  function dots(level, max) {
    const n = max || 5;
    const s = U.el('span', 'dots');
    let html = '';
    for (let i = 1; i <= n; i++) {
      html += (i <= level) ? '●' : '<span class="off">●</span>';
    }
    s.innerHTML = html;
    return s;
  }

  function table(list) {
    const p2 = App.panel('왜 이 모델들을 골랐나 — 선정 기준표',
      { sub: '성능은 선정 기준이 아닙니다. 성능은 실험해서 알아내는 것이니까요' });

    App.setPreview(p2, App.chips(
      ['① 계열이 겹치지 않을 것', '② 감당 가능한 연산량', '③ 기준선 포함']));

    p2.body.appendChild(App.note(
      '모델을 고른 기준은 세 가지입니다. ' +
      '<b>①계열이 겹치지 않을 것</b> — 비슷한 모델만 모으면 비교가 아니라 반복입니다. ' +
      '<b>②감당 가능한 연산량</b> — 학생 노트북 브라우저에서 몇 초 안에 끝나야 직접 돌려 볼 수 있습니다. ' +
      '무거운 것은 파이썬으로 보냈습니다. ' +
      '<b>③기준선 포함</b> — 잘하는 모델만 모아 놓으면 "잘한다"는 말의 뜻이 사라집니다.'));

    const rows = list.map(function (d) {
      const nameCell = U.el('span');
      nameCell.textContent = d.name;
      return [
        nameCell,
        d.family,
        d.exec === 'pre' ? '사전 학습' : '실시간',
        d.baseline ? '기준선' : '비교 대상',
        dots(d.cost),
        d.interpret,
        d.make ? '✓' : '준비 중'
      ];
    });
    p2.body.appendChild(App.table([
      { label: '모델', width: '20%' },
      { label: '계열' },
      { label: '실행 위치' },
      { label: '역할' },
      { label: '연산량 ' + App.dir('down') },
      { label: '해석 가능성 ' + App.dir('up') },
      { label: '지금 실행' }
    ], rows, { scroll: true }));

    p2.body.appendChild(App.formula(
      '연산량은 브라우저에서 3000일 × 15개 피처를 학습할 때의 대략적인 부담을 1~5로 매긴 값입니다.<br>' +
      '해석 가능성 <b>상</b> = 계수나 규칙을 그대로 읽을 수 있음 (로지스틱·k-NN·규칙)<br>' +
      '해석 가능성 <b>중</b> = 어느 피처가 중요했는지까지는 알 수 있음 (트리 계열)<br>' +
      '해석 가능성 <b>하</b> = 사실상 블랙박스 (신경망·커널)<br>' +
      '이 두 값은 종합 점수의 <b>실용성 축(15%)</b>에 그대로 들어갑니다.',
      '이 표의 숫자는 어떻게 매겼나'));
    return p2;
  }

  //  포스터 「이론적 배경」의 기준선 표
  function baselines() {
    const p = App.panel('기준선 7종의 역할', { sub: '성능만 비교해서는 의미 있는 수준인지 알 수 없습니다' });
    p.body.appendChild(App.table([
      { label: '구분', width: '14%' }, { label: '기준선', width: '18%' }, { label: '비교 영역', width: '18%' }, { label: '고른 이유와 역할' }
    ], [
      ['기본 기준점', '<b>동전 던지기</b>', '방향 예측', '무작위로 찍는 기준입니다. 모델이 우연보다 나은지 비교합니다'],
      ['기본 기준점', '<b>바이앤홀드</b>', '투자 성과', '처음 사서 계속 보유합니다. AI 매매가 단순 보유보다 유리한지 비교합니다'],
      ['기본 기준점', '<b>EWMA</b>', '변동성 예측', '최근 데이터에 더 큰 가중치를 두어 변동성을 추정합니다. 다른 변동성 모델의 기준입니다'],
      ['단계별 비교', '<b>항상 상승</b>', '방향 예측', '늘 오른다고 예측합니다. 오른 날이 많아 정확도가 부풀려지는 문제를 확인합니다'],
      ['단계별 비교', '<b>랜덤워크</b>', '방향 예측', '최근 가격 변화에 기초한 단순한 시계열 예측과 비교합니다'],
      ['단계별 비교', '<b>모멘텀 규칙</b>', '방향 예측 · 투자 성과', '최근 가격의 추세를 따라가는 간단한 규칙과 비교합니다'],
      ['단계별 비교', '<b>ARIMA(1,1,0)</b>', '방향 예측', '과거 시계열을 이용하는 전통 통계 모형과 머신러닝·딥러닝을 비교합니다']
    ]));
    return p;
  }

  root.DET = root.DET || {};
  root.DET.models = { table: table, baselines: baselines };
})(window.QL = window.QL || {});
