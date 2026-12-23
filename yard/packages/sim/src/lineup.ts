// A deck chosen from a collection: a game whose module keeps some of the cards a run owns out of every fight (core
// mechanic.ts `sitsOut`), and lets the player say which by its settings between fights. A swap here is what those settings
// do, found by trying each one: nothing is known of the module but the cards that sit out before it and after.
//
// A kit file (kit.ts).

import type { Action, ActionKey, CardUid, Game, GameState, RunState } from "@yard/core";
import * as core from "@yard/core";

/** A build from before a deck was chosen has none of these. */
const { mechSitsOut, settingOffers, hubAtOf } = core as Partial<Pick<typeof core, "mechSitsOut" | "settingOffers" | "hubAtOf">>;

/** The cards the run owns that sit out its next fight; none in a game that has no such cards. */
export const atHome = (game: Game, run: RunState): ReadonlySet<CardUid> => mechSitsOut?.(game, run) ?? new Set();

/** One setting that moves one card and nothing else: home, or into the deck. */
export type Move = { readonly card: CardUid; readonly to: "home" | "deck"; readonly key: ActionKey; readonly after: GameState };

/** The cards the player may move on this screen, each as the module lists it. */
export function movesHere(game: Game, state: GameState): Move[] {
  const at = hubAtOf?.(state) ?? null;
  if (at === null || settingOffers === undefined) return [];
  const before = atHome(game, state.run);
  return settingOffers(game, state.run, at).flatMap(({ action }): Move[] => {
    const r = core.step(game, state, action as Action, { events: false });
    if (!r.ok || r.state.screen.screen !== state.screen.screen) return [];
    const after = atHome(game, r.state.run);
    const moved = [...new Set([...before, ...after])].filter((c) => before.has(c) !== after.has(c));
    const [card] = moved;
    if (card === undefined || moved.length > 1) return [];
    return [{ card, to: after.has(card) ? "home" : "deck", key: core.actionKey(action), after: r.state }];
  });
}

/** A card put into the deck and one sent home for it; null for neither side of it. */
export type Swap = { readonly in: CardUid | null; readonly out: CardUid | null };

/** `state` with the swap made, and the settings that make it, in order; null where the module does not allow it. */
export function swapped(game: Game, state: GameState, swap: Swap): { readonly state: GameState; readonly keys: readonly ActionKey[] } | null {
  const sides = [swap.in, swap.out].filter((c) => c !== null);
  // A deck at its least takes one in before it lets one go; one at its most, the other way round.
  for (const order of sides.length === 2 ? [sides, [...sides].reverse()] : [sides]) {
    let now = state;
    const keys: ActionKey[] = [];
    for (const card of order) {
      const move = movesHere(game, now).find((m) => m.card === card && m.to === (card === swap.in ? "deck" : "home"));
      if (move === undefined) break;
      now = move.after;
      keys.push(move.key);
    }
    if (keys.length === order.length) return { state: now, keys };
  }
  return null;
}
