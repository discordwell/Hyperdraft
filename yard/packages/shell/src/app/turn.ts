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
import { levelOf } from "../stage/level.ts";
import { speedFactor } from "../stage/timing.ts";
import { lastPress } from "../ui/click.ts";
import { byHand } from "../ui/kept-press.ts";
import type { Part, WayThere } from "../ui/press-fill.ts";
import { wayThere } from "../ui/press-fill.ts";
import { seenFirst } from "../ui/seen-first.ts";
import { boxNow } from "./box.ts";
import type { Over } from "./early.ts";
import { GOES, PICTURE_KB } from "./early.ts";
import type { HisPress } from "./his-press.ts";
import { hisPress } from "./his-press.ts";
import type { Snapshot, Store } from "./store.ts";
import type { TurnWorld } from "./turn-world.ts";
import { after, browserTurns } from "./turn-world.ts";
import type { Lacks, Looks, Needed } from "./whole.ts";
import { LACKS_NOTHING, LONGEST_MS, LOOKS, fetchNeeded, isFile, needed, untilWhole } from "./whole.ts";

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

export { WAITS } from "./his-press.ts";
/** What a part of the script that comes behind it weighs, a stage or a page's own, KB, as far as a filling goes: 250 to 470 in the games there are. */
const PART_KB = 350;
/** What a page nobody has drawn yet will be seen to lack as it is, KB, and what is left to make of one whose files are all here. */
const UNDRAWN_KB = 500, UNMADE_KB = 80;
/** Where nothing is drawn, nothing tells of his press. */
const NO_PRESS: HisPress = { waits: () => {}, pictured: () => () => {}, goes: () => {}, ends: () => {} };

/** Makes a change without a turn: the page is the new one as it returns, unless it waits for what it needs. */
export type AtOnce = ((change: () => void) => void) & {
  /**
   * The page that stood before the script (`over`) gives way to the one `draw` brings. That one is drawn as this returns, under
   * the other, which stands and hears what it lacks until it is whole. `same`: it is the very page he is on (a page of the
   * opening story), and nothing is seen of the change.
   */
  readonly first: (draw: () => void, over: Over, same?: Same) => void;
};
/** For a page that takes the place of one that looks the same. `busy`: a press is under way on that one, and is let end; `moves`: this one's moves go on from where that one's are; `off`: that one goes, once nothing is seen of it; `stands`: it is on the glass now. */
export type Same = { readonly busy: () => Promise<unknown> | null; readonly moves: () => void; readonly off: () => void; readonly stands: () => void };

/** Turns the store's pages (`Store.page`) by what the browser lends; with nothing lent each page still waits for what it needs. */
export function installTurns<G extends GameShape>(store: Store<G>, clock: Standing, lent: TurnWorld | null = browserTurns((change) => flushSync(change), lastPress), press: HisPress = typeof document === "undefined" ? NO_PRESS : hisPress(), looks: Looks = LOOKS): AtOnce {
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
  /**
   * Whether the step to `next` is one back, or forward again: it waits for no picture, and stands there at once with what is
   * here. Regression (the shell's lead on a slow line, 2026-12-25): out of a shop back to a map whose pictures were not kept,
   * the shop stood for five seconds and took no press, and he goes back by one press after another.
   */
  const isBack = (from: Drawn, next: Drawn): boolean => (from.snap.shell.jump ?? 0) !== (next.snap.shell.jump ?? 0);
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

  /** When the last stage a page waited for was here. */
  let staged = -Infinity;
  /** What the page that goes stands for by itself (`wait`), while it does. */
  let owes: readonly Part[] = [];
  /** Tells how far the page that comes is by what it still waits for, each by its weight (ui/press-fill.ts). */
  const weighs = (l: Lacks, tells: WayThere["lacks"]): void => {
    if (goes || store.passing) return tells(new Map(owes.flatMap(({ kb, at }, n) => (at === null ? [[`owed ${n}`, kb] as const] : []))), looks.slow() ? UNDRAWN_KB : UNMADE_KB);
    tells(new Map(l.files.map((name) => [name, isFile(name) ? PICTURE_KB : PART_KB])), UNMADE_KB);
  };
  /** How far the page he pressed for has come, from that press until it stands on the glass. */
  let far: WayThere | null = null;
  const weighsOn = (l: Lacks): void => weighs(l, (far ??= wayThere(looks.now, looks.takes)).lacks);

  /** The page stands still for what the next one lacks, and takes no press. `fills`: the control he pressed on it tells how far that is. */
  const stand = (on: boolean, fills = false): void => {
    store.waits = on;
    press.waits(on, on && fills ? () => (goes && weighsOn(LACKS_NOTHING), far?.done() ?? 1) : undefined);
  };
  /** The page he pressed for stands on the glass. */
  const stands = (): void => {
    far = null;
    press.ends();
  };
  const free = (): void => {
    under = 0;
    if (!goes) stand(false);
  };

  /** What the page drawn now still lacks, where he has not seen it: he comes from `from`. */
  function lacksFrom(from: Drawn): () => Lacks {
    const lacks = looks.lacks(store, looks.slow());
    return () => {
      if (goes || store.passing) return { files: ["the page itself"], made: false };
      if (!isNew(from.stands, shown.stands)) return LACKS_NOTHING;
      const all = lacks();
      return isBack(from, shown) ? { files: all.files.filter((name) => !isFile(name)), made: false } : all;
    };
  }

  /** The page gives way by the browser's picture of it, and `draw` draws the next one under that. `ends`: what the page that goes is called while its picture is taken. */
  function turn(how: Way, draw: () => void = () => world!.draw(tell), ends = how): void {
    const mine = ++turns, was = shown, from = was.stands, until = (since ?? looks.now()) + LONGEST_MS;
    since = null;
    goes = true;
    // One made under the last one's picture: the page that goes now stands still for its own.
    if (store.turning !== null) (stands(), world!.dress(null));
    unseen = mine;
    store.turning = "goes";
    store.turnedBy = byHand(lastPress(), performance.now());
    const go = clock.stand();
    /** What was drawn as the picture was taken, by which the turn is dressed. */
    let to = from;
    let left = (): void => {};
    const change = () => {
      if (!goes || mine !== turns) return;
      goes = false;
      left();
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
      press.goes();
    };
    const holds = (still: () => void): Promise<void> | null => {
      if (mine !== turns || unseen !== mine) return null;
      // What the game says that page needs has a limit of its own (`wait`).
      const here = untilWhole(lacksFrom(was), { ...looks, until: () => (goes ? Infinity : until), told: (l) => (still(), weighsOn(l)) });
      if (here === null) return press.goes(), null;
      under = mine;
      stand(true, true);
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
      stands();
      world!.dress(null);
    };
    const begin = () => {
      const t = world!.begin(change, ends, holds);
      // One that gives way after it has stood, as the page before the script does, has nothing pressed to show.
      const next = read();
      left = press.pictured(ends === how && looks.slow() && isNew(from, next.stands) && !isBack(was, next));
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
    if (without === nameOf(next) || isBack(shown, next)) return null;
    if (isNew(shown.stands, next.stands)) return fetchNeeded(needs?.(next.stands.over ?? next.stands.page, next.snap.obs, { model: next.snap.model, box: boxNow(store) }) ?? null, looks.now);
    const [was, at] = [shown, next].map(({ snap, stands }) => (stands.over === "intro" ? snap.shell.introAt : null)), intro = store.introduced;
    if (was === null || at === null || was === at || intro === null) return null;
    const picture = introScreens(intro)[at!]?.picture ?? null;
    if (picture === null) return null;
    const files = filesOf(game.art, picture), { part } = game.art;
    // One drawn in code has no file, and what it is drawn with may be on its way. Regression (filmed on the owner's line,
    // 2026-12-25): pressed on as the script stood, a story's second page was four seconds of words under an empty dark window.
    return fetchNeeded(files.length > 0 || part === undefined || part.now().it !== null || part.now().lost ? files : part.want().then(() => {}), looks.now);
  }

  /**
   * What of the script nothing stands on the page that comes without: a fight's stage, and what the game draws its pages with
   * where one goes back, for which the game is not asked (`owed`). One given up on is no longer waited for: the page draws the fight itself.
   */
  function stageOf(next: Drawn): Needed | null {
    if (!isNew(shown.stands, next.stands)) return null;
    const parts = [needsStage(store, next.snap) ? store.stagePart : null, isBack(shown, next) ? (store.game.views.part ?? null) : null].filter((part) => part !== null && part.now().it === null && !part.now().lost);
    return parts.length === 0 ? null : needed(Promise.all(parts.map((part) => part!.want())), PART_KB * parts.length, looks.now);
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
    owes = [files, stage].flatMap((n) => n?.parts ?? []);
    if (!covered) {
      // One made under the last one's picture: that one is over.
      turns++;
      if (store.turning !== null) (stands(), world?.dress(null));
      store.turning = "goes";
      go = clock.stand();
      weighsOn(LACKS_NOTHING);
      stand(true, true);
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
      if (stage !== null) [since, staged] = [null, looks.now()];
      changed();
    };
    const late = files === null ? () => {} : (world?.after ?? after)(Math.max(0, since + LONGEST_MS - from), on(files));
    for (const n of left) void n.here.then(on(n));
  }

  /** How the page on the glass gives way to `next`; null for a cut. */
  function wayTo(next: Drawn): Way | null {
    if (cuts || under !== 0 || world === null || world.hidden()) return null;
    const { settings } = next.snap.shell, way = levelOf(settings.motion) === "off" ? null : (isBack(shown, next) ? backTurn : turnOf)(game, shown.stands, next.stands, settings.speed);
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
    if (far !== null && under === 0 && store.turning === null) stands();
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
  const first = (draw: () => void, over: Over, same?: Same): void => {
    const was = shown, from = was.stands, until = looks.now() + LONGEST_MS, go = clock.stand();
    const nobody = (): boolean => clock.frozen() || (world?.hidden() ?? false);
    // What changes on the page under it is no turn, and its moves stand at their first instant: nobody sees any of it.
    const mine = (unseen = under = ++turns), moves = new Set<Animation>();
    /**
     * Whether it moves on the page before the script, or on one of that page's own which gives way to it. Regression (filmed on a
     * slow line, 2026-12-25): the script came just as the story's next page did, and the one before stood still over it for five seconds.
     */
    const isOver = (on: Element | null): boolean => over.page.contains(on) || (on?.closest?.(`[${GOES}]`) ?? null) !== null;
    const still = (): void => {
      for (const a of looks.moves()) if (!isOver((a.effect as KeyframeEffect | null)?.target ?? null)) moves.add(a);
      for (const a of moves) if (a.playState === "running") a.pause();
    };
    const held = (): readonly Animation[] => [...moves].filter((a) => a.playState !== "idle");
    const began = (): void => {
      if (unseen === mine) unseen = 0;
      go();
      seen();
    };
    /** The page under it is on the glass, and it goes off that at once, or fades for so many ms. */
    const cut = (ms = 0, off = over.off): void => {
      off(ms);
      store.turning = null;
      free();
    };
    /** The very page he is on: it goes on there, as he left it. Where he has pressed on from there meanwhile, the one that came does. */
    const goesOnThere = (): void => {
      const busy = same!.busy();
      if (busy !== null) return void busy.then(goesOnThere);
      const there = nameOf(shown) === at;
      held().forEach((a) => a.play());
      if (there) same!.moves();
      cut(0, there ? same!.off : over.off);
      began();
      if (there) same!.stands();
    };
    const gives = (): void => {
      if (same !== undefined) return goesOnThere();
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
    /** The very page he is on is waited for however long it takes: he has all of it. One he goes on to from there meanwhile has its five seconds from then on. */
    const at = nameOf(shown);
    let past: number | null = null, its = looks.lacks(store, looks.slow());
    const lacks = same === undefined ? lacksFrom(was) : () => {
      if (goes) return { files: ["the page itself"], made: false };
      if (past === null && nameOf(shown) !== at) [past, its] = [looks.now() + LONGEST_MS, looks.lacks(store, looks.slow())];
      return its();
    };
    const here = nobody() ? null : untilWhole(lacks, { ...looks, until: () => (goes ? Infinity : same === undefined ? Math.max(until, staged + LONGEST_MS) : (past ?? Infinity)), told: (l) => (still(), weighs(l, over.lacks)) });
    if (here === null) return gives();
    // The very page he is on he may press on, and what it still lacks has the line: nothing waits for it to stand.
    if (same === undefined) stand(true);
    void here.then(gives);
  };
  return Object.assign(atOnce, { first });
}
