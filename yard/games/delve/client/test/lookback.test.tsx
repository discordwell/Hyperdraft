// "Why did I lose?" on this game's own fights (packages/lookback, 2026-12-24): a fight lost by one planted blunder, a wall
// laid on the wrong block, is told as that turn and that card with its block; and a row laid, lifted and laid again is told
// as it was worked.

import { describe, expect, it } from "vitest";
import { lostBeforeAnUpdate, lostOnPurpose } from "../../../../packages/lookback/test/lost-on-purpose.ts";
import { keysOf, startOf, turnsOf } from "../../../../packages/lookback/src/fight.ts";
import type { CardId } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import type { ActionKey, StateOf } from "../../../../packages/shell/src/engine.ts";
import { game } from "../../content/index.ts";
import { STARTER, kindId } from "../../mechanics/course/kinds.ts";
import client from "../index.tsx";
import { rules } from "../lookback.worker.ts";
import type { Shape } from "../shape.tsx";
import { KEY } from "../shape.tsx";

const { engine } = rules;
const on = lostOnPurpose(rules);

/** Act 1's fights, the first deck with a wall more, by the health she comes with and the shuffle. */
function* fights(ways: readonly (readonly [hp: number, seed: number])[] = [[20, 82], [26, 82], [26, 81], [32, 81], [20, 80], [32, 80]]): Generator<StateOf<Shape>> {
  const deck = [...STARTER, "wall" as const].map((k) => ({ card: kindId(k) as CardId, upgraded: false, tier: 1 }));
  for (const [hp, seed] of ways)
    for (const c of Object.values(game.content.cases).filter((x) => x.act === 1 && x.tier !== "boss")) yield engine.pack!.enter!(encounterState(game, { caseId: c.id, difficulty: "hard", soured: false, deck, relics: [], flags: [], hp }, seed));
}

describe("a lost fight looked back at", () => {
  it("names the turn a wall was laid on the wrong block, and the block, counts both ways and shows them", async () => {
    const p = on.planted(fights(), "elsewhere", (card) => /wall/i.test(card)), all = await on.told(p.fight), t = all.at(-1)!;
    expect(t.end).toBe("found");
    expect(t.lines.length).toBeLessThanOrEqual(4);
    expect(t.lines[0]).toMatch(new RegExp(`^Turn ${p.turn.n}\\. You laid `));
    const [was, now] = t.lines.map((l) => new RegExp(`${p.card} on block (\\d)`).exec(l)?.[1]);
    expect(was).toBeDefined();
    expect(now).toBeDefined();
    expect(now).not.toBe(was);
    const { state, ways } = t.show!;
    expect(state).toEqual(startOf(turnsOf(rules, p.fight)!.find((x) => x.n === p.turn.n)!));
    expect(ways).toHaveLength(2);
  });

  it("tells a row laid, lifted and laid again as it was worked, from the left", () => {
    const base = fights([[60, 77]]).next().value as StateOf<Shape>;
    const lays = (s: StateOf<Shape>) => engine.legal(engine.observe(s)).flatMap((l) => (l.key.startsWith("lay:") ? [l.key] : []));
    // One card on the block furthest right it can have, lifted, laid on the first, and another laid beside it.
    const first = lays(base)[0]!, uid = Number(/^lay:(\d+)@/.exec(first)![1]);
    const mine = lays(base).filter((k) => k.startsWith(`lay:${uid}@`)), far = mine.at(-1)!;
    let s = on.step(base, far);
    s = on.step(on.step(s, `lift:${uid}` as ActionKey), mine[0]!);
    const beside = lays(s).filter((k) => !k.startsWith(`lay:${uid}@`)).at(-1)!;
    const turn = turnsOf(rules, { base, keys: [far, `lift:${uid}` as ActionKey, mine[0]!, beside, KEY.work] })![0]!;
    expect(keysOf(turn)).toEqual([mine[0], beside, KEY.work]);
  });
});

it("the Work is told by its button", () => expect(rules.engine.did!(null as never, KEY.work)!.did).toBe("pressed WORK"));
it("a run lost before an update can still be asked about after it", () => {
  const fight = lostBeforeAnUpdate(client, (keys) => keys.find((k) => /^work/.test(k)));
  expect(fight).toMatchObject({ lost: true, whole: true });
});
it("the client has the worker the button asks", () => expect(client.lookback).toBeTypeOf("function"));
