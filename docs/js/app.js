/* ============================================================================
 *  app.js — 화면 뼈대 (메뉴, 상태바, 화면 전환, 공통 부품)
 *
 *  화면 파일들은 여기 있는 부품(panel/stat/table/tip/…)만 조립해서 만듭니다.
 *  그래야 화면마다 생김새가 달라지지 않고, 용어 설명 같은 규칙을 한 곳에서
 *  바꿀 수 있습니다.
 * ==========================================================================*/
(function (root) {
  'use strict';
  const U = root.U, C = root.C, DATA = root.DATA;
  const $ = U.$, $$ = U.$$;

  const App = { screen: null, screens: {} };

  App.register = function (id, def) { App.screens[id] = def; };

  App.host = function () { return $('#screen'); };
  App.scrollTop = function () { window.scrollTo(0, 0); };

  /* ------------------------------------------------------------------------
   *  화면별 머리 정보 — 히어로 제목·아이콘·단계 번호
   *  제목은 일부러 '질문'이나 '한 줄 주장'으로 적었습니다. 멀리서 제목만
   *  읽어도 그 화면이 무엇을 묻는지 알 수 있게 하려는 것입니다.
   * ----------------------------------------------------------------------*/
  const META = {
    home:     { n: 0, name: '시작', icon: 'home', title: 'AI는 내일 주가를<br><em>맞힐 수 있을까?</em>' },
    models:   { n: 1, name: '모델 도감', icon: 'models', title: '<em>30개</em> 모델을<br>소개합니다' },
    universe: { n: 2, name: '종목 선정', icon: 'universe', title: '어떤 종목으로<br><em>시험</em>을 볼까?' },
    lab:      { n: 3, name: '학습 실험실', icon: 'lab', title: '똑같은 조건에서<br><em>한꺼번에</em> 학습' },
    trade:    { n: 4, name: '모의투자', icon: 'trade', title: '잘 맞히면<br><em>돈도 벌까?</em>' },
    regime:   { n: 5, name: '국면 분석', icon: 'regime', title: '시장 <em>날씨</em>가 바뀌면<br>순위도 바뀔까?' },
    score:    { n: 6, name: '종합 점수표', icon: 'score', title: '<em>기준선</em>을 넘은<br>모델이 있을까?' },
    learn:    { n: 7, name: '배우기', icon: 'learn', title: '막히면<br><em>여기서</em> 배우기' },
    guide:    { n: 0, name: '사용설명서', icon: 'guide', title: '<em>사용설명서</em>' }
  };
  App.META = META;

  App.icon = function (name) { return (root.ICON && root.ICON[name]) || ''; };

  App.go = function (id) {
    if (!App.screens[id]) return;
    if (App.closePanel) App.closePanel();   // 화면을 옮기면 팝업은 닫습니다
    App.screen = id;
    document.body.setAttribute('data-screen', id);
    // 사용설명서는 내비에 따로 없는 화면입니다. 아무 탭도 안 켜져 있으면
    // "내가 어디 있는 거지"가 되므로, 들어온 곳인 '0 시작'을 켜 둡니다.
    const navId = (id === 'guide') ? 'home' : id;
    $$('.step').forEach(function (b) { b.classList.toggle('on', b.dataset.screen === navId); });
    const host = App.host();
    host.innerHTML = '';
    App.stepHint(id);
    App.scrollTop();
    try {
      App.screens[id].render(host);
    } catch (e) {
      host.innerHTML = '<div class="panel"><div class="panel-body"><div class="note bad">' +
        '화면을 그리는 중 문제가 생겼습니다: ' + U.escape(e.message) + '</div></div></div>';
      console.error(e);
    }
    try { history.replaceState(null, '', '#' + id); } catch (e) {}
    // 화면이 바뀔 때 카드들이 아래에서 차례로 떠오릅니다
    host.classList.remove('enter');
    void host.offsetWidth;
    host.classList.add('enter');
    App.animate(host);
    setTimeout(function () { C.redrawAll(); }, 30);
  };

  /* ------------------------------------------------------------------------
   *  움직임 — 숫자 카운트업, 스크롤하면 떠오르기
   *  보이는 순간에 한 번만 움직입니다. 발표자가 스크롤을 내리면 그때
   *  숫자가 올라가서 청중의 눈이 자연스럽게 그쪽으로 갑니다.
   * ----------------------------------------------------------------------*/
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function fmtCount(v, el) {
    const dec = +(el.dataset.dec || 0);
    const s = v.toFixed(dec);
    return el.dataset.sep ? Number(s).toLocaleString('ko-KR', { minimumFractionDigits: dec, maximumFractionDigits: dec }) : s;
  }
  function runCount(el) {
    if (el.__done) return;
    el.__done = true;
    const to = parseFloat(el.dataset.to);
    if (!isFinite(to) || reduceMotion) { el.textContent = isFinite(to) ? fmtCount(to, el) : el.textContent; return; }
    const from = parseFloat(el.dataset.from || 0), dur = 1300, t0 = performance.now();
    const step = function (t) {
      const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = fmtCount(from + (to - from) * e, el);
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  let io = null;
  App.animate = function (scope) {
    const items = (scope || document).querySelectorAll('.cnt, .reveal');
    if (!('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('in'); if (el.classList.contains('cnt')) runCount(el); });
      return;
    }
    if (!io) {
      io = new IntersectionObserver(function (ents) {
        ents.forEach(function (en) {
          if (!en.isIntersecting) return;
          const el = en.target;
          if (el.classList.contains('cnt')) runCount(el);
          el.classList.add('in');
          io.unobserve(el);
        });
      }, { threshold: 0.15 });
    }
    items.forEach(function (el) { io.observe(el); });
  };

  // 셀 수 있는 숫자 하나 (카운트업)
  App.count = function (to, opt) {
    opt = opt || {};
    const s = U.el('span', 'cnt', isFinite(to) ? '0' : String(to));
    if (isFinite(to)) {
      s.dataset.to = to;
      if (opt.dec) s.dataset.dec = opt.dec;
      if (opt.sep) s.dataset.sep = '1';
      if (opt.from !== undefined) s.dataset.from = opt.from;
    }
    return s;
  };

  /* ------------------------------------------------------------------------
   *  히어로 — 화면 첫머리. 큰 질문 + 한 문장 + 움직이는 그림
   *    opt = { lead, more, actions:[{text, primary, onClick, href, icon}], title }
   * ----------------------------------------------------------------------*/
  App.hero = function (opt) {
    opt = opt || {};
    const id = opt.screen || App.screen || 'home';
    const m = META[id] || META.home;
    const h = U.el('section', 'hero');
    const tx = U.el('div', 'hero-txt');

    const tag = U.el('span', 'hero-tag');
    tag.innerHTML = '<i class="ic">' + App.icon(m.icon) + '</i>' +
      (id === 'home' || id === 'guide' ? '' : 'STEP ' + m.n + ' · ') + U.escape(m.name);
    tx.appendChild(tag);

    const t = U.el('h1', 'hero-title');
    t.innerHTML = opt.title || m.title;
    tx.appendChild(t);

    if (opt.lead) {
      const l = U.el('p', 'hero-lead');
      l.innerHTML = opt.lead;
      tx.appendChild(l);
    }
    if (opt.more) {
      const d = U.el('details', 'hero-more');
      d.innerHTML = '<summary>' + (opt.moreLabel || '왜 그런가요?') + '</summary><p>' + opt.more + '</p>';
      tx.appendChild(d);
    }
    if (opt.actions && opt.actions.length) {
      const a = U.el('div', 'hero-actions');
      opt.actions.forEach(function (it) {
        const b = U.el(it.href ? 'a' : 'button', 'btn big' + (it.primary ? ' primary go' : ''));
        b.innerHTML = U.escape(it.text) + (it.primary ? ' →' : '');
        if (it.href) b.href = it.href;
        if (it.onClick) b.addEventListener('click', it.onClick);
        a.appendChild(b);
      });
      tx.appendChild(a);
    }
    h.appendChild(tx);

    const art = U.el('div', 'hero-art');
    if (root.ART && root.ART[id]) art.innerHTML = root.ART[id]();
    h.appendChild(art);
    return h;
  };

  /* ------------------------------------------------------------------------
   *  큰 숫자 줄 — 멀리서도 읽히는 핵심 수치 서너 개
   *    items = [{ k, v(숫자 또는 글자), unit, d, icon, color, dec, sep }]
   * ----------------------------------------------------------------------*/
  App.bigstats = function (items) {
    const g = U.el('div', 'bigstats');
    items.forEach(function (it, i) {
      const c = U.el('div', 'bigstat reveal');
      c.style.setProperty('--d', (i * 0.08) + 's');
      if (it.color) c.style.setProperty('--c', it.color);
      const k = U.el('div', 'bk');
      k.innerHTML = (it.icon ? '<i class="ic">' + App.icon(it.icon) + '</i>' : '') + U.escape(it.k);
      c.appendChild(k);
      const v = U.el('div', 'bv' + (it.cls ? ' ' + it.cls : ''));
      if (typeof it.v === 'number' && isFinite(it.v)) v.appendChild(App.count(it.v, { dec: it.dec, sep: it.sep }));
      else v.appendChild(document.createTextNode(it.v === undefined || it.v === null ? '—' : String(it.v)));
      if (it.unit) { const u = U.el('small', '', it.unit); v.appendChild(u); }
      c.appendChild(v);
      if (it.d) { const d = U.el('div', 'bd'); d.innerHTML = it.d; c.appendChild(d); }
      g.appendChild(c);
    });
    return g;
  };

  // 섹션 제목 — 패널 묶음 위에 크게
  App.sect = function (title, sub) {
    const h = U.el('div', 'sect-h');
    h.innerHTML = '<h2>' + title + '</h2>' + (sub ? '<p>' + sub + '</p>' : '');
    return h;
  };

  /* ------------------------------------------------------------------------
   *  공통 부품
   * ----------------------------------------------------------------------*/
  App.panel = function (title, opts) {
    opts = opts || {};
    const p = U.el('div', 'panel' + (opts.cls ? ' ' + opts.cls : ''));
    const head = U.el('div', 'panel-head');
    const t = U.el('div', 'panel-title');
    t.innerHTML = title;
    head.appendChild(t);
    if (opts.sub) head.appendChild(U.el('div', 'panel-sub', opts.sub));
    const actions = U.el('div', 'panel-actions');
    head.appendChild(actions);
    p.appendChild(head);
    const body = U.el('div', 'panel-body' + (opts.tight ? ' tight' : ''));
    p.appendChild(body);
    p.head = head; p.body = body; p.actions = actions;

    /*  발표용 — 「자세히 보기」 하나로 통합
     *
     *  강의실에서는 한 화면에 여러 패널이 깔려 있으면 뒷자리에서 아무것도
     *  읽히지 않습니다. 그래서 본문은 접어 두고, 버튼을 누르면 그 패널만
     *  팝업으로 띄웁니다. 팝업 안에서 배율을 직접 올릴 수 있으므로 교실
     *  크기나 빔프로젝터 해상도에 맞춰 그 자리에서 맞추면 됩니다.
     *
     *    detail : 「자세히 보기」 버튼을 답니다(기본값). 이 패널의 본문은
     *             팝업에서만 보이고, 페이지에는 setPreview 로 넣은 요약만
     *             나옵니다. 그래서 누르기 전과 후의 내용이 겹치지 않습니다.
     *  패널 부품에 넣었으므로 모든 화면이 같은 방식으로 동작합니다. */
    if (opts.detail !== false && !opts.tight) {
      // 「자세히 보기」가 붙는 패널은 본문을 팝업에서만 보여 줍니다.
      // 페이지에는 요약(setPreview)만 깔려서, 누르기 전과 후에 같은 내용이
      // 두 번 나오는 일이 없습니다.
      p.classList.add('has-detail');
      App.addDetail(p);
    }
    return p;
  };

  /* ------------------------------------------------------------------------
   *  「자세히 보기」 — 팝업으로 열기
   *  제목 줄 아무 데나 눌러도 열립니다. 발표 중에는 작은 버튼을 정확히
   *  겨누기 어려우므로 누를 수 있는 면적을 넓게 둔 것입니다.
   * ----------------------------------------------------------------------*/
  App.addDetail = function (p) {
    // 버튼은 제목 줄 오른쪽이 아니라 패널 맨 아래에 가로로 깝니다. 패널에
    // 이어 붙은 띠처럼 보여서 "여기를 누르면 더 있다"가 바로 읽힙니다.
    const bar = U.el('div', 'detail-bar');
    const btn = U.el('button', 'detail-btn');
    btn.innerHTML = '자세히 보기 <i class="ic">' + App.icon('expand') + '</i>';
    btn.title = '팝업으로 크게 보기 (Esc로 닫기)';
    btn.addEventListener('click', function (ev) { ev.stopPropagation(); App.openPanel(p); });
    bar.appendChild(btn);
    p.appendChild(bar);

    p.head.classList.add('clickable');
    p.head.addEventListener('click', function (ev) {
      if (ev.target.closest('button, a, input, select, label')) return;
      App.openPanel(p);
    });
  };

  /*  접혀 있을 때도 보이는 한 줄 요약
   *  제목만 덩그러니 있으면 무엇이 들어 있는지 알 수 없습니다. 이름만이라도
   *  깔아 두면 「자세히 보기」를 누르지 않고도 대강 짐작이 갑니다. */
  App.setPreview = function (p, node) {
    if (!p.__preview) {
      p.__preview = U.el('div', 'panel-preview');
      p.insertBefore(p.__preview, p.body);
    }
    p.__preview.innerHTML = '';
    p.__preview.appendChild(node);
    return p.__preview;
  };

  //  글로 된 요약 — 패널 머리말을 그대로 옮겨 올 때 씁니다
  App.summary = function (p, html) {
    const d = U.el('div', 'summary');
    d.innerHTML = html;
    return App.setPreview(p, d);
  };

  //  이름 알약들 — 미리보기에 가장 많이 쓰는 모양
  App.chips = function (names, cls) {
    const w = U.el('div', 'chips');
    names.forEach(function (n) { w.appendChild(U.el('span', 'chip' + (cls ? ' ' + cls : ''), n)); });
    return w;
  };

  /* ------------------------------------------------------------------------
   *  런처 — 패널을 깔지 않고 버튼만 보여 주고, 누르면 팝업으로 엽니다
   *  결과가 여럿인 화면(모의투자 같은)에서 그래프와 표를 한꺼번에 펼쳐 두면
   *  강의실에서는 아무것도 읽히지 않습니다. 버튼만 깔고 하나씩 띄웁니다.
   * ----------------------------------------------------------------------*/
  App.launcher = function (items) {
    const g = U.el('div', 'launcher');
    items.forEach(function (it) {
      const b = U.el('button', 'launch');
      if (it.icon) { const ic = U.el('div', 'lic'); ic.innerHTML = App.icon(it.icon); b.appendChild(ic); }
      const t = U.el('div', 'lt'); t.innerHTML = it.title; b.appendChild(t);
      if (it.sub) { const s2 = U.el('div', 'ls'); s2.innerHTML = it.sub; b.appendChild(s2); }
      b.appendChild(U.el('div', 'lgo', '크게 열어 보기'));
      b.addEventListener('click', it.onClick);
      g.appendChild(b);
    });
    return g;
  };

  //  팝업으로만 쓸 패널은 화면에 깔지 않고 숨겨 둡니다.
  App.stash = function (host, panel) {
    panel.classList.add('is-stashed');
    host.appendChild(panel);
    return panel;
  };

  /* ------------------------------------------------------------------------
   *  팝업 + 배율
   *  배율은 한 번 맞추면 다른 패널을 열어도 그대로 유지됩니다. 발표 시작
   *  전에 교실에 맞춰 한 번만 올려 두면 되도록 한 것입니다.
   * ----------------------------------------------------------------------*/
  const ZOOMS = [80, 90, 100, 115, 130, 150, 175, 200, 250];
  let opened = null, backdrop = null, zoomIdx = 2;

  function applyZoom() {
    if (!opened) return;
    const z = ZOOMS[zoomIdx];
    opened.body.style.zoom = (z / 100);
    const lab = opened.__bar && opened.__bar.querySelector('.pct');
    if (lab) lab.textContent = z + '%';
    setTimeout(function () { C.redrawAll(); }, 20);
  }

  App.setZoomStep = function (d) {
    const next = Math.min(ZOOMS.length - 1, Math.max(0, zoomIdx + d));
    if (next === zoomIdx) return;
    zoomIdx = next; applyZoom();
  };
  App.resetZoom = function () { zoomIdx = 2; applyZoom(); };

  function toolbar(p) {
    const bar = U.el('div', 'open-bar');
    const mk = function (cls, text, title, fn) {
      const b = U.el('button', cls, text);
      if (title) b.title = title;
      b.addEventListener('click', function (ev) { ev.stopPropagation(); fn(); });
      return b;
    };
    bar.appendChild(mk('ob', '−', '작게 (키보드 -)', function () { App.setZoomStep(-1); }));
    bar.appendChild(U.el('span', 'pct', ZOOMS[zoomIdx] + '%'));
    bar.appendChild(mk('ob', '＋', '크게 (키보드 +)', function () { App.setZoomStep(1); }));
    bar.appendChild(mk('ob reset', '원래대로', '배율 100% (키보드 0)', function () { App.resetZoom(); }));
    bar.appendChild(mk('ob close', '✕ 닫기', '닫기 (Esc)', function () { App.closePanel(); }));
    return bar;
  }

  App.openPanel = function (p) {
    if (opened === p) { App.closePanel(); return; }
    if (opened) App.closePanel();

    if (!backdrop) {
      backdrop = U.el('div', 'open-backdrop');
      backdrop.addEventListener('click', function () { App.closePanel(); });
      document.body.appendChild(backdrop);
    }
    if (!p.__bar) p.__bar = toolbar(p);
    p.appendChild(p.__bar);

    backdrop.classList.add('on');
    document.body.classList.add('popup-open');
    p.classList.add('is-open');
    opened = p;
    applyZoom();
  };

  App.closePanel = function () {
    if (!opened) return;
    const p = opened;
    opened = null;
    p.classList.remove('is-open');
    p.body.style.zoom = '';
    if (p.__bar && p.__bar.parentNode) p.__bar.parentNode.removeChild(p.__bar);
    if (backdrop) backdrop.classList.remove('on');
    document.body.classList.remove('popup-open');
    setTimeout(function () { C.redrawAll(); }, 20);
  };

  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape') { App.closePanel(); return; }
    if (!opened) return;
    if (ev.target.closest && ev.target.closest('input, select, textarea')) return;
    if (ev.key === '+' || ev.key === '=') { ev.preventDefault(); App.setZoomStep(1); }
    else if (ev.key === '-' || ev.key === '_') { ev.preventDefault(); App.setZoomStep(-1); }
    else if (ev.key === '0') { ev.preventDefault(); App.resetZoom(); }
  });

  App.stat = function (label, value, detail, cls) {
    const d = U.el('div', 'stat');
    d.appendChild(U.el('div', 'k', label));
    const v = U.el('div', 'v' + (cls ? ' ' + cls : ''), value);
    d.appendChild(v);
    if (detail !== undefined) d.appendChild(U.el('div', 'd', detail));
    return d;
  };

  App.table = function (headers, rows, opts) {
    opts = opts || {};
    const t = U.el('table', 't');
    const thead = U.el('thead'), tr = U.el('tr');
    headers.forEach(function (h) {
      const th = U.el('th', h.num ? 'num' : '');
      th.scope = 'col';
      th.innerHTML = (h.label !== undefined ? h.label : h);
      if (h.width) th.style.width = h.width;
      tr.appendChild(th);
    });
    thead.appendChild(tr); t.appendChild(thead);
    const tb = U.el('tbody');
    rows.forEach(function (r) {
      const trr = U.el('tr');
      if (r.__cls) trr.className = r.__cls;
      if (r.__click) { trr.style.cursor = 'pointer'; trr.addEventListener('click', r.__click); }
      (r.cells || r).forEach(function (c, j) {
        const td = U.el('td', headers[j] && headers[j].num ? 'num' : '');
        if (c && c.nodeType) td.appendChild(c);
        else td.innerHTML = (c === null || c === undefined) ? '' : String(c);
        trr.appendChild(td);
      });
      tb.appendChild(trr);
    });
    t.appendChild(tb);
    if (opts.scroll) {
      const w = U.el('div', 'tbl-scroll');
      w.appendChild(t);
      return w;
    }
    return t;
  };

  // 등락률 표시 (색 + 부호)
  App.chg = function (x, digits) {
    const s = U.el('span', isFinite(x) ? (x > 0 ? 'up' : (x < 0 ? 'down' : 'flat')) : 'flat');
    s.textContent = isFinite(x) ? ((x > 0 ? '+' : '') + (x * 100).toFixed(digits === undefined ? 2 : digits) + '%') : '—';
    return s;
  };

  App.bar = function (frac, cls) {
    const b = U.el('div', 'bar' + (cls ? ' ' + cls : ''));
    const i = U.el('i');
    i.style.width = Math.max(0, Math.min(1, Math.abs(frac))) * 100 + '%';
    b.appendChild(i);
    return b;
  };

  /* ------------------------------------------------------------------------
   *  고3 눈높이 장치 — 다섯 가지를 부품으로 고정해 둡니다
   * ----------------------------------------------------------------------*/

  // ① 용어 툴팁: 전문 용어는 첫 등장 시 점선 밑줄 + 설명
  //    문자열 안에 넣을 때는 App.tipHTML 을 씁니다.
  App.tip = function (term, why) {
    const s = U.el('abbr', 'tip', term);
    s.title = why;
    return s;
  };
  App.tipHTML = function (term, why) {
    return '<abbr class="tip" title="' + U.escape(why) + '">' + U.escape(term) + '</abbr>';
  };

  // ② 수식 접기: 기본은 접혀 있고 "수식 보기"를 눌러야 펼쳐집니다
  App.formula = function (html, label) {
    const d = U.el('details', 'formula');
    const s = U.el('summary', '', label || '수식 보기');
    d.appendChild(s);
    const b = U.el('div', 'formula-body');
    b.innerHTML = html;
    d.appendChild(b);
    return d;
  };

  // ③ 화면 첫머리: "이 화면에서 알게 되는 것" 한 문장
  //    지금은 히어로(큰 질문 + 그림)로 그립니다. 긴 설명은 접어 둡니다.
  App.intro = function (oneLine, detail) {
    return App.hero({ lead: oneLine, more: detail });
  };

  // ④ 방향 표시: 숫자 옆에 "높을수록 좋음/낮을수록 좋음"
  App.dir = function (good) {
    if (!good) return '';
    return good === 'up'
      ? '<span class="dir up" title="높을수록 좋습니다">↑</span>'
      : '<span class="dir down" title="낮을수록 좋습니다">↓</span>';
  };

  // ⑤ 실시간/사전 학습 배지
  App.badge = function (text, cls) {
    const b = U.el('span', 'badge' + (cls ? ' ' + cls : ''), text);
    return b;
  };
  App.modelBadge = function (def) {
    const REG = root.REG;
    const b = REG.badge(def);
    return App.badge(b.text, b.cls);
  };

  // 안내 상자
  App.note = function (html, kind) {
    const d = U.el('div', 'note' + (kind ? ' ' + kind : ''));
    d.innerHTML = html;
    return d;
  };

  // 체크리스트 — 공정성 전제를 화면에 고정 노출할 때 씁니다
  App.checklist = function (items) {
    const ul = U.el('ul', 'checklist');
    items.forEach(function (it) {
      const li = U.el('li', it.ok === false ? 'no' : (it.ok === null ? 'warn' : 'yes'));
      li.innerHTML = '<span class="ck">' + (it.ok === false ? '✗' : (it.ok === null ? '!' : '✓')) + '</span>' +
        '<span class="ct">' + it.text + '</span>';
      ul.appendChild(li);
    });
    return ul;
  };

  // 아직 만들지 않은 화면 자리 — 단계별로 채워 나갑니다.
  App.todo = function (host, what) {
    host.appendChild(App.note(
      '<b>이 화면은 아직 준비 중입니다.</b><br>' + what, 'warn'));
  };

  /* ------------------------------------------------------------------------
   *  커리큘럼 안내 (5단계에서 curriculum.js 를 붙이면 자동으로 나타납니다)
   * ----------------------------------------------------------------------*/
  App.stepHint = function (screenId) {
    const box0 = $('#stephint');
    if (!box0) return;
    box0.innerHTML = '';
    const CURR = root.CURR;
    if (!CURR || screenId === 'home') return;
    const step = CURR.next();
    if (!step || step.screen !== screenId) return;

    const idx = CURR.indexOf(step.id);
    const box = U.el('div', 'panel');
    box.style.borderColor = 'var(--amber-dim)';
    const head = U.el('div', 'panel-head');
    head.style.background = 'var(--amber-dim)';
    const t = U.el('div', 'panel-title');
    t.innerHTML = 'STEP ' + (idx + 1) + ' <span class="accent">' + U.escape(step.title) + '</span>';
    head.appendChild(t);
    const actions = U.el('div', 'panel-actions');
    const doneBtn = U.el('button', 'btn sm', '완료했어요');
    doneBtn.addEventListener('click', function () {
      CURR.setDone(step.id, true);
      App.go(screenId);
    });
    actions.appendChild(doneBtn);
    head.appendChild(actions);
    box.appendChild(head);
    const body = U.el('div', 'panel-body');
    body.innerHTML = '<div class="small"><b>해 볼 것</b> · ' + step.do + '</div>' +
      '<div class="tiny" style="margin-top:5px">확인 질문 — ' + U.escape(step.check) + '</div>';
    box.appendChild(body);
    box0.appendChild(box);
  };

  /* ------------------------------------------------------------------------
   *  상태바
   * ----------------------------------------------------------------------*/
  App.setStatus = function () {
    const m = DATA.state.meta || {};
    const PRED = root.PRED;

    // 머리글 오른쪽의 작은 알약들 — 지금 보고 있는 데이터가 무엇인지
    const meta = $('#mastmeta');
    if (meta) {
      meta.innerHTML = '';
      const pill = function (txt, cls) { meta.appendChild(U.el('span', 'pill' + (cls ? ' ' + cls : ''), txt)); };
      if (m.synthetic) pill('가상 데이터', 'warn');
      else pill('실데이터', 'live');
      pill('갱신 ' + String(m.updated || '—').slice(0, 10));
      pill('종목 ' + (m.n_tickers || DATA.state.tickers.length));
      pill(DATA.state.full ? '전체 기간' : '최근 구간만');
    }

    const bar = $('#statusbar');
    bar.innerHTML = '';
    const add = function (txt, cls) { bar.appendChild(U.el('span', cls || '', txt)); };
    const sep = function () { bar.appendChild(U.el('span', 'sep', '·')); };

    add('기간 ' + (DATA.state.dates[0] || '—') + ' ~ ' + (DATA.state.dates[DATA.state.dates.length - 1] || '—'));
    sep();
    add('출처 ' + (m.source || '—'));
    sep();
    if (PRED && PRED.state.loaded) {
      add(PRED.state.ok ? '사전 학습 결과 있음' : '사전 학습 결과 없음', PRED.state.ok ? 'up' : 'amber');
      sep();
    }
    add('생존 편향 있음 (현재 지수 구성 종목만)', 'amber');
    sep();
    add('교육·연구용 · 실제 투자 판단에 사용 금지');
  };

  /* ------------------------------------------------------------------------
   *  전체 데이터가 준비됐을 때만 실험을 돌릴 수 있게 막아 주는 도우미
   * ----------------------------------------------------------------------*/
  App.needFullData = function (host) {
    if (DATA.state.full) return true;
    host.appendChild(App.note(
      '<b>전체 기간 데이터를 아직 읽는 중입니다.</b><br>' +
      '워크포워드로 다섯 겹을 나누려면 최소 10년치가 필요합니다. ' +
      '몇 초 뒤에 이 화면을 다시 열어 주세요.', 'warn'));
    return false;
  };

  /* ------------------------------------------------------------------------
   *  시작
   * ----------------------------------------------------------------------*/
  /* ------------------------------------------------------------------------
   *  글자 크기 — 보통 / 크게 / 아주 크게
   *  뿌리 글자 크기 하나만 바꾸면 rem 으로 된 화면 전체와 차트 글자가 함께
   *  커집니다. 고른 값은 이 브라우저에 기억해 둡니다(발표장에서 한 번만).
   * ----------------------------------------------------------------------*/
  App.setSize = function (sz) {
    if (['m', 'l', 'xl'].indexOf(sz) < 0) sz = 'l';
    document.documentElement.setAttribute('data-size', sz);
    $$('#fontsize button').forEach(function (b) { b.classList.toggle('on', b.dataset.size === sz); });
    try { localStorage.setItem('ql-size', sz); } catch (e) {}
    setTimeout(function () { C.redrawAll(); }, 30);
  };

  App.boot = function () {
    let sz = 'l';
    try { sz = localStorage.getItem('ql-size') || 'l'; } catch (e) {}
    App.setSize(sz);
    $$('#fontsize button').forEach(function (b) {
      b.addEventListener('click', function () { App.setSize(b.dataset.size); });
    });
    $$('.ic[data-ic]').forEach(function (i) { i.innerHTML = App.icon(i.dataset.ic); });
    // 주소 끝(#lab 등)을 바꿔도 그 화면으로 갑니다
    window.addEventListener('hashchange', function () {
      const h = (location.hash || '').replace('#', '');
      if (h && h !== App.screen && App.screens[h]) App.go(h);
    });
    const logo = $('#logo');
    if (logo) logo.addEventListener('click', function () { App.go('home'); });

    $$('.step').forEach(function (b) {
      b.addEventListener('click', function () { App.go(b.dataset.screen); });
    });
    // 숫자키 단축키. 0 = 시작하기, 1~7 = 각 화면
    document.addEventListener('keydown', function (e) {
      if (e.target.matches('input, select, textarea')) return;
      // 「자세히 보기」 팝업이 떠 있으면 숫자키는 배율 조절용이므로 화면을
      // 옮기지 않습니다. 발표 중 손이 미끄러져 다른 탭으로 튀는 것도 막습니다.
      if (document.querySelector('.panel.is-open')) return;
      const items = $$('.step');
      const n = parseInt(e.key, 10);
      if (!isNaN(n) && n >= 0 && n < items.length) App.go(items[n].dataset.screen);
    });

    // 용어 자동 설명 — 화면이 그려질 때마다 알아서 붙습니다.
    if (root.TIP) root.TIP.start();

    const boot = $('#boot');
    DATA.loadFast().then(function () {
      boot.classList.add('hidden');
      App.setStatus();
      const first = (location.hash || '').replace('#', '') || 'home';
      App.go(App.screens[first] ? first : 'home');
      // 전체 기간·매크로·사전학습 결과는 뒤에서 조용히
      DATA.loadFull().then(function () {
        App.setStatus();
        if (App.screens[App.screen] && App.screens[App.screen].onFullData) {
          App.screens[App.screen].onFullData();
        }
      }).catch(function (e) { console.warn('전체 데이터 로드 실패', e); });
    }).catch(function (e) {
      boot.innerHTML = '<div class="note bad" style="max-width:640px">' +
        '<b>데이터를 불러오지 못했습니다.</b><br>' + U.escape(e.message) +
        '<br><br>아직 데이터 파일이 만들어지지 않았을 수 있습니다. ' +
        '저장소에서 <code>시장 데이터 자동 갱신</code> 워크플로를 한 번 실행하거나, ' +
        '로컬에서 <code>python -m pipeline.fetch_market</code> 를 돌리세요.</div>';
    });
  };

  root.App = App;

  // 모든 화면 스크립트가 등록을 마친 뒤(문서 파싱이 끝난 뒤) 스스로 시작합니다.
  // index.html 에 인라인 <script> 를 두지 않기 위해서입니다 — 인라인 스크립트가
  // 없어야 CSP 에서 script-src 'self' 만 허용할 수 있습니다.
  document.addEventListener('DOMContentLoaded', function () { App.boot(); });
})(window.QL = window.QL || {});
