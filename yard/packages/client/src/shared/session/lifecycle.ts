// The run survives the browser's life (the YARD kit: whole runs on a phone; the shell's session/lifecycle.ts, ported to
// this fork's store). A closed tab loses no step: the slot is written with every step (session.ts). A tab put in the
// background and brought back, or a page the browser restores from its back-forward cache with its heap, reads the slot
// again where it changed while the page was away (another tab played on, or ended the run): the page follows the newer
// save. And a page left behind never writes its older run over it: hidden, then closed, a stale page's last write (the
// record's, `Store.pageHidden`, which saves the slot) is not made (`stale`). A tab the browser discarded in the
// background (Chrome on a phone does) comes back into its run rather than onto the title. The browser is asked once, on
// a phone's first run, to keep the site's storage (Safari clears a site's storage after seven days unvisited).

import type { KeyValueStore } from "./save.ts";
import { SAVE_KEY, STORAGE_PREFIX } from "./save.ts";

/** What the page's life needs of the store (app/store.ts `Store`). */
export type LifeStore = {
  getSnapshot(): { readonly screen: string; readonly mode: "run" | "guided" | "fixture" | null };
  subscribe(fn: () => void): () => void;
  toTitle(): void;
  openNewRun(): void;
  continueRun(): boolean;
};

/** The browser's storage manager, as far as it is asked (`navigator.storage`). */
export type Persist = { persist(): Promise<boolean> };

/** Where the page lives: its window and document (or a test's), its storage, and the device. */
export type LifeEnv = {
  readonly win: EventTarget;
  readonly doc: EventTarget & { readonly visibilityState: string; readonly wasDiscarded?: boolean };
  readonly storage: KeyValueStore | null;
  /** `navigator.storage`, where the browser has one. */
  readonly persist: Persist | null;
  /** A coarse pointer (a phone, a tablet): where storage is asked to be kept. */
  readonly coarse: boolean;
};

/** The device flag that says the browser was asked to keep storage. */
export const PERSIST_ASKED = `${STORAGE_PREFIX}persist`;

/**
 * The slot as the page compares it: the run it holds, without its record (`rec`), which the page itself rewrites as it
 * is hidden (session.ts `pageHidden`) though nothing of the run moved.
 */
export function slotPrint(raw: string | null): string {
  if (raw === null) return "";
  try {
    return JSON.stringify({ ...(JSON.parse(raw) as Record<string, unknown>), rec: null });
  } catch {
    return raw;
  }
}

/** The page's hold on its run: whether the slot moved on while it was away, and the uninstall. */
export type Life = { readonly stale: () => boolean; readonly stop: () => void };

/** Keeps the run through the page's life. */
export function keepRun(store: LifeStore, env: LifeEnv): Life {
  const slot = (): string => {
    try {
      return slotPrint(env.storage?.getItem(SAVE_KEY) ?? null);
    } catch {
      return "";
    }
  };
  /** The slot as the page left it, while it is away; null while it is shown. */
  let left: string | null = null;
  const away = () => {
    left ??= slot();
  };
  const back = () => {
    const was = left;
    left = null;
    if (was !== null && slot() !== was) follow();
  };
  // The page follows the slot as it is now: back into the run it holds, or onto the title (or the new-run page) with
  // what the slot offers now. A fixture or the guided cellar is not a saved run, and follows nothing.
  const follow = () => {
    const s = store.getSnapshot();
    if (s.mode === "fixture" || s.mode === "guided") return;
    if (s.screen === "title") store.toTitle();
    else if (s.screen === "newRun") {
      store.toTitle();
      store.openNewRun();
    } else {
      store.toTitle();
      store.continueRun();
    }
  };
  const visibility = () => (env.doc.visibilityState === "hidden" ? away() : back());
  const hide = () => away();
  const show = (e: Event) => {
    if ((e as PageTransitionEvent).persisted === true) back();
  };
  env.doc.addEventListener("visibilitychange", visibility);
  env.win.addEventListener("pagehide", hide);
  env.win.addEventListener("pageshow", show);

  // A tab the browser discarded, opened again: straight back into its run, as it was left (a reload the player asks for
  // still opens the title).
  if (env.doc.wasDiscarded === true && store.getSnapshot().screen === "title") store.continueRun();

  // Asked once a device, as the first run starts (inside the press that starts it), and only on a phone or a tablet.
  let unAsk: (() => void) | null = null;
  const persist = env.persist;
  const askedBefore = (): boolean => {
    try {
      return env.storage === null || env.storage.getItem(PERSIST_ASKED) !== null;
    } catch {
      return true;
    }
  };
  if (persist !== null && env.coarse && !askedBefore()) {
    const ask = () => {
      if (store.getSnapshot().mode !== "run") return;
      unAsk?.();
      unAsk = null;
      try {
        env.storage?.setItem(PERSIST_ASKED, "1");
      } catch {
        // A store that refuses: asked again next time, which does no harm.
      }
      void persist.persist().catch(() => false);
    };
    unAsk = store.subscribe(ask);
    ask();
  }

  return {
    stale: () => left !== null && slot() !== left,
    stop: () => {
      unAsk?.();
      env.doc.removeEventListener("visibilitychange", visibility);
      env.win.removeEventListener("pagehide", hide);
      env.win.removeEventListener("pageshow", show);
    },
  };
}
