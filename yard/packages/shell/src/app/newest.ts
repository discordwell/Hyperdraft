// A new run is begun on the newest build. A tab keeps the build it was opened on, and every run begun in it was played on
// that one: the owner asked for a rule, had it on the site thirty-five minutes later, began a run in the tab he had open
// and played the game without it (2026-12-23). So the page asks which build stands at its address (`build.json`,
// build.ts) as a run may be about to begin: on the title, on the new-run page, at a run's end, and as the tab comes back
// into view there. Where it is another, the press that begins the run loads the page anew, and the run begins on that
// one: one press and one run. The title loads itself anew too, by itself, once the browser has the newer build.
//
// Never in the middle of a run: a title with a run to go on with stays as it is, for the newer build may not open that
// run (the next new one still begins on it), and a run's end stays until he leaves it. No answer, no file or no line: the
// run begins here, as it did.
//
// A page knows its build by its own first script, not by what the file said as the page was opened: a browser that brings
// a tab back may show the page as it had it, beside a file that is newer.

import type { Difficulty, Namespace } from "../game.ts";
import { KEY, storageKey } from "../game.ts";
import type { KeyValueStore } from "../session/save.ts";
import type { BuildFile } from "./build.ts";

/** A new run as he asked for it: `again` is an ending's, which shows no introduction. */
export type NextRun = { readonly difficulty: Difficulty; readonly variant: string | null; readonly again: boolean };

/** The longest a press that begins a run waits for the answer, where no newer build is known of. One that is stays newer: then the press waits for a slow line as long as a page that goes does (GOES_MS), and begins here only where no answer comes at all. */
export const WAIT_MS = 400;
/** How long an answer holds for such a press: the page asks ahead, so it seldom waits. */
export const HOLDS_MS = 5000;
/** The longest a page that goes waits for the newer one to answer, before it goes on as it is. */
export const GOES_MS = 3000;
/** How long the title waits for a press before it goes by itself: he may have come back to it to make one. */
export const LINGERS_MS = 1000;
/** How long the run is the next page's to begin: later, he has come to the page for something else. */
export const NEXT_MS = 120_000;

function keepNext(tab: KeyValueStore | null, ns: Namespace, run: NextRun, now: number): boolean {
  try {
    tab?.setItem(storageKey(ns, KEY.next), JSON.stringify({ ...run, at: now }));
    return tab !== null;
  } catch {
    return false;
  }
}

/** The run the page before this one left it to begin, or null. */
export function nextRun(tab: KeyValueStore | null, ns: Namespace, now: number): NextRun | null {
  try {
    const { difficulty, variant, again, at } = JSON.parse(tab?.getItem(storageKey(ns, KEY.next)) ?? "{}") as Record<string, unknown>;
    if ((difficulty !== "regular" && difficulty !== "hard") || typeof at !== "number" || Math.abs(now - at) > NEXT_MS) return null;
    return { difficulty, variant: typeof variant === "string" ? variant : null, again: again === true };
  } catch {
    return null;
  }
}

export function dropNext(tab: KeyValueStore | null, ns: Namespace): void {
  try {
    tab?.removeItem(storageKey(ns, KEY.next));
  } catch {
    // A browser that keeps nothing kept no run.
  }
}

/** A page's own build: its first script, and the commit the file named as the page was opened. */
export type Mine = { readonly base: string; readonly script: string; readonly commit: string | null };

/** A script by its own name, wherever it lies: one build's files may come from a second place, for this visit or the next (scripts/roguelike/from-elsewhere.mjs). */
const nameOf = (script: string, base: string): string => new URL(script, base).pathname.split("/").at(-1)!;

/** Whether the build the file names is another than the page's: by its first script, or by its commit where an earlier build wrote the file. */
export const isOther = (there: BuildFile, mine: Mine): boolean =>
  there.page !== null ? nameOf(there.page, mine.base) !== nameOf(mine.script, mine.base) : there.commit !== null && mine.commit !== null && there.commit !== mine.commit;

export type NewestWorld = {
  readonly ns: Namespace;
  /** The tab's own storage, which a reload keeps, or null for none. */
  readonly tab: KeyValueStore | null;
  /** What the file says now, or null without an answer. */
  readonly there: () => Promise<BuildFile | null>;
  readonly isOther: (there: BuildFile) => boolean;
  /** Has the newer page and its first scripts in the browser, so that this one gives way at once. */
  readonly bring: () => Promise<void>;
  readonly reload: () => void;
  /** Gives up a reload under way. */
  readonly stay: () => void;
  /** Whether he is on the title, with no run to go on with and nothing over it. */
  readonly idle: () => boolean;
  readonly now: () => number;
  readonly after: (ms: number, then: () => void) => () => void;
};

export type Newest = {
  /** He has come where a run may be about to begin: asks which build stands there, and has a newer one ready. */
  look(): Promise<void>;
  /** Begins a run on the newest build: `here`, at once or within a moment, or on the page that comes. Gives back what takes it back. */
  begin(run: NextRun, here: () => void): () => void;
};

export function newestBuild(w: NewestWorld): Newest {
  let said: { readonly at: number; readonly newer: BuildFile | null } | null = null;
  let asking: Promise<BuildFile | null> | null = null;
  /** The newer build the browser has whole. */
  let brought: string | null = null;
  /** While the page goes: ends the wait for the one that comes. */
  let going: (() => void) | null = null;

  const nameOf = (b: BuildFile): string => b.page ?? b.commit ?? "";
  // A build this tab loaded the page anew for, and still has not: loading it once more would bring no other.
  const sought = storageKey(w.ns, KEY.sought);
  const inVain = (b: BuildFile): boolean => {
    try {
      return w.tab === null || w.tab.getItem(sought) === nameOf(b);
    } catch {
      return true;
    }
  };
  /** The build that stands there, where it is a newer one to be had. */
  const ask = (): Promise<BuildFile | null> =>
    (asking ??= w.there().then((there) => {
      asking = null;
      if (there === null) return null;
      said = { at: w.now(), newer: w.isOther(there) && !inVain(there) ? there : null };
      return said.newer;
    }));

  const stay = (): void => {
    going?.();
    going = null;
    w.tab?.removeItem(sought);
    w.stay();
  };
  /** The page goes for that build, and goes on as it is (`late`) where none comes; false where the tab cannot keep that it went, and might go for ever. */
  const go = (to: BuildFile, late: () => void): boolean => {
    try {
      w.tab!.setItem(sought, nameOf(to));
    } catch {
      return false;
    }
    const first = going === null;
    going?.();
    going = w.after(GOES_MS, () => {
      stay();
      late();
    });
    if (first) w.reload();
    return true;
  };

  return {
    look: async () => {
      // He went on from the title as it was going by itself.
      if (going !== null && nextRun(w.tab, w.ns, w.now()) === null && !w.idle()) stay();
      const newer = await ask();
      if (newer === null) return;
      if (brought !== nameOf(newer)) {
        try {
          await w.bring();
        } catch {
          return;
        }
        brought = nameOf(newer);
      }
      await new Promise<void>((on) => void w.after(LINGERS_MS, on));
      if (going === null && w.idle()) go(newer, () => {});
    },
    begin: (run, here) => {
      let done = false;
      let wait = (): void => {};
      const end = (then: () => void) => () => {
        if (done) return;
        done = true;
        wait();
        then();
      };
      const begins = end(here);
      const on = (newer: BuildFile | null): void => {
        if (done) return;
        wait();
        const goes = newer !== null && keepNext(w.tab, w.ns, run, w.now()) && go(newer, () => {
          dropNext(w.tab, w.ns);
          begins();
        });
        if (!goes) begins();
      };
      if (said !== null && w.now() - said.at < HOLDS_MS) on(said.newer);
      else {
        wait = w.after(said !== null && said.newer !== null ? GOES_MS : WAIT_MS, begins);
        void ask().then(on);
      }
      return end(() => dropNext(w.tab, w.ns));
    },
  };
}

/** The browser's part. */
export function browserNewest(w: Pick<NewestWorld, "ns" | "tab" | "there" | "isOther" | "idle">): Newest {
  const get = async (address: string | URL, how?: RequestInit): Promise<Response> => {
    const r = await fetch(address, how);
    if (!r.ok) throw new Error(`${r.status} for ${address}`);
    return r;
  };
  return newestBuild({
    ...w,
    bring: async () => {
      const page = await (await get(location.href, { cache: "no-cache" })).text();
      // A page may name in its head what its first script asks for later (a client of its own: the game, and its first scene).
      const scripts = [...page.matchAll(/<(?:script|link|meta)\b[^>]*?\s(?:src|href|content)="([^"]+\.js)"/g)].map((m) => new URL(m[1]!, document.baseURI));
      // One after another, the first script first: on a slow line what has come whole is kept when the page goes, and a file cut short is not.
      for (const s of scripts) await (await get(s)).arrayBuffer();
    },
    reload: () => location.reload(),
    stay: () => stop(),
    now: () => Date.now(),
    after: (ms, then) => {
      const at = setTimeout(then, ms);
      return () => clearTimeout(at);
    },
  });
}
