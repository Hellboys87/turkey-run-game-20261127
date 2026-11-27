// Gobbles' Great Escape — game loop and state machine.
// One job: own the game state, wire input to the world, and run the loop.
import { CANVAS_WIDTH, CANVAS_HEIGHT, GROUND_Y, ESCAPE_DISTANCE, FARMER, stageForDistance } from './config.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createTurkey, resetTurkey, flapTurkey, updateTurkey, turkeyHitBox, turkeyIsInvulnerable, drawTurkey } from './turkey.js';
import { createFarmer, resetFarmer, updateFarmer, farmerCatchesTurkey } from './farmer.js';
import { createWorld, resetWorld, updateWorld, obstacleHitBox, boxesOverlap } from './world.js';
import { drawBackground, drawWorldEntities, drawHud, drawTitleScreen, drawEndScreen, drawPausedOverlay } from './render.js';
import { applyScenePreset } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const audio = createAudio();
const game = {
  state: 'title', // title | play | paused | end
  result: null, // caught | escaped
  score: 0,
  best: 0,
  lives: 3,
  distance: 0,
  cornEaten: 0,
  nearMisses: 0,
  banner: '',
  bannerTimer: 0,
  popups: [],
  turkey: createTurkey(),
  farmer: createFarmer(),
  world: createWorld(),
  speed: 330,
  cleanTimer: 0,
  spottedTimer: 0,
};

try {
  game.best = Number(window.localStorage.getItem('gobbles-best') || 0) || 0;
} catch (error) {
  game.best = 0;
}

function saveBest() {
  if (game.score > game.best) {
    game.best = game.score;
    try {
      window.localStorage.setItem('gobbles-best', String(game.best));
    } catch (error) {
      // Storage may be unavailable; the best score just stays in memory.
    }
  }
}

function startRun() {
  resetTurkey(game.turkey);
  resetFarmer(game.farmer);
  resetWorld(game.world);
  game.state = 'play';
  game.result = null;
  game.score = 0;
  game.lives = 3;
  game.distance = 0;
  game.cornEaten = 0;
  game.nearMisses = 0;
  game.popups = [];
  game.cleanTimer = 0;
  game.spottedTimer = 0;
  game.banner = game.world.banner;
  game.bannerTimer = game.world.bannerTimer;
  game.lastStageIndex = 0;
  audio.unlock();
  audio.spotted();
  setStatus('Run! SPACE or click to flap — dodge the oven and the knife!');
}

function endRun(result) {
  game.state = 'end';
  game.result = result;
  saveBest();
  if (result === 'escaped') {
    audio.escaped();
    setStatus(`Escaped! Final score ${game.score}. Press R to run again.`);
  } else {
    audio.caught();
    setStatus(`Caught by Farmer Bram! Final score ${game.score}. Press R to run again.`);
  }
}

function setStatus(text) {
  if (statusEl) statusEl.textContent = text;
}

function addPopup(text, x, y, colour) {
  game.popups.push({ text, x, y, life: 1, colour: colour || '#ffd23f' });
}

function loseLife(reason) {
  game.lives -= 1;
  game.turkey.invulnerableUntil = performance.now() / 1000 + 1.6;
  game.farmer.gap = Math.max(0, game.farmer.gap - 40);
  game.cleanTimer = 0;
  audio.hit();
  addPopup(reason, game.turkey.x + 10, game.turkey.y - 30, '#ff6b6b');
  setStatus(`Ouch! ${reason} — ${game.lives} ${game.lives === 1 ? 'life' : 'lives'} left.`);
  if (game.lives <= 0) endRun('caught');
}

function handleJump() {
  if (game.state === 'title') {
    startRun();
    return;
  }
  if (game.state === 'end') return;
  if (game.state === 'paused') return;
  if (flapTurkey(game.turkey, performance.now() / 1000)) audio.flap();
}

function handleClick(x, y) {
  audio.unlock();
  if (game.state === 'title') {
    if (y >= 480 && y <= 544 && x >= CANVAS_WIDTH / 2 - 130 && x <= CANVAS_WIDTH / 2 + 130) startRun();
    else handleJump();
    return;
  }
  if (game.state === 'end') {
    if (y >= 480 && y <= 544 && x >= CANVAS_WIDTH / 2 - 130 && x <= CANVAS_WIDTH / 2 + 130) startRun();
    return;
  }
  if (game.state === 'paused') return;
  handleJump();
}

const input = createInput(canvas, {
  onJump: handleJump,
  onClick: handleClick,
  onStart: () => {
    if (game.state === 'title' || game.state === 'end') startRun();
  },
  onRestart: () => {
    if (game.state !== 'title') startRun();
  },
  onPause: () => {
    if (game.state === 'play') {
      game.state = 'paused';
      setStatus('Paused — press P to keep running.');
    } else if (game.state === 'paused') {
      game.state = 'play';
      setStatus('Run!');
    }
  },
  onMute: () => {
    const muted = audio.toggleMute();
    setStatus(muted ? 'Sound off (M to turn back on).' : 'Sound on.');
  },
});

function updatePlay(dt, now) {
  const stage = stageForDistance(game.distance);
  game.speed = stage.speed;
  game.stage = stage;
  game.cleanTimer += dt;

  updateTurkey(game.turkey, dt, now);
  updateWorld(game.world, dt, game.speed);
  game.distance = game.world.distance;
  game.banner = game.world.banner;
  game.bannerTimer = game.world.bannerTimer;

  const turkeyBox = turkeyHitBox(game.turkey);
  const events = { stumbled: false, nearMiss: false, cleanRun: game.cleanTimer > 4, cornStreak: game.world.cornStreak };

  // Obstacles: collision, near miss, and passing bonus.
  for (const obstacle of game.world.obstacles) {
    if (!obstacle.passed && obstacle.x + obstacle.width < game.turkey.x) {
      obstacle.passed = true;
      game.score += obstacle.score;
      addPopup(`+${obstacle.score} DODGED!`, obstacle.x, GROUND_Y - 130, '#7fc94f');
      const gap = Math.abs(turkeyBox.y + turkeyBox.height - (obstacle.y + obstacle.height));
      if (gap < 46 && game.turkey.y < GROUND_Y - 70) {
        game.nearMisses += 1;
        game.score += 5;
        events.nearMiss = true;
        audio.nearMiss();
        addPopup('+5 NEAR MISS!', game.turkey.x + 60, game.turkey.y - 40, '#ffd23f');
      }
    }
    if (!turkeyIsInvulnerable(game.turkey, now) && boxesOverlap(turkeyBox, obstacleHitBox(obstacle))) {
      events.stumbled = true;
      loseLife(`Hit a ${obstacle.kind === 'knife' ? 'carving knife' : obstacle.kind}!`);
      obstacle.x = -200; // clear it so one hit cannot chain
      break;
    }
  }

  // Corn pickups.
  for (const corn of game.world.corns) {
    if (!corn.taken && boxesOverlap(turkeyBox, { x: corn.x, y: corn.y, width: corn.width, height: corn.height })) {
      corn.taken = true;
      game.cornEaten += 1;
      game.world.cornStreak += 1;
      const points = corn.golden ? 50 : 10;
      game.score += points;
      audio.pickup(corn.golden);
      addPopup(corn.golden ? `+${points} GOLDEN CORN!` : `+${points}`, corn.x, corn.y - 14, corn.golden ? '#ffe066' : '#ffd23f');
      if (game.world.cornStreak >= 3) {
        addPopup('CORN STREAK — Bram loses the trail!', game.turkey.x, game.turkey.y - 60, '#7fc94f');
      }
    }
  }
  if (game.world.corns.length === 0) game.world.cornStreak = 0;

  updateFarmer(game.farmer, dt, events);
  if (farmerCatchesTurkey(game.farmer)) {
    endRun('caught');
    return;
  }

  // Score trickles in with distance; escape at the woods.
  game.score += dt * 2;
  if (game.distance >= ESCAPE_DISTANCE) {
    endRun('escaped');
    return;
  }

  // Popups fade.
  for (const popup of game.popups) {
    popup.life -= dt * 1.4;
    popup.y -= 26 * dt;
  }
  game.popups = game.popups.filter((p) => p.life > 0);

  // Stage-up jingle.
  if (game.world.stageIndex !== game.lastStageIndex) {
    game.lastStageIndex = game.world.stageIndex;
    audio.stageUp();
  }
}

function render(now) {
  ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  const stageIndex = game.world.stageIndex || 0;
  drawBackground(ctx, game.distance, stageIndex, game.world.leaves, now);
  if (game.state === 'title') {
    // A calm farmyard behind the title, Gobbles waiting at the gate.
    drawTurkey(ctx, game.turkey, now);
    drawTitleScreen(ctx, game.best);
    return;
  }
  drawWorldEntities(ctx, game.world, game.turkey, game.farmer, now);
  drawHud(ctx, game);
  if (game.state === 'paused') drawPausedOverlay(ctx);
  if (game.state === 'end') drawEndScreen(ctx, game);
}

let lastTime = performance.now();
function loop(nowMs) {
  const now = nowMs / 1000;
  const dt = Math.min(0.05, (nowMs - lastTime) / 1000);
  lastTime = nowMs;
  if (game.state === 'play') updatePlay(dt, now);
  render(now);
  requestAnimationFrame(loop);
}

// Scene hook for screenshots: ?scene=title|play|end|escaped
const scene = new URLSearchParams(window.location.search).get('scene');
resetWorld(game.world);
resetTurkey(game.turkey);
resetFarmer(game.farmer);
game.stage = stageForDistance(0);
game.banner = game.world.banner;
game.bannerTimer = game.world.bannerTimer;
if (scene) {
  applyScenePreset(game, scene);
  game.stage = stageForDistance(game.distance);
} else {
  game.state = 'title';
}
setStatus('Gobbles\' Great Escape — press SPACE or click START RUN.');
requestAnimationFrame(loop);
