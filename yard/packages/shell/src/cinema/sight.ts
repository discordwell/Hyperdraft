// Where a figure looks (2026-12-23, as asked: the title's figure looked past the pointer, and the fight's took no notice of
// it). The page tells where the pointer is, this keeps a figure's look a little behind it, and the figure turns its own
// eyes, head and hand (scene.tsx `Cast.sees`). Nothing here draws, and a page held still or with motion off asks nothing.

/** What a figure sees: a point from its own middle, across and up, in its own heights. */
export type Sight = {
  readonly x: number;
  readonly y: number;
  /** How far it has turned to it: 0 looks as it was built to, 1 at the point. */
  readonly here: number;
  /** How far its hand is out at it, 0 to 1. */
  readonly points: number;
};
export const NOTHING: Sight = { x: 0, y: 0, here: 0, points: 0 };

/**
 * How far behind the pointer a look is, how long it takes to turn to it and away (2026-12-23, as asked: "within 150 ms"),
 * and a hand to go out and back, in ms.
 */
export const SIGHT = { behind: 150, turns: 150, hand: 250 } as const;

const toward = (was: number, to: number, by: number): number => (to > was ? Math.min(to, was + by) : Math.max(to, was - by));

/** The look `ms` later: after `to`, or away from anything where that is null. */
export function follow(was: Sight, to: { readonly x: number; readonly y: number; readonly points?: boolean } | null, ms: number): Sight {
  const here = toward(was.here, to === null ? 0 : 1, ms / SIGHT.turns), points = toward(was.points, to?.points === true ? 1 : 0, ms / SIGHT.hand);
  if (to === null) return here === 0 ? NOTHING : { ...was, here, points };
  // One that looked at nothing turns to where the pointer is, not to where it was once.
  const by = was.here === 0 ? 1 : 1 - Math.exp(-ms / SIGHT.behind);
  return { x: was.x + (to.x - was.x) * by, y: was.y + (to.y - was.y) * by, here, points };
}

/** A pointer that rests this long is looked at no more, and a tap is looked at for so long, in ms. */
const RESTS = 8000, TAPPED = 2000;

/** The pointer on the page, in the window's px: a mouse where it is, a finger where it last tapped. */
export type Pointer = {
  /** Where it is now, and the element it is over; null for none. */
  now(): { readonly x: number; readonly y: number; readonly over: Element | null } | null;
  stop(): void;
};

/** Watches it. `onPress`: each press as it goes down, with what it is on. */
export function watchPointer(onPress?: (x: number, y: number, on: Element) => void): Pointer {
  let at: { x: number; y: number; over: Element | null; until: number } | null = null;
  const element = (e: Event): Element | null => (e.target instanceof Element ? e.target : null);
  const onMove = (e: PointerEvent): void => {
    if (e.pointerType === "mouse") at = { x: e.clientX, y: e.clientY, over: element(e), until: performance.now() + RESTS };
  };
  const onDown = (e: PointerEvent): void => {
    const on = element(e);
    if (e.pointerType !== "mouse") at = { x: e.clientX, y: e.clientY, over: null, until: performance.now() + TAPPED };
    if (e.button === 0 && on !== null) onPress?.(e.clientX, e.clientY, on);
  };
  const onOut = (e: PointerEvent): void => {
    if (e.pointerType === "mouse" && e.relatedTarget === null) at = null;
  };
  const quiet = { capture: true, passive: true } as const;
  window.addEventListener("pointermove", onMove, quiet);
  window.addEventListener("pointerover", onMove, quiet);
  window.addEventListener("pointerdown", onDown, quiet);
  window.addEventListener("pointerout", onOut, quiet);
  return {
    now: () => (at === null || performance.now() > at.until ? null : { ...at, over: at.over?.isConnected === true ? at.over : null }),
    stop: () => {
      window.removeEventListener("pointermove", onMove, quiet);
      window.removeEventListener("pointerover", onMove, quiet);
      window.removeEventListener("pointerdown", onDown, quiet);
      window.removeEventListener("pointerout", onOut, quiet);
    },
  };
}
