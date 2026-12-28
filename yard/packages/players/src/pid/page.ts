// All that a player of PUT IT DOWN can know at one moment of a run, as data: `put-it-down-session show --json` prints it, and
// tell.ts writes the screen out of it and out of nothing else. The outer shape and whatever has its name there is the one of every
// game (packages/protocol/src/page.ts); here stands what this game has of its own. page-of.ts makes it.
//
// - `id` is what the acts call a thing by: "w3" somebody or a crate, "c5" a key. Ids are given in the order in which things came. In
//   words whoever is here has a letter instead: "the boy C" is "w3".
// - Seats are 1 at his end to 9 at hers. Who has seat 5, the middle one, weighs on neither end.
// - An end hangs at a rung, and the lower it hangs the smaller is the number. People slide down to the lower end.
// - `want`: how much somebody wants the piano put down. At 0 he goes home.

import type { ActMap, Card, Count, Fight, OwnAct, OwnPage, Over, Run, Stop, Thing } from "../../../protocol/src/page.ts";

export type PidPage = OwnPage<PidRun, PidPlace, Building, PidAct>;
export type PidPlace = PidFight | Stairs | Offered | AtStop | Choosing | Over;

export type EndName = "his end" | "her end";
/** Somebody here, or a crate, by his number and as the acts call him. */
export type It = { readonly id: string; readonly name: string };
/** What was, or is, and what it will be. */
export type Goes = { readonly now: number; readonly then: number };

// ---------------------------------------------------------------------------
// What you have

/** `health` are your rungs, those of both ladders together. `relics` are the things on the lid. */
export type PidRun = Pick<Run, "act" | "difficulty" | "health" | "relics"> & {
  /** The floor you are on, counted through both acts, 0 in the street, and the same as the page says it. */
  readonly floor: number;
  readonly where: string;
  /** The minutes till noon, after the lift those till five, and that in words; absent once the run is over. In a fight those that its turns have taken are off already. */
  readonly money?: number;
  readonly clock?: string;
  /** What holds now that it is past that hour. */
  readonly noon?: string;
  readonly deck: { readonly n: number; readonly cards?: readonly Key[] };
};

/** What a key does, and `cost`: the black keys it takes; absent for one that can never be played. */
export type Face = { readonly cost?: Cost; readonly says: string };
/**
 * A key of the piano, which is a card: "+" behind its name once it is tuned. In your hand, and where you pick one, it is called as its acts
 * call it, with its number behind it where another is called the same; in your deck by its name alone.
 */
export type Key = Face & Pick<Card, "name"> & {
  /** Its number in your deck. A key on offer has none. */
  readonly id?: string;
  /** What it comes to with the keys of your deck, for one that counts them. */
  readonly comes?: number;
  /** What tuning would make of it; absent where it can't be tuned, or is told elsewhere. */
  readonly better?: Face;
  /** It is the same in all as this one, which stands before it: it does not matter which of them goes. */
  readonly like?: string;
};
export type Cost = { readonly his: number; readonly hers: number };

// ---------------------------------------------------------------------------
// A fight

export type PidFight = Pick<Fight, "place" | "name" | "turn"> & {
  readonly lift?: Lift;
  readonly corner?: Corner;
  /**
   * Everybody here, and every crate: those on the lid from his end to hers, then those on the floor at his end and at hers, then who sits
   * in the piano. On the floor whoever stands nearest to the end comes first: whoever falls off there falls on him.
   */
  readonly foes: readonly Body[];
  readonly behind?: Behind;
  /** What stands in the middle of the lid, behind everybody. It is in nobody's way and weighs on neither end. */
  readonly onLid?: readonly string[];
  readonly skateboard?: { readonly name: string; readonly end: EndName };
  /** Seats that a key counts or asks for. `says`: what holds there now. */
  readonly marked?: { readonly seats: readonly number[]; readonly says?: string };
  readonly blocked?: readonly Blocked[];
  /** His end and hers. */
  readonly ends: readonly [End, End];
  /** How many rungs a ladder has. */
  readonly ladder: number;
  /** By how many rungs one end hangs lower than the other, and which. */
  readonly slope: { readonly n: number; readonly down?: EndName };
  /** Pulls that are left this turn. One that moves nobody and no crate is none, and can be taken further or put back. */
  readonly throws: number;
  /** The piano gets heavier now, or as the turn ends. */
  readonly grows?: string;
  /** What keys count in this fight, and what holds for all of it. */
  readonly counts?: readonly Thing[];
  /** Who they are: everybody here and behind the doors, once for each kind. In the first turn, and in "all". */
  readonly kinds?: readonly Thing[];
  readonly hand: readonly HandKey[];
  /** By name, and never in their order. `hidden`: of so many nobody knows where they lie. What each does stands in the deck. */
  readonly piles: {
    readonly draw: { readonly n: number; readonly hidden: number; readonly cards: readonly Pick<Key, "name">[] };
    readonly discard: { readonly n: number; readonly cards: readonly Pick<Key, "name">[] };
  };
  readonly endNow: EndNow;
};

export type Body = It & {
  /** Who he is: "the man with his lunch". A crate is nobody: it has none, wants nothing, and has no `move`. */
  readonly kind?: string;
  readonly want?: number;
  /** Absent for who sits in the piano: he weighs on nobody. */
  readonly weight?: number;
  readonly at: Where;
  /** On which slopes he slides, from this one, up to that one if there is one. `now`: he has let go, so at any; on the floor too, for a pull can take him up onto the lid and on. */
  readonly slides?: { readonly from: number; readonly to?: number; readonly now?: true };
  /** What he does as the turn ends, and what he is like. "none": he does nothing. */
  readonly move?: { readonly is: "meant" | "none"; readonly says: string };
};
/** A seat of the lid, the floor at an end, or in the piano among its strings. */
export type Where = { readonly seat: number } | { readonly floor: EndName } | { readonly inside: true };

/** He does not slide to that end, however low it is pulled: `by` is in his way. */
export type Blocked = It & { readonly end: EndName; readonly by: It };

/** Who is still behind the doors: the next one, and at which end he gets on. `now`: as this turn ends, and whoever else comes with him stands in `endNow.comes`; else once somebody has gone home. */
export type Behind = {
  readonly name: string;
  readonly want: number;
  readonly end: EndName;
  readonly now?: true;
  /**
   * Those after him, one after the other. `hidden`: what each wants and where he gets on is seen when he is the next, for the page tells
   * their names alone. It tells all of it while whoever goes home takes others with him (If He Goes, I Go).
   */
  readonly after?: readonly ({ readonly name: string } & ({ readonly want: number; readonly end: EndName } | { readonly hidden: true }))[];
  readonly says: string;
};

/** An end of the piano. He holds his, and she hers. */
export type End = {
  readonly name: EndName;
  readonly rung: number;
  /** The black keys he, or she, can still spend this turn, and what every turn begins with. */
  readonly spends: { readonly now: number; readonly turn: number };
  /** It is taken up again for nothing this turn, however low it hangs. */
  readonly free?: true;
  /** What a crate under it carries there. */
  readonly crate?: number;
};

/** The lift, at her end, by one of its two ways. `lit` of its `squares` are lit. */
export type Lift =
  /** One lights for each weight on the floor there. `trips`: so many more, and it is won. */
  | { readonly is: "here"; readonly lit: number; readonly squares: number; readonly trips: number; readonly says: string }
  /** Who comes up in it as this turn ends stands in `endNow.comes`. */
  | { readonly is: "away"; readonly trips: number; readonly says: string }
  /**
   * It hangs under her end: so many rungs down now, and next turn. One lights for each rung it takes her end up. `heavier`: what the piano
   * weighs more at each end by that, for each ride, by now, and when this turn ends. `out`: who gets out of it next, in so many turns.
   */
  | { readonly is: "cage"; readonly lit: number; readonly squares: number; readonly hangs: Goes; readonly heavier: { readonly each: number; readonly now: number; readonly then?: number }; readonly says: string; readonly out?: { readonly name: string; readonly in: number } };

/**
 * The stairs' corner, the last fight of the second act: `round` of `bits` done. An end is at its mark at this rung or lower; `been`: which ends
 * have been there since it last came round.
 */
export type Corner = { readonly round: number; readonly bits: number; readonly mark: number; readonly been?: readonly EndName[]; readonly says: string };
/** What comes of it at the corner: an end that has been at its mark then and had not, or, once both have, so many of its bits round. */
export type Turns = { readonly been: readonly EndName[] } | { readonly round: number; readonly bits: number };

export type HandKey = Key & {
  /** What its words come to now; for a push the most that it can take, by a rule of thumb. What it does to whom stands in the `tried` of its acts, and that is exact. */
  readonly now?: string;
  /** Why it can't be played now. */
  readonly cannot?: string;
};

/** How ending the turn comes out: so many of your rungs break. */
export type TurnEnds = { readonly breaks: number; readonly over?: "won" | "lost" };
export type Then = It & ({ readonly home: true } | { readonly want?: Goes; readonly at?: Where });
/** What comes if you end the turn now. The page draws them pale where they are then. */
export type EndNow = TurnEnds & {
  /** Of those who are here: who goes home by it, who wants it more or less then, and who is somewhere else. */
  readonly who?: readonly Then[];
  /** Who comes, and each crate: out of a door, up with the lift, or put on by somebody. What one of them wants is seen when he is there, but for the one in `behind`. */
  readonly comes?: readonly (It & { readonly at: Where })[];
  readonly corner?: Turns;
  /** What his end has to bear, and hers. */
  readonly ends?: readonly [Bears, Bears];
};
export type Bears = {
  /** What weighs on it, and how much of that is the piano, `ride` of it for what the lift takes up as this turn ends. */
  readonly weighs: number;
  readonly piano?: number;
  readonly ride?: number;
  /** What it takes besides to lift it level again: 1 for each rung it hangs low. */
  readonly lifting?: number;
  readonly carries: number;
  /** It stands on the floor, which carries it, with everybody there. */
  readonly rests?: true;
  /** What nobody carries breaks so many rungs; absent where all is carried. */
  readonly breaks?: number;
  /** What he, or she, can carry next turn, for one turn. */
  readonly next?: number;
};

// ---------------------------------------------------------------------------
// What can be done

export type PidAct = OwnAct & {
  /** What the page shows of it before it is done; for the keys and pulls of a fight. */
  readonly tried?: Tried;
  /** A key for as many of them as you like, at more than one: the text says that they can be named together, and lists it for each alone. */
  readonly several?: true;
};

/** What comes of an act at once. Cards it draws are not told. */
export type Tried = {
  /** What slides off the lid and is gone. */
  readonly drops?: string;
  /** The push goes on to whoever sits right before him. */
  readonly handsOn?: { readonly from: It; readonly to: It };
  /** Crates that fall off. */
  readonly off?: readonly (It & { readonly end: EndName })[];
  /** For whom something changes. */
  readonly who?: readonly Becomes[];
  /** What is there now and was not before. */
  readonly comes?: readonly (It & { readonly at: Where })[];
  /** Those behind the doors who want it less by it. */
  readonly behind?: readonly { readonly name: string; readonly want: Goes }[];
  /** Who does not slide though it is steep enough for him, and who is in his way. */
  readonly stays?: readonly (It & { readonly by: It })[];
  /** A pull that moves nobody: it is no throw. */
  readonly free?: true;
  /** As `blocked` of the fight: those who are blocked by it and were not before. */
  readonly blocked?: readonly Blocked[];
  /** It goes down with these, or so many of its squares are lit then. */
  readonly lift?: { readonly takes: readonly It[] } | { readonly lit: number; readonly squares: number };
  /** Rungs of yours that the key itself breaks. */
  readonly breaks?: number;
  /** Everybody goes home at the lift, whatever they still want. */
  readonly home?: string;
  /** The fight is won by it, at once. */
  readonly wins?: true;
  /** So many squares of the cage are lit once it is level again, all together; absent where that is no more than now. */
  readonly squares?: number;
  /** At the corner, at once or as the turn ends. */
  readonly corner?: Turns;
  /** What ending the turn right after it comes to; absent where it wins. */
  readonly ends?: TurnEnds;
};

export type Becomes = It & {
  /**
   * `by`: what takes it off him, a slide of his own as "7 x 4": so many places times the slope, or times how hard a key pushes, and
   * once more times as often as a key has it count; anything else as its number and whose it is.
   */
  readonly want?: Goes & { readonly by?: readonly string[] };
  /** Where he comes to. `off`: he falls off that end. */
  readonly to?: { readonly seat: number } | { readonly off: EndName } | { readonly inside: true } | { readonly home: true };
  /** He sleeps, and wakes by it: so much more he wants it for that, which is in `want` already. */
  readonly wakes?: number;
  /** The boy jumps as it tips, and stays where he is. */
  readonly jumps?: true;
};

// ---------------------------------------------------------------------------
// Between two fights

/** On the stairs: you choose the next door of the `map`. */
export type Stairs = { readonly place: "map" };

/**
 * What is ahead of you in the building. `next`: the doors the stairs lead to from where you are; you can go to one now if `acts` has it
 * ("go:5a"). What waits at a hidden one is seen when you come to it; its kind says what it may be.
 */
export type Building = Pick<ActMap, "next"> & {
  readonly stops: readonly (Pick<Stop, "id" | "kind" | "to" | "hidden"> & { readonly floor: number })[];
  /** What each kind of door is, and what comes after a fight there. */
  readonly kinds: readonly (Thing & { readonly pays?: string })[];
};

/** Keys, or things for the lid, of which you take one or none. */
export type Offered = { readonly place: "reward"; readonly choose: string; readonly rule?: string; readonly offers: readonly Offer[] };
/** An open door where things can be had for minutes, a floor where nobody is home, or somebody with an offer. */
export type AtStop = { readonly place: "shop" | "stop"; readonly page: "shop" | "rest" | "event" | "on"; readonly name: string; readonly says: string; readonly offers: readonly Offer[] };
/** A question which key of your deck it shall be, `left` of them. `better` stands with each where it is to be tuned. */
export type Choosing = { readonly place: "work"; readonly choose: string; readonly left: number; readonly cards: readonly Key[] };

export type Offer = ({ readonly card: Key } | { readonly thing: Thing } | { readonly name: string }) & {
  /** The id of the act that takes it. Absent where nothing does now: `cannot` has why. */
  readonly act?: string;
  readonly cannot?: string;
  /** The minutes it takes, and that these are fewer than elsewhere. */
  readonly price?: number;
  readonly sale?: true;
  /** What somebody's offer takes and gives, and the key or the thing that it names. */
  readonly costs?: string;
  readonly gains?: string;
  readonly named?: readonly ({ readonly card: Key } | { readonly thing: Thing })[];
  /** It can be done so many times. */
  readonly times?: number;
};
