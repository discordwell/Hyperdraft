import { describe, expect, it } from "vitest";
import { keywordsIn } from "../../../../packages/shell/src/ui/card/keywords.ts";
import { game } from "../../content/index.ts";
import { cardText } from "../../mechanics/course/words.ts";
import { TIER_NAMES } from "../../mechanics/types.ts";
import { words } from "../index.tsx";
import { OPENING_RULE, OPENING_STORY } from "../views.tsx";

describe("new run", () => {
  it("starts with a choice instead of a story overlay", () => {
    expect(words.intro).toBeUndefined();
  });
});

describe("the glossary", () => {
  // Every card at every tier its words can reach: the module's names and the first past them.
  const tiers = Array.from({ length: TIER_NAMES.length + 1 }, (_, t) => t);
  const texts = Object.values(game.content.cards).flatMap((c) => tiers.map((t) => cardText(game, c, t) ?? ""));

  it("explains only words a card says", () => {
    // A keyword is marked in card text and nowhere else, so one no card says is never seen (r7's "the Fell" and "built
    // thing", once the pack took the new names).
    const shown = new Set(texts.flatMap((t) => keywordsIn(t, words.keywords).map((k) => k.keyword.name)));
    expect(Object.keys(words.keywords).filter((k) => !shown.has(k))).toEqual([]);
  });

  it("names the tiers as the module does, low to high", () => {
    // Ask T4-tier-names: the line said the old ladder ("bare, slate, bluesilver, salt-iron and roots-metal").
    const line = words.keywords["tier"]!;
    const at = TIER_NAMES.map((n) => line.indexOf(n));
    expect(at.every((i) => i >= 0)).toBe(true);
    expect([...at].sort((a, b) => a - b)).toEqual(at);
  });
});

describe("every string a player reads here", () => {
  const strings = [
    ...Object.entries(words.keywords).flat(),
    ...Object.values(words.drawers),
    words.block?.word ?? "",
    words.block?.line ?? "",
    OPENING_STORY,
    OPENING_RULE,
  ].filter((s) => s !== "");

  const OLD_STORY = [/\bStowe\b/, /\bAldous\b/, /\bsplinter\b/i, /\bsun\b/i, /\bthe well\b/i, /\bHanging House\b/i, /\bthe Salt\b/, /\bNoon Hall\b/, /\bthe Fell\b/, /\bHester\b/, /\bAmos\b/, /\bPip\b/, /\bMaren\b/, /\bvillage\b/i, /\bmother\b/i, /\bslate\b/i, /\bsalt-iron\b/i];
  const WORKSHOP = [/\(rule\b/i, /\b[a-z]+\.[a-z][a-z-]+\b/, /\b(?:LN|L|B|T|A|G|F|W|P)\d+\b/, /\bdraft\b/i, /\bmeasured\b/i, /\bstand-?in\b/i, /\bplaceholder\b/i, /\bTODO\b/, /\bslice\b/i, /\bharness\b/i, /\bdelve\b/i];

  it("names nothing of the story the run left behind", () => {
    expect(strings.filter((s) => OLD_STORY.some((re) => re.test(s)))).toEqual([]);
  });

  it("holds no rule id, stage or workshop word", () => {
    expect(strings.filter((s) => WORKSHOP.some((re) => re.test(s)))).toEqual([]);
  });
});
