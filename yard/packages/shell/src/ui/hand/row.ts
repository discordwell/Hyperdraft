// The manners of a hand of cards, as arithmetic, for a hand of any look. Asked for so by the owner, 2026-12-23, of every
// game ("how cards display in the hand"): a raised card comes up whole and its neighbours go aside for it; what answers to
// the pointer is a card's place in the row, never the raised card; and while cards are drawn and played, the card under
// the pointer stays under the pointer. How the cards lie at rest is lay.ts.
//
//   placeAt     whose place the pointer is on (`answers`: from where to where a place answers it)
//   goAside     where the raised card stands, and how far each of the others goes aside for it
//   standAside  the same for a raised card that stands where a game has put it
//   stays       the row after cards came and went, the card under the pointer still under it (use-row.ts keeps it so)
//
// A row is its places from left to right, in px of the row: each with its card's left edge and width, of one width or of
// many. Where a card reaches past the next one's edge it is covered from there on. Nothing here reads a page.

/**
 * A card's place across the row. `full`: how wide its card is, where the row's end has it stand narrower for now (`stays`).
 * `whole`: the narrowest a card is drawn with its words, of one that shows them, where its row says so.
 */
export type Strip = { readonly x: number; readonly w: number; readonly full?: number; readonly whole?: number };
/**
 * From where to where a row may spread, in the row's px. `tight`: what is left between two cards that stood side by side
 * when one of them has to go aside, `TIGHT` where absent; more where something of a card stands out of its place.
 */
export type Room = { readonly left: number; readonly right: number; readonly tight?: number };

export const TIGHT = 4;
/** How much wider than in the row a raised card is at the least. */
export const LARGER = 1.2;
/** How far inside a card, or its place, a pointer is taken to be where that had to move for it. */
const IN = 4;

const fullOf = (s: Strip): number => s.full ?? s.w;

/** How much of a card, from its left edge, the next one leaves in sight. */
export const inSight = (row: readonly Strip[], i: number): number => {
  const [own, next] = [row[i]!, row[i + 1]];
  return next === undefined ? own.w : Math.max(0, Math.min(own.w, next.x - own.x));
};
const end = (row: readonly Strip[], i: number): number => row[i]!.x + inSight(row, i);
/** What stands between a card and the one after it: nothing where they overlap. */
const between = (row: readonly Strip[], i: number): number => Math.max(0, row[i + 1]!.x - end(row, i));

/** From where to where across the row. */
type Span = { readonly from: number; readonly to: number };
/** From where to where a card's place answers the pointer: what the next one leaves in sight of it, and half way over to each neighbour. */
export function answers(row: readonly Strip[], i: number): Span {
  return { from: i === 0 ? row[i]!.x : end(row, i - 1) + between(row, i - 1) / 2, to: end(row, i) + (i === row.length - 1 ? 0 : between(row, i) / 2) };
}

/**
 * Whose place the pointer is on at `x`, by its number in the row; null past the row's ends. Between two cards each place
 * answers to half way, so along the hand there is no gap and none is skipped, there and back. Ask it of the row at rest,
 * whichever card is raised: then nothing that moves changes the answer.
 */
export function placeAt(row: readonly Strip[], x: number): number | null {
  if (row.length === 0 || x < row[0]!.x) return null;
  const at = row.findIndex((_, i) => x < answers(row, i).to);
  return at < 0 ? null : at;
}

/** Where a raised card stands across the row and how wide it can be there, and how far each card goes aside for it (left is less than 0; its own is 0). */
export type Aside = { readonly x: number; readonly w: number; readonly by: readonly number[] };

/**
 * The row while the card at `at` is raised, `wide` px wide: it stands about the middle of its place and always over all of
 * it, so the pointer that raised it is on it; where the row had to move from under a pointer at rest (`Row.off`), it stands
 * over that pointer (`pointer`, across the row). The others go aside as far as they must and no more: none shows less of
 * itself than it did, and the raised card lies over none of what they show. A raised card is made narrower where the others
 * need the room, but no narrower than `narrowest`, larger than in the row (`layHand` keeps that much free); in a row that kept
 * none, all the others show less, by the same share, but the last one, which lies under nobody. A game whose raised card needs
 * its width for its words asks for that.
 */
export function goAside(row: readonly Strip[], at: number, wide: number, room: Room, pointer?: number, narrowest?: number): Aside {
  const own = row[at];
  if (own === undefined) return { x: 0, w: wide, by: row.map(() => 0) };
  const { left, right, end: tail } = needs(row, at, room);
  const free = room.right - room.left - left - right - tail;
  const w = Math.min(wide, Math.max(narrowest ?? fullOf(own) * LARGER, free));
  // No room even so: the others give of what they show.
  const share = free >= w || left + right === 0 ? 1 : Math.max(0, room.right - room.left - w - tail) / (left + right);
  const [least, most] = [room.left + left * share, room.right - tail - right * share - w];
  const place = { from: own.x, to: end(row, at) }, over = overOf(place, room, pointer);
  // Over all of its place first, or over the pointer; then clear of what the others need; then about the middle of its place.
  const x = Math.max(over.to - w, Math.min(over.from, Math.max(least, Math.min(most, (place.from + place.to - w) / 2))));
  return { x, w, by: standAside(row, at, { x, w }, room) };
}

/** What a raised card always stands over: its place, or the pointer that reads it where that is past the place's end. */
const overOf = (place: Span, room: Room, pointer?: number): Span =>
  pointer === undefined || (pointer >= place.from && pointer < place.to) ? place : { from: Math.max(room.left, pointer - IN), to: Math.min(room.right, pointer + IN) };

/** What stays between a card and the next one when they have to close up. */
const tight = (row: readonly Strip[], i: number, room: Room): number => Math.min(room.tight ?? TIGHT, between(row, i));

/**
 * The room the cards on each side of the one at `at` need, each shown as at rest and close to the next. The gap after it is
 * its right side's. `end`: the last one's own, which lies under nobody and so cannot show less: it would stand past the row.
 */
function needs(row: readonly Strip[], at: number, room: Room): { readonly left: number; readonly right: number; readonly end: number } {
  let [left, right] = [0, 0];
  const last = row.length - 1;
  for (let i = 0; i < last; i++) {
    const gap = tight(row, i, room);
    if (i < at) left += inSight(row, i) + gap;
    else right += (i > at ? inSight(row, i) : 0) + gap;
  }
  return { left, right, end: at < last ? row[last]!.w : 0 };
}

/**
 * How far each card goes aside for the one at `at` while that is shown at `large`, wherever a game has put it: as far as it
 * must, and so that it shows no less of itself than it did. On a side with no room for that they all show less, by the same share.
 */
export function standAside(row: readonly Strip[], at: number, large: Strip, room: Room): readonly number[] {
  const by = row.map(() => 0);
  const need = needs(row, at, room);
  const share = (wants: number, has: number): number => (wants <= has || wants === 0 ? 1 : Math.max(0, has) / wants);
  const [left, right] = [share(need.left, large.x - room.left), share(need.right, room.right - need.end - large.x - large.w)];
  for (let i = at - 1, edge = large.x; i >= 0; i--) {
    edge = Math.min(row[i]!.x, edge - (tight(row, i, room) + inSight(row, i)) * left);
    by[i] = edge - row[i]!.x;
  }
  for (let i = at + 1, edge = large.x + large.w; i < row.length; i++) {
    const to = Math.max(row[i]!.x, edge + tight(row, i - 1, room) * right);
    by[i] = to - row[i]!.x;
    edge = to + inSight(row, i) * right;
  }
  return by;
}

/**
 * Whether each card but the large one at `at` still shows as much of itself once all have gone aside by `by`.
 * Regression (a newcomer on a phone, 2026-12-27): of eight cards the seven beside the large one were pressed into strips of 16 px, and no finger got them.
 */
export function showsAll(row: readonly Strip[], by: readonly number[], at: number): boolean {
  const shown = (i: number, went: (i: number) => number): number => (i === row.length - 1 ? row[i]!.w : Math.min(row[i]!.w, row[i + 1]!.x + went(i + 1) - row[i]!.x - went(i)));
  return row.every((_, i) => i === at || i + 1 === at || shown(i, (k) => by[k]!) >= shown(i, () => 0) - 1);
}

/**
 * The cards of a hand by who they are, and their places; places more than there are cards are kept for cards on their way.
 * `off`: how far the row had to move from under a pointer that rests in it. Whose place that pointer is on is
 * `placeAt(spots, x + off)`, until it leaves the row.
 */
export type Row<S extends Strip> = { readonly uids: readonly number[]; readonly spots: readonly S[]; readonly off?: number };

/** Where a row is kept: how far it may spread, how wide a raised card is, and the least share of what a card would show in the row laid anew that it can be covered down to (`GIVES`; 1 in a hand whose cards cannot be covered). */
export type Keeps = { readonly room: Room; readonly wide: number; readonly gives?: number };
const GIVES = 0.65;

/** From a card's left edge to the next one's; of the last, as if one more came after it as the others do. */
function pitch(row: readonly Strip[], i: number): number {
  if (i < row.length - 1) return row[i + 1]!.x - row[i]!.x;
  if (row.length < 2) return row[i]!.w + TIGHT;
  const step = row[i]!.x - row[i - 1]!.x;
  return step < row[i - 1]!.w ? step : row[i]!.w + step - row[i - 1]!.w;
}
const sum = (of: readonly number[]): number => of.reduce((a, n) => a + n, 0);
/** What part of their steps the cards on one side take where there is so much room for them, and so much is the least of each. */
const fits = (steps: readonly number[], room: number, least: number): number => (steps.length === 0 ? 1 : Math.min(1, Math.max(room, steps.length * least) / sum(steps)));

/**
 * The row `was` after cards came and went, while the pointer rests in it at `x`; `now` is the same hand laid anew. The
 * order is `now`'s. The card under the pointer stays where it is, and so do those before it. One played from under it
 * gives its place to the one after it; after the last one nobody moves. Those after it close up where one went; where one
 * comes and there is no room for it they show less, all alike, then the one that comes last stands narrower, then the
 * card under the pointer, which is raised, lies under the next one as far as the pointer. Only where all that is not
 * enough does the whole row give way, and it says how far (`off`), so that the pointer is still on the same card. In a hand
 * whose cards cannot be covered (`gives` 1) it gives way as soon as there is no room, and all stand as in `now`; else the
 * row opens no wider and none that was there changes its size while the pointer is in it, but for whole cards that would
 * lose their words here and not in `now`: they keep them and are drawn narrower (`narrowed`). With the pointer on none, or
 * none of its cards left, the row is `now`.
 */
export function stays<S extends Strip>(was: Row<S>, now: Row<S>, x: number, { room, wide, gives = GIVES }: Keeps): Row<S> {
  const at = x + (was.off ?? 0);
  const under = placeAt(was.spots, at);
  if (under === null || under >= was.uids.length || now.uids.length === 0) return now;
  const here = (uids: readonly number[]): number | undefined => uids.find((uid) => now.uids.includes(uid));
  const next = here(was.uids.slice(under));
  const kept = next ?? here(was.uids.slice(0, under).reverse());
  if (kept === undefined) return now;

  // In a hand of cards of one width one that comes is as they are (but for the last, which may have come narrower); where each has its own, as it is laid anew.
  // Whole cards of one width stand in more than one only while the pointer rests in them (`narrowed`).
  const alike = [...(was.spots.some((s) => s.whole !== undefined) ? [] : [was.spots.slice(0, -1)]), now.spots].every((row) => row.every((s) => fullOf(s) === fullOf(row[0]!)));
  const widest = was.spots.reduce((a, s) => (fullOf(s) > fullOf(a) ? s : a));
  const full = fullOf(widest);
  const [last, end] = [now.spots.length - 1, was.spots.length - 1];
  const step = end === 0 && alike ? full + Math.max(0, last === 0 ? 0 : pitch(now.spots, 0) - now.spots[0]!.w) : Math.max(...was.spots.map((_, i) => pitch(was.spots, i)));
  const a = now.uids.indexOf(kept);
  const cards = now.spots.map((fresh, i): { readonly spot: S; readonly step: number } => {
    const j = was.uids.indexOf(now.uids[i] ?? Number.NaN), had = was.spots[j];
    // One that comes is as the others are, and so is one that stood narrower.
    const anew = alike && (had === undefined || had.full !== undefined) && "narrow" in widest;
    const spot = { ...fresh, ...(had === undefined ? {} : shapeOf(had)), ...(alike ? { w: full } : {}), ...(anew ? { narrow: widest.narrow } : {}) };
    // One that keeps its size keeps its step with it, where the next may not lie over it.
    return { spot, step: j >= 0 && (i < a || (!alike && gives >= 1)) ? pitch(was.spots, j) : alike ? step : pitch(now.spots, i) };
  });
  const place = next === undefined ? was.uids.indexOf(kept) : under;
  const [before, after] = [cards.slice(0, a).map((c) => c.step), cards.slice(a + 1, last).map((c) => c.step)];

  // Both the row at rest has to have its room, and the one with this card raised in it.
  let from = was.spots[place]!.x;
  const [all, past] = [room.right - room.left, room.right - from];
  const least = last === 0 ? 0 : (gives * (now.spots[last]!.x - now.spots[0]!.x)) / last;
  /** As much of its place as the pointer has passed, and a little. */
  const passed = next === undefined ? 0 : at - from + IN;
  let own = a === last ? cards[a]!.spot.w : !alike ? cards[a]!.step : passed <= pitch(was.spots, place) + IN ? pitch(was.spots, place) : Math.min(full, passed);
  let tail = a === last ? 0 : cards[last]!.spot.w;
  // What is left of the room with this card raised in it, and of its gap to the next one as that goes aside.
  const free = all - wide - (a === last ? 0 : Math.max(0, Math.min(room.tight ?? TIGHT, own - cards[a]!.spot.w)));
  const right = fits(after, Math.min(past - own - tail, free - tail - sum(before)), least);
  const beside = sum(after) * right;
  // One that comes last covers nobody, so it need not be whole; and what the pointer has passed of its own card is all that card needs.
  if (gives < 1 && a !== last) {
    const had = was.spots[was.uids.indexOf(now.uids[last] ?? Number.NaN)];
    if (had === undefined || had.full !== undefined) tail = Math.max(Math.min(tail, least), Math.min(tail, past - own - beside, free - sum(before) - beside));
    if (next !== undefined) own = Math.max(Math.min(own, Math.max(least, passed)), Math.min(own, past - tail - beside));
    cards[last] = { ...cards[last]!, spot: narrower(cards[last]!.spot, Math.floor(tail)) };
  }
  const left = fits(before, Math.min(from - room.left, free - tail - beside), least);
  const [first, width] = [from - sum(before) * left, sum(before) * left + own + beside + tail];
  if (width <= all) from += Math.max(room.left, Math.min(room.right - width, first)) - first;

  const xs = cards.map(() => from);
  for (let i = a - 1; i >= 0; i--) xs[i] = xs[i + 1]! - cards[i]!.step * left;
  for (let i = a + 1; i <= last; i++) xs[i] = xs[i - 1]! + (i === a + 1 ? own : cards[i - 1]!.step * right);
  // One that lies under a last one that stands narrower ends where the row does: of two drawn at once the first was seen past
  // its end, and so was the card pointed at, once the pointer had gone on to its neighbour (2026-12-23).
  const stop = Math.round(xs[last]!) + cards[last]!.spot.w;
  const row = withSight(
    cards.map(({ spot }, i) => {
      const x = Math.round(xs[i]!);
      return { ...(gives < 1 ? narrower(spot, stop - x) : spot), x };
    }),
  );
  // Cards that cannot be covered, and have no room as they were, take the places they have in the row laid anew
  // (a film, 2026-12-23: three drawn covered the names of five).
  const laidAnew = gives >= 1 && (width > all || Math.min(left, right) < 1);
  const loses = gives < 1 && alike && isWhole(was.spots) && isWhole(now.spots) && !isWhole(row);
  const spots = laidAnew ? now.spots : ((loses ? narrowed(was, now, under, a, x, { room, wide }) : null) ?? row);
  return { uids: now.uids, spots, off: (next === undefined ? at : within(at, answers(was.spots, under), answers(spots, a))) - x };
}

/**
 * Where in a place the pointer is taken to be that was at `at` in the place it `had`: as deep in it from either end as it was,
 * or a quarter of the way through, and nowhere else than it is where that is so.
 * Regression (2026-12-23): in the middle of a hand of five one more was drawn, and the pointer was at the very end of its
 * card's new place: a px on, and the next card was up.
 */
function within(at: number, had: Span, has: Span): number {
  const quarter = (has.to - has.from) / 4;
  const [left, right] = [Math.min(quarter, at - had.from), Math.min(quarter, had.to - at)];
  return at < has.from + left ? has.from + Math.max(IN, left) : at > has.to - right ? has.to - Math.max(IN, right) : at;
}

/** What a place says of its card's shape, for one that comes to stand as the others do: as wide as the card is. */
function shapeOf<S extends Strip>(s: S): Partial<S> {
  const { x: _, full: __, ...shape } = s;
  return { ...shape, w: fullOf(s) } as unknown as Partial<S>;
}

/** A place that is no wider than `w`: what of its card stands past that is not seen, and where a place says so it shows no words. */
const narrower = <S extends Strip>(s: S, w: number): S => (w >= s.w ? s : { ...s, w, full: fullOf(s), ...("narrow" in s ? { narrow: true } : {}) });

/**
 * Whole cards about the one under a pointer at rest at `x` (at `under` in `was`, at `at` in `now`), which keeps its place
 * and is raised as large as it is: on each side of it they are as wide as they were, or where others came as its room lets
 * them all be, so none loses its words. The raised card goes along over its place where they need it to. Null where they
 * would be narrower than they are drawn whole, as with the pointer near an end. Regression (a judge's film, 2026-12-24):
 * two were drawn, and in the next frame seven whole cards were nine without a word, though nine have room for theirs.
 */
function narrowed<S extends Strip>(was: Row<S>, now: Row<S>, under: number, at: number, x: number, { room, wide }: Keeps): readonly S[] | null {
  const had = now.uids.map((uid) => was.spots[was.uids.indexOf(uid)]), came = had.includes(undefined);
  // It was the last one that went from under the pointer: nobody moves.
  if (!came && was.uids[under] !== now.uids[at] && under === was.uids.length - 1) return now.spots.map((s, i) => ({ ...s, ...had[i]! }));
  const [least, before, after] = [now.spots[0]!.whole, at, now.spots.length - 1 - at];
  if (least === undefined) return null;
  const gap = before + after === 0 ? 0 : between(now.spots, 0), tight = Math.min(room.tight ?? TIGHT, gap);
  const { x: from, w: place } = was.spots[under]!, up = goAside(was.spots, under, wide, room, x), w = Math.max(place, up.w);
  const [first, last] = [room.left + before * (least + tight), room.right - after * (least + tight) - w];
  const over = overOf({ from, to: from + place }, room, x), raised = Math.max(over.to - w, Math.min(over.from, Math.max(first, Math.min(last, up.x))));
  const widest = (of: readonly (S | undefined)[]): number => Math.max(0, ...of.map((s) => s?.w ?? 0));
  const share = (free: number, side: readonly (S | undefined)[]): number => Math.min(came ? widest(was.spots) : widest(side), Math.floor(free / Math.max(1, side.length) - tight));
  const [left, right] = [share(raised - room.left, had.slice(0, at)), share(room.right - raised - w, had.slice(at + 1))];
  if ((before > 0 && left < least) || (after > 0 && right < least)) return null;
  // At rest they stand as far apart as there is room for.
  const back = Math.min(left + gap, (from - room.left) / Math.max(1, before)), on = Math.min(right + gap, (room.right - from - place) / Math.max(1, after));
  return withSight(now.spots.map((s, i) => (i === at ? { ...s, x: from, w: place } : i < at ? { ...s, x: Math.round(from - (at - i) * back), w: left } : { ...s, x: Math.round(from + place + (i - at) * on) - right, w: right })));
}

/** Whether the cards of a row stand side by side with their words, none covered and none narrower for now. */
const isWhole = <S extends Strip>(row: readonly S[]): boolean => row.every((s, i) => s.full === undefined && inSight(row, i) >= s.w && !("narrow" in s && s.narrow === true));

/** The row with each place saying anew, where the places say so, how much of its card is in sight and that a covered one shows no words (lay.ts). */
function withSight<S extends Strip>(row: readonly S[]): readonly S[] {
  return row.map((s, i) => {
    const seen = inSight(row, i);
    return { ...s, ...("inSight" in s ? { inSight: seen } : {}), ...("narrow" in s && seen < s.w ? { narrow: true } : {}) };
  });
}
