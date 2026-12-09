// The least contrast runs (runs under a layer apart), the least text by size, and the least cover by choice and play
// turn, from a game's facts.
//   node facts-least.mjs <yard> <game>
import { readFileSync } from "node:fs";
import { join } from "node:path";
const [yard, game] = process.argv.slice(2);
const d = join(yard, "loops/.cache", game, "facts");
const idx = JSON.parse(readFileSync(join(d, "index.json"), "utf8"));
const runs = []; const size = {}; const cover = { choice: [], play: [] }; let nul = 0, tot = 0, pages = 0;
for (const f of idx.frames) for (const [sz, file] of Object.entries(f.files)) {
  pages++;
  const j = JSON.parse(readFileSync(join(d, file), "utf8"));
  const under = new Set((j.textCovered ?? []).map((c) => c.i));
  j.text.forEach((t, i) => { if (!/[\p{L}\p{N}]/u.test(t.text)) return; tot++; if (t.font > 0) size[sz] = Math.min(size[sz] ?? 99, t.font); if (t.contrast == null) { nul++; return; } if (under.has(i)) return; runs.push({ c: t.contrast, text: t.text.slice(0, 28), at: `${f.id} @${sz}`, kind: t.kind, regions: (t.regions ?? []).slice(0, 3).join(">") }); });
  const pending = j.version === 2 ? j.page.pending : j.engine?.pending;
  for (const c of j.cover?.cards ?? []) cover[pending == null ? "play" : "choice"].push({ v: c.alpha * (c.shown ?? 1), at: `${f.id} @${sz}`, name: c.name });
}
runs.sort((a, b) => a.c - b.c);
console.log(`${game}: ${pages} pages; ${tot} runs, ${nul} not measured; least text by size ${JSON.stringify(size)}`);
for (const r of runs.slice(0, 25)) console.log(`  ${r.c} ${r.kind} ${JSON.stringify(r.text)} ${r.at} ${r.regions}`);
const q = (xs, p) => xs.length === 0 ? null : [...xs].sort((a, b) => a - b)[Math.floor(p * (xs.length - 1))];
console.log(`  contrast quantiles: 0.1% ${q(runs.map((r) => r.c), 0.001)}, 1% ${q(runs.map((r) => r.c), 0.01)}, 5% ${q(runs.map((r) => r.c), 0.05)}`);
for (const k of ["choice", "play"]) { const xs = cover[k].sort((a, b) => a.v - b.v); console.log(`  cover ${k}: ${xs.length} cards, least ${xs[0]?.v} (${xs[0]?.at} ${xs[0]?.name}); below 0.5: ${xs.filter((x) => x.v < 0.5).length}`); for (const x of xs.slice(0, 3)) console.log(`    ${x.v} ${x.at} ${x.name}`); }
