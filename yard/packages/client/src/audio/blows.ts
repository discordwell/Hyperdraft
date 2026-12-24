// Which blow is heard: what does it, how heavy it is, and how loud and how low that is. What an enemy strikes with is in
// its own move (core's `HowDone`); what he strikes with is in the painting of the card, which is this table's.

import type { HowDone } from "@yard/core";
import type { Weight } from "../shared/theme/weight.ts";
import type { Doer, Guard, Heft, Swing } from "./sounds/blows.ts";

/** What each of his attack cards strikes with, where it is not his fists: as its painting has it. A new attack card is named here or in `FISTS` (test/audio/blows.test.ts). */
export const CARD_BLOWS: Readonly<Record<string, Doer>> = {
  blackjack: "club",
  double_cross: "club",
  // A chair, a plank, a cue.
  bar_brawl: "club",
  burned_bridges: "club",
  called_shot: "club",
  needle_beer: "bottle",
  smoking_gun: "gun",
  lit_stick: "blast",
  throw_the_book: "book",
  by_the_book: "book",
  paper_trail: "book",
  public_record: "book",
  the_murder_weapon: "club",
  // The leg of a table.
  come_on_in: "club",
};

/** The attack cards that are his hands and feet. */
export const FISTS: ReadonlySet<string> = new Set([
  "jab", "rough_up", "gumshoe", "flurry", "haymaker", "spit_on_your_hands", "sucker_punch", "combination", "low_blow", "throw_him_out", "kidney_punch", "the_old_one_two", "stiff_arm", "make_an_example", "pile_on", "one_for_the_road",
  "shoe_leather", "dragnet", "tail_him", "caught_red_handed", "cheap_shot", "every_angle", "twist_the_knife", "kick_him_when_down", "curtains", "spare_no_expense", "telegraphed", "theory", "knock_heads", "shake_him_down",
  "brass_tacks", "closing_in", "bender", "roundhouse", "the_hard_way", "knock_down_drag_out", "wade_in",
]);

export const cardBlow = (card: string | null): Doer => (card === null ? "fist" : (CARD_BLOWS[card] ?? "fist"));
export const foeBlow = (how: HowDone | null): Doer => how ?? "fist";

export const heftOf = (n: number): Heft => (n < 8 ? 1 : n < 16 ? 2 : 3);

/** How loud a blow of `n` is beside one of 24, in dB: three more for every doubling up to there, half that for every one past it, and no end to it. */
export const loudOf = (n: number): number => (n >= 24 ? 1.5 : 3) * Math.log2(Math.max(1.5, n) / 24);
/** And how much lower than drawn, in cents. */
export const lowOf = (n: number): number => Math.max(-420, Math.round(-70 * Math.log2(Math.max(1.5, n) / 8)));

/** Under a blow of 15 and more the floor is heard to take it, hardly at 15 and all of it from 40 on. */
export const DEEP = { from: 15, full: 40 } as const;
export const deepOf = (n: number): number => -10 + 10 * Math.min(1, (n - DEEP.from) / (DEEP.full - DEEP.from));

/** What Block answers with, by what comes. */
export const guardOf = (how: Doer): Guard => (how === "gun" || how === "blast" ? "shot" : how === "knife" || how === "hook" || how === "hatchet" || how === "bite" || how === "bottle" ? "edge" : "blunt");

/** What is heard before the blow: what swings it, or what it is let off with. */
export function swingOf(how: Doer, heavy: boolean): Swing {
  switch (how) {
    case "gun":
      return "cock";
    case "blast":
      return "fuse";
    case "knife":
      return "blade";
    case "bite":
      return "snarl";
    case "flame":
    case "reach":
      return "draw";
    case "book":
    case "bottle":
      return "throw";
    case "hatchet":
    case "water":
    case "earth":
      return "heavy";
    default:
      return heavy ? "heavy" : "arm";
  }
}

export const isHeavy = (n: number, by: Weight | null): boolean => n >= 15 || by === "heavy" || by === "boss";
