/*
#---------
# STATE
#---------
*/
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const rand = (a, b) => a + Math.random() * (b - a);

let G = null;

function newGame(level, mapId = "beach") {
  const L = LEVELS[level];
  G = {
    level, L, mapId, track: buildTrack(mapId), time: 0, over: null, msgs: [],
    turtle: { x: WORLD.start, y: 300, dir: 0, moving: false },
    crab: { x: 40, y: 300, dir: 0, state: "wait", t: L.head, lunge: L.lunge, dash: 0, walk: 0 },
    rip: L.rip ? { x: -80, y: 440, dir: 0, state: "wait", t: L.head + 2, think: L.rip.every, leap: L.rip.leap, air: 0, run: 0, walk: 0 } : null,
    rak: null, rakCd: 0, rakFree: 0, holes: [], shots: [], items: [], spawnT: 0.6,
    ammo: { holes: L.holes, octo: L.octo },
    slots: [null, null, null], sel: 0,
    fx: { turbo: 0, shield: 0, net: 0, invis: 0, magnet: 0 },
    history: [], sounds: [], caves: [], bursts: [],
    strikes: [], roosterT: ROOSTER.first,
    bum: L.bum ? { x: -200, y: 300, dir: 0, walk: 0, state: "off", t: BUM.first } : null,
    coin: null, coinT: 0, slowed: false
  };
  for (let x = 420; x < WORLD.length - 400; x += 1100) G.caves.push({ x, y: WORLD.top + 10 });
  return G;
}

function sfx(name) {
  G.sounds.push(name);
}

function burst(kind, x, y) {
  G.bursts.push({ kind, x, y, born: G.time });
}

function say(text, x, y) {
  G.msgs.push({ text, x, y, t: 1.3 });
}

function enemies() {
  return G.rip ? [G.crab, G.rip] : [G.crab];
}

function harmless(e) {
  return e.state !== "chase";
}
/*
#---------
# ACTIONS
#---------
*/
function digHole() {
  if (G.over || G.ammo.holes <= 0) return;
  const t = G.turtle;
  if (G.holes.some(h => dist(h, t) < 40)) return;
  G.ammo.holes--;
  sfx("hole");
  G.holes.push({ x: t.x, y: t.y, used: 0 });
}

function throwOcto() {
  if (G.over || G.ammo.octo <= 0) return;
  const t = G.turtle;
  const targets = enemies()
    .filter(e => (e.state === "chase" || e.state === "flatter") && dist(e, t) < 600)
    .sort((a, b) => (harmless(a) - harmless(b)) || (dist(a, t) - dist(b, t)));
  if (!targets.length) return say("Нет цели", t.x, t.y - 40);
  G.ammo.octo--;
  sfx("throw");
  G.shots.push({ x: t.x, y: t.y, target: targets[0], spin: 0 });
}

function callRak() {
  const c = G.crab;
  if (G.over || G.rak || c.state === "cave" || c.state === "dragged" || c.state === "wait") return false;
  if (!G.rakFree && G.rakCd > 0) return false;
  if (G.rakFree) G.rakFree--;
  else G.rakCd = G.L.rakCd;
  const behind = G.caves.filter(v => v.x <= c.x + 150);
  const cave = behind.length ? behind[behind.length - 1] : G.caves[0];
  G.rak = { x: c.x + 120, y: WORLD.bottom + 90, cave, phase: "go" };
  sfx("rak");
  say("Рак идёт!", G.turtle.x, G.turtle.y - 40);
  return true;
}

function useBoost() {
  if (G.over) return;
  const kind = G.slots[G.sel];
  if (!kind) return;
  G.fx[kind] = BOOSTS[kind].time;
  sfx("boost");
  G.slots[G.sel] = null;
  const next = G.slots.findIndex(s => s);
  if (next >= 0) G.sel = next;
}

function selectSlot(i) {
  G.sel = i;
}

function pickUp(item) {
  const b = BOOSTS[item.kind];
  if (item.kind === "octo") G.ammo.octo += 3;
  else if (item.kind === "shovel") G.ammo.holes += 5;
  else if (item.kind === "rak") {
    G.rakFree++;
  }
  else {
    const free = G.slots.indexOf(null);
    if (free < 0) return false;
    G.slots[free] = item.kind;
    if (!G.slots[G.sel]) G.sel = free;
  }
  sfx("pickup");
  burst("pickup", item.x, item.y);
  say(b.name, item.x, item.y - 30);
  return true;
}

function spawnItem() {
  const keys = Object.keys(BOOSTS);
  let r = Math.random() * keys.reduce((s, k) => s + BOOSTS[k].weight, 0);
  const kind = keys.find(k => (r -= BOOSTS[k].weight) <= 0) || keys[0];
  const x = G.turtle.x + rand(220, 750);
  if (x > WORLD.finish - 80) return;
  G.items.push({ kind, x, y: rand(WORLD.top + 40, WORLD.bottom - 30), life: 14 });
}
/*
#---------
# UPDATE
#---------
*/
function move(e, tx, ty, speed, dt) {
  const dx = tx - e.x, dy = ty - e.y, d = Math.hypot(dx, dy);
  if (d < 1) return;
  const s = Math.min(d, speed * dt);
  e.x += dx / d * s;
  e.y = clamp(e.y + dy / d * s, WORLD.top, WORLD.bottom);
  e.dir = Math.atan2(dy, dx);
  e.walk += s * 0.09;
}

function target(delay) {
  const h = G.history, when = G.time - delay;
  for (let i = h.length - 1; i >= 0; i--) if (h[i].time <= when) return h[i];
  return h[0] || G.turtle;
}

function checkTraps(e) {
  if (e.state !== "chase" || e.air > 0) return;
  for (const h of G.holes) {
    if (!h.used && Math.hypot(h.x - e.x, h.y - e.y) < 36) {
      h.used = 3 * G.L.stun + 0.2;
      e.state = "stuck";
      e.t = 3 * G.L.stun;
      e.x = h.x;
      e.y = h.y;
      sfx("trap");
      burst("dirt", h.x, h.y);
      say("Провалился!", h.x, h.y - 50);
      return;
    }
  }
}

function recover(e, dt) {
  if (e.state === "stuck" || e.state === "stun" || e.state === "wait") {
    e.t -= dt;
    if (e.t <= 0) e.state = "chase";
  }
}

function updateCrab(dt) {
  const c = G.crab, L = G.L, t = G.turtle;
  recover(c, dt);
  if (c.state === "cave") {
    c.t -= dt;
    if (c.t <= 0) {
      c.state = "chase";
      say("Краб выбрался!", c.x, c.y);
    }
    return;
  }
  if (c.state !== "chase") return;
  const d = dist(c, t);
  let speed = Math.min(L.max, L.crab + L.accel * G.time);
  if (d > 420) speed *= 1 + Math.min(0.8, (d - 420) / 500);
  if (L.lunge) {
    c.lunge -= dt;
    if (c.lunge <= 0 && d < 320) {
      c.lunge = L.lunge;
      c.dash = 0.75;
      say("Рывок!", c.x, c.y - 50);
    }
  }
  if (c.dash > 0) {
    c.dash -= dt;
    if (c.dash < 0.4) speed *= 1.6;
    else speed *= 0.35;
  }
  if (G.fx.net > 0) speed *= 0.5;
  if (G.fx.invis > 0) {
    move(c, c.x + 100, c.y + Math.sin(G.time * 3) * 100, speed * 0.35, dt);
  } else {
    const p = d < 150 ? t : target(L.delay);
    const lead = d > 200 && t.moving ? L.lead * TURTLE_SPEED : 0;
    move(c, p.x + Math.cos(t.dir) * lead, p.y + Math.sin(t.dir) * lead, speed, dt);
  }
  checkTraps(c);
}

function updateRip(dt) {
  const r = G.rip;
  if (!r) return;
  const R = G.L.rip, t = G.turtle, c = G.crab;
  recover(r, dt);
  if (r.state === "flatter") {
    r.t -= dt;
    if (dist(r, c) > 70) move(r, c.x + 55, c.y, R.speed * 1.4, dt);
    else r.dir = Math.PI;
    if (r.t <= 0 || c.state === "cave" || c.state === "dragged") r.state = "chase";
    return;
  }
  if (r.state !== "chase") {
    r.run = 0;
    return;
  }
  r.think -= dt;
  if (r.think <= 0) {
    r.think = R.every;
    if (c.state !== "cave" && c.state !== "dragged" && dist(r, c) < 700 && Math.random() < R.chance) {
      r.state = "flatter";
      r.t = R.flatter;
      r.air = 0;
      say("Крабик, ты лучший!", r.x, r.y - 60);
      return;
    }
  }
  const d = dist(r, t);
  r.leap -= dt;
  if (r.leap <= 0 && d > 260 && G.fx.invis <= 0) {
    r.leap = R.leap;
    r.air = 0.6;
    say("Срежу!", r.x, r.y - 60);
  }
  r.air = Math.max(0, r.air - dt);
  let tx = t.x, ty = t.y;
  if (G.fx.invis > 0) {
    tx = r.x + 100;
    ty = r.y + Math.cos(G.time * 4) * 100;
  }
  const want = Math.atan2(ty - r.y, tx - r.x);
  const turn = Math.atan2(Math.sin(want - r.heading), Math.cos(want - r.heading)) || 0;
  r.heading = (r.heading || 0) + clamp(turn, -3.2 * dt, 3.2 * dt);
  if (d < 90) r.heading = want;
  r.run = Math.abs(turn) < 0.3 ? Math.min(1, r.run + dt * 0.5) : Math.max(0, r.run - dt * 2);
  let speed = R.speed * (0.75 + 0.45 * r.run) + G.time * 0.4;
  if (d > 450) speed *= 1.35;
  if (r.air > 0) speed = R.speed * 2.2;
  if (G.fx.net > 0) speed *= 0.5;
  if (G.fx.invis > 0) speed *= 0.35;
  move(r, r.x + Math.cos(r.heading) * 100, r.y + Math.sin(r.heading) * 100, speed, dt);
  checkTraps(r);
}

function updateRak(dt) {
  const k = G.rak, c = G.crab;
  if (!k) return;
  if (k.phase === "go") {
    const dx = c.x - k.x, dy = c.y - k.y, d = Math.hypot(dx, dy);
    const s = Math.min(d, 750 * dt);
    if (d > 0) {
      k.x += dx / d * s;
      k.y += dy / d * s;
    }
    if (d < 30) {
      k.phase = "drag";
      c.state = "dragged";
      c.dash = 0;
      say("Попался!", c.x, c.y - 50);
    }
  } else {
    const dx = k.cave.x - k.x, dy = k.cave.y - k.y, d = Math.hypot(dx, dy);
    const s = Math.min(d, 650 * dt);
    if (d > 0) {
      k.x += dx / d * s;
      k.y += dy / d * s;
    }
    c.x = k.x + 26;
    c.y = k.y;
    if (d < 8) {
      c.state = "cave";
      c.t = G.L.cave;
      c.x = k.cave.x;
      c.y = k.cave.y;
      G.rak = null;
    }
  }
}

function dropStrike(x, y) {
  G.strikes.push({ x, y: clamp(y, WORLD.top, WORLD.bottom), t: ROOSTER.warn, hit: false });
}

function updateRooster(dt) {
  const R = G.L.rooster;
  if (!R) return;
  const t = G.turtle;
  G.roosterT -= dt;
  if (G.roosterT <= 0 && t.x < WORLD.finish - 300) {
    G.roosterT = R.every + rand(-0.8, 0.8);
    const pace = TURTLE_SPEED * (G.fx.turbo > 0 ? 1.5 : 1) * (G.slowed ? BUM.slow : 1);
    const lead = t.moving && G.fx.invis <= 0 ? pace * ROOSTER.warn : 0;
    const x = t.x + Math.cos(t.dir) * lead + rand(-20, 20);
    const y = t.y + Math.sin(t.dir) * lead + rand(-20, 20);
    sfx("warn");
    dropStrike(x, y);
    if (Math.random() < R.pair) dropStrike(x + rand(-40, 60), y + (y > TRACK.middle ? -160 : 160));
    say("Ко-ко-КУ!", t.x, t.y - 60);
  }
  G.strikes = G.strikes.filter(s => {
    s.t -= dt;
    if (s.t <= 0 && !s.hit) {
      s.hit = true;
      sfx("rooster");
      burst("feathers", s.x, s.y);
      if (dist(G.track.map(s.x, s.y), G.track.map(t.x, t.y)) < ROOSTER.radius) {
        if (G.fx.shield > 0) say("Щит спас!", t.x, t.y - 40);
        else {
          G.over = "lose";
          G.killer = "петух";
        }
      }
    }
    return s.t > -ROOSTER.rest;
  });
}

function updateCoin(dt) {
  const t = G.turtle, c = G.coin;
  if (!c) return;
  const d = dist(c, t);
  if (G.fx.magnet > 0 && d < 340) {
    c.x += (t.x - c.x) / (d || 1) * 420 * dt;
    c.y += (t.y - c.y) / (d || 1) * 420 * dt;
  }
  if (d < 42) {
    const m = G.bum;
    G.coin = null;
    m.state = "leave";
    m.t = 1.6;
    sfx("pickup");
    burst("coin", t.x, t.y);
    say("Монетка отдана!", t.x, t.y - 40);
  } else if (c.x < t.x - 170) {
    G.coin = null;
    G.coinT = BUM.coinRetry;
  }
}

function updateBum(dt) {
  const m = G.bum, t = G.turtle;
  if (!m) return;
  if (m.state === "off") {
    m.t -= dt;
    if (m.t <= 0 && t.x < WORLD.finish - 700) {
      m.state = "chase";
      m.x = Math.max(60, t.x - 330);
      m.y = t.y;
      G.coinT = BUM.coinDelay;
      say("Бомжик!", t.x, t.y - 80);
    }
  } else if (m.state === "chase") {
    const d = dist(m, t);
    if (d > BUM.keep) move(m, t.x, t.y, Math.min(d - BUM.keep, (d > 260 ? BUM.rush : BUM.speed) * dt) / dt, dt);
    if (!G.coin) {
      G.coinT -= dt;
      const x = t.x + rand(240, 400);
      if (G.coinT <= 0 && x < WORLD.finish - 80) G.coin = { x, y: rand(WORLD.top + 50, WORLD.bottom - 50) };
    }
    updateCoin(dt);
  } else {
    m.t -= dt;
    move(m, m.x - 60, m.y > TRACK.middle ? WORLD.bottom : WORLD.top, 150, dt);
    if (m.t <= 0) {
      m.state = "off";
      m.t = rand(BUM.gapMin, BUM.gapMax);
    }
  }
  G.slowed = m.state === "chase" && dist(m, t) < BUM.reach;
}

function update(dt, input) {
  if (G.over) return;
  G.time += dt;
  const t = G.turtle;
  for (const k in G.fx) G.fx[k] = Math.max(0, G.fx[k] - dt);
  G.rakCd = Math.max(0, G.rakCd - dt);

  const len = Math.hypot(input.x, input.y);
  t.moving = len > 0.15;
  if (t.moving) {
    const a = G.track.angle(t.x);
    let ax = input.x * Math.cos(a) + input.y * Math.sin(a);
    let ay = input.y * Math.cos(a) - input.x * Math.sin(a);
    if (ax > 0 && Math.abs(Math.atan2(ay, ax)) < 0.4) {
      ax = len;
      ay = 0;
    }
    const speed = TURTLE_SPEED * (G.fx.turbo > 0 ? 1.5 : 1) * (G.slowed ? BUM.slow : 1) * Math.min(1, len);
    t.x = clamp(t.x + ax / len * speed * dt, 60, WORLD.length - 60);
    t.y = clamp(t.y + ay / len * speed * dt, WORLD.top, WORLD.bottom);
    t.dir = Math.atan2(ay, ax);
  }
  G.history.push({ time: G.time, x: t.x, y: t.y });
  while (G.history.length && G.history[0].time < G.time - 1) G.history.shift();

  updateCrab(dt);
  updateRip(dt);
  updateRak(dt);
  updateRooster(dt);
  updateBum(dt);
  if (G.over) return;

  G.spawnT -= dt;
  if (G.spawnT <= 0) {
    G.spawnT = G.L.spawn;
    spawnItem();
  }
  G.items = G.items.filter(it => {
    it.life -= dt;
    const d = dist(it, t);
    if (G.fx.magnet > 0 && d < 340) {
      it.x += (t.x - it.x) / (d || 1) * 420 * dt;
      it.y += (t.y - it.y) / (d || 1) * 420 * dt;
    }
    if (d < 42 && pickUp(it)) return false;
    return it.life > 0;
  });

  G.shots = G.shots.filter(s => {
    const e = s.target;
    if (e.state === "cave" || e.state === "dragged") return false;
    const dx = e.x - s.x, dy = e.y - s.y, d = Math.hypot(dx, dy);
    s.spin += dt * 14;
    if (d < 30) {
      e.state = "stun";
      e.t = 2.6 * G.L.stun;
      e.dash = 0;
      e.air = 0;
      sfx("hit");
      burst("hit", e.x, e.y);
      say("Бам!", e.x, e.y - 50);
      return false;
    }
    s.x += dx / d * 700 * dt;
    s.y += dy / d * 700 * dt;
    return true;
  });

  G.holes = G.holes.filter(h => {
    if (!h.used) return h.x > t.x - 1500;
    h.used -= dt;
    return h.used > 0;
  });

  G.bursts = G.bursts.filter(b => G.time - b.born < 1);
  G.msgs = G.msgs.filter(m => (m.t -= dt) > 0);

  if (t.x >= WORLD.finish) {
    G.over = "win";
    return;
  }
  for (const e of enemies()) {
    if (e.state !== "chase" || e.air > 0) continue;
    const d = dist(e, t);
    if (G.fx.shield > 0) {
      if (d < 70) {
        const a = Math.atan2(e.y - t.y, e.x - t.x);
        e.x += Math.cos(a) * 170;
        e.y = clamp(e.y + Math.sin(a) * 170, WORLD.top, WORLD.bottom);
        e.state = "stun";
        e.t = 0.8;
      }
    } else if (G.fx.invis <= 0 && d < 46) {
      G.over = "lose";
      G.killer = e === G.crab ? "краб" : "рептилоид";
    }
  }
}

function threat() {
  let best = Infinity;
  for (const e of enemies()) if (e.state === "chase") best = Math.min(best, dist(e, G.turtle));
  return best;
}
