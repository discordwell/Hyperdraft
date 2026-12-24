// The count under the piano: which signs stand there, and what pointing at one says.

import { expect, test } from "vitest";
import { furtherNow } from "../fight/beam.ts";
import { countedIn, heldIn } from "../fight/counts.ts";
import { act, landing } from "./landing.ts";

test("a count is shown where a key of the deck counts it, and nowhere else", () => {
  const shown = (...keys: readonly string[]): readonly string[] => countedIn(landing([7, 7], [["sitter", 4]], keys)).map((c) => c.what);
  expect([shown("brace", "toolbox", "geton"), shown("myback", "guilt"), shown("tune", "encore", "seasick")]).toEqual([[], ["rung"], ["swing", "music"]]);
});
test("how much more every slide counts now stands there, with what it comes from, and whether the first of the turn is made", () => {
  const f = landing([7, 7], [["sitter", 1, 400]], ["rock", "geton", "foot", "again", "shove"]), plate = (g: typeof f) => countedIn(g).find((c) => c.what === "slide");
  expect(plate(landing([7, 7], [["sitter", 4]], ["brace", "shove"]))).toBeUndefined();
  expect(plate(f)).toMatchObject({ n: 0, first: false });
  const both = act(act(f, "play:c1"), "play:c4"), shoved = act(both, "play:c5@w1");
  expect(plate(both)).toMatchObject({ n: furtherNow(both), first: false });
  expect(plate(shoved)).toMatchObject({ n: furtherNow(shoved), first: true });
  expect(plate(shoved)!.n!).toBeGreaterThan(plate(both)!.n!);
});
test("pointing at it says what each key that counts it is worth now", () => {
  const f = landing([7, 7], [["sitter", 4]], ["seasick", "seasick+", "seasick"]);
  const [c] = countedIn({ ...f, made: { ...f.made, swing: 2 } });
  expect([c!.title, c!.line]).toEqual(["Swings: 2", "How often you threw them the other way than the time before. Seasick 10 and 24 for each: 58 now. Seasick+ 14 and 33 for each: 80 now."]);
});
test("what holds for the fight stands there from the key on, also while nobody is there whom it is about", () => {
  const f = landing([7, 7], [["sitter", -1, 400]], ["heavier", "heavier+", "racket", "otherside"]), signs = (...keys: readonly string[]) => heldIn(keys.reduce((g, k) => act(g, k), f)).map((c) => [c.what, c.n]);
  expect([signs(), signs("play:c1"), signs("play:c2"), signs("play:c3", "play:c4")]).toEqual([[], [["heavy", null]], [["heavy", 1]], [["racket", 8], ["across", null]]]);
  const [racket] = heldIn(act({ ...f, made: { ...f.made, music: 2 } }, "play:c3"));
  expect(racket).toMatchObject({ n: 24, line: "The next crate that falls off takes 24 off everybody on the piano, and each one after it more." });
});
