/* ============================================================================
 *  learn.js — 7단계: 배우기
 *
 *  다섯 묶음 가운데 하나를 고르고, 목록으로 돌아와 다시 고릅니다. 차례로 넘기는
 *  단계가 아니라서 아래 이전·다음 단추를 숨깁니다(bare).
 *  질문만 카드로 보여 주고, 누르면 답이 크게 뜹니다.
 *  글은 details/learn.js, 용어는 glossary.js 에 있습니다.
 * ==========================================================================*/
(function (root) {
  'use strict';
  const U = root.U, App = root.App, CHAR = root.CHAR, GLOSS = root.GLOSS, L = root.DET.learn;

  //  함정은 글의 모양이 달라 질문·답 모양으로 맞춥니다
  const traps = L.traps.map(function (t) {
    return { q: t.name, a: t.what, body: '<b>이 사이트는 이렇게 막습니다</b><br>' + t.how + '<br><br><b>이런 신호가 보이면 의심하세요</b><br>' + U.escape(t.sign) };
  });
  const TOPICS = [
    { name: '기초', say: '이것만 알면 됩니다', ch: 'logistic', list: L.basic },
    { name: '비유', say: '수식 없이 이해하기', ch: 'lstm', list: L.analogy },
    { name: '통계', say: '우연인지 가리는 법', ch: 'gnb', list: L.stats },
    { name: '함정', say: '속기 쉬운 실수들', ch: 'hmm3', list: traps }
  ];

  function answer(it) {
    const box = U.el('div', 'panel answer');
    App.add(box, U.escape(it.a), 'big', 'p');
    App.add(box, it.body, 'tx');
    if (it.where) App.row(box, [App.btn('이 사이트에서 보기', { icon: 'arrow', onClick: function () { App.go(it.where); } })]);
    App.sheet(box, { title: U.escape(it.q) });
  }

  function topics(el) {
    App.head(el, '무엇이 궁금한가요?');
    const g = App.add(el, '', 'topics');
    const tile = function (ch, name, say, i) {
      const b = App.add(g, CHAR.svg(ch) + '<b>' + name + '</b><span>' + say + '</span>', 'card topic', 'button');
      b.type = 'button';
      b.addEventListener('click', function () { App.go('learn', i); });
    };
    TOPICS.forEach(function (t, i) { tile(t.ch, t.name, t.say, i + 1); });
    tile('arima', '용어 사전', GLOSS.list().length + '개 낱말', TOPICS.length + 1);
    App.row(el, [App.btn('끝내기', { icon: 'arrow', onClick: function () { App.go('end'); } })]);
  }

  function questions(t) {
    return function (el) {
      App.head(el, t.say);
      const g = App.add(el, '', 'asks');
      t.list.forEach(function (it) {
        const b = App.add(g, '<b>' + U.escape(it.q) + '</b><i class="ic">' + App.icon('arrow') + '</i>', 'card ask', 'button');
        b.type = 'button';
        b.addEventListener('click', function () { answer(it); });
      });
    };
  }

  function dictionary(el) {
    const all = GLOSS.list(), box = App.add(el, '', 'dict no-term'), inp = box.appendChild(U.el('input')), list = App.add(box, '', 'dict-list', 'dl');
    inp.type = 'text';
    inp.placeholder = '낱말 찾기 (예: 샤프, 누출, AUC)';
    inp.setAttribute('aria-label', '용어 검색');
    const fill = function () {
      const q = inp.value.trim().toLowerCase();
      const hit = all.filter(function (g) { return !q || (g[0] + ' ' + g[1]).toLowerCase().indexOf(q) >= 0; });
      list.innerHTML = hit.length ? hit.map(function (g) { return '<dt>' + U.escape(g[0]) + '</dt><dd>' + U.escape(g[1]) + '</dd>'; }).join('')
        : '<dt>찾는 낱말이 없습니다</dt><dd>다른 말로 찾아보세요.</dd>';
    };
    inp.addEventListener('input', fill);
    fill();
  }

  App.register('learn', { scenes: [{ t: '무엇이 궁금한가요', bare: true, draw: topics }]
    .concat(TOPICS.map(function (t) { return { t: t.name, back: '배우기 목록', bare: true, draw: questions(t) }; }))
    .concat([{ t: '용어 사전', back: '배우기 목록', bare: true, draw: dictionary }]) });
})(window.QL = window.QL || {});
