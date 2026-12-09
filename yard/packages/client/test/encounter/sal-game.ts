// A game of Big Sal's office from the v2-sal reference start, found by playing it, not pinned. Screen look 2 recorded
// its own game's keys (notes/screen-look-2-tools/keys-s.json); the retuning (rulings 16 to 29 and the regulars at
// hallway numbers, 2026-12-05) moved every turn of it. This player plays no card and ends each turn spending as much as
// it can (the first such spend in the legal order), so it reads the ledger while Sal stands and then spends with only
// his Defeat open: the moments the aim tag and the Floor's wild were wrong at. It takes every blow standing, so it
// starts with HP no hit reaches (what is drawn and what a kill does never read your HP). The same keys for the same
// rules; `turns` ends of turn at most.

import type { Game, GameState } from "@yard/core";
import { observe, parseSpendPayload, step } from "@yard/core";
import { referenceGame, referenceState } from "../../src/shared/hooks/reference.ts";

/** Every state of the game from its first turn, in order, until the case ends or the player falls. */
export function salSpendGame(turns = 8): { readonly game: Game; readonly states: readonly GameState[] } {
  const game = referenceGame("v2-sal");
  let state = structuredClone(referenceState("v2-sal"));
  state.run.hp = state.run.maxHp = 999;
  const states: GameState[] = [state];
  for (let i = 0; i < turns; i++) {
    const obs = observe(game, state);
    if (obs.screen.view !== "encounter") break;
    const ends = obs.legal.filter((l) => l.action.t === "endTurn");
    const most = Math.max(...ends.map((l) => (l.action.t === "endTurn" ? parseSpendPayload(l.action.payload)!.spend.length : 0)));
    const pick = ends.find((l) => l.action.t === "endTurn" && parseSpendPayload(l.action.payload)!.spend.length === most) ?? obs.legal[0]!;
    const r = step(game, state, pick.action, { events: false });
    if (!r.ok) throw new Error(`refused ${pick.key}`);
    state = r.state;
    states.push(state);
  }
  return { game, states };
}
