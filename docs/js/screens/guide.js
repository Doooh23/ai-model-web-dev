/* ============================================================================
 *  guide.js — 사용설명서
 *
 *  본문은 저장소의 마크다운 파일(docs/사용설명서.md) 하나뿐이고, 이 화면은 그
 *  파일을 그대로 읽어 그립니다. 혼자 볼 때 읽는 글이라 여기만 스크롤합니다.
 * ==========================================================================*/
(function (root) {
  'use strict';
  const U = root.U, App = root.App, MD = root.MD;
  const FILE = '사용설명서.md';
  let doc = null;            // { html, headings } — 한 번만 읽고 기억합니다

  async function load() {
    const r = await fetch(encodeURI(FILE), { cache: 'no-cache' });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return MD.render(await r.text());
  }

  const find = function (body, id) {
    return Array.from(body.querySelectorAll('[id]')).filter(function (x) { return x.id === id; })[0] || null;
  };
  function jump(body, id) {
    const t = find(body, id);
    if (t) body.scrollTo({ top: t.getBoundingClientRect().top - body.getBoundingClientRect().top + body.scrollTop - 16, behavior: App.reduce ? 'auto' : 'smooth' });
  }

  //  목차는 큰 제목(##)만. 제목의 부연('—' 뒤, 괄호 안)은 잘라 짧게 보여 줍니다.
  function contents(body) {
    const nav = U.el('nav', 'md-toc');
    nav.setAttribute('aria-label', '목차');
    const links = doc.headings.filter(function (h) { return h.level === 2; }).map(function (h) {
      const m = h.text.match(/^(\d+)\.\s*/), name = h.text.slice(m ? m[0].length : 0).split(/[—(]/)[0].trim();
      const a = App.add(nav, '<i class="n">' + (m ? m[1] : '·') + '</i><span>' + U.escape(name) + '</span>', '', 'a');
      a.href = '#guide';
      a.dataset.id = h.id;
      a.addEventListener('click', function (e) { e.preventDefault(); jump(body, h.id); });
      return a;
    });
    const spy = function () {
      const top = body.getBoundingClientRect().top + 40;
      let cur = links[0];
      links.forEach(function (a) { const t = find(body, a.dataset.id); if (t && t.getBoundingClientRect().top <= top) cur = a; });
      links.forEach(function (a) { a.classList.toggle('on', a === cur); });
    };
    body.addEventListener('scroll', spy, { passive: true });
    setTimeout(spy, 0);
    return nav;
  }

  function paint(el) {
    el.innerHTML = '';
    const wrap = App.add(el, '', 'md-wrap no-swipe no-term'), body = U.el('article', 'md');
    body.innerHTML = doc.html;
    body.tabIndex = 0;
    //  문서 안 링크(#제목)는 화면 주소(#guide)와 부딪치므로 가로챕니다
    body.addEventListener('click', function (e) {
      const a = e.target.closest('a'), href = a ? a.getAttribute('href') || '' : '';
      if (href.charAt(0) !== '#') return;
      e.preventDefault();
      jump(body, decodeURIComponent(href.slice(1)));
    });
    wrap.appendChild(contents(body));
    wrap.appendChild(body);
  }

  function draw(el) {
    if (doc) { paint(el); return; }
    App.add(el, '설명서를 읽어 오는 중…', 'lead', 'p');
    load().then(function (d) {
      doc = d;
      if (el.isConnected) paint(el);
    }).catch(function (e) {
      console.error(e);
      if (el.isConnected) el.innerHTML = '<h1>설명서를 불러오지 못했습니다</h1><p class="lead">' + U.escape(e.message) + '</p>';
    });
  }

  App.register('guide', { scenes: [{ t: '사용설명서', cls: 'doc', draw: draw }] });
})(window.QL = window.QL || {});
