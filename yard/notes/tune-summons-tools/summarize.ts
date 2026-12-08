// Summarizes anchor.ts output: survival, deaths by act and by fight, HP into each act's boss, the final boss's result
// and margin.  node summarize.ts file.json [label]
import { readFileSync } from "node:fs";

type Fight = { case: string; tier: string; act: number; hpStart: number; hpEnd: number; result: string; turns: number; steps: string[]; filled: Record<string, number> };
type Boss = { act: number; case: string; bossHp: number; bossMax: number; hpIn: number; enemiesLeft: number };
type Run = { seed: number; result: string; act: number; fights: Fight[]; bosses: Boss[] };

const rows: Run[] = JSON.parse(readFileSync(process.argv[2]!, "utf8"));
const label = process.argv[3] ?? process.argv[2];
const n = rows.length;
const pct = (k: number, of = n): string => `${((100 * k) / of).toFixed(1)}%`;
const ci = (k: number, of: number): string => {
  const p = k / of;
  const h = 1.96 * Math.sqrt((p * (1 - p)) / of);
  return `[${(100 * Math.max(0, p - h)).toFixed(1)}, ${(100 * Math.min(1, p + h)).toFixed(1)}]`;
};
const mean = (xs: number[]): number => (xs.length === 0 ? NaN : xs.reduce((a, b) => a + b, 0) / xs.length);
const median = (xs: number[]): number => {
  if (xs.length === 0) return NaN;
  const s = [...xs].sort((a, b) => a - b);
  return s.length % 2 ? s[(s.length - 1) / 2]! : (s[s.length / 2 - 1]! + s[s.length / 2]!) / 2;
};
const q = (xs: number[], p: number): number => {
  if (xs.length === 0) return NaN;
  const s = [...xs].sort((a, b) => a - b);
  return s[Math.min(s.length - 1, Math.floor(p * s.length))]!;
};
const won = rows.filter((r) => r.result === "won").length;
console.log(`## ${label}: ${n} runs`);
console.log(`won ${won} (${pct(won)} ${ci(won, n)}); results: ${JSON.stringify(Object.fromEntries([...new Set(rows.map((r) => r.result))].map((k) => [k, rows.filter((r) => r.result === k).length])))}`);
// Deaths by act, by tier, by case.
const deaths = rows.filter((r) => r.result === "lost").map((r) => r.fights.find((f) => f.result === "lost")).filter((f): f is Fight => f !== undefined);
const byAct: Record<string, number> = {};
const byTier: Record<string, number> = {};
const byCase: Record<string, number> = {};
for (const f of deaths) {
  byAct[f.act] = (byAct[f.act] ?? 0) + 1;
  byTier[`A${f.act} ${f.tier}`] = (byTier[`A${f.act} ${f.tier}`] ?? 0) + 1;
  byCase[`A${f.act} ${f.case}`] = (byCase[`A${f.act} ${f.case}`] ?? 0) + 1;
}
console.log(`deaths ${deaths.length}: by act ${JSON.stringify(byAct)}; by act and tier ${JSON.stringify(byTier)}`);
console.log(`deaths by fight: ${Object.entries(byCase).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(", ")}`);
// Reaching and surviving each act.
for (const a of [1, 2, 3]) {
  const reached = rows.filter((r) => r.fights.some((f) => f.act === a)).length;
  const left = rows.filter((r) => r.fights.some((f) => f.act === a) && (r.act > a || r.result === "won")).length;
  const bossFights = rows.flatMap((r) => r.fights.filter((f) => f.act === a && f.tier === "boss"));
  const firstBoss = rows.map((r) => r.fights.find((f) => f.act === a && f.tier === "boss")).filter((f): f is Fight => f !== undefined);
  const hpIn = firstBoss.map((f) => f.hpStart);
  const bossWon = firstBoss.filter((f) => f.result === "won");
  const lost = bossFights.filter((f) => f.result === "lost").length;
  const elites = rows.flatMap((r) => r.fights.filter((f) => f.act === a && f.tier === "elite"));
  const ords = rows.flatMap((r) => r.fights.filter((f) => f.act === a && f.tier === "normal"));
  const actDmg = rows.filter((r) => r.fights.some((f) => f.act === a)).map((r) => r.fights.filter((f) => f.act === a).reduce((s, f) => s + Math.max(0, f.hpStart - f.hpEnd), 0));
  console.log(
    `act ${a}: reached ${reached} (${pct(reached)}), left ${left} (${pct(left, Math.max(1, reached))} of those reaching); ` +
      `fight damage a run in the act mean ${mean(actDmg).toFixed(1)}; ` +
      `ordinary ${ords.length} fights, mean ${mean(ords.map((f) => f.hpStart - f.hpEnd)).toFixed(1)} HP, ${ords.filter((f) => f.result === "lost").length} deaths; ` +
      `elite ${elites.length} fights (${(elites.length / Math.max(1, reached)).toFixed(2)} a run), mean ${mean(elites.map((f) => f.hpStart - f.hpEnd)).toFixed(1)} HP, ${elites.filter((f) => f.result === "lost").length} deaths; ` +
      `boss reached ${firstBoss.length}, HP in mean ${mean(hpIn).toFixed(1)} median ${median(hpIn)} P10 ${q(hpIn, 0.1)}; boss won ${bossWon.length}, lost ${lost}; ` +
      `boss HP lost (won) mean ${mean(bossWon.map((f) => f.hpStart - f.hpEnd)).toFixed(1)}, turns median ${median(firstBoss.map((f) => f.turns))}`,
  );
}
// The final boss: result and margin.
const finals = rows.map((r) => ({ r, f: r.fights.find((f) => f.act === 3 && f.tier === "boss"), b: r.bosses.find((b) => b.act === 3) })).filter((x) => x.f !== undefined);
const fw = finals.filter((x) => x.f!.result === "won");
const fl = finals.filter((x) => x.f!.result === "lost");
console.log(
  `final boss: reached ${finals.length} (${pct(finals.length)}), won ${fw.length}, lost ${fl.length}; ` +
    `won with HP left mean ${mean(fw.map((x) => x.f!.hpEnd)).toFixed(1)} median ${median(fw.map((x) => x.f!.hpEnd))} (P25 ${q(fw.map((x) => x.f!.hpEnd), 0.25)}), ` +
    `${fw.filter((x) => x.f!.hpEnd <= 10).length} with 10 or less; ` +
    `lost with the boss at HP mean ${mean(fl.map((x) => x.b?.bossHp ?? NaN)).toFixed(1)} of ${fl[0]?.b?.bossMax ?? "?"} (median ${median(fl.map((x) => x.b?.bossHp ?? NaN))}), ` +
    `steps filled at death median ${median(fl.map((x) => Object.keys(x.f!.filled).length))} of ${fl[0]?.f!.steps.length ?? "?"}, ` +
    `${fl.filter((x) => (x.b?.bossHp ?? 999) <= 0.25 * (x.b?.bossMax ?? 1)).length} lost with the boss under a quarter; turns median ${median(finals.map((x) => x.f!.turns))}`,
);
