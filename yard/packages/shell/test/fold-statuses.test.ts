// X4c (asks T4-fold-scaffold, T4-fold-client): core's foldEvents takes the game's status table, and the client
// template's engine (harness/scaffold/client/engine.tsx) and the bench's (test/bench/engine.tsx) folded without it, so
// on a game with statuses of its own a fight's start and every foe that came in showed the classic four. Here the
// scaffold's pack is given a status of its own; each engine's fold must show it, and only it. The shell names no game
// and imports no engine (test/no-game.test.ts), so the pack is reached only through the mock and the events are data.

import { describe, expect, it, vi } from "vitest";

const OWN = [{ id: "rise", behaviour: "hitBonus", ticks: "never", name: "Rise" }];

vi.mock("../../../harness/scaffold/content/index.ts", async (orig) => {
  const m = await orig<Record<string, unknown>>();
  return { ...m, game: { ...(m["game"] as object), statuses: OWN } };
});

type Folded = { readonly encounter: { readonly statuses: unknown; readonly enemies: readonly { readonly statuses: unknown }[] } | null };
type Fold = (view: never, event: never) => unknown;

const { engine: template } = await import("../../../harness/scaffold/client/engine.tsx");
const { engine: bench } = await import("./bench/engine.tsx");

const START = { e: "encounterStarted", case: "scaffold_first", beats: [], meter: null, augie: "start", opening: null } as never;
const ARRIVED = { e: "arrived", enemy: 3, def: "scaffold_dummy", hp: 10, cast: null, from: null } as never;
const BOARD = { hp: 60, gold: 0, deck: [], encounter: null } as never;

describe("the fold of a game with a status of its own", () => {
  it("the client template's: a fight's start and a foe coming in hold the game's status, not the classic four", () => {
    const fold = template.fold as unknown as Fold;
    const v = fold(fold(BOARD, START) as never, ARRIVED) as Folded;
    expect(v.encounter?.statuses).toEqual({ rise: 0 });
    expect(v.encounter?.enemies.map((e) => e.statuses)).toEqual([{ rise: 0 }]);
  });

  it("the bench's: the same", () => {
    const fold = bench.fold as unknown as Fold;
    const v = fold(fold({ inner: BOARD, bench: [null, null] } as never, START) as never, ARRIVED) as { readonly inner: Folded };
    expect(v.inner.encounter?.statuses).toEqual({ rise: 0 });
    expect(v.inner.encounter?.enemies.map((e) => e.statuses)).toEqual([{ rise: 0 }]);
  });
});
