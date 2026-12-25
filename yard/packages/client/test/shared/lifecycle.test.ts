// The run through the browser's life (session/lifecycle.ts, the YARD kit's phones): a tab put in the background and
// brought back, and a page the back-forward cache restores, follow a slot another tab moved while they were away, and
// never write their older run over it (`stale`, which main.tsx asks before the hidden page's last write); the page's own
// record rewritten as it hides is no move; a fixture and the guided cellar follow nothing; a tab the browser discarded
// comes back into its run; and a phone's browser is asked once to keep storage.

import { describe, expect, it } from "vitest";
import type { LifeEnv, LifeStore } from "../../src/shared/session/lifecycle.ts";
import { keepRun } from "../../src/shared/session/lifecycle.ts";
import { SAVE_KEY, memoryStore } from "../../src/shared/session/save.ts";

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

/** A store as the page's life sees it, recording what it was asked to do. */
function lifeStore(screen: string, mode: "run" | "guided" | "fixture" | null = "run") {
  const calls: string[] = [];
  const subs = new Set<() => void>();
  const s = {
    screen,
    mode,
    calls,
    getSnapshot: () => ({ screen: s.screen, mode: s.mode }),
    subscribe: (fn: () => void) => (subs.add(fn), () => void subs.delete(fn)),
    emit: () => subs.forEach((f) => f()),
    toTitle: () => void calls.push("toTitle"),
    continueRun: () => (calls.push("continueRun"), true),
  };
  return s satisfies LifeStore & { calls: string[] };
}

const save = (day: number, rec: unknown = null): string => JSON.stringify({ v: 1, run: { day }, rec });

const env = (b: ReturnType<typeof browser>, storage: ReturnType<typeof memoryStore>, more: Partial<LifeEnv> = {}): LifeEnv => ({ win: b.win, doc: b.doc, storage, persist: null, coarse: false, ...more });

describe("the run through the page's life", () => {
  it("is stale when another tab moved the slot while it was hidden, so its last write is not made over the newer save", () => {
    const storage = memoryStore();
    storage.setItem(SAVE_KEY, save(3));
    const b = browser();
    const life = keepRun(lifeStore("encounter"), env(b, storage));
    b.hide();
    expect(life.stale()).toBe(false);
    // Another tab plays on.
    storage.setItem(SAVE_KEY, save(4));
    expect(life.stale()).toBe(true);
    // main.tsx: a hidden page writes its record only when it is not stale; the newer save stands.
    if (!life.stale()) storage.setItem(SAVE_KEY, save(3));
    expect(JSON.parse(storage.getItem(SAVE_KEY)!).run.day).toBe(4);
  });

  it("follows the newer save when shown again, back into the run it holds", () => {
    const storage = memoryStore();
    storage.setItem(SAVE_KEY, save(3));
    const b = browser();
    const store = lifeStore("encounter");
    const life = keepRun(store, env(b, storage));
    b.hide();
    storage.setItem(SAVE_KEY, save(5));
    b.show();
    expect(store.calls).toEqual(["toTitle", "continueRun"]);
    expect(life.stale()).toBe(false);
  });
});
