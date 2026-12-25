// Form F6 of the doubled pool in the text game a test player plays: a relic makes a Drink card's play end with a scry
// the card's own text does not show (the owner, 2026-12-19: "every time you drink you scry 2"). A batch stops at it as
// at a card's own scry, and the player answers it in words and finishes the turn.

import { describe, expect, it } from "vitest";
import type { RelicDef } from "@yard/core";
import { observe, relicId } from "@yard/core";
import { actionNames } from "@yard/protocol";
import { applyBatch } from "../src/index.ts";
import { caseOf, enc, gameWith, start, symbolsGoal } from "../../content-noir/test/verify/helpers.ts";

const BOOTH: RelicDef = { id: relicId("f6_corner_booth"), name: "Corner Booth", rarity: "uncommon", passives: { triggers: [], statics: [{ mod: "drinkScries", n: 2 }] } };
const POST_CASE = caseOf("f6_post", { enemies: ["verify_post"] as never, steps: [{ key: "big", goals: [symbolsGoal(40, "boot", "lens", "lips", "key", "book")] as never }] });
const game = gameWith({ cases: [POST_CASE], relics: [BOOTH] });

describe("F6 in the text game", () => {
  // The owner, 2026-12-19: "every time you drink you scry 2": no command is played past cards the player has not seen.
  it("a batch that plays a Drink card beside the relic stops at its scry; the player answers it and ends the turn", () => {
    const s = start(game, { case: "f6_post", deck: ["shot_of_rye", "jab", "jab", "duck", "snoop", "jab", "jab", "duck", "duck", "jab"], relics: ["f6_corner_booth"] });
    const named = actionNames(observe(game, s));
    const rye = named.find((n) => n.legal.action.t === "play" && n.legal.action.card === 1)!.name;
    const endTurn = named.find((n) => n.legal.action.t === "endTurn" && n.legal.action.payload === "")!.name;
    const first = applyBatch(game, s, [rye, endTurn], 1);
    expect(first.stop).toEqual({ stop: "interrupted", index: 0, reason: "a scry revealed cards you have not seen" });
    expect(first.notApplied).toEqual([endTurn]);
    const answer = actionNames(observe(game, first.state)).find((n) => n.legal.action.t === "scryPlace")!.name;
    expect(answer).toMatch(/^scry: keep /);
    const second = applyBatch(game, first.state, [answer, endTurn], 2);
    expect(second.stop).toBe(null);
    expect(enc(second.state).turn).toBe(2);
  });
});
