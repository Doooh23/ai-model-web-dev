/* ============================================================================
 *  end.js — 끝 화면
 *
 *  배우기의 「끝내기」를 누르면 나옵니다. 발표가 끝난 뒤 질문을 받는 동안
 *  띄워 두는 장면이라, 연구 제목과 결론 한 문장만 남깁니다.
 * ==========================================================================*/
(function (root) {
  'use strict';
  const App = root.App, FX = root.FX;

  function end(el) {
    App.head(el, '감사합니다', 'AI를 맹목적으로 믿지 말고, 한 번 더 의심하고 확인하세요');
    App.add(el, '궁금한 점을 물어보세요', 'lead sub', 'p');
    App.row(el, [
      App.btn('처음부터 다시', { icon: 'replay', onClick: function () { App.go('home'); } }),
      App.btn('사용설명서 읽기', { kind: 'line', icon: 'guide', onClick: function () { App.go('guide'); } })
    ]);
    App.crowd(el);
    FX.confetti(el);
  }

  App.register('end', { scenes: [{ t: '끝', cls: 'cover end no-term', bare: true, draw: end }] });
})(window.QL = window.QL || {});
