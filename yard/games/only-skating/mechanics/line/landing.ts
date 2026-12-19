// The landing (unit line-turn; 2.2, 2.3; promises 1, 4, 6, 11, 12's event): the line counted as it lands, every reader
// reading the whole line whatever the order of play, times
// its spin (fork step-720's arm through `step720`), Patchwork Deck's quarter on four kinds, Air's quarter on a line
// that has ridden, less the lord's sand; then the `landed` and `spun` events, in that order (so a screen and the text
// game say the landing before its hits); then hit on the foe named and carried on through each next foe's Block, left
// to right (core `dealHit`); then the line emptied. While she is Grabbed she names only the grabber (payload.ts). `landingOf` is the same
// reckoning without a write: what `observe` shows and what the step deals (promise 3).
//
// A hit of the landing is an attack, so a Rattled foe takes half again of it (core `computeHit`, the game's takes-more
// factor), and the landing that reaches a Rattled foe takes its Rattled away (13.4). `deals` is the number the named foe
// is hit for, its Rattled included, before its Block: the `landed` event's `n` and `observe`'s `lands` for that foe.

import type { CardUid, EffectSource, EncSim, EnemyUid } from "../../../../packages/core/src/index.ts";
import { changeStacks, computeHit, dealHit, defOf, emitMech, enemyByUid, hitFactors, statusTableOf } from "../../../../packages/core/src/index.ts";
import { STATUS, part } from "../../content/keys.ts";
import { giftSizes, giftWorks, giftsHeld } from "../state.ts";
import type { Landing, LineCount, LineState, LineTrick, LineTuning } from "../types.ts";
import { LINE, LINE_EV } from "../types.ts";
import { cardLineOf } from "./data.ts";
import { readerAt } from "./scales.ts";
import { freshLine } from "./state.ts";
import { lineTuning } from "./tuning.ts";

/** The source the line's hits are made by (core `EffectSource`; the narration names it by the module's `cause`). */
export const LINE_SOURCE: EffectSource = { src: "module", id: LINE };

/**
 * The multiplier of `half` half turns: 1 + a quarter each below the 720; four times at it; a half more each past it.
 * Fork step-720's other arm (13.3), "three times, on a curve", starts at the built arm's quarter a half turn and bends
 * up to `curveAt720` at the 720, and keeps bending past it: 1 + a·h + b·h², a = `spinStep`, b set so that h = `seven20`
 * lands at `curveAt720` (1.3125, 1.75, 2.3125, 3, 3.8125 at one to five half turns on the draft numbers).
 */
export function spinTimes(t: LineTuning, half: number): number {
  if (half <= 0) return 1;
  if (t.step720 === "curve") {
    const b = (t.curveAt720 - 1 - t.spinStep * t.seven20) / (t.seven20 * t.seven20);
    return 1 + t.spinStep * half + b * half * half;
  }
  return half < t.seven20 ? 1 + t.spinStep * half : t.at720 + t.pastStep * (half - t.seven20);
}

/** The half turns the line lands with: those wound into it, and each Wind Up's while it holds a spin trick (section 8). */
export function landingHalf(s: LineState): number {
  return s.half + (s.tricks.some((t) => t.kind === "spin") ? s.windUps : 0);
}

/**
 * The gifts of the gods she holds (Owe It, "for each gift of the gods you have"; Cracked Deck, "for each gift of the gods
 * you have"): let off for good, or owed with its debt, a gift whose Bailiff stands among them (2.5: while he stands his
 * gift does not work, and it is hers until he is beaten). The T4 verifier's finding 6: the count left those out, where
 * the cards' words and the page say hold.
 */
export function giftsYouHold(es: EncSim): number {
  return giftsHeld(es).length;
}

/** A count of the line as a reader reads it now (types.ts `LineCount`). */
export function countOf(es: EncSim, s: LineState, count: LineCount): number {
  switch (count) {
    case "grinds":
      return s.tricks.filter((t) => t.kind === "grind").length;
    case "flips":
      return s.tricks.filter((t) => t.kind === "flip").length;
    case "ridden":
      return s.ridden;
    case "spinning":
      return landingHalf(s);
    case "kinds":
      return new Set(s.tricks.flatMap((t) => (t.kind === null ? [] : [t.kind]))).size;
    case "bails":
      return s.bails;
    case "gifts":
      return giftsYouHold(es);
  }
}

/**
 * What one trick in the line is worth now: its number as played and its reader's count read now, never below 0. The
 * reader's step is read where its words read it (scales.ts `readerAt`, under the game's tuning: fork quick-line's
 * `seven` arm), so what a card says and what its landing counts cannot differ.
 */
export function trickWorth(es: EncSim, s: LineState, t: LineTrick): number {
  const uid = t.uid as CardUid;
  const data = es.run.deck[uid] === undefined ? null : cardLineOf(es.game, defOf(es.game, es.run, uid));
  const r = data?.reader;
  if (data === null || r === undefined) return Math.max(0, t.adds);
  const read = readerAt(lineTuning(es.game), data, t.tier)!;
  const n = countOf(es, s, r.count);
  return Math.max(0, t.adds + (read.once ? (n > 0 ? read.per : 0) : read.per * n));
}

/** The line's count before spin: every trick's number and every reader's count, read now. */
export function lineCount(es: EncSim, s: LineState): number {
  let n = 0;
  for (const t of s.tricks) n += trickWorth(es, s, t);
  return n;
}

/** What the line deals before any foe's statuses and Block: its count times spin, Patchwork Deck and Air, less the sand. */
function rawLanding(es: EncSim, s: LineState, count: number, half: number): number {
  const t = lineTuning(es.game);
  let mult = spinTimes(t, half);
  if (es.run.relics.includes(part("patchwork_deck")) && countOf(es, s, "kinds") >= t.parts.patchworkKinds) mult *= 1 + t.parts.patchworkMore;
  if (s.ridden > 0 && giftWorks(es, "air")) mult *= 1 + giftSizes(es.game).air.lands;
  // One rounding, at the end; the small nudge keeps an exact product (21 x 4) from flooring a hair under.
  return Math.max(0, Math.floor(count * mult + 1e-9) - s.sand);
}

/** What a hit of `base` from the line is on this foe: core's own reckoning (a Rattled foe takes half again), as `dealHit` makes it. */
function hitOn(es: EncSim, foe: EnemyUid, base: number): number {
  const e = enemyByUid(es, foe);
  if (e === null) return base;
  return computeHit(base, es.enc.player.statuses, e.statuses, true, hitFactors(es.game.content.tuning), statusTableOf(es.game));
}

/** What landing on `foe` would deal now, and with what spin (promise 3). Reads, never writes. */
export function landingOf(es: EncSim, s: LineState, foe: number): Landing {
  const t = lineTuning(es.game);
  const count = lineCount(es, s);
  const half = landingHalf(s);
  const raw = rawLanding(es, s, count, half);
  return { deals: hitOn(es, foe as EnemyUid, raw), count, half, times: spinTimes(t, half), seven20: half >= t.seven20, raw };
}

/** The least of `left` that hits this foe for `need` or more (its health and Block): `hitOn` grows with what it is given. */
function leastFelling(es: EncSim, foe: EnemyUid, left: number, need: number): number {
  let lo = 0;
  let hi = left;
  while (hi - lo > 1) {
    const mid = Math.floor((lo + hi) / 2);
    if (hitOn(es, foe, mid) >= need) hi = mid;
    else lo = mid;
  }
  return hi;
}

/** Whether she is Grabbed by a foe still on the board. */
export function grabber(es: EncSim, s: LineState): EnemyUid | null {
  const g = s.grabbedBy;
  return g !== null && enemyByUid(es, g as EnemyUid) !== null ? (g as EnemyUid) : null;
}

/** The foes a landing on `at` reaches, in order: `at`, the foes on its right, then on round from the left (promise 6). */
export function spillOrder(es: EncSim, at: EnemyUid): EnemyUid[] {
  const uids = es.enc.enemies.map((e) => e.uid);
  const i = uids.indexOf(at);
  return i < 0 ? [at, ...uids] : [...uids.slice(i), ...uids.slice(0, i)];
}

/**
 * The cards behind a landing, each by its share (core `MechAbout.shares`; ask T5-strength-credit, closed by harness HY-b
 * with the game's half left here): each trick its number as it is read now, and the spin's part of the landing (its
 * count times the multiplier less one) to the spin tricks by the half turns each wound in. A trick held by no card (what
 * Wire Pads kept from a bail) is no card's.
 */
export function landingShares(es: EncSim, s: LineState, count: number, half: number): { readonly card: CardUid; readonly share: number }[] {
  const mult = spinTimes(lineTuning(es.game), half);
  const halfOf = (t: LineTrick): number => (es.run.deck[t.uid as CardUid] === undefined ? 0 : (cardLineOf(es.game, defOf(es.game, es.run, t.uid as CardUid))?.half ?? 0));
  const wound = s.tricks.reduce((n, t) => n + halfOf(t), 0);
  const byCard = new Map<CardUid, number>();
  for (const t of s.tricks) {
    const uid = t.uid as CardUid;
    if (es.run.deck[uid] === undefined) continue;
    const spin = wound > 0 ? (halfOf(t) / wound) * count * (mult - 1) : 0;
    byCard.set(uid, (byCard.get(uid) ?? 0) + trickWorth(es, s, t) + spin);
  }
  return [...byCard].filter(([, n]) => n > 0).map(([card, share]) => ({ card, share }));
}

/** Lands the line on `foe`: emits `landed` then `spun`, hits and carries on, empties the line. */
export function land(es: EncSim, s: LineState, foe: number): void {
  const at = foe as EnemyUid;
  const count = lineCount(es, s);
  const half = landingHalf(s);
  let left = rawLanding(es, s, count, half);
  // Both events name the cards behind the landing: the measures credit the hits after an event to the cards it names.
  const shares = landingShares(es, s, count, half);
  const about = shares.length === 0 ? { foe: at } : { foe: at, shares };
  emitMech(es, LINE, LINE_EV.landed, hitOn(es, at, left), undefined, about);
  if (half > 0) emitMech(es, LINE, LINE_EV.spun, half, undefined, about);
  const held = grabber(es, s);
  // The named foe first, then the next standing on its right, then on round from the left (promise 6; T5 finding 7:
  // every seat read "the next foe" as the one after it, and the line went to the leftmost). While Grabbed she names
  // only the grabber (the menu, payload.ts), and if he falls the rest carries on as from any foe (the T4 verifier's
  // finding 18).
  const order = spillOrder(es, at);
  const reached: EnemyUid[] = [];
  for (const uid of order) {
    if (left <= 0 || es.enc.outcome !== null) break;
    const e = enemyByUid(es, uid);
    if (e === null) continue;
    const amount = hitOn(es, uid, left);
    const through = amount - Math.min(e.block, amount);
    const hp = e.hp;
    reached.push(uid);
    // A foe the landing fells is hit for what fells it, and the rest is told on the next foe (T5 r2, looker-screen S6:
    // "Bailiff is hit for 30 and it takes 30" on 20 health, then the 10 told again on the Pay Wagon).
    dealHit(es, LINE_SOURCE, { unit: "player" }, { unit: "enemy", uid }, through >= hp ? leastFelling(es, uid, left, hp + e.block) : left, true);
    const still = enemyByUid(es, uid);
    const down = e.maxHp - (still === null ? 0 : Math.max(0, still.hp));
    while (s.mostTaken.length < uid) s.mostTaken.push(0);
    s.mostTaken[uid - 1] = Math.max(s.mostTaken[uid - 1]!, down);
    const rattled = still === null ? 0 : ((still.statuses as Record<string, number>)[STATUS.rattled] ?? 0);
    if (rattled > 0) changeStacks(es, { unit: "enemy", uid }, STATUS.rattled, -rattled);
    // What is left after a foe falls goes on (promise 6); a foe that stands takes all of it.
    left = through >= hp ? through - hp : 0;
  }
  // Every foe the landing reached: the Owing's push reads it.
  for (const uid of reached) if (!s.landedOn.includes(uid)) s.landedOn.push(uid);
  // A landing on the grabber shakes her free, here and nowhere else: a grab he puts on her in their turn holds.
  if (held !== null) s.grabbedBy = null;
  s.sand = 0;
  freshLine(es, s);
}
