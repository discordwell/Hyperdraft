// The run's introduction (game.ts `Intro`; L109, the owner 2026-12-06: "The game needs an intro"): a new run of a game
// that declares one opens it over the run's first page, a press closes it, a fixture never opens it, and the frame tag
// `intro` opens it for the graphics loop. A game with none is drawn as before.

import { describe, expect, it } from "vitest";
import { introPages } from "../src/game.ts";
import { withIntroPages } from "../src/hooks/hooks.ts";
import { tiny } from "./fixture/game.tsx";
import { testStore } from "./helpers.ts";

const withIntro = { ...tiny, words: { ...tiny.words, intro: { lines: ["You are the courier.", "Carry the letter to the last town."], who: "the courier", doing: "carrying the letter to the last town" } } };

describe("the run's introduction", () => {
  it("opens over a new run of a game that declares one, and a press closes it", () => {
    const { store } = testStore({ game: withIntro });
    store.newRun("regular");
    expect(store.getSnapshot().shell.intro).toBe(true);
    store.closeIntro();
    expect(store.getSnapshot().shell.intro).toBe(false);
  });

  it("never opens for a game with none, nor over a fixture until a frame's tag asks", () => {
    const plain = testStore();
    plain.store.newRun("regular");
    expect(plain.store.getSnapshot().shell.intro).toBe(false);
    const { store } = testStore({ game: withIntro });
    store.newRun("regular", { mode: "fixture" });
    expect(store.getSnapshot().shell.intro).toBe(false);
    store.openIntro();
    expect(store.getSnapshot().shell.intro).toBe(true);
    store.toTitle();
    expect(store.getSnapshot().shell.intro).toBe(false);
  });
});

// The pictured intro (BRIEF 5.24, the owner: "Give me an actual intro ... a couple of screens for cutscenes"): its pages
// drawn one after another, each press going on to the next and the last into the run; a frame of each page recorded.
const pictured = {
  ...tiny,
  words: {
    ...tiny.words,
    intro: { pages: [{ picture: "intro.road", lines: ["You are the courier."] }, { picture: "intro.town", lines: ["Carry the letter to the last town."] }], who: "the courier", doing: "carrying the letter to the last town" },
  },
};

describe("the pictured introduction", () => {
  it("goes on page by page, and from its last page into the run", () => {
    const { store } = testStore({ game: pictured });
    store.newRun("regular");
    expect([store.getSnapshot().shell.intro, store.getSnapshot().shell.introPage]).toEqual([true, 0]);
    store.introOn();
    expect([store.getSnapshot().shell.intro, store.getSnapshot().shell.introPage]).toEqual([true, 1]);
    store.introOn();
    expect([store.getSnapshot().shell.intro, store.getSnapshot().shell.introPage]).toEqual([false, 0]);
  });

  it("opens at the page a frame asks, never past the last", () => {
    const { store } = testStore({ game: pictured });
    store.newRun("regular", { mode: "fixture" });
    store.openIntro(1);
    expect(store.getSnapshot().shell.introPage).toBe(1);
    store.openIntro(9);
    expect(store.getSnapshot().shell.introPage).toBe(1);
  });

  it("draws an intro of lines as one page with no picture", () => {
    expect(introPages(withIntro.words.intro)).toEqual([{ picture: null, lines: withIntro.words.intro.lines }]);
  });

  it("records a frame of every page past the first, copied from the game's intro frame", () => {
    const frames = [{ id: "a", tags: ["page:fight"], save: 1 }, { id: "b", tags: ["page:fight", "intro"], save: 2 }];
    expect(withIntroPages(frames, pictured.words.intro).map((f) => [f.id, f.tags.join(" ")])).toEqual([["a", "page:fight"], ["b", "page:fight intro"], ["b#intro-2", "page:fight intro intro-page:2"]]);
    expect(withIntroPages(frames, withIntro.words.intro)).toBe(frames);
  });
});

// The graphics loop on each variant (F4's job: "the graphics loops on each variant", refused while a page opened under
// `?variant=` drew the base's states): the page hands its variant to the game's scripted frames.
describe("the page's variant", () => {
  it("is the one its scripted frames are asked for", () => {
    const asked: (string | null | undefined)[] = [];
    const spy = { ...tiny, frames: { ...tiny.frames, scripted: (v?: string | null) => (asked.push(v), tiny.frames.scripted(v)) } };
    const { store } = testStore({ game: spy, variant: "sharp" });
    expect(store.pageVariantName()).toBe("sharp");
    spy.frames.scripted(store.pageVariantName());
    expect(asked).toEqual(["sharp"]);
    expect(testStore({ game: spy, variant: "nonesuch" }).store.pageVariantName()).toBeNull();
  });
});
