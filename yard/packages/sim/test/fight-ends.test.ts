// The reading of fights that cannot end (src/fight-ends.ts), on the X4 fixture: a fight where both sides only block
// cannot end for either player; a fight a narrow search cannot finish and a wider one can is the player's.

import { describe, expect, it } from "vitest";
import { actionId, caseId, cloneState, enemyId, indexById } from "@yard/core";
import type { CaseDef, EnemyDef, Game, GameState, Mechanic } from "@yard/core";
import type { EncounterSetup } from "../src/index.ts";
import { encounterState, faultOf, judgeFightEnds, judgeLongFight, makeBot, playFightLog, stallWhy, turnFence } from "../src/index.ts";
import { cairn, fixture, growStackUpward } from "./contract/fixture.ts";

const STRIKE = "scaffold_strike";
const GUARD = "scaffold_guard";

const foe = (key: string, name: string, hp: number, effect: EnemyDef["pattern"]["actions"][number]["effect"]): EnemyDef => ({
  id: enemyId(`scaffold_${key}`),
  name,
  acts: [1],
  role: "regular",
  hp,
  pattern: { actions: [{ id: actionId(key), name, effect, how: "fist" }], opener: [], then: { kind: "cycle", order: [actionId(key)] }, swaps: [] },
  triggers: [],
});

/** A foe that only blocks; a foe that only mends itself by 10. */
const WALL = foe("wall", "Wall", 30, [{ op: "gainBlock", amount: 5, target: { sel: "self" } }]);
const SPONGE = foe("sponge", "Sponge", 30, [{ op: "mend", amount: 10, target: { sel: "named", enemy: enemyId("scaffold_sponge") } }]);

const base = fixture.content.cases[caseId("scaffold_first")]!;
const caseOf = (key: string, enemy: EnemyDef): CaseDef => ({ ...base, id: caseId(`scaffold_${key}`), name: `Fixture ${enemy.name}`, enemies: [{ enemy: enemy.id, cast: null, ownStep: null }], beats: [] });

/** The fixture with the two foes, their cases, and the cairn grown upward only (a module a narrow beam misplays); no echo, so a stack brings nothing in. */
const upward: Mechanic = { ...cairn, endTurn: { ...cairn.endTurn!, search: { ...cairn.endTurn!.search, grow: growStackUpward } } };
const game: Game = {
  ...fixture,
  content: {
    ...fixture.content,
    enemies: { ...fixture.content.enemies, ...indexById([WALL, SPONGE]) },
    cases: { ...fixture.content.cases, ...indexById([caseOf("walled", WALL), caseOf("sponged", SPONGE)]) },
  },
  rules: { ...fixture.rules, mechanics: { defining: upward } },
};

function start(key: string, deck: readonly string[]): GameState {
  const setup: EncounterSetup = { caseId: caseId(`scaffold_${key}`), difficulty: "regular", soured: false, deck: deck.map((card) => ({ card: card as never, upgraded: false })), relics: [], flags: [], hp: 60 };
  return encounterState(game, setup, 7);
}

const CAP = 30;
const bot = (beam: number) => {
  const b = makeBot(game, { bot: "t2", t2: { beam } });
  b.reset();
  return b;
};

describe("a fight that cannot end", () => {
  it("both sides only block: neither player ends it, nobody's health moves, and it is the game's", () => {
    const s0 = start("walled", [GUARD, GUARD, GUARD]);
    const narrow = playFightLog(game, cloneState(s0), bot(1), CAP);
    const wide = playFightLog(game, cloneState(s0), bot(5), CAP);
    expect([narrow.play.end, wide.play.end]).toEqual(["stalled", "stalled"]);
    expect(narrow.play.turns).toBe(CAP);
    expect(faultOf(narrow.play, wide.play, 10)).toBe("game");
    const why = stallWhy(narrow.log, 10).map((w) => w.why);
    expect(why).toContain("no-health");
    expect(why).not.toContain("player-waits");
  });

  it("a narrow search that cannot outhit a foe's mend stalls, a search five times as wide fells it: the player's", () => {
    // Strike, Strike, Guard, the cairn grown upward only: at a beam of 1 the stack is S, S, G (9 a turn, under the
    // Sponge's mend of 10); at 5 it is G, S, S (15 a turn).
    const s0 = start("sponged", [STRIKE, STRIKE, GUARD]);
    const narrow = playFightLog(game, cloneState(s0), bot(1), CAP);
    const wide = playFightLog(game, cloneState(s0), bot(5), CAP);
    expect(narrow.play.end).toBe("stalled");
    expect(wide.play.end).toBe("won");
    expect(wide.play.turns).toBeLessThan(10);
    expect(faultOf(narrow.play, wide.play, 10)).toBe("player");
    const reasons = stallWhy(narrow.log, 10);
    expect(reasons.find((w) => w.why === "count-resets")).toMatchObject({ count: "the Sponge's health" });
  });

  // Ask beast T5-loss-read-as-lock: the cage's push falls to none at every shut door, by rule, so a lost fight where a
  // door shut every turn was read as the player's work undone, and a soft lock.
  it("reads a count the player raised and the fight's progress then took as spent, not undone", () => {
    const turn = (n: number, push: readonly [number, number], progress: number) => ({ turn: n, work: { push }, counts: {}, progress, moved: new Set(["you"]), laid: 3, board: `${n}` });
    const shut = [turn(1, [0, 5], 0), turn(2, [0, 6], 0.25), turn(3, [0, 5], 0.5), turn(4, [0, 4], 0.75)];
    expect(stallWhy(shut, 0).map((w) => w.why)).not.toContain("work-undone");
    const burst = shut.map((t) => ({ ...t, progress: 0 }));
    expect(stallWhy(burst, 0).find((w) => w.why === "work-undone")).toMatchObject({ count: "push", times: 3 });
  });

  it("a fight that ends, but far beyond the ordinary ones for both players, is slow; the verdict is the worst", () => {
    const won = (turns: number) => ({ turns, end: "won" as const, hpLost: 0, foeHpLost: 30 });
    expect(faultOf(won(40), won(38), 10)).toBe("slow");
    expect(faultOf(won(40), won(6), 10)).toBe("player");
    expect(faultOf({ ...won(30), end: "stalled" }, won(25), 10)).toBe("player");
    const fence = turnFence([3, 4, 4, 5, 3, 4, 6, 4].map((turns, fight) => ({ fight, case: "c", tier: "normal", act: 1, turns, end: "won" as const })), 100);
    expect(fence.far).toBe(Math.ceil(fence.q3 + 3 * Math.max(fence.q3 - fence.q1, 1)));
    const at = { seed: 1, fight: 0, case: "c", name: "C", tier: "boss", act: 1, why: [], board: "" };
    const slow = judgeLongFight({ ...at, player: won(40), wider: won(38) }, fence, 5);
    const stuck = judgeLongFight({ ...at, seed: 2, player: { ...won(100), end: "stalled" }, wider: { ...won(100), end: "stalled" } }, fence, 5);
    expect(slow.says).toMatch(/ends far beyond the game's ordinary fights/);
    expect(stuck.says).toMatch(/^C \(act 1, seed 2\) cannot end: the strongest player was still going at turn 100/);
    expect(judgeFightEnds([slow, stuck]).verdict).toBe("game");
    expect(judgeFightEnds([slow]).verdict).toBe("slow");
    expect(judgeFightEnds([]).verdict).toBe("ends");
  });
});
