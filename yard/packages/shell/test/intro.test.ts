// The run's introduction (game.ts `Intro`; L109, the owner 2026-12-06: "The game needs an intro"): a new run of a game
// that declares one opens it over the run's first page, a press closes it, a fixture never opens it, and the frame tag
// `intro` opens it for the graphics loop. A game with none is drawn as before.

import { describe, expect, it } from "vitest";
import type { Intro } from "../src/game.ts";
import { INTRO_OPEN } from "../src/app/store.ts";
import { memoryStore } from "../src/session/save.ts";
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
});

// A critic of ten games' films and a lead, 2026-12-23: it stood before every new run, between the player and his first card.
it("opens by itself until a run is behind him; from then on the title has it for who asks", () => {
  const { store } = testStore({ game: withIntro, storage: memoryStore() });
  const drawn = () => [store.getSnapshot().shell.screen, store.getSnapshot().shell.intro];
  store.newRun("regular", { seed: 1 });
  expect([drawn(), store.story]).toEqual([["game", true], false]);
  store.closeIntro();
  store.newRun("regular", { seed: 2 });
  expect([drawn(), store.story]).toEqual([["game", false], true]);
  store.toTitle();
  store.openIntro();
  expect(drawn()).toEqual(["title", true]);
  store.introOn();
  expect(drawn()).toEqual(["title", false]);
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
});
