/* ============================================================================
 *  models.js — 1단계: 모델 도감
 *
 *  30개를 한 번에 늘어놓으면 아무도 안 봅니다. 네 팀으로 나눠 팀부터 보여
 *  주고, 캐릭터를 누르면 그 모델의 카드가 크게 뜹니다.
 * ==========================================================================*/
(function (root) {
  'use strict';
  const App = root.App, REG = root.REG, CHAR = root.CHAR;

  const TEAMS = [
    { name: '방향 예측', title: '내일 오를지 내릴지 맞히는 모델', say: '내일 오를까, 내릴까?', lead: '선형회귀 계열부터 Transformer까지, 서로 다른 10개 계열입니다',
      has: function (d) { return d.task === 'direction' && !d.baseline; }, art: ['logistic', 'forest', 'transformer'] },
    { name: '변동성 예측', title: '내일 얼마나 출렁일지 맞히는 모델', say: '내일 얼마나 출렁일까?', lead: '오르내림이 아니라 움직임의 크기를 맞힙니다',
      has: function (d) { return d.task === 'volatility' && !d.baseline; }, art: ['egarch', 'garch', 'har'] },
    { name: '국면 분석', title: '지금 어떤 장세인지 나누는 모델', say: '지금은 어떤 장세일까?', lead: '정답을 알려 주지 않아도 비슷한 날끼리 묶습니다',
      has: function (d) { return d.task === 'regime'; }, art: ['kmeans3', 'hmm3', 'iforest'] },
    { name: '기준선', title: '비교의 기준이 되는 단순한 규칙', say: '이걸 넘어야 실력', lead: '이 단순한 규칙을 못 넘으면 AI를 쓸 이유가 없습니다', more: ['기준선 7종의 역할', 'baselines'],
      has: function (d) { return d.baseline; }, art: ['alwaysup', 'coin', 'buyhold'] }
  ];
  const members = function (t) { return REG.list({}).filter(t.has).map(function (d) { return d.id; }); };

  function teams(el) {
    App.head(el, '모델 ' + REG.list({}).length + '종을 네 팀으로', '팀을 누르면 모델이 나옵니다');
    const g = App.add(el, '', 'teams');
    TEAMS.forEach(function (t, i) {
      const b = App.add(g, '<div class="team-art">' + t.art.map(function (id) { return CHAR.svg(id); }).join('') + '</div><b>' + t.name +
        '</b><span>' + t.say + '</span><strong>' + members(t).length + '종</strong>', 'card', 'button');
      b.type = 'button';
      b.addEventListener('click', function () { App.go('models', i + 1); });
    });
    App.row(el, [App.more('이 모델들을 고른 기준', function () { return root.DET.models.table(REG.list({})); })]);
  }

  function roster(t) {
    return function (el) {
      const ids = members(t);
      App.head(el, t.title, t.lead);
      const g = App.add(el, '', 'roster n' + ids.length);
      ids.forEach(function (id) { g.appendChild(App.face(id, { list: ids })); });
      if (t.more) App.row(el, [App.more(t.more[0], function () { return root.DET.models[t.more[1]](); })]);
    };
  }

  App.register('models', { scenes: [{ t: '네 팀', draw: teams }].concat(TEAMS.map(function (t) {
    return { t: t.name, back: '네 팀 보기', draw: roster(t) };
  })) });
})(window.QL = window.QL || {});
