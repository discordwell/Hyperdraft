// The chassis's sentences in delve's words (content/words.ts), read where a player meets them: the narration of a Work
// and the fight's screen (LN38, LN40, LN120), the text game's story line (LN40), the run's own first choice (LN122),
// and the variants' titles (ask T7-variant-titles). Each example fails on the chassis's own words.

import { describe, expect, it } from "vitest";
import type { Game, GameState } from "../../../packages/core/src/index.ts";
import { observe } from "../../../packages/core/src/index.ts";
import { renderObservation } from "../../../packages/protocol/src/index.ts";
import { encounterState } from "../../../packages/sim/src/index.ts";
import { game as pack } from "../content/index.ts";
import { fightId } from "../content/fights.ts";
import { words } from "../content/words.ts";
import { KINDS, kindId } from "../mechanics/course/kinds.ts";
import type { KindKey } from "../mechanics/course/kinds.ts";
import { cardText } from "../mechanics/course/words.ts";
import { fixture } from "./helpers/course-fixture.ts";

/** The course's fixture with delve's words, so a line is said as the game says it. */
const said: Game = { ...fixture, words };

const screen = (s: GameState, game: Game = said): string => renderObservation(observe(game, s));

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
