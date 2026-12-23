// How often the player of src/deck-trials.ts, as it ships, finds two cards that work only together, over many starts. The
// deck is a middling one, so the pair is worth a tenth to a fifth of a health bar a fight and luck can hide it.

import { describe, expect, it } from "vitest";
import { answersTo, plain, tookWith, withHome } from "./deck-trials-run.ts";
import { KEY, LOCK, STONE } from "./shelf-game.ts";

const STARTS = 12;

describe("a card that pays only beside another", () => {
  it("is taken in most starts where the other is owned and at home, and that comes in with it", () => {
    const found = answersTo(withHome(LOCK, ...plain), [KEY], STARTS).filter((w) => tookWith(w, KEY, LOCK));
    expect(found.length).toBeGreaterThanOrEqual(9);
  });

  it("is passed in every start where the other is not owned", () => {
    expect(answersTo(withHome(STONE, ...plain), [KEY], STARTS).map((w) => w.answers)).toEqual(Array(STARTS).fill(["skipCard"]));
  });
});
