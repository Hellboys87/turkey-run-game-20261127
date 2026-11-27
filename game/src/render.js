// Scene rendering: sky, farm scenery, HUD and screens.
// One job: everything drawn that is not the turkey, the farmer or obstacles.
import { CANVAS_WIDTH, CANVAS_HEIGHT, GROUND_Y, PALETTE } from './config.js';
import { drawObstacle, drawCorn } from './world.js';
import { drawTurkey } from './turkey.js';
import { drawFarmer } from './farmer.js';

export function drawBackground(ctx, distance, stageIndex, leaves, now) {
  // Autumn sunset sky.
  const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  sky.addColorStop(0, PALETTE.skyTop);
  sky.addColorStop(0.55, PALETTE.skyMid);
  sky.addColorStop(1, PALETTE.skyLow);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CANVAS_WIDTH, GROUND_Y + 2);

  // Low sun.
  ctx.fillStyle = '#fff0b0';
  ctx.beginPath();
  ctx.arc(1050, 130, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 240, 176, 0.35)';
  ctx.beginPath();
  ctx.arc(1050, 130, 78, 0, Math.PI * 2);
  ctx.fill();

  // Drifting clouds.
  ctx.fillStyle = 'rgba(255, 243, 214, 0.85)';
  for (const [cx, cy, s] of [[220, 90, 1], [640, 60, 0.7], [980, 180, 0.85]]) {
    const drift = ((now * 6 + cx * 3) % (CANVAS_WIDTH + 300)) - 150;
    ctx.beginPath();
    ctx.ellipse(drift, cy, 70 * s, 18 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(drift + 40 * s, cy + 6, 46 * s, 14 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Rolling hills and the farmhouse in the distance.
  const parallax = (distance * 14) % 400;
  ctx.fillStyle = PALETTE.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = -400; x <= CANVAS_WIDTH + 400; x += 200) {
    ctx.quadraticCurveTo(x + 100 - parallax * 0.3, GROUND_Y - 120, x + 200 - parallax * 0.3, GROUND_Y);
  }
  ctx.lineTo(CANVAS_WIDTH, GROUND_Y);
  ctx.closePath();
  ctx.fill();

  // Barn silhouette.
  const barnX = 880 - ((distance * 14 * 0.5) % (CANVAS_WIDTH + 400));
  ctx.fillStyle = '#8e2f22';
  ctx.fillRect(barnX, GROUND_Y - 130, 130, 130);
  ctx.beginPath();
  ctx.moveTo(barnX - 10, GROUND_Y - 130);
  ctx.lineTo(barnX + 65, GROUND_Y - 185);
  ctx.lineTo(barnX + 140, GROUND_Y - 130);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fff3d6';
  ctx.fillRect(barnX + 45, GROUND_Y - 70, 40, 70);
  ctx.strokeStyle = '#5b1d12';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(barnX + 45, GROUND_Y - 70);
  ctx.lineTo(barnX + 85, GROUND_Y);
  ctx.moveTo(barnX + 85, GROUND_Y - 70);
  ctx.lineTo(barnX + 45, GROUND_Y);
  ctx.stroke();

  // Trees — thicker and closer in the woods stage.
  ctx.fillStyle = stageIndex >= 2 ? '#5d7a2a' : '#7a5a1e';
  for (let i = 0; i < 6; i++) {
    const tx = ((i * 260 - distance * 14 * 0.8) % (CANVAS_WIDTH + 260) + CANVAS_WIDTH + 260) % (CANVAS_WIDTH + 260) - 130;
    ctx.fillRect(tx - 5, GROUND_Y - 90, 12, 90);
    ctx.beginPath();
    ctx.arc(tx + 1, GROUND_Y - 110, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = i % 2 ? PALETTE.leafRed : PALETTE.leafGold;
    ctx.beginPath();
    ctx.arc(tx - 22, GROUND_Y - 96, 16, 0, Math.PI * 2);
    ctx.arc(tx + 24, GROUND_Y - 100, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = stageIndex >= 2 ? '#5d7a2a' : '#7a5a1e';
  }

  // Ground.
  ctx.fillStyle = PALETTE.groundTop;
  ctx.fillRect(0, GROUND_Y, CANVAS_WIDTH, 14);
  ctx.fillStyle = PALETTE.ground;
  ctx.fillRect(0, GROUND_Y + 14, CANVAS_WIDTH, CANVAS_HEIGHT - GROUND_Y - 14);
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  for (let x = 0; x < CANVAS_WIDTH; x += 90) {
    const offset = (distance * 14) % 90;
    ctx.fillRect(x - offset, GROUND_Y + 34, 46, 4);
    ctx.fillRect(x - offset + 20, GROUND_Y + 78, 30, 4);
  }

  // Falling leaves.
  for (const leaf of leaves) {
    ctx.save();
    ctx.translate(leaf.x, leaf.y);
    ctx.rotate(leaf.sway);
    ctx.fillStyle = leaf.colour;
    ctx.beginPath();
    ctx.ellipse(0, 0, leaf.size, leaf.size * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

export function drawWorldEntities(ctx, world, turkey, farmer, now) {
  for (const corn of world.corns) drawCorn(ctx, corn, now);
  for (const obstacle of world.obstacles) drawObstacle(ctx, obstacle, now);
  drawFarmer(ctx, farmer, turkey.x);
  drawTurkey(ctx, turkey, now);
}

export function drawHud(ctx, game) {
  const { score, lives, distance, stage, farmer, best } = game;
  ctx.fillStyle = 'rgba(58, 36, 16, 0.82)';
  ctx.beginPath();
  ctx.roundRect(14, 12, 560, 64, 14);
  ctx.fill();
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 26px Trebuchet MS, sans-serif';
  ctx.fillText(`SCORE ${Math.floor(score)}`, 30, 42);
  ctx.font = 'bold 20px Trebuchet MS, sans-serif';
  ctx.fillText(`${Math.floor(distance)} m  •  ${stage.name}`, 30, 66);
  // Lives as hearts.
  for (let i = 0; i < 3; i++) {
    const hx = 600 + i * 34;
    const hy = 34;
    ctx.fillStyle = i < lives ? '#e63946' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.moveTo(hx, hy + 8);
    ctx.bezierCurveTo(hx - 12, hy - 4, hx - 4, hy - 12, hx, hy - 4);
    ctx.bezierCurveTo(hx + 4, hy - 12, hx + 12, hy - 4, hx, hy + 8);
    ctx.fill();
  }
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 16px Trebuchet MS, sans-serif';
  ctx.fillText('LIVES', 596, 66);

  // Farmer proximity meter.
  const danger = 1 - Math.min(1, farmer.gap / 260);
  ctx.fillStyle = 'rgba(58, 36, 16, 0.82)';
  ctx.beginPath();
  ctx.roundRect(CANVAS_WIDTH - 330, 12, 316, 64, 14);
  ctx.fill();
  ctx.fillStyle = danger > 0.62 ? '#e63946' : '#ffd23f';
  ctx.font = 'bold 18px Trebuchet MS, sans-serif';
  ctx.fillText(danger > 0.62 ? 'FARMER BRAM IS CLOSE!' : 'Farmer Bram', CANVAS_WIDTH - 314, 36);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fillRect(CANVAS_WIDTH - 314, 46, 284, 12);
  ctx.fillStyle = danger > 0.62 ? '#e63946' : '#7fc94f';
  ctx.fillRect(CANVAS_WIDTH - 314, 46, 284 * danger, 12);
  ctx.fillStyle = '#fff3d6';
  ctx.font = '15px Trebuchet MS, sans-serif';
  ctx.fillText(`Best ${best}`, CANVAS_WIDTH - 314, 70);

  // Stage banner.
  if (game.bannerTimer > 0) {
    ctx.globalAlpha = Math.min(1, game.bannerTimer);
    ctx.fillStyle = 'rgba(58, 36, 16, 0.85)';
    ctx.beginPath();
    ctx.roundRect(CANVAS_WIDTH / 2 - 330, 120, 660, 56, 16);
    ctx.fill();
    ctx.fillStyle = '#ffd23f';
    ctx.font = 'bold 28px Trebuchet MS, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(game.banner, CANVAS_WIDTH / 2, 157);
    ctx.textAlign = 'left';
    ctx.globalAlpha = 1;
  }

  // Floating score popups.
  for (const popup of game.popups) {
    ctx.globalAlpha = Math.max(0, popup.life);
    ctx.fillStyle = popup.colour;
    ctx.font = 'bold 22px Trebuchet MS, sans-serif';
    ctx.fillText(popup.text, popup.x, popup.y);
  }
  ctx.globalAlpha = 1;
}

function drawPanel(ctx, title, lines, accent) {
  ctx.fillStyle = 'rgba(58, 36, 16, 0.88)';
  ctx.beginPath();
  ctx.roundRect(240, 90, 800, 540, 24);
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = accent;
  ctx.font = 'bold 52px Trebuchet MS, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, CANVAS_WIDTH / 2, 168);
  ctx.fillStyle = '#fff3d6';
  ctx.font = '22px Trebuchet MS, sans-serif';
  lines.forEach((line, i) => ctx.fillText(line, CANVAS_WIDTH / 2, 220 + i * 36));
  ctx.textAlign = 'left';
}

export function drawTitleScreen(ctx, best) {
  drawPanel(ctx, "GOBBLES' GREAT ESCAPE", [
    'Thanksgiving morning. The oven is hot, the carving knife is out,',
    'and Farmer Bram is right behind you. Run for the woods, Gobbles!',
    'SPACE / CLICK — flap & jump (twice for a double flap)',
    'Dodge fences, hay bales, ovens, knives & rolling pumpkins',
    'Grab corn (+10) — golden corn (+50) — near miss (+5)',
    'Survive 3000 m to escape. 3 lives. P pauses, R restarts, M mutes.',
    best > 0 ? `Best escape so far: ${best} points` : 'No escape yet — make Gobbles proud!',
  ], '#ffd23f');
  drawStartButton(ctx);
}

export function drawStartButton(ctx) {
  ctx.fillStyle = '#e63946';
  ctx.beginPath();
  ctx.roundRect(CANVAS_WIDTH / 2 - 130, 480, 260, 64, 16);
  ctx.fill();
  ctx.strokeStyle = '#fff3d6';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 30px Trebuchet MS, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('▶  START RUN', CANVAS_WIDTH / 2, 522);
  ctx.textAlign = 'left';
}

export function drawEndScreen(ctx, game) {
  const escaped = game.result === 'escaped';
  const title = escaped ? 'ESCAPED!' : 'CAUGHT!';
  const accent = escaped ? '#7fc94f' : '#e63946';
  const lines = escaped
    ? [
        'Gobbles made it to the woods! No Thanksgiving dinner today.',
        `Final score: ${Math.floor(game.score)}  •  Distance: ${Math.floor(game.distance)} m`,
        `Corn gobbled: ${game.cornEaten}  •  Near misses: ${game.nearMisses}`,
        '',
        'Press R or click RUN AGAIN to flee once more.',
      ]
    : [
        'Farmer Bram caught Gobbles... dinner is served. Oh no!',
        `Final score: ${Math.floor(game.score)}  •  Distance: ${Math.floor(game.distance)} m`,
        `Corn gobbled: ${game.cornEaten}  •  Near misses: ${game.nearMisses}`,
        '',
        'Press R or click RUN AGAIN to try another escape.',
      ];
  drawPanel(ctx, title, lines, accent);
  ctx.fillStyle = '#e63946';
  ctx.beginPath();
  ctx.roundRect(CANVAS_WIDTH / 2 - 130, 480, 260, 64, 16);
  ctx.fill();
  ctx.strokeStyle = '#fff3d6';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 28px Trebuchet MS, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('↻  RUN AGAIN', CANVAS_WIDTH / 2, 522);
  ctx.textAlign = 'left';
}

export function drawPausedOverlay(ctx) {
  ctx.fillStyle = 'rgba(20, 10, 4, 0.55)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 56px Trebuchet MS, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('PAUSED', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 10);
  ctx.font = '22px Trebuchet MS, sans-serif';
  ctx.fillText('Press P to keep running', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 34);
  ctx.textAlign = 'left';
}
