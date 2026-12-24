// The Adder (2026-12-24): one of the bosses of Act 1, a snake as long as her row of blocks. It has as many pieces as there
// are blocks as the fight opens, the thinnest over block 1, and all its health is in them. A card strikes the piece over
// its own block and what is too much for that piece is lost; for each piece left it bites once, and its neck past her walls.
//
// Why the neck (2026-12-24): of the players' packs twelve in twenty-one paid nothing, for a few walls met every bite of a
// snake cut down to one or two pieces, and the last one left was its neck. Now a pack asks how it gets to the thickest
// piece, or has Guard for the bite that comes first.
//
// Why no pack is without an answer: where a piece has fallen a card strikes the nearest one left, so a wall that stands
// under one for good, or a pack with one tool, still comes to all of them.

import type { EnemyUid } from "../../../../../packages/core/src/index.ts";
import { enemyByUid } from "../../../../../packages/core/src/index.ts";
import { BITE } from "../../../content/act1/foes.ts";
import { CRACKS } from "../../../content/statuses.ts";
import type { FoeState } from "../../types.ts";
import type { Foe, FoeCtx } from "./foe.ts";

/** How much thicker each piece is than the one before it, in parts of the first. */
const THICKER = 0.6;

/** `health` over `blocks` pieces, the thinnest first. */
export function cut(health: number, blocks: number): number[] {
  const share = Array.from({ length: blocks }, (_, i) => 1 + THICKER * i), whole = share.reduce((a, b) => a + b);
  const pieces = share.map((s) => Math.floor((health * s) / whole));
  // What the rounding leaves is the neck's.
  pieces[blocks - 1]! += health - pieces.reduce((a, b) => a + b);
  return pieces;
}

/** Its pieces with `health` left in them all: what no hit took (Cracks) goes from the tail on. */
export function piecesOf(me: Pick<FoeState, "pieces">, health: number): readonly number[] {
  let lost = (me.pieces ?? []).reduce((a, b) => a + b, 0) - health;
  return (me.pieces ?? []).map((n) => {
    const off = Math.min(n, Math.max(0, lost));
    lost -= off;
    return n - off;
  });
}

const healthOf = (x: FoeCtx): number => enemyByUid(x.es, x.foe as EnemyUid)?.hp ?? 0;
const settle = (x: FoeCtx): readonly number[] => (x.me.pieces = piecesOf(x.me, healthOf(x)));

/** The bites of its next turn, one for each piece once the Cracks on it have had theirs: its neck's, which go past her walls, and the others'. */
function bites(x: FoeCtx): { readonly neck: number; readonly others: number } {
  const e = enemyByUid(x.es, x.foe as EnemyUid);
  if (e === null) return { neck: 0, others: 0 };
  const toCome = x.me.own?.["bled"] === x.es.enc.turn ? 0 : (e.statuses[CRACKS] ?? 0);
  const left = piecesOf(x.me, Math.max(0, e.hp - toCome)).map((n) => (n > 0 ? 1 : 0)), neck = left.at(-1) ?? 0;
  return { neck, others: left.reduce((a: number, b) => a + b, 0) - neck };
}

export const adder: Foe = {
  says: () => "It lies over all your blocks, and a card strikes only the piece over its own block. Each piece left bites you once, and its neck bites past your walls.",
  brief: () => "A card strikes only the piece over its own block. Each piece left bites once, its neck past your walls.",
  more: [
    "Its health is in its pieces, one for each block you had as the fight began, thin at the tail and thick at the neck. What a hit has over for its piece is lost.",
    "Its neck is the piece over the last of those blocks. The neck bites first, and your Guard meets that bite. Once the neck has fallen, your walls meet every bite.",
    "A card on two blocks strikes both pieces over it, each with its whole hit. A hit on every foe strikes every piece.",
    "Where the piece over a card has fallen, the card strikes the nearest one left, the thinner of two. What strikes from beside your blocks or from your hand strikes the one nearest the tail.",
    "Cracks take it from the tail on.",
  ],
  enters: (x) => void (x.me.pieces = cut(healthOf(x), x.c.len)),
  readies: settle,
  pieces: (x, from, to, every) => {
    const left = settle(x).flatMap((n, i) => (n > 0 ? [i] : []));
    if (every) return left;
    const over = left.filter((i) => i >= from && i <= to);
    if (over.length > 0) return over;
    const far = (i: number): number => (i < from ? from - i : i - to);
    return left.length === 0 ? [] : [left.reduce((a, b) => (far(b) < far(a) ? b : a))];
  },
  most: (x, hit) => (hit.piece === undefined ? Infinity : (x.me.pieces?.[hit.piece] ?? 0) + (enemyByUid(x.es, x.foe as EnemyUid)?.block ?? 0)),
  landed: (x, hit, dealt) => {
    const at = hit.piece;
    if (at === undefined || dealt.lost <= 0) return;
    x.me.pieces = (x.me.pieces ?? []).map((n, i) => (i === at ? n - dealt.lost : n));
    x.sign("piece", { block: at }, x.me.pieces[at]!, hit.card);
  },
  // Her Cracks have had what they take this turn.
  acts: (x) => void (x.me.own = { bled: x.es.enc.turn }),
  blow: (x, as) => ({ amount: as.amount, times: bites(x)[as.flags.includes("reach") ? "neck" : "others"] }),
  blows: (x) => (bites(x).neck + bites(x).others) * (BITE + x.rise),
};
