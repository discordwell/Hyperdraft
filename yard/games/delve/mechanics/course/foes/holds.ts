// What the King takes and a Hall Miner carries (the foes' rule 3, 2026-12-22): a card, and a block of the course; and the
// cards a Toll-taker takes from her hand. While one of them has them they are out of the fight. When the King lets go, or
// the one who has them falls, the card is in her hand and the block at the right end of the course as her next turn
// starts. A held card waits in the exhausted pile, as a thing that stands does.

import type { CardUid, EncSim } from "../../../../../packages/core/src/index.ts";
import { emitMech, removeFromHand, toDiscard, toExhausted, zoneOf } from "../../../../../packages/core/src/index.ts";
import type { CourseState, FoeState } from "../../types.ts";
import { COURSE } from "../../types.ts";
import { gapsOf, isGap, mark } from "../ops/marks.ts";
import { letGo, rowPort } from "../ops/row.ts";
import { LEAST } from "../row.ts";
import type { FoeCtx } from "./foe.ts";
import { stepAside } from "./steps.ts";

/** Whether the King or a Hall Miner holds nothing: `holds` is the card, `n` the blocks. */
export const armsEmpty = (me: FoeState | undefined): boolean => (me?.holds ?? []).length === 0 && (me?.n ?? 0) === 0;

/** A card she laid goes into a foe's arms as the Work ends, from her hand or from where it waits to come back; false for one that was used up, which has left the fight. */
export function intoArms(es: EncSim, uid: number): boolean {
  const card = uid as CardUid;
  if (zoneOf(es.enc, card) === "exhausted") return false;
  if (es.enc.piles.hand.some((h) => h.uid === card)) removeFromHand(es, card);
  else letGo(es, uid);
  toExhausted(es, card);
  return true;
}

/** Takes a card of hers out of the fight, from wherever it is, one called back to next turn's hand too. */
export function holdCard({ es, sign }: FoeCtx, uid: number): void {
  letGo(es, uid);
  toExhausted(es, uid as CardUid);
  sign("takes", { card: uid });
}

/**
 * Takes a card or a standing thing, and the block `at` (from 0) it lay on: the course closes up over it. A used-up card
 * has left the fight, so its block goes alone. Returns what there is to carry; null for nothing.
 */
export function takeCard(x: FoeCtx, uid: number, at: number): Pick<FoeState, "holds" | "n"> | null {
  const { es, c } = x;
  const stood = c.built.find((b) => b.uid === uid);
  const used = stood === undefined && zoneOf(es.enc, uid as CardUid) === "exhausted";
  // A block that has burnt is gone already, and is none he can carry (Burn That Bridge).
  const block = !isGap(c, at) && c.len - burning(c).length > LEAST;
  if (used && !block) return null;
  if (!used) {
    if (stood === undefined) holdCard(x, uid);
    else {
      c.built.splice(c.built.indexOf(stood), 1);
      x.sign("takes", { card: uid });
    }
  }
  if (block) {
    x.sign("takes", { block: at });
    closeUp(c, at);
  }
  return { holds: used ? [] : [uid], n: block ? 1 : 0 };
}

/**
 * The course is a block shorter: everything right of `at` moves one to the left, with what lies on the blocks, a foe's gas
 * and the frost too. A foe that has marked a block keeps the place it marked, and what stands there now is under it. Of one
 * that lies along the course, the piece over the block goes into the next, or into the one before the last.
 */
function closeUp(c: CourseState, at: number): void {
  const shut = <T>(on: { [block: string]: T }): { [block: string]: T } => Object.fromEntries(Object.entries(on).flatMap(([b, v]) => (Number(b) === at ? [] : [[Number(b) > at ? Number(b) - 1 : b, v]])));
  const moved = (blocks: readonly number[]): number[] => blocks.flatMap((b) => (b === at ? [] : [b > at ? b - 1 : b]));
  c.len -= 1;
  for (const b of c.built) if (b.at > at) b.at -= 1;
  if (c.sand !== undefined) c.sand = shut(c.sand);
  if (c.stones !== undefined) c.stones = shut(c.stones);
  if (c.rime.at !== undefined) c.rime = { ...c.rime, n: c.rime.n - (c.rime.at.includes(at) ? 1 : 0), at: moved(c.rime.at) };
  for (const me of Object.values(c.foes ?? {})) {
    if (me.gas !== undefined) me.gas = moved(me.gas);
    if (me.pieces !== undefined && at < me.pieces.length) {
      const [over] = me.pieces.slice(at, at + 1), left = me.pieces.filter((_, b) => b !== at), next = Math.min(at, left.length - 1);
      me.pieces = left.map((n, b) => (b === next ? n + over! : n));
    }
  }
  if (gapsOf(c).length > 0) mark(c, { gaps: gapsOf(c).map((g) => (g.block > at ? { ...g, block: g.block - 1 } : g)) });
  stepAside(c, at);
}

/** The blocks that have burnt this turn, each once, the last first. */
const burning = (c: CourseState): readonly number[] => [...new Set(gapsOf(c).flatMap((g) => (g.block < 0 ? [] : [g.block])))].sort((a, b) => b - a);

/**
 * What burnt in her turn is gone as her next one starts, before anything else in it (Burn That Bridge, 2026-12-24): the
 * course closes up over each block. Until then the gap is there, so the foes run into it, and every block keeps the number
 * her Work and the foes knew it by. Returns the blocks gone, each with the card that burnt it.
 */
export function closeGaps(c: CourseState): readonly { readonly card: number; readonly block: number }[] {
  const gone = burning(c).slice(0, Math.max(0, c.len - LEAST)).map((block) => ({ card: gapsOf(c).find((g) => g.block === block)!.card, block }));
  for (const { block } of gone) closeUp(c, block);
  if (gone.length > 0) {
    c.burntBlocks = (c.burntBlocks ?? 0) + gone.length;
    mark(c, { gaps: [] });
  }
  return gone;
}

/** The course as it will be once what has burnt is gone: `c` itself where nothing has. */
export function closedUp(c: CourseState): CourseState {
  if (gapsOf(c).length === 0) return c;
  const next = structuredClone(c);
  closeGaps(next);
  return next;
}

/** What the King or a Hall Miner has, as his hover says it; null with nothing. */
export function heldSaid(me: FoeState, thing: (uid: number) => string, does: "holds" | "carries"): string | null {
  const has = [...(me.holds ?? []).map(thing), ...((me.n ?? 0) > 0 ? ["one of your blocks"] : [])];
  return has.length === 0 ? null : `He ${does} ${has.join(" and ")}.`;
}

/** The length her draw counts: the course's, and the blocks taken from it or burnt, or a block gone would cost her a card nobody told her of. */
export const drawLength = (c: CourseState): number => c.len + (c.burntBlocks ?? 0) + Object.values(c.foes ?? {}).reduce((n, me) => n + (me.ask === "stowe" || me.ask === "hallminer" ? (me.n ?? 0) : 0), 0);

/** What he had is hers again as her next turn starts: the card beside that turn's whole draw, the block by `blocksBack`. */
export function giveBack({ es, c, me, foe, sign }: FoeCtx): void {
  for (const uid of me.holds ?? []) {
    toDiscard(es, uid as CardUid);
    rowPort(es).backNext(uid);
    sign("gives", { card: uid });
  }
  const n = me.n ?? 0;
  if (n === 0) return;
  c.back = (c.back ?? 0) + n;
  sign("gives", { foe });
}

/** The blocks owed join the course at its right end as Wren's turn starts (`CourseState.back`). */
export function blocksBack(es: EncSim, c: CourseState): void {
  const n = c.back ?? 0;
  delete c.back;
  if (n === 0) return;
  c.len += n;
  emitMech(es, COURSE, "widened", n);
}

/** The cards the foes hold: they wait in the exhausted pile and are not used up. */
export const heldCards = (c: CourseState): readonly number[] => Object.values(c.foes ?? {}).flatMap((me) => me.holds ?? []);
