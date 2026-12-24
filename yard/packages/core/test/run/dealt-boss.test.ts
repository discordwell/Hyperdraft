// A scene that asks which boss the run was dealt: of an act that lists several, one is drawn for each run, and what is told
// before him is told of him (skate's ask, 2026-12-24). Where an act lists one alone, he is every run's.

import { expect, it } from "vitest";
import type { EndingSlot, Game } from "../../src/index.ts";
import { newRun, panelsOf, seed } from "../../src/index.ts";
import { caseId } from "../../src/ids.ts";
import { game as scaffold } from "../../../../harness/scaffold/content/index.ts";

const [ferry, clock] = [caseId("ferry"), caseId("clock")];
/** The scaffold with those bosses in its first act. */
const withBosses = (first: typeof ferry, ...others: readonly (typeof ferry)[]): Game => {
  const game = scaffold as unknown as Game, [act, ...later] = game.content.acts;
  const boss = (fallback: typeof ferry) => ({ variants: [], fallback });
  return { ...game, content: { ...game.content, acts: [{ ...act!, boss: boss(first), others: { bosses: others.map(boss) } }, ...later] as unknown as Game["content"]["acts"] } };
};
const scene: readonly EndingSlot[] = [
  [{ when: [{ cond: "boss", case: ferry, is: true }], panel: "ferry", says: [] }, { when: [], panel: "any", says: [] }],
  [{ when: [{ cond: "boss", case: ferry, is: false }], panel: "no-ferry", says: [] }],
];
const run = newRun(scaffold as unknown as Game, { seed: seed(1), difficulty: "regular" }).run;

it("a scene shows the picture of the boss this run was dealt, and one for any other", () => {
  const shown = (boss: typeof ferry): readonly string[] => panelsOf(withBosses(ferry, clock), { ...run, deal: { last: [], places: { [run.act]: { boss } } } }, scene).map((p) => p.panel);
  expect(shown(ferry)).toEqual(["ferry"]);
  expect(shown(clock)).toEqual(["any", "no-ferry"]);
});

it("a boss alone in his act is every run's, though nothing is dealt there", () => {
  const { deal: _, ...undealt } = run;
  expect(panelsOf(withBosses(ferry), undealt as typeof run, scene).map((p) => p.panel)).toEqual(["ferry"]);
  expect(panelsOf(withBosses(clock), undealt as typeof run, scene).map((p) => p.panel)).toEqual(["any", "no-ferry"]);
});
