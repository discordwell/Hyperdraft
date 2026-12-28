// How far whole runs come: the floor each ends on, how many come past the lift and past the last floor, who stops them, and which keys stand in the decks that won.
// `node games/put-it-down/players/floors.ts [runs] [looks|near|knows] [hard|regular] [first seed]`. Nobody new has been counted in this fight yet: till then
// `looks` says which floors stop whoever goes by what he sees, and not how far people come.

import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import type { Difficulty } from "../../../packages/run/src/index.ts";
import { book, floorsUp, game } from "../content/index.ts";
import { TO_AN_ACT } from "../content/says.ts";
import { crew } from "./run.ts";

type End = { readonly floor: number; readonly won: boolean; readonly to: string; readonly deck: readonly string[]; readonly minutes: number };
const [runs, who, hard, first] = [Number(process.argv[2] ?? 100), (process.argv[3] ?? "looks") as keyof typeof crew, (process.argv[4] ?? "hard") as Difficulty, Number(process.argv[5] ?? 1)];
const HANDS = 4;

function run(seed: number): End {
  const { rules } = game, next = crew[who](seed);
  let s = rules.newRun({ seed, difficulty: hard });
  for (let n = 0; rules.ended(s) === null && n < 20_000; n++) {
    const r = rules.step(s, next(s));
    if (!r.ok) throw new Error(`seed ${seed}: ${r.why}`);
    s = r.state;
  }
  const won = rules.ended(s) === "won";
  return { floor: floorsUp(s), won, to: won ? "" : (s.tally.lostTo ?? "a stop"), deck: s.deck.map((c) => c.id), minutes: s.gold };
}
const count = (of: readonly string[], least = 1): string =>
  [...of.reduce((m, x) => m.set(x, (m.get(x) ?? 0) + 1), new Map<string, number>())].sort((a, b) => b[1] - a[1]).filter(([, n]) => n >= least).map(([x, n]) => `${x} ${n}`).join(", ");

if (!isMainThread) {
  for (let i = workerData as number; i < runs; i += HANDS) parentPort!.postMessage(run(first + i));
} else {
  const all: End[] = [];
  await Promise.all(Array.from({ length: Math.min(HANDS, runs) }, (_, i) => new Promise<void>((done, fail) => {
    new Worker(new URL(import.meta.url), { workerData: i, argv: process.argv.slice(2) }).on("message", (e: End) => void all.push(e)).on("error", fail).on("exit", () => done());
  })));
  const floors = all.map((e) => e.floor).sort((a, b) => a - b), at = (p: number): number => floors[Math.floor(p * (floors.length - 1))]!;
  const won = all.filter((e) => e.won), came = (floor: number): number => all.filter((e) => e.floor >= floor).length, share = (n: number, of: number): string => `${Math.round((100 * n) / Math.max(1, of))}%`;
  console.log(`${who}, ${hard}, ${all.length} runs: the middle run ends on floor ${at(0.5)} (a quarter by ${at(0.25)}, three quarters by ${at(0.75)}); at the lift ${share(came(TO_AN_ACT), all.length)}, past it ${share(came(TO_AN_ACT + 1), all.length)} (${share(came(TO_AN_ACT + 1), came(TO_AN_ACT))} of those who met it); on floor ${2 * TO_AN_ACT} ${share(came(2 * TO_AN_ACT), all.length)}, past it ${share(won.length, all.length)} (${share(won.length, came(2 * TO_AN_ACT))}), and of those past the lift ${share(won.length, came(TO_AN_ACT + 1))}`);
  console.log(`  lost to: ${count(all.filter((e) => !e.won).map((e) => e.to))}`);
  const ends = all.filter((e) => !e.won).map((e) => e.floor);
  console.log(`  lost on floor: ${[...new Set(ends)].sort((a, b) => a - b).map((f) => `${f}: ${ends.filter((x) => x === f).length}`).join(", ")}`);
  // A key counts once for each deck it stands in, and the first ten not at all.
  const kept = won.flatMap((e) => [...new Set(e.deck)].filter((id) => !book.starter.includes(id)));
  if (won.length > 0) console.log(`  in the ${won.length} decks that won: ${count(kept, Math.max(1, won.length * 0.12))}`);
}
