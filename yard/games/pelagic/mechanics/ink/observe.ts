// What the screen sees of the ink, its rules and its count (T4 unit ink, 2026-12-19; synthesis 5, 6.2, 14.4).
// The one count, `inks` (14.4): on the fight; no core mechanic (LN2078: no card makes or pays it); raised by the turn
// (an ink at her turn's end, the first given); `costs` at `turn-start` (the bill, set from the count as the ink is made,
// lands as her next turn starts) and `hurts` at `card` (Black Water, Long Jet and Out of the Cloud read it).
// The view is `InkView` in `mech.ink`: the inks, whether this round is inked, the bill owed, the next ink's bill (what
// the ink's button shows), what the next ink does (`cut`), whether the next ink is the given one (the `first: "given"`
// arm alone), and why an ink now is refused.

import type { CountDef, EncSim, Json, MechEvent, MechRule, Words } from "../../../../packages/core/src/index.ts";
import type { Bill, InkState, InkTuning } from "../types.ts";
import { INK_EV } from "../types.ts";
import type { InkCut } from "./bill.ts";
import { billFor, cutFor, holdsOldShell, inkGiven, inkRefused, nextBill, nextCut } from "./bill.ts";
import { billTakesOne, billWords, markInked } from "./fight.ts";
import { INK_TUNING, inkTuning } from "./tuning.ts";

export type InkView = {
  readonly inks: number;
  readonly inked: boolean;
  readonly owed: Bill | null;
  readonly next: Bill;
  /** The next ink is the one the game gives as the fight's first turn ends. */
  readonly given: boolean;
  readonly refused: string | null;
  /** What the next ink does to the hunt's strikes: on Maren alone or on her side, halved or stopped. */
  readonly cut: InkCut;
  /** A bill's draw is one card of the turn's several (F15 `perTurn`; ink/fight.ts `billTakesOne`). */
  readonly one: boolean;
};

/** What an ink does, in a rule's words: on Maren alone, or on her side; halved or stopped. */
function cutRule(cut: InkCut): string {
  if (!cut.side) return "every strike that reaches her in the hunt's next turn is halved, rounded down";
  return cut.stop ? "the hunt's strikes in its next turn do nothing to her or her followers" : "the hunt's strikes in its next turn are halved, rounded down, on her and her followers";
}

/** The inks of a fight a bill under `alternate` takes the draw on, in words: "first, third and fifth". */
const alternateInks = (t: InkTuning): string => (t.first === "free" ? "second, fourth and sixth" : "first, third and fifth");

/** A rising bill in words: "nothing for the first ink of a fight, 2 health for the second, 4 for the third, and 2 more each time after". */
export const risingSaid = (t: InkTuning): string => {
  const health = (n: number): number => billFor(t, n, false).health;
  return `nothing for the first ink of a fight, ${health(2)} health for the second, ${health(3)} for the third, and ${t.step} more each time after`;
};

/** The ink's rules, one a sentence, as the tuning plays them (F2's arms say their own bill; the form says what an ink does). */
export function inkRules(t: InkTuning, one = false): readonly MechRule[] {
  // F15: where the turn draws more than one card, the bill takes one of them (2026-12-21, the draw).
  const draws = one ? "she draws one card fewer" : "she draws no card";
  const bill =
    t.bill === "drawAndHealth"
      ? `An ink's bill comes as Maren's next turn starts: ${draws}, and she loses ${t.step} health for each ink before it this fight.`
      : t.bill === "draw"
        ? `An ink's bill comes as Maren's next turn starts: ${draws}.`
        : t.bill === "alternate"
          ? `An ink's bill comes as Maren's next turn starts: the ${alternateInks(t)} inks of a fight each take ${one ? "one card of her draw" : "her draw"}, and the others take nothing.`
          : t.bill === "rising"
            ? `An ink's bill comes as Maren's next turn starts: ${risingSaid(t)}.`
            : `An ink's bill comes as Maren's next turn starts: she loses ${t.step} health for each ink this fight, that ink included.`;
  // A bill that takes health has a floor, meets no guard, and can be refused; a bill of draws alone has none of these.
  const health = t.bill === "drawAndHealth" || t.bill === "rising" ? t.step > 0 : t.bill === "health";
  const first = cutFor(t, 1);
  const later = cutFor(t, 2);
  return [
    { id: "ink", text: `Once a turn, as she ends it, Maren may ink: ${cutRule(first)}.` },
    // The owner, 2026-12-21: "the first ink should be completely invincible".
    ...(first.stop !== later.stop ? [{ id: "later-inks", text: `After the first ink of a fight, each ink does less: ${cutRule(later)}.` }] : []),
    ...(t.first === "given" ? [{ id: "first", text: "The first ink of each fight is given as Maren's first turn ends." }] : []),
    ...(t.first === "free" ? [{ id: "first", text: "The first ink of each fight has no bill." }] : []),
    { id: "bill", text: bill },
    ...(health
      ? [
          { id: "bill-floor", text: "An ink's bill never takes Maren below 1 health." },
          // Pelagic gives Maren no Block (her cover is guards and Away), so the rule names the two a hit can meet.
          { id: "bill-no-hit", text: "An ink's bill is no hit, so no guard and no Away meets it." },
          { id: "refused", text: later.stop ? "An ink is refused when Maren's health would not stay above its bill." : "An ink is refused when Maren's health, less the halved strikes the hunt shows, would not stay above its bill." },
        ]
      : []),
    { id: "inked", text: "Inked counts Maren's inks this fight, and it is gone when the fight ends." },
  ];
}

/** The inks count under a tuning: its claims are the moves its bill makes (health as the turn ends, the draw as the next starts). */
function inksCount(t: InkTuning): CountDef<InkState> {
  const bills = [1, 2, 3, 4].map((n) => billFor(t, n, false));
  return {
    id: "inks",
    name: "Inks this fight",
    on: "fight",
    read: (_es, s) => s.inks,
    // As a rule would: the count, its Inked mark, and a bill owed, which is set from the count (none for no ink).
    set: (es, s, n) => {
      s.inks = Math.max(0, Math.floor(n));
      if (s.owed !== null) s.owed = s.inks === 0 ? null : billFor(inkTuning(es.game), s.inks, holdsOldShell(es.game, es.run));
      markInked(es, s.inks);
    },
    says: "How many times I have inked this fight: my ink cards count it, and the next ink's bill reads it.",
    // As play shows them (the fall-value unit's reading of 12 greedy runs, joined by the integrator, T4 round 1): the
    // count's bill is set as the turn ends (`costs`), and a bill with the draw takes it as her next turn starts (`hand`).
    claims: {
      raisedBy: ["turn"],
      loweredBy: [],
      does: [...(bills.some((b) => b.health > 0) ? [{ move: "costs", when: "turn-end" } as const] : []), ...(bills.some((b) => b.draw) ? [{ move: "hand", when: "turn-start" } as const] : [])],
    },
  };
}

/** The ink's counts under a tuning (the pack's own by default): Inks this fight. */
export function inkCounts(t: InkTuning = INK_TUNING): readonly CountDef<InkState>[] {
  return [inksCount(t)];
}

export function inkObserve(es: EncSim, s: InkState): Json {
  const view: InkView = { inks: s.inks, inked: s.inked, owed: s.owed, next: nextBill(es.game, es.run, s), given: inkGiven(es, s), refused: inkRefused(es.game, es), cut: nextCut(es.game, s), one: billTakesOne(es.game) };
  return view;
}

const isCut = (j: unknown): j is InkCut => typeof j === "object" && j !== null && typeof (j as InkCut).side === "boolean" && typeof (j as InkCut).stop === "boolean";
const isBill = (j: unknown): j is Bill => typeof j === "object" && j !== null && typeof (j as Bill).draw === "boolean" && typeof (j as Bill).health === "number";

/** The view, read back from the observation; null for one that is not the ink's. */
function viewOf(view: Json): InkView | null {
  if (typeof view !== "object" || view === null || Array.isArray(view)) return null;
  const v = view as Partial<Record<keyof InkView, unknown>>;
  if (typeof v.inks !== "number" || typeof v.inked !== "boolean" || !isBill(v.next)) return null;
  return {
    inks: v.inks,
    inked: v.inked,
    owed: isBill(v.owed) ? v.owed : null,
    next: v.next,
    given: v.given === true,
    refused: typeof v.refused === "string" ? v.refused : null,
    cut: isCut(v.cut) ? v.cut : { side: false, stop: false },
    one: v.one === true,
  };
}

/** What the ink's button does, in a player's words: "halve what reaches you", "halve the hunt's strikes on your side", "stop the hunt's strikes". */
export function inkDoes(cut: InkCut): string {
  if (!cut.side) return "halve what reaches you";
  return cut.stop ? "stop the hunt's strikes on you and your followers" : "halve the hunt's strikes on you and your followers";
}

export function inkNarrate(view: Json, _words: Words): readonly string[] {
  const v = viewOf(view);
  if (v === null) return [];
  const lines = [`Inks this fight: ${v.inks}.${v.inked ? " This round is inked." : ""}`];
  if (v.owed !== null) lines.push(`The ink's bill as your next turn starts: ${billWords(v.owed, v.one)}.`);
  if (v.given) lines.push(`As this turn ends the first ink is given. Its bill: ${billWords(v.next, v.one)}.`);
  else if (v.refused !== null) lines.push(v.refused);
  else lines.push(`Ink: ${inkDoes(v.cut)} this round. Its bill: ${billWords(v.next, v.one)}.`);
  return lines;
}

export function inkTell(ev: MechEvent, words: Words): string | null {
  switch (ev.ev) {
    case INK_EV.ink:
      return `${words.hero} inks (${ev.n} this fight).`;
    case INK_EV.given:
      return `The first ink of the fight is given to ${words.hero}.`;
    case INK_EV.bill:
      return ev.n > 0 ? `The ink's bill: ${ev.n} health.` : "The ink's bill comes due.";
    case INK_EV.halved:
      return `The ink takes ${ev.n} off the strike.`;
    case INK_EV.squirt:
      return `Squirt: each kin takes ${ev.n}.`;
    default:
      return null;
  }
}
