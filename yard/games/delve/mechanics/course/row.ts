// The row (2.2, 6.1): the end-turn payload, what makes it legal, and how the turn search grows it. Pure functions of a
// `RowView`; the course module builds the view from the fight. Owned by the T4 unit "work"; the architect wrote the
// signatures and the payload's grammar (types.ts `Laid`).

import type { HandCard, Laid, RowView } from "../types.ts";

/**
 * One `uid@block` pair, in its one spelling: a uid from 1 and a block from 0, in plain decimal with no leading zero, so
 * that one row has one payload and one action key.
 */
const PAIR = /^([1-9][0-9]{0,8})@(0|[1-9][0-9]{0,2})$/;

/** The row a payload names, or null when the text is not one: `uid@block` pairs joined by commas; "" lays nothing. */
export function rowOf(payload: string): Laid[] | null {
  if (payload === "") return [];
  const row: Laid[] = [];
  for (const part of payload.split(",")) {
    const m = PAIR.exec(part);
    if (m === null) return null;
    row.push({ uid: Number(m[1]), at: Number(m[2]) });
  }
  return row;
}

/** The payload of a row: its cards left to right as `uid@block`, joined by commas; "" for an empty row. */
export function payloadOf(row: readonly Laid[]): string {
  return row.map((l) => `${l.uid}@${l.at}`).join(",");
}

/**
 * Why the row cannot be worked now, or null (2.2): each card is in the hand and laid once; the row runs left to right,
 * each card after the last block of the one before; each card takes as many touching free blocks as its width, inside
 * the course; no block is taken twice; a card the tuning's `dead` names is not laid (the module leaves it out of the
 * view's hand). The words say which card and which block, as the text game prints them (blocks from 1).
 */
export function rowProblem(v: RowView, row: readonly Laid[]): string | null {
  const seen = new Set<number>();
  let after = 0;
  let prev: Laid | null = null;
  for (const l of row) {
    const card = v.hand.find((h) => h.uid === l.uid);
    if (card === undefined) return `card #${l.uid} is not in your hand`;
    if (seen.has(l.uid)) return `card #${l.uid} is laid twice`;
    seen.add(l.uid);
    if (l.at < 0) return `card #${l.uid} is laid off the course, before block 1`;
    // Two cards on one block read as a block taken, not as an order (T5 r2 looker-screen S15).
    if (l.at < after && prev !== null && l.at >= prev.at) return `card #${l.uid} on block ${l.at + 1}: block ${l.at + 1} is taken by card #${prev.uid}`;
    if (l.at < after) return `card #${l.uid} on block ${l.at + 1} is not to the right of the card before it, which ends on block ${after}`;
    const end = l.at + card.width - 1;
    if (end >= v.len) return `card #${l.uid} is ${card.width} wide: from block ${l.at + 1} it runs past the course's ${v.len} blocks`;
    for (let b = l.at; b <= end; b++) if (!v.free[b]) return `card #${l.uid} is ${card.width} wide: block ${b + 1} is not free`;
    after = end + 1;
    prev = l;
  }
  return null;
}

/** Whether `card` fits with its first block at `at`: touching free blocks, inside the course. */
function fits(v: RowView, card: HandCard, at: number): boolean {
  if (at + card.width > v.len) return false;
  for (let b = at; b < at + card.width; b++) if (!v.free[b]) return false;
  return true;
}

/**
 * Every row that lays one more hand card to the right of the row's last card (at any free block past it, skipping
 * blocks allowed), each legal and each distinct: two copies of one card at one tier at one block grow one row, so the
 * search values it once. From the empty row, every legal one-card row. The module's `endTurn.search.seeds` are "" and
 * `grown(v, [])`; its `grow` is `grown(v, row)` (X4 ask 2: the leaf grows rows left to right under its beam).
 *
 * Of two copies the first in the hand not yet laid is the one laid, so a row names its copies in the hand's order and
 * no two grown rows differ only in which copy they lay. A row that is not legal grows nothing.
 */
export function grown(v: RowView, row: readonly Laid[]): Laid[][] {
  if (rowProblem(v, row) !== null) return [];
  const last = row.at(-1);
  const from = last === undefined ? 0 : last.at + v.hand.find((h) => h.uid === last.uid)!.width;
  const laid = new Set(row.map((l) => l.uid));
  const out: Laid[][] = [];
  const seen = new Set<string>();
  for (const card of v.hand) {
    if (laid.has(card.uid)) continue;
    for (let at = from; at < v.len; at++) {
      const key = `${card.card}:${card.tier}@${at}`;
      if (seen.has(key) || !fits(v, card, at)) continue;
      seen.add(key);
      out.push([...row, { uid: card.uid, at }]);
    }
  }
  return out;
}

/**
 * The row's name in the text game and the client: "Work: Pick on 2, Chisel on 3", or "Work, laying no card". The empty
 * row was "Work an empty course" while things stood on it and fired (T5 r3 looker-screen S1); the old words are still read.
 */
export const NO_CARD = "Work, laying no card";

export function rowName(row: readonly Laid[], card: (uid: number) => string): string {
  return row.length === 0 ? NO_CARD : `Work: ${row.map((l) => `${card(l.uid)} on ${l.at + 1}`).join(", ")}`;
}

/**
 * The row a typed name names (`rowName`'s words, blocks from 1, in any order; the contract's `read`), or null when the
 * text is not in them. A player typed two one-card Works from the list as one row and was refused (T5 r1 finding F6).
 * A row in those words that names a card `card` cannot read, or block 0, is refused in the course's words: it read
 * "unknown command" (T5 r3, LN32 (3); looker-screen S15, looker-first-timer F8). `rowProblem` still judges the row.
 */
export function rowRead(typed: string, card: (named: string) => number | null): Laid[] | { readonly refused: string } | null {
  const t = typed.replace(/\s+/g, " ").trim();
  if (/^work(?:,? laying no card| an empty course)$/i.test(t)) return [];
  const m = /^work:\s*(.+)$/i.exec(t);
  if (m === null) return null;
  const row: Laid[] = [];
  for (const part of m[1]!.split(",")) {
    const p = /^(.+?) on ([0-9]{1,3})$/i.exec(part.trim());
    if (p === null) return null;
    if (Number(p[2]) === 0) return { refused: `${p[1]} is laid on block 0: the course's blocks are counted from 1` };
    const uid = card(p[1]!);
    if (uid === null) return { refused: `${p[1]} is not a card in your hand` };
    row.push({ uid, at: Number(p[2]) - 1 });
  }
  return row.sort((a, b) => a.at - b.at);
}
