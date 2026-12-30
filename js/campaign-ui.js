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

let chapterView = Math.floor(pick / 5);

function showStory() {
  const chapter = CHAPTERS[chapterView], list = STORY.slice(chapterView * 5, chapterView * 5 + 5);
  const got = list.reduce((sum, s) => sum + (stars[s.id] || 0), 0);
  $("#chapterName").textContent = chapter.name;
  $("#chapterInfo").textContent = "Глава " + (chapterView + 1) + " из " + CHAPTERS.length + " · звёзды " + got + "/15";
  $("#prevChapter").disabled = chapterView === 0;
  $("#nextChapter").disabled = chapterView === CHAPTERS.length - 1;
  $("#story").replaceChildren(...list.map(s => {
    const button = document.createElement("button");
    button.type = "button";
    button.disabled = !unlocked(s.id);
    button.classList.toggle("sel", s.id === pick);
    button.append(Object.assign(document.createElement("b"), { textContent: s.id + 1 }), starRow(stars[s.id] || 0));
    button.onclick = () => choose(s.id);
    return button;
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

function choose(id) {
  pick = id;
  chapterView = Math.floor(id / 5);
  preview();
  showStory();
  showChoice();
}

function turnChapter(step) {
  chapterView = clamp(chapterView + step, 0, CHAPTERS.length - 1);
  const first = chapterView * 5;
  if (!unlocked(first)) return showStory();
  const open = STORY.slice(first, first + 5).filter(s => unlocked(s.id));
  choose((open.find(s => !stars[s.id]) || open[0]).id);
}

function showEndless() {
  const best = endlessRecord(mapId);
  $("#endlessBest").textContent = best ? "Твой рекорд здесь: " + best + " м" : "Здесь рекорда пока нет.";
}

function updateHome() {
  const total = Object.values(stars).reduce((a, b) => a + b, 0), best = endlessRecord(mapId);
  const next = STORY.find(s => !stars[s.id]);
  $("#sumStory").textContent = (next ? "Уровень " + (next.id + 1) + " из " + STORY.length : "Пройдена") + " · звёзды " + total + "/" + STORY.length * 3;
  $("#sumRun").textContent = LEVELS[level].name + " · " + MAPS[mapId].name;
  $("#sumEndless").textContent = best ? "Рекорд " + best + " м" : "Пока не поймают";
}

function setPlayMode(name) {
  playMode = name;
  save("turtle-mode", name);
  preview();
  showChoice();
}
/*
#---------
# PAGES
#---------
*/
const TITLES = { home: "", story: "Кампания", run: "Забег", endless: "Бесконечный", shop: "Магазин", awards: "Достижения", rating: "Рекорды", settings: "Настройки", help: "Как играть" };
let page = "home";

function openPage(name) {
  page = name;
  document.querySelectorAll("[data-panel]").forEach(p => p.classList.toggle("hidden", p.dataset.panel !== name));
  document.querySelector(".menu").dataset.page = name;
  $("#pageTitle").textContent = TITLES[name];
  if (name === "run" || name === "endless") $("#" + name + "Maps").append($("#maps"));
  if (PLAY_MODES.includes(name)) setPlayMode(name);
  if (name === "story") {
    chapterView = Math.floor(pick / 5);
    showStory();
  }
  if (name === "endless") showEndless();
  if (name === "shop") showShop();
  if (name === "awards") showAwards();
  showWallet();
  showChoice();
  $(".menu main").scrollTop = 0;
}

document.querySelectorAll("[data-go]").forEach(b => b.onclick = () => openPage(b.dataset.go));
document.querySelector("#backBtn").onclick = () => openPage("home");
document.querySelector("#prevChapter").onclick = () => turnChapter(-1);
document.querySelector("#nextChapter").onclick = () => turnChapter(1);
addEventListener("keydown", e => {
  if (e.code === "Escape" && mode === "menu" && page !== "home") openPage("home");
});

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
  chapterView = Math.floor(pick / 5);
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
