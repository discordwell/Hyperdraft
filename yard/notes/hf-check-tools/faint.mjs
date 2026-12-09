// Faint runs (under the contrast floor) in a facts folder: measured, or held apart as under a layer, by page.
// node faint.mjs <facts dir> [floor]
import { readFileSync } from "node:fs";
const [d, f = "2.5"] = process.argv.slice(2); const floor = Number(f);
const ix = JSON.parse(readFileSync(d + "/index.json", "utf8")); const by = {}; let faint = 0, under = 0, least = 99;
for (const fr of ix.frames) for (const [sz, file] of Object.entries(fr.files)) {
  const j = JSON.parse(readFileSync(d + "/" + file, "utf8")); const cov = new Map((j.textCovered ?? []).map((c) => [c.i, c.by]));
  j.text.forEach((t, i) => { if (t.contrast == null) return; if (!cov.has(i)) least = Math.min(least, t.contrast); if (t.contrast < floor) { faint++; const k = `${fr.id} | ${cov.get(i) ?? "measured"} | ${JSON.stringify(t.text.slice(0, 18))} ${t.contrast}`; by[k] = (by[k] ?? 0) + 1; if (cov.has(i)) under++; } });
}
console.log(`faint runs ${faint}, held apart ${under}; least measured ${least}`);
for (const [k, n] of Object.entries(by).sort().slice(0, 14)) console.log(`  ${k}  x${n}`);
