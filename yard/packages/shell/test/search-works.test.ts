// The ask box's own search (src/wiki/search.ts) on "how does X work?": the question's verb is not Delve!'s term Work.
// Regression (2026-12-21): the page of the term Work answered it for 189 of Delve!'s 190 cards, trophies and foes.

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parseAskFile } from "../src/wiki/ask.ts";
import { answerLocal } from "../src/wiki/search.ts";

const delve = parseAskFile(JSON.parse(readFileSync(new URL("./fixture/delve-ask.json", import.meta.url), "utf8")))!;
const first = (q: string) => answerLocal(q, delve, null).pages[0];

describe("how does X work?", () => {
  it("is answered with X's own page, for every card, trophy and foe, however it is asked", () => {
    // A thing with the name of a term is the term's page (Cairn), and two things of one name are the first's.
    const terms = new Set(delve.pages.filter((p) => p.kind === "term").map((p) => p.title.toLowerCase()));
    const things = delve.pages.filter((p) => (p.kind === "card" || p.kind === "trophy" || p.kind === "foe") && !terms.has(p.title.toLowerCase()));
    expect(things.length).toBeGreaterThan(150);
    const titled = (id: string | undefined) => delve.pages.find((p) => p.id === id)?.title;
    for (const ways of [(x: string) => `how does ${x} work?`, (x: string) => `How does ${x} work`, (x: string) => `explain how ${x} works.`, (x: string) => `how do ${x} work together`])
      expect(things.filter((p) => titled(first(ways(p.title))) !== p.title).map((p) => ways(p.title))).toEqual([]);
  });

  it("is answered with a term's page where X is a term, Work's own among them", () => {
    for (const [q, page] of [
      ["how does Rise work?", "t:rise"],
      ["how do cracks work", "t:cracks"],
      ["how does a cairn work?", "t:cairn"],
      ["how does Work work?", "t:work"],
      ["how does the Work work?", "t:work"],
      ["what is a Work", "t:work"],
      ["what does Work do?", "t:work"],
      ["how do I skip Work?", "t:work"],
      ["how does a card act in a Work?", "t:work"],
    ] as const)
      expect(first(q), q).toBe(page);
  });
});
