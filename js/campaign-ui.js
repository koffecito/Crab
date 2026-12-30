/*
#---------
# STATE
#---------
*/
function load(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

const PLAY_MODES = ["story", "run", "endless"];
let playMode = PLAY_MODES.includes(load("turtle-mode", "")) ? load("turtle-mode", "") : "story";
const stars = load("turtle-stars", {});
const unlocked = i => i === 0 || Boolean(stars[i - 1]);
let pick = STORY.findIndex(s => !stars[s.id]);
if (pick < 0) pick = 0;

const endlessRecord = m => load("turtle-endless-" + m, 0);

function preview() {
  if (playMode === "story") newGame(level, STORY[pick].map, { story: STORY[pick] });
  else newGame(level, mapId, { endless: playMode === "endless" });
  return G;
}

function choiceText() {
  if (playMode === "story") return "Уровень " + (pick + 1) + ". " + STORY[pick].name;
  if (playMode === "endless") return "Бесконечный · " + MAPS[mapId].name;
  return MAPS[mapId].name + " · " + LEVELS[level].name;
}
/*
#---------
# MENU
#---------
*/
function starRow(count) {
  const row = document.createElement("span");
  row.className = "stars";
  for (let i = 0; i < 3; i++) {
    row.append(Object.assign(new Image(), { src: iconURL("medal"), alt: "", className: i < count ? "" : "dim" }));
  }
  return row;
}

function showStory() {
  const total = Object.values(stars).reduce((a, b) => a + b, 0);
  $("#starTotal").textContent = "Звёзды: " + total + " из " + STORY.length * 3;
  $("#story").replaceChildren(...CHAPTERS.map((chapter, n) => {
    const block = document.createElement("div"), grid = document.createElement("div");
    grid.className = "levelGrid";
    for (const s of STORY.slice(n * 5, n * 5 + 5)) {
      const button = document.createElement("button");
      button.type = "button";
      button.disabled = !unlocked(s.id);
      button.classList.toggle("sel", s.id === pick);
      button.append(Object.assign(document.createElement("b"), { textContent: s.id + 1 }), starRow(stars[s.id] || 0));
      button.onclick = () => {
        pick = s.id;
        preview();
        showStory();
        showChoice();
      };
      grid.append(button);
    }
    block.append(Object.assign(document.createElement("h3"), { textContent: chapter.name }), grid);
    return block;
  }));
  const s = STORY[pick];
  $("#levelName").textContent = s.id + 1 + ". " + s.name;
  $("#levelText").textContent = s.text;
  $("#levelStars").replaceChildren(...starRules(s).map((rule, i) => {
    const line = document.createElement("li");
    line.textContent = rule;
    return line;
  }));
}

function showEndless() {
  const best = endlessRecord(mapId);
  $("#endlessBest").textContent = best ? "Рекорд на карте «" + MAPS[mapId].name + "»: " + best + " м" : "На карте «" + MAPS[mapId].name + "» рекорда пока нет.";
}

function setPlayMode(name) {
  playMode = name;
  save("turtle-mode", name);
  document.querySelectorAll("#modes button").forEach(b => b.classList.toggle("sel", b.dataset.mode === name));
  document.querySelectorAll("[data-mode-panel]").forEach(p => p.classList.toggle("hidden", p.dataset.modePanel !== name));
  preview();
  if (name === "story") showStory();
  if (name === "endless") showEndless();
  showChoice();
}

document.querySelectorAll("#modes button").forEach(b => b.onclick = () => setPlayMode(b.dataset.mode));
/*
#---------
# RESULTS
#---------
*/
function storyWon() {
  const s = G.story, got = earnedStars(), count = got.filter(Boolean).length;
  stars[s.id] = Math.max(stars[s.id] || 0, count);
  save("turtle-stars", stars);
  const last = s.id === STORY.length - 1;
  $("#winTitle").textContent = last ? "Кампания пройдена!" : "Уровень " + (s.id + 1) + " пройден!";
  $("#winStars").replaceChildren(starRow(count));
  $("#winText").textContent = "Время: " + fmt(G.time) + ".";
  $("#winRules").replaceChildren(...starRules(s).map((rule, i) => {
    const line = document.createElement("li");
    line.textContent = rule;
    line.classList.toggle("done", got[i]);
    return line;
  }));
  $("#nextBtn").classList.toggle("hidden", last);
  if (!last) pick = s.id + 1;
  showStory();
}

function endlessScore() {
  const run = meters(G), best = endlessRecord(G.mapId);
  if (run > best) save("turtle-endless-" + G.mapId, run);
  return "Пробежано " + run + " м. " + (run > best ? "Новый рекорд!" : "Рекорд: " + best + " м.");
}

document.querySelector("#nextBtn").onclick = () => {
  preview();
  showChoice();
  start();
};
