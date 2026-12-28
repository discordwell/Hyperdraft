// Makes tiles.webp from five painted surfaces that repeat: node tiles.mjs <folder with skin, membrane, bone, tendon and metal .webp>. Needs ImageMagick.
// Of each only how light it is is kept, without the slow change across it, which would show as a pattern where it repeats.
import { execFileSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const from = process.argv[2], tmp = mkdtempSync(join(tmpdir(), 'tiles-')), run = (...a) => execFileSync('convert', a);
const flat = ['skin', 'membrane', 'bone', 'tendon', 'metal'].map((n) => {
  const g = join(tmp, `${n}.png`), wide = join(tmp, `${n}-wide.png`), out = join(tmp, `${n}-flat.png`);
  run(join(from, `${n}.webp`), '-colorspace', 'Gray', '-resize', '512x512!', '-depth', '8', g);
  run(g, '-virtual-pixel', 'tile', '-blur', '0x40', wide);
  run(g, wide, '-compose', 'Divide_Src', '-composite', '-evaluate', 'multiply', '0.5', out);
  return out;
});
run(...flat, '-append', '-quality', '82', join(import.meta.dirname, 'tiles.webp'));
