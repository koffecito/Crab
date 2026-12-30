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
  { name: "Первый побег", text: "Добеги до Домика.", par: 38 },
  { name: "Жемчужный берег", text: "Собери 6 жемчужин и добеги до Домика.", pearls: 8, need: 6, par: 41 },
  { name: "Только ноги", text: "Ни ямок, ни осьминожек, ни рака.", bare: true, L: { crab: 176, lunge: 8 }, par: 38 },
  { name: "Ловушки", text: "Урони краба в ямку 3 раза.", traps: 3, L: { holes: 8, crab: 178, max: 205, lunge: 0 }, par: 47 },
  { name: "Братья-крабы", text: "За тобой гонятся два краба.", twins: true, L: { crab: 178 }, par: 39 },
  { name: "Пришла горничная", text: "Рептилоид тоже вышел на охоту.", rip: true, par: 39 },
  { name: "Осьминожий тир", text: "Попади осьминожкой 5 раз.", hits: 5, L: { octo: 7, crab: 186 }, par: 45 },
  { name: "Ночь в джунглях", text: "Темно. Видно только рядом.", dark: "#04120a", L: { holes: 2, octo: 2 }, par: 39 },
  { name: "Рак-такси", text: "Отправь краба в пещерку 3 раза.", caves: 3, L: { rakCd: 9, cave: 3 }, par: 45 },
  { name: "Продержись", text: "Продержись 45 секунд.", rip: true, survive: 45, L: { crab: 172, max: 210, lunge: 7, holes: 6, octo: 5, spawn: 2.4 } },
  { name: "Гололёд", text: "Лапы скользят.", ice: true, L: { crab: 182 }, par: 41 },
  { name: "Пустые сугробы", text: "Усилений на дороге нет.", noItems: true, L: { crab: 190, max: 240, holes: 3, octo: 3 }, par: 41 },
  { name: "Петушиный дождь", text: "Уходи из красных кругов.", L: { rooster: { every: 2.5, pair: 0.25 } }, par: 42 },
  { name: "Метель", text: "Ничего не видно. Найди 4 жемчужины.", dark: "#dcecf8", ice: true, pearls: 6, need: 4, L: { crab: 182 }, par: 43 },
  { name: "Спринт", text: "Успей за 37 секунд.", limit: 37, items: ["turbo", "turbo", "net", "shield"], L: { spawn: 1.6 }, par: 33 },
  { name: "Бомжик", text: "Монетки помогут от него отвязаться.", L: { bum: true, crab: 188 }, par: 40 },
  { name: "Трое на одного", text: "Два краба и рептилоид.", rip: true, twins: true, L: { crab: 180, lunge: 0, holes: 5, octo: 3, spawn: 3.8 }, par: 40 },
  { name: "Без подмоги", text: "Без рака и без усилений. Сверху петух.", rip: true, noItems: true, noRak: true, L: { crab: 174, max: 218, holes: 8, octo: 5, rooster: { every: 4, pair: 0.1 } }, par: 47 },
  { name: "Чёрный пепел", text: "Темнота, петух и Бомжик.", dark: "#140806", L: { bum: true, rooster: { every: 4.2, pair: 0 }, holes: 4, spawn: 3.8 }, par: 42 },
  { name: "Царь-краб", text: "Огромный краб. Рак его не поднимет.", rip: true, boss: true, noRak: true, L: { crab: 184, max: 236, holes: 6, octo: 4, spawn: 3.6, rooster: { every: 3.8, pair: 0.25 } }, par: 42 }
].map((s, i) => ({ ...s, id: i, map: CHAPTERS[Math.floor(i / 5)].map }));

function storyLevel(s) {
  const k = s.id / (STORY.length - 1), mix = (a, b) => a + (b - a) * k;
  return {
    crab: Math.round(mix(178, 190)), accel: mix(2, 2.6), max: Math.round(mix(228, 252)), delay: mix(0.2, 0.1), lead: mix(0.3, 0.42),
    lunge: mix(5.5, 4.5), stun: mix(0.72, 0.62), holes: 3, octo: 2, rakCd: Math.round(mix(26, 32)), cave: mix(5, 4), spawn: mix(3.8, 5), head: 1.8,
    rip: s.rip ? { ...LEVELS.hard.rip, speed: Math.round(mix(166, 176)) } : null,
    ...s.L
  };
}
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
  if (s.survive) return "Держись " + Math.max(0, Math.ceil(s.survive - G.time)) + " с · Ямка " + Math.min(G.stats.traps, 2) + "/2";
  const list = GOALS.filter(g => s[g.key]).map(g => g.label + " " + Math.min(G.stats[g.stat], s[g.key]) + "/" + s[g.key]);
  if (s.limit) list.push("Осталось " + Math.max(0, Math.ceil(s.limit - G.time)) + " с");
  if (!list.length && G.pearls.length) list.push("Жемчуг " + G.stats.pearls + "/" + G.pearlTotal);
  return list.join(" · ");
}

function starRules(s) {
  if (s.survive) return ["Выжить", "Уронить врага в ямку 2 раза", "Не включать усиления"];
  return ["Пройти уровень", "Собрать все жемчужины", "Быстрее " + s.par + " с"];
}

function earnedStars() {
  const s = G.story;
  if (s.survive) return [true, G.stats.traps >= 2, !G.stats.boosts];
  return [true, G.stats.pearls >= G.pearlTotal, G.time <= s.par];
}
