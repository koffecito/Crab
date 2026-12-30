/*
#---------
# STATE
#---------
*/
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const rand = (a, b) => a + Math.random() * (b - a);

let G = null;

function makeCrab(x, y, wait) {
  return { x, y, dir: 0, state: "wait", t: wait, lunge: G ? G.L.lunge : 0, dash: 0, walk: 0 };
}

function makeRip(x, wait) {
  const R = G.L.rip;
  return { x, y: 440, dir: 0, state: "wait", t: wait, think: R.every, leap: R.leap, air: 0, run: 0, walk: 0 };
}

function makeBum(wait) {
  return { x: -200, y: 300, dir: 0, walk: 0, state: "off", t: wait };
}

function newGame(level, mapId = "beach", { story = null, endless = false } = {}) {
  const L = endless ? { ...ENDLESS.L } : story ? storyLevel(story) : { ...LEVELS[level] };
  if (story) Object.assign(L, { name: "Уровень " + (story.id + 1), noItems: story.noItems, noRak: story.bare || story.noRak, ice: story.ice, items: story.items });
  if (story && story.bare) Object.assign(L, { holes: 0, octo: 0, items: ["turbo", "shield", "net", "invis", "magnet"] });
  const long = endless || Boolean(story && story.survive);
  const length = long ? ENDLESS.length : WORLD.length;
  G = {
    level, L, mapId, story, endless: endless || long, stage: 0, length, finish: long ? length - 200 : WORLD.finish,
    track: buildTrack(mapId, long ? length : 0), time: 0, over: null, fail: "", msgs: [],
    turtle: { x: WORLD.start, y: 300, dir: 0, moving: false, vx: 0, vy: 0 },
    crab: null, crab2: null, rip: null,
    rak: null, rakCd: 0, rakFree: 0, holes: [], shots: [], items: [], spawnT: 0.6,
    ammo: { holes: L.holes, octo: L.octo },
    slots: [null, null, null], sel: 0,
    fx: { turbo: 0, shield: 0, net: 0, invis: 0, magnet: 0 },
    history: [], sounds: [], caves: [], bursts: [],
    strikes: [], roosterT: ROOSTER.first,
    bum: L.bum ? makeBum(BUM.first) : null,
    coin: null, coinT: 0, slowed: false, gold: [], goldNext: 0, near: false,
    pearls: [], pearlTotal: 0, hint: 0,
    stats: { pearls: 0, traps: 0, hits: 0, caves: 0, boosts: 0, picks: 0, doubles: 0, blocks: 0, close: 0, gold: 0, bum: 0, dodges: 0, holes: 0, throws: 0 }
  };
  G.crab = makeCrab(40, 300, L.head);
  if (L.rip) G.rip = makeRip(-80, L.head + 2);
  if (story && story.twins) G.crab2 = makeCrab(-70, 140, L.head + 2.5);
  if (story && story.boss) G.crab.big = 1.7;
  if (story && !story.survive) {
    const count = G.pearlTotal = story.pearls || 3;
    for (let i = 0; i < count; i++) {
      const x = 800 + (WORLD.finish - 1400) * (i + 0.5) / count;
      G.pearls.push({ x, y: WORLD.top + 90 + Math.abs(Math.sin((story.id + 1) * 7.3 + i * 4.1)) * 330 });
    }
  }
  if (!G.endless) for (let i = 0; i < 4; i++) dropGold(900 + (WORLD.finish - 1500) * (i + rand(0.1, 0.9)) / 4);
  G.goldNext = story && story.survive ? 6 : 1400;
  for (let x = 420; x < length - 400; x += 1100) G.caves.push({ x, y: WORLD.top + 10 });
  return G;
}

function dropGold(x) {
  G.gold.push({ x, y: rand(WORLD.top + 50, WORLD.bottom - 50) });
}

function updateGold() {
  const t = G.turtle;
  if (G.endless) {
    const survive = G.story && G.story.survive;
    if ((survive ? G.time : t.x + 700) >= G.goldNext) {
      G.goldNext += survive ? 9 : 1400;
      dropGold(t.x + rand(250, 600));
    }
    G.gold = G.gold.filter(p => p.x > t.x - 1500);
  }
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
  return [G.crab, G.crab2, G.rip].filter(Boolean);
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
  G.stats.holes++;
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
  G.stats.throws++;
  sfx("throw");
  G.shots.push({ x: t.x, y: t.y, target: targets[0], spin: 0 });
}

function callRak() {
  const c = G.crab;
  if (G.L.noRak || c.big) return false;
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
  if (G.fx[kind] > 0) G.stats.doubles++;
  G.fx[kind] += BOOSTS[kind].time;
  G.stats.boosts++;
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
  G.stats.picks++;
  sfx("pickup");
  burst("pickup", item.x, item.y);
  say(b.name, item.x, item.y - 30);
  return true;
}

function spawnItem() {
  const keys = G.L.items || Object.keys(BOOSTS).filter(k => !(G.L.noRak && k === "rak"));
  let r = Math.random() * keys.reduce((s, k) => s + BOOSTS[k].weight, 0);
  const kind = keys.find(k => (r -= BOOSTS[k].weight) <= 0) || keys[0];
  const x = G.turtle.x + rand(220, 750);
  if (x > G.finish - 80) return;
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
      const hold = 3 * G.L.stun * (e.big ? 0.45 : 1);
      h.used = hold + 0.2;
      e.state = "stuck";
      e.t = hold;
      G.stats.traps++;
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

function updateCrab(dt, c, pace) {
  const L = G.L, t = G.turtle;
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
  let speed = Math.min(L.max, L.crab + L.accel * G.time) * pace;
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
  let speed = R.speed * (0.75 + 0.45 * r.run) + Math.min(G.time, 120) * 0.4;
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
      G.stats.caves++;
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
  if (G.roosterT <= 0 && t.x < G.finish - 300) {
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
      } else G.stats.dodges++;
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
    G.stats.bum++;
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
    if (m.t <= 0 && t.x < G.finish - 700) {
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
      const x = Math.min(t.x + rand(240, 400), G.finish - 60);
      if (G.coinT <= 0 && x > t.x + 60) G.coin = { x, y: rand(WORLD.top + 50, WORLD.bottom - 50) };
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
  let ax = 0, ay = 0;
  if (t.moving) {
    const a = G.track.angle(t.x);
    ax = input.x * Math.cos(a) + input.y * Math.sin(a);
    ay = input.y * Math.cos(a) - input.x * Math.sin(a);
    if (ax > 0 && Math.abs(Math.atan2(ay, ax)) < 0.4) {
      ax = len;
      ay = 0;
    }
    const speed = TURTLE_SPEED * (G.fx.turbo > 0 ? 1.5 : 1) * (G.slowed ? BUM.slow : 1) * Math.min(1, len);
    t.dir = Math.atan2(ay, ax);
    ax = ax / len * speed;
    ay = ay / len * speed;
  } else ax = ay = 0;
  const grip = G.L.ice ? Math.min(1, dt * 2.6) : 1;
  t.vx += (ax - t.vx) * grip;
  t.vy += (ay - t.vy) * grip;
  t.x = clamp(t.x + t.vx * dt, 60, G.length - 60);
  t.y = clamp(t.y + t.vy * dt, WORLD.top, WORLD.bottom);
  G.history.push({ time: G.time, x: t.x, y: t.y });
  while (G.history.length && G.history[0].time < G.time - 1) G.history.shift();

  if (G.endless && !G.story) updateEndless();
  updateCrab(dt, G.crab, 1);
  if (G.crab2) updateCrab(dt, G.crab2, 0.9);
  updateRip(dt);
  updateRak(dt);
  updateRooster(dt);
  updateBum(dt);
  if (G.over) return;

  G.spawnT -= dt;
  if (G.spawnT <= 0 && !G.L.noItems) {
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

  updateGold();
  G.gold = G.gold.filter(p => {
    const d = dist(p, t);
    if (G.fx.magnet > 0 && d < 340) {
      p.x += (t.x - p.x) / (d || 1) * 420 * dt;
      p.y += (t.y - p.y) / (d || 1) * 420 * dt;
    }
    if (d >= 42) return true;
    G.stats.gold++;
    sfx("coin");
    burst("coin", p.x, p.y);
    return false;
  });

  G.pearls = G.pearls.filter(p => {
    const d = dist(p, t);
    if (G.fx.magnet > 0 && d < 340) {
      p.x += (t.x - p.x) / (d || 1) * 420 * dt;
      p.y += (t.y - p.y) / (d || 1) * 420 * dt;
    }
    if (d >= 42) return true;
    G.stats.pearls++;
    sfx("pickup");
    burst("coin", p.x, p.y);
    return false;
  });

  G.shots = G.shots.filter(s => {
    const e = s.target;
    if (e.state === "cave" || e.state === "dragged") return false;
    const dx = e.x - s.x, dy = e.y - s.y, d = Math.hypot(dx, dy);
    s.spin += dt * 14;
    if (d < 30) {
      e.state = "stun";
      e.t = 2.6 * G.L.stun * (e.big ? 0.5 : 1);
      G.stats.hits++;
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

  if (G.story && G.story.survive && G.time >= G.story.survive) {
    G.over = "win";
    return;
  }
  if (G.story && G.story.limit && G.time >= G.story.limit) {
    G.over = "fail";
    G.fail = "Время вышло.";
    return;
  }
  if (t.x >= G.finish) {
    const goal = unmetGoal();
    if (!goal) {
      G.over = "win";
      return;
    }
    if (goal.ammo && !G.ammo[goal.ammo] && !G.shots.length && !G.holes.some(h => !h.used)) {
      G.over = "fail";
      G.fail = goal.label + ": не хватило.";
      return;
    }
    t.x = G.finish;
    t.vx = 0;
    if (G.time > G.hint) {
      G.hint = G.time + 2;
      say(goal.label + ": ещё не всё!", t.x - 60, t.y - 60);
    }
  }
  for (const e of enemies()) {
    if (e.state !== "chase" || e.air > 0) continue;
    const d = dist(e, t);
    if (G.fx.shield > 0) {
      if (d < (e.big ? 100 : 70)) {
        const a = Math.atan2(e.y - t.y, e.x - t.x);
        e.x += Math.cos(a) * 170;
        e.y = clamp(e.y + Math.sin(a) * 170, WORLD.top, WORLD.bottom);
        e.state = "stun";
        e.t = 0.8;
        G.stats.blocks++;
      }
    } else if (G.fx.invis <= 0 && d < (e.big ? 70 : 46)) {
      G.over = "lose";
      G.killer = e === G.rip ? "рептилоид" : "краб";
    }
  }
  if (G.over || G.fx.invis > 0 || G.fx.shield > 0) return;
  const gap = threat();
  if (gap < 75) G.near = true;
  else if (G.near && gap > 160) {
    G.near = false;
    if (gap < Infinity) G.stats.close++;
  }
}

function threat() {
  let best = Infinity;
  for (const e of enemies()) if (e.state === "chase") best = Math.min(best, dist(e, G.turtle));
  return best;
}
