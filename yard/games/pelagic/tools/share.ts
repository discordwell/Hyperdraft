// How many of some cards somebody holds who goes for them, and somebody who takes what is good. From yard/:
//
//   node --experimental-strip-types games/pelagic/tools/share.ts "stargazer,chum,alarm_jelly" [RUNS] [THREADS]
//
// On Hard, by the quick player of `pnpm yard count tricks`. A run goes on though it was lost (`on`): that player hardly wins, and
// counted by the runs that live, a deck of Act 3 is seen in four of twenty-four. Forty runs of each take 15 minutes on 4 threads.

import { Threads } from "../../../packages/count/src/many.ts";
import type { Trail } from "../../../packages/count/src/turns.ts";

const cards = (process.argv[2] ?? "").split(",").filter(Boolean);
if (cards.length === 0) throw new Error('usage: share.ts "card_a,card_b,..." [RUNS] [THREADS]');
const runs = Number(process.argv[3] ?? 40);
const threads = new Threads(Number(process.argv[4] ?? 4));
const bare = (c: string): string => c.replace(/\++$/, "");

for (const [who, trick] of [["goes for it", { trick: { places: [cards, cards, cards] } }], ["takes what is good", {}]] as const) {
  const seeds = Array.from({ length: runs }, (_, i) => 73_100_001 + i);
  const trails = await Promise.all(seeds.map(async (k) => ((await threads.many("trails", [{ game: "pelagic", seeds: [k], free: false, on: true, look: "thin", ...trick }])) as [readonly [Trail]])[0][0]));
  for (const act of [1, 2]) {
    const held = trails.flatMap((t) => t.fights.filter((f) => f.act === act + 1).slice(0, 1)).map((f) => f.deck.filter((c) => cards.includes(bare(c))).length);
    const of100 = (n: number): number => Math.round((100 * held.filter((x) => x >= n).length) / Math.max(1, held.length));
    console.log(`${who}, by the end of Act ${act}: of ${held.length} runs, one ${of100(1)}, two ${of100(2)}, three ${of100(3)}, four ${of100(4)} of 100`);
  }
}
await threads.end();
