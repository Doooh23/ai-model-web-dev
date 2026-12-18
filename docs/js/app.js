/* ============================================================================
 *  app.js — 장면 넘기기
 *
 *  이 사이트는 스크롤하는 문서가 아니라 **넘기는 발표 무대**입니다.
 *    단계(step)  0 시작 … 7 배우기
 *    장면(scene) 단계마다 몇 장씩. 한 장면 = 한 화면 = 한 가지 이야기
 *
 *  스탠바이미(27형 1920×1080)를 교실에 세워 두고 3~5m 떨어져 보는 상황에
 *  맞췄습니다. 모든 크기는 rem 이고 뿌리 글자 크기가 화면을 따라가므로,
 *  어떤 화면에 띄워도 1920×1080 에서 본 비율 그대로 커지고 작아집니다.
 *
 *  넘기기    아래 큰 단추 · 손가락으로 밀기 · ←/→ · 발표 리모컨
 *  건너뛰기  위쪽 단계 · 숫자키 0~7        전체 화면  F
 * ==========================================================================*/
(function (root) {
  'use strict';
  const U = root.U, DATA = root.DATA, App = root.App;
  const FX = root.FX;
  const $ = U.$, $$ = U.$$;

  App.STEPS = [
    { id: 'home',     name: '시작' },
    { id: 'models',   name: '모델 도감' },
    { id: 'universe', name: '종목 선정' },
    { id: 'lab',      name: '학습 실험실' },
    { id: 'trade',    name: '모의투자' },
    { id: 'regime',   name: '국면 분석' },
    { id: 'score',    name: '종합 점수표' },
    { id: 'learn',    name: '배우기' }
  ];
  const ORDER = App.STEPS.map(function (s) { return s.id; });
  App.stepOf = function (id) {
    return App.STEPS.filter(function (s) { return s.id === id; })[0] || { id: id, name: id === 'end' ? '끝 화면' : '사용설명서' };
  };

  /* ========================================================================
   *  장면 그리기
   * ======================================================================*/
  let cleanup = null;
  let gate = null;               // 장면이 '다음' 단추를 빌려 쓰는 중이면 { label, run }
  let unwatch = null;            // 용어 밑줄 긋기를 멈추는 함수
  const scenesOf = function (id) { return App.screens[id].scenes; };

  function runCleanup() {
    const f = cleanup;
    cleanup = null;
    gate = null;
    if (unwatch) unwatch();
    unwatch = null;
    if (f) { try { f(); } catch (e) { console.error(e); } }
  }

  const HURRY = 280;             // 이보다 빨리 연달아 넘기면 움직임을 건너뜁니다(ms)
  let placedAt = -1e9;
  function place(id, i, dir) {
    const now = performance.now(), calm = dir && now - placedAt > HURRY;
    placedAt = now;
    runCleanup();
    App.closeSheet();
    $('#next').classList.remove('nudge');
    App.screen = id; App.scene = i;
    document.body.setAttribute('data-screen', id);
    const sc = scenesOf(id)[i];
    const el = U.el('section', 'scene ' + (sc.cls || ''));
    el.setAttribute('aria-label', sc.t);
    el.tabIndex = -1;
    const host = $('#screen');
    Array.from(host.children).forEach(function (old) {
      if (calm && typeof dir === 'number' && !old.classList.contains('leaving')) FX.leave(old, dir > 0 ? 1 : -1); else old.remove();
    });
    host.appendChild(el);
    FX.live = !!calm && !FX.reduce;
    try {
      cleanup = sc.draw(el) || null;
    } catch (e) {
      console.error(e);
      App.add(el, '이 장면을 그리지 못했습니다: ' + U.escape(e.message), 'lead', 'p');
    }
    if (sc.back) el.insertBefore(App.btn(sc.back, { kind: 'soft back', icon: 'arrow', onClick: function () { App.go(id, 0); } }), el.firstChild);
    unwatch = root.TIP.watch(el);
    if (calm) FX.enter(el, dir === 'up' ? 'up' : (dir > 0 ? 1 : -1));
    FX.live = false;
    el.focus({ preventScroll: true });
    controls();
    history.replaceState(null, '', '#' + id + (i ? '/' + (i + 1) : ''));
  }

  //  메뉴에 없는 화면(끝·사용설명서)은 맨 뒤로 칩니다
  const rank = function (id) { const k = ORDER.indexOf(id); return k < 0 ? ORDER.length : k; };
  App.go = function (id, i) {
    if (!App.screens[id]) return;
    const at = Math.max(0, Math.min(scenesOf(id).length - 1, i || 0));
    const dir = App.screen === null ? 'up' : (id === App.screen ? at - App.scene : rank(id) - rank(App.screen));
    place(id, at, dir);
  };
  //  지금 장면을 그 자리에서 다시 그립니다(데이터 도착, 시험 종료)
  App.refresh = function () { if (App.screen) place(App.screen, App.scene, 0); };
  //  시험이 막 끝났을 때. 같은 자리지만 결과가 새로 나온 것이라 아래에서 떠오릅니다
  App.reveal = function () { if (App.screen) place(App.screen, App.scene, 'up'); };

  //  차례로 넘기지 않는 화면. 단추는 숨겨도 키보드·밀기·발표 리모컨은 이 길을 따릅니다
  function detour(d) {
    if (App.screen === 'learn' && App.scene > 0) return { id: 'learn', i: 0 };
    if (App.screen === 'learn' && d > 0) return { id: 'end', i: 0 };
    if (App.screen === 'guide') return { id: 'end', i: 0 };
    if (App.screen === 'end') return { id: d > 0 ? 'home' : 'learn', i: 0 };
    return null;
  }
  function neighbor(d) {
    const way = detour(d);
    if (way) return way;
    const j = App.scene + d, k = ORDER.indexOf(App.screen) + d;
    if (j >= 0 && j < scenesOf(App.screen).length) return { id: App.screen, i: j };
    if (k < 0) return null;
    return { id: ORDER[k], i: d > 0 ? 0 : scenesOf(ORDER[k]).length - 1 };
  }
  const move = function (d) {
    if (d > 0 && gate) { if (gate.run) gate.run(); return; }
    const t = neighbor(d);
    if (t) place(t.id, t.i, d);
  };
  App.next = function () { move(1); };
  App.prev = function () { move(-1); };

  //  할 일이 '다음'뿐인 장면에서 아래 단추가 살짝 움직여 눈길을 끕니다
  App.nudge = function () { $('#next').classList.add('nudge'); };

  //  장면이 '다음' 단추를 빌립니다. 키보드·밀기·리모컨도 함께 따라옵니다.
  //    { label, run } 누르면 run()   { } 아직 못 넘어감(단추 숨김)   null 돌려주기
  App.gate = function (g) {
    gate = g;
    $('#next').classList.toggle('nudge', !!(g && g.run));
    nextButton();
    if (g && g.run) $('#next').focus({ preventScroll: true });
  };
  function nextButton() {
    const n = neighbor(1), bare = scenesOf(App.screen)[App.scene].bare;
    $('#next').style.visibility = bare || (gate && !gate.run) ? 'hidden' : '';
    $('#next span').textContent = gate && gate.run ? gate.label : (n.id === App.screen ? scenesOf(n.id)[n.i].t : App.stepOf(n.id).name);
  }

  //  지금 단계를 가리키는 검은 표시가 다음 단계로 미끄러집니다
  function pill() {
    const on = $('.step.on'), p = $('#pill');
    p.style.opacity = on ? 1 : 0;
    if (!on) return;
    p.style.width = on.offsetWidth + 'px';
    p.style.transform = 'translateX(' + on.offsetLeft + 'px)';
  }

  //  위·아래 조작부를 지금 장면에 맞춥니다
  function controls() {
    $$('.step').forEach(function (b) {
      const on = b.dataset.screen === App.screen;
      b.classList.toggle('on', on);
      if (on) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    });
    pill();
    const dots = $('#dots');
    if (dots.dataset.of !== App.screen) {      // 단계가 바뀔 때만 새로 만듭니다. 같은 점이어야 길이가 부드럽게 변합니다
      dots.dataset.of = App.screen;
      dots.innerHTML = '';
      scenesOf(App.screen).forEach(function (s, i) {
        const b = U.el('button', 'dot');
        b.type = 'button';
        b.setAttribute('aria-label', (i + 1) + '번째 장면: ' + s.t);
        b.addEventListener('click', function () { App.go(App.screen, i); });
        dots.appendChild(b);
      });
    }
    Array.from(dots.children).forEach(function (b, i) { b.classList.toggle('on', i === App.scene); });
    const bare = scenesOf(App.screen)[App.scene].bare;
    [$('#prev'), dots].forEach(function (x) { x.style.visibility = bare ? 'hidden' : ''; });
    $('#prev').disabled = !neighbor(-1);
    nextButton();
  }

  /* ========================================================================
   *  전체 화면 · 데이터 표시
   * ======================================================================*/
  App.fullscreen = function () {
    const d = document, el = d.documentElement;
    const p = d.fullscreenElement ? d.exitFullscreen() : (el.requestFullscreen && el.requestFullscreen());
    if (p && p.catch) p.catch(function (e) { console.warn('전체 화면으로 바꾸지 못했습니다', e); });
  };
  function setStatus() {
    const m = DATA.state.meta || {};
    $('#status').textContent = (m.synthetic ? '가상 데이터 ' : '실제 주가 ') + String(m.updated || '').slice(0, 10) + ' 갱신 · 교육용, 실제 투자 금지';
  }

  /* ========================================================================
   *  조작 — 키보드 · 손가락
   * ======================================================================*/
  //  inert 를 모르는 옛 브라우저에서도 Tab 이 창 밖으로 나가지 않게 합니다
  function keepInside(e, s) {
    const f = s.querySelectorAll('button, a[href], input, select, [tabindex="0"]');
    const edge = e.shiftKey ? f[0] : f[f.length - 1];
    if (document.activeElement !== edge && s.contains(document.activeElement)) return;
    e.preventDefault();
    (e.shiftKey ? f[f.length - 1] : f[0]).focus();
  }
  function sheetKey(e, s) {
    if (e.key === 'Escape') { App.closeSheet(); return; }
    if (e.key === 'Tab') { keepInside(e, s); return; }
    if (e.target.matches('input, select, textarea')) return;
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key], z = { '+': 1, '=': 1, '-': -1, '0': 'reset' }[e.key];
    if (s.move && step) s.move(step);
    else if (!s.move && z) App.zoom(z);
  }
  function onKey(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const s = App.sheetOpen();
    if (s) { sheetKey(e, s); return; }
    if (e.target.matches('input, select, textarea')) return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); App.next(); }
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); App.prev(); }
    else if (e.key === 'f' || e.key === 'F') App.fullscreen();
    else if (/^[0-7]$/.test(e.key)) App.go(ORDER[+e.key]);
  }

  //  장면이 손가락을 따라 움직입니다. 넘길 곳이 없으면 조금만 끌려옵니다
  function wireSwipe(st) {
    let from = null;
    const LOCK = 12, FREE = .85, STUCK = .16;
    const canMove = function (d) { return d > 0 && gate ? !!gate.run : !!neighbor(d); };
    const release = function (el) { if (el && el.isConnected && !el.classList.contains('leaving')) FX.settle(el); };
    st.addEventListener('touchstart', function (e) {
      if (from) release(from.el);
      const t = e.touches[0];
      from = e.touches.length === 1 && !e.target.closest('input, .no-swipe') ? { x: t.clientX, y: t.clientY, at: Date.now(), el: $('#screen').lastElementChild, drag: null } : null;
    }, { passive: true });
    st.addEventListener('touchmove', function (e) {
      if (!from || from.drag === false) return;
      const dx = e.touches[0].clientX - from.x, dy = e.touches[0].clientY - from.y;
      if (from.drag === null) {
        if (Math.abs(dx) < LOCK && Math.abs(dy) < LOCK) return;
        from.drag = Math.abs(dx) > Math.abs(dy) * 1.4;
        if (!from.drag) return;
      }
      from.el.style.transform = 'translateX(' + dx * (canMove(dx < 0 ? 1 : -1) ? FREE : STUCK) + 'px)';
    }, { passive: true });
    st.addEventListener('touchcancel', function () { if (from) release(from.el); from = null; }, { passive: true });
    st.addEventListener('touchend', function (e) {
      if (!from) return;
      const el = from.el;
      const dx = e.changedTouches[0].clientX - from.x, dy = e.changedTouches[0].clientY - from.y;
      const fast = Math.abs(dx) / Math.max(1, Date.now() - from.at) > .5;
      from = null;
      if (Math.abs(dx) >= Math.abs(dy) * 1.8 && Math.abs(dx) >= (fast ? 60 : 160)) move(dx < 0 ? 1 : -1);
      release(el);
    }, { passive: true });
  }

  function parseHash() {
    const m = (location.hash || '').replace('#', '').split('/');
    return { id: App.screens[m[0]] ? m[0] : 'home', i: Math.max(0, (parseInt(m[1], 10) || 1) - 1) };
  }

  function wire() {
    App.STEPS.forEach(function (s, i) {
      const b = App.add($('#rail'), '<b>' + i + '</b><span>' + s.name + '</span>', 'step', 'button');
      b.type = 'button';
      b.dataset.screen = s.id;
      b.addEventListener('click', function () { App.go(s.id); });
    });
    App.add($('#rail'), '', '', 'i').id = 'pill';
    window.addEventListener('resize', pill);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(pill);
    $$('[data-ic]').forEach(function (i) { i.innerHTML = App.icon(i.dataset.ic); });
    $('#full').addEventListener('click', App.fullscreen);
    $('#prev').addEventListener('click', App.prev);
    $('#next').addEventListener('click', App.next);
    document.addEventListener('keydown', onKey);
    wireSwipe($('#stage'));
    window.addEventListener('hashchange', function () {
      const h = parseHash();
      if (h.id !== App.screen || h.i !== App.scene) App.go(h.id, h.i);
    });
    root.TIP.start();
  }

  async function boot() {
    wire();
    try {
      await DATA.loadFast();
    } catch (e) {
      $('#boot').innerHTML = '<p><b>데이터를 불러오지 못했습니다.</b><br>' + U.escape(e.message) + '<br>인터넷 연결을 확인하고 새로고침해 주세요.</p>';
      return;
    }
    $('#boot').remove();
    setStatus();
    const h = parseHash();
    App.go(h.id, h.i);
    try {
      await DATA.loadFull();
      setStatus();
      if (scenesOf(App.screen)[App.scene].full) App.refresh();   // 전체 기간이 필요한 장면만
    } catch (e) {
      console.warn('전체 데이터 로드 실패', e);
      $('#status').textContent = '전체 기간 데이터를 읽지 못했습니다. 새로고침해 주세요.';
    }
  }

  // 인라인 <script> 없이 스스로 시작합니다(CSP 에서 script-src 'self' 만 허용하려고).
  document.addEventListener('DOMContentLoaded', boot);
})(window.QL = window.QL || {});
