// The browser's side of a turn (app/turn.ts): its picture of the page that goes, laid over the page that comes. Apart from
// what a turn is, for the story that stands before the script (app/early-story.ts), which turns to its first page as the
// script does and brings nothing of the app.

import { notBegun, seenFirst } from "../ui/seen-first.ts";

/** What the browser does for a turn. */
export type TurnWorld = {
  /**
   * Keeps a picture of the page, then runs `change` and lets the picture go: `changed` once `change` has run, `drawn` once
   * the page that comes is on the glass and the picture begins to go, `gone` once it has. Both ends stand on the page's root
   * until `change`, for a sheet that names a piece of the page that goes. `whole` is asked as the page that comes is drawn:
   * the picture stands as it is until what it gives resolves, or goes at once for null. Whatever begins to move on that page
   * meanwhile is held at its first instant with each call of `still`: nobody would see it.
   */
  readonly begin: (change: () => void, ends: { readonly from: string; readonly to: string }, whole: (still: () => void) => Promise<void> | null) => { readonly changed: Promise<unknown>; readonly drawn: Promise<unknown>; readonly gone: Promise<unknown>; end(): void };
  /** Whether nobody sees the page now. */
  readonly hidden: () => boolean;
  /** Draws what `change` brings about before it returns. */
  readonly draw: (change: () => void) => void;
  readonly after: (ms: number, then: () => void) => () => void;
  /** Writes both ends, the time and the last press on the page's root for the game's sheet, in place of those of the page that goes, or takes them off. */
  readonly dress: (turn: { readonly from: string; readonly to: string; readonly ms: number } | null) => void;
};

/**
 * Holds what a turn moves at its first instant until the page that comes is on the glass, then lets it go. Regression (the
 * end of a fight, filmed 2026-12-23): Safari's engine counts the fade from before the page that comes is first drawn, so one
 * whose first frame took 200 ms had nothing left of its 220 and cut. Chrome waits by itself.
 */
async function onTheGlass(ready: Promise<unknown>, whole: (still: () => void) => Promise<void> | null): Promise<void> {
  await ready;
  const moves = new Set(notBegun());
  const still = (): void => {
    for (const a of notBegun()) moves.add(a);
    for (const a of moves) if (a.playState === "running") a.pause();
  };
  const here = whole(still);
  if (here !== null) {
    still();
    // A game's sheet may have nothing of this turn's picture move, and one that nothing moves is gone with the next frame.
    const stands = document.documentElement.animate([{ opacity: 1 }, { opacity: 1 }], { pseudoElement: "::view-transition", duration: 1 });
    stands.pause();
    await here;
    stands.cancel();
  }
  // Both ends may have other names by now, and the sheet other moves for them; those of the first are gone then.
  for (const a of notBegun()) moves.add(a);
  await new Promise<void>((began) => void seenFirst([...moves].filter((a) => a.playState !== "idle"), began));
}

export const after = (ms: number, then: () => void): (() => void) => {
  const at = setTimeout(then, ms);
  return () => clearTimeout(at);
};

/** The browser's own, or null where it has no such thing. `draw`: `TurnWorld.draw`; `pressed`: where the last press was made. */
export function browserTurns(draw: TurnWorld["draw"], pressed: () => { readonly x: number; readonly y: number } | null): TurnWorld | null {
  if (typeof document === "undefined" || typeof document.startViewTransition !== "function") return null;
  const root = document.documentElement;
  return {
    begin: (change, ends, whole) => {
      root.style.removeProperty("view-transition-name");
      root.dataset["goesFrom"] = ends.from;
      root.dataset["goesTo"] = ends.to;
      const t = document.startViewTransition(() => {
        // Only the page that goes is a picture: an element that is one takes no press, and the page that comes would have been too.
        root.style.setProperty("view-transition-name", "none");
        change();
      });
      // One given up for the next, or for a page that is hidden, has still changed the page.
      return { changed: t.updateCallbackDone, drawn: onTheGlass(t.ready, whole).catch(() => {}), gone: t.finished, end: () => t.skipTransition() };
    },
    hidden: () => document.visibilityState === "hidden",
    draw,
    after,
    dress: (turn) => {
      for (const v of ["--turn-ms", "--turn-x", "--turn-y"]) root.style.removeProperty(v);
      if (turn === null) {
        root.style.removeProperty("view-transition-name");
        delete root.dataset["turnFrom"];
        delete root.dataset["turnTo"];
        return;
      }
      // Here and not as the browser has its picture: a page that comes without it, for it took too long, is drawn under no name of the one that goes.
      delete root.dataset["goesFrom"];
      delete root.dataset["goesTo"];
      root.dataset["turnFrom"] = turn.from;
      root.dataset["turnTo"] = turn.to;
      const press = pressed() ?? { x: innerWidth / 2, y: innerHeight / 2 };
      root.style.setProperty("--turn-ms", `${turn.ms}ms`);
      root.style.setProperty("--turn-x", `${press.x}px`);
      root.style.setProperty("--turn-y", `${press.y}px`);
    },
  };
}
