// Whether a fight can end, as it is told to a lead: one nobody can end is found, and one the player lost, or only waited
// in, is not told as one.

import { describe, expect, it } from "vitest";
import type { CaseDef, CountDef, EnemyDef, EnemyId, Game, GameState, Mechanic } from "@yard/core";
import { SCHEMA, actionId, caseId, enemyId, indexById, loseHp } from "@yard/core";
import type { Bot, FightPlay, Played } from "../src/index.ts";
import { RUN_DEFAULTS, encounterState, faultOf, makeBot, newStats, playFightLog, playMeasuredRun, playOn, shellLog, stallWhy, stillHealthy, trapOf } from "../src/index.ts";
import { game as scaffold } from "../../../harness/scaffold/content/index.ts";
import { cairn, fixture, growStackUpward } from "./contract/fixture.ts";
import { stokers, watchCount, withWatch } from "./plants/counts-base.ts";

const foe = (key: string, hp: number, effect: EnemyDef["pattern"]["actions"][number]["effect"]): EnemyDef => ({
  id: enemyId(`scaffold_${key}`), name: key, acts: [1], role: "regular", hp, triggers: [],
  pattern: { actions: [{ id: actionId(key), name: key, effect, how: "fist" }], opener: [], then: { kind: "cycle", order: [actionId(key)] }, swaps: [] },
});
/** One fight of the game's against these foes, with this deck. */
function fight(game: Game, foes: readonly EnemyDef[], deck: readonly string[]): readonly [Game, GameState] {
  const base = game.content.cases[caseId("scaffold_first")]!;
  const it: CaseDef = { ...base, id: caseId("scaffold_it"), enemies: foes.map((e) => ({ enemy: e.id, cast: null, ownStep: null })), beats: [] };
  const g = { ...game, content: { ...game.content, enemies: { ...game.content.enemies, ...indexById(foes) }, cases: { ...game.content.cases, [it.id]: it } } } as Game;
  return [g, encounterState(g, { caseId: it.id, difficulty: "regular", soured: false, deck: deck.map((c) => ({ card: `scaffold_${c}` as never, upgraded: false })), relics: [], flags: [], hp: 60 }, 7)];
}
const searching = (game: Game, beam: number): Bot => makeBot(game, { bot: "t2", t2: { beam } });
const whys = (log: Parameters<typeof stallWhy>[0], from = 0): string[] => stallWhy(log, from).map((w) => w.why);

/** The fixture with its stack grown upward only, which a narrow search misplays. */
const upward: Mechanic = { ...cairn, endTurn: { ...cairn.endTurn!, search: { ...cairn.endTurn!.search, grow: growStackUpward } } };
const stacks: Game = { ...fixture, rules: { ...fixture.rules, mechanics: { defining: upward } } };
const wall = foe("wall", 30, [{ op: "gainBlock", amount: 5, target: { sel: "self" } }]);

describe("a fight that does not end", () => {
  // The promise that no run stands still, 12 December 2026: found before a person meets it, and laid to the right door.
  it("is the game's where neither player can end it, and the player's where a wider search does", () => {
    const ends = ([game, s]: readonly [Game, GameState]) => {
      const [narrow, wide] = [1, 5].map((beam) => playFightLog(game, s, searching(game, beam), 30).play);
      return [narrow!.end, wide!.end, faultOf(narrow!, wide!, 10)];
    };
    expect(ends(fight(stacks, [wall], ["guard", "guard", "guard"]))).toEqual(["stalled", "stalled", "game"]);
    const sponge = foe("sponge", 30, [{ op: "mend", amount: 10, target: { sel: "named", enemy: enemyId("scaffold_sponge") } }]);
    expect(ends(fight(stacks, [sponge], ["strike", "strike", "guard"]))).toEqual(["stalled", "won", "player"]);
  });

  // 11 December 2026: a run whose player waited while nothing hurt it was scored as lost (a finding on Delve!'s runs).
  it("because its player waits is a stall, no loss", () => {
    const waiter: Bot = { name: "waiter", reset: () => {}, decide: (obs) => ({ key: (obs.legal.find((l) => l.action.t === "endTurn") ?? obs.legal[0]!).key, steps: 0, search: null }) };
    const calm = Object.fromEntries(Object.entries(fixture.content.enemies).map(([id, e]) => [id, { ...e, pattern: wall.pattern }])) as Game["content"]["enemies"];
    const stats = newStats();
    const result = (game: Game) => playMeasuredRun(game, 3, waiter, stats, { ...RUN_DEFAULTS, fightTurns: 100 }).result;
    expect([result({ ...fixture, content: { ...fixture.content, enemies: calm } }), result(fixture)]).toEqual(["stalled", "lost"]);
    expect([stats.won, stats.lost, stats.stalled]).toEqual([0, 1, 1]);
  });
});

describe("a fight that was lost is not told as one that could not end", () => {
  // Last Train, 13 December 2026: a loss at a turn's start was read again as that turn's, so a foe that only falls came back.
  it("for a foe that loses health as a turn starts", () => {
    const tick: Mechanic = { ...upward, hooks: { ...upward.hooks, turnStart: (es, s) => {
      upward.hooks.turnStart?.(es, s);
      if (es.enc.turn % 2 === 0) loseHp(es, { unit: "enemy", uid: es.enc.enemies[0]!.uid }, 1);
    } } };
    const [game, s] = fight({ ...stacks, rules: { ...stacks.rules, mechanics: { defining: tick } } }, [wall], ["guard", "guard", "guard"]);
    expect(whys(playFightLog(game, s, searching(game, 1), 12).log)).not.toContain("count-resets");
  });

  // Delve!, 17 December 2026: a wolf hit once was read beside the turns by its place, and by a part of its name.
  it("for a foe hit once beside others of its name", () => {
    const turn = (n: number, counts: Readonly<Record<string, number>>, moved: readonly string[]) => ({ turn: n, counts, moved: new Set(moved), laid: 1, board: `${n}` });
    const wolves = (third: number) => ({ "the Wolf #2's health": 11, "the Wolf #3's health": third });
    const log = [turn(1, { "the Wolf's health": 16 }, []), turn(2, { "the Wolf's health": 16 }, ["Wolf"]), turn(3, wolves(21), []), turn(4, wolves(21), ["you"]), turn(5, wolves(21), ["Wolf #3"]), ...[6, 7, 8].map((n) => turn(n, wolves(16), ["you"]))];
    expect(whys(log)).not.toContain("count-resets");
    expect(whys([1, 2, 3, 4].map((n) => turn(n, { "the Wolf's health": 16 }, ["Wolf"])))).toContain("count-resets");
  });

  // The Beast, 13 December 2026: what the player raised and the game's own rule then took was read as his work undone,
  // where the fight had come on by it, and where the rule empties it every turn.
  it("for work that the fight's progress spends, or that is gone each turn by rule", () => {
    const shut = (by: number) => [0, 1, 2, 3].map((n) => ({ turn: n + 1, work: { push: [0, 5] as const }, counts: {}, progress: n * by, moved: new Set(["you"]), laid: 3, board: `${n}` }));
    expect([whys(shut(0.25)), whys(shut(0))].map((w) => w.includes("work-undone"))).toEqual([false, true]);

    const heaped = (empties: boolean) => {
      const heap: CountDef = { ...watchCount("heap", "Cards pile it up.", { raisedBy: ["card"], loweredBy: ["turn"], does: [] }), ...(empties ? { empties: "turn-end" as const } : {}) };
      const g = withWatch(scaffold as unknown as Game, [heap], [], stokers("heap"));
      const watch = g.rules.mechanics.risk!;
      const risk: Mechanic = { ...watch, hooks: { ...watch.hooks, turnEnd: (_es, s) => void ((s as Record<string, number>)["heap"] = 0) } };
      const game = { ...g, rules: { ...g.rules, mechanics: { ...g.rules.mechanics, risk } } } as Game;
      const s = encounterState(game, { caseId: caseId("scaffold_last"), difficulty: "hard", soured: false, deck: game.content.starterDeck.map((card) => ({ card, upgraded: false })), relics: [], flags: [], hp: 60 }, 3);
      return whys(playFightLog(game, s, makeBot(game, { bot: "first" }), 12).log);
    };
    expect([heaped(true), heaped(false)].map((w) => w.includes("work-undone"))).toEqual([false, true]);
  });

  // The Beast, 13 December 2026: a fight begun at 13 of 70 health and lost in two turns was told as a soft lock.
  it("for a fight begun near death", () => {
    const at = (hp: number) => ({ run: { hp, maxHp: 70 } }) as never;
    expect([stillHealthy(at(13), at(13)), stillHealthy(at(35), at(40))]).toEqual([false, true]);
    const end = (e: FightPlay["end"]): Played => ({ play: { turns: 4, end: e, hpLost: 0, foeHpLost: 0 }, log: [], last: null as never });
    expect([true, false].map((healthy) => trapOf(end("lost"), end("lost"), end("won"), healthy).fault)).toEqual(["soft-lock", "lost"]);
  });

  // Last Train, 20 December 2026: the player never aimed at the car whose fall is the way out, and its losses were told as
  // soft locks.
  it("where a line the harness tries wins it", () => {
    const [tank, medic] = [foe("tank", 30, [{ op: "attack", amount: 1, times: 1 }]), foe("medic", 12, [{ op: "mend", amount: 20, target: { sel: "named", enemy: "scaffold_tank" as EnemyId } }])];
    const [game, s] = fight(scaffold as unknown as Game, [tank, medic], Array(10).fill("strike"));
    if (s.screen.screen !== "encounter") throw new Error("not a fight");
    const { uid } = s.screen.enc.enemies.find((e) => e.enemy === tank.id)!;
    const stubborn: Bot = { name: "stubborn", reset: () => {}, decide: (obs) => ({ key: (obs.legal.find((l) => l.action.t === "play" && l.action.target === uid) ?? obs.legal.find((l) => l.action.t === "endTurn")!).key, steps: 0, search: null }) };
    const trap = playOn(game, s, stubborn, stubborn, 8, { run: "a test", seed: 5, fight: 0, width: 5 });
    expect([trap.player.end, trap.fault]).toEqual(["capped", "none"]);
  });
});

// 12 December 2026: a soft-locked run was never looked at, for its log named the game by another name and
// carried the client's number for its form.
it("a log written by a game's own page is read as one of that game", () => {
  const log = (schema: number) => ({ file: "f", converted: false, log: { header: { game: "beast", build: { commit: "c", contentHash: "h", schema, tuning: null }, setup: { seed: 1, difficulty: "hard", coldOpen: "" } }, actions: [], footer: null } });
  const read = (schema: number) => shellLog({ content: { name: "beast-probe" } } as unknown as Game, log(schema), ["beast"]).log.header;
  expect([read(SCHEMA * 100 + 1).game, read(SCHEMA * 100 + 1).build.schema]).toEqual(["beast-probe", SCHEMA]);
  expect(read(1201).build.schema).toBe(1201);
});
