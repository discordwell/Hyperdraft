// What the case band draws for a rival's meter and an optional step comes as
// data, never a sentence the screen parses (ui-v2 7; ui-v2-additions 3; the
// screen's core asks items 1 and 3, screen T0, 2026-12-04): the meter names
// whose Advance fills it (the rival's face) and gives its result as parts (the
// glyph at its end), a flag part in a player's words; an optional step gives
// its reward as parts (the coin and "+10", the clue, the heart).

import { describe, expect, it } from "vitest";
import type { EncounterView, GameState } from "@yard/core";
import { observe } from "@yard/core";
import { noir } from "../src/index.ts";
import { RAGMAN_WARNED } from "../src/act1/flags.ts";
import { start } from "./verify/helpers.ts";

const screen = (s: GameState): EncounterView => {
  const o = observe(noir, s);
  if (o.screen.view !== "encounter") throw new Error(`not in an encounter: ${o.screen.view}`);
  return o.screen;
};
const at = (id: string) => screen(start(noir, { case: id, deck: Array<string>(10).fill("duck") }));

describe("the rival's meter as data (core ask 1)", () => {
  it("Sorkin's runner: his face, and a full meter warns the Ragman, in a player's words", () => {
    const m = at("sorkin_writes_everything_down").meter!;
    expect(m.by).toEqual(["runner"]);
    // The flag's meaning as the content words it (ruling 18 widened it: the runner, or a brawl heard uptown).
    expect(m.resultParts).toEqual([{ part: "flag", flag: "ragman_warned", meaning: noir.content.flags[RAGMAN_WARNED]!.meaning }]);
    // The printed sentence stays for the log and the text game.
    expect(m.result).toBe("Set *ragman_warned*");
  });

  it("the Ashworth butler: a full meter rewrites the writing desk and burns the letter", () => {
    const m = at("ashworth_study").meter!;
    expect(m.by).toEqual(["butler"]);
    expect(m.resultParts.map((p) => p.part)).toEqual(["rewrite", "flag"]);
    expect(m.resultParts[1]).toMatchObject({ flag: "letter_burned", meaning: "The butler burned the letter." });
  });
});

describe("the optional step's reward as data (core ask 3)", () => {
  it("the glovebox pays 10 gold, the cufflink is a clue, the coffee heals 4", () => {
    expect(at("a_truck_off_pier_nine_act1").optional!.rewardParts).toEqual([{ part: "reward", grant: { grant: "gold", amount: 10 }, says: "10 gold" }]);
    // 2026-12-06, BRIEF 5.14: every optional step pays something small beside its flag.
    expect(at("ashworth_study").optional!.rewardParts).toEqual([{ part: "reward", grant: { grant: "gold", amount: 10 }, says: "10 gold" }, { part: "flag", flag: "cufflink", meaning: "You took a cufflink off Mr. Ashworth's desk." }]);
    expect(at("coffee_in_the_jungle_act1").optional!.rewardParts).toEqual([{ part: "heal", amount: 4 }]);
  });
});

// The owner, 2026-12-06 (BRIEF 5.14): "card rarity should have a visual indication". Every card face carries it.
describe("a card's rarity on every face", () => {
  it("the hand shows each card's rarity, as its definition has it", () => {
    const v = screen(start(noir, { case: "ashworth_study", deck: ["haymaker", "the_long_con", "rub_salt_in", "jab", "duck"] }));
    expect(v.hand.map((h) => [h.card, h.rarity])).toEqual([["haymaker", "common"], ["the_long_con", "uncommon"], ["rub_salt_in", "uncommon"], ["jab", "starter"], ["duck", "starter"]]);
  });
});
