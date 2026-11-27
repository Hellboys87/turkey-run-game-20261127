// Gobbles the turkey — the player.
// One job: Gobbles' physics, flapping, drawing and hit box.
import { GROUND_Y, PLAYER, TURKEY_X, PALETTE } from './config.js';

export function createTurkey() {
  return {
    x: TURKEY_X,
    y: GROUND_Y - PLAYER.height,
    vy: 0,
    width: PLAYER.width,
    height: PLAYER.height,
    onGround: true,
    flapsUsed: 0,
    invulnerableUntil: 0,
    runPhase: 0,
    squash: 0,
  };
}

export function resetTurkey(turkey) {
  turkey.y = GROUND_Y - PLAYER.height;
  turkey.vy = 0;
  turkey.onGround = true;
  turkey.flapsUsed = 0;
  turkey.invulnerableUntil = 0;
  turkey.runPhase = 0;
  turkey.squash = 0;
}

export function flapTurkey(turkey, now) {
  if (turkey.onGround) {
    turkey.vy = PLAYER.flapVelocity;
    turkey.onGround = false;
    turkey.flapsUsed = 1;
    turkey.squash = -0.18;
    return true;
  }
  if (turkey.flapsUsed < 2) {
    turkey.vy = PLAYER.doubleFlapVelocity;
    turkey.flapsUsed = 2;
    turkey.squash = -0.14;
    return true;
  }
  return false;
}

export function updateTurkey(turkey, dt, now) {
  turkey.vy = Math.min(turkey.vy + PLAYER.gravity * dt, PLAYER.maxFall);
  turkey.y += turkey.vy * dt;
  const floor = GROUND_Y - turkey.height;
  if (turkey.y >= floor) {
    if (!turkey.onGround && turkey.vy > 500) turkey.squash = 0.22;
    turkey.y = floor;
    turkey.vy = 0;
    turkey.onGround = true;
    turkey.flapsUsed = 0;
  } else {
    turkey.onGround = false;
  }
  turkey.runPhase += dt * (turkey.onGround ? 14 : 6);
  turkey.squash += (0 - turkey.squash) * Math.min(1, dt * 10);
}

export function turkeyHitBox(turkey) {
  // Forgiving box: the tail feathers do not count.
  return {
    x: turkey.x + 8,
    y: turkey.y + 6,
    width: turkey.width - 22,
    height: turkey.height - 10,
  };
}

export function turkeyIsInvulnerable(turkey, now) {
  return now < turkey.invulnerableUntil;
}

// Draw Gobbles facing right: brown body, cream belly, red wattle,
// fanned tail, flapping wing, orange beak and panicked eye.
export function drawTurkey(ctx, turkey, now) {
  const blink = turkeyIsInvulnerable(turkey, now) && Math.floor(now * 12) % 2 === 0;
  if (blink) ctx.globalAlpha = 0.35;
  const cx = turkey.x + turkey.width / 2;
  const cy = turkey.y + turkey.height / 2;
  const squash = turkey.squash;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(1 + squash * 0.4, 1 - squash * 0.4);

  // Fanned tail feathers.
  for (let i = -2; i <= 2; i++) {
    const angle = (i * Math.PI) / 9 - Math.PI / 2;
    ctx.save();
    ctx.rotate(angle);
    ctx.fillStyle = i % 2 === 0 ? PALETTE.turkeyBrown : '#a06a35';
    ctx.beginPath();
    ctx.ellipse(-34, 0, 26, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.leafGold;
    ctx.beginPath();
    ctx.ellipse(-52, 0, 7, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Body.
  ctx.fillStyle = PALETTE.turkeyBrown;
  ctx.beginPath();
  ctx.ellipse(0, 4, 32, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  // Cream belly.
  ctx.fillStyle = PALETTE.turkeyCream;
  ctx.beginPath();
  ctx.ellipse(4, 12, 20, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  // Wing, flapping.
  const wingLift = turkey.onGround ? Math.sin(turkey.runPhase) * 4 : -14 - Math.sin(now * 18) * 6;
  ctx.fillStyle = '#6e451f';
  ctx.beginPath();
  ctx.ellipse(-4, wingLift, 18, 10, -0.5, 0, Math.PI * 2);
  ctx.fill();
  // Head.
  ctx.fillStyle = PALETTE.turkeyBrown;
  ctx.beginPath();
  ctx.arc(26, -18, 14, 0, Math.PI * 2);
  ctx.fill();
  // Beak + wattle.
  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.moveTo(38, -20);
  ctx.lineTo(50, -15);
  ctx.lineTo(38, -11);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d92b2b';
  ctx.beginPath();
  ctx.ellipse(36, -8, 4, 7, 0.3, 0, Math.PI * 2);
  ctx.fill();
  // Panicked eye.
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(30, -22, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1c1005';
  ctx.beginPath();
  ctx.arc(32, -22, 2.5, 0, Math.PI * 2);
  ctx.fill();
  // Legs, scrambling.
  const legSwing = turkey.onGround ? Math.sin(turkey.runPhase) * 8 : 4;
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, 26);
  ctx.lineTo(-6 + legSwing, 38);
  ctx.moveTo(10, 26);
  ctx.lineTo(10 - legSwing, 38);
  ctx.stroke();

  ctx.restore();
  ctx.globalAlpha = 1;
}
