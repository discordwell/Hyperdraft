// A foe's health stands under that foe, whoever else is there: a player counted the bars from the left to know whose was
// whose (2026-12-23), for a long row was pushed away from the jars, and all of its bars with it.

import { expect, it } from "vitest";
import { createLog, newRun, observe, seed, startEncounter } from "../../../../packages/core/src/index.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { game } from "../../content/index.ts";
import client from "../index.tsx";
import { encounterOf, layoutOf } from "../table.tsx";

const boxOf = (w: number, h: number) => {
  const at = boxFor({ w, h }, "desk", client.fillsWindow);
  if (!at.ok) throw new Error("no box");
  return at.box;
};
const fight = (caseId: string) => {
  const state = newRun(game, { seed: seed(1), difficulty: "regular" });
  startEncounter({ game, state, log: createLog(false) }, { caseId: caseId as never, soured: false, street: null });
  return encounterOf(observe(game, state))!;
};

it.each(Object.keys(game.content.cases as object))("under its own beast: %s", (caseId) => {
  const enc = fight(caseId), l = layoutOf(boxOf(1728, 934), enc, enc.enemies);
  // The three lords stand in one suit of armour, each with a bar of its own beside it.
  const foes = l.figures.slice(1).filter((_, i) => !(enc.enemies[i]!.enemy as string).startsWith("lord_"));
  for (const [i, f] of foes.entries()) {
    const mid = f.plate.x + f.plate.w / 2, next = foes[i + 1];
    expect(mid).toBeGreaterThan(f.feet.x - f.before - 30);
    expect(mid).toBeLessThan(f.feet.x + f.behind + 30);
    if (next !== undefined) expect(f.plate.x + f.plate.w).toBeLessThan(next.plate.x);
  }
});

it.each([[1280, 720], [1366, 768], [1440, 810], [1728, 934]])("her health is over her Shell and clear of the foes' at %i px (it stood over the end of \"15 of 30\", 2026-12-23)", (w, h) => {
  for (const caseId of Object.keys(game.content.cases as object)) {
    const enc = fight(caseId), { shell, figures: [her, ...foes] } = layoutOf(boxOf(w, h), enc, enc.enemies);
    expect(her!.plate.y + her!.plate.h).toBeLessThan(shell.y);
    expect(her!.plate.x + her!.plate.w).toBeLessThan(Math.min(...foes.map((f) => f.plate.x)));
  }
});
