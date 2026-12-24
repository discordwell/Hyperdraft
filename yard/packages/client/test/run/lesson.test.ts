// The tutorial on the page (run/teach): it opens where it is asked for and nowhere by itself; each position says what to
// do, then what came of it, with AGAIN after a wrong turn and LEAVE until the last is played; and taken to its end or left,
// it leads to the title, or back to the run it was asked for in.

import { beforeAll, describe, expect, it } from "vitest";
import { actionKey, spendAction } from "@yard/core";
import { noir } from "@yard/content-noir";
import { pressTitle } from "../../src/run/Title.tsx";
import { again, leave, lessonNow, next, startLessons } from "../../src/run/teach/course.ts";
import { knows } from "../../src/run/hub/teaching.ts";
import { Store } from "../../src/shared/app/store.ts";
import { memoryStore } from "../../src/shared/session/save.ts";
import { closedAt } from "../../src/shared/layout/closed.ts";
import { frameOf } from "../../src/shared/layout/screens.ts";
import { ManualClock } from "../../src/shared/timeline/clock.ts";
import { assets, render, tagsWith } from "../encounter/helpers.ts";

const END = actionKey(spendAction([]));

function page(storage = memoryStore()) {
  const clock = new ManualClock();
  const store = new Store({ game: noir, clock, storage, strict: true, randomSeed: () => 1 });
  store.setSettings({ speed: "instant" });
  const press = (key: string) => {
    store.press(key);
    store.timeline.finish();
    clock.advance(400);
  };
  /** The asked turn, as the lesson's own way has it. */
  const solve = () => lessonNow(store, store.getSnapshot())!.lesson.way.forEach((a) => press(actionKey(a)));
  return { store, clock, storage, press, solve, now: () => lessonNow(store, store.getSnapshot()) };
}
const has = (markup: string, control: string) => tagsWith(markup, { "data-control": control }).length;

beforeAll(assets);

describe("the tutorial", () => {
  it("never opens by itself: the first run of a browser that has never played begins with the run", () => {
    for (const difficulty of ["regular", "hard"] as const) {
      const { store } = page();
      pressTitle(store, difficulty);
      expect(store.getSnapshot()).toMatchObject({ mode: "run", screen: "encounter" });
      expect(store.getSnapshot().obs!.run.difficulty).toBe(difficulty);
    }
  });

  it("has its name on it and a way out from its first moment, which leads to the title with REGULAR lit", () => {
    const { store, storage } = page();
    pressTitle(store, "tutorial");
    const markup = render(store);
    expect(markup).toContain("TUTORIAL");
    expect(has(markup, "lesson-skip")).toBe(1);
    leave(store);
    for (const s of [store, page(storage).store]) {
      expect(s.getSnapshot().screen).toBe("title");
      expect(tagsWith(render(s), { "data-first": "" }).map((t) => /data-control="([^"]+)"/.exec(t)![1])).toEqual(["regular"]);
    }
  });

  // Regression (a first half hour, 2026-12-24): the page loaded again in the lesson had forgotten it, and the title offered
  // a new run as if the lesson had been taken.
  it("goes on where he stood when the page is loaded again in it, and from the start once he has left it", () => {
    const first = page();
    pressTitle(first.store, "tutorial");
    first.solve();
    next(first.store);
    expect(first.now()!.at).toBe(1);
    const second = page(first.storage);
    expect(tagsWith(render(second.store), { "data-first": "" }).map((t) => /data-control="([^"]+)"/.exec(t)![1])).toEqual(["tutorial"]);
    pressTitle(second.store, "tutorial");
    expect(second.now()).toMatchObject({ at: 1, right: null });
    leave(second.store);
    const third = page(first.storage);
    pressTitle(third.store, "tutorial");
    expect(third.now()!.at).toBe(0);
  });
});

describe("a position", () => {
  it("says what to do, and what came of it once the turn is played", () => {
    const { store, solve, press, now } = page();
    startLessons(store, "title");
    const { lesson } = now()!;
    let markup = render(store);
    expect(markup).toContain(lesson.asks);
    expect(markup).toContain('data-teach-leader="true"');
    expect([has(markup, "lesson-skip"), has(markup, "lesson-again"), has(markup, "lesson-next")]).toEqual([1, 0, 0]);
    press(END);
    markup = render(store);
    expect(markup).toContain(lesson.wrong.replace("'", "&#x27;"));
    expect([has(markup, "lesson-skip"), has(markup, "lesson-again"), has(markup, "lesson-next")]).toEqual([1, 1, 1]);
    again(store);
    expect(now()).toMatchObject({ at: 0, right: null });
    solve();
    markup = render(store);
    expect(markup).toContain(lesson.answer);
    expect([has(markup, "lesson-skip"), has(markup, "lesson-again"), has(markup, "lesson-next")]).toEqual([1, 0, 1]);
  });

  // A new player, 2026-12-23: "ALL lesson closers half hidden", under the closed case's file and its stamp.
  it.each([[1728, 934], [1024, 768], [844, 390]])("says its last words clear of the closed file and its stamp, at %i by %i", (w, h) => {
    const frame = frameOf({ w, h });
    if (!frame.ok) throw new Error("no frame");
    const p = page();
    startLessons(p.store, "title");
    p.solve();
    const [guide] = tagsWith(render(p.store, frame.frame), { "data-region": "guide" });
    const { file, stamp } = closedAt({ w, h }, true);
    // How far the stamp reaches: half its turned length to the left, and down half its letters too.
    const half = stamp.letters * 2.4;
    const foot = stamp.y + stamp.letters * 0.65 + half * Math.sin((-stamp.turn * Math.PI) / 180);
    const [left, top, width] = ["left", "top", "width"].map((k) => Number(new RegExp(`[;"]${k}:([\\d.]+)px`).exec(guide!)![1])) as [number, number, number];
    expect(top).toBeGreaterThan(file.y + file.h);
    expect(left + width <= stamp.x - half || top >= foot, `words ${left} to ${left + width} from ${top}`).toBe(true);
  });

  it("marks its way only after a wrong turn, but for the first two, which show how a card is played and spent", () => {
    const { store, press, now } = page();
    startLessons(store, "title");
    for (let i = 0; i < 6; i++) {
      expect(store.getSnapshot().suggested !== null, `lesson ${i + 1}`).toBe(i < 2);
      press(END);
      expect(now()!.right).toBe(false);
      again(store);
      expect(store.getSnapshot().suggested).not.toBeNull();
      if (i < 5) next(store);
    }
  });
});

describe("the end of the lesson", () => {
  const through = (p: ReturnType<typeof page>) => {
    for (let i = 0; i < 6; i++) {
      p.solve();
      expect(p.now(), `lesson ${i + 1}`).toMatchObject({ at: i, right: true });
      if (i < 5) next(p.store);
    }
  };

  it("is the case closing on the board, then the title, and the first run after it tells the prologue once", () => {
    const p = page();
    startLessons(p.store, "title");
    through(p);
    const markup = render(p.store);
    expect([has(markup, "lesson-skip"), has(markup, "lesson-next"), has(markup, "lesson-title")]).toEqual([0, 1, 0]);
    next(p.store);
    expect(p.store.getSnapshot().screen).toBe("title");
    const opening = () => {
      const beats: string[] = [];
      for (let i = 0; i < 12 && p.store.getSnapshot().prologue !== null; i++) {
        beats.push(p.store.getSnapshot().prologue!.phase);
        p.store.advancePrologue();
      }
      return beats;
    };
    p.store.startRun("regular");
    expect(p.store.getSnapshot()).toMatchObject({ mode: "run", screen: "encounter" });
    expect(opening()).toContain("panel");
    // Back for the other one, a minute later: its pictures are not turned over again.
    p.store.toTitle();
    p.store.startRun("hard");
    expect(p.store.getSnapshot().obs?.run.difficulty).toBe("hard");
    expect(opening()).not.toContain("panel");
    // What it showed is not said again in the margin of the first fight.
    for (const id of ["step", "spend", "wave", "hunch"]) expect(knows(p.store.getSnapshot(), id), id).toBe(true);
  });

  it("never throws away a run that is saved", () => {
    const p = page();
    p.store.newRun("regular", { seed: 7 });
    const run = p.store.getSnapshot().obs;
    p.store.toTitle();
    startLessons(p.store, "title");
    through(p);
    next(p.store);
    expect(p.store.getSnapshot()).toMatchObject({ screen: "title", save: { kind: "ok" } });
    startLessons(p.store, "run");
    through(p);
    expect(render(p.store)).toContain(">BACK TO THE RUN<");
    next(p.store);
    expect(p.store.getSnapshot().mode).toBe("run");
    expect(p.store.getSnapshot().obs).toEqual(run);
  });

  it("says on a phone what a finger does, and has its way out beside the corner's signs, clear of the card he picks up", () => {
    const frame = frameOf({ w: 844, h: 390 });
    if (!frame.ok) throw new Error("no frame");
    const { store } = page();
    startLessons(store, "title");
    const said = (markup: string) => /data-region="guide".*?<\/aside>/s.exec(markup)![0];
    const [desk, phone] = [render(store), render(store, frame.frame)];
    expect(said(desk)).toContain("Drag Jab onto it.");
    expect(said(phone)).toContain("Tap Jab, then PLAY.");
    expect(said(phone)).not.toContain("Drag");
    expect([has(said(desk), "lesson-skip"), has(said(phone), "lesson-skip"), has(phone, "lesson-skip")]).toEqual([1, 0, 1]);
  });

  it("lets a card picked up on a phone, and what plays it, lie over its words", () => {
    const frame = frameOf({ w: 844, h: 390 });
    if (!frame.ok) throw new Error("no frame");
    const { store, now } = page();
    startLessons(store, "title");
    store.select(now()!.lesson.way.flatMap((a) => (a.t === "play" ? [a.card] : []))[0]!);
    const markup = render(store, frame.frame);
    const layer = (attr: string): number => {
      const [, less] = /z-index:(?:calc\()?var\(--z-preview\)(?: - (\d+)\))?/.exec(new RegExp(`<[a-z]+ [^>]*${attr}[^>]*>`).exec(markup)![0])!;
      return -Number(less ?? 0);
    };
    for (const attr of ["data-region=\"raised-card\"", "data-card-controls"]) expect(layer(attr), attr).toBeGreaterThan(layer("data-region=\"guide\""));
  });
});
