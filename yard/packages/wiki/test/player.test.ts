// What the player reads states the result only (owner, 2026-12-06: "you don't include the process of achieving it"),
// and every rule in force has the player's text with the figures its design states.

import { describe, expect, it } from "vitest";
import { wiki } from "@yard/content-noir";
import { buildWiki } from "../src/build.ts";
import { loadSource, wikiGame } from "../src/game.ts";
import { buildModel } from "../src/model.ts";
import { checkPlayerRules, checkPlayerText, figures, processWords } from "../src/player.ts";
import { loadNoExample, loadRules } from "../src/rules.ts";

const source = loadSource();
const book = loadRules();
const model = buildModel(source, book, [], loadNoExample());

describe("process words", () => {
  it("are caught in the forms that tell history, quotes and design marks", () => {
    for (const s of [
      "Owner, 2026-12-06: make it so.",
      "This rule was changed after playtests.",
      "Block no longer lasts.",
      "Grit is now permanent.",
      "Per the maintainer's ruling 12.",
      "Hesitate [J] replaces it.",
      "Since the rewrite, Hunch gives 2.",
      "5 of 5 statements above held over 400 seeds of simulated fights.",
      "(Retired with Heat.)",
    ]) {
      expect(processWords("t", s).length, s).toBeGreaterThan(0);
    }
  });

  it("let the same words through where they state the game", () => {
    for (const s of [
      "The number in a shown intent is the hit as it will land if you end your turn now.",
      "Block is removed when its owner's turn starts.",
      "When you defeat the target or make it flee, Fill 1 for each 10 health it has now. Exhaust.",
      "A lead that would sour on the boss's day vanishes instead, since no day is left to follow it.",
      "Search the study is Rewritten to 4 of lens.",
      "A seeded replay names that variant, so the profile never changes what a seed deals.",
    ]) {
      expect(processWords("t", s), s).toEqual([]);
    }
  });

  it("appear nowhere the player reads", () => {
    const result = buildWiki(wikiGame, { seeds: 20 });
    expect(result.checks.find((c) => c.id === "playerText")?.details).toEqual([]);
  });

  it("fail the check when a page carries one", () => {
    const files = new Map([["cards/x.html", "<main><p>Gain 5 Block. (Owner, 2026-12-03.)</p></main>"]]);
    expect(checkPlayerText(model, files, "").details).toEqual(["cards/x.html: “2026-12-03” (a date)", "cards/x.html: “(Owner” (the owner's word)"]);
  });

  // Regression (the third game's W1, 2026-12-20): its card Previously On read as rule history on all 125 card pages.
  it("read a name of the game's as its name, and the same word outside it as history", () => {
    const [first, ...rest] = model.cards;
    const named = { ...model, cards: [{ ...first!, def: { ...first!.def, name: "Previously On" } }, ...rest] };
    const page = (text: string) => new Map([["cards/x.html", `<main><p>${text}</p></main>`]]);
    expect(checkPlayerText(named, page("Draw a card. Previously On draws 1 more."), "").details).toEqual([]);
    expect(checkPlayerText(named, page("Previously, it drew 3."), "").details).toEqual(["cards/x.html: “Previously” (rule history)"]);
  });

  // Regression (the fourth game's W1, 2026-12-21): its rule "a light settles it, and it is no longer Ravenous" and its
  // keepsake's "your Picks no longer dig" read as rule history; each says a thing stops holding a status or doing an act.
  it("read 'no longer' before a glossary term as a thing's state in play, and before any other word as history", () => {
    const page = (text: string) => new Map([["rules/x.html", `<main><p>${text}</p></main>`]]);
    expect(checkPlayerText(model, page("When the turn ends, it is no longer Drunk, and you no longer draw."), "").details).toEqual([]);
    expect(checkPlayerText(model, page("You no longer draw, and Block no longer lasts."), "").details).toEqual(["rules/x.html: “no longer” (rule history)"]);
    expect(checkPlayerText(model, page("This card no longer exists."), "").details).toEqual(["rules/x.html: “no longer” (rule history)"]);
  });
});

describe("the player's rules", () => {
  it("cover every rule in force, with every figure the design states", () => {
    expect(checkPlayerRules(model, book).details).toEqual([]);
  });

  it("fail when a figure is dropped", () => {
    const dropped = buildModel({ ...source, wiki: { ...wiki, rules: { ...wiki.rules, 74: "**Exposed:** its owner takes more attack damage." } } }, book, [], loadNoExample());
    expect(checkPlayerRules(dropped, book).details).toEqual(["rule 74: the bible states 50%, the player's text does not"]);
  });

  // Regression (Harrow's rule 172, 2026-12-23): the player's text said its example shorter, and the check asked for the "Drunk 4" the design's own example ends on.
  it("may tell another example than the design does", () => {
    const quoted = { ...book, rules: book.rules.map((r) => (r.n === 74 ? { ...r, text: `${r.text} The page says "Exposed 3: 75% more".` } : r)) };
    expect(checkPlayerRules(model, quoted).details).toEqual([]);
  });

  it("read figures, not cited rule numbers", () => {
    expect(figures("Exposed (rule 76) takes 50% more, rules 13 and 165 aside, on turn 2.")).toEqual(["50%", "2"]);
  });
});
