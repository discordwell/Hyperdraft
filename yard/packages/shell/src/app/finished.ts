// A page one goes back to stands finished (game.ts `ShellState.back`): it does not come a second time. The page is drawn
// anew, and its sheet would play again what it plays as it comes, a won run's page all of its film.

import { useLayoutEffect, useRef } from "react";

/** The sheet's animations that come to an end, of the page itself: not those of the turn to it (app/turn.ts), and none that goes round for ever, as a lamp that flickers. */
export function comes(a: Animation): boolean {
  if (typeof CSSAnimation === "undefined" || !(a instanceof CSSAnimation) || a.effect === null) return false;
  const { target, pseudoElement } = a.effect as KeyframeEffect;
  return target !== null && pseudoElement?.startsWith("::view-transition") !== true && a.effect.getComputedTiming().endTime !== Infinity;
}

const finish = (): void => {
  for (const a of document.getAnimations?.() ?? []) if (comes(a)) a.finish();
};

/**
 * Ends what the sheet plays as a page comes, in the frame the page is drawn, whenever `jump` (game.ts `ShellState.jump`)
 * has changed; and once more a frame later, for what is drawn only when the page has been measured. What the player's own
 * hand moves (`GameClient`'s and ui/hand/undone.ts's) is no animation of a sheet, and plays.
 */
export function useFinished(jump: number): void {
  const was = useRef(jump);
  useLayoutEffect(() => {
    if (was.current === jump) return;
    was.current = jump;
    finish();
    const at = requestAnimationFrame(finish);
    return () => cancelAnimationFrame(at);
  }, [jump]);
}
