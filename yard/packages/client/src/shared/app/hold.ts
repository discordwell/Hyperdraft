// A page he goes to comes whole. Until what he sees of it first is here, the page he is on stays, and what he pressed there
// fills as it comes (the shell's press-fill.ts), for eight seconds at the most; then the next page comes with what there is,
// each picture's small copy in its place. Its part of the script is waited for however long it takes, for nothing stands
// there without it. Meanwhile time stands, and no press does anything but UNDO, which counts. The shell's games have the same
// in app/turn.ts. Regression (filmed on a line of 75 KB a second, 2026-12-24): the study's cards were empty frames for nine
// seconds after the press, the map a grey blur for twelve, and a run gone on with an empty page for a second and more.

import type { Part } from "../../../../shell/src/ui/press-fill.ts";
import { fillPress, shareHere } from "../../../../shell/src/ui/press-fill.ts";
import { DOWN } from "../../../../shell/src/ui/pressed.ts";
import type { Fills } from "../../run/fills.ts";
import { ahead } from "../assets/ahead.ts";
import { isReady, makeReady } from "../assets/ready.ts";
import { isBack, pageHeld } from "./pace.ts";
import type { Snapshot, Store } from "./store.ts";

/** What a page cannot be seen without: its parts of the script (later.tsx, which the projects without a page's own code cannot read), and the pictures he sees first there, read once those parts are here, which know them. */
export type Needs = { readonly parts: readonly { readonly got: () => unknown; readonly load: () => Promise<unknown> }[]; readonly files: () => readonly string[] };

/** The page as it is drawn: the store's own, or the one before it while that one waits. */
export type PageView = {
  readonly subscribe: (fn: () => void) => () => void;
  readonly getSnapshot: () => Snapshot;
  /** Whether what he asked for is on its way: the choice he pressed on the title is the lit one (run/Title.tsx). */
  readonly waits: () => boolean;
  /** Whether a press goes nowhere now. */
  readonly blocks: () => boolean;
  /** Whether what a press began is still to be seen: what he pressed stays down. */
  readonly atWork: () => boolean;
  /** Does `then` once what the page it leads to needs is here: a press whose own way there begins as it is made. */
  readonly first: (needs: Needs, then: () => void) => void;
  /** What he pressed fills until these are here, or what it gives is called: something that opens over the page. */
  readonly fills: (needs: Needs) => () => void;
};

/** The longest a page's pictures are waited for, ms. On a line of 75 KB a second the map's and the office's small copies take six where something else is still coming: at five both came as a blur. */
export const LONGEST_MS = 8000;
/** What a part of the script and a picture weigh as far as the filling goes, KB, and the line it is begun by, KB a second. */
const SCRIPT_KB = 100, PICTURE_KB = 40, LINE = 75;

/** What the page and the line lend it. */
export type HoldWorld = {
  readonly now: () => number;
  readonly has: (url: string) => boolean;
  readonly get: (url: string) => Promise<void>;
  readonly after: (ms: number) => Promise<void>;
  /** The page he goes back to stands at once: it has been seen. */
  readonly back: () => boolean;
  /** The page's time stands until what this gives is called. */
  readonly stand: () => () => void;
  /** Marks the page as waiting, what he pressed filling by `done`, until what this gives is called. */
  readonly marks: (done: () => number) => () => void;
  /** The choice he pressed on the title, as it fills. */
  readonly onTitle: () => Fills;
};

/** On the page's root while it waits for the next one (theme/css.ts). */
export const WAITS = "data-waits";

/** The control he pressed; none that holds a card or is a good part of the page, for those never fill. */
function pressed(): HTMLElement | null {
  const it = document.querySelector<HTMLElement>(`button[${DOWN}]:not([data-pick], :has([data-card]))`);
  if (it === null) return null;
  const { width, height } = it.getBoundingClientRect();
  return width * height > (innerWidth * innerHeight) / 4 ? null : it;
}

/** The browser's. `stand`: the page's clock's. */
export const browserHold = (stand: HoldWorld["stand"], onTitle: HoldWorld["onTitle"]): HoldWorld => ({
  now: () => performance.now(),
  has: (url) => isReady(url) || typeof Image === "undefined" || pageHeld(),
  get: makeReady,
  after: (ms) => new Promise((r) => setTimeout(r, ms)),
  back: isBack,
  stand,
  onTitle,
  marks: (done) => {
    document.documentElement.setAttribute(WAITS, "");
    const it = pressed(), filling = it === null ? null : fillPress(() => (it.isConnected ? it : null), done);
    return () => {
      filling?.ends();
      document.documentElement.removeAttribute(WAITS);
    };
  },
});

/** What is on its way. `done`: how much of it is here; `heard`: told how many things are left, now and as each comes. */
type Coming = { readonly here: Promise<void>; readonly done: () => number; readonly heard: (left: (things: number) => void) => void };

/** What of a page's needs is not here, asked for; null where all of it is. */
function onItsWay({ parts, files }: Needs, world: HoldWorld): Coming | null {
  const lacks = () => files().filter((url) => !world.has(url));
  const script = parts.filter((p) => p.got() === null);
  if (script.length === 0 && lacks().length === 0) return null;
  /** The script first, then the pictures: each a stretch of the way. */
  const stretches: { readonly from: number; readonly parts: Part[] }[] = [];
  let tell = (): void => {};
  const stretch = (kb: number, wants: readonly Promise<unknown>[]): Promise<unknown> => {
    const now: Part[] = wants.map(() => ({ kb, at: null }));
    stretches.push({ from: world.now(), parts: now });
    return Promise.all(wants.map((w, i) => { const on = () => { now[i]!.at = world.now(); tell(); }; return w.then(on, on); }));
  };
  const share = (n: number): number => {
    const s = stretches[n];
    return s === undefined ? 0 : shareHere(s.parts, s.from, world.now(), (s.parts.reduce((kb, p) => kb + p.kb, 0) / LINE) * 1000);
  };
  const here = (async () => {
    if (script.length > 0) await stretch(SCRIPT_KB, script.map((p) => p.load()));
    await Promise.race([stretch(PICTURE_KB, lacks().map(world.get)), world.after(LONGEST_MS)]);
  })();
  return {
    here,
    done: () => (script.length === 0 ? share(0) : 0.6 * share(0) + 0.4 * share(1)),
    heard: (left) => {
      // The pictures are one thing more until the script that knows them is here.
      tell = () => left(stretches.flatMap((s) => s.parts).filter((p) => p.at === null).length + (script.length > 0 && stretches.length === 1 ? 1 : 0));
      tell();
    },
  };
}

/** The store's page with nothing held: in a test, and under the page's own hooks. */
export const plainView = (store: Pick<Store, "subscribe" | "getSnapshot">): PageView => ({
  subscribe: store.subscribe,
  getSnapshot: store.getSnapshot,
  waits: () => false,
  blocks: () => false,
  atWork: () => store.getSnapshot().busy,
  first: (_, then) => then(),
  fills: () => () => {},
});

/**
 * Holds the store's pages. `nameOf`: which page a snapshot draws; `needsOf`: what that page needs.
 * React reads the store by what this gives from here on.
 */
export function holdPages(store: Pick<Store, "subscribe" | "getSnapshot">, nameOf: (s: Snapshot) => string, needsOf: (s: Snapshot) => Needs, world: HoldWorld): PageView {
  const ears = new Set<() => void>();
  let shown = store.getSnapshot(), filling = 0;
  /** What is waited for: the page it is, whether the one on the glass is still the store's, and the end of it. */
  let waits: { readonly page: string; readonly alive: boolean; readonly over: () => void } | null = null;
  const tell = (): void => {
    for (const fn of [...ears]) fn();
  };
  const shows = (): void => {
    shown = store.getSnapshot();
    tell();
  };
  const marks = (coming: Coming): (() => void) => {
    if (shown.screen !== "title") return world.marks(coming.done);
    const choice = world.onTitle();
    coming.heard(choice.lacks);
    return choice.ends;
  };
  const wait = (page: string, alive: boolean, coming: NonNullable<ReturnType<typeof onItsWay>>, then: () => void): void => {
    const [go, unmark] = [alive ? () => {} : world.stand(), marks(coming)];
    const mine = { page, alive, over: () => { waits = null; unmark(); go(); } };
    waits = mine;
    tell();
    // What is only fetched ahead gives it the line.
    void ahead.hold(coming.here).then(() => {
      if (waits !== mine) return;
      mine.over();
      then();
    });
  };
  store.subscribe(() => {
    const next = store.getSnapshot(), page = nameOf(next);
    if (waits !== null && waits.page === page) return void (waits.alive && shows());
    waits?.over();
    const coming = page === nameOf(shown) || world.back() ? null : onItsWay(needsOf(next), world);
    if (coming === null) shows();
    else wait(page, false, coming, shows);
  });
  return {
    subscribe: (fn) => {
      ears.add(fn);
      return () => ears.delete(fn);
    },
    getSnapshot: () => shown,
    waits: () => waits !== null || filling > 0,
    // On the title he may still press another choice, and what he pressed last is what comes.
    blocks: () => waits !== null && shown.screen !== "title",
    atWork: () => waits !== null || filling > 0 || store.getSnapshot().busy,
    first: (needs, then) => {
      const coming = onItsWay(needs, world);
      if (coming === null) return then();
      waits?.over();
      wait(nameOf(store.getSnapshot()), true, coming, then);
    },
    fills: (needs) => {
      const coming = onItsWay(needs, world);
      if (coming === null) return () => {};
      filling++;
      const unmark = marks(coming);
      tell();
      return () => {
        filling--;
        unmark();
        tell();
      };
    },
  };
}
