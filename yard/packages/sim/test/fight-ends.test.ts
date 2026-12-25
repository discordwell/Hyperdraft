// The reading of fights that cannot end (src/fight-ends.ts), on the X4 fixture: a fight where both sides only block
// cannot end for either player; a fight a narrow search cannot finish and a wider one can is the player's.

import { describe, expect, it } from "vitest";
import { actionId, caseId, cloneState, enemyId, indexById, loseHp } from "@yard/core";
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
  // Stays: the promise that no run stands still, 11 December 2026.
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

  // Stays: the same promise: whose fault it is, 11 December 2026.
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

  // Ask last-train A1-pass-read-as-heal: a loss at a turn's start (the train's pass, after the draw) is in that turn's
  // opening count, and was also read as a move of that turn, so a turn with no loss after it read as health come back.
  // Stays: Last Train: a loss read as health come back, 13 December 2026.
  it("reads a loss at a turn's start as the turn before's move: a foe that only falls is no count that comes back", () => {
    const tick: Mechanic = {
      ...upward,
      hooks: {
        ...upward.hooks,
        turnStart: (es, s) => {
          upward.hooks.turnStart?.(es, s);
          const foe = es.enc.enemies[0];
          if (es.enc.turn % 2 === 0 && foe !== undefined) loseHp(es, { unit: "enemy", uid: foe.uid }, 1);
        },
      },
    };
    const ticked: Game = { ...game, rules: { ...game.rules, mechanics: { defining: tick } } };
    const s0 = encounterState(ticked, { caseId: caseId("scaffold_walled"), difficulty: "regular", soured: false, deck: [GUARD, GUARD, GUARD].map((card) => ({ card: card as never, upgraded: false })), relics: [], flags: [], hp: 60 }, 7);
    const played = playFightLog(ticked, s0, bot(1), 12);
    const wall = played.log.map((t) => t.counts["the Wall's health"]);
    // It falls by 1 at every even turn's start and never rises.
    expect(wall.slice(0, 5)).toEqual([30, 29, 29, 28, 28]);
    expect(stallWhy(played.log, 0).map((w) => w.why)).not.toContain("count-resets");
  });

  // Ask beast T5-loss-read-as-lock: the cage's push falls to none at every shut door, by rule, so a lost fight where a
  // door shut every turn was read as the player's work undone, and a soft lock.
  // Stays: the Beast: a lost fight told as a lock, 13 December 2026.
  it("reads a count the player raised and the fight's progress then took as spent, not undone", () => {
    const turn = (n: number, push: readonly [number, number], progress: number) => ({ turn: n, work: { push }, counts: {}, progress, moved: new Set(["you"]), laid: 3, board: `${n}` });
    const shut = [turn(1, [0, 5], 0), turn(2, [0, 6], 0.25), turn(3, [0, 5], 0.5), turn(4, [0, 4], 0.75)];
    expect(stallWhy(shut, 0).map((w) => w.why)).not.toContain("work-undone");
    const burst = shut.map((t) => ({ ...t, progress: 0 }));
    expect(stallWhy(burst, 0).find((w) => w.why === "work-undone")).toMatchObject({ count: "push", times: 3 });
  });

  // A3 r2 (delve, 2026-12-17): the strongest player's lost Great Tor, read as a soft lock. A wolf that arrived on turn 4
  // was hit once and stayed at 16; its readings were set beside the turns of the window by place, not by the turn read,
  // and a lone "Starving Wolf" (another wolf) was read as part of "Starving Wolf #3".
  // Stays: Delve!: a lost fight told as a lock, 17 December 2026.
  it("reads a foe's health beside the turn between its own readings, by its whole label: a wolf hit once is no count that comes back", () => {
    const turn = (n: number, counts: Readonly<Record<string, number>>, moved: readonly string[]) => ({ turn: n, counts, moved: new Set(moved), laid: 1, board: `${n}` });
    const log = [
      turn(2, { "your health": 64, "the Starving Wolf's health": 16 }, ["The Great Tor"]),
      turn(3, { "your health": 64, "the Starving Wolf's health": 16 }, ["Starving Wolf"]),
      turn(4, { "your health": 64, "the Starving Wolf #2's health": 11, "the Starving Wolf #3's health": 21 }, []),
      turn(5, { "your health": 64, "the Starving Wolf #2's health": 11, "the Starving Wolf #3's health": 21 }, ["you"]),
      turn(6, { "your health": 51, "the Starving Wolf #2's health": 11, "the Starving Wolf #3's health": 21 }, ["Starving Wolf #3"]),
      turn(7, { "your health": 51, "the Starving Wolf #2's health": 11, "the Starving Wolf #3's health": 16 }, ["you"]),
      turn(8, { "your health": 49, "the Starving Wolf #2's health": 11, "the Starving Wolf #3's health": 16 }, ["you"]),
      turn(9, { "your health": 35, "the Starving Wolf #2's health": 11, "the Starving Wolf #3's health": 16 }, ["you"]),
    ];
    expect(stallWhy(log, 0).map((w) => w.why)).not.toContain("count-resets");
    // A foe hit back to where it was, turn after turn, still comes back (a mend that undoes the hits).
    const mended = [16, 16, 16, 16].map((hp, i) => turn(i + 1, { "the Sponge's health": hp }, ["Sponge"]));
    expect(stallWhy(mended, 0).find((w) => w.why === "count-resets")).toMatchObject({ count: "the Sponge's health" });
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
