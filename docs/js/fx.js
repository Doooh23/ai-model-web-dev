/* ============================================================================
 *  fx.js — 움직임
 *
 *  움직임은 뜻이 있을 때만 씁니다.
 *    enter    새 장면이 왔다       leave    옛 장면이 갔다
 *    hop      눌렀다는 대답        countTo  숫자가 바뀌었다
 *    flip     순위가 바뀌었다      race     시간이 흐른다(자산 경주)
 *    fly      누른 캐릭터가 카드로 커졌다
 *  「움직임 줄이기」를 켠 사람에게는 모두 결과 상태로 바로 갑니다.
 * ==========================================================================*/
(function (root) {
  'use strict';
  const reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const OUT = 'cubic-bezier(.23,1,.32,1)';
  const FX = { reduce: reduce };

  /* ------------------------------------------------------------------------
   *  장면 넘기기
   *    들어올 때  제목 → 카드 차례로. 넘긴 방향에서 조금 밀려 들어옵니다
   *    나갈 때    반대쪽으로 빠르게 흐려집니다(들어올 때의 절반 시간)
   *  카드에 data-at(ms)이 있으면 그 시각에 나옵니다(시상대·총점 공개 순서).
   * ----------------------------------------------------------------------*/
  const GROUPS = '.axes4,.sum,.podium,.skies,.teams,.roster,.flips,.hints,.stocks,.steps3,.twoq,.finals,.five,.setup,.lucks,.verdict3,.crowd,.room';
  const FIRST = 50, GAP = 45, SPAN = 320, IN = 420, GO = 170;
  FX.live = false;             // 지금 그리는 장면이 움직이며 들어오는 중인가

  //  dir: 1 오른쪽에서 · −1 왼쪽에서 · 'up' 아래에서
  FX.enter = function (scene, dir) {
    if (reduce || !scene.animate) return;
    const shift = dir === 'up' ? 'translateY(2.4rem) ' : 'translateX(' + dir * 3.6 + 'rem) ';
    const show = function (n, at) {
      const s = getComputedStyle(n), t = s.transform === 'none' ? '' : s.transform;
      n.animate([{ opacity: 0, transform: shift + t }, { opacity: s.opacity, transform: t || 'none' }],
        { duration: IN, delay: n.dataset.at ? +n.dataset.at : at, easing: OUT, fill: 'backwards' });
    };
    let at = 0, last = 0;
    Array.from(scene.children).forEach(function (n) {
      if (n.classList.contains('confetti')) return;
      const kids = n.matches(GROUPS) ? Array.from(n.children) : [n], gap = Math.min(GAP, SPAN / kids.length);
      kids.forEach(function (k, i) { show(k, at + i * gap); last = Math.max(last, k.dataset.at ? +k.dataset.at : at + i * gap); });
      at = Math.min(last + FIRST, 900);
    });
    scene.classList.add('entering');       // 밀려 들어오는 동안 스크롤 막대가 번쩍이지 않게
    setTimeout(function () { scene.classList.remove('entering'); }, last + IN);
  };
  FX.leave = function (scene, dir) {
    if (reduce || !scene.animate) { scene.remove(); return; }
    const t = getComputedStyle(scene).transform;
    scene.classList.add('leaving');
    scene.setAttribute('aria-hidden', 'true');
    scene.inert = true;
    const x = t === 'none' ? 0 : parseFloat(t.split(',')[4]) || 0;      // 손가락으로 밀던 자리에서 이어집니다
    scene.animate([{ opacity: 1, transform: 'translateX(' + x + 'px)' }, { opacity: 0, transform: 'translateX(calc(' + x + 'px - ' + dir * 3 + 'rem))' }],
      { duration: GO, easing: OUT, fill: 'forwards' });
    setTimeout(function () { scene.remove(); }, GO);
  };
  //  덜 밀었을 때 제자리로
  FX.settle = function (el) {
    const t = el.style.transform;
    el.style.transform = '';
    if (t && !reduce && el.animate) el.animate([{ transform: t }, { transform: 'none' }], { duration: 320, easing: OUT });
  };
  //  들어오는 장면에서만 0부터 셉니다. 다시 그릴 때는 값을 바로 적습니다
  FX.tally = function (el, v, fmt, at) {
    if (!FX.live || reduce) { el.textContent = fmt(v); return; }
    el.__v = 0; el.textContent = fmt(0);
    setTimeout(function () { if (el.isConnected) FX.countTo(el, v, fmt, 700); }, at || 0);
  };
  //  누른 캐릭터가 카드 속 큰 그림 자리로 날아갑니다
  FX.fly = function (from, to) {
    if (reduce || !from || !from.width || !to || !to.animate) return;
    const b = to.getBoundingClientRect();
    if (!b.width) return;
    const g = document.createElement('div');
    g.className = 'flying';
    g.setAttribute('aria-hidden', 'true');
    g.style.cssText = 'left:' + b.left + 'px;top:' + b.top + 'px;width:' + b.width + 'px;height:' + b.height + 'px';
    g.appendChild(to.cloneNode(true));
    document.body.appendChild(g);
    to.style.visibility = 'hidden';
    const k = from.width / b.width;
    g.animate([{ transform: 'translate(' + (from.left - b.left) + 'px,' + (from.top - b.top) + 'px) scale(' + k + ')' }, { transform: 'none' }],
      { duration: 380, easing: OUT });
    setTimeout(function () { to.style.visibility = ''; g.remove(); }, 380);
  };

  //  캐릭터가 콩 뜁니다
  FX.hop = function (el) {
    const s = el && el.querySelector('.ch');
    if (!s || reduce || !s.animate) return;
    s.animate([
      { transform: 'translateY(0) scale(1,1)' }, { transform: 'translateY(0) scale(1.08,.9)', offset: .18 },
      { transform: 'translateY(-16%) scale(.96,1.05)', offset: .5 }, { transform: 'translateY(0) scale(1.05,.94)', offset: .82 },
      { transform: 'translateY(0) scale(1,1)' }
    ], { duration: 520, easing: OUT });
  };

  //  숫자가 올라갑니다. 도중에 다시 불러도 지금 값에서 이어집니다.
  FX.countTo = function (el, to, fmt, dur) {
    const f = fmt || function (v) { return String(Math.round(v)); };
    const from = isFinite(el.__v) ? el.__v : 0;
    const key = {};
    el.__run = key;
    if (reduce || from === to) { el.__v = to; el.textContent = f(to); return; }
    const t0 = performance.now(), D = dur || 900;
    (function step(t) {
      if (el.__run !== key) return;
      const k = Math.max(0, Math.min(1, (t - t0) / D));
      el.__v = from + (to - from) * (1 - Math.pow(1 - k, 4));
      el.textContent = f(el.__v);
      if (k < 1) requestAnimationFrame(step);
    })(t0);
  };

  //  자리바꿈: change() 가 순서를 바꾸면, 옛 자리에서 새 자리로 미끄러집니다.
  FX.flip = function (box, change) {
    const kids = Array.from(box.children);
    const old = kids.map(function (k) { return k.getBoundingClientRect(); });
    change();
    if (reduce) return;
    kids.forEach(function (k, i) {
      if (!k.isConnected || !k.animate) return;
      if (k.__flip) k.__flip.cancel();
      const n = k.getBoundingClientRect(), dx = old[i].left - n.left, dy = old[i].top - n.top;
      if (!dx && !dy) return;
      k.__flip = k.animate([{ transform: 'translate(' + dx + 'px,' + dy + 'px)' }, { transform: 'none' }],
        { duration: 360, easing: OUT });
    });
  };

  //  색종이 — 게임을 끝냈을 때와 시상대에서만
  FX.confetti = function (host) {
    if (reduce || !host.animate) return;
    const colors = ['#ffb000', '#f0433a', '#3f6df6', '#1f9d57', '#ffffff', '#9a5cf0'];
    const box = document.createElement('div');
    box.className = 'confetti';
    box.setAttribute('aria-hidden', 'true');
    host.appendChild(box);
    for (let i = 0; i < 36; i++) {
      const p = document.createElement('i');
      p.style.background = colors[i % colors.length];
      p.style.left = (50 + (Math.random() - .5) * 30) + '%';
      box.appendChild(p);
      const dx = (Math.random() - .5) * 900, up = -180 - Math.random() * 260, spin = (Math.random() - .5) * 900;
      p.animate([
        { transform: 'translate(0,0) rotate(0)', opacity: 1 },
        { transform: 'translate(' + dx * .6 + 'px,' + up + 'px) rotate(' + spin * .5 + 'deg)', opacity: 1, offset: .35, easing: 'ease-in' },
        { transform: 'translate(' + dx + 'px,620px) rotate(' + spin + 'deg)', opacity: 0 }
      ], { duration: 1500 + Math.random() * 900, easing: 'ease-out', fill: 'both' });
    }
    setTimeout(function () { box.remove(); }, 2600);
  };

  /* ------------------------------------------------------------------------
   *  자산 경주 — 여러 선이 왼쪽에서 오른쪽으로 함께 달립니다
   *
   *    lines = [{ id, name, color, values[], dash, svg }]   값은 배수(1 = 원금)
   *    opt   = { dates[], fmt(v), onFrame(i), seconds }
   *  돌려주는 것: { play(), end(), stop() }
   * ----------------------------------------------------------------------*/
  FX.race = function (box, lines, opt) {
    const cv = document.createElement('canvas');
    box.appendChild(cv);
    const heads = lines.map(function (l) {
      const h = document.createElement('div');
      h.className = 'runner';
      h.innerHTML = l.svg + '<b></b>';
      h.style.setProperty('--c', l.color);
      box.appendChild(h);
      return h;
    });
    const n = lines[0].values.length;
    let lo = 1, hi = 1;
    lines.forEach(function (l) { l.values.forEach(function (v) { if (v < lo) lo = v; if (v > hi) hi = v; }); });
    const pad = (hi - lo) * .06;
    lo -= pad; hi += pad;
    let raf = 0, at = n - 1, W = 0, H = 0, rem = 16, dpr = 1;

    function measure() {
      W = box.clientWidth; H = box.clientHeight;
      rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = W * dpr; cv.height = H * dpr;
    }
    const X = function (i) { return rem + (W - 17 * rem) * (i / (n - 1)); };
    const Y = function (v) { return H - 3.4 * rem - (v - lo) / (hi - lo) * (H - 6.5 * rem); };

    function paint(k) {
      at = k;
      const i = Math.floor(k), f = k - i, c = cv.getContext('2d');
      const val = function (l) { return i + 1 < n ? l.values[i] + (l.values[i + 1] - l.values[i]) * f : l.values[n - 1]; };
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, W, H);
      c.strokeStyle = 'rgba(22,24,29,.35)'; c.lineWidth = .2 * rem;
      c.setLineDash([.6 * rem, .6 * rem]);
      c.beginPath(); c.moveTo(rem, Y(1)); c.lineTo(X(n - 1), Y(1)); c.stroke();
      c.setLineDash([]);
      c.fillStyle = '#16181d';
      c.font = '700 ' + (1.75 * rem) + 'px "AML Sans", sans-serif';
      c.textAlign = 'left';
      c.textAlign = 'right';
      c.fillText(opt.dates[Math.round(k)], X(n - 1), H - .7 * rem);
      c.lineJoin = 'round'; c.lineCap = 'round';
      const step = Math.max(1, Math.floor(n / 700));
      lines.forEach(function (l) {
        c.strokeStyle = l.color;
        c.lineWidth = (l.dash ? .42 : .34) * rem;
        c.setLineDash(l.dash ? [1.1 * rem, .9 * rem] : []);
        c.beginPath();
        c.moveTo(X(0), Y(l.values[0]));
        for (let j = step; j <= i; j += step) c.lineTo(X(j), Y(l.values[j]));
        c.lineTo(X(k), Y(val(l)));
        c.stroke();
      });
      c.setLineDash([]);
      c.textAlign = 'left'; c.lineWidth = .7 * rem; c.strokeStyle = '#fff';
      c.strokeText('원금', rem, Y(1) + 2.1 * rem);
      c.fillText('원금', rem, Y(1) + 2.1 * rem);
      placeHeads(k, val);
      if (opt.onFrame) opt.onFrame(k);
    }
    //  이름표끼리 겹치지 않게 위에서부터 밀어 내립니다
    function placeHeads(k, val) {
      const gap = 5.2 * rem, order = lines.map(function (l, j) { return { j: j, v: val(l), y: Y(val(l)) }; });
      order.sort(function (a, b) { return a.y - b.y; });
      const top = 2.6 * rem, bottom = H - 2.6 * rem;
      order.forEach(function (o, q) { o.y = Math.max(o.y, q ? order[q - 1].y + gap : top); });
      for (let q = order.length - 1; q >= 0; q--) {
        order[q].y = Math.min(order[q].y, q === order.length - 1 ? bottom : order[q + 1].y - gap);
      }
      order.forEach(function (o) {
        heads[o.j].style.transform = 'translate(' + (X(k) + .6 * rem) + 'px,' + o.y + 'px) translateY(-50%)';
        heads[o.j].lastChild.textContent = opt.fmt(o.v);
      });
    }
    const api = {
      end: function () { cancelAnimationFrame(raf); measure(); paint(n - 1); },
      stop: function () { cancelAnimationFrame(raf); window.removeEventListener('resize', onSize); },
      play: function () {
        cancelAnimationFrame(raf);
        if (reduce) { api.end(); if (opt.onEnd) opt.onEnd(); return; }
        measure();
        const t0 = performance.now(), D = (opt.seconds || 9) * 1000;
        (function tick(t) {
          const k = Math.max(0, Math.min(1, (t - t0) / D));
          paint(k * (n - 1));
          if (k < 1) raf = requestAnimationFrame(tick); else if (opt.onEnd) opt.onEnd();
        })(t0);
      }
    };
    function onSize() { measure(); paint(at); }
    window.addEventListener('resize', onSize);
    return api;
  };

  root.FX = FX;
})(window.QL = window.QL || {});
