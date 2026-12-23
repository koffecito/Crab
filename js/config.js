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
const SKINS = { turtle: "Черепашка", chicken: "Курица", beaver: "Бобёр", worm: "Червяк", nut: "Орех" };
const ROOSTER = { first: 4, every: 4.5, warn: 1.4, radius: 75, rest: 0.6 };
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
    name: "Сложно", crab: 170, accel: 1.5, max: 212, delay: 0.24, lead: 0.25, lunge: 7,
    stun: 0.8, holes: 4, octo: 3, rakCd: 22, cave: 5, spawn: 3.0, head: 2.2,
    rip: { speed: 164, every: 7, chance: 0.7, flatter: 3.5, leap: 9 }
  },
  extreme: {
    name: "Тяжело", crab: 186, accel: 2.4, max: 250, delay: 0.12, lead: 0.4, lunge: 5,
    stun: 0.65, rooster: true, holes: 3, octo: 2, rakCd: 30, cave: 4, spawn: 5.5, head: 2.0,
    rip: { speed: 184, every: 12, chance: 0.2, flatter: 2, leap: 7 }
  }
};
/*
#---------
# BOOSTS
#---------
*/
const BOOSTS = {
  octo: { icon: "🐙", name: "Осьминожки +3", instant: true, weight: 3 },
  shovel: { icon: "⛏️", name: "Ямки +5", instant: true, weight: 3 },
  turbo: { icon: "🚀", name: "Турбо-панцирь", time: 5, weight: 3 },
  shield: { icon: "🛡️", name: "Щит-пузырь", time: 4, weight: 2 },
  rak: { icon: "🦞", name: "Рак-подмога", weight: 1 },
  net: { icon: "🕸️", name: "Липкая водоросль", time: 4, weight: 2 },
  invis: { icon: "👻", name: "Невидимость", time: 3, weight: 2 },
  magnet: { icon: "🧲", name: "Магнит", time: 8, weight: 1 }
};
