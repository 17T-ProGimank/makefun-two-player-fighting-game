// Ember Clash — the hand-in program.
//
// Run with Node 22: `MAKEFUN_OUTPUT_DIR=out node main.ts` (or with no
// variable, it writes to /output, the grader's directory). It copies the
// game/ and screenshots/ folders that sit beside this file into the output
// directory, then writes /output/dossier.json with buildDossier from the
// kit's vendored vendor/makefun-game.ts. Standard library only, no network,
// no build step: the same bytes come out of every run.
import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier,
  DOSSIER_MAX_BYTES,
  DOSSIER_MAX_IMAGES,
  DossierError,
  GAME_PATH_MAX_BYTES,
  INDEX_HTML_MAX_BYTES,
  type DossierCaps,
} from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

const PNG_MAGIC = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const NAME_RE = /^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/;

function isPngOrJpeg(bytes: Uint8Array): boolean {
  if (bytes.length >= 8 && PNG_MAGIC.every((b, i) => bytes[i] === b)) return true;
  return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
}

// Every refusal buildDossier would make of the copied tree, one line each.
// Reads only directory listings and each screenshot's first 8 bytes, so it
// stays cheap to run after a failed hand-in and explains what went wrong.
function dossierRefusals(dir: string, caps: DossierCaps): string[] {
  const refusals: string[] = [];
  const fmt = (n: number): string => n.toLocaleString('en-US');
  const gameDir = join(dir, 'game');
  const shotsDir = join(dir, 'screenshots');
  const maxShots = Math.min(caps.screenshots?.max ?? DOSSIER_MAX_IMAGES, DOSSIER_MAX_IMAGES);
  const maxShotBytes = Math.min(caps.screenshots?.max_bytes ?? DOSSIER_MAX_BYTES, DOSSIER_MAX_BYTES);

  if (!existsSync(gameDir) || !lstatSync(gameDir).isDirectory()) {
    refusals.push('game/ is missing or is not a directory');
  } else {
    let entries = 0;
    let bytes = 0;
    const stack: string[] = [gameDir];
    while (stack.length > 0) {
      const current = stack.pop() as string;
      for (const name of readdirSync(current)) {
        const path = join(current, name);
        const rel = path.slice(gameDir.length + 1);
        if (Buffer.byteLength(rel, 'utf8') > GAME_PATH_MAX_BYTES) {
          refusals.push(`game/${rel} path is over ${fmt(GAME_PATH_MAX_BYTES)} bytes`);
        }
        const stat = lstatSync(path);
        entries += 1;
        if (stat.isDirectory()) {
          stack.push(path);
        } else if (stat.isFile()) {
          bytes += stat.size;
        } else {
          refusals.push(`game/${rel} is not a plain file or directory`);
        }
      }
    }
    if (caps.game_max_files !== undefined && entries > caps.game_max_files) {
      refusals.push(`game/ holds ${fmt(entries)} files and directories, over the ${fmt(caps.game_max_files)} allowed`);
    }
    if (caps.game_max_bytes !== undefined && bytes > caps.game_max_bytes) {
      refusals.push(`game/ holds ${fmt(bytes)} bytes, over the ${fmt(caps.game_max_bytes)} allowed`);
    }
    const indexPath = join(gameDir, 'index.html');
    if (!existsSync(indexPath) || !lstatSync(indexPath).isFile()) {
      refusals.push('game/index.html is missing or is not a regular file');
    } else if (lstatSync(indexPath).size > INDEX_HTML_MAX_BYTES) {
      refusals.push(`game/index.html is ${fmt(lstatSync(indexPath).size)} bytes, over the ${fmt(INDEX_HTML_MAX_BYTES)} allowed`);
    }
  }

  if (!existsSync(shotsDir) || !lstatSync(shotsDir).isDirectory()) {
    refusals.push('screenshots/ is missing or is not a directory');
  } else {
    const files = readdirSync(shotsDir).filter((name) => !name.startsWith('.'));
    if (files.length === 0) {
      refusals.push('screenshots/ holds no images');
    }
    if (files.length > maxShots) {
      refusals.push(`screenshots/ holds ${fmt(files.length)} images, over the ${fmt(maxShots)} allowed`);
    }
    for (const name of files) {
      if (!NAME_RE.test(name)) {
        refusals.push(`screenshots/${name} has a name outside letters, digits and . _ -`);
        continue;
      }
      const path = join(shotsDir, name);
      if (!lstatSync(path).isFile()) {
        refusals.push(`screenshots/${name} is not a regular file`);
        continue;
      }
      const size = lstatSync(path).size;
      if (size > maxShotBytes) {
        refusals.push(`screenshots/${name} is ${fmt(size)} bytes, over the ${fmt(maxShotBytes)} allowed`);
      }
      const head = readFileSync(path).subarray(0, 8);
      if (!isPngOrJpeg(head)) {
        refusals.push(`screenshots/${name} is not a PNG or JPEG image`);
      }
    }
  }

  return refusals;
}

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  if (err instanceof DossierError) {
    for (const line of dossierRefusals(out, caps)) {
      console.error(`  ${line}`);
    }
    console.error(`main.ts: no dossier.json written: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
