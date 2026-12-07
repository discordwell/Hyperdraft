// Pairs two headcount.ts files by seed (tune-summons, 2026-12-06): each case's fights matched by seed and the order the
// case came in that run, B - A with a 95% interval for HP lost, turns, deaths and the most people at once; and per run,
// Act 1 fight damage and survival. Same seeds and pool in both arms.
//   node headcount-pairs.ts A.json B.json [--act 1] [--cases a,b]
import { readFileSync } from "node:fs";

type Fight = { seed: number; act: number; case: string; tier: string; result: string; turns: number; hpIn: number; hpOut: number; peak: number; standing: number[] };
const argv = process.argv.slice(2);
const arg = (k: string): string | null => (argv.includes(k) ? argv[argv.indexOf(k) + 1]! : null);
const act = Number(arg("--act") ?? "1");
const only = arg("--cases")?.split(",") ?? null;
const load = (p: string): Fight[] => (JSON.parse(readFileSync(p, "utf8")) as Fight[]).filter((f) => f.act === act);
const A = load(argv[0]!);
const B = load(argv[1]!);
const lost = (f: Fight) => Math.max(0, f.hpIn - Math.max(0, f.hpOut));
const ci = (d: number[]): string => {
  const n = d.length;
  if (n === 0) return "-";
  const m = d.reduce((a, b) => a + b, 0) / n;
  if (n === 1) return `${m >= 0 ? "+" : ""}${m.toFixed(1)} (one pair)`;
  const sd = Math.sqrt(d.reduce((a, b) => a + (b - m) ** 2, 0) / (n - 1));
  const h = (1.96 * sd) / Math.sqrt(n);
  const s = (x: number) => `${x >= 0 ? "+" : ""}${x.toFixed(1)}`;
  return `${s(m)} [${(m - h).toFixed(1)}, ${(m + h).toFixed(1)}]`;
};
const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : NaN);
const keyed = (fs: Fight[]) => {
  const m = new Map<string, Fight>();
  const seen = new Map<string, number>();
  for (const f of fs) {
    const k = `${f.seed}|${f.case}`;
    const i = seen.get(k) ?? 0;
    seen.set(k, i + 1);
    m.set(`${k}|${i}`, f);
  }
  return m;
};
const ka = keyed(A);
const kb = keyed(B);
const cases = [...new Set([...A, ...B].map((f) => `${f.tier} ${f.case}`))].sort();
console.log(`act ${act}: A ${argv[0]}, B ${argv[1]}; B - A over fights paired by seed and order`);
console.log("case | fights A/B | deaths A/B | HP lost A -> B | B - A | turns B - A | most at once A -> B | B - A");
for (const tc of cases) {
  const c = tc.split(" ")[1]!;
  if (only && !only.includes(c)) continue;
  const fa = A.filter((f) => f.case === c);
  const fb = B.filter((f) => f.case === c);
  const pairs = [...ka.entries()].filter(([k]) => k.split("|")[1] === c && kb.has(k)).map(([k, a]) => [a, kb.get(k)!] as const);
  console.log(
    `${tc} | ${fa.length}/${fb.length} | ${fa.filter((f) => f.result === "loss").length}/${fb.filter((f) => f.result === "loss").length} | ${mean(fa.map(lost)).toFixed(1)} -> ${mean(fb.map(lost)).toFixed(1)} | ${ci(pairs.map(([a, b]) => lost(b) - lost(a)))} | ${ci(pairs.map(([a, b]) => b.turns - a.turns))} | ${mean(fa.map((f) => f.peak)).toFixed(1)} -> ${mean(fb.map((f) => f.peak)).toFixed(1)} | ${ci(pairs.map(([a, b]) => b.peak - a.peak))} (${pairs.length} pairs)`,
  );
}
const seeds = [...new Set(A.map((f) => f.seed))].filter((s) => B.some((f) => f.seed === s));
const runDmg = (fs: Fight[], s: number) => fs.filter((f) => f.seed === s).reduce((a, f) => a + lost(f), 0);
const died = (fs: Fight[], s: number) => (fs.some((f) => f.seed === s && f.result === "loss") ? 1 : 0);
console.log(`runs ${seeds.length}: act ${act} fight damage A ${mean(seeds.map((s) => runDmg(A, s))).toFixed(1)}, B ${mean(seeds.map((s) => runDmg(B, s))).toFixed(1)}, B - A ${ci(seeds.map((s) => runDmg(B, s) - runDmg(A, s)))}; died in act ${act} A ${seeds.filter((s) => died(A, s)).length}, B ${seeds.filter((s) => died(B, s)).length}, B - A ${ci(seeds.map((s) => 100 * (died(B, s) - died(A, s))))} points`);
