// news-image-20261205 — "Sum up 5 December's world news in one image" (make.fun).
// Copies the entry.png beside this file to /output/entry.png (or MAKEFUN_OUTPUT_DIR).
// Node standard library only; no network.

import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const source = fileURLToPath(new URL('./entry.png', import.meta.url));
if (!existsSync(source)) {
  throw new Error(`entry.png is missing beside main.ts (looked for ${source})`);
}

// Gate check (make.fun image limits: PNG/JPEG, at most 1 MiB and 1024x1024):
// warn on stderr before copying so a local run surfaces a refusal early.
const MAX_BYTES = 1048576;
const MAX_DIM = 1024;
const bytes = statSync(source).size;
const head = readFileSync(source).subarray(0, 24);
const PNG_SIG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const isPng = head.length >= 24 && PNG_SIG.every((v, i) => head[i] === v)
  && String.fromCharCode(...head.subarray(12, 16)) === 'IHDR';
if (!isPng) {
  console.error('main.ts: entry.png is not a PNG with a readable IHDR header; the gate refuses it.');
} else {
  const width = head.readUInt32BE(16);
  const height = head.readUInt32BE(20);
  if (bytes > MAX_BYTES) console.error(`picture cap: entry.png is ${bytes} bytes (max ${MAX_BYTES})`);
  if (width > MAX_DIM || height > MAX_DIM) console.error(`picture cap: entry.png is ${width}x${height} pixels (max ${MAX_DIM}x${MAX_DIM})`);
  console.log(`entry.png: ${width}x${height} PNG, ${bytes} bytes`);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(outDir, { recursive: true });
const dest = join(outDir, 'entry.png');
copyFileSync(source, dest);
console.log(`copied entry.png -> ${dest}`);
