// The names Moult's own rules go by in the data of its cards, relics and foes: what a card can do beside core's
// operations, what it can count, what can happen, and the rules that hold while a card in play or a relic is there.
// moult.ts does them; words.ts words them. A new one is a line here and a line in the table of moult.ts.

import type { Amount, Condition } from "../../../packages/core/src/index.ts";
import { relicId } from "../../../packages/core/src/index.ts";

/** So many pearls, in words: what she pays with (`gold` to the core). */
export const pearls = (n: number): string => (n === 1 ? "1 pearl" : `${n} pearls`);
export const MOULT = "moult";
/** The relic with which every card costs nothing and is gone once played (Everything Must Go). Faces are read from a run alone, so it goes by its name. */
export const ONCE = relicId("fare");

export type Does =
  /** Moult now, beside the turn's own; at 1 Might for every n Shell. */
  | "moult" | "moultAt"
  /** Moult because Shell was gained, at 1 Might for every n Shell (Can't Keep a Thing On). */
  | "moultAgain"
  /** Half her Shell is shed for 1 Might for every n, and it is no moult. */
  | "shedHalf"
  /** Straight after her next moult she gains n Shell; or half of what she shed, and n at least. */
  | "eyes" | "eyesHalf"
  /** The next time she is hit she moults first and the empty shell takes the hit (n 1), and falls on whoever threw it (n 2). */
  | "decoy"
  /** A shell holds n more, or less, for the rest of the fight; n at most from now on; n times as much. */
  | "holds" | "holdsAtMost" | "straps"
  /** She loses n Shell; all of it (`dropped` is what went). No moult: no Might. */
  | "strip" | "stripAll"
  /** She hands n Shell to the foe that asks for it, for 1 energy (mechanics/beasts/loy.ts `offers`). */
  | "gives"
  /** She takes off all her Shell until her turn ends. */
  | "hang"
  /** What the card made her lose is her cast now. */
  | "dropCast"
  /** n Shell, or 9 where it finds her Soft (Layer on Layer). */
  | "buckram"
  /** The next n hits on her miss. */
  | "slip"
  /** A foe whose hit costs her no health this turn is Cracked n; for each such hit. */
  | "elbow" | "elbowEach"
  /** She loses n limbs, or grows n back. */
  | "limb" | "regrow"
  /** A lost limb of hers takes hold of the foe and does n damage to it at the end of each turn; with her Might. */
  | "grip" | "gripMight"
  /** She holds on to the foe: n damage at the end of every turn until another attack is played; n more each time. */
  | "hold" | "holdMore"
  /** The cast: it stands in front of her; what stands falls on every foe; it is eaten; she wears it again; she wears it and it is still there; it loses n. */
  | "stand" | "topple" | "eat" | "wear" | "wearKeep" | "chip"
  /** What stands is tied to her: while it stands her attacks hit twice (n 1), and what she sheds goes on to it (n 2). */
  | "rope"
  /** n more Shell in what stands in front of her. */
  | "prop"
  /** A foe is busy with the cast and makes no move: the cast is gone; and half of what was in it is damage to that foe. */
  | "bait" | "baitHurt"
  /** A foe eats a limb of hers and makes no move; every foe, a limb each. */
  | "feed" | "feedAll"
  /** n damage to the foe, or to every foe, past Shell. */
  | "pierce" | "pierceAll"
  /** A hit of hers for n, her Might and all, on the foe a trigger is about; on a foe; on every foe. */
  | "hitBack" | "jab" | "jabAll"
  /** Every foe does its lunge this turn in place of what it was going to do. */
  | "smell"
  /** Her next attack this turn happens n times more. Her next attack this turn hits once more. Her next card, attack or not, happens twice. */
  | "again" | "twice" | "anyAgain"
  /** Her Might is gone; half of it. */
  | "mightGone" | "mightHalf"
  /** This card is back in her hand, wherever it lies. */
  | "fetch"
  /** The next n hits this turn that would take health off her take a limb instead; every one this turn. */
  | "better" | "betterAll"
  /** n Shell, whatever her shell holds. */
  | "overfill"
  /** The foe is Leaking n more as this turn ends, if no other attack was played in it; and then all its Leaking doubles (n and more). */
  | "waits" | "waitsTwice"
  /** A shell of n Shell stands in front of her; and what is in the cast stands with it. */
  | "drag" | "dragAll"
  /** This turn hits go past her Shell. */
  | "chin"
  /** No hit takes more than n health off her this turn, and one more each turn from then on. */
  | "most"
  /** This card costs n more this turn, and has been played once more in it. */
  | "dearer"
  /** Each attack she plays costs her n health until she moults; and that moult gives 1 Might for every 4 Shell. */
  | "tight" | "tightFour"
  /** If this turn ends Soft, the next has n more energy and n more cards; so many times the energy and the cards. */
  | "counts" | "countsTimes"
  /** She moults as their turn ends, and what they knocked off her this turn counts n times. `halfMoult`: that moult. */
  | "halfway" | "halfMoult"
  /** This turn the other foes hit this one and not her; and this one hits them. */
  | "inFront" | "inFrontBoth"
  /** What was left of a blow after a kill goes into the next foe, n times over, and on. */
  | "spill"
  /** Twice what the foe is about to hit for. */
  | "drop"
  /** She moults and keeps her Shell, for n health. */
  | "skin"
  /** She loses n health. */
  | "pays"
  /** The shell of the foe that has just fallen is her cast, n Shell for each health it started with. */
  | "tryOn"
  /** Her shell holds any amount. */
  | "boundless"
  /** This turn a foe's hits land on itself; and her Might is added to each. */
  | "turned" | "turnedMight"
  /** Damage to her health this turn waits until her next turn ends (n 1); a moult before then puts it into every foe (n 2). */
  | "tomorrow"
  /** Every other card in her hand is played for nothing, n times, and gone. */
  | "slab"
  /** n energy and n cards, now or with the next hand. A shell of n Shell stands in front of her, out of what she had no room for. All her Might goes back on as n Shell, whatever her shell holds. */
  | "gets" | "props" | "mightBack"
  /** Every foe makes its move now, and has none this turn. */
  | "over"
  /** A foe is shut in the cast until it has broken all of it: it hits nothing else and nothing hits it (n 1), or she may (n 2). */
  | "shutIn"
  /** A foe makes no move this turn, and its next blow is doubled. */
  | "putOff"
  /** A foe makes its next two moves this turn, and if it does it makes none in the next; every foe. */
  | "bothMoves" | "bothMovesAll"
  /** If this turn ends Soft, she gains 1 Might next turn for every n damage foes threw at her that did not hurt. */
  | "missedMe"
  /** Her next moult gives no Might: 1 energy and a card for every n Shell. */
  | "wind"
  /** Up to n attacks of her hand go into the shell that stands in front of her, and the foe that breaks it takes their blows. */
  | "putsIn"
  /** Her turn ends once this card is done; her hand and her energy stay. */
  | "endTurn"
  /** The rules' own steps, which no card says: she answers what has happened; what a blow comes to that lands more than once. */
  | "react" | "size";

export type CountOf =
  /** Might she has; what her shell holds; what it could still take. */
  | "might" | "holds" | "room"
  /** Shell shed: this turn; in the last moult; in the biggest of the fight; in the whole fight. Shell lost to the card being played, for every 5 of it. */
  | "shedNow" | "shedLast" | "shedMost" | "shedFight" | "dropped" | "droppedFives"
  /** Cards for a stretch: 1 for every 3 Shell shed this turn; the same with what was knocked off her. */
  | "stretch" | "stretchFar"
  /** The Shell knocked off her since her last turn; the Shell and the health. */
  | "knocked" | "knockedAll" | "bitten"
  /** Half the Shell she wears. */
  | "halfWorn"
  /** Moults this turn and this fight; 1 where she has moulted this turn. */
  | "moultsNow" | "moults" | "moulted"
  /** Limbs she lacks; has; has lost in the whole fight. 1 where she lacked one before the one just lost. */
  | "limbsLost" | "limbsLeft" | "limbsFight" | "already"
  /** The Shell in her cast, the one lying there or else the one standing; 1 for every 4 of it; half of it; in the one that lies, the one that stands, both; 1 where there is a cast. */
  | "cast" | "castHalf" | "lying" | "standing" | "casts" | "anyCast"
  /** The Shell in whoever died last, in this fight or the one before it: 1 for every 5 health it had started with. */
  | "felled"
  /** 1 while she has no Shell; 1 while she has some. */
  | "soft" | "shelled"
  /** Hits of the next blows that will miss; limbs holding on to foes. */
  | "slips" | "grips"
  /** Damage that every foe is showing; hits. */
  | "coming" | "hitsComing"
  /** 1 where the foe aimed at is Cracked; the Numb on her. */
  | "aimCracked" | "numb"
  /** The Cracked on the foe aimed at; hits of hers on it this turn, 3 for each; the same and 2 for each this fight. 1 for every 8 it is about to hit for. */
  | "aimCracks" | "metNow" | "metEver" | "aimEights" | "aimFell"
  /** While she is Soft, the blow the foe aimed at shows for next turn, all its hits together; 0 where it shows none. */
  | "aimNext"
  /** 1 for every 3 Shell in the cast. Cards played this turn before this one; 1 where this is the first. What this card adds to its 3 and her Might by having been played this turn: twice as much each time. */
  | "castThirds" | "before" | "opens" | "rapped"
  /** Cards stuffed in by the card being played. The room left in a shell that has an end. 1 for every 5 Shell she wears, or for every 3. Her health. Foes on the board. */
  | "stuffed" | "space" | "wornFives" | "wornThrees" | "health"
  /** The Might she has gained this turn. */
  | "mightNow"
  /** The Might a moult gives now, half of her Shell shed for it, at 1 for every 5 or for every 3. */
  | "mightAtThree" | "halfAtFive" | "halfAtThree"
  /** The Might she could turn back into Shell: none where she can gain no Shell. 1 where she has room for Shell, or something answers what goes over. */
  | "mightBack" | "fits"
  /** 1 while her next moult gives energy and cards. */
  | "winded"
  /** The number that came with what just happened: Shell shed, Shell gained, health lost. What the blow that is landing again came to the first time. */
  | "came" | "size";

/** What a card in play or a relic can answer. */
export type Happened =
  /** She has moulted (`came`: the Shell shed). */
  | "moulted"
  /** She has lost a limb; one has grown back. */
  | "limb" | "regrown"
  /** A hit on her missed; one took health from her (`came`); one took none; her Shell was broken by one. */
  | "missed" | "hurt" | "shrugged" | "broken"
  /** The cast that stood in front of her has been broken; pushed over; one has been eaten; a cast, a limb or a card is gone. */
  | "castBroken" | "toppled" | "ate" | "gone"
  /** She has lost health, by a hit or not (`came`). A card that is no attack has been played. */
  | "bled" | "skill"
  /** A foe that was not attacking attacks her this turn after all. */
  | "comes"
  /** She gained Shell (`came`); some of it went over what her shell holds and was lost (`came`). */
  | "shell" | "over"
  /** A card she played gave her Shell. */
  | "given"
  /** Her turn is ending. */
  | "dusk";

export type Rule =
  /** n more moults of her own each turn; they cost no energy; n Might for every 5 Shell in place of 1; she keeps n Shell. */
  | "moults" | "freeMoult" | "rate" | "keeps"
  /** A great moult puts n Shell on her straight after (Spare Shell, whose trigger does it): for the button, which says so before. */
  | "spareShell"
  /** Each of a turn's own moults costs her n health. */
  | "strained"
  /** Her shell holds n more from the start of a fight. */
  | "holds"
  /** While she is Soft her attacks cost n less; the first of them each turn costs nothing; every hit on her does n more. */
  | "softCheap" | "softFree" | "softHurt"
  /** The first card after a moult costs nothing. */
  | "oil"
  /** The first n limbs she loses in a fight cost her no card. */
  | "spare"
  /** The first time in a fight she ends her turn Soft, foes do half damage until her next. */
  | "wedge"
  /** Each card of her hand that the end of her turn throws away is n Shell (Rag Bag). */
  | "rags"
  /** What breaks a standing cast is stopped whole. */
  | "stout"
  /** A foe that comes for her does not strike the blow it was drawing back. */
  | "unwinds"
  /** Once a foe has broken the last of her Shell its other hits miss until her next turn (n 1), or everybody's do (n 2). */
  | "holed"
  /** Foes do not smell a moult. */
  | "unsmelt"
  /** A new cast keeps the Shell of the one before it; Shell knocked off her goes into the cast. */
  | "nest" | "nestKnocked"
  /** After a moult each hit of her next n attacks lands twice. */
  | "milk"
  /** While she is Soft each Might of hers stops n of a hit and is gone; the foe takes what it stops. */
  | "barely" | "barelyBack"
  /** A moult costs her n energy. */
  | "dear"
  /** A moult gives her no Might. */
  | "broken"
  /** Foes' hits give her 1 Might for every n Shell they break. */
  | "breaks"
  /** She can moult again in the same turn, for the energy of any moult and n health. */
  | "again"
  /** She can moult as often as she likes: each past the turn's own costs her n health. */
  | "often"
  /** A moult grows her n more limbs, for the rest of the fight. */
  | "grows"
  /** She gains no more Shell. */
  | "noShell"
  /** Cards she has no energy for cost n Shell for each she lacks (n), and that Shell gives Might as shed Shell does. */
  | "pays" | "paysShed"
  /** Cracked does not wear off a foe; each past the first makes a hit on it a quarter bigger again. */
  | "unhealed" | "worse"
  /** She cannot moult. */
  | "riveted"
  /** Shell still on from last turn stops n for each 1 of it that goes. */
  | "sets"
  /** For each limb she lacks she draws n cards more, and not one fewer. */
  | "handless";

/** What a card's cost comes down by: an amount, or all of it while something holds. */
export type Less = { readonly by: Amount } | { readonly free: Condition };
/** What must hold for the card to be played (one of them, where there are several), and what it says where it does not. */
export type Need = { readonly is: Condition | readonly Condition[]; readonly why: string };
export type Side = {
  readonly less?: Less;
  readonly needs?: Need;
  /** It takes a limb, so she must have one to spare; it makes her moult, so nothing may stop her. */
  readonly limb?: true;
  /** A foe eats the limb, and a boss two: aimed only where she has so many to spare. */
  readonly fed?: true;
  /** A foe eats the cast: aimed only at one that has not eaten last turn. */
  readonly bait?: true;
  readonly moults?: true;
  /** When she moults it comes back to her hand from the discard pile. */
  readonly returns?: true;
  /** It can be aimed only at a foe about to hit her. */
  readonly atBlow?: true;
  /** It keeps a foe waiting: aimed only at one that has struck since it last waited. */
  readonly waits?: true;
  /** It has a foe move twice: aimed only at one about to move, and once. */
  readonly moves?: true;
  /** While it is in her hand she can moult as often as she likes: each past the turn's own costs her so much health. */
  readonly splits?: number;
  /** Why it cannot be played twice in a turn: what it does holds for the turn already. */
  readonly holds?: string;
};
/** A card's own data under `mech.moult`: each side of it with its words (words.ts). */
export type CardData = { readonly sides: readonly [Side, Side]; readonly says: readonly [string, string] };
