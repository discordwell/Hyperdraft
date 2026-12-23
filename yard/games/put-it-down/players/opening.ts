// What a floor says to the one opening every stranger found by the second fight: the end opposite to where they stand down, theirs up. Of every group,
// with the first ten keys: how many of 100 newcomers win it (`looks`), how the good player does (`near`), and what it costs him in rungs of 16 to end
// his first turn at a slope of 3 or more and go on as he likes; a floor that was lost counts 24. An opening that costs him nothing is an answer to that floor.
// `node games/put-it-down/players/opening.ts [deals] [hard|regular] [groups, with commas] [deck] [first deal]`.
// A number of 60 deals is out by one rung either way: whoever picks the best of many groups counts it again on deals it was not picked by.

import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import type { FightAct } from "../../../packages/run/src/index.ts";
import { book } from "../content/index.ts";
import { type Fight, slope } from "../fight/beam.ts";
import { door } from "../fight/door.ts";
import { GROUPS } from "../fight/foes.ts";
import { DECKS, PLAYERS, fight, turns } from "./fights.ts";

const STEEP = 3, LOST = 24, HANDS = 4;
const [deals, hard, deck, first] = [Number(process.argv[2] ?? 24), process.argv[3] === "regular" ? "regular" : "hard", process.argv[5] ?? "plain", Number(process.argv[6] ?? 1)] as const;
const groups = ((said) => (said === undefined || said === "all" ? Object.keys(GROUPS) : said.split(",")))(process.argv[4]);

/** As he likes, but steep at the end of his first turn. */
const opened = (f: Fight, seed: number): readonly FightAct[] =>
  f.turn === 1 ? turns(f, 6, 6, (g) => (g.down !== null ? -1000 : door.value(g) - (Math.abs(slope(g)) < STEEP ? 40 : 0)))[0]!.keys : PLAYERS["near"]!(f, seed);

function row(group: string): string {
  const play = (who: Parameters<typeof fight>[2]) => {
    const all = Array.from({ length: deals }, (_, i) => fight(group, DECKS[deck]!, who, first + i, undefined, book.numbers.foeHits[hard]));
    const mean = (g: (x: (typeof all)[number]) => number): number => all.reduce((n, x) => n + g(x), 0) / deals;
    return { won: Math.round((100 * all.filter((x) => x.won).length) / deals), cost: mean((x) => (x.won ? book.numbers.health - x.left : LOST)), turns: mean((x) => x.turns) };
  };
  const [new_, good, open] = [play(PLAYERS["looks"]!), play(PLAYERS["near"]!), play(opened)], more = open.cost - good.cost;
  const say = (r: typeof good): string => `${String(r.won).padStart(3)}%  ${r.cost.toFixed(1).padStart(4)} rungs  ${r.turns.toFixed(1)} t`;
  return `${group.padEnd(10)} ${say(new_)}   | ${say(good)}   | ${more >= 0 ? "+" : ""}${more.toFixed(1)}  (${open.won}%)`;
}

if (!isMainThread) for (let i = workerData as number; i < groups.length; i += HANDS) parentPort!.postMessage([i, row(groups[i]!)]);
else {
  const rows: string[] = [];
  await Promise.all(Array.from({ length: Math.min(HANDS, groups.length) }, (_, i) => new Promise<void>((done, fail) => {
    new Worker(new URL(import.meta.url), { workerData: i, argv: process.argv.slice(2) }).on("message", ([n, line]: [number, string]) => void (rows[n] = line)).on("error", fail).on("exit", () => done());
  })));
  console.log(`${deck}, ${hard}, ${deals} deals from ${first}\n${"".padEnd(10)} the newcomer              | the good player           | what the opening costs him, and of 100 won with it\n${rows.join("\n")}`);
}
