// The names Moult's own rules go by in the data of its cards, relics and foes: what a card can do beside core's
// operations, what it can count, what can happen, and the rules that hold while a card in play or a relic is there.
// moult.ts does them; words.ts words them. A new one is a line here and a line in the table of moult.ts.

import type { Amount, Condition } from "../../../packages/core/src/index.ts";

export const MOULT = "moult";

export type Does =
  /** Moult now, beside the turn's own. */
  | "moult"
  /** Straight after her next moult she gains n Shell. */
  | "eyes"
  /** A shell holds n more, or less, for the rest of the fight; or n at most. */
  | "holds" | "holdsAtMost"
  /** She loses n Shell; all of it (`dropped` is what went). No moult: no Might. */
  | "strip" | "stripAll"
  /** The next n hits on her miss. */
  | "slip"
  /** She loses n limbs, or grows n back. */
  | "limb" | "regrow"
  /** A lost limb of hers takes hold of the foe and does n damage to it at the end of each turn. */
  | "grip"
  /** The cast: it stands in front of her; what stands falls on every foe; it is eaten; she wears it again; it is gone. */
  | "stand" | "topple" | "eat" | "wear"
  /** n more Shell in what stands in front of her. */
  | "prop"
  /** n damage to the foe, or to every foe, past Shell. */
  | "pierce" | "pierceAll"
  /** Every foe does its lunge this turn in place of what it was going to do. */
  | "smell"
  /** The rules' own step, which no card says. */
  | "react";

export type CountOf =
  /** Might she has; what her shell holds; what it could still take. */
  | "might" | "holds" | "room"
  /** Shell shed: this turn; in the last moult; in the biggest of the fight. Shell lost to the card being played. */
  | "shedNow" | "shedLast" | "shedMost" | "dropped"
  /** Moults this turn and this fight. */
  | "moultsNow" | "moults"
  | "limbsLost" | "limbsLeft"
  /** The Shell in the cast that lies there; in the one that stands. */
  | "cast" | "standing"
  /** 1 while she has no Shell; 1 while she has some. */
  | "soft" | "shelled"
  /** Hits of the next blows that will miss; limbs holding on to foes. */
  | "slips" | "grips"
  /** The number that came with what just happened: Shell shed, Shell gained, health lost. */
  | "came";

/** What a card in play or a relic can answer. */
export type Happened =
  /** She has moulted (`came`: the Shell shed). */
  | "moulted"
  /** She has lost a limb; one has grown back. */
  | "limb" | "regrown"
  /** A hit on her missed; one took health from her (`came`); her Shell was broken by one. */
  | "missed" | "hurt" | "broken"
  /** The cast that stood in front of her has been broken; pushed over; one has been eaten. */
  | "castBroken" | "toppled" | "ate"
  /** She gained Shell (`came`); some of it went over what her shell holds and was lost (`came`). */
  | "shell" | "over"
  /** Her turn is ending. */
  | "dusk";

export type Rule =
  /** n more moults of her own each turn; they cost no energy; n Might for every 5 Shell in place of 1; she keeps n Shell. */
  | "moults" | "freeMoult" | "rate" | "keeps"
  /** Her shell holds n more from the start of a fight. Her first moult of a fight gives no Might. */
  | "holds" | "borrowed"
  /** While she is Soft her attacks cost n less; every hit on her does n more. */
  | "softCheap" | "softHurt"
  /** The first card after a moult costs nothing. */
  | "oil"
  /** The first n limbs she loses in a fight cost her no card. */
  | "spare"
  /** The first time in a fight she ends her turn Soft, foes do half damage until her next. */
  | "wedge"
  /** What breaks a standing cast is stopped whole. */
  | "stout"
  /** Foes do not smell a moult. */
  | "unsmelt";

/** What a card's cost comes down by: an amount, or all of it while something holds. */
export type Less = { readonly by: Amount } | { readonly free: Condition };
/** What must hold for the card to be played, and what it says where it does not. */
export type Need = { readonly is: Condition; readonly why: string };
export type Side = { readonly less?: Less; readonly needs?: Need };
/** A card's own data under `mech.moult`: each side of it with its words (words.ts). */
export type CardData = { readonly sides: readonly [Side, Side]; readonly says: readonly [string, string] };
