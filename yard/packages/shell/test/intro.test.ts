// The run's introduction (game.ts `Intro`; L109, the owner 2026-12-06: "The game needs an intro"): a new run of a game
// that declares one opens it over the run's first page, a press closes it, a fixture never opens it, and the frame tag
// `intro` opens it for the graphics loop. A game with none is drawn as before.

import { createElement } from "react";
import { describe, expect, it } from "vitest";
import type { Intro } from "../src/game.ts";
import { introFacts } from "../src/game.ts";
import { IntroPanel } from "../src/app/Intro.tsx";
import { INTRO_OPEN } from "../src/app/store.ts";
import { introScreenOf } from "../src/page.ts";
import { tiny } from "./fixture/game.tsx";
import { boxAt, render, tagsWith, testStore } from "./helpers.ts";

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

// Asks T2-intro-pictures (the second and third games' story stages, 2026-12-10; BRIEF 5.24, the owner: "Give me an
// actual intro... a couple of screens for cutscenes"): an introduction of screens, each a picture and its lines, drawn
// one at a time, with one control to go on and one to skip; a game that gives only lines is drawn as before.
const screens: Intro = {
  screens: [
    { picture: "panel/road", lines: ["You are the courier."] },
    { picture: "panel/town", lines: ["The road runs to the last town."] },
    { picture: "panel/gate", lines: ["Carry the letter through its gate.", { by: "The Gatekeeper", text: "Nobody passes at night." }] },
  ],
  who: "the courier",
  doing: "carrying the letter to the last town",
};
const withScreens = { ...tiny, words: { ...tiny.words, intro: screens } };

describe("an introduction of screens", () => {
  it("goes on a screen at a press, closes past its last, skips from any, and Escape skips", () => {
    const { store } = testStore({ game: withScreens });
    store.newRun("regular");
    const at = () => (store.getSnapshot().shell.intro ? store.getSnapshot().shell.introAt : null);
    expect(at()).toBe(0);
    store.introOn();
    expect(at()).toBe(1);
    store.introOn();
    expect(at()).toBe(2);
    store.introOn();
    expect(at()).toBeNull();
    store.openIntro(1);
    store.closeIntro();
    expect(at()).toBeNull();
    store.openIntro(9);
    expect(at()).toBe(2);
    store.cancel();
    expect(at()).toBeNull();
    // An intro of one page of words closes at the first press, as before.
    const lines = testStore({ game: { ...tiny, words: { ...tiny.words, intro: { lines: ["You are the courier."], who: "the courier", doing: "carrying the letter" } } } }).store;
    lines.newRun("regular");
    lines.introOn();
    expect(lines.getSnapshot().shell.intro).toBe(false);
  });

  it("takes no action and undoes nothing behind it, whatever presses the page under it", () => {
    const { store } = testStore({ game: withScreens });
    store.newRun("regular", { seed: 1, mode: "fixture" });
    const play = store.getSnapshot().legal.find((l) => l.key.startsWith("play:"))!;
    expect(store.press(play.key)).toBeNull();
    const r = store.currentSession()!.revision;
    store.openIntro();
    const next = store.getSnapshot().legal.find((l) => l.key.startsWith("play:") || l.key.startsWith("end"))!;
    expect(store.press(next.key)).toBe(INTRO_OPEN);
    expect(store.undo()).toBe(false);
    expect(store.currentSession()!.revision).toBe(r);
    store.closeIntro();
    expect(store.undo()).toBe(true);
  });

  it("draws one screen: its picture (a stand-in with none), its lines and who says them, SKIP, then CONTINUE last", () => {
    const { store } = testStore({ game: withScreens });
    const page = (at: number) => render(store, createElement(IntroPanel, { intro: screens, at, box: boxAt(1024, 768), level: "off", onGo: () => {}, onSkip: () => {} }));
    const third = page(2);
    expect(tagsWith(third, { "data-region": "intro", "data-intro-screen": "3", "data-intro-screens": "3" })).toHaveLength(1);
    expect(tagsWith(third, { "data-art": "panel/gate", "data-art-status": "drawn" })).toHaveLength(1);
    expect(third).not.toContain("panel/road");
    expect(third).toMatch(/<span[^>]*data-words="screen"[^>]*>The Gatekeeper<\/span><p[^>]*data-words="story"[^>]*>Nobody passes at night\.<\/p>/);
    expect([...third.matchAll(/data-move-on="([^"]+)"/g)].map((m) => m[1])).toEqual(["intro-skip", "intro"]);
    expect(page(0)).toContain(">You are the courier.</p>");
    // One page of words is drawn as before: every line, one CONTINUE, no picture and no SKIP.
    const words = render(store, createElement(IntroPanel, { intro: { lines: ["One.", "Two."], who: "w", doing: "d" }, at: 0, box: boxAt(1024, 768), level: "off", onGo: () => {}, onSkip: () => {} }));
    expect([...words.matchAll(/data-words="story"[^>]*>([^<]*)</g)].map((m) => m[1])).toEqual(["One.", "Two."]);
    expect(words).not.toMatch(/data-art=|intro-skip|data-intro-screens/);
  });

  it("says in the page's facts every screen, the one drawn, and whether its picture is a stand-in", () => {
    const none = { picture: () => null };
    expect(introFacts(screens, 1, none)).toEqual({
      who: "the courier",
      doing: "carrying the letter to the last town",
      screens: [
        { picture: "panel/road", lines: [{ by: null, text: "You are the courier." }] },
        { picture: "panel/town", lines: [{ by: null, text: "The road runs to the last town." }] },
        { picture: "panel/gate", lines: [{ by: null, text: "Carry the letter through its gate." }, { by: "The Gatekeeper", text: "Nobody passes at night." }] },
      ],
      at: 1,
      standIn: true,
    });
    expect(introFacts(screens, 1, { picture: (k) => (k === "panel/town" ? "town.webp" : null) }).standIn).toBe(false);
    // One page of words says what it always said.
    expect(introFacts({ lines: ["x"], who: "w", doing: "d" }, 0, none)).toEqual({ who: "w", doing: "d" });
    expect([[], ["intro"], ["intro", "intro-screen:3"], ["intro-screen:0"]].map(introScreenOf)).toEqual([0, 0, 2, 0]);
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
