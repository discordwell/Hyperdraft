// "A movement's clock and its sound begin with the first frame that is really drawn, not at the call." (Asked for so,
// 2026-12-23, for every game.) A browser may take a few hundred ms over the first frame of something large: a movement timed
// from the call has gone most of its way by then, and what is heard of it is heard over a picture that stands.

/** What of the page's movements has been asked for and has not begun. What goes round for ever is no part of any. */
export const notBegun = (): readonly Animation[] =>
  document.getAnimations().filter((a) => a.startTime === null && a.playState === "running" && a.effect?.getComputedTiming().iterations !== Infinity);

/**
 * Holds `moves` at their first instant until the page has been seen so, then lets them go together, and says `began` as they
 * do: what is heard of them begins there, and whatever keeps time with them. What it gives back leaves `began` unsaid.
 */
export function seenFirst(moves: readonly Animation[], began: () => void, frame: (then: () => void) => void = (then) => void requestAnimationFrame(then)): () => void {
  for (const a of moves) a.pause();
  let on = true;
  const go = (): void => {
    // One whose rule has gone meanwhile is cancelled: playing it would start it anew.
    const left = moves.filter((a) => a.playState !== "idle");
    for (const a of left) a.play();
    void Promise.allSettled(left.map((a) => a.ready)).then(() => on && began());
  };
  // It is drawn in the first frame, and seen as the second begins.
  frame(() => frame(go));
  return () => {
    on = false;
  };
}
