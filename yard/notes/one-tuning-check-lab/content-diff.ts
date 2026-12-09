// The one-tuning check (2026-12-08): every content path where one tree's game differs from another's, so a merge that
// folds a tuning can be read whole. Prints each differing leaf path with both values.
//
//   node content-diff.ts <yard dir A> <tuning A or -> <yard dir B> <tuning B or ->
import { join } from "node:path";

const [dirA, tA, dirB, tB] = process.argv.slice(2) as [string, string, string, string];
async function content(dir: string, t: string): Promise<unknown> {
  const core = (await import(join(dir, "packages/core/src/index.ts"))) as Record<string, any>;
  const noir = ((await import(join(dir, "packages/content-noir/src/index.ts"))) as Record<string, any>).noir;
  return (t === "-" ? noir : core.withNamedTuning(noir, t)).content;
}
const flat = (v: unknown, at: string, out: Map<string, string>) => {
  if (v !== null && typeof v === "object") {
    for (const [k, x] of Object.entries(v as Record<string, unknown>)) flat(x, at === "" ? k : `${at}.${k}`, out);
    if (Object.keys(v as object).length === 0) out.set(at, JSON.stringify(v));
  } else out.set(at, JSON.stringify(v));
  return out;
};
const a = flat(await content(dirA, tA), "", new Map());
const b = flat(await content(dirB, tB), "", new Map());
const paths = [...new Set([...a.keys(), ...b.keys()])].sort();
let n = 0;
for (const p of paths) {
  if (a.get(p) === b.get(p)) continue;
  n++;
  console.log(`${p}: ${a.get(p) ?? "(none)"} -> ${b.get(p) ?? "(none)"}`);
}
console.log(`${n} paths differ of ${paths.length}`);
