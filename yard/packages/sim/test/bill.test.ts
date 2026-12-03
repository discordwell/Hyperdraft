// The fire gate for the bill's relics (2026-12-03): Hair of the Dog and
// Bootlegger's Truck fire only while you are Reeling, which the fire census
// seldom reaches (Hair of the Dog never fired in it), so T2 is shown each
// one's turn and its first play must fire the relic it holds. Reeling is set
// by hand; T2 plans on a public sample, and its first play is made for real.

import { describe, expect, it } from "vitest";
import type { GameState } from "@yard/core";
import { step } from "@yard/core";
import { noir } from "@yard/content-noir";
import { edit, enc, flatEvents, start } from "../../content-noir/test/verify/helpers.ts";
import { EVAL_WEIGHTS, T2_DEFAULTS, determinize, evaluate, searchTurn, simIn } from "../src/index.ts";

/** Ninth Street (Mugger 26 HP, Pickpocket 14 HP) with this hand on top, Reeling. */
const reeling = (hand: string[], relics: string[]): GameState =>
  edit(start(noir, { case: "ninth_street_shakedown", deck: [...hand, "duck", "duck", "snoop", "snoop", "duck", "duck", "snoop"], relics }), (c) => void (enc(c).turnState.reeling = true));

/** T2's first play from the state, made in the real game: the card it played and the relics whose triggers fired. */
function firstPlay(s: GameState): { card: string; fired: string[] } {
  const first = searchTurn(noir, determinize(noir, s, 7), T2_DEFAULTS, { steps: 0 }).plans[0]!.plays[0]!;
  if (first.t !== "play") throw new Error(`T2 ended the turn: ${JSON.stringify(first)}`);
  const r = step(noir, s, first);
  if (!r.ok) throw new Error("rejected");
  const fired = flatEvents(r.events).flatMap((e) => (e.e === "triggered" ? [(e["by"] as { relic?: string }).relic ?? ""] : []));
  return { card: s.run.deck[first.card]!.card, fired };
}

describe("T2 fires the bill's relics when the bill gives it the chance", () => {
  it("Hair of the Dog: Reeling with a drink and a Haymaker, it drinks first, which steadies it and draws a card", () => {
    expect(firstPlay(reeling(["haymaker", "shot_of_rye", "duck", "duck", "snoop"], ["hair_of_the_dog"]))).toEqual({ card: "shot_of_rye", fired: ["hair_of_the_dog"] });
  });

  it("Bootlegger's Truck: Reeling with two Attacks, it swings first, and the miss brings the Truck down", () => {
    const { card, fired } = firstPlay(reeling(["haymaker", "jab", "duck", "duck", "snoop"], ["bootleggers_truck"]));
    expect(["haymaker", "jab"]).toContain(card);
    expect(fired).toEqual(["bootleggers_truck"]);
  });
});

// Drunk verify finding 9: holding Rosa's Tab or the Truck from run start, T2 drank to 3 or more on fewer turns
// than without (74 and 75 against 87), as its leaf charged the bill the same whatever was held. The ruling's
// upside relics (item 9, 2026-12-03: "their finder wants more booze") must make the night cheaper to it.
describe("T2's leaf sees what the bill's relics give back", () => {
  const leaf = (relics: string[], drunk: number) =>
    evaluate(simIn(noir, edit(start(noir, { case: "ninth_street_shakedown", deck: ["jab", "duck", "snoop", "duck", "jab", "duck"], relics }), (c) => void (enc(c).player.drunk = drunk))), EVAL_WEIGHTS);
  /** What a night at Drunk 4 costs against Drunk 2, which is no bill: bill 2 now and bill 1 a turn later. */
  const night = (relics: string[]) => leaf(relics, 2) - leaf(relics, 4);

  it("with nothing held a night costs drunkOver for each point, two now and half of one later", () => {
    expect(night([])).toBeCloseTo(-EVAL_WEIGHTS.drunkOver * 2.5, 6);
  });

  it("Rosa's Tab, Iron Liver and the Truck each make it cheaper, and the Truck's two enemies cheaper than Rosa's Tab", () => {
    const none = night([]);
    const by = Object.fromEntries(["rosas_tab", "iron_liver", "bootleggers_truck", "hair_of_the_dog"].map((r) => [r, night([r])]));
    expect(by["rosas_tab"]).toBeLessThan(none);
    expect(by["iron_liver"]).toBeLessThan(none);
    expect(by["iron_liver"]).toBeGreaterThan(by["rosas_tab"]!);
    expect(by["bootleggers_truck"]).toBeLessThan(by["rosas_tab"]!);
    // Hair of the Dog only softens a Reeling a drink can cure, which the search sees within the turn.
    expect(by["hair_of_the_dog"]).toBeCloseTo(none, 6);
  });
});
