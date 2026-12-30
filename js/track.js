/*
#---------
# MAPS
#---------
*/
const MAPS = {
  beach: {
    name: "Пляж", path: [900, [35], 500, [-70], 600, [70], 500, [-35]],
    outer: "#1786a8", ripple: "#7fd8e6", edge: "#fff3cf", ground: "#f2d492", speck: "#d9b56c", decor: "palm"
  },
  jungle: {
    name: "Джунгли", path: [500, [60], 200, [-120], 250, [120], 250, [-120], 200, [60]],
    outer: "#1f5c2e", ripple: "#2f7a3c", edge: "#5d8a34", ground: "#c49a62", speck: "#9c7540", decor: "tree"
  },
  snow: {
    name: "Снега", path: [800, [-90], 200, [90], 400, [90], 200, [-90]],
    outer: "#2c5f8f", ripple: "#8fc3e8", edge: "#b9ddf2", ground: "#f4f9ff", speck: "#c6dcef", decor: "pine"
  },
  volcano: {
    name: "Вулкан", path: [600, [90], 150, [-90], 300, [-90], 150, [90], 300, [45], 100, [-45]],
    outer: "#d4480f", ripple: "#ffb020", edge: "#3b2a28", ground: "#8d7a74", speck: "#6a5751", decor: "rock"
  }
};
/*
#---------
# GEOMETRY
#---------
*/
const TRACK = { middle: 305, width: 590, radius: 600, step: 20, from: -1600, to: 9000 };
const trackCache = {};

function buildTrack(id, length = 0) {
  const name = length ? id + " long" : id;
  if (trackCache[name]) return trackCache[name];
  const segments = [];
  let start = 0, angle = 0, path = MAPS[id].path;
  if (length) {
    const size = p => Array.isArray(p) ? Math.abs(p[0]) * Math.PI / 180 * TRACK.radius : p;
    const loop = path.reduce((sum, p) => sum + size(p), 0);
    path = Array.from({ length: Math.ceil(length / loop) }, () => path).flat();
  }
  const end = length ? length + 2000 : TRACK.to;
  for (const part of path) {
    const turn = Array.isArray(part) ? part[0] * Math.PI / 180 : 0;
    const length = turn ? Math.abs(turn) * TRACK.radius : part;
    segments.push({ start, length, angle, turn });
    start += length;
    angle += turn;
  }
  const angleAt = s => {
    if (s < 0) return 0;
    let low = 0, high = segments.length - 1;
    while (low < high) {
      const mid = (low + high + 1) >> 1;
      if (segments[mid].start <= s) low = mid;
      else high = mid - 1;
    }
    const g = segments[low];
    return s < g.start + g.length ? g.angle + g.turn * (s - g.start) / g.length : angle;
  };
  const points = [];
  let x = TRACK.from, y = TRACK.middle;
  for (let s = TRACK.from; s <= end; s += TRACK.step) {
    const a = angleAt(s);
    points.push({ x, y, a });
    const next = angleAt(s + TRACK.step / 2);
    x += Math.cos(next) * TRACK.step;
    y += Math.sin(next) * TRACK.step;
  }
  const map = (s, offset) => {
    const f = Math.max(0, Math.min(points.length - 1.001, (s - TRACK.from) / TRACK.step));
    const i = Math.floor(f), k = f - i, p = points[i], q = points[i + 1];
    const a = p.a + (q.a - p.a) * k, side = offset - TRACK.middle;
    return {
      x: p.x + (q.x - p.x) * k - Math.sin(a) * side,
      y: p.y + (q.y - p.y) * k + Math.cos(a) * side,
      a
    };
  };
  const far = (px, py) => points.every((p, i) => i % 4 || Math.hypot(p.x - px, p.y - py) > 325);
  const decor = [], specks = [], litter = [];
  for (let s = -1400, i = 0; s < end - 400; s += 140, i++) {
    const h = Math.abs(Math.sin(i * 12.9898));
    for (const side of [-1, 1]) {
      const p = map(s + h * 60, TRACK.middle + side * (350 + h * 70));
      if (far(p.x, p.y)) decor.push({ x: p.x, y: p.y, h, i });
    }
    for (let j = 0; j < 3; j++) {
      const r = Math.abs(Math.sin(i * 91.7 + j * 47.3));
      specks.push({ ...map(s + j * 47, 40 + r * 530), h: r });
    }
    for (let j = 0; j < 2; j++) {
      const r = Math.abs(Math.sin(i * 37.1 + j * 17.9)), q = Math.abs(Math.sin(i * 53.3 + j * 29.7));
      litter.push({ ...map(s + j * 70 + q * 40, 50 + r * 510), h: q, k: (i + j * 2) % 3 });
    }
  }
  return trackCache[name] = { id: name, theme: MAPS[id], angle: angleAt, map, points, decor, specks, litter };
}
