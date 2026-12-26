// All that a player of PONDEROUS can know at one moment of a run, as data: `broadside-session show --json` prints it, and tell.ts
// writes the screen out of it and out of nothing else. The outer shape and whatever has its name there is the one of every
// game (packages/protocol/src/page.ts); here stands what this game has of its own. page-of.ts makes it.
//
// - "her" is the ship you play and "him" the captain across from her. A small one has its number behind its name, "Fighters s3" and
//   "Chaser f1", by which the acts call it; the number goes by when it came.
// - A place is told from the middle of her as she lies now, with her bow ahead. When she has gone or swung the same space has other numbers.
// - `in` counts turns: 0 is this End turn, 1 the one after it.
// - A number without a word is in the unit of its name: hull, steel, orders, spaces, turns.

import type { Card, Count, Fight, Over, OwnAct, OwnPage, Run, Thing } from "../../../protocol/src/page.ts";

export type ShipPage = Omit<OwnPage<ShipRun, ShipPlace, Chart, ShipAct>, "named"> & {
  /** In a fight: the cards that are named here and do not lie in her hand, each once. */
  readonly named?: readonly { readonly card: ShipCard }[];
};
export type ShipPlace = ShipFight | AtStop | (Over & { /** Who was there last. */ readonly against?: string });

export type ShipAct = OwnAct & {
  /** The card of her hand ("1.2") or the ship that is out ("s3") which does it. */
  readonly who?: string;
  /** Where to, to whom, or which: the last words of `says`. Acts that differ in nothing else and come to the same stand in one line of the text. */
  readonly to?: string;
  /** The space a ship is sent to, and what a Hauler takes along there. */
  readonly where?: Spot;
  readonly along?: string;
  /**
   * In a fight: what the turn comes to otherwise than as things stand (`endNow`), as the page draws it while the order is held there.
   * Those of `unlisted` and `alike` have it with `--does` alone. Then `does` has what an order brings at once, where that is anything.
   */
  readonly comes?: readonly string[];
  /** Where a ship that is laid lies once the turn is over; absent for one that is gone by then. */
  readonly lies?: Spot;
  /** A free space of which the page says nothing by itself, and so the text does not list it, and says that such can be named. It is a choice of its own, unlike one that is `alike`. */
  readonly unlisted?: true;
};

/** So many spaces ahead of the middle of her and so many to her starboard. Below 0: astern, and to port. */
export type Spot = { readonly ahead: number; readonly starboard: number };
/** Which way a bow points, seen from her. */
export type Heading = "her way" | "to her starboard" | "against her" | "to her port";
export type Side = "port" | "starboard" | "bow" | "stern";
/** How somebody lies: the middle, which way about, and every space. */
export type Lies = { readonly at: Spot; readonly heading: Heading; readonly cells: readonly Spot[] };
/** A thing of the board by its number, and by the name that has the number in it. */
export type It = { readonly id: string; readonly name: string };

/** `family`: Small Craft, Escorts, Ordnance; a card that belongs to none has neither that nor a rarity. `better`: what refitting it makes of it. */
export type ShipCard = Omit<Card, "id" | "better" | "symbols" | "stays"> & { readonly family?: string; readonly better?: Omit<ShipCard, "better"> };
/** A part that hangs at one of her bays, or his. */
export type Part = Thing & { readonly bay?: string };

// ---------------------------------------------------------------------------
// What she has

/** `health` is her hull and `relics` her parts. `day` is the stop she is at, 0 before the first. `money`, her steel, and `deck` are absent in a fight, `day` and all else are there. */
export type ShipRun = Pick<Run, "act" | "day" | "difficulty" | "health"> & {
  readonly game: string;
  /** How many acts there are, what this one is called, and how many stops it has before the captain at its end. */
  readonly acts: number;
  readonly actName: string;
  readonly stops: number;
  readonly money?: number;
  readonly deck?: { readonly n: number; readonly cards: readonly ShipCard[] };
  readonly relics?: readonly Part[];
  /** What the next fight will begin with. */
  readonly begins?: readonly string[];
};

// ---------------------------------------------------------------------------
// A fight

export type ShipFight = Pick<Fight, "place" | "name" | "turn"> & {
  /** When it is over by itself, and who has won then. */
  readonly lasts: string;
  readonly you: Her;
  /** The captain first, where there is one, and then the small ones. */
  readonly foes: readonly (Captain | Small)[];
  /** The ships that are out. */
  readonly ships?: { readonly hers?: readonly Out[]; readonly his?: readonly Out[] };
  /** Torpedoes and mines. */
  readonly loose?: readonly Loose[];
  /** Shots that are told already and come down: `damage` at each of these spaces. */
  readonly shots?: readonly { readonly by?: string; readonly in: number; readonly damage: number; readonly cells: readonly Spot[] }[];
  /** Small foes who come. */
  readonly later?: readonly { readonly name: string; readonly size: number; readonly in: number; readonly cells: readonly Spot[]; readonly rules?: readonly Thing[] }[];
  readonly rubble?: { readonly cells: readonly Spot[]; readonly says: string; /** It moves a space every turn. */ readonly goes?: Heading };
  /** What pulls: `reach` is how far from its middle. */
  readonly mass?: { readonly name: string; readonly says: string; readonly at: Spot; readonly cells: readonly Spot[]; readonly reach: number };
  /** By name. `hidden`: how many of her cards nobody knows the order of. */
  readonly piles: { readonly draw: Pile & { readonly hidden: number }; readonly discard: Pile; readonly gone: Pile };
  readonly endNow: EndNow;
  /** What comes after it: absent where the fight is over by then. */
  readonly after?: After;
  /** What is to come at her or at a ship of hers, and what of hers makes it less: `less` has the ids of acts, those of one list to be done together. */
  readonly threats?: readonly { readonly name: string; readonly damage: number; readonly less?: readonly (readonly string[])[] }[];
  readonly hand: readonly HandCard[];
};

export type Pile = { readonly n: number; readonly cards?: readonly { readonly name: string }[] };

/** `cost` is what it costs now, and `costs` what it costs otherwise, where the two are not the same. */
export type HandCard = ShipCard & { readonly id: string; readonly costs?: number };

/** What a great ship has, hers and his. */
type Great = Lies & {
  /** Ships of it that are out, on their way out too, and how many can be. */
  readonly out: Count;
  /** So many spaces ahead a turn. */
  readonly speed: number;
  readonly armor?: Readonly<Record<Side, { readonly now: number; /** What it had, where some of it is gone. */ readonly most?: number }>>;
  /** What is ordered already. */
  readonly ordered?: readonly { readonly says: string; readonly in: number }[];
  /** Where it lies when this turn is over. */
  readonly then?: Lies;
  readonly bays: readonly Bay[];
  readonly tube?: Bay;
};

/** Her: her hull and her parts stand in `run`. */
export type Her = Great & {
  /** Her orders: what is left, and what a turn gives. */
  readonly energy: { readonly now: number; readonly turn: number };
  /** Why Fire can't be ordered. */
  readonly noFire?: string;
};

/**
 * What the page hides of him is not here: which cards of his deck he holds (`holds` says how many), and whether and which way he
 * has ordered to swing (`turns`, with `sealed`).
 */
export type Captain = Great & {
  readonly is: "captain";
  readonly id: "him";
  readonly name: string;
  readonly health: Count;
  readonly holds: number;
  /** In the turn after this one he goes on or swings to one of these. `sealed`: he has ordered it, and nobody sees which. */
  readonly turns?: { readonly to: readonly ("port" | "starboard")[]; readonly sealed?: true };
  /** What else he can do then, in the open, if he has these. */
  readonly could?: readonly { readonly goes?: number; readonly turns?: "port" | "starboard"; readonly with: readonly string[] }[];
  readonly parts?: readonly Thing[];
  readonly gets?: { readonly in: number; readonly parts: readonly Thing[] };
  /** What stands in his bar. */
  readonly statuses?: readonly (Thing & { readonly n?: number; readonly in?: number })[];
  /** The rule that he alone has: the spaces it is about, and what is there. */
  readonly rule?: { readonly says: string; readonly cells: readonly Spot[] };
  readonly arms?: readonly { readonly side: Side; readonly there: boolean }[];
  /** How he fights, and all the cards that he can have. Told on the first turn, and in "all". */
  readonly says?: string;
  readonly deck?: readonly string[];
  /** In "all": what could reach each side of him this turn: as things stand, with all that is out, and what each of those adds. */
  readonly brings?: readonly { readonly side: Side; readonly armor: number; readonly now: number; readonly all: number; readonly by?: readonly { readonly name: string; readonly damage: number }[] }[];
};

export type Small = It & {
  readonly is: "small";
  readonly heading: Heading;
  readonly cells: readonly Spot[];
  /** So much in one turn breaks it, and so much reaches it this turn as things stand. */
  readonly size: number;
  readonly reached: number;
  /** So much more breaks it, where hits of before count still. */
  readonly left?: number;
  /** `opens`: a closed one is open in the turn in which it strikes, and so much breaks it then. */
  readonly shell?: "closed" | "open";
  readonly opens?: number;
  readonly rules?: readonly Thing[];
  /** What it does this turn, as things stand. "idle": it would, and nothing comes of it. */
  readonly move: { readonly is: "none" } | { readonly is: "idle"; readonly says: string; readonly why: string } | { readonly is: "meant"; readonly says: string; readonly hits?: readonly Strike[] };
  /** When it does it, where that is not this turn. */
  readonly next?: { readonly says: string; readonly in: number };
  /** It can't move: for so many `turns`, or from the turn after. */
  readonly held?: { readonly in: number; readonly turns?: number };
  /** What becomes of it when this turn ends; with neither it stays. */
  readonly ends?: string;
  readonly then?: readonly Spot[];
};

/** Whom a small one hits, as `Blow` has it, and with how much: `endNow.blows` has what comes of it. `breaks`: that is the end of it. `stopped`: by whom. */
export type Strike = { readonly who: string; readonly part?: string; readonly damage?: number; readonly breaks?: true; readonly stopped?: string };

export type Out = It & {
  readonly at: Spot;
  /** Whom it is with, and at which part of a great ship. */
  readonly with?: { readonly who: string; readonly part?: string };
  /** Its hull, for one that has more than 1 or has lost some. */
  readonly health?: Count;
  /** Turns of fuel. */
  readonly fuel?: number;
  /** How far she can send it, for hers: `sent` was sent this turn, and can be sent anew. */
  readonly goes?: number;
  readonly sent?: true;
  /** It has done its work this turn. */
  readonly done?: true;
  readonly twice?: true;
  /** It can't move, or from the turn after. */
  readonly held?: { readonly in: number };
  readonly inRubble?: true;
  /** What it does this turn; absent: nothing. */
  readonly does?: string;
  /** What becomes of it when this turn ends; with neither it stays. */
  readonly ends?: string;
  readonly then?: Spot;
};

export type Loose = It & {
  readonly hers?: true;
  readonly at: Spot;
  /** For one that runs. */
  readonly heading?: Heading;
  readonly way?: Way;
  /** How many hits it takes to stop it, where that is not one. */
  readonly hits?: number;
  /** How often a torpedo can still turn; absent: it goes straight on. */
  readonly turns?: number;
  /** It is gone when the turn ends. */
  readonly lost?: true;
  readonly rules?: readonly Thing[];
};

/**
 * The way of a torpedo. `runs`: where it is at the end of this turn and of the next two, as far as it goes. `meets`: whom, as things stand; absent: nobody.
 * Against a captain it hangs on his swing: then `his` has each way that he may go.
 */
export type Way = { readonly runs?: readonly Spot[]; readonly meets?: Meets; readonly his?: readonly { readonly turns?: "port" | "starboard"; readonly meets?: Meets }[] };
/** `side`: of him, where it can be told. */
export type Meets = { readonly who: string; readonly side?: Side; readonly in: number; readonly damage?: number };

export type Bay = {
  /** As the ids of acts have it. */
  readonly id: number | "bow";
  readonly name: string;
  readonly cells: readonly Spot[];
  readonly holds?: Held;
  /** The gun in it has fired and is not loaded. */
  readonly fired?: string;
  /** Why nothing can be laid in it now. */
  readonly shut?: string;
};
/** What lies in a bay. `stays`: it can't go out as this turn ends. */
export type Held = { readonly name: string } & (
  | {
      readonly is: "gun";
      readonly brings: number;
      /** Hers: whom it goes off at this turn, with nobody where none comes before it. `fire`: only once Fire is ordered. Absent: it does not go off, and Fire can't be ordered now. */
      readonly goesOff?: { readonly at?: readonly string[]; readonly fire?: true };
    }
  | { readonly is: "torpedo"; readonly way?: Way; readonly stays?: true }
  | { readonly is: "ship"; readonly goes?: Spot; readonly stays?: true }
  | { readonly is: "mine" | "ball" }
);

/** What the end of this turn brings, as things stand. */
export type EndNow = {
  /** "away": he, or they, get away. */
  readonly over?: "won" | "lost" | "away";
  /** Where the fight is lost by it: an order can still save her. */
  readonly saves?: boolean;
  /** Her hull after it, and his. */
  readonly health: Count;
  readonly foes?: readonly (It & { readonly hull: number })[];
  /** Everything that is hit. */
  readonly blows?: readonly Blow[];
  /** Ships and foes that are gone by it; `by`: whose work it is. */
  readonly gone?: readonly { readonly name: string; readonly hers?: true; readonly by?: string }[];
  /** Foes who leave. */
  readonly leaves?: readonly string[];
};
/** `who`: "her", "him", or the name of a small one. `short`: so much more, and something would come of it. */
export type Blow = {
  readonly who: string;
  readonly part?: string;
  readonly damage?: number;
  readonly short?: number;
  readonly by: readonly string[];
  readonly stops?: string;
  /** Cards that lie there and are lost. */
  readonly lost?: readonly string[];
};

/** The turn after this one. `damage`: the most that it can take from her hull, `least` what is on its way already. */
export type After = {
  readonly damage: number;
  /** `damage` is the most that the game has found of what he can do. It tries many of his orders and not all, so now and then he takes more. */
  readonly searched?: true;
  readonly least?: number;
  /** That is all she has left. */
  readonly dies?: true;
  readonly at?: readonly { readonly part: string; readonly damage: number; readonly least?: number; readonly by?: readonly string[] }[];
  /** The most, by the way he swings. */
  readonly turns?: readonly { readonly to: "port" | "starboard"; readonly damage: number }[];
  /** What is lost with it as things stand: ships that are crushed, hers and others, and what lies at a bay of hers. A name without a number is of one that has yet to go out. */
  readonly lost?: readonly ({ readonly name: string; readonly hers?: true } | { readonly bay: string })[];
  /** What the turn after that takes, as things stand. */
  readonly then?: readonly { readonly part: string; readonly damage: number }[];
};

// ---------------------------------------------------------------------------
// Between two fights

/** The map of an act: rows of stops, of which she comes to one after the other. */
export type Chart = {
  readonly rows: number;
  /** The stop she is at, in a fight too; absent before the first, and at the end of the act. */
  readonly on?: string;
  /** The stops she can come to next, and those she has ordered: the next one, and the one after it. */
  readonly next: readonly string[];
  readonly course?: { readonly next?: string; readonly then?: string };
  /** What holds in every fight of the act. */
  readonly ground?: string;
  /** Those she can still come to. */
  readonly stops: readonly Stop[];
  /** Who waits behind the last row, what lies behind him, and who is the last one of the run. */
  readonly end: { readonly name: string; readonly far?: true; readonly captain: AheadCaptain };
  readonly behind?: { readonly act: string; readonly last: string };
  /** What those do who fight at the stops that are told in full. */
  readonly foes?: readonly Thing[];
};

export type Stop = {
  /** Its row and its lane: "4b". */
  readonly id: string;
  readonly kind: "fight" | "captain" | "signal" | "wreck" | "quiet" | "yard";
  readonly name: string;
  /** Absent: the end of the act. */
  readonly to?: readonly string[];
  /** It is more than two stops off, and only its name is told; "all" has the rest. */
  readonly far?: true;
  readonly says?: string;
  /** Who comes in a fight, and after which turn. */
  readonly fight?: { readonly comes: readonly { readonly after: number; readonly names: readonly string[] }[]; readonly pays: { readonly money: number; readonly mends?: number; readonly family: string } };
  readonly captain?: AheadCaptain;
  readonly signal?: { readonly name: string; readonly choices?: readonly { readonly name: string; readonly costs: string; readonly gives: string }[] };
  /** What lies in a wreck, and the hull that each further look costs. What such a look finds is hidden until it is paid for. */
  readonly wreck?: { readonly money?: number; readonly name?: string; readonly hull?: number; readonly card?: ShipCard; readonly thing?: Thing; readonly looks?: readonly number[] };
};
export type AheadCaptain = {
  readonly says: string;
  readonly health?: number;
  /** He has what she left behind, or the deck and the parts of the last ship you lost. */
  readonly has?: "left behind" | "the last ship";
  readonly parts?: readonly Thing[];
  readonly deck?: readonly string[];
  readonly pays?: { readonly money?: number; readonly says: string };
};

/** Where she lies between two fights. What is chosen here is done when she goes, and can be chosen otherwise until then. */
export type AtStop = {
  /** "reward": what a fight, an act or the start gives. "shop": a foundry. "stop": any other. */
  readonly place: "reward" | "shop" | "stop";
  /** Which stop it is; absent before the first of an act. */
  readonly id?: string;
  readonly name?: string;
  /** Her hull and her steel with what is chosen, where that is not what she has. */
  readonly then?: { readonly health: number; readonly money: number };
  /** The fight that is just over: `away`, they or he got away. */
  readonly won?: { readonly over: "all" | "captain" | "away"; readonly who?: string; readonly money?: number; readonly mended?: number; readonly taken?: readonly string[]; readonly jammed?: number };
  /** The act that lies behind her. */
  readonly behind?: string;
  readonly signal?: string;
  /** What was found in the wreck so far. No hull: it is paid for already. */
  readonly finds?: readonly { readonly name?: string; readonly money?: number; readonly hull?: number; readonly taken?: true }[];
  /** Hours: what is left of how many, and what the others are used for. */
  readonly hours?: Count & { readonly done?: readonly string[] };
  /** No more hull than this can be reached here. */
  readonly roof?: number;
  /** What it costs in steel to strike a card off. */
  readonly strike?: number;
  readonly chosen?: readonly string[];
  /** New parts, and where each hangs; without a bay all six are full, and one comes off for it. */
  readonly hangs?: readonly { readonly name: string; readonly bay?: string; readonly says?: string }[];
  /** All that must still be chosen before she can go, as things stand: an answer can ask something more. */
  readonly asks?: readonly string[];
  /** Why she can't go now: then "sail:" is not among the acts. */
  readonly stays?: string;
  readonly offers: readonly Offer[];
};

/** What stands beside an act. */
export type Offer = {
  /** The id of the act that takes it. Absent where nothing does now, and `cannot` has why. */
  readonly act?: string;
  readonly cannot?: string;
  readonly name?: string;
  /** What it is, or for `makes`, what a card becomes. */
  readonly card?: ShipCard;
  readonly thing?: Thing;
  readonly makes?: ShipCard;
  /** What it takes: steel (`each`: for every hull), hull (or `paid` for already), an hour. */
  readonly price?: number;
  readonly each?: number;
  readonly hull?: number;
  readonly paid?: true;
  readonly hours?: number;
  /** The hull it gives back. */
  readonly mends?: number;
  /** The hull that his yard crew mends. */
  readonly crew?: number;
  /** A choice of a signal, in words. */
  readonly costs?: string;
  readonly gives?: string;
  /** A further look into a wreck, in hull. `now`: it is done with this act, and can't be taken back. */
  readonly look?: { readonly hull: number; readonly now?: true };
  /** She is turned off her way for so much hull. */
  readonly turned?: number;
  /** A bay for a part: what comes off for it and stays behind, or that it is free. */
  readonly off?: string;
  readonly free?: true;
  readonly says?: string;
};
