// A fight goes on only while waiting gains something (src/clock.ts, found 2026-12-22 on two hosted builds): with a wall
// that meets every hit and a module that says the rest of the fight then costs nothing, a hit was worth exactly as much
// as no hit, and the player ended its turn with a hand of attacks until the run was cut off at turn 101. And a won fight
// paid for a thing the run already had on it while an open one did not, so a fight one play from its end was never won.

import { describe, expect, it } from "vitest";
import type { EncSim, EnemyId, FlagId, Game, GameState, Mechanic } from "@yard/core";
import { addEnemy, caseId, cloneState, defeatEnemy, legalAction, loseHp, observe, playCard, settle, step } from "@yard/core";
import type { Bot } from "../src/index.ts";
import { EVAL_WEIGHTS, NO_CONTEXT, encounterState, evaluate, makeBot, publicModel, simIn } from "../src/index.ts";
import { ORDINARY, clocked } from "../src/clock.ts";
import { game as scaffold } from "../../../harness/scaffold/content/index.ts";

/** The scaffold with these members laid on its defining module. */
const ruled = (laid: Pick<Mechanic, "value" | "foeFell" | "fellToWin"> & { readonly hooks: Mechanic["hooks"] }): Game => {
  const { defining } = scaffold.rules.mechanics;
  return { ...scaffold, rules: { ...scaffold.rules, mechanics: { ...scaffold.rules.mechanics, defining: { ...defining, ...laid, hooks: { ...defining.hooks, ...laid.hooks } } } } } as Game;
};

const foes = (es: EncSim): number => es.enc.enemies.reduce((n, e) => n + e.hp + e.block / 2, 0);

/** A wall that meets every hit, higher each turn, and a module that says the rest of the fight costs nothing behind it. */
const walled = ruled({ hooks: { turnStart: (es) => void (es.enc.player.block += 10 + 2 * es.enc.turn) }, value: (es) => EVAL_WEIGHTS.enemyHp * foes(es) });

/** A foe that burns down by 4 as each turn starts, and whoever plays a card at it is burned for 8. */
const burning = (burn: number): Game =>
  ruled({
    hooks: {
      turnStart: (es) => {
        es.enc.player.block += 50;
        for (const e of es.enc.enemies) e.hp = Math.max(1, e.hp - burn);
      },
      cardPlayed: (es) => void (es.run.hp -= 8),
    },
  });

const STRIKES = Array.from({ length: 10 }, () => ({ card: "scaffold_strike" as never, upgraded: false }));

/** The scaffold's first fight on turn `turn`, against a foe of so much health, with a deck of attacks or another. */
function fight(game: Game, turn: number, foe: number, { deck = STRIKES, seed = 7 } = {}): GameState {
  const s = cloneState(encounterState(game, { caseId: caseId("scaffold_first"), difficulty: "regular", soured: false, deck, relics: [], flags: [], hp: 60 }, seed));
  if (s.screen.screen !== "encounter") throw new Error("no fight");
  s.screen.enc.turn = turn;
  s.screen.enc.enemies[0]!.hp = foe;
  return s;
}

/** Plays the fight as the turn-search bot does, or another, to its end or to turn `until`: the turn it ended on, the cards played on each turn, and the health the run goes on with. */
function played(game: Game, start: GameState, until: number, bot: Bot = makeBot(game, { bot: "t2" })): { readonly ended: number | null; readonly cards: Readonly<Record<number, number>>; readonly hp: number } {
  bot.reset();
  const cards: Record<number, number> = {};
  let s = start;
  while (s.screen.screen === "encounter" && s.screen.enc.turn <= until) {
    const { turn } = s.screen.enc;
    const { action } = legalAction(game, s, bot.decide(observe(game, s), publicModel(game, s)).key)!;
    if (action.t === "play") cards[turn] = (cards[turn] ?? 0) + 1;
    const r = step(game, s, action, { events: false });
    if (!r.ok) throw new Error("refused");
    if (r.state.screen.screen !== "encounter") return { ended: turn, cards, hp: r.state.run.hp };
    s = r.state;
  }
  return { ended: null, cards, hp: s.run.hp };
}

/** What a closed case gives back (the scaffold's `healAfterCase`). */
const HEALED = 6;

describe("a foe that cannot get past a wall that grows by itself", () => {
  // Stays: two hosted builds: runs cut off at turn 101 with attacks in hand, 22 December 2026.
  it("is beaten by a player with a hand of attacks soon after an ordinary fight would have ended, by the turn's search and by rollouts", () => {
    for (const bot of ["t2", "c3"] as const) {
      const { ended, hp } = played(walled, fight(walled, 1, 120), 100, makeBot(walled, { bot, rollouts: 2 }));
      expect(ended).not.toBeNull();
      expect(ended!).toBeLessThanOrEqual(ORDINARY + 12);
      expect(hp).toBe(60);
    }
  });
});

describe("a boss whose helper is built again bigger each time it falls", () => {
  // Every card played also takes 8 off the helper, who comes back with 30 more than he had. The boss's fall ends the
  // fight: by the case's own step, or by a module's rule that sends the helper off only once the card is played.
  const [helper] = Object.values(scaffold.content.enemies);
  const boss = { ...helper!, id: "scaffold_builder" as EnemyId, name: "Scaffold Builder", role: "boss" as const };
  const standing = (es: EncSim, enemy: EnemyId) => es.enc.enemies.find((e) => e.enemy === enemy);
  const plain = ruled({
    hooks: {
      turnStart: (es) => void (es.enc.player.block += 200),
      cardPlayed: (es) => {
        const stands = standing(es, helper!.id);
        if (stands === undefined) return;
        if (standing(es, boss.id) !== undefined) return loseHp(es, { unit: "enemy", uid: stands.uid }, 8);
        defeatEnemy(es, stands.uid, "fled");
        settle(es);
      },
    },
    foeFell: (es, _s, e) => void (e.enemy === helper!.id && es.enc.outcome === null && addEnemy(es, e.enemy, { origin: `again${es.enc.arrived.length}` as never, cast: null, ownStep: null, from: null, hp: e.maxHp + 30 })),
    fellToWin: (es) => es.enc.enemies.filter((e) => e.enemy === boss.id).map((e) => e.uid),
    value: (es) => EVAL_WEIGHTS.enemyHp * foes(es),
  });
  const first = plain.content.cases[caseId("scaffold_first")]!;
  const end = first.beats[0]!.steps[0]!;
  const withBeats = (beats: typeof first.beats): Game => ({
    ...plain,
    content: { ...plain.content, enemies: { ...plain.content.enemies, [boss.id]: boss }, cases: { ...plain.content.cases, [first.id]: { ...first, enemies: [boss, helper!].map((e) => ({ ...first.enemies[0]!, enemy: e.id })), beats } } },
  });
  const byStep = withBeats([{ steps: [{ ...end, goals: [{ goal: "defeat", enemy: boss.id }] }] }]);
  const { fellToWin: _named, ...unnamed } = byStep.rules.mechanics.defining;

  it.each([
    ["the case's own step", { ...byStep, rules: { ...byStep.rules, mechanics: { ...byStep.rules.mechanics, defining: unnamed } } } as Game],
    ["a module's rule", withBeats([])],
  ])("is beaten by hits on him, though the foes on the board have more health after every turn of hits: %s", (_by, game) => {
    const { ended, hp } = played(game, fight(game, ORDINARY + 5, 90), 100);
    // Three Strikes a turn take his 90 in five turns.
    expect(ended).not.toBeNull();
    expect(ended!).toBeLessThan(ORDINARY + 5 + 10);
    expect(hp).toBe(60);
  });
});

describe("a helper whose fall brings in his master", () => {
  // The room is cleared by felling the helper, who has 2 health and hurts nobody; the master who then comes has far more.
  // His coming was read as so much more to do, so the helper was left standing until the run was cut off.
  const [helper] = Object.values(scaffold.content.enemies);
  const master = { ...helper!, id: "scaffold_master" as EnemyId, name: "Scaffold Master", role: "boss" as const };
  const plain = ruled({
    hooks: { turnStart: (es) => void (es.enc.player.block += 200) },
    foeFell: (es, _s, e) => void (e.enemy === helper!.id && addEnemy(es, master.id, { origin: "master" as never, cast: null, ownStep: null, from: null, hp: 100 })),
  });
  const first = plain.content.cases[caseId("scaffold_first")]!;
  const game: Game = { ...plain, content: { ...plain.content, enemies: { ...plain.content.enemies, [master.id]: master }, cases: { ...plain.content.cases, [first.id]: { ...first, beats: [] } } } };

  // Stays: a helper of 2 health was left standing for seventy turns, 22 December 2026.
  it("is felled soon, and the master after him", () => {
    const { ended, hp } = played(game, fight(game, ORDINARY + 1, 2), 100);
    // His 100 health is seventeen Strikes, three a turn.
    expect(ended).not.toBeNull();
    expect(ended!).toBeLessThanOrEqual(ORDINARY + 1 + 7);
    expect(hp).toBe(60);
  });
});

describe("a player for whom waiting is right", () => {
  it.each([40, 120, 160])("waits while a foe of %i health burns down by itself and every play would hurt, long past an ordinary length", (foe) => {
    const { ended, cards, hp } = played(burning(4), fight(burning(4), ORDINARY + 5, foe), 100);
    // Four a turn leave 12, and two Strikes close the fight: the only turn it plays a card.
    expect(ended).toBe(ORDINARY + 5 + (foe - 12) / 4);
    expect(cards).toEqual({ [ended!]: 2 });
    expect(hp).toBe(60 - 2 * 8 + HEALED);
  });

  it("guards first and strikes with what is left, however late the fight", () => {
    // 160 health, 12 a turn: five Strikes and five bettered Guards bring it down in some 23 turns with hardly a scratch.
    const [foe] = Object.values(scaffold.content.enemies);
    const hits = { ...foe!, pattern: { ...foe!.pattern, actions: (foe!.pattern as { readonly actions: readonly object[] }).actions.map((a) => ({ ...a, effect: [{ op: "attack", amount: 12, times: 1 }] })) } };
    const game = { ...scaffold, content: { ...scaffold.content, enemies: { [foe!.id]: hits } } } as unknown as Game;
    const deck = ["strike", "guard"].flatMap((c) => Array.from({ length: 5 }, () => ({ card: `scaffold_${c}` as never, upgraded: c === "guard" })));
    const left = [1, 2, 3, 4].map((n) => {
      const s = fight(game, ORDINARY + 1, 160, { deck, seed: 100 + n });
      const { ended, hp } = played(game, s, 100);
      expect(ended).not.toBeNull();
      return hp;
    });
    expect(left.reduce((a, b) => a + b, 0) / left.length).toBeGreaterThan(50);
  });

  it("does not wait for ever where waiting gains nothing: it pays the health it must", () => {
    const { ended, hp } = played(burning(0), fight(burning(0), ORDINARY + 5, 24), 100);
    expect(ended).not.toBeNull();
    expect(hp).toBe(60 - 4 * 8 + HEALED);
  });
});

describe("a fight of an ordinary length", () => {
  it("is worth the same whether its turns are many or few, and a lost or a won one whatever its length", () => {
    const at = (turn: number, foe: number, hp = 60): EncSim => {
      const s = fight(scaffold, turn, foe);
      s.run.hp = hp;
      return simIn(scaffold, s);
    };
    const ctx = (es: EncSim) => clocked(NO_CONTEXT, es);
    for (const turn of [1, ORDINARY]) expect(ctx(at(turn, 30)).clock).toBeUndefined();
    const late = at(ORDINARY + 40, 30);
    expect(evaluate(late, EVAL_WEIGHTS, ctx(late))).toBeLessThan(evaluate(late));
    // However late, a fight that goes on is worth more than one that is lost.
    const worst = at(ORDINARY + 84, 999, 1);
    const lost = at(ORDINARY + 84, 1, 0);
    expect(evaluate(worst, EVAL_WEIGHTS, ctx(worst))).toBeGreaterThan(evaluate(lost, EVAL_WEIGHTS, ctx(lost)));
    expect(evaluate(lost, EVAL_WEIGHTS, ctx(lost))).toBe(evaluate(lost));
  });
});

describe("a run with somebody after it for the rest of the act", () => {
  // Content `ActDef.joins`: the flag is set before the fight, so winning the fight costs nothing more.
  const flag = "scaffold_hunted" as FlagId;
  const act = scaffold.content.acts[0]!;
  const hunted: Game = { ...scaffold, content: { ...scaffold.content, acts: [{ ...act, joins: { flag, enemy: Object.values(scaffold.content.enemies)[0]!.id } }] } };

  // Stays: a won fight was worth less than an open one, 22 December 2026.
  it("wins the fight it can win, however much its open state is worth", () => {
    for (const flags of [[], [flag]]) {
      const s = fight(hunted, 1, 6);
      s.run.flags = flags;
      if (s.screen.screen !== "encounter") throw new Error("no fight");
      s.screen.enc.player.statuses = { ...s.screen.enc.player.statuses, grit: 100 };
      expect(played(hunted, s, 12).ended).toBe(1);
      const es = simIn(hunted, cloneState(s));
      expect(es.enc.outcome).toBeNull();
      const open = evaluate(es);
      playCard(es, es.enc.piles.hand[0]!.uid, es.enc.enemies[0]!.uid);
      expect(es.enc.outcome).toBe("victory");
      expect(evaluate(es)).toBeGreaterThan(open);
    }
  });
});
