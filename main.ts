// Mara and the Lighthouse — entrypoint. Copies the game and its
// screenshots into the output directory and writes the dossier with the
// kit's buildDossier, exactly as the scorer rebuilds it. Deterministic:
// the same repository writes the same bytes on every run.
import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildDossier } from './vendor/makefun-game.ts';

const repo = import.meta.dirname;
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// game/ and screenshots/ are copied whole; nothing is generated at run
// time, so the two grader runs write byte-identical output.
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
cpSync(join(repo, 'game'), join(out, 'game'), { recursive: true });
cpSync(join(repo, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// The dossier is rebuilt from the copied files, so it always matches them.
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  }),
);
console.log('wrote', out);
