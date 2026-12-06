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
  /**
   * Where it is played: a page outside this app, so a plain link. A YARD build there also publishes
   * `save-format.json`, which the shelf reads to tell a run the game will continue (roguelike/visit.ts).
   */
  href: string;
  /** Where it stands, shown as written, for example "Early access: Act 1, still being tuned". */
  state: string;
  /** What it needs of the screen, shown before the visitor taps Play (a phone may not do). */
  screen: string;
}

export const SHELF: readonly Roguelike[] = [
  {
    id: 'four-dollars',
    title: 'Four Dollars',
    line: 'Harrow, 1931. A laundress pays an ex-cop four dollars to find her missing daughter. A noir detective deckbuilder.',
    cover: '/covers/four-dollars.webp',
    href: '/roguelike/four-dollars/',
    state: 'Early access: Act 1, still being tuned',
    // The client's MIN_SIZE (yard/packages/client/src/shared/layout/screens.ts): 1024 by 700.
    screen: 'Needs a window 1024 wide: a laptop, a desktop or a tablet held sideways',
  },
];
