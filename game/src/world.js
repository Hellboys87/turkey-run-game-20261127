// The world Gobbles runs through: obstacles, corn and stage spawns.
// One job: everything that scrolls toward the turkey.
import { CANVAS_WIDTH, GROUND_Y, PALETTE, stageForDistance } from './config.js';

const OBSTACLE_DEFS = {
  fence: { width: 46, height: 74, score: 15, label: 'Fence' },
  hay: { width: 84, height: 62, score: 15, label: 'Hay bale' },
  oven: { width: 92, height: 96, score: 25, label: 'Hot oven' },
  knife: { width: 86, height: 26, score: 30, label: 'Carving knife', flying: true },
  pumpkin: { width: 56, height: 52, score: 20, label: 'Rolling pumpkin', rolling: true },
};

export function createWorld() {
  return {
    obstacles: [],
    corns: [],
    spawnTimer: 1.1,
    distance: 0,
    stageIndex: 0,
    banner: null,
    bannerTimer: 0,
    cornStreak: 0,
    leaves: [],
  };
}

export function resetWorld(world) {
  world.obstacles = [];
  world.corns = [];
  world.spawnTimer = 1.1;
  world.distance = 0;
  world.stageIndex = 0;
  world.banner = STAGES_BANNER_0;
  world.bannerTimer = 2.6;
  world.cornStreak = 0;
  world.leaves = [];
  for (let i = 0; i < 26; i++) {
    world.leaves.push({
      x: Math.random() * CANVAS_WIDTH,
      y: Math.random() * 420,
      size: 5 + Math.random() * 8,
      speed: 30 + Math.random() * 50,
      sway: Math.random() * Math.PI * 2,
      colour: [PALETTE.leaf, PALETTE.leafGold, PALETTE.leafRed][i % 3],
    });
  }
}

const STAGES_BANNER_0 = 'THE FARMYARD — run, Gobbles, run!';

function randomBetween(min, max) {
  return min + Math.random() * (max - min);
}

function pickKind(stage) {
  const roll = Math.random();
  if (roll < 0.22) return 'corn';
  const kinds = stage.kinds.filter((kind) => kind !== 'corn');
  return kinds[Math.floor(Math.random() * kinds.length)];
}

function spawnEntity(world, stage, speed) {
  const kind = pickKind(stage);
  const x = CANVAS_WIDTH + 60;
  if (kind === 'corn') {
    const golden = Math.random() < 0.14;
    const baseY = Math.random() < 0.5 ? GROUND_Y - 60 : GROUND_Y - 190;
    for (let i = 0; i < 3; i++) {
      world.corns.push({
        x: x + i * 44,
        y: baseY,
        width: 26,
        height: 34,
        golden,
        bob: Math.random() * Math.PI * 2,
        taken: false,
      });
    }
    return;
  }
  const def = OBSTACLE_DEFS[kind];
  const y = def.flying ? GROUND_Y - 190 : GROUND_Y - def.height;
  world.obstacles.push({
    kind,
    x,
    y,
    width: def.width,
    height: def.height,
    score: def.score,
    passed: false,
    rollPhase: Math.random() * Math.PI * 2,
    speedBoost: kind === 'pumpkin' ? 60 : kind === 'knife' ? 120 : 0,
  });
}

export function updateWorld(world, dt, speed) {
  const stage = stageForDistance(world.distance);
  const stageIndex = [0, 1, 2].findIndex((i) => stage.name.startsWith(`Stage ${i + 1}`));
  if (stageIndex !== world.stageIndex) {
    world.stageIndex = stageIndex;
    world.banner = stage.banner;
    world.bannerTimer = 2.6;
  }
  if (world.bannerTimer > 0) world.bannerTimer -= dt;

  world.distance += (speed * dt) / 14; // ~14 px per metre
  world.spawnTimer -= dt;
  if (world.spawnTimer <= 0) {
    spawnEntity(world, stage, speed);
    const [min, max] = stage.spawnEvery;
    world.spawnTimer = randomBetween(min, max);
  }

  for (const obstacle of world.obstacles) {
    obstacle.x -= (speed + obstacle.speedBoost) * dt;
    if (obstacle.kind === 'pumpkin') obstacle.rollPhase += dt * 9;
    if (obstacle.kind === 'knife') obstacle.y += Math.sin(obstacle.rollPhase += dt * 6) * 12 * dt;
  }
  world.obstacles = world.obstacles.filter((o) => o.x > -160);

  for (const corn of world.corns) {
    corn.x -= speed * dt;
    corn.bob += dt * 5;
  }
  world.corns = world.corns.filter((c) => c.x > -60 && !c.taken);

  for (const leaf of world.leaves) {
    leaf.x -= (speed * 0.25 + leaf.speed) * dt;
    leaf.y += Math.sin(leaf.sway += dt * 2) * 14 * dt + 12 * dt;
    if (leaf.x < -20) {
      leaf.x = CANVAS_WIDTH + 20;
      leaf.y = Math.random() * 380;
    }
    if (leaf.y > 480) leaf.y = 0;
  }
}

export function obstacleHitBox(obstacle) {
  const shrink = obstacle.kind === 'oven' ? 6 : 4;
  return {
    x: obstacle.x + shrink,
    y: obstacle.y + 4,
    width: obstacle.width - shrink * 2,
    height: obstacle.height - 6,
  };
}

export function boxesOverlap(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

export function drawObstacle(ctx, obstacle, now) {
  const { x, y, width, height } = obstacle;
  if (obstacle.kind === 'fence') {
    ctx.fillStyle = '#7a4a21';
    ctx.fillRect(x, y, 8, height);
    ctx.fillRect(x + width - 8, y, 8, height);
    ctx.fillStyle = '#9c6228';
    ctx.fillRect(x - 4, y + 10, width + 8, 10);
    ctx.fillRect(x - 4, y + 38, width + 8, 10);
    ctx.fillStyle = '#5b3413';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 4, y - 8);
    ctx.lineTo(x + 8, y);
    ctx.moveTo(x + width - 8, y);
    ctx.lineTo(x + width - 4, y - 8);
    ctx.lineTo(x + width, y);
    ctx.fill();
  } else if (obstacle.kind === 'hay') {
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.ellipse(x + width / 2, y + height / 2, width / 2, height / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#a67c2e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(x + width / 2, y + height / 2, width / 2 - 10, height / 2 - 8, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(x + width / 2, y + height / 2, width / 4, height / 4, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (obstacle.kind === 'oven') {
    ctx.fillStyle = PALETTE.ovenGrey;
    ctx.fillRect(x, y, width, height);
    ctx.fillStyle = '#3c3c46';
    ctx.fillRect(x + 8, y + 10, width - 16, height - 26);
    // Fire glow inside.
    const flicker = 0.6 + Math.sin(now * 9 + x) * 0.25;
    ctx.fillStyle = `rgba(255, ${Math.floor(120 + flicker * 60)}, 20, ${flicker})`;
    ctx.fillRect(x + 14, y + height - 34, width - 28, 16);
    ctx.fillStyle = '#ffdd55';
    ctx.beginPath();
    ctx.moveTo(x + 22, y + height - 18);
    ctx.lineTo(x + 30, y + height - 36);
    ctx.lineTo(x + 38, y + height - 18);
    ctx.moveTo(x + 52, y + height - 18);
    ctx.lineTo(x + 60, y + height - 40);
    ctx.lineTo(x + 68, y + height - 18);
    ctx.fill();
    ctx.fillStyle = '#dfe6ee';
    ctx.fillRect(x + 8, y + height - 12, width - 16, 8);
    ctx.fillStyle = '#c0392b';
    ctx.font = 'bold 13px Trebuchet MS, sans-serif';
    ctx.fillText('HOT!', x + width / 2 - 16, y - 8);
  } else if (obstacle.kind === 'knife') {
    ctx.save();
    ctx.translate(x + width / 2, y + height / 2);
    ctx.rotate(-0.25 + Math.sin(now * 4) * 0.08);
    ctx.fillStyle = PALETTE.knifeSteel;
    ctx.beginPath();
    ctx.moveTo(-42, -8);
    ctx.lineTo(18, -11);
    ctx.lineTo(42, 0);
    ctx.lineTo(18, 9);
    ctx.lineTo(-42, 6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#3a2410';
    ctx.fillRect(-42, -7, 22, 12);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-40, -4, 18, 3);
    ctx.restore();
    ctx.fillStyle = '#c0392b';
    ctx.font = 'bold 12px Trebuchet MS, sans-serif';
    ctx.fillText('!', x + width / 2 - 3, y - 6);
  } else if (obstacle.kind === 'pumpkin') {
    ctx.save();
    ctx.translate(x + width / 2, y + height / 2);
    ctx.rotate(obstacle.rollPhase);
    ctx.fillStyle = '#e67e22';
    ctx.beginPath();
    ctx.ellipse(0, 0, width / 2, height / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c85a10';
    ctx.lineWidth = 3;
    for (const offset of [-12, 0, 12]) {
      ctx.beginPath();
      ctx.ellipse(offset, 0, 6, height / 2 - 4, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = '#2e7d32';
    ctx.fillRect(-3, -height / 2 - 6, 6, 10);
    ctx.restore();
  }
}

export function drawCorn(ctx, corn, now) {
  const bobY = Math.sin(corn.bob) * 4;
  const x = corn.x;
  const y = corn.y + bobY;
  ctx.save();
  if (corn.golden) {
    ctx.shadowColor = '#ffd23f';
    ctx.shadowBlur = 14;
  }
  ctx.fillStyle = corn.golden ? '#ffe066' : PALETTE.cornYellow;
  ctx.beginPath();
  ctx.ellipse(x + 13, y + 17, 12, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c8930a';
  ctx.lineWidth = 1.5;
  for (let row = -1; row <= 1; row++) {
    ctx.beginPath();
    ctx.moveTo(x + 4, y + 17 + row * 8);
    ctx.lineTo(x + 22, y + 17 + row * 8);
    ctx.stroke();
  }
  ctx.fillStyle = '#2e7d32';
  ctx.beginPath();
  ctx.ellipse(x + 4, y + 30, 8, 5, -0.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
