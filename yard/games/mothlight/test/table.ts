// A fight laid out for a test: the hand in this order and what lies under it, what the run holds, and plays by their keys.

import type { ActNo, GameState } from "../../../packages/core/src/index.ts";
import { cardUid, caseId, createLog, encounterKey, legalAction, newRun, observe, relicId, rngKeys, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import { cardKey } from "../content/cards.ts";
import { game } from "../content/index.ts";

type Setup = { readonly room?: string; readonly relics?: readonly string[]; readonly lit?: number; readonly hp?: number; readonly foes?: readonly number[] };

/** Four Cocoons, which most hands here are filled with. */
export const FILL = ["fold", "fold", "fold", "fold"];
/** A Hard fight. A card's key with a plus is its upgraded side. The first five are the hand; card n answers to `play:n`. */
export function fight(cards: readonly string[], set: Setup = {}): GameState {
  const id = caseId("moth_" + (set.room ?? "1_beacon"));
  const state = newRun(game, {
    seed: seed(1), difficulty: "hard", relics: (set.relics ?? []).map((r) => relicId("moth_" + r)),
    deck: cards.map((k) => ({ card: cardKey(k.replace("+", "")), upgraded: k.endsWith("+") })),
    forced: { [rngKeys.shuffle(encounterKey(id, null), 1)]: { forced: "order", uids: cards.map((_, i) => cardUid(i + 1)) } },
  });
  state.run.act = Number((set.room ?? "1")[0]) as ActNo;
  Object.assign(state.run, { hp: set.hp ?? 500, maxHp: set.hp ?? 500 });
  if (set.lit !== undefined) wick(state, { lit: set.lit, last: "lit" });
  begin(state, set.room ?? "1_beacon", set.foes ?? [400, 400, 400]);
  return state;
}
/** Another fight begins, wherever the run stands; `foes` is their health. */
export function begin(state: GameState, room: string, foes: readonly number[] = []): GameState {
  startEncounter({ game, state, log: createLog(false) }, { caseId: caseId("moth_" + room), soured: false, street: null });
  if (state.screen.screen !== "encounter") throw new Error(room);
  state.screen.enc.enemies.forEach((e, i) => { if (foes[i] !== undefined) Object.assign(e, { hp: foes[i], maxHp: foes[i] }); });
  return state;
}

/** What these keys do, one after another. */
export function play(state: GameState, ...keys: string[]): GameState {
  for (const key of keys) {
    const entry = legalAction(game, state, key);
    if (!entry) throw new Error(`No ${key} among ${observe(game, state).legal.map((l) => l.key).join(", ")}`);
    const result = step(game, state, entry.action);
    if (!result.ok) throw new Error(result.rejected.reason);
    state = result.state;
  }
  return state;
}
/** The keys of all that can be done. */
export const legal = (state: GameState): string[] => observe(game, state).legal.map((l) => l.key);

/** The fight as the page sees it. */
export function page(state: GameState) {
  const s = observe(game, state).screen;
  if (s.view !== "encounter") throw new Error(s.view);
  return s;
}
/** What a sign beside a foe says, by the sign's id. */
export const sign = (state: GameState, id: string, uid = 1): { readonly n: number | null; readonly says: string } | undefined =>
  (page(state).mech as unknown as { foes: { foes: Record<number, readonly { id: string; n: number | null; says: string }[]> } }).foes.foes[uid]?.find((m) => m.id === id);
/** A fight laid out with this much energy in hand. */
export function withEnergy(state: GameState, energy: number): GameState {
  enc(state).player.energy = energy;
  return state;
}
/** The run's lantern, set to this. */
export function wick(state: GameState, set: { readonly lit?: number; readonly last?: "lit" | "out"; readonly road?: unknown }): GameState {
  state.run.mech = { ...state.run.mech, wick: { ...(state.run.mech!["wick"] as object), ...set } as never };
  return state;
}
/** No foe moves this turn. */
export function quiet(state: GameState): GameState {
  for (const e of enc(state).enemies) if (e.intent) e.intent = { ...e.intent, hesitate: true };
  return state;
}
/** The health each foe has lost. */
export const lost = (state: GameState): number[] => page(state).enemies.map((e) => e.maxHp - e.hp);
/** Your Flame. */
export const flame = (state: GameState): number => page(state).statuses["grit"] ?? 0;
/** The fight's own state, to lay out what no short play would. */
export function enc(state: GameState) {
  if (state.screen.screen !== "encounter") throw new Error(state.screen.screen);
  return state.screen.enc;
}
