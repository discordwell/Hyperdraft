// Pelagic's rule terms (T4 unit fall-words; synthesis 13; LN2011, LN2039, LN2046, LN2060a): content/terms.ts in the
// registry's shape, each row of section 13 a term, each page line one rule with its subject named again, every figure
// one its rules say, and what makes and reads each read from the data. The cards are the fixture's
// (test/helpers/fixture.ts) until the pack lands.
//
// The ink's rules are the ink unit's (`inkRules`) and the fall's counts the fall-value unit's, built beside this unit:
// the fall's part reads the fixture with the ink's rules as none, so it stands on the fall alone, and the last test reads
// the real modules.

import { describe, expect, it } from "vitest";
import type { Game, Mechanic } from "../../../packages/core/src/index.ts";
import { modulesOf, rulesOf } from "../../../packages/core/src/index.ts";
import { termsShapeFaults } from "../../../packages/wiki/src/load-terms.ts";
import type { GameTerms, Ref } from "../../../packages/wiki/src/registry.ts";
import { compileTerms, findTerms } from "../../../packages/wiki/src/registry.ts";
import { figureMisses } from "../../../harness/checks/wiki/term-figures.check.ts";
import { ruleWords } from "../../../harness/checks/wiki/rule-word.check.ts";
import { TERM, terms, termsOf } from "../content/terms.ts";
import { idOf } from "../mechanics/fall/data.ts";
import { FALL_TUNING, fallTuning } from "../mechanics/fall/tuning.ts";
import { ink } from "../mechanics/ink/index.ts";
import type { FallTuning, PelagicTuning } from "../mechanics/types.ts";
import { DRAW_FORMS, FALL } from "../mechanics/types.ts";
import { KEEPSAKE_RELICS, game, withFallModule } from "./helpers/fixture.ts";

const TITLE = "Pelagic";

/** The fixture with the ink's rules as none: the ink unit gives them (the header). */
const inkless: Game = {
  ...game,
  rules: {
    ...game.rules,
    mechanics: { ...game.rules.mechanics, risk: Object.defineProperties({}, { ...Object.getOwnPropertyDescriptors(ink), rules: { value: [] }, rulesAt: { value: () => [] } }) as Mechanic },
  },
};

/** `g` under one of the fall's fork arms (a value by path, 14.3). */
const tuned = (g: Game, arm: Partial<FallTuning>): Game => {
  const tuning = g.content.tuning as PelagicTuning;
  return { ...g, content: { ...g.content, tuning: { ...tuning, mech: { ...tuning.mech, [FALL]: { ...fallTuning(g), ...arm } } } as PelagicTuning } };
};

/** The ink's three terms, which rest on its rules. */
const INK_TERMS: readonly string[] = [TERM.ink, TERM.inked, TERM.bill];

const ids = (refs: readonly Ref[]): string[] => refs.map((r) => r.id).sort();
const card = (key: string): string => idOf(key);

/** Each line of each term's page says one rule with its subject named again (LN2039): the term itself is found in it. */
function eachLineNamesItsSubject(t: GameTerms): void {
  const c = compileTerms(t, TITLE);
  for (const term of t.terms)
    for (const line of term.page) {
      expect([term.id, line.split(/(?<=[.!?])\s+/).length]).toEqual([term.id, 1]);
      expect([term.id, line, findTerms(c, line).some((h) => h.term.id === term.id)]).toEqual([term.id, line, true]);
    }
}

describe("the terms (13)", () => {
  it("hold the registry's shape and compile, one term for each row of 13", () => {
    const t = termsOf(inkless);
    expect(termsShapeFaults(t)).toEqual([]);
    expect(() => compileTerms(t, TITLE)).not.toThrow();
    expect(t.game).toBe("pelagic");
    expect(t.terms.map((x) => x.id).sort()).toEqual([...Object.values(TERM)].sort());
  });

  it("the module's `terms` is the pack's, worded the same way", () => {
    expect(terms.game).toBe("pelagic");
    // The fixture deals by T4's draw, whose bad opening is dealt again; the pack's standing draw (F15 `sure`) fixes turn
    // one's hand, so its terms hold no "dealt again".
    expect(terms.terms.map((x) => x.id)).toEqual(termsOf(inkless).terms.map((x) => x.id).filter((id) => id !== TERM.dealtAgain));
  });

  it("each page line is one rule with its subject named again, under each form of the draw (F15)", () => {
    eachLineNamesItsSubject(termsOf(inkless));
    for (const form of DRAW_FORMS) eachLineNamesItsSubject(termsOf(tuned(inkless, { draw: { ...FALL_TUNING.draw, form } })));
  });

  it("every rule a term rests on is a rule of the game, and the fall's terms rest on one", () => {
    const t = termsOf(inkless);
    const known = new Set(modulesOf(inkless).flatMap((m) => rulesOf(inkless, m).map((r) => r.id)));
    for (const term of t.terms) for (const id of term.rules) expect([term.id, id, known.has(id)]).toEqual([term.id, id, true]);
    for (const id of [TERM.fall, TERM.eat, TERM.vent, TERM.bite, TERM.bold, TERM.handLimit]) expect(t.terms.find((x) => x.id === id)!.rules.length).toBeGreaterThan(0);
  });

  it("every figure a fall's term gives is one its rules say (wiki.term-figures), under each arm that changes one", async () => {
    const arms: readonly Partial<FallTuning>[] = [{}, { opening: "seven" }, { bite: { ...FALL_TUNING.bite, form: "byRule" } }, { bite: { ...FALL_TUNING.bite, form: "flat" } }, { hunterFeed: { ...FALL_TUNING.hunterFeed, form: "heals" } }, { bold: "flat" }, ...DRAW_FORMS.map((form) => ({ hand: { ...FALL_TUNING.hand }, draw: { ...FALL_TUNING.draw, form } }))];
    for (const arm of arms) {
      const g = tuned(inkless, arm);
      const { misses, unknown } = await figureMisses(g, termsOf(g), TITLE);
      expect([arm, misses.filter((m) => !INK_TERMS.includes(m.term))]).toEqual([arm, []]);
      expect(unknown).toEqual([]);
    }
  });

  it("what makes and reads each term is read from the cards, keepsakes and foes", () => {
    const t = termsOf(inkless);
    const of = (id: string) => t.terms.find((x) => x.id === id)!;
    const relic = (name: string): string => KEEPSAKE_RELICS.find((r) => r.name === name)!.id;
    expect(ids(of(TERM.dazzled).makes)).toEqual([card("barreleye"), card("dazzle"), card("firefly-squid"), card("little-fry"), card("spawning-run")].sort());
    expect(ids(of(TERM.grabbed).makes)).toEqual([card("grab")]);
    expect(ids(of(TERM.away).makes)).toEqual([card("jet-away"), card("out-of-the-cloud")].sort());
    expect(ids(of(TERM.inked).reads)).toEqual([card("black-water"), card("long-jet"), card("out-of-the-cloud"), relic("Squirt")].sort());
    expect(ids(of(TERM.fry).makes)).toEqual([card("flashlight-fish"), card("hot-light"), card("lantern-shark"), card("lanternfish"), card("little-fry"), card("pyrosome"), card("spawning-run")].sort());
    expect(ids(of(TERM.putDown).reads)).toEqual([card("vent-keeper")]);
    expect(ids(of(TERM.through).makes)).toEqual([card("basket-star"), card("moray"), card("pelican-eel"), relic("Shark Tooth"), relic("Bill Chip")].sort());
    expect(ids(of(TERM.shoal).reads)).toEqual(expect.arrayContaining([card("lantern-shark"), card("pyrosome"), card("hot-light"), relic("Lantern Shard")]));
    expect(ids(of(TERM.bill).reads)).toEqual([relic("Old Shell")]);
    expect(of(TERM.strikeIntent).makes.every((r) => r.kind === "foe")).toBe(true);
    expect(of(TERM.strikeIntent).makes.length).toBeGreaterThan(0);
    // A status's page says how a player comes by it, from its makers.
    expect(of(TERM.dazzled).page.at(-1)).toBe("To give a foe Dazzled, play Firefly Squid, play Spawning Run, play Dazzle, play Barreleye or play Little Fry.");
    expect(of(TERM.away).page.at(-1)).toBe("To gain Away, play Jet Away or play Out of the Cloud.");
  });

  it("every capitalised word the cards and rules say inside a sentence is a term (wiki.rule-word)", async () => {
    // The fall's counts are the fall-value unit's (planted as none here; the last test reads them); the fixture's hero is
    // the scaffold's, so Maren is no name of it.
    const g = withFallModule(inkless, { counts: [] } as never);
    const { words } = await ruleWords(g, termsOf(g), TITLE);
    expect(words.filter((w) => w.word !== "Maren")).toEqual([]);
  });

  it("on the real ink and the fall's counts: the ink's terms rest on its rules, and every figure and rule word holds", async () => {
    const t = termsOf(game);
    for (const id of INK_TERMS) expect(t.terms.find((x) => x.id === id)!.rules.length).toBeGreaterThan(0);
    const { misses, unknown } = await figureMisses(game, t, TITLE);
    expect(misses).toEqual([]);
    expect(unknown).toEqual([]);
    eachLineNamesItsSubject(t);
    const { words } = await ruleWords(game, t, TITLE);
    expect(words.filter((w) => w.word !== "Maren")).toEqual([]);
  });
});
