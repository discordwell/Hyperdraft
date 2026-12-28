// The game's own words for the shell (packages/shell/src/game.ts `GameWords`) beside its terms (../wiki/terms.ts, which
// mark every rules sentence and are the one place a rule's word is explained): what each kind of card means on its kind
// tag, and the plate's word for Block, which is the Block term's own.

import { game } from "../content/index.ts";
import { trainTuning } from "../mechanics/train/tuning.ts";
import { terms } from "../wiki/terms.ts";
import type { InputKind } from "../../../packages/shell/src/app/input.ts";
import type { Miss, Step } from "./lesson.ts";
import type { Fell } from "./table.tsx";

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

const TRAIN = trainTuning(game);

// ---- the lever ---------------------------------------------------------------------------------------------------------

/**
 * What End turn does, in the turn's own order (whistle.ts). Regression (early slice, verifier r3 finding 2): it said the
 * cars fire in order and then the foes act, so a Brace car's Block was looked for before a hit that came first.
 */
export const END_TURN_LINE = "Cards you coupled this turn activate, then the foes act, then your whole train activates.";

/**
 * The same with `burning` of the `standing` carriages alight for the last turn. Regression (a player by hand on a phone, 2026-12-27): it said that
 * the whole train activates where all of it had burnt up by then, and the lever's 9 damage beside a Highball's 90 had no reason.
 */
export const endTurnLine = (burning: number, standing: number): string =>
  burning === 0
    ? END_TURN_LINE
    : burning >= standing
      ? "Your whole train burns up, then the foes act."
      : `Cards you coupled this turn activate, ${burning === 1 ? "1 carriage burns up" : `${burning} carriages burn up`}, then the foes act, then the rest of your train activates.`;

/**
 * And the cards that couple of themselves as the next turn starts, by name. Regression (a player by hand, 28 December):
 * 188 damage and all of the Heat were foretold with no card on the train that does either; the Salvage Hook was to couple one.
 */
export const joinsLine = (joins: readonly { readonly name: string; readonly flatcar: number }[]): string =>
  joins.map((j, i) => `${i === 0 ? " As your next turn starts, " : " Then "}${j.name} couples on carriage ${j.flatcar}.`).join("");

/**
 * What a Highball does, in the same order: `passes`, the passes it makes, and the `drag` it clears, told while there is some. Regression (a player's run, 2026-12-23): it said
 * one more pass with Till the Cows Come Home coupled, which makes it two. `first`: who moves before it; `others`: whether anybody else stands there.
 */
export const highballLine = (passes: number, drag: number, first: readonly string[] = [], others = true): string =>
  `${firstLine(first)}${first.length > 0 && !others ? "Then your" : "Your"} whole train activates ${passes === 1 ? "once" : often(passes)} more${first.length === 0 ? ", before the foes act" : others ? ", before any other foe acts" : ""}${drag > 0 ? ", and your Drag is gone" : ""}.`;

/**
 * Who moves before the pull does anything, in a sentence of its own ahead of what the pull does. Regression (a look,
 * 2026-12-24): against the Tuba, which moves before a Highball, the lever said the train goes "before the foes act".
 */
export const firstLine = (names: readonly string[]): string => (names.length === 0 ? "" : `${names.length === 1 ? names[0] : `${names.slice(0, -1).join(", ")} and ${names.at(-1)!.replace(/^The /, "the ")}`} move${names.length === 1 ? "s" : ""} first. `);

export const often = (n: number): string => (n === 2 ? "twice" : `${n} times`);

/** What Wide open does, and what it costs him later (shape.tsx `FightObs.makes`). Regression (a player's look, 2026-12-22): "activates twice, in it and in your next turn's" took three readings. */
export const wideLine = (m: { readonly passes: number; readonly alight: number; readonly turns: number }): string =>
  `Every carriage activates ${often(m.passes * m.alight)} now and ${often(m.alight)} ${m.turns === 1 ? "next turn" : `on each of your next ${m.turns} turns`}. Then it burns up for ${TRAIN.burnUp} damage to every foe, and its card comes back to your hand.`;

/** Why it can't be pulled again: all there is to say of it then. */
export const ALIGHT_ALREADY = "Your whole train is alight already.";

/** The Cinders a pull drops. Regression (two players' looks, 2026-12-21): "It can throw Cinders", where the number is known. */
export const throwsLine = (cinders: number): string => `\nIt puts ${cinders === 0 ? "no Cinder" : cinders === 1 ? "1 Cinder" : `${cinders} Cinders`} in your discard pile.`;

/** On the carriage a foe will climb onto in place of one the turn fells (claimed.tsx). `works`: it activates with a foe aboard all the same (forecast.ts `worksBoarded`). */
// 2026-12-24, as asked: this sentence, on the carriage he will take.
export const climbsHere = (who: string, he: "he" | "it", works: boolean): string => `If ${who} falls this turn ${he} climbs on here. This carriage ${works ? "still activates" : "does nothing"} while ${he} stands on it.`;

/** The arm's grip, pointed at: the two ways to pull it. */
export const LEVER_GRIP = { mouse: "Pull it to a notch and let go, or press the notch itself.", touch: "Pull it to a notch and let go, or tap the notch itself.", keys: "Press a notch to end the turn there." } as const;

/** What Runaway Boiler does as the turn ends there. */
export const burnsLine = (n: number): string => (n === 0 ? "" : `\nYour boiler burns you for ${n}.`);

const GIVEN: Readonly<Record<string, (n: string) => string>> = { hit: (n) => `${n} damage`, guard: (n) => `${n} Block`, draw: (n) => (n === "1" ? "1 card next turn" : `${n} cards next turn`), energy: (n) => `${n} energy next turn`, heat: (n) => `${n} Heat` };
const listed = (xs: readonly string[]): string => xs.join(" and ");

/**
 * The signs a pull's notch has for what it gives, in words; none for a pull that is known to give nothing, whose sign says 0.
 * Regression (a stranger's look, 2026-12-24): "No damage in all." stood first in what an empty train's Highball does.
 */
export const givesLine = (gives: readonly { readonly glyph: string; readonly n: number; readonly sure: boolean }[]): string =>
  gives.every((g) => g.n === 0 && g.sure) ? "" : `${listed(gives.map((g, i) => GIVEN[g.glyph]!(`${g.sure ? "" : i === 0 ? "At least " : "at least "}${g.n}`)))} in all.`;

/** The signs on a notch for who falls by it, in words, and that the fight is won with them (`wins`). */
export const fellsLine = (fells: readonly Fell[], wins = false): string =>
  ([["before", "before it acts", "before they act"], ["after", "after it acts", "after they act"], ["then", "and fights on", "and fight on"], ["next", "and another takes its place", "and others take their places"]] as const)
    .flatMap(([how, one, all]) => {
      const n = fells.filter((x) => x === how).length;
      return n === 0 ? [] : [n === 1 ? ` A foe falls ${one}.` : ` ${n} foes fall ${all}.`];
    })
    .join("") + (wins ? " That wins the fight." : "");

// ---- the tutorial's lesson --------------------------------------------------------------------------------------------

/**
 * What each step of the lesson says beside its thing: one thing, in ten words or so. `rides`: a card was laid this turn, whose
 * carriage activates as it ends; the ones that stood activate after the foes. Regression (a stranger's look, 2026-12-24): of
 * Wide open it said "twice now, twice next turn, then burns up" and not what does, and was taken to cost her the train for
 * good: it says what activates, and that the cards come back.
 */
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
      return "WIDE OPEN: your train activates twice now, twice next turn. Then it burns up, and its cards come back.";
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
export const SIGHT_LINE = { mouse: "Press another foe to move the sight there, for nothing. Unless you set it, it goes to the foe with the least health.", touch: "Tap another foe to move the sight there, for nothing. Unless you set it, it goes to the foe with the least health." } as const;
