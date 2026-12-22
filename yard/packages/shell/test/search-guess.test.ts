// The ask box's own search (src/wiki/search.ts) where a question names no page, and where it names a foe.
// Regressions (2026-12-22, 199 questions in players' words asked of three games' wikis): of 15 answered from a page that
// only shared words with them, 13 told something else as the answer ("how do I win" with what the end of a turn does);
// "what does the Hook Car do" was answered with its health alone, and "how much health does the Heeler have" with what
// health is.

import { describe, expect, it } from "vitest";
import { OTHER_WORDS } from "../../wiki/src/registry.ts";
import { parseAskFile } from "../src/wiki/ask.ts";
import { answerLocal } from "../src/wiki/search.ts";

const page = (id: string, kind: "term" | "card" | "foe", title: string, lines: readonly string[]) => ({ id, kind, title, ...(kind === "term" ? { short: lines[0]!, makes: [], reads: [] } : {}), text: lines.join("\n"), links: [] });
const FILE = parseAskFile({
  v: 1,
  game: "stub",
  title: "Stub",
  build: "0",
  pages: [
    page("t:health", "term", "Health", ["Yours lasts the whole run.", "A foe falls when its own does."]),
    page("t:turn", "term", "end of turn", ["Your laid cards act, then the foes do.", "A fight you win as your turn ends stops there."]),
    page("c:hammer", "card", "Steam Hammer", ["Deal 9 damage. Best kept for last."]),
    page("e:wolf", "foe", "Starving Wolf", ["Health 16.", "Its moves go in order: Bite, then Howl, then round again.", "Bite: 8 damage.", "Howl: gains 2 Rise.", `${"It waits in the dark. ".repeat(20).trim()}`, `${OTHER_WORDS}wolf.`]),
    page("e:man", "foe", "The Grey Man", ["Health 30, 33 on Hard.", "It does the same every turn: Stare."]),
    page("e:men", "foe", "The Tall Man", ["Health 9."]),
  ],
})!;
const ask = (q: string) => answerLocal(q, FILE, null);

describe("a question that names no page", () => {
  it("is told so, with the nearest page's words under its name and the nearest pages linked", () => {
    expect(ask("how do I win a fight")).toEqual({ answer: "The rules don't say that in so many words. The nearest is end of turn: Your laid cards act, then the foes do.", pages: ["t:turn"] });
    expect(ask("which card is best").answer).toBe("The rules don't say that in so many words. The nearest is Steam Hammer: Deal 9 damage. Best kept for last.");
    expect(ask("xyzzy").answer).toBe("The rules say nothing on that. Try a word from a card.");
  });

  it("is a guess to the site's model as before, whose answer takes its place", () => {
    expect([ask("how do I win a fight").named, ask("what does the Steam Hammer do").named]).toEqual([undefined, true]);
  });
});

describe("a question that names a foe", () => {
  it("is answered with its health, how it picks its next move and each move, in lines, and not its whole page", () => {
    for (const q of ["what does the Starving Wolf do", "what do starving wolves do? the wolf", "how do I beat the wolf"]) expect(ask(q), q).toMatchObject({ named: true, pages: ["e:wolf"], answer: "Health 16.\nIts moves go in order: Bite, then Howl, then round again.\nBite: 8 damage.\nHowl: gains 2 Rise." });
  });

  // Regression (2026-12-22): "how do I survive the colonel" was told that the rules say nothing on that.
  it("finds it by a word of its name that no other page's name says", () => {
    expect(ask("how do I survive the starving one").pages[0]).toBe("e:wolf");
    expect(ask("how do I survive the tall one").pages[0]).toBe("e:men");
    expect(ask("which man is worse").named, "two foes are a Man").toBeUndefined();
  });

  it("finds it without its The, and as several", () => {
    for (const q of ["what does the grey man do", "are grey mans hard"]) expect(ask(q).pages[0], q).toBe("e:man");
  });

  it("says how much health it has where that is asked, and what health is where no foe or more than one is named", () => {
    expect(ask("how much health does the grey man have")).toMatchObject({ named: true, pages: ["e:man"], answer: "Health 30, 33 on Hard.\nIt does the same every turn: Stare." });
    expect(ask("what is health").pages[0]).toBe("t:health");
    expect(ask("who has more health, the grey man or the tall man").pages[0]).toBe("t:health");
  });
});
