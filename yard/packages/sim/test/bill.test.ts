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
import { T2_DEFAULTS, determinize, searchTurn } from "../src/index.ts";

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
