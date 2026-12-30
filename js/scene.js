/*
#---------
# THEMES
#---------
*/
const SCENES = {
  beach: { sky: ["#5b3a8e", "#ff7a59", "#ffd27a"], sun: "#fff1b8", far: "#7a3f7a", near: "#4d2f63" },
  jungle: { sky: ["#0f4c5c", "#2a9d8f", "#e9d98a"], sun: "#fff6c2", far: "#24705a", near: "#174d3c" },
  snow: { sky: ["#10224a", "#3b6fb0", "#bfe3f5"], sun: "#f4fbff", far: "#8fb4d9", near: "#5c87b8" },
  volcano: { sky: ["#1c0710", "#7a1620", "#f2661f"], sun: "#ffb347", far: "#3d1520", near: "#22090f" }
};
/*
#---------
# SCENE
#---------
*/
const scene = document.querySelector("#scene"), sceneCtx = scene.getContext("2d");
const loop = (v, m) => ((v % m) + m) % m;

function ridge(c, w, shift, base, height, step, color) {
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(0, base);
  const first = Math.floor(shift / step);
  for (let i = first - 1; i * step - shift < w + step; i++) {
    const x = i * step - shift, top = base - height * (0.45 + 0.55 * Math.abs(Math.sin(i * 12.9898)));
    c.quadraticCurveTo(x, top, x + step / 2, top);
    c.quadraticCurveTo(x + step, top, x + step, base - height * 0.15);
  }
  c.lineTo(w, base);
  c.closePath();
  c.fill();
}

function backdrop(c, w, id, time) {
  const s = SCENES[id];
  const sky = c.createLinearGradient(0, 0, 0, 112);
  s.sky.forEach((color, i) => sky.addColorStop(i / 2, color));
  c.fillStyle = sky;
  c.fillRect(0, 0, w, 112);
  const sx = w * 0.72, sy = id === "snow" ? 38 : 66;
  oval(c, sx, sy, 44, 44, s.sun + "22");
  oval(c, sx, sy, 27, 27, s.sun);
  if (id === "snow") oval(c, sx - 9, sy - 5, 21, 21, "#2b5590");
  if (id === "volcano") {
    const x = w * 0.32;
    shape(c, s.far, x - 130, 112, x - 26, 34, x + 26, 34, x + 130, 112);
    shape(c, "#ff7a1f", x - 26, 34, x - 12, 30, x, 36, x + 14, 30, x + 26, 34, x + 16, 48, x + 6, 40, x - 6, 66, x - 16, 42);
    for (let i = 0; i < 4; i++) {
      const p = loop(time * 0.25 + i / 4, 1);
      c.globalAlpha = 0.45 * (1 - p);
      oval(c, x + p * 40, 30 - p * 30, 9 + p * 18, 7 + p * 14, "#4a3040");
    }
    c.globalAlpha = 1;
  }
  ridge(c, w, time * 8, 112, id === "volcano" ? 30 : 48, 90, s.far);
  ridge(c, w, time * 22, 116, 28, 64, s.near);
}

function ground(c, w, id, time) {
  const theme = MAPS[id], run = time * 190;
  c.fillStyle = theme.outer;
  c.fillRect(0, 108, w, 112);
  for (let x = -loop(run * 0.5, 70); x < w; x += 70) line(c, theme.ripple, 2.5, x, 127, x + 12, 122, x + 24, 127);
  const gap = 130, moved = run * 0.55;
  c.save();
  for (let i = Math.floor(moved / gap) - 1; i * gap - moved < w + gap; i++) {
    const d = { x: i * gap - moved + Math.abs(Math.sin(i * 7.3)) * 40, y: 108, h: Math.abs(Math.sin(i * 3.1)), i: loop(i, 12) };
    c.save();
    c.translate(d.x, d.y);
    c.scale(0.62, 0.62);
    DECOR[theme.decor](c, { ...d, x: 0, y: 0 }, time);
    c.restore();
  }
  c.restore();
  c.fillStyle = theme.edge;
  c.fillRect(0, 134, w, 86);
  c.fillStyle = theme.ground;
  c.fillRect(0, 141, w, 79);
  for (let i = Math.floor(run / 46) - 1; i * 46 - run < w + 46; i++) {
    const h = Math.abs(Math.sin(i * 91.7));
    oval(c, i * 46 - run, 148 + h * 66, 3 + h * 3, 2, theme.speck);
  }
  for (let i = Math.floor(run / 170) - 1; i * 170 - run < w + 170; i++) {
    const h = Math.abs(Math.sin(i * 53.3));
    LITTER[theme.decor](c, { x: i * 170 - run, y: h > 0.5 ? 209 : 154, h, k: loop(i, 3) });
  }
}

function chase(c, w, time) {
  const hx = w * 0.74 + Math.sin(time * 1.7) * 7, cx = w * 0.25 + Math.sin(time * 1.7 - 1.2) * 16;
  for (let i = 0; i < 7; i++) {
    const p = loop(time * 2.2 + i / 7, 1);
    c.globalAlpha = 0.55 * (1 - p);
    oval(c, hx - 28 - p * 62, 190 - p * 14 - (i % 3) * 3, 4 + p * 10, 3 + p * 8, "#fff");
    oval(c, cx - 52 - p * 70, 194 - p * 18 - (i % 2) * 5, 6 + p * 15, 5 + p * 11, "#fff");
  }
  c.globalAlpha = 0.6;
  for (let i = 0; i < 5; i++) {
    const x = hx - 46 - loop(time * 260 + i * 37, 90);
    line(c, "#fff", 2.5, x, 146 + i * 11, x + 22, 146 + i * 11);
  }
  c.globalAlpha = 1;
  const hop = Math.abs(Math.sin(time * 10));
  oval(c, hx, 196, 34 - hop * 6, 7, "#0004");
  c.save();
  c.translate(hx, 168 - hop * 9);
  c.scale(1.3, 1.3);
  heroSticker(c, { x: 0, y: 0, dir: 0, moving: true }, time);
  c.restore();
  for (let i = 0; i < 2; i++) {
    const p = loop(time * 1.6 + i / 2, 1);
    c.globalAlpha = 1 - p;
    oval(c, hx - 12 - p * 28 - i * 8, 130 - p * 16 + p * p * 30, 3, 5, "#8fd8ff", 0.8);
  }
  c.globalAlpha = 1;
  oval(c, cx, 200, 70, 10, "#0004");
  c.save();
  c.translate(cx, 169 - Math.abs(Math.sin(time * 8)) * 6);
  c.rotate(0.08);
  c.scale(1.15, 1.15);
  foeSticker(c, { x: 0, y: 0, dir: 0, state: "chase", walk: time * 14, air: 0 }, drawCrab, time, 0);
  c.restore();
}

function weather(c, w, id, time) {
  const a = AMBIENT[id];
  c.fillStyle = a.color;
  c.globalAlpha = 0.7;
  for (let i = 0; i < a.count / 2; i++) {
    const p = Math.abs(Math.sin(i * 78.233)), q = Math.abs(Math.sin(i * 39.425));
    const x = loop(p * 4000 - time * (60 + q * 60), w);
    const y = loop(q * 4000 + time * a.vy * (0.6 + p), 220);
    const r = a.size * (0.5 + p * 0.6);
    c.fillRect(x, y, r, r);
  }
  c.globalAlpha = 1;
}

function drawScene(time) {
  const width = scene.clientWidth, height = scene.clientHeight;
  if (!width || !height) return;
  const dpr = size.dpr, W = Math.round(width * dpr), H = Math.round(height * dpr);
  if (scene.width !== W || scene.height !== H) {
    scene.width = W;
    scene.height = H;
  }
  const c = sceneCtx, k = Math.min(width / 330, height / 140);
  const w = width / k, top = height / k - 220;
  c.setTransform(dpr * k, 0, 0, dpr * k, 0, dpr * k * top);
  if (top > 0) {
    c.fillStyle = SCENES[mapId].sky[0];
    c.fillRect(0, -top - 1, w, top + 2);
  }
  backdrop(c, w, mapId, time);
  ground(c, w, mapId, time);
  chase(c, w, time);
  weather(c, w, mapId, time);
}
