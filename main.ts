// main.ts — the hand-in program for the Ember Clash entry.
// It copies game/ and screenshots/ from beside this file into an output
// directory ($MAKEFUN_OUTPUT_DIR, or /output by default) and writes
// dossier.json there with buildDossier from the kit's vendored
// vendor/makefun-game.ts. When the copied tree cannot become a dossier
// (for example no screenshots yet), it prints every refusal instead of
// writing a dossier, and exits non-zero. Node 22, standard library only.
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
const JPEG_MAGIC = [0xff, 0xd8, 0xff];
const IMAGE_NAME = /^[A-Za-z0-9_][A-Za-z0-9._-]{0, 127}$/;

// Every refusal buildDossier would make of the copied tree, one line each.
// Reads only directory listings (plus each screenshot's first 8 bytes), so
// it stays cheap even on a large game tree. Mirrors buildDossier's checks:
// the game/ tree (paths, entry kinds, file/byte totals, index.html) and the
// screenshots/ directory (presence, count, names, sizes, PNG/JPEG magic).
export function dossierRefusals(dir: string, caps: DossierCaps): string[] {
  const refusals: string[] = [];
  const fmt = (n: number): string => n.toLocaleString('en-US');

  const gameDir = join(dir, 'game');
  let gameStat;
  try {
    gameStat = lstatSync(gameDir);
  } catch {
    gameStat = null;
  }
  if (!gameStat || !gameStat.isDirectory()) {
    refusals.push('game/ is missing or is not a directory');
  } else {
    let totalFiles = 0;
    let totalBytes = 0;
    const stack: string[] = [''];
    while (stack.length > 0) {
      const rel = stack.pop()!;
      const abs = rel === '' ? gameDir : join(gameDir, rel);
      let entries;
      try {
        entries = readdirSync(abs, { withFileTypes: true });
      } catch {
        refusals.push(`game/${rel} cannot be read`);
        continue;
      }
      for (const entry of entries) {
        const childRel = rel === '' ? entry.name : `${rel}/${entry.name}`;
        if (Buffer.byteLength(childRel, 'utf8') > GAME_PATH_MAX_BYTES) {
          refusals.push(`game/${childRel}: path is over ${fmt(GAME_PATH_MAX_BYTES)} bytes`);
        }
        let st;
        try {
          st = lstatSync(join(gameDir, childRel));
        } catch {
          refusals.push(`game/${childRel} cannot be read`);
          continue;
        }
        if (st.isDirectory()) {
          stack.push(childRel);
        } else if (st.isFile()) {
          totalFiles += 1;
          totalBytes += st.size;
        } else {
          refusals.push(`game/${childRel}: not a file or a directory`);
        }
      }
    }
    if (caps.game_max_files !== undefined && totalFiles > caps.game_max_files) {
      refusals.push(`game/ holds ${fmt(totalFiles)} files, over the ${fmt(caps.game_max_files)} allowed`);
    }
    if (caps.game_max_bytes !== undefined && totalBytes > caps.game_max_bytes) {
      refusals.push(`game/ holds ${fmt(totalBytes)} bytes, over the ${fmt(caps.game_max_bytes)} allowed`);
    }
    const indexPath = join(gameDir, 'index.html');
    if (!existsSync(indexPath)) {
      refusals.push('game/index.html is missing');
    } else {
      const size = lstatSync(indexPath).size;
      if (size > INDEX_HTML_MAX_BYTES) {
        refusals.push(`game/index.html is ${fmt(size)} bytes, over the ${fmt(INDEX_HTML_MAX_BYTES)} allowed`);
      }
    }
  }

  const shotsDir = join(dir, 'screenshots');
  let shotsStat;
  try {
    shotsStat = lstatSync(shotsDir);
  } catch {
    shotsStat = null;
  }
  if (!shotsStat || !shotsStat.isDirectory()) {
    refusals.push('screenshots/ is missing or is not a directory');
  } else {
    const maxImages = Math.min(caps.screenshots?.max ?? DOSSIER_MAX_IMAGES, DOSSIER_MAX_IMAGES);
    const maxImageBytes = Math.min(caps.screenshots?.max_bytes ?? DOSSIER_MAX_BYTES, DOSSIER_MAX_BYTES);
    let names: string[];
    try {
      names = readdirSync(shotsDir, { withFileTypes: true })
        .filter((e) => e.isFile() && !e.name.startsWith('.'))
        .map((e) => e.name)
        .sort();
    } catch {
      refusals.push('screenshots/ cannot be read');
      names = [];
    }
    if (names.length === 0) {
      refusals.push('screenshots/ holds no image: the first is the cover');
    }
    if (names.length > maxImages) {
      refusals.push(`screenshots/ holds ${fmt(names.length)} files, over the ${fmt(maxImages)} allowed`);
    }
    for (const name of names) {
      if (!IMAGE_NAME.test(name)) {
        refusals.push(`screenshots/${name}: a name is letters, digits and . _ -, 1 to 128 characters, not starting with . or -`);
        continue;
      }
      const filePath = join(shotsDir, name);
      const size = lstatSync(filePath).size;
      if (size > maxImageBytes) {
        refusals.push(`screenshots/${name} is ${fmt(size)} bytes, over the ${fmt(maxImageBytes)} allowed`);
      }
      const head = readFileSync(filePath).subarray(0, 8);
      const isPng = PNG_MAGIC.every((b, i) => head[i] === b);
      const isJpeg = JPEG_MAGIC.every((b, i) => head[i] === b);
      if (!isPng && !isJpeg) {
        refusals.push(`screenshots/${name} is neither a PNG nor a JPEG`);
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
