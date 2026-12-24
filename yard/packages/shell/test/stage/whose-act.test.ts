// Whose act a block of the foes' turn is (src/stage/whose-act.ts): the log says only the foe's name.

import { describe, expect, it } from "vitest";
import type { Block, GameEvent, Log } from "../../src/engine.ts";
import { actorIn } from "../../src/stage/whose-act.ts";

type Row = { readonly e: string; readonly enemy: number; readonly at?: number };
const act = (label: string, ...children: GameEvent[]): Block<GameEvent> => ({ block: "enemyAct", label, children });
const arrived = (enemy: number, at?: number): Row => ({ e: "arrived", enemy, ...(at === undefined ? {} : { at }) });
const defeated = (enemy: number): Row => ({ e: "defeated", enemy });
const foe = (uid: number, name = "Wolf", justIn = false) => ({ uid, name, justIn });

/** Who acts in each act of a turn of those `acts`, after a Work of those events. */
function whoIn(first: readonly ReturnType<typeof foe>[], work: readonly Row[], turnOf: Log<GameEvent>, now: readonly number[] = []): readonly (number | null)[] {
  const turn: Block<GameEvent> = { block: "enemyTurn", label: "", children: turnOf }, log: Log<GameEvent> = [{ block: "work", label: "", children: work }, { block: "endTurn", label: "", children: [turn] }];
  return turnOf.flatMap((x) => ("children" in x ? [actorIn(x as Block<GameEvent>, turn, { first, now, log })] : []));
}

describe("whose act it is", () => {
  const THREE = [foe(1), foe(2), foe(3)];
  // Regression (the gold King's fight, 2026-12-24): a Miner called in front of The King struck The King's blow.
  it("is not that of one called since, in front of the rest or behind them, of another name or of the same", () => {
    expect(whoIn([foe(1, "The King")], [arrived(2, 0)], [act("The King")])).toEqual([1]);
    expect(whoIn(THREE, [arrived(4, 0), arrived(5)], [act("Wolf"), act("Wolf"), act("Wolf")])).toEqual([1, 2, 3]);
    expect(whoIn([foe(4, "Wolf", true), ...THREE], [], [act("Wolf"), act("Wolf"), act("Wolf")])).toEqual([1, 2, 3]);
  });
  it("is not that of one felled since, in the Work or in the turn", () => {
    expect(whoIn(THREE, [defeated(1)], [act("Wolf"), act("Wolf")])).toEqual([2, 3]);
    expect(whoIn(THREE, [], [act("Wolf", defeated(1)), act("Wolf"), act("Wolf")])).toEqual([1, 2, 3]);
    expect(whoIn(THREE, [], [act("Wolf", defeated(2)), act("Wolf")])).toEqual([1, 3]);
  });
  it("goes by the row as the step has moved it, and one that acts again when all have is the last who did", () => {
    expect(whoIn(THREE, [{ e: "moved", enemy: 3, at: 0 }], [act("Wolf"), act("Wolf"), act("Wolf")])).toEqual([3, 1, 2]);
    expect(whoIn(THREE, [], [act("Wolf"), act("Wolf"), act("Wolf"), act("Wolf")])).toEqual([1, 2, 3, 3]);
  });
  it("is that of the row's own foe in its place where there is no first observation", () => {
    expect(whoIn([], [], [act("Wolf"), act("Wolf"), act("Wolf")], [7, 8])).toEqual([7, 8, 8]);
    expect(whoIn([], [], [act("Wolf")])).toEqual([null]);
  });
});
