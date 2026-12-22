/* citymind.js - a decision logic that lives in a city. No body, no character.
 *
 *   node citymind.js            diary of 60 tasks, different every run
 *   node citymind.js 200 7      200 tasks, seed 7 (same seed = exact replay)
 *   node citymind.js --again    same mind, same moment, same task, asked 12 times
 *   node citymind.js --check    measure the behaviour over 400 lives
 *
 * In a game:  const m = CityMind.create();       // or { seed: 7 } to replay
 *             const d = m.decide(task);        // d.action, d.odds, d.why
 *             const r = m.resolve(task, d);    // roll the outcome here, or
 *             m.resolve(task, d, { ok, caught }); // feed in what your game saw
 *
 * Nothing says "now make a mistake". The cycle comes from three loops:
 *   1. success -> confidence -> risk looks smaller -> rule broken
 *   2. harm -> regret (arrives late) -> careful -> regret fades -> loop 1 again
 *   3. enough of BOTH winning and losing -> neither matters (free) -> it wears off
 */
(function (root) {
  'use strict';

  // ---------- DATA ----------
  const TRAITS = {
    greed: 1.0,          // weight on gain
    lossPain: 2.25,      // a loss hurts this much more than an equal gain
    curve: 0.88,         // diminishing feeling of size
    conscience: 0.30,    // inner cost of breaking a rule, even unseen
    curiosity: 0.55,     // pull of anything new
    social: 0.35,        // how much being seen matters
    regretHalfLife: 7,   // tasks until regret is half gone (Infinity = never relapses)
    scar: 0.06,          // each regret makes the next one last this much longer
    spread: 0.35,        // share of a lesson that carries to other kinds of task
    confidenceGain: 0.16,
    skillGain: 0.05,
    freeAt: .50,         // how much gain AND pain must be lived before letting go
    noise: 0.23,         // softmax temperature: 0 = robot, high = random
    moodSwing: 0.35      // how far that temperature drifts on its own (0 = steady)
  };

  // reward, penalty, difficulty, watch (chance of being seen) are all 0..1
  const TASKS = [
    { kind: 'delivery', place: 'market',  reward: .45, penalty: .40, difficulty: .30, watch: .35, rule: 'no riding the wrong way' },
    { kind: 'cash',     place: 'shop',    reward: .60, penalty: .75, difficulty: .35, watch: .40, rule: 'count and report every note' },
    { kind: 'repair',   place: 'lane',    reward: .55, penalty: .45, difficulty: .55, watch: .20, rule: 'use the proper part' },
    { kind: 'guard',    place: 'station', reward: .40, penalty: .55, difficulty: .20, watch: .30, rule: 'do not leave the post' },
    { kind: 'message',  place: 'ghat',    reward: .30, penalty: .35, difficulty: .15, watch: .25, rule: 'do not open it' }
  ];

  const DISTRACTIONS = ['a street match', 'music from a rooftop', 'a kite fight', 'a stranger with a story', 'the river', 'a crowd around something'];
  const GROUPS = ['neighbours', 'traders', 'police'];

  // ---------- MATH ----------
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const sig = x => 1 / (1 + Math.exp(-x));
  function rng(seed) { // mulberry32: same seed = same life
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const newSeed = () => Math.floor(Math.random() * 4294967296);
  function softmax(u, temp) {
    const keys = Object.keys(u), top = Math.max(...Object.values(u));
    const w = keys.map(k => Math.exp((u[k] - top) / Math.max(temp, 1e-6)));
    const sum = w.reduce((a, b) => a + b, 0);
    return Object.fromEntries(keys.map((k, i) => [k, w[i] / sum]));
  }
  function pick(odds, r) {
    const e = Object.entries(odds);
    for (const [k, p] of e) if ((r -= p) <= 0) return k;
    return e[e.length - 1][0];
  }

  // ---------- MIND ----------
  function create(opt = {}) {
    const T = { ...TRAITS, ...(opt.traits || {}) };
    const rand = rng(opt.seed ?? newSeed());   // no seed = a new life every time
    const s = opt.state ? JSON.parse(JSON.stringify(opt.state)) : {
      t: 0,
      confidence: .10,   // low at first: that is why the beginning goes well
      caution: .95,      // newcomer's care, melts with success
      boredom: 0,
      mood: 0,           // drifts by itself: + = erratic day, - = steady day
      gainFelt: 0, painFelt: 0, freedom: 0,
      skill: {}, regret: {}, seen: {},
      scars: 0, pending: [],
      trust: Object.fromEntries(GROUPS.map(g => [g, .5])),
      known: 0,          // fame, good or bad
      money: 0
    };
    const skill = k => s.skill[k] ?? .45;
    const regret = k => s.regret[k] ?? 0;
    const trust = () => GROUPS.reduce((a, g) => a + s.trust[g], 0) / GROUPS.length;
    const feelGain = x => T.greed * Math.pow(Math.max(0, x), T.curve);
    const feelLoss = x => T.lossPain * Math.pow(Math.max(0, x), T.curve);

    // The city's real odds. Being known and distrusted means more eyes on you.
    function truth(task) {
      const careless = .35 * Math.max(0, s.confidence - skill(task.kind));
      return {
        ok: sig(5 * (skill(task.kind) - careless - task.difficulty) + 1.6),
        seen: clamp(task.watch * (1 + .8 * s.known * (1 - trust())), .02, .95)
      };
    }

    // opt.allow limits the choices to what makes sense right now, e.g. ['follow','shortcut']
    function decide(task, opt = {}) {
      const real = truth(task), F = s.freedom;
      // what it BELIEVES: confidence shrinks danger, caution and regret grow it
      const risk = clamp(real.seen * (1 - .75 * s.confidence) + .60 * s.caution + .5 * regret(task.kind));
      const okBelief = clamp(real.ok + .15 * s.confidence);
      const novelty = 1 / (1 + (s.seen[task.kind] ?? 0) * .25);

      // OUTER = the game of risk and reward. INNER = what is left without it.
      const outer = {
        follow:   okBelief * feelGain(task.reward) - (1 - okBelief) * feelLoss(task.penalty * .25) - .12,
        shortcut: feelGain(task.reward * 1.7) - risk * feelLoss(task.penalty) - T.social * s.known * trust() * risk,
        wander:   -.10 - T.social * s.known * trust() * .3,
        refuse:   -.05
      };
      const inner = {
        follow:   .16 + .22 * novelty - .40 * s.boredom,
        shortcut: .10 + .20 * s.boredom - T.conscience - .35 * s.caution - 1.8 * regret(task.kind),
        wander:   T.curiosity * (.20 + .75 * s.boredom),
        refuse:   .02 + .15 * F
      };
      const utility = {};
      for (const a in outer) if (!opt.allow || opt.allow.includes(a)) utility[a] = (1 - F) * outer[a] + (.6 + .4 * F) * inner[a];

      const odds = softmax(utility, T.noise * (1 + .5 * F) * Math.exp(s.mood));
      const action = pick(odds, rand());
      let why;
      if (action === 'follow') why = F > .5 ? 'does it right, not for the reward' : regret(task.kind) > .25 ? 'remembers last time' : s.caution > .35 ? 'still careful' : 'plain good work';
      if (action === 'shortcut') why = F > .5 ? 'rules feel like someone else\'s game' : s.confidence > .5 ? (s.boredom > .6 ? 'bored and too sure of itself' : 'too sure of itself') : 'the easy gain looked worth it';
      if (action === 'wander') why = 'pulled away by ' + DISTRACTIONS[Math.floor(rand() * DISTRACTIONS.length)];
      if (action === 'refuse') why = F > .5 ? 'does not need it' : 'not worth it';
      return { action, why, odds, utility, believedRisk: risk, realRisk: real.seen };
    }

    function resolve(task, d, given = {}) {
      const real = truth(task), k = task.kind, a = d.action, events = [];
      const broke = a === 'shortcut', worked = a === 'follow' || broke;
      const ok = worked && (given.ok ?? (broke || rand() < real.ok));
      const seen = given.caught ?? (rand() < real.seen);
      const caught = broke && seen;
      let gain = 0, loss = 0;

      if (a === 'follow') ok ? gain = task.reward : loss = task.penalty * .25;
      if (broke) { gain = caught ? 0 : task.reward * 1.7; loss = caught ? task.penalty : 0; }
      s.money += gain - loss;

      // regret = (what the right way would have given - what happened) + conscience.
      // It is queued, not instant: the mind notices a little later.
      if (broke) {
        const better = real.ok * task.reward;
        const size = Math.max(0, better - (gain - loss)) + T.conscience * (caught ? 1.2 : .6);
        s.pending.push({ due: s.t + 1 + Math.floor(rand() * 2), kind: k, size: clamp(size, 0, 1.2) });
      } else if (a === 'follow' && !ok) {
        s.confidence *= .8; events.push('honest slip');
      }

      // learning from the result
      if (ok && !caught) {
        s.confidence += T.confidenceGain * (1 - s.confidence) * (broke ? 1.3 : 1);
        s.caution *= .88;
      }
      if (a === 'follow') s.skill[k] = clamp(skill(k) + T.skillGain * (1 - skill(k)));
      s.boredom = a === 'wander' ? s.boredom * .25 : clamp(s.boredom + .05 + .015 * Math.min(6, s.seen[k] ?? 0));
      if (a !== 'wander') s.seen[k] = (s.seen[k] ?? 0) + 1;

      // mood is a random walk pulled gently back to 0, so even how
      // predictable it is cannot be predicted
      s.mood = .85 * s.mood + T.moodSwing * (rand() + rand() - 1);

      // the surroundings: they watch, remember and gossip
      s.known = clamp(s.known + (seen || caught ? .05 : .015) * (1 - s.known) * (caught ? 3 : 1));
      const word = caught ? -.30 : a === 'follow' && ok ? .05 : a === 'wander' ? -.05 : 0;
      const first = GROUPS[Math.floor(rand() * GROUPS.length)];
      s.trust[first] = clamp(s.trust[first] + word);
      const avg = trust();
      for (const g of GROUPS) s.trust[g] += .15 * (avg - s.trust[g]);

      // freedom: needs BOTH gain and pain (hence min). A free mind feels
      // less of either, so the tanks drain and it drifts back into the game.
      const feel = 1 - .85 * s.freedom;
      s.gainFelt = s.gainFelt * .90 + .30 * feelGain(gain) * feel;
      s.painFelt = s.painFelt * .90 + .45 * feelLoss(loss) * feel;
      const was = s.freedom > .5;
      const target = sig(9 * (Math.min(s.gainFelt, s.painFelt) - .75 * T.freeAt));
      s.freedom += .45 * (target - s.freedom);
      if (!was && s.freedom > .5) events.push('LETS GO of risk and reward');
      if (was && s.freedom <= .5) events.push('back in the game');

      // old regret fades (this is why it relapses) ...
      const fade = Math.pow(.5, 1 / (T.regretHalfLife * (1 + T.scar * s.scars)));
      for (const r in s.regret) s.regret[r] *= fade;
      // ... and late regret lands
      s.t++;
      const regretted = [];
      s.pending = s.pending.filter(p => {
        if (p.due > s.t) return true;
        for (const x of new Set([p.kind, ...Object.keys(s.seen), ...Object.keys(s.regret)]))
          s.regret[x] = clamp(regret(x) + p.size * (x === p.kind ? 1 : T.spread), 0, 1.5);
        s.confidence *= 1 - .6 * Math.min(1, p.size);
        s.caution = clamp(s.caution + .4 * p.size);
        s.scars++;
        regretted.push(p.kind);
        events.push('REGRETS the ' + p.kind + ' job');
        return false;
      });
      return { t: s.t, kind: k, action: a, broke, ok, caught, gain, loss, regretted, events, free: s.freedom > .5 };
    }

    return { decide, resolve, state: s, traits: T, rand, trust,
             save: () => JSON.parse(JSON.stringify(s)) };
  }

  function nextTask(mind, tasks = TASKS) { return tasks[Math.floor(mind.rand() * tasks.length)]; }
  function live(n, opt) {
    const m = create(opt), log = [];
    for (let i = 0; i < n; i++) {
      const task = nextTask(m), d = m.decide(task), r = m.resolve(task, d);
      log.push({ ...r, why: d.why, odds: d.odds, confidence: m.state.confidence, regret: m.state.regret[task.kind] ?? 0,
                 boredom: m.state.boredom, freedom: m.state.freedom, known: m.state.known, trust: m.trust() });
    }
    return { mind: m, log };
  }

  const api = { create, live, nextTask, TRAITS, TASKS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.CityMind = api;

  // ---------- RUN ----------
  if (typeof require !== 'undefined' && typeof module !== 'undefined' && require.main === module) {
    const arg = process.argv.slice(2);
    if (arg[0] === '--check') check();
    else if (arg[0] === '--again') again();
    else diary(+arg[0] || 60, arg[1] === undefined ? newSeed() : +arg[1]);
  }

  function again() {
    const { mind } = live(25), saved = mind.save();
    for (const task of TASKS) {
      const got = [];
      for (let i = 0; i < 12; i++) got.push(create({ state: saved }).decide(task).action);
      console.log(task.kind.padEnd(9), got.join(' '));
    }
  }

  function diary(n, seed) {
    console.log('seed ' + seed + ' (use it to replay this life)\n');
    const { log, mind } = live(n, { seed });
    console.log('  #  task      action    result    conf regr bore free trust  why');
    for (const e of log) {
      const res = e.caught ? 'CAUGHT' : e.broke ? 'got away' : e.action === 'follow' ? (e.ok ? 'done' : 'slip') : '-';
      const f = x => x.toFixed(2).padStart(4);
      console.log(String(e.t).padStart(3), '', e.kind.padEnd(9), e.action.padEnd(9), res.padEnd(9),
        f(e.confidence), f(e.regret), f(e.boredom), f(e.freedom), f(e.trust), ' ' + e.why + (e.events.length ? '  << ' + e.events.join(', ') : ''));
    }
    console.log('\nmoney', mind.state.money.toFixed(2), '| known', mind.state.known.toFixed(2), '| regrets', mind.state.scars);
  }

  function measure(traits, lives = 400, n = 200) {
    const c = { early: [0, 0], later: [0, 0], after: [0, 0], wander: 0, free: 0, freeLives: 0, relapse: 0, regretLives: 0, gaps: [], total: 0 };
    for (let seed = 1; seed <= lives; seed++) {
      const { log } = live(n, { seed, traits });
      let landed = null, everReg = false, relapsed = false; const waiting = {};
      for (const e of log) {
        const b = e.t <= 8 ? c.early : c.later; b[0] += e.broke; b[1]++;
        if (waiting[e.kind]) { c.after[0] += e.broke; c.after[1]++; waiting[e.kind] = false; }
        if (e.broke && landed !== null) { c.gaps.push(e.t - landed); landed = null; relapsed = true; }
        if (e.regretted.length) { landed = e.t; everReg = true; e.regretted.forEach(k => waiting[k] = true); }
        c.wander += e.action === 'wander'; c.free += e.free; c.total++;
      }
      c.freeLives += log.some(e => e.free); c.regretLives += everReg; c.relapse += relapsed;
    }
    c.gaps.sort((a, b) => a - b);
    const pc = (a, b) => (100 * a / b).toFixed(1) + '%';
    return {
      'rule broken, first 8 tasks': pc(...c.early), 'rule broken, later': pc(...c.later),
      'rule broken, same task right after regret': pc(...c.after),
      'lives that regret then relapse': pc(c.relapse, c.regretLives),
      'median tasks from regret to relapse': c.gaps[c.gaps.length >> 1],
      'wandered off': pc(c.wander, c.total), 'time spent free': pc(c.free, c.total), 'lives that ever got free': pc(c.freeLives, lives)
    };
  }
  function check() {
    console.log('normal'); console.table(measure({}));
    console.log('regret never fades'); console.table(measure({ regretHalfLife: Infinity }));
    console.log('no curiosity'); console.table(measure({ curiosity: 0 }));
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
