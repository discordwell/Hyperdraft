// The count under the piano: which signs stand there, and what pointing at one says.

import { expect, test } from "vitest";
import { countedIn } from "../fight/counts.ts";
import { landing } from "./landing.ts";

test("a count is shown where a key of the deck counts it, and nowhere else", () => {
  const shown = (...keys: readonly string[]): readonly string[] => countedIn(landing([7, 7], [["sitter", 4]], keys)).map((c) => c.what);
  expect([shown("brace", "toolbox", "geton"), shown("myback", "guilt"), shown("tune", "encore", "seasick")]).toEqual([[], ["rung"], ["swing", "music"]]);
});
test("pointing at it says what each key that counts it is worth now", () => {
  const f = landing([7, 7], [["sitter", 4]], ["seasick", "seasick+", "seasick"]);
  const [c] = countedIn({ ...f, made: { ...f.made, swing: 2 } });
  expect([c!.title, c!.line]).toEqual(["Swings: 2", "How often you threw them the other way than the time before. Seasick 10 and 24 for each: 58 now. Seasick+ 14 and 33 for each: 80 now."]);
});
