// The run's introduction (game.ts `Intro`; L109, the owner 2026-12-06: "The game needs an intro"): a new run of a game
// that declares one opens it over the run's first page, a press closes it, a fixture never opens it, and the frame tag
// `intro` opens it for the graphics loop. A game with none is drawn as before.

import { describe, expect, it } from "vitest";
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
