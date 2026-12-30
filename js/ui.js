/*
#---------
# SETUP
#---------
*/
const $ = s => document.querySelector(s);
const canvas = $("#game"), ctx = canvas.getContext("2d");
const confettiCanvas = $("#confetti"), confettiCtx = confettiCanvas.getContext("2d");
const video = $("#catchVideo");
let level = "easy", mapId = "beach", mode = "menu", last = 0, clockTime = 0, confetti = [], size = { w: 0, h: 0, dpr: 1 };

function resize() {
  size = { w: innerWidth, h: innerHeight, dpr: Math.min(devicePixelRatio || 1, 2) };
  for (const c of [canvas, confettiCanvas]) {
    c.width = size.w * size.dpr;
    c.height = size.h * size.dpr;
  }
}
addEventListener("resize", () => {
  resize();
  if (mode === "run" || mode === "edit" || mode === "pause") placeControls();
});
resize();

function getRecord(m, l) {
  try {
    const old = m === "beach" ? localStorage.getItem("turtle-record-" + l) : null;
    return parseFloat(localStorage.getItem("turtle-record-" + m + "-" + l) || old) || 0;
  } catch {
    return 0;
  }
}

function setRecord(m, l, v) {
  try {
    localStorage.setItem("turtle-record-" + m + "-" + l, v);
  } catch {}
}

const fmt = s => s.toFixed(1) + " с";

const settings = { noAnim: false, noKeys: false, stickLeft: false, fixedStick: false, size: 1, alpha: 0.85, music: 0.5, sfx: 0.7, layout: {} };
try {
  Object.assign(settings, JSON.parse(localStorage.getItem("turtle-settings")));
} catch {}

function applySettings() {
  document.body.classList.toggle("nokeys", settings.noKeys);
  document.body.classList.toggle("stickleft", settings.stickLeft);
  document.querySelectorAll(".toggle").forEach(b => b.setAttribute("aria-checked", String(!!settings[b.dataset.setting])));
}

function showChoice() {
  $("#choice").textContent = SKINS[skin] + " · " + choiceText();
}

function showRecords() {
  document.querySelectorAll("#levels button").forEach(b => {
    const r = getRecord(mapId, b.dataset.level);
    b.querySelector("small").textContent = r ? "Рекорд " + fmt(r) : "Нет рекорда";
  });
}

function showRating() {
  $("#rating").replaceChildren(...Object.entries(MAPS).map(([id, m]) => {
    const card = document.createElement("article"), info = document.createElement("div"), list = document.createElement("dl");
    for (const [l, L] of Object.entries(LEVELS)) {
      const r = getRecord(id, l);
      list.append(
        Object.assign(document.createElement("dt"), { textContent: L.name }),
        Object.assign(document.createElement("dd"), { textContent: r ? fmt(r) : "—" })
      );
    }
    list.append(
      Object.assign(document.createElement("dt"), { textContent: "Бесконечный" }),
      Object.assign(document.createElement("dd"), { textContent: endlessRecord(id) ? endlessRecord(id) + " м" : "—" })
    );
    info.append(Object.assign(document.createElement("h3"), { textContent: m.name }), list);
    card.append(mapPreview(id, 320, 220), info);
    return card;
  }));
}

function chooseMap(id) {
  mapId = MAPS[id] ? id : "beach";
  try {
    localStorage.setItem("turtle-map", mapId);
  } catch {}
  document.querySelectorAll("#maps button").forEach(b => b.classList.toggle("sel", b.dataset.map === mapId));
  preview();
  showRecords();
  showEndless();
  showChoice();
}

function buildMaps() {
  for (const [id, m] of Object.entries(MAPS)) {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.map = id;
    button.append(mapPreview(id, 320, 220), m.name);
    button.onclick = () => chooseMap(id);
    $("#maps").append(button);
  }
  let saved = "beach";
  try {
    saved = localStorage.getItem("turtle-map") || saved;
  } catch {}
  chooseMap(saved);
}

document.querySelectorAll(".toggle").forEach(b => b.onclick = () => {
  settings[b.dataset.setting] = !settings[b.dataset.setting];
  saveSettings();
  applySettings();
});

document.querySelectorAll("#tabs button").forEach(b => b.onclick = () => {
  document.querySelectorAll("#tabs button").forEach(o => o.classList.toggle("sel", o === b));
  document.querySelectorAll("[data-panel]").forEach(p => p.classList.toggle("hidden", p.dataset.panel !== b.dataset.tab));
  $(".menu main").scrollTop = 0;
});

function buildSkins() {
  try {
    const saved = localStorage.getItem("turtle-skin");
    if (SKINS[saved]) skin = saved;
  } catch {}
  for (const [id, name] of Object.entries(SKINS)) {
    const icon = document.createElement("canvas");
    icon.width = icon.height = 160;
    const c = icon.getContext("2d");
    c.scale(1.8, 1.8);
    sticker(c, 46, 52, "menu " + id, a => HEROES[id](a, { x: 0, y: 0, dir: 0, moving: false }, 0), 130);
    const button = document.createElement("button");
    button.type = "button";
    button.append(icon, Object.assign(document.createElement("small"), { textContent: name }));
    button.onclick = () => chooseSkin(id);
    button.dataset.skin = id;
    $("#skins").append(button);
  }
  chooseSkin(skin);
}

function chooseSkin(id) {
  skin = id;
  try {
    localStorage.setItem("turtle-skin", id);
  } catch {}
  document.querySelectorAll("#skins button").forEach(b => b.classList.toggle("sel", b.dataset.skin === id));
  $("#mTurtle").src = $('#skins [data-skin="' + id + '"] canvas').toDataURL();
  showChoice();
}

function show(name) {
  mode = name;
  for (const id of ["menu", "pause", "lose", "win"]) $("#" + id).classList.toggle("hidden", id !== name);
  $("#hud").classList.toggle("hidden", !["run", "pause", "edit"].includes(name));
  $("#editor").classList.toggle("hidden", name !== "edit");
  document.body.classList.toggle("editing", name === "edit");
  if (name === "run" || name === "edit") placeControls();
  if (name !== "run") $("#danger").classList.add("hidden");
  if (name !== "win") confetti = [];
  if (name !== "lose") video.pause();
  if (name === "menu") {
    showRecords();
    showRating();
    showEndless();
    if (playMode === "story") showStory();
  }
}
/*
#---------
# FLOW
#---------
*/
function start() {
  if (!settings.noAnim) {
    video.muted = false;
    const unlock = video.play();
    video.pause();
    if (unlock) unlock.catch(() => {});
  }
  document.activeElement.blur();
  preview();
  resetInput();
  Sound.rewind();
  show("run");
}

function caught() {
  const done = Math.round(progress(G.turtle.x) * 100), failed = G.over === "fail";
  let text = "Поймал " + G.killer + ". ";
  if (failed) text = G.fail;
  else if (G.endless && !G.story) text += endlessScore();
  else if (G.story && G.story.survive) text += "Продержались " + fmt(G.time) + ".";
  else text += "Пройдено " + done + "% пути за " + fmt(G.time) + ".";
  $("#loseTitle").textContent = failed ? "Не вышло!" : "Вас поймали!";
  $("#loseText").textContent = text;
  const quiet = settings.noAnim || failed;
  video.classList.toggle("hidden", quiet);
  resetInput();
  show("lose");
  if (quiet) return Sound.play("lose");
  video.currentTime = 0;
  video.muted = false;
  video.play().catch(() => {
    video.muted = true;
    video.play().catch(() => video.classList.add("hidden"));
  });
}

function won() {
  if (G.story) storyWon();
  else {
    const old = getRecord(mapId, level), best = !old || G.time < old;
    if (!G.endless && best) setRecord(mapId, level, G.time.toFixed(2));
    $("#winTitle").textContent = "Победа!";
    $("#winStars").replaceChildren();
    $("#winRules").replaceChildren();
    $("#nextBtn").classList.add("hidden");
    $("#winText").textContent = G.endless ? endlessScore() : "Время: " + fmt(G.time) + ". " + (best ? "Новый рекорд!" : "Рекорд: " + fmt(old) + ".");
  }
  show("win");
  Sound.play("win");
  confetti = Array.from({ length: 180 }, () => ({
    x: rand(0, size.w), y: rand(-size.h, 0), v: rand(90, 260), a: rand(0, 6), s: rand(5, 11),
    color: "hsl(" + Math.floor(rand(0, 360)) + " 90% 60%)"
  }));
}

function togglePause() {
  if (mode === "run") show("pause");
  else if (mode === "pause") show("run");
  resetInput();
}

document.querySelectorAll("#levels button").forEach(b => b.onclick = () => {
  level = b.dataset.level;
  document.querySelectorAll("#levels button").forEach(o => o.classList.toggle("sel", o === b));
  preview();
  showChoice();
});
$("#playBtn").onclick = start;
$("#editBtn").onclick = () => {
  cache.clear();
  ["turbo", "shield", "invis"].forEach((kind, i) => $('.slot[data-slot="' + i + '"]').style.backgroundImage = "url(" + iconURL(kind) + ")");
  $("#btnRak").classList.remove("cooling");
  $("#btnRak b").textContent = "";
  $("#btnRak").classList.remove("off");
  show("edit");
};
$("#doneLayout").onclick = () => {
  cache.clear();
  show("menu");
};
document.querySelectorAll(".fullBtn").forEach(b => b.onclick = toggleFullscreen);
document.querySelectorAll(".again").forEach(b => b.onclick = start);
document.querySelectorAll(".toMenu").forEach(b => b.onclick = () => show("menu"));
$("#resumeBtn").onclick = togglePause;
video.onerror = () => video.classList.add("hidden");
video.onended = () => {
  if (mode === "lose") show("menu");
};
document.addEventListener("visibilitychange", () => {
  if (document.hidden && mode === "run") togglePause();
  if (document.hidden) Sound.sleep();
  else Sound.unlock();
});
/*
#---------
# AUDIO
#---------
*/
for (const type of ["pointerdown", "pointerup", "keydown"]) addEventListener(type, Sound.unlock, true);
addEventListener("click", e => {
  if (e.target.closest(".screen button")) Sound.play("click");
});
for (const [id, key] of [["#musicRange", "music"], ["#sfxRange", "sfx"]]) {
  const range = $(id);
  range.value = settings[key] * 100;
  Sound.volume(key, settings[key]);
  range.oninput = () => {
    settings[key] = range.value / 100;
    Sound.volume(key, settings[key]);
    saveSettings();
  };
  range.onchange = () => Sound.play("pickup");
}

function soundFrame() {
  if (G.sounds.length) {
    new Set(G.sounds).forEach(name => Sound.play(name));
    G.sounds.length = 0;
  }
  const audible = mode === "run" || mode === "menu" || mode === "edit";
  Sound.music(audible ? MAP_MUSIC[G.mapId] : null, mode === "run" && threat() < 180);
  const m = G.bum, talking = mode === "run" && m && m.state === "chase";
  Sound.speak(talking ? clamp(1 - (dist(m, G.turtle) - 100) / 600, 0.5, 1) : 0);
}
/*
#---------
# INPUT
#---------
*/
const keys = new Set();
const touch = matchMedia("(pointer: coarse)");
let stick = null;

function resetInput() {
  keys.clear();
  stick = null;
}

addEventListener("keydown", e => {
  if (e.code === "Escape" || e.code === "KeyP") return togglePause();
  if (mode !== "run") return;
  if (e.code.startsWith("Arrow") || e.code === "Space") e.preventDefault();
  keys.add(e.code);
  if (e.repeat) return;
  if (e.code === "Space") useBoost();
  if (e.code === "KeyE") digHole();
  if (e.code === "KeyQ") throwOcto();
  if (e.code === "KeyR") callRak();
  if (/^Digit[123]$/.test(e.code)) selectSlot(Number(e.code.slice(5)) - 1);
});
addEventListener("keyup", e => keys.delete(e.code));
addEventListener("blur", resetInput);
addEventListener("contextmenu", e => e.preventDefault());

canvas.addEventListener("pointerdown", e => {
  if (mode !== "run" || stick) return;
  let ox = e.clientX, oy = e.clientY;
  if (settings.fixedStick) {
    const p = controlCenter("stick");
    ox = p.left + p.x;
    oy = p.top + p.y;
    if (Math.hypot(e.clientX - ox, e.clientY - oy) > 130 * settings.size) return;
  }
  canvas.setPointerCapture(e.pointerId);
  stick = { id: e.pointerId, ox, oy, x: 0, y: 0 };
  tilt(e);
});

function tilt(e) {
  if (!stick || e.pointerId !== stick.id) return;
  let dx = e.clientX - stick.ox, dy = e.clientY - stick.oy;
  const d = Math.hypot(dx, dy);
  if (d > 50) {
    dx *= 50 / d;
    dy *= 50 / d;
  }
  stick.x = dx / 50;
  stick.y = dy / 50;
}
canvas.addEventListener("pointermove", tilt);
for (const type of ["pointerup", "pointercancel"]) {
  canvas.addEventListener(type, e => {
    if (stick && e.pointerId === stick.id) stick = null;
  });
}

function press(sel, fn) {
  const el = $(sel);
  el.addEventListener("pointerdown", e => {
    e.preventDefault();
    el.classList.add("down");
    if (mode === "run") fn();
  });
  for (const type of ["pointerup", "pointercancel", "pointerleave"]) el.addEventListener(type, () => el.classList.remove("down"));
}
press("#btnHole", digHole);
press("#btnOcto", throwOcto);
press("#btnRak", () => callRak());
press("#pauseBtn", togglePause);
for (let i = 0; i < 3; i++) {
  press('.slot[data-slot="' + i + '"]', () => {
    selectSlot(i);
    useBoost();
  });
}

function readInput() {
  const has = (...k) => k.some(c => keys.has(c)) ? 1 : 0;
  let x = has("KeyD", "ArrowRight") - has("KeyA", "ArrowLeft");
  let y = has("KeyS", "ArrowDown") - has("KeyW", "ArrowUp");
  if (!x && !y && stick) {
    x = stick.x;
    y = stick.y;
  }
  return { x, y };
}
/*
#---------
# HUD
#---------
*/
const cache = new Map();

function put(sel, prop, value) {
  const key = sel + prop;
  if (cache.get(key) === value) return;
  cache.set(key, value);
  const el = $(sel);
  if (prop === "text") el.textContent = value;
  else if (prop === "left" || prop === "width" || prop === "backgroundImage") el.style[prop] = value;
  else if (prop.startsWith("--")) el.style.setProperty(prop, value);
  else el.classList.toggle(prop, value);
}

const progress = x => clamp((x - WORLD.start) / (G.finish - WORLD.start), 0, 1);

function crabText() {
  const c = G.crab, d = dist(c, G.turtle);
  const names = { wait: "готовится", stun: "оглушён", stuck: "в ямке", cave: "в пещерке", dragged: "пойман раком" };
  if (names[c.state]) return "Краб " + names[c.state];
  const speed = Math.round(Math.min(G.L.max, G.L.crab + G.L.accel * G.time) * (G.fx.net > 0 ? 0.5 : 1) / 10);
  return "Краб " + (d < 180 ? "близко!" : d < 420 ? "рядом" : "далеко") + " · " + speed + " м/с";
}

function hud() {
  put("#fill", "width", (progress(G.turtle.x) * 100).toFixed(1) + "%");
  put("#mTurtle", "left", (progress(G.turtle.x) * 100).toFixed(1) + "%");
  put("#mCrab", "left", (progress(G.crab.x) * 100).toFixed(1) + "%");
  put("#crabStatus", "text", crabText());
  put("#progress", "invisible", G.endless);
  put("#goal", "text", goalText());
  put("#goal", "hidden", !goalText());
  put("#clock", "text", G.story || G.endless ? fmt(G.time) : G.L.name + " · " + fmt(G.time));
  put("#btnHole b", "text", String(G.ammo.holes));
  put("#btnOcto b", "text", String(G.ammo.octo));
  put("#btnRak b", "text", G.rakFree ? "+" + G.rakFree : G.rakCd > 0 ? Math.ceil(G.rakCd) + "с" : "");
  put("#btnHole", "off", !G.ammo.holes);
  put("#btnOcto", "off", !G.ammo.octo);
  const banned = G.L.noRak || Boolean(G.crab.big);
  put("#btnRak", "off", banned || (G.rakCd > 0 && !G.rakFree));
  put("#btnRak", "cooling", G.rakCd > 0 && !G.rakFree);
  put("#btnRak", "--p", (1 - G.rakCd / G.L.rakCd).toFixed(2));
  G.slots.forEach((s, i) => {
    put('.slot[data-slot="' + i + '"]', "backgroundImage", s ? "url(" + iconURL(s) + ")" : "none");
    put('.slot[data-slot="' + i + '"]', "sel", G.sel === i);
    put('.slot[data-slot="' + i + '"]', "empty", !s);
  });
  const active = Object.keys(G.fx).filter(k => G.fx[k] > 0).map(k => k + ":" + Math.ceil(G.fx[k]));
  if (G.slowed) active.push("bomzh:медленно");
  const sig = active.join("|");
  if (cache.get("fx") !== sig) {
    cache.set("fx", sig);
    $("#effects").replaceChildren(...active.map(a => {
      const [kind, left] = a.split(":"), chip = document.createElement("span");
      chip.append(Object.assign(new Image(), { src: iconURL(kind), alt: "" }), kind === "bomzh" ? left : left + "с");
      return chip;
    }));
  }
  put("#danger", "hidden", !(threat() < 180));
}
/*
#---------
# LOOP
#---------
*/
function draw() {
  const { w, h, dpr } = size;
  const s = Math.min(w / 760, h / 700);
  const vw = w / s, vh = h / s;
  const t = G.turtle, p = G.track.map(t.x, TRACK.middle + (t.y - TRACK.middle) * 0.25);
  const look = Math.min(vw, vh) * 0.1;
  const camX = p.x + Math.cos(p.a) * look - vw / 2;
  const camY = p.y + Math.sin(p.a) * look - vh / 2;
  ctx.setTransform(dpr * s, 0, 0, dpr * s, -camX * s * dpr, -camY * s * dpr);
  render(ctx, { x: camX, y: camY, w: vw, h: vh }, clockTime);
  if (mode === "run" && (stick || settings.fixedStick || touch.matches)) {
    const home = stick ? null : controlCenter("stick"), k = settings.size;
    const x = stick ? stick.ox : home.left + home.x, y = stick ? stick.oy : home.top + home.y;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalAlpha = stick ? 1 : settings.alpha * 0.7;
    oval(ctx, x, y, 50 * k, 50 * k, "#2a1a2288");
    oval(ctx, x, y, 46 * k, 46 * k, "#ffffff33");
    const kx = x + (stick ? stick.x * 50 : 0), ky = y + (stick ? stick.y * 50 : 0);
    oval(ctx, kx, ky, 24 * k, 24 * k, INK);
    oval(ctx, kx, ky, 21 * k, 21 * k, "#fff6d8");
    ctx.globalAlpha = 1;
  }
}

function drawConfetti(dt) {
  confettiCtx.setTransform(size.dpr, 0, 0, size.dpr, 0, 0);
  confettiCtx.clearRect(0, 0, size.w, size.h);
  for (const p of confetti) {
    p.y += p.v * dt;
    p.a += dt * 5;
    if (p.y > size.h) p.y = -12;
    confettiCtx.fillStyle = p.color;
    confettiCtx.fillRect(p.x + Math.sin(p.a) * 20, p.y, p.s, p.s * Math.abs(Math.cos(p.a)) + 2);
  }
}

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000 || 0);
  last = now;
  if (mode !== "pause") clockTime += dt;
  if (mode === "run") {
    update(dt, readInput());
    hud();
    if (G.over === "win") won();
    else if (G.over) caught();
  }
  soundFrame();
  draw();
  drawConfetti(dt);
  requestAnimationFrame(frame);
}

document.querySelectorAll("img[data-icon]").forEach(i => i.src = iconURL(i.dataset.icon));
applySettings();
setupEditor();
buildSkins();
buildMaps();
setPlayMode(playMode);
show("menu");
requestAnimationFrame(frame);
