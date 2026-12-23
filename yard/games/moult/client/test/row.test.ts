// What bars the way to another stands before it on the page: the shell the Dowager climbs out of stood behind her, while no card
// could reach her for it (2026-12-23).

import { expect, it } from "vitest";
import { createLog, legalActions, newRun, observe, seed, startEncounter, step } from "../../../../packages/core/src/index.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { game } from "../../content/index.ts";
import client from "../index.tsx";
import { encounterOf, enemyId, layoutOf } from "../table.tsx";

it.each([["desk", { w: 1728, h: 934 }], ["phone", { w: 844, h: 390 }]] as const)("the empty one stands before the Dowager: %s", (form, size) => {
  const at = boxFor(size, form, client.fillsWindow);
  if (!at.ok) throw new Error("no box");
  const state = newRun(game, { seed: seed(1), difficulty: "regular", deck: [{ card: "cut", upgraded: false }] } as never);
  startEncounter({ game, state, log: createLog(false) }, { caseId: "a3_dowager" as never, soured: false, street: null });
  if (state.screen.screen !== "encounter") throw new Error("no fight");
  state.screen.enc.enemies[0]!.hp = 1;
  const after = step(game, state, legalActions(game, state).find(({ action: a }) => a.t === "play")!.action);
  if (!after.ok) throw new Error("refused");
  const enc = encounterOf(observe(game, after.state))!, l = layoutOf(at.box, enc, enc.enemies);
  const x = (kind: string): number => l.figures.find((f) => f.id === enemyId(enc.enemies.find((e) => (e.enemy as string) === kind)!.uid))!.feet.x;
  expect(x("dowager_empty_1")).toBeLessThan(x("dowager_2"));
});
