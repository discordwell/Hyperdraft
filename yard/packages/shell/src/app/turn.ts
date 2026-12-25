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
// A page that comes is whole (the Mac, 2026-12-24, for a line of 130 KB a second: "Nothing is shown half"). Drawn under the
// picture of the page that goes, it fetches what it is drawn with, and that picture stands until all of it is here, for five
// seconds after the press at most (whole.ts). What a page needs and does not show the shell, a game names (`GameClient.needs`):
// for that the page that goes stays itself, for as long at most, and then the turn begins. So it does for a fight whose stage
// is on its way, however long that takes, since without it nothing stands there (`needsStage`), and the control he pressed
// fills meanwhile (ui/press-fill.ts): a picture could not show it. `data-waits` is on the page's root for the game's sheet, and
// no press does anything. A page that makes a picture of its own may ask for a moment too (`Views.whole`).
//
// The page that stood before the script (early.ts) is no picture. It stays itself, over the page he asked for on it, which is
// drawn under it, until that one is whole, and gives way to it then as any page does (`AtOnce.first`). It is the longest of
// these waits, and the control he pressed fills meanwhile (ui/press-fill.ts); a browser without the pictures has it too.
//
// Until the browser has its picture the page that goes is the one on the glass, so React goes on reading the store as that
// page had it (`Store.page`), whatever comes meanwhile; keys go nowhere (`Store.turning` "goes"), a press is kept for the page
// that comes where it was meant for it, until that page stands on the glass (ui/kept-press.ts), and the page's clock stands, so the page that comes begins at its
// beginning however long it took to draw.

import { flushSync } from "react-dom";
import { letGo } from "../art/coming.ts";
import { filesOf } from "../art/resolve.ts";
import type { GameClient, GameShape, Speed, Views } from "../game.ts";
import { introScreens, pageName } from "../game.ts";
import { ATTR } from "../page.ts";
import { levelOf } from "../stage/level.ts";
import { speedFactor } from "../stage/timing.ts";
import { lastPress } from "../ui/click.ts";
import { byHand } from "../ui/kept-press.ts";
import type { Filling } from "../ui/press-fill.ts";
import { fillPress, shareHere } from "../ui/press-fill.ts";
import { DOWN } from "../ui/pressed.ts";
import { notBegun, seenFirst } from "../ui/seen-first.ts";
import { boxNow } from "./box.ts";
import type { Over } from "./early.ts";
import type { Snapshot, Store } from "./store.ts";
import type { Lacks, Looks, Needed } from "./whole.ts";
import { LACKS_NOTHING, LONGEST_MS, LOOKS, fetchNeeded, needed, untilWhole } from "./whole.ts";

/** What stands on the glass: the page, and what lies over it. */
export type Stands = { readonly page: string; readonly over: string | null };

/** What a snapshot of the store draws: its page by its kind, a service by its own name, with the page's part (game.ts `Route`; in the lesson its board, and which try at it), and the topmost of what lies over it. */
export function standing<G extends GameShape>(views: Pick<Views<G>, "route" | "over">, { shell, model }: Pick<Snapshot<G>, "shell" | "model">): Stands {
  const drawer = shell.drawer === null ? null : `drawer:${shell.drawer}`;
  if (shell.screen !== "game") return { page: shell.screen, over: drawer };
  const route = views.route(model, shell);
  const panel = views.over(model);
  const l = shell.boards ?? null;
  return { page: pageName(l === null ? route : { ...route, part: `lesson-${l.at}-${l.wrong}` }), over: drawer ?? (shell.intro ? "intro" : panel !== null ? `over:${panel.name}` : (shell.coached ?? null) !== null ? "lesson" : null) };
}

/** Whether a page has nothing to stand there with before its stage is here: a fight, with no story and no panel over it to read meanwhile. */
export function needsStage<G extends GameShape>(store: Pick<Store<G>, "introduced"> & { readonly game: { readonly views: Pick<Views<G>, "route" | "over"> } }, { shell, model }: Pick<Snapshot<G>, "shell" | "model">): boolean {
  const { views } = store.game;
  return shell.screen === "game" && views.route(model, shell).view === "fight" && !(shell.intro && store.introduced !== null) && views.over(model) === null;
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

/** One page after another: both ends by name, and how long the turn takes, ms. */
export type Way = { readonly from: string; readonly to: string; readonly ms: number };

/** A cut the picture of the page that goes stands before until the next page is whole: no game's sheet has a rule for it. */
const CUT: Way = { from: "cut", to: "cut", ms: 0 };

/**
 * Whether a page he has not seen comes with this, which is to come whole. Not a drawer, which opens at once and is there to
 * be read, nor the lesson's words, nor the page that was under what closes; but for the introduction, under which he saw none.
 */
export function isNew(from: Stands, to: Stands): boolean {
  if (to.over !== null && (to.over.startsWith("drawer:") || to.over === "lesson")) return false;
  return from.page !== to.page || (from.over === "intro" && to.over === null) || (to.over !== null && to.over !== from.over);
}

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
  /** Writes both ends, the time and the last press on the page's root for the game's sheet, or takes them off. */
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

const after = (ms: number, then: () => void): (() => void) => {
  const at = setTimeout(then, ms);
  return () => clearTimeout(at);
};

/** The browser's own, or null where it has no such thing. */
export function browserTurns(): TurnWorld | null {
  if (typeof document === "undefined" || typeof document.startViewTransition !== "function") return null;
  const root = document.documentElement;
  return {
    begin: (change, ends, whole) => {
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
      return { changed: t.updateCallbackDone, drawn: onTheGlass(t.ready, whole).catch(() => {}), gone: t.finished, end: () => t.skipTransition() };
    },
    hidden: () => document.visibilityState === "hidden",
    draw: (change) => flushSync(change),
    after,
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
/** What a stage weighs, KB, as far as its filling goes: 250 to 470 in the games there are. */
const STAGE_KB = 350;
/** What has a card in it is no button: pale it would look like one that cannot be played. */
const CARD = `[${ATTR.card}]`;

/** The control he pressed on the page that stands, for its filling; none that is a good part of the page itself. */
export function pressedNow(): HTMLElement | null {
  const it = document.querySelector(`[data-region="app"] [${DOWN}]`);
  if (!(it instanceof HTMLElement) || it.matches(CARD) || it.querySelector(CARD) !== null) return null;
  const { width, height } = it.getBoundingClientRect();
  return width * height > (innerWidth * innerHeight) / 4 ? null : it;
}

/** Marks the page's root while the page waits. `done`: how much of what it waits for is here, 0 to 1, where the page that goes is alive to show it at the control he pressed. */
export type Marks = (waits: boolean, done?: () => number) => void;
function markWaits(): Marks {
  let filling: Filling | null = null;
  return (on, done) => {
    if (typeof document === "undefined") return;
    document.documentElement.toggleAttribute(WAITS, on);
    // Whole again before the browser takes its picture of the page.
    filling?.ends();
    const it = on && done !== undefined ? pressedNow() : null;
    filling = it === null ? null : fillPress(() => (it.isConnected ? it : null), done!);
  };
}

/** Makes a change without a turn: the page is the new one as it returns, unless it waits for what it needs. */
export type AtOnce = ((change: () => void) => void) & {
  /**
   * The page that stood before the script (`over`) gives way to the one `draw` brings. That one is drawn as this returns, under
   * the other, which stands and hears what it lacks until it is whole.
   */
  readonly first: (draw: () => void, over: Over) => void;
};

/** Turns the store's pages (`Store.page`) by what the browser lends; with nothing lent each page still waits for what it needs. */
export function installTurns<G extends GameShape>(store: Store<G>, clock: Standing, lent: TurnWorld | null = browserTurns(), waits: Marks = markWaits(), looks: Looks = LOOKS): AtOnce {
  const { needs } = store.game, game = store.game as unknown as GameClient<GameShape>;
  const world = game.turn === false ? null : lent;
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
  type Drawn = ReturnType<typeof read>;
  /** What React was last told, and what of it stands on the glass. */
  let shown = read();
  /** Whether the page that goes is still on the glass, and React reads `shown` in place of the store. */
  let goes = false;
  let turns = 0;
  /** The turn whose page is drawn and not yet on the glass, or 0. */
  let unseen = 0;
  /** The turn whose picture stands until the page under it is whole, or 0: what changes there meanwhile is drawn under it, and is no turn. */
  let under = 0;
  /** Whether what changes now is no turn. */
  let cuts = false;
  /** When the page that comes was to come, where the one before it stands for what the game says it needs; and the page that came without all of that. */
  let since: number | null = null;
  let without: string | null = null;

  /** The page stands still for what the next one lacks, and takes no press. */
  const stand = (on: boolean, done?: () => number): void => {
    store.waits = on;
    waits(on, done);
  };
  const free = (): void => {
    under = 0;
    if (!goes) stand(false);
  };

  /** What the page drawn now still lacks, where he has not seen it: he comes from `from`. */
  function lacksFrom(from: Stands): () => Lacks {
    const lacks = looks.lacks(store, looks.slow());
    return () => (goes || store.passing ? { files: ["the page itself"], made: false } : isNew(from, shown.stands) ? lacks() : LACKS_NOTHING);
  }

  /** The page gives way by the browser's picture of it, and `draw` draws the next one under that. `ends`: what the page that goes is called while its picture is taken. */
  function turn(how: Way, draw: () => void = () => world!.draw(tell), ends = how): void {
    const mine = ++turns, from = shown.stands, until = (since ?? looks.now()) + LONGEST_MS;
    since = null;
    goes = true;
    // One made under the last one's picture: the page that goes now stands still for its own.
    if (store.turning !== null) world!.dress(null);
    unseen = mine;
    store.turning = "goes";
    store.turnedBy = byHand(lastPress(), performance.now());
    const go = clock.stand();
    /** What was drawn as the picture was taken, by which the turn is dressed. */
    let to = from;
    const change = () => {
      if (!goes || mine !== turns) return;
      goes = false;
      store.turning = "comes";
      shown = read();
      without = null;
      to = shown.stands;
      // From here on and not before: the sheet moves the page that comes, and would have moved the one that goes out of its picture.
      world!.dress(how);
      draw();
    };
    /** The page that comes is whole, or has had its time: what stands there by now may be another than was drawn first. */
    const whole = () => {
      if (under !== mine) return;
      free();
      if (to.page !== shown.stands.page || to.over !== shown.stands.over) world!.dress(turnOf(game, from, shown.stands, shown.snap.shell.settings.speed) ?? CUT);
    };
    const holds = (still: () => void): Promise<void> | null => {
      if (mine !== turns || unseen !== mine) return null;
      // What the game says that page needs has a limit of its own (`wait`).
      const here = untilWhole(lacksFrom(from), { ...looks, until: () => (goes ? Infinity : until), told: still });
      if (here === null) return void whole(), null;
      under = mine;
      stand(true);
      return here.then(whole);
    };
    let begun = false, late = () => {};
    // The page that comes begins as it is seen: its clock, and what is heard of it.
    const began = () => {
      late();
      if (begun) return;
      begun = true;
      // The browser gave its picture up.
      if (under === mine) free();
      if (unseen === mine) {
        unseen = 0;
        if (store.turning === "comes") store.turning = "came";
      }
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
      const t = world!.begin(change, ends, holds);
      late = world!.after(LATEST_MS, () => {
        change();
        t.end();
      });
      t.changed.then(late, late);
      t.drawn.then(began, began);
      t.gone.then(over, over);
    };
    const { views } = store.game;
    const ready = () => store.box === null || store.getSnapshot().shell.screen !== "game" || views.whole?.(store.getSnapshot().model, store.box) !== false;
    if (ready()) return begin();
    let asks = () => {};
    const most = world!.after(HOLD_MS, () => {
      asks();
      begin();
    });
    const ask = () => {
      if (!ready()) return void (asks = world!.after(ASKS_MS, ask));
      most();
      begin();
    };
    asks = world!.after(ASKS_MS, ask);
  }

  /** What a game's page is asked for by: what lies over it, or its own name, and of the story the screen it is on. */
  const nameOf = ({ snap, stands }: Drawn): string => (stands.over === "intro" ? `intro ${snap.shell.introAt}` : (stands.over ?? stands.page));

  /** What the page that comes cannot be drawn without and is not here yet: what the game says of it, and the picture of the story's next screen. */
  function owed(next: Drawn): Needed | null {
    if (without === nameOf(next)) return null;
    if (isNew(shown.stands, next.stands)) return fetchNeeded(needs?.(next.stands.over ?? next.stands.page, next.snap.obs, { model: next.snap.model, box: boxNow(store) }) ?? null, looks.now);
    const [was, at] = [shown, next].map(({ snap, stands }) => (stands.over === "intro" ? snap.shell.introAt : null)), intro = store.introduced;
    if (was === null || at === null || was === at || intro === null) return null;
    const picture = introScreens(intro)[at!]?.picture ?? null;
    return picture === null ? null : fetchNeeded(filesOf(game.art, picture), looks.now);
  }

  /** The stage of the page that comes, where nothing stands there before that is here. One given up on is no longer waited for: the page draws the fight itself. */
  function stageOf(next: Drawn): Needed | null {
    const part = isNew(shown.stands, next.stands) && needsStage(store, next.snap) ? store.stagePart : null;
    return part === null || part.now().it !== null || part.now().lost ? null : needed(part.want(), STAGE_KB, looks.now);
  }

  /**
   * The page that goes stays, alive but for the page's clock, until what the next one needs is here: its `files` for as long as
   * one may, its `stage` for as long as that takes. Under a picture that stands already nobody sees it.
   */
  function wait(name: string, files: Needed | null, stage: Needed | null): void {
    const covered = under !== 0, from = looks.now();
    since ??= from;
    goes = true;
    let go = () => {};
    if (!covered) {
      // One made under the last one's picture: that one is over.
      turns++;
      if (store.turning !== null) world?.dress(null);
      store.turning = "goes";
      go = clock.stand();
      const parts = [files, stage].flatMap((n) => n?.parts ?? []), ms = looks.takes(parts.reduce((kb, p) => kb + p.kb, 0));
      stand(true, () => shareHere(parts, from, looks.now(), ms));
    }
    // What this page and those before it still fetch gives the line to it.
    letGo(true);
    const left = new Set([files, stage].filter((n) => n !== null));
    const on = (n: Needed) => () => {
      if (!left.delete(n) || left.size > 0) return;
      late();
      goes = false;
      if (!covered) store.turning = null;
      if (under === 0) stand(false);
      go();
      without = name;
      // Its pictures are read off the page, which nobody could draw before: they have their time from now on.
      if (stage !== null) since = null;
      changed();
    };
    const late = files === null ? () => {} : (world?.after ?? after)(Math.max(0, since + LONGEST_MS - from), on(files));
    for (const n of left) void n.here.then(on(n));
  }

  /** How the page on the glass gives way to `next`; null for a cut. */
  function wayTo(next: Drawn): Way | null {
    if (cuts || under !== 0 || world === null || world.hidden()) return null;
    const { settings } = next.snap.shell, jumps = (shown.snap.shell.jump ?? 0) !== (next.snap.shell.jump ?? 0);
    const way = levelOf(settings.motion) === "off" ? null : (jumps ? backTurn : turnOf)(game, shown.stands, next.stands, settings.speed);
    // Where a page comes by a cut, on a slow line that too waits until it is whole.
    return way ?? (isNew(shown.stands, next.stands) && looks.slow() ? CUT : null);
  }

  function changed(): void {
    // What comes while the page that goes is on the glass is drawn with the page that comes.
    if (goes) return;
    const next = read();
    // Before the first draw, and in a photograph, every page is there at once.
    const plain = listeners.size === 0 || clock.frozen();
    const files = plain ? null : owed(next), stage = plain ? null : stageOf(next);
    if (files !== null || stage !== null) return wait(nameOf(next), files, stage);
    const how = plain ? null : wayTo(next);
    if (how !== null) return turn(how);
    since = without = null;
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
  const first = (draw: () => void, over: Over): void => {
    const from = shown.stands, until = looks.now() + LONGEST_MS, go = clock.stand();
    const nobody = (): boolean => clock.frozen() || (world?.hidden() ?? false);
    // What changes on the page under it is no turn, and its moves stand at their first instant: nobody sees any of it.
    const mine = (unseen = under = ++turns), moves = new Set<Animation>();
    const still = (): void => {
      for (const a of looks.moves()) if (!over.page.contains((a.effect as KeyframeEffect | null)?.target ?? null)) moves.add(a);
      for (const a of moves) if (a.playState === "running") a.pause();
    };
    const held = (): readonly Animation[] => [...moves].filter((a) => a.playState !== "idle");
    const began = (): void => {
      if (unseen === mine) unseen = 0;
      go();
      seen();
    };
    /** The page under it is on the glass, and it goes off that at once, or fades for so many ms. */
    const cut = (ms = 0): void => {
      over.off(ms);
      store.turning = null;
      free();
    };
    const gives = (): void => {
      over.whole();
      const { settings } = shown.snap.shell, still = nobody() || levelOf(settings.motion) === "off";
      const way = world === null || still ? null : turnOf(game, from, shown.stands, settings.speed);
      if (way === null) {
        // A game that turns its pages itself begins with the title as it draws it, on which he has pressed nothing. Regression
        // (filmed 2026-12-24): as the title he had pressed on went in one frame, his button turned grey and the others lit up.
        cut(still ? 0 : TURN_MS.over);
        return void (nobody() ? (held().forEach((a) => a.play()), began()) : seenFirst(held(), began, looks.next));
      }
      free();
      // It has yet to be photographed, with the page that comes under it: no name a game's sheet gives a piece of either is for this.
      turn(way, () => (over.off(), held().forEach((a) => a.play())), CUT);
      go();
    };
    store.turning = "comes";
    try {
      draw();
    } catch (error) {
      cut();
      began();
      throw error;
    }
    const here = nobody() ? null : untilWhole(lacksFrom(from), { ...looks, until: () => (goes ? Infinity : until), told: ({ files, made }) => (still(), over.lacks(files.length + Number(made))) });
    if (here === null) return gives();
    stand(true);
    void here.then(gives);
  };
  return Object.assign(atOnce, { first });
}
