// Deterministic scene presets for screenshots.
// One job: put the game into a photogenic state for ?scene=title|play|end.
import { GROUND_Y } from './config.js';

export function applyScenePreset(game, scene) {
  if (scene === 'title') {
    game.state = 'title';
    return;
  }
  if (scene === 'play') {
    game.state = 'play';
    game.score = 1240;
    game.distance = 1234;
    game.lives = 3;
    game.world.distance = 1234;
    game.world.stageIndex = 1;
    game.world.banner = 'THE KITCHEN YARD — the oven is lit!';
    game.world.bannerTimer = 99;
    game.banner = 'THE KITCHEN YARD — the oven is lit!';
    game.bannerTimer = 99;
    // A busy mid-run moment: oven ahead, knife in the air, corn to grab.
    game.world.obstacles = [
      { kind: 'oven', x: 820, y: GROUND_Y - 96, width: 92, height: 96, score: 25, passed: false, rollPhase: 0, speedBoost: 0 },
      { kind: 'knife', x: 1020, y: GROUND_Y - 190, width: 86, height: 26, score: 30, passed: false, rollPhase: 0.4, speedBoost: 120 },
      { kind: 'fence', x: 1150, y: GROUND_Y - 74, width: 46, height: 74, score: 15, passed: false, rollPhase: 0, speedBoost: 0 },
    ];
    game.world.corns = [
      { x: 560, y: GROUND_Y - 60, width: 26, height: 34, golden: false, bob: 0.5, taken: false },
      { x: 604, y: GROUND_Y - 60, width: 26, height: 34, golden: false, bob: 1.1, taken: false },
      { x: 648, y: GROUND_Y - 190, width: 26, height: 34, golden: true, bob: 2.0, taken: false },
    ];
    game.turkey.y = GROUND_Y - 62 - 130;
    game.turkey.vy = -220;
    game.turkey.onGround = false;
    game.farmer.gap = 150;
    game.farmer.mood = 'Coming for dinner!';
    game.popups = [{ text: '+10 CORN!', x: 560, y: 430, life: 1, colour: '#ffd23f' }];
    return;
  }
  if (scene === 'end') {
    game.state = 'end';
    game.result = 'caught';
    game.score = 1870;
    game.distance = 1684;
    game.lives = 0;
    game.cornEaten = 14;
    game.nearMisses = 6;
    game.farmer.gap = 0;
    game.bannerTimer = 0;
    game.world.bannerTimer = 0;
    game.world.obstacles = [
      { kind: 'oven', x: 900, y: GROUND_Y - 96, width: 92, height: 96, score: 25, passed: false, rollPhase: 0, speedBoost: 0 },
    ];
    return;
  }
  if (scene === 'escaped') {
    game.state = 'end';
    game.result = 'escaped';
    game.score = 3420;
    game.distance = 3000;
    game.lives = 2;
    game.cornEaten = 31;
    game.nearMisses = 11;
    return;
  }
}
