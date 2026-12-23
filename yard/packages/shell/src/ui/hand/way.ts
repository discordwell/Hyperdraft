// The arithmetic of a hand's moves (moves.ts): from where a card was seen to where it stands, and how far the cards beside
// one shown large make way for it. Nothing here reads a page.

/** How long each move takes at Normal, in ms, and the most a card beside a large one makes way, in its own widths. */
export type HandMoves = {
  /** The cards that stay, to their new places. */
  readonly glide: number;
  /** A card to its larger size, and the ones beside it out of its way. */
  readonly grows: number;
  /** The same card back, and the ones beside it with it. */
  readonly back: number;
  readonly way: number;
  /** A card played, to where it acts (stage/fx/fx.ts). */
  readonly plays: number;
  /** A card an undo brings back to the hand, from where it lay on the page or out of the pile it had gone to (undone.ts). 0: it is back at once, unheard. */
  readonly undone: number;
};
export const HAND_MOVES: HandMoves = { glide: 180, grows: 100, back: 80, way: 0.4, plays: 140, undone: 170 };

/** How long the hands of a turn taken back whole take, in ms at Normal (`Store.turnBack`): the one it leaves and the one it brings. */
export const TURN_BACK_MS = 400;
/** When each card of the two sets out within `ms`, and how long it flies: the first hand is off as the second comes in, which is there by the end. */
export function turnedBack(ms: number, leave: number, come: number): { readonly leave: readonly number[]; readonly come: readonly number[]; readonly flies: number } {
  const spread = (n: number, from: number, over: number): readonly number[] => Array.from({ length: n }, (_, i) => ms * (from + (n < 2 ? 0 : (over * i) / (n - 1))));
  return { leave: spread(leave, 0, 0.15), come: spread(come, 0.3, 0.275), flies: ms * 0.425 };
}

/** Where a card is seen in its hand, in the hand's own px: its middle, how far it is scaled and turned (rad) there, and the size it is laid out at. */
export type Pose = {
  readonly x: number;
  readonly y: number;
  readonly scale: number;
  readonly turn: number;
  readonly w: number;
  readonly h: number;
  /** From the point it turns and scales about to its middle, as it is seen. */
  readonly arm: { readonly x: number; readonly y: number };
};

/** What a card is moved by to be seen where it was: a way, a scale and a turn on top of its own, about its own point. */
export type Shift = { readonly x: number; readonly y: number; readonly scale: number; readonly turn: number };

/** The shift that shows a card that stands at `now` where it was seen, at `was`. */
export function shiftTo(was: Pose, now: Pose): Shift {
  // By its area, so a card laid out in another shape keeps its print.
  const area = (p: Pose): number => Math.sqrt(p.w * p.h) * p.scale;
  const scale = area(now) === 0 ? 1 : area(was) / area(now);
  const turn = was.turn - now.turn;
  // Scaled and turned about its own point its middle moves too: that much is given back.
  const [c, s] = [Math.cos(turn) * scale, Math.sin(turn) * scale];
  return { x: was.x - now.x + now.arm.x - (c * now.arm.x - s * now.arm.y), y: was.y - now.y + now.arm.y - (s * now.arm.x + c * now.arm.y), scale, turn };
}

/** Whether a shift is enough to see: less than this is the page's rounding. */
export const isSeen = (s: Shift): boolean => Math.hypot(s.x, s.y) >= 2 || Math.abs(s.scale - 1) >= 0.02 || Math.abs(s.turn) >= 0.01;

/** Where a card's sides stand across the hand. */
export type Span = { readonly left: number; readonly right: number };

/** Each card after the one beside the large one gives this much of what the one before it gives. */
const LESS = 0.35;
/** The least of its strip in sight that a card keeps while the cards make way. */
const KEEPS = 0.5;

/**
 * How far each card of a row stands aside, in px (left is less than 0), while the one at `at` is shown as wide as `large`:
 * the one beside it as far as it is covered, up to `most` of its own width, and each after it less, none past the row's
 * end (`room`) nor over more than half of the strip a neighbour shows.
 */
export function makeWay(cards: readonly Span[], at: number, large: Span, room: Span, most: number): readonly number[] {
  const out = cards.map(() => 0);
  /** One side, from the card beside the large one outward; `edge` reads a card's side as if the row ran right. */
  const side = (order: readonly number[], covered: number, spare: number, near: (i: number) => number, way: 1 | -1): void => {
    // From the end inward: what a card can give is what the ones after it give, and half of the strip between.
    const can: number[] = [];
    for (let n = order.length - 1, left = Math.max(0, spare); n >= 0; n--) {
      can[n] = left;
      if (n > 0) left += KEEPS * Math.abs(near(order[n]!) - near(order[n - 1]!));
    }
    let gives = 0;
    order.forEach((i, n) => {
      const width = cards[i]!.right - cards[i]!.left;
      const wants = n === 0 ? Math.min(covered, most * width) : Math.max(gives * LESS, gives - KEEPS * Math.abs(near(i) - near(order[n - 1]!)));
      gives = Math.max(0, Math.min(wants, can[n]!));
      out[i] = gives < 2 ? 0 : way * gives;
    });
  };
  const own = cards[at];
  if (own === undefined) return out;
  const after = cards.map((_, i) => i).slice(at + 1);
  const before = cards.map((_, i) => i).slice(0, at).reverse();
  if (after.length > 0) side(after, large.right - cards[after[0]!]!.left, room.right - cards[after.at(-1)!]!.right, (i) => cards[i]!.left, 1);
  // The large one's own card lies over the end of the one before it already.
  if (before.length > 0) side(before, Math.min(own.left, cards[before[0]!]!.right) - large.left, cards[before.at(-1)!]!.left - room.left, (i) => cards[i]!.left, -1);
  return out;
}
