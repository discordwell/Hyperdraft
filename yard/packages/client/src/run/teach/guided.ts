// The guided wine cellar (SPEC §11.1): the owner's own encounter, built from
// the executable example, so its draws and arrivals are the bible's. The
// script only suggests; at the first action that differs, the session drops
// every forced roll and the encounter plays on with ordinary rolls.

import type { Action, CardUid, EnemyUid, Example, ExampleAction, ExampleSetup, Game, Observation } from "@yard/core";
import { actionKey, buildExampleState, examplePayload, parseSpendPayload } from "@yard/core";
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
      return { t: "endTurn", payload: examplePayload(a, card) };
    case "scry":
      return { t: "scryPlace", window: a.keep.map(card) };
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

// ---------------------------------------------------------------------------
// What the guided panel says (SPEC §11.1's beats). Regression (2026-12-03, VERIFY-client defect 2): the panel
// printed the protocol's action name with card uids ("Next: play Jab #1 -> Sewer Rat 1"), beat 1 had no words, and
// no check became a caption.

/** The beat each of the wine cellar's ten actions belongs to; an end of turn that spends is two beats, staging then ending. */
const BEAT_OF_ACTION: readonly (readonly number[])[] = [[2], [3], [4, 5], [6], [7], [8], [8], [8], [9], [10]];

/**
 * SPEC §11.1's "The screen points at" column, cut to what a player cannot read off the screen (screen R4, 2026-12-05):
 * how to do a thing (drag, spend), and what a part means where its look does not say it (symbols fill the lit step,
 * the heart, Block, Paired). What happened (the energy left, who stands where) is on the screen, so the panel no longer
 * captions the example's checks. Instructions for the script, never strategy.
 */
const BEAT_LOOK: Readonly<Record<number, string>> = {
  1: "Fill the steps to close the case.",
  2: "Drag the card onto the rat, or press the card and then the rat.",
  3: "A card costs the energy shown in its corner.",
  4: "Drag a card you won't play into a slot to spend it.",
  5: "The heart shows the HP you'll lose if you end your turn now.",
  6: "An empty draw pile is refilled from your discards. Cards side by side that share a symbol are Paired.",
  7: "A Drink card gives you energy now and makes you more Drunk.",
  8: "Block takes a hit before your HP does. Shaken makes an enemy's hits smaller.",
  9: "Symbols one step can't take go on to the next step.",
  10: "Filling the last step closes the case at once.",
};

export type GuideText = {
  /** Which of the ten beats this is. */
  readonly beat: number;
  /** What to do next, in plain words. */
  readonly next: string;
  readonly look: string;
};

const list = (xs: readonly string[]): string => (xs.length <= 1 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`);

/** The next action in words: "Play Jab on Sewer Rat 1." or "Spend Shot of Rye and Snoop, then end the turn." */
export function nextInWords(obs: Observation, a: Action, staged: readonly number[], enemyName: (uid: number) => string): string {
  const card = (uid: number) => {
    const c = obs.run.deck.find((d) => d.uid === uid);
    return c === undefined ? "the card" : `${c.name}${c.upgraded ? "+" : ""}`;
  };
  switch (a.t) {
    case "play":
      return a.target === null ? `Play ${card(a.card)}.` : `Play ${card(a.card)} on ${enemyName(a.target)}.`;
    case "endTurn": {
      const spend = parseSpendPayload(a.payload)!.spend;
      const todo = spend.filter((u) => !staged.includes(u));
      if (spend.length === 0) return "End your turn.";
      if (todo.length > 0) return `Spend ${list(todo.map(card))}, then end your turn.`;
      return "Now end your turn.";
    }
    case "scryPlace":
      return "Drag these cards into the order you want to draw them.";
    default:
      return "";
  }
}

/** The panel's words after `taken` of the script's actions: the beat, and what the screen cannot show of it. */
export function guideText(taken: number, staged: boolean): Omit<GuideText, "next"> {
  const beats = BEAT_OF_ACTION[taken] ?? [10];
  const beat = taken === 0 && !staged ? 1 : staged ? beats[beats.length - 1]! : beats[0]!;
  const look = beat === 1 ? `${BEAT_LOOK[1]} ${BEAT_LOOK[2]}` : (BEAT_LOOK[beat] ?? "");
  return { beat, look };
}
