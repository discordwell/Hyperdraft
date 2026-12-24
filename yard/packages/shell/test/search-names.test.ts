// The ask box's own search (src/wiki/search.ts) where a question names a thing whose name holds a term's word: the
// whole name wins, as the wiki's matcher rules for marking (packages/wiki/src/match.ts `findHits`).
// Regression (shell-mend, 2026-12-20): "what does Break Guard do" was answered with the term Guard, "Behind the Wall"
// with Wall, and bench-wiki's planted "Scaffold Guard" with its Guard term, since a term's hit scored 10000 and a whole
// title 1000. The shell's tests import no game: that game's terms are written here as it plants them.

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { AskPage, GameTerms } from "../../wiki/src/registry.ts";
import { compileTerms } from "../../wiki/src/registry.ts";
import { parseAskFile } from "../src/wiki/ask.ts";
import { termPages } from "../src/wiki/pages.ts";
import { answerLocal, rankPages } from "../src/wiki/search.ts";

/** A Block keyword, a Guard that stands only inside a thing's name, and the things' names, read before any term. */
const benchWikiTerms: GameTerms = {
  game: "bench-wiki",
  names: ["Scaffold Guard", "Scaffold Strike", "Scaffold Dummy"],
  terms: [
    { id: "block", name: "Block", kind: "keyword", short: "Taken off a hit before health.", page: [], rules: [], makes: [], reads: [] },
    { id: "guard", name: "Guard", kind: "keyword", short: "A word no card says alone: it stands only in a card's name, which is never marked.", page: ["Scaffold Guard is a card's name: the word Guard in it is no term."], rules: [], makes: [], reads: [] },
  ],
};

const delve = parseAskFile(JSON.parse(readFileSync(new URL("./fixture/delve-ask.json", import.meta.url), "utf8")))!;
const first = (q: string) => rankPages(q, delve.pages, null)[0]?.id;

describe("a name that holds a term's word", () => {
  it("is the page a question naming it gets, in any case", () => {
    expect(first("what does Break Guard do")).toBe("c:delve_breakguard");
    expect(first("what does break guard do")).toBe("c:delve_breakguard");
    expect(first("Behind the Wall")).toBe("c:delve_behindwall");
    expect(first("what is get behind the wall")).toBe("c:delve_getbehind");
    expect(answerLocal("what does Break Guard do", delve, null).pages[0]).toBe("c:delve_breakguard");
  });

  it("leaves the term its own word said alone", () => {
    expect(first("what does guard do")).toBe("t:guard");
    expect(first("what is a wall")).toBe("t:wall");
  });

  // Regression (2026-12-22, a player's own question): "what does the Folded Deck do at a ride?" was answered with what a
  // ride is.
  it("is the page of a question that says the term's word beside it, with what the term is under it", () => {
    const a = answerLocal("does Break Guard give guard", delve, null);
    expect(a.pages.slice(0, 2)).toEqual(["c:delve_breakguard", "t:guard"]);
    expect(a.answer.split("\n")).toHaveLength(2);
  });

  it("holds with a game's compiled terms: bench-wiki's Scaffold Guard is the card, not the Guard term", () => {
    const c = compileTerms(benchWikiTerms, "Bench");
    const pages: AskPage[] = [
      ...termPages(benchWikiTerms),
      { id: "c:scaffold_guard", kind: "card", title: "Scaffold Guard", text: "Scaffold Guard: Gain 5 Block.\nScaffold Guard+: Gain 8 Block.", links: ["t:block"] },
    ];
    expect(rankPages("what does Scaffold Guard do", pages, c)[0]?.id).toBe("c:scaffold_guard");
    expect(rankPages("what is guard", pages, c)[0]?.id).toBe("t:guard");
  });
});

// Regression (2026-12-22): "who is the Goon" was answered "HP 18.", its page's first line, and nothing of what it does.
describe("a question of who a foe is", () => {
  it("is answered with all its page says", () => {
    const pages: AskPage[] = [{ id: "e:goon", kind: "foe", title: "Goon", text: "HP 18.\nPunch 7\nGrab: 3 damage", links: [] }];
    const file = { v: 1, game: "bench", title: "Bench", build: "", pages } as const;
    expect(answerLocal("who is the Goon", file, null)).toMatchObject({ answer: "HP 18.\nPunch 7\nGrab: 3 damage", pages: ["e:goon"] });
  });
});
