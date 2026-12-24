// The game's own words for the shell (packages/shell/src/game.ts `GameWords`) beside its terms (../wiki/terms.ts, which
// mark every rules sentence and are the one place a rule's word is explained): what each kind of card means on its kind
// tag, and the plate's word for Block, which is the Block term's own.

import { game } from "../content/index.ts";
import { trainTuning } from "../mechanics/train/tuning.ts";
import { terms } from "../wiki/terms.ts";
import type { InputKind } from "../../../packages/shell/src/app/input.ts";
import type { Miss, Step } from "./lesson.ts";
import type { PaidByEnergy } from "./shape.tsx";

/** What each kind of card means, by the kind's word as a face shows it: its kind tag's tooltip. */
export const KINDS: Readonly<Record<string, string>> = {
  attack: "Play it at a foe, or couple it to activate every turn.",
  skill: "Play it for what it does, or couple it to activate every turn.",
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
/** Said under it while it hangs aslant. Regression (a stranger's look, 2026-12-24): it tipped, and its explanation was the level pan's. */
export const PAN_TIPS = "It tips now: your next hand needs a shuffle.";

const TRAIN = trainTuning(game);

// ---- the lever ---------------------------------------------------------------------------------------------------------

/**
 * What End turn does, in the turn's own order (whistle.ts). Regression (early slice, verifier r3 finding 2): it said the
 * cars fire in order and then the foes act, so a Brace car's Block was looked for before a hit that came first.
 */
export const END_TURN_LINE = "Cards you coupled this turn activate, then the foes act, then your whole train activates.";

/**
 * What a Highball does, in the same order: `passes`, the passes it makes, and the `drag` it clears, told while there is some. Regression (a player's run, 2026-12-23): it said
 * one more pass with Till the Cows Come Home coupled, which makes it two.
 */
export const highballLine = (passes: number, drag: number): string => `Your whole train activates ${passes === 1 ? "once" : often(passes)} more, before the foes act${drag > 0 ? ", and your Drag is gone" : ""}.`;

export const often = (n: number): string => (n === 2 ? "twice" : `${n} times`);

/** What Wide open does, and what it costs him later (shape.tsx `FightObs.makes`). Regression (a player's look, 2026-12-22): "activates twice, in it and in your next turn's" took three readings. */
export const wideLine = (m: { readonly passes: number; readonly alight: number; readonly turns: number }): string =>
  `Every carriage activates ${often(m.passes * m.alight)} now and ${often(m.alight)} ${m.turns === 1 ? "next turn" : `on each of your next ${m.turns} turns`}. Then it burns up for ${TRAIN.burnUp} damage to every foe, and its card comes back to your hand.`;

/** Why it can't be pulled again: all there is to say of it then. */
export const ALIGHT_ALREADY = "Your whole train is alight already.";

/** Said of a card in the hand whose Play side is all for carriages, while none has a card on it. */
export const IDLE_LINE = "No carriage is coupled yet, so played now it does nothing.";

/** The Cinders a pull drops. Regression (two players' looks, 2026-12-21): "It can throw Cinders", where the number is known. */
// 2026-12-23: "It drops 2 Cinders into your ash pan." is the owner's own sentence.
export const throwsLine = (cinders: number): string => `\nIt drops ${cinders === 0 ? "no Cinder" : cinders === 1 ? "1 Cinder" : `${cinders} Cinders`} into your ash pan.`;

/** On the carriage a foe will climb onto in place of one the turn fells (claimed.tsx). */
// 2026-12-24, as asked: this sentence, on the carriage he will take.
export const climbsHere = (who: string, he: "he" | "it"): string => `If ${who} falls this turn ${he} climbs on here. This carriage does nothing while ${he} stands on it.`;

/** The arm's grip, pointed at: the two ways to pull it. */
export const LEVER_GRIP = { mouse: "Pull it to a notch and let go, or press the notch itself.", touch: "Pull it to a notch and let go, or tap the notch itself.", keys: "Press a notch to end the turn there." } as const;

/** What Runaway Boiler does as the turn ends there. */
export const burnsLine = (n: number): string => (n === 0 ? "" : `\nYour boiler burns you for ${n}.`);

const GIVEN: Readonly<Record<string, (n: string) => string>> = { hit: (n) => `${n} damage`, guard: (n) => `${n} Block`, draw: (n) => (n === "1" ? "1 card next turn" : `${n} cards next turn`), energy: (n) => `${n} energy next turn`, heat: (n) => `${n} Heat` };
const listed = (xs: readonly string[]): string => xs.join(" and ");

/**
 * The signs a pull's notch has for what it adds, in words, and where it takes some away for the energy it spends, what that
 * energy was for (`paid`). Regression (a player's look, 2026-12-24): "Adds \u22122 damage" by a Coal Scuttle read as a mistake.
 */
export function givesLine(gives: readonly { readonly glyph: string; readonly n: number; readonly sure: boolean }[], paid: readonly PaidByEnergy[] = []): string {
  const names = [...new Set(paid.filter((p) => gives.some((g) => g.glyph === p.glyph && g.sure && g.n < 0)).map((p) => p.name))];
  const why = names.length === 0 ? "" : `: ${listed(names)} ${names.length === 1 ? "does" : "do"} less with less energy left`;
  return `Adds ${listed(gives.map((g) => GIVEN[g.glyph]!(g.n === 0 && g.sure ? "no" : `${g.sure ? "" : "at least "}${g.n < 0 ? `\u2212${-g.n}` : g.n}`)))}${why}.`;
}

/** The signs on a notch for who falls by it, in words, and that the fight is won with them (`wins`). */
export const fellsLine = (fells: readonly string[], wins = false): string =>
  ([["falls", "before it acts", "before they act"], ["then-falls", "after it acts", "after they act"], ["then", "and fights on", "and fight on"]] as const)
    .flatMap(([glyph, one, all]) => {
      const n = fells.filter((x) => x === glyph).length;
      return n === 0 ? [] : [n === 1 ? ` A foe falls ${one}.` : ` ${n} foes fall ${all}.`];
    })
    .join("") + (wins ? " That wins the fight." : "");

// ---- the tutorial's lesson --------------------------------------------------------------------------------------------

/** What each step of the lesson says beside its thing: one thing, in ten words at most. `rides`: a card was laid this turn, whose carriage activates as it ends; the ones that stood activate after the foes. */
export function lessonLine(step: Step, kind: InputKind, rides: boolean): string {
  const drag = kind === "touch" ? "Slide" : "Drag";
  switch (step) {
    case "foe":
      return `${drag} a card onto a foe.`;
    case "lay":
      return `${drag} a card onto a carriage. It works every turn.`;
    case "end":
      return rides ? "Pull to END TURN: new carriages activate, then foes hit." : "Pull to END TURN, then foes hit.";
    case "after":
      return "The health Daisy will have when this turn ends.";
    case "highball":
      // Its price stands on the notch.
      return "HIGHBALL: your train activates once more.";
    case "wide":
      return "WIDE OPEN: twice now, twice next turn, then burns up.";
  }
}
/** What the turn just ended was ended without, beside AGAIN. */
export const MISSED: Readonly<Record<Miss, string>> = { lay: "Nothing on the train: nothing activated.", foe: "Energy left over: no card played on a foe." };
export const TURN_AGAIN = { word: "AGAIN", tip: { title: "Play that turn again", line: "The same hand, the same foes." } } as const;
export const SKIP_LESSON = { word: "SKIP", tip: { title: "Skip the tutorial", line: "It stays on the title, to play any time." } } as const;
/** The way out of the tutorial's fight, over the page at every moment. */
export const LEAVE_TUTORIAL = { word: "BACK", tip: { title: "Back", line: "Leave the tutorial. It stays on the title, to play any time." } } as const;

/** Said the first time there are two foes to set the sight on. */
export const SIGHT_LESSON = { mouse: "Press a foe to aim your carriages at it.", touch: "Tap a foe to aim your carriages at it." } as const;
/** The way to move the sight, on a foe it can be moved to. */
export const AIM_HERE = { mouse: "Press it to aim your carriages at it.", touch: "Tap it to aim your carriages at it.", keys: "Press it to aim your carriages at it." } as const;
/** What the sight says on the foe it is on; the rule whole is the wiki's (mechanics/train/words.ts `train.aim`). */
export const SIGHT_LINE = { mouse: "Press another foe to move the sight there, for nothing.", touch: "Tap another foe to move the sight there, for nothing." } as const;
