// The second answer: for each thing the acts it gives, saves, returns and denies, told by the rules (a), beside what comes of
// taking it away (b), from the rows of without.ts; what it came to in another build (`--before`, the same fights laid there); and how runs went that took it when it was shown (offers.ts).
//
//   node things.ts YARD DIR[,DIR] [--before DIR] [--offers DIR] [--least 12] [--sort acts|blood|their|turns] [--top 40]

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { type Build, flag, load, nameOf } from "./build.ts";
import { columns, half, mean, pm } from "./count.ts";
import { newTally } from "./ledger.ts";
import { shares } from "./offers.ts";
import { blankOf, faceParts, type Row } from "./without.ts";

export type Line = { readonly thing: string; readonly n: number; readonly give: number[]; readonly save: number[]; readonly back: number[]; readonly deny: number[]; readonly take: number[]; readonly acts: number[]; readonly own: number[]; readonly turns: number[]; readonly their: number[]; readonly hers: number[]; readonly blood: number[] };
export const rowsOf = (dirs: string): Row[] => dirs.split(",").flatMap((d) => readdirSync(d).filter((f) => f.startsWith("without.")).flatMap((f) => readFileSync(`${d}/${f}`, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l) as Row)));
/** Each thing against its blank, fight by fight. */
export function lines(b: Build, rows: readonly Row[]): Line[] {
  const at = new Map(rows.map((r) => [`${r.thing}|${r.i}`, r]));
  const blank = (r: Row): Row | undefined => (b.known.parts.has(faceParts(r.thing).id) ? at.get(`${blankOf(b, r.thing)}|${r.i}`) : (at.get(`none:${r.thing}|${r.i}`) ?? at.get(`none:nobody|${r.i}`)));
  const by = new Map<string, Line>();
  for (const r of rows) {
    if (r.thing.startsWith("blank") || r.thing.startsWith("none:")) continue;
    const o = blank(r);
    if (o === undefined) continue;
    const l = by.get(r.thing) ?? { thing: r.thing, n: 0, give: [], save: [], back: [], deny: [], take: [], acts: [], own: [], turns: [], their: [], hers: [], blood: [] };
    const t = r.tally ?? newTally();
    l.give.push(t.give); l.save.push(t.save); l.back.push(t.return); l.deny.push(t.deny); l.take.push(t.take); l.acts.push(t.give + t.save + t.return + t.deny - t.take); l.own.push(t.plain.acts);
    l.turns.push(o.turns - r.turns); l.their.push(o.theirs - r.theirs); l.hers.push(o.acts - r.acts); l.blood.push(r.to - o.to);
    by.set(r.thing, l);
  }
  return [...by.values()].map((l) => ({ ...l, n: l.acts.length }));
}
if (import.meta.main) {
  const b = await load(process.argv[2] as string), all = lines(b, rowsOf(process.argv[3] as string)).filter((l) => l.n >= Number(flag("least", "12")));
  const sort = flag("sort", "acts") as "acts" | "blood" | "their" | "turns", offers = flag("offers", ""), won = offers !== "" && existsSync(offers) ? shares(offers) : new Map<string, string>();
  const earlier = flag("before", ""), before = new Map(earlier === "" ? [] : lines(b, rowsOf(earlier)).map((l) => [l.thing, l]));
  const f = (xs: readonly number[]): string => mean(xs).toFixed(1).replace("-0.0", "0.0");
  const rows = all.sort((x, y) => mean(y[sort]) - mean(x[sort])).slice(0, Number(flag("top", "400"))).map((l) => [nameOf(b, l.thing), l.thing, `${l.n}`, f(l.give), f(l.save), f(l.back), f(l.deny), f(l.take), pm(l.acts), ...(earlier === "" ? [] : [((x) => (x ? pm(x.acts) : "-"))(before.get(l.thing))]), f(l.own), pm(l.turns), pm(l.their), pm(l.hers), pm(l.blood), mean(l.deny) - half(l.deny) > mean(l.their) + half(l.their) ? "a over b" : "", won.get(l.thing) ?? ""]);
  console.log(columns([["(a) told by the rules, (b) by taking away", "", "fights", "gives", "saves", "returns", "denies", "takes", "in all", ...(earlier === "" ? [] : ["in the other build"]), "acts it takes", "b: turns fewer", "their acts fewer", "her acts fewer", "blood saved", "", "won with it, taken by chance, and shown but not taken"], ...rows]));
}
