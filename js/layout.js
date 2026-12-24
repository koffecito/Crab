/*
#---------
# LAYOUT
#---------
*/
const CONTROLS = {
  hole: { el: "#btnHole", w: 58, col: 0, up: 42 },
  octo: { el: "#btnOcto", w: 58, col: 1, up: 42 },
  rak: { el: "#btnRak", w: 58, col: 2, up: 42 },
  slot0: { el: '.slot[data-slot="0"]', w: 48, col: 0, up: 106 },
  slot1: { el: '.slot[data-slot="1"]', w: 48, col: 1, up: 106 },
  slot2: { el: '.slot[data-slot="2"]', w: 48, col: 2, up: 106 },
  stick: { el: "#ghost", w: 100 }
};

const orientation = () => innerWidth > innerHeight ? "landscape" : "portrait";

function controlCenter(id) {
  const box = document.querySelector("#pad").getBoundingClientRect();
  const item = CONTROLS[id], k = settings.size, half = item.w * k / 2;
  const saved = settings.layout[orientation()]?.[id];
  let x, y;
  if (saved) {
    x = saved[0] * box.width;
    y = saved[1] * box.height;
  } else if (id === "stick") {
    x = box.width - 78;
    y = box.height - 90;
  } else {
    x = (39 + item.col * 66) * k;
    y = box.height - item.up * k;
  }
  x = clamp(x, half, box.width - half);
  y = clamp(y, half, box.height - half);
  if (settings.stickLeft) x = box.width - x;
  return { x, y, left: box.left, top: box.top, width: box.width, height: box.height };
}

function placeControls() {
  document.documentElement.style.setProperty("--k", settings.size);
  document.documentElement.style.setProperty("--alpha", settings.alpha);
  for (const [id, item] of Object.entries(CONTROLS)) {
    const p = controlCenter(id), el = document.querySelector(item.el);
    el.style.left = p.x + "px";
    el.style.top = p.y + "px";
  }
}
/*
#---------
# EDITOR
#---------
*/
let dragging = null;

function saveSettings() {
  try {
    localStorage.setItem("turtle-settings", JSON.stringify(settings));
  } catch {}
}

function moveControl(id, clientX, clientY) {
  const p = controlCenter(id);
  let x = (clientX - p.left) / p.width;
  const y = clamp((clientY - p.top) / p.height, 0, 1);
  x = clamp(settings.stickLeft ? 1 - x : x, 0, 1);
  const side = settings.layout[orientation()] || (settings.layout[orientation()] = {});
  side[id] = [x, y];
  placeControls();
}

function setupEditor() {
  for (const [id, item] of Object.entries(CONTROLS)) {
    const el = document.querySelector(item.el);
    el.addEventListener("pointerdown", e => {
      if (mode !== "edit") return;
      e.preventDefault();
      el.setPointerCapture(e.pointerId);
      dragging = { id, pointer: e.pointerId };
    });
    el.addEventListener("pointermove", e => {
      if (dragging && dragging.id === id && dragging.pointer === e.pointerId) moveControl(id, e.clientX, e.clientY);
    });
    for (const type of ["pointerup", "pointercancel"]) {
      el.addEventListener(type, () => {
        if (!dragging) return;
        dragging = null;
        saveSettings();
      });
    }
  }
  for (const [input, key] of [["#sizeRange", "size"], ["#alphaRange", "alpha"]]) {
    const el = document.querySelector(input);
    el.value = settings[key] * 100;
    el.addEventListener("input", () => {
      settings[key] = el.value / 100;
      placeControls();
      saveSettings();
    });
  }
  document.querySelector("#resetLayout").onclick = () => {
    settings.layout = {};
    settings.size = 1;
    settings.alpha = 0.85;
    document.querySelector("#sizeRange").value = 100;
    document.querySelector("#alphaRange").value = 85;
    placeControls();
    saveSettings();
  };
}
/*
#---------
# FULLSCREEN
#---------
*/
function toggleFullscreen() {
  const root = document.documentElement;
  const enter = root.requestFullscreen || root.webkitRequestFullscreen;
  const exit = document.exitFullscreen || document.webkitExitFullscreen;
  if (!enter) {
    document.querySelectorAll(".fullHint").forEach(el => el.textContent = "На iPhone: «Поделиться», затем «На экран „Домой“».");
    return;
  }
  const done = document.fullscreenElement || document.webkitFullscreenElement ? exit.call(document) : enter.call(root);
  if (done) done.catch(() => {});
}
