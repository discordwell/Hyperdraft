// The title's figure looks into the lens (2026-12-23, as asked: at the camera, never after the pointer). It goes about its
// own business until the pointer first moves, sees that somebody is there and looks straight at him, and does so again now
// and then, by a clock of its own. The page tells what was done, this says how far it has turned, and the figure turns its
// own head, eyes and hand (scene.tsx `Cast.sees`). A page held still or with motion off asks nothing.

/** What a figure sees. */
export type Sight = {
  /** How far it has turned to the lens: 0 looks as it was built to, 1 straight into it. */
  readonly lens: number;
  /** How far it is at its own business, 0 to 1: it looks away from whoever sits there. */
  readonly away: number;
  /** How far its hand is out, 0 to 1, at a point from its own middle, across and up, in its own heights. */
  readonly points: number;
  readonly x: number;
  readonly y: number;
};
export const NOTHING: Sight = { lens: 0, away: 0, points: 0, x: 0, y: 0 };

/**
 * In ms: how long it takes to turn to the lens, how long it holds that, how long it takes to turn back, and a hand to go
 * out. The looks after the first each start somewhere in the first `within` of their own `every`, so two are never less
 * than `every - within` apart. It stands as it was built for `opens` before it goes about its own business.
 */
export const LENS = { opens: 700, turns: 260, holds: 1200, back: 450, hand: 250, every: 13_000, within: 4000 } as const;

const ease = (u: number): number => { const v = Math.min(1, Math.max(0, u)); return v * v * (3 - 2 * v); };
/** From 0 to 1, by nothing but `k`. */
const chance = (k: number): number => { const v = Math.sin(k * 12.9898) * 43758.5453; return v - Math.floor(v); };

/** How far it is at its own business, `open` ms after the page opened, while it looks at nobody. */
export const ownBusiness = (open: number): number => ease((open - LENS.opens) / LENS.back);

/** How far it has turned to the lens, `since` it saw somebody, in ms; 0 while it has seen nobody. */
export function intoLens(since: number | null): number {
  if (since === null || since < 0) return 0;
  const k = Math.floor(since / LENS.every), at = since - k * LENS.every - (k === 0 ? 0 : LENS.within * chance(k));
  return ease(at / LENS.turns) * (1 - ease((at - LENS.turns - LENS.holds) / LENS.back));
}

/** Tells the first time a pointer is moved or a finger is put down on the page, and each press as it goes down, with what it is on. */
export function watchSomebody(told: { readonly comes: () => void; readonly press: (x: number, y: number, on: Element) => void }): () => void {
  // A page drawn under a pointer at rest is told of it too, so one is moved only once it was somewhere else.
  let first: { readonly x: number; readonly y: number } | null = null, here = false;
  const comes = (): void => { if (!here) { here = true; told.comes(); } };
  const onMove = (e: PointerEvent): void => {
    if (first === null) first = { x: e.clientX, y: e.clientY };
    else if (e.clientX !== first.x || e.clientY !== first.y) comes();
  };
  const onDown = (e: PointerEvent): void => {
    comes();
    if (e.button === 0 && e.target instanceof Element) told.press(e.clientX, e.clientY, e.target);
  };
  const quiet = { capture: true, passive: true } as const;
  window.addEventListener("pointermove", onMove, quiet);
  window.addEventListener("pointerdown", onDown, quiet);
  return () => {
    window.removeEventListener("pointermove", onMove, quiet);
    window.removeEventListener("pointerdown", onDown, quiet);
  };
}
