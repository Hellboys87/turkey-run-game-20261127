// Gobbles' Great Escape — hand-in program for turkey-run-game-01.
// Node 22, standard library only. Copies this repo's game/ and screenshots/
// beside this file into the output directory (MAKEFUN_OUTPUT_DIR, or
// /output in the grader) and writes /output/dossier.json with the vendored
// make.fun library, so the gate can compare it byte for byte.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const gameSource = join(repoRoot, 'game');
const shotsSource = join(repoRoot, 'screenshots');
const gameTarget = join(outputDir, 'game');
const shotsTarget = join(outputDir, 'screenshots');

mkdirSync(outputDir, { recursive: true });
rmSync(gameTarget, { recursive: true, force: true });
rmSync(shotsTarget, { recursive: true, force: true });
cpSync(gameSource, gameTarget, { recursive: true });
mkdirSync(shotsTarget, { recursive: true });
if (existsSync(shotsSource)) cpSync(shotsSource, shotsTarget, { recursive: true });

// Gate caps from the competition rules: the dossier text is capped at
// 160 KiB, at most 4 screenshots of 256 KiB each, game/ at most 993
// files / 48 MiB, paths at most 1000 bytes.
const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outputDir, 'dossier.json'), dossier);
console.log(`Wrote ${join(outputDir, 'dossier.json')} (${dossier.length} bytes)`);
