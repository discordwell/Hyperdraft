// A scene that asks which boss the act was dealt: of an act that lists several, one is drawn for each run, and what is told
// before him is told of him (skate's ask, 2026-12-24).

import { expect, it } from "vitest";
import type { EndingSlot, Game } from "../../src/index.ts";
import { newRun, panelsOf, seed } from "../../src/index.ts";
import { caseId } from "../../src/ids.ts";
import { game as scaffold } from "../../../../harness/scaffold/content/index.ts";

it("a scene shows the picture of the boss this act was dealt, and one for any other", () => {
  const game = scaffold as unknown as Game;
  const run = newRun(game, { seed: seed(1), difficulty: "regular" }).run;
  const [ferry, clock] = [caseId("ferry"), caseId("clock")];
  const dealt = (boss: typeof ferry) => ({ ...run, deal: { last: [], places: { [run.act]: { boss } } } });
  const scene: readonly EndingSlot[] = [
    [{ when: [{ cond: "boss", case: ferry, is: true }], panel: "ferry", says: [] }, { when: [], panel: "any", says: [] }],
    [{ when: [{ cond: "boss", case: ferry, is: false }], panel: "no-ferry", says: [] }],
  ];
  const shown = (boss: typeof ferry): readonly string[] => panelsOf(game, dealt(boss), scene).map((p) => p.panel);
  expect(shown(ferry)).toEqual(["ferry"]);
  expect(shown(clock)).toEqual(["any", "no-ferry"]);
});
