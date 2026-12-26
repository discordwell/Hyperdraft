// The questions a game's own pages answer (packages/wiki/src/registry.ts `GameTerms.questions`), found by a question typed
// (src/wiki/questions.ts): the same question has the answer its author wrote, at once, with no model. One in other words
// has the answer of the question it fits best, under that question's words, and the next few are offered below.

import { describe, expect, it } from "vitest";
import type { GameTerm, GameTerms } from "../../wiki/src/registry.ts";
import { compileTerms } from "../../wiki/src/registry.ts";
import { parseAskFile } from "../src/wiki/ask.ts";
import { questionAsked } from "../src/wiki/questions.ts";
import { termPages } from "../src/wiki/pages.ts";
import { answerLocal } from "../src/wiki/search.ts";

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
    "t:wagon": [{ id: "wagon-why", q: "Why didn't my wagon hit anything?", a: "Mud stopped it.", also: ["what's stopping my wagons"] }],
  },
};
const compiled = compileTerms(TERMS, "Stub");
const pages = termPages(TERMS);
const asked = (q: string) => questionAsked(q, pages, compiled)?.question.id;

describe("a question the game has answered", () => {
  it("is known as it is written, in any case, with other small words and with no mark", () => {
    for (const x of Object.values(TERMS.questions!).flat()) for (const q of [x.q, x.q.toLowerCase().replace("?", ""), ...(x.also ?? [])]) expect(asked(q), q).toBe(x.id);
    for (const [q, id] of [
      ["so, will Mud stop my gallop", "mud-gallop"],
      ["hey, how can I clear the Mud?", "mud-clear"],
      ["does my shield protect wagons", "block-wagon"],
      ["Which wagon will Mud stop", "mud-count"],
    ] as const)
      expect(asked(q), q).toBe(id);
  });

  // Regression (2026-12-22): how alike the words were took a question for its neighbour, and gave its answer.
  it("is not known in other words, by the same words wanting something else, or by fewer", () => {
    for (const q of [
      "can I gallop when I have mud",
      "clearing mud?",
      "how do I gallop",
      "how does a gallop work",
      "how do I stop a gallop with Mud",
      "how many wagons does Mud stop",
      "why does Mud stop wagons",
      "does Mud not stop a gallop",
      "does Block stop Mud",
      "what does Mud do",
      "how do I get Mud",
      "mud",
      "",
      "why is the sky blue",
    ])
      expect(asked(q), q).toBeUndefined();
  });

  // Regression (the check of the third game's wiki, 2026-12-22): "How do I heal?" had no answer of its own, since "heal"
  // and "make a card better" both name the page they stand on, and so asked the same of it.
  it("is known by its own words where two of them name one page by different words", () => {
    const water: GameTerms = {
      game: "stub",
      terms: [term("water", "Water", "You heal, or make a card better.")],
      asks: { "t:water": ["heal", "make a card better"] },
      questions: { "t:water": [{ id: "heal", q: "How do I heal?", a: "Stop there." }, { id: "better", q: "How do I make a card better?", a: "Stop there, and choose the shed." }] },
    };
    const ask = (q: string) => questionAsked(q, termPages(water), compileTerms(water, "Stub"))?.question.id;
    expect([ask("how do i heal"), ask("how can I make a card better?")]).toEqual(["heal", "better"]);
    expect(ask("how do I use Water"), "the page's name, which either might ask of").toBeUndefined();
  });
});

describe("the ask box's answer to it", () => {
  // Regression (2026-12-22): of 20 questions nobody had written an answer's words for, 7 were answered right by their
  // first line, and the right question stood unopened among those offered under most of the rest.
  it("is the answer of the question it fits best where it is asked in other words", () => {
    const say = (q: string) => answerLocal(q, null, compiled, TERMS);
    for (const [q, id] of [
      ["is there any way of clearing all this mud off", "mud-clear"],
      ["if I'm galloping does the mud still stop me?", "mud-gallop"],
      ["will the shield I have now still be there next turn", "block-stays"],
      ["my wagon didn't hit anything, how come", "wagon-why"],
    ] as const) {
      const a = say(q);
      expect(a.fits?.[0]?.question.id, q).toBe(id);
      expect(a.answer, q).toBe(a.fits![0]!.question.a);
      expect([a.asked, a.term], q).toEqual([undefined, undefined]);
    }
  });

  it("is of no other card than the one it names", () => {
    const cards = parseAskFile({
      v: 1,
      game: "stub",
      title: "Stub",
      build: "0",
      pages: [
        { id: "c:bog", kind: "card", title: "Bog", text: "Adds 2 Mud.\nIs Bog worth playing? Yes.", links: [], questions: [{ id: "bog", q: "Is Bog worth playing?", a: "Yes. It pays for itself." }] },
        { id: "c:fen", kind: "card", title: "Fen", text: "Adds 3 Mud.", links: [] },
      ],
    })!;
    expect(answerLocal("so is a Bog really worth playing early on", cards, null)).toMatchObject({ answer: "Yes. It pays for itself.", fits: [{ page: "c:bog" }] });
    expect(answerLocal("so is a Fen really worth playing early on", cards, null)).toMatchObject({ answer: "Adds 3 Mud.", pages: ["c:fen"] });
  });
});
