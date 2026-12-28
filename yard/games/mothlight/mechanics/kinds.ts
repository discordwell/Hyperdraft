// The names the lantern's rules go by in the data of the cards and relics: what a card can do beside core's operations,
// what it can count, what can happen, and the rules that hold while a Power or a relic is there. wick.ts does them;
// words.ts words them.

import type { Amount, Condition, Effect, StatusId } from "../../../packages/core/src/index.ts";

export const WICK = "wick";
/** The marks. Flame is a status too, and a foe that has some is not marked by it. */
export const MARKS: readonly StatusId[] = ["bleeding", "exposed", "shaken"];

export type Does =
  /** The wick catches n more times. */
  | "catch"
  /** Energy goes down to n; `spent` is what went. */
  | "spend"
  /** Burn cards of the hand: exactly n, up to n, or all of it. */
  | "burn" | "burnUpTo" | "burnHand"
  /** Burn the top n cards of the draw pile. */
  | "burnTop"
  /** n Fireflies into the hand; n more damage for each Firefly of this fight; n Shadows onto the draw pile. */
  | "firefly" | "brighter" | "shadow"
  /** 1: the lantern keeps its lights however the fight is won. 2: it gains one. */
  | "cover"
  /** The cards of lights spent at a beacon that the hand now has room for. */
  | "due"
  /** Put out n lights; or one, or lose n health in the dark. */
  | "putOut"
  /** All Block goes; `dropped` is what went. n Flame goes. */
  | "drop" | "lose"
  /** Block stays for n turns; foes take n times what it stops; hand and Block stay for a turn. */
  | "raft" | "wave" | "calm"
  /** The foe, or every foe, bleeds at once. */
  | "bleed" | "bleedAll"
  /** Every mark on you to the foe, or to every foe; the foe's marks to every other; Bleeding for the damage this card did. */
  | "giveAll" | "spread" | "sting"
  /** What was left over of the blow that felled a foe, n times, hits everyone else who is there, or who came for it. */
  | "rolls"
  /** Until your next turn, foes hit whoever has the most Flame: you or one of them. */
  | "decoy"
  /** One more sip this turn; the turn that comes goes down to 1 energy; the foe's Block, or every foe's, is yours; the next n hits on you miss, and with the last each gives Flame. */
  | "sip" | "debt" | "eat" | "eatAll" | "misses" | "dazzles"
  /** Your next n cards happen twice; what is set for next turn happens now; this card comes back to the hand. */
  | "twice" | "spring" | "back"
  /** This card burns once it is done; burned, it comes back to the hand. */
  | "burnThis" | "unburn"
  /** The rules' own steps, which no card says. */
  | "react" | "burned" | "again" | "copy";

export type CountOf =
  /** 1 while the energy counts as 1; 1 while it does or there are 2 left. */
  | "spark" | "near"
  /** 1 while a win now would light the lantern by its energy. */
  | "wins"
  | "caught" | "nth" | "spent" | "burnt" | "burnedBy3" | "out" | "dropped"
  | "lights" | "keeper" | "stayed" | "doubled" | "lines"
  /** The cards burned this turn; the Block you have left once the foes have moved. */
  | "ashes" | "kept"
  /** The other cards of the hand; the draw pile; 1 while it is empty; in the deck; how many the hand lacks to 6. */
  | "hand" | "pile" | "pileEmpty" | "deck" | "lacks"
  /** The Bleeding of all foes; half your Block; the Flame that came; 1 for a card drawn once a card had been played this turn; a Firefly's extra damage. */
  | "allBleeding" | "halfBlock" | "came" | "drew" | "brighter"
  /** Cards played that cost nothing this turn; cards played last turn; 1 for a Cocoon just played, for a Firefly just burned; the cards this play burned, Fireflies left out. */
  /** How often a lamp was drunk this turn; 1 while there is Flame enough for the next sip; 1 for a foe with no Block. */
  | "sips" | "sippable" | "bare"
  | "free" | "lastPlays" | "ended" | "cocoon" | "firefly" | "burntCards";

/** Where an ambush's own Flame says it comes from. */
export const AMBUSH = "Ambush";

/** What a Power or a relic can answer. A card's catches, marks and burns are answered once its own words are done. `empty`: energy came to 0. */
export type Happened = "catch" | "empty" | "burned" | "marked" | "flame" | "block" | "cardBlock" | "played" | "free" | "drew" | "dusk";

export type Rule =
  /** n energy counts as 1. */
  | "asOne"
  /** Every card is free, all but Powers burn, and the energy of each turn goes as it starts. Every third card happens twice, counted on from turn to turn with n 1. */
  | "boats" | "third"
  /** What is aimed at one foe goes to every foe while the energy left counts as 1; with n 1, on 2 as well. */
  | "beam"
  /** Hits do n more for each Bleeding on the foe. What is set for next turn happens n times. */
  | "red" | "waves"
  /** The rest are relics, by name. */
  | "lens" | "neverLit" | "fee" | "stone" | "ashpan" | "gaff" | "porch" | "whale" | "reading" | "dial" | "star" | "chart" | "candle"
  /** A cost of 0 comes up to 1. What the turn's end throws away burns, for Flame. Half your Flame goes as a turn starts. */
  | "ballast" | "grate" | "glass"
  /** Foes come with a fifth of their health gone. Your Block stays. While the energy counts as 1, a card's hits gain your Flame once more. */
  | "wreck" | "chain" | "bullseye"
  /** The Flame of one that falls is yours. The turn's last card goes on top. The hand of a win is drawn first. The Block that goes hits the first foe. */
  | "snuffer" | "cork" | "bag" | "harbour";

/** What a card's cost comes down by: an amount, or all of it while something holds. */
export type Less = { readonly by: Amount } | { readonly free: Condition };
/** What must hold for the card to be played, and what it says where it does not. */
export type Need = { readonly is: Condition; readonly why: string };
/** What a card does for a fight won with it in the hand: the lantern stays lit on this much energy or more. */
export type Held = { readonly least: number };
export type Side = { readonly less?: Less; readonly whenBurns?: Effect; readonly needs?: Need; readonly held?: Held };
/** A card's own data under `mech.wick`: each side of it with its words (words.ts), and whether it is no use to a lantern that is never lit. */
export type CardData = { readonly sides: readonly [Side, Side]; readonly says: readonly [string, string]; readonly light?: true };
