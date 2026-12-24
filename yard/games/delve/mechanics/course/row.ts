// The row (2.2, 6.1): the end-turn payload, what makes it legal, and how the turn search grows it. Pure functions of a
// `RowView`; the course module builds the view from the fight. Owned by the T4 unit "work"; the architect wrote the
// signatures and the payload's grammar (types.ts `Laid`).

import type { HandCard, Laid, RowView, Stand } from "../types.ts";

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
 * The words a refusal names things by (T5 r4 looker-screen S26, looker-rules R3, looker-first-timer F7: "card #8 is 1
 * wide: block 2 is not free" named neither the card nor what held the block). The course gives the names from the
 * fight; the search, which never shows a refusal, keeps the plain ones.
 */
export type RowWords = {
  /** A card by its name as a player says it ("Drive Home"). */
  readonly name: (uid: number) => string;
  /** Why a card in the hand is never laid ("Rubble is never laid"), or null for a card the view's hand holds or none. */
  readonly never: (uid: number) => string | null;
  /**
   * What keeps a block from the card `uid`: what stands there, or the frost. `fits` holds every place the card fits now
   * beside the rest of the row, its first and last block from 0, so the words send it only where it fits (ask
   * T7-refusal-fit: a Mattock two blocks wide was told to go to the one free block).
   */
  readonly holds: (block: number, uid: number, fits: readonly Span[]) => string;
};

/** The course never goes below this many blocks: the King takes the card and leaves the block, and nothing burns one (Burn That Bridge). */
export const LEAST = 3;

/** How many blocks the row can still burn: each card that burns its own (`HandCard.burns`) takes one of them. */
const spare = (v: RowView, row: readonly Laid[], but?: number): number =>
  v.len - LEAST - row.filter((l) => l.uid !== but && v.hand.some((h) => h.uid === l.uid && h.burns === true && !givenAt(v, h, l.at))).length;

/** What keeps a card off every block beside this row, whatever lies there, in the words as asked (2026-12-24); null where nothing does. It can still be given to a thing that takes it (`givenAt`). */
const barred = (v: RowView, row: readonly Laid[], card: HandCard): string | null =>
  card.burns === true && spare(v, row, card.uid) <= 0 ? "your row needs these three" : card.drops === true && v.bottom === true ? "there is nothing below this room" : null;

/** Blocks from `from` to `to`, from 0. */
export type Span = { readonly from: number; readonly to: number };

/** A card as the places it fits read it. */
type Fitted = Pick<HandCard, "width" | "on" | "kind">;

/**
 * The thing that begins at block `at` where `card` is laid on it and on no free block, or null (2026-12-24): one the
 * card's own words name (One Last Job, Capstone), or one that takes such a card (Heaped Cairn, Anvil). A card with words
 * of its own keeps to them.
 */
export function under(v: RowView, card: Fitted, at: number): Stand | null {
  const s = v.stands?.[at] ?? null;
  if (s === null) return null;
  const on = card.on === undefined ? s.takes === "card" || (s.takes === "tool" && card.kind === "edge") : card.on === "standing" || s.cairn === true;
  return on ? s : null;
}

/** Whether a card is given to the thing at `at`, which takes it: it does nothing itself. */
export const givenAt = (v: RowView, card: Fitted, at: number): boolean => card.on === undefined && under(v, card, at) !== null;

/**
 * The blocks `card` takes laid with its first block at `at`, or null where the row's blocks do not take it: as many
 * touching free ones as its width, or, laid on what stands (`under`), all the blocks of that thing. The one answer to
 * "does this block take this card", which the refusal, the search and the page (client/turn.tsx) all ask.
 */
export function takes(v: RowView, card: Fitted, at: number): Span | null {
  if (at < 0) return null;
  const thing = under(v, card, at);
  if (thing !== null) return { from: at, to: at + thing.width - 1 };
  if (card.on !== undefined) return null;
  const to = at + card.width - 1;
  if (to >= v.len) return null;
  for (let b = at; b <= to; b++) if (!v.free[b]) return null;
  return { from: at, to };
}

/** The last block a card of the row takes from `at`, by its width alone where the block does not take it. */
const lastOf = (v: RowView, card: HandCard, at: number): number => takes(v, card, at)?.to ?? at + card.width - 1;

/** The first block past a laid card's own. */
const pastOf = (v: RowView, l: Laid): number => lastOf(v, v.hand.find((h) => h.uid === l.uid)!, l.at) + 1;

const PLAIN: RowWords = { name: (uid) => `card #${uid}`, never: () => null, holds: (b) => `block ${b + 1} is not free` };

const blocks = (n: number): string => (n === 1 ? "1 block" : `${n} blocks`);

/**
 * Why the row cannot be worked now, or null (2.2): each card is in the hand and laid once; the row runs left to right,
 * each card after the last block of the one before; each card takes as many touching free blocks as its width, inside
 * the course; no block is taken twice; a card the tuning's `dead` names is not laid (the module leaves it out of the
 * view's hand); where the view keeps edges apart, no two of them touch; and where it takes one card, there is no second. The words name the card and what is in its way, blocks counted from 1.
 */
export function rowProblem(v: RowView, row: readonly Laid[], w: RowWords = PLAIN): string | null {
  if (v.one === true && row.length > 1) return `${w.name(row[1]!.uid)} would be a second card, and you can lay only one card a turn`;
  const seen = new Set<number>();
  let after = 0;
  let prev: Laid | null = null;
  for (const l of row) {
    const card = v.hand.find((h) => h.uid === l.uid);
    // A card in the hand the course never lays says why; it read "not in your hand" (T5 r4 looker-screen S25).
    if (card === undefined) return w.never(l.uid) ?? `${w.name(l.uid)} is not in your hand`;
    if (seen.has(l.uid)) return `${w.name(l.uid)} is in the row twice`;
    seen.add(l.uid);
    const given = givenAt(v, card, l.at);
    const never = given ? null : barred(v, row.slice(0, row.indexOf(l)), card);
    if (never !== null) return never;
    if (l.at < 0) return `${w.name(l.uid)} is laid before block 1`;
    // A card that goes on what stands, on one laid in this row: that one stands from the next turn on.
    if (l.at < after && prev !== null && card.on !== undefined) return `${w.name(prev.uid)} does not stand yet`;
    // Two cards on one block read as a block taken, not as an order (T5 r2 looker-screen S15). T5 r9 looker-first-timer F7:
    // a Pick on block 4 after a Mattock on block 3 read "Mattock is already on block 4", a block the player never named
    // for it; a wide card says it takes the block too.
    if (l.at < after && prev !== null && l.at === prev.at) return `${w.name(prev.uid)} is already on block ${l.at + 1}`;
    if (l.at < after && prev !== null && l.at > prev.at) return `${w.name(prev.uid)} on block ${prev.at + 1} is ${blocks(after - prev.at)} wide, so it takes block ${l.at + 1} too`;
    if (l.at < after) return `${w.name(l.uid)} on block ${l.at + 1} is left of ${w.name(prev!.uid)}, which ends on block ${after}: a row is laid left to right`;
    const end = lastOf(v, card, l.at);
    if (end >= v.len) return card.width === 1 ? `there are ${blocks(v.len)}, so there is no block ${l.at + 1} for ${w.name(l.uid)}` : `${w.name(l.uid)} is ${card.width} blocks wide, so from block ${l.at + 1} it runs past the last of ${blocks(v.len)}`;
    // T5 r9 looker-screen V7: a card aimed at a block that holds something says so alone; its width is said only when a
    // block past its first is held.
    if (card.on !== undefined && takes(v, card, l.at) === null) return w.holds(l.at, l.uid, fitsBeside(v, row, card));
    for (let b = l.at; b <= end; b++) {
      if (given || card.on !== undefined || v.free[b]) continue;
      const held = w.holds(b, l.uid, fitsBeside(v, row, card));
      return b === l.at ? held : `${w.name(l.uid)} is ${card.width} blocks wide, and ${held}`;
    }
    if (v.edgesApart === true && prev !== null && l.at === after && isEdge(v, l) && isEdge(v, prev)) return `${w.name(l.uid)} would touch ${w.name(prev.uid)}, and no tool can touch another tool`;
    after = end + 1;
    prev = l;
  }
  return null;
}

/** Whether an edge lies there on the row's own blocks: one given to an Anvil does not. */
const isEdge = (v: RowView, l: Laid): boolean => v.hand.some((h) => h.uid === l.uid && h.kind === "edge" && !givenAt(v, h, l.at));

/** Whether two edges of a legal row touch where the view keeps them apart (`RowView.edgesApart`): the grown rows leave such rows out. */
function edgesTouch(v: RowView, row: readonly Laid[]): boolean {
  if (v.edgesApart !== true) return false;
  return row.some((l, i) => {
    const prev = row[i - 1];
    return prev !== undefined && isEdge(v, l) && isEdge(v, prev) && pastOf(v, prev) === l.at;
  });
}

/** Every place `card` fits now: the blocks that take it (`takes`) and that no other card of the row takes. */
export function fitsBeside(v: RowView, row: readonly Laid[], card: HandCard): Span[] {
  const taken = new Set<number>(), close = new Set<number>();
  for (const o of row) {
    if (o.uid === card.uid) continue;
    const other = v.hand.find((h) => h.uid === o.uid), last = other === undefined ? o.at : lastOf(v, other, o.at);
    for (let b = o.at; b <= last; b++) taken.add(b);
    if (v.edgesApart === true && card.kind === "edge" && isEdge(v, o)) close.add(o.at - 1).add(last + 1);
  }
  const out: Span[] = [], off = barred(v, row, card) !== null;
  for (let at = 0; at < v.len; at++) {
    const on = takes(v, card, at), given = givenAt(v, card, at);
    if (on === null || (off && !given)) continue;
    let clear = true;
    for (let b = on.from; b <= on.to; b++) if (taken.has(b) || (!given && close.has(b))) clear = false;
    if (clear) out.push(on);
  }
  return out;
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
  if (rowProblem(v, row) !== null || (v.one === true && row.length > 0)) return [];
  const last = row.at(-1);
  const from = last === undefined ? 0 : pastOf(v, last);
  const laid = new Set(row.map((l) => l.uid));
  const out: Laid[][] = [];
  const seen = new Set<string>();
  for (const card of v.hand) {
    if (laid.has(card.uid)) continue;
    const off = barred(v, row, card) !== null;
    for (let at = from; at < v.len; at++) {
      const key = `${card.card}:${card.tier}@${at}`;
      if (seen.has(key) || takes(v, card, at) === null || (off && !givenAt(v, card, at))) continue;
      const next = [...row, { uid: card.uid, at }];
      if (edgesTouch(v, next)) continue;
      seen.add(key);
      out.push(next);
    }
  }
  return out;
}

/**
 * The turn search's pair seeds (A3 r2 fixer, the referee's F1; LN90): every two hand cards that stay on the course (a
 * thing that stands, a spike), side by side on the first free blocks each fits, in both orders. Two such things often
 * pay only together (the Anvil works the edges Temper lifts; a Fold reads the walls), and the search grows a row a card
 * at a time under a beam that the one-card rows of plain hits fill, one row a block: with "Anvil, Temper" worth -116 at
 * the leaf and either alone -788 and -842 against a Pick's -771, the row holding both was never grown. Distinct by card
 * and tier, as `grown`'s rows are.
 */
export function standPairs(v: RowView): Laid[][] {
  if (v.one === true) return [];
  const stays = v.hand.filter((h, i) => (h.kind === "stands" || h.kind === "spike") && v.hand.findIndex((x) => x.card === h.card && x.tier === h.tier) === i);
  const out: Laid[][] = [];
  for (const a of stays)
    for (const b of stays) {
      if (a === b) continue;
      const first = Array.from({ length: v.len }, (_, at) => at).find((at) => takes(v, a, at) !== null && !givenAt(v, a, at));
      if (first === undefined) continue;
      const row = [{ uid: a.uid, at: first }];
      const second = Array.from({ length: v.len }, (_, at) => at).find((at) => at >= first + a.width && !givenAt(v, b, at) && fitsBeside(v, row, b).some((s) => s.from === at));
      if (second !== undefined) out.push([...row, { uid: b.uid, at: second }]);
    }
  return out;
}

/**
 * Every row that lays one more hand card on any free block the row leaves open: before, between or after the cards
 * already laid, each legal and each distinct (two copies of one card at one tier at one block grow one row). The turn
 * search grows rows by this, not by `grown`: a row fires left to right, so a card that changes the cards to its right
 * (a Cairn, Staircase, Once More, a Chisel) pays only through cards laid after it, and grown right to left of
 * nothing it was pruned before they came. LN100 (2026-12-11, the maintainer; yard/notes/delve-why/WHY.md): the strong
 * player, Hard, the starter, 61.0% of runs won growing rightward and 88.5% growing by insertion (55 gained, 0 lost).
 */
export function grownInto(v: RowView, row: readonly Laid[]): Laid[][] {
  if (rowProblem(v, row) !== null || (v.one === true && row.length > 0)) return [];
  const taken = new Array<boolean>(v.len).fill(false);
  for (const l of row) for (let b = l.at; b < pastOf(v, l); b++) taken[b] = true;
  const laid = new Set(row.map((l) => l.uid));
  const out: Laid[][] = [];
  const seen = new Set<string>();
  for (const card of v.hand) {
    if (laid.has(card.uid)) continue;
    const off = barred(v, row, card) !== null;
    for (let at = 0; at < v.len; at++) {
      const on = takes(v, card, at);
      let open = on !== null && (!off || givenAt(v, card, at));
      for (let b = at; on !== null && b <= on.to; b++) if (taken[b]) open = false;
      if (!open) continue;
      const next = [...row, { uid: card.uid, at }].sort((a, b) => a.at - b.at);
      if (edgesTouch(v, next)) continue;
      const key = next.map((l) => `${v.hand.find((h) => h.uid === l.uid)!.card}:${v.hand.find((h) => h.uid === l.uid)!.tier}@${l.at}`).join(",");
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(next);
    }
  }
  return out;
}

/**
 * The rows that swap two cards of the row of one width and of different kinds or tiers, so each keeps the other's
 * blocks and the row stays legal. The turn search grows by these as well as by `grownInto`, which never moves a card
 * already laid. T5 r9 looker-rules R1 (LN89, LN90): a Ring Wall laid first on block 2 kept its block and the wall
 * went into block 1, to its left: in 100 mason runs "wall, Fold, Brace, Mattock" was laid where "Fold, wall, Brace,
 * Mattock" hit 5 to 24 harder, in 93 Works, a play a person sees at once; the swap then moved only a card that lifts
 * the cards to its right before one it lifts. 2026-12-12, A2 (LN90): any two are swapped, so a card that lifts what
 * follows can also be moved past one to lift the next: the job's pilot laid "Chisel, wall, Brace, Brace" where "wall,
 * Chisel, Brace, Brace" was better on every sample and at its own leaf (3 Works in 100 runs of the meadow).
 */
export function swapped(v: RowView, row: readonly Laid[]): Laid[][] {
  if (rowProblem(v, row) !== null) return [];
  const card = (uid: number) => v.hand.find((h) => h.uid === uid)!;
  const out: Laid[][] = [];
  for (let j = 1; j < row.length; j++)
    for (let i = 0; i < j; i++) {
      const [a, b] = [card(row[i]!.uid), card(row[j]!.uid)];
      if (a.width !== b.width || a.on !== b.on || (a.card === b.card && a.tier === b.tier)) continue;
      const next = row.map((l, q) => (q === i ? { uid: b.uid, at: l.at } : q === j ? { uid: a.uid, at: l.at } : l));
      // A card given to a thing (an Anvil's tool) need not go where the other lay.
      if (rowProblem(v, next) === null) out.push(next);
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
    if (Number(p[2]) === 0) return { refused: `${p[1]} is laid on block 0: blocks are counted from 1` };
    const uid = card(p[1]!);
    if (uid === null) return { refused: `${p[1]} is not a card in your hand` };
    row.push({ uid, at: Number(p[2]) - 1 });
  }
  return row.sort((a, b) => a.at - b.at);
}
