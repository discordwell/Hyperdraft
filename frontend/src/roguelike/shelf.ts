/**
 * The roguelike shelf: one entry per game built with YARD. The front door's
 * Roguelike plate and the /roguelike page read this list, so the next game is
 * one entry here plus its build served under /roguelike/<id>/ (see the
 * Dockerfile's yard-builder stage and src/server/roguelike.py).
 */
export interface Roguelike {
  /** The game's folder under /roguelike/ on the server. */
  id: string;
  title: string;
  /** One line in the shelf's voice: what the game is, not how it is built. */
  line: string;
  /** A picture cut from the game's own art, 16:10, under frontend/public. */
  cover: string;
  /** Where it is played: a page outside this app, so a plain link. */
  href: string;
  /** Where it stands, shown as written, for example "In development: Act 1 being tuned". */
  state: string;
  /** What it needs of the screen, shown before the visitor taps Play (a phone may not do). */
  screen: string;
  /** The localStorage key its client keeps a run under (same origin), so the shelf can offer to continue. */
  saveKey: string;
  /** Whether the text saved under `saveKey` is a run the player can go back to. */
  runInProgress: (saved: string) => boolean;
}

/**
 * A YARD client's save (yard/packages/client/src/shared/session/save.ts): an envelope whose `state.run` is the run,
 * and whose screen is "over" once the run is won or lost. The client still refuses a save from another build when it
 * loads, so this can say "in progress" for a save the game will then call stale.
 */
function yardRunInProgress(saved: string): boolean {
  try {
    const env = JSON.parse(saved) as { state?: { run?: unknown; screen?: { screen?: unknown } } } | null;
    return env?.state?.run != null && env.state.screen?.screen !== 'over';
  } catch {
    return false;
  }
}

export const SHELF: readonly Roguelike[] = [
  {
    id: 'four-dollars',
    title: 'Four Dollars',
    line: 'Harrow, 1931. A laundress pays an ex-cop four dollars to find her missing daughter. A noir detective deckbuilder.',
    cover: '/covers/four-dollars.webp',
    href: '/roguelike/four-dollars/',
    state: 'In development: Act 1 being tuned',
    // The client's MIN_SIZE (yard/packages/client/src/shared/layout/screens.ts): 1024 by 700.
    screen: 'Needs a window 1024 wide: a laptop, a desktop or a tablet held sideways',
    saveKey: 'yard.noir.save',
    runInProgress: yardRunInProgress,
  },
];
