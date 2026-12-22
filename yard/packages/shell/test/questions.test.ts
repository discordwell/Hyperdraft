// The questions a game's own pages answer (packages/wiki/src/registry.ts `GameTerms.questions`), found by a question typed
// (src/wiki/questions.ts): the same question has the answer its author wrote, at once, with no model. One in other words
// has the answer of the question it fits best, under that question's words, and the next few are offered below.

import { describe, expect, it } from "vitest";
import type { GameTerm, GameTerms } from "../../wiki/src/registry.ts";
import { compileTerms } from "../../wiki/src/registry.ts";
import { parseAskFile } from "../src/wiki/ask.ts";
import { questionAsked, questionsLike } from "../src/wiki/questions.ts";
import { termPages } from "../src/wiki/pages.ts";
import { answerLocal, rankPages } from "../src/wiki/search.ts";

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
const like = (q: string) => questionsLike(q, pages, compiled).map((x) => x.question.id);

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

  // Regression (2026-12-22): "why didnt my card fill the step" was only offered the question that "why didn't ..." has answered at once.
  it("is known with the apostrophes a phone's typing leaves out or bends", () => {
    for (const q of ["why didnt my wagon hit anything", "Why Didnt my wagon hit anything?", "why didn’t my wagon hit anything", "whats stopping my wagons"]) expect(asked(q), q).toBe("wagon-why");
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

  it("is known by no wording that two of them share", () => {
    const twice: GameTerms = { ...TERMS, questions: { ...TERMS.questions, "t:gallop": [{ id: "twice", q: "What clears Mud for good?", a: "Nothing does.", also: ["how do I clear Mud"] }] } };
    expect(questionAsked("how do I clear Mud", termPages(twice), compileTerms(twice, "Stub"))).toBeNull();
  });
});

describe("the questions offered under an answer", () => {
  it("are the nearest, the nearest first: another word order, another form, a player's word for a page", () => {
    for (const [q, id] of [
      ["can I gallop when I have mud", "mud-gallop"],
      ["if I'm galloping does the mud still stop me?", "mud-gallop"],
      ["clearing mud?", "mud-clear"],
      ["is my armor any good for a wagon", "block-wagon"],
      ["does shield carry over between turns", "block-stays"],
    ] as const)
      expect(like(q)[0], q).toBe(id);
  });

  it("are three at most, each once, never the question itself, and none for another matter", () => {
    for (const q of ["Does Mud stop a gallop?", "does Block stop Mud", "what does Mud do", "mud"]) {
      const got = like(q);
      expect(got.length, q).toBeGreaterThan(0);
      expect(got.length, q).toBeLessThanOrEqual(3);
      expect(new Set(got).size, q).toBe(got.length);
      expect(got, q).not.toContain(asked(q));
    }
    for (const q of ["why is the sky blue", ""]) expect(like(q), q).toEqual([]);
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
    expect(answerLocal("will my gallop stop mud", FILE, null)).toEqual({ answer: "No. A gallop runs every wagon.", pages: ["t:mud"], asked: "Does Mud stop a gallop?", named: true });
    expect(answerLocal("does mud stop a gallop", null, compiled, TERMS)).toMatchObject({ asked: "Does Mud stop a gallop?", pages: ["t:mud"] });
    expect(answerLocal("do I stop galloping in mud", FILE, null).asked).toBeUndefined();
  });

  it("gives way to a term's own words where the question asks only what the term is", () => {
    expect(answerLocal("what is Mud?", FILE, null)).toMatchObject({ term: "Mud", answer: "The last wagons stop. Made by Bog." });
    expect(answerLocal("what is Mud?", FILE, null).asked).toBeUndefined();
  });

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

  it("is two answers where two questions fit about as well, and never a third", () => {
    const fits = answerLocal("can wagons carry on while the shield takes a hit next turn", null, compiled, TERMS).fits ?? [];
    expect(fits.map((x) => x.question.id).sort()).toEqual(["block-stays", "block-wagon"]);
  });

  it("is the page's own words where the question names a page and asks only what it is, or fits no question", () => {
    for (const q of ["what does Mud even do", "what is a gallop"]) expect(answerLocal(q, null, compiled, TERMS).fits, q).toBeUndefined();
    expect(answerLocal("why is the sky blue", null, compiled, TERMS).fits).toBeUndefined();
  });

  it("is a page's own words where its name, or a player's phrase for it, is nearly all that is asked", () => {
    for (const [q, page] of [["how do I get some armor", "t:block"], ["where are the wagons", "t:wagon"], ["how do I go faster than the others", "t:gallop"]] as const) {
      const a = answerLocal(q, null, compiled, TERMS);
      expect([a.fits, a.pages[0], a.named], q).toEqual([undefined, page, true]);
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

  it("takes the questions out of the page's text, and leaves a file that gives none as it was", () => {
    expect(FILE.pages[0]!.text).toBe("The last wagons stop.\nMakes it: Bog.");
    expect(FILE.pages[0]!.questions).toHaveLength(1);
    expect("questions" in FILE.pages[1]!).toBe(false);
    // A page is still found by the words only its questions say.
    expect(rankPages("which one runs", FILE.pages, null)[0]?.id).toBe("t:mud");
  });
});
