// What the hand pass walks: each fight's hand once, and a card's ways to be played once a kind of place.
import { describe, expect, it } from "vitest";
import { fightFrames, wayKey } from "./hand-facts.ts";

const frame = (id: string, tags: readonly string[], save: unknown = { id }) => ({ id, tags, save });

describe("the hand pass's frames", () => {
  it("are the fights at rest, a save once", () => {
    const save = { hand: [1, 2] };
    const got = fightFrames([
      frame("fight", ["page:fight"], save),
      frame("fight-again", ["page:fight"], save),
      frame("fight-two", ["page:fight", "case:bell"]),
      frame("reward", ["page:reward"]),
      frame("intro", ["page:fight", "intro"]),
      frame("mid-play", ["page:fight", "staging"]),
      frame("names", ["page:fight", "names:on"]),
      frame("no-save", ["page:fight"], null),
    ]);
    expect(got.map((f) => f.id)).toEqual(["fight", "fight-two"]);
  });
});

describe("a card's ways to be played", () => {
  it("are one for each foe alike, and another where the kind of place differs or one foe is all there is", () => {
    const at = (name: string, ...to: string[]) => wayKey({ name, plays: to.map((t) => ({ to: t })) });
    expect(at("Strike", '[data-drop="enemy-1"]', '[data-drop="enemy-2"]')).toBe(at("Strike", '[data-drop="enemy-2"]', '[data-drop="enemy-3"]', '[data-drop="enemy-1"]'));
    expect(at("Strike", '[data-drop="enemy-1"]')).toBe(at("Strike", '[data-drop="enemy-2"]'));
    expect(at("Strike", '[data-drop="enemy-1"]')).not.toBe(at("Strike", '[data-drop="enemy-1"]', '[data-drop="enemy-2"]'));
    expect(at("Strike", '[data-drop="enemy-1"]')).not.toBe(at("Strike", '[data-drop="stage"]'));
    expect(at("Strike", '[data-drop="stage"]')).not.toBe(at("Guard", '[data-drop="stage"]'));
  });
});
