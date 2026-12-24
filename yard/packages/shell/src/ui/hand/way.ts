// The arithmetic of a hand's moves (moves.ts): from where a card was seen to where it stands. How far the cards beside a
// raised one go aside for it is row.ts's. Nothing here reads a page.

/** How long each move takes at Normal, in ms. */
export type HandMoves = {
  /** The cards that stay, to their new places. */
  readonly glide: number;
  /** A card to its larger size, and the ones beside it out of its way. */
  readonly grows: number;
  /** The same card back, and the ones beside it with it. */
  readonly back: number;
  /** The new face of a card that stays, over its old one, where it loses its words as the row closes up, or has them again (NarrowFace.tsx). */
  readonly turns: number;
  /**
   * How much of the way the cards beside a large one go of what they must to show as much of themselves as before (row.ts
   * `standAside`): 1 is all of it, 0 none, for a hand that moves them by itself. The shared hand does (Hand.tsx).
   */
  readonly way: number;
  /** A card played, to where it acts (stage/fx/fx.ts). */
  readonly plays: number;
  /** Where one waits whose blow or act comes later than it would be there: before whom it is aimed at, or raised in the hand, which it leaves in time to be there with it. */
  readonly waits: "there" | "hand";
  /** Where one that strikes is as its blow lands: on whom it strikes, where it lies until the number is read, or short of him, off to its pile with the blow, so that nothing of him or of the blow is under it. */
  readonly strikes: "on" | "short";
  /** A card an undo brings back to the hand, from where it lay on the page or out of the pile it had gone to (undone.ts). 0: it is back at once, unheard. */
  readonly undone: number;
};
export const HAND_MOVES: HandMoves = { glide: 180, grows: 100, back: 80, turns: 120, way: 1, plays: 140, waits: "there", strikes: "on", undone: 170 };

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
