// Regular's foes stay as they are while Hard's are given words of their own (content/foes.ts `HARDS`) and other health for
// them (a row's `regular`): each foe's health, its moves in their order and what it has of its own, as Regular plays it. A
// foe that Regular is meant to have another way is changed in regular.json too.

import { describe, expect, it } from "vitest";
import { ENEMIES } from "../../content/foes.ts";
import { game } from "../../content/index.ts";
import { foeDataOf } from "../../mechanics/train/data.ts";
import { endsAsSaid } from "../helpers/ahead.ts";
import { braces } from "../helpers/foe-work.ts";
import { foeAs } from "../helpers/pack.ts";
import REGULAR from "./regular.json" with { type: "json" };

describe("a foe on Regular", () => {
  it("has the health, the moves and the words of its own that it had before Hard's got any", () => {
    expect(Object.fromEntries(ENEMIES.map((e) => [e.id, [...foeAs(e, "regular"), foeDataOf(game, e.id)]]))).toEqual(REGULAR);
  });

  it("moves after a Highball, where the same foe on Hard moves before it", () => {
    const first = (["regular", "hard"] as const).map((d) => endsAsSaid(game, braces("a2_band", d), ":hb").said.acts.map((a) => a.during === "highball"));
    expect(first).toEqual([[false, false], [true, false]]);
  });
});
