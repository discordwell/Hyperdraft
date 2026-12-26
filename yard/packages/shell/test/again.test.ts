// The way to the next run (2026-12-22: the next run was three presses away, each time): the new-run page
// opens on the difficulty this browser started last, and an ending's one control starts the next run at once on the
// difficulty just played, without the run's introduction.

import { createElement } from "react";
import { describe, expect, it } from "vitest";
import { NewRun } from "../src/app/NewRun.tsx";
import { INERT_MS } from "../src/app/store.ts";
import { memoryStore } from "../src/session/save.ts";
import { tiny } from "./fixture/game.tsx";
import { choose, rand, render, tagsWith, testStore } from "./helpers.ts";

const withIntro = { ...tiny, words: { ...tiny.words, intro: { lines: ["You are the courier."], who: "the courier", doing: "carrying a letter" } } };

/** The difficulty the new-run page has chosen as it opens. */
const chosen = (storage: ReturnType<typeof memoryStore>): string[] => {
  const markup = render(testStore({ storage }).store, createElement(NewRun));
  return ["regular", "hard"].filter((d) => tagsWith(markup, { "data-setting": `difficulty-${d}`, "aria-checked": "true" }).length === 1);
};

describe("the new-run page", () => {
  it("opens on Regular for someone new, and on what was started last ever after", () => {
    const storage = memoryStore();
    expect(chosen(storage)).toEqual(["regular"]);
    testStore({ storage }).store.newRun("hard");
    expect(chosen(storage)).toEqual(["hard"]);
    testStore({ storage }).store.newRun("regular");
    expect(chosen(storage)).toEqual(["regular"]);
  });
});

describe("an ending's way on", () => {
  it("starts the next run on the same difficulty, with no introduction, where START shows it", () => {
    const { store, clock } = testStore({ game: withIntro });
    store.send({ kind: "newRun", difficulty: "hard", variant: null });
    expect(store.getSnapshot().shell.intro).toBe(true);
    store.closeIntro();
    const r = rand(5);
    for (let i = 0; i < 400 && store.getSnapshot().legal.length > 0; i++) {
      store.press(choose("greedy", store.getSnapshot().legal, r));
      clock.advance(INERT_MS + 1);
    }
    expect(store.getSnapshot().legal).toEqual([]);
    const before = store.getSnapshot().shell.session;
    expect(store.send({ kind: "newRun", difficulty: "hard", variant: null, again: true })).toBeNull();
    const s = store.getSnapshot();
    expect(s.shell).toMatchObject({ screen: "game", intro: false, session: before + 1 });
    expect(s.legal.length).toBeGreaterThan(0);
    expect(store.lastDifficulty).toBe("hard");
  });

  it("takes no press while the last replay plays or in the still moment after it", () => {
    const { store, clock } = testStore({ speed: "normal" });
    store.newRun("regular", { seed: 1 });
    store.press("end");
    const again = () => store.send({ kind: "newRun", difficulty: "regular", variant: null, again: true });
    expect(again()).toBe("inert");
    store.skip();
    store.skip();
    expect(store.getSnapshot().shell.inert).toBe(true);
    expect(again()).toBe("inert");
    clock.advance(INERT_MS + 1);
    expect(again()).toBeNull();
  });
});
