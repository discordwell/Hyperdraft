// Every place where a word's pattern matches in a text (src/match.ts `placesOf`). What counts as a word, and which of two
// that overlap is kept, is glossary.test.ts's and registry.test.ts's.

import { describe, expect, it } from "vitest";
import { findHits, formMatchers, placesOf } from "../src/match.ts";

describe("finding a pattern in a text", () => {
  // Regression (measured by a game with 1,351 patterns, 2026-12-24): a copy of each was made for every text, and compiled anew.
  it("runs the pattern itself and makes no copy of it", () => {
    let made = 0;
    class Counted extends RegExp {
      constructor(source: string | RegExp, flags?: string) {
        super(source, flags);
        made++;
      }
    }
    const words = [{ matchers: formMatchers(["block"]).map((re) => new Counted(re.source, re.flags)) }];
    expect(findHits(words, "Block 4, then block again.").map((h) => h.start)).toEqual([0, 14]);
    expect(findHits(words, "It blocks no block.").map((h) => h.start)).toEqual([13]);
    expect(made).toBe(1);
  });

  it("finds every place from the text's beginning, whatever was read before, and comes to an end where a match is empty", () => {
    const at = (re: RegExp, text: string) => placesOf(re, text).map((m) => m.index);
    const re = /a+/g;
    re.exec("xxaa");
    expect(at(re, "a baa")).toEqual([0, 3]);
    expect(at(re, "none")).toEqual([]);
    expect(at(/x*/g, "ax")).toEqual(["ax".matchAll(/x*/g)].flatMap((all) => [...all].map((m) => m.index)));
  });
});
