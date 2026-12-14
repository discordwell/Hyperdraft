// What HARD says on the new-run page is the game's (ask T7-hard-healing: the shell said "less healing" for a game whose
// rests heal the same on both difficulties): a game's `words.hard`, else the shell's line.

import { createElement } from "react";
import { describe, expect, it } from "vitest";
import type { GameClient } from "../src/game.ts";
import { HARD_LINE, NewRun } from "../src/app/NewRun.tsx";
import type { TinyShape } from "./fixture/engine.ts";
import { tiny } from "./fixture/game.tsx";
import { render, testStore } from "./helpers.ts";

describe("the new-run page's HARD", () => {
  it("says what the game says Hard does, and the shell's line where it says nothing", () => {
    const said = testStore({ game: { ...tiny, words: { ...tiny.words, hard: "Harder fights." } } as GameClient<TinyShape> }).store;
    expect(render(said, createElement(NewRun))).toContain('data-tip-line="Harder fights."');
    expect(render(testStore().store, createElement(NewRun))).toContain(`data-tip-line="${HARD_LINE}"`);
  });
});
