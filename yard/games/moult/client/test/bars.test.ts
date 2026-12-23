// A foe's health stands under that foe, whoever else is there: a player counted the bars from the left to know whose was
// whose (2026-12-23), for a long row was pushed away from the jars, and all of its bars with it.

import { expect, it } from "vitest";
import { createLog, newRun, observe, seed, startEncounter } from "../../../../packages/core/src/index.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { game } from "../../content/index.ts";
import client from "../index.tsx";
import { encounterOf, layoutOf } from "../table.tsx";

const at = boxFor({ w: 1728, h: 934 }, "desk", client.fillsWindow);
if (!at.ok) throw new Error("no box");

it.each(Object.keys(game.content.cases as object))("under its own beast: %s", (caseId) => {
  const state = newRun(game, { seed: seed(1), difficulty: "regular" });
  startEncounter({ game, state, log: createLog(false) }, { caseId: caseId as never, soured: false, street: null });
  const o = observe(game, state), enc = encounterOf(o)!, l = layoutOf(at.box, enc, enc.enemies);
  // The three lords stand in one suit of armour, each with a bar of its own beside it.
  const foes = l.figures.slice(1).filter((_, i) => !(enc.enemies[i]!.enemy as string).startsWith("lord_"));
  for (const [i, f] of foes.entries()) {
    const mid = f.plate.x + f.plate.w / 2, next = foes[i + 1];
    expect(mid).toBeGreaterThan(f.feet.x - f.before - 30);
    expect(mid).toBeLessThan(f.feet.x + f.behind + 30);
    if (next !== undefined) expect(f.plate.x + f.plate.w).toBeLessThan(next.plate.x);
  }
});
