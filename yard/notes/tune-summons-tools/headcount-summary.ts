// Summarizes headcount.ts output by case: the people standing as each of your turns starts (mean and P90 over the fights
// still going at that turn), the most at once, and what summons brought a fight.
//   node headcount-summary.ts file.json [--cases a,b] [--only-summons] [--turns 10] [--act 1]
import { readFileSync } from "node:fs";

type Fight = {
  seed: number; act: number; day: number; case: string; tier: string; result: string; turns: number; hpIn: number; hpOut: number;
  standing: number[]; summonedStanding: number[]; peak: number; peakSummoned: number; opening: number; waves: number; summons: number; summoned: Record<string, number>;
  peakByType: Record<string, number>;
};
const argv = process.argv.slice(2);
const arg = (k: string): string | null => {
  const i = argv.indexOf(k);
  return i < 0 ? null : argv[i + 1]!;
};
const rows: Fight[] = JSON.parse(readFileSync(argv[0]!, "utf8"));
const cases = arg("--cases")?.split(",") ?? null;
const act = arg("--act") === null ? null : Number(arg("--act"));
const onlySummons = argv.includes("--only-summons");
const T = Number(arg("--turns") ?? "10");
const mean = (xs: number[]) => (xs.length === 0 ? NaN : xs.reduce((a, b) => a + b, 0) / xs.length);
const q = (xs: number[], p: number) => {
  if (xs.length === 0) return NaN;
  const s = [...xs].sort((a, b) => a - b);
  return s[Math.min(s.length - 1, Math.floor(p * s.length))]!;
};
const f1 = (x: number) => (Number.isNaN(x) ? "-" : x.toFixed(1));
const by = new Map<string, Fight[]>();
for (const r of rows) {
  if (act !== null && r.act !== act) continue;
  if (cases !== null && !cases.includes(r.case)) continue;
  const k = `${r.act} ${r.tier} ${r.case}`;
  by.set(k, [...(by.get(k) ?? []), r]);
}
const keys = [...by.keys()].sort();
console.log(`${argv[0]}: ${rows.length} fights`);
console.log(`case | fights | turns mean | lost | peak mean/P90/max | summoned a fight mean/P90/max (by type) | most summoned at once | standing at turn 1..${T}: mean/P90 (n)`);
for (const k of keys) {
  const fs = by.get(k)!;
  if (onlySummons && fs.every((f) => f.summons === 0)) continue;
  const types = new Map<string, number[]>();
  for (const f of fs) for (const [e, n] of Object.entries(f.summoned)) types.set(e, [...(types.get(e) ?? []), n]);
  // For each summoned type: summons a fight, and the most of that type standing at once (mean over fights, P90, max).
  const typeText = [...types.entries()]
    .map(([e, ns]) => {
      const at = fs.map((f) => f.peakByType?.[e] ?? 0);
      return `${e} ${f1(ns.reduce((a, b) => a + b, 0) / fs.length)}, at once ${f1(mean(at))}/${q(at, 0.9)}/${Math.max(...at)}`;
    })
    .join("; ");
  const sums = fs.map((f) => f.summons);
  const turnsText: string[] = [];
  for (let t = 0; t < T; t++) {
    const at = fs.filter((f) => f.standing.length > t).map((f) => f.standing[t]!);
    if (at.length === 0) break;
    turnsText.push(`${f1(mean(at))}/${q(at, 0.9)}${at.length < fs.length ? ` (${at.length})` : ""}`);
  }
  console.log(
    `${k} | ${fs.length} | ${f1(mean(fs.map((f) => f.turns)))} | ${fs.filter((f) => f.result === "loss").length} | ${f1(mean(fs.map((f) => f.peak)))}/${q(fs.map((f) => f.peak), 0.9)}/${Math.max(...fs.map((f) => f.peak))} | ${f1(mean(sums))}/${q(sums, 0.9)}/${Math.max(...sums)}${typeText ? ` (${typeText})` : ""} | ${Math.max(...fs.map((f) => f.peakSummoned))} | ${turnsText.join("  ")}`,
  );
}
