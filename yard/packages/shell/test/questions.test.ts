// The questions a game's own pages answer (packages/wiki/src/registry.ts `GameTerms.questions`), found by a question typed
// in other words (src/wiki/questions.ts): the answer its author wrote, at once, with no model. A wrong one is worse than
// none, so the tests hold what is not taken for another as closely as what is.

import { describe, expect, it } from "vitest";
import type { GameTerm, GameTerms } from "../../wiki/src/registry.ts";
import { compileTerms } from "../../wiki/src/registry.ts";
import { parseAskFile } from "../src/wiki/ask.ts";
import { nearest, questionAsked } from "../src/wiki/questions.ts";
import { answerLocal, rankPages, termPages } from "../src/wiki/search.ts";

const term = (id: string, name: string, short: string, forms?: readonly string[]): GameTerm => ({ id, name, kind: "term", short, page: [], rules: [], makes: [], reads: [], ...(forms === undefined ? {} : { forms }) });
const TERMS: GameTerms = {
  game: "stub",
  names: ["Night Coach"],
  terms: [
    term("wagon", "wagon", "A card that rides behind you.", ["wagons?"]),
    term("mud", "Mud", "The last wagons stop."),
    term("gallop", "gallop", "Every wagon works again.", ["gallop(?:s|ed|ing)?"]),
    term("block", "Block", "Hits take it before health."),
  ],
  asks: { "t:block": ["shield", "armor"], "t:gallop": ["go faster"] },
  questions: {
    "t:mud": [
      { id: "mud-gallop", q: "Does Mud stop a gallop?", a: "No. A gallop runs every wagon, however much Mud you have." },
      { id: "mud-clear", q: "How do I get rid of Mud?", a: "Gallop: it clears all of it.", also: ["how do I clear Mud", "does Mud wear off"] },
      { id: "mud-count", q: "Which wagons does Mud stop?", a: "Your last ones, one for each point." },
    ],
    "t:block": [
      { id: "block-wagon", q: "Does Block protect my wagons?", a: "Yes. A hit takes your Block first." },
      { id: "block-stays", q: "Does Block carry over to the next turn?", a: "No. It goes as your turn begins.", also: ["how long does Block last", "do I keep my Block"] },
    ],
  },
};
const compiled = compileTerms(TERMS, "Stub");
const pages = termPages(TERMS);
const ids = (q: string) => questionAsked(q, pages, compiled)?.question.id;

describe("a question the game has answered", () => {
  it("is known as it is written, in any case and with no mark", () => {
    for (const x of Object.values(TERMS.questions!).flat()) for (const q of [x.q, x.q.toLowerCase().replace("?", ""), ...(x.also ?? [])]) expect(ids(q), q).toBe(x.id);
  });

  it("is known in other words: another word order, another form, and the words a player has for a page", () => {
    for (const [q, id] of [
      ["can I gallop when I have mud", "mud-gallop"],
      ["if I'm galloping does the mud still stop me?", "mud-gallop"],
      ["clearing mud?", "mud-clear"],
      ["does my armor protect the wagon", "block-wagon"],
      ["does shield carry over between turns", "block-stays"],
    ] as const)
      expect(ids(q), q).toBe(id);
  });

  it("is taken for no other: one that asks more, one of a thing's name, one that is as near two answers", () => {
    for (const q of [
      "what does Mud do",
      "how does a gallop work",
      "does Block stop Mud",
      "does Night Coach clear Mud before the last wagon stops for the night",
      "mud",
      "",
      "why is the sky blue",
    ])
      expect(ids(q), q).toBeUndefined();
  });

  it("lists how near each is, nearest first, each once", () => {
    const near = nearest("does mud stop a gallop", pages, compiled);
    expect(near[0]).toMatchObject({ page: "t:mud", question: { id: "mud-gallop" }, like: 1 });
    expect(new Set(near.map((x) => x.question.id)).size).toBe(near.length);
    expect(near.map((x) => x.like)).toEqual([...near.map((x) => x.like)].sort((a, b) => b - a));
  });
});

describe("the ask box's answer to it", () => {
  const FILE = parseAskFile({
    v: 1,
    game: "stub",
    title: "Stub",
    build: "0",
    pages: [
      { id: "t:mud", kind: "term", title: "Mud", short: "The last wagons stop.", text: "The last wagons stop.\nDoes Mud stop a gallop? No. A gallop runs every wagon.\nMakes it: Bog.", links: [], makes: ["c:bog"], reads: [], questions: [{ id: "mud-gallop", q: "Does Mud stop a gallop?", a: "No. A gallop runs every wagon." }] },
      { id: "t:gallop", kind: "term", title: "gallop", short: "Every wagon works again.", text: "Every wagon works again.", links: [], makes: [], reads: [] },
      { id: "c:bog", kind: "card", title: "Bog", text: "Adds 2 Mud.", links: [] },
    ],
  })!;

  it("is the author's own line, under the question as the game asks it, resting on its page", () => {
    expect(answerLocal("do I stop galloping in mud", FILE, null)).toEqual({ answer: "No. A gallop runs every wagon.", pages: ["t:mud"], asked: "Does Mud stop a gallop?", named: true });
    expect(answerLocal("does mud stop a gallop", null, compiled, TERMS)).toMatchObject({ asked: "Does Mud stop a gallop?", pages: ["t:mud"] });
  });

  it("gives way to a term's own words where the question asks only what the term is", () => {
    expect(answerLocal("what is Mud?", FILE, null)).toMatchObject({ term: "Mud", answer: "The last wagons stop. Made by Bog." });
    expect(answerLocal("what is Mud?", FILE, null).asked).toBeUndefined();
  });

  it("takes the questions out of the page's text, and leaves a file that gives none as it was", () => {
    expect(FILE.pages[0]!.text).toBe("The last wagons stop.\nMakes it: Bog.");
    expect(FILE.pages[0]!.questions).toHaveLength(1);
    expect("questions" in FILE.pages[1]!).toBe(false);
    // A page is still found by the words only its questions say.
    expect(rankPages("which one runs", FILE.pages, null)[0]?.id).toBe("t:mud");
  });
});
