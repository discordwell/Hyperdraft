// What a run is made of. Everything here is plain JSON: a state is saved, copied and compared as it stands.

import type { Dice } from "./dice.ts";
import type { Habit, Since } from "./fight-door.ts";
import type { About, AboutKind } from "./about.ts";
import type { Had } from "./fresh.ts";

// ---------------------------------------------------------------------------
// Verbs in use: the one language of cards, people, arms, things and signals.

export type Json = string | number | boolean | null | readonly Json[] | { readonly [key: string]: Json };

/** A verb with its numbers: `{ v: "containers", n: 2 }`. */
export type Use = { readonly v: string; readonly [param: string]: Json };

/** The numbers people and arms may bend, by name. The run reads its own; the fight is handed them all and reads its own. */
export type Rules = Record<string, number> & {
  /** Parts a wreck shows beyond the usual two or three. */
  shown: number;
  /** What eating a wreck gives, as a share of the usual. */
  eat: number;
  /** Containers a stripped wreck gives. */
  strip: number;
  /** What lying in quiet water heals, as a share of the usual. */
  heal: number;
  /** Containers added to the price of every deal in a port (less than 0: cheaper; no price falls under 1). */
  price: number;
  /** Grown parts to choose from in quiet water. */
  grown: number;
  /** More than 0: a wreck she eats is stripped as well. */
  feasts: number;
  /** More than 0: in quiet water a part that has grown further can grow its other way too, for so many days more. */
  bothWays: number;
  /** What foes' hits do, as a share of Hard's. */
  foeHits: number;
  /** What foes' hull is multiplied by. */
  foeHull: number;
};

// ---------------------------------------------------------------------------
// Content: what a card, a person, an arm, a foe, a signal is. No names and no sentences: those are found by id.

export type Rarity = "starter" | "common" | "uncommon" | "rare" | "burden";
/** The rarities a part can be shown at. */
export type Shown = "common" | "uncommon" | "rare";

/** `start`: she set out with it, and it takes no rack. `taken`: off a wreck. `grown`: her own, from quiet water. */
export type Family = "start" | "taken" | "grown";

/** How a part grew further: its own way, or the metal's. */
export type Way = "own" | "metal";

/** What a part is as it stands in a fight: its grip, how many of her places it takes, and its words. */
export type Face = { /** What growing this way is called; empty for the part as it is. */ readonly called: string; readonly grip: number; readonly places: number; readonly text: string };

/** A part, as far as the run knows it. It is a hand in a fight and a place on her body; what it does there is the fight's. */
export type Card = Face & {
  readonly name: string;
  readonly rarity: Rarity;
  readonly family: Family;
  /** What it looks like on her: a name in the ship's `KINDS`. */
  readonly looks: string;
  /** What this part does that no other does: for whoever adds the next one. */
  readonly job: string;
  /** What it is once it has grown further, each of its two ways. Null: it cannot. */
  readonly ways: Readonly<Record<Way, Face>> | null;
  /** What it is once it has grown both ways. */
  readonly both: Face | null;
};

/** `plain`: in lifeboats and ports, and by a signal that names them. `ship`: locked up in the one ship that `frees` them. `signal`: only by the signal that names them. */
export type Tier = "plain" | "ship" | "signal";

/** What somebody aboard can wait for between fights. `gained`: they come aboard themselves. */
export type Moment = "gained" | "stop" | "day" | "fightWon" | "hardWon" | "grafted" | "eaten" | "stripped" | "furthered" | "wentHome" | "port" | "dealt" | "quiet" | "healed" | "signal" | "actBegun";
export type Hook<U extends Use = Use> = {
  readonly on: Moment;
  /** Only every so many times; absent, each time. */
  readonly every?: number;
  readonly does: readonly U[];
};

/** A rule with its words: every `{x}` in them is printed from `n`. */
export type Worded = { readonly n: Readonly<Record<string, number>>; readonly text: string; /** What it asks for that. */ readonly asks?: { readonly text: string } };
/** What somebody does between fights. */
export type RunRule<U extends Use = Use> = Worded & {
  /** What holds as long as they are aboard. */
  readonly always?: readonly U[];
  readonly when?: readonly Hook<U>[];
};

/** Somebody who came aboard. Their rule is the fight's or the run's. */
export type Person<U extends Use = Use> = {
  readonly tier: Tier;
  /** What they look like on her: a name in the ship's `KINDS`. */
  readonly looks: string;
  /** One of the few who change a whole run. */
  readonly great?: true;
  /** The acts they can be met in; absent, all. */
  readonly acts?: readonly number[];
  readonly fight?: Worded;
  readonly run?: RunRule<U>;
};

/** A kind of arm, which is a place for a hand. `plain` is what she sets out with. */
export type Arm<U extends Use = Use> = {
  readonly looks: string;
  /** The act whose boss leaves it. */
  readonly boss?: number;
  readonly fight?: Worded;
  readonly run?: RunRule<U>;
};

/** A kind of foe, as far as the run knows it: what is its own. What it does is the fight's. */
export type Foe = {
  /** Card ids: a wreck shows one of these, and others beside it (`Book.beside`). */
  readonly parts: readonly string[];
  /** Nobody is in it, or it is a piece of another ship: no event is about it (`about.ts`). */
  readonly empty?: true;
  /** How many wrecks it leaves as it breaks. `more`: it calls others. */
  readonly wrecks: 0 | 1 | "more";
  /** Who is locked up in it. A hard ship that names nobody frees a stranger. */
  readonly frees?: string;
  /** Who comes back for the blood it has cost her (`Group.back`): itself, or whoever sent it. Left out: nobody does. */
  readonly back?: string;
};
/** Who is locked up in the ships of a stop. A stranger: who it is, nobody knows yet. `containers`: what lies there instead when nobody is left to meet. */
export type Prisoner = { readonly is: "person"; readonly id: string } | { readonly is: "stranger" } | { readonly is: "containers"; readonly n: number };

export type Rank = "fight" | "hard" | "boss";

export type Group = {
  readonly act: number;
  readonly rank: Rank;
  /** Mild enough to stand next to the gate. */
  readonly soft?: boolean;
  /** So many fights at least lie before it on every way there. */
  readonly late?: number;
  /** The ship in it that asks for something the first hands do not have: two groups with the same one ask for the same (asked for so, 2026-12-24). */
  readonly asks?: string;
  /** Foe ids. */
  readonly foes: readonly string[];
  /** These are not there as the fight begins: each comes in with its turn (asked for so, 2026-12-23: not all of them at once, in about every third fight). */
  readonly arrives?: readonly Arrives[];
  /** Who stands there on Hard instead, and with which turn they come: the whole of it, so whoever is left out is not there (asked for so, 2026-12-24). Read through `groupOn` (rules/reckon.ts). */
  readonly hard?: { readonly foes: readonly string[]; readonly arrives?: readonly Arrives[] };
  /** So many ships come back in it: those that have cost her the most blood in this run, the worst last. Where fewer have, these (asked for so, 2026-12-23). On Hard every one with a name that she has broken, and so many at the least (`comesBack`; asked for so, 2026-12-24). */
  readonly back?: readonly string[];
};
/** A ship that comes back, and what it did: the blood it has cost her in this run, and how many turns the last fight took in which it stood; none: nobody wrote that down. */
export type ComesBack = { readonly kind: string; readonly blood: number; readonly turns?: number };
/** `foe`: its place among the foes of the group. `turn`: the turn it is there for the first time. */
export type Arrives = { readonly foe: number; readonly turn: number; /** Its blow that takes turns to come has had them by then: it lands in the turn the ship comes (asked for so, 2026-12-24). */ readonly ready?: true };

export type Choice<U extends Use = Use> = { readonly id: string; readonly price: readonly U[]; readonly gain: readonly U[]; /** Only where the event is about one, or only where it is not (`Signal.about`). */ readonly needs?: AboutKind; readonly lacks?: AboutKind; /** What has happened, and is no offer: where one stands nothing can be passed by, and it can always be pressed. */ readonly must?: true };

/** How a fight begins, because of what was done at a stop. The first three are prices, the others gains. All tell in the next fight, but `weak` waits for the act's boss. */
export type Begin = "seen" | "tired" | "wounded" | "unseen" | "rested" | "weak";

/**
 * Something the wiki cannot tell, shown from now on. `lifeboat`: all who sit in the next one. `ports`: what every port
 * ahead in this act wants. `graveyard`: what lies in the next one. `weak`: where the act's boss is thin, so that the first
 * hand on it there counts double.
 */
export type Known = "lifeboat" | "ports" | "graveyard" | "weak";

/** Where somebody who comes back can stand: never at a signal, which is always a new one (asked for so, 2026-12-24). */
export type Meets = Exclude<StopKind, "gate" | "signal" | "boss">;
/** When somebody comes back: in the next act, or so many days later in this one. `at`: the kind of stop they are met at, the best first. */
export type Back = { readonly when: "act" | number; readonly at: readonly [Meets, ...Meets[]] };
/** What an event may ask for before it comes: a part off a wreck (`taken`), a container (`cargo`), anybody aboard (`person`), or somebody by their id. */
export type Needs = string;

/** A signal: a short story with a choice. */
export type Signal<U extends Use = Use> = {
  /** The acts it comes in; absent, all. */
  readonly acts?: readonly number[];
  /** A page of the event with that id, reached by a choice there (`leads`, `risk`) and never by itself. */
  readonly inside?: string;
  /** It comes only to a ship that has one: a part off a wreck, somebody aboard. */
  readonly needs?: Needs;
  /** Not before this day of the run. */
  readonly day?: number;
  /** Only in a run that one of these ends: its painting shows that ship. */
  readonly last?: readonly string[];
  /** Or because somebody went home, the first time anybody does: one of those that have this (`leaver`, rules/returns.ts). */
  readonly orHome?: true;
  /** What of this run it is about: settled as she comes to it (`about.ts`). */
  readonly about?: readonly AboutKind[];
  readonly choices: readonly Choice<U>[];
} & ({ readonly after?: undefined; readonly back?: undefined } | {
  /** It comes for a promise made at another signal and never by itself. */
  readonly after: string;
  readonly back: Back;
});

/** Something in a graveyard that is not a part. Parts lie there too, and want hands by their rarity. */
export type Salvage<U extends Use = Use> = { readonly acts?: readonly number[]; readonly hands: number; readonly does: readonly U[] };

/** Somebody in a port who wants containers for one particular thing. Nobody is met in two ports. */
export type Trader = { readonly sells: DealKind };
export type DealKind = "part" | "person" | "surgery" | "blood";

// ---------------------------------------------------------------------------
// The chart of an act.

/** `gate` is where she comes in; it is spent from the start. */
export type StopKind = "gate" | "fight" | "hard" | "port" | "quiet" | "lifeboat" | "graveyard" | "signal" | "boss";

export type Lane = { readonly to: string; /** 1 to 3. */ readonly days: number };

export type Stop = {
  readonly id: string;
  /** From the left, 0 to 1. The chart is `SHAPE` (rules/chart.ts) times as wide as it is high, and lanes were measured so. */
  readonly x: number;
  /** From the top, 0 to 1. */
  readonly y: number;
  readonly kind: StopKind;
  /** Who stands there, for `fight`, `hard` and `boss`: a group's id. Null for every other kind. */
  readonly group: string | null;
  /** Both ends of a lane have it. */
  readonly lanes: readonly Lane[];
};

export type Chart = { readonly stops: readonly Stop[] };
/** Somebody who has come back, by the signal they are met with, the act that was chosen in, and the stop they stand at. Some runs of 2026-12-24 were saved without the act: it was an earlier one. */
export type Returned = { readonly id: string; readonly act?: number; readonly stop: string; /** What it was about when she chose that. */ readonly about?: About };
/** What a choice says of whoever it brings back: the act, the days until then where it is in this one, and the kind of stop. */
export type Coming = { readonly id: string; readonly act: number; readonly days: number | null; readonly at: Meets };
/** A stop that was made, as it is remembered at the end. */
export type Passed = { readonly act: number; readonly kind: StopKind; readonly group: string | null };

// ---------------------------------------------------------------------------
// The run.

export type Difficulty = "regular" | "hard";

export type CardInDeck = {
  readonly uid: string;
  readonly id: string;
  level: 0 | 1;
  /** Which way it grew further; null at level 0. */
  way: Way | null;
  /** It has grown its other way as well. */
  both?: true;
  /** Days that she has fed it since it grew: it goes on growing (`grewBy` in rules/plus.ts). Left out: none. */
  fed?: number;
  /** Where it joined her: `start`, a foe's id, `port`, `quiet`, `graveyard`, or a signal's id. All but `start` take a rack. */
  readonly from: string;
};

/** A person aboard, with what they count. */
export type Held = { readonly id: string; readonly counts: Record<string, number> };

/** A part on offer. */
export type CardOffer = { readonly id: string; readonly level: 0 | 1; readonly way: Way | null };

/** A part that is away: neither in the deck nor in a cubicle until `back`, the day it joins her again. `gives`: it brings one of these then, and nobody knows which. */
export type Out = { readonly card: CardInDeck; readonly back: number; gives: readonly (readonly Use[])[] };

/** What was done with a wreck. */
export type Fate = "graft" | "eat" | "strip";

/** `at`: the cubicle it was stowed in during the fight; none: a hand holds it. */
export type Wreck = { readonly foe: string; readonly parts: readonly CardOffer[]; fate: Fate | null; readonly at?: number };

/** A wreck she held that is not hers: `by` keeps it, somebody aboard. */
export type KeptWreck = { readonly foe: string; readonly by: string; readonly at?: number };

export type Goods =
  | { readonly kind: "part"; readonly card: CardOffer }
  | { readonly kind: "person"; readonly id: string }
  | { readonly kind: "surgery" }
  | { readonly kind: "blood"; readonly n: number };

/** `price` in containers, before anybody bends it. */
export type Deal = { readonly who: string; readonly price: number; readonly goods: Goods; done: boolean };

/** Something lying in a graveyard: a part, or what else it does once she has it (`salvage` is its id). */
export type Thing = { readonly hands: number; lifted: boolean } & ({ readonly card: CardOffer; readonly salvage: null } | { readonly card: null; readonly salvage: string });

/** What brings somebody who would come aboard. */
export type Asker = "hard" | "boss" | "lifeboat" | "signal" | "port";
/** All of those but the port, where somebody is paid for. */
export type Unasked = Exclude<Asker, "port">;

/** Something the player must answer before the run goes on. The first one is the page. */
export type Ask =
  /** After a fight, each wreck she holds: `graft:<i>:<card>`, `eat:<i>`, `strip:<i>`. `kept`: those she holds besides that somebody aboard keeps. */
  | { readonly ask: "wrecks"; readonly rank: Rank; readonly group: string; readonly wrecks: Wreck[]; readonly kept?: readonly KeptWreck[] }
  /**
   * All of them stand there, and one may come aboard: `yes:<id>`, or `nobody`. So it is wherever somebody comes without having been
   * asked for; whoever is bought in a port is wanted, and comes at once (asked for so, 2026-12-23). `deal` is nothing any more: the
   * builds before that day look for it in a run they open.
   */
  | { readonly ask: "aboard"; readonly who: readonly string[]; readonly from: Unasked; readonly deal: null }
  /** Another hand: `arm:<kind>`. */
  | { readonly ask: "arm"; readonly kinds: readonly string[] }
  /** Parts to choose one of, or none: `take:<card>`, `none`. `grow`: from quiet water. */
  | { readonly ask: "parts"; readonly from: "grow" | "signal"; readonly cards: readonly CardOffer[] }
  /**
   * A part joins her and no rack is empty: what goes overboard for it? `over:container`, or `over:<uid>` of a part that joined
   * her before. `card` is null when no part waits: a rack itself has gone, and something goes with it.
   */
  | { readonly ask: "room"; readonly card: CardOffer | null; readonly from: string; /** The part is one of hers, back from where it was. */ readonly back?: CardInDeck }
  /** Which part goes further: `pick:<uid>`, then `way:own` or `way:metal`. `back` while `back` is true: nothing is paid before the way is chosen. */
  | { readonly ask: "further"; uid: string | null; readonly back: boolean; readonly pays: { readonly days: number; readonly deal: number | null }; /** What comes once it is answered: a signal's gain, when this is its price. */ readonly then: readonly Use[]; /** Only this part. */ readonly only?: string; /** It gets better in both ways at once, and then another is used up for it. */ readonly fuses?: true }
  /** Who goes home: `home:<uid>`, `back` while `back` is true. It is `back` at a dock, where it is paid for once it is said who. */
  | { readonly ask: "home"; readonly back: boolean; readonly then: readonly Use[]; /** It is away for so many days, and not gone. */ readonly days?: number; /** It is used up for this part, by its uid. */ readonly into?: string };

/** Where she is. */
export type Place =
  | { readonly at: "chart" }
  | {
      readonly at: "fight";
      readonly rank: Rank;
      readonly group: string;
      /** What winning also brings, for a fight that was a signal's price. */
      then: readonly Use[];
      /** The fight's own state, which only the fight reads. */
      fight: unknown;
      /** Her acts since something hidden was last shown: any of them can be taken back by itself (asked for so, 2026-12-24). None: there is none, or an older build saved this run. */
      readonly since?: Since<unknown>;
    }
  /** Keys: `deal:<i>`, `home`, `leave`. `home`: somebody may still go home here. */
  | { readonly at: "port"; readonly deals: Deal[]; home: boolean }
  /** Keys: `heal`, `further`, `grow`, `leave`. `done`: things done here so far; the next costs one day more than that. */
  | { readonly at: "quiet"; done: number }
  /** Keys: `lift:<i>`, `down:<i>`, `done`. */
  | { readonly at: "graveyard"; readonly things: Thing[] }
  /** Keys: `choose:<id>`, `leave`. */
  | { readonly at: "signal"; readonly id: string; readonly about?: About }
  /** Between two acts. Key: `on`. */
  | { readonly at: "seam" }
  /**
   * The last stop of the run: she has landed outside the city and unloaded, and the enemy sends its flagship (asked for so by the owner, 2026-12-26). `cargo`: the
   * containers she had aboard; they stay aboard, empty, and are hers to throw. `lights`: the city's before each of them put one on, and after. `flagship`: the group that comes. Key: `on`.
   */
  | { readonly at: "arrival"; readonly cargo: number; /** What was promised her for this day (`landing`). */ readonly comes?: readonly { readonly signal: string; readonly choice: string; readonly gives: readonly Use[] }[]; readonly lights: { readonly before: number; readonly after: number }; readonly flagship: string; /** She was in the middle of this battle in a build before, and begins it again. */ readonly again?: true }
  /** `wounds`: what she died with, bow to stern; none where she arrived. */
  | { readonly at: "end"; readonly won: boolean; readonly wounds: readonly number[] };

/** One line of what happened to her, for the last pages, the voices and the tables; the rules read only which ships she has broken (`comesBack`). */
export type Line = { readonly act: number; readonly day: number } & (
  | { readonly what: "joined"; readonly id: string; readonly from: string }
  | { readonly what: "furthered"; readonly id: string; readonly way: Way }
  | { readonly what: "home"; readonly id: string }
  /** It made room for another part. */
  | { readonly what: "overboard"; readonly id: string }
  | { readonly what: "aboard"; readonly id: string; readonly from: Asker }
  /** Asked to come aboard, and somebody else came, or nobody. */
  | { readonly what: "refused"; readonly id: string }
  /** Was aboard, and has gone. */
  | { readonly what: "off"; readonly id: string }
  | { readonly what: "arm"; readonly id: string }
  | { readonly what: "won"; readonly id: string; readonly rank: Rank }
  | { readonly what: "lost"; readonly id: string; readonly rank: Rank }
);

/** What the run did, for its last page and for the tables. */
export type Tally = {
  stops: Record<StopKind, number>;
  won: Record<Rank, number>;
  turns: number;
  bloodLost: number;
  /** Blood got back, by where. */
  bloodBack: Record<"eaten" | "quiet" | "port" | "seam" | "other", number>;
  /** Containers used up in fights. */
  thrown: number;
  /** Containers that went overboard for a part. */
  overboard: number;
  /** Parts that did. */
  replaced: number;
  /** Containers paid in ports and at signals. */
  paid: number;
  /** Containers taken on. */
  gained: number;
  fates: Record<Fate, number>;
  seen: Record<Shown, number>;
  joined: Record<Shown, number>;
  furthered: number;
  home: number;
  /** Days sailed, days lain still, and days a signal took. */
  days: Record<"lanes" | "quiet" | "other", number>;
  /** The group she was lost to. */
  lostTo: string | null;
};

export type RunState = {
  readonly difficulty: Difficulty;
  /** The other way of setting out that it was begun with (content/starts.ts); none: the usual one. */
  readonly start?: string;
  readonly dice: Dice;
  /** What the runs before it had, as its profile said when it began. None: an older build began it, and its dice choose alone. */
  readonly before?: Had;
  /** Who writes once the first of them has gone home, by the signal they are met with. None: an older build began it, and it is Wilf. */
  readonly leaver?: string;
  /** The group at the end of each act, the first act's first, known from the first day (asked for so, 2026-12-24 for the last of them and 2026-12-26 for all). */
  readonly bosses: readonly string[];
  /** From 1. */
  act: number;
  /** From 1: the day it is. */
  day: number;
  /** Quarters of the city still lit; less than 0: so many are black (rules/siege.ts). */
  lights: number;
  /** Containers she has unloaded at the city; none: she is not there yet, or came there in an older build. */
  landed?: number;
  chart: Chart;
  /** The stop she is at. */
  at: string;
  /** The stops made in this act, in order, the gate first: they are open water now. */
  been: string[];
  /** Every stop she has made, in order, through all the acts. A run saved before 2026-12-23 has only those made since. */
  road?: Passed[];
  place: Place;
  asks: Ask[];
  blood: number;
  bloodMax: number;
  /** How many places she has along her spine. A container fills one, and so does every part that joined her after the start. */
  racks: number;
  containers: number;
  deck: CardInDeck[];
  /** Parts that are away for some days. A run saved before 2026-12-24 has none. */
  out?: Out[];
  people: Held[];
  /** Kinds, one for each hand: the `plain` ones she set out with first. */
  arms: string[];
  /** What the next fight begins with, each once: a second of the same waits for the fight after it. `weak` waits for the boss. */
  begins: Begin[];
  /** What she was told of stops she has not made, by the stop: their deals, their things, their people. A stop told of holds what was told. */
  told: { ports: Record<string, Deal[]>; graveyards: Record<string, Thing[]>; lifeboats: Record<string, string[]> };
  /** What she was told of the next act's, because this act has none left. */
  awaits: Exclude<Known, "weak">[];
  /** Who is to come back in a later act, by the signal they are met with, and the act that was chosen in. */
  promises: { readonly id: string; readonly act: number; readonly about?: About }[];
  /** Who has come back, and the stop of this chart they stand at. She meets them there before the stop's own business, which waits as long as they stand where she is. */
  returns: Returned[];
  /** What the last fight left for the next one, which only the fight reads. */
  carry: Readonly<Record<string, Json>>;
  /** What each kind of ship has cost her in this run, in blood. A run saved before 2026-12-24 has what `broughtUp` makes of the fights it won. */
  cost?: Readonly<Record<string, number>>;
  /** How often she has thrown, held ships, and held what guards her, in all fights of the run (asked for so, 2026-12-26). A run saved before that has none until its next fight. */
  habit?: Habit;
  /** How many turns the last fight took in which each kind of ship stood. A run saved before 2026-12-26 has none for the fights before that. */
  lasted?: Readonly<Record<string, number>>;
  /** What was chosen at each signal, in order; null: passed by. */
  chosen: { readonly signal: string; readonly choice: string | null; /** What it was about, and its day. A run saved before 2026-12-27 has neither. */ readonly about?: About; readonly day?: number }[];
  /** What comes as she lands at the city, for the last battle, and the choice it came of. None: a run saved before 2026-12-27, or nothing. */
  landing?: { readonly signal: string; readonly choice: string; readonly gives: readonly Use[] }[];
  /** What this run has shown already: signals, people, traders and arms never repeat, groups not within an act. */
  shown: { signals: string[]; people: string[]; traders: string[]; arms: string[]; groups: string[]; /** Every prison ship that a chart of this run had. A run saved before 2026-12-27 has none until its next act. */ ships?: string[]; /** Not again before all of it has been seen. */ salvage: string[]; /** Parts she left lying on wrecks in this act, and how often. A run saved before 2026-12-23 has none. */ left?: Record<string, number> };
  story: Line[];
  /** The number of the next part to join. */
  nextUid: number;
  tally: Tally;
};

// ---------------------------------------------------------------------------
// Acting.

/** One thing the player may do now. `key` is what a press sends. */
export type Act = { readonly key: string } & (
  | { readonly do: "go"; readonly stop: string }
  | { readonly do: "feed" }
  | { readonly do: "graft"; readonly wreck: number; readonly card: string }
  /** With `rules.feasts` it is stripped as well, and there is no `strip`. */
  | { readonly do: "eat"; readonly wreck: number }
  | { readonly do: "strip"; readonly wreck: number }
  | { readonly do: "arm"; readonly kind: string }
  | { readonly do: "take"; readonly card: string }
  | { readonly do: "none" }
  | { readonly do: "pick"; readonly uid: string }
  | { readonly do: "way"; readonly way: Way }
  | { readonly do: "goHome"; readonly uid: string }
  /** `uid` null: a container. */
  | { readonly do: "over"; readonly uid: string | null }
  | { readonly do: "back" }
  | { readonly do: "deal"; readonly deal: number }
  | { readonly do: "home" }
  | { readonly do: "heal" }
  | { readonly do: "further" }
  | { readonly do: "grow" }
  | { readonly do: "yes"; readonly who: string }
  | { readonly do: "nobody" }
  | { readonly do: "lift"; readonly thing: number }
  | { readonly do: "down"; readonly thing: number }
  | { readonly do: "done" }
  | { readonly do: "choose"; readonly id: string }
  | { readonly do: "leave" }
  | { readonly do: "on" }
  /** Keys `f:<the fight's own key>`. */
  | { readonly do: "fight"; readonly key: string; readonly fight: unknown }
);

/** What a step did, for the page to play and the log to tell. */
export type RunEvent =
  /** She sailed: every stop on the way, the one she left first. */
  | { readonly e: "sailed"; readonly way: readonly string[]; readonly days: number }
  | { readonly e: "stop"; readonly id: string; readonly kind: StopKind }
  /** Days went by; `lights`: how many went out. */
  | { readonly e: "days"; readonly n: number; readonly lights: number }
  /** So many parts that were made better are 1 stronger now, or more. */
  | { readonly e: "stronger"; readonly n: number; readonly id: string; readonly way: Way | null; readonly both?: true }
  | { readonly e: "blood"; readonly n: number }
  | { readonly e: "bloodMax"; readonly n: number }
  /** `why`: `overboard` made room for a part; `fight`: thrown or lost there. */
  | { readonly e: "containers"; readonly n: number; readonly why: "strip" | "paid" | "overboard" | "gained" | "fight" }
  /** Containers she was given that found no rack, and stay where they were. */
  | { readonly e: "behind"; readonly n: number }
  | { readonly e: "racks"; readonly n: number }
  /** She has landed at the city: so many lights came on for the containers she unloaded. */
  | { readonly e: "relit"; readonly n: number }
  | { readonly e: "part"; readonly what: "joined" | "home" | "overboard" | "furthered" | "out" | "back"; readonly uid: string; readonly id: string; readonly level: 0 | 1; readonly way: Way | null; readonly both?: true }
  | { readonly e: "person"; readonly what: "aboard" | "refused" | "off"; readonly id: string }
  | { readonly e: "arm"; readonly kind: string }
  /** Somebody aboard did something. */
  | { readonly e: "spoke"; readonly id: string; readonly on: string }
  | { readonly e: "fightBegun"; readonly group: string; readonly rank: Rank; readonly difficulty: Difficulty }
  | { readonly e: "fightWon"; readonly group: string; readonly rank: Rank; readonly difficulty: Difficulty; readonly turns: number }
  | { readonly e: "fight"; readonly event: unknown }
  | { readonly e: "act"; readonly act: number }
  | { readonly e: "end"; readonly won: boolean };

/** What one use of a verb came to: the changes it made, and not those it asked for. */
export type Came = {
  readonly blood: number;
  readonly containers: number;
  readonly lights: number;
  /** Racks still empty after it. */
  readonly free: number;
  /** How many things go overboard for it: she is asked which. */
  readonly over: number;
  /** Somebody asks to come aboard. */
  readonly people: number;
  /** Which fight from now on begins otherwise: 1 is the next, 2 the one after it, because the next has the same already. 0: none does. */
  readonly begins: number;
  /** The part or the person it is about, by id, where only this press says who. */
  readonly who?: string;
};
export type Did = { readonly use: Use; readonly came: Came };

export type Stepped = {
  readonly ok: true;
  /** Every use this press said, in order, and what each came to. What waits for a later press is not among them. */
  readonly did: readonly Did[];
  readonly state: RunState;
  readonly events: readonly RunEvent[];
  /** It showed something that was hidden: undo stops here. */
  readonly reveals: boolean;
};
export type Refused = { readonly ok: false; readonly why: string };
