// A boss that does nothing is told from one that does (BRIEF 5.24).

import { describe, expect, it } from "vitest";
import type { ActionDef, EnemyDef, Game, Mechanic, Op } from "@yard/core";
import { actionId, gainGold } from "@yard/core";
import { NO_OVERRIDES } from "@yard/sim";
import { game as scaffold } from "../../../harness/scaffold/content/index.ts";
import { Pool, judgeBoss, measureBoss, turnReads } from "../src/index.ts";
import type { BossFight, BossTurn, SetKind } from "../src/index.ts";

const LINE = { setup: 2, idle: 0.25, firstTurn: 0.1, dueWithin: 2 };

/** The scaffold's boss fight with foes that last, and do only `moves` where given: as it was booked, and as it was judged. */
async function boss(moves?: readonly (readonly Op[])[], risk?: Mechanic) {
  const does = (e: EnemyDef): EnemyDef => {
    if (moves === undefined) return { ...e, hp: e.hp * 4 };
    const actions = moves.map((effect, i): ActionDef => ({ id: actionId(`move${i}`), name: `Move ${i}`, effect: [...effect], ...(effect.length === 0 ? {} : { how: "fist" }) }) as ActionDef);
    return { ...e, hp: e.hp * 4, pattern: { actions, opener: [], then: { kind: "cycle", order: actions.map((a) => a.id) }, swaps: [] } as unknown as EnemyDef["pattern"] };
  };
  const { mechanics } = scaffold.rules;
  const game = { ...scaffold, content: { ...scaffold.content, enemies: Object.fromEntries(Object.entries(scaffold.content.enemies).map(([id, e]) => [id, does(e)])) }, rules: { ...scaffold.rules, mechanics: risk === undefined ? mechanics : { ...mechanics, risk } } } as Game;
  const { cases } = await measureBoss({ game, ref: { module: "test:boss", export: "game" }, spec: { bot: "t2" }, difficulty: "hard", overrides: NO_OVERRIDES, runs: 0, shuffles: 1, harvested: [], pool: new Pool(0) });
  const at = cases.filter((c) => c.tier === "boss");
  return { turns: at[0]!.fights.flatMap((f) => f.foe), told: judgeBoss({ cases: at }, LINE)[0]! };
}

/** Turn `n` of a boss: the health it took, and what it set up. */
const turn = (n: number, health: number, set: SetKind[]): BossTurn => ({ turn: n, took: { health, block: 0, cards: 0 }, bare: { health, block: 0, cards: 0 }, set, standing: true });

describe("a boss, as told", () => {
  // BRIEF 5.24 (2026-12-10): "the final boss just kind of sits around and does nothing" is told from one that hits.
  it("fails where it mends and waits, and passes where it hits", async () => {
    expect((await boss()).told).toMatchObject({ share: 0, fails: false });
    expect((await boss([[{ op: "mend", amount: 5, target: { sel: "self" } }], []])).told).toMatchObject({ share: 1, fails: true });
  }, 60_000);

  // Bug 2026-12-13: a boss that takes the run's money read as one that does nothing.
  it("does something where its turns take the run's money", async () => {
    const thief: Mechanic = { id: "thief", role: "risk", secondWay: false, writes: [], tuning: {}, rules: [{ id: "thief.takes", text: "It takes your money." }], hooks: {}, check: () => [], enemyOp: { apply: (es, _s, _ev, n) => gainGold(es, -n), text: (_ev, n) => `takes ${n}` } };
    const { turns, told } = await boss([[{ op: "mech", id: "thief", ev: "take", n: 1 } as unknown as Op]], thief);
    expect(turns[0]!.took).toMatchObject({ gold: 3, health: 0 });
    expect(told).toMatchObject({ share: 0, fails: false });
  }, 60_000);

  // Bug 2026-12-11: health lost to a wound a foe had left, on the player's own turn, was nobody's.
  it("does something where the wound it leaves takes health later", async () => {
    const { turns, told } = await boss([[{ op: "applyStatus", status: "bleeding", stacks: 3, target: { sel: "player" } }]]);
    expect(turns[0]!.took.health).toBeGreaterThan(0);
    expect(told).toMatchObject({ share: 0, fails: false });
  }, 60_000);

  // Bug 2026-12-11: a foe turn in which every foe lay at 0 read as a boss idling.
  it("is not idle on a turn no foe stands in", () => {
    expect(turnReads([{ ...turn(1, 0, []), standing: false }, turn(2, 0, [])], LINE.dueWithin)).toEqual(["none", "idle"]);
  });

  // Bug 2026-12-11: a foe that raises its strength read as idle, though the blow came; or as a threat, though none came.
  it("has raised its strength for something only where a blow follows soon", () => {
    const turns = (...of: (readonly [SetKind[], number])[]): BossTurn[] => of.map(([set, health], i) => turn(i + 1, health, set));
    expect(turnReads(turns([["raised"], 0], [[], 0], [[], 9]), LINE.dueWithin)).toEqual(["due", "idle", "threat"]);
    expect(turnReads(turns([["raised"], 0], [[], 0], [[], 0], [[], 9]), LINE.dueWithin)).toEqual(["idle", "idle", "idle", "threat"]);
  });

  // Bug 2026-12-11: the boss the owner called idle (BRIEF 5.24) read as never idle on his own fights: it set itself up for
  // two turns, and the fight was over.
  it("fails on the fights of people who fell it before its blow, though a player of ours meets it", () => {
    const setUp = [turn(1, 0, []), turn(2, 0, []), turn(3, 0, ["board", "worn"])];
    const people = [3, 2].map((turns): BossFight => ({ by: "person", result: "won", turns: turns + 1, route: "", foe: setUp.slice(0, turns) }));
    const players = Array.from({ length: 4 }, (): BossFight => ({ by: "player", result: "lost", turns: 4, route: "", foe: [...setUp, turn(4, 40, [])] }));
    const [told] = judgeBoss({ cases: [{ case: "last", name: "The last", tier: "boss", act: 3, fights: [...people, ...players] }] }, LINE);
    expect(told!.people).toMatchObject({ fights: 2, share: 1 });
    expect(told!.fails).toBe(true);
  });
});
