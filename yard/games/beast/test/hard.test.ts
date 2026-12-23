// What Hard adds in the Offices and the Yard (content/hard.ts): one more at the door of the ordinary rooms that cost a
// strong hand least, and a harder push. Regular and Act 1 have none of it.

import { describe, expect, it } from "vitest";
import type { Difficulty, GameState } from "../../../packages/core/src/index.ts";
import { step } from "../../../packages/core/src/index.ts";
import { encounterState } from "../../../packages/sim/src/index.ts";
import { ACT_ONE_PIECES, pieceCaseId } from "../content/act1/index.ts";
import { ACT_THREE_PIECES } from "../content/act3/index.ts";
import { ACT_TWO_PIECES } from "../content/act2/index.ts";
import { HARD_PUSH } from "../content/hard.ts";
import { game } from "../content/index.ts";
import { STARTER, kindId } from "../mechanics/cage/cards.ts";
import type { CageView } from "../mechanics/cage/words.ts";
import { cageObserve } from "../mechanics/cage/words.ts";
import { cageIn, read } from "./helpers/cage-fixture.ts";

const enter = (key: string, difficulty: Difficulty): GameState =>
  encounterState(game, { caseId: pieceCaseId({ key }), difficulty, soured: false, deck: STARTER.map((k) => ({ card: kindId(k), upgraded: false, tier: 0 })), relics: [], flags: [], hp: 70 }, 1);
const cage = (s: GameState): CageView => cageObserve(read(s, game), cageIn(s, game)) as unknown as CageView;
const waited = (s: GameState): GameState => {
  const r = step(game, s, { t: "endTurn", payload: "press" });
  if (!r.ok) throw new Error(r.rejected.reason);
  return r.state;
};
/** What the move over each thing hits for, hidden or not. */
const hits = (s: GameState): readonly number[] =>
  read(s, game).enc.enemies.map((e) => {
    const move = game.content.enemies[e.enemy]!.pattern.actions.find((a) => a.id === e.intent!.action)!;
    return move.effect.reduce((n, o) => n + (o.op === "attack" ? Number(o.amount) * Number(o.times) : 0), 0);
  });

const LATER = [...ACT_TWO_PIECES, ...ACT_THREE_PIECES];
const doors = LATER.filter((p) => game.content.cases[pieceCaseId(p)]!.hardWaves !== undefined);

describe("one more at the door on Hard", () => {
  it("never stands in a hard room, a boss's, a room one hand long or one where somebody comes in later as it is", () => {
    expect(doors.length).toBeGreaterThan(0);
    expect(doors.filter((p) => p.kind === "hard" || p.kind === "boss" || p.then !== undefined || p.oneHand !== undefined).map((p) => p.key)).toEqual([]);
    expect(ACT_ONE_PIECES.filter((p) => game.content.cases[pieceCaseId(p)]!.hardWaves !== undefined)).toEqual([]);
  });

  it("never stands in the room Act 2 opens with, so an act is seen before the door is", () => {
    const opens = ACT_TWO_PIECES.filter((p) => p.kind === "open");
    expect(opens).not.toEqual([]);
    expect(opens.filter((p) => doors.includes(p))).toEqual([]);
  });

  it.each(doors.map((p) => p.key))("%s: is told from turn one with what it then hits for, and changes nothing on turn one", (key) => {
    const [regular, hard] = [enter(key, "regular"), enter(key, "hard")];
    expect(cage(regular).coming).toBeUndefined();
    expect(hits(hard)).toEqual(hits(regular));
    const { coming } = cage(hard);
    expect(coming).toHaveLength(1);
    const next = waited(hard);
    const { enemies } = read(next, game).enc;
    expect(enemies).toHaveLength(read(hard, game).enc.enemies.length + 1);
    expect({ enemy: enemies.at(-1)!.enemy, hit: hits(next).at(-1)! }).toEqual(coming![0]);
    expect(cage(next).coming).toBeUndefined();
    expect(read(waited(regular), game).enc.enemies).toHaveLength(read(regular, game).enc.enemies.length);
  });
});

describe("the push on Hard", () => {
  const pushes = (key: string, difficulty: Difficulty): readonly number[] => cage(enter(key, difficulty)).things.map((x) => x.push);
  it("is harder in each fight of Acts 2 and 3 but the front gate's, on whatever pushes at all", () => {
    for (const p of [...ACT_ONE_PIECES, ...LATER].filter((x) => x.kind !== "probe")) {
      const { act } = game.content.cases[pieceCaseId(p)]!;
      const more = p.oneHand !== undefined || p.key === "a3_gate" ? 0 : HARD_PUSH[act - 1]!;
      expect(pushes(p.key, "hard"), p.key).toEqual(pushes(p.key, "regular").map((n) => (n === 0 ? 0 : n + more)));
    }
  });
});
