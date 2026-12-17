/* ============================================================================
 *  home.js — 0단계: 표지 · 맞히기 게임 · 연구 문제 · 공정한 비교
 *
 *  청중이 첫 1분 안에 손을 들게 만드는 것이 목적입니다. 설명보다 먼저
 *  "당신이라면 맞힐 수 있습니까?"를 묻고, 같은 문제를 푼 AI 와 비교합니다.
 *  문제는 전부 실제 주가에서 무작위로 뽑습니다(유리한 문제만 고르지 않습니다).
 * ==========================================================================*/
(function (root) {
  'use strict';
  const U = root.U, App = root.App, FX = root.FX, REG = root.REG, DATA = root.DATA, PRED = root.PRED, CHAR = root.CHAR, RUN = root.RUN, EXP = root.EXP;

  const ROUNDS = 5;          // 한 판에 푸는 문제 수
  const LOOKBACK = 40;       // 그래프로 보여 주는 거래일 수
  const RIVAL = 'lstm';      // 함께 푸는 AI (미리 학습해 둔 실제 예측을 씁니다)

  /* ------------------------------------------------------------------------
   *  표지
   * ----------------------------------------------------------------------*/
  function cover(el) {
    App.head(el, 'AI는 내일 주가를<br>맞힐 수 있을까?', 'AI 기반 시계열 분석을 통한 경제 흐름 예측 모델 연구');
    App.add(el, 'AI·통계 모델 ' + REG.list({}).length + '종을 똑같은 조건에서 비교했습니다', 'lead sub', 'p');
    App.nudge();
    App.crowd(el);
  }

  /* ------------------------------------------------------------------------
   *  게임 — 문제 만들기
   * ----------------------------------------------------------------------*/
  function allQuestions() {
    const d = PRED.state.data, m = d && d.models && d.models[RIVAL];
    if (!m) return [];
    const at = {};
    DATA.state.dates.forEach(function (x, i) { at[x] = i; });
    const out = [];
    Object.keys(m.pred).forEach(function (t) {
      const close = DATA.state.close[t], p = m.pred[t];
      if (!close) return;
      p.v.forEach(function (v, k) {
        const i = at[d.dates[p.i0 + k]];
        if (v === null || !isFinite(v) || i === undefined || i < LOOKBACK) return;
        if (!(close[i] > 0) || !(close[i + 1] > 0) || close[i] === close[i + 1]) return;   // 제자리인 날은 정답이 없습니다
        out.push({ t: t, i: i, ai: v > 0.5, up: close[i + 1] > close[i], ret: close[i + 1] / close[i] - 1 });
      });
    });
    return out;
  }
  function drawQuestions(pool) {
    const left = pool.slice(), out = [];
    while (out.length < ROUNDS && left.length) out.push(left.splice(Math.floor(Math.random() * left.length), 1)[0]);
    return out;
  }

  /* ------------------------------------------------------------------------
   *  게임 — 그래프
   * ----------------------------------------------------------------------*/
  function chart(svg, q, revealed) {
    const r = svg.getBoundingClientRect(), W = Math.max(200, r.width), H = Math.max(120, r.height), s = W / 1100;
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    const px = DATA.state.close[q.t].slice(q.i - LOOKBACK + 1, q.i + 2);
    const seen = px.slice(0, LOOKBACK).filter(function (v) { return v > 0; }), n = seen.length;
    const range = revealed ? seen.concat([px[LOOKBACK]]) : seen;      // 정답을 축 높이로 흘리지 않습니다
    const lo = Math.min.apply(null, range), hi = Math.max.apply(null, range);
    const X = function (k) { return 20 * s + k / n * (W - 130 * s); };
    const Y = function (v) { return H - 50 * s - (v - lo) / (hi - lo || 1) * (H - 100 * s); };
    const pts = seen.map(function (v, k) { return X(k).toFixed(1) + ' ' + Y(v).toFixed(1); });
    const lx = X(n - 1), ly = Y(seen[n - 1]);
    let end;
    if (revealed) {
      const c = q.up ? 'var(--rise)' : 'var(--fall)', nx = X(n) + 40 * s, ny = Y(px[LOOKBACK]);
      end = '<path d="M' + lx + ' ' + ly + 'L' + nx + ' ' + ny + '" stroke="' + c + '" stroke-width="' + 14 * s + '" stroke-linecap="round"/>' +
        '<circle cx="' + nx + '" cy="' + ny + '" r="' + 20 * s + '" fill="' + c + '"/>';
    } else {
      end = '<circle cx="' + lx + '" cy="' + ly + '" r="' + 14 * s + '" fill="#16181d"/>' +
        '<text x="' + (lx + 72 * s) + '" y="' + (ly + 34 * s) + '" font-family="Jua" font-size="' + 100 * s + '" text-anchor="middle" fill="#16181d">?</text>';
    }
    svg.innerHTML = '<path d="M' + pts.join('L') + '" fill="none" stroke="#16181d" stroke-width="' + 8 * s + '" stroke-linejoin="round" stroke-linecap="round"/>' + end;
  }

  /* ------------------------------------------------------------------------
   *  게임 — 진행
   * ----------------------------------------------------------------------*/
  const mark = function (ok) { return '<i class="mark ' + (ok ? 'ok' : 'no') + '">' + App.icon(ok ? 'check' : 'cross') + '</i>'; };
  const word = function (up) { return up ? '<span class="rise">오른다</span>' : '<span class="fall">내린다</span>'; };

  function rivals(side, rows) {
    side.innerHTML = '';
    rows.forEach(function (r) {
      App.add(side, r.face + '<p>' + r.name + '<br>' + word(r.said) + '</p><span class="rival-r">' + mark(r.ok) + '<strong>' + r.score + '</strong></span>', 'rival');
    });
  }

  function game(el) {
    if (!App.needFullData(el)) return;
    const pool = allQuestions();
    if (!pool.length) {
      App.head(el, '문제를 만들지 못했습니다', '미리 학습한 예측 파일을 읽지 못했습니다. 새로고침해 주세요.');
      return;
    }
    const qs = drawQuestions(pool);
    let score = { me: 0, ai: 0, coin: 0 };
    const title = App.head(el, '', '사람, AI, 동전 던지기가 똑같은 ' + ROUNDS + '문제를 풀어 대결합니다').querySelector('h1');
    const box = App.add(el, '', 'game');
    const left = App.add(box, '<div class="game-cap"></div><svg class="px" aria-hidden="true"></svg>', 'card game-chart');
    const side = App.add(box, '', 'game-side');
    const svg = left.querySelector('svg'), cap = left.querySelector('.game-cap');

    //  다섯 문제를 다 풀 때까지 아래 단추는 '다음 문제'로만 쓰입니다
    function ask(n) {
      App.gate({});
      title.textContent = '다음 날, 오를까 내릴까?';
      cap.innerHTML = '<span>나스닥 종목의 실제 주가 ' + LOOKBACK + '일</span><span>' + (n + 1) + ' / ' + qs.length + '</span>';
      side.innerHTML = '';
      [[true, 'r', 'up', '오른다'], [false, 'f', 'down', '내린다']].forEach(function (o) {
        const b = App.add(side, '<i class="ic">' + App.icon(o[2]) + '</i>' + o[3], 'pick ' + o[1], 'button');
        b.type = 'button';
        b.addEventListener('click', function () { answer(n, o[0]); });
      });
      chart(svg, qs[n], false);
    }
    function answer(n, mine) {
      const q = qs[n], flip = Math.random() < .5, last = n + 1 >= qs.length;
      const ok = { me: mine === q.up, ai: q.ai === q.up, coin: flip === q.up };
      score = { me: score.me + ok.me, ai: score.ai + ok.ai, coin: score.coin + ok.coin };
      title.innerHTML = '정답은 ' + word(q.up);
      cap.innerHTML = '<span>' + U.escape(q.t) + ' · ' + DATA.state.dates[q.i + 1] + '</span><span class="' + (q.up ? 'rise' : 'fall') + '">' +
        App.pct(q.ret, Math.abs(q.ret) < .001 ? 2 : 1) + '</span>';
      chart(svg, q, true);
      const said = { me: mine, ai: q.ai, coin: flip };
      rivals(side, PLAYERS.map(function (p) {
        return { name: p.name, face: CHAR.svg(p.ch, ok[p.key] ? 'happy' : 'sad'), said: said[p.key], ok: ok[p.key], score: score[p.key] + '개' };
      }));
      App.gate({ label: last ? '결과 보기' : '다음 문제', run: function () {
        if (last) { App.gate(null); el.innerHTML = ''; result(el, score, pool); } else ask(n + 1);
      } });
    }
    ask(0);
  }

  //  같은 다섯 문제를 푼 셋. 문제 화면과 결과 화면에서 같은 이름·같은 얼굴로 나옵니다
  const PLAYERS = [
    { key: 'me', ch: 'person', name: '사람', say: '여러분이 고른 답' },
    { key: 'ai', ch: RIVAL, name: 'AI', say: '주가를 학습한 LSTM' },
    { key: 'coin', ch: 'coin', name: '동전 던지기', say: '아무렇게나 찍기' }
  ];
  function winnerLine(won, top) {
    if (!top) return '셋 다 하나도 못 맞혔습니다';
    if (won.length === PLAYERS.length) return '셋이 똑같이 맞혔습니다';
    const last = won[won.length - 1].name, first = won[0].name;
    if (won.length > 1) return first + App.josa(first, '과', '와') + ' ' + last + App.josa(last, '이', '가') + ' 공동 1등!';
    return last + App.josa(last, '이', '가') + ' 가장 많이 맞혔습니다';
  }

  function result(el, s, pool) {
    const top = Math.max(s.me, s.ai, s.coin);
    const won = PLAYERS.filter(function (p) { return s[p.key] === top; });
    App.head(el, winnerLine(won, top), '셋이 똑같은 ' + ROUNDS + '문제를 풀어 맞힌 개수입니다');
    const row = App.add(el, '', 'verdict3');
    PLAYERS.forEach(function (p) {
      const first = top > 0 && s[p.key] === top;
      App.add(row, (first ? '<i class="crown">1등</i>' : '') + CHAR.svg(p.ch, first ? 'happy' : 'flat') + '<b>' + p.name + '</b><p>' + p.say +
        '</p><strong>' + s[p.key] + '<small>개 맞힘</small></strong>', 'card' + (first ? ' won' : ''));
    });
    everyQuestion(el, pool);
    App.row(el, [App.btn('다시 하기', { kind: 'soft', icon: 'replay', onClick: App.refresh })]);
    if (top > 0 && s.me === top) FX.confetti(el);
  }
  //  다섯 문제는 운이 크므로, 같은 문제를 전부 풀었을 때의 정답률을 덧붙입니다
  function everyQuestion(el, pool) {
    const rate = function (f) { return pool.filter(f).length / pool.length * 100; };
    const pct = function (v) { return v.toFixed(1) + '%'; };
    const box = App.add(el, '<p>' + ROUNDS + '문제는 운일 수 있습니다.<br>' + pool.length.toLocaleString('ko-KR') + '문제에서 맞힌 비율은?</p>', 'allq');
    [['AI', rate(function (q) { return q.ai === q.up; })], ['동전 던지기', 50], ['무조건 ‘오른다’만', rate(function (q) { return q.up; })]].forEach(function (x) {
      const b = App.add(box, '<span>' + x[0] + '</span><strong></strong>', '', 'div');
      FX.countTo(b.querySelector('strong'), x[1], pct, 1400);
    });
  }

  /* ------------------------------------------------------------------------
   *  연구 문제 — 포스터 「서론」의 연구 문제 두 가지
   * ----------------------------------------------------------------------*/
  function questions(el) {
    App.head(el, '두 가지를 알아봤습니다', '수업에서 배운 선형회귀를 주식 데이터에 적용해 보려는 데서 출발했습니다');
    const g = App.add(el, '', 'twoq');
    [[['logistic', 'forest', 'lstm'], '모델마다 다를까?', '서로 다른 AI 모델의 예측 성능과 모의투자 성과에는 어떤 차이가 있는가?'],
      [['ridge', 'coin', 'garch'], '상황마다 다를까?', '예측 목적과 평가 기준, 종목 및 시장 상황에 따라 모델의 성능과 적합성은 어떻게 달라지는가?']].forEach(function (q) {
      App.add(g, '<div class="team-art">' + q[0].map(function (id) { return CHAR.svg(id); }).join('') + '</div><b>' + q[1] + '</b><p>' + q[2] + '</p>', 'card');
    });
    App.row(el, [App.more('연구 배경과 목표', function () { return root.DET.home.why(); })]);
  }

  /* ------------------------------------------------------------------------
   *  공정한 비교 — 포스터 「공정 비교 장치」와 「채점」. 눌러서 뒤집는 카드
   * ----------------------------------------------------------------------*/
  //  횟수와 비용은 지금 실험 조건에서 읽습니다. 조건을 바꿔도 카드가 틀리지 않습니다
  const ruleCards = function (c) {
    return [
      ['data', '똑같은 입력값', '모든 모델이 같은 입력값 15개를 받습니다.'],
      c.seeds > 1 ? ['replay', c.seeds + '번 반복해 평균', '무작위가 섞이는 모델은 ' + c.seeds + '번 돌려 평균을 냅니다.']
        : ['replay', '똑같은 시작값', '무작위가 섞이는 모델도 같은 시작값으로 한 번씩 돌립니다.'],
      ['eyeoff', '미래 훔쳐보기 금지', '과거로만 배웁니다. 학습과 시험 사이도 ' + (1 + EXP.DEFAULT.embargo) + '일 비웁니다.'],
      ['cross', '무작위로 안 섞기', '시간순으로만 ' + c.folds + '번 시험 봅니다. 무작위로 나누는 기능은 아예 없습니다.'],
      ['sliders', '똑같은 거래비용', c.costBps ? '사고팔 때마다 모두 ' + RUN.fee(c.costBps) + '를 냅니다.' : '지금은 모두 거래비용 없이 계산합니다.'],
      ['scale', '0점은 기준선', '기준선보다 못 맞히거나 못 벌면 마이너스입니다. 우연인지는 p값으로 확인합니다.']
    ];
  };
  function rules(el) {
    App.head(el, '공정하게 비교하려면?', '카드를 눌러 뒤집어 보세요');
    const g = App.add(el, '', 'flips');
    ruleCards(RUN.cfg).forEach(function (r) {
      const b = App.add(g, '<span class="flip-in"><span class="flip-side a"><i class="ic">' + App.icon(r[0]) + '</i><b>' + r[1] +
        '</b></span><span class="flip-side b" aria-hidden="true"><span>' + r[2] + '</span></span></span>', 'flip-card', 'button');
      b.type = 'button';
      b.setAttribute('aria-label', r[1] + ': ' + r[2]);
      b.addEventListener('click', function () { b.classList.toggle('on'); });
    });
  }

  App.register('home', { scenes: [
    { t: '시작', cls: 'cover', draw: cover },
    { t: '맞혀 보기', full: true, draw: game },
    { t: '연구 문제', draw: questions },
    { t: '공정한 비교', draw: rules }
  ] });
})(window.QL = window.QL || {});
