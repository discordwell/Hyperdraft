// The guided wine cellar (SPEC §11.1): the owner's own encounter, built from
// the executable example, so its draws and arrivals are the bible's. The
// script only suggests; at the first action that differs, the session drops
// every forced roll and the encounter plays on with ordinary rolls.

import type { Action, CardUid, EnemyUid, Example, ExampleAction, ExampleSetup, Game } from "@yard/core";
import { actionKey, buildExampleState } from "@yard/core";
import type { Guide } from "../../shared/session/session.ts";
import { Session } from "../../shared/session/session.ts";
import { NEW_CLIENT_PROFILE } from "../../shared/session/profile.ts";

/** An example's action as a core action: deck labels are uids 1..n in the listed order; enemy labels map to arrival order. */
export function exampleAction(setup: ExampleSetup, a: ExampleAction): Action {
  const card = (label: string): CardUid => {
    const i = setup.deck.findIndex((d) => d.label === label);
    if (i < 0) throw new Error(`unknown card label ${label}`);
    return (i + 1) as CardUid;
  };
  const enemy = (label: string): EnemyUid => {
    const n = setup.enemies[label];
    if (n === undefined) throw new Error(`unknown enemy label ${label}`);
    return n as EnemyUid;
  };
  switch (a.do) {
    case "play":
      return { t: "play", card: card(a.card), target: a.target === null ? null : enemy(a.target) };
    case "endTurn":
      return { t: "endTurn", spend: a.spend.map(card).sort((x, y) => x - y), optionalFirst: a.optionalFirst };
    case "scry":
      return { t: "scryPlace", at: a.at };
  }
}

/** The example's actions as keys, in order. */
export function scriptKeys(example: Example): string[] {
  return example.script.flatMap((s) => ("act" in s ? [actionKey(exampleAction(example.setup, s.act))] : []));
}

export function guideOf(example: Example): Guide {
  const keys = scriptKeys(example);
  return { keyAt: (i) => keys[i] ?? null };
}

/** A guided session: grants nothing, writes no save, does not count as a run. */
export function guidedSession(game: Game, example: Example): Session {
  return new Session(game, buildExampleState(game, example.setup), { mode: "guided", store: null, profile: NEW_CLIENT_PROFILE, guide: guideOf(example) });
}
