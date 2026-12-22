// The foes and fights of Act 2, the Steerworks: every foe's numbers written out for each difficulty (Hard's are the
// design's, Regular's 15% less health and 1 less on each hit), so a number that drifts in content/foes/act2.ts fails here
// by name, how each fight with two of a kind opens, and the Company Town's models.

import { describe, expect, it } from "vitest";
import type { Difficulty } from "../../../../packages/core/src/index.ts";
import { ACT2_FOES } from "../../content/foes/act2.ts";
import { foeData, opened, opens, shown, theFoes, turnOn } from "../helpers/pack.ts";

describe("Act 2's foes", () => {
  theFoes(ACT2_FOES, {
    rail_gang: { at: "ahead", hard: ["116", "drag 1, hit 6", "hit 9, +1"], regular: ["99", "drag 1, hit 5", "hit 8, +1"] },
    committee_man: { at: "alongside", hard: ["39", "car:front 8, +1", "hit 7, +1"], regular: ["33", "car:front 7, +1", "hit 6, +1"] },
    repo_man: { at: "aboard", hard: ["59", "board:third, +1", "again", "car:mine 9, +1", "hit 9, +1"], regular: ["50", "board:third, +1", "again", "car:mine 8, +1", "hit 8, +1"] },
    slag_ladle: { at: "ahead", hard: ["60", "light:hardest, hit 7", "hit 14, +1", "light:front, hit 9"], regular: ["51", "light:hardest, hit 6", "hit 13, +1", "light:front, hit 8"] },
    company_town: { at: "alongside", hard: ["300", "town 8"], regular: ["255", "town 7"] },
    town_model: { at: "ahead", hard: ["23", "hit 8, +2", "car:rear 8, +2"], regular: ["20", "hit 7, +2", "car:rear 7, +2"] },
  });

  it("starts the two on the committee a move apart; one Ladle goes for the carriage that hit hardest, the other for the front one", () => {
    expect(opens("a2_committee")).toEqual(["Move to Strike", "Point of Udder"]);
    expect(opens("a2_slag")).toEqual(["Pour on the Best", "Pour on the Front"]);
  });

  it("builds the Company Town's models at the difficulty's health, each bigger than the last, and they stand in the train's way", () => {
    const models = (difficulty: Difficulty): number[] => shown(turnOn(turnOn(opened("a2_town", difficulty)))).map((x) => x[0]).slice(1);
    expect([models("hard"), models("regular")]).toEqual([[23, 33], [20, 29]]);
    expect([foeData("town_model").inWay, foeData("company_town").inWay]).toEqual([true, undefined]);
  });
});
