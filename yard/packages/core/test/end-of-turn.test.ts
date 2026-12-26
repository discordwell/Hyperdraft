// The number a page puts on END TURN (forecast.ts `lost`, `foes`) is what the press then does, in a made-up fight where
// everything that can take her health as a turn ends takes some.

import { expect, it } from "vitest";
import type { EnemyDef, EnemyUid, EncSim, FallenFoe, Game, GameState, Mechanic, RelicDef } from "../src/index.ts";
import { actionId, addBlock, buildExampleState, caseId, createLog, dealHit, defeatEnemies, encSim, enemyId, forecastTurn, healPlayer, loseHp, observe, raiseFallen, relicId, step } from "../src/index.ts";
import { noir } from "../../content-noir/src/index.ts";

const HER = { unit: "player" } as const;
const BRAWLER = enemyId("test_brawler");
const GUARD = enemyId("test_guard");
const CASE = caseId("test_end_of_turn");

function foe(id: EnemyDef["id"], effect: EnemyDef["pattern"]["actions"][number]["effect"]): EnemyDef {
  const move = actionId("test_move");
  return { id, name: id, acts: [1], role: "test", hp: 30, pattern: { actions: [{ id: move, name: "Move", effect }], opener: [], then: { kind: "cycle", order: [move] }, swaps: [] }, triggers: [] };
}

/** "At the end of your turn, gain 5 Block." */
const FIVE: RelicDef = { id: relicId("test_five_block"), name: "Five", rarity: "common", passives: { triggers: [{ on: "turnEnd", when: null, effect: [{ op: "block", amount: 5 }] }], statics: [] } };

/** One foe hits for 9 and one gains 6 Block, in a game whose turns end and start with what `own` does. */
function fight(own: Partial<Mechanic>, hp: number, bleeding = 3): { readonly game: Game; readonly state: GameState } {
  const some = Object.values(noir.content.cases).find((c) => c.tier === "normal" && c.enemies.length > 0)!;
  const slot = (enemy: EnemyDef["id"]) => ({ enemy, cast: null, ownStep: null });
  // The first game's own turn end fires the relics' itself; this game's leaves them to core.
  const { firesTurnEnd: _, ...plain } = noir.rules.mechanics.defining;
  const game: Game = {
    ...noir,
    rules: { ...noir.rules, mechanics: { ...noir.rules.mechanics, defining: { ...plain, ...own } } },
    content: {
      ...noir.content,
      relics: { ...noir.content.relics, [FIVE.id]: FIVE },
      enemies: { ...noir.content.enemies, [BRAWLER]: foe(BRAWLER, [{ op: "attack", amount: 9, times: 1 }]), [GUARD]: foe(GUARD, [{ op: "gainBlock", amount: 6, target: { sel: "self" } }]) },
      cases: { ...noir.content.cases, [CASE]: { ...some, id: CASE, enemies: [slot(BRAWLER), slot(GUARD)], waves: [] } },
    },
  };
  const state = buildExampleState(game, { case: CASE, difficulty: "regular", hp, gold: 0, deck: noir.content.starterDeck.slice(0, 3).map((card, i) => ({ label: `c${i}`, card, upgraded: false })), relics: [], flags: [], shuffles: [], picks: [], enemies: {}, acting: true });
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
  const over = r.state.screen.screen === "over";
  return { told, page: page.view === "encounter" ? page.incoming : null, lost: state.run.hp - r.state.run.hp, foes, over };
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
      foesDone: (es: EncSim) => loseHp(es, HER, es.enc.enemies.some((e) => e.block > 0) ? 1 : 100),
      turnStart: (es: EncSim) => loseHp(es, HER, 4),
    },
  };
  const { told, page, lost, foes } = toldAndDone(fight(all, 69));
  // At 69 of 70 the 5 heals 1. Then 2, the 9 past 4 Block and 1 more, 1 once both foes have moved, 3 Bleeding, and 4 as the next turn starts.
  expect([told.lost, page!.lost, lost]).toEqual([13, 13, 13]);
  expect([told.pastBlock, told.bleedNext]).toEqual([4, 3]);
  const [brawler, guard] = Object.keys(told.foes) as unknown as EnemyUid[];
  expect(told.foes).toEqual({ [brawler!]: { hp: 23, block: 0 }, [guard!]: { hp: 30, block: 6 } });
  expect(told.foes).toEqual(foes);
  expect(told.unknown).toEqual([]);
});

it("counts on past her last health, but with the health she has where a rule keeps her up or changes it", () => {
  const dies = toldAndDone(fight({}, 5));
  expect([dies.told.lost, dies.told.falls, dies.over]).toEqual([8, true, true]);
  const keepsUp = (es: EncSim, s: { kept: boolean }): boolean => !s.kept && ((s.kept = true), (es.run.hp = 1), true);
  const once = { init: () => ({ kept: false }), keepsUp } as unknown as Partial<Mechanic>;
  const { told, lost } = toldAndDone(fight(once, 5, 0));
  expect([told.lost, lost]).toEqual([4, 4]);
  // A rule that gives her somebody else's health: 60 for her 5, less the 5 past Block.
  const swapped = toldAndDone(fight({ hooks: { turnEnd: (es: EncSim) => void (es.run.hp = 60) } }, 5, 0));
  expect([swapped.told.lost, swapped.lost]).toEqual([-50, -50]);
});

// Regressions (2026-12-23, a count of 60,000 real ends of turn): a page took a number of all her health for a fall, where
// the blow that took it had won her the fight (Last Train); and a foe that fell in the enemy turn and stood again as hers
// opened was told as gone (Harrow's Around the Block).
it("a fight won by the blow that takes her last health is no fall", () => {
  const all = (es: EncSim) => es.enc.enemies.map((e) => e.uid);
  const { told, over } = toldAndDone(fight({ beforeBlock: (es, _s, hit) => (defeatEnemies(es, all(es), "killed"), { pass: hit.amount, block: true }) }, 5, 0));
  expect([told.lost, told.falls, over]).toEqual([5, false, false]);
});

it("a foe that falls in its turn and stands again as hers opens is told as it stands", () => {
  let fell: FallenFoe | null = null;
  const f = fight({ foes: { gone: (_es, _s, _foe, was) => void (fell = was) }, hooks: { turnStart: (es: EncSim) => void (fell !== null && es.enc.enemies.length === 1 && raiseFallen(es, fell, { hp: 12 })) } }, 50, 0);
  if (f.state.screen.screen !== "encounter") throw new Error("no fight");
  const brawler = f.state.screen.enc.enemies[0]!;
  brawler.statuses = { ...brawler.statuses, bleeding: 30 };
  const { told, foes } = toldAndDone(f);
  expect(told.foes[brawler.uid]).toEqual({ hp: 12, block: 0 });
  expect(told.foes).toEqual(foes);
});

it('"At the end of your turn" comes before the module\'s own turn end, with the hand and the energy still there, and the number has it', () => {
  const saw: number[][] = [];
  const looks: Partial<Mechanic> = { hooks: { turnEnd: (es: EncSim) => void saw.push([es.enc.player.block, es.enc.player.energy, es.enc.piles.hand.length]) } };
  const f = fight(looks, 50, 0);
  if (f.state.screen.screen !== "encounter") throw new Error("no fight");
  const { player, piles } = f.state.screen.enc;
  f.state.run.relics.push(FIVE.id);
  const { told, lost } = toldAndDone(f);
  // The 9 past 4 Block and 5 more.
  expect([told.lost, lost]).toEqual([0, 0]);
  expect(new Set(saw.map(String))).toEqual(new Set([String([9, player.energy, piles.hand.length])]));
  expect([player.energy > 0, piles.hand.length]).toEqual([true, 3]);
});
