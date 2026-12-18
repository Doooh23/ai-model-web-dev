/* ============================================================================
 *  stage.js — 무대 부품 (캐릭터 카드 · 시트 · 표)
 *
 *  화면 파일(screens/*.js)과 시트 파일(details/*.js)은 여기 있는 부품만
 *  조립합니다. 장면을 넘기는 엔진은 app.js 에 있습니다.
 * ==========================================================================*/
(function (root) {
  'use strict';
  const U = root.U, C = root.C, DATA = root.DATA, CHAR = root.CHAR;
  const App = { screen: null, scene: 0, screens: {} };

  App.reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  //  화면 파일이 자기 장면 목록을 등록합니다: { scenes: [{ t: 이름, draw(el), cls, full }] }
  App.register = function (id, def) { App.screens[id] = def; };
  App.icon = function (name) { return (root.ICON && root.ICON[name]) || ''; };

  /* ========================================================================
   *  장면을 짜는 부품
   * ======================================================================*/
  App.add = function (el, html, cls, tag) {
    const d = U.el(tag || 'div', cls || '');
    d.innerHTML = html;
    el.appendChild(d);
    return d;
  };
  //  표지와 끝 화면 바닥에 늘어선 캐릭터들. 누르면 모델 카드가 열립니다
  const CROWD = ['forest', 'lstm', 'garch', 'mlp', 'coin', 'transformer', 'egarch', 'hmm3', 'boosting'];
  App.crowd = function (el) {
    const box = App.add(el, '', 'crowd');
    CROWD.forEach(function (id) { box.appendChild(App.face(id, { cls: id === 'coin' ? 'star' : '' })); });
  };
  App.head = function (el, title, lead) {
    const h = U.el('header', 'head');
    h.innerHTML = '<h1>' + title + '</h1>' + (lead ? '<p class="lead">' + lead + '</p>' : '');
    el.appendChild(h);
    return h;
  };
  //  opt: { kind: 'main'|'soft'|'line', icon, onClick, href }
  App.btn = function (text, opt) {
    opt = opt || {};
    const b = U.el(opt.href ? 'a' : 'button', 'btn ' + (opt.kind || 'main'));
    if (opt.href) b.href = opt.href; else b.type = 'button';
    b.innerHTML = (opt.icon ? '<i class="ic">' + App.icon(opt.icon) + '</i>' : '') + '<span>' + text + '</span>';
    if (opt.onClick) b.addEventListener('click', opt.onClick);
    return b;
  };
  App.row = function (el, nodes, cls) {
    const r = U.el('div', 'row ' + (cls || ''));
    nodes.forEach(function (n) { if (n) r.appendChild(n); });
    el.appendChild(r);
    return r;
  };
  //  「자세히」 — 근거가 되는 표를 시트로 엽니다. make 는 누른 순간에만 불립니다.
  App.more = function (text, make) {
    return App.btn(text, { kind: 'line', icon: 'expand', onClick: function () { App.sheet(make()); } });
  };
  //  하나를 고르는 큰 단추 묶음. opts = [[값, 이름], …]
  App.seg = function (opts, cur, onPick, label) {
    const s = U.el('div', 'seg');
    s.setAttribute('role', 'group');
    if (label) s.setAttribute('aria-label', label);
    const mark = function (b, on) { b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); };
    opts.forEach(function (o) {
      const b = U.el('button', '', o[1]);
      b.type = 'button';
      mark(b, o[0] === cur);
      b.addEventListener('click', function () {
        Array.from(s.children).forEach(function (x) { mark(x, x === b); });
        onPick(o[0]);
      });
      s.appendChild(b);
    });
    return s;
  };

  App.pct = function (x, d) {          // +1.2% / −0.8%. 반올림해서 0이면 부호를 붙이지 않습니다
    const s = Math.abs(x * 100).toFixed(d);
    return (+s === 0 ? '' : (x > 0 ? '+' : '−')) + s + '%';
  };
  App.josa = function (w, a, b) {      // 받침에 따라 이/가, 을/를, 은/는
    const c = w.charCodeAt(w.length - 1);
    if (c < 0xAC00 || c > 0xD7A3) return /[013678lmnrLMNR]$/.test(w) ? a : b;
    return (c - 0xAC00) % 28 ? a : b;
  };

  App.needFullData = function (el) {
    if (DATA.state.full) return true;
    App.add(el, CHAR.svg('lstm') + '<h1>12년치 주가를<br>읽어 오는 중</h1><p class="lead">다 읽으면 저절로 열립니다.</p>', 'waiting');
    return false;
  };

  /* ========================================================================
   *  캐릭터 — 어느 화면에서든 누르면 모델 카드가 뜹니다
   * ======================================================================*/
  const SHORT = { gnb: '나이브베이즈', svm: 'SVM', mlp: '신경망', ensemble: '앙상블', knn: 'k-최근접', boosting: '부스팅',
    ridge: 'Ridge', elastic: 'ElasticNet', logistic: '로지스틱', tcn: 'CNN', transformer: 'Transformer', rw: '랜덤워크',
    arima: 'ARIMA', momentum: '모멘텀', buyhold: '바이앤홀드', coin: '동전', garch: 'GARCH', gjr: 'GJR', hmm3: 'HMM',
    kmeans3: 'k-means', iforest: 'iForest', rf_vol: 'RF-Vol', lstm_vol: 'LSTM-Vol' };
  App.short = function (id) { return SHORT[id] || root.REG.name(id); };

  App.face = function (id, opt) {
    opt = opt || {};
    const b = U.el('button', 'face' + (opt.cls ? ' ' + opt.cls : ''));
    b.type = 'button';
    b.innerHTML = CHAR.svg(id, opt.mood) + '<b>' + U.escape(App.short(id)) + '</b>';
    b.addEventListener('click', opt.onClick || function () { App.card(id, opt.list); });
    return b;
  };

  function cardHTML(k) {
    const d = root.REG.get(k);
    const bars = function (n, max) {
      let s = '';
      for (let i = 1; i <= max; i++) s += '<i class="' + (i <= n ? 'on' : '') + '"></i>';
      return s;
    };
    const li = function (a, ic, cls) {
      return a.filter(function (x) { return x !== '—'; }).map(function (x) {
        return '<li class="' + cls + '"><i class="ic">' + App.icon(ic) + '</i><span>' + U.escape(x) + '</span></li>';
      }).join('');
    };
    const fam = d.baseline ? '기준선 · 이걸 이겨야 실력' : d.family + (d.exec === 'pre' ? ' · 파이썬으로 미리 학습' : ' · 브라우저에서 바로 학습');
    return '<div class="pcard-art">' + CHAR.svg(k) + '</div><div class="pcard-tx">' +
      '<h2>' + U.escape(d.name) + '</h2><p class="pcard-fam">' + U.escape(fam) + '</p>' +
      '<p class="pcard-say">' + U.escape(d.analogy) + '</p>' +
      '<ul class="pros">' + li(d.pros, 'check', 'good') + li(d.cons, 'warn', 'bad') + '</ul>' +
      '<dl class="pcard-m"><div><dt>계산량</dt><dd>' + bars(d.cost, 5) + '</dd></div><div><dt>설명하기 쉬움</dt><dd>' +
      bars({ '상': 3, '중': 2, '하': 1 }[d.interpret] || 2, 3) + '</dd></div></dl></div>';
  }
  App.card = function (id, list) {
    const ids = list || root.REG.list({}).map(function (d) { return d.id; });
    const hit = document.activeElement, seen = hit && hit.matches('button') && hit.querySelector('.ch'), from = seen && seen.getBoundingClientRect();
    const box = U.el('div', 'pcard');
    const paint = function (k) {
      box.style.setProperty('--c', CHAR.color(k));
      box.innerHTML = cardHTML(k);
    };
    let at = Math.max(0, ids.indexOf(id));
    paint(ids[at]);
    const s = App.sheet(box, { title: '모델 카드', cls: 'card-sheet', move: ids.length < 2 ? null : function (d) {
      at = (at + d + ids.length) % ids.length; paint(ids[at]); root.FX.hop(box);
    } });
    s.style.animationName = 'none';                  // 다 열린 자리를 재고
    const art = box.querySelector('.pcard-art .ch');
    if (from && from.width) root.FX.fly(from, art); else root.FX.hop(box);
    s.style.animationName = '';
  };

  /* ========================================================================
   *  시트 — 자세한 표·카드가 뜨는 큰 판. 배율은 다음에 열어도 유지됩니다.
   *    opt = { title, cls, move: 함수(±1) }  move 가 있으면 앞뒤로 넘깁니다
   * ======================================================================*/
  const ZOOMS = [80, 90, 100, 115, 130, 150, 175, 200];
  let sheet = null, zoomIdx = 2, back = null;

  App.sheetOpen = function () { return sheet; };
  App.zoom = function (d) {
    if (d === 'reset') zoomIdx = 2;
    else zoomIdx = Math.max(0, Math.min(ZOOMS.length - 1, zoomIdx + d));
    if (!sheet) return;
    sheet.body.style.zoom = ZOOMS[zoomIdx] / 100;
    sheet.pct.textContent = ZOOMS[zoomIdx] + '%';
    setTimeout(function () { C.redrawAll(); }, 20);
  };

  function sheetBar(s, title, sub, move) {
    const bar = U.el('div', 'sheet-bar');
    bar.innerHTML = '<div class="sheet-t"><h2>' + title + '</h2>' + (sub ? '<p>' + U.escape(sub) + '</p>' : '') + '</div>';
    const tools = U.el('div', 'sheet-tools');
    const mk = function (html, label, fn, cls) {
      const b = U.el('button', cls || '');
      b.type = 'button'; b.innerHTML = html; b.setAttribute('aria-label', label);
      b.addEventListener('click', fn);
      tools.appendChild(b);
      return b;
    };
    if (move) {
      mk('<i class="ic flip">' + App.icon('arrow') + '</i>', '이전', function () { move(-1); });
      mk('<i class="ic">' + App.icon('arrow') + '</i>', '다음', function () { move(1); });
    } else {
      mk('가−', '글자 작게', function () { App.zoom(-1); });
      s.pct = U.el('output', 'pct', ZOOMS[zoomIdx] + '%');
      tools.appendChild(s.pct);
      mk('가+', '글자 크게', function () { App.zoom(1); });
    }
    s.x = mk('닫기', '닫기', App.closeSheet, 'close');
    bar.appendChild(tools);
    return bar;
  }

  App.sheet = function (node, opt) {
    opt = opt || {};
    const from = sheet && sheet.contains(document.activeElement) ? back : document.activeElement;
    App.closeSheet();
    back = from;
    const title = opt.title || node.ptitle || '';
    const s = U.el('div', 'sheet ' + (opt.cls || ''));
    s.setAttribute('role', 'dialog');
    s.setAttribute('aria-modal', 'true');
    s.setAttribute('aria-label', title.replace(/<[^>]+>/g, ''));
    s.move = opt.move || null;
    s.appendChild(sheetBar(s, title, node.psub, s.move));
    s.body = U.el('div', 'sheet-body');
    s.body.appendChild(node);
    s.appendChild(s.body);
    s.bg = U.el('div', 'sheet-bg');
    s.bg.addEventListener('click', App.closeSheet);
    document.body.appendChild(s.bg);
    document.body.appendChild(s);
    //  누른 단추 쪽에서 펼쳐집니다
    const r = from && from !== document.body && from.getBoundingClientRect(), o = r && r.width && [r.left + r.width / 2 - s.offsetLeft, r.top + r.height / 2 - s.offsetTop];
    if (o) s.style.transformOrigin = o[0] + 'px ' + o[1] + 'px';
    document.querySelector('.shell').inert = true;
    sheet = s;
    if (!s.move) App.zoom(0);
    s.x.focus({ preventScroll: true });
    if (root.TIP && !s.move) setTimeout(function () { if (s.isConnected) root.TIP.scan(s.body); }, 60);
    return s;
  };
  App.closeSheet = function () {
    if (!sheet) return;
    const s = sheet;
    sheet = null;
    document.querySelector('.shell').inert = false;
    s.bg.classList.add('out'); s.classList.add('out');
    setTimeout(function () { s.bg.remove(); s.remove(); }, App.reduce ? 0 : 180);
    if (back && back.isConnected && back.focus) back.focus({ preventScroll: true });
    back = null;
  };

  /* ========================================================================
   *  시트 안에서 쓰는 부품 (details/*.js 가 조립합니다)
   * ======================================================================*/
  App.panel = function (title, opts) {
    const p = U.el('div', 'panel');
    p.ptitle = title; p.psub = (opts && opts.sub) || '';
    p.body = p;
    return p;
  };
  App.setPreview = function (p, node) { p.insertBefore(node, p.firstChild); return node; };
  App.summary = function (p, html) {
    const d = U.el('p', 'summary');
    d.innerHTML = html;
    return App.setPreview(p, d);
  };
  App.chips = function (names) {
    const w = U.el('div', 'chips');
    names.forEach(function (n) { w.appendChild(U.el('span', 'chip', n)); });
    return w;
  };
  App.table = function (headers, rows) {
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
      const trr = U.el('tr', r.__cls || '');
      (r.cells || r).forEach(function (c, j) {
        const td = U.el('td', headers[j] && headers[j].num ? 'num' : '');
        if (c && c.nodeType) td.appendChild(c);
        else td.innerHTML = (c === null || c === undefined) ? '' : String(c);
        trr.appendChild(td);
      });
      tb.appendChild(trr);
    });
    t.appendChild(tb);
    const w = U.el('div', 'tbl-scroll');
    w.appendChild(t);
    return w;
  };
  App.chg = function (x, digits) {
    const s = U.el('span', isFinite(x) ? (x > 0 ? 'up' : (x < 0 ? 'down' : 'flat')) : 'flat');
    s.textContent = isFinite(x) ? ((x > 0 ? '+' : '') + (x * 100).toFixed(digits === undefined ? 2 : digits) + '%') : '—';
    return s;
  };
  App.tipHTML = function (term, why) {
    return '<abbr class="tip" title="' + U.escape(why) + '">' + U.escape(term) + '</abbr>';
  };
  App.formula = function (html, label) {
    const d = U.el('details', 'formula');
    d.appendChild(U.el('summary', '', label || '수식 보기'));
    const b = U.el('div', 'formula-body');
    b.innerHTML = html;
    d.appendChild(b);
    return d;
  };
  App.dir = function (good) {
    return good === 'up' ? '<span class="dir" title="높을수록 좋습니다">↑</span>'
      : '<span class="dir" title="낮을수록 좋습니다">↓</span>';
  };
  App.badge = function (text, cls) { return U.el('span', 'badge' + (cls ? ' ' + cls : ''), text); };
  App.note = function (html, kind) {
    const d = U.el('div', 'note' + (kind ? ' ' + kind : ''));
    d.innerHTML = html;
    return d;
  };
  App.checklist = function (items) {
    const ul = U.el('ul', 'checklist');
    items.forEach(function (it) {
      const k = it.ok === false ? 'ban' : (it.ok === null ? 'warn' : 'check');
      const li = U.el('li', k);
      li.innerHTML = '<i class="ic">' + App.icon(k) + '</i><span>' + it.text + '</span>';
      ul.appendChild(li);
    });
    return ul;
  };

  /* ========================================================================
   *  기준선 위아래로 서는 탑 — 시험 결과 · 최종 금액
   *
   *    items = [{ id, v, text }]   v 는 기준선과의 차이(양수면 위, 음수면 아래)
   *  돌려주는 것: update(items, 기준선 이름표). 값이 바뀌면 미끄러지듯 움직입니다.
   * ======================================================================*/
  const SPLIT_NAME = { gnb: '나이브<br>베이즈', forest: '랜덤<br>포레스트', transformer: 'Trans<br>former', elastic: 'Elastic<br>Net' };
  App.towers = function (el, items, baseLabel) {
    const dense = items.length > 10;      // 탑이 많으면 이름을 두 줄로 꺾습니다
    const box = App.add(el, '', 'towers' + (dense ? ' dense' : ''));
    const zero = App.add(box, '<span></span>', 'zero');
    const els = {};
    items.forEach(function (it) {
      const b = App.add(box, '<span class="col"></span><span class="who"></span><span class="nm">' + (dense && SPLIT_NAME[it.id] || U.escape(App.short(it.id))) + '</span>', 'tower', 'button');
      b.type = 'button';
      b.style.setProperty('--c', CHAR.color(it.id));
      b.addEventListener('click', function () { App.card(it.id, items.map(function (x) { return x.id; })); });
      els[it.id] = b;
    });
    //  기준선에서 가장 먼 값까지: [위쪽, 아래쪽]
    const reach = function (list) {
      const vs = list.map(function (x) { return x.v; });
      return [Math.max(0, Math.max.apply(null, vs)), Math.max(0, -Math.min.apply(null, vs))];
    };
    const face = function (x) { return CHAR.svg(x.id, x.v < 0 ? 'sad' : ''); };
    //  가로 화면: 기준선 위아래로 서는 탑
    function stand(list, rem) {
      const H = box.clientHeight, WHO = 10.4 * rem, NAME = (dense ? 4.4 : 3) * rem, r = reach(list), pos = r[0], neg = r[1];
      const room = Math.max(6 * rem, H - NAME - (pos ? WHO : rem) - (neg ? WHO : rem));
      const unit = room / (pos + neg || 1), base = (pos ? WHO : rem) + pos * unit;
      zero.style.cssText = 'top:' + base + 'px';
      list.forEach(function (x) {
        const t = els[x.id], h = Math.max(.4 * rem, Math.abs(x.v) * unit), up = x.v >= 0;
        t.querySelector('.col').style.cssText = 'height:' + h + 'px;top:' + (up ? base - h : base) + 'px';
        const who = t.querySelector('.who');
        who.style.cssText = 'top:' + (up ? base - h - WHO : base + h + .3 * rem) + 'px';
        who.innerHTML = up ? '<b>' + x.text + '</b>' + face(x) : face(x) + '<b>' + x.text + '</b>';
      });
    }
    //  세로 화면: 기준선 좌우로 눕는 막대. 이름은 왼쪽, 값은 오른쪽 끝
    function lie(list, rem) {
      const L = 18.5 * rem, R = 10.5 * rem, r = reach(list);
      const unit = (box.clientWidth - L - R) / (r[0] + r[1] || 1), base = L + r[1] * unit;
      zero.style.cssText = 'left:' + base + 'px';
      list.forEach(function (x) {
        const t = els[x.id], w = Math.max(.4 * rem, Math.abs(x.v) * unit);
        t.querySelector('.col').style.cssText = 'top:18%;bottom:18%;right:auto;width:' + w + 'px;left:' + (x.v >= 0 ? base : base - w) + 'px';
        const who = t.querySelector('.who');
        who.style.cssText = '';
        who.innerHTML = face(x) + '<b>' + x.text + '</b>';
      });
    }
    function update(list, label) {
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      const lying = window.innerHeight > window.innerWidth;
      box.classList.toggle('lying', lying);
      zero.firstChild.innerHTML = label;
      (lying ? lie : stand)(list, rem);
    }
    let last = [items, baseLabel];
    const onSize = function () { update(last[0], last[1]); };
    //  단추 줄이 나중에 붙으면 높이가 달라지므로 상자 크기를 지켜봅니다
    const ro = window.ResizeObserver ? new ResizeObserver(onSize) : null;
    if (ro) ro.observe(box); else window.addEventListener('resize', onSize);
    onSize();
    return {
      update: function (list, label) { last = [list, label]; onSize(); },
      stop: function () { if (ro) ro.disconnect(); else window.removeEventListener('resize', onSize); }
    };
  };

  root.App = App;
})(window.QL = window.QL || {});
