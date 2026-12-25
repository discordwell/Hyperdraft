// The run through the browser's life (session/lifecycle.ts): a tab put in the background and brought back follows a slot
// another tab moved while it was away, and never writes its older run over it. Regression (2026-12-19).

import { expect, it } from "vitest";
import { keepRun } from "../../src/shared/session/lifecycle.ts";
import { SAVE_KEY, memoryStore } from "../../src/shared/session/save.ts";

it("a tab that was hidden while another played on is stale, and goes on with the newer save when it is shown", () => {
  const storage = memoryStore(), save = (day: number) => storage.setItem(SAVE_KEY, JSON.stringify({ v: 1, run: { day }, rec: null }));
  const doc = Object.assign(new EventTarget(), { visibilityState: "visible", wasDiscarded: false });
  const turns = (visibilityState: string) => {
    doc.visibilityState = visibilityState;
    doc.dispatchEvent(new Event("visibilitychange"));
  };
  const did: string[] = [];
  save(3);
  const life = keepRun({ getSnapshot: () => ({ screen: "encounter", mode: "run" }), subscribe: () => () => {}, toTitle: () => void did.push("toTitle"), continueRun: () => (did.push("continueRun"), true) }, { win: new EventTarget(), doc, storage, persist: null, coarse: false });
  turns("hidden");
  expect(life.stale()).toBe(false);
  save(4);
  // main.tsx asks this before the hidden page's last write.
  expect(life.stale()).toBe(true);
  turns("visible");
  expect([did, life.stale()]).toEqual([["toTitle", "continueRun"], false]);
});
