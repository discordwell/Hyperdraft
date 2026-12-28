// Counts on the rules' own charts what the wiki's odds cannot work out (BESIDE and LATE in wiki/odds.ts). From yard/, four minutes for
// 10,000 charts an act: node games/viviston/players/odds.ts 10000

import { book } from "../content/index.ts";
import { drawChart, gentle } from "../rules/chart.ts";
import { loose } from "../rules/dice.ts";

/** Over so many charts of an act: how often none, one, two ... of its fights stand where only soft ones may, and how often a group that stands late is dealt to a fight, against one that may stand anywhere but there; null: the act has none. */
export function counted(act: number, charts: number, from = 0): { readonly beside: readonly number[]; readonly late: number | null } {
  const beside: number[] = [], met = new Map<string, number>();
  for (let seed = from + 1; seed <= from + charts; seed++) {
    const { stops } = drawChart(loose(seed), book, act), near = gentle(stops, act), n = stops.filter((x) => x.kind === "fight" && near.has(x.id)).length;
    while (beside.length <= n) beside.push(0);
    beside[n]!++;
    for (const { group } of stops) if (group !== null) met.set(group, (met.get(group) ?? 0) + 1);
  }
  const often = (late: boolean): number => { const all = Object.entries(book.groups).filter(([, g]) => g.act === act && g.rank === "fight" && !g.soft && (g.late !== undefined) === late).map(([id]) => met.get(id) ?? 0); return all.reduce((x, y) => x + y, 0) / all.length; };
  return { beside: beside.map((n) => n / charts), late: Number.isNaN(often(true)) ? null : often(true) / often(false) };
}

if (import.meta.main) for (let act = 1; act <= book.numbers.acts; act++) {
  const { beside, late } = counted(act, Number(process.argv[2] ?? 10_000));
  console.log(`act ${act}: BESIDE [${beside.map((p) => p.toFixed(3)).join(", ")}]${late === null ? "" : `, LATE ${late.toFixed(2)}`}`);
}
