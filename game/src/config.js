// Gobbles' Great Escape — shared tuning and stage data.
// One job: every number the rest of the game agrees on lives here.
export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 720;
export const GROUND_Y = 600;
export const TURKEY_X = 230;
export const ESCAPE_DISTANCE = 3000; // metres to the woods

export const PALETTE = {
  skyTop: '#f7c873',
  skyMid: '#f2a65a',
  skyLow: '#e8833a',
  hillFar: '#c97b2d',
  hillNear: '#a8641f',
  ground: '#8a5a2b',
  groundTop: '#b5773a',
  leaf: '#c94f1e',
  leafGold: '#e8a317',
  leafRed: '#b03024',
  cream: '#fff3d6',
  ink: '#3a2410',
  farmerShirt: '#4a6fa5',
  farmerHat: '#7a4a21',
  turkeyBrown: '#8b5a2b',
  turkeyCream: '#f2e3c6',
  ovenGrey: '#5b5b66',
  knifeSteel: '#dfe6ee',
  cornYellow: '#ffd23f',
};

export const STAGES = [
  {
    name: 'Stage 1 — The Farmyard',
    from: 0,
    speed: 330,
    spawnEvery: [0.95, 1.5],
    kinds: ['fence', 'hay', 'corn'],
    banner: 'THE FARMYARD — run, Gobbles, run!',
  },
  {
    name: 'Stage 2 — The Kitchen Yard',
    from: 1000,
    speed: 410,
    spawnEvery: [0.8, 1.3],
    kinds: ['fence', 'hay', 'oven', 'knife', 'corn'],
    banner: 'THE KITCHEN YARD — the oven is lit!',
  },
  {
    name: 'Stage 3 — The Woods Edge',
    from: 2000,
    speed: 490,
    spawnEvery: [0.65, 1.1],
    kinds: ['fence', 'hay', 'oven', 'knife', 'pumpkin', 'corn'],
    banner: 'THE WOODS EDGE — freedom is close!',
  },
];

export function stageForDistance(distance) {
  let current = STAGES[0];
  for (const stage of STAGES) {
    if (distance >= stage.from) current = stage;
  }
  return current;
}

export const PLAYER = {
  width: 74,
  height: 62,
  gravity: 2600,
  flapVelocity: -880,
  doubleFlapVelocity: -760,
  maxFall: 1200,
};

export const FARMER = {
  // Gap in px between farmer and turkey. 0 = caught.
  startGap: 210,
  warnGap: 90,
  // Farmer closes in this fast when Gobbles dawdles, opens up when he runs clean.
  closeRate: 26,
  recoverRate: 34,
  lungeEvery: 7, // seconds between lunges
  lungeClose: 46, // px a lunge eats
};
