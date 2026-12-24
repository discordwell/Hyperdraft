// The ask box's own search (src/wiki/search.ts) on a question of what one term is and nothing more: its page's own words
// answer it, headed by its name, and the panel asks no model (wiki/Panel.tsx).
// Regression (2026-12-21, two released games' 84 terms, claude-haiku-4-5): on the site the model's answer took the place of
// the page's, and now and then it had lost the meaning ("What is Loud?": "A quiet card frightens nothing.") or told it
// wrong ("Spooked is a thing you can be."). The page's own answer to "what is Fright?" was the names of its 75 makers.

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { AskFile, AskPage } from "../../wiki/src/registry.ts";
import { parseAskFile } from "../src/wiki/ask.ts";
import { answerLocal } from "../src/wiki/search.ts";

const delve = parseAskFile(JSON.parse(readFileSync(new URL("./fixture/delve-ask.json", import.meta.url), "utf8")))!;
const terms = delve.pages.filter((p) => p.kind === "term");

/** The ways a player asks what a thing is, or how it works. */
const WAYS: readonly ((x: string) => string)[] = [
  (x) => `What is ${x}?`,
  (x) => `what's ${x.toLowerCase()}`,
  (x) => `what does ${x} do?`,
  (x) => `what does ${x} mean`,
  (x) => `how does ${x} work?`,
  (x) => `Explain ${x}.`,
  (x) => `explain how ${x} works`,
  (x) => `can you tell me about ${x} please?`,
  (x) => `${x}?`,
];

/** A game of one term that 75 cards make. */
const loudFile = (): AskFile => {
  const makers: AskPage[] = Array.from({ length: 75 }, (_, i) => ({ id: `c:card_${i + 1}`, kind: "card", title: `Card ${i + 1}`, text: `Card ${i + 1}: Give it 1 Fright.`, links: ["t:fright"] }));
  const fright: AskPage = {
    id: "t:fright",
    kind: "term",
    title: "Fright",
    short: "What fills a thing's nerve.",
    text: ["Calming the cage lowers it.", `Makes it: ${makers.map((p) => p.title).join(", ")}.`].join("\n"),
    links: [],
    makes: makers.map((p) => p.id),
  };
  return { v: 1, game: "loud", title: "Loud", build: "x", pages: [fright, ...makers] };
};

describe("a question of what a term is", () => {
  it("is answered by its page's own words under its name, for every term, however it is asked", () => {
    expect(terms.length).toBeGreaterThan(20);
    for (const way of WAYS)
      for (const t of terms) {
        const q = way(t.title);
        const a = answerLocal(q, delve, null);
        expect({ q, term: a.term, page: a.pages[0] }).toEqual({ q, term: t.title, page: t.id });
        expect(a.answer.startsWith(t.short!), q).toBe(true);
        // Its page's lines, not its lists: at most 60 words, and four makers by name.
        expect(a.answer).not.toMatch(/Makes it:|Reads it:/);
        expect(a.answer.split(/\s+/).length, q).toBeLessThan(90);
      }
  });

  it("is not a question that asks something more of it", () => {
    for (const q of [
      "how do I get Rise",
      "how do I give a foe Cracks",
      "what reads Cracks",
      "does Guard wear off",
      "how do I take a foe's guard",
      "what does Guard 5 mean on a card",
      "why did my Guard go",
      "is a wall better than guard",
      "what does Break Guard do",
      "what gets past my Guard",
      "when do Cracks hurt",
    ])
      expect(answerLocal(q, delve, null).term, q).toBeUndefined();
  });

  it("says nothing twice: a line of the page that says the short again is left out, and one that leans on it", () => {
    const page: AskPage = {
      id: "t:spooked",
      kind: "term",
      title: "Spooked",
      short: "Every Loud number lands on it once more for each Spooked on it, until it is caged.",
      text: "Every Loud number lands on a Spooked thing once more for each Spooked on it, in the cage or out.\nIt stays until the thing is caged.\nMakes it: Creepy Mask.",
      links: [],
      makes: ["c:mask"],
    };
    const mask: AskPage = { id: "c:mask", kind: "card", title: "Creepy Mask", text: "Creepy Mask: Give it 1 Spooked.", links: ["t:spooked"] };
    const a = answerLocal("What is Spooked?", { v: 1, game: "g", title: "G", build: "x", pages: [page, mask] }, null);
    expect(a).toEqual({ answer: `${page.short} Made by Creepy Mask.`, pages: ["t:spooked", "c:mask"], term: "Spooked", named: true });
  });

  it("lists no long row of names: none for what a term is, and fourteen and a count where its makers are asked for", () => {
    const file = loudFile();
    const meaning = answerLocal("what is Fright?", file, null);
    expect(meaning.answer).toBe("What fills a thing's nerve. Calming the cage lowers it.");
    expect(meaning.pages).toHaveLength(8);
    const made = answerLocal("how do I get Fright?", file, null);
    expect(made.term).toBeUndefined();
    expect(made.answer).toMatch(/ Made by Card 1, .*Card 14 and 61 more\.$/);
    expect(made.answer).not.toContain("Card 15");
  });
});
