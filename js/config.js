/*
#---------
# WORLD
#---------
*/
const WORLD = { length: 7000, height: 600, top: 50, bottom: 560, start: 260, finish: 6750 };
const TURTLE_SPEED = 180;
/*
#---------
# SKINS AND ROOSTER
#---------
*/
const SKINS = { turtle: "Черепашка", chicken: "Курица", beaver: "Бобёр", worm: "Червяк", nut: "Орех", seed: "Семечка" };
const ROOSTER = { first: 4, warn: 1.3, radius: 75, rest: 0.6 };
/*
#---------
# BUM
#---------
*/
const BUM = { first: 5, gapMin: 8, gapMax: 11, speed: 178, rush: 250, keep: 55, reach: 170, slow: 0.75, coinDelay: 3, coinRetry: 2 };
/*
#---------
# LEVELS
#---------
*/
const LEVELS = {
  easy: {
    name: "Легко", crab: 142, accel: 0.9, max: 182, delay: 0.45, lead: 0, lunge: 0,
    stun: 1, holes: 8, octo: 5, rakCd: 16, cave: 6, spawn: 2.0, head: 2.5, rip: null
  },
  hard: {
    name: "Сложно", crab: 174, accel: 1.6, max: 218, delay: 0.22, lead: 0.28, lunge: 6.5,
    stun: 0.75, holes: 4, octo: 3, rakCd: 24, cave: 5, spawn: 3.3, head: 2.2,
    rip: { speed: 168, every: 7, chance: 0.65, flatter: 3.5, leap: 8.5 }
  },
  extreme: {
    name: "Тяжело", crab: 184, accel: 2.4, max: 248, delay: 0.1, lead: 0.42, lunge: 5,
    stun: 0.62, holes: 3, octo: 2, rakCd: 30, cave: 4, spawn: 5.0, head: 2.0,
    rooster: { every: 3.8, pair: 0.2 }, bum: true,
    rip: { speed: 180, every: 10, chance: 0.3, flatter: 2.5, leap: 7 }
  }
};
/*
#---------
# BOOSTS
#---------
*/
const BOOSTS = {
  octo: { name: "Осьминожки +3", instant: true, weight: 3 },
  shovel: { name: "Ямки +5", instant: true, weight: 3 },
  turbo: { name: "Турбо-панцирь", time: 5, weight: 3 },
  shield: { name: "Щит-пузырь", time: 4, weight: 2 },
  rak: { name: "Рак-подмога", instant: true, weight: 1 },
  net: { name: "Липкая водоросль", time: 4, weight: 2 },
  invis: { name: "Невидимость", time: 3, weight: 2 },
  magnet: { name: "Магнит", time: 8, weight: 1 }
};
