// All that a player can know at one moment of a run, as data. `session show --json` prints it, and tell.ts writes the
// screen out of it and out of nothing else, so that neither holds what the other lacks (the owner, 25 December 2026, BRIEF
// 5.174: players are to see "an api-like interface for what the player-visible gamestate is").
//
// - A sentence stands here as the page has it; a number that a program would want stands beside it as a number.
// - What the page hides is left out, or stands as hidden. There is no seed here, no order of a pile, no roll to come.
// - A part marked with "?" is absent where the game or the moment has none of it. Nothing is null.
// - page-of.ts makes it, from core's view of the game that the page is drawn from.

/** Goes up when a part of the page changes its name or its meaning, and stays when one is added. */
export const PAGE_VERSION = 1;

export type Page = {
  readonly version: typeof PAGE_VERSION;
  /**
   * How much of it is here. "all": everything, as `--json` and `--all` have it. "new": without the cards of the deck and
   * the piles, what the relics do, the map while you stand elsewhere, and the words told before. "brief": without the text of a card told before in this fight too.
   */
  readonly form: "all" | "new" | "brief";
  /** The number of the last thing done in the run, as its log counts them. */
  readonly line?: number;
  /** What this game calls the things that have one name here in every game. */
  readonly calls: Calls;
  /** What you have, wherever you are. */
  readonly run: Run;
  /** What was just said on the way, until you do something. */
  readonly heard?: readonly string[];
  /** Where you are, and all that lies there. */
  readonly at: Place;
  /** What you can do now. It is everything but for what `more` names, and the `settings` of the place you are at, which are taken by their ids too. */
  readonly acts: readonly Act[];
  /**
   * The kinds of act of which `acts` may leave some out, since there can be too many to list: other ways to play a card,
   * other acts, other ends of the turn, other answers. One is typed like those listed, in words or as an id, and what
   * can't be done is refused with why.
   */
  readonly more?: readonly Unlisted[];
  /** The act's map, where a run goes by one. */
  readonly map?: ActMap;
  /** What else holds of this choice: what a won fight heals, what comes at once after it. */
  readonly tells?: readonly string[];
  /** How to ask for something that is told only when asked for. */
  readonly hint?: string;
  /** The cards and relics that an answer names and that lie nowhere else here. */
  readonly named?: readonly (CardOffered | ThingOffered)[];
  /** The game's words that stand here, with what each means, and rules that begin to matter now (those without a name). In "all", every one. */
  readonly words?: readonly Word[];
};

export type Unlisted = "play" | "act" | "end" | "answer";

export type Calls = {
  /** Your own health, and a foe's: a game may call yours something else. */
  readonly health: string;
  readonly foeHealth: string;
  /** What stops a hit before it reaches your health. */
  readonly block: string;
  /** What pays for the cards you play. */
  readonly energy: string;
  readonly money: string;
  readonly relics: string;
  readonly fight: string;
  /** A card that stays in play for the fight once it is played, one and several. */
  readonly power: string;
  readonly powers: string;
  /** What a card is that was made better. */
  readonly better: string;
  readonly discard: string;
  /** Cards used up for the fight, and those that stand on the board. */
  readonly gone: string;
  readonly standing: string;
  readonly daysOff: string;
};

/** Of so many, so many left. */
export type Count = { readonly now: number; readonly most: number };

export type Thing = { readonly name: string; readonly says: string; /** As a card's (`Card.works`). */ readonly works?: string };

export type Word = { readonly name?: string; readonly says: string };

export type Run = {
  readonly act: number;
  /** The day, or on a map the row. */
  readonly day: number;
  readonly difficulty: "regular" | "hard";
  /** A setting the run is played under. */
  readonly tuning?: string;
  /** The bargain the run is played under, with its gift and its catch. */
  readonly deal?: Thing;
  readonly health: Count;
  readonly money: number;
  /** What the game has you carry beside money. */
  readonly carried?: readonly string[];
  /** What does something all through the run as a relic does, and is none: who rides along, a blessing. In "all"; you are told each once. */
  readonly holds?: readonly Word[];
  /** `says` is left out where you were told it. */
  readonly relics: readonly { readonly name: string; readonly says?: string }[];
  readonly kit?: readonly { readonly name: string; readonly kind: string }[];
  /** Those who owe you one. */
  readonly owing?: readonly string[];
  /** What the run has noted of what you did; absent for a game that notes nothing. */
  readonly noted?: readonly string[];
  readonly deck: { readonly n: number; readonly cards?: readonly Card[] };
};

export type Card = {
  /** Its number, by which acts tell two of a name apart. It goes by when the card came into your deck, never by where it lies. A card on offer has none. */
  readonly id?: number;
  /** With the mark of its level: "Cut+". */
  readonly name: string;
  /** What playing it costs, now: a number, or in the game's words. Absent: nothing, or it can't be played. */
  readonly cost?: number | string;
  readonly symbols?: readonly string[];
  /** Played, it stays in play for the fight (`Calls.power`). */
  readonly stays?: true;
  /** What the game calls a card of its kind, where its cards show it: "Attack". */
  readonly kind?: string;
  readonly rarity?: "common" | "uncommon" | "rare";
  /** Its text with the numbers as they are now. Left out where you were told it. */
  readonly says?: string;
  /** What making it better would make of it, in "all" for the cards of your deck, those on offer, and one in your hand whose numbers now are not those your deck has; absent where it can't be made better. */
  readonly better?: { readonly cost?: number | string; readonly symbols?: readonly string[]; readonly says: string };
  /** On offer: how many of your cards interact with it and which, as the page says it. Absent where the page says nothing of it. */
  readonly works?: string;
};

export type HandCard = Card & {
  /** What holds of it now: how its number is worked out, that it is paired, that it misses. */
  readonly marks?: readonly string[];
  /** What playing it now adds to a number of the board, and what that is made of. */
  readonly adds?: { readonly to: string; readonly n: number; readonly why: string };
  /** Why it can't be played now. */
  readonly cannot?: string;
};

export type Act = {
  /**
   * What `act` takes, as it takes the words. It stays the same whatever else is done before it, and holds no ";", which
   * parts one act from the next. It names the button and not what it comes to: what turns a thing on and off again can
   * have one id for both, and `says` tells which it is now.
   */
  readonly id: string;
  /** The act in words, as you can type it. */
  readonly says: string;
  /** What it takes from you or gives, where its name does not say it. */
  readonly takes?: { readonly says: string; /** The number the page draws on it, where the words have it not. */ readonly n?: number };
  /** The card of your deck it is about, as `says` has it. */
  readonly card?: string;
  /** It is a way to end the turn. */
  readonly ends?: true;
  /** What it would do now, where that was asked for (`--does`): only what comes whatever the hidden things are. */
  readonly does?: readonly string[];
  /** What this end of the turn leaves when you next act, for a game whose page foretells it. In "all" every end has it, else those that lay no card. */
  readonly leaves?: Leaves;
};

/** A health the turn leaves. `orLess`: it hangs on what you can't know yet, and this is the most it can be. */
export type Left = { readonly health: number; readonly orLess?: true };

export type Leaves = {
  /** `unknown`: what a foe does is hidden, so it can't be told. `onTheWay`: what becomes of it before it stands so. */
  readonly you: Left & { readonly falls?: true; readonly unknown?: true; readonly onTheWay?: string };
  /** Every foe that stands now, and with `comes` those that come in by then. `falls`: before it acts, after it has, or it leaves by itself. */
  readonly foes: readonly (Left & { readonly id: number; readonly name: string; readonly falls?: "before" | "after" | "leaves" | "spared"; readonly comes?: true })[];
  /** The fight is won by it: the healths are those it ends on, before what a win heals. */
  readonly won?: true;
  /** What else holds then, or comes on the way. */
  readonly also?: readonly string[];
  /** What your next turn starts with before you act. */
  readonly opens?: string;
};

/**
 * The page of a game with an engine of its own, and so with a session of its own (HOLD FAST, Put It Down, PONDEROUS): the same
 * parts by the same names, so that whoever reads one page reads all of them. `R`, `At`, `M` and `A` are its run, its places, its
 * map and its acts: what they share with the types here has the same name and means the same, and what no game on our core has are
 * parts of their own. Those stand with that game's session (players/src/hold/page.ts, and so on). `calls` has the names the game needs.
 */
export type OwnPage<R extends Pick<Run, "act" | "difficulty">, At extends { readonly place: string }, M = never, A extends OwnAct = OwnAct> = Omit<Page, "calls" | "run" | "at" | "acts" | "map"> & {
  readonly calls: Partial<Calls>;
  readonly run: R;
  readonly at: At;
  readonly acts: readonly A[];
  readonly map?: M;
};

export type OwnAct = Act & {
  /** It takes back the last thing done, and that is what it was. */
  readonly undoes?: string;
  /** It does what another act of the list does, with another thing that is just like it: the text lists that one alone, and whoever passes over this one loses no choice. */
  readonly alike?: true;
};

export type Place = Fight | Road | Board | Reward | Shop | Work | Over;

// ---------------------------------------------------------------------------
// A fight

export type Fight = {
  readonly place: "fight";
  readonly name: string;
  readonly turn: number;
  readonly you: {
    /** `turn`: what a turn starts with, or, with `adds`, what it adds to what is left. */
    readonly energy?: { readonly now: number; readonly turn: number; readonly adds?: true };
    readonly block?: number;
    readonly drunk?: Noted;
    /** How many cards you can spend this turn. */
    readonly spends?: Noted;
    /** The different symbols spent this turn, and how many of them give a wild; how that goes is among the page's `words`. */
    readonly wild?: { readonly now: number; readonly of: number };
    readonly statuses?: readonly Status[];
    /** What blows took of you and you do not feel yet. */
    readonly late?: string;
  };
  /** What there is to do beside the foes, in its order; absent where a fight is a fight. */
  readonly steps?: readonly Beat[];
  readonly held?: string;
  readonly optional?: Step & { readonly reward: string };
  /** Somebody else's race, or with `owe` a page you owe on. */
  readonly rival?: { readonly name: string; readonly says: string; readonly filled: number; readonly of?: number; readonly owe?: true; /** Who fills it, and that it stops with him. */ readonly stops?: string };
  readonly foes: readonly Foe[];
  /** Why a foe's move is hidden, while one is. */
  readonly hides?: string;
  /** Those who are out of it: caught, or down and to get up again. */
  readonly caught?: readonly string[];
  readonly down?: readonly { readonly name: string; readonly upOnTurn: number; readonly with: Count }[];
  /** The room itself, where it does something. */
  readonly room?: { readonly name: string; readonly move: Move; readonly next?: Move };
  /**
   * Who comes in at the end of the foes' turn, and what they do first where it is known. `sooner`: at once if you clear the
   * room. `rule`: which rule of the game's book it is, for a reader who has the book.
   */
  readonly comes?: { readonly says: string; readonly names: readonly string[]; readonly sooner?: true; readonly rule?: string; readonly first?: readonly { readonly name: string; readonly move: Move }[] };
  /** What is said in the room, and who stands by. */
  readonly around?: readonly string[];
  /** What wins the fight. */
  readonly goal?: readonly string[];
  /** What a status on somebody does, for a game that has no list of words. */
  readonly notes?: readonly string[];
  /** What the foes do to you if you end the turn now. */
  readonly incoming?: Incoming;
  /** What the room does all through the fight, in "all"; else it is told once a fight (`Page.words`). */
  readonly here?: readonly string[];
  /** What this game alone has: the lines of each of its modules, under the module's name. */
  readonly own?: Readonly<Record<string, readonly string[]>>;
  /** What the page says of that when one points at it. */
  readonly pointed?: readonly string[];
  readonly pays?: string;
  /** How the drink you had marked this turn's hand. */
  readonly drawn?: string;
  readonly hand: readonly HandCard[];
  /** No card of it costs anything and nothing counts them, so all of them but those with a `cannot` can be played. */
  readonly free?: true;
  /** The most cards your hand holds, told when it is nearly full. */
  readonly handMost?: number;
  /** Those who owe you one, to be asked in this fight. */
  readonly owed?: readonly HandCard[];
  /** The next cards of the pile, where the game shows them. */
  readonly window?: readonly Card[];
  /** The cards that stay in play. `twice`: it happens twice. */
  readonly inPlay?: readonly (Card & { readonly twice?: true })[];
  /** Each pile by its cards' names, and never in its order. */
  readonly piles: {
    /**
     * `hidden`: how many of it you have not seen where they lie. `cards`: their texts
     * stand in the deck. They are more than `n` where a fight leaves some of the deck out, for it does not say which.
     */
    readonly draw: { readonly n: number; readonly hidden: number; readonly cards?: readonly Card[] };
    readonly discard: { readonly n: number; readonly cards?: readonly Card[] };
    readonly gone: { readonly n: number; readonly cards?: readonly Card[] };
    readonly standing?: number;
  };
  /** What else holds this turn or the next. */
  readonly also?: readonly string[];
  /** A question that must be answered before anything else. */
  readonly asks?: Ask;
};

/** A number and what there is to say of it. */
export type Noted = { readonly n: number; readonly note?: string };

/** `n` is absent for one that is there or not, and `adds` stands with one that says how much is added. `lasts`: why it does not wear off this turn. */
export type Status = { readonly name: string; readonly n?: number; readonly adds?: true; readonly lasts?: string };

/** Steps that are open together. `any`: one of them is enough. `opens`: when, where that is not at once. */
export type Beat = { readonly steps: readonly Step[]; readonly any?: true; readonly opens?: string };

export type Step = {
  readonly name: string;
  readonly asks: string;
  readonly state: "now" | "later" | "done" | "lost" | "not needed";
  /** "2 of 4". */
  readonly progress?: string;
  readonly with?: string;
  readonly startedBy?: readonly string[];
  /** What filling it does, and what else holds of it. In "all" a step that is done still has what filling it did, for some of that lasts. */
  readonly then?: readonly string[];
};

export type Foe = {
  readonly id: number;
  /** As the page calls it, with its number where another has the same name. */
  readonly name: string;
  readonly health?: Count;
  /** Its body, for a foe that has another count than health. */
  readonly body?: string;
  readonly block?: number;
  readonly statuses?: readonly Status[];
  /** Its own rules. */
  readonly rules?: readonly Thing[];
  /** Why it does nothing in the foes' turn that comes: `move` is the one after. */
  readonly waits?: string;
  /** With `waits`: the turn `move` comes on, where it waits for more than one. */
  readonly turn?: number;
  /** What it does when you end the turn, and after that where the page tells it. */
  readonly move: Move;
  readonly next?: Move;
  /** What each hit of its move will be the time after, where that is more by then with nothing done about it. */
  readonly then?: { readonly damage: number; readonly times?: number; readonly says: string };
  /** What its rules come to this turn. */
  readonly now?: string;
  readonly notes?: readonly string[];
  /** All its moves in their order. */
  readonly moves?: Moves;
};

export type Move =
  /** The page hides it: `Fight.hides` has why. */
  | { readonly is: "hidden"; readonly stop?: string }
  /** It has none. */
  | { readonly is: "none" }
  /** It loses it. */
  | { readonly is: "lost"; readonly says: string }
  /** It means to, and nothing would come of it now. `when`: if the turn ends so. */
  | { readonly is: "idle"; readonly says: string; readonly why: string; readonly when?: string }
  | {
      readonly is: "meant";
      readonly says: string;
      /**
       * The hits in it, before your block, each with what it comes to if the turn ended now. `least`: no less than that, and
       * `says` tells what adds to it. `times` is 0, and the damage too, for one that would not land.
       */
      readonly hits?: readonly Hit[];
      /** What all of them come to before your block, if the turn ended now, where that is not what they say and the game shows it. */
      readonly lands?: number;
      /** What the hits count that will be otherwise by then. */
      readonly counts?: string;
      /** Why no more come than it says. */
      readonly limit?: string;
      /** What stops it. */
      readonly stop?: string;
      readonly stopped?: true;
      /** What makes it do something else instead, and what. */
      readonly or?: string;
    };

export type Hit = { readonly damage: number; readonly times: number; readonly least?: true };

/** `once`: at the start, one time. `then`: over and over, or with `random` one of them each turn. `next`: which of all these comes next, from 0. */
export type Moves = {
  readonly once?: readonly string[];
  readonly then: readonly string[];
  readonly random?: true;
  readonly next?: number;
  /** Which is next is hidden. */
  readonly hidden?: true;
  /** What it does this turn in place of these. */
  readonly instead?: string;
  /** By their names alone, without what they do. */
  readonly names?: true;
};

export type Incoming =
  | { readonly unknown: string; readonly also?: readonly string[] }
  | {
      readonly damage: number;
      /** How much of it your own cards do, as the turn ends. */
      readonly fromHand?: readonly { readonly card: string; readonly damage: number }[];
      /** What gets past what stops it. */
      readonly past: number;
      /** Past what, and if the turn ends so. */
      readonly after: string;
      /** What foes will do whose numbers are hidden, and what is not in the numbers at all. */
      readonly hidden?: readonly string[];
      readonly and?: string;
      /** What else you pay or lose by your next turn. */
      readonly also?: readonly string[];
    };

export type Ask = {
  readonly says: string;
  /** What you choose from; `from` where the cards come out of two places. */
  readonly cards?: readonly { readonly card: Card; readonly from?: string; readonly cannot?: string }[];
  /** How it is answered. */
  readonly how?: string;
};

// ---------------------------------------------------------------------------
// Between fights

/** You choose where to go next on the page's `map`. */
export type Road = {
  readonly place: "map";
  readonly extras?: readonly Extra[];
  /** What the stop offers and you can't take. */
  readonly shut?: readonly string[];
  readonly settings?: readonly Setting[];
};

/** Rows of stops joined by paths. */
export type ActMap = {
  /** How many rows there are, with the last fight's. */
  readonly rows: number;
  /** The stop you stand on; absent before the first row. */
  readonly on?: string;
  /** The stops that paths lead to from there: you go to one of them next, now where `acts` has it, else once you are done here. */
  readonly next: readonly string[];
  readonly stops: readonly Stop[];
  /** How many hidden stops you can still come to, what such a one may be, and when it is known. */
  readonly hidden?: { readonly n: number; readonly kind: string; readonly may?: string; readonly until: string };
  readonly owes?: readonly string[];
  /** Who waits at the end of the acts to come. */
  readonly bosses?: readonly { readonly act: number; readonly name: string }[];
};

export type Stop = {
  /** Its row, from 1, and its place in it: "2b". */
  readonly id: string;
  readonly kind: string;
  readonly name?: string;
  readonly been?: "taken" | "passed";
  readonly to?: readonly string[];
  /** What it holds and pays, for one that is still ahead. */
  readonly says?: string;
  /** Who waits there and what the place does, in "all"; else once, of the stops you may go to next, the last one and one that ends a side road. */
  readonly there?: string;
  /** Its kind is not known yet. */
  readonly hidden?: true;
};

/** Leads to choose from, one a day. */
export type Board = {
  readonly place: "leads";
  readonly news?: readonly string[];
  readonly caller?: { readonly says: string; readonly ways: readonly string[] };
  readonly door?: string;
  readonly telephone?: string;
  readonly daysOff?: { readonly left: number; readonly loses?: string };
  readonly notes?: readonly string[];
  readonly leads: readonly Lead[];
  readonly extras?: readonly Extra[];
  readonly settings?: readonly Setting[];
};

export type Lead = {
  readonly title: string;
  readonly marks?: readonly string[];
  readonly says?: string;
  /** The kind of lead it is, and the lead it is joined to. */
  readonly kind?: readonly string[];
  readonly hints?: readonly string[];
  readonly until: number;
  /** What it costs others, or what costs it its place. */
  readonly leaving?: readonly string[];
  readonly reward: string;
  readonly find?: string;
  /** What comes of leaving it. */
  readonly left: string;
  readonly notes?: readonly string[];
};

/** What a fight paid, a prize, or the run's first choice. */
export type Reward = {
  readonly place: "reward";
  readonly opening?: string;
  readonly choose: string;
  readonly offers: readonly Offer[];
  readonly extras?: readonly Extra[];
  readonly settings?: readonly Setting[];
};

export type Shop = {
  readonly place: "shop";
  readonly name: string;
  readonly notes?: readonly string[];
  readonly offers: readonly Offer[];
  /** What taking a card out of the deck costs, or that it is done. */
  readonly removal?: string;
  readonly never?: readonly string[];
  readonly extras?: readonly Extra[];
  readonly settings?: readonly Setting[];
};

/** Work on the deck, or a choice of what to leave. */
export type Work = {
  readonly place: "work";
  readonly choose: string;
  /** Each card as it will be. */
  readonly cards?: readonly Card[];
  readonly things?: readonly Thing[];
  readonly never?: readonly string[];
};

export type Over = { readonly place: "over"; readonly won: boolean; readonly ending?: readonly string[] };

export type CardOffered = { readonly card: Card };
export type ThingOffered = { readonly thing: Thing };

/** `act`: the id of the one act that takes it; absent where none does now, or where there are several ways to pay. */
export type Offer = (CardOffered | ThingOffered | { readonly says: string }) & {
  readonly act?: string;
  /** The card that comes with it, and what the two do together. */
  readonly with?: Card;
  readonly together?: string;
  readonly price?: string;
  readonly sold?: "sold" | "traded";
  /** No fight offers it. */
  readonly onlyHere?: true;
};

/** What can be done here beside the choice itself. `instead`: it is one of the things of which you do one. */
export type Extra = { readonly act: string; readonly says: string; readonly gives?: string; readonly instead?: true; readonly card?: string; /** It takes a card laid out to be taken: as that card's (`Card.works`). */ readonly works?: string };

/** Something you may set as often as you like. */
export type Setting = { readonly id: string; readonly says: string; /** What holds of it and of those after it. */ readonly over?: string };
