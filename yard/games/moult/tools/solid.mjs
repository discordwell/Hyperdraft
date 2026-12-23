// Where a chip of each of the bestiary's figures can be cut from: spots that are whole, with nothing of the page in them, far
// apart. The last step of figures.mjs --book; alone: node games/moult/tools/solid.mjs. Writes client/stage/solid.ts.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url)), OUT = join(HERE, "../client/stage/solid.ts"), BOOK = join(HERE, "../client/pictures/book");
/** Across how many cells a picture is looked at, how many spots are taken, and how large one is at most, a share of the width. */
const ACROSS = 120, SPOTS = 8, MOST = 0.075;

const rows = [];
for (const [, name, w, h] of readFileSync(join(HERE, "../client/stage/leaves.ts"), "utf8").matchAll(/^ {2}"([^"]+)": \{ url: .*?, w: (\d+), h: (\d+),/gm)) {
  const file = join(BOOK, `${name}.webp`);
  if (!existsSync(file) || /\/(part|gap)-|-short$/.test(name)) continue;
  const high = Math.max(1, Math.round((ACROSS * Number(h)) / Number(w)));
  const a = execFileSync("convert", [file, "-alpha", "extract", "-resize", `${ACROSS}x${high}!`, "-depth", "8", "gray:-"], { maxBuffer: 1 << 26 });
  // How far each cell is from the nearest that is not whole, both ways over the sheet.
  const far = new Float32Array(ACROSS * high), at = (x, y) => (x < 0 || y < 0 || x >= ACROSS || y >= high ? 0 : far[y * ACROSS + x]);
  for (let y = 0; y < high; y++) for (let x = 0; x < ACROSS; x++) far[y * ACROSS + x] = a[y * ACROSS + x] < 250 ? 0 : Math.min(at(x - 1, y) + 1, at(x, y - 1) + 1, at(x - 1, y - 1) + 1.41, at(x + 1, y - 1) + 1.41);
  for (let y = high - 1; y >= 0; y--) for (let x = ACROSS - 1; x >= 0; x--) if (far[y * ACROSS + x] > 0) far[y * ACROSS + x] = Math.min(far[y * ACROSS + x], at(x + 1, y) + 1, at(x, y + 1) + 1, at(x + 1, y + 1) + 1.41, at(x - 1, y + 1) + 1.41);
  const cells = [...far.keys()].filter((i) => far[i] > 1.5).sort((p, q) => far[q] - far[p] || p - q), spots = [];
  for (const near of [0.22, 0.12, 0.05]) for (const i of cells) {
    if (spots.length >= SPOTS || far[i] < far[cells[0]] * 0.35) break;
    const x = i % ACROSS, y = Math.floor(i / ACROSS);
    if (spots.every(([p, q]) => Math.hypot(p - x, q - y) > near * ACROSS)) spots.push([x, y, far[i]]);
  }
  if (spots.length > 0) rows.push(`  "${name}": [${spots.map(([x, y, r]) => `[${((x + 0.5) / ACROSS).toFixed(3)}, ${((y + 0.5) / high).toFixed(3)}, ${Math.min(MOST, (r * 0.85) / ACROSS).toFixed(3)}]`).join(", ")}],`);
}
writeFileSync(OUT, `// Made by tools/solid.mjs from the bestiary's figures. Do not edit.

/** Where a chip of a figure can be cut from: the middle of a whole spot, shares of the picture's width and height, and how far it goes, a share of its width. */
export const SOLID: Readonly<Record<string, readonly (readonly [u: number, v: number, r: number])[]>> = {
${rows.join("\n")}
};
`);
console.log(`${rows.length} figures have spots to be chipped at`);
