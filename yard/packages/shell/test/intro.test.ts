// The run's introduction (game.ts `Intro`; L109, the owner 2026-12-06: "The game needs an intro"): a new run of a game
// that declares one opens it over the run's first page, a press closes it, a fixture never opens it, and the frame tag
// `intro` opens it for the graphics loop. A game with none is drawn as before.

import { createElement } from "react";
import { describe, expect, it } from "vitest";
import type { Intro } from "../src/game.ts";
import { introFacts } from "../src/game.ts";
import { IntroPanel, introLayout, linesRoom } from "../src/app/Intro.tsx";
import { INTRO_OPEN } from "../src/app/store.ts";
import { boxFor } from "../src/layout/screens.ts";
import { introScreenOf } from "../src/page.ts";
import { memoryStore } from "../src/session/save.ts";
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

// Its pictures are fetched before the fight's behind it (main.tsx), so whoever orders them must know which are still to come.
it("names the pictures still to come: on a title that opens a first run with it, and after the screen it stands on", () => {
  const screens = [{ picture: "panel/one", lines: ["One."] }, { picture: "panel/two", lines: ["Two."] }, { picture: "panel/three", lines: ["Three."] }] as const;
  const { store } = testStore({ game: { ...withIntro, words: { ...withIntro.words, intro: { who: "a", doing: "b", screens } } }, storage: memoryStore() });
  expect(store.storyNext).toEqual(["panel/one", "panel/two", "panel/three"]);
  store.newRun("regular", { seed: 1 });
  expect(store.storyNext).toEqual(["panel/two", "panel/three"]);
  store.introOn();
  expect(store.storyNext).toEqual(["panel/three"]);
  store.closeIntro();
  expect(store.storyNext).toEqual([]);
  // A run is behind him: the next begins without it.
  store.newRun("regular", { seed: 2 });
  store.toTitle();
  expect(store.storyNext).toEqual([]);
});

it("read on the title, goes on with what the story has shown since; over a run it is the introduction alone", () => {
  const screens = [{ picture: "panel/one", lines: ["One."] }] as const;
  const since = [{ picture: "scene/after", lines: ["Later."] }];
  const game = { ...withIntro, words: { ...withIntro.words, intro: { who: "a", doing: "b", screens } }, storySince: () => since };
  const { store } = testStore({ game, storage: memoryStore() });
  store.newRun("regular", { seed: 1 });
  expect(store.intro?.screens).toEqual(screens);
  store.closeIntro();
  store.newRun("regular", { seed: 2 });
  store.toTitle();
  store.openIntro();
  expect(store.intro?.screens).toEqual([...screens, ...since]);
  store.introOn();
  expect([store.getSnapshot().shell.intro, store.getSnapshot().shell.introAt]).toEqual([true, 1]);
  store.introOn();
  expect([store.getSnapshot().shell.intro, store.getSnapshot().shell.screen]).toEqual([false, "title"]);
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

describe("the pictures of a story's way", () => {
  it("are told once in a browser, by a run and no frame, and again once the story is asked for", () => {
    const { store } = testStore({ game: withScreens });
    const told = () => [...(store.getSnapshot().shell.told ?? [])];
    store.newRun("regular", { mode: "fixture" });
    store.send({ kind: "told", what: ["home"] });
    expect(told()).toEqual([]);
    store.newRun("regular");
    store.send({ kind: "told", what: ["home"] });
    expect(told()).toEqual(["home"]);
    store.newRun("regular");
    expect([told(), store.tells]).toEqual([["home"], true]);
    store.toTitle();
    store.readStory();
    expect(store.getSnapshot().shell.intro).toBe(true);
    store.closeIntro();
    expect(store.getSnapshot().shell.screen).toBe("title");
    store.newRun("regular", { intro: false });
    expect([told(), store.tells]).toEqual([[], false]);
  });
});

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
    const none = { picture: () => null, standIn: () => () => "<svg/>" };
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
    expect(introFacts(screens, 1, { ...none, picture: (k) => (k === "panel/town" ? "town.webp" : null) }).standIn).toBe(false);
    // Drawn on its own painting, it is the game's picture; with another painting in it, a stand-in still.
    const over = (file: string) => introFacts(screens, 1, { ...none, standIn: () => () => `<svg><image href="/assets/${file}"/></svg>` }).standIn;
    expect([over("panel.town-B1x9_q2Z.webp"), over("char.eel.idle-B1x9_q2Z.webp")]).toEqual([false, true]);
    // One page of words says what it always said.
    expect(introFacts({ lines: ["x"], who: "w", doing: "d" }, 0, none)).toEqual({ who: "w", doing: "d" });
    expect([[], ["intro"], ["intro", "intro-screen:3"], ["intro-screen:0"]].map(introScreenOf)).toEqual([0, 0, 2, 0]);
  });
});

// Regression (2026-12-22, seen on the live build at the owner's window, 1728 by 934): the first picture he ever saw ran up
// under the run's bar, a third of the page stood empty under its one line, and a painting wider than the frame lost its
// sides. A picture stands whole between the bar and its words, as large as that room gives.
describe("where an introduction's picture stands", () => {
  const barred: Intro = { ...screens, screens: [{ ...screens.screens![0], aspect: 1672 / 856 }, screens.screens![1]!, screens.screens![2]!], bar: 36, phoneBar: 48 };
  const phoneAt = (w: number, h: number) => {
    const b = boxFor({ w, h }, "phone", true);
    if (!b.ok) throw new Error(`no phone box at ${w} by ${h}`);
    return b.box;
  };
  const px = (tag: string, k: string): number => Number(new RegExp(`(?:^|[;"])${k}:([\\d.]+)px`).exec(tag)?.[1]);
  const drawn = (at: number, w: number, h: number) => {
    const box = h < 500 ? phoneAt(w, h) : boxAt(w, h);
    const page = render(testStore({ game: { ...tiny, words: { ...tiny.words, intro: barred } } }).store, createElement(IntroPanel, { intro: barred, at, box, level: "off", onGo: () => {}, onSkip: () => {} }));
    return { box, intro: tagsWith(page, { "data-region": "intro" })[0]!, picture: tagsWith(page, { "data-region": "intro-picture" })[0]! };
  };
  const shapes = [1672 / 856, 1672 / 941, 1672 / 941];

  it("is whole, under the bar and over its words, at his window and on a phone", () => {
    for (const [w, h] of [[1728, 934], [844, 390], [1024, 768]] as const)
      for (const at of [0, 1, 2]) {
        const { box, intro, picture } = drawn(at, w, h);
        const phone = box.form === "phone";
        const [pw, ph] = [px(picture, "width"), px(picture, "height")];
        const top = px(intro, "padding-top");
        expect(top).toBeGreaterThan(phone ? 48 : 36);
        // On the desk its lines and the controls stand under it; on a phone the lines stand beside it.
        const under = phone ? 44 : linesRoom(barred.screens![at]!) + 64;
        expect(top + ph + under, `${w} by ${h}, screen ${at + 1}`).toBeLessThanOrEqual(box.size.h);
        expect(pw).toBeLessThanOrEqual(box.size.w - 2 * px(intro, "padding"));
        expect(Math.abs(pw / ph - shapes[at]!), "the painting's own shape").toBeLessThan(0.02);
      }
  });

  it("is as large as its own words leave, and the controls stand still from screen to screen", () => {
    const size = boxAt(1728, 934).size;
    const at = [0, 1, 2].map((n) => introLayout(barred, n, size));
    // It fills the room one way or the other: down to its words, or from margin to margin.
    for (const [n, l] of at.entries()) expect(Math.min(size.h - (l.top + l.picture.h + 14 + linesRoom(barred.screens![n]!) + 64 + 28), size.w - 56 - l.picture.w)).toBeLessThan(2);
    expect(at[0]!.picture.h).toBeGreaterThan(at[2]!.picture.h);
    expect(new Set(at.map((l) => l.across)).size).toBe(1);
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
