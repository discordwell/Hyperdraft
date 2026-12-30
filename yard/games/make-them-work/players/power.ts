// What somebody is worth in a real fight: the same fight, with the same cards and the same seed, with them and without, and how much less patience it costs him.
//   node games/make-them-work/players/power.ts --snap 1-8            the fights of whole runs as they began (one line each), for the counts below
//   node games/make-them-work/players/power.ts --from FILE --part 0/8 --what alone|with2|late|drawn|number|first|last   a line for each fight played
// He has far more patience than he needs, so that no fight is cut short and what it costs him is told in full.

import { readFileSync } from "node:fs";
import { parseArgs } from "node:util";
import type { CardInDeck, Rules } from "../../../packages/run/src/index.ts";
import { game } from "../content/index.ts";
import { TUNE, cardOfWho, joinRules } from "../fight/joins.ts";
import { HIGHER_THERE, PEOPLE } from "../fight/people.ts";
import { type Fight, apply, clone, start } from "../fight/rules.ts";
import { pilots } from "./run.ts";
import { EXPERT, think } from "./think.ts";
import { HIGHER, WHITE } from "./worth.ts";

export type Snap = { readonly seed: number; readonly act: number; readonly rank: string; readonly group: string; readonly deck: readonly CardInDeck[]; readonly rules: Rules; readonly along: readonly string[]; readonly health: number };
export type Fight1 = { readonly at: number; readonly act: number; readonly rank: string; readonly what: string; readonly who: string; readonly n: number; readonly cost: number; readonly days: number; readonly won: boolean };

const PLENTY = 500;
/** One fight to its end by the one who knows. `late`: somebody who sits down at the end of his row on the third morning. */
export function fight(s: Snap, along: readonly string[], patience = PLENTY, late?: string, /** They come as a card he draws besides the others, and he pays for it (joins.ts). */ drawn = false): { readonly cost: number; readonly days: number; readonly won: boolean } {
  let f: Fight = start({ seed: s.seed, group: s.group, deck: s.deck, rules: s.rules, patience, most: Math.max(patience, 45), along });
  let came = late === undefined;
  for (let i = 0; f.over === null && i < 2000; i++) {
    if (!came && f.day >= 3) {
      came = true;
      f = clone(f);
      const week = PEOPLE[late!]?.week ?? 0;
      if (drawn) f = { ...f, cards: [...f.cards, { uid: "c999", id: PEOPLE[late!] === undefined ? late! : cardOfWho(late!), level: 0 }], hand: [...f.hand, "c999"] };
      else if (f.crew.length < 10) f.crew.push({ id: ++f.ids, who: late!, step: 1, free: week, week, cans: 0, asleep: false, rivals: [], more: 0, full: false });
    }
    const hand = f.hand.join(" "), day = f.day;
    for (const key of think(f, EXPERT)) {
      f = apply(clone(f), key);
      // A card that draws makes it look anew.
      if (f.over !== null || f.day !== day || f.hand.some((uid) => !hand.includes(uid))) break;
    }
  }
  return { cost: patience - f.patience, days: f.day, won: f.over === "won" };
}
/** A number from 0 to 1 that is always the same for the same words. */
export const lot = (...of: readonly (string | number)[]): number => {
  let h = 0x811c9dc5;
  for (const c of of.join("|")) h = Math.imul(h ^ c.charCodeAt(0), 0x01000193) >>> 0;
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d) >>> 0;
  h = Math.imul(h ^ (h >>> 12), 0x297a2d39) >>> 0;
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
};
/** The `i`th who sits beside them in this fight: one in five is higher up. */
export const mate = (at: number, i: number): string => ((of) => of[Math.floor(lot(at, i, "who") * of.length)]!)(lot(at, i, "rung") < 0.2 ? HIGHER : WHITE);

if (process.argv[1] === import.meta.filename) {
  const { values: v } = parseArgs({ options: { snap: { type: "string" }, from: { type: "string", default: "" }, part: { type: "string", default: "0/1" }, what: { type: "string", default: "alone" }, difficulty: { type: "string", default: "regular" }, /** With the rules of the trial (fight/joins.ts), and how much whoever is higher up does there. */ people: { type: "string" }, tune: { type: "string", default: "{}" }, only: { type: "string", default: "" } } });
  if (v.people !== undefined) Object.assign(HIGHER_THERE, JSON.parse(v.people));
  Object.assign(TUNE, JSON.parse(v.tune));
  if (v.snap !== undefined) {
    const [a, b] = v.snap.split("-").map(Number) as [number, number];
    for (let seed = a; seed <= (b ?? a); seed++) {
      const run = game.rules, player = pilots.knows(seed);
      let s = run.newRun({ seed, difficulty: v.difficulty as "regular" }), was = "";
      while (run.ended(s) === null) {
        if (s.place.at === "fight" && s.asks.length === 0 && s.path.at(-1) !== was) {
          was = s.path.at(-1)!;
          const f = s.place.fight as Fight;
          console.log(JSON.stringify({ seed: seed * 100 + s.path.length + s.act * 10, act: s.act, rank: s.place.rank, group: f.group, deck: s.deck, rules: f.rules, along: s.own.along, health: s.health } satisfies Snap));
        }
        const r = run.step(s, player(s));
        if (!r.ok) throw new Error(r.why);
        s = r.state;
      }
    }
  } else {
    const all = readFileSync(v.from, "utf8").trim().split("\n").map((l) => JSON.parse(l) as Snap), [i, of] = v.part.split("/").map(Number) as [number, number];
    const tell = (at: number, who: string, n: number, r: ReturnType<typeof fight>): void => console.log(JSON.stringify({ at, act: all[at]!.act, rank: all[at]!.rank, what: v.what, who, n, ...r } satisfies Fight1));
    for (let at = i; at < all.length; at += of) {
      const was = all[at]!, s = v.people === undefined ? was : { ...was, rules: joinRules(was.rules, was.act) }, two = [mate(at, 0), mate(at, 1)];
      if (v.what === "number") for (let n = 0; n <= 9; n++) tell(at, "", n, fight(s, Array.from({ length: n }, (_, k) => mate(at, k))));
      else {
        const beside = v.what === "alone" ? [] : two;
        tell(at, "", 0, fight(s, beside));
        for (const who of v.only === "" ? [...WHITE, ...HIGHER, "rival"] : v.only.split(",")) tell(at, who, 1, v.what === "late" || v.what === "drawn" ? fight(s, beside, PLENTY, who, v.what === "drawn") : fight(s, v.what === "first" ? [who, ...beside] : [...beside, who]));
      }
    }
  }
}
