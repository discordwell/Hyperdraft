// The chassis's sentences in delve's words (content/words.ts), read where a player meets them: the narration of a Work
// and the fight's screen (LN38, LN40, LN120), the text game's story line (LN40), the run's own first choice (LN122),
// and the variants' titles (ask T7-variant-titles). Each example fails on the chassis's own words.

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { Game, GameState } from "../../../packages/core/src/index.ts";
import { hesitate, observe, variantsOf } from "../../../packages/core/src/index.ts";
import { narrate, renderObservation } from "../../../packages/protocol/src/index.ts";
import { encounterState } from "../../../packages/sim/src/index.ts";
import { game as pack } from "../content/index.ts";
import { fightId } from "../content/fights.ts";
import { words } from "../content/words.ts";
import { KINDS, kindId } from "../mechanics/course/kinds.ts";
import type { KindKey } from "../mechanics/course/kinds.ts";
import { cardText } from "../mechanics/course/words.ts";
import { FORKS_FILE } from "../players/forks.ts";
import { edit, fightOf, fixture, foeAt, inHand, work } from "./helpers/course-fixture.ts";

/** The course's fixture with delve's words, so a line is said as the game says it. */
const said: Game = { ...fixture, words };
const BRACES = ["brace", "brace", "brace", "brace"] as const;

/** What the narration says of one Work typed as `payload` on `s`. */
function told(s: GameState, payload: string): string[] {
  const { state, events } = work(s, payload, said);
  return [...narrate(events, observe(said, s), observe(said, state))];
}

const screen = (s: GameState, game: Game = said): string => renderObservation(observe(game, s));

describe("the narration of a Work, in delve's words", () => {
  it("LN120: a hit Guard stops in part says what reached health, never the whole hit as taken", () => {
    const s = fightOf("wolf", BRACES, { game: said });
    const lines = told(s, `${inHand(s, "brace", said)[0]}@0`);
    expect(lines.some((l) => /hits for \d+: \d+ into Guard, and you take (\d+|nothing)\.$/.test(l)), lines.join("\n")).toBe(true);
    expect(lines.filter((l) => /you take \d+:|off your|\bHP\b/.test(l))).toEqual([]);
  });

  it("LN120: a status that falls to 0 is said as over: a light in the caves ends a Ravenous", () => {
    const s = fightOf("salt", ["lamp", ...BRACES], { game: said });
    const lines = told(s, `${inHand(s, "lamp", said)[0]}@0`);
    expect(lines.some((l) => /'s Ravenous ends\.$/.test(l)), lines.join("\n")).toBe(true);
    expect(lines.filter((l) => /has no Ravenous/.test(l))).toEqual([]);
  });
});

describe("the fight's screen, in delve's words", () => {
  it("LN38: a foe that has lost its next move says so on its row, never 'intends Hesitate'", () => {
    const s = fightOf("salt", BRACES, { game: said });
    const text = screen(edit(s, (es) => void hesitate(es, foeAt(s, 0, said)), said));
    expect(text).toMatch(/^ {2}Lake Eel: .*; loses its next move$/m);
    expect(text).not.toMatch(/hesitate/i);
  });

  it("LN40: health is 'health' on the run line and every foe's, never 'HP'", () => {
    const text = screen(fightOf("salt", BRACES, { game: said }));
    expect(text).toMatch(/Health \d+\/\d+/);
    expect(text).toMatch(/Lake Eel: health \d+\/\d+/);
    expect(text).not.toMatch(/\bHP\b/);
  });

  it("LN40: a lone foe is named without a number, and twins keep theirs", () => {
    const lone = screen(fightOf("salt", BRACES, { game: said }));
    expect(lone).toMatch(/^ {2}Lake Eel: /m);
    expect(lone).not.toMatch(/Lake Eel \d/);
    expect(screen(fightOf("pack", BRACES, { game: said }))).toMatch(/^ {2}Starving Wolf \d+: /m);
  });

  it("LN40: a status's note is printed from the turn a foe's intent names it, before it stands on anyone", () => {
    const deck = BRACES.map((k) => ({ card: kindId(k), upgraded: true }));
    const howls = Array.from({ length: 40 }, (_, i) => encounterState(pack, { caseId: fightId(1), difficulty: "regular", soured: false, deck, relics: [], flags: [], hp: 70 }, i + 1))
      .map((s) => screen(s, pack))
      .filter((t) => /^ {2}Starving Wolf \d+: [^\n]*intends Howl: gains \d+ Rise$/m.test(t) && !/Rise \d/.test(t));
    expect(howls.length).toBeGreaterThan(0);
    for (const t of howls) expect(t).toMatch(/^Note: Rise: /m);
  });
});

describe("the first choice", () => {
  it("LN122: the run's own first choice has its own title line, never a fight's reward's", () => {
    expect(pack.words?.opening).toBe("Choose a pair of starting cards");
  });
});

describe("ask T7-variant-titles: a variant's title is what a player would say, never its fork's arm name", () => {
  type ForkFile = { readonly forks: readonly { readonly arms: readonly { readonly name: string }[] }[] };
  const arms = new Set((JSON.parse(readFileSync(FORKS_FILE, "utf8")) as ForkFile).forks.flatMap((f) => f.arms.map((a) => a.name)));
  const asName = (title: string): string => title.toLowerCase().replace(/\s+/g, "-");

  it("no variant is titled by an arm of bible/forks.json", () => {
    expect(variantsOf(pack).map((v) => [v.name, arms.has(asName(v.title))])).toEqual(variantsOf(pack).map((v) => [v.name, false]));
  });

  it("break: the old titles, 'As decided' and 'Ring and a half', are caught", () => {
    expect(["As decided", "Ring and a half"].map((t) => arms.has(asName(t)))).toEqual([true, true]);
  });
});

// Regression (2026-12-22): core began to hand a module's `cardText` where the card is read, in the place delve's reads the
// card's own metal, and a fight that showed a card with a number for each metal (Lamp Cairn, any lifter) stopped with an error.
describe("a card in the hand", () => {
  it("says its own words, every card of the pack at stone and at bluesilver", () => {
    for (const tier of [1, 2]) {
      const keys = (Object.keys(KINDS) as KindKey[]).filter((k) => KINDS[k].course.kind !== undefined);
      for (let i = 0; i < keys.length; i += 5) {
        const deck = keys.slice(i, i + 5).map((k) => ({ card: kindId(k), upgraded: tier > 0, tier }));
        const s = encounterState(pack, { caseId: fightId(1), difficulty: "regular", soured: false, deck, relics: [], flags: [], hp: 70 }, 1);
        const at = observe(pack, s).screen;
        if (at.view !== "encounter") throw new Error("no fight");
        expect(at.hand.length).toBeGreaterThan(0);
        for (const c of at.hand) expect([c.card, c.text]).toEqual([c.card, cardText(pack, pack.content.cards[c.card]!, tier)]);
      }
    }
  });
});
