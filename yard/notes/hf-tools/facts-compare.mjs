// Two fact folders of one game's pages (two builds): the least text by size in each, the least contrast (runs under a
// layer apart), and the largest change of one run's contrast between them.  node facts-compare.mjs <dirA> <dirB>
import { readFileSync } from "node:fs";
import { join } from "node:path";
const load = (d) => {
  const idx = JSON.parse(readFileSync(join(d, "index.json"), "utf8"));
  const pages = new Map();
  for (const f of idx.frames) for (const [sz, file] of Object.entries(f.files)) pages.set(`${f.id} @${sz}`, JSON.parse(readFileSync(join(d, file), "utf8")));
  return { idx, pages };
};
const [A, B] = process.argv.slice(2).map(load);
const summary = (x, name) => {
  const size = {}; let least = { c: 99 }; let under = 0;
  for (const [at, p] of x.pages) {
    const sz = at.split(" @")[1];
    const cov = new Set((p.textCovered ?? []).map((c) => c.i));
    under += cov.size;
    p.text.forEach((t, i) => {
      if (!/[\p{L}\p{N}]/u.test(t.text)) return;
      if (t.font > 0) size[sz] = Math.min(size[sz] ?? 99, t.font);
      if (t.contrast != null && !cov.has(i) && t.contrast < least.c) least = { c: t.contrast, text: t.text.slice(0, 20), at };
    });
  }
  console.log(`${name}: build ${x.idx.build}, ${x.pages.size} pages; least text ${JSON.stringify(size)}; least contrast ${JSON.stringify(least)}; ${under} runs under a layer`);
};
summary(A, "A"); summary(B, "B");
let most = { d: 0 }; let n = 0;
for (const [at, pa] of A.pages) {
  const pb = B.pages.get(at); if (!pb) continue;
  pa.text.forEach((t, i) => { const u = pb.text[i]; if (!u || u.text !== t.text || t.contrast == null || u.contrast == null) return; n++; const d = Math.abs(t.contrast - u.contrast); if (d > most.d) most = { d: Math.round(d * 100) / 100, a: t.contrast, b: u.contrast, text: t.text.slice(0, 20), at }; });
}
console.log(`runs compared ${n}; the largest change of one run's contrast ${JSON.stringify(most)}`);
