/*
#---------
# GOODS
#---------
*/
const GOODS = {
  hero: {
    turtle: { name: "Черепашка", price: 0 }, chicken: { name: "Курица", price: 0 }, beaver: { name: "Бобёр", price: 0 },
    worm: { name: "Червяк", price: 0 }, nut: { name: "Орех", price: 0 }, seed: { name: "Семечка", price: 0 },
    frog: { name: "Лягушка", price: 150 }, duck: { name: "Утёнок", price: 220 }, penguin: { name: "Пингвин", price: 320 },
    cat: { name: "Кот", price: 450 }, hamster: { name: "Хомяк", price: 600 }
  },
  hat: {
    none: { name: "Без шапки", price: 0 }, cap: { name: "Кепка", price: 60 }, bandana: { name: "Бандана", price: 90 },
    party: { name: "Колпак", price: 130 }, pirate: { name: "Пиратская", price: 220 }, tophat: { name: "Цилиндр", price: 300 },
    crown: { name: "Корона", price: 700 }
  },
  trail: {
    none: { name: "Пыль", price: 0 }, bubbles: { name: "Пузыри", price: 100 }, hearts: { name: "Сердечки", price: 160 },
    stars: { name: "Звёздочки", price: 220 }, fire: { name: "Огонь", price: 350 }, rainbow: { name: "Радуга", price: 500 }
  }
};
/*
#---------
# AWARDS
#---------
*/
const starTotal = () => Object.values(stars).reduce((a, b) => a + b, 0);
const chapterDone = n => STORY.slice(n * 5, n * 5 + 5).filter(s => stars[s.id]).length;
const bought = () => wallet.owned.length;

const AWARDS = [
  ["start", "Первые шаги", "Начни первый забег.", 5, 1, s => s.runs],
  ["win1", "Дома!", "Победи первый раз.", 15, 1, s => s.wins],
  ["runs10", "Разминка", "Начни 10 забегов.", 15, 10, s => s.runs],
  ["runs50", "Не остановить", "Начни 50 забегов.", 40, 50, s => s.runs],
  ["runs200", "Бывалый", "Начни 200 забегов.", 100, 200, s => s.runs],
  ["wins10", "Мастер побега", "Победи 10 раз.", 30, 10, s => s.wins],
  ["wins50", "Неуловимый", "Победи 50 раз.", 80, 50, s => s.wins],
  ["km1", "Первый километр", "Пробеги всего 1000 м.", 10, 1000, s => s.meters],
  ["km10", "Марафонец", "Пробеги всего 10 000 м.", 40, 10000, s => s.meters],
  ["km50", "Вокруг пляжа", "Пробеги всего 50 000 м.", 100, 50000, s => s.meters],
  ["far500", "Дальше некуда?", "Пробеги 500 м в бесконечном.", 20, 500, s => s.far],
  ["far1000", "Есть куда", "Пробеги 1000 м в бесконечном.", 40, 1000, s => s.far],
  ["far2000", "За горизонт", "Пробеги 2000 м в бесконечном.", 90, 2000, s => s.far],
  ["trap1", "Яма для гостя", "Урони врага в ямку.", 5, 1, s => s.traps],
  ["trap25", "Копатель", "Урони врагов в ямки 25 раз.", 30, 25, s => s.traps],
  ["trap100", "Экскаватор", "Урони врагов в ямки 100 раз.", 70, 100, s => s.traps],
  ["trap3", "Минное поле", "3 падения в ямки за один забег.", 25, 3, (s, r) => r.traps],
  ["hit1", "Бам!", "Попади осьминожком.", 5, 1, s => s.hits],
  ["hit50", "Метатель", "Попади осьминожком 50 раз.", 40, 50, s => s.hits],
  ["hit3", "Снайпер", "3 попадания за один забег.", 25, 3, (s, r) => r.hits],
  ["cave1", "Рак помог", "Пусть рак утащит краба.", 5, 1, s => s.caves],
  ["cave10", "Друг раков", "Пусть рак утащит краба 10 раз.", 30, 10, s => s.caves],
  ["boost25", "Энерджайзер", "Используй 25 усилений.", 25, 25, s => s.boosts],
  ["double", "Двойной заряд", "Сложи два одинаковых усиления.", 20, 1, s => s.doubles],
  ["picks100", "Барахольщик", "Подбери 100 предметов.", 40, 100, s => s.picks],
  ["shield", "Не подходи!", "Отбрось врага щитом.", 15, 1, s => s.blocks],
  ["close1", "На волоске", "Увернись у самых клешней.", 10, 1, s => s.close],
  ["close25", "Дразнилка", "Увернись у самых клешней 25 раз.", 40, 25, s => s.close],
  ["pearl10", "Ныряльщик", "Собери 10 жемчужин.", 15, 10, s => s.pearls],
  ["pearl60", "Жемчужный король", "Собери 60 жемчужин.", 60, 60, s => s.pearls],
  ["gold50", "Копилка", "Собери 50 монет на дороге.", 20, 50, s => s.gold],
  ["gold300", "Сундук", "Собери 300 монет на дороге.", 60, 300, s => s.gold],
  ["bum1", "Держи, друг", "Отдай монетку Бомжику.", 15, 1, s => s.bum],
  ["bum15", "Меценат", "Отдай Бомжику 15 монеток.", 45, 15, s => s.bum],
  ["rooster25", "Петушиные бега", "25 раз увернись от петуха.", 35, 25, s => s.dodges],
  ["hard", "Крепкий панцирь", "Победи на «Сложно».", 30, 1, s => s.hard],
  ["extreme", "Невозможное", "Победи на «Тяжело».", 100, 1, s => s.extreme],
  ["clean", "Своими лапами", "Победи в забеге без умений и усилений.", 50, 1, s => s.clean],
  ["maps", "Путешественник", "Победи на всех четырёх картах.", 50, 4, s => Object.keys(s.maps).length],
  ["chapter1", "Пляж позади", "Пройди главу «Пляж».", 20, 5, () => chapterDone(0)],
  ["chapter2", "Сквозь джунгли", "Пройди главу «Джунгли».", 30, 5, () => chapterDone(1)],
  ["chapter3", "Оттепель", "Пройди главу «Снега».", 40, 5, () => chapterDone(2)],
  ["chapter4", "Из жерла", "Пройди главу «Вулкан».", 80, 5, () => chapterDone(3)],
  ["stars30", "Звездочёт", "Собери 30 звёзд.", 50, 30, starTotal],
  ["stars60", "Всё небо", "Собери все 60 звёзд.", 150, 60, starTotal],
  ["shop1", "Обновка", "Купи что-нибудь в магазине.", 15, 1, bought],
  ["shop8", "Модник", "Купи 8 вещей.", 60, 8, bought]
].map(([id, name, text, reward, goal, value]) => ({ id, name, text, reward, goal, value }));
/*
#---------
# WALLET
#---------
*/
const COUNTERS = ["traps", "hits", "caves", "boosts", "pearls", "picks", "doubles", "blocks", "close", "gold", "bum", "dodges"];
const wallet = Object.assign({ coins: 0, owned: [], hat: "none", trail: "none" }, load("turtle-wallet", {}));
const record = Object.assign({ runs: 0, wins: 0, meters: 0, far: 0, hard: 0, extreme: 0, clean: 0, maps: {}, done: {} }, load("turtle-awards", {}));
for (const k of COUNTERS) record[k] ||= 0;
const news = [];
let watched = null, seen = {}, reach = 0, earned = 0, stored = 0;

const owns = (kind, id) => GOODS[kind][id].price === 0 || wallet.owned.includes(kind + ":" + id);

function store() {
  save("turtle-wallet", wallet);
  save("turtle-awards", record);
  stored = performance.now();
}

function gain(coins) {
  wallet.coins += coins;
  earned += coins;
}

function checkAwards() {
  const run = watched ? watched.stats : {};
  for (const a of AWARDS) {
    if (record.done[a.id] || (a.value(record, run) || 0) < a.goal) continue;
    record.done[a.id] = true;
    wallet.coins += a.reward;
    news.push(a);
    store();
  }
}

function buy(kind, id) {
  const price = GOODS[kind][id].price;
  if (owns(kind, id) || wallet.coins < price) return false;
  wallet.coins -= price;
  wallet.owned.push(kind + ":" + id);
  checkAwards();
  store();
  return true;
}
/*
#---------
# TRACKING
#---------
*/
function watch() {
  if (G !== watched) {
    watched = G;
    seen = {};
    reach = G.turtle.x;
    earned = 0;
    record.runs++;
  }
  for (const k of COUNTERS) {
    const fresh = G.stats[k] - (seen[k] || 0);
    if (fresh <= 0) continue;
    record[k] += fresh;
    if (k === "gold") gain(fresh);
    seen[k] = G.stats[k];
  }
  if (G.turtle.x > reach) {
    record.meters += (G.turtle.x - reach) / 10;
    reach = G.turtle.x;
  }
  if (G.endless && !G.story) record.far = Math.max(record.far, meters(G));
  checkAwards();
  if (performance.now() - stored > 3000) store();
}

function settle(starsBefore) {
  watch();
  const won = G.over === "win";
  if (won) {
    record.wins++;
    if (!G.endless) record.maps[G.mapId] = true;
  }
  if (G.story) {
    if (won) gain((starsBefore ? 0 : 15) + Math.max(0, (stars[G.story.id] || 0) - starsBefore) * 5);
  } else if (G.endless) {
    gain(Math.floor(meters(G) / 200));
  } else if (won) {
    gain({ easy: 3, hard: 6, extreme: 10 }[G.level]);
    if (G.level !== "easy") record[G.level]++;
    if (!G.stats.boosts && !G.stats.holes && !G.stats.throws) record.clean++;
  }
  checkAwards();
  store();
  return earned;
}
