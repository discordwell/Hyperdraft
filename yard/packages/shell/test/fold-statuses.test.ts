// X4c (asks T4-fold-scaffold, T4-fold-client): core's foldEvents takes the game's status table, and the client
// template's engine (harness/scaffold/client/engine.tsx) and the bench's (test/bench/engine.tsx) folded without it, so
// on a game with statuses of its own a fight's start and every foe that came in showed the classic four. Here the
// scaffold's pack is given a status of its own; each engine's fold must show it, and only it.

import { describe, expect, it, vi } from "vitest";
import type { GameEvent, StatusTable, View } from "../../../packages/core/src/index.ts";
import { caseId, enemyId, enemyUid, stepKey } from "../../../packages/core/src/index.ts";

const OWN: StatusTable = [{ id: "rise", behaviour: "hitBonus", ticks: "never", name: "Rise" }];

vi.mock("../../../harness/scaffold/content/index.ts", async (orig) => {
  const m = await orig<typeof import("../../../harness/scaffold/content/index.ts")>();
  return { ...m, game: { ...m.game, statuses: OWN } };
});

const { engine: template } = await import("../../../harness/scaffold/client/engine.tsx");
const { engine: bench } = await import("./bench/engine.tsx");

const START: GameEvent = { e: "encounterStarted", case: caseId("scaffold_first"), beats: [], meter: null, augie: stepKey("start"), opening: null };
const ARRIVED: GameEvent = { e: "arrived", enemy: enemyUid(3), def: enemyId("scaffold_dummy"), hp: 10, cast: null, from: null };
const BOARD: View = { hp: 60, gold: 0, deck: [], encounter: null };

describe("the fold of a game with a status of its own", () => {
  it("the client template's: a fight's start and a foe coming in hold the game's status, not the classic four", () => {
    const v = template.fold(template.fold(BOARD, START), ARRIVED);
    expect(v.encounter?.statuses).toEqual({ rise: 0 });
    expect(v.encounter?.enemies.map((e) => e.statuses)).toEqual([{ rise: 0 }]);
  });

  it("the bench's: the same", () => {
    const v = bench.fold(bench.fold({ inner: BOARD, bench: [null, null] } as never, START), ARRIVED) as unknown as { readonly inner: View };
    expect(v.inner.encounter?.statuses).toEqual({ rise: 0 });
    expect(v.inner.encounter?.enemies.map((e) => e.statuses)).toEqual([{ rise: 0 }]);
  });
});
