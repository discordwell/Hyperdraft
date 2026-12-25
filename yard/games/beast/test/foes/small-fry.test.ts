// The small fry of the first hallways (2026-12-24; mechanics/cage/foes, a file each): ten lesser-known numbers, each with one
// rule. What is shown before a turn's end is what happens (`asShown`), and a rule does what its sentence says and no more.

import { describe, expect, it } from "vitest";
import { game as pack } from "../../content/index.ts";
import { read } from "../helpers/cage-fixture.ts";
import type { FoeFight } from "../helpers/foe-fight.ts";
import { foeFight, playIn, viewOf } from "../helpers/foe-fight.ts";

const bars = (f: FoeFight): number => viewOf(f).bars;
const kinds = (x: { readonly signs: readonly { readonly kind: string }[] }): readonly string[] => x.signs.map((s) => s.kind);

describe("SCP-3586, One More Gull", () => {

  // Regression (the gate's probe, 2026-12-24): a card that brought one more took back some of what the fight had come to.
  it("one more of it takes back nothing of what he has done in the fight", () => {
    const { progress } = pack.rules.mechanics!.defining!;
    const f = foeFight([{ key: "gull", in: true }, "clerk"], ["duck"], { bars: 40, before: (_es, c) => void (c.cells.push({ heads: 1, kinds: ["beast_a2_clerk"], classes: ["safe"], row: 0, hundred: false }), (c.written = 3)) });
    const at = (g: FoeFight): number => progress!(read(g.s, g.game), read(g.s, g.game).enc.mech!["cage"]!);
    expect([at(f), at(playIn(f, 0))]).toEqual([1 / 3, 1 / 3]);
  });
});
