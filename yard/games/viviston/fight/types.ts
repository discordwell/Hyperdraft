// What a fight is made of: its state, the records its content is written as, the hooks a record may have, and `C`, what
// a hook is given. The state is plain JSON. HOOKS.md says the same for whoever writes a part.

import type { Habit } from "../rules/fight-door.ts";
import type { Family, Json, Rank, Rarity, Use, Way } from "../rules/types.ts";

/** How a part has grown: not at all, one way, the other, or both. */
export type Face = Way | "both" | null;

// ---------------------------------------------------------------------------
// The state. An id's first letter says what it is: a hand, c container, k wreck, s shell, p plate, g gun, h scrap,
// f foe, w0-w4 a wound, r0-r4 a bare rib, x<foe>.<i> a shot not yet fired, o the spent, d the deck, q<id> a person.

/** What a part remembers. Replaced, never changed: use the verbs. */
export type Memo = Readonly<Record<string, number | string>>;

/** A hand that is not in play: it lies in the deck or among the spent. Replaced, never changed. */
export type Card = {
  readonly id: string;
  /** The part in the run's deck; null for a hand made in this fight. */
  readonly uid: string | null;
  readonly card: string;
  readonly way: Face;
  /** Grip it has beyond its record's, for this fight. */
  readonly plus: number;
  /** Parts whose words it has learned beside its own, for this fight. */
  readonly learned: readonly { readonly card: string; readonly way: Face }[];
  /** What it remembers for the whole fight. */
  readonly ever: Memo;
};

/** One of her hands. */
export type Arm = { -readonly [K in keyof Card]: Card[K] } & {
  /** What it does to what it holds each turn, and how many turns it can hold. */
  grip: number;
  /** What it holds. */
  on: string | null;
  /** What else it holds, for a hand that can hold several. */
  also: readonly string[];
  /** The place it is in: an index into `places`, or -1 for a hand beyond them. */
  at: number;
  /** Ends of turns it has held on to this. */
  turns: number;
  /** It has had its act. */
  acted: boolean;
  threw: boolean;
  /** It let go, threw or slipped: it does nothing more this turn. */
  limp: boolean;
  /** The foe that has it fast: it keeps its place and does nothing until that foe is caught or broken. */
  stuck: string | null;
  /** Turns it is no use yet; it keeps its place. */
  out: number;
  /** An act of hers that a foe has put off: it is done as the next turn begins, if it still can be. */
  waits: string | null;
  /** It came while a turn was ending: it is there for the next one, empty or not. */
  fresh: boolean;
  /** What it remembers until it is spent. `free` 1: it takes no place while it holds. `stowed`: the cubicle it put something in, until it takes hold of something else; `stays` 1: it has done so this turn, and is not spent for being empty. `unpacked` 1: what it holds it took out of a cubicle this turn. */
  memo: Memo;
};

/** `fruit`: it hangs on the ship `by` that grew it, drifts nowhere, and any hand can take it; that ship says what comes of it. `of`: what is in it. */
export type ThingKind = "crate" | "wreck" | "shell" | "plate" | "gun" | "scrap" | "fruit";
export type Thing = {
  readonly id: string;
  kind: ThingKind;
  n: number;
  /** The kind of foe it came from. */
  of: string | null;
  /** The rib it stands in front of. */
  rib: number | null;
  /** The rib beside whose bay it stands in her. */
  home: number | null;
  /** The cubicle that is its own there, by its number, and stays its own while it is away: another only takes it when no other is empty (asked for so, 2026-12-23). None: there was none for it, or an older build saved this fight. */
  rack?: number;
  /** Ends of turns until it is gone, once nobody holds it. */
  left: number | null;
  /** It is in the air and comes down at the end of the turn: on a rib, or on a foe. */
  land: number | string | null;
  /** It stands where it is with no hand on it. */
  stands: boolean;
  /** Ends of turns it has been held, by any hand. */
  held: number;
  /** The foe a gun points at; null: the weakest. */
  aim: string | null;
  /** All that is in it, when several were made one: "crate", or a kind of foe. */
  bag: readonly string[];
  /** The foe that fired it. */
  by: string | null;
  /** Ends of turns before the one it comes down at. */
  air: number;
  /** A part whose words it carries: that part's `aloft`, `lands` and `flung` are asked of it. */
  words: { readonly card: string; readonly way: Face } | null;
  /** The hand it is; `ever.soon` 1: it is the next to be drawn. It takes a place, and goes among the spent when nobody holds it as the turn ends, or when it breaks. */
  card: Card | null;
  /** For a wreck: what its ship was about to do. */
  plan: readonly Act[];
  /** `pays`: how many wrecks (or containers) it counts for at the end; `each` 1: every wreck in its bag; `dry` 1: a wound behind it does not bleed while it stands with no hand on it; `free` 1: held, it takes no place; `crates`: how many containers of hers are in a bundle that is a wreck, each of which pays; `lay`: what was made one as the fight began, it first: the id of each, its number and the cubicle it had stood in; `swift` 1: a hand can throw it the turn it took it. */
  memo: Memo;
};

/**
 * What a foe will do, as the page draws it. `t`: shot, lob, blast, call, seize, stick, cut, lift, mend, load, light, leave, none, or a
 * name from the foe's own `does`. `rib` null: nobody knows yet. `id`: what it is aimed at. `of`: the kind of foe it calls.
 * `in`: turns until it happens. `if`: only while that foe is there and not caught. `always`: done though this foe is caught.
 * `blunt`: the blow is of the other kind than its ship's are, for one that strikes with the weapon of another.
 * `counts`: its number says how many there are of something on the board, and neither the difficulty nor the siege makes it another one (asked for so, 2026-12-23).
 */
export type Act = { /** `even` of the ship whose act this is, where another does it. */ readonly even?: number | readonly [number, number]; /** It is said over the ship as an act is, and is nothing the ship does: what Talok is ready for. */ readonly sign?: true; readonly counts?: true; readonly blunt?: boolean; readonly t: string; readonly rib?: number | null; readonly n?: number; readonly id?: string; readonly of?: string; readonly most?: number; readonly in?: number; readonly if?: string; readonly always?: boolean; /** It is `always` for as long as another ship says so, and no longer (the Adjutant on Hard). */ readonly ordered?: true; /** So much of `n` is what the ship that let it out adds (`harder`), and so much of that is off again for as long as that one is caught (Appeal on Hard). */ readonly adds?: number; readonly eased?: number; /** It comes even if its ship is broken before (a shutter on Hard). */ readonly sure?: true };

export type Foe = {
  readonly id: string;
  readonly kind: string;
  hull: number;
  max: number;
  /** The grip that catches it. */
  pull: number;
  readonly slot: number;
  /** The turn it came in. Left out: it was there from the first, or an older build saved the fight. */
  since?: number;
  /** The rib it is held in front of. */
  rib: number | null;
  /** It has been held caught through the end of a turn, and can be thrown. */
  tame: boolean;
  acts: readonly Act[];
  /** What it loses at each end of a turn on which nobody holds it. */
  bleeds: number;
  /** Turns it will do nothing. */
  still: number;
  /** Turns it stays caught though nobody holds it. */
  kept: number;
  /** Ends of turns it has been caught, one after another. */
  turns: number;
  /** Hull it has lost this turn. */
  lost: number;
  /** It has lost some since the fight began, though it may have mended since. */
  hurt?: true;
  /** Ends of turns, one after another, on which it lost none. */
  whole: number;
  /** Things it has taken. They drift when it is caught or broken; those with `gift` 1 only when it is broken. `ticks` 1: when it next acts it loses the thing's number, and the thing is gone. */
  has: readonly Thing[];
  /** Its shots are smaller by this. */
  weak: number;
  /** The largest shot it has shown. */
  most: number;
  /** What it will do the turn after this one, before the siege; null when nobody can see that. */
  next: readonly Act[] | null;
  /** What the dice will say as it plans its next turn, of a ship that tells what that will be (`tells`). */
  dice?: readonly number[];
  /** We know where it is thin: "" until the first hand is on it, then that hand's id, which counts double there. null: nobody knows, or that hand has let go. */
  thin: string | null;
  /** `thrown`: the next throw at it hurts it so many times over. */
  memo: Memo;
};

/** `was`: its largest since it opened. `by`: who made it, a foe's id or a hand's. */
/** From here on a pull is no number, but says that no grip catches that ship. */
export const NEVER = 90;
/** The pull of a ship that another one guards (`guards`): out of reach of any grip there is, for as long as that lasts. */
export const GUARDED = 10 * NEVER;

export type Wound = { n: number; was: number; by: string | null; /** The kind of ship that opened it: what it bleeds is that one's doing, also once it is broken. */ of?: string };

/** An act of hers. `on`: what it was done to. */
export type Did = { readonly verb: "grab" | "pass" | "throw" | "strike" | "drop" | "use" | "stow"; readonly hand: string; readonly on: string; readonly at: string | null };

/** What has happened this turn, for parts that count. `let`: hands that have let go, each once. */
export type Now = { let: number; threw: number; /** What was thrown weighed so much, added up. */ flung?: number; /** The containers that were thrown at a ship, each as it was before that, and at which: if the last ship breaks in this turn, they come back to her (asked for so, 2026-12-24). */ flew?: readonly { readonly was: Thing; readonly at: string; /** The hands that threw it. */ readonly by: readonly string[] }[]; slip: number; broke: number; closed: number; /** What her wounds got smaller by, added up. */ knit?: number; wounded: number; bled: number };

/** A ship that is still to come. `in`: with the how manieth turn from now; `slot`: the place kept for it. `blood`: it comes back, and what it cost her in this run is on top of its hull, but not on Hard (`hullHere`). `sent`: another ship lets it out (`comesIn`), and it waits for that however many turns go by. */
export type Coming = { readonly kind: string; readonly in: number; readonly slot: number; readonly blood?: number; /** What it did when it was met last, how much harder its first blow in each turn is than it was, and what it has on its hull besides (`comesIn`). */ readonly turns?: number; readonly harder?: number; readonly armour?: number; readonly sent?: true; /** Its blow lands in the turn it comes, however many it takes otherwise (`Arrives`). */ readonly ready?: true; /** It broke, and is back whole (`rises`): the id it had. */ readonly again?: string; };

export type State = {
  readonly group: string;
  readonly act: number;
  readonly rank: Rank;
  dice: number;
  turn: number;
  blood: number;
  max: number;
  next: number;
  arms: Arm[];
  /** The top is the last. Its order is hidden. */
  deck: Card[];
  gone: Card[];
  foes: Foe[];
  things: Thing[];
  wounds: Wound[];
  /** Kinds of place, one for each hand she can have. */
  readonly places: readonly string[];
  people: readonly { readonly id: string; readonly counts: Readonly<Record<string, number>> }[];
  /** Quarters of the city still lit; less than 0: so many are black. */
  lights: number;
  /** The battle over the city, in the last fight and in no other (rules/siege.ts; asked for so by the owner, 2026-12-26). `aim`: where her Swarmers are sent, a ship, `w0` to `w4` or `her`. */
  battle?: { readonly aim: string; /** The highest mark at which the city has struck, from those before her first turn on (rules/siege.ts, STORMS). A battle that an older build saved has none, and what was lit then strikes no more. */ readonly stormed?: number };
  /** Quarters this fight has put out. */
  dark: number;
  /** Hands more, or fewer, at the next draw, and by whom. */
  more: number;
  moreBy: string;
  /** No hand tires this turn. */
  rest: boolean;
  /** Foes' shots, as a share of what their records say. */
  readonly hits: number;
  /** Foes' hull, as a share of what their records say. A fight saved before 23 December 2026 has none: 1. */
  readonly hulls?: number;
  /** The ships are as they are on Hard (`FoeKind.hard`). Left out: this is Regular, or an older build saved the fight, and it goes on by the rules it began with. */
  readonly hard?: true;
  /** What the ships of this act strike for on Regular, as a share of that on Hard, where one of the two gives way to the other (`evened`): Hard in the last act, Regular in those before. Left out: neither does, or the fight began before 28 December 2026, and it keeps the blows it began with. */
  readonly even?: number;
  /** The last ship broke as a turn ended, and no hand had its wreck: there is one turn more to take it, on which nothing else happens (asked for so, 2026-12-27). */
  remains?: true;
  /** Another ship lies behind this one, and comes as this one breaks (asked for so, 2026-12-24). */
  readonly follows?: true;
  /** Her cubicles that hold cargo, by their number (`cargoIn`): the first of these was the place of her first container as the fight began, and so on. */
  readonly cubicles?: readonly number[];
  /** A fight saved before 23 December 2026, 20:30 has this instead: how many of her bays, from the bow on, hold cargo. */
  readonly bays?: number;
  readonly begins: readonly string[];
  now: Now;
  last: Now;
  /** What she did this turn, and the turn before. */
  did: readonly Did[];
  didLast: readonly Did[];
  /** What she has done in this run up to the turn before, by its kind. Left out: a fight from a build that did not count it. */
  habit?: Habit;
  /** The hands that `now.let` has counted. */
  letBy: readonly string[];
  /** Hands that have let go in this whole fight, one that did so in several turns once for each. Left out: none, or a fight from a build that did not say. */
  lets?: number;
  /** Hands to go among the spent as the turn ends. */
  later: readonly Card[];
  /** Hands of hers that were thrown away for the rest of the fight. */
  flown?: readonly Card[];
  /** Ships of this fight that are still to come. `in`: with the how manieth turn from now; `slot`: the place kept for it, or, from `RULES.row` on, where it waits behind the row. Left out: a fight from a build where all were there at once. */
  comes?: readonly Coming[];
  /** What each kind of ship has cost her in this fight, in blood: its blows, what its wounds bled, its burns. A fight saved before 24 December 2026 has none. */
  cost?: Readonly<Record<string, number>>;
  /** The rib every shot comes to, whatever it was aimed at, while no hand says otherwise. */
  lure: number | null;
  /** Her blood as the fight began. */
  readonly began: number;
  /** Who has been used this turn, of the people. */
  used: readonly string[];
  earned: readonly Use[];
  /** What a person remembers for this fight, by "person.key". */
  notes: Memo;
  /** The ships she had beaten in this run as it began, by their kind. */
  beaten?: readonly string[];
  /** What goes on into the next fight. */
  carry: Readonly<Record<string, Json>>;
  /** For so many days each of these cards of hers has gone on growing, by its `uid`: `plus` has it already. For whoever looks at one. */
  readonly fed?: Readonly<Record<string, number>>;
  over: "won" | "lost" | null;
};

/** Everything a hook sees of the state is read-only: it is changed by the verbs. */
export type Hand = Readonly<Arm>;
export type SeenThing = Readonly<Thing>;
export type SeenFoe = Readonly<Foe>;
export type Seen = { readonly [K in keyof State]: State[K] extends (infer T)[] ? readonly Readonly<T>[] : Readonly<State[K]> };

// ---------------------------------------------------------------------------
// What a hook is handed about a moment.

/** Why a hand opened. `gone`: what it held is no more. `made`: another part's words opened it. */
export type Why = "drop" | "slip" | "throw" | "pass" | "gone" | "made";
/** `grip`: what the hand still held it with; one that slips has none left. `rib`: where it stood. `caught`: a foe that was caught until now (or until this hand tired). `tame`: it could be thrown. `last`: nobody holds it any more. */
export type Let = { readonly id: string; readonly why: Why; readonly grip: number; readonly rib: number | null; readonly caught: boolean; readonly tame: boolean; readonly last: boolean };
/** A hit that lands on something in front of a rib. A `stop` hook changes `loss` and `through`. */
export type Hit = { readonly id: string; readonly by: string; readonly rib: number; readonly n: number; /** What the thing loses; less than 0: it grows. */ loss: number; /** What goes on into her. */ through: number; /** The parts that have taken this blow whole, by id: of two alike one has this one, and the other the next. */ readonly met: Set<string> };
/** A throw that is done. `act`: she threw it, and not another part's words. `n`: what it weighed. `did`: what it did in all. `left`: what was left of it. */
export type Throw = { readonly act: boolean; readonly id: string; readonly to: string; readonly n: number; readonly did: number; readonly left: number; readonly kind: ThingKind | "foe" | "hand" | "wound"; readonly hit: readonly string[]; /** A thing, as it was before. */ readonly was: SeenThing | null };
/** Something that broke. A foe leaves `wreck`. `pull`, `most`: a foe's pull at the end, and its largest shot. `hands`: how many were on it. */
export type Broken = { readonly id: string; readonly kind: ThingKind | "foe"; readonly of: string | null; readonly n: number; readonly rib: number | null; readonly by: string; readonly wreck: string | null; readonly pull: number; readonly most: number; readonly hands: number; /** Where a foe stood in their row. */ readonly slot?: number };
/** A moment that a hand lying in the deck or among the spent may answer. */
export type Stir = { readonly t: "slip"; readonly hand: Hand; readonly id: string } | { readonly t: "letGo"; readonly hand: Hand; readonly l: Let } | { readonly t: "broke"; readonly what: Broken };

export type Numbers = Readonly<Record<string, number>>;

/**
 * The hooks. `a` is the hand the part is in. A person's hooks are asked and told of every hand, `a` being that hand; an
 * arm's, of the hand in its place. `W` is a hand for a part and null for a person, where a moment is nobody's in particular.
 * Questions answer and change nothing. Moments act through the verbs of `c`.
 */
export type Hooks<N = Numbers, W = Hand, S = Card> = {
  // --- questions ---
  /** What the bare grip `g` of a hand counts as, `b` being this hand or another; asked before every `power` and `lend`. */
  counts?(c: C, a: Hand, n: N, g: number, b: Hand): number;
  /** Its grip on what it holds. `g`: so far. Read other hands' `grip` here, never their power. */
  power?(c: C, a: Hand, n: N, g: number, on: string | null): number;
  /** The grip another hand `b` has, because of this one. */
  lend?(c: C, a: Hand, n: N, g: number, b: Hand, on: string | null): number;
  /** Whether the foe it holds is caught whatever its pull. */
  catches?(c: C, a: Hand, n: N, f: SeenFoe): boolean;
  /** The pull of any foe. */
  pull?(c: C, a: W, n: N, p: number, f: SeenFoe): number;
  /** No ship has more pull than this, once each part has said its `pull`. */
  pullMost?(c: C, a: Hand, n: N, f: SeenFoe): number;
  /** Grip on a foe that none of her hands gives: it holds and squeezes, and takes no place. */
  moors?(c: C, a: W, n: N, f: SeenFoe): number;
  /** true: it can hold this though a hand cannot (r, x, q, o, d, an empty or a spent hand). false: it cannot. undefined: as any hand. */
  canGrab?(c: C, a: Hand, n: N, id: string): boolean | undefined;
  /** Whether it can take hold of this beside what it holds. It still needs its act. */
  canAlso?(c: C, a: Hand, n: N, id: string): boolean;
  canDrop?(c: C, a: Hand, n: N): boolean;
  /** It may throw what it holds though it has had its act. Once a turn. */
  again?(c: C, a: Hand, n: N, id: string): boolean;
  /** true: what it holds can be thrown though it could not be (a foe just caught, a wound, a hand). */
  flies?(c: C, a: Hand, n: N, id: string): boolean | undefined;
  /** Whether it can throw this at a wound, `to` being w0-w4. */
  aims?(c: C, a: Hand, n: N, id: string, to: string): boolean;
  /** false: this hand's act cannot be the throw of it. Another hand on it may throw it. */
  throws?(c: C, a: Hand, n: N, id: string): boolean;
  /** The hand whose act it is to throw the hand `b`, which nobody holds; undefined: it cannot be thrown so. */
  tosses?(c: C, a: Hand, n: N, b: Hand): Hand | undefined;
  /** How many times its own number a thing hurts when it is thrown: asked of every hand on it, whichever of them throws, and of whoever is aboard (`a` null) for any throw. All of these first, and then what `adds` answers, once: so it is the same whichever hand came first (asked for so, 2026-12-24). */
  multiplies?(c: C, a: W, n: N, id: string): number;
  /** So much more it hurts than that. */
  adds?(c: C, a: W, n: N, id: string): number;
  /** The same two, for a throw this hand has no part in. */
  multipliesOther?(c: C, a: Hand, n: N, id: string): number;
  addsOther?(c: C, a: Hand, n: N, id: string): number;
  /** It takes the wreck of a foe its throw breaks along, and what it weighs grows by so many times the number of that. */
  gathers?(c: C, a: Hand, n: N, id: string, f: SeenFoe): number;
  /** true: what it throws loses nothing by a ship while it flies on to another. */
  pierces?(c: C, a: Hand, n: N, id: string): boolean;
  /** Where what is left of its throw flies next, `done` being those it has hit. */
  fliesOn?(c: C, a: Hand, n: N, id: string, done: readonly string[]): string | null;
  /**
   * `hand`: what is left of its throw comes back into it (a thrown hand stays in play). `whole`: all of it does, whatever it did. `there`:
   * what is left of a thing drifts, a wound stays open, a thrown hand goes among the spent. Without this a thrown thing is gone, a hand is out of the fight.
   */
  comesBack?(c: C, a: Hand, n: N, id: string, left: number): "hand" | "whole" | "there" | undefined;
  /** Asked of every hand of hers when a ship is thrown: true, and no hand on that ship lets go of it. It flies out and comes back with all of them on it. */
  keepsHold?(c: C, a: Hand, n: N, id: string): boolean;
  /** For a person, asked of the first hand on a ship that is thrown: true, and the ship loses nothing by it. */
  spares?(c: C, a: Hand, n: N, id: string): boolean;
  /** A foe it holds stands in front of this rib though it is not caught. */
  stands?(c: C, a: Hand, n: N, id: string, rib: number): boolean;
  /** The ship it holds is dragged along her as it is put from one bay before another: at every bay on the way all hands on it squeeze, and then lose so much grip. null: it is just put there. Of several hands that would, the first one does. */
  hauls?(c: C, a: Hand, n: N, id: string): number | null;
  /** What it holds stands in front of this rib as well, if nothing else does. */
  covers?(c: C, a: Hand, n: N, id: string, rib: number): boolean;
  /** false: this cannot stand at this rib. */
  canStand?(c: C, a: W, n: N, id: string, rib: number): boolean;
  /** What it holds cannot be taken by a foe. */
  safe?(c: C, a: Hand, n: N, id: string): boolean;
  /** What a foe loses. For a part: a foe it holds. */
  hurts?(c: C, a: W, n: N, x: number, f: SeenFoe, by: string): number;
  /** The rib a shot, or a shell as it is lobbed, goes to. */
  aimed?(c: C, a: W, n: N, rib: number, f: SeenFoe): number;
  /** false: a foe, any foe, does not do this act. Asked only as it would do it, so it may be counted with `c.memo`. */
  foeActs?(c: C, a: W, n: N, act: Act, f: SeenFoe): boolean;
  /** What a wound bleeds. For a part: a wound it holds. */
  bleeds?(c: C, a: W, n: N, b: number, rib: number): number;
  /** What comes off a wound. For a part: a wound it holds. `by`: "hands" for the squeeze, "part" for anybody's words. */
  closes?(c: C, a: W, n: N, x: number, rib: number, by: "hands" | "part"): number;
  /** A blunt blow of `x` has got through to her: so much of a wound opens there in its place, and it takes no blood. The first hand that answers more than 0 does it, so two of them do it once. Asked for the page as well: it changes nothing (`bruised` acts). */
  bruises?(c: C, a: Hand, n: N, x: number, rib: number, by: string): number;
  /** A blow of `x` is about to land at this rib, whatever stands there: how large it is. Asked for the page as well: it changes nothing (`softened` acts). */
  softens?(c: C, a: W, n: N, x: number, rib: number, by: string): number;
  /** What a hit that reaches her opens. */
  wounds?(c: C, a: W, n: N, x: number, rib: number, by: string): number;
  /** Grip it loses at the end of the turn: 1, or 0 while a hand holds it. Less than 0: it gains. */
  tire?(c: C, a: Hand, n: N, t: number): number;
  tireOther?(c: C, a: Hand, n: N, t: number, b: Hand): number;
  /** Places it takes. */
  places?(c: C, a: Hand, n: N, p: number): number;
  placesOther?(c: C, a: Hand, n: N, p: number, b: Hand): number;
  /** Places she fills at the next draw. */
  room?(c: C, a: W, n: N, r: number): number;
  /** Empty at the end of a turn, it is not changed for another. */
  stays?(c: C, a: Hand, n: N): boolean;
  staysOther?(c: C, a: Hand, n: N, b: Hand): boolean;
  /** true: hand `b`, which holds a hand, grips what its chain holds in the end, as if it were on it: it squeezes it, and helps to catch it. */
  tugs?(c: C, a: Hand, n: N, b: Hand): boolean;
  /** When it squeezes: at the end of the turn, after the foes have acted, or as her turn begins. */
  worksAt?(c: C, a: Hand, n: N): "end" | "late" | "dawn";
  /** What drifts does not go. */
  keeps?(c: C, a: W, n: N, x: SeenThing): boolean;
  /** false: the fight is not over though no foe is left. */
  mayWin?(c: C, a: W, n: N): boolean;
  /** She sees what the foes will do next turn: `f.next`. */
  foresees?(c: C, a: W, n: N): boolean;
  /** For a kind of place: whether a hand that takes so many places goes there before anywhere else; asked with `a` null. */
  suits?(c: C, a: null, n: N, places: number): boolean;
  /** For a kind of place: the card that comes into it, in place of one from the deck; asked with `a` null. */
  fills?(c: C, a: null, n: N): Card | undefined;
  /** A person it holds does not do what they ask for (`Rule.asks`). */
  excuses?(c: C, a: Hand, n: N, person: string): boolean;
  /** The targets of its own act, for `use`. */
  uses?(c: C, a: W, n: N): readonly string[];
  /** Whether it can do that in the turn it has grabbed, too. */
  usesNow?(c: C, a: Hand, n: N): boolean;

  // --- moments ---
  /**
   * It took hold of this (or, for r0-r4, was laid on a bare rib and holds nothing yet). `stack`: the rib whose stack a container was lifted
   * from. `was`: where a thing was that no hand held.
   */
  grab?(c: C, a: Hand, n: N, id: string, stack: number | null, was: "back" | "drift" | "air" | "stands" | null): void;
  otherGrab?(c: C, a: Hand, n: N, b: Hand, id: string): void;
  /** It hits a foe and holds nothing. Having this hook is what lets it. */
  strike?(c: C, a: Hand, n: N, id: string): void;
  /** It has done an act: a grab, a pass, a throw, a hit or a use. */
  acts?(c: C, a: Hand, n: N, did: Did): void;
  /** Its own act on one of `uses`. */
  use?(c: C, a: W, n: N, to: string): void;
  /** It squeezes this with grip `g`. A number answered takes the place of `g` in the common squeeze. `ends`: it is that one, as the turn ends, and no squeeze besides. */
  work?(c: C, a: Hand, n: N, id: string, g: number, ends?: boolean): number | void;
  /** The turn is ended, and no hand has squeezed yet. */
  ends?(c: C, a: W, n: N): void;
  /** Everything has been squeezed; nothing has bled yet. */
  after?(c: C, a: W, n: N): void;
  /** The turn ends and it holds nothing. */
  empty?(c: C, a: Hand, n: N): void;
  /** Its grip has run out. true: it holds on all the same. */
  slip?(c: C, a: Hand, n: N, id: string): boolean | void;
  letGo?(c: C, a: Hand, n: N, l: Let): void;
  otherLetGo?(c: C, a: Hand, n: N, b: Hand, l: Let): void;
  /** It has stowed this, and has `lost` so much grip for it. That is no letting go. */
  stowed?(c: C, a: Hand, n: N, x: SeenThing, lost: number): void;
  otherStowed?(c: C, a: Hand, n: N, b: Hand, x: SeenThing): void;
  /** It took this out of the hand `from`, which has let go. */
  passed?(c: C, a: Hand, n: N, id: string, from: Hand): void;
  /** This was taken out of it by the hand `to`. */
  gave?(c: C, a: Hand, n: N, id: string, to: Hand): void;
  /** Before a throw of hers, asked of every hand on the thing. true: it has done it in its own way (`loft`, `bleedFoe`, ...), and nothing else flies. */
  hurls?(c: C, a: Hand, n: N, id: string, to: string, /** What it weighs, which `now.flung` has already. */ own: number): boolean | void;
  threw?(c: C, a: Hand, n: N, t: Throw): void;
  otherThrew?(c: C, a: Hand, n: N, t: Throw): void;
  /** Something in front of a rib is about to be hit: for a part, what it holds. Change `h.loss` and `h.through`. */
  stop?(c: C, a: W, n: N, h: Hit): void;
  /** The same, for a hand that does not hold it. */
  stopOther?(c: C, a: Hand, n: N, h: Hit): void;
  /** So much was taken off a blow (`softens`), and the rest has not landed yet. */
  softened?(c: C, a: W, n: N, less: number, rib: number, by: string): void;
  /** Something comes down on a rib. true: it does nothing. */
  blanks?(c: C, a: W, n: N, rib: number, x: number, by: string): boolean | void;
  /** A foe is about to fire this, `act.rib` being where it will go. If the foe is gone after, so is the shot. */
  foeFires?(c: C, a: W, n: N, f: SeenFoe, act: Act): void;
  /** A caught foe's turn to act, which it does not. */
  idles?(c: C, a: W, n: N, f: SeenFoe): void;
  /** The ship it holds is being dragged, by the hand `by`, and is before a bay on the way (`f.rib`): the hands on it have squeezed there, and have not lost their grip for it yet. `nth`: 0 at the first bay. */
  hauled?(c: C, a: Hand, n: N, f: SeenFoe, by: string, nth: number): void;
  /** Every foe has acted; no hand has tired yet. */
  foesDone?(c: C, a: W, n: N): void;
  /** What it holds was hit. */
  hitOnHeld?(c: C, a: Hand, n: N, h: Readonly<Hit>): void;
  /** The same, for a hand that does not hold it. */
  hitOnOther?(c: C, a: Hand, n: N, h: Readonly<Hit>): void;
  /** A foe it holds lost hull. */
  hurtHeld?(c: C, a: Hand, n: N, f: SeenFoe, x: number, by: string): void;
  /** Any foe lost hull, held or not. */
  anyHurt?(c: C, a: W, n: N, f: SeenFoe, x: number, by: string): void;
  /** What it held broke. */
  broke?(c: C, a: Hand, n: N, what: Broken): void;
  /** Anything broke, held or not. */
  anyBroke?(c: C, a: W, n: N, what: Broken): void;
  /** A wound closed in it: it holds nothing now, and lets go unless you give it something. */
  closed?(c: C, a: Hand, n: N, rib: number, was: number): void;
  /** Nobody holds this any more, or never did, and it begins to drift. Give it to a hand, and it does not. */
  /** `opened`: the hand of hers that has just let go of it because she said so. */
  drifts?(c: C, a: W, n: N, x: SeenThing, opened?: Hand): void;
  /** Any wound closed. `held`: a hand was on it. */
  anyClosed?(c: C, a: W, n: N, rib: number, was: number, held: boolean): void;
  wounded?(c: C, a: W, n: N, rib: number, x: number, by: string): void;
  /** It has made a wound of `x` of a blunt blow (`bruises`), and that wound is open. */
  bruised?(c: C, a: Hand, n: N, x: number, rib: number, by: string): void;
  /** Her wounds got smaller by `x` this turn, by hands and by parts: once, after the squeeze and before they bleed. */
  mended?(c: C, a: W, n: N, x: number): void;
  /** She lost blood. */
  bled?(c: C, a: W, n: N, x: number): void;
  /** Her blood has run out. true: she lives; give her some. */
  dying?(c: C, a: W, n: N): boolean | void;
  /** It goes among the spent. */
  spent?(c: C, a: Hand, n: N): void;
  drawn?(c: C, a: Hand, n: N): void;
  /** A turn begins: hands are drawn and the foes have shown what they will do. */
  turn?(c: C, a: W, n: N): void;
  /** The turn is over: the foes have acted, the hands have tired, what drifts has gone. */
  night?(c: C, a: W, n: N): void;
  /** Before the first draw. For a part: `a` is its card, wherever it lies. */
  fightStart?(c: C, a: S, n: N): void;
  /** The fight is won. For a part: it is in her hand now. */
  fightEnd?(c: C, a: W, n: N): void;
  /** The fight is won. For a part: `card` is its card, wherever that lies, thrown away or not. */
  won?(c: C, card: S, n: N): void;
  /** It lies in the deck or among the spent (`where`) as this happens. true: it answered, and no other does. */
  lying?(c: C, card: Card, n: N, m: Stir, where: "deck" | "gone"): boolean | void;

  // --- of a thing that carries this part's words (`c.words`) ---
  /** For a hand that is a thing (`asThing`): it was thrown, and is among the spent, or `back` in the hand that threw it. `hit`: how many ships it hit; `broke`: what those of them that broke leave, added up. Answers the number it comes back with. */
  goesHome?(c: C, card: Card, n: N, t: { readonly hit: number; readonly broke: number; /** The hand whose act the throw was, if it was one. */ readonly by: Hand | null }, back: SeenThing | null): number;
  /** Something else is thrown while it is in the air. */
  alsoThrown?(c: C, x: SeenThing, n: N, t: Throw): void;
  /** The turn ends and it is still in the air. */
  aloft?(c: C, x: SeenThing, n: N): void;
  /** It comes down on `f` (or on a rib). true: that is all. */
  lands?(c: C, x: SeenThing, n: N, f: SeenFoe | undefined): boolean | void;
  /** It is thrown, by any hand. true: that is all; it is gone. */
  flung?(c: C, x: SeenThing, n: N, to: string): boolean | void;
};

/** A foe's hooks: `f` is the foe. */
export type FoeHooks<N = Numbers> = {
  /** The pull it has now. */
  pull?(c: C, f: SeenFoe, n: N, p: number): number;
  /** Whether this other ship can't be caught because of it. */
  guards?(c: C, f: SeenFoe, n: N, other: SeenFoe): boolean;
  /** false: this hand cannot take hold of `g`, which is this foe or another. */
  canGrab?(c: C, f: SeenFoe, n: N, g: SeenFoe, a: Hand): boolean | undefined;
  /** false: nothing can be thrown at `g`, or strike it; `g` is this foe or another. */
  canHit?(c: C, f: SeenFoe, n: N, g: SeenFoe): boolean | undefined;
  /** Whether it is caught, `yes` being what the rules say. */
  caught?(c: C, f: SeenFoe, n: N, yes: boolean): boolean;
  /** true: no hand's squeeze hurts `g`, which is this foe or another, though it holds it. */
  unhurt?(c: C, f: SeenFoe, n: N, g: SeenFoe): boolean;
  /** What one hand's squeeze is worth on it, each hand by itself, before they are added. */
  squeezed?(c: C, f: SeenFoe, n: N, x: number, a: Hand): number;
  /** What it loses by a hurt. `by` is "hands" for the squeeze, added up; else the id of what hurt it. `whole`: how large that was, though it had less hull left than that for a throw to take. */
  hurts?(c: C, f: SeenFoe, n: N, x: number, by: string, whole: number): number;
  /** So much came at it, before `hurts` says what it loses by that: for one that hands it on. `by` is "hands" for one by a part's words, too. */
  felt?(c: C, f: SeenFoe, n: N, x: number, by: string): void;
  /** Something is thrown at `t.to`, any foe. "mine": it is hit instead. "keeps": it takes the thing, whole, and nobody is hit. */
  thrownAt?(c: C, f: SeenFoe, n: N, t: { readonly id: string; readonly to: string; readonly n: number }): "mine" | "keeps" | undefined;
  /** true: this act of hers is put off until the next turn begins. Asked before every grab, pass and throw. */
  putsOff?(c: C, f: SeenFoe, n: N, act: Did): boolean;
  /** true: she cannot do this at all now. */
  forbids?(c: C, f: SeenFoe, n: N, act: Did): boolean;
  /** Places she has, because of it. */
  room?(c: C, f: SeenFoe, n: N, r: number): number;
  /** The foes that hurting or breaking it will bring, by kind. For the players: what comes out of it is no reason to leave it whole. */
  owes?(c: C, f: SeenFoe, n: N): readonly string[];
  /** What it weighs when it is thrown; without this, its hull. */
  weight?(c: C, f: SeenFoe, n: N, w: number): number;
  /** The grip a hand on it loses at the end of the turn. */
  tire?(c: C, f: SeenFoe, n: N, t: number, a: Hand): number;
  hurt?(c: C, f: SeenFoe, n: N, x: number, by: string): void;
  grab?(c: C, f: SeenFoe, n: N, a: Hand): void;
  letGo?(c: C, f: SeenFoe, n: N, a: Hand, l: Let): void;
  /** Something was thrown at it, or it was thrown. */
  threw?(c: C, f: SeenFoe, n: N, t: Throw): void;
  /**
   * It breaks: with the how manieth turn from now it is back, whole. 0, or without this hook: it stays broken. One that comes back leaves no wreck, and nothing
   * happens that goes by the breaking of a ship: it would be a mine, and a reason to stay in a fight that is won (asked for so, 2026-12-24).
   */
  rises?(c: C, f: SeenFoe, n: N): number;
  /** It broke. */
  broke?(c: C, f: SeenFoe, n: N, what: Broken): void;
  /** Another foe, or a thing, broke. */
  anyBroke?(c: C, f: SeenFoe, n: N, what: Broken): void;
  enter?(c: C, f: SeenFoe, n: N): void;
  /** After every act of hers, no dice: point its acts again, with `c.setActs`, so that what they show stays true. */
  look?(c: C, f: SeenFoe, n: N): void;
  turn?(c: C, f: SeenFoe, n: N): void;
  /** Everything has been squeezed; nothing has bled yet. `f.lost` is what it lost this turn. */
  after?(c: C, f: SeenFoe, n: N): void;
  /** The end of a turn, after the foes have acted. */
  night?(c: C, f: SeenFoe, n: N): void;
};

// ---------------------------------------------------------------------------
// The records.

/**
 * What a way changes. A hook given here takes the place of the part's own of that name. Its text stands under the part's own, unless it
 * begins with "Instead:"; then it takes their place.
 */
export type PartWay<N> = { readonly name: string; readonly text: string; readonly n?: Partial<N>; readonly grip?: number; readonly places?: number; readonly on?: Hooks<N>; readonly now?: Showing<N>; readonly seat?: Seat<N>; /** Grown so, it gives something wherever it is put. */ readonly gives?: "anywhere" };
/** What the words cannot say because it changes: a line under them, its numbers counted from the state. null: there is nothing to say now. */
export type Showing<N> = { readonly text: string; n(c: C, a: Hand, n: N): Numbers | null; /** What stands there instead for as long as `n` says null. */ readonly or?: string };
/**
 * Where a ship or a thing has to stand for the words of a part to do something. Asked of every hand of hers, whatever it holds, on the board as it
 * would be (`seats` in engine.ts): `id` stands where it would stand, and `c` answers as it would then. The page lights those bays before it is let go.
 */
export type Seat<N> = {
  /** The bays its words speak of now, whether anything stands there or not. */
  bays(c: C, a: Hand, n: N): readonly number[];
  /** What it gives there, in two or three words: "Pull {was} to {is}". With `lasts`, `{free}` is how many places are free for new hands as the next turn begins. */
  readonly text: string;
  /** For what is of use only if it is still so after the turn: said in place of `text` where `n` would say null by then. */
  readonly lasts?: string;
  /** Its numbers if `id` stands where it stands now; null: it gives nothing there. */
  n(c: C, a: Hand, n: N, id: string): Numbers | null;
};

export type PartOf<N> = {
  readonly id: string;
  readonly name: string;
  readonly family: Family;
  readonly rarity: Rarity;
  readonly grip: number;
  readonly places: number;
  readonly n: N;
  /** `{x}` is printed from `n.x`; also `{grip}`, `{places}`, `{x|hand|hands}`, `{x:word}` (two), `{x:times}` (twice). Never type a number. */
  readonly text: string;
  /** What it looks like on her: a name in the ship's `KINDS`. */
  readonly looks: string;
  readonly job: string;
  /** All it gives, it gives to a hand it holds, and nothing to a ship or a thing: its sentence begins with where it goes, and the hands light up for it (asked for so, 2026-12-23). */
  readonly gives?: "hand";
  /** It is made in a fight and gone when it is empty. */
  readonly brief?: boolean;
  /** Absent: it cannot grow further. */
  readonly own?: PartWay<N>;
  readonly metal?: PartWay<N>;
  /** All its words once it has grown both ways, where the words of the two ways one after the other make no sense. */
  readonly both?: string;
  readonly now?: Showing<N>;
  /** The only parts whose hands its rule is about. Where it is offered it says which of them are hers, and that it gives nothing with her hands if none is: "takes no place" was read as said of the part itself, and it was bought for nothing (asked for so, 2026-12-24). */
  readonly about?: readonly string[];
  readonly seat?: Seat<N>;
  readonly on?: Hooks<N>;
  /** The word that all weapons of its people have, before its own (content/parts/peoples.ts). */
  readonly trait?: Trait;
};
/** A rule that many parts share, by one word on the card. `text`: what the word means, in one sentence. */
export type Trait = { readonly name: string; readonly text: string; readonly on: Hooks<Record<never, never>> };
export const trait = (t: Trait): Trait => t;
export type Part = PartOf<any>;
/** Give a part its types: `export const palm = part({ ... })`. */
export const part = <const K extends string, N extends Record<string, number>>(p: PartOf<N> & { readonly id: K }): PartOf<N> & { readonly id: K } => p;

/** What somebody aboard, or a kind of place, does in a fight. */
export type Rule<N> = {
  readonly n: N;
  readonly text: string;
  readonly on: Hooks<N, null, null>;
  /** What they ask for it: words and hooks, told right after `on`, once however many hands hold them, and not at all while a hand that `excuses` them holds them. */
  readonly asks?: { readonly text: string; readonly on: Hooks<N, null, null>; /** What a hand is told that may not do something because of it, where its own words are not enough. */ readonly no?: string };
};
export const rule = <N extends Record<string, number>>(r: Rule<N>): Rule<any> => r;

export type FoeOf<N> = {
  /** The act it is met in; 0: only what another foe brings. */
  readonly act: 0 | 1 | 2 | 3;
  readonly hull: number;
  readonly pull: number;
  /** The number of the wreck it leaves. */
  readonly wreck: number;
  /** Part ids: a wreck shows some of these. */
  readonly parts: readonly string[];
  readonly n: N;
  /** Its rule, in a line, with `{x}` from `n`. */
  readonly text: string;
  /** What it asks for that the first hands do not have, for the chart to say before she gets there: an icon (look/icons.ts) and its number (asked for so, 2026-12-24). */
  readonly asks?: { readonly icon: "catch" | "thick"; readonly n: number };
  /** What is otherwise about it on Hard, where the end of a run asks more of whoever knows the game (`onHard`; asked for so, 2026-12-24). What is left out is as on Regular; `plan`, `does` and `on` stand whole in the place of its own. A ship that comes back is without all of it (`kindIn`). */
  readonly hard?: { /** What it strikes for by its numbers on Regular, as a share of that by these (`evened`); two of them: in the turn it comes, and later. Left out: 1, the same. */ readonly even?: number | readonly [number, number]; readonly text?: string; readonly hull?: number; readonly pull?: number; readonly n?: Partial<N>; readonly pieces?: number; readonly aims?: true } & Partial<Pick<FoeOf<N>, "plan" | "does" | "on">>;
  /** Who is locked up in it: a person's id. */
  readonly frees?: string;
  /** The fight is won though it is not broken. */
  readonly meek?: boolean;
  /** Its hull is a number of something and no plate: the difficulty doesn't change it. */
  readonly tally?: boolean;
  /** It comes apart in so many pieces, and no more than one of them goes in a turn: what is over is lost (`leastHull`; asked for so, 2026-12-24). */
  readonly pieces?: number;
  /** Its number is a count of something and no hull: nothing of ours but what its own line names takes it down. So it is never "the ship with the least hull", nor the next one where something goes on to that (2026-12-24). */
  readonly counted?: true;
  /** Those who wait behind it come when it lets them out. Where no such ship is there any more they come by themselves (asked for so, 2026-12-24). */
  readonly lets?: true;
  /** For how many ships it counts where loose ones put out the city's lights (`putsOutAt`). Left out: 1. */
  readonly shades?: number | ((f: SeenFoe) => number);
  /** While it is there and not caught, another foe is out of reach: 1, or the share of it that is. For the players: it comes first. */
  readonly bars?: number;
  /** It strikes with a hammer, a ram, a weight or a press: what gets through takes the blood at once and leaves no wound. Left out, its weapon has an edge, and opens one. (asked for so, 2026-12-23). */
  readonly blunt?: boolean;
  /** Caught, it can be thrown the same turn. */
  readonly light?: boolean;
  /** It shows what it will do next turn as well: every ship of the Court does (decided 2026-12-26). It comes so, unless she changes what it goes by. */
  readonly tells?: true;
  /** It is made fast at both ends: however many hands have it, nobody sets it before a bay. */
  readonly rooted?: boolean;
  /** It is a flagship: with it gone the battle is won, and whoever is left turns and runs (`flees`). What the city strikes (rules/siege.ts): this ship, or the ships that it has let out. */
  readonly storms?: "itself" | "its ships";
  /** Nothing draws its blows to another bay than the one it strikes at (Talok on Hard, 2026-12-27). */
  readonly aims?: true;
  /** Nobody gets hold of it: what hands have of it is this other ship, by its kind. Where we know the ship at the way out to be thin, it is there (asked for so, 2026-12-24). */
  readonly handsOn?: string;
  /** What it will do this turn. `roll(k)`: 0 to k-1. */
  plan(f: SeenFoe, turn: number, roll: (k: number) => number, n: N, c: C): readonly Act[];
  /** What is said of its `call`, with `{x}` from `n`; without it "Calls a Clerk." */
  readonly calls?: string;
  /** What a missile of this ship is called, where it is none: the stuff of it, for it comes in lumps. */
  readonly lobs?: string;
  /** Acts of its own, by the name `plan` gives them. */
  readonly does?: Readonly<Record<string, { readonly text: string; run(c: C, f: SeenFoe, n: N, act: Act): void }>>;
  readonly on?: FoeHooks<N>;
  /** What hangs on it, by a fruit's `of`: its name, what comes of it with its number as `{x}`, and how long that is still to be had. */
  readonly fruits?: Readonly<Record<string, { readonly name: string; readonly text: string; when(x: SeenThing, n: N): string }>>;
};
export type FoeKind = FoeOf<any>;
/** So much of the blood that a ship once took is hers again when it breaks. */
export const repays = (blood: number): number => Math.ceil(blood / 2);
/** The hull a ship begins with where every hull is multiplied by `share`. */
export const fullHull = (k: Pick<FoeKind, "hull" | "tally">, share: number): number => (k.tally === true ? k.hull : Math.round(k.hull * share));
/** The hull it begins with in this fight. One that comes back for the blood it took has all of that on top, but on Hard none of it: whoever had bled most in a run met the longest last fight (asked for so, 2026-12-25). */
export const hullHere = (k: Pick<FoeKind, "hull" | "tally">, s: Pick<State, "hard" | "hulls">, back: Memo | Coming = {}): number => fullHull(k, s.hulls ?? 1) + (s.hard === true ? 0 : Number(back["blood"] ?? 0)) + Number(back["armour"] ?? 0);
/** So much more than on Regular a ship strikes for at least on Hard in the last act. */
export const OVER = 1.1;
/** No ship strikes for more on Regular than on Hard: in acts 2 and 3 most of them did, for the shares of the difficulty were set apart from the ships (counted 2026-12-27; decided so 2026-12-28). In the acts before the last one Regular comes down to Hard, for there new players had enough of Hard; in the last one Hard goes up, for there it asked little of anybody who came so far. `even`: `State.even`. `comes`: it is the turn it comes in. What this gives its blows are multiplied by. */
export const evened = (of: number | readonly [number, number] = 1, even: number, comes: boolean, hard: boolean): number => { const share = even * (typeof of === "number" ? of : of[comes && /* on Regular none strikes otherwise as it comes */ hard ? 0 : 1]); return share <= 1 ? 1 : hard ? OVER * share : 1 / share; };
/** A ship as it is on Hard. Its words can say `{pieces}`. */
export const onHard = (k: FoeKind): FoeKind => (k.hard === undefined ? k : { ...k, ...k.hard, n: { ...k.n, ...k.hard.n, ...(k.hard.pieces === undefined ? {} : { pieces: k.hard.pieces }) } });
/** The hull it has left once each of its pieces is gone, the first to go first; the last is 0. */
const cutsOf = ({ pieces = 1 }: Pick<FoeKind, "pieces">, max: number): readonly number[] => Array.from({ length: pieces }, (_, i) => Math.floor((max * (pieces - 1 - i)) / pieces));
/** The least hull this turn can leave it: the end of the piece it was at as the turn began. */
export const leastHull = (k: Pick<FoeKind, "pieces">, f: Pick<Foe, "hull" | "lost" | "max">): number => (k.pieces === undefined ? 0 : (cutsOf(k, f.max).find((cut) => cut < f.hull + f.lost) ?? 0));
/** How much hull a ship can get back at most: a piece that is gone stays gone, whoever mends (found 2026-12-25). */
export const mendable = (k: Pick<FoeKind, "pieces">, f: Pick<Foe, "hull" | "max">): number => (k.pieces === undefined ? Infinity : ([f.max, ...cutsOf(k, f.max)].findLast((edge) => edge >= f.hull) ?? f.max) - f.hull);
/** Where a ship in pieces stands: how many it is built of, how many are gone, what the one at stake had, and what this turn can still take of it. 0: it has taken that one, and the next is not to be had before the next turn. */
export type Pieces = { readonly many: number; readonly gone: number; readonly of: number; readonly left: number };
export const piecesOf = (k: Pick<FoeKind, "pieces">, f: Pick<Foe, "hull" | "lost" | "max">): Pieces | null => {
  if (k.pieces === undefined) return null;
  const cuts = cutsOf(k, f.max), least = leastHull(k, f), at = cuts.indexOf(least), left = Math.max(0, f.hull - least);
  return { many: k.pieces, gone: left === 0 ? at + 1 : at, of: (at === 0 ? f.max : cuts[at - 1]!) - least, left };
};
export const foe = <N extends Record<string, number>>(f: FoeOf<N>): FoeOf<N> => f;

// ---------------------------------------------------------------------------
// What a hook is given: the state to read, questions, and the verbs that change it. Each verb gives the page its event.

export interface C {
  readonly s: Seen;

  // --- looking ---
  foe(id: string | null): SeenFoe | undefined;
  thing(id: string | null): SeenThing | undefined;
  hand(id: string | null): Hand | undefined;
  /** The hands on this. */
  /** Whether it has a grip on this: it holds it, or its chain does and a Tug of War has every hand in it pull there. */
  grips(a: Hand, id: string): boolean;
  holders(id: string): readonly Hand[];
  /** Every hand she has in this fight, wherever it lies: with her, still to come, spent, or let go this turn. */
  hers(): readonly (Hand | Card)[];
  /** Everything a hand holds. */
  held(a: Hand): readonly string[];
  power(a: Hand): number;
  /** All the grip on this. */
  gripOn(id: string): number;
  /** How many of her Swarmers are on this, in the last battle. */
  swarmOn(id: string): number;
  pullOf(f: SeenFoe): number;
  /** `without`: hands that are taken not to hold it. */
  caught(f: SeenFoe, without?: readonly string[]): boolean;
  /** The rib a shot of this foe comes to that is meant for `rib`; `drawnTo`: the one that all of its shots come to, wherever they are meant for. */
  aimedAt(rib: number, f: SeenFoe): number;
  drawnTo(f: SeenFoe): number | null;
  /** Whether a throw or a hit can reach it. */
  inReach(f: SeenFoe): boolean;
  /** Caught, and at a turn's end caught since it began: a foe that this is said of does not act. */
  stayed(f: SeenFoe): boolean;
  /** What stands in front of a rib. */
  front(rib: number): SeenThing | SeenFoe | undefined;
  /** Ribs with a wound that no hand is on. */
  openWounds(): readonly number[];
  /** A rib with no wound and nothing in front of it, then one with no wound; null when there is none. */
  bareRib(): number | null;
  /** Her bays that hold no container and no wreck, and have a cubicle for one. What a hand has out of there leaves its bay empty. */
  emptyBays(): readonly number[];
  /** What drifts. */
  adrift(): readonly SeenThing[];
  /** What every wound would bleed now, added up. */
  bleeding(): number;
  /** Containers on her back; the top of a stack is after those under it. */
  back(): readonly SeenThing[];
  /** Whether its number is a hull, and no count of something (`FoeKind.counted`). */
  hulled(f: SeenFoe): boolean;
  /** The foe with the least hull, and never one whose number is no hull (`FoeKind.counted`); `not` is left out. */
  weakest(not?: string): SeenFoe | undefined;
  /** The foe that stands after this one, round to the first; undefined when it is alone. `among`: those that may be meant. */
  nextFoe(id: string, among?: (f: SeenFoe) => boolean): SeenFoe | undefined;
  /** Whether a hand gets hold of this at all: false for a ship that is out of reach, or that lets no hand near it. */
  lets(id: string, a: Hand): boolean;
  emptyHands(): readonly Hand[];
  /** Places her hands take now. */
  taken(): number;
  /** Places this hand takes now. */
  placesOf(a: Hand): number;
  /** A part's record. */
  part(id: string): Part;
  /** The number a thing was made with: a container's, its kind's for a wreck, their sum for a bundle; else what it has now. */
  own(x: SeenThing): number;
  /** The largest ship she had beaten in this run as the fight began: the one whose wreck has the highest number, and of equal ones the one with the most hull. */
  largest(): { readonly of: string; readonly wreck: number } | undefined;
  roll(k: number): number;

  // --- verbs: foes ---
  /** A foe loses hull. Answers what it lost. `by`: the hand, or an id. */
  hurt(f: SeenFoe, x: number, by: Hand | string): number;
  mendFoe(f: SeenFoe, x: number): void;
  /** Its pull changes, for the fight. */
  pull(f: SeenFoe, by: number): void;
  /** It loses `x` more at each end of a turn on which nobody holds it. */
  bleedFoe(f: SeenFoe, x: number): void;
  /** It does nothing, this turn and `turns - 1` more. */
  still(f: SeenFoe, turns: number): void;
  /** It stays caught though nobody holds it, through this end of turn and `turns - 1` more. */
  keep(f: SeenFoe, turns: number): void;
  /** It is caught from now to the end of this turn, also where the turn is ending already: what strikes though it is caught strikes all the same. */
  catches(f: SeenFoe): void;
  /** It is loose: whoever holds it lets go. */
  loose(f: SeenFoe): void;
  setActs(f: SeenFoe, acts: readonly Act[]): void;
  /** What it plans, with the numbers as they will be. */
  planned(f: SeenFoe, plan: readonly Act[]): readonly Act[];
  /** All its shots are smaller by `x`, for the fight, those it shows now too. */
  weaken(f: SeenFoe, x: number): void;
  /** It, or its wreck, fires what it was about to, at a foe; without `at`, each shot at whoever is weakest then. */
  firesAt(f: SeenFoe | SeenThing, at?: SeenFoe): void;
  /** These blows meet before that bay, and all at once each lands on the ship it is told for: a ship that breaks by one has struck too. */
  cross(rib: number, blows: readonly { readonly by: string; readonly at: string; readonly n: number }[]): void;
  /** It breaks, as if its hull were gone. */
  breakFoe(f: SeenFoe, by: Hand | string): void;
  /** Another foe comes; six at the most. */
  enter(kind: string): SeenFoe | undefined;
  /** It goes off, with what it has. No wreck. */
  leave(f: SeenFoe): void;
  /** This hand puts it into the bay it stands before: it is gone, with no wreck, and what it had taken drifts. */
  swallow(a: Hand, f: SeenFoe): void;
  /** Whoever is still to come, by its slot, is there with the how manieth turn from now. `more`: so much harder strikes the first blow of each of its turns, and so much more hull it has. */
  comesIn(slot: number, turns: number, more?: { readonly harder: number; readonly armour: number }): void;
  /** The one that was to be back at this place (`rises`) stays broken after all: only now does it leave its wreck, and has broken. */
  staysBroken(slot: number): void;
  /** It takes this thing, out of a hand too, or off her back. */
  seize(f: SeenFoe, x: SeenThing): void;
  /** What it has taken drifts. */
  drops(f: SeenFoe): void;
  /** It has this hand fast. null: it lets it go. */
  stick(a: Hand, f: SeenFoe | null): void;
  /** This hand is no use for so many turns. */
  out(a: Hand, turns: number): void;

  // --- verbs: her ---
  heal(x: number): number;
  /** She loses blood without a wound. */
  lose(x: number): void;
  wound(rib: number, x: number, by?: string): void;
  /** A wound gets smaller; at nothing it closes. */
  close(rib: number, x: number): void;
  /** A shot of `x` at a rib, as if a foe had fired it. */
  hit(rib: number, x: number, by: string): void;

  // --- verbs: hands ---
  /** It holds this as well, or now. No act is used. Nothing happens where no hand gets to it (`lets`). */
  give(a: Hand, id: string): void;
  /** It holds `to` in place of `from`, and has not let go. Nothing happens where no hand gets to it (`lets`). */
  swap(a: Hand, from: string, to: string): void;
  /** It lets go of everything, or of `id` alone. A hand that cannot let go does not, for `made`. */
  letGo(a: Hand, why?: Why, id?: string): void;
  /** Everything let go of in there goes at once: a ship several hands had caught is caught for each of them. */
  together(letGo: () => void): void;
  /** So many new hands come, though every place is full. */
  draw(hands: number): readonly Hand[];
  /** Hands more, or fewer, at the next draw. `by`: whose doing it is, for the page. */
  more(places: number, by: string): void;
  /** A new hand joins this fight: a part by its id. `grip` stands in place of the part's own. `on`: it holds this. */
  born(card: string, how?: { readonly grip?: number; readonly on?: string; readonly way?: Face; readonly lies?: "deck" | "gone" }): Hand | undefined;
  /** A hand that lies in the deck or among the spent comes into play. */
  fetch(card: Card, on?: string): Hand | undefined;
  /** It is a thing of this number now, that any hand can hold (`card`). */
  asThing(a: Hand, x: number): SeenThing | undefined;
  /** It leaves her hand: among the spent as the turn ends, or out of this fight. */
  away(a: Hand, to: "gone" | "out"): void;
  /** Its grip changes until it is spent. At 0 it slips. */
  grip(a: Hand, by: number): void;
  /** It has its record's grip again, with what it gained for the fight. */
  refresh(a: Hand): void;
  /** Its grip changes for the whole fight. */
  plus(a: Hand, by: number): void;
  /** It loses grip, `x` of it. */
  tire(a: Hand, x: number): void;
  /** No hand tires this turn. */
  rest(): void;
  /** It may act again this turn. */
  again(a: Hand): void;
  /** It squeezes what it holds now. `more`: so much harder than by its grip. */
  squeeze(a: Hand, more?: number): void;
  /** One squeeze of this ship by so much, by a part's own words, held or not: a hand's like any, to the ship (`squeezed`, `felt`) and to whoever hears of it (`squeezing`). Answers what the ship lost. `c.hurt` is a hit, and no squeeze. */
  squeezes(a: Hand, f: SeenFoe, x: number): number;
  /** What such a squeeze is worth on that ship. */
  squeezeOn(a: Hand, f: SeenFoe, x: number): number;
  /** Whether the hurt that is told now (`hurtHeld`, `anyHurt`) is a squeeze. */
  readonly squeezing: boolean;
  /** How hard a throw of this would be now, with the hands that are on it. */
  weighs(id: string): number;
  /** Throws this now, held or not. Uses no act. `times`: it hurts so many times over. */
  hurl(id: string, to: string, times?: number): void;
  /** For this fight it is this part. */
  become(a: Hand, card: string, way: Face): void;
  /** For this fight it has this part's words too. */
  learn(a: Hand, card: string, way: Face): void;
  /** Remembered until it is spent. */
  memo(of: Hand | SeenThing | SeenFoe, key: string, value: number | string): void;
  /** Remembered for the fight. */
  ever(a: Hand | Card, key: string, value: number | string): void;

  // --- verbs: things ---
  /** Something new. `in`: it is in that hand; else it stands at `rib` if `stands`, else it drifts. */
  wreck(of: string, x: number, how?: Put): SeenThing;
  /** `by` cuts this wreck in two, each with half its number and worth what the whole was: what drifts then is the other half. undefined: it is no wreck, or a half already. */
  halve(x: SeenThing, by: Hand): SeenThing | undefined;
  shell(x: number, how?: Put): SeenThing;
  /** A plate. */
  guard(rib: number | null, x: number, how?: Put): SeenThing;
  gun(x: number, of: string | null, how?: Put): SeenThing;
  scrap(x: number, how?: Put): SeenThing;
  crate(how?: Put): SeenThing;
  /** A fruit that hangs on this ship, with `x` of something in it: it stays there until a hand takes it, or that ship does something with it. */
  hang(on: SeenFoe, of: string, x: number): SeenThing;
  /** Another of the same kind, with this number. */
  like(x: SeenThing, n: number, how?: Put): SeenThing;
  /** Its number changes; at 0 it breaks. */
  grow(x: SeenThing, by: number, who?: string): void;
  /** It becomes another kind of thing. */
  change(x: SeenThing, kind: ThingKind, n: number): void;
  /** It is gone, and has not broken. */
  remove(x: SeenThing): void;
  /** It breaks. */
  smash(x: SeenThing, by: string): void;
  /** It stands at this rib, with no hand on it; for `ends` ends of turns, then it drifts, or for good. */
  stand(x: SeenThing, rib: number | null, ends?: number): void;
  /** It stands in a cubicle again, its own if that is free. There, a wreck counts as held when the fight ends. With no cubicle free nothing happens, and the answer is false. */
  stow(x: SeenThing): boolean;
  /** A new container in every free cubicle of this bay. */
  fills(rib: number): void;
  /** Its hands throw it up: it comes down on this rib or this foe as the turn ends, or `later` ends of turns after. */
  loft(x: SeenThing, on: number | string, later?: number): void;
  /** It carries this hand's words from now on. */
  words(x: SeenThing, a: Hand): void;
  /**
   * Several become one, their numbers added: the first that a hand holds, or the first. Hands on the others are on it. With a wreck in it, it is
   * a wreck, the largest, and pays as one; else its containers count as that many. `bag` has all that is in it.
   */
  bundle(xs: readonly SeenThing[]): SeenThing | undefined;
  /** A gun fires. */
  fire(x: SeenThing): void;
  point(x: SeenThing, at: string): void;
  /** What it counts for when the fight ends: so many wrecks or containers. 0: nothing. For a thing nobody holds: it counts as held. */
  pays(x: SeenThing, times: number, whose?: string): void;

  // --- verbs: the fight, the run ---
  /** Every shot comes to this rib, while no hand's `aimed` says otherwise. */
  lure(rib: number | null): void;
  /** Quarters of the city go out, as far as any are lit; `by`: the ship that puts them out. */
  darken(n: number, by?: string): void;
  /** What somebody counts, and keeps from fight to fight. Answers the new number. */
  tally(person: string, key: string, by: number): number;
  count(person: string, key: string): number;
  /** What a person remembers for this fight and no longer; the page does not show it. */
  note(person: string, key: string, value: number | string): void;
  noted(person: string, key: string): number | string | undefined;
  /** Done when the fight is won: a verb of the run. */
  earn(use: Use): void;
  /** Kept for the next fight. */
  carry(key: string, value: Json): void;
  /** For the page alone: this hand has joined a chain that is so long now. */
  linked(a: Hand, n: number): void;
  /** For the page alone: a blow of `a` runs up a chain of hands and goes at this ship, each hand with what it adds. It does nothing. */
  runs(a: Hand, to: string, hands: readonly (readonly [hand: string, n: number])[]): void;
  /** She has won. Every caught foe is a wreck in her hands. */
  win(): void;
}
export type Put = { readonly in?: Hand; readonly rib?: number | null; readonly stands?: boolean; readonly land?: number | string; /** She has it in place of this container, which broke. */ readonly for?: string };
