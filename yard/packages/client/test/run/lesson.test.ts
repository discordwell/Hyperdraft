// The tutorial on the page (run/teach): it opens where it is asked for and nowhere by itself; it has its way out until the
// last is played; and taken to its end or left, it leads to the title, or back to the run it was asked for in.

import { beforeAll, describe, expect, it } from "vitest";
import { actionKey } from "@yard/core";
import { noir } from "@yard/content-noir";
import { pressTitle } from "../../src/run/Title.tsx";
import { leave, lessonNow, next, startLessons } from "../../src/run/teach/course.ts";
import { memoryStore } from "../../src/shared/session/save.ts";
import type { Store } from "../../src/shared/app/store.ts";
import { assets, phoneFrame, render, tagsWith } from "../encounter/helpers.ts";
import { testStore } from "../shared/store-runs.ts";

function page(storage = memoryStore()) {
  const { store, clock } = testStore(noir, storage);
  const now = () => lessonNow(store, store.getSnapshot());
  /** The asked turn, as the lesson's own way has it. */
  const solve = () => now()!.lesson.way.forEach((a) => {
    store.press(actionKey(a));
    store.timeline.finish();
    clock.advance(400);
  });
  const through = () => {
    for (let i = 0; i < 6; i++) {
      solve();
      expect(now(), `lesson ${i + 1}`).toMatchObject({ at: i, right: true });
      if (i < 5) next(store);
    }
  };
  return { store, storage, solve, through, now };
}
const has = (markup: string, control: string) => tagsWith(markup, { "data-control": control }).length;
const lit = (store: Store) => tagsWith(render(store), { "data-first": "" }).map((t) => /data-control="([^"]+)"/.exec(t)![1]);

beforeAll(assets);

describe("the tutorial", () => {
  it("has a way out from its first moment, which leads to the title with REGULAR lit", () => {
    const { store, storage } = page();
    pressTitle(store, "tutorial");
    expect(has(render(store), "lesson-skip")).toBe(1);
    leave(store);
    for (const s of [store, page(storage).store]) expect([s.getSnapshot().screen, lit(s)]).toEqual(["title", ["regular"]]);
  });

  // Regression (a first half hour, 2026-12-24): the page loaded again in the lesson had forgotten it, and the title offered
  // a new run as if the lesson had been taken.
  it("goes on where he stood when the page is loaded again in it, and from the start once he has left it", () => {
    const first = page();
    pressTitle(first.store, "tutorial");
    first.solve();
    next(first.store);
    const second = page(first.storage);
    expect(lit(second.store)).toEqual(["tutorial"]);
    pressTitle(second.store, "tutorial");
    expect(second.now()).toMatchObject({ at: 1, right: null });
    leave(second.store);
    const third = page(first.storage);
    pressTitle(third.store, "tutorial");
    expect(third.now()!.at).toBe(0);
  });

  it("ends on the title, and of the runs after it the first alone turns over the pictures", () => {
    const { store, through } = page();
    startLessons(store, "title");
    through();
    const markup = render(store);
    expect([has(markup, "lesson-skip"), has(markup, "lesson-next")]).toEqual([0, 1]);
    next(store);
    for (const [difficulty, pictures] of [["regular", true], ["hard", false]] as const) {
      expect(store.getSnapshot().screen).toBe("title");
      store.startRun(difficulty);
      const beats: string[] = [];
      for (let i = 0; i < 12 && store.getSnapshot().prologue !== null; i++) {
        beats.push(store.getSnapshot().prologue!.phase);
        store.advancePrologue();
      }
      expect(beats.includes("panel"), difficulty).toBe(pictures);
      expect(store.getSnapshot()).toMatchObject({ mode: "run", screen: "encounter" });
      store.toTitle();
    }
  });

  it("never throws away a run that is saved", () => {
    const { store, through } = page();
    store.newRun("regular", { seed: 7 });
    const run = store.getSnapshot().obs;
    store.toTitle();
    startLessons(store, "title");
    through();
    next(store);
    expect(store.getSnapshot()).toMatchObject({ screen: "title", save: { kind: "ok" } });
    startLessons(store, "run");
    through();
    next(store);
    expect(store.getSnapshot()).toMatchObject({ mode: "run", obs: run });
  });

  it("says on a phone what a finger does, with its way out beside the corner's signs, clear of the card he picks up", () => {
    const { store } = page();
    startLessons(store, "title");
    const said = (markup: string) => /data-region="guide".*?<\/aside>/s.exec(markup)![0];
    const [desk, phone] = [render(store), render(store, phoneFrame())];
    expect(said(desk)).toContain("Drag Jab onto it.");
    expect(said(phone)).toContain("Tap Jab, then PLAY.");
    expect(said(phone)).not.toContain("Drag");
    expect([has(said(desk), "lesson-skip"), has(said(phone), "lesson-skip"), has(phone, "lesson-skip")]).toEqual([1, 0, 1]);
  });
});
