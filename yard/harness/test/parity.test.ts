// The parity tables a game's screen list is marked against (DESIGN 6.6; HA, T1-parity): the second game keeps a second
// table, its founder's screens, in its own documents; a check that marks a screen list must read it beside the
// reference game's fifteen.

import { describe, expect, it } from "vitest";
import { parityTables } from "../reference/parity.ts";

describe("the parity tables of a game", () => {
  it("are the reference game's fifteen screens, then the game's own table from its documents", () => {
    const t = parityTables("delve");
    expect(t.map((x) => [x.from, x.rows.length])).toEqual([
      ["yard/harness/reference/parity.json", 15],
      ["docs/yard/delve/research/parity.json", 17],
    ]);
    expect(t[1]!.of).toMatch(/^Minecraft/);
    expect(t[1]!.rows[0]).toMatchObject({ screen: "Starting a world", serves: expect.stringMatching(/how hard the run is/) });
  });

  it("are the reference game's alone for a game that names no second reference", () => {
    expect(parityTables("four-dollars").map((x) => x.from)).toEqual(["yard/harness/reference/parity.json"]);
    expect(parityTables("probe").map((x) => x.rows.length)).toEqual([15]);
  });
});
