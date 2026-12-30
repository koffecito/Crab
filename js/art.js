/*
#---------
# HELPERS
#---------
*/
const TAU = Math.PI * 2;

function oval(c, x, y, rx, ry, fill, rot = 0) {
  c.fillStyle = fill;
  c.beginPath();
  c.ellipse(x, y, rx, ry, rot, 0, TAU);
  c.fill();
}

function line(c, color, width, ...p) {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.lineCap = "round";
  c.lineJoin = "round";
  c.beginPath();
  c.moveTo(p[0], p[1]);
  for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
  c.stroke();
}

function eyes(c, x, y, gap, angry) {
  for (const s of [-1, 1]) {
    oval(c, x + s * gap, y, 6, 7, "#fff");
    oval(c, x + s * gap + 1.5, y + 1, 3, 3.5, "#111");
    if (angry) line(c, "#300", 3, x + s * (gap + 8), y - 11, x + s * (gap - 5), y - 5);
  }
}
/*
#---------
# CHARACTERS
#---------
*/
function drawTurtle(c, t, time) {
  const flip = Math.cos(t.dir) < -0.01 ? -1 : 1;
  const step = t.moving ? Math.sin(time * 16) * 6 : 0;
  c.save();
  c.translate(t.x, t.y);
  c.scale(flip, 1);
  oval(c, -17 + step, 13, 8, 10, "#5fbf4a");
  oval(c, 14 - step, 13, 8, 10, "#5fbf4a");
  oval(c, -29, 6, 7, 4, "#5fbf4a");
  oval(c, 29, -6, 14, 13, "#6fd158");
  oval(c, -2, -2, 27, 21, "#2f7d32");
  oval(c, -2, -4, 22, 16, "#46a049");
  for (const [x, y] of [[-12, -7], [3, -10], [-3, 4], [11, 1]]) oval(c, x, y, 6, 5, "#2f7d32");
  oval(c, 33, -10, 4, 5, "#fff");
  oval(c, 34, -9, 2, 3, "#111");
  line(c, "#1d4d20", 2, 32, -1, 39, -3);
  c.restore();
}

function drawChicken(c, t, time) {
  const flip = Math.cos(t.dir) < -0.01 ? -1 : 1;
  const step = t.moving ? Math.sin(time * 18) * 7 : 0;
  c.save();
  c.translate(t.x, t.y);
  c.scale(flip, 1);
  line(c, "#f39c12", 4, -7, 12, -7 + step, 23, step, 23);
  line(c, "#f39c12", 4, 7, 12, 7 - step, 23, 14 - step, 23);
  oval(c, -22, -8, 10, 14, "#e8e8e8", -0.6);
  oval(c, -2, 0, 24, 19, "#fff");
  oval(c, -6, 2, 13, 9, "#e2e2e2", 0.3);
  for (const x of [11, 17, 23]) oval(c, x, -30, 4, 5, "#e74c3c");
  oval(c, 17, -18, 13, 13, "#fff");
  oval(c, 31, -17, 8, 4, "#f5b400");
  oval(c, 28, -9, 3, 5, "#e74c3c");
  oval(c, 21, -21, 2.5, 3, "#111");
  c.restore();
}

function drawBeaver(c, t, time) {
  const flip = Math.cos(t.dir) < -0.01 ? -1 : 1;
  const step = t.moving ? Math.sin(time * 15) * 6 : 0;
  c.save();
  c.translate(t.x, t.y);
  c.scale(flip, 1);
  oval(c, -31, 10, 17, 9, "#4a3526", 0.3);
  line(c, "#7a5a44", 1.5, -43, 7, -22, 18);
  line(c, "#7a5a44", 1.5, -38, 16, -26, 6);
  oval(c, -10 + step, 19, 8, 6, "#5d3a1f");
  oval(c, 13 - step, 19, 8, 6, "#5d3a1f");
  oval(c, -2, 2, 24, 20, "#8d5a32");
  oval(c, 3, 7, 13, 12, "#b98255");
  oval(c, 8, -28, 5, 6, "#5d3a1f");
  oval(c, 16, -15, 17, 16, "#8d5a32");
  oval(c, 26, -10, 11, 8, "#c99a6e");
  oval(c, 34, -13, 4, 3, "#222");
  c.fillStyle = "#fff";
  c.fillRect(25, -4, 4, 9);
  c.fillRect(30, -4, 4, 9);
  oval(c, 19, -20, 3, 3.5, "#111");
  c.restore();
}

function drawWorm(c, t, time) {
  const flip = Math.cos(t.dir) < -0.01 ? -1 : 1;
  const k = t.moving ? time * 14 : time * 3;
  c.save();
  c.translate(t.x, t.y);
  c.scale(flip, 1);
  for (let i = 4; i >= 1; i--) oval(c, 10 - i * 11, 8 + Math.sin(k + i * 1.4) * 5, 11 - i * 0.8, 11 - i * 0.8, i % 2 ? "#e8849a" : "#f59bb0");
  oval(c, 17, -3, 16, 15, "#f59bb0");
  eyes(c, 20, -10, 7, false);
  line(c, "#8c2f47", 2, 16, 4, 22, 7, 28, 3);
  c.restore();
}

function drawNut(c, t, time) {
  const flip = Math.cos(t.dir) < -0.01 ? -1 : 1;
  const step = t.moving ? Math.sin(time * 17) * 8 : 0;
  c.save();
  c.translate(t.x, t.y);
  c.scale(flip, 1);
  line(c, "#4a2c12", 5, -8, 12, -9 + step, 28, -1 + step, 28);
  line(c, "#4a2c12", 5, 8, 12, 9 - step, 28, 17 - step, 28);
  oval(c, 0, -5, 22, 23, "#b87a3d");
  oval(c, 0, -23, 24, 11, "#7a4a21");
  line(c, "#7a4a21", 5, 0, -32, 4, -39);
  for (const x of [-12, -2, 8]) line(c, "#5d3717", 1.5, x, -28, x + 7, -19);
  eyes(c, 5, -7, 8, false);
  line(c, "#4a2c12", 2.5, 0, 6, 6, 10, 12, 6);
  c.restore();
}

function drawSeed(c, t, time) {
  const flip = Math.cos(t.dir) < -0.01 ? -1 : 1;
  const step = t.moving ? Math.sin(time * 17) * 8 : 0;
  c.save();
  c.translate(t.x, t.y);
  c.scale(flip, 1);
  line(c, "#d9a066", 5, -7, 12, -9 + step, 28, -1 + step, 28);
  line(c, "#d9a066", 5, 7, 12, 9 - step, 28, 17 - step, 28);
  line(c, "#d9a066", 4, -17, 0, -28, 8 + step);
  line(c, "#d9a066", 4, 17, 0, 28, 8 - step);
  c.fillStyle = "#35303a";
  c.beginPath();
  c.moveTo(0, -42);
  c.bezierCurveTo(16, -30, 25, -8, 21, 4);
  c.bezierCurveTo(17, 20, -17, 20, -21, 4);
  c.bezierCurveTo(-25, -8, -16, -30, 0, -42);
  c.fill();
  line(c, "#e8e2d5", 3, -5, -32, -13, -12, -13, 8);
  line(c, "#e8e2d5", 3, 4, -34, 2, -26);
  line(c, "#e8e2d5", 3, 11, -25, 17, -10, 17, 3);
  eyes(c, 3, -10, 8, false);
  line(c, "#fff", 2.5, -2, 4, 4, 8, 10, 4);
  c.restore();
}

const HEROES = { turtle: drawTurtle, chicken: drawChicken, beaver: drawBeaver, worm: drawWorm, nut: drawNut, seed: drawSeed };
let skin = "turtle";

function drawRooster(c, x, y, time) {
  c.save();
  c.translate(x, y);
  const flap = Math.sin(time * 30) * 0.5;
  for (const [a, color] of [[-1.2, "#1b6b4a"], [-0.8, "#163f7a"], [-0.4, "#2a9d5c"]]) oval(c, -34, -16 + a * 8, 26, 7, color, a);
  line(c, "#f39c12", 6, -10, 20, -12, 36, -2, 36);
  line(c, "#f39c12", 6, 10, 20, 12, 36, 22, 36);
  oval(c, 0, 0, 32, 27, "#c0521f");
  oval(c, -10, -2, 18, 11, "#8e3514", -flap);
  oval(c, 18, -20, 13, 20, "#f0a11e", 0.4);
  for (const [px, py, r] of [[18, -50, 7], [27, -53, 9], [36, -48, 7]]) oval(c, px, py, r - 2, r, "#e3261b");
  oval(c, 27, -35, 16, 15, "#d9661f");
  oval(c, 45, -33, 11, 6, "#f5b400");
  oval(c, 39, -20, 5, 9, "#e3261b");
  eyes(c, 31, -38, 6, true);
  c.restore();
}

function drawBomzh(c, e, time) {
  const flip = Math.cos(e.dir) < -0.01 ? -1 : 1;
  const step = Math.sin(e.walk) * 8;
  c.save();
  c.translate(e.x, e.y);
  c.scale(flip, 1);
  line(c, "#4d5a6e", 9, -7, 10, -9 + step, 27);
  line(c, "#4d5a6e", 9, 7, 10, 9 - step, 27);
  oval(c, -6 + step, 29, 9, 5, "#3a2a20");
  oval(c, 13 - step, 29, 9, 5, "#3a2a20");
  oval(c, -21, -6, 13, 15, "#b08a55", -0.3);
  line(c, "#6e5330", 3, -28, -16, -12, -20, -4, -8);
  shape(c, "#7a6a4f", -14, -17, 14, -17, 19, 15, 11, 11, 4, 17, -4, 11, -11, 16, -19, 13);
  shape(c, "#c2703d", -10, -2, 0, -3, 1, 7, -9, 8);
  shape(c, "#5f8a5a", 5, 3, 13, 2, 14, 10, 6, 11);
  line(c, "#7a6a4f", 8, 10, -9, 24, -2 + step / 2, 30, -10);
  oval(c, 31, -11, 5, 5, "#e8ab84");
  oval(c, 3, -28, 14, 14, "#e8ab84");
  shape(c, "#8d8378", -9, -24, -4, -12, 0, -16, 5, -9, 9, -16, 14, -12, 17, -25, 8, -21);
  oval(c, 8, -21, 4, 3, "#5a2a22");
  eyes(c, 5, -31, 6, false);
  oval(c, 15, -26, 4.5, 4, "#e0685a");
  c.fillStyle = "#3f6f8f";
  c.beginPath();
  c.arc(2, -36, 15, Math.PI, 0);
  c.fill();
  line(c, "#315873", 6, -13, -36, 17, -36);
  oval(c, -2, -52, 5, 5, "#e2e2e2");
  c.restore();
}

function drawBum(c, time) {
  const m = G.bum;
  if (!m || m.state === "off") return;
  const e = onTrack(m), flip = Math.cos(e.dir) < -0.01, frame = frameOf(e.walk);
  oval(c, e.x, e.y + 30, 26, 7, "#0003");
  sticker(c, e.x, e.y, "bomzh " + frame + " " + flip, a => {
    drawBomzh(a, { x: 0, y: 0, dir: flip ? Math.PI : 0, walk: phaseOf(frame) }, 0);
  });
  if (m.state !== "chase") return;
  const side = flip ? -1 : 1;
  for (let i = 0; i < 3; i++) {
    const p = (time * 1.6 + i / 3) % 1;
    c.strokeStyle = "rgba(255,255,255," + (1 - p).toFixed(2) + ")";
    c.lineWidth = 3;
    c.beginPath();
    c.arc(e.x + side * 16, e.y - 26, 8 + p * 24, side > 0 ? -0.8 : Math.PI - 0.8, side > 0 ? 0.8 : Math.PI + 0.8);
    c.stroke();
  }
}

function drawCoin(c, time) {
  if (!G.coin) return;
  const p = onTrack(G.coin), y = p.y + Math.sin(time * 5) * 4;
  oval(c, p.x, p.y + 22, 16, 5, "#0002");
  const pulse = (time * 1.4) % 1;
  c.strokeStyle = "rgba(255,230,80," + (1 - pulse).toFixed(2) + ")";
  c.lineWidth = 4;
  c.beginPath();
  c.arc(p.x, y, 20 + pulse * 22, 0, TAU);
  c.stroke();
  drawIcon(c, "coin", p.x, y, 44);
}

function onTrack(e) {
  const p = G.track.map(e.x, e.y);
  return { ...e, x: p.x, y: p.y, dir: (e.dir || 0) + p.a };
}

function drawStrikeZones(c, time) {
  for (const raw of G.strikes) {
    if (raw.hit) continue;
    const s = onTrack(raw), p = 1 - s.t / ROOSTER.warn;
    oval(c, s.x, s.y, ROOSTER.radius, ROOSTER.radius, Math.floor(time * 10) % 2 ? "#ff000055" : "#ff000033");
    oval(c, s.x, s.y, ROOSTER.radius * p, ROOSTER.radius * p, "#b0000055");
    c.strokeStyle = "#e00";
    c.lineWidth = 4;
    c.beginPath();
    c.arc(s.x, s.y, ROOSTER.radius, 0, TAU);
    c.stroke();
  }
}

function drawRoosters(c, time) {
  for (const raw of G.strikes) {
    const s = onTrack(raw);
    if (s.hit) sticker(c, s.x, s.y - 10, "rooster 0", r => drawRooster(r, 0, 0, 0));
    else if (s.t < 0.5) {
      const frame = frameOf(time * 25);
      sticker(c, s.x, s.y - 10 - s.t / 0.5 * 600, "rooster " + frame, r => drawRooster(r, 0, 0, phaseOf(frame) / 25));
    }
  }
}

function drawCrab(c, e, time) {
  const moving = e.state === "chase";
  const w = moving ? e.walk : time * (e.state === "stun" ? 0 : 5);
  c.save();
  c.translate(e.x, e.y);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const k = Math.sin(w + i * 2 + s) * 6;
      line(c, "#a72d1c", 6, s * 24, i * 7 - 2, s * (46 + i * 2), i * 9 - 8 + k, s * (52 + i * 2), i * 11 + 12 + k);
    }
    const snap = 0.25 + Math.abs(Math.sin(time * 7 + s)) * 0.35;
    line(c, "#c23a24", 8, s * 26, -10, s * 45, -28);
    c.save();
    c.translate(s * 47, -34);
    c.rotate(s * 0.5);
    c.fillStyle = "#e4482f";
    c.beginPath();
    c.arc(0, 0, 16, -Math.PI / 2 + snap, -Math.PI / 2 - snap + TAU);
    c.lineTo(0, 0);
    c.fill();
    c.restore();
  }
  oval(c, 0, 0, 36, 25, "#e4482f");
  oval(c, 0, -5, 28, 15, "#f2654a");
  line(c, "#c23a24", 4, -10, -20, -12, -28);
  line(c, "#c23a24", 4, 10, -20, 12, -28);
  eyes(c, 0, -29, 12, true);
  line(c, "#4a0d05", 3, -14, 12, -8, 7, -3, 12, 3, 7, 8, 12, 14, 8);
  c.restore();
}

function drawRip(c, e, time) {
  const flip = Math.cos(e.dir) < -0.01 ? -1 : 1;
  const step = e.state === "chase" || e.state === "flatter" ? Math.sin(e.walk) * 7 : 0;
  const jump = e.air > 0 ? Math.sin(e.air / 0.6 * Math.PI) * 60 : 0;
  c.save();
  c.translate(e.x, e.y);
  c.translate(0, -jump);
  c.scale(flip, 1);
  line(c, "#4fae6a", 13, -14, 8, -34, 16, -46, 4);
  line(c, "#4fae6a", 10, -6, 14, -8 + step, 29);
  line(c, "#4fae6a", 10, 10, 14, 10 - step, 29);
  c.fillStyle = "#222";
  c.beginPath();
  c.moveTo(-9, -18);
  c.lineTo(11, -18);
  c.lineTo(24, 19);
  c.lineTo(-22, 19);
  c.fill();
  for (let i = 0; i < 6; i++) oval(c, -18 + i * 7.5, 19, 4.5, 4, "#fff");
  c.fillStyle = "#fff";
  c.beginPath();
  c.moveTo(-4, -15);
  c.lineTo(8, -15);
  c.lineTo(14, 13);
  c.lineTo(-10, 13);
  c.fill();
  const wave = e.state === "flatter" ? Math.sin(time * 14) * 9 : -step;
  line(c, "#4fae6a", 7, 6, -8, 24, e.state === "flatter" ? -22 + wave : -4 + wave * 0.5);
  oval(c, 7, -31, 17, 15, "#63c97f");
  oval(c, 21, -26, 13, 9, "#63c97f");
  oval(c, 27, -29, 1.8, 1.8, "#214d2e");
  oval(c, 11, -35, 4, 5, "#fff");
  oval(c, 12, -34, 2, 3, "#111");
  oval(c, 9, -24, 4, 2.5, "#ff8fab");
  line(c, "#214d2e", 2, 18, -21, 30, -22);
  oval(c, 3, -45, 16, 4, "#fff");
  oval(c, -6, -48, 8, 6, "#ff4f8b", 0.5);
  oval(c, 8, -50, 8, 6, "#ff4f8b", -0.5);
  oval(c, 1, -48, 4, 4, "#d12d68");
  c.restore();
}

function drawRak(c, k, time) {
  c.save();
  c.translate(k.x, k.y);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 3; i++) line(c, "#1f5f8b", 4, i * 9 - 8, s * 8, i * 9 - 12 + Math.sin(time * 30 + i) * 4, s * 22);
    line(c, "#1f5f8b", 6, 14, s * 8, 30, s * 16);
    oval(c, 36, s * 17, 11, 7, "#3d9bd1", s * 0.4);
    line(c, "#1f5f8b", 2, 16, s * 3, 46, s * 4 + Math.sin(time * 9) * 4);
  }
  for (let i = 0; i < 3; i++) oval(c, -16 - i * 11, 0, 9, 11 - i * 2, i % 2 ? "#2f86bd" : "#3d9bd1");
  oval(c, 2, 0, 20, 13, "#3d9bd1");
  oval(c, 13, -5, 3, 3, "#111");
  oval(c, 13, 5, 3, 3, "#111");
  c.restore();
}

function drawStars(c, e, time) {
  for (let i = 0; i < 3; i++) {
    const a = time * 6 + i * TAU / 3;
    star(c, e.x + Math.cos(a) * 30, e.y - 55 + Math.sin(a) * 8, 10, "#ffe23f");
  }
}

function heroSticker(c, t, time) {
  const flip = Math.cos(t.dir) < -0.01;
  const frame = t.moving ? frameOf(time * 16) : -1;
  const hero = skin, hat = wallet.hat;
  sticker(c, t.x, t.y, hero + " " + hat + " " + frame + " " + flip, a => {
    const pose = { x: 0, y: 0, dir: flip ? Math.PI : 0, moving: frame >= 0 };
    drawHero(a, hero, hat, pose, frame >= 0 ? phaseOf(frame) / 16 : 0);
  });
}

function foeSticker(c, e, draw, time, sink) {
  const crab = draw === drawCrab;
  const flip = !crab && Math.cos(e.dir) < -0.01;
  const flatter = e.state === "flatter";
  const moving = e.state === "chase" || flatter;
  const frame = frameOf(moving ? e.walk : e.state === "stun" ? 0 : time * 5);
  const jump = e.air > 0 ? Math.sin(e.air / 0.6 * Math.PI) * 60 : 0;
  const state = flatter ? "flatter" : moving ? "chase" : "stop";
  sticker(c, e.x, e.y + sink - jump, draw.name + " " + state + " " + frame + " " + flip, a => {
    const phase = phaseOf(frame);
    const pose = { x: 0, y: 0, dir: flip ? Math.PI : 0, state, walk: phase, air: 0 };
    draw(a, pose, crab ? phase / 7 : phase / 14);
  });
  if (flatter) {
    for (let i = 0; i < 3; i++) {
      const p = (time * 0.9 + i / 3) % 1;
      heart(c, e.x - 24 + i * 22, e.y - 60 - p * 35, 6 + p * 4, "#ff4f8b");
    }
  }
}

const dust = [];
let dustTime = 0, dustCount = 0;

function drawDust(c, t, time) {
  const trail = wallet.trail, long = trail !== "none";
  if (G.turtle.moving && (time - dustTime > 0.07 || time < dustTime)) {
    dustTime = time;
    dust.push({ x: G.turtle.x - Math.cos(G.turtle.dir) * 30, y: G.turtle.y - Math.sin(G.turtle.dir) * 30 + 12, born: time, i: dustCount++ });
    if (dust.length > 12) dust.shift();
  }
  for (const d of dust) {
    const age = (time - d.born) / (long ? 0.7 : 0.45);
    if (age < 0 || age > 1) continue;
    const p = onTrack(d);
    drawPuff(c, trail, p.x, p.y, age, d.i);
  }
}

function drawEnemy(c, e, draw, time) {
  if (e.state === "cave") return;
  c.save();
  if (e.big) {
    c.translate(e.x, e.y + 26);
    c.scale(e.big, e.big);
    c.translate(-e.x, -e.y - 26);
  }
  if (e.state === "stuck") {
    const rim = draw === drawCrab ? 54 : 36;
    oval(c, e.x, e.y + 16, rim + 10, 22, "#6b4a22");
    oval(c, e.x, e.y + 18, rim, 15, "#3d2810");
    c.save();
    c.beginPath();
    c.moveTo(e.x - 90, e.y - 110);
    c.lineTo(e.x + 90, e.y - 110);
    c.lineTo(e.x + 90, e.y - 4);
    c.lineTo(e.x + rim, e.y - 4);
    c.lineTo(e.x + rim, e.y + 18);
    c.ellipse(e.x, e.y + 18, rim, 10, 0, 0, Math.PI);
    c.lineTo(e.x - rim, e.y - 4);
    c.lineTo(e.x - 90, e.y - 4);
    c.clip();
    foeSticker(c, e, draw, time, 14);
    c.restore();
  } else {
    oval(c, e.x, e.y + 26, draw === drawCrab ? 46 : 30, 8, "#0003");
    foeSticker(c, e, draw, time, 0);
  }
  if (e.state === "stun" || e.state === "stuck") drawStars(c, e, time);
  c.restore();
}

function drawPearls(c, time) {
  for (const raw of G.pearls) {
    if (Math.abs(raw.x - G.turtle.x) > 1600) continue;
    const p = onTrack(raw), y = p.y + Math.sin(time * 4 + raw.x) * 3;
    oval(c, p.x, p.y + 20, 17, 5, "#0002");
    drawIcon(c, "pearl", p.x, y, 46);
  }
}

function drawDark(c, view, t) {
  const color = G.story && G.story.dark;
  if (!color) return;
  const shade = c.createRadialGradient(t.x, t.y, 150, t.x, t.y, 370);
  shade.addColorStop(0, color + "00");
  shade.addColorStop(1, color + "f2");
  c.fillStyle = shade;
  c.fillRect(view.x - 2, view.y - 2, view.w + 4, view.h + 4);
}
/*
#---------
# SCENERY
#---------
*/
const DECOR = {
  palm(c, d, time) {
    oval(c, d.x + 40, d.y + 30, 20 + d.h * 12, 12, "#9aa0a6");
    line(c, "#8a5a2b", 13, d.x, d.y + 40, d.x + 6, d.y + 5, d.x + 18, d.y - 22);
    for (let j = 0; j < 5; j++) {
      const a = j * TAU / 5 + Math.sin(time + d.i) * 0.08;
      oval(c, d.x + 18 + Math.cos(a) * 26, d.y - 22 + Math.sin(a) * 14, 30, 8, j % 2 ? "#2e7d32" : "#46a84a", a * 0.55);
    }
  },
  tree(c, d, time) {
    const sway = Math.sin(time + d.i) * 2;
    line(c, "#5d3a1f", 14, d.x, d.y + 34, d.x, d.y);
    oval(c, d.x - 22 + sway, d.y - 4, 30, 26, "#2f8a3e");
    oval(c, d.x + 24 + sway, d.y - 8, 30, 27, "#3fa04c");
    oval(c, d.x + sway, d.y - 30, 34, 30, "#54b85c");
    if (d.i % 3 === 0) oval(c, d.x + 14, d.y - 20, 6, 6, "#ff5d8f");
  },
  pine(c, d) {
    line(c, "#6b4a2b", 10, d.x, d.y + 36, d.x, d.y + 16);
    for (let j = 0; j < 3; j++) {
      const y = d.y + 20 - j * 24, w = 36 - j * 8;
      c.fillStyle = "#1f6b52";
      c.beginPath();
      c.moveTo(d.x - w, y);
      c.lineTo(d.x, y - 38);
      c.lineTo(d.x + w, y);
      c.fill();
      line(c, "#fff", 4, d.x - w * 0.4, y - 23, d.x, y - 36, d.x + w * 0.4, y - 23);
    }
  },
  rock(c, d, time) {
    oval(c, d.x, d.y + 14, 40 + d.h * 14, 28, "#2b1d1c");
    oval(c, d.x - 8, d.y, 26, 22, "#4a3533");
    oval(c, d.x + 14, d.y + 4, 18, 16, "#3b2a28");
    if (d.i % 2) oval(c, d.x + 4, d.y - 26 - (time * 20 + d.h * 40) % 30, 5, 5, "#ffd23f");
  }
};

const LITTER = {
  palm(c, d) {
    if (d.k === 0) {
      star(c, d.x, d.y, 11, d.h > 0.5 ? "#ff8a5c" : "#ff6f91");
      oval(c, d.x, d.y, 2.5, 2.5, "#fff3cf");
    } else if (d.k === 1) {
      c.fillStyle = "#fff6e6";
      c.beginPath();
      c.arc(d.x, d.y + 5, 10, Math.PI, 0);
      c.fill();
      for (const a of [-5, 0, 5]) line(c, "#e3b98f", 1.5, d.x, d.y + 5, d.x + a, d.y - 3);
    } else {
      oval(c, d.x, d.y, 6, 4, "#c9a56a");
      oval(c, d.x + 10, d.y + 4, 3, 2.5, "#b8935a");
    }
  },
  tree(c, d) {
    if (d.k < 2) {
      for (const a of [-8, 0, 8]) line(c, "#5f8f35", 3, d.x, d.y + 6, d.x + a, d.y - 6 - d.h * 4);
    } else {
      for (let j = 0; j < 5; j++) {
        const a = j * TAU / 5;
        oval(c, d.x + Math.cos(a) * 5, d.y + Math.sin(a) * 5, 4, 4, d.h > 0.5 ? "#fff" : "#ffb3d1");
      }
      oval(c, d.x, d.y, 3, 3, "#ffd23f");
    }
  },
  pine(c, d) {
    if (d.k === 0) {
      oval(c, d.x, d.y + 3, 26 + d.h * 14, 10, "#dcecf8");
      oval(c, d.x - 4, d.y, 20 + d.h * 10, 7, "#fff");
    } else if (d.k === 1) {
      for (let j = 0; j < 3; j++) {
        const a = j * Math.PI / 3, dx = Math.cos(a) * 8, dy = Math.sin(a) * 8;
        line(c, "#a9d4f0", 2, d.x - dx, d.y - dy, d.x + dx, d.y + dy);
      }
    } else {
      oval(c, d.x, d.y, 4, 6, "#d3e4f2", 1.2);
      oval(c, d.x + 16, d.y + 9, 4, 6, "#d3e4f2", 1.2);
    }
  },
  rock(c, d) {
    if (d.k === 0) {
      const p = [d.x - 22, d.y + 4, d.x - 6, d.y - 5, d.x + 5, d.y + 3, d.x + 22, d.y - 4];
      line(c, "#4a2a22", 6, ...p);
      line(c, "#ff7a1f", 2, ...p);
    } else {
      oval(c, d.x, d.y, 8 + d.h * 5, 5 + d.h * 3, "#5c4a46");
      oval(c, d.x - 2, d.y - 2, 4, 2.5, "#9d8b85");
    }
  }
};

const AMBIENT = {
  snow: { count: 40, color: "#fff", vx: 14, vy: 55, size: 3 },
  volcano: { count: 24, color: "#ffb02e", vx: 10, vy: -45, size: 2.5 },
  jungle: { count: 12, color: "#8fd14f", vx: 26, vy: 34, size: 5 },
  beach: { count: 14, color: "#fffbe8", vx: 30, vy: 6, size: 2 }
};

function drawAmbient(c, view, time) {
  const a = AMBIENT[G.mapId], w = view.w + 40, h = view.h + 40;
  const wrap = (v, m) => ((v % m) + m) % m;
  c.fillStyle = a.color;
  c.globalAlpha = 0.75;
  c.beginPath();
  for (let i = 0; i < a.count; i++) {
    const p = Math.abs(Math.sin(i * 78.233)), q = Math.abs(Math.sin(i * 39.425));
    const x = view.x - 20 + wrap(p * 4000 + time * a.vx * (0.6 + q) + Math.sin(time * 1.3 + i) * 18 - view.x, w);
    const y = view.y - 20 + wrap(q * 4000 + time * a.vy * (0.6 + p) - view.y, h);
    const r = a.size * (0.6 + p * 0.8);
    c.moveTo(x + r, y);
    c.ellipse(x, y, r, G.mapId === "jungle" ? r * 0.45 : r, G.mapId === "jungle" ? time + i : 0, 0, TAU);
  }
  c.fill();
  c.globalAlpha = 1;
}

const BURSTS = {
  pickup: { count: 10, color: "#ffe14a", reach: 55, life: 0.5, star: true },
  coin: { count: 14, color: "#ffd23f", reach: 70, life: 0.6, star: true },
  hit: { count: 10, color: "#c99bff", reach: 60, life: 0.45, star: true },
  dirt: { count: 12, color: "#8a5a2b", reach: 65, life: 0.5 },
  feathers: { count: 16, color: "#e8742a", reach: 95, life: 0.6 }
};

function drawBursts(c) {
  for (const raw of G.bursts) {
    const b = BURSTS[raw.kind], p = (G.time - raw.born) / b.life;
    if (p < 0 || p >= 1) continue;
    const at = onTrack(raw), out = b.reach * (1 - (1 - p) * (1 - p));
    c.globalAlpha = 1 - p * p;
    c.strokeStyle = "#fff";
    c.lineWidth = 5 * (1 - p);
    c.beginPath();
    c.arc(at.x, at.y, out * 0.7, 0, TAU);
    c.stroke();
    for (let i = 0; i < b.count; i++) {
      const a = i * TAU / b.count + raw.born * 7, d = out * (i % 2 ? 1 : 0.65);
      const x = at.x + Math.cos(a) * d, y = at.y + Math.sin(a) * d;
      if (b.star) star(c, x, y, 7 * (1 - p) + 2, b.color);
      else oval(c, x, y, 7 * (1 - p) + 2, 3.5 * (1 - p) + 1.5, i % 3 ? b.color : "#ffcf6a", a);
    }
  }
  c.globalAlpha = 1;
}

const TILE = 384;
const tiles = new Map();
let tileKey = "";

function paintGround(c, i, j, size) {
  const track = G.track, theme = track.theme, x = i * size, y = j * size;
  const near = (p, m) => p.x > x - m && p.x < x + size + m && p.y > y - m && p.y < y + size + m;
  c.fillStyle = theme.outer;
  c.fillRect(x - 2, y - 2, size + 4, size + 4);
  for (let gx = Math.floor(x / 130) - 1; gx * 130 < x + size; gx++) {
    for (let gy = Math.floor(y / 90) - 1; gy * 90 < y + size + 90; gy++) {
      const px = gx * 130 + (gy & 1) * 65, py = gy * 90;
      line(c, theme.ripple, 3, px, py, px + 16, py - 6, px + 32, py);
    }
  }
  const road = new Path2D();
  let open = false;
  for (const p of track.points) {
    if (near(p, 340)) {
      if (open) road.lineTo(p.x, p.y);
      else road.moveTo(p.x, p.y);
      open = true;
    } else open = false;
  }
  c.lineJoin = "round";
  c.lineCap = "round";
  c.strokeStyle = theme.ripple;
  c.globalAlpha = 0.35;
  c.lineWidth = TRACK.width + 74;
  c.stroke(road);
  c.globalAlpha = 1;
  c.strokeStyle = theme.edge;
  c.lineWidth = TRACK.width + 34;
  c.stroke(road);
  c.strokeStyle = theme.ground;
  c.lineWidth = TRACK.width;
  c.stroke(road);
  for (const p of track.specks) if (near(p, 10)) oval(c, p.x, p.y, 3 + p.h * 3, 2, theme.speck);
  for (let n = 0; n < track.points.length - 2; n += 5) {
    const p = track.points[n], q = track.points[n + 1];
    if (near(p, 40)) line(c, theme.speck, 6, p.x, p.y, q.x, q.y);
  }
  for (const d of track.litter) if (near(d, 50)) LITTER[theme.decor](c, d);
  for (const d of track.decor) if (near(d, 100)) DECOR[theme.decor](c, d, 0);
}

function drawBackground(c, view) {
  const m = c.getTransform(), k = m.a, size = TILE / k;
  const key = G.track.id + " " + k;
  if (key !== tileKey) {
    tiles.clear();
    tileKey = key;
  }
  const left = Math.floor(view.x / size), right = Math.floor((view.x + view.w) / size);
  const top = Math.floor(view.y / size), bottom = Math.floor((view.y + view.h) / size);
  const limit = (right - left + 3) * (bottom - top + 3);
  c.setTransform(1, 0, 0, 1, 0, 0);
  for (let i = left; i <= right; i++) {
    for (let j = top; j <= bottom; j++) {
      const id = i + "," + j;
      let tile = tiles.get(id);
      if (tile) tiles.delete(id);
      else {
        if (tiles.size >= limit) {
          const [old, spare] = tiles.entries().next().value;
          tiles.delete(old);
          tile = spare;
        } else tile = Object.assign(document.createElement("canvas"), { width: TILE, height: TILE });
        const g = tile.getContext("2d");
        g.setTransform(k, 0, 0, k, -i * TILE, -j * TILE);
        paintGround(g, i, j, size);
      }
      tiles.set(id, tile);
      c.drawImage(tile, i * TILE + Math.round(m.e), j * TILE + Math.round(m.f));
    }
  }
  c.setTransform(m.a, m.b, m.c, m.d, Math.round(m.e), Math.round(m.f));
}

function drawFlag(c, x, y, icon, color, time) {
  const wave = Math.sin(time * 4) * 5;
  line(c, INK, 10, x, y, x, y - 150);
  line(c, "#c9935a", 5, x, y, x, y - 150);
  c.fillStyle = color;
  c.strokeStyle = INK;
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(x, y - 150);
  c.quadraticCurveTo(x + 45, y - 160 + wave, x + 92, y - 146);
  c.lineTo(x + 92, y - 84);
  c.quadraticCurveTo(x + 45, y - 96 + wave, x, y - 82);
  c.closePath();
  c.fill();
  c.stroke();
  drawIcon(c, icon, x + 47, y - 118 + wave / 2, 58);
  oval(c, x, y - 154, 8, 8, "#ffd34d");
}

function drawHouse(c, x, y, lair) {
  const wall = lair ? "#8d4a3f" : "#ffe3ad", roof = lair ? "#4a1f26" : "#3f9a57";
  oval(c, x, y + 4, 100, 16, "#0003");
  c.strokeStyle = INK;
  c.lineWidth = 4;
  c.lineJoin = "round";
  const box = (fill, ...p) => {
    shape(c, fill, ...p);
    c.stroke();
  };
  box(wall, x - 75, y, x - 75, y - 85, x + 75, y - 85, x + 75, y);
  box(roof, x - 95, y - 80, x, y - 155, x + 95, y - 80);
  box(lair ? "#1b0d0d" : "#8a5528", x - 22, y, x - 22, y - 48, x, y - 62, x + 22, y - 48, x + 22, y);
  for (const side of [-1, 1]) {
    const wx = x + side * 48;
    box(lair ? "#ff5a36" : "#8fe0ff", wx - 15, y - 62, wx + 15, y - 62, wx + 15, y - 36, wx - 15, y - 36);
    line(c, INK, 3, wx, y - 62, wx, y - 36);
  }
  if (lair) {
    for (const side of [-1, 1]) {
      line(c, "#e4482f", 9, x + side * 20, y - 140, x + side * 40, y - 172);
      oval(c, x + side * 42, y - 178, 13, 11, "#e4482f", side * 0.5);
      shape(c, roof, x + side * 40, y - 192, x + side * 45, y - 176, x + side * 51, y - 190);
    }
  } else {
    oval(c, x, y - 108, 15, 15, "#fff6d8");
    heart(c, x, y - 108, 9, "#ff4f8b");
  }
}

function drawBase(c, s, lair, time) {
  const p = G.track.map(s, 165), x = p.x, y = p.y;
  drawHouse(c, x, y, lair);
  drawFlag(c, x + (lair ? 108 : -200), y + 10, lair ? "crab" : "hero", lair ? "#c8323c" : "#7fd36a", time);
  c.font = "bold 28px system-ui, sans-serif";
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.lineWidth = 6;
  c.strokeStyle = "#000";
  const name = lair ? "Логово Краба" : "Домик";
  c.strokeText(name, x, y + 40);
  c.fillStyle = "#fff";
  c.fillText(name, x, y + 40);
}

function mapPreview(id, width, height) {
  const track = buildTrack(id), theme = track.theme;
  const cv = Object.assign(document.createElement("canvas"), { width, height });
  const c = cv.getContext("2d");
  const points = [];
  for (let s = WORLD.start; s <= WORLD.finish; s += 100) points.push(track.map(s, TRACK.middle));
  const xs = points.map(p => p.x), ys = points.map(p => p.y);
  const left = Math.min(...xs), top = Math.min(...ys);
  const spanX = Math.max(...xs) - left, spanY = Math.max(...ys) - top;
  const k = Math.min((width - 40) / spanX, (height - 40) / (spanY || 1));
  const at = p => [(width - spanX * k) / 2 + (p.x - left) * k, (height - spanY * k) / 2 + (p.y - top) * k];
  c.fillStyle = theme.outer;
  c.fillRect(0, 0, width, height);
  const route = points.flatMap(at);
  line(c, theme.edge, 22, ...route);
  line(c, theme.ground, 16, ...route);
  oval(c, ...at(points[0]), 9, 9, "#2fbf60");
  oval(c, ...at(points[points.length - 1]), 9, 9, "#e8453c");
  return cv;
}

function drawCave(c, v, busy, left) {
  oval(c, v.x, v.y + 6, 62, 40, "#6d6258");
  oval(c, v.x - 26, v.y - 16, 26, 20, "#857a6f");
  oval(c, v.x + 30, v.y - 10, 24, 18, "#7a6f64");
  oval(c, v.x, v.y + 14, 34, 26, "#1b120c");
  if (busy) {
    eyes(c, v.x, v.y + 12, 10, true);
    c.font = "bold 20px system-ui, sans-serif";
    c.fillStyle = "#fff";
    c.textAlign = "center";
    c.fillText(Math.ceil(left) + " с", v.x, v.y - 42);
  }
}
/*
#---------
# FRAME
#---------
*/
function render(c, view, time) {
  const g = G, t = onTrack(g.turtle), cr = onTrack(g.crab);
  drawBackground(c, view);
  drawBase(c, 130, true, time);
  drawBase(c, g.finish + 140, false, time);
  for (const raw of g.caves) {
    if (Math.abs(raw.x - g.turtle.x) > 1600) continue;
    const busy = g.crab.state === "cave" && g.crab.x === raw.x;
    drawCave(c, onTrack(raw), busy, g.crab.t);
  }
  for (const raw of g.holes) {
    const h = onTrack(raw);
    oval(c, h.x, h.y + 10, 30, 15, "#0003");
    oval(c, h.x, h.y + 11, 22, 10, "#3a2510");
  }
  for (const raw of g.items) {
    if (raw.life < 3 && Math.floor(raw.life * 6) % 2) continue;
    const it = onTrack(raw), bob = Math.sin(time * 4 + raw.x) * 4;
    oval(c, it.x, it.y + 22, 18, 5, "#0002");
    oval(c, it.x, it.y + bob, 27, 27, INK);
    oval(c, it.x, it.y + bob, 24, 24, "#fff6d8");
    drawIcon(c, it.kind, it.x, it.y + bob, 36);
  }
  drawStrikeZones(c, time);
  drawPearls(c, time);
  for (const raw of g.gold) {
    if (Math.abs(raw.x - g.turtle.x) > 1600) continue;
    const p = onTrack(raw);
    oval(c, p.x, p.y + 16, 13, 4, "#0003");
    drawIcon(c, "money", p.x, p.y + Math.sin(time * 5 + raw.x) * 3, 30);
  }
  drawCoin(c, time);
  drawDust(c, t, time);
  c.globalAlpha = g.fx.invis > 0 ? 0.35 : 1;
  oval(c, t.x, t.y + 24, 30, 7, "#0003");
  heroSticker(c, t, time);
  c.globalAlpha = 1;
  if (g.fx.shield > 0) {
    oval(c, t.x, t.y - 7, 50, 48, "#7fe3ff55");
    c.strokeStyle = "#fff";
    c.lineWidth = 2;
    c.stroke();
  }
  if (g.fx.magnet > 0) drawIcon(c, "magnet", t.x, t.y - 66, 24);
  const foes = [{ e: cr, draw: drawCrab, icon: "crab", s: g.crab.x }];
  if (g.crab2) foes.unshift({ e: onTrack(g.crab2), draw: drawCrab, icon: "crab", s: g.crab2.x });
  if (g.rip) foes.unshift({ e: onTrack(g.rip), draw: drawRip, icon: "rip", s: g.rip.x });
  drawBum(c, time);
  for (const f of foes) drawEnemy(c, f.e, f.draw, time);
  if (g.fx.net > 0) for (const f of foes) if (f.e.state !== "cave") drawIcon(c, "net", f.e.x, f.e.y + 8, 44);
  if (g.rak) drawRak(c, onTrack(g.rak), time);
  for (const raw of g.shots) {
    const p = onTrack(raw);
    c.save();
    c.translate(p.x, p.y);
    c.rotate(p.spin);
    drawIcon(c, "octo", 0, 0, 36);
    c.restore();
  }
  drawRoosters(c, time);
  drawAmbient(c, view, time);
  drawDark(c, view, t);
  drawBursts(c);
  c.font = "bold 20px system-ui, sans-serif";
  c.textAlign = "center";
  for (const raw of g.msgs) {
    const m = onTrack(raw), y = m.y - (1.3 - m.t) * 30;
    c.lineWidth = 4;
    c.strokeStyle = "#000a";
    c.strokeText(m.text, m.x, y);
    c.fillStyle = "#fff";
    c.fillText(m.text, m.x, y);
  }
  for (const f of foes) {
    const { e } = f;
    const inside = e.x > view.x - 20 && e.x < view.x + view.w + 20 && e.y > view.y - 20 && e.y < view.y + view.h + 20;
    if (e.state === "cave" || inside) continue;
    const x = clamp(e.x, view.x + 44, view.x + view.w - 44);
    const y = clamp(e.y, view.y + view.h * 0.22, view.y + view.h * 0.7);
    oval(c, x, y, 30, 30, "#000a");
    drawIcon(c, f.icon, x, y - 6, 34);
    c.font = "bold 13px system-ui, sans-serif";
    c.fillStyle = "#fff";
    c.fillText(Math.abs(Math.round((g.turtle.x - f.s) / 10)) + " м", x, y + 19);
  }
}
