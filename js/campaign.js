/*
#---------
# CHAPTERS
#---------
*/
const CHAPTERS = [
  { name: "Пляж", map: "beach" },
  { name: "Джунгли", map: "jungle" },
  { name: "Снега", map: "snow" },
  { name: "Вулкан", map: "volcano" }
];
/*
#---------
# STORY
#---------
*/
const STORY = [
  { name: "Первый побег", text: "Добеги до Домика.", base: "easy", par: 48 },
  { name: "Жемчужный берег", text: "Собери 6 жемчужин и добеги до Домика.", base: "easy", pearls: 8, need: 6, par: 55 },
  { name: "Только ноги", text: "Ни ямок, ни осьминожек, ни рака.", base: "easy", bare: true, L: { crab: 150 }, par: 46 },
  { name: "Ловушки", text: "Урони краба в ямку 3 раза.", base: "easy", traps: 3, L: { holes: 10, crab: 172, max: 200 }, par: 60 },
  { name: "Братья-крабы", text: "За тобой гонятся два краба.", base: "easy", twins: true, L: { crab: 152 }, par: 50 },
  { name: "Пришла горничная", text: "Рептилоид тоже вышел на охоту.", base: "hard", L: { crab: 172, lunge: 0, holes: 5 }, par: 50 },
  { name: "Осьминожий тир", text: "Попади осьминожкой 5 раз.", base: "easy", hits: 5, L: { octo: 8, crab: 156 }, par: 58 },
  { name: "Ночь в джунглях", text: "Темно. Видно только рядом.", base: "hard", dark: "#04120a", L: { rip: null, crab: 180, lunge: 5, holes: 3, octo: 2 }, par: 50 },
  { name: "Рак-такси", text: "Отправь краба в пещерку 3 раза.", base: "easy", caves: 3, L: { rakCd: 9, cave: 3, crab: 160 }, par: 62 },
  { name: "Продержись", text: "Продержись 60 секунд.", base: "hard", survive: 60, L: { max: 215, holes: 5, octo: 4, spawn: 2.8 } },
  { name: "Гололёд", text: "Лапы скользят.", base: "easy", ice: true, L: { crab: 156 }, par: 52 },
  { name: "Пустые сугробы", text: "Усилений на дороге нет.", base: "hard", noItems: true, L: { crab: 176, max: 215, rip: null, holes: 4, octo: 3 }, par: 46 },
  { name: "Петушиный дождь", text: "Уходи из красных кругов.", base: "easy", L: { rooster: { every: 2.5, pair: 0.25 }, crab: 150 }, par: 50 },
  { name: "Метель", text: "Ничего не видно. Найди 4 жемчужины.", base: "easy", dark: "#dcecf8", ice: true, pearls: 6, need: 4, L: { crab: 158 }, par: 60 },
  { name: "Спринт", text: "Успей за 40 секунд.", base: "hard", limit: 40, items: ["turbo", "turbo", "net", "shield"], L: { spawn: 1.6, rip: null }, par: 37 },
  { name: "Бомжик", text: "Монетки помогут от него отвязаться.", base: "hard", L: { bum: true, rip: null, crab: 180 }, par: 55 },
  { name: "Трое на одного", text: "Два краба и рептилоид.", base: "hard", twins: true, L: { crab: 170, max: 212, lunge: 0, holes: 6, octo: 4, spawn: 2.8 }, par: 50 },
  { name: "Без подмоги", text: "Без рака и без усилений. Сверху петух.", base: "hard", noItems: true, noRak: true, L: { crab: 160, max: 200, holes: 8, octo: 5, rooster: { every: 4.2, pair: 0.1 } }, par: 48 },
  { name: "Чёрный пепел", text: "Темнота, петух и Бомжик.", base: "hard", dark: "#140806", L: { bum: true, rip: null, rooster: { every: 4.5, pair: 0 }, holes: 5, spawn: 2.6 }, par: 56 },
  { name: "Царь-краб", text: "Огромный краб. Рак его не поднимет.", base: "hard", boss: true, noRak: true, L: { crab: 174, max: 218, holes: 7, octo: 5, spawn: 2.4, rooster: { every: 4, pair: 0.25 } }, par: 52 }
].map((s, i) => ({ ...s, id: i, map: CHAPTERS[Math.floor(i / 5)].map }));
/*
#---------
# ENDLESS
#---------
*/
const ENDLESS = {
  length: 150000,
  L: {
    name: "Бесконечный", crab: 150, accel: 0.4, max: 232, delay: 0.35, lead: 0.1, lunge: 0,
    stun: 0.85, holes: 6, octo: 4, rakCd: 18, cave: 5, spawn: 2.4, head: 2.5, rip: null
  },
  stages: [
    { at: 300, text: "Пришёл рептилоид!", apply: g => {
      g.L.rip = { speed: 165, every: 8, chance: 0.6, flatter: 3, leap: 9 };
      g.rip = makeRip(g.turtle.x - 620, 1);
    } },
    { at: 600, text: "Краб научился рывкам!", apply: g => {
      g.L.lunge = 6;
      g.crab.lunge = 3;
    } },
    { at: 900, text: "Прилетел петух!", apply: g => {
      g.L.rooster = { every: 4.5, pair: 0.15 };
      g.roosterT = 3;
    } },
    { at: 1300, text: "Идёт Бомжик!", apply: g => {
      g.L.bum = true;
      g.bum = makeBum(3);
    } },
    { at: 1800, text: "У краба есть брат!", apply: g => {
      g.crab2 = makeCrab(g.turtle.x - 640, 150, 1);
    } }
  ]
};

const meters = g => Math.max(0, Math.floor((g.turtle.x - WORLD.start) / 10));

function updateEndless() {
  const next = ENDLESS.stages[G.stage];
  if (next && meters(G) >= next.at) {
    G.stage++;
    next.apply(G);
    say(next.text, G.turtle.x, G.turtle.y - 90);
    sfx("warn");
  }
  G.L.max = ENDLESS.L.max + Math.max(0, G.time - 150) * 0.35;
  if (G.L.rooster) G.L.rooster.every = Math.max(2.2, 4.5 - Math.max(0, meters(G) - 900) / 700);
}
/*
#---------
# GOALS
#---------
*/
const GOALS = [
  { key: "need", stat: "pearls", label: "Жемчуг" },
  { key: "traps", stat: "traps", label: "Ловушки", ammo: "holes" },
  { key: "hits", stat: "hits", label: "Попадания", ammo: "octo" },
  { key: "caves", stat: "caves", label: "Пещерка" }
];

function unmetGoal() {
  const s = G.story;
  return s ? GOALS.find(g => s[g.key] && G.stats[g.stat] < s[g.key]) : null;
}

function goalText() {
  const s = G.story;
  if (G.endless && !s) return meters(G) + " м";
  if (!s) return "";
  if (s.survive) return "Держись " + Math.max(0, Math.ceil(s.survive - G.time)) + " с";
  const list = GOALS.filter(g => s[g.key]).map(g => g.label + " " + Math.min(G.stats[g.stat], s[g.key]) + "/" + s[g.key]);
  if (s.limit) list.push("Осталось " + Math.max(0, Math.ceil(s.limit - G.time)) + " с");
  if (!list.length && G.pearls.length) list.push("Жемчуг " + G.stats.pearls + "/" + G.pearlTotal);
  return list.join(" · ");
}

function starRules(s) {
  if (s.survive) return ["Победить", "Не брать усиления", "Без ямок, осьминожек и рака"];
  return ["Пройти уровень", "Собрать все жемчужины", "Быстрее " + s.par + " с"];
}

function earnedStars() {
  const s = G.story;
  if (s.survive) return [true, !G.stats.boosts, !G.stats.skills];
  return [true, G.stats.pearls >= G.pearlTotal, G.time <= s.par];
}
