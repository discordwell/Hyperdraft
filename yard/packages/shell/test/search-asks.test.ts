// The ask box's own search (src/wiki/search.ts) on a question in a player's own words: a page is found by the words the
// game's terms give it (packages/wiki/src/registry.ts `GameTerms.asks`), which the wiki file says in its text's last line.
// Regression (2026-12-21): "Why did the monster hit harder after it got out?" was answered with a card named for monsters,
// and "How do I heal?" and "How do I get a shield?" with "The rules say nothing on that".

import { describe, expect, it } from "vitest";
import type { GameTerms } from "../../wiki/src/registry.ts";
import { OTHER_WORDS } from "../../wiki/src/registry.ts";
import { parseAskFile } from "../src/wiki/ask.ts";
import { termPages } from "../src/wiki/pages.ts";
import { answerLinks, answerLocal } from "../src/wiki/search.ts";

const term = (id: string, title: string, short: string, asks?: string) => ({ id: `t:${id}`, kind: "term" as const, title, short, text: `${short}${asks === undefined ? "" : `\n${OTHER_WORDS}${asks}.`}`, links: [], makes: [], reads: [] });
const FILE = parseAskFile({
  v: 1,
  game: "stub",
  title: "Stub",
  build: "0",
  pages: [
    term("cage", "cage", "Where a thing goes."),
    term("cornered", "Cornered", "Each of its hits lands harder.", "got out, escaped, hit harder"),
    term("block", "Block", "Hits take it before health.", "shield, armor"),
    { id: "c:monster", kind: "card", title: "Monster in the Vents", text: "Give a thing a fright.", links: [] },
    { id: "c:shield", kind: "card", title: "Riot Shield", text: "Gain 6 Block.", links: [] },
    { id: "u:hand", kind: "rule", title: "Hand", text: `You draw five cards a turn.\n${OTHER_WORDS}how many cards, mana.`, links: [] },
  ],
})!;
const ask = (q: string) => answerLocal(q, FILE, null);

describe("a question in a player's own words", () => {
  it("finds the page those words are given for, a term's or a rule's, in any case", () => {
    for (const [q, page] of [
      ["Why did the monster hit harder after it got out?", "t:cornered"],
      ["it ESCAPED, now what", "t:cornered"],
      ["How do I get a shield?", "t:block"],
      ["How many cards do I get?", "u:hand"],
      ["Is there mana?", "u:hand"],
    ] as const)
      expect(ask(q).pages[0], q).toBe(page);
  });

  it("takes the rest of a thing for what is left of it, and no page called Rest", () => {
    const file = { ...FILE, pages: [...FILE.pages, { id: "u:rest", kind: "rule" as const, title: "Rest", text: "Sleep and heal.", links: [] }] };
    expect(answerLocal("rest", file, null).pages[0]).toBe("u:rest");
    expect(answerLocal("What happens to the rest of my hand?", file, null).pages[0]).toBe("u:hand");
  });

  it("reads a phrase of them as naming its page, and a single word under any name the question says", () => {
    expect(ask("why does it hit harder now that it got out of the cage").pages[0]).toBe("t:cornered");
    expect(ask("does armor work in the cage").pages[0]).toBe("t:cage");
    // A word inside a thing's name is the name's.
    expect(ask("what does Riot Shield do").pages[0]).toBe("c:shield");
  });

  it("answers what such a word means with its page's own words, under the game's name for it", () => {
    expect(ask("What does armor do?")).toMatchObject({ term: "Block", answer: "Hits take it before health." });
  });

  it("says whether the question named its page, by its name or a player's word, or only shares words with a text", () => {
    expect([ask("what is the cage").named, ask("it escaped").named, ask("what does Riot Shield do").named]).toEqual([true, true, true]);
    expect([ask("does a fright last").named, ask("xyzzy").named]).toEqual([undefined, undefined]);
  });

  it("keeps the words out of the page's text, and takes them from the game's terms where no file stands beside the page", () => {
    expect(FILE.pages.some((p) => p.text.includes(OTHER_WORDS))).toBe(false);
    expect(FILE.pages.map((p) => p.asks ?? [])).toEqual([[], ["got out", "escaped", "hit harder"], ["shield", "armor"], [], [], ["how many cards", "mana"]]);
    const terms: GameTerms = { game: "stub", terms: [{ id: "block", name: "Block", kind: "term", short: "Hits take it before health.", page: [], rules: [], makes: [], reads: [] }], asks: { "t:block": ["shield"] } };
    expect(termPages(terms)[0]!.asks).toEqual(["shield"]);
    expect(answerLocal("how do I get a shield", null, null, terms).pages[0]).toBe("t:block");
  });
});

describe("the pages linked under an answer", () => {
  // Regression (2026-12-22, a phone's ask on calming): "Panic", the rule's page, stood beside "panic", the word's.
  it("say no name twice: a rule named as a word of the game is gives way to the word's page", () => {
    const pages = [term("block", "Block", "Hits take it before health."), { id: "u:block", kind: "rule", title: "block", text: "Block goes as your turn starts.", links: [] }, { id: "u:hand", kind: "rule", title: "Hand", text: "You draw five.", links: [] }] as const;
    const links = (...given: string[]) => answerLinks({ answer: "", pages: given }, pages, null);
    expect(links("u:block", "t:block", "u:hand")).toEqual(["t:block", "u:hand"]);
    expect(links("u:block", "u:hand")).toEqual(["u:block", "u:hand"]);
  });
});
