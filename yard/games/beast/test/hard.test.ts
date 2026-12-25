// What Hard adds in the Offices and the Yard (content/hard.ts): one more at the door of the ordinary rooms that cost a
// strong hand least, and a harder push. Regular and Act 1 have none of it.

import { describe, expect, it } from "vitest";
import type { Difficulty, GameState } from "../../../packages/core/src/index.ts";
import { observe, step } from "../../../packages/core/src/index.ts";
import { encounterState } from "../../../packages/sim/src/index.ts";
import { ACT_ONE_PIECES, pieceCaseId } from "../content/act1/index.ts";
import { ACT_THREE_PIECES, RISEN, foeId } from "../content/act3/index.ts";
import { ACT_TWO_PIECES, foeId as officeId } from "../content/act2/index.ts";
import { COMES_ON, HARD_PUSH, hardBlowOf, hardPushOf, risenBlowOf } from "../content/hard.ts";
import { game } from "../content/index.ts";
import { STARTER, kindId } from "../mechanics/cage/cards.ts";
import { caseDataOf, sizeIn } from "../mechanics/cage/data.ts";
import { hardBlowIn, harderOn } from "../mechanics/cage/port.ts";
import { GATE_WAYS } from "../mechanics/types.ts";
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
/** What the move over each thing hits for, hidden or not, with what its size in the room and Hard add on its turn. */
const hits = (s: GameState): readonly number[] => {
  const es = read(s, game);
  return es.enc.enemies.map((e) => {
    const move = game.content.enemies[e.enemy]!.pattern.actions.find((a) => a.id === e.intent!.action)!;
    return move.effect.reduce((n, o) => {
      if (o.op !== "attack") return n;
      const [amount, times] = [Number(o.amount), Number(o.times)];
      return n + (amount + harderOn(es, e.enemy, { amount, times, flags: [] })) * times;
    }, 0);
  });
};

const LATER = [...ACT_TWO_PIECES, ...ACT_THREE_PIECES];
/** Whom a room names at its door, in the order they come. */
const named = (key: string): readonly string[] => {
  const two = ACT_TWO_PIECES.find((p) => p.key === key)?.hardDoor;
  const three = ACT_THREE_PIECES.find((p) => p.key === key)?.hardDoor;
  return [...(Array.isArray(two) ? two.map(officeId) : []), ...(Array.isArray(three) ? three.map(foeId) : [])];
};
const doors = LATER.filter((p) => game.content.cases[pieceCaseId(p)]!.hardWaves !== undefined);

describe("one more at the door on Hard", () => {
  it("never stands in a hard room, a boss's or a room one hand long", () => {
    expect(doors.length).toBeGreaterThan(0);
    expect(doors.filter((p) => p.kind === "hard" || p.kind === "boss" || p.oneHand !== undefined).map((p) => p.key)).toEqual([]);
    expect(ACT_ONE_PIECES.filter((p) => game.content.cases[pieceCaseId(p)]!.hardWaves !== undefined)).toEqual([]);
  });

  it("never stands in the room Act 2 opens with, so an act is seen before the door is", () => {
    const opens = ACT_TWO_PIECES.filter((p) => p.kind === "open");
    expect(opens).not.toEqual([]);
    expect(opens.filter((p) => doors.includes(p))).toEqual([]);
  });

  it.each(doors.map((p) => p.key))("%s: is told the turn before it comes, with what it then hits for, and changes nothing until then", (key) => {
    let [regular, hard] = [enter(key, "regular"), enter(key, "hard")];
    expect(hits(hard)).toEqual(hits(regular));
    // His room is seen as it is first: whoever is at the door is told as the turn before his own starts.
    for (let turn = 1; turn < COMES_ON - 1; turn++) {
      expect(cage(hard).coming).toBeUndefined();
      [regular, hard] = [waited(regular), waited(hard)];
    }
    expect(cage(regular).coming).toBeUndefined();
    const { coming } = cage(hard);
    expect(coming).toHaveLength(1);
    const next = waited(hard);
    const { enemies } = read(next, game).enc;
    expect(enemies).toHaveLength(read(hard, game).enc.enemies.length + 1);
    expect({ enemy: enemies.at(-1)!.enemy, hit: hits(next).at(-1)! }).toEqual(coming![0]);
    // Where a second is named, it stands at the door in its turn, and comes in the turn after.
    const second = named(key)[1];
    expect(cage(next).coming?.map((x) => x.enemy)).toEqual(second === undefined ? undefined : [second]);
    expect(read(waited(regular), game).enc.enemies).toHaveLength(read(regular, game).enc.enemies.length);
  });
});

describe("the push on Hard", () => {
  // SCP-3199 opens on Hard with half of it in its egg (2026-12-24): the two push together what it does whole. And Hard adds nothing to one
  // that is the same in every act (SCP-173, 2026-12-25).
  const pushes = (key: string, difficulty: Difficulty, more = 0): readonly number[] => {
    const s = enter(key, difficulty), { enemies } = read(s, game).enc;
    const same = (uid: number): boolean => sizeIn(game, pieceCaseId({ key }), enemies.find((e) => e.uid === uid)!.enemy)?.asIs === true;
    return cage(s).things.flatMap((x) => (x.foe?.egg === true ? [] : [x.push * 2 ** (x.foe?.halved ?? 0)].map((n) => (n === 0 || same(x.uid) ? n : n + more))));
  };
  it("is harder in each fight of Acts 2 and 3 but the front gate's, on whatever pushes at all", () => {
    for (const p of [...ACT_ONE_PIECES, ...LATER].filter((x) => x.kind !== "probe")) {
      const { act } = game.content.cases[pieceCaseId(p)]!;
      const more = p.oneHand !== undefined || caseDataOf(game, pieceCaseId(p)).gate !== undefined ? 0 : (hardPushOf(p).push ?? HARD_PUSH[act - 1]!);
      expect(pushes(p.key, "hard"), p.key).toEqual(pushes(p.key, "regular", more));
    }
  });
});

describe("the blows on Hard", () => {
  /** What each thing's intent says it hits him for now, hit by hit and all of them. */
  const shown = (s: GameState) => {
    const { screen } = observe(game, s);
    return screen.view !== "encounter" ? [] : screen.enemies.map((e) => {
      const hit = e.intent?.parts.find((x) => x.part === "hit");
      return { enemy: e.enemy as string, hit: hit?.part === "hit" ? hit.perHit : 0, times: hit?.part === "hit" ? hit.hits : 0 };
    });
  };
  // SCP-3199 is a turn further on there and pecks at another size: foes/scp_3199.test.ts has its pecks turn by turn.
  const LATE = LATER.filter((p) => p.oneHand === undefined && p.key !== "a2_boss_3199");
  const blowOf = (key: string) => hardBlowOf(ACT_TWO_PIECES.some((p) => p.key === key) ? 2 : 3, LATER.find((p) => p.key === key)!);

  it("are the same on turn one, half the room's more on turn two but for a boss's, and all of it from then on, shared out over a move's hits, or whole on one that lands none yet; at the front gate the Doorman's alone", () => {
    let harder = 0;
    for (const p of LATE) {
      const { blow: whole = 0 } = blowOf(p.key), blow = p.kind === "boss" ? whole : Math.floor(whole / 2);
      const [regular, hard] = [enter(p.key, "regular"), enter(p.key, "hard")];
      expect(shown(hard), p.key).toEqual(shown(regular));
      const then = shown(waited(regular));
      const now = shown(waited(hard));
      for (const [i, x] of then.entries()) {
        if (x.hit === 0 || now[i]!.enemy !== x.enemy || now[i]!.times !== x.times || sizeIn(game, pieceCaseId(p), x.enemy)?.asIs === true) continue;
        harder++;
        expect(now[i]!.hit - x.hit, `${p.key} ${x.enemy}`).toBe(Math.ceil(blow / Math.max(1, x.times)));
      }
    }
    expect(harder).toBeGreaterThan(LATE.length / 2);
  });

  it("are none in Act 1, in a room one hand long, or in SCP-3125's two fights", () => {
    const at = (key: string, enemy: string) => hardBlowIn(game, game.content.cases[pieceCaseId({ key })]!, enemy, 1, 5);
    for (const p of ACT_ONE_PIECES.filter((x) => x.kind !== "probe")) expect(at(p.key, "beast_guard"), p.key).toBe(0);
    for (const p of LATER.filter((x) => x.oneHand !== undefined)) expect(at(p.key, "beast_guard"), p.key).toBe(0);
    const { blow: doorman } = blowOf("a3_gate");
    expect(["beast_a3_gate_one", "beast_a3_gate_two"].map((k) => at("a3_gate", k))).toEqual([doorman, doorman]);
    expect([at("a3_last", "beast_a3_scp_3125"), at("a3_last_again", "beast_a3_spider")]).toEqual([0, 0]);
    expect(doorman).toBeGreaterThan(0);
  });

  it("are the way's own for his second form where it has a number, and the room's for his first in all three", () => {
    for (const way of GATE_WAYS) {
      const key = way === "queue" ? "a3_gate" : `a3_gate_${way}`;
      const c = game.content.cases[pieceCaseId({ key })]!;
      const { blow: room } = blowOf(key), { blow: own = room } = risenBlowOf(way);
      const at = (enemy: string): number => hardBlowIn(game, c, enemy, 1, 5);
      expect([at("beast_a3_gate_one"), at(RISEN[way]), at("beast_a3_scp_2317")], way).toEqual([room, own, 0]);
    }
  });
});
