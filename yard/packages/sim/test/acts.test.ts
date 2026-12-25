// Whose doing each act of a turn was (src/acts.ts, src/acts-read.ts): the numbers `--acts` tells a lead of a thing, from
// fights of two small games. All four mistakes were put right on 2026-12-23.

import { describe, expect, it } from "vitest";
import type { Game, GameState, Mechanic, Op, Sim } from "@yard/core";
import { cardId, caseId, cloneState, createLog, drawCards, emitMech, enemyId, legalActions, newRun, observe, relicId, seed, startEncounter, step } from "@yard/core";
import { give } from "../src/acts-read.ts";
import type { Did, TurnRow } from "../src/acts.ts";
import { ActsRecord } from "../src/acts.ts";
import { THINGS, actsGame } from "./acts-game.ts";

/** Up to four turns of a fight with a deck of nothing but `cards`: `play` is played each turn (in the first alone where `once`), then the turn ends. */
function fight(game: Game, o: { readonly cards: readonly string[]; readonly relics?: readonly string[]; readonly play?: string; readonly once?: boolean; readonly at?: string }): readonly TurnRow[] {
  const deck = o.cards.map((c) => ({ card: cardId(c), upgraded: false }));
  const before: GameState = cloneState(newRun(game, { seed: seed(5), difficulty: "regular", deck, relics: (o.relics ?? []).map((r) => relicId(r)) }));
  before.run.hp = before.run.maxHp = 500;
  const begin = (sim: Sim): void => startEncounter(sim, { caseId: caseId(o.at ?? "g_ox"), soured: false, street: null });
  const record = new ActsRecord(game);
  record.opens(before, begin);
  let state = cloneState(before);
  begin({ game, state, log: createLog(false) });
  for (let turn = 0; turn < 4; turn++)
    for (const kind of ["play", "endTurn"]) {
      if (state.screen.screen !== "encounter") break;
      const legal = legalActions(game, state).find(({ action: a }) => a.t === kind && (a.t !== "play" || (state.run.deck[a.card]!.card === o.play && !(o.once === true && turn > 0))));
      if (legal === undefined) continue;
      record.step(state, observe(game, state), legal.action);
      const next = step(game, state, legal.action, { events: false });
      if (!next.ok) throw new Error("refused");
      state = next.state;
    }
  return record.finish().turns.slice(0, 4);
}
const did = (rows: readonly TurnRow[], thing: string): (Did | undefined)[] => rows.map((r) => r.by?.[thing]);
const withRisk = (game: Game, risk: Mechanic): Game => ({ ...game, rules: { ...game.rules, mechanics: { ...game.rules.mechanics, risk } } });

describe("whose doing an act is", () => {
  it.each([
    ["gives", { cards: Array<string>(10).fill("a_plank"), relics: ["a_cup"] }, { energy: 1 }, 0],
    ["saves", { cards: ["a_stove", "a_plank", "a_plank"], play: "a_stove" }, { self: 1 }, 1],
    ["returns", { cards: ["a_ball", "a_plank", "a_plank"], play: "a_ball" }, { back: 1 }, 0],
    ["denies", { cards: ["a_bell", "a_plank", "a_plank"], play: "a_bell" }, { held: 1 }, 0],
  ] as const)("a thing that %s one a turn is told so, and with its rule taken out has none", (kind, how, one, from) => {
    expect(did(fight(actsGame({ rules: true }), how), THINGS[kind])).toEqual([0, 1, 2, 3].map((turn) => (turn < from ? undefined : one)));
    expect(did(fight(actsGame({ rules: false }), how), THINGS[kind])).toEqual(Array(4).fill(undefined));
  });

  // 8781a35655: the draw and the energy a relic gave were told as the played card's.
  it("a card a relic says it draws is the relic's, not the played card's", () => {
    const till: Mechanic = { id: "till", role: "risk", secondWay: false, writes: [], tuning: {}, rules: [], check: () => [], hooks: { cardDone: (es, _s, card) => (emitMech(es, "till", "cup", 1, () => "Cup: you draw a card.", { card }), void drawCards(es, 1)) } };
    const [first] = fight(withRisk(actsGame({ rules: false }), till), { cards: Array<string>(10).fill("a_plank"), relics: ["a_cup"], play: "a_plank" });
    expect(first!.by!["relic:a_cup"]).toMatchObject({ cards: 1 });
    expect(first!.by!["card:a_plank"]?.cards).toBeUndefined();
  });

  // c0178dc844: harm that came to the player was told as an act that went on by itself for them.
  it("harm that comes to the player is no act of theirs", () => {
    const game = actsGame({ rules: true });
    const cup = (sel: "player" | "allEnemies"): Game => ({ ...game, content: { ...game.content, relics: { ...game.content.relics, [relicId("a_cup")]: { ...game.content.relics[relicId("a_cup")]!, passives: { triggers: [{ on: "turnStart", when: null, effect: [{ op: "damage", amount: 1, times: 1, target: { sel } }] }], statics: [] } } } } });
    const itself = (sel: "player" | "allEnemies"): boolean => fight(cup(sel), { cards: Array<string>(10).fill("a_plank"), relics: ["a_cup"] }).some((r) => r.self > 0);
    expect([itself("player"), itself("allEnemies")]).toEqual([false, true]);
  });

  // 22b5d3a199: a foe on the floor was not denied the turn it got up in.
  it("a fallen foe is denied each move it lies through, and none once it stands again", () => {
    const kill: Op = { op: "damage", amount: 500, times: 1, target: { sel: "chosen" } };
    const felling = (risesAfter: number | null): Game => {
      const game = actsGame({ rules: true });
      const ball = game.content.cards[cardId("a_ball")]!, rat = game.content.enemies[enemyId("m_rat")]!;
      const face = { cost: 1, keywords: [], effect: [kill] };
      return { ...game, content: { ...game.content, cards: { ...game.content.cards, [ball.id]: { ...ball, base: face, upgraded: face } as typeof ball }, enemies: { ...game.content.enemies, [rat.id]: { ...rat, ...(risesAfter === null ? {} : { getsUp: { after: risesAfter, healthBps: 5000 } }) } } } };
    };
    const denied = (risesAfter: number | null): number[] => fight(felling(risesAfter), { cards: ["a_ball", "a_plank"], play: "a_ball", once: true, at: "a_row" }).map((r) => r.foes.denied.dead);
    expect([denied(null), denied(1)]).toEqual([[1, 1, 1, 1], [1, 1, 0, 0]]);
  });
});

// 1ea1d5c6da: the interval of three fights was the one of many, so a thing worth nothing was told as sure.
it("a mean of few fights has the wide interval of few", () => {
  expect(give([1, 2, 3])).toBeCloseTo(4.3 / Math.sqrt(3), 6);
  expect(give(Array.from({ length: 400 }, (_, i) => i % 2))).toBeCloseTo(0.049, 3);
});
