// How much of the gap between two players is acts: the fights of the better one, fought again by the other from the same
// deck, health and shuffles.
//
//   node gap.ts YARD --fights DIR [--from TWO-looks] [--who FAIR] [--n 200] [--part 0/2] [--seconds 600] --out DIR
//   node gap.ts --read DIR FAIR

import { mkdirSync } from "node:fs";
import { flag, load, type Who } from "./build.ts";
import { columns, f1, FEW, half, mean, pm, share } from "./count.ts";
import { fight } from "./fight.ts";
import { add, fightOf, type Named, playedIn, rowsIn } from "./rows.ts";
import { fightsOf } from "./turns.ts";
import { sample } from "./without.ts";

type One = { readonly won: boolean; readonly to: number; readonly turns: number; readonly acts: number; readonly theirs: number };
type Row = Named & { readonly act: number; readonly tier: string; readonly case: string; readonly from: number; readonly a: One; readonly b: One };
if (process.argv.includes("--read")) {
  const [, , , dir = ".", who = "FAIR"] = process.argv;
  const all = rowsIn<Row>(dir, `gap-${who}`, fightOf);
  const line = (name: string, of: readonly Row[]): string[] => {
    const A = mean(of.map((r) => r.a.theirs)), B = mean(of.map((r) => r.b.theirs)), blood = (r: Row, o: One): number => r.from - o.to, p = mean(of.map((r) => blood(r, r.a))), q = mean(of.map((r) => blood(r, r.b)));
    const more = of.map((r) => blood(r, r.b) - blood(r, r.a));
    // Blood = blows struck times blood a blow. Half of the crossed part goes to each.
    const [pa, qb] = [p / A, q / B], acts = (B - A) * ((pa + qb) / 2);
    return [name, `${of.length}`, share(of.filter((r) => r.a.won).length, of.length), share(of.filter((r) => r.b.won).length, of.length), pm(of.map((r) => r.b.turns - r.a.turns)), pm(of.map((r) => r.b.acts - r.a.acts)), pm(of.map((r) => r.b.theirs - r.a.theirs)), pm(more), `${f1(pa)}, ${f1(qb)}`, of.length < FEW || mean(more) - half(more) <= 0 ? "-" : `${Math.round((100 * acts) / (q - p))}%`];
  };
  console.log(columns([["the same fights", "fights", "won by the strongest", `won by ${who}`, "turns more", "her acts more", "their acts more", "blood more", "blood for each act of theirs", "of the blood: more acts of theirs"], line("all", all), ...[1, 2, 3].map((act) => line(`act ${act}`, all.filter((r) => r.act === act))), line("won by both", all.filter((r) => r.a.won && r.b.won))]));
} else if (import.meta.main) {
  const b = await load(process.argv[2] as string), who = flag("who", "FAIR") as Who, [part = 0, of = 1] = flag("part", "0/1").split("/").map(Number), out = flag("out", "."), until = Date.now() + Number(flag("seconds", "600")) * 1000;
  const fights = sample(fightsOf(flag("fights", "."), flag("from", "TWO-looks")), Number(flag("n", "200")));
  mkdirSync(out, { recursive: true });
  const there = playedIn<Row>(out, `gap-${who}`, fightOf);
  fights.forEach((f, i) => {
    if (i % of !== part || there.has(fightOf(f)) || Date.now() > until) return;
    const r = fight(b, f.setup, who);
    add(`${out}/gap-${who}.${part}.jsonl`, [{ seed: f.seed, nth: f.nth, act: f.act, tier: f.tier, case: f.case, from: f.from, a: { won: f.won, to: f.to, turns: f.turns, acts: f.acts, theirs: f.theirs }, b: { won: r.won, to: r.to, turns: r.turns, acts: r.acts, theirs: r.theirs } } satisfies Row]);
  });
}
