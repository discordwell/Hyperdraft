// node client/first/steel.mjs : the steel of the containers that the ways to start are painted on, out of the paintings of those she carries (look/art/box-<n>.webp): both ends and four of the ribs between, which the sheet repeats for a longer one (look/title-css.ts).
// They stand in the page before its script has come, so they are small. Each is made as dark as the cream of its word needs: at least 7 to 1 for the middle dot of the steel, when it is lit (asked for so, 2026-12-24).
import { execFileSync } from "node:child_process";
import { statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url)), CREAM = [255, 243, 226], WANTS = 7.5, OF = { blue: 0, red: 2, green: 1, rust: 3 };
/** In dots of the painting: its left end, four ribs from one shade to another, its right end. */
const LEFT = [0, 40], RIBS = [140, 82], RIGHT = [346, 32];
const convert = (...how) => execFileSync("convert", how, { maxBuffer: 1 << 26 });
const lin = (c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4), light = (dot, by = 1) => [0.2126, 0.7152, 0.0722].reduce((sum, k, i) => sum + k * lin(Math.min(1, (dot[i] * by) / 255)), 0);
for (const [name, n] of Object.entries(OF)) {
  const from = join(here, `../../look/art/box-${n}.webp`), raw = convert(from, "-crop", "300x110+42+28", "+repage", "-alpha", "off", "-depth", "8", "rgb:-"), dots = Array.from({ length: raw.length / 3 }, (_, i) => [raw[3 * i], raw[3 * i + 1], raw[3 * i + 2]]);
  const reads = (by) => { const all = dots.map((d) => (light(CREAM) + 0.05) / (light(d, by) + 0.05)).sort((a, b) => a - b); return all[all.length >> 1]; };
  let by = 1; while (reads(by) < WANTS) by -= 0.01;
  const file = join(here, `steel-${name}.webp`), cut = ([x, w]) => ["(", from, "-crop", `${w}x165+${x}+0`, "+repage", ")"];
  convert(...[LEFT, RIBS, RIGHT].flatMap(cut), "+append", "-channel", "RGB", "-evaluate", "multiply", by.toFixed(2), "+channel", "-define", "webp:target-size=1900", "-define", "webp:pass=6", "-define", "webp:method=6", "-define", "webp:alpha-quality=60", file);
  console.log(`steel-${name}.webp ${statSync(file).size} bytes, ${by.toFixed(2)} of its light, ${reads(by).toFixed(1)} to 1`);
}
