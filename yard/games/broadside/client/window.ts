// The window the game's page runs in, as the shell's side knows it (play.tsx opens it, menu.tsx asks it for its pages).

import type { Settings } from "../../../packages/shell/src/game.ts";
import { textFactor } from "../../../packages/shell/src/theme/text.ts";
import type { Run } from "../play/run/road.mjs";

/** What a player sets for the page: how loud she is and how loud the room round her, 0 to 1, whether a turn plays quicker, and how large the words stand, 1 at Normal. */
export type Tuned = { readonly ship: number; readonly room: number; readonly quick: boolean; readonly text: number };
/** The shell keeps it, under its own names. */
export const tunedOf = ({ effects, music, speed, text }: Settings): Tuned => ({ ship: effects, room: music, quick: speed !== "normal", text: textFactor(text) });

/** What the page may ask of whoever holds the run (play/grid/board/road.js, `table.host`). */
export type Host = {
  /** The run as it is held now. */
  run(): Run;
  /** One key played, once: the run after it, or null where it was refused. */
  step(key: string): Run | null;
  /** One press of Undo. What stands then is what `run` gives: an order less, or another turn, another fight, another stop. */
  undo(): boolean;
  /** What that would take back now, by its name (engine.ts, `name`), or null where there is nothing. The page has no list of its own that says no before this does. */
  takes(): string | null;
  /** The next run, as hard as this one. */
  again(): void;
  menu(): void;
  /** The wiki, over the page: the sign in the corner opens it (play/grid/board/corner.js). */
  wiki(): void;
  /** Whether sound is on; and the page's own key for it. */
  loud(): boolean;
  sound(on: boolean): void;
  tuned(): Tuned;
  /** The run that waits behind Continue while the title stands, or null. */
  saved(): Run | null;
  /** Whether the title stands: no run is open. */
  front(): boolean;
  /** Whether one boss was opened by itself (engine.ts, `starts`): no run of the player's, and nothing of it is kept. */
  trial(): boolean;
  /** Whether it is the tutorial that was opened from the title, and no run lies under it. */
  tutorial(): boolean;
  /** The tutorial is over, or was left: back to the title. */
  taught(): void;
  /** What a press can do with this run now that it is over: keep it in this browser, open its page once it is kept, or save it as a file where the browser has no room (`full`) or stores nothing (`shut`). Null for a run that goes on, and for one that is none of the player's. */
  kept(): "keep" | "open" | "full" | "shut" | null;
  /** That, done. (The owner, 2026-12-24: "we should store run histories locally but only on demand".) */
  keeps(): void;
  /** The first page is drawn, and the picture of it may go. */
  stands(): void;
};

type At = readonly [x: number, y: number];
/** What a hand does next: a press, or a drag. */
type Hand = { readonly press: At } | { readonly drag: readonly [from: At, to: At] };
/** What the shell asks of the page. `goesOn`: from the first page into the run; it is there once the first page is drawn. */
export type Table = { readonly road: { back(): boolean; /** the run was taken back from outside the page: it is there at once */ shows(): void } | null; /** a picture of its own by the shell's name for it: `card/<id>`, a part's too, or `enemy/<kind>` */ pic?(key: string): string | null; hand(key: string): Promise<Hand | null>; hear(on: boolean): void; tune(is: Tuned): void; pressed(): void; /** a press beside the page that met no button: she may be heard from now on */ wakes(): void; /** the pointer has come onto a button beside the page */ pointed(): void; how(): void; lesson: (() => void) | null; goesOn?: () => void };
/** steel: the address of the script that makes its sound beside it (play/grid/her/steel.worker.js). */
export type PageWindow = Window & { host?: Host & { readonly steel: string }; table?: Table };

let page: PageWindow | null = null;
export const setPage = (win: PageWindow | null): void => void (page = win);
/** The page as it stands, for the drawer that opens over it; null before it has come. */
export const pageNow = (): Table | null => (typeof page?.table?.hear === "function" ? page.table : null); // until its script has run, `table` is the place in the page that is called so (23 December: a press on the title in that moment broke)

/**
 * What a hand does next for `key`, in the pixels of the shell's page: its `HandHook` (packages/shell/src/game.ts). The page
 * in the window knows the place in its own (play/grid/board/reach.js), and says it when all has come to rest.
 */
export async function handAt(key: string): Promise<Hand | null> {
  for (let i = 0; i < 400 && typeof pageNow()?.hand !== "function"; i++) await new Promise((go) => setTimeout(go, 50));
  const does = (await pageNow()?.hand(key)) ?? null;
  const frame = page?.frameElement?.getBoundingClientRect();
  if (does === null || page === null || frame === undefined) return null;
  const { innerWidth, innerHeight } = page;
  const out = ([x, y]: At): At => [frame.x + (x * frame.width) / innerWidth, frame.y + (y * frame.height) / innerHeight];
  return "press" in does ? { press: out(does.press) } : { drag: [out(does.drag[0]), out(does.drag[1])] };
}

export const MENU = "menu";
