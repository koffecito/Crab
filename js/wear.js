/*
#---------
# HEROES
#---------
*/
const sideOf = t => Math.cos(t.dir) < -0.01 ? -1 : 1;

function pose(c, t) {
  c.save();
  c.translate(t.x, t.y);
  c.scale(sideOf(t), 1);
}

function drawFrog(c, t, time) {
  const step = t.moving ? Math.sin(time * 14) * 6 : 0;
  pose(c, t);
  line(c, "#3f9b34", 8, -10, 10, -24 + step, 20, -12 + step, 27);
  line(c, "#3f9b34", 8, 10, 10, 24 - step, 20, 30 - step, 27);
  oval(c, 0, 0, 25, 20, "#5cc247");
  oval(c, 3, 7, 15, 10, "#d8f2a0");
  for (const x of [1, 21]) {
    oval(c, x, -20, 10, 10, "#5cc247");
    oval(c, x + 1, -21, 6.5, 7, "#fff");
    oval(c, x + 3, -20, 3, 3.5, "#111");
  }
  line(c, "#1f5c1b", 2.5, -2, -3, 11, 3, 23, -4);
  oval(c, -10, -6, 4, 3, "#3f9b34");
  c.restore();
}

function drawDuck(c, t, time) {
  const step = t.moving ? Math.sin(time * 17) * 6 : 0;
  pose(c, t);
  line(c, "#f28c18", 5, -6, 14, -8 + step, 24, step, 24);
  line(c, "#f28c18", 5, 8, 14, 6 - step, 24, 15 - step, 24);
  shape(c, "#f7c52b", -18, -6, -36, -18, -30, 6);
  oval(c, -3, 3, 25, 17, "#ffd93b");
  oval(c, -7, 3, 13, 8, "#f7c52b", 0.25);
  oval(c, 15, -17, 14, 14, "#ffd93b");
  oval(c, 31, -13, 10, 5, "#f28c18");
  line(c, "#b9610c", 1.5, 25, -13, 40, -13);
  oval(c, 20, -20, 3, 3.5, "#111");
  c.restore();
}

function drawPenguin(c, t, time) {
  const step = t.moving ? Math.sin(time * 15) * 5 : 0;
  pose(c, t);
  oval(c, -8 + step, 25, 9, 5, "#f59a23");
  oval(c, 11 - step, 25, 9, 5, "#f59a23");
  oval(c, 0, -2, 21, 29, "#27364f");
  oval(c, 6, 4, 13, 20, "#fff");
  oval(c, -16, 2, 7, 17, "#1b2639", 0.4 + step / 30);
  oval(c, 3, -15, 6, 7, "#fff");
  oval(c, 15, -15, 6, 7, "#fff");
  oval(c, 5, -14, 3, 3.5, "#111");
  oval(c, 17, -14, 3, 3.5, "#111");
  shape(c, "#f59a23", 9, -8, 25, -4, 10, 1);
  c.restore();
}

function drawCat(c, t, time) {
  const step = t.moving ? Math.sin(time * 16) * 6 : 0;
  pose(c, t);
  line(c, "#d9822b", 7, -20, 8, -34, -2, -32, -20 + step);
  for (const [x, s] of [[-14, 1], [-3, -1], [8, 1], [17, -1]]) line(c, "#d9822b", 7, x, 10, x + step * s, 24);
  oval(c, -3, 6, 24, 15, "#f29d38");
  for (const x of [-14, -5, 4]) line(c, "#c46d1c", 3, x, -7, x + 2, 1);
  shape(c, "#f29d38", 3, -18, 4, -37, 17, -26);
  shape(c, "#f29d38", 19, -26, 32, -37, 32, -17);
  shape(c, "#ff9db0", 7, -23, 8, -31, 13, -26);
  shape(c, "#ff9db0", 23, -26, 29, -31, 28, -23);
  oval(c, 17, -14, 17, 15, "#f29d38");
  oval(c, 20, -7, 9, 6, "#ffe2b8");
  oval(c, 12, -17, 3, 4, "#111");
  oval(c, 25, -17, 3, 4, "#111");
  oval(c, 21, -10, 3, 2, "#c4455f");
  line(c, "#7a4210", 1.5, 27, -8, 39, -11);
  line(c, "#7a4210", 1.5, 27, -5, 38, -3);
  c.restore();
}

function drawHamster(c, t, time) {
  const step = t.moving ? Math.sin(time * 20) * 5 : 0;
  pose(c, t);
  oval(c, -10 + step, 20, 7, 5, "#f3a4a0");
  oval(c, 13 - step, 20, 7, 5, "#f3a4a0");
  oval(c, -24, 4, 6, 4, "#f3a4a0");
  oval(c, -1, 0, 25, 22, "#e3a45c");
  oval(c, 6, 8, 16, 12, "#fff0d4");
  oval(c, 3, -20, 7, 8, "#e3a45c");
  oval(c, 3, -20, 4, 5, "#f3a4a0");
  oval(c, 21, -19, 7, 8, "#e3a45c");
  oval(c, 21, -19, 4, 5, "#f3a4a0");
  oval(c, 19, -1, 11, 9, "#fff0d4");
  oval(c, 9, -8, 3, 4, "#111");
  oval(c, 22, -8, 3, 4, "#111");
  oval(c, 26, -1, 3, 2.5, "#c4455f");
  c.fillStyle = "#fff";
  c.fillRect(21, 3, 4, 5);
  c.fillRect(26, 3, 4, 5);
  c.restore();
}

Object.assign(HEROES, { frog: drawFrog, duck: drawDuck, penguin: drawPenguin, cat: drawCat, hamster: drawHamster });
/*
#---------
# HATS
#---------
*/
const HEADS = {
  turtle: [31, -17, 0.8], chicken: [15, -31, 0.8], beaver: [15, -29, 1], worm: [17, -17, 1], nut: [0, -31, 1.1], seed: [0, -38, 0.85],
  frog: [11, -28, 0.95], duck: [15, -29, 0.9], penguin: [3, -29, 1], cat: [17, -27, 1], hamster: [11, -23, 1]
};

const HAT_ART = {
  cap(c) {
    oval(c, 15, -2, 11, 3.5, "#c22d2d");
    shape(c, "#e23b3b", -13, 0, -11, -11, 0, -15, 11, -11, 13, 0);
    oval(c, 0, -15, 3, 2.5, "#fff");
  },
  bandana(c) {
    shape(c, "#2f6fd6", -14, 2, -10, -9, 2, -12, 13, -6, 15, 2);
    line(c, "#2f6fd6", 5, -12, 0, -24, 6);
    line(c, "#2f6fd6", 5, -12, 0, -22, -5);
    for (const [x, y] of [[-6, -4], [2, -7], [8, -2]]) oval(c, x, y, 1.8, 1.8, "#fff");
  },
  party(c) {
    shape(c, "#8b4fd6", -10, 1, 1, -26, 11, 1);
    line(c, "#ffd23f", 3, -6, -7, 8, -5);
    line(c, "#ffd23f", 3, -2, -16, 5, -15);
    oval(c, 1, -27, 4.5, 4.5, "#ff5c8a");
  },
  pirate(c) {
    shape(c, "#23232b", -20, 1, -13, -13, 0, -17, 13, -13, 20, 1);
    line(c, "#e8c04a", 2.5, -18, 0, 18, 0);
    oval(c, 0, -8, 4.5, 4, "#fff");
    line(c, "#fff", 2, -5, -3, 5, -5);
  },
  tophat(c) {
    oval(c, 0, 0, 18, 4.5, "#1c1c26");
    shape(c, "#2a2a38", -11, -1, -12, -25, 12, -25, 11, -1);
    line(c, "#e23b3b", 5, -10, -6, 10, -6);
  },
  crown(c) {
    shape(c, "#ffd23f", -13, 2, -15, -16, -7, -7, 0, -20, 7, -7, 15, -16, 13, 2);
    line(c, "#d99a12", 4, -11, 0, 11, 0);
    oval(c, 0, -5, 3, 3, "#e23b3b");
    for (const [x, y] of [[-15, -17], [0, -21], [15, -17]]) oval(c, x, y, 2.5, 2.5, "#fff3b0");
  }
};

function drawHat(c, hero, hat) {
  if (!HAT_ART[hat]) return;
  const [x, y, k] = HEADS[hero];
  c.save();
  c.translate(x, y);
  c.scale(k, k);
  HAT_ART[hat](c);
  c.restore();
}

function drawHero(c, hero, hat, t, time) {
  HEROES[hero](c, t, time);
  pose(c, t);
  drawHat(c, hero, hat);
  c.restore();
}
/*
#---------
# TRAILS
#---------
*/
function drawPuff(c, trail, x, y, age, i) {
  const fade = Math.max(0, 1 - age);
  c.globalAlpha = fade;
  if (trail === "bubbles") {
    c.strokeStyle = "#d8f6ff";
    c.lineWidth = 2;
    c.beginPath();
    c.arc(x, y - age * 22 + (i % 3 - 1) * 6, 4 + (i % 3) * 2 + age * 3, 0, TAU);
    c.stroke();
  } else if (trail === "hearts") {
    heart(c, x, y - age * 24 + (i % 3 - 1) * 5, 6 + (i % 2) * 2, i % 2 ? "#ff4f8b" : "#ff8fb4");
  } else if (trail === "stars") {
    star(c, x, y - 6 + (i % 3 - 1) * 9 + age * 6, 5 + fade * 5, i % 2 ? "#ffe23f" : "#fff6c2");
  } else if (trail === "fire") {
    oval(c, x, y - age * 14, 4 + fade * 9, 4 + fade * 8, "#ff5a1f");
    oval(c, x, y - age * 14, 2 + fade * 5, 2 + fade * 5, "#ffd23f");
  } else if (trail === "rainbow") {
    ["#ff4d4d", "#ffd23f", "#4fd65f", "#3aa8ff", "#a86bff"].forEach((color, n) => oval(c, x, y - 20 + n * 6, 8, 3.6, color));
  } else {
    c.globalAlpha = 0.6 * fade;
    oval(c, x, y - age * 8, 5 + age * 10, 4 + age * 8, "#fff");
  }
  c.globalAlpha = 1;
}
/*
#---------
# PREVIEW
#---------
*/
function itemPicture(kind, id) {
  const cv = Object.assign(document.createElement("canvas"), { width: 160, height: 160 }), c = cv.getContext("2d");
  const still = { x: 0, y: 0, dir: 0, moving: false };
  c.scale(1.6, 1.6);
  if (kind === "trail") {
    c.fillStyle = "#2b6c86";
    c.beginPath();
    c.ellipse(50, 50, 46, 46, 0, 0, TAU);
    c.fill();
    for (let i = 5; i >= 0; i--) drawPuff(c, id, 82 - i * 12, 54 + Math.sin(i * 2) * 4, i / 7, i);
  } else if (kind === "hat") {
    sticker(c, 50, 58, "hat " + skin + " " + id, a => drawHero(a, skin, id, still, 0), 130);
  } else {
    sticker(c, 50, 58, "item " + id, a => HEROES[id](a, still, 0), 130);
  }
  return cv;
}
