// A card laid in the turn, which may be taken back until something has counted it (mechanics/train/lays.ts).

import { expect, it } from "vitest";
import { legalAction } from "../../../packages/core/src/index.ts";
import type { Scene } from "./helpers/scene.ts";
import { idle, scene } from "./helpers/scene.ts";

/** Whether the card laid on a carriage can come back, by the page and by the engine. */
function free(s: Scene, on: number): boolean {
  const { laid } = s.shown.flatcars[on - 1]!;
  const comes = legalAction(s.game, s.s, `mech:train:lift:${laid!.uid}`) !== null;
  expect(laid!.stays).toBe(!comes);
  return comes;
}

// A promise, 2. 22 December: laid on an empty train it drew the foe, Armour Plate was played for the carriage it went for,
// and the card came back with its energy. 24 December: so did one the Devil had climbed onto, and he stood on nothing.
it("a card laid stays once a card played has counted it, or a foe stands on it; one laid after is free to come back", () => {
  const laid = scene({ hand: ["headbutt", "rivet_gun", "armour_plate", "brace"] }).lay("headbutt", 1);
  expect(free(laid, 1)).toBe(true);
  for (const counts of ["rivet_gun", "armour_plate"] as const) {
    const played = laid.play(counts);
    expect([counts, free(played, 1), free(played.lay("brace", 2), 2)]).toEqual([counts, false, true]);
  }
  expect(free(scene({ hand: ["headbutt"], foes: [idle(), idle()], aboard: { 1: 1 } }).lay("headbutt", 1), 1)).toBe(false);
});
