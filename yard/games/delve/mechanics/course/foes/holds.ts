// What the King takes and a Hall Miner carries (the foes' rule 3, 2026-12-22): a card, and a block of the course; and the
// cards a Toll-taker takes from her hand. While one of them has them they are out of the fight. When the King lets go, or
// the one who has them falls, the card is in her hand and the block at the right end of the course as her next turn
// starts. A held card waits in the exhausted pile, as a thing that stands does.

import type { CardUid, EncSim } from "../../../../../packages/core/src/index.ts";
import { emitMech, removeFromHand, toDiscard, toExhausted, zoneOf } from "../../../../../packages/core/src/index.ts";
import type { CourseState, FoeState } from "../../types.ts";
import { COURSE } from "../../types.ts";
import { letGo, rowPort } from "../ops/row.ts";
import type { FoeCtx } from "./foe.ts";
import { stepAside } from "./steps.ts";

/** The course never goes below this many blocks: he takes the card and leaves the block. */
const LEAST = 3;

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
  const block = c.len > LEAST;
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

/** The course is a block shorter: everything right of `at` moves one to the left, with what lies on the blocks. */
function closeUp(c: CourseState, at: number): void {
  const shut = <T>(on: { [block: string]: T }): { [block: string]: T } => Object.fromEntries(Object.entries(on).flatMap(([b, v]) => (Number(b) === at ? [] : [[Number(b) > at ? Number(b) - 1 : b, v]])));
  c.len -= 1;
  for (const b of c.built) if (b.at > at) b.at -= 1;
  if (c.sand !== undefined) c.sand = shut(c.sand);
  if (c.stones !== undefined) c.stones = shut(c.stones);
  stepAside(c, at);
}

/** What the King or a Hall Miner has, as his hover says it; null with nothing. */
export function heldSaid(me: FoeState, thing: (uid: number) => string, does: "holds" | "carries"): string | null {
  const has = [...(me.holds ?? []).map(thing), ...((me.n ?? 0) > 0 ? ["one of your blocks"] : [])];
  return has.length === 0 ? null : `He ${does} ${has.join(" and ")}.`;
}

/** The length her draw counts: the course's, and the blocks taken from it, or a stolen block would cost her a card nobody told her of. */
export const drawLength = (c: CourseState): number => c.len + Object.values(c.foes ?? {}).reduce((n, me) => n + (me.ask === "stowe" || me.ask === "hallminer" ? (me.n ?? 0) : 0), 0);

/** A card he had is hers again as her next turn starts, beside that turn's whole draw. */
export function handBack({ es, sign }: FoeCtx, uid: number): void {
  toDiscard(es, uid as CardUid);
  rowPort(es).backNext(uid);
  sign("gives", { card: uid });
}

/** What he had is hers again as her next turn starts: the cards by `handBack`, the block by `blocksBack`. */
export function giveBack(x: FoeCtx): void {
  const { c, me, foe, sign } = x;
  for (const uid of me.holds ?? []) handBack(x, uid);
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
