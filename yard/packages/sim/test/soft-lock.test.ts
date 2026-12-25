// The soft-lock reading (soft-lock.ts; ask beast T7-abandoned-run, row LN154) and the reading of a log a game's own client
// wrote (fight-ends-recorded.ts `shellLog`): the third game's logs name the game by its manifest id and their state schema
// is the client's (1301 over core 13), so not one was ever read, and the owner's soft-locked run among them.

import { describe, expect, it } from "vitest";
import { SCHEMA, actionId, caseId, cardId, enemyId, indexById } from "@yard/core";
import type { CaseDef, EnemyDef, Game, GameState } from "@yard/core";
import type { Bot, FightPlay, Played } from "../src/index.ts";
import { encounterState, playOn, shellLog, stillHealthy, trapOf, triedLines } from "../src/index.ts";
import { game as scaffold } from "../../../harness/scaffold/content/index.ts";

const game = { content: { name: "beast-probe" } } as never;
const log = (h: object) => ({ file: "f", converted: false, log: { header: { game: "beast", build: { commit: "c", contentHash: "h", schema: SCHEMA * 100 + 1, tuning: null }, setup: { seed: 1, difficulty: "hard", coldOpen: "" }, ...h }, actions: [], footer: null } });

describe("a log a game's own client wrote", () => {
  // Stays: a log written by a game's own page was never read, 12 December 2026.
  it("is read as the engine's: the content's name, the core schema it carries, and no cold open for an empty one", () => {
    const got = shellLog(game, log({}), ["beast"]);
    expect(got.log.header.game).toBe("beast-probe");
    expect(got.log.header.build.schema).toBe(SCHEMA);
    expect("coldOpen" in got.log.header.setup).toBe(false);
  });

  it("is left as it is when its header names another game, or a schema of another core", () => {
    expect(shellLog(game, log({}), ["delve"]).log.header.game).toBe("beast");
    const other = log({ build: { commit: "c", contentHash: "h", schema: 1201, tuning: null } });
    expect(shellLog(game, other, ["beast"]).log.header.build.schema).toBe(1201);
  });
});

const played = (end: FightPlay["end"], turns: number): Played => ({ play: { turns, end, hpLost: 0, foeHpLost: 0 }, log: [], last: null as never });

describe("a state played on from", () => {
  it("is no trap when either player wins from it", () => {
    expect(trapOf(played("won", 3), played("lost", 4)).fault).toBe("none");
  });
  it("is a soft lock when the fight goes on to the cap", () => {
    expect(trapOf(played("capped", 100), played("capped", 100)).fault).toBe("soft-lock");
  });
  it("is a soft lock when both lose a fight the strongest player wins from its start, the hero still healthy", () => {
    expect(trapOf(played("lost", 4), played("lost", 4), played("won", 5), true).fault).toBe("soft-lock");
  });
  // Ask beast T5-lock-healthy: The Gym, begun at 13 of 70 and lost in two turns to a hit of 14, read as a soft lock.
  // Stays: the Beast: a fight begun near death was told as a lock, 13 December 2026.
  it("reads the hero healthy at half the health he began it with and half his most, never at half of a fight begun near death", () => {
    const at = (hp: number) => ({ run: { hp, maxHp: 70 } }) as never;
    expect(stillHealthy(at(13), at(13))).toBe(false);
    expect(stillHealthy(at(35), at(40))).toBe(true);
    expect(stillHealthy(at(30), at(70))).toBe(false);
  });
  it("is a lost position when both lose, nothing repeats, and the hero was already down or the fight is lost from its start", () => {
    expect(trapOf(played("lost", 4), played("lost", 4), played("won", 5), false).fault).toBe("lost");
    expect(trapOf(played("lost", 4), played("lost", 4), played("lost", 6), true).fault).toBe("lost");
  });
});

// Asks last-train A1-hook-car-blind and A1's Company Town on seed 1000171: the strongest player never aimed at the Hook
// Car, whose fall is the plan's answer to the hook, and the reading called the fights it lost from turn 2 soft locks.
// Before a soft lock, the harness tries its own lines (soft-lock.ts `triedLines`): here a player that hits only the Tank
// can never fell it past the Medic's mend, and every aimed play turned on the Medic wins.
describe("a state a line the harness tries wins from", () => {
  const TANK = enemyId("scaffold_tank");
  const MEDIC = enemyId("scaffold_medic");
  const foeOf = (key: string, name: string, hp: number, effect: EnemyDef["pattern"]["actions"][number]["effect"]): EnemyDef => ({
    id: enemyId(`scaffold_${key}`),
    name,
    acts: [1],
    role: "regular",
    hp,
    pattern: { actions: [{ id: actionId(key), name, effect, how: "fist" }], opener: [], then: { kind: "cycle", order: [actionId(key)] }, swaps: [] },
    triggers: [],
  });
  const base = scaffold.content.cases[caseId("scaffold_first")]!;
  const ward: CaseDef = { ...base, id: caseId("scaffold_ward"), name: "Scaffold Ward", enemies: [TANK, MEDIC].map((enemy) => ({ enemy, cast: null, ownStep: null })), beats: [] };
  const game = {
    ...scaffold,
    content: {
      ...scaffold.content,
      enemies: { ...scaffold.content.enemies, ...indexById([foeOf("tank", "Tank", 30, [{ op: "attack", amount: 1, times: 1 }]), foeOf("medic", "Medic", 12, [{ op: "mend", amount: 20, target: { sel: "named", enemy: TANK } }])]) },
      cases: { ...scaffold.content.cases, ...indexById([ward]) },
    },
  } as unknown as Game;
  const start = (): GameState => encounterState(game, { caseId: ward.id, difficulty: "regular", soured: false, deck: Array.from({ length: 10 }, () => ({ card: cardId("scaffold_strike"), upgraded: false })), relics: [], flags: [], hp: 60 }, 5);
  /** A player that aims every Strike at the Tank and ends the turn when it has none left to play. */
  const tankOnly = (tank: number): Bot => ({
    name: "tank-only",
    reset: () => {},
    decide: (obs) => {
      const at = obs.legal.find((l) => l.action.t === "play" && l.action.target === tank) ?? obs.legal.find((l) => l.action.t === "endTurn")!;
      return { key: at.key } as never;
    },
  });

  // Stays: Last Train: a fight a plain line wins was told as a lock, 20 December 2026.
  it("is no soft lock: the line is named, and the strongest player's own play still loses", () => {
    const s0 = start();
    if (s0.screen.screen !== "encounter") throw new Error("not a fight");
    const tank = s0.screen.enc.enemies.find((e) => e.enemy === TANK)!.uid;
    const bot = tankOnly(tank);
    const trap = playOn(game, s0, bot, bot, 8, { run: "the test's fight", seed: 5, fight: 0, width: 5 });
    expect([trap.player.end, trap.wider.end]).toEqual(["capped", "capped"]);
    expect(trap.fault).toBe("none");
    expect(trap.says).toMatch(/every aimed play at the Medic while it stands won/);
    expect(triedLines(game, s0, bot, 8)?.play.end).toBe("won");
  });
});
