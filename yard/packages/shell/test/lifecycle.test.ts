// The run through the browser's life (session/lifecycle.ts; the YARD kit's phones, BRIEF 5.51): a closed tab loses no
// step; a tab put in the background and brought back, and a page the back-forward cache restores, follow a slot another
// tab moved while they were away and never write their older run over it, and change nothing where the slot is as they
// left it; a tab the browser discarded comes back into its run; and a phone's browser is asked once to keep storage.

import { describe, expect, it } from "vitest";
import { KEY, storageKey } from "../src/game.ts";
import type { LifeEnv, Persist } from "../src/session/lifecycle.ts";
import { PERSIST_ASKED, keepRun, slotPrint } from "../src/session/lifecycle.ts";
import { memoryStore } from "../src/session/save.ts";
import type { TinyShape } from "./fixture/engine.ts";
import { tiny } from "./fixture/game.tsx";
import { testStore } from "./helpers.ts";
import type { Store } from "../src/app/store.ts";

const SLOT = storageKey(tiny.ns, KEY.save);

/** A page's window and document: hidden and shown, left for the cache and restored from it. */
function browser(opts: { readonly wasDiscarded?: boolean } = {}) {
  const win = new EventTarget();
  const doc = Object.assign(new EventTarget(), { visibilityState: "visible", wasDiscarded: opts.wasDiscarded ?? false });
  return {
    win,
    doc,
    hide: () => {
      doc.visibilityState = "hidden";
      doc.dispatchEvent(new Event("visibilitychange"));
    },
    show: () => {
      doc.visibilityState = "visible";
      doc.dispatchEvent(new Event("visibilitychange"));
    },
    toCache: () => {
      win.dispatchEvent(Object.assign(new Event("pagehide"), { persisted: true }));
      doc.visibilityState = "hidden";
      doc.dispatchEvent(new Event("visibilitychange"));
    },
    fromCache: () => {
      win.dispatchEvent(Object.assign(new Event("pageshow"), { persisted: true }));
      doc.visibilityState = "visible";
      doc.dispatchEvent(new Event("visibilitychange"));
    },
  };
}

function asks(): Persist & { n: number } {
  const p = { n: 0, persist: () => (p.n++, Promise.resolve(true)) };
  return p;
}

const env = (b: ReturnType<typeof browser>, storage: ReturnType<typeof memoryStore>, more: Partial<LifeEnv> = {}): LifeEnv => ({ win: b.win, doc: b.doc, storage, ns: tiny.ns, persist: null, coarse: false, ...more });

/** Plays `n` steps of the run the store holds. */
function play(store: Store<TinyShape>, n: number): void {
  for (let i = 0; i < n; i++) {
    expect(store.press(store.getSnapshot().legal[0]!.key)).toBeNull();
  }
}

describe("the run through the page's life", () => {
  it("loses no step to a closed tab: a new page's CONTINUE opens the last step", () => {
    const storage = memoryStore();
    const one = testStore({ storage }).store;
    one.newRun("regular");
    play(one, 3);
    const obs = one.obs();
    // The tab closes: nothing more is written. A new page opens on the same storage.
    const two = testStore({ storage }).store;
    expect(two.getSnapshot().shell.save.kind).toBe("ok");
    expect(two.continueRun()).toBe(true);
    expect(two.obs()).toEqual(obs);
  });

  it("follows the newer save when another tab played on while it was in the background, and then writes on from it", () => {
    const storage = memoryStore();
    const b = browser();
    const page = testStore({ storage }).store;
    keepRun(page, env(b, storage));
    page.newRun("regular");
    play(page, 1);
    b.hide();
    // Another tab continues the same run and plays two steps further.
    const other = testStore({ storage }).store;
    other.continueRun();
    play(other, 2);
    const newer = other.obs();
    b.show();
    expect(page.getSnapshot().shell.screen).toBe("game");
    expect(page.obs()).toEqual(newer);
    // Its next step goes on from the newer save, never back over it.
    play(page, 1);
    const after = testStore({ storage }).store;
    after.continueRun();
    expect(after.obs()).toEqual(page.obs());
    expect(page.obs()).not.toEqual(newer);
  });

  it("changes nothing, a drawer open included, when the slot is as it left it", () => {
    const storage = memoryStore();
    const b = browser();
    const page = testStore({ storage }).store;
    keepRun(page, env(b, storage));
    page.newRun("regular");
    play(page, 1);
    page.openDrawer("settings");
    const before = page.getSnapshot();
    b.hide();
    b.show();
    expect(page.getSnapshot()).toBe(before);
    expect(page.getSnapshot().shell.drawer).toBe("settings");
  });

  it("restored from the back-forward cache, follows a slot another tab moved, so its stale run cannot overwrite it", () => {
    const storage = memoryStore();
    const b = browser();
    const page = testStore({ storage }).store;
    keepRun(page, env(b, storage));
    page.newRun("regular");
    play(page, 2);
    b.toCache();
    // Meanwhile another tab starts a new run over the slot.
    const other = testStore({ storage, randomSeed: () => 99 }).store;
    other.newRun("hard");
    play(other, 1);
    const theirs = storage.getItem(SLOT);
    b.fromCache();
    expect(page.obs()).toEqual(other.obs());
    expect(slotPrint(storage.getItem(SLOT))).toBe(slotPrint(theirs));
  });

  it("restored on its title, reads the slot again: a run ended in another tab is no longer offered", () => {
    const storage = memoryStore();
    const b = browser();
    const page = testStore({ storage }).store;
    page.newRun("regular");
    play(page, 1);
    page.toTitle();
    keepRun(page, env(b, storage));
    expect(page.getSnapshot().shell.save.kind).toBe("ok");
    b.toCache();
    storage.removeItem(SLOT);
    b.fromCache();
    expect(page.getSnapshot().shell.screen).toBe("title");
    expect(page.getSnapshot().shell.save.kind).toBe("none");
  });

  it("opens a tab the browser discarded straight into its run", () => {
    const storage = memoryStore();
    const first = testStore({ storage }).store;
    first.newRun("regular");
    play(first, 2);
    const back = testStore({ storage }).store;
    keepRun(back, env(browser({ wasDiscarded: true }), storage));
    expect(back.getSnapshot().shell.screen).toBe("game");
    expect(back.obs()).toEqual(first.obs());
    // A reload the player asked for opens the title, as before.
    const reloaded = testStore({ storage }).store;
    keepRun(reloaded, env(browser(), storage));
    expect(reloaded.getSnapshot().shell.screen).toBe("title");
  });

  it("asks a phone's browser once, as its first run starts, to keep the site's storage; never a desk's", () => {
    const storage = memoryStore();
    const p = asks();
    const page = testStore({ storage }).store;
    keepRun(page, env(browser(), storage, { persist: p, coarse: true }));
    expect(p.n).toBe(0);
    page.newRun("regular");
    expect(p.n).toBe(1);
    expect(storage.getItem(storageKey(tiny.ns, PERSIST_ASKED))).not.toBeNull();
    page.toTitle();
    page.newRun("regular");
    expect(p.n).toBe(1);
    const again = testStore({ storage }).store;
    keepRun(again, env(browser(), storage, { persist: p, coarse: true }));
    again.newRun("regular");
    expect(p.n).toBe(1);
    const desk = asks();
    const deskStore = memoryStore();
    const d = testStore({ storage: deskStore }).store;
    keepRun(d, env(browser(), deskStore, { persist: desk, coarse: false }));
    d.newRun("regular");
    expect(desk.n).toBe(0);
  });
});
