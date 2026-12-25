// What Hard adds in Acts 2 and 3 (KEPT.md, rulings 8, 38 and 39): somebody at the door, a harder push, harder blows, and an SCP that still
// stands after a big turn. Regular and Act 1 have none of it.

import { describe, expect, it } from "vitest";
import type { Difficulty, GameState } from "../../../packages/core/src/index.ts";
import { forecastTurn, planOf } from "../../../packages/core/src/index.ts";
import { encounterState } from "../../../packages/sim/src/index.ts";
import { ACT_ONE_PIECES, pieceCaseId } from "../content/act1/index.ts";
import { ACT_THREE_PIECES, foeId } from "../content/act3/index.ts";
import { ELITE_TURN } from "../content/act3/things.ts";
import { ACT_TWO_PIECES, foeId as officeId } from "../content/act2/index.ts";
import { BIG_TURN } from "../content/act2/things.ts";
import { COMES_ON, HARD_PUSH, hardBlowOf, hardPushOf } from "../content/hard.ts";
import { game } from "../content/index.ts";
import { STARTER, kindId } from "../mechanics/cage/cards.ts";
import { caseDataOf, sizeIn } from "../mechanics/cage/data.ts";
import { hardBlowIn, harderOn } from "../mechanics/cage/port.ts";
import type { CageView } from "../mechanics/cage/words.ts";
import { cageObserve } from "../mechanics/cage/words.ts";
import { act, cageIn, read } from "./helpers/cage-fixture.ts";

const enter = (key: string, difficulty: Difficulty): GameState =>
  encounterState(game, { caseId: pieceCaseId({ key }), difficulty, soured: false, deck: STARTER.map((k) => ({ card: kindId(k), upgraded: false, tier: 0 })), relics: [], flags: [], hp: 70 }, 1);
const cage = (s: GameState): CageView => cageObserve(read(s, game), cageIn(s, game)) as unknown as CageView;
const waited = (s: GameState): GameState => act(s, "endTurn:press", game).state;
const LATER = [...ACT_TWO_PIECES, ...ACT_THREE_PIECES], FIRST = ACT_ONE_PIECES.filter((p) => p.kind !== "probe");
const caseOf = (p: { readonly key: string }) => game.content.cases[pieceCaseId(p)]!;
/** A thing whose figures are the same in every act (SCP-173, 2026-12-25). */
const asItIs = (key: string, enemy: Parameters<typeof sizeIn>[2]): boolean => sizeIn(game, pieceCaseId({ key }), enemy)?.asIs === true;

describe("somebody at the door", () => {
  /** What the move over each thing hits for, shown or not, with what its size in the room and Hard add on its turn. */
  const hits = (s: GameState): readonly number[] => {
    const es = read(s, game);
    return es.enc.enemies.map((e) => game.content.enemies[e.enemy]!.pattern.actions.find((a) => a.id === e.intent!.action)!.effect.reduce((n, o) => {
      if (o.op !== "attack") return n;
      const [amount, times] = [Number(o.amount), Number(o.times)];
      return n + (amount + harderOn(es, e.enemy, { amount, times, flags: [] })) * times;
    }, 0));
  };
  const doors = LATER.filter((p) => caseOf(p).hardWaves !== undefined);

  it("stands in no Hard room, no boss's, none one hand long, nor in the room Act 2 opens with, nor in Act 1", () => {
    expect(doors.length).toBeGreaterThan(LATER.length / 4);
    expect([...doors.filter((p) => p.kind === "hard" || p.kind === "boss" || p.oneHand !== undefined || (p.kind === "open" && caseOf(p).act === 2)), ...ACT_ONE_PIECES.filter((p) => caseOf(p).hardWaves !== undefined)].map((p) => p.key)).toEqual([]);
  });

  it("is told the turn before he comes, with what he then hits for, and changes nothing until then", () => {
    for (const { key } of doors) {
      const two = ACT_TWO_PIECES.find((p) => p.key === key)?.hardDoor, three = ACT_THREE_PIECES.find((p) => p.key === key)?.hardDoor;
      const [, second] = [...(Array.isArray(two) ? two.map(officeId) : []), ...(Array.isArray(three) ? three.map(foeId) : [])];
      let [regular, hard] = [enter(key, "regular"), enter(key, "hard")];
      expect(hits(hard), key).toEqual(hits(regular));
      for (let turn = 1; turn < COMES_ON - 1; turn++) {
        expect(cage(hard).coming, key).toBeUndefined();
        [regular, hard] = [waited(regular), waited(hard)];
      }
      const { coming } = cage(hard), next = waited(hard), { enemies } = read(next, game).enc;
      expect([cage(regular).coming, coming?.length, enemies.length], key).toEqual([undefined, 1, read(hard, game).enc.enemies.length + 1]);
      expect({ enemy: enemies.at(-1)!.enemy, hit: hits(next).at(-1)! }, key).toEqual(coming![0]);
      // Where a room names a second, he is told in his turn, the turn after.
      expect(cage(next).coming?.map((x) => x.enemy), key).toEqual(second === undefined ? undefined : [second]);
      expect(read(waited(regular), game).enc.enemies.length, key).toBe(read(regular, game).enc.enemies.length);
    }
  });
});

it("whatever pushes at all pushes harder in each fight of Acts 2 and 3 but the last guard post's, and nothing in Act 1 does", () => {
  // SCP-3199 opens on Hard with half of it in its egg (2026-12-24): the two push together what it does whole.
  const pushes = (key: string, difficulty: Difficulty, more = 0): readonly number[] => {
    const s = enter(key, difficulty), { enemies } = read(s, game).enc;
    return cage(s).things.flatMap((x) => (x.foe?.egg === true ? [] : [x.push * 2 ** (x.foe?.halved ?? 0)].map((n) => (n === 0 || asItIs(key, enemies.find((e) => e.uid === x.uid)!.enemy) ? n : n + more))));
  };
  for (const p of [...FIRST, ...LATER]) {
    const more = p.oneHand !== undefined || caseDataOf(game, pieceCaseId(p)).gate !== undefined ? 0 : (hardPushOf(p).push ?? HARD_PUSH[caseOf(p).act - 1]!);
    expect(pushes(p.key, "hard"), p.key).toEqual(pushes(p.key, "regular", more));
  }
});

describe("the blows on Hard", () => {
  /** What each thing's sign says it hits him for now, hit by hit and all of them. */
  const signs = (s: GameState) => {
    const es = read(s, game);
    return planOf(es, forecastTurn(es)).actors.filter((a) => a.uid !== null && a.arrival === null).map((a) => {
      const hit = a.intent?.parts.find((x) => x.part === "hit");
      return { enemy: es.enc.enemies.find((e) => e.uid === a.uid)!.enemy, hit: hit?.part === "hit" ? hit.perHit : 0, times: hit?.part === "hit" ? hit.hits : 0 };
    });
  };
  const blowOf = (key: string) => hardBlowOf(ACT_TWO_PIECES.some((p) => p.key === key) ? 2 : 3, LATER.find((p) => p.key === key)!);

  it("are the same on turn one, and half the room's more on turn two, or all of it for a boss's, shared out over a move's hits", () => {
    // SCP-3199 is a turn further on there and pecks at another size (foes.test.ts).
    const late = LATER.filter((p) => p.oneHand === undefined && p.key !== "a2_boss_3199");
    let harder = 0;
    for (const p of late) {
      const { blow: whole = 0 } = blowOf(p.key), blow = p.kind === "boss" ? whole : Math.floor(whole / 2), [regular, hard] = [enter(p.key, "regular"), enter(p.key, "hard")];
      expect(signs(hard), p.key).toEqual(signs(regular));
      const now = signs(waited(hard));
      for (const [i, x] of signs(waited(regular)).entries()) {
        if (x.hit === 0 || now[i]!.enemy !== x.enemy || now[i]!.times !== x.times || asItIs(p.key, x.enemy)) continue;
        harder++;
        expect(now[i]!.hit - x.hit, `${p.key} ${x.enemy}`).toBe(Math.ceil(blow / Math.max(1, x.times)));
      }
    }
    expect(harder).toBeGreaterThan(late.length / 2);
  });

  it("are no harder in Act 1, in a room one hand long or in SCP-3125's two fights, whatever the turn; at the last guard post the Doorman's alone are", () => {
    const at = (key: string, enemy: string) => hardBlowIn(game, caseOf({ key }), enemy, 1, 5), { blow: doorman } = blowOf("a3_gate");
    expect([...FIRST, ...LATER.filter((x) => x.oneHand !== undefined)].filter((p) => at(p.key, "beast_guard") !== 0).map((p) => p.key)).toEqual([]);
    expect([at("a3_last", "beast_a3_scp_3125"), at("a3_last_again", "beast_a3_spider"), at("a3_gate", "beast_a3_gate_one"), at("a3_gate", "beast_a3_gate_two")]).toEqual([0, 0, doorman, doorman]);
    expect(doorman).toBeGreaterThan(0);
  });
});

// LN746, 2026-12-21: a deck that draws shut O5 and the Hard rooms' SCPs in on turn one.
it("O5 and the SCP of each Hard room of Acts 2 and 3 still stand after a drawing deck's big turn", () => {
  const nerveOf = (key: string, enemy: string): number => read(enter(key, "hard"), game).enc.enemies.find((e) => e.enemy === enemy)!.hp;
  const big = [
    ...ACT_TWO_PIECES.filter((p) => p.kind === "boss" && p.things.includes("director")).map((p) => [p.key, nerveOf(p.key, officeId("director")), BIG_TURN.fright] as const),
    ...ACT_TWO_PIECES.filter((p) => p.kind === "hard").map((p) => [p.key, nerveOf(p.key, officeId(p.things[0])), BIG_TURN.elite] as const),
    ...ACT_THREE_PIECES.filter((p) => p.kind === "hard").map((p) => [p.key, nerveOf(p.key, foeId(p.things[0]!)), ELITE_TURN] as const),
  ];
  expect(big.length).toBeGreaterThan(6);
  expect(big.filter(([, nerve, turn]) => nerve <= turn)).toEqual([]);
});
