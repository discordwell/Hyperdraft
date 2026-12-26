// The defining module's `aimable` is told the card being aimed (LN2066; the architect's item 5 of T4's core-asks unit:
// pelagic's Grab and Long Jet aim at a kin alone, never the hunter). The plays legalActions lists, and a play step takes,
// follow the module's answer for that card; every other card aims as before.

import { describe, expect, it } from "vitest";
import type { CardUid, EncounterView, EnemyUid, Game, GameState, Mechanic } from "../../src/index.ts";
import { legalActions, loseHp, observe, step } from "../../src/index.ts";
import { game as stubMap } from "../../../../games/stub-map/content/index.ts";
import { changed, first, press, withModule } from "../play.ts";

/** The game whose defining module keeps one card from aiming at one enemy, and records what it was asked. */
function refusing(card: CardUid, enemy: EnemyUid, asked: [EnemyUid, CardUid][]): Game {
  const m = stubMap.rules.mechanics;
  const defining: Mechanic = { ...m.defining, aimable: (_es, _s, e, c) => (asked.push([e, c]), !(c === card && e === enemy)) };
  return { ...stubMap, rules: { ...stubMap.rules, mechanics: { ...m, defining } } };
}

const aimed = (g: Game, s: GameState) => legalActions(g, s).flatMap((l) => (l.action.t === "play" && l.action.target !== null ? [[l.action.card, l.action.target] as const] : []));

describe("a module's aim told the card", () => {
  const s = first(stubMap, (x) => x.screen.screen === "encounter");
  const plays = aimed(stubMap, s);
  const [card, enemy] = plays[0]!;

  it("keeps that card from that enemy alone, in the legal plays and at the step", () => {
    const asked: [EnemyUid, CardUid][] = [];
    const g = refusing(card, enemy, asked);
    expect(aimed(g, s)).toEqual(plays.filter(([c, e]) => !(c === card && e === enemy)));
    expect(plays.some(([c, e]) => c !== card && e === enemy)).toBe(true);
    expect(asked).toContainEqual([enemy, card]);
    expect(step(g, s, { t: "play", card, target: enemy }).ok).toBe(false);
  });

  // As asked, 2026-12-24 (beast's Switcheroo with nobody in the cage).
  it("plays an aimed card at nobody where the module says so, once and at no enemy, and every other as before", () => {
    const m = stubMap.rules.mechanics;
    const defining: Mechanic = { ...m.defining, aimable: (_es, _s, _e, c) => c !== card, atNobody: (_es, _s, c) => c === card };
    const g: Game = { ...stubMap, rules: { ...stubMap.rules, mechanics: { ...m, defining } } };
    expect(legalActions(g, s).flatMap((l) => (l.action.t === "play" && l.action.card === card ? [l.action.target] : []))).toEqual([null]);
    expect(aimed(g, s)).toEqual(plays.filter(([c]) => c !== card));
    expect([step(g, s, { t: "play", card, target: null }).ok, step(g, s, { t: "play", card, target: enemy }).ok, step(stubMap, s, { t: "play", card, target: null }).ok]).toEqual([true, false, false]);
  });
});

// A cost past the energy there is, paid for with health (Only Skating, The Last Train).
it("a card her module lets her pay for with health costs what the page says, and is refused where it would be her last", () => {
  const g = withModule(stubMap, { shortOf: { health: (_es, _s, short) => 3 * short, pay: (es, _s, health) => loseHp(es, { unit: "player" }, health) } });
  const energy = (s: GameState) => (s.screen.screen === "encounter" ? s.screen.enc.player : { energy: NaN });
  const spent = changed(first(stubMap, (x) => x.screen.screen === "encounter"), (x) => void (energy(x).energy = 0));
  const inHand = (x: Game, s: GameState) => (observe(x, s).screen as EncounterView).hand, card = inHand(g, spent).find((c) => (c.cost ?? 0) > 0)!, owes = 3 * card.cost!;
  const after = press(g, spent, `play:${card.uid}`).s, last = changed(spent, (x) => void (x.run.hp = owes));
  expect([card.playable, card.health, spent.run.hp - after.run.hp, energy(after).energy]).toEqual([true, owes, owes, 0]);
  expect([[stubMap, spent] as const, [g, last] as const].map(([x, s]) => inHand(x, s).find((c) => c.uid === card.uid)!.playable)).toEqual([false, false]);
});
