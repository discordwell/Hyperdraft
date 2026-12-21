// What the screen sees of the ink, its rules and its count (T4 unit ink, 2026-12-19; synthesis 5, 6.2, 14.4).
// The one count, `inks` (14.4): on the fight; no core mechanic (LN2078: no card makes or pays it); raised by the turn
// (an ink at her turn's end, the first given); `costs` at `turn-start` (the bill, set from the count as the ink is made,
// lands as her next turn starts) and `hurts` at `card` (Black Water, Long Jet and Out of the Cloud read it).
// The view is `InkView` in `mech.ink`: the inks, whether this round is inked, the bill owed, the next ink's bill (what
// the ink's button shows), whether the next ink is the given one, and why an ink now is refused.

import type { CountDef, EncSim, Json, MechEvent, MechRule, Words } from "../../../../packages/core/src/index.ts";
import type { Bill, InkState, InkTuning } from "../types.ts";
import { INK_EV } from "../types.ts";
import { billFor, holdsOldShell, inkGiven, inkRefused, nextBill } from "./bill.ts";
import { billTakesOne, billWords, markInked } from "./fight.ts";
import { inkTuning } from "./tuning.ts";

export type InkView = {
  readonly inks: number;
  readonly inked: boolean;
  readonly owed: Bill | null;
  readonly next: Bill;
  /** The next ink is the one the game gives as the fight's first turn ends. */
  readonly given: boolean;
  readonly refused: string | null;
  /** A bill's draw is one card of the turn's several (F15 `perTurn`; ink/fight.ts `billTakesOne`). */
  readonly one: boolean;
};

/** The ink's rules, one a sentence, as the tuning plays them (F2's arms say their own bill). */
export function inkRules(t: InkTuning, one = false): readonly MechRule[] {
  // F15: where the turn draws more than one card, the bill takes one of them (2026-12-21, the draw).
  const draws = one ? "she draws one card fewer" : "she draws no card";
  const bill =
    t.bill === "drawAndHealth"
      ? `An ink's bill comes as Maren's next turn starts: ${draws}, and she loses ${t.step} health for each ink before it this fight.`
      : t.bill === "draw"
        ? `An ink's bill comes as Maren's next turn starts: ${draws}.`
        : `An ink's bill comes as Maren's next turn starts: she loses ${t.step} health for each ink this fight, that ink included, and she draws as before.`;
  return [
    { id: "ink", text: "Once a turn, as she ends it, Maren may ink, and every strike that reaches her in the hunt's turn after it is halved, rounded down." },
    ...(t.first === "given" ? [{ id: "first", text: "The first ink of each fight is given as Maren's first turn ends." }] : []),
    { id: "bill", text: bill },
    { id: "bill-floor", text: "An ink's bill never takes Maren below 1 health." },
    // Pelagic gives Maren no Block (her cover is guards and Away), so the rule names the two a hit can meet.
    { id: "bill-no-hit", text: "An ink's bill is no hit, so no guard and no Away meets it." },
    { id: "refused", text: "An ink is refused when Maren's health, less the halved strikes the hunt shows, would not stay above its bill." },
    { id: "inked", text: "Inked counts Maren's inks this fight, and it is gone when the fight ends." },
  ];
}

const INKS: CountDef<InkState> = {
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
  says: "Each ink halves this round's strikes; the next one costs a draw and more blood.",
  // As play shows them (the fall-value unit's reading of 12 greedy runs, joined by the integrator, T4 round 1): the
  // count's bill is set as the turn ends (`costs`), and it takes its draw as her next turn starts (`hand`).
  claims: {
    raisedBy: ["turn"],
    loweredBy: [],
    does: [
      { move: "costs", when: "turn-end" },
      { move: "hand", when: "turn-start" },
    ],
  },
};

export function inkCounts(): readonly CountDef<InkState>[] {
  return [INKS];
}

export function inkObserve(es: EncSim, s: InkState): Json {
  const view: InkView = { inks: s.inks, inked: s.inked, owed: s.owed, next: nextBill(es.game, es.run, s), given: inkGiven(es, s), refused: inkRefused(es.game, es), one: billTakesOne(es.game) };
  return view;
}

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
    one: v.one === true,
  };
}

export function inkNarrate(view: Json, _words: Words): readonly string[] {
  const v = viewOf(view);
  if (v === null) return [];
  const lines = [`Inks this fight: ${v.inks}.${v.inked ? " This round is inked: strikes that reach you are halved." : ""}`];
  if (v.owed !== null) lines.push(`The ink's bill as your next turn starts: ${billWords(v.owed, v.one)}.`);
  if (v.given) lines.push(`As this turn ends the first ink is given. Its bill: ${billWords(v.next, v.one)}.`);
  else if (v.refused !== null) lines.push(v.refused);
  else lines.push(`Ink: halve the hunt's strikes this round. Its bill: ${billWords(v.next, v.one)}.`);
  return lines;
}

export function inkTell(ev: MechEvent, words: Words): string | null {
  switch (ev.ev) {
    case INK_EV.ink:
      return `${words.hero} inks (${ev.n} this fight): strikes that reach her this round are halved.`;
    case INK_EV.given:
      return `The first ink of the fight is given: strikes that reach ${words.hero} this round are halved.`;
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
