// What the tests of who calls (callers, and the game's events) are played with: a morning with somebody in the chair, an answer
// given, and a fight with what the answer left you.

import type { ActNo, CardDef, CardUid, FlagId, Game, GameState, LeadId } from "@yard/core";
import { SCHEMA, buildExampleState, cardId, caseId, contentHash, initialRun, legalActions, observe, relicId, seed, step } from "@yard/core";
import { noir as pack } from "../src/index.ts";

export const list = pack.content.callers!.list;
/** Puts everybody down, for nothing. */
export const CLEAR = cardId("test_sweep");
const sweep = { cost: 0, keywords: [], effect: [{ op: "damage", amount: 900, times: 1, target: { sel: "allEnemies" } }] };
export const noir: Game = { ...pack, content: { ...pack.content, cards: { ...pack.content.cards, [CLEAR]: { id: CLEAR, name: "Sweep", rarity: "common", archetype: "neutral", type: "attack", symbols: ["key"], base: sweep, upgraded: sweep } as unknown as CardDef } } };

/** Mornings of an act with `who` in the chair, and one lead on the board. */
export const morningsOf = (actNo: ActNo, lead: LeadId) => (who: string, more: Partial<GameState["run"]> = {}): GameState => {
  const run = initialRun(noir, { seed: seed(4), difficulty: "regular", forced: {}, flags: [], deal: { places: { [actNo]: { callers: [who] } }, last: [] } } as never);
  Object.assign(run, { act: actNo, day: list.find((c) => c.id === who)!.on?.day ?? 3, hp: 40, gold: 300, relics: [], kit: [], leads: [{ lead, lastDay: 11, soured: false }], called: list.filter((c) => c.id !== who && c.on !== undefined).map((c) => ({ id: c.id, way: "", act: actNo, day: 1 })) }, more);
  return { schema: SCHEMA, contentHash: contentHash(noir.content), run, screen: { screen: "board" } };
};
/** The first card of the deck made CLEAR; its uid. */
export function firstClear(s: GameState): CardUid {
  const c = Object.values(s.run.deck)[0]!;
  s.run.deck[c.uid] = { ...c, card: CLEAR };
  return c.uid;
}
/** That answer given, that action taken: the one whose key ends so. */
export function act(s: GameState, key: string, game = noir): GameState {
  const a = legalActions(game, s).find((l) => l.key.endsWith(key));
  if (a === undefined) throw new Error(`${key} is not offered: ${legalActions(game, s).map((l) => l.key).join(" ")}`);
  const r = step(game, s, a.action);
  if (!r.ok) throw new Error(r.rejected.reason);
  return r.state;
}
export const fight = (id: string, relics: readonly string[], more: { flags?: readonly FlagId[]; gold?: number; act?: ActNo } = {}, game = noir): GameState =>
  buildExampleState(game, { case: caseId(id), difficulty: "regular", act: more.act ?? 3, hp: 900, gold: more.gold ?? 0, deck: Array.from({ length: 12 }, (_, i) => ({ label: `c${i}`, card: CLEAR, upgraded: false })), relics: relics.map((r) => relicId(r)), flags: more.flags ?? [], shuffles: [], picks: [], enemies: {} });
export const seen = (s: GameState) => {
  const o = observe(noir, s).screen;
  if (o.view !== "encounter") throw new Error(`on ${o.view}`);
  return o;
};
export const waves = (s: GameState) => (s.screen.screen === "encounter" ? s.screen.enc.waves.map((w) => w.due) : []);
/** What a relic of theirs says on the run's bar. */
export const says = (s: GameState, relic: string): string | undefined => observe(noir, s).run.relics.find((r) => r.relic === relic)?.text;

/** The fight played to its end: a card played, then as many as may go spent on the case. */
export function won(s: GameState, game = noir): GameState {
  let x = s;
  for (let i = 0; i < 400 && x.screen.screen === "encounter"; i++) {
    const may = legalActions(game, x);
    const ends = may.filter((l) => l.action.t === "endTurn").sort((a, b) => b.key.length - a.key.length);
    x = act(x, ((i % 2 === 0 ? may.find((l) => l.action.t === "play") : undefined) ?? ends[0] ?? may[0]!).key, game);
  }
  return x;
}

