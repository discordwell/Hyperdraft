// The run's first offer (2026-12-23), three things in a storeroom's lockers: a player found that Night-Vision Camera, of the three offered, "does nothing at all with
// starting cards". Each trophy that may stand there changes what the starting deck comes to in some fight of Act 1.

import { describe, expect, it } from "vitest";
import { LOCKER_TEN } from "../content/relics.ts";
import type { TrophyKey } from "../mechanics/types.ts";
import { moves, played, roomsOf } from "./helpers/trophy-moves.ts";

describe("the first offer", () => {
  const fights = roomsOf(1).map((room, i) => played(room, 1 + i));
  const idle = (ks: readonly TrophyKey[]): readonly TrophyKey[] => ks.filter((k) => !fights.some((f) => moves(k, f)));

  it("holds only trophies that do something with the deck he starts with", () => {
    expect(idle(LOCKER_TEN)).toEqual([]);
  });

  it("would not hold those that wait for a card he has none of", () => {
    const wait: readonly TrophyKey[] = ["night_vision", "gift_bag", "biscuit", "poker_chip"];
    expect(idle(wait)).toEqual(wait);
  });
});
