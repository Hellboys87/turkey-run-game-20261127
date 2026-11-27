// Farmer Bram — the chaser.
// One job: the farmer AI — chase, search, corner and lunge.
import { FARMER, GROUND_Y, PALETTE } from './config.js';

export function createFarmer() {
  return {
    gap: FARMER.startGap, // px behind Gobbles; 0 = caught
    x: 0,
    y: GROUND_Y - 96,
    width: 62,
    height: 96,
    runPhase: 0,
    state: 'chase', // chase | search | lunge
    stateTimer: 0,
    lungeTimer: FARMER.lungeEvery,
    lungeFlash: 0,
    mood: 'Coming for dinner!',
  };
}

export function resetFarmer(farmer) {
  farmer.gap = FARMER.startGap;
  farmer.state = 'chase';
  farmer.stateTimer = 0;
  farmer.lungeTimer = FARMER.lungeEvery;
  farmer.lungeFlash = 0;
  farmer.mood = 'Coming for dinner!';
}

export function farmerCatchesTurkey(farmer) {
  return farmer.gap <= 0;
}

// The farmer never stops: he closes the gap when Gobbles stumbles and
// loses ground when Gobbles runs clean. Every few seconds he lunges.
// If Gobbles hides behind a hay bale (a near-miss duck), the farmer
// pauses to search — a breather the player earns.
export function updateFarmer(farmer, dt, events) {
  farmer.runPhase += dt * 13;
  farmer.stateTimer += dt;
  farmer.lungeTimer -= dt;
  if (farmer.lungeFlash > 0) farmer.lungeFlash -= dt;

  if (events.stumbled) {
    farmer.gap = Math.max(0, farmer.gap - 34);
    farmer.mood = 'Got you now!';
  }
  if (events.nearMiss) {
    // Ducking a knife at the last second makes Bram lose the trail.
    farmer.state = 'search';
    farmer.stateTimer = 0;
    farmer.mood = 'Where did he go?!';
  }
  if (events.cornStreak && events.cornStreak >= 3) {
    farmer.gap = Math.min(FARMER.startGap + 60, farmer.gap + 8);
  }

  if (farmer.state === 'search') {
    farmer.gap = Math.min(FARMER.startGap + 60, farmer.gap + FARMER.recoverRate * dt * 0.8);
    if (farmer.stateTimer > 1.6) {
      farmer.state = 'chase';
      farmer.mood = 'There you are!';
    }
    return;
  }

  // Chase: the gap slowly closes — Gobbles must keep earning distance.
  farmer.gap = Math.max(0, farmer.gap - FARMER.closeRate * dt * 0.35);
  if (events.cleanRun) farmer.gap = Math.min(FARMER.startGap + 60, farmer.gap + FARMER.recoverRate * dt);

  if (farmer.lungeTimer <= 0) {
    farmer.lungeTimer = FARMER.lungeEvery;
    farmer.state = 'lunge';
    farmer.stateTimer = 0;
    farmer.lungeFlash = 0.45;
    farmer.gap = Math.max(0, farmer.gap - FARMER.lungeClose);
    farmer.mood = 'LUNGE!';
  }
  if (farmer.state === 'lunge' && farmer.stateTimer > 0.6) {
    farmer.state = 'chase';
    farmer.mood = 'Coming for dinner!';
  }
}

export function drawFarmer(ctx, farmer, turkeyX) {
  const x = turkeyX - farmer.gap - farmer.width;
  const y = farmer.y;
  const bob = Math.abs(Math.sin(farmer.runPhase)) * 4;
  const lungeLean = farmer.state === 'lunge' ? 0.22 : 0.06;
  ctx.save();
  ctx.translate(x + farmer.width / 2, y + farmer.height / 2 - bob);
  ctx.rotate(lungeLean);

  // Legs.
  const swing = Math.sin(farmer.runPhase) * 10;
  ctx.strokeStyle = '#3b2a18';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, 26);
  ctx.lineTo(-6 + swing, 48);
  ctx.moveTo(8, 26);
  ctx.lineTo(8 - swing, 48);
  ctx.stroke();
  // Overalls.
  ctx.fillStyle = PALETTE.farmerShirt;
  ctx.fillRect(-18, -14, 36, 42);
  ctx.fillStyle = '#2c4f7c';
  ctx.fillRect(-18, 10, 36, 18);
  // Arms reaching forward, one holding a net.
  ctx.strokeStyle = PALETTE.farmerShirt;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(10, -6);
  ctx.lineTo(34, 2);
  ctx.moveTo(10, 2);
  ctx.lineTo(30, 12);
  ctx.stroke();
  // Butterfly net.
  ctx.strokeStyle = '#8a5a2b';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(34, 2);
  ctx.lineTo(52, -6);
  ctx.stroke();
  ctx.strokeStyle = '#e8e0c8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(58, -12, 12, 10, 0.4, 0, Math.PI * 2);
  ctx.stroke();
  // Head + straw hat.
  ctx.fillStyle = '#f2c89b';
  ctx.beginPath();
  ctx.arc(2, -26, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.farmerHat;
  ctx.beginPath();
  ctx.ellipse(2, -34, 24, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-10, -48, 24, 12);
  // Moustache + determined eye.
  ctx.fillStyle = '#5b3a1a';
  ctx.fillRect(-6, -20, 16, 4);
  ctx.fillStyle = '#1c1005';
  ctx.beginPath();
  ctx.arc(10, -28, 2, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();

  // Speech bubble with his current mood.
  if (farmer.mood) {
    ctx.font = 'bold 15px Trebuchet MS, sans-serif';
    const textWidth = ctx.measureText(farmer.mood).width;
    const bx = x - 10;
    const by = y - 78;
    ctx.fillStyle = '#fff3d6';
    ctx.strokeStyle = '#3a2410';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(bx, by, textWidth + 18, 28, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#3a2410';
    ctx.fillText(farmer.mood, bx + 9, by + 19);
  }
}
