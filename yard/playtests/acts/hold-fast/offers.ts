// What a part or a person is worth to a whole run: whenever some are shown one of them or none is taken by the dice (the game's
// own `careless`, players/worth.ts), so that who took it and who did not differ in nothing else.
//
//   node offers.ts YARD [--who QUICK] [--seeds 5001-6000] [--part 0/2] [--seconds 600] --out DIR

import { appendFileSync, existsSync, mkdirSync, readdirSync, readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { flag, load, pilotOf, type Who } from "./build.ts";

type Row = { readonly seed: number; readonly won: boolean; readonly fights: number; readonly shown: readonly { readonly what: string; readonly from: readonly string[]; readonly took: string | null }[] };
export const rowsOf = (dir: string): Row[] => readdirSync(dir).filter((f) => f.startsWith("offers.")).flatMap((f) => readFileSync(`${dir}/${f}`, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l) as Row));
/** Of the runs it was shown to: the share won where it was taken and where it never was, and the difference with its interval. */
export function shares(dir: string): Map<string, string> {
  const took = new Map<string, number[]>(), left = new Map<string, number[]>();
  for (const r of rowsOf(dir)) {
    const seen = new Set(r.shown.flatMap((s) => s.from)), had = new Set(r.shown.map((s) => s.took));
    for (const id of seen) { const to = had.has(id) ? took : left; to.set(id, [...(to.get(id) ?? []), r.won ? 1 : 0]); }
  }
  return new Map([...took].map(([id, a]) => {
    const b = left.get(id) ?? [], p = (xs: readonly number[]): number => xs.reduce((n, x) => n + x, 0) / Math.max(1, xs.length), e = 1.96 * Math.sqrt((p(a) * (1 - p(a))) / a.length + (p(b) * (1 - p(b))) / Math.max(1, b.length));
    return [id, `${Math.round(100 * p(a))}% of ${a.length}, ${Math.round(100 * p(b))}% of ${b.length}: ${(100 * (p(a) - p(b))).toFixed(0)} ±${(100 * e).toFixed(0)}`];
  }));
}
if (import.meta.main) {
  const yard = process.argv[2] as string, b = await load(yard), who = flag("who", "QUICK") as Who, out = flag("out", "."), until = Date.now() + Number(flag("seconds", "600")) * 1000;
  const get = (file: string): Promise<any> => import(pathToFileURL(`${yard}/games/viviston/${file}`).href);
  const { careless } = await get("players/worth.ts"), { loose } = await get("rules/dice.ts");
  const [a = 5001, z = 6000] = flag("seeds", "5001-6000").split("-").map(Number), [part = 0, of = 1] = flag("part", "0/1").split("/").map(Number);
  mkdirSync(out, { recursive: true });
  const file = `${out}/offers.${part}.jsonl`, had = new Set((existsSync(file) ? rowsOf(out) : []).map((r) => r.seed));
  for (let seed = a + part; seed <= z && Date.now() < until; seed += of) {
    if (had.has(seed)) continue;
    const shown: Row["shown"][number][] = [], p = b.runs.play(seed, "hard", careless(pilotOf(b, who, "looks", seed), loose(seed * 7 + 3), shown));
    appendFileSync(file, `${JSON.stringify({ seed, won: p.won, fights: p.fights.filter((f: any) => f.won).length, shown } satisfies Row)}\n`);
  }
}
