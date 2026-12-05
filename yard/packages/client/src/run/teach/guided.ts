// The guided wine cellar (SPEC §11.1): the owner's own encounter, built from
// the executable example, so its draws and arrivals are the bible's. The
// script only suggests; at the first action that differs, the session drops
// every forced roll and the encounter plays on with ordinary rolls.

import type { Action, CardUid, Check, EnemyUid, Example, ExampleAction, ExampleSetup, Game, Observation } from "@yard/core";
import { actionKey, buildExampleState } from "@yard/core";
import type { Guide } from "../../shared/session/session.ts";
import { Session } from "../../shared/session/session.ts";
import { NEW_CLIENT_PROFILE } from "../../shared/session/profile.ts";
// The wiki's own caption writer (SPEC §11.1: "the checks caption"), read by path as fixtures.ts reads the wiki's
// examples until request K9 exports them.
import { checkSentence } from "../../../../wiki/src/examples.ts";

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

// ---------------------------------------------------------------------------
// What the guided panel says (SPEC §11.1's beats). Regression (2026-12-03, VERIFY-client defect 2): the panel
// printed the protocol's action name with card uids ("Next: play Jab #1 -> Sewer Rat 1"), beat 1 had no words, and
// no check became a caption.

/** The beat each of the wine cellar's ten actions belongs to; an end of turn that spends is two beats, staging then ending. */
const BEAT_OF_ACTION: readonly (readonly number[])[] = [[2], [3], [4, 5], [6], [7], [8], [8], [8], [9], [10]];

/** SPEC §11.1's "The screen points at" column, in words a player reads. Instructions for the script, never strategy. */
const BEAT_LOOK: Readonly<Record<number, string>> = {
  // 2026-12-05 (screen fix 3): beats 1, 4 and 5 said what the screen no longer draws ("Incoming", the clip, rats from
  // the right); they now name what it draws: the band's steps, the slots and their rings, the heart tag, the drain.
  1: "The case band is the case. Its steps fill left to right, and the lit one takes symbols now.",
  2: "Select the card and press AIM, then press the rat's plate. Or drag the card onto the rat.",
  3: "Rough Up costs 2. Watch the energy disc reach 0.",
  4: "A card you do not play can be spent: press its band, or drag it to a slot. A ring with a dot in it shows where each symbol will go.",
  5: "The heart by your bar is what you lose if you end now. Ending the turn puts the spend on the case; the rats bite, and the drain sends one more.",
  6: "Case File draws 2 cards. Your draw pile is empty, so your discard pile is shuffled into a new one first. A drawn card that shares a symbol with the card to its left makes both Paired.",
  7: "A Drink gives energy and raises Drunk.",
  8: "Duck gives Block, which takes a hit first. Shaken makes an enemy's hit smaller; watch its intent change.",
  9: "One spend can fill two steps: what one step cannot take moves on to the next.",
  10: "When the last step fills, the case closes at once. Nothing acts after it.",
};

export type GuideText = {
  /** Which of the ten beats this is. */
  readonly beat: number;
  /** What to do next, in plain words. */
  readonly next: string;
  readonly look: string;
  /** The checks after the last action, as the wiki words them. */
  readonly caption: readonly string[];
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
      const todo = a.spend.filter((u) => !staged.includes(u));
      if (a.spend.length === 0) return "End the turn.";
      if (todo.length > 0) return `Spend ${list(todo.map(card))}, then end the turn.`;
      return "Now end the turn.";
    }
    case "scryPlace":
      return a.at === "discard" ? "Discard the revealed card." : "Place the revealed card in your window.";
    default:
      return "";
  }
}

/** The check block right after the script's `n`th action (0-based), or the opening block for n = -1. */
function checksAfter(example: Example, n: number): readonly Check[] {
  let seen = -1;
  for (const st of example.script) {
    if ("act" in st) {
      seen++;
      if (seen > n) return [];
      continue;
    }
    if (seen === n) return "expect" in st ? st.expect : st.afterEnemyTurn;
  }
  return [];
}

/**
 * The panel's words after `taken` of the script's actions: the beat, what to look at, and the captions
 * of the checks the last action was checked against, with the example's card and enemy labels read as
 * the screen names them.
 */
export function guideText(game: Game, example: Example, taken: number, staged: boolean, enemyName: (uid: number) => string): Omit<GuideText, "next"> {
  const beats = BEAT_OF_ACTION[taken] ?? [10];
  const beat = taken === 0 && !staged ? 1 : staged ? beats[beats.length - 1]! : beats[0]!;
  const deck = new Map(example.setup.deck.map((d) => [d.label, d] as const));
  const cardName = (label: string): string => {
    const d = deck.get(label);
    const def = d === undefined ? undefined : game.content.cards[d.card];
    return def === undefined ? label : `${def.name}${d!.upgraded ? "+" : ""}`;
  };
  const enemies = example.setup.enemies;
  const named = (sentence: string): string => sentence.replace(/\b([A-Z][A-Za-z]*\d+)\b/g, (m) => (enemies[m] === undefined ? m : enemyName(enemies[m]!)));
  const caption = taken === 0 ? [] : checksAfter(example, taken - 1).map((c) => named(checkSentence(game, cardName, example.setup.case, c)));
  const look = beat === 1 ? `${BEAT_LOOK[1]} ${BEAT_LOOK[2]}` : (BEAT_LOOK[beat] ?? "");
  return { beat, look, caption };
}
