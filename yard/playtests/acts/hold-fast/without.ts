// The second answer, by taking away: the same fight, laid the same and shuffled the same, with a thing in it and with a blank in
// its place. A blank has the grip and the places of the thing and no words. A part stands where a Palm stood and is among
// the first three hands drawn; a person is aboard or not; a kind of place is there or a plain arm is.
//
//   node without.ts YARD --fights DIR [--who TWO] [--from TWO-looks] [--things all|base|people|arms|top:16|ID,ID] [--n 24] [--part 0/2] [--seconds 600] --out DIR
//
// `top:16`: the sixteen that came to the most acts a fight in the fights of DIR, of those she had in eight or more.
//
// One row a fight in DIR/without.<part>.jsonl. A blank is fought once for all things of its grip and places.

import { appendFileSync, existsSync, mkdirSync, readdirSync, readFileSync } from "node:fs";
import { type Build, flag, load, type Who } from "./build.ts";
import { fight, type Fought, startOf } from "./fight.ts";
import type { Tally } from "./ledger.ts";
import type { FightRow } from "./runs.ts";
import { held } from "./things.ts";
import { read } from "./turns.ts";

export type Row = { readonly thing: string; readonly i: number; readonly act: number; readonly tier: string; readonly case: string; readonly seed: number; readonly won: boolean; readonly from: number; readonly to: number; readonly turns: number; readonly acts: number; readonly theirs: number; readonly tally: Tally | null; readonly kinds: Readonly<Record<string, { readonly open: number; readonly took: number }>> };

/** The rules with blanks in them, one for each grip and number of places asked for. */
export function blanked(b: Build): any {
  const { book } = b.known, parts: Record<string, any> = { ...book.parts };
  for (let g = 0; g <= 12; g++) for (const p of [0, 1, 2]) parts[`blank${g}x${p}`] = { id: `blank${g}x${p}`, name: "Blank", family: "grown", rarity: "common", looks: "arm", grip: g, places: p, n: {}, text: "", job: "" };
  return b.engine.know({ ...book, parts });
}
export const faceParts = (id: string): { id: string; way: string | null } => { const [card = "", way] = id.split("/"); return { id: card, way: way ?? null }; };
/** The blank that stands for a part. */
export function blankOf(b: Build, id: string): string {
  const { id: card, way } = faceParts(id), kit = b.known.parts.get(card), d = way === null ? kit.base : kit[way];
  return `blank${d.grip}x${d.places}`;
}
const isPart = (b: Build, id: string): boolean => id.startsWith("blank") || b.known.parts.has(faceParts(id).id);
/** Where in the deck a part is put: the first Palm, or else the first hand she set out with. */
const PALM = (deck: readonly any[]): number => { const i = deck.findIndex((c) => c.id === "palm" && c.way === null); return i >= 0 ? i : Math.max(0, deck.findIndex((c) => c.from === "start")); };
/** The fight with this in it. `none:X`: without the person or the kind of place X. */
export function laid(b: Build, x: any, thing: string): any {
  const no = thing.startsWith("none:"), id = no ? thing.slice(5) : thing;
  if (isPart(b, id)) { const at = PALM(x.deck); return { ...x, deck: x.deck.map((c: any, i: number) => (i === at ? { uid: c.uid, level: 0, from: "start", ...faceParts(id) } : c)) }; }
  if (b.known.people.has(id)) return { ...x, people: [...x.people.filter((p: any) => p.id !== id), ...(no ? [] : [{ id, counts: {} }])] };
  const arms = x.arms.map((a: string) => (a === id ? "plain" : a)), at = arms.lastIndexOf("plain");
  return { ...x, arms: arms.map((a: string, i: number) => (!no && i === at ? id : a)) };
}
/** Dice with which the hand in that place of the deck is among the first three that come. */
export function diceFor(b: Build, known: any, x: any, from: number): number {
  const uid = x.deck[PALM(x.deck)].uid;
  for (let d = from; ; d++) if (startOf(b, known, { ...laid(b, x, "blank3x1"), seed: d }).arms.slice(0, 3).some((a: any) => a.uid === uid)) return d;
}
export function thingsOf(b: Build, what: string): string[] {
  const parts = Object.values(b.known.book.parts).filter((p: any) => !p.brief && p.rarity !== "burden") as any[];
  const base = parts.map((p) => p.id), all = parts.flatMap((p) => [p.id, ...(p.own ? [`${p.id}/own`] : []), ...(p.metal ? [`${p.id}/metal`] : [])]);
  const people = [...b.known.people.keys()], arms = [...b.known.places.keys()];
  return what.split(",").flatMap((w) => (w === "all" ? [...all, ...people, ...arms] : w === "base" ? base : w === "ways" ? all.filter((x) => x.includes("/")) : w === "people" ? people : w === "arms" ? arms : [w]));
}
/** `n` fights of those played, spread over the acts and kinds as they came. */
export function sample(fights: readonly FightRow[], n: number): FightRow[] {
  const by = new Map<string, FightRow[]>();
  for (const f of fights) by.set(`${f.act}`, [...(by.get(`${f.act}`) ?? []), f]);
  const out: FightRow[] = [], groups = [...by.keys()].sort().map((k) => (by.get(k) as FightRow[]).slice().sort((p, q) => ((p.seed * 7919 + p.nth * 104729) % 10007) - ((q.seed * 7919 + q.nth * 104729) % 10007)));
  for (let i = 0; out.length < n && groups.some((g) => g.length > i); i++) for (const g of groups) if (g[i] && out.length < n) out.push(g[i] as FightRow);
  return out;
}

const rowOf = (thing: string, i: number, f: FightRow, seed: number, r: Fought): Row => {
  const t = r.book.things.get(thing);
  return { thing, i, act: f.act, tier: f.tier, case: f.case, seed, won: r.won, from: f.from, to: r.to, turns: r.turns, acts: r.acts, theirs: r.theirs, tally: t ?? null, kinds: Object.fromEntries(r.book.kinds) };
};
if (import.meta.main) {
  const b = await load(process.argv[2] as string), known = blanked(b), who = flag("who", "TWO") as Who, out = flag("out", "."), until = Date.now() + Number(flag("seconds", "600")) * 1000;
  const [at = 0, of = 1] = flag("part", "0/1").split("/").map(Number), fights = sample(read<FightRow>(flag("fights", "."), "fights", flag("from", "TWO-looks")), Number(flag("n", "24")));
  mkdirSync(out, { recursive: true });
  const mine = `${out}/without.${at}.jsonl`, had = new Set(readdirSync(out).filter((f) => f.startsWith("without.")).flatMap((f) => readFileSync(`${out}/${f}`, "utf8").split("\n").filter(Boolean).map((l) => { const r = JSON.parse(l) as Row; return `${r.thing}|${r.i}`; })));
  const top = (w: string): string[] => held(read<FightRow>(flag("fights", "."), "fights", flag("from", "TWO-looks")), 8).filter((x) => isPart(b, x.thing) || b.known.people.has(x.thing)).slice(0, Number(w.slice(4))).map((x) => x.thing);
  const things = [...new Set(flag("things", "all").split(",").flatMap((w) => (w.startsWith("top:") ? top(w) : thingsOf(b, w))))];
  const all = [...new Set(things.flatMap((t) => (isPart(b, t) ? [blankOf(b, t), t] : [`none:${t}`, t])))];
  let k = 0;
  for (let i = 0; i < fights.length; i++) {
    const f = fights[i] as FightRow, dice = diceFor(b, known, f.setup, 1 + 1000 * i);
    for (const t of all) {
      if (k++ % of !== at || had.has(`${t}|${i}`) || Date.now() > until) continue;
      // Without a person who was not aboard anyway, it is the fight as it was: once is enough for all of them.
      const same = t.startsWith("none:") && !f.setup.people.some((p: any) => p.id === t.slice(5)) && !f.setup.arms.includes(t.slice(5));
      const id = same ? "none:nobody" : t;
      if (same && had.has(`${id}|${i}`)) continue;
      had.add(`${id}|${i}`);
      const x = same ? f.setup : laid(b, f.setup, t);
      appendFileSync(mine, `${JSON.stringify(rowOf(id, i, f, dice, fight(b, x, who, { known, dice })))}\n`);
    }
  }
}
