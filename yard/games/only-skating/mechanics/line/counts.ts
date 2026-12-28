// The counts the line keeps on a fight's screen (synthesis 11.5, 11.8; core `CountDef`): the line, spin, grind, Hands,
// flip, Grip, closing in, held, sand and the tricks this turn, each with how to read and set it, its sentence, its claims
// and its core mechanic. `line`, the four kinds and `tricks` state `empties: "turn-end"`; `held` states `lands`. Unit `line-view`; the
// tricks this turn added by the T4 r4 fixer (verifier, finding 4: the screen shows it and no count declared it).
//
// Each count reads what the screen shows (observe.ts `LineView`): the line's points before spin, the bar's four kinds,
// Grip beside them (LN600: a count of its own, never a Hands symbol), the turns since her last landing, what Dead Hang
// holds, the lord's sand, and the tricks she played this turn (the Sisters' penance; ask T7-penance-sum). Each `set` leaves a state the rules reach, as a card or a rule would make it: the line's
// points scale with its cards, so a landing still has its cards and the closing-in count is untouched (only a landing
// sets it back, promise 7); a kind on the bar moves alone, as decay or a card moves it, and Grip never moves with Hands.
//
// The claims are the sentences' (11.5), placed where this engine shows each move (core `CountGate`, sim counts.ts):
// the closing-in hit and Dead Hang's hold are the turn's end's (9.1: core has no hook at the end of the foes' turn, so
// the hit is dealt as their turn opens), and Grip, the wipe-out and decay settle at her next turn's start. Every
// symbol on the bar makes a landing harder (the multiplier's additions, LN665, LN666), so grind,
// Hands and flip each claim the landing's hurt as well as their own job.
//
// This file does not import index.ts: index.ts reads `lineCounts()` as the engine asks, and a cycle through it would read
// the list before this file has run.

import type { CountClaims, CountDef } from "../../../../packages/core/src/index.ts";
import type { Kind, LineState } from "../types.ts";

/** The core mechanics by the names the counts give them (11.8). */
export const CORE_MECHANICS = ["the line", "spin", "grind", "Hands", "flip", "the gods"] as const;
export type CoreMechanic = (typeof CORE_MECHANICS)[number];

/** The line's counts by id (11.5). */
export const LINE_COUNT_IDS = ["line", "spin", "grind", "hands", "flip", "grip", "closing", "held", "sand", "tricks"] as const;
export type LineCountId = (typeof LINE_COUNT_IDS)[number];

/**
 * The turns past her next turn's start that what Dead Hang holds may take to land (core `CountDef.lands`): it lands when
 * she comes down, and a held ride past three turns owes 2, 4, 8 and 16 at once, more than a line of the probe pack lands.
 */
export const HELD_LANDS = 3;

const whole = (n: number): number => Math.max(0, Math.round(n));

/**
 * The line's points set to `n`, as a polish or a reader moves them: every card's points and both parts scale together,
 * so a line of cards keeps its cards (a landing still needs one) and its share of plain points. A line of no points takes
 * `n` as trick points, as a reader adds them.
 */
export function setLinePoints(s: Pick<LineState, "cards" | "trickPoints" | "plainPoints">, n: number): void {
  const want = whole(n);
  const total = s.trickPoints + s.plainPoints;
  if (want === total) return;
  if (total <= 0) {
    s.trickPoints = want;
    s.plainPoints = 0;
    return;
  }
  // Each card keeps its part, and what rounding leaves over goes to those it took the most of, so the cards still come to the whole;
  // of two it took as much of, to the later one: no card falls under the first that was not under it (the Jammed Scoreboard).
  const loose = Math.max(0, total - s.cards.reduce((n, c) => n + c.points, 0));
  const parts = [...s.cards.map((c) => c.points), loose].map((n) => (n * want) / total), left = parts.map(Math.floor);
  const short = want - left.reduce((n, x) => n + x, 0);
  for (const i of parts.map((_, i) => i).sort((a, b) => parts[b]! - left[b]! - (parts[a]! - left[a]!) || b - a).slice(0, Math.max(0, short))) left[i]! += 1;
  s.cards = s.cards.map((c, i) => ({ ...c, points: left[i]!, ...(c.into === undefined ? {} : { into: Math.min(left[i]!, whole((c.into * want) / total)) }) }));
  s.trickPoints = left.at(-1)! + s.cards.reduce((n, c) => n + (c.plain ? (c.into ?? 0) : c.points), 0);
  s.plainPoints = want - s.trickPoints;
}

/**
 * A count of one kind on the bar. Every landing empties the bar with the line at the turn's end (state.ts `freshLine`),
 * and a ride keeps it less one of each kind (decay, LN599), so a kind she raises by one is back at none by her next turn
 * by rule: it states `empties`, as the line does. T5 r8: the gate read a lost Walking Cathedral as a soft lock, Hands
 * "back where it started" after each landing of one Hands trick that the Cathedral's Block took whole.
 */
function kindCount(id: Kind, name: string, says: string, claims: CountClaims, mechanic: CoreMechanic): CountDef<LineState> & { readonly id: Kind; readonly mechanic: CoreMechanic } {
  return {
    id,
    name,
    on: "fight",
    read: (_es, s) => s.bar[id],
    set: (_es, s, n) => void (s.bar[id] = whole(n)),
    says,
    claims,
    mechanic,
    empties: "turn-end",
  };
}

/** Every symbol's hurt as she lands: its part of the multiplier (LN665, LN666). */
const MIX = { move: "hurts", when: "turn-end" } as const;

export function lineCounts(): readonly CountDef<LineState>[] {
  return [
    {
      id: "line",
      name: "the line",
      on: "fight",
      read: (_es, s) => s.trickPoints + s.plainPoints,
      set: (_es, s, n) => setLinePoints(s, n),
      says: "Everything I've done is in the air until I land it.",
      // A card raises it; the turn lowers it (a landing spends it, a polish takes a trick). Landed, it is the foes' health
      // the fight's progress counts.
      claims: {
        raisedBy: ["card"],
        loweredBy: ["turn"],
        does: [
          { move: "hurts", when: "turn-end" },
          { move: "objective", when: "turn-end" },
        ],
      },
      mechanic: "the line",
      // A landing spends it at the turn's end by rule, and only a ride keeps it (11.5): her own landing is never her work
      // undone (`fights.every-fight-ends`).
      empties: "turn-end",
    },
    kindCount(
      "spin",
      "spin",
      "Every spin makes it land harder. Four is a 720.",
      {
        raisedBy: ["card"],
        loweredBy: ["turn"],
        does: [
          { move: "hurts", when: "turn-end" },
          { move: "objective", when: "turn-end" },
        ],
      },
      "spin",
    ),
    kindCount(
      "grind",
      "grind",
      "Grinds are my Block. Lead with four and it stays up. Each one lands harder too.",
      // A Block reader pays for the grinds on the bar as it is played (Dig In); Last Rail keeps her Block through her next
      // turn's start. Each grind on the bar adds to the landing (LN665), and a landing that fells a foe saves her its hit
      // (T5 r7: content.counts-explained found it guarding at the turn's end).
      {
        raisedBy: ["card"],
        loweredBy: ["turn"],
        does: [{ move: "guards", when: "card" }, { move: "guards", when: "turn-start" }, { move: "guards", when: "turn-end" }, MIX],
      },
      "grind",
    ),
    kindCount(
      "hands",
      "Hands",
      "Lead with four hand tricks and I can hang.",
      // Dead Hang holds the closing-in hit as the turn ends (9.1).
      {
        raisedBy: ["card"],
        loweredBy: ["turn"],
        does: [{ move: "guards", when: "turn-end" }, MIX],
      },
      "Hands",
    ),
    kindCount(
      "flip",
      "flip",
      "A flip saves my other tricks.",
      // A flip saves another kind's symbol from decay at her next turn's start.
      {
        raisedBy: ["card"],
        loweredBy: ["turn"],
        does: [{ move: "count", when: "turn-start" }, MIX],
      },
      "flip",
    ),
    {
      id: "grip",
      name: "Grip",
      on: "fight",
      read: (_es, s) => s.grip,
      set: (_es, s, n) => void (s.grip = whole(n)),
      says: "Grip keeps me on the board when I get hit.",
      // Spent at her next turn's start for a ridden turn that took health; with none she wipes out, and has an energy less.
      claims: {
        raisedBy: ["card"],
        loweredBy: ["turn"],
        does: [
          { move: "guards", when: "turn-start" },
          { move: "hand", when: "turn-start" },
        ],
      },
      mechanic: "Hands",
    },
    {
      id: "closing",
      name: "closing in",
      on: "fight",
      read: (_es, s) => s.closing,
      set: (_es, s, n) => void (s.closing = whole(n)),
      says: "Every turn I don't land, they hit harder.",
      claims: { raisedBy: ["turn"], loweredBy: ["turn"], does: [{ move: "costs", when: "turn-end" }] },
      mechanic: "the line",
    },
    {
      id: "held",
      // The screen's word is "hanging" (LN450: "hold" is what she has; T4 r4 fixer, verifier finding 9).
      name: "hanging",
      on: "fight",
      read: (_es, s) => s.held,
      set: (_es, s, n) => void (s.held = whole(n)),
      says: "It's all waiting for me when I come down.",
      // It lands as a turn ends: at a ride without Hands leading, or a landing that leaves a foe standing.
      claims: { raisedBy: ["turn"], loweredBy: ["turn"], does: [{ move: "costs", when: "turn-end" }] },
      mechanic: "the line",
      lands: HELD_LANDS,
    },
    {
      id: "sand",
      name: "sand",
      on: "fight",
      read: (_es, s) => s.sand,
      set: (_es, s, n) => void (s.sand = whole(n)),
      says: "Sand takes from my next landing.",
      // Thrown in their turn, gone with the landing it takes from; taken away, the landing takes more of the fight.
      claims: { raisedBy: ["turn"], loweredBy: ["turn"], does: [{ move: "objective", when: "turn-end" }] },
      // No foe throws it now.
      standsIn: [],
    },
    {
      id: "tricks",
      name: "tricks this turn",
      on: "fight",
      read: (_es, s) => s.tricksThisTurn,
      set: (_es, s, n) => void (s.tricksThisTurn = whole(n)),
      says: "My first trick each turn gets a boost, and the Sisters make me pay for every one.",
      // A trick raises it. Their penance hits her in their turn for each (foes.ts `penance`); Shrine Nose and Again read
      // the turn's first trick as it is played (cardop.ts, bar.ts `printOf`). It is none as each turn starts (ride.ts
      // `lineTurnStart`), whatever she did: no work of hers undone, so it states that it empties (the third game's push).
      claims: {
        raisedBy: ["card"],
        loweredBy: ["turn"],
        does: [
          { move: "costs", when: "foes" },
          { move: "count", when: "card" },
        ],
      },
      mechanic: "the line",
      empties: "turn-end",
    },
  ] satisfies readonly (CountDef<LineState> & { readonly id: LineCountId; readonly mechanic?: CoreMechanic })[];
}
