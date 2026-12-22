// The number a page puts on END TURN (forecast.ts `lost`, `foes`) is what the press then does, in a made-up fight where
// everything that can take her health as a turn ends takes some.

import { expect, it } from "vitest";
import type { EnemyDef, EnemyUid, EncSim, Game, GameState, Mechanic } from "../src/index.ts";
import { actionId, addBlock, buildExampleState, caseId, createLog, dealHit, encSim, enemyId, forecastTurn, healPlayer, loseHp, observe, step } from "../src/index.ts";
import { noir } from "../../content-noir/src/index.ts";

const HER = { unit: "player" } as const;
const BRAWLER = enemyId("test_brawler");
const GUARD = enemyId("test_guard");
const CASE = caseId("test_end_of_turn");

function foe(id: EnemyDef["id"], effect: EnemyDef["pattern"]["actions"][number]["effect"]): EnemyDef {
  const move = actionId("test_move");
  return { id, name: id, acts: [1], role: "test", hp: 30, pattern: { actions: [{ id: move, name: "Move", effect }], opener: [], then: { kind: "cycle", order: [move] }, swaps: [] }, triggers: [] };
}

/** One foe hits for 9 and one gains 6 Block, in a game whose turns end and start with what `own` does. */
function fight(own: Partial<Mechanic>, hp: number, bleeding = 3): { readonly game: Game; readonly state: GameState } {
  const some = Object.values(noir.content.cases).find((c) => c.tier === "normal" && c.enemies.length > 0)!;
  const slot = (enemy: EnemyDef["id"]) => ({ enemy, cast: null, ownStep: null });
  const game: Game = {
    ...noir,
    rules: { ...noir.rules, mechanics: { ...noir.rules.mechanics, defining: { ...noir.rules.mechanics.defining, ...own } } },
    content: {
      ...noir.content,
      enemies: { ...noir.content.enemies, [BRAWLER]: foe(BRAWLER, [{ op: "attack", amount: 9, times: 1 }]), [GUARD]: foe(GUARD, [{ op: "gainBlock", amount: 6, target: { sel: "self" } }]) },
      cases: { ...noir.content.cases, [CASE]: { ...some, id: CASE, enemies: [slot(BRAWLER), slot(GUARD)], waves: [] } },
    },
  };
  const state = buildExampleState(game, { case: CASE, difficulty: "regular", hp, gold: 0, deck: [], relics: [], flags: [], shuffles: [], picks: [], enemies: {}, acting: true });
  if (state.screen.screen !== "encounter") throw new Error("no fight");
  // Its first turn has started, and taken what a start takes.
  Object.assign(state.run, { hp, maxHp: 70 });
  state.screen.enc.player.block = 4;
  state.screen.enc.player.statuses = { ...state.screen.enc.player.statuses, bleeding };
  return { game, state };
}

/** What the page is told, and what the press then does to her and to each foe. */
function toldAndDone({ game, state }: ReturnType<typeof fight>) {
  const told = forecastTurn(encSim({ game, state, log: createLog(false) }));
  const page = observe(game, state).screen;
  const r = step(game, state, { t: "endTurn", payload: "" });
  if (!r.ok) throw new Error(r.rejected.reason);
  const foes = r.state.screen.screen === "encounter" ? Object.fromEntries(r.state.screen.enc.enemies.map((e) => [e.uid, { hp: e.hp, block: e.block }])) : null;
  return { told, page: page.view === "encounter" ? page.incoming : null, lost: state.run.hp - r.state.run.hp, foes };
}

it("END TURN's number is all the health she has lost as her next turn begins, and each foe as it stands then", () => {
  const all: Partial<Mechanic> = {
    hooks: {
      turnEnd: (es: EncSim) => {
        healPlayer(es.run, 5);
        loseHp(es, HER, 2);
        dealHit(es, { src: "case" }, null, { unit: "enemy", uid: es.enc.enemies[0]!.uid }, 7, false);
        addBlock(es, HER, 1);
      },
      turnStart: (es: EncSim) => loseHp(es, HER, 4),
    },
  };
  const { told, page, lost, foes } = toldAndDone(fight(all, 69));
  // At 69 of 70 the 5 heals 1. Then 2, the 9 past 4 Block and 1 more, 3 Bleeding, and 4 as the next turn starts.
  expect([told.lost, page!.lost, lost]).toEqual([12, 12, 12]);
  expect([told.pastBlock, told.bleedNext]).toEqual([4, 3]);
  const [brawler, guard] = Object.keys(told.foes) as unknown as EnemyUid[];
  expect(told.foes).toEqual({ [brawler!]: { hp: 23, block: 0 }, [guard!]: { hp: 30, block: 6 } });
  expect(told.foes).toEqual(foes);
  expect(told.unknown).toEqual([]);
});

it("counts on past her last health, but not where a module keeps her up", () => {
  expect(toldAndDone(fight({}, 5)).told.lost).toBe(8);
  const once: Partial<Mechanic> = { init: () => ({ kept: false }), keepsUp: (es, s) => !s["kept"] && ((s["kept"] = true), (es.run.hp = 1), true) };
  const { told, lost } = toldAndDone(fight(once, 5, 0));
  expect([told.lost, lost]).toEqual([4, 4]);
});
