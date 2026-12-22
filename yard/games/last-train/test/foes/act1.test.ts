// The foes and fights of Act 1, the Low Country: every foe's numbers written out for each difficulty (Hard's are the
// design's, Regular's 15% less health and 1 less on each hit), so a number that drifts in content/foes/act1.ts fails here
// by name, and how each fight with two of a kind opens.

import { describe, expect, it } from "vitest";
import { ACT1_FOES } from "../../content/foes/act1.ts";
import { opened, opens, shown, theFoes, turnOn } from "../helpers/pack.ts";

describe("Act 1's foes", () => {
  theFoes(ACT1_FOES, {
    yard_bull: { at: "ahead", hard: ["58", "hit 6, +1", "drag 1, hit 5, +1", "hit 10, +1"], regular: ["49", "hit 5, +1", "drag 1, hit 4, +1", "hit 9, +1"] },
    heeler: { at: "alongside", hard: ["34", "hit 7, +1", "+1", "again", "car:rear 8, +1", "hit 7, +1"], regular: ["29", "hit 6, +1", "+1", "again", "car:rear 7, +1", "hit 6, +1"] },
    rustler: { at: "aboard", hard: ["30", "hit 6", "board:rear, +1", "again", "car:mine 8, +1", "hit 8, +1"], regular: ["26", "hit 5", "board:rear, +1", "again", "car:mine 7, +1", "hit 7, +1"] },
    brand_inspector: { at: "aboard", hard: ["100", "board:front, +1", "again", "hit 13, +1", "car:mine 15, +1"], regular: ["85", "board:front, +1", "again", "hit 12, +1", "car:mine 14, +1"] },
    hangman: { at: "alongside", hard: ["110", "hit 9, +1", "block 9, hit 8, +1", "hit 13, +1"], regular: ["94", "hit 8, +1", "block 9, hit 7, +1", "hit 12, +1"] },
    hook_car: { at: "alongside", hard: ["44", "hook", "hit 6"], regular: ["37", "hook", "hit 5"] },
  });

  it("starts the two dogs a move apart; one Rustler climbs on at once, and the other hits first and climbs on a turn later", () => {
    expect(opens("a1_heelers")).toEqual(["Catch Up", "Snap"]);
    expect(opens("a1_rustlers")).toEqual(["Climb On at the Back", "Ride In Close"]);
    expect(shown(turnOn(opened("a1_rustlers", "hard"))).map((x) => x[1])).toEqual(["Pry the Coupling", "Climb On at the Back"]);
  });

  it("puts nothing on top of the boss's own health on Hard", () => {
    expect([shown(opened("a1_hangman", "hard")).map((x) => x[0]), shown(opened("a1_hangman", "regular")).map((x) => x[0])]).toEqual([[110, 44], [94, 37]]);
  });
});
