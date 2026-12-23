// Read card rewards only. The final deck also includes starter cards and purchases,
// and omits cards that were taken and later removed. Upgrades keep their card id.
import type { CensusRun } from "./damage-census.ts";

type Run = { readonly fightRun: Pick<CensusRun["fightRun"], "seed" | "result" | "picks"> };

function summary(runs: readonly Run[]): string[] {
  const acts = new Map<number, { repeats: number; screens: number }>();
  const winners = new Map<string, number>();
  let slots = 0, offered = 0, taken = 0, distinct = 0, wins = 0;
  for (const { fightRun } of runs) {
    const seen = new Set<string>();
    const picked = new Set<string>();
    const starter = new Set(fightRun.picks[0]?.deck.map(([id]) => id) ?? []);
    let act = 1, day = 0;
    for (const p of fightRun.picks) {
      // CardPick records the day within the act. A boss can pay multiple
      // rewards on the same day, so advance only when the day resets.
      if (p.day < day) act++;
      day = p.day;
      if (p.options.length === 0) continue;
      const row = acts.get(act) ?? { repeats: 0, screens: 0 };
      row.screens++;
      if (p.options.every(([id]) => seen.has(id))) row.repeats++;
      acts.set(act, row);
      for (const [id] of p.options) seen.add(id);
      slots += p.options.length;
      if (p.pick !== null) {
        picked.add(p.options[p.pick]![0]);
        taken++;
      }
    }
    distinct += picked.size;
    offered += seen.size;
    if (fightRun.result === "won") {
      wins++;
      for (const id of picked) if (!starter.has(id)) winners.set(id, (winners.get(id) ?? 0) + 1);
    }
  }
  if (!slots) return [`No card rewards offered (n=${runs.length}).`];
  const mean = (n: number) => (n / runs.length).toFixed(2);
  const lines = [
    `Card rewards per run (n=${runs.length})  ${mean(offered)} distinct in ${mean(slots)} slots, ${mean(distinct)} distinct in ${mean(taken)} picks`,
    `Reward screens with no new cards  ${[...acts].map(([act, r]) => `Act ${act} ${r.repeats}/${r.screens}`).join(", ")}`,
  ];
  if (!winners.size) return lines;
  const top = [...winners].sort(([a, x], [b, y]) => y - x || a.localeCompare(b)).slice(0, 3);
  // Count shared picks across ordered pairs without enumerating pairs. A card
  // picked in k winning runs is shared with k-1 others in each of those runs.
  const counts = [...winners.values()];
  const shared = counts.reduce((s, k) => s + k * (k - 1), 0);
  const pairs = counts.reduce((s, k) => s + k * (wins - 1), 0);
  const overlap = pairs ? `  Each distinct pick also taken in ${(100 * shared / pairs).toFixed(1)}% of other wins on average.` : "";
  lines.push(`Most common nonstarter picks in wins  ${top.map(([id, n]) => `${id} ${n}/${wins}`).join(", ")}.${overlap}`);
  return lines;
}

/** Compare on shared seeds only, as in abLines. The winners can differ between arms. */
export function rewardLines(a: readonly Run[], b?: readonly Run[]): string[] {
  if (!b) return summary(a);
  const bySeed = (runs: readonly Run[]) => new Map(runs.map(r => [r.fightRun.seed, r]));
  const left = bySeed(a), right = bySeed(b);
  const seeds = [...left.keys()].filter(seed => right.has(seed));
  if (!seeds.length) return ["No shared seeds for reward comparison."];
  return [
    ...summary(seeds.map(s => left.get(s)!)).map(line => `A  ${line}`),
    ...summary(seeds.map(s => right.get(s)!)).map(line => `B  ${line}`),
  ];
}
