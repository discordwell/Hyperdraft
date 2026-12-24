// How the defining module lets a hand card be played that otherwise is not (mechanic.ts): one with no face of its own,
// played with the face the module gives it (`junkFace`), and one that costs more energy than there is, paid for with
// health (`shortOf`).

import { describe, expect, it } from "vitest";
import type { CardFace, CardUid, Game, GameState, HandCardView, Mechanic } from "../../src/index.ts";
import { cardId, cloneState, createCard, legalActions, loseHp, newRun, observe, seed, step } from "../../src/index.ts";
import { renderObservation } from "../../../protocol/src/index.ts";
import { game as stubMap } from "../../../../games/stub-map/content/index.ts";

const CLOD = cardId("test_clod");

/** The stub's game with a junk card, and a module that says more of its plays. */
function spoken(over: Partial<Mechanic> = {}): Game {
  const m = stubMap.rules.mechanics;
  const content = { ...stubMap.content, cards: { ...stubMap.content.cards, [CLOD]: { type: "junk", id: CLOD, name: "Clod", rarity: "special", leaves: "encounter" } as const } };
  return { ...stubMap, content, rules: { ...stubMap.rules, mechanics: { ...m, defining: { ...m.defining, ...over } } } };
}

const enc = (s: GameState) => (s.screen.screen === "encounter" ? s.screen.enc : (() => { throw new Error("no fight"); })());

/** The run's first fight with a Clod in the hand and this much energy. */
function firstFight(g: Game, energy: number): { readonly s: GameState; readonly clod: CardUid } {
  let s = newRun(g, { seed: seed(1), difficulty: "regular" });
  while (s.screen.screen !== "encounter") {
    const r = step(g, s, legalActions(g, s)[0]!.action, { events: false });
    if (!r.ok) throw new Error("refused");
    s = r.state;
  }
  s = cloneState(s);
  const clod = createCard(s.run, CLOD, 0, "encounter", "start");
  enc(s).piles.hand.push({ uid: clod, paired: false });
  enc(s).player.energy = energy;
  return { s, clod };
}

const shown = (g: Game, s: GameState, uid: CardUid): HandCardView => {
  const v = observe(g, s).screen;
  if (v.view !== "encounter") throw new Error("no fight");
  return v.hand.find((h) => h.uid === uid)!;
};
const plays = (g: Game, s: GameState, uid: CardUid) => legalActions(g, s).flatMap((l) => (l.action.t === "play" && l.action.card === uid ? [l.action] : []));

const THROWN: CardFace = { cost: 0, keywords: [], effect: [{ op: "damage", amount: 7, times: 1, target: { sel: "chosen" } }] };

describe("a card with no face, played with the one the module gives it", () => {
  it("is never played where the module gives none", () => {
    const g = spoken();
    const { s, clod } = firstFight(g, 3);
    expect([plays(g, s, clod), shown(g, s, clod).playable, shown(g, s, clod).cost]).toEqual([[], false, null]);
  });

  it("is listed at each foe, costs what that face says, does it, and goes where the module sends it", () => {
    const g = spoken({ junkFace: () => THROWN, playedTo: (_es, _s, card) => (card === clod ? "exhausted" : null) });
    const { s, clod } = firstFight(g, 0);
    const foe = enc(s).enemies[0]!;
    expect(plays(g, s, clod).map((a) => a.target)).toEqual(enc(s).enemies.map((e) => e.uid));
    expect([shown(g, s, clod).playable, shown(g, s, clod).cost, shown(g, s, clod).why]).toEqual([true, 0, null]);
    const r = step(g, s, { t: "play", card: clod, target: foe.uid });
    if (!r.ok) throw new Error(r.rejected.reason);
    const after = enc(r.state);
    expect(foe.hp - after.enemies.find((e) => e.uid === foe.uid)!.hp).toBe(7);
    expect([after.piles.hand.some((h) => h.uid === clod), after.piles.exhausted.includes(clod)]).toEqual([false, true]);
  });
});

describe("a card that costs more energy than there is", () => {
  const owing: Partial<Mechanic> = { shortOf: { health: (_es, _s, short) => 3 * short, pay: (es, _s, health) => loseHp(es, { unit: "player" }, health) } };
  /** A card of the hand that costs energy. */
  const dear = (g: Game, s: GameState) => {
    const h = enc(s).piles.hand.find((x) => (shown(g, s, x.uid).cost ?? 0) > 0)!;
    return { uid: h.uid, cost: shown(g, s, h.uid).cost! };
  };

  it("is refused where nothing else pays, for the energy", () => {
    const g = spoken();
    const { s } = firstFight(g, 0);
    const card = dear(g, s);
    expect(plays(g, s, card.uid)).toEqual([]);
    expect(shown(g, s, card.uid).why).toMatch(new RegExp(`^it costs ${card.cost} energy and you have 0`));
    expect("health" in shown(g, s, card.uid)).toBe(false);
  });

  it("takes the energy there is and health for the rest, which the hand says beforehand", () => {
    const g = spoken(owing);
    const { s } = firstFight(g, 0);
    const card = dear(g, s);
    const owes = 3 * card.cost;
    expect([shown(g, s, card.uid).playable, shown(g, s, card.uid).cost, shown(g, s, card.uid).health]).toEqual([true, card.cost, owes]);
    expect(renderObservation(observe(g, s))).toContain(`playing it takes ${owes} health too`);
    const r = step(g, s, plays(g, s, card.uid)[0]!);
    if (!r.ok) throw new Error(r.rejected.reason);
    expect([r.state.run.hp, enc(r.state).player.energy]).toEqual([s.run.hp - owes, 0]);
    // With energy to pay for it, no health is.
    enc(s).player.energy = card.cost;
    expect("health" in shown(g, s, card.uid)).toBe(false);
    const paid = step(g, s, plays(g, s, card.uid)[0]!);
    expect(paid.ok && [paid.state.run.hp, enc(paid.state).player.energy]).toEqual([s.run.hp, 0]);
  });

  it("is refused where it would take her last health", () => {
    const g = spoken(owing);
    const { s } = firstFight(g, 0);
    const card = dear(g, s);
    (s.run as { hp: number }).hp = 3 * card.cost;
    expect([plays(g, s, card.uid), shown(g, s, card.uid).playable]).toEqual([[], false]);
  });
});
