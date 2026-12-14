// Riding, the bail and Hold (unit line-ride; 2.2 to 2.4; promises 7 to 10): `ride` raises Ridden, sets the closing-in
// status on every foe (2 stacks a turn ridden, `LineTuning.closing`; the intents show it) and emits `rides`;
// `lineTurnStart` unwinds a line that came through by a half turn (none with Air working; fork unwind's other arm) and
// resets this turn's tallies; `lineBeforeBlock` meets each hit while the line rides: bigger than her Block left, or
// flagged `cue`, it spends a Hold, and the line holds through the rest of their turn (emits `held`; Grip passes `pass`
// of that hit; T5 finding 12), or bails the line (emits `bailed`;
// Marble Bearings saves the first each fight, Wire Pads keeps a third; a Provost's `example` costs more); the hit
// passes on, unchanged unless Grip cut it, and a `loot` hit then takes what passes her Block (foes.ts `takeLoot`). A
// bail happens only in their turn, only to a line she chose to ride (promise 9).
//
// Roped is not ended here. The Attendants rope her in their turn and the mark is for her next turn ("no grinds this
// turn"), so a turn start that ended it would end every rope before a grind could meet it. It ends at her turn's end,
// beside Whistled (payload.ts `lineTurnEnd`), as the T3 simulation ends it.

import type { EncSim, EnemyUid, HitAnswer, IncomingHit, RunState } from "../../../../packages/core/src/index.ts";
import { changeStacks, emitMech, loseHp } from "../../../../packages/core/src/index.ts";
import { type PartKey, STATUS, part } from "../../content/keys.ts";
import { giftSizes, giftWorks } from "../state.ts";
import type { LineState, LineTrick, LineTuning } from "../types.ts";
import { LINE, LINE_EV } from "../types.ts";
import { settleFoes, takeLoot } from "./foes.ts";
import { lineCount } from "./landing.ts";
import { dropGripHold, freshLine } from "./state.ts";
import { lineTuning } from "./tuning.ts";

/** The trick Wire Pads keeps of a bailed line: plain, a third of its count, held by no card (card uids count from 1). */
export const KEPT_UID = 0;
export const KEPT_KEY = "wire_pads";

/** A whole number of a product, floored, so 9 x (1/3) is 3 and not 2 from floating error. */
const floorOf = (x: number): number => Math.floor(x + 1e-9);

const holds = (run: RunState, k: PartKey): boolean => run.relics.includes(part(k));

/** Whether the line is riding through their turn now: she rode at her turn's end and it still holds a trick. */
export function riding(es: EncSim, s: LineState): boolean {
  return es.enc.phase === "enemy" && s.ridden > 0 && s.tricks.length > 0;
}

/** The closing-in stacks a line ridden `ridden` turns puts on each foe. */
export const closingFor = (t: LineTuning, ridden: number): number => t.closing * ridden;

/** Sets every foe's closing-in stacks to `n` (core `changeStacks`: no triggers), a foe come in since the last ride included. */
export function closeIn(es: EncSim, n: number): void {
  for (const e of es.enc.enemies) {
    const now = (e.statuses as Record<string, number>)[STATUS.closing] ?? 0;
    if (now !== n) changeStacks(es, { unit: "enemy", uid: e.uid }, STATUS.closing, n - now);
  }
}

/** Half turns left after a riding line comes through their turn (fork unwind: `half` loses one, `turn` all of them). */
export const unwound = (t: LineTuning, half: number): number => (t.unwind === "turn" ? 0 : Math.max(0, half - 1));

/** Rides on: Ridden +1, closing in raised on every foe, `rides` emitted. */
export function ride(es: EncSim, s: LineState): void {
  s.ridden += 1;
  closeIn(es, closingFor(lineTuning(es.game), s.ridden));
  emitMech(es, LINE, LINE_EV.rides, s.ridden);
}

/** The line's turn start: a line that came through unwinds (not with Air); `cameThrough` set; this turn's tallies reset. */
export function lineTurnStart(es: EncSim, s: LineState): void {
  // This turn's tallies. Last turn's landings have done their work: the grab was freed at the landing (landing.ts
  // `land`), and the Owing's push read them in their turn.
  s.tricksThisTurn = 0;
  s.spinsThisTurn = 0;
  s.scouted = false;
  s.landedOn = [];
  s.holding = false;
  settleFoes(es, s);
  dropGripHold(es, s);
  // A line their turn left with no trick (a polish or a heave took the last) came through as no line.
  if (s.ridden > 0 && s.tricks.length === 0) freshLine(es, s);
  const came = s.ridden > 0 && s.tricks.length > 0;
  s.cameThrough = came;
  if (came) {
    const t = lineTuning(es.game);
    if (!giftWorks(es, "air")) s.half = unwound(t, s.half);
    // A foe that came in since the ride (a Bailiff at this turn's start, a called trooper) closes in as the rest do.
    closeIn(es, closingFor(t, s.ridden));
  }
}

/** What of a hit that spent a Hold passes: all of it, or with Grip working a third less (the cut rounded down). */
function heldPass(es: EncSim, amount: number): number {
  if (!giftWorks(es, "grip")) return amount;
  return amount - floorOf(amount * (1 - giftSizes(es.game).grip.pass));
}

/** A hit on her, before Block: while the line rides, a Hold spent or a bail; then a `loot` hit takes what passes her Block (foes.ts `takeLoot`). */
export function lineBeforeBlock(es: EncSim, s: LineState, hit: IncomingHit): HitAnswer {
  const answer = lineStep(es, s, hit);
  takeLoot(es, hit, answer.pass);
  return answer;
}

/** The line's step on a hit: a Hold spent or a bail while it rides; what of the hit passes on. */
function lineStep(es: EncSim, s: LineState, hit: IncomingHit): HitAnswer {
  const through: HitAnswer = { pass: hit.amount, block: true };
  if (!riding(es, s)) return through;
  if (hit.amount <= es.enc.player.block && !hit.flags.includes("cue")) return through;
  // A Hold spent this turn of theirs keeps the line through the rest of it (T5 finding 12).
  if (s.holding) return through;
  const by = hit.source.src === "enemy" ? hit.source.enemy : null;
  if (s.hold > 0) {
    // The other Hold first: Grip's holds only while Grip works (state.ts `dropGripHold`).
    if (s.hold <= s.gripHold) s.gripHold -= 1;
    s.hold -= 1;
    s.holding = true;
    emitMech(es, LINE, LINE_EV.held, s.hold, undefined, by === null ? undefined : { foe: by });
    return { pass: heldPass(es, hit.amount), block: true };
  }
  if (holds(es.run, "marble_bearings") && !s.marbleSpent) {
    s.marbleSpent = true;
    emitMech(es, LINE, LINE_EV.saved, lineCount(es, s), undefined, by === null ? undefined : { foe: by });
    return through;
  }
  bail(es, s, by);
  if (hit.flags.includes("example")) loseHp(es, { unit: "player" }, lineTuning(es.game).exampleCost, { src: "module", id: LINE });
  return through;
}

/** Loses the line in a bail (Wire Pads keeps a third): `bails` +1, `bailed` emitted, the line emptied. */
export function bail(es: EncSim, s: LineState, by: EnemyUid | null = null): void {
  const count = lineCount(es, s);
  const kept = holds(es.run, "wire_pads") ? floorOf(count * lineTuning(es.game).parts.wirePadsKeeps) : 0;
  freshLine(es, s);
  if (kept > 0) {
    const trick: LineTrick = { uid: KEPT_UID, key: KEPT_KEY, tier: 0, kind: null, adds: kept };
    s.tricks.push(trick);
  }
  s.bails += 1;
  emitMech(es, LINE, LINE_EV.bailed, count - kept, undefined, by === null ? undefined : { foe: by });
}
