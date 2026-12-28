// All that a player of HOLD FAST can know at one moment of a run, as data: `hold-session show --json` prints it, and tell.ts
// writes the screen out of it and out of nothing else. The outer shape and whatever has its name there is the one of every
// game (packages/protocol/src/page.ts); here stands what this game has of its own. page-of.ts makes it.
//
// - `id` is what the acts of this page and its screen call a thing by. In a fight "a4" is a hand, and its part in `run.deck` has the
//   same; "f2" is a ship, "c1" a container, "k5" a wreck. Between fights nothing but your parts has one, and there "c1" is a part.
//   Ids are given in the order in which things came, and never by where they lie in the deck.
// - A bay is its number, 1 at your head to 5 at your tail.
// - A number without a word is in the unit of its name: blood, hull, containers, days, lights.

import type { Count, Fight, Hit, Over, OwnAct, OwnPage, Run, Thing, Word } from "../../../protocol/src/page.ts";

export type HoldPage = OwnPage<HoldRun, HoldPlace, Chart, HoldAct>;
export type HoldPlace = HoldFight | AtChart | Choice | Over;

export type HoldAct = OwnAct & {
  /**
   * The text does not list it, and says that such can be named: a container that no listed act takes out of its bay, a cubicle in
   * another bay (`Bay.free`). It is a choice of its own, unlike one that is `alike`.
   */
  readonly unlisted?: true;
};

// ---------------------------------------------------------------------------
// What you have

/** `health` is your blood. `money` are your containers: absent in a fight, where they stand on the board. */
export type HoldRun = Pick<Run, "act" | "day" | "difficulty" | "health"> & {
  /** How many acts there are, and what this one is called. */
  readonly acts: number;
  readonly actName: string;
  /** The lights of Viviston: one goes out each day. Less than 0: so many are black, and each day one more turns so. */
  readonly lights: number;
  /** By how much each ship's first blow of a turn is larger now, and with how many lights left it will be larger still. The numbers of the blows (`Blow.damage`, and in `says`) have it in them. */
  readonly larger: number;
  readonly largerAt?: { readonly lights: number; readonly larger: number };
  readonly money?: number;
  /** `parts`: how many of them are taken by parts that joined you. */
  readonly cubicles?: { readonly free: number; readonly all: number; readonly parts: number };
  /** What the next fight will begin with. */
  readonly begins?: readonly string[];
  /** Your parts, each a hand in a fight, in the order in which you got them. */
  readonly deck?: { readonly n: number; readonly cards: readonly Part[] };
  /** Parts that are away, and the day on which each is back by itself. `says`: what it brings. */
  readonly away?: readonly { readonly name: string; readonly back: number; readonly says?: string }[];
  /** Who is aboard. `says` is left out where you were told it. */
  readonly aboard?: readonly Named[];
  /** How many arms you have, each a place for a hand, and those that are no plain ones. */
  readonly arms?: number;
  readonly otherArms?: readonly Named[];
};

/** Somebody or something that has a name; `says`: what it does, with who it was and what it costs. */
export type Named = { readonly name: string; readonly says?: string };

/** A part of yours or one you can get: its name alone where you were told the rest. "+" is made better one way, "++" both ways. */
export type Part = Partial<Face> & {
  /** By which acts tell two of a name apart: its number in your deck, and in a fight that of its hand. A part on offer has none. */
  readonly id?: string;
  readonly name: string;
  readonly rarity?: "common" | "uncommon" | "rare";
  /** What it would be made better, one way and the other; absent where it can't be, or has been. */
  readonly better?: { readonly own: Face; readonly metal: Face };
  /** It joined you on the way and takes a cubicle. */
  readonly cubicle?: true;
};
/**
 * `grip`: how hard it holds, and for how many turns. `grown`: how it came to that, for one that has gone on getting stronger ("5, +1 for 12 days").
 * `places`: how many it takes, where that is not one. `way`: what the way is called in which it was made better. `word`: what the first word of `says`
 * means, which is that of the people it was taken from.
 */
export type Face = { readonly grip: number; readonly grown?: string; readonly places?: number; readonly way?: string; readonly says?: string; readonly word?: string };

// ---------------------------------------------------------------------------
// A fight

export type HoldFight = Pick<Fight, "place" | "name" | "turn"> & {
  /** "a fight", "a hard fight, at a prison ship", "the fight at the way out" or "the last fight". */
  readonly kind: string;
  /** The last fight is a battle over the city's lights. */
  readonly battle?: Battle;
  /** A light goes out as this turn ends. */
  readonly lightGoes?: true;
  /** From left to right, as they stand: "the next ship to the right" is the next one here, and after the last the first. */
  readonly foes: readonly Ship[];
  /** Ships still to come: `in` so many turns. */
  readonly later?: readonly (Pick<Ship, "name" | "rules" | "move"> & { readonly in: number })[];
  /** How many places you have for hands; a hand that holds on keeps its own. */
  readonly places: number;
  /** The hands you have out, each with one act a turn. */
  readonly hand: readonly Hand[];
  /** All five, from your head to your tail. */
  readonly bays: readonly Bay[];
  /** What is out in space, in a hand or adrift. */
  readonly space?: readonly Loose[];
  /** What comes of it if something you hold is put before a bay, where that is more than standing there. */
  readonly moved?: readonly Moved[];
  /**
   * By name, and never in their order. `draw` is your deck and `discard` what is spent. `hidden`: how many of the deck nobody
   * knows the place of; `next`: those that are known to come next. A card has its words where no hand you have out has them, once.
   */
  readonly piles: {
    readonly draw: { readonly n: number; readonly hidden: number; readonly cards: readonly Part[]; readonly next?: readonly It[] };
    readonly discard: { readonly n: number; readonly cards: readonly Part[] };
  };
  /** Who is aboard, for what they do in a fight. */
  readonly aboard?: readonly Thing[];
  /** How many quiet turns one of them still gives, and how a bet with one stands. */
  readonly stands?: readonly string[];
  /** Your places that are no plain arm: which, from 1, and what it does. */
  readonly otherArms?: readonly (Thing & { readonly at: number })[];
  /** What comes if you end the turn now. */
  readonly endNow: EndNow;
  /**
   * Ending the turn wins the fight, and this is yours then: also the wreck of a ship that breaks as it ends, and containers that
   * come back. `kept`: wrecks that somebody aboard keeps. `behind`: containers for which no cubicle is free. `follows`: another ship
   * comes at once, in a new fight. `run`: it was the last fight, and the run is won with it.
   */
  readonly wins?: { readonly keeps: readonly string[]; readonly kept?: readonly { readonly name: string; readonly by: string }[]; readonly behind?: number; readonly follows?: true; readonly run?: true };
};

/**
 * All lights lit: you have won. All black: the city has fallen. `swarmers`: how many fight for you now, or less than 0 so many against
 * you. `sent`: the ship, the wound or "her" (you) they are sent to; `at`: how many of them go where. `lightsThen`: the lights as
 * this turn ends. `says`: how either side wins, and what the lights and the Swarmers do.
 */
export type Battle = { readonly swarmers: number; readonly sent?: It; readonly at?: readonly (It & { readonly n: number })[]; readonly lightsThen: number; readonly says: readonly string[] };

/** A thing of the board by its number, and by the name that has the number in it. */
export type It = { readonly id: string; readonly name: string };
/** Hands on something, each with its grip on it. */
export type Holds = readonly (It & { readonly grip: number })[];

/** A ship. `health` is its hull, `rules` what it always does, `move` what it does as this turn ends and `next` as the next one does. */
export type Ship = It & {
  readonly health: Count;
  readonly rules?: readonly Word[];
  readonly move: ShipMove;
  readonly next?: ShipMove;
  /** With so much grip on it, it is caught. Absent: no grip catches it. */
  readonly pull?: number;
  /** What holds it: hands, a line one of them left on it, and Swarmers. `grip` is all of them together. */
  readonly held?: { readonly grip: number; readonly by: Holds; readonly line?: number; readonly swarmers?: number };
  /** By that grip, or by the words of a hand. */
  readonly caught?: true;
  /** It was caught when the last turn ended too, and from then on it can be thrown: at another ship, by hands that can still act. `acts` has it if one can now. */
  readonly caughtBefore?: true;
  /** It is caught, and what becomes of that by itself: it tears loose as this turn ends, or is loose in the next one. */
  readonly loosens?: string;
  /** What it took from you in this run, and what you get back when it breaks. */
  readonly owes?: string;
  /** What else stands at it now, and no other sentence here has. */
  readonly signs?: readonly string[];
  /** The bay it stands before. */
  readonly bay?: number;
  /** Out of reach now, by its own rules or another ship's: "hands": no hand can take hold of it. "throws": nothing thrown hits it. */
  readonly outOfReach?: "hands" | "throws" | "both";
  /**
   * What it has taken: it drifts once the ship breaks, or is caught as a turn ends, and is lost if the ship leaves with it.
   * `untilBroken`: it keeps this also while it is caught.
   */
  readonly has?: readonly (It & { readonly n: number; readonly untilBroken?: true })[];
  /** One that breaks piece by piece, one a turn at most: `many` in all, `gone` of them; `left` of the hull of the one at stake, which had `most`. `left` 0: this turn has taken its piece. */
  readonly pieces?: { readonly many: number; readonly gone: number; readonly left: number; readonly most: number };
};
/**
 * As in every game, with where each blow goes. "lost": it is caught or kept still, and does nothing. `hits`: the blows it shows for
 * the end of this turn; what your hands and what stands before a bay make of them stands in `endNow`. `coming`: those that come later.
 */
export type ShipMove =
  | { readonly is: "none"; readonly says?: string }
  | { readonly is: "lost"; readonly says: string }
  | { readonly is: "meant"; readonly says: string; readonly hits?: readonly Blow[]; readonly coming?: readonly Blow[] };
/**
 * `bay` is absent where nobody knows it. `burns`: it goes to no bay, and nothing stops it. `in`: turns until it comes, for one that comes later.
 * `missile`: it is let go at the end of this turn and lands a turn later.
 */
export type Blow = Hit & { readonly bay?: number; readonly burns?: true; readonly in?: number; readonly missile?: true };

export type Hand = It & Face & {
  /** What it holds, each with the grip it has on that. */
  readonly on?: Holds;
  /** The words of its part as they are now, in numbers. */
  readonly now?: string;
  /** Why it can do nothing now. */
  readonly cannot?: string;
  /** The arm it is in, where that is no plain one. */
  readonly arm?: string;
};

export type Bay = {
  readonly n: number;
  readonly name: string;
  /** What stands before it, and how much it stops: a ship its hull, anything else its number. */
  readonly front?: It & { readonly n: number };
  /** `bleeds`: what it takes at every end of a turn. */
  readonly wound?: { readonly bleeds: number; readonly says: string; readonly by: Holds };
  /** What stands in its cubicles. `whole`: a container that nothing has struck. */
  readonly inside?: readonly (It & { readonly n: number; readonly whole?: true })[];
  /** Its free cubicles, by the numbers that acts call them by ("into cubicle 14"). */
  readonly free?: readonly number[];
};

/** `n`: what it hurts thrown and stops before a bay. */
export type Loose = It & { readonly n: number; readonly bay?: number; readonly by?: Holds; readonly says?: string };

export type Moved = It & {
  readonly bay: number;
  /** What the words of a hand give for it. */
  readonly gives?: readonly (It & { readonly says: string })[];
  /** Ships that would come loose. */
  readonly loose?: readonly It[];
  /** It is dragged there past the bays between. */
  readonly dragged?: true;
};

/** Up to where you can act again: what a ship had put off to the next turn is done by then, and new hands have not come yet. */
export type EndNow = {
  readonly happens: readonly string[];
  /** It ends the run: it kills you, or the city falls. */
  readonly dies?: true;
  /** That, or how it wins, in the words at the button. */
  readonly says?: string;
  /** Your blood after it, and the hull of the ships that are left. Who comes in stands in `later`. */
  readonly health?: Count;
  readonly foes?: readonly (It & { readonly hull: number })[];
  /** How many new hands come: the places they take decide it, where the two numbers differ. */
  readonly draws?: { readonly least: number; readonly most: number };
};

// ---------------------------------------------------------------------------
// Between two fights

/** On the chart (`map`), where you choose where to go. `offers`: a container can be eaten. */
export type AtChart = { readonly place: "map"; readonly offers?: readonly Offer[] };

/** The chart of an act. While you are at a stop with a page of its own it has only the stops ahead. */
export type Chart = {
  /** The stop you are at, the ways from it, and the stops you have made: you can sail through those. */
  readonly on?: string;
  readonly ways?: readonly Way[];
  readonly been?: readonly string[];
  /** The stops ahead, from the way in to the way out. You can go to one now if `acts` has it ("go:s3"). */
  readonly stops: readonly Stop[];
};
export type Way = { readonly to: string; readonly days: number };

/** What is left once days have gone by: lights, and by how much each ship's first blow of a turn is larger then, where that is more than now. */
export type Then = { readonly lights: number; readonly larger?: number };

export type Stop = {
  readonly id: string;
  /** "A fight", "A prison ship", "A dock", "The way out" and so on. */
  readonly kind: string;
  /** Who lies across the end of the act. Who waits anywhere else nobody is told. */
  readonly name?: string;
  /** Days from where you are, and the stop on the way that you must make first. */
  readonly days: number;
  readonly halts?: string;
  /** As you come there. `relit`: lights that come on for the containers you carry. `falls`: the city has fallen by then, and the run is lost. */
  readonly then: Then & { readonly relit?: number; readonly falls?: true };
  readonly ways: readonly Way[];
  /** Who has come back and waits there. */
  readonly returns?: string;
  /** What one can do there, and what else the chart says of it. */
  readonly says?: readonly string[];
  /** The blood that a day there gives; `lacks`: what you lack of yours as you come there, where that is less. */
  readonly heals?: { readonly blood: number; readonly lacks?: number };
  readonly fight?: StopFight;
};

export type StopFight = {
  /** How many ships wait there, by the people whose they are; "" where that is not known. Absent at a prison ship, of which nothing is told. */
  readonly ships?: readonly { readonly people: string; readonly n: number }[];
  /** The ships at the end of an act by name, where they are not the one that `Stop.name` has. */
  readonly named?: readonly { readonly name: string; readonly n: number }[];
  /** Who comes back there, with how much of the blood it took from you. */
  readonly back?: readonly { readonly name: string; readonly blood?: number }[];
  /** The last fight: the hull of its ship, and the lights with which the battle begins if you go now. */
  readonly last?: { readonly hull?: number; readonly says: string };
  readonly pays?: Pays;
  /** What holds there because of what you did before. */
  readonly begins?: string;
};

/** `leaves`: one wreck alone, and somebody aboard keeps it, so nothing is paid. */
export type Pays = { readonly leaves: "one"; readonly keptBy: string; readonly arm?: true; readonly prisoner?: Prisoner } | {
  /** Each wreck you hold gives one of these: one of so many parts, blood, or containers. `both`: blood and containers together. */
  readonly parts: readonly number[];
  readonly blood: number;
  readonly containers: number;
  readonly both?: true;
  /** Who aboard keeps the smallest wreck. */
  readonly keptBy?: string;
  /** You grow another arm. */
  readonly arm?: true;
  readonly prisoner?: Prisoner;
};
/** Who asks to come aboard, somebody nobody knows yet, or containers that lie there instead. */
export type Prisoner = Named | { readonly unknown: true } | { readonly containers: number };

/** A page that asks for an answer: each act of it that says more than its name stands in `offers`, and so does what can't be done now. */
export type Choice = {
  /** "reward": what a fight or a stop gives. "shop": a dock. "work": one of your own parts. "stop": any other. */
  readonly place: "reward" | "shop" | "work" | "stop";
  readonly page: "wrecks" | "aboard" | "arm" | "parts" | "dock" | "cut loose" | "better" | "leave" | "send out" | "use up" | "drift" | "wreck field" | "signal" | "between acts" | "outside the city";
  /** What is asked, and the rules of it. */
  readonly choose: string;
  readonly rule?: string;
  /** The wrecks you hold, and those that somebody aboard keeps. */
  readonly wrecks?: readonly { readonly name: string; readonly done?: string }[];
  readonly kept?: readonly { readonly name: string; readonly by: string }[];
  /** The part it is about: it needs a cubicle, or it gets better. */
  readonly part?: Part;
  /** Who comes back because of it. */
  readonly brings?: readonly string[];
  /** Hands that are full, of how many; what is lifted; cubicles that are lacking for it, and containers of it that would stay here. */
  readonly hands?: Count;
  readonly lifted?: readonly string[];
  readonly lacking?: number;
  readonly behind?: number;
  /** What it takes, once it is done. */
  readonly days?: number;
  readonly price?: number;
  /** The blood that comes back. */
  readonly blood?: number;
  readonly offers: readonly Offer[];
};

export type Offer = {
  /** The id of the act that takes it. Absent where nothing does now: then `cannot` has why, or it is only told of. */
  readonly act?: string;
  readonly cannot?: string;
  /** What it is, or who offers it, where no act says so. */
  readonly name?: string;
  /** What it gives, or is about: a part, somebody who comes aboard or an arm, blood (and how much you have then), containers. */
  readonly card?: Part;
  readonly thing?: Named;
  readonly blood?: number;
  readonly makes?: number;
  readonly containers?: number;
  readonly says?: string;
  /** What it takes: containers, days (and what is left then), hands. `next`: containers for the next one of its kind. */
  readonly price?: number;
  readonly days?: number;
  readonly then?: Then;
  readonly hands?: number;
  readonly next?: number;
  /** A cubicle is free again once this part is gone. */
  readonly frees?: true;
  /** A signal's choice: its price and its gain in words, who comes back because of it, and the parts and people it gives by name. */
  readonly costs?: string;
  readonly gains?: string;
  readonly brings?: readonly string[];
  readonly named?: readonly ({ readonly card: Part } | { readonly thing: Named })[];
};
