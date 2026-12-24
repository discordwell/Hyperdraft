// One page gives way to the next. The page drawn changed with the store in one frame, a cut that jumped and flashed (the
// polish of every game, 2026-12-23). Now the browser keeps a picture of the page that goes and lays it over the page that
// comes, which is live under it from its first frame and takes presses, and the picture goes (the View Transitions API:
// Chrome 111, Safari 18, Firefox 144; a browser without it cuts, as ever).
//
// It gives time, never a look: a plain fade, unless the game dresses it. `GameClient.turn` says how long each turn takes or
// that it is a cut, and the game's own sheet draws it, by the names both ends have on the page's root meanwhile:
//
//   html[data-turn-from="run"][data-turn-to="fight"]::view-transition-old(root) { animation: my-leaf var(--turn-ms) both }
//   html[data-turn-from="run"][data-turn-to="fight"] [data-region="app"] { animation: my-rise var(--turn-ms) both }
//
// the first the picture of the page that goes, the second the live page that comes (which has a transform of its own: move
// it by `translate`, `scale`, `rotate`, `opacity` or `clip-path`), with `--turn-x` and `--turn-y`, where in the window the
// last press was made. A piece that stands on both pages moves from one place to the other instead, given a
// `view-transition-name` of its own on both; it takes no press on its way. These names are there from the change on, so no
// rule for the page that comes bends the one that goes in its picture; while that one has yet to be kept both ends stand there
// as `data-goes-from` and `data-goes-to`, for a sheet that gives a piece of it a name in some turns only.
//
// A page that comes with a picture of its own may ask for a moment to have it whole (`Views.whole`): the page that goes stays.
// A game may have the page that goes stay for as long as something the page that comes is drawn with is not here
// (`GameClient.needs`): it stands on the glass as it did, `data-waits` on the page's root for the game's sheet, and then the turn begins.
//
// Until the browser has its picture the page that goes is the one on the glass, so React goes on reading the store as that
// page had it (`Store.page`), whatever comes meanwhile; keys go nowhere (`Store.turning` "goes"), a press is kept for the page
// that comes where it was meant for it (ui/kept-press.ts), and the page's clock stands, so the page that comes begins at its
// beginning however long it took to draw.

import { flushSync } from "react-dom";
import { letGo } from "../art/coming.ts";
import type { GameClient, GameShape, Speed, Views } from "../game.ts";
import { levelOf } from "../stage/level.ts";
import { speedFactor } from "../stage/timing.ts";
import { lastPress } from "../ui/click.ts";
import { byHand } from "../ui/kept-press.ts";
import { notBegun, seenFirst } from "../ui/seen-first.ts";
import type { Snapshot, Store } from "./store.ts";

/** What stands on the glass: the page, and what lies over it. */
export type Stands = { readonly page: string; readonly over: string | null };

/** What a snapshot of the store draws: its page by its kind, a service by its own name, with the page's part (game.ts `Route`; in the lesson its board, and which try at it), and the topmost of what lies over it. */
export function standing<G extends GameShape>(views: Pick<Views<G>, "route" | "over">, { shell, model }: Pick<Snapshot<G>, "shell" | "model">): Stands {
  const drawer = shell.drawer === null ? null : `drawer:${shell.drawer}`;
  if (shell.screen !== "game") return { page: shell.screen, over: drawer };
  const route = views.route(model, shell);
  const page = route.view === "service" ? `service:${route.service}` : route.view;
  const panel = views.over(model);
  const l = shell.boards ?? null, part = l === null ? route.part : `lesson-${l.at}-${l.wrong}`;
  return { page: part === undefined ? page : `${page}:${part}`, over: drawer ?? (shell.intro ? "intro" : panel !== null ? `over:${panel.name}` : (shell.coached ?? null) !== null ? "lesson" : null) };
}

/** How long a turn takes at Normal, in ms: from one page to another, and where only what lies over a page comes or goes. */
export const TURN_MS = { page: 220, over: 140 } as const;

/** A turn from what stood on the glass to what is to stand there: both ends by name, and its ms at the player's speed; null for a cut. */
export function turnOf(game: Pick<GameClient<GameShape>, "turn">, from: Stands, to: Stands, speed: Speed): { readonly from: string; readonly to: string; readonly ms: number } | null {
  if (game.turn === false || (from.page === to.page && from.over === to.over)) return null;
  // Under what lies over both the page changes alone.
  const [a, b] = from.over === to.over ? [from.page, to.page] : [from.over ?? from.page, to.over ?? to.page];
  const own = game.turn?.(a, b);
  const ms = (own === undefined ? (from.page === to.page ? TURN_MS.over : TURN_MS.page) : (own?.ms ?? 0)) * speedFactor[speed];
  return ms > 0 ? { from: a, to: b, ms } : null;
}

/**
 * The turn to a page one goes back to (game.ts `ShellState.jump`): a short plain fade, which no game's sheet dresses. A door
 * that opens or a train that leaves is what the step did, and the step is taken back. Within a page, as from turn to turn, it is a cut.
 */
export const backTurn = (game: Pick<GameClient<GameShape>, "turn">, from: Stands, to: Stands, speed: Speed): ReturnType<typeof turnOf> => {
  const ms = TURN_MS.over * speedFactor[speed];
  return game.turn === false || from.page === to.page || ms === 0 ? null : { from: "back", to: "back", ms };
};

/** What the browser does for a turn. */
export type TurnWorld = {
  /**
   * Keeps a picture of the page, then runs `change` and lets the picture go: `changed` once `change` has run, `drawn` once
   * the page that comes is on the glass and the picture begins to go, `gone` once it has. Both ends stand on the page's root
   * until `change`, for a sheet that names a piece of the page that goes.
   */
  readonly begin: (change: () => void, ends: { readonly from: string; readonly to: string }) => { readonly changed: Promise<unknown>; readonly drawn: Promise<unknown>; readonly gone: Promise<unknown>; end(): void };
  /** Whether nobody sees the page now. */
  readonly hidden: () => boolean;
  /** Draws what `change` brings about before it returns. */
  readonly draw: (change: () => void) => void;
  readonly after: (ms: number, then: () => void) => () => void;
  /** Writes both ends, the time and the last press on the page's root for the game's sheet, or takes them off. */
  readonly dress: (turn: { readonly from: string; readonly to: string; readonly ms: number } | null) => void;
};

/**
 * Holds what a turn moves at its first instant until the page that comes is on the glass, then lets it go. Regression (the
 * end of a fight, filmed 2026-12-23): Safari's engine counts the fade from before the page that comes is first drawn, so one
 * whose first frame took 200 ms had nothing left of its 220 and cut. Chrome waits by itself.
 */
async function onTheGlass(ready: Promise<unknown>): Promise<void> {
  await ready;
  await new Promise<void>((began) => void seenFirst(notBegun(), began));
}

/** The browser's own, or null where it has no such thing. */
export function browserTurns(): TurnWorld | null {
  if (typeof document === "undefined" || typeof document.startViewTransition !== "function") return null;
  const root = document.documentElement;
  return {
    begin: (change, ends) => {
      root.style.removeProperty("view-transition-name");
      root.dataset["goesFrom"] = ends.from;
      root.dataset["goesTo"] = ends.to;
      const t = document.startViewTransition(() => {
        delete root.dataset["goesFrom"];
        delete root.dataset["goesTo"];
        // Only the page that goes is a picture: an element that is one takes no press, and the page that comes would have been too.
        root.style.setProperty("view-transition-name", "none");
        change();
      });
      // One given up for the next, or for a page that is hidden, has still changed the page.
      return { changed: t.updateCallbackDone, drawn: onTheGlass(t.ready).catch(() => {}), gone: t.finished, end: () => t.skipTransition() };
    },
    hidden: () => document.visibilityState === "hidden",
    draw: (change) => flushSync(change),
    after: (ms, then) => {
      const at = setTimeout(then, ms);
      return () => clearTimeout(at);
    },
    dress: (turn) => {
      for (const v of ["--turn-ms", "--turn-x", "--turn-y"]) root.style.removeProperty(v);
      if (turn === null) {
        root.style.removeProperty("view-transition-name");
        delete root.dataset["turnFrom"];
        delete root.dataset["turnTo"];
        return;
      }
      root.dataset["turnFrom"] = turn.from;
      root.dataset["turnTo"] = turn.to;
      const press = lastPress() ?? { x: innerWidth / 2, y: innerHeight / 2 };
      root.style.setProperty("--turn-ms", `${turn.ms}ms`);
      root.style.setProperty("--turn-x", `${press.x}px`);
      root.style.setProperty("--turn-y", `${press.y}px`);
    },
  };
}

/** The longest the page waits for the browser's picture: a page that draws slower than this cuts. */
export const LATEST_MS = 1000;
/**
 * The longest the page that goes stays for one that is not whole yet (`Views.whole`), and how often that one is asked. With
 * what a press sets off before the page turns (a card's flight, 470 ms) it is the 1.2 s asked for (2026-12-23: "a press
 * must be answered at once", "only the picture's change waits", "it waits at most about 1.2 s, then the map comes as it is").
 */
export const HOLD_MS = 700, ASKS_MS = 30;

/** The page's clock as a turn stands it (stage/clock.ts `BrowserClock`). */
type Standing = { frozen(): boolean; stand(): () => void };

/** On the page's root while the page that goes stands there for what the next one needs. */
export const WAITS = "data-waits";
const markWaits = (on: boolean): void => void (typeof document === "undefined" || document.documentElement.toggleAttribute(WAITS, on));

/**
 * Turns the store's pages (`Store.page`) by what the browser lends; a page with nothing to lend is left as it is. What it
 * gives back makes a change without a turn: the page is the new one as it returns, unless it waits for what it needs.
 */
export function installTurns<G extends GameShape>(store: Store<G>, clock: Standing, lent: TurnWorld | null = browserTurns(), waits: (on: boolean) => void = markWaits): (change: () => void) => void {
  const { needs } = store.game, world = store.game.turn === false ? null : lent;
  if (world === null && needs === undefined) return (change) => change();
  const listeners = new Set<() => void>();
  const followers = new Set<() => void>();
  const tell = () => {
    for (const fn of [...listeners]) fn();
  };
  const seen = () => {
    for (const fn of [...followers]) fn();
  };
  const joins = (who: Set<() => void>) => (fn: () => void) => {
    who.add(fn);
    return () => who.delete(fn);
  };
  const read = () => {
    const snap = store.getSnapshot();
    return { snap, stands: standing(store.game.views, snap) };
  };
  /** What React was last told, and what of it stands on the glass. */
  let shown = read();
  /** Whether the page that goes is still on the glass, and React reads `shown` in place of the store. */
  let goes = false;
  let turns = 0;
  /** The turn whose page is drawn and not yet on the glass, or 0. */
  let unseen = 0;
  /** Whether what changes now is no turn. */
  let cuts = false;

  function turn(how: NonNullable<ReturnType<typeof turnOf>>): void {
    const mine = ++turns;
    goes = true;
    // One made under the last one's picture: the page that goes now stands still for its own.
    if (store.turning !== null) world!.dress(null);
    unseen = mine;
    store.turning = "goes";
    store.turnedBy = byHand(lastPress(), performance.now());
    const go = clock.stand();
    const change = () => {
      if (!goes || mine !== turns) return;
      goes = false;
      store.turning = "comes";
      shown = read();
      // From here on and not before: the sheet moves the page that comes, and would have moved the one that goes out of its picture.
      world!.dress(how);
      world!.draw(tell);
    };
    let begun = false, late = () => {};
    // The page that comes begins as it is seen: its clock, and what is heard of it.
    const began = () => {
      late();
      if (begun) return;
      begun = true;
      if (unseen === mine) unseen = 0;
      go();
      seen();
    };
    const over = () => {
      began();
      if (mine !== turns) return;
      store.turning = null;
      world!.dress(null);
    };
    const begin = () => {
      const t = world!.begin(change, how);
      late = world!.after(LATEST_MS, () => {
        change();
        t.end();
      });
      t.changed.then(late, late);
      t.drawn.then(began, began);
      t.gone.then(over, over);
    };
    const { views } = store.game;
    const whole = () => store.box === null || store.getSnapshot().shell.screen !== "game" || views.whole?.(store.getSnapshot().model, store.box) !== false;
    if (whole()) return begin();
    let asks = () => {};
    const most = world!.after(HOLD_MS, () => {
      asks();
      begin();
    });
    const ask = () => {
      if (!whole()) return void (asks = world!.after(ASKS_MS, ask));
      most();
      begin();
    };
    asks = world!.after(ASKS_MS, ask);
  }

  /** The page that goes stays, alive but for the page's clock, until `here`. */
  function wait(here: Promise<unknown>): void {
    // One made under the last one's picture: that one is over.
    turns++;
    if (store.turning !== null) world?.dress(null);
    goes = store.waits = true;
    store.turning = "goes";
    const go = clock.stand();
    waits(true);
    // What this page and those before it still fetch gives the line to it.
    letGo(true);
    const on = () => {
      goes = store.waits = false;
      store.turning = null;
      waits(false);
      go();
      changed();
    };
    here.then(on, on);
  }

  function changed(): void {
    // What comes while the page that goes is on the glass is drawn with the page that comes.
    if (goes) return;
    const next = read();
    const { settings } = next.snap.shell;
    const other = shown.stands.page !== next.stands.page || shown.stands.over !== next.stands.over;
    const jumps = (shown.snap.shell.jump ?? 0) !== (next.snap.shell.jump ?? 0);
    // What lies over a page is something to read meanwhile.
    const here = !other || next.stands.over !== null || listeners.size === 0 || clock.frozen() ? null : (needs?.(next.stands.page, next.snap.obs) ?? null);
    if (here !== null) return wait(here);
    const how = world === null || listeners.size === 0 || clock.frozen() || world.hidden() || levelOf(settings.motion) === "off" ? null : jumps ? backTurn(store.game as unknown as GameClient<GameShape>, shown.stands, next.stands, settings.speed) : cuts ? null : turnOf(store.game as unknown as GameClient<GameShape>, shown.stands, next.stands, settings.speed);
    if (how !== null) return turn(how);
    shown = next;
    tell();
    if (unseen === 0) seen();
  }
  store.subscribe(changed);
  store.page = { subscribe: joins(listeners), getSnapshot: () => (goes ? shown.snap : store.getSnapshot()), follow: joins(followers) };
  const atOnce = (change: () => void): void => {
    cuts = true;
    try {
      change();
    } finally {
      cuts = false;
    }
  };
  // Going back is no turn of the game's, from its first change on: a replay that still runs ends first, which tells of the
  // page gone back to before it is drawn (Regression, 2026-12-24: UNDO just after the map had come turned it away as if he
  // went on from it). The page gone back to comes by `backTurn` alone.
  const undo = store.undo.bind(store);
  store.undo = () => {
    let went = false;
    atOnce(() => (went = undo()));
    return went;
  };
  return atOnce;
}
