// A card in the hand reads what she deals with it now, whoever stands there and however many. A player with Lead Sinkers
// read Cut at 10 against one foe and at 6 against two, and "Deal 0 damage" on every attack beside a Corpse-carrier
// (2026-12-23). What a foe does to a hit is said over that foe while the card is held; where he stands alone the hand reads
// what lands on him (test/truth.test.ts), for there is nobody else it could be for (player 10, 2026-12-24).

import { describe, expect, it } from "vitest";
import { observe } from "../../../packages/core/src/index.ts";
import { cards } from "../content/cards/index.ts";
import { begin, game } from "../players/things.ts";

/** These count what is about to hit her, and that is another number beside each foe. */
const COMING = ["brace", "chin+", "comeon+"];
const ALL = cards.filter((c) => c.type !== "junk").flatMap((c) => [String(c.id), `${c.id}+`]).filter((c) => !COMING.includes(c));
const HANDS = Array.from({ length: Math.ceil(ALL.length / 4) }, (_, k) => ALL.slice(4 * k, 4 * k + 4));

/** What the hand reads beside these foes, with Shell enough for the Sinkers, Might, and Numb on her; `on` each foe. */
function reads(fight: string, hand: readonly string[], on: { readonly exposed?: number } = {}): readonly string[] {
  const state = begin(fight, hand.join(" "), ["sinkers"], []);
  if (state.screen.screen !== "encounter") throw new Error("no fight");
  const { player, enemies } = state.screen.enc;
  Object.assign(player, { block: 24, energy: 9 });
  Object.assign(player.statuses, { grit: 3, shaken: 1 });
  for (const e of enemies) Object.assign(e.statuses, on);
  const { screen } = observe(game, state);
  if (screen.view !== "encounter") throw new Error("no fight");
  return hand.map((_, k) => screen.hand[k]!.text);
}

describe("a hand reads the same whoever stands there", () => {
  it.each(HANDS.map((h) => [h.join(" "), h] as const))("%s", (_name, hand) => {
    const one = reads("a1_stag", hand);
    expect(reads("a1_sextons", hand), "two foes").toEqual(one);
    expect(reads("a1_heap", hand), "a Corpse-carrier").toEqual(one);
    expect(reads("a1_sextons", hand, { exposed: 2 }), "two, Cracked").toEqual(one);
  });
});

// Brace read 29 where the Bit of Fence had halved the blow to 14, and still 29 with the next two hits sure to miss (2026-12-23).
describe("Brace gives what the page says is coming", () => {
  it.each([["as it stands", {}], ["halved", { wedge: 1 }], ["the next hit misses", { slip: 1 }]] as const)("%s", (_name, on) => {
    for (const fight of ["a1_trapjaw", "a1_keds", "a1_sextons"]) {
      const state = begin(fight, "brace", [], []);
      if (state.screen.screen !== "encounter") throw new Error("no fight");
      state.screen.enc.player.block = 0;
      Object.assign(state.screen.enc.mech!["moult"] as object, on);
      const { screen } = observe(game, state);
      if (screen.view !== "encounter") throw new Error("no fight");
      const { hand, incoming } = screen, said = /\((\d+)\)/.exec(hand[0]!.text)?.[1] ?? "0";
      expect(Number(said), `${fight}: ${hand[0]!.text}`).toBe(incoming.total);
    }
  });
});
