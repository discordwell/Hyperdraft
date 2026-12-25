// What stands works at the tier it last fired at. Regression (2026-12-22, a player's Hard run, twice): Ring Wall
// lifted a tier by a Cairn or by Night's Bargain said 24, 72 and 144 on its face, and the walls gained the 12 and 36 of its
// own metal; Prospector's Lamp's dig and Shale Wall's Cracks were read the same way. Here every card that stands is lifted,
// and does what the same card forged that high does, its counts by its own metal kept, which is what its face says. What
// adds to every dig counts by the tier it stands at, and keeps the highest: regression (2026-12-22, a fresh player), a Step Up
// before Mother Lode was thrown away.

import { describe, expect, it } from "vitest";
import type { KindKey } from "../../mechanics/course/kinds.ts";
import { KINDS } from "../../mechanics/course/kinds.ts";
import { COURSE_TUNING } from "../../mechanics/course/tuning.ts";
import { growsTo } from "../../mechanics/course/words.ts";

describe("what a tier the row gives changes of a card (words.ts `growsTo`)", () => {
  it("every number of Mother Lode and a wall, some of Topple (its throws go by its metal), none of a Cairn", () => {
    const grows = (key: KindKey) => growsTo(KINDS[key].course, 1, 4, COURSE_TUNING);
    expect((["motherlode", "cart", "wall", "topple", "cairn", "temper"] as const).map(grows)).toEqual(["all", "all", "all", "some", "none", "none"]);
  });
});
