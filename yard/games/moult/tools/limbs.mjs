// Follows the edge of every limb of the painted pictures that move (client/pages/lives.ts, answered.ts). There a limb is cut
// roughly: along the line where it is joined, and anywhere on clear ground round the rest of it. Here it gets the scraps of
// outline that cut left behind and a little of the ground, and its edge is written to client/pages/cuts.ts, which the page
// cuts by. To be run again after a limb is cut otherwise or a picture painted anew.
//
//   node games/moult/tools/limbs.mjs
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { ANSWERED } from "../client/pages/answered.ts";
import { LIVES } from "../client/pages/lives.ts";

const W = 2000, GROWS = 5, SLACK = 1.6, SCRAP = 0.02, THIN = 0.0035, WISP = 0.15;
const file = (of) => fileURLToPath(new URL(`../client/pages/pictures/${of}.webp`, import.meta.url));
const convert = (...args) => execFileSync("convert", args, { maxBuffer: 1 << 28 });

function inside(poly, w, h) {
  const m = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) {
    const xs = [], at = y + 0.5;
    for (let i = 0; i < poly.length; i++) { const [x0, y0] = poly[i], [x1, y1] = poly[(i + 1) % poly.length]; if ((y0 <= at) !== (y1 <= at)) xs.push(x0 + ((at - y0) * (x1 - x0)) / (y1 - y0)); }
    xs.sort((a, b) => a - b);
    for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.max(0, Math.ceil(xs[i] - 0.5)); x < Math.min(w, xs[i + 1] - 0.5); x++) m[y * w + x] = 1;
  }
  return m;
}
/** The pieces `on` falls into: for each its pixels. */
function pieces(on, w, h) {
  const seen = new Uint8Array(w * h), all = [];
  for (let s = 0; s < on.length; s++) {
    if (!on[s] || seen[s]) continue;
    const got = [s]; seen[s] = 1;
    for (let k = 0; k < got.length; k++) { const x = got[k] % w, y = (got[k] - x) / w; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const nx = x + dx, ny = y + dy, n = ny * w + nx; if (nx >= 0 && ny >= 0 && nx < w && ny < h && on[n] && !seen[n]) { seen[n] = 1; got.push(n); } } }
    all.push(got);
  }
  return all.sort((a, b) => b.length - a.length);
}
const grown = (m, w, h, n, bars) => { let now = m; for (let k = 0; k < n; k++) { const next = now.slice(); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (now[i] || bars[i]) continue; if ((x > 0 && now[i - 1]) || (x < w - 1 && now[i + 1]) || (y > 0 && now[i - w]) || (y < h - 1 && now[i + w])) next[i] = 1; } now = next; } return now; };
/** What of `on` is nowhere wider than twice `n`: a hair of the outline of what was cut out beside it. */
function thin(on, w, h, n) {
  const off = on.map((v) => 1 - v), kept = grown(off, w, h, n, new Uint8Array(w * h)).map((v) => 1 - v), full = grown(kept, w, h, n + 2, off);
  return on.map((v, i) => v & (1 - full[i]));
}
/** Round the outside of it, along the edges of its pixels. */
function edge(m, w, h) {
  const is = (x, y) => x >= 0 && y >= 0 && x < w && y < h && m[y * w + x] === 1, s = m.indexOf(1), x0 = s % w, y0 = (s - x0) / w, out = [];
  let x = x0, y = y0, d = 0;
  const step = [[1, 0], [0, 1], [-1, 0], [0, -1]], right = [[0, 0], [-1, 0], [-1, -1], [0, -1]], left = [[0, -1], [0, 0], [-1, 0], [-1, -1]];
  do {
    const [lx, ly] = left[d], [rx, ry] = right[d];
    if (is(x + lx, y + ly)) { out.push([x, y]); d = (d + 3) % 4; }
    else if (!is(x + rx, y + ry)) { out.push([x, y]); d = (d + 1) % 4; }
    else { x += step[d][0]; y += step[d][1]; }
  } while (!(x === x0 && y === y0 && d === 0) && out.length < 1e6);
  return out;
}
function simpler(p, by) {
  const keep = new Uint8Array(p.length), far = (a, b) => { let at = -1, most = by; const [ax, ay] = p[a], dx = p[b][0] - ax, dy = p[b][1] - ay, l = Math.hypot(dx, dy); for (let i = a + 1; i < b; i++) { const d = l === 0 ? Math.hypot(p[i][0] - ax, p[i][1] - ay) : Math.abs(dy * (p[i][0] - ax) - dx * (p[i][1] - ay)) / l; if (d > most) { most = d; at = i; } } if (at > 0) { keep[at] = 1; far(a, at); far(at, b); } };
  const half = p.length >> 1; keep[0] = keep[half] = keep[p.length - 1] = 1; far(0, half); far(half, p.length - 1);
  return p.filter((_, i) => keep[i]);
}

const all = [
  ...Object.entries(LIVES).map(([of, s]) => [of, s.limbs]),
  ...Object.values(ANSWERED).flatMap((s) => Object.entries(s.limbs).map(([piece, limbs]) => [`event/${piece}`, limbs])),
];
const lines = [];
for (const [of, limbs] of all) {
  const [w, h] = convert(`${file(of)}[0]`, "-format", "%w %h", "info:").toString().split(" ").map(Number), alpha = convert(file(of), "-alpha", "extract", "-depth", "8", "gray:-"), k = w / W;
  const painted = Uint8Array.from(alpha, (a) => (a > 20 ? 1 : 0));
  // What one with a margin takes with it is none of another's: the page would leave there what two have cut out.
  const taken = new Uint8Array(w * h);
  for (const [id, limb] of Object.entries(limbs).sort(([, a], [, b]) => (b.margin === undefined ? 0 : 1) - (a.margin === undefined ? 0 : 1))) {
    const rough = inside(limb.cut.map(([x, y]) => [x * k, y * k]), w, h), its = painted.map((p, i) => p & rough[i] & (1 - taken[i])), size = its.reduce((n, x) => n + x, 0);
    const rest = painted.map((p, i) => (p && (!rough[i] || taken[i]) ? 1 : 0));
    let scraps = 0;
    // And the hairs that still hang on what stays, and what is loose once those are gone: they stood in the air where the limb had been (2026-12-28).
    for (const [of, most] of [[() => rest, SCRAP], [() => thin(rest, w, h, Math.max(2, Math.round(THIN * w))), WISP], [() => rest, 3 * SCRAP]]) {
      const near = grown(its, w, h, 2, new Uint8Array(w * h));
      for (const got of pieces(of(), w, h)) if (got.length < most * size && got.some((i) => near[i])) { scraps++; for (const i of got) { its[i] = 1; rest[i] = 0; } }
    }
    if (limb.margin !== undefined) { const wide = grown(its, w, h, limb.margin, new Uint8Array(w * h)); for (let i = 0; i < w * h; i++) if (wide[i] && painted[i] && !taken[i]) { its[i] = 1; rest[i] = 0; } }
    const g = grown(its, w, h, GROWS, rest), [most] = pieces(g, w, h), one = new Uint8Array(w * h);
    for (const i of most) one[i] = 1;
    if (limb.margin !== undefined) for (const i of most) taken[i] = 1;
    const cut = simpler(edge(one, w, h), SLACK).map(([x, y]) => [Math.round(x / k), Math.round(y / k)]);
    console.log(`${of} ${id}: ${cut.length} corners, ${scraps} scraps taken in, ${(100 * (1 - most.length / g.reduce((n, x) => n + x, 0))).toFixed(1)}% of it apart`);
    lines.push(`  "${of} ${id}": "${cut.flat().join(" ")}",`);
  }
}
writeFileSync(fileURLToPath(new URL("../client/pages/cuts.ts", import.meta.url)), `// Written by tools/limbs.mjs. Do not edit.

/** The edge of each limb, \`<picture> <limb>\`, corner after corner: so far to the right, so far down, in the picture's own measure. */
export const EDGES: Readonly<Record<string, string>> = {
${lines.join("\n")}
};
`);
