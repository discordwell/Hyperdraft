// The game's own words for the shell (packages/shell/src/game.ts `GameWords`) beside its terms (../wiki/terms.ts, which
// mark every rules sentence and are the one place a rule's word is explained): what each kind of card means on its kind
// tag, and the plate's word for Block, which is the Block term's own.

import { game } from "../content/index.ts";
import { trainTuning } from "../mechanics/train/tuning.ts";
import { terms } from "../wiki/terms.ts";
import type { InputKind } from "../../../packages/shell/src/app/input.ts";
import type { Step } from "./lesson.ts";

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

const TRAIN = trainTuning(game);

// ---- the lever ---------------------------------------------------------------------------------------------------------

/**
 * What End turn does, in the turn's own order (whistle.ts). Regression (early slice, verifier r3 finding 2): it said the
 * cars fire in order and then the foes act, so a Brace car's Block was looked for before a hit that came first.
 */
export const END_TURN_LINE = `The cards you laid couple${TRAIN.firesAtCoupling ? " and activate once" : ""}, then the foes act. Your whole train activates as your next turn starts, after the draw.`;

/** What a Highball does, in the same order. */
export const HIGHBALL_LINE = `The cards you laid couple${TRAIN.firesAtCoupling ? " and activate" : ""}, then your whole train makes one more pass before the foes act, and your Drag is gone.`;

/** What Wide open does, and what it costs him a turn later. Regression (a player's look, 2026-12-22): "activates twice, in it and in your next turn's" took three readings. */
export const WIDE_LINE = `Sets your whole train alight. Every carriage activates twice now and twice next turn, then burns up: it is destroyed and deals ${TRAIN.burnUp} damage to every foe.`;

/** Why it can't be pulled again: all there is to say of it then. */
export const ALIGHT_ALREADY = "Your whole train is alight already.";

/** The Cinders a pull throws. Regression (two players' looks, 2026-12-21): "It can throw Cinders", where the number is known. */
export const throwsLine = (cinders: number): string => ` It throws ${cinders === 0 ? "no Cinder" : cinders === 1 ? "1 Cinder" : `${cinders} Cinders`} onto your next draw.`;
export const highballLine = (cinders: number): string => `${HIGHBALL_LINE}${throwsLine(cinders)}`;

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
export const SKIP_LESSON = { word: "SKIP", tip: { title: "Skip the lesson", line: "It can be shown again from the rules." } } as const;
/** The line in the rules that has the lesson again. */
export const LESSON_AGAIN = { title: "Show the first steps again", says: "Six of them, in the fight itself." } as const;

/** Said the first time there are two foes to set the sight on. */
export const SIGHT_LESSON = { mouse: "Press a foe to aim your carriages at it.", touch: "Tap a foe to aim your carriages at it." } as const;
/** The way to move the sight, on a foe it can be moved to. */
export const AIM_HERE = { mouse: "Press it to aim your carriages at it.", touch: "Tap it to aim your carriages at it.", keys: "Press it to aim your carriages at it." } as const;
