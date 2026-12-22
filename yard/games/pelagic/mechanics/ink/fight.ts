// The ink in a fight (T4 unit ink, 2026-12-19; synthesis 5, 6.2, promises 15 to 17). Every member runs under the
// engine's L62 comparison of the fall's state: the ink reads the fall through `mechanics/state.ts` and the fall's pure
// readers, and never writes it. It bills only through the draw, core's `loseHp` (never below 1 health) and the Inked
// status on Maren, and Squirt's hits go to the kin by core's `dealHit`, which runs no member of the fall's.
//   turnStart:   the bill owed lands: its health by `loseHp`, never below 1; its draw stays owed until the draw takes
//                it; "inked this round" clears;
//   turnEnd:     reads the payload's `;ink` (`parsePayload`); as the fight's first turn ends inks with or without it
//                (`first` "given", `inkGiven`); counts the ink, sets the bill from the count (none for a bill that
//                takes nothing), sets Inked to the count, and Squirt hits each kin for each ink this fight. A turn end
//                that won the fight bills nothing;
//   beforeBlock: a foe's strike at Maren on a round inked on her alone (`form` "me") passes halved, rounded down;
//                emits `halved`. A round inked on her side is cut before the guards, in the fall's `beforeBlock`, by
//                the ink's pure `sideCut` (bill.ts);
//   draw:        one fewer while a bill with the draw is owed, and the bill is paid.

import type { EncSim, EffectSource, Game, HitAnswer, IncomingHit, Json, MechFault, RelicId, TurnEnd } from "../../../../packages/core/src/index.ts";
import { changeStacks, computeHit, dealHit, emitMech, hitFactors, loseHp, statusTableOf, wordsOf } from "../../../../packages/core/src/index.ts";
import { STATUS } from "../../content/keys.ts";
import { foeOf } from "../fall/data.ts";
import { fallTuning } from "../fall/tuning.ts";
import type { Bill, InkState, InkTuning } from "../types.ts";
import { INK, INK_EV, parsePayload } from "../types.ts";
import type { InkCut } from "./bill.ts";
import { billEmpty, billFor, cutFor, holdsOldShell, inkGiven, inkKeepsakeFaults, inkKeepsakeOf, squirtEach } from "./bill.ts";
import { inkTuning } from "./tuning.ts";

/** The ink's own source: a loss it causes is named by its `cause` ("the ink's bill"). */
export const INK_SOURCE: EffectSource = { src: "module", id: INK };

/**
 * Whether a bill's draw is one card of several: the fall draws more than one card a turn (F15 `perTurn`), and the bill
 * takes one of them (`inkDraw`), so its words say "one card fewer" and not "no draw" (2026-12-21, the draw).
 */
export function billTakesOne(game: Game): boolean {
  const d = fallTuning(game).draw;
  return d.form !== "pick" && d.perTurn > 1;
}

/** A bill in words: "no draw, 2 health", "no draw", "3 health", "nothing"; "one card fewer" where the turn draws more than one. */
export function billWords(b: Bill, one = false): string {
  if (billEmpty(b)) return "nothing";
  const parts = [...(b.draw ? [one ? "one card fewer" : "no draw"] : []), ...(b.health > 0 || !b.draw ? [`${b.health} health`] : [])];
  return parts.join(", ");
}

/** Sets Maren's Inked stacks to the count, where the game's status table states Inked (the screen's mark of the count). */
export function markInked(es: EncSim, inks: number): void {
  if (!statusTableOf(es.game).some((d) => d.id === STATUS.inked)) return;
  const had = (es.enc.player.statuses as Readonly<Record<string, number>>)[STATUS.inked] ?? 0;
  if (had !== inks) changeStacks(es, { unit: "player" }, STATUS.inked, inks - had);
}

export function inkInit(_es: EncSim): InkState {
  return { inks: 0, inked: false, owed: null };
}

export function inkTurnStart(es: EncSim, s: InkState): void {
  s.inked = false;
  const owed = s.owed;
  if (owed === null) return;
  // The bill is no hit (5): `loseHp` meets no module's `beforeBlock`, so no guard and no Away meets it, and it never
  // takes her below 1 health (promise 16).
  const health = Math.max(0, Math.min(owed.health, es.run.hp - 1));
  emitMech(es, INK, INK_EV.bill, health, () => `The ink's bill: ${billWords({ draw: owed.draw, health }, billTakesOne(es.game))}.`);
  if (health > 0) loseHp(es, { unit: "player" }, health, INK_SOURCE);
  s.owed = owed.draw ? { draw: true, health: 0 } : null;
}

/** What an ink does this round, in words: "strikes that reach her this round are halved", "the hunt's strikes do nothing this round". */
export function cutWords(cut: InkCut, hero: string): string {
  if (!cut.side) return `strikes that reach ${hero} this round are halved`;
  return cut.stop ? "the hunt's strikes do nothing this round" : "the hunt's strikes are halved this round";
}

/** An ink's line: "The first ink of the fight is given: ..." or "Maren inks (2 this fight): ...". */
export function inkLine(game: Game, given: boolean, inks: number): string {
  const hero = wordsOf(game).hero;
  const does = cutWords(cutFor(inkTuning(game), inks), given ? hero : "her");
  return given ? `The first ink of the fight is given: ${does}.` : `${hero} inks (${inks} this fight): ${does}.`;
}

/** The relic of a Squirt held, the first, as the source of its hits; null without one. */
function squirtRelic(game: Game, relics: readonly RelicId[]): RelicId | null {
  return relics.find((r) => inkKeepsakeOf(game, r)?.k === "squirt") ?? null;
}

export function inkTurnEnd(es: EncSim, s: InkState, end: TurnEnd): void {
  // A turn end that won (or lost) the fight bills nothing: no next turn comes.
  if (es.enc.outcome !== null) return;
  const p = parsePayload(end.payload);
  const given = inkGiven(es, s);
  const chosen = !("refused" in p) && p.ink;
  if (!given && !chosen) {
    s.owed = null;
    return;
  }
  const t = inkTuning(es.game);
  s.inks += 1;
  s.inked = true;
  const owed = billFor(t, s.inks, holdsOldShell(es.game, es.run));
  s.owed = billEmpty(owed) ? null : owed;
  markInked(es, s.inks);
  const inks = s.inks;
  emitMech(es, INK, given ? INK_EV.given : INK_EV.ink, given ? 1 : inks, () => `${inkLine(es.game, given, inks)}${billEmpty(owed) ? " It bills nothing." : ` Next turn's bill: ${billWords(owed, billTakesOne(es.game))}.`}`);
  // Squirt (8.3): when she inks, each kin takes n for each ink this fight. A kin it kills sinks at the fall's next call.
  const each = squirtEach(es.game, es.run) * inks;
  const relic = squirtRelic(es.game, es.run.relics);
  if (each <= 0 || relic === null) return;
  const kin = es.enc.enemies.filter((e) => foeOf(es.game, e.enemy)?.role === "kin").map((e) => e.uid);
  if (kin.length === 0) return;
  emitMech(es, INK, INK_EV.squirt, each, () => `Squirt: each kin takes ${each}.`);
  for (const uid of kin) dealHit(es, { src: "relic", relic }, null, { unit: "enemy", uid }, each, false);
}

export function inkBeforeBlock(es: EncSim, s: InkState, hit: IncomingHit): HitAnswer {
  // A cut on her side met the strike before the guards (the fall's `beforeBlock`, by `sideCut`): nothing more here.
  if (!s.inked || hit.source.src !== "enemy" || hit.amount <= 0 || cutFor(inkTuning(es.game), s.inks).side) return { pass: hit.amount, block: true };
  const pass = Math.floor(hit.amount / 2);
  emitMech(es, INK, INK_EV.halved, hit.amount - pass, () => `The ink halves the strike: ${hit.amount} to ${pass}.`, { foe: hit.source.enemy });
  return { pass, block: true };
}

export function inkDraw(_es: EncSim, s: InkState, chassis: number): number {
  if (s.owed?.draw !== true) return chassis;
  s.owed = null;
  return Math.max(0, chassis - 1);
}

// ---- check ---------------------------------------------------------------------------------------------------------------

const BILLS: readonly InkTuning["bill"][] = ["drawAndHealth", "draw", "health", "alternate", "rising"];
const FIRSTS: readonly InkTuning["first"][] = ["given", "chosen", "free"];
const FORMS: readonly InkTuning["form"][] = ["me", "all", "stop", "firstStops"];

/** The content's `tuning.mech.ink`, where it states one: each key the ink's, each value one it plays. */
function tuningFaults(game: Game): MechFault[] {
  const mech = (game.content.tuning as { readonly mech?: Readonly<Record<string, Json>> }).mech;
  const own = mech?.[INK];
  if (own === undefined) return [];
  const at = `tuning.mech.${INK}`;
  const fault = (path: string, message: string): MechFault => ({ code: "ink.tuning", path, message });
  if (own === null || typeof own !== "object" || Array.isArray(own)) return [fault(at, "the ink's tuning is { bill, step, first, form }")];
  const out: MechFault[] = [];
  for (const [k, v] of Object.entries(own as Readonly<Record<string, Json>>)) {
    if (k === "bill") {
      if (!BILLS.includes(v as InkTuning["bill"])) out.push(fault(`${at}.bill`, `the bill is one of ${BILLS.join(", ")}`));
    } else if (k === "step") {
      if (!(typeof v === "number" && Number.isInteger(v) && v >= 0)) out.push(fault(`${at}.step`, "the bill's step is a whole number of health"));
    } else if (k === "first") {
      if (!FIRSTS.includes(v as InkTuning["first"])) out.push(fault(`${at}.first`, `the first ink is ${FIRSTS.join(" or ")}`));
    } else if (k === "form") {
      if (!FORMS.includes(v as InkTuning["form"])) out.push(fault(`${at}.form`, `the ink's form is one of ${FORMS.join(", ")}`));
    } else out.push(fault(`${at}.${k}`, `${k} is no number of the ink's: bill, step, first and form are`));
  }
  return out;
}

/**
 * The Inked status, the screen's mark of the count (8.4): stated, and changing nothing of a hit on Maren. Inked is a
 * count and no penalty, so a stack of it must take her hits as none does (a `takesMore` Inked under a factor above one
 * would make an ink cost more than it saves), deal no damage over time, and drop no stack by the turn.
 */
function statusFaults(game: Game): MechFault[] {
  const table = statusTableOf(game);
  const def = table.find((d) => d.id === STATUS.inked);
  const at = `statuses.${STATUS.inked}`;
  const fault = (message: string): MechFault => ({ code: "ink.status", path: at, message });
  if (def === undefined) return [fault("the game states no Inked status: Inked is the screen's mark of the inks this fight (8.4)")];
  const out: MechFault[] = [];
  const factors = hitFactors(game.content.tuning);
  for (const strike of [1, 5, 10]) {
    if (computeHit(strike, null, { [STATUS.inked]: 3 }, true, factors, table) !== computeHit(strike, null, {}, true, factors, table))
      out.push(fault(`a strike of ${strike} on an Inked Maren is not a strike of ${strike}: Inked changes no hit`));
  }
  if (def.behaviour === "overTime") out.push(fault("Inked deals damage over time: it is a count, and the bill is the ink's only cost"));
  if (def.ticks !== "never") out.push(fault(`Inked ticks (${def.ticks}): its stacks are the inks this fight, and only an ink moves them`));
  return [...new Set(out.map((f) => f.message))].map((m) => fault(m));
}

/** A pack's ink keepsakes name only the ink's own rules (`oldShell`, `squirt`); its tuning and its Inked status fit. */
export function inkCheck(game: Game): readonly MechFault[] {
  const out: MechFault[] = [];
  for (const [id, r] of Object.entries(game.content.relics)) out.push(...inkKeepsakeFaults(r.mech, `relics.${id}.mech`));
  out.push(...tuningFaults(game), ...statusFaults(game));
  return out;
}
