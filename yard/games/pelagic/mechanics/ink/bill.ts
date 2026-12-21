// The ink's bill (T4 unit ink, 2026-12-19; synthesis 5, promises 15 and 16). Pure: the fall's payload `problem` reads
// `inkRefused` to refuse an ink she could not pay, and runs nothing of the ink's (L62 holds both ways). The ink's own
// members read the same functions, so the button, the refusal and the bill that lands are one arithmetic.
//
// - `billFor`: the nth ink's bill under F2's arm. `drawAndHealth` (built): the next draw and `step` x (n - 1) health, so
//   the first costs the draw, the second the draw and 2, the third the draw and 4. `draw`: the draw alone. `health`: no
//   draw, and `step` health for each ink this fight, that one included (draft-4's bill of n units, a unit a step, with
//   the draw's unit paid in health too). `alternate`: the draw on every other ink, the first billed included, and no
//   health (the owner, 2026-12-21: "maybe it only costs your draw every other turn"). `rising`: the built bill with no
//   draw, `step` x (n - 1) health, so the first ink of a fight costs nothing (the owner, 2026-12-21: "costs HP and your
//   draw to save you some HP" is the fault). Under `first: "free"` the first ink of a fight bills nothing. Old Shell
//   takes half the health, rounded down.
// - `cutFor`: what the nth ink does to the hunt's strikes after it, under the tuning's `form` (the owner, 2026-12-21:
//   "halving incoming damage to all of your units or stopping it entirely ... the first ink should be completely
//   invincible"): halves or stops them, on Maren alone (`me`, as built) or on her side, her followers too. A cut on her
//   side is read by the fall's `beforeBlock` before any guard meets the strike (`sideCut`); a cut on her alone is the
//   ink's own `beforeBlock`, after the guards (`marenCut`).
// - `inkGiven`: the ink the game makes for her as the fight's first turn ends, under `first: "given"`.
// - `inkRefused`: an ink whose bill takes health is refused when her health less what the shown strikes of the hunt's
//   turn would take after the ink would not stay above that health. The shown strikes are the ones the screen shows (the
//   fall's `shownStrikes`: a dark hunter's hidden strike is not counted, so the refusal tells nothing the screen hides);
//   an At glow strike counts only while the floor glows. Each hit is cut on its own, as the ink cuts it. A given ink,
//   and an ink whose bill takes no health, is never refused.
// - The ink's keepsakes are a relic's `mech.ink` (types.ts `KeepsakeData`): Old Shell and Squirt; `inkKeepsakes` parses
//   them, and `inkKeepsakeFaults` is the ink's `check` on each.

import type { EncSim, EnemyUid, Game, Json, MechFault, RelicId, RunState } from "../../../../packages/core/src/index.ts";
import { emitMech } from "../../../../packages/core/src/index.ts";
import { shownStrikes } from "../fall/block.ts";
import { fallOf, inkOf } from "../state.ts";
import type { Bill, InkState, InkTuning, KeepsakeRule } from "../types.ts";
import { INK, INK_EV } from "../types.ts";
import { inkTuning } from "./tuning.ts";

// ---- the ink's keepsakes (8.3) ----------------------------------------------------------------------------------------

/** The two keepsake rules the ink reads. */
export type InkKeepsake = Extract<KeepsakeRule, { readonly k: "oldShell" } | { readonly k: "squirt" }>;

type Rec = { readonly [k: string]: Json };
const isRecord = (j: Json | undefined): j is Rec => j !== null && j !== undefined && typeof j === "object" && !Array.isArray(j);

/** What is wrong with a relic's `mech.ink`, or nothing: a keepsake of the ink's names Old Shell's rule or Squirt's. */
export function inkKeepsakeFaults(mech: Json | undefined, path: string): MechFault[] {
  if (!isRecord(mech) || mech[INK] === undefined) return [];
  const rule = mech[INK];
  const at = `${path}.${INK}`;
  const fault = (message: string): MechFault => ({ code: "ink.keepsake", path: at, message });
  if (!isRecord(rule)) return [fault("a keepsake of the ink's is { k: \"oldShell\" } or { k: \"squirt\", n }")];
  if (rule["k"] === "oldShell") return Object.keys(rule).length === 1 ? [] : [fault("Old Shell's rule takes no number: a bill takes half the health")];
  if (rule["k"] === "squirt") {
    const n = rule["n"];
    const whole = typeof n === "number" && Number.isInteger(n) && n >= 1;
    return whole && Object.keys(rule).length === 2 ? [] : [fault("Squirt's rule is { k: \"squirt\", n } with n a whole number from 1: each kin takes n for each ink this fight")];
  }
  return [fault(`a keepsake of the ink's names one of its rules, oldShell or squirt, not ${JSON.stringify(rule["k"] ?? null)}`)];
}

/** A relic's ink rule, or null for a relic the ink does not read. */
export function inkKeepsakeOf(game: Game, relic: RelicId): InkKeepsake | null {
  const mech = game.content.relics[relic]?.mech;
  if (!isRecord(mech) || mech[INK] === undefined || inkKeepsakeFaults(mech, "").length > 0) return null;
  return mech[INK] as unknown as InkKeepsake;
}

/** The ink rules of the keepsakes the run holds, in the order taken. */
export function inkKeepsakes(game: Game, run: RunState): readonly InkKeepsake[] {
  return run.relics.flatMap((r) => {
    const k = inkKeepsakeOf(game, r);
    return k === null ? [] : [k];
  });
}

/** Whether the run holds Old Shell (a bill takes half the health). */
export const holdsOldShell = (game: Game, run: RunState): boolean => inkKeepsakes(game, run).some((k) => k.k === "oldShell");

/** Squirt's hit on each kin for each ink this fight, summed over the Squirts held; 0 without one. */
export const squirtEach = (game: Game, run: RunState): number => inkKeepsakes(game, run).reduce((n, k) => n + (k.k === "squirt" ? k.n : 0), 0);

// ---- the bill ----------------------------------------------------------------------------------------------------------

/** The bill of the nth ink of a fight (n from 1): the next turn's draw and its health under F2's arm, halved by Old Shell. */
export function billFor(t: InkTuning, n: number, oldShell: boolean): Bill {
  if (t.first === "free" && n === 1) return { draw: false, health: 0 };
  // `alternate` counts the inks that bill: under a free first ink the second is the first billed.
  const billed = t.first === "free" ? n - 1 : n;
  const steps = t.bill === "drawAndHealth" || t.bill === "rising" ? n - 1 : t.bill === "health" ? n : 0;
  const health = Math.max(0, t.step * steps);
  const draw = t.bill === "alternate" ? billed % 2 === 1 : t.bill !== "health" && t.bill !== "rising";
  return { draw, health: oldShell ? Math.floor(health / 2) : health };
}

/** A bill that takes nothing: no draw and no health. */
export const billEmpty = (b: Bill): boolean => !b.draw && b.health <= 0;

/** The bill the next ink of this fight would bring. */
export function nextBill(game: Game, run: RunState, s: InkState): Bill {
  return billFor(inkTuning(game), s.inks + 1, holdsOldShell(game, run));
}

/** What an ink does to the hunt's strikes in the round after it: on Maren alone or on her side; halved or stopped. */
export type InkCut = { readonly side: boolean; readonly stop: boolean };

/** What the nth ink of a fight does, under the tuning's `form`. */
export function cutFor(t: InkTuning, n: number): InkCut {
  switch (t.form) {
    case "me":
      return { side: false, stop: false };
    case "all":
      return { side: true, stop: false };
    case "stop":
      return { side: true, stop: true };
    case "firstStops":
      return { side: true, stop: n === 1 };
  }
}

/** A strike of `amount` under a cut: nothing when it stops, else halved, rounded down. */
export const cutAmount = (cut: InkCut, amount: number): number => (cut.stop ? 0 : Math.floor(amount / 2));

/** What the next ink of this fight would do. */
export const nextCut = (game: Game, s: InkState): InkCut => cutFor(inkTuning(game), s.inks + 1);

/** The cut of this round, or null when the round is not inked. */
export function cutNow(es: EncSim): InkCut | null {
  const s = inkOf(es);
  return s === null || !s.inked ? null : cutFor(inkTuning(es.game), s.inks);
}

/**
 * A foe's strike as it meets her side on an inked round whose cut is on her side: read by the fall's `beforeBlock`
 * before any guard meets it, so the guards and Maren meet the cut strike. Emits the ink's `halved` with what it took
 * off. A round not inked, or inked on Maren alone, leaves the strike as it is.
 */
export function sideCut(es: EncSim, amount: number, foe: EnemyUid): number {
  const cut = cutNow(es);
  if (cut === null || !cut.side || amount <= 0) return amount;
  const left = cutAmount(cut, amount);
  emitMech(es, INK, INK_EV.halved, amount - left, () => (cut.stop ? `The ink stops the strike: ${amount} to nothing.` : `The ink halves the strike: ${amount} to ${left}.`), { foe });
  return left;
}

/** Whether the game inks for her as this turn ends, with or without her flag: the first ink of a fight, as turn 1 ends. */
export function inkGiven(es: EncSim, s: InkState): boolean {
  return inkTuning(es.game).first === "given" && s.inks === 0 && es.enc.turn === 1;
}

/** What the hunt's shown strikes take from her on a round under this cut (the next ink's when none is named), each hit cut on its own. */
export function halvedShown(es: EncSim, cut: InkCut = { side: false, stop: false }): number {
  if (cut.stop) return 0;
  const glowing = fallOf(es)?.glowing ?? false;
  let n = 0;
  for (const x of shownStrikes(es)) if (glowing || !x.flags.includes("atGlow")) n += Math.floor(x.amount / 2) * Math.max(0, x.times);
  return n;
}

/**
 * Why an ink now is refused (her health less what the shown strikes take after the ink would not stay above its bill's
 * health), or null. Read only. `bite` is health she pays first as the same turn ends (the fall's Bite in the same
 * payload, whose price the fall's turn end takes before the ink is weighed; the integrator, T4 round 1).
 */
export function inkRefused(game: Game, es: EncSim, bite = 0): string | null {
  const s = inkOf(es);
  if (s === null || inkGiven(es, s)) return null;
  const bill = nextBill(game, es.run, s);
  if (bill.health <= 0) return null;
  const halved = halvedShown(es, nextCut(game, s));
  const left = es.run.hp - bite - halved;
  if (left > bill.health) return null;
  const paid = [...(bite > 0 ? [`your Bite (${bite})`] : []), ...(halved > 0 ? [`the halved strikes (${halved})`] : [])];
  const after = paid.length === 0 ? `you have ${es.run.hp}` : `after ${paid.join(" and ")} you would have ${Math.max(0, left)}`;
  return `No ink: its bill is ${bill.health} health, and ${after}.`;
}
