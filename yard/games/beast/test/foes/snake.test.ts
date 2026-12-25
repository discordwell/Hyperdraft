// SCP-8647, the Snake of Doors (mechanics/cage/foes/snake.ts): once a fight the last cell shut comes open again.

import { describe, expect, it } from "vitest";
import { read } from "../helpers/cage-fixture.ts";
import type { FoeFight } from "../helpers/foe-fight.ts";
import { asShown, foeFight, playIn } from "../helpers/foe-fight.ts";

/** The move each thing on the board shows, by its name. */
const shows = (f: FoeFight): (string | undefined)[] => {
  const es = read(f.s, f.game);
  return es.enc.enemies.map((e) => es.game.content.enemies[e.enemy]!.pattern.actions.find((a) => a.id === e.intent?.action)?.name);
};
const kinds = (f: { readonly signs: readonly { readonly kind: string; readonly on: object }[] }) => f.signs.map((s) => [s.kind, s.on]);

describe("SCP-8647, the Snake of Doors", () => {

  // Regression (2026-12-22): a prize on the one in front left the second showing his own move, with a cell there to burn.
  it("a prize on the first leaves the one cell to the second, who shows it at once", () => {
    const f = foeFight(["snake", "snake", "kennel_dog"], ["prize"], { before: (_es, c) => void c.cells.push({ heads: 1, kinds: ["beast_a2_grub"], classes: ["safe"], row: 0, hundred: false }) });
    const given = playIn(f, 0, 0);
    expect(shows(given)[1]).toBe("Come Unlocked");
    expect(kinds(asShown(given))).toEqual([["burns", { cell: 0 }]]);
  });
});
