/*
#---------
# STICKERS
#---------
*/
const layers = [document.createElement("canvas"), document.createElement("canvas")];
const INK = "#2a1a22";
const sprites = new Map();

function outline(out, size, k, draw, thick) {
  const [raw, ink] = layers;
  for (const layer of [raw, ink, out]) layer.width = layer.height = size;
  const a = raw.getContext("2d"), b = ink.getContext("2d"), o = out.getContext("2d");
  a.setTransform(k, 0, 0, k, size / 2, size * 0.65);
  draw(a);
  b.drawImage(raw, 0, 0);
  b.globalCompositeOperation = "source-in";
  b.fillStyle = INK;
  b.fillRect(0, 0, size, size);
  const r = thick * k;
  for (let i = 0; i < 8; i++) o.drawImage(ink, Math.cos(i * Math.PI / 4) * r, Math.sin(i * Math.PI / 4) * r);
  o.drawImage(raw, 0, 0);
}

function sticker(c, x, y, key, draw, box = 200, thick = 2.6) {
  const m = c.getTransform(), k = Math.min(Math.hypot(m.a, m.b), 2);
  const size = Math.ceil(box * k), id = key + "|" + size;
  let sprite = sprites.get(id);
  if (!sprite) {
    if (sprites.size > 160) sprites.clear();
    sprite = document.createElement("canvas");
    outline(sprite, size, k, draw, thick);
    sprites.set(id, sprite);
  }
  c.drawImage(sprite, x - box / 2, y - box * 0.65, size / k, size / k);
}

const FRAMES = 8;
const frameOf = phase => ((Math.floor(phase / (Math.PI * 2) * FRAMES) % FRAMES) + FRAMES) % FRAMES;
const phaseOf = frame => frame / FRAMES * Math.PI * 2;

/*
#---------
# SHAPES
#---------
*/
function shape(c, fill, ...p) {
  c.fillStyle = fill;
  c.beginPath();
  c.moveTo(p[0], p[1]);
  for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
  c.closePath();
  c.fill();
}

function star(c, x, y, r, fill) {
  const p = [];
  for (let i = 0; i < 10; i++) {
    const a = i * Math.PI / 5 - Math.PI / 2, d = i % 2 ? r * 0.45 : r;
    p.push(x + Math.cos(a) * d, y + Math.sin(a) * d);
  }
  shape(c, fill, ...p);
}

function heart(c, x, y, r, fill) {
  oval(c, x - r * 0.45, y - r * 0.2, r * 0.55, r * 0.55, fill);
  oval(c, x + r * 0.45, y - r * 0.2, r * 0.55, r * 0.55, fill);
  shape(c, fill, x - r * 0.98, y, x + r * 0.98, y, x, y + r);
}

function octopus(c) {
  for (let i = 0; i < 5; i++) line(c, "#b65ad6", 6, -12 + i * 6, 6, -18 + i * 9, 14, -16 + i * 8, 19);
  oval(c, 0, -4, 16, 16, "#c873e6");
  oval(c, -6, -12, 5, 3, "#e3a8f5", -0.5);
  eyes(c, 0, -3, 7, false);
}

function web(c) {
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4;
    line(c, "#7ddc6a", 3, 0, 0, Math.cos(a) * 20, Math.sin(a) * 20);
  }
  for (const r of [8, 15]) {
    const p = [];
    for (let i = 0; i <= 8; i++) p.push(Math.cos(i * Math.PI / 4) * r, Math.sin(i * Math.PI / 4) * r);
    line(c, "#b6f29f", 2.5, ...p);
  }
}
/*
#---------
# ICONS
#---------
*/
const ICONS = {
  hole(c) {
    oval(c, 0, 4, 21, 13, "#d9a55b");
    oval(c, 0, 5, 14, 8, "#3a2510");
    oval(c, -15, -8, 4, 3, "#d9a55b");
    oval(c, 13, -11, 3, 3, "#d9a55b");
  },
  octo: octopus,
  shovel(c) {
    line(c, "#b8793a", 6, 14, -16, -4, 4);
    line(c, "#8a5528", 5, 9, -19, 18, -11);
    shape(c, "#cfd8e3", -8, -2, 4, 10, -8, 21, -20, 19, -19, 8);
    line(c, "#fff", 2.5, -15, 10, -14, 15);
  },
  turbo(c) {
    shape(c, "#ff8a1f", -12, 6, -21, 21, -6, 12);
    shape(c, "#ffd23f", -11, 8.5, -16, 16, -8.5, 11);
    shape(c, "#e8453c", -16, 0, -5, -6, -3, 6);
    shape(c, "#e8453c", 0, 16, 6, 5, -6, 3);
    oval(c, 3, -3, 19, 10, "#eef4ff", -Math.PI / 4);
    shape(c, "#e8453c", 10, -19, 20, -20, 19, -10);
    oval(c, 6, -6, 5, 5, "#3aa7e0");
  },
  shield(c) {
    shape(c, "#3fb6f0", 0, -21, 18, -14, 15, 7, 0, 21, -15, 7, -18, -14);
    shape(c, "#8fe0ff", 0, -15, 12, -10, 10, 5, 0, 14);
  },
  rak(c) {
    c.rotate(-Math.PI / 2);
    c.scale(0.52, 0.52);
    drawRak(c, { x: -6, y: 0 }, 0);
  },
  net: web,
  invis(c) {
    c.fillStyle = "#f4f6ff";
    c.beginPath();
    c.arc(0, -4, 16, Math.PI, 0);
    c.lineTo(16, 18);
    for (let i = 0; i < 4; i++) c.lineTo(16 - i * 8 - 4, i % 2 ? 18 : 11);
    c.lineTo(-16, 18);
    c.fill();
    oval(c, -6, -5, 3.5, 5, "#222");
    oval(c, 6, -5, 3.5, 5, "#222");
    oval(c, 0, 5, 3, 4, "#222");
  },
  magnet(c) {
    c.strokeStyle = "#e8453c";
    c.lineWidth = 11;
    c.lineCap = "butt";
    c.beginPath();
    c.moveTo(-12, -12);
    c.lineTo(-12, 3);
    c.arc(0, 3, 12, Math.PI, 0, true);
    c.lineTo(12, -12);
    c.stroke();
    shape(c, "#eef4ff", -17.5, -21, -6.5, -21, -6.5, -12, -17.5, -12);
    shape(c, "#eef4ff", 6.5, -21, 17.5, -21, 17.5, -12, 6.5, -12);
  },
  bolt(c) {
    shape(c, "#ffe23f", 4, -23, -15, 4, -3, 4, -7, 23, 15, -6, 2, -6, 10, -23);
  },
  pause(c) {
    line(c, "#fff", 8, -8, -13, -8, 13);
    line(c, "#fff", 8, 8, -13, 8, 13);
  },
  crab(c) {
    c.scale(0.37, 0.37);
    drawCrab(c, { x: 0, y: 12, state: "chase", walk: 0 }, 0);
  },
  rip(c) {
    c.scale(0.55, 0.55);
    drawRip(c, { x: 0, y: 14, dir: 0, state: "chase", walk: 0, air: 0 }, 0);
  },
  rooster(c) {
    c.scale(0.44, 0.44);
    drawRooster(c, 0, 10, 0);
  },
  pearl(c) {
    shape(c, "#ff8fb1", -20, 6, -17, -8, -8, -17, 0, -19, 8, -17, 17, -8, 20, 6, 8, 16, -8, 16);
    for (const x of [-11, 0, 11]) line(c, "#e0638c", 2, 0, 14, x * 1.4, -9);
    oval(c, 0, 7, 9, 9, "#fff");
    oval(c, -3, 4, 3, 3, "#cfe8ff");
  },
  medal(c) {
    star(c, 0, 1, 21, "#ffd23f");
    oval(c, -5, -4, 3, 3, "#fff3b0");
  },
  back(c) {
    shape(c, "#fff", 14, -20, -20, 0, 14, 20);
  },
  play(c) {
    shape(c, "#fff", -14, -20, 20, 0, -14, 20);
  },
  coin(c) {
    oval(c, 0, 0, 20, 20, "#7d4a22");
    oval(c, 0, -1, 17, 17, "#d98a4b");
    oval(c, 0, -1, 11, 11, "#b96a32");
    star(c, 0, -1, 9, "#ffd9b0");
  },
  money(c) {
    oval(c, 0, 0, 20, 20, "#c98a12");
    oval(c, 0, -1, 17, 17, "#ffd23f");
    shape(c, "#e09a14", 0, -13, 10, -7, 10, 5, 0, 11, -10, 5, -10, -7);
    shape(c, "#fff3b0", 0, -7, 5, -4, 5, 2, 0, 5, -5, 2, -5, -4);
  },
  bag(c) {
    line(c, "#8a4b1d", 5, -9, -8, -8, -18, 8, -18, 9, -8);
    shape(c, "#e0913a", -17, -10, 17, -10, 21, 20, -21, 20);
    oval(c, 0, 5, 8, 8, "#ffd23f");
    oval(c, 0, 5, 3.5, 3.5, "#c98a12");
  },
  badge(c) {
    shape(c, "#e23b3b", -13, -22, -2, -22, 6, -2, -5, 0);
    shape(c, "#3a8ee6", 13, -22, 2, -22, -6, -2, 5, 0);
    oval(c, 0, 7, 16, 16, "#c98a12");
    oval(c, 0, 6, 13, 13, "#ffd23f");
    star(c, 0, 6, 9, "#fff");
  },
  bomzh(c) {
    c.scale(0.55, 0.55);
    drawBomzh(c, { x: 0, y: 10, dir: 0, walk: 0 }, 0);
  },
  hero(c) {
    c.scale(0.6, 0.6);
    drawTurtle(c, { x: 0, y: 0, dir: 0, moving: false }, 0);
  },
  map(c) {
    shape(c, "#f6e2ad", -20, -14, -7, -19, 7, -13, 20, -18, 20, 14, 7, 19, -7, 13, -20, 18);
    shape(c, "#dfc27f", -7, -19, 7, -13, 7, 19, -7, 13);
    line(c, "#e8453c", 3, -13, 9, -4, -3, 5, 4, 13, -8);
    oval(c, 13, -8, 4, 4, "#e8453c");
  },
  fire(c) {
    shape(c, "#ff6a1f", 2, -23, 10, -8, 16, -12, 17, 8, 8, 20, -8, 20, -17, 8, -13, -6, -7, -1, -7, -12);
    shape(c, "#ffd23f", 1, -4, 8, 8, 4, 18, -5, 18, -8, 9);
  },
  trophy(c) {
    line(c, "#e9a91c", 4, -14, -13, -20, -12, -18, -2, -9, 2);
    line(c, "#e9a91c", 4, 14, -13, 20, -12, 18, -2, 9, 2);
    shape(c, "#ffd23f", -14, -19, 14, -19, 11, 0, 4, 7, -4, 7, -11, 0);
    shape(c, "#e9a91c", -3, 6, 3, 6, 4, 14, -4, 14);
    shape(c, "#b8793a", -12, 13, 12, 13, 12, 21, -12, 21);
    star(c, 0, -8, 7, "#fff3b0");
  },
  gear(c) {
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      line(c, "#c4cfdd", 8, 0, 0, Math.cos(a) * 17, Math.sin(a) * 17);
    }
    oval(c, 0, 0, 14, 14, "#c4cfdd");
    oval(c, 0, 0, 6, 6, "#46566b");
  },
  book(c) {
    shape(c, "#3aa7e0", -21, -14, 0, -9, 21, -14, 21, 16, 0, 21, -21, 16);
    shape(c, "#fff", -17, -18, 0, -12, 0, 16, -17, 11);
    shape(c, "#e6edf7", 17, -18, 0, -12, 0, 16, 17, 11);
  },
  target(c) {
    oval(c, 0, 0, 20, 20, "#e8453c");
    oval(c, 0, 0, 13, 13, "#fff");
    oval(c, 0, 0, 6, 6, "#e8453c");
  },
  palm(c) {
    line(c, "#a5672e", 7, -3, 21, -1, 4, 4, -8);
    for (let j = 0; j < 5; j++) {
      const a = j * Math.PI * 2 / 5;
      oval(c, 4 + Math.cos(a) * 11, -8 + Math.sin(a) * 7, 13, 5, j % 2 ? "#2e7d32" : "#56bf55", a * 0.55);
    }
  }
};
const iconCache = {}, urlCache = {};

function iconFit(name) {
  const c = Object.assign(document.createElement("canvas"), { width: 200, height: 200 }).getContext("2d", { willReadFrequently: true });
  c.translate(100, 100);
  ICONS[name](c);
  const data = c.getImageData(0, 0, 200, 200).data;
  let left = 200, right = 0, top = 200, bottom = 0;
  for (let y = 0; y < 200; y++) {
    for (let x = 0; x < 200; x++) {
      if (data[(y * 200 + x) * 4 + 3] < 40) continue;
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y);
    }
  }
  const scale = Math.min(1, 44 / Math.max(right - left + 1, bottom - top + 1));
  return { scale, x: 100 - (left + right + 1) / 2, y: 100 - (top + bottom + 1) / 2 };
}

function iconSprite(name) {
  if (!iconCache[name]) {
    const cv = Object.assign(document.createElement("canvas"), { width: 112, height: 112 });
    const c = cv.getContext("2d"), fit = iconFit(name);
    c.setTransform(2, 0, 0, 2, 56, 56);
    sticker(c, 0, 8, "icon " + name, a => {
      a.translate(0, -8);
      a.scale(fit.scale, fit.scale);
      a.translate(fit.x, fit.y);
      ICONS[name](a);
    }, 56, 2.4);
    iconCache[name] = cv;
  }
  return iconCache[name];
}

function iconURL(name) {
  return urlCache[name] || (urlCache[name] = iconSprite(name).toDataURL());
}

function drawIcon(c, name, x, y, size) {
  c.drawImage(iconSprite(name), x - size * 0.6, y - size * 0.6, size * 1.2, size * 1.2);
}
