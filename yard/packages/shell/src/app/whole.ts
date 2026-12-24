// A page comes whole. Until what it is drawn with is here the page before it stays on the glass, its pressed button with it,
// and the new one is drawn under it and fetches its own (app/turn.ts). As asked for every game (the Mac, 2026-12-24, on a
// line of 130 KB a second, 350 ms away): "Nothing is shown half. ... A page or an opening begins when the pictures it needs
// are here. Until then the page before it stays, with its pressed button and the bar. If they are not here after five
// seconds, an opening is left out, and a page comes with each picture's small copy in its place, never with an empty box."
//
// What a page needs is read off the page itself, so no game has to say it: the pictures one can see on it, the files asked
// for beside its markup (art/coming.ts), the part of the script it says is loading, and on a slow line what its sheets lay
// in it and its stage until that has drawn. A game names only what none of these shows (`GameClient.needs`).

import { hasCome, laidInPage, toCome } from "../art/coming.ts";
import { preloadArt } from "../art/resolve.ts";
import type { Needs } from "../game.ts";
import { notBegun } from "../ui/seen-first.ts";
import { PICTURES_MS, takes } from "./early.ts";

/** The longest a page is waited for, ms, from when it was to come. */
export const LONGEST_MS = 5000;
/** How long what this machine makes itself (the stage, a picture drawn in code) may still take once the last file is here, ms: a slow machine shows the page before it. */
export const MADE_MS = 700;
/** What a stage may fetch and not say so, KB: on a slow line its first drawing is waited for as long as this takes besides. */
const UNTOLD_KB = 200;
/** A line that brings so many KB, one picture, in more than `PICTURES_MS` is a slow one. */
const PICTURE_KB = 100;
/** How many looks in a row find nothing missing: a picture that lands may have the page ask for one more. */
const CALM = 2;
/** How often what the page's sheets lay in it is read, ms: a part of the script that comes meanwhile brings more of it. */
const READS_MS = 500;

/** Among what a page lacks: all of it. It says so (`[data-loading-page="bare"]`) where its part of the script is not here and it has nothing to stand there with meanwhile: it is waited for beyond its time. */
export const BARE = "the page";

/** What a page that is drawn still lacks: the files it shows that are on their way, by name, and whether this machine is still making something for it. */
export type Lacks = { readonly files: readonly string[]; readonly made: boolean };
export const LACKS_NOTHING: Lacks = { files: [], made: false };

/** What is told of the page's stage (app/store.ts). */
export type Staged = { readonly scene: unknown; readonly stageApi: { ready(): Promise<void> } | null; readonly stageSays: boolean };

/** What the turns ask of the page and of the line it comes over. */
export type Looks = {
  readonly now: () => number;
  /** Calls back with the next picture the page draws. */
  readonly next: (then: () => void) => void;
  /** Whether a picture takes long enough on this line to be missed. On any other a page waits for its files and for nothing else: a stage draws itself in as it always has. */
  readonly slow: () => boolean;
  /** How long what this machine makes may still take once the last file is here, ms. */
  readonly makes: () => number;
  /** Reads what the page drawn now lacks, for one page that comes. */
  readonly lacks: (store: Staged, slow: boolean) => () => Lacks;
  /** What on the page has been asked to move and has not begun. */
  readonly moves: () => readonly Animation[];
};

export const LOOKS: Looks = {
  now: () => performance.now(),
  next: (then) => void requestAnimationFrame(then),
  slow: () => takes(PICTURE_KB) > PICTURES_MS,
  makes: () => MADE_MS + takes(UNTOLD_KB),
  lacks: lacking,
  moves: notBegun,
};

/** The name of a file has an ending; what a game says it is making has none ("the stage", "act/push"). */
const isFile = (name: string): boolean => /\.\w{2,5}(?:[?#]|$)/.test(name);

/** Asks for the pictures the page's sheets lay in it, each once for the page's life. From here on they are waited for as any picture the page asks for. */
const askLaid = (): void => void preloadArt(laidInPage().filter((url) => !hasCome(url)));

/** Reads what the page lacks. Its stage is asked once whether it has drawn what it stands there with. */
export function lacking(store: Staged, slow: boolean): () => Lacks {
  const drawn = new Map<object, boolean>();
  const stage = (): boolean => {
    const api = store.stageApi;
    if (store.scene === null) return false;
    if (api === null) return !store.stageSays;
    if (!drawn.has(api)) {
      const on = (): void => void drawn.set(api, true);
      drawn.set(api, false);
      api.ready().then(on, on);
    }
    return drawn.get(api) !== true;
  };
  let read = -Infinity;
  return () => {
    if (slow && performance.now() - read >= READS_MS) {
      askLaid();
      read = performance.now();
    }
    const names = toCome(), files = names.filter(isFile);
    const loading = typeof document === "undefined" ? undefined : document.querySelector<HTMLElement>('[data-region="app"] [data-loading-page]')?.dataset["loadingPage"];
    return { files: loading === undefined ? files : [...files, loading === "bare" ? BARE : "the script"], made: slow && (stage() || files.length < names.length) };
  };
}

/**
 * Resolves once the page just drawn is whole, at `until` at the latest, but for one that has nothing to show yet (`BARE`); null where it is whole already. `told` hears at every
 * look what is missing. What this machine makes has `makes` after the last file: the files are what the line is slow at.
 */
export function untilWhole(lacks: () => Lacks, at: { readonly until: () => number; readonly told?: (l: Lacks) => void } & Pick<Looks, "now" | "next" | "makes">): Promise<void> | null {
  const first = lacks();
  if (first.files.length === 0 && !first.made) return null;
  const makes = at.makes();
  return new Promise((whole) => {
    let [calm, files, since] = [0, "", at.now()];
    const look = (l: Lacks): void => {
      const now = at.now(), names = l.files.join(" ");
      if (names !== files) [files, since] = [names, now];
      calm = l.files.length === 0 && (!l.made || now - since >= makes) ? calm + 1 : 0;
      at.told?.(l);
      if (calm >= CALM || (now >= at.until() && !l.files.includes(BARE))) return whole();
      at.next(() => look(lacks()));
    };
    look(first);
  });
}

/**
 * How many of a page's files are asked for at once. The page waits for all of them, so none takes the line from another that
 * matters more; and on a long line a few small files at a time pay the way there and back over and over (measured by a game,
 * 2026-12-24: twelve files, 350 ms there and back: 0.5 to 0.9 s sooner by eight than by three).
 */
const AT_ONCE = 8;

/** Fetches what a page needs and is not here, in its order, `AT_ONCE` at a time; null where all of it is here. */
export function fetchNeeded(needs: Needs): Promise<unknown> | null {
  if (needs === null || needs instanceof Promise) return needs;
  const own = needs.filter((n) => n instanceof Promise);
  const urls = needs.filter((n): n is string => typeof n === "string" && !hasCome(n));
  if (own.length === 0 && urls.length === 0) return null;
  const lane = async (): Promise<void> => {
    for (let url = urls.shift(); url !== undefined; url = urls.shift()) await preloadArt([url]);
  };
  return Promise.allSettled([...own, ...Array.from({ length: AT_ONCE }, lane)]);
}
