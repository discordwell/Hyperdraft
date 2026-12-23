// The readings of a game's words that its own tests hold it to: rules text written by hand, the workshop's words, and the
// promises a test names.

import { describe, expect, it } from "vitest";
import { workshopFaults } from "../src/player-text-words.ts";
import { promisesNamed } from "../src/promise-examples.ts";
import { authoredText } from "../src/text-from-data.ts";

describe("rules text written beside an effect", () => {
  it("is found on a face and in a list, and a name is read as a name", () => {
    expect(authoredText({ a: { name: "Strike", base: { description: "Hit." }, steps: [{ rules: "x" }] } }, "cards").map((x) => x.path)).toEqual(["cards.a.base.description", "cards.a.steps[0].rules"]);
  });
});

describe("the workshop's words in a player's text", () => {
  const read = (...texts: string[]) => workshopFaults(texts.map((text, i) => ({ where: "abcdef"[i]!, text }))).map((x) => `${x.path}: ${/holds (.+) \("/.exec(x.message)![1]}`);

  it("are named by what the string holds, and a plain word is left alone", () => {
    expect(read("Draft beer for the house", "Built at G4 on 2026-12-09", "Strike (draft)")).toEqual(["b: a stage's name", "b: a date", "c: a state of the build"]);
  });

  // "the owner" and "ruling" alone were workshop words once, so a game whose people own shops and bars, or a ruling
  // family, failed on plain English.
  it("pass an owner in the game's world, and not the owner who decided", () => {
    expect(read("The bar's owner, the owner of the dog, wants it back", "The ruling family", "Kept because the owner asked for it", "The owner's number, kept").map((s) => s[0])).toEqual(["c", "d"]);
  });
});

describe("the promises a test names", () => {
  it("are read however a title says them", () => {
    expect(promisesNamed('it("promise 7: x"); describe("Promise 12"); it("promises 1 and 7"); it("promises 3, 4 and 5"); it("promise 23 and 4"); it("a promised land 9")')).toEqual([7, 12, 1, 7, 3, 4, 5, 23, 4]);
  });
});
