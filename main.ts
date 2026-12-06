// The Clockmaker's Attic — the program that hands the game in (Node 22,
// standard library only). It copies this repository's game/ and screenshots/
// beside it to /output and writes /output/dossier.json, the summary the judge
// reads, with the vendored make.fun library. Outside the grader's container,
// MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Copy the game and its screenshots into the output directory first, so the
// dossier is built from exactly what the grader will see.
mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's own caps, as the kit's reference/gate.json states them: the
// dossier text is capped at 160 KiB, at most 4 screenshots of 256 KiB each,
// game/ holds at most 993 entries and 48 MiB, and no path under it is longer
// than 1000 bytes.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`main.ts: no dossier.json written: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}

// A short summary of what was handed in, so a local run shows the result
// at a glance: the dossier's size and how many game files went with it.
if (process.exitCode !== 1) {
  const dossierBytes = statSync(join(out, 'dossier.json')).size;
  let gameFiles = 0;
  const walk = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (entry.isDirectory()) walk(join(dir, entry.name));
      else gameFiles += 1;
    }
  };
  walk(join(out, 'game'));
  console.log(`main.ts: handed in ${gameFiles} game files, dossier.json is ${dossierBytes} bytes`);
}
