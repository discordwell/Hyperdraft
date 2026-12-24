// The game's own words for the shell (packages/shell/src/game.ts `GameWords`) beside its terms (../wiki/terms.ts, which
// mark every rules sentence and are the one place a rule's word is explained): what each kind of card means on its kind
// tag, and the plate's word for Block, which is the Block term's own.

import { game } from "../content/index.ts";
import { trainTuning } from "../mechanics/train/tuning.ts";
import { terms } from "../wiki/terms.ts";
import type { InputKind } from "../../../packages/shell/src/app/input.ts";
import type { Miss, Step } from "./lesson.ts";

/** What each kind of card means, by the kind's word as a face shows it: its kind tag's tooltip. */
export const KINDS: Readonly<Record<string, string>> = {
  attack: "Play it at a foe, or lay it on a carriage to activate each pass.",
  skill: "Play it for what it does, or lay it on a carriage to activate each pass.",
  junk: "It can't be played. It takes a place in your hand.",
};

/** A term of the wiki's, by its id. */
function term(id: string): { readonly name: string; readonly short: string } {
  const t = terms.terms.find((x) => x.id === id);
  if (t === undefined) throw new Error(`client/words.tsx: the wiki has no term ${id}`);
  return t;
}

/** The plate's shield: the wiki's word for Block, and what it does. */
export const BLOCK_WORDS: { readonly word: string; readonly line: string } = { word: term("block").name, line: term("block").short };

/** The Heat count's line over the train: the wiki's own. */
export const HEAT_LINE: string = term("heat").short;
/** The ash pan's: the owner's own words (wiki/terms.ts). */
export const PAN_LINE: string = term("ash-pan").short;

const TRAIN = trainTuning(game);

// ---- the lever ---------------------------------------------------------------------------------------------------------

/**
 * What End turn does, in the turn's own order (whistle.ts). Regression (early slice, verifier r3 finding 2): it said the
 * cars fire in order and then the foes act, so a Brace car's Block was looked for before a hit that came first.
 */
export const END_TURN_LINE = `The cards you laid couple${TRAIN.firesAtCoupling ? " and activate once" : ""}, then the foes act. Your whole train activates as your next turn starts, after the draw.`;

/**
 * What a Highball does, in the same order: `passes`, the passes it makes. Regression (a player's run, 2026-12-23): it said
 * one more pass with Till the Cows Come Home coupled, which makes it two.
 */
export const highballLine = (passes: number): string => `The cards you laid couple${TRAIN.firesAtCoupling ? " and activate" : ""}, then your whole train makes ${passes === 1 ? "one more pass" : `${passes} more passes`} before the foes act, and your Drag is gone.`;

export const often = (n: number): string => (n === 2 ? "twice" : `${n} times`);

/** What Wide open does, and what it costs him later (shape.tsx `FightObs.makes`). Regression (a player's look, 2026-12-22): "activates twice, in it and in your next turn's" took three readings. */
export const wideLine = (m: { readonly passes: number; readonly alight: number; readonly turns: number }): string =>
  `Sets your whole train alight. Every carriage activates ${often(m.passes * m.alight)} now and ${often(m.alight)} ${m.turns === 1 ? "next turn" : `on each of your next ${m.turns} turns`}, then burns up: it is destroyed and deals ${TRAIN.burnUp} damage to every foe.`;

/** Why it can't be pulled again: all there is to say of it then. */
export const ALIGHT_ALREADY = "Your whole train is alight already.";

/** Said of a card in the hand whose Play side is all for carriages, while none has a card on it. */
export const IDLE_LINE = "No carriage is coupled yet, so played now it does nothing.";

/** The Cinders a pull drops. Regression (two players' looks, 2026-12-21): "It can throw Cinders", where the number is known. */
// 2026-12-23: "It drops 2 Cinders into your ash pan." is the owner's own sentence.
export const throwsLine = (cinders: number): string => ` It drops ${cinders === 0 ? "no Cinder" : cinders === 1 ? "1 Cinder" : `${cinders} Cinders`} into your ash pan.`;

/** On the carriage a foe will climb onto in place of one the turn fells (claimed.tsx). */
// 2026-12-24, as asked: this sentence, on the carriage he will take.
export const climbsHere = (who: string, he: "he" | "it"): string => `If ${who} falls this turn ${he} climbs on here. This carriage does nothing while ${he} stands on it.`;

/** The arm's grip, pointed at: the two ways to pull it. */
export const LEVER_GRIP = { mouse: "Pull it to a notch and let go, or press the notch itself.", touch: "Pull it to a notch and let go, or tap the notch itself.", keys: "Press a notch to end the turn there." } as const;

/** What Runaway Boiler does as the turn ends there. */
export const burnsLine = (n: number): string => (n === 0 ? "" : ` Your boiler burns you for ${n}.`);

/** The two notches past End turn, in a few words beside the lever, on a device that has had the first fight's lesson. */
export const LEVER_REMINDER = ["Further: one more pass.", "All the way: alight."] as const;

// ---- the first fight's lesson --------------------------------------------------------------------------------------------

/** What each step of the lesson says beside its thing: one thing, in ten words at most. `rides`: a carriage activates as the turn ends. */
export function lessonLine(step: Step, kind: InputKind, now: { readonly highball: number; readonly rides: boolean }): string {
  const drag = kind === "touch" ? "Slide" : "Drag";
  switch (step) {
    case "foe":
      return `${drag} a card onto a foe.`;
    case "lay":
      return `${drag} a card onto a carriage. It works every turn.`;
    case "end":
      return now.rides ? "Pull to END TURN: your train activates, then they hit." : "Pull to END TURN, then they hit.";
    case "after":
      return "The health Daisy will have when this turn ends.";
    case "highball":
      return `HIGHBALL: your train activates once more, for ${now.highball === 0 ? "no" : now.highball} energy.`;
    case "wide":
      return "WIDE OPEN: twice now, twice next turn, then burns up.";
  }
}
/** What the turn just ended was ended without, beside AGAIN. */
export const MISSED: Readonly<Record<Miss, string>> = { lay: "Nothing on the train: nothing activated.", foe: "Energy left over: no card played on a foe." };
export const TURN_AGAIN = { word: "AGAIN", tip: { title: "Play that turn again", line: "The same hand, the same foes." } } as const;
export const SKIP_LESSON = { word: "SKIP", tip: { title: "Skip the lesson", line: "It can be shown again from the rules." } } as const;
/** The line in the rules that has the lesson again. */
export const LESSON_AGAIN = { title: "Show the first steps again", says: "Six of them, in the fight itself." } as const;

/** Said the first time there are two foes to set the sight on. */
export const SIGHT_LESSON = { mouse: "Press a foe to aim your carriages at it.", touch: "Tap a foe to aim your carriages at it." } as const;
/** The way to move the sight, on a foe it can be moved to. */
export const AIM_HERE = { mouse: "Press it to aim your carriages at it.", touch: "Tap it to aim your carriages at it.", keys: "Press it to aim your carriages at it." } as const;
/** What the sight says on the foe it is on; the rule whole is the wiki's (mechanics/train/words.ts `train.aim`). */
export const SIGHT_LINE = { mouse: "Press another foe to move the sight there, for nothing.", touch: "Tap another foe to move the sight there, for nothing." } as const;
