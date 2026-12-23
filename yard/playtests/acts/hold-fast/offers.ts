// What a part or a person is worth to a whole run: whenever some are shown one of them or none is taken by the dice (the game's
// own `careless`, players/worth.ts), so that who took it and who did not differ in nothing else.
//
//   node offers.ts YARD [--who QUICK] [--seeds 5001-6000] [--part 0/2] [--seconds 600] --out DIR
//
// One row a run in DIR/offers-WHO.<part>.jsonl; things.ts prints what they say.

import { mkdirSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { flag, load, pilotOf, type Who } from "./build.ts";
import { apart } from "./count.ts";
import { add, playedIn, rowsIn } from "./rows.ts";

type Row = { readonly seed: number; readonly won: boolean; readonly fights: number; readonly shown: readonly { readonly what: string; readonly from: readonly string[]; readonly took: string | null }[] };
const seedOf = (r: Row): string => `${r.seed}`;
/** Of this player's runs that it was shown to: the share won where it was taken and where it never was, and the difference with its interval. */
export function shares(dir: string, who: string): Map<string, string> {
  const took = new Map<string, number[]>(), left = new Map<string, number[]>();
  for (const r of rowsIn<Row>(dir, `offers-${who}`, seedOf)) {
    const seen = new Set(r.shown.flatMap((s) => s.from)), had = new Set(r.shown.map((s) => s.took));
    for (const id of seen) { const to = had.has(id) ? took : left; to.set(id, [...(to.get(id) ?? []), r.won ? 1 : 0]); }
  }
  const won = (xs: readonly number[]): number => xs.reduce((n, x) => n + x, 0);
  return new Map([...took].map(([id, a]) => { const b = left.get(id) ?? []; return [id, `${won(a)} of ${a.length}, ${won(b)} of ${b.length}: ${apart(won(a), a.length, won(b), b.length)}`]; }));
}
if (import.meta.main) {
  const yard = process.argv[2] as string, b = await load(yard), who = flag("who", "QUICK") as Who, out = flag("out", "."), until = Date.now() + Number(flag("seconds", "600")) * 1000;
  const get = (file: string): Promise<any> => import(pathToFileURL(`${yard}/games/viviston/${file}`).href);
  const { careless } = await get("players/worth.ts"), { loose } = await get("rules/dice.ts");
  const [a = 5001, z = 6000] = flag("seeds", "5001-6000").split("-").map(Number), [part = 0, of = 1] = flag("part", "0/1").split("/").map(Number);
  mkdirSync(out, { recursive: true });
  const file = `${out}/offers-${who}.${part}.jsonl`, there = playedIn<Row>(out, `offers-${who}`, seedOf);
  for (let seed = a + part; seed <= z && Date.now() < until; seed += of) {
    if (there.has(`${seed}`)) continue;
    const shown: Row["shown"][number][] = [], p = b.runs.play(seed, "hard", careless(pilotOf(b, who, "looks", seed), loose(seed * 7 + 3), shown));
    add(file, [{ seed, won: p.won, fights: p.fights.filter((f: any) => f.won).length, shown } satisfies Row]);
  }
}
