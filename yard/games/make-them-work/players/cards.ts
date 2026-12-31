// What a card is worth: the same fight on the same shuffles, once with it in his list and once with a plain line in its place, and how much less patience the fight costs him.
//   node games/make-them-work/players/cards.ts --snap 1-8 [--mode people] [--round JSON] > FILE           the fights of whole runs as they began, a line each; `--round` as in bite.ts
//   node games/make-them-work/players/cards.ts --from FILE --part 0/24 [--only hedge,alarm] [--level 0] [--change JSON]     a line for each fight played
//   node games/make-them-work/players/cards.ts --read OUT.jsonl                              what each saves, act by act, the best first
// It comes up in the first ten cards he draws, for a card that is never drawn tells nothing; he has far more patience than he needs, so that the cost is told in full.

import { readFileSync } from "node:fs";
import { parseArgs } from "node:util";
import type { CardInDeck, Rules } from "../../../packages/run/src/index.ts";
import { game, withChairs } from "../content/index.ts";
import { CARDS, STARTER } from "../fight/cards.ts";
import { TUNE } from "../fight/joins.ts";
import { type Fight, apply, clone, start } from "../fight/rules.ts";
import { changed, turned } from "./bite.ts";
import { POWER } from "./people.ts";
import { type Round, kit, whole } from "./run.ts";
import { EXPERT, think } from "./think.ts";

type Snap = { readonly seed: number; readonly act: number; readonly rank: string; readonly group: string; readonly deck: readonly CardInDeck[]; readonly rules: Rules; readonly along: readonly string[]; readonly people: boolean };
type Told = { readonly at: number; readonly act: number; readonly card: string; readonly cost: number; readonly days: number; readonly won: boolean };
const PLENTY = 400, EXTRA = "c900", SOON = 10, PLAIN = "lawn";

function fight(s: Snap, seed: number, id: string, level: number): Fight {
  return start({ seed, group: s.group, deck: [...s.deck, { uid: EXTRA, id, level }], rules: s.rules, patience: PLENTY, most: PLENTY, along: s.along, bears: false, people: s.people });
}
/** A shuffle on which the card is drawn soon: the same for every card, for the order hangs on how many there are and not on which. */
function seedOf(s: Snap): number {
  for (let seed = s.seed; ; seed += 1000) {
    const f = fight(s, seed, PLAIN, 0), i = f.draw.indexOf(EXTRA);
    if (i < 0 || f.draw.length - i <= SOON - f.hand.length) return seed;
  }
}
function played(f: Fight): { readonly cost: number; readonly days: number; readonly won: boolean } {
  for (let i = 0; f.over === null && i < 2000; i++) {
    const hand = f.hand.join(" "), { day } = f;
    for (const key of think(f, EXPERT)) {
      f = apply(clone(f), key);
      if (f.over !== null || f.day !== day || f.hand.some((uid) => !hand.includes(uid))) break;
    }
  }
  return { cost: PLENTY - f.patience, days: f.day, won: f.over === "won" };
}
const mean = (of: readonly number[]): number => of.reduce((a, b) => a + b, 0) / Math.max(1, of.length);

const { values: v } = parseArgs({ options: { snap: { type: "string" }, round: { type: "string" }, mode: { type: "string", default: "people" }, from: { type: "string", default: "" }, part: { type: "string", default: "0/1" }, only: { type: "string", default: "" }, level: { type: "string", default: "" }, read: { type: "string" }, tune: { type: "string", default: "{}" }, rule: { type: "string", default: "" }, change: { type: "string", default: "{}" } } });
Object.assign(TUNE, JSON.parse(v.tune));
changed(v.change);
turned(v.rule);
if (v.snap !== undefined) {
  // With a run built round one list its cards are measured where they belong: most of those about emails came to nothing in lists without any.
  const round = v.round === undefined ? null : (JSON.parse(v.round) as Round), first = round === null ? [] : [round.who, ...round.mates];
  const [a, b] = v.snap.split("-").map(Number) as [number, number];
  for (let seed = a; seed <= (b ?? a); seed++) {
    const run = game.rules, player = whole(kit.knows(seed), EXPERT, Infinity, new Set(), round, { likes: (who) => (first.includes(who) ? 20 - first.indexOf(who) : (POWER[who] ?? 1)) });
    let s = run.newRun({ seed, difficulty: "regular" }), was = "";
    if (v.mode === "chairs") s = withChairs(s);
    s = { ...s, health: PLENTY, healthMax: PLENTY };
    while (run.ended(s) === null) {
      if (s.place.at === "fight" && s.asks.length === 0 && s.path.at(-1) !== was) {
        was = s.path.at(-1)!;
        const f = s.place.fight as Fight;
        console.log(JSON.stringify({ seed: seed * 100 + s.path.length + s.act * 10, act: s.act, rank: s.place.rank, group: f.group, deck: s.deck, rules: f.rules, along: s.own.along, people: v.mode === "people" } satisfies Snap));
      }
      const r = run.step(s, player(s));
      if (!r.ok) throw new Error(r.why);
      s = r.state;
    }
  }
} else if (v.read !== undefined) {
  const all = readFileSync(v.read, "utf8").trim().split("\n").map((l) => JSON.parse(l) as Told), base = new Map(all.filter((x) => x.card === `${PLAIN}+0`).map((x) => [x.at, x]));
  const rows = [...new Set(all.map((x) => x.card))].map((card) => {
    const of = all.filter((x) => x.card === card && base.has(x.at)), saves = of.map((x) => base.get(x.at)!.cost - x.cost), m = mean(saves), wide = Math.sqrt(mean(saves.map((y) => (y - m) ** 2)) / Math.max(1, saves.length));
    return { card, m, wide, by: [1, 2, 3, 4].map((act) => mean(of.filter((x) => x.act === act).map((x) => base.get(x.at)!.cost - x.cost))), days: mean(of.map((x) => base.get(x.at)!.days - x.days)), n: of.length };
  }).sort((a, b) => b.m - a.m);
  console.log(`patience saved against a plain line, drawn within ${SOON} cards; ${base.size} fights; by act; days saved`);
  for (const r of rows) console.log(`  ${r.card.padEnd(15)} ${r.m.toFixed(1).padStart(5)} ±${(2 * r.wide).toFixed(1)}   ${r.by.map((x) => x.toFixed(1).padStart(5)).join(" ")}   days ${r.days.toFixed(2)}`);
} else {
  const all = readFileSync(v.from, "utf8").trim().split("\n").map((l) => JSON.parse(l) as Snap), [i, of] = v.part.split("/").map(Number) as [number, number];
  const ids = v.only === "" ? [PLAIN, "duck", "you", "promotion", ...Object.keys(CARDS).filter((id) => !STARTER.includes(id))] : [PLAIN, ...v.only.split(",")], levels = v.level === "" ? [0, 1] : [Number(v.level)];
  for (let at = i; at < all.length; at += of) {
    const s = all[at]!, seed = seedOf(s);
    for (const id of ids) for (const level of id === PLAIN ? [0] : levels) console.log(JSON.stringify({ at, act: s.act, card: `${id}+${level}`, ...played(fight(s, seed, id, level)) } satisfies Told));
  }
}
