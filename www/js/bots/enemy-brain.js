/**
 * battle-royale enemy brain. Logic only: no graphics, no engine, no dependencies.
 *
 * LOOP     sense -> remember -> score every option -> commit to the best -> output a command
 * GOAL     be the last one alive. Kills are a tool, not the goal.
 * FAIRNESS the brain only uses what it saw, heard, or got hit by. No wallhacks.
 *
 * ---------------------------------------------------------------- HOW TO USE
 *   const bot = new EnemyBrain({ id: 'bot7', difficulty: 'hard' });
 *   every frame:       const cmd = bot.update(dt, me, world);   // then apply cmd to your character
 *   on a sound:        bot.hear({ id, pos, kind: 'shot' | 'step' });   // only if within earshot
 *   on being hit:      bot.hurt({ fromId, fromPos, amount });
 *   on landing a hit:  bot.dealt({ id, amount });
 *   on any death:      bot.died(id);
 *
 * me / actor = { id, team?, pos:{x,y,z}, vel:{x,z}, yaw, stance:'stand'|'crouch'|'prone',
 *                hp, maxHp, ammo, mag, reserve, meds, busy (reloading/healing), firing, camo }
 *              ammo..busy are only read on `me`. Set camo each frame with camoLevel().
 * yaw        = Math.atan2(dx, dz): 0 looks along +z.
 *
 * world = {
 *   time,                      seconds
 *   aliveCount,                including me
 *   actors,                    living characters
 *   zone: { x, z, radius, next:{x,z,radius}, shrinkStartsIn, shrinkDuration },
 *   canSee(posA, heightA, posB, heightB) -> bool     raycast against solid geometry
 *   coverNear(pos, r)  -> [{ x, z, radius }]         rocks, trees, walls
 *   concealmentAt(pos) -> 0..1                       0 bare ground, 1 tall grass
 *   lootNear(pos, r)   -> [{ id, pos, kind:'ammo'|'med' }]
 * }
 *
 * cmd = { moveTo|null, pace:'walk'|'run', stance, yaw, pitch, fire,
 *         action: null|'reload'|'heal'|'loot', lootId, camouflage, state }
 * Your game does pathfinding to moveTo, bullets, and animation.
 */

// ------------------------------------------------------------------ tuning

export const BODY = {
  //        speed m/s         how visible   half-size m    eye height  aim spread
  stand: { run: 6.0, walk: 3.0, seen: 1.0, w: 0.28, h: 0.9, eye: 1.6, spread: 1.0 },
  crouch: { run: 2.6, walk: 1.8, seen: 0.6, w: 0.3, h: 0.55, eye: 1.0, spread: 0.75 },
  prone: { run: 0.9, walk: 0.7, seen: 0.28, w: 0.35, h: 0.25, eye: 0.4, spread: 0.5 },
};

export const DIFFICULTY = {
  //        reaction s     aim error rad   spotting     decision noise  memory s
  easy: { react: 0.6, aimErr: 0.022, sight: 0.7, noise: 0.2, memory: 6 },
  medium: { react: 0.4, aimErr: 0.014, sight: 0.9, noise: 0.1, memory: 12 },
  hard: { react: 0.26, aimErr: 0.009, sight: 1.0, noise: 0.04, memory: 20 },
  pro: { react: 0.18, aimErr: 0.006, sight: 1.2, noise: 0.01, memory: 30 },
};

const VIEW_RANGE = 250;
const THINK_EVERY = 0.25; // decisions per second = 4; aiming still runs every frame
const LOOK_EVERY = 0.2;

// ------------------------------------------------------------------ helpers

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const yawTo = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const polar = (p, yaw, d) => ({ x: p.x + Math.sin(yaw) * d, y: p.y || 0, z: p.z + Math.cos(yaw) * d });
const speedOf = (a) => Math.hypot(a.vel.x, a.vel.z);

/**
 * How camouflaged a character is, 0..0.95. Call for EVERY character, human players included.
 * dugIn: 0..1, grows over ~4 s while prone, still and camouflaging; resets on moving.
 */
export function camoLevel(stance, concealment, dugIn = 0) {
  const grass = { stand: 0.15, crouch: 0.5, prone: 0.8 }[stance] * concealment;
  const dug = stance === 'prone' ? dugIn * (0.15 + 0.25 * concealment) : 0;
  return clamp(grass + dug, 0, 0.95);
}

/** Spotting speed, per second. Below 0.05 the target is effectively invisible. */
export function spotRate(observer, target, d = dist(observer.pos, target.pos)) {
  const off = Math.abs(wrap(yawTo(observer.pos, target.pos) - observer.yaw));
  const fov = off < 1.05 ? 1 : off < 1.75 ? 0.3 : 0;
  let seen = BODY[target.stance].seen * (1 - (target.camo || 0));
  seen *= 1 + clamp(speedOf(target) / 6) * 0.8;
  if (target.firing) seen = Math.max(seen, 0.5) * 2; // muzzle flash gives you away
  return fov * seen * Math.pow(60 / Math.max(d, 5), 1.5);
}

// ------------------------------------------------------------------ the brain

export class EnemyBrain {
  constructor({ id, difficulty = 'hard', random = Math.random, bulletSpeed = 700 } = {}) {
    this.id = id;
    this.skill = typeof difficulty === 'string' ? DIFFICULTY[difficulty] : difficulty;
    this.random = random;
    this.bulletSpeed = bulletSpeed;
    this.contacts = new Map(); // everything I know about other people
    this.state = 'ambush';
    this.stateSince = 0;
    this.time = 0;
    this.lookAt = -1;
    this.thinkAt = -1;
    this.lastHurt = -99;
    this.spot = null; // the hiding place I picked
    this.peek = null; // the cover I am fighting from
    this.flankSide = random() < 0.5 ? 1 : -1;
    this.aim = { id: null, settle: 4, nx: 0, ny: 0, burst: 0, rest: 0 };
    this.scanYaw = random() * 6.28;
  }

  update(dt, me, world) {
    this.time = world.time;
    if (this.time >= this.lookAt) {
      this.look(me, world);
      this.lookAt = this.time + LOOK_EVERY;
    }
    if (this.time >= this.thinkAt) {
      this.think(me, world);
      this.thinkAt = this.time + THINK_EVERY;
    }
    const cmd = {
      moveTo: null,
      pace: 'walk',
      stance: 'crouch',
      yaw: me.yaw,
      pitch: 0,
      fire: false,
      action: null,
      lootId: null,
      camouflage: false,
      state: this.state,
    };
    this[`do_${this.state}`](cmd, me, world);
    this.aimAndShoot(dt, cmd, me, world);
    return cmd;
  }

  // ---------------------------------------------------------------- 1. senses and memory

  contact(id, pos) {
    let c = this.contacts.get(id);
    if (!c) {
      c = {
        id,
        pos: { ...pos },
        vel: { x: 0, z: 0 },
        stance: 'stand',
        yaw: 0,
        meter: 0,
        sure: 0,
        visible: false,
        seenSince: 0,
        lastSeen: -99,
        lastInfo: -99,
        lastShot: -99,
        hitMe: -99,
        dealt: 0,
      };
      this.contacts.set(id, c);
    }
    return c;
  }

  look(me, world) {
    const here = new Set();
    for (const a of world.actors) {
      if (a.id === this.id || (a.team != null && a.team === me.team)) continue;
      const d = dist(me.pos, a.pos);
      if (d > VIEW_RANGE) continue;
      const known = this.contacts.get(a.id);
      // Once I am looking at someone, keeping track of them is much easier than finding them.
      const rate = spotRate(me, a, d) * this.skill.sight * (known?.visible ? 4 : 1);
      if (rate < 0.05) continue;
      if (!world.canSee(me.pos, BODY[me.stance].eye, a.pos, BODY[a.stance].h)) continue;
      const c = known || this.contact(a.id, a.pos);
      here.add(a.id);
      c.meter = Math.min(1, c.meter + rate * LOOK_EVERY);
      if (c.meter < 1) continue;
      if (!c.visible) c.seenSince = this.time;
      Object.assign(c, {
        visible: true,
        pos: { ...a.pos },
        vel: { ...a.vel },
        stance: a.stance,
        yaw: a.yaw,
        sure: 1,
        lastSeen: this.time,
        lastInfo: this.time,
      });
      if (a.firing) c.lastShot = this.time;
    }
    for (const c of this.contacts.values()) {
      if (here.has(c.id)) continue;
      c.visible = false;
      c.meter = Math.max(0, c.meter - LOOK_EVERY * 0.5);
      c.sure = clamp(1 - (this.time - c.lastInfo) / this.skill.memory);
      if (c.sure === 0 && c.meter === 0 && c.dealt === 0) this.contacts.delete(c.id);
    }
  }

  /** Sounds give a rough position, never an exact one. */
  hear({ id, pos, kind }) {
    if (id === this.id || !this.me) return;
    const c = this.contact(id, pos);
    if (kind === 'shot') c.lastShot = this.time;
    if (c.visible || this.time - c.lastInfo < 1) return;
    const blur = dist(this.me.pos, pos) * 0.12;
    c.pos = {
      x: pos.x + (this.random() - 0.5) * 2 * blur,
      y: pos.y || 0,
      z: pos.z + (this.random() - 0.5) * 2 * blur,
    };
    c.vel = { x: 0, z: 0 };
    c.lastInfo = this.time;
    c.sure = Math.max(c.sure, 0.6);
  }

  hurt({ fromId, fromPos }) {
    this.lastHurt = this.time;
    this.thinkAt = -1; // rethink right now
    const c = this.contact(fromId, fromPos);
    c.hitMe = c.lastShot = this.time;
    if (!c.visible) {
      const blur = this.me ? dist(this.me.pos, fromPos) * 0.08 : 5;
      c.pos = {
        x: fromPos.x + (this.random() - 0.5) * 2 * blur,
        y: fromPos.y || 0,
        z: fromPos.z + (this.random() - 0.5) * 2 * blur,
      };
      c.lastInfo = this.time;
      c.sure = 1;
    }
  }

  dealt({ id, amount }) {
    const c = this.contacts.get(id);
    if (c) c.dealt += amount;
  }
  died(id) {
    this.contacts.delete(id);
  }

  // ---------------------------------------------------------------- 2. judgement

  /** Where the target probably is now. */
  guess(c) {
    const t = Math.min(this.time - c.lastInfo, 1.5);
    return { x: c.pos.x + c.vel.x * t, y: c.pos.y || 0, z: c.pos.z + c.vel.z * t };
  }

  /** Does this enemy know about me? Judged from where they face and whether they hit me. */
  awareOfMe(c, me) {
    if (this.time - c.hitMe < 5) return true;
    return c.visible && Math.abs(wrap(yawTo(c.pos, me.pos) - c.yaw)) < 0.2 && this.time - c.lastShot < 1.5;
  }

  hitChance(c, me, settle = 1) {
    const d = Math.max(dist(me.pos, c.pos), 1),
      b = BODY[c.stance];
    const err = this.skill.aimErr * settle * BODY[me.stance].spread * (1 + speedOf(me) / 4 + speedOf(c) / 12);
    return clamp((b.w / d / err) * 0.8) * clamp((b.h / d / err) * 0.8);
  }

  /** Estimated chance that I win a duel, 0..1. */
  odds(c, me) {
    const theirHp = Math.max(15, 100 - c.dealt);
    let mine = me.hp * (0.15 + this.hitChance(c, me));
    let theirs = theirHp * (0.15 + clamp(18 / Math.max(dist(me.pos, c.pos), 1)) * BODY[me.stance].seen);
    if (!this.awareOfMe(c, me)) mine *= 2; // surprise is the strongest weapon
    if (this.peek) mine *= 1.4;
    if (me.ammo < 8) mine *= 0.4;
    for (const o of this.contacts.values()) if (o !== c && this.awareOfMe(o, me)) theirs *= 1.5;
    return mine / (mine + theirs);
  }

  pickTarget(me) {
    let best = null,
      top = 0;
    for (const c of this.contacts.values()) {
      const age = this.time - c.lastSeen;
      if (age > 4) continue;
      const d = dist(me.pos, c.pos);
      let s = 0.3 + this.hitChance(c, me) + c.dealt / 120 + clamp(1 - d / 60) * 0.6;
      if (this.awareOfMe(c, me)) s += 0.7; // whoever is shooting me comes first
      if (!c.visible) s *= 0.5;
      if (c.id === this.aim.id) s *= 1.25; // do not flip-flop between targets
      if (s > top) {
        top = s;
        best = c;
      }
    }
    return best;
  }

  /** 0 = fine, 1 = already late. Accounts for the run ahead. */
  zoneUrgency(me, world) {
    const z = world.zone,
      n = z.next || z;
    if (dist(me.pos, z) > z.radius - 3) return 1;
    const outside = dist(me.pos, n) - n.radius * 0.9;
    if (outside <= 0) return 0;
    const slack = z.shrinkStartsIn + z.shrinkDuration * 0.4 - (outside / BODY.stand.run) * 1.4;
    return slack < 0 ? 0.95 : clamp(0.9 - slack / 60, 0.2, 0.9);
  }

  think(me, world) {
    this.me = me;
    const now = this.time,
      hpFrac = me.hp / me.maxHp;
    const t = (this.target = this.pickTarget(me));
    const underFire = now - this.lastHurt < 2.5;
    const p = t ? this.odds(t, me) : 0;
    const close = t ? dist(me.pos, t.pos) < 25 : false;
    const known = [...this.contacts.values()].filter((c) => c.sure > 0.15);
    const nearest = known.reduce((m, c) => Math.min(m, dist(me.pos, c.pos)), 999);
    const brawlers = known.filter((c) => now - c.lastShot < 4 && !this.awareOfMe(c, me));
    const endgame = world.aliveCount <= 3;
    const zone = this.zoneUrgency(me, world);
    const loot = this.bestLoot(me, world);

    const score = {
      ambush: 0.3, // default: be unseen, be patient
      zone: zone,
      engage: 0,
      retreat: 0,
      heal: 0,
      reload: 0,
      loot: 0,
      hunt: 0,
    };

    if (t && (me.ammo > 0 || me.reserve > 0)) {
      score.engage = t.visible ? 0.25 + p * 0.75 : 0.15 + p * 0.5;
      if (this.awareOfMe(t, me) && close) score.engage += 0.25; // too close to run
      // Two others are fighting and nobody has noticed me: let them weaken each other first.
      if (brawlers.length >= 2 && !underFire && t.dealt === 0 && !close) score.engage *= 0.6;
    }
    if (underFire && this.peek === null) score.retreat = clamp(1.05 - p) * (close ? 0.7 : 1);
    if (underFire && hpFrac < 0.4) score.retreat = Math.max(score.retreat, 0.8 - p * 0.3);

    const safe = !underFire && !(t && t.visible) && nearest > 15;
    if (me.meds > 0 && hpFrac < 0.75 && safe) score.heal = 0.45 + (1 - hpFrac) * 0.5;
    if (me.reserve > 0 && me.ammo < me.mag) {
      if (me.ammo === 0) score.reload = 0.97;
      else if (safe) score.reload = 0.35 + (1 - me.ammo / me.mag) * 0.4;
    }
    if (loot && safe && zone < 0.6) score.loot = loot.need * clamp(1 - loot.d / 80);

    // Hunt only the weak or distracted, or when the end is near and I am healthy.
    this.prey = null;
    if (!t && hpFrac > 0.7 && me.ammo + me.reserve > 20) {
      for (const c of known) {
        const d = dist(me.pos, c.pos);
        const s =
          (0.1 + c.dealt / 150 + (now - c.lastShot < 6 ? 0.12 : 0) + (endgame ? 0.12 : 0)) * c.sure +
          0.15 * clamp(1 - d / 80);
        if (d < 120 && s > score.hunt) {
          score.hunt = s;
          this.prey = c;
        }
      }
    }

    // Commit: the current plan gets a bonus, so the bot does not dither.
    if (score[this.state] > 0) score[this.state] += 0.08;
    let best = 'ambush';
    for (const k in score) {
      score[k] += (this.random() - 0.5) * this.skill.noise;
      if (score[k] > score[best]) best = k;
    }
    this.scores = score; // handy for a debug overlay
    if (best !== this.state) {
      this.state = best;
      this.stateSince = now;
      if (best !== 'ambush' && best !== 'zone') this.spot = null;
      if (best !== 'engage' && best !== 'reload') this.peek = null;
    }
    this.loot = loot;
  }

  bestLoot(me, world) {
    const need = { ammo: clamp(1 - me.reserve / 90) * 0.9, med: clamp(1 - me.meds / 3) * 0.75 };
    let best = null;
    for (const l of world.lootNear(me.pos, 80)) {
      if (dist(l.pos, world.zone) > world.zone.radius - 5) continue;
      const d = dist(me.pos, l.pos),
        v = (need[l.kind] || 0) * (1 - d / 100);
      if (v > 0.1 && (!best || v > best.v)) best = { id: l.id, pos: l.pos, d, v, need: need[l.kind] };
    }
    return best;
  }

  // ---------------------------------------------------------------- 3. positions

  /** Best place to disappear: grass, a rock between me and them, inside the NEXT circle, away from people. */
  findHidingSpot(me, world) {
    const z = world.zone,
      n = z.next || z;
    const threats = [...this.contacts.values()].filter((c) => c.sure > 0.15);
    const options = [{ ...me.pos }];
    for (let i = 0; i < 24; i++) options.push(polar(me.pos, this.random() * 6.28, 5 + this.random() * 60));
    for (let i = 0; i < 10; i++)
      options.push(polar(n, this.random() * 6.28, n.radius * Math.sqrt(this.random()) * 0.85));
    for (const c of world.coverNear(me.pos, 50).slice(0, 12)) {
      const from = threats[0] ? threats[0].pos : n;
      options.push(polar(c, yawTo(from, c), c.radius + 0.8));
    }
    let best = null,
      top = -1e9;
    for (const p of options) {
      const travel = dist(me.pos, p);
      let s = world.concealmentAt(p) * 1.2 - travel / 30;
      s -= clamp((dist(p, n) - n.radius * 0.85) / 40, 0, 3) * 2; // must already be in the next circle
      if (world.coverNear(p, 4).length) s += 0.5;
      for (const t of threats) {
        s -= clamp(1 - dist(p, t.pos) / 50) * 0.8 * t.sure;
        if (!world.canSee(t.pos, 1.6, p, 0.3)) s += 0.3 * t.sure;
      }
      if (s > top) {
        top = s;
        best = p;
      }
    }
    return best;
  }

  /** The far side of the nearest solid object, seen from the threat. */
  findCover(me, threat, world, r = 30) {
    let best = null,
      top = -1e9;
    for (const c of world.coverNear(me.pos, r)) {
      const away = yawTo(threat, c);
      const hide = polar(c, away, c.radius + 0.7);
      if (dist(hide, world.zone) > world.zone.radius - 2) continue;
      const s = -dist(me.pos, hide) - clamp(15 - dist(hide, threat), 0, 15) * 2;
      if (s > top) {
        top = s;
        best = { hide, away, radius: c.radius };
      }
    }
    return best;
  }

  go(cmd, me, to, pace, stance) {
    if (dist(me.pos, to) < 1) return true;
    cmd.moveTo = to;
    cmd.pace = pace;
    cmd.stance = stance;
    cmd.yaw = yawTo(me.pos, to);
    return false;
  }

  /** Watch the likeliest danger, otherwise sweep slowly. */
  watch(cmd, me) {
    let c = null;
    for (const k of this.contacts.values()) if (k.sure > 0.1 && (!c || k.sure > c.sure)) c = k;
    if (c && this.time % 6 < 4) cmd.yaw = yawTo(me.pos, c.pos);
    else cmd.yaw = this.scanYaw = wrap(this.scanYaw + 0.02);
  }

  // ---------------------------------------------------------------- 4. behaviours

  /** Lie down, cover up, wait. Shots are only taken when they are good (see aimAndShoot). */
  do_ambush(cmd, me, world) {
    if (!this.spot || this.time - this.spotAt > 25) {
      this.spot = this.findHidingSpot(me, world);
      this.spotAt = this.time;
    }
    const d = dist(me.pos, this.spot);
    if (!this.go(cmd, me, this.spot, d > 12 ? 'run' : 'walk', d > 12 ? 'stand' : 'crouch')) return;
    cmd.stance = 'prone';
    cmd.camouflage = true;
    this.watch(cmd, me);
  }

  /** Move before the circle forces it, to a hiding place already chosen inside the next one. */
  do_zone(cmd, me, world) {
    const n = world.zone.next || world.zone;
    if (!this.spot || dist(this.spot, n) > n.radius * 0.9) {
      this.spot = this.findHidingSpot(me, world);
      this.spotAt = this.time;
    }
    let to = this.spot;
    if (dist(to, n) > n.radius * 0.9) to = polar(n, yawTo(n, me.pos), n.radius * 0.75);
    this.go(cmd, me, to, 'run', 'stand');
  }

  do_engage(cmd, me, world) {
    const t = this.target;
    if (!t) return this.do_ambush(cmd, me, world);
    const at = this.guess(t),
      d = dist(me.pos, at);
    cmd.yaw = yawTo(me.pos, at);

    // They have not noticed me: stop, get low, take the clean shot.
    if (!this.awareOfMe(t, me)) {
      if (t.visible) {
        cmd.stance = this.lowestStance(me, t, world);
        cmd.camouflage = cmd.stance === 'prone';
        return;
      }
      return this.do_flank(cmd, me, t);
    }
    // They know: fight from cover, showing myself only to shoot.
    if (!this.peek && d > 8) {
      const c = this.findCover(me, at, world, 14);
      if (c) this.peek = { ...c, out: true, side: this.flankSide, until: 0 };
    }
    if (this.peek) return this.peekFight(cmd, me, at);
    // No cover. Far: go flat, a smaller target that shoots straighter. Near: strafe.
    if (d > 35) {
      cmd.stance = this.lowestStance(me, t, world);
      return;
    }
    const side = Math.sin(this.time * 2.2 + this.scanYaw) > 0 ? 1 : -1;
    cmd.moveTo = polar(me.pos, cmd.yaw + side * 1.5, 3);
    cmd.stance = d < 12 ? 'stand' : 'crouch';
  }

  peekFight(cmd, me, at) {
    const k = this.peek;
    if (this.time > k.until) {
      k.out = !k.out;
      if (k.out && this.random() < 0.5) k.side *= -1; // do not reappear in the same place
      k.until = this.time + (k.out ? 1.3 + this.random() * 0.9 : 0.6 + this.random() * 0.8);
    }
    const hurtNow = this.time - this.lastHurt < 0.4 && me.hp < me.maxHp * 0.5;
    const out = k.out && !hurtNow && me.ammo > 0;
    cmd.moveTo = out ? polar(k.hide, k.away + k.side * 1.57, k.radius + 0.6) : k.hide;
    if (dist(me.pos, cmd.moveTo) < 0.4) cmd.moveTo = null;
    cmd.pace = dist(me.pos, k.hide) > 5 ? 'run' : 'walk';
    cmd.stance = cmd.pace === 'run' ? 'stand' : 'crouch';
    cmd.yaw = yawTo(me.pos, at);
    if (!out && me.ammo < me.mag * 0.4 && me.reserve > 0) cmd.action = 'reload';
  }

  /** Come in from the side instead of walking straight at them. */
  do_flank(cmd, me, c) {
    const at = this.guess(c),
      d = dist(me.pos, at);
    const bend = d > 30 ? 0.7 * this.flankSide : 0;
    this.go(
      cmd,
      me,
      polar(me.pos, yawTo(me.pos, at) + bend, Math.min(d, 15)),
      d > 60 ? 'run' : 'walk',
      d > 60 ? 'stand' : 'crouch',
    );
    cmd.yaw = yawTo(me.pos, at);
  }

  do_hunt(cmd, me, world) {
    if (!this.prey) return this.do_ambush(cmd, me, world);
    if (dist(me.pos, this.prey.pos) < 6) {
      this.prey.sure = 0;
      this.prey.lastInfo = -99;
    } // nobody here, forget it
    this.do_flank(cmd, me, this.prey);
  }

  /** Break line of sight first. Distance alone does not stop bullets. */
  do_retreat(cmd, me, world) {
    let from = null;
    for (const c of this.contacts.values()) if (!from || c.hitMe > from.hitMe) from = c;
    if (!from) return this.do_ambush(cmd, me, world);
    const cover = this.findCover(me, from.pos, world, 40);
    const to = cover ? cover.hide : polar(me.pos, yawTo(from.pos, me.pos) + 0.5 * this.flankSide, 20);
    if (this.go(cmd, me, to, 'run', 'stand')) {
      cmd.stance = 'crouch';
      cmd.yaw = yawTo(me.pos, from.pos);
    }
  }

  do_heal(cmd, me) {
    cmd.stance = 'prone';
    cmd.camouflage = true;
    cmd.action = 'heal';
    this.watch(cmd, me);
  }

  do_reload(cmd, me, world) {
    if (this.peek && this.target) {
      this.peek.out = false;
      this.peek.until = this.time + 1;
      this.peekFight(cmd, me, this.guess(this.target));
    } else {
      cmd.stance = 'prone';
      this.watch(cmd, me);
    }
    cmd.action = 'reload';
  }

  do_loot(cmd, me, world) {
    if (!this.loot) return this.do_ambush(cmd, me, world);
    const d = this.loot.d;
    if (dist(me.pos, this.loot.pos) < 1.5) {
      cmd.action = 'loot';
      cmd.lootId = this.loot.id;
      return;
    }
    this.go(cmd, me, this.loot.pos, d > 10 ? 'run' : 'walk', d > 10 ? 'stand' : 'crouch');
  }

  /** Lowest stance that still has a line to the target. */
  lowestStance(me, t, world) {
    const d = dist(me.pos, t.pos);
    for (const s of d > 25 ? ['prone', 'crouch'] : ['crouch']) {
      if (world.canSee(me.pos, BODY[s].eye, t.pos, BODY[t.stance].h)) return s;
    }
    return 'stand';
  }

  // ---------------------------------------------------------------- 5. aim and trigger discipline

  aimAndShoot(dt, cmd, me, world) {
    const a = this.aim,
      t = this.target;
    if (!t || !t.visible || !this.contacts.has(t.id)) {
      a.id = null;
      return;
    }
    if (['heal', 'loot', 'zone', 'retreat'].includes(this.state) && !this.awareOfMe(t, me)) return;
    if (cmd.action || (cmd.pace === 'run' && cmd.moveTo && dist(me.pos, t.pos) > 20)) return;

    if (a.id !== t.id) {
      a.id = t.id;
      a.settle = 4;
      a.burst = 0;
      a.rest = 0;
    }
    a.settle = 1 + (a.settle - 1) * Math.exp(-dt / 0.35); // aim tightens the longer I track

    // Smooth wandering error, like a human hand. Not a random jump each frame.
    const keep = Math.exp(-dt / 0.25),
      kick = Math.sqrt(1 - keep * keep);
    const gauss = () => (this.random() + this.random() + this.random() - 1.5) * 2;
    a.nx = a.nx * keep + gauss() * kick;
    a.ny = a.ny * keep + gauss() * kick;

    const d = Math.max(dist(me.pos, t.pos), 1);
    const lead = this.time - t.lastSeen + d / this.bulletSpeed;
    const at = { x: t.pos.x + t.vel.x * lead, z: t.pos.z + t.vel.z * lead };
    const err =
      this.skill.aimErr * a.settle * BODY[me.stance].spread * (1 + speedOf(me) / 4) * (1 + a.burst * 0.06);
    const drop = (me.pos.y || 0) + BODY[me.stance].eye - ((t.pos.y || 0) + BODY[t.stance].h);
    cmd.yaw = yawTo(me.pos, at) + a.nx * err;
    cmd.pitch = -Math.atan2(drop, d) + a.ny * err;

    if (this.time - t.seenSince < this.skill.react) return; // human reaction delay
    if (me.busy || me.ammo <= 0) return;
    if (a.rest > 0) {
      a.rest -= dt;
      return;
    }

    const chance = this.hitChance(t, me, a.settle);
    const noticed = this.awareOfMe(t, me);
    // Unnoticed: never waste the ambush on a bad shot. Noticed: shoot back at worse odds.
    const wanted = noticed ? 0.06 : this.state === 'ambush' ? 0.45 : 0.25;
    if (chance < wanted && d > 10) return;
    cmd.fire = true;
    a.burst += dt * 10;
    const limit = d < 20 ? 20 : d < 60 ? 7 : 3; // long sprays up close, taps far away
    if (a.burst > limit) {
      a.burst = 0;
      a.rest = d < 20 ? 0.1 : 0.3;
    }
  }
}
