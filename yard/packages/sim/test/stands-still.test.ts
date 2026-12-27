// No run stands still, and none is thrown away: whatever a game's modules make of a fight, a searching player ends the
// one it can win and lives through the one it need not lose. On the scaffold with a rule or two laid on it.

import { describe, expect, it } from "vitest";
import type { EncSim, EnemyDef, EnemyId, FlagId, Game, GameState, Mechanic } from "@yard/core";
import { addEnemy, caseId, cloneState, defeatEnemy, legalAction, loseForRun, loseHp, newRun, observe, seed, settle, step } from "@yard/core";
import type { Bot, BotSpec } from "../src/index.ts";
import { EVAL_WEIGHTS, LOOKAHEAD_DEFAULTS, encounterState, evaluate, makeBot, optionValues, publicModel, simIn } from "../src/index.ts";
import { ORDINARY } from "../src/clock.ts";
import { game as scaffold } from "../../../harness/scaffold/content/index.ts";

/** The scaffold with these members laid on its defining module. */
const ruled = (laid: Partial<Mechanic>): Game => {
  const { defining } = scaffold.rules.mechanics;
  return { ...scaffold, rules: { ...scaffold.rules, mechanics: { ...scaffold.rules.mechanics, defining: { ...defining, ...laid, hooks: { ...defining.hooks, ...laid.hooks } } } } } as Game;
};
/** The game with these foes in its first fight. */
const against = (game: Game, foes: readonly EnemyDef[]): Game => {
  const first = game.content.cases[caseId("scaffold_first")]!;
  const cases = { ...game.content.cases, [first.id]: { ...first, enemies: foes.map((e) => ({ ...first.enemies[0]!, enemy: e.id })), beats: [] } };
  return { ...game, content: { ...game.content, enemies: { ...game.content.enemies, ...Object.fromEntries(foes.map((e) => [e.id, e])) }, cases } };
};
const health = (es: EncSim): number => es.enc.enemies.reduce((n, e) => n + e.hp + e.block / 2, 0);
const [dummy] = Object.values(scaffold.content.enemies) as [EnemyDef];

const ten = (card: string) => Array.from({ length: 10 }, () => ({ card: `scaffold_${card}` as never, upgraded: false }));

/** The first fight on turn `turn`, its first foe at so much health. */
function fight(game: Game, { turn = 1, foe, hp = 60, deck = ten("strike") }: { readonly turn?: number; readonly foe: number; readonly hp?: number; readonly deck?: ReturnType<typeof ten> }): GameState {
  const s = cloneState(encounterState(game, { caseId: caseId("scaffold_first"), difficulty: "regular", soured: false, deck, relics: [], flags: [], hp }, 7));
  if (s.screen.screen !== "encounter") throw new Error("no fight");
  s.screen.enc.turn = turn;
  s.screen.enc.enemies[0]!.hp = foe;
  return s;
}

/** Plays the fight to its end, or to turn `until`: the turn it ended on, the health left, and the cards in the order they were played. */
function played(game: Game, start: GameState, until = 100, spec: BotSpec = { bot: "t2" }) {
  const bot = makeBot(game, spec);
  bot.reset();
  const cards: string[] = [];
  let s = start;
  while (s.screen.screen === "encounter" && s.screen.enc.turn <= until) {
    const { turn } = s.screen.enc;
    const { action } = legalAction(game, s, bot.decide(observe(game, s), publicModel(game, s)).key)!;
    if (action.t === "play") cards.push(s.run.deck[action.card]!.card.replace("scaffold_", ""));
    const r = step(game, s, action, { events: false });
    if (!r.ok) throw new Error("refused");
    s = r.state;
    if (s.screen.screen !== "encounter") return { ended: turn, hp: s.run.hp, cards };
  }
  return { ended: null, hp: s.run.hp, cards };
}

describe("a fight that can be won is won", () => {
  const behind = 200;
  const wall = { turnStart: (es: EncSim) => void (es.enc.player.block += behind) };

  // 22 December 2026, two hosted builds: behind a wall that met every hit the player ended its turns with a hand of
  // attacks until the run was cut off at turn 101.
  it.each(["t2", "c3"] as const)("from behind a wall no foe gets past: %s", (bot) => {
    const game = ruled({ hooks: wall, value: (es) => EVAL_WEIGHTS.enemyHp * health(es) });
    expect(played(game, fight(game, { foe: 120 }), 60, { bot, rollouts: 2 }).ended).not.toBeNull();
  });

  // 22 December 2026: a boss who builds a bigger helper for each one felled was left standing, and so was a helper of 2
  // health whose fall brings in his master, for seventy turns.
  it("where felling one foe brings in a bigger one", () => {
    const boss = { ...dummy, id: "scaffold_boss" as EnemyId, name: "Boss", role: "boss" as const };
    const comes = (es: EncSim, enemy: EnemyId, hp: number) => addEnemy(es, enemy, { origin: `again${es.enc.arrived.length}` as never, cast: null, ownStep: null, from: null, hp });
    const master = against(ruled({ hooks: wall, foeFell: (es, _s, e) => void (e.enemy === dummy.id && comes(es, boss.id, 100)) }), [dummy]);
    const builder = against(ruled({
      hooks: { ...wall, cardPlayed: (es) => {
        const { uid } = es.enc.enemies.find((e) => e.enemy === dummy.id)!;
        if (es.enc.enemies.some((e) => e.enemy === boss.id)) return loseHp(es, { unit: "enemy", uid }, 8);
        defeatEnemy(es, uid, "fled");
        settle(es);
      } },
      value: (es) => EVAL_WEIGHTS.enemyHp * health(es),
      foeFell: (es, _s, e) => void (e.enemy === dummy.id && es.enc.outcome === null && comes(es, dummy.id, e.maxHp + 30)),
      fellToWin: (es) => es.enc.enemies.filter((e) => e.enemy === boss.id).map((e) => e.uid),
    }), [boss, dummy]);
    // His blows end either fight in six turns; it may take half as long again.
    for (const [game, foe] of [[{ ...master, content: { ...master.content, enemies: { ...master.content.enemies, [boss.id]: boss } } }, 2], [builder, 90]] as const)
      expect(played(game, fight(game, { turn: ORDINARY + 1, foe }), ORDINARY + 9).ended).not.toBeNull();
  });

  // 22 December 2026: a won fight paid for a thing the run had on it already and an open one did not, so a fight one card
  // from its end was never won. 23 December 2026, the Beast's Machine Room: the module made 1,645 of the fight open and 4.5
  // of it won, and the player stood behind 741 bars for 95 turns where one card won.
  it("whatever is made of it while it is open", () => {
    const flag = "scaffold_hunted" as FlagId;
    const hunted: Game = { ...scaffold, content: { ...scaffold.content, acts: [{ ...scaffold.content.acts[0]!, joins: { flag, enemy: dummy.id } }] } };
    const caged = ruled({ value: (es) => (es.enc.outcome === null ? 1645 : 4.5) });
    for (const game of [hunted, caged]) {
      const s = fight(game, { foe: 6 });
      s.run.flags = [flag];
      if (s.screen.screen === "encounter") s.screen.enc.player.statuses = { ...s.screen.enc.player.statuses, grit: 100 };
      expect(played(game, s, 6).ended).toBe(1);
    }
  });
});

describe("a fight that need not be lost is lived through", () => {
  // 24 December 2026, Delve!'s King in Gold: his number counted for more against the player each turn than a death cost, and
  // the player laid nothing on turn 5 and died of it with a full row in hand.
  it("however badly it is held to go", () => {
    const game = ruled({ value: (es) => (es.enc.outcome === null ? -3000 * es.enc.turn : 0) });
    for (const ahead of [undefined, { lines: 4, samples: 4, steps: 600 }]) {
      const at = fight(game, { foe: 999, hp: 5, deck: ten("guard") });
      expect(played(game, at, 5, { bot: "t2", ...(ahead === undefined ? {} : { t2: { ahead } }) }).hp).toBe(5);
    }
  });

  // 25 December 2026, the Beast: the player won a fight on turn 1 with 38 health left where a win on turn 2 left 49. Whoever
  // looks at several turns takes the later win when it costs less, and a win now that costs nothing at once.
  it("a win now that costs more health than one a turn later is left for the later one", () => {
    const dear = (price: number): Game => ruled({ hooks: { cardPlayed: (es) => void (es.enc.turn === 1 && price > 0 && loseHp(es, { unit: "player" }, price)) } });
    const spec: BotSpec = { bot: "t2", t2: { ahead: { lines: 4, samples: 4, steps: 300, turns: 8 } } };
    const [at, free] = [dear(10), dear(0)].map((game) => played(game, fight(game, { foe: 12 }), 5, spec)) as [ReturnType<typeof played>, ReturnType<typeof played>];
    expect(at.ended).toBe(2);
    expect(at.hp).toBeGreaterThan(60 - 2 * 10);
    expect(free).toMatchObject({ ended: 1, hp: 60 });
  });

  // The Beast, 11 December 2026: its table of statuses lacks the first game's four, every value came out as no number, and
  // the searching players lost every fight.
  it("in a game that lacks the first game's statuses", () => {
    const es = simIn(scaffold, fight(scaffold, { foe: 30 }));
    es.enc.player.statuses = {} as never;
    for (const e of es.enc.enemies) e.statuses = {} as never;
    expect(Number.isFinite(evaluate(es, EVAL_WEIGHTS))).toBe(true);
  });

  // 22 December 2026, a hosted build whose rule takes the first card of each fight out of the deck for good: the player
  // opened with its best card every time, and had lost half of what it chose by the run's end.
  it("and the run's best card is not spent for good where a poor one does", () => {
    const acts = [scaffold.content.acts[0]!, { ...scaffold.content.acts[0]!, act: 2 as const }];
    const chips = ruled({ playedTo: (es, _s, card) => (es.enc.piles.exhausted.length > 0 ? null : (loseForRun(es, card), "exhausted")) });
    const game = { ...chips, content: { ...chips.content, acts } } as unknown as Game;
    const s = fight(game, { foe: 13, deck: [...ten("heavy").slice(0, 1), ...ten("strike").slice(0, 4)] });
    expect(played(game, s, 1).cards.slice(0, 2)).toEqual(["strike", "heavy"]);
    // Nor does a fight tried ahead come out as if the card were still there.
    const first: Bot = { name: "first", reset: () => {}, decide: (obs) => ({ key: obs.legal[0]!.key, steps: 0, search: null }) };
    const ahead = (g: Game) => {
      const at = { ...newRun(g, { seed: seed(5), difficulty: "regular" }), screen: { screen: "board" } } as GameState;
      return optionValues(g, publicModel(g, at), [observe(g, at).legal.find((l) => l.action.t === "walkBeat")!.action], first, { ...LOOKAHEAD_DEFAULTS, samples: 1, horizon: 0, boss: false })[0]!.mean;
    };
    const { defining } = game.rules.mechanics;
    const kept = { ...game, rules: { ...game.rules, mechanics: { ...game.rules.mechanics, defining: { ...defining, playedTo: (es: EncSim) => (es.enc.piles.exhausted.length > 0 ? null : "exhausted") } } } } as Game;
    expect(ahead(game)).toBeLessThan(ahead(kept));
  });
});
