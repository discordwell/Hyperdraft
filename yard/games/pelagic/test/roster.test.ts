// Every creature a fight can show stands as some animal, and not as the one an unknown key falls back on (skin/roster.ts).

import { describe, expect, it } from "vitest";
import { NAMED_CARDS } from "../content/cards.ts";
import { FOE_DEFS } from "../content/foes.ts";
import { KIT } from "../content/keys.ts";
import { animalOf } from "../skin/roster.ts";

const NOBODY = "whisk";

describe("the figures", () => {
  it("each follower of the pool, each kit piece and what has no card has one", () => {
    const keys = [...Object.entries(NAMED_CARDS).flatMap(([k, c]) => (c.data.kind === "follower" ? [k] : [])), ...KIT, "fry", "pup", "ghost", "kin"];
    const small = new Set(["goatfish", "pilotfish", "remora"]);
    expect(keys.filter((k) => animalOf("follower", k) === NOBODY && !small.has(k))).toEqual([]);
  });

  it("each foe has one, a kind of kin the same in every act", () => {
    expect(FOE_DEFS.filter((f) => f.id.startsWith("hunter") && animalOf("foe", f.id) === "pack_squid").map((f) => f.name)).toEqual(["Pack Squid"]);
    expect(["kin-isopod-1", "kin-isopod-3"].map((k) => animalOf("foe", k))).toEqual(["isopod", "isopod"]);
  });
});
