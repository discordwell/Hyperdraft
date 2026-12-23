// A deck chosen from a collection: a game whose module keeps some of the cards a run owns out of every fight (core
// mechanic.ts `sitsOut`), and lets the player say which by its settings between fights. What a setting does is found by
// trying it: nothing is known of the module but which cards sit out before it and after.
//
// A kit file (kit.ts).

import type { ActionKey, CardUid, Game, GameState, RunState } from "@yard/core";
import * as core from "@yard/core";

/** A build from before a deck was chosen has none of these. */
const { mechSitsOut, settingOffers, hubAtOf } = core as Partial<Pick<typeof core, "mechSitsOut" | "settingOffers" | "hubAtOf">>;

/** The cards the run owns that sit out its next fight; none in a game that has no such cards. */
export const atHome = (game: Game, run: RunState): ReadonlySet<CardUid> => mechSitsOut?.(game, run) ?? new Set();

/** A setting that moves one card and no other: home, or into the deck. */
export type Move = { readonly card: CardUid; readonly to: "home" | "deck"; readonly key: ActionKey; readonly after: GameState };

/** The cards the player may move on this screen. */
export function movesHere(game: Game, state: GameState, only: (card: CardUid) => boolean = () => true): Move[] {
  const at = hubAtOf?.(state) ?? null;
  if (at === null || settingOffers === undefined) return [];
  const before = atHome(game, state.run);
  return settingOffers(game, state.run, at).flatMap(({ action }): Move[] => {
    const r = core.step(game, state, action, { events: false });
    if (!r.ok || r.state.screen.screen !== state.screen.screen) return [];
    const after = atHome(game, r.state.run);
    const moved = [...new Set([...before, ...after])].filter((c) => before.has(c) !== after.has(c));
    const [card] = moved;
    if (card === undefined || moved.length > 1 || !only(card)) return [];
    return [{ card, to: after.has(card) ? "home" : "deck", key: core.actionKey(action), after: r.state }];
  });
}

/**
 * `state` with just the cards of `home` at home, and the settings that bring it there one by one; null where the module
 * does not allow it. A deck at its least takes a card in before it lets one go, one at its most the other way round.
 */
export function withHome(game: Game, state: GameState, home: ReadonlySet<CardUid>): { readonly state: GameState; readonly keys: readonly ActionKey[] } | null {
  let now = state;
  const keys: ActionKey[] = [];
  for (;;) {
    const here = atHome(game, now.run);
    const wrong = new Set([...new Set([...here, ...home])].filter((c) => here.has(c) !== home.has(c)));
    if (wrong.size === 0) return { state: now, keys };
    // A module that sets another card right by itself could go round for ever.
    if (keys.length > 2 * Object.keys(now.run.deck).length) return null;
    const moves = movesHere(game, now, (c) => wrong.has(c));
    const move = moves.find((m) => m.to === "deck") ?? moves[0];
    if (move === undefined) return null;
    now = move.after;
    keys.push(move.key);
  }
}
