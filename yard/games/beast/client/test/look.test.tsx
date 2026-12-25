// The look unit's tests (T7, 2026-12-11; round 10 on the cage, 2026-12-15): every glyph is drawn, in the skin's inks;
// every final the art run keeps is named and loads its own file, and every final the art tables name is on disk; every
// thing of the pack draws idle, attack, hit and defeat as a final or as a stand-in that is no figure of boxes, and a
// painted thing never swaps to a drawing for a pose it lacks; the fallen lie on the floor, in code on the 2D stage and
// laid flat in the 3D cast, and the tables list them and every fight's damaged room for the 3D redo; the drawings made
// in code (a place, the plan, the host's face, the open cage, the shut cell, his tally) draw in the skin's inks; the plan
// numbers the rows the map draws; and the skin reads (its text on its fills), with no lead ink red, orange or
// near-black, and the guards' red pencil on the Hard room's mark alone. G2 (2026-12-17): what the later acts name with no
// picture of their own stands in on the nearest picture the game has (LN200). Run from yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/look.test.tsx

import { describe, expect, it } from "vitest";
import { game } from "../../content/index.ts";
import { ACT_PLATE, FINAL_NAMES, ROOMS, artWith, look, stage } from "../art.tsx";
import { ART } from "../shape.tsx";
import { BOSSES_LATER } from "../acts.ts";

/** The game's pictures as they are put together: a page of the story painted whole (whole.test.tsx) is nothing drawn here. */
const art = artWith({});

// ---- colour, as the art check measures it (tools/art/check/measure.py) -------------------------------------------------

// ---- a skin's contrast (packages/shell/test/contrast.test.ts, which a T7 copies for its own skin) -----------------------

// ---- a 3D rig's extent ---------------------------------------------------------------------------------------------------

// ---- the tests ----------------------------------------------------------------------------------------------------------

describe("the finals", () => {
  // Regression (the three lookers, T7 r5 to r7; LN165): every fight stood in the one corridor, the laundry, the boiler
  // room, the lockers and Cell Nine too. A fight in a room the story names stands in that room's own plate.
  it("stands each fight in the room the story names, and every other in its act's hall, each on the style's own plate or on its hall's", () => {
    // SCP-3125's is no act's hall: scp-3125.test.tsx has it.
    const its = new Set<string>(BOSSES_LATER.cases.last);
    for (const [c, def] of Object.entries(game.content.cases).filter(([c]) => !its.has(c))) {
      const b = look.backdrop(c);
      const hall = def.act > 1 ? ACT_PLATE[def.act]! : ART.hall;
      expect(b, c).toBe(ROOMS[c] === undefined ? hall : `bg/cells/${ROOMS[c]}`);
      // A room drawn in code alone has no flat plate: where the 3D cannot be, its fight stands in its act's hall.
      expect(stage.backdrop(b), c).toEqual({ picture: ROOMS[c] === undefined || FINAL_NAMES.includes(b.replaceAll("/", ".")) ? b : hall });
      expect(art.picture(b), c).not.toBeNull();
    }
    for (const c of Object.keys(ROOMS)) expect(Object.keys(game.content.cases), c).toContain(c);
    expect(look.backdrop("beast_laundry")).toBe("bg/cells/laundry");
    expect(look.backdrop("beast_cell_nine")).toBe("bg/cells/nine");
    expect(look.backdrop("beast_monitor")).toBe(ART.hall);
  });
});

