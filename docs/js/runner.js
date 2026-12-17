/* ============================================================================
 *  runner.js — 시험 감독
 *
 *  실험 조건과 고른 모델을 한 곳에 들고 있다가 EXP.run 을 부르고, 그 진행을
 *  "교실에서 시험 보는 캐릭터들"로 보여 줍니다. 학습 실험실·모의투자·
 *  국면 분석·종합 점수표가 모두 이 결과 하나(EXP.last)를 함께 씁니다.
 * ==========================================================================*/
(function (root) {
  'use strict';
  const U = root.U, App = root.App, FX = root.FX, REG = root.REG, EXP = root.EXP, CHAR = root.CHAR, PRED = root.PRED;

  const SEEDS = [42, 43, 44, 45, 46, 47, 48, 49, 50, 51];
  const compared = function (task) {
    return REG.list({ task: task }).filter(function (d) { return !d.baseline; }).map(function (d) { return d.id; });
  };
  const RUN = {
    cfg: { ticker: 'AAPL', folds: 5, seeds: 5, costBps: 10, threshold: 0.5 },
    //  기본값은 포스터와 같은 비교 모델 전부(방향 14 · 변동성 6)
    picked: { direction: compared('direction'), volatility: compared('volatility') }
  };
  const RESULT_WAIT = 1200;   // 끝난 교실을 잠깐 보여 준 뒤 결과로 넘어갑니다
  let job = null;          // 진행 중인 시험 { desks, cfg, jobs: [id…], done } — 도중에 설정을 바꿔도 흔들리지 않습니다
  let err = null;
  let listener = null;
  const tell = function () { if (listener) listener(); };

  RUN.can = function (id) {
    const d = REG.get(id);
    return !!(d && d.make && (d.exec !== 'pre' || PRED.has(id, RUN.cfg.ticker)));
  };
  RUN.ids = function () { return RUN.picked.direction.concat(RUN.picked.volatility).filter(RUN.can); };
  //  기준선 7종과 국면 모델 3종은 고르지 않아도 늘 함께 돌립니다.
  const ALWAYS = REG.list({}).filter(function (d) { return d.baseline || d.task === 'regime'; }).map(function (d) { return d.id; });
  const all = function () { return RUN.ids().concat(ALWAYS.filter(RUN.can)); };
  //  종목을 바꿔 쓸 수 있는 모델이 하나도 안 남으면 기본 모델을 넣습니다(과제마다 최소 하나).
  const SPARE = { direction: 'logistic', volatility: 'garch' };
  RUN.setCfg = function (patch) {
    RUN.cfg = Object.assign({}, RUN.cfg, patch);
    Object.keys(SPARE).forEach(function (task) {
      if (!RUN.picked[task].some(RUN.can)) RUN.toggle(task, SPARE[task]);
    });
  };
  RUN.toggle = function (task, id) {
    const on = RUN.picked[task].indexOf(id) >= 0;
    const next = on ? RUN.picked[task].filter(function (x) { return x !== id; }) : RUN.picked[task].concat([id]);
    RUN.picked = Object.assign({}, RUN.picked, { [task]: next });
    return !on;
  };
  RUN.fee = function (bps) { return (bps / 100).toFixed(2) + '%'; };
  RUN.busy = function () { return !!job; };

  //  지금 설정과 마지막 결과의 조건이 같은가 (다르면 다시 봐야 합니다)
  RUN.fresh = function () {
    const r = EXP.last, c = RUN.cfg, want = all();
    return !!r && r.config.ticker === c.ticker && r.config.folds === c.folds && r.config.costBps === c.costBps &&
      r.config.seeds.length === c.seeds && r.asked.length === want.length &&
      want.every(function (id) { return r.asked.indexOf(id) >= 0; });
  };

  async function start() {
    if (job) return;
    const ids = all(), cfg = RUN.cfg, seeds = SEEDS.slice(0, cfg.seeds), desks = EXP.withBaselines(ids), jobs = [];
    desks.forEach(function (id) {
      const d = REG.get(id);
      if (d && d.make) (d.stochastic ? seeds : [seeds[0]]).forEach(function () { jobs.push(id); });
    });
    job = { desks: desks, cfg: cfg, jobs: jobs, done: 0 };
    err = null;
    tell();
    try {
      await U.yield_();
      await EXP.run(ids, Object.assign({}, cfg, { seeds: seeds }), function (s) {
        job = Object.assign({}, job, { done: s.done });
        tell();
      });
    } catch (e) {
      err = e.message;
      console.error(e);
    }
    job = null;
    tell();
  }

  /* ------------------------------------------------------------------------
   *  교실 그림 — 장면에 붙입니다. 다 끝나면 onDone 을 부릅니다(있을 때만)
   * ----------------------------------------------------------------------*/
  function setDesk(d, id, frac, st) {
    d.querySelector('.bar i').style.transform = 'scaleX(' + frac + ')';
    if (d.dataset.st === st) return;
    d.dataset.st = st;
    d.className = 'desk ' + st;
    d.querySelector('.ch').outerHTML = CHAR.svg(id, st === 'done' ? 'happy' : 'flat');
    if (st === 'done' && job) FX.hop(d);
  }

  RUN.classroom = function (el, onDone) {
    const title = App.head(el, '&nbsp;').querySelector('h1');
    const ids = job ? job.desks : EXP.withBaselines(all());
    const room = App.add(el, '', 'room no-term' + (ids.length > 18 ? ' many' : ''));
    const foot = App.add(el, '', 'row');
    const desks = {};
    let timer = 0;
    ids.forEach(function (id) {
      desks[id] = App.add(room, CHAR.svg(id, 'flat') + '<b>' + U.escape(App.short(id)) + '</b><div class="bar"><i></i></div>', 'desk');
    });

    function idle() {
      const ok = RUN.fresh();
      title.textContent = err ? '실험이 멈췄습니다' : (ok ? '모두 끝났습니다!' : '모델 ' + ids.length + '종이 같은 문제를 풉니다');
      ids.forEach(function (id) { setDesk(desks[id], id, ok ? 1 : 0, ok ? 'done' : ''); });
      foot.innerHTML = '';
      if (err) App.add(foot, U.escape(err), 'lead', 'p');
      if (ok) {
        App.add(foot, '결과는 다음 장면부터 나옵니다', 'lead', 'p');
        App.nudge();
        if (onDone) timer = setTimeout(onDone, RESULT_WAIT);
      } else foot.appendChild(App.btn(err ? '다시 시작' : '학습 시작', { icon: 'play', onClick: start }));
    }
    function busy() {
      const cur = job.jobs[job.done];
      title.textContent = '학습하고 시험 보는 중 ' + Math.round(job.done / job.jobs.length * 100) + '%';
      foot.innerHTML = '<p class="lead">' + U.escape(job.cfg.ticker) + ' · 시험 구간 ' + job.cfg.folds + '개 · 조건은 모두 똑같이</p>';
      ids.forEach(function (id) {
        const mine = job.jobs.filter(function (j) { return j === id; }).length;
        const fin = job.jobs.slice(0, job.done).filter(function (j) { return j === id; }).length;
        setDesk(desks[id], id, mine ? fin / mine : 0, fin === mine ? 'done' : (id === cur ? 'now' : ''));
      });
    }
    const update = function () {
      if (job) busy();
      else if (ids.join() !== EXP.withBaselines(all()).join()) App.refresh();   // 도는 동안 모델을 바꿨으면 자리를 다시 놓습니다
      else idle();
    };
    listener = update;
    update();
    return function () { clearTimeout(timer); if (listener === update) listener = null; };
  };

  //  시험 결과가 있어야 그릴 수 있는 장면. 아직 없으면 교실이 대신 나옵니다.
  RUN.scene = function (t, draw, cls) {
    return { t: t, full: true, cls: cls, draw: function (el) {
      if (!App.needFullData(el)) return null;
      if (RUN.fresh() && !job) return draw(el, EXP.last);      // 조건을 바꿨으면 옛 결과 대신 시험부터
      return RUN.classroom(el, App.refresh);
    } };
  };

  root.RUN = RUN;
})(window.QL = window.QL || {});
