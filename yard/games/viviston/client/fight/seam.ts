// What the board knows of the fight's rules. The board tries things on what it was shown and draws what would come of it;
// it never works out a rule of its own. Two make one of these: the fight itself (rules.ts) and the toy (bench/toy.ts).

import type { Asked, Seating } from "../../fight/door.ts";
import type { Did, Pieces } from "../../fight/types.ts";
import type { Doing } from "../../fight/whose.ts";
import type { Icon } from "../../look/icons.ts";
import type { Habit, Since } from "../../rules/fight-door.ts";
import { bayAt } from "../../rules/cubicles.ts";
import { TAKE_BACK } from "../../rules/fight-door.ts";
import type { Plus } from "../../rules/plus.ts";
export type { Seating };

export type Hand = { readonly id: string; readonly card: string; readonly grip: number; readonly on: string | null; readonly also?: readonly string[]; readonly acted: boolean; readonly limp: boolean; /** The foe that has it fast. */ readonly stuck?: string | null; /** What it was told to do, put off to the next turn. */ readonly waits?: string | null; /** It is only seen at what it is on, and takes hold of it next turn (`laid.ts`). */ readonly laid?: true; /** Turns it is no use, this one counted: it was cut, or put to sleep. */ readonly out?: number };
/** `rib` null: nobody knows yet. `in`: turns until it happens. `if`: only while that foe is there and not caught. `always`: done though this foe is caught. */
export type Act = { /** Said over the ship, and nothing it does. */ readonly sign?: true; readonly blunt?: boolean; readonly t: string; readonly rib?: number | null; readonly n?: number; readonly in?: number; readonly id?: string; readonly if?: string; readonly always?: boolean; /** Its number says how many there are of something, and the siege adds nothing to it. */ readonly counts?: true; /** It comes even if its ship is broken before. */ readonly sure?: true };
export type Foe = { readonly id: string; readonly kind: string; hull: number; readonly max: number; /** What it has lost this turn. */ lost?: number; readonly slot: number; rib: number | null; readonly tame: boolean; /** So many ends of a turn it does nothing. */ readonly still?: number; acts: readonly Act[]; /** What it has taken. */ has?: readonly Thing[]; /** What its kind keeps in mind: whose hand it has. */ readonly memo?: Readonly<Record<string, unknown>> };
export type Thing = { readonly id: string; kind: string; n: number; readonly memo?: Readonly<Record<string, number | string>>; readonly of?: string | null; /** The ship it hangs on. */ readonly by?: string | null; rib: number | null; home: number | null; left: number | null; land?: number | string | null; /** So many more turns until it comes down. */ air?: number; stands?: boolean; /** The cubicle that it stands in, or stood in until a hand had it. */ rack?: number; /** What it was made one of: "crate" for each container, a kind for each wreck. */ readonly bag?: readonly string[] };
export type Wound = { n: number; was: number };
/** The part of a fight's state that is drawn. */
export type Fight = { /** "boss": the great one of an act, which comes in its own way. */ readonly rank?: string; /** Some ships are otherwise there. */ readonly hard?: true; /** The last ship broke as a turn ended, and this one is there only to take its wreck. */ readonly remains?: true; /** Another ship comes as this one breaks: only her containers are hers then, and nothing turns gold yet (asked for so, 2026-12-24). */ readonly follows?: true; /** Her cubicles that hold cargo: first where each of her containers stood as it began. Left out: a fight from an older build. */ readonly cubicles?: readonly number[]; readonly turn: number; /** What her hands did this turn. */ readonly did?: readonly Did[]; blood: number; readonly max: number; arms: Hand[]; foes: Foe[]; /** Who comes later, in how many turns, and which place among the ships is kept for it (asked for so, 2026-12-23). */ comes?: readonly { readonly kind: string; readonly in: number; readonly slot: number; /** What it took from us, and gives back once it is broken; and how many turns it was there. */ readonly blood?: number; readonly turns?: number; /** Another ship sends it, and says when. */ readonly sent?: true; /** It broke, and is back whole: the id it had. */ readonly again?: string }[]; things: Thing[]; wounds: Wound[]; readonly over: "won" | "lost" | null; /** The hands that wait to be drawn, in no order that says anything, and the spent. */ readonly deck?: readonly { readonly id: string }[]; readonly gone?: readonly { readonly id: string }[]; /** The battle over the city. */ readonly battle?: { readonly aim: string; readonly stormed?: number }; /** Lights of Viviston that still burn; less than 0: so many are black. */ lights?: number };
/** Nobody has done anything in it yet. A hand may have begun with something in it. */
export const untouched = (f: Pick<Fight, "turn" | "arms" | "did">): boolean => f.turn === 1 && f.arms.every((a) => !a.acted) && (f.did ?? []).length === 0;
/** It begins with a boss that is still to come (`entry.ts`). */
export const meets = (f: Pick<Fight, "rank" | "turn" | "arms" | "did">): boolean => f.rank === "boss" && untouched(f);
/** How many containers are in it; those in a wreck are only what it was tied to. */
export const boxesIn = (q: Thing): number => (q.bag ?? []).filter((of) => of === "crate").length;
/** The fight as everything lay before her hands took what they begin it with: each of those things in its cubicle. Null: they begin it empty. */
export function asItLay(f: Fight): Fight | null {
  const with_ = untouched(f) ? f.arms.filter((a) => { const q = thingOf(f, a.on); return q !== undefined && q.home === null && q.rack !== undefined; }) : []; if (with_.length === 0) return null;
  const lay = f.things.flatMap((q): Thing[] => {
    if (!with_.some((a) => a.on === q.id)) return [q]; const { lay: all, ...memo } = q.memo ?? {}, stood = (id: string, n: number, rack: number): Thing => ({ ...q, bag: [], id, kind: id[0] === "k" ? "wreck" : "crate", n, rack, home: bayAt(rack), memo }) as Thing;
    return typeof all === "string" ? all.split(" ").flatMap((it) => { const [id = "", n, rack] = it.split(","); return rack === "" || rack === undefined ? [] : [stood(id, Number(n), Number(rack))]; }) : [stood(q.id, q.n, q.rack as number)];
  });
  return { ...f, things: lay, arms: f.arms.map((a) => (with_.includes(a) ? { ...a, on: null } : a)) };
}
/** Something that happened: `t` its name, the rest its fields. */
export type Ev = {
  /** A ship that breaks is whole again in so many turns. */ readonly back?: number;
  readonly t: string; readonly id?: string; readonly arm?: string; /** Who is used: a hand, or somebody aboard. */ readonly who?: string; readonly to?: string | null; readonly from?: string; readonly by?: string | null; readonly rib?: number | null; readonly n?: number; readonly left?: number; readonly now?: number; /** In so many ms it goes up again. */ readonly up?: number;
  readonly wreck?: string | null; readonly kind?: string; /** How large it is drawn, and in `in` ms a hand has shut on it. */ readonly large?: number; /** What is made is a piece of a ship of this kind. */ readonly of?: string; /** And it was cut off this. */ readonly off?: string; /** The hand that comes with it. */ readonly hand?: Hand; readonly in?: string | number | null; readonly on?: number | string; readonly why?: string; readonly key?: string; readonly act?: string; /** Of a wound that a hand made of a blunt blow: which hand, and how large the blow was. */ readonly soft?: string; readonly whole?: number; /** Which of the acts of whoever did it, by its place among them. */ readonly at?: number; /** The cubicle that something is stowed in. */ readonly rack?: number; /** Where a ship that comes now waited behind the row, by the place it had there. */ readonly behind?: number; /** What she threw comes back with every hand still on it. */ readonly held?: boolean; /** Who gave the order for this blow, if not whoever strikes it. */ readonly order?: string;
  /** A squeeze: what each hand gives to it, one after the other; null: no hand's. */ readonly hands?: readonly (readonly [string | null, number])[];
  /** Of a squeeze: a whole chain pulls, and its hands stand in `hands` from the one on the ship up. */ readonly chained?: true;
  /** The fight is won, and another ship comes as this one falls. */ readonly next?: true;
};
export type Tried = { readonly state: Fight; readonly events: readonly Ev[] };

/** What of a blow gets through to her: an edge opens a wound, a blunt one takes the blood at once (asked for so, 2026-12-23). */
/** What her wounds bleed in these, and nothing that a ship takes. */
export const bledIn = (events: readonly Ev[]): number => events.reduce((n, e) => n + (e.t === "bleed" && e.rib != null ? (e.n ?? 0) : 0), 0);
export const goesIn = (e: Ev): boolean => e.t === "wound" || e.t === "batter";

/** What is said of a thing that is pointed at. */
export type Told = { readonly title: string; readonly words: string; /** A foe: what it does at the end of this turn, and what is known of the next. */ readonly now?: string; readonly next?: string };

/** How many hands fewer come as a turn begins, and who takes them. */
export type Fewer = { readonly n: number; readonly by: string };
export const fewerIn = (events: readonly Ev[], took: (by: string) => string): Fewer | null => {
  const less = events.filter((e) => e.t === "room" && (e.n ?? 0) < 0);
  return less.length === 0 ? null : { n: less.reduce((n, e) => n - (e.n ?? 0), 0), by: [...new Set(less.map((e) => took(String(e.by ?? ""))))].filter((q) => q !== "").join(", ") };
};
export const fewerSaid = ({ n, by }: Fewer): string => `${n === 1 ? "One hand" : `${n} hands`} fewer${by === "" ? "" : `: ${by}`}.`;

/** `hands`: how many new ones come at least and at most: one that takes two places leaves room for fewer. `full`: every hand that is there then holds something. `free`: the ships that are caught now and are not then, with what still holds them. `grips`: what each hand that goes on holding has then. */
export type Next = { readonly hands: readonly [number, number]; readonly fewer: Fewer | null; /** How many places are taken by hands that stay. */ readonly stay: number; readonly full: boolean; readonly free: ReadonlyMap<string, { readonly grip: number | null; readonly pull: number | null }>; readonly grips: ReadonlyMap<string, number>; /** The ships that something which was put off is for: the grip on each as that turn begins, what catches it, and its hull as that turn ends. */ readonly late: ReadonlyMap<string, { readonly grip: number | null; readonly pull: number | null; readonly hull: number | null }>; };

/** What a ship says when an icon at it is pointed at: what that icon says first, and then all of its own, nothing twice (asked for so, 2026-12-24). */
export const withAll = (ship: Told, icon: string): Told => {
  if (ship.words.startsWith(icon)) return ship;
  const first = sentences(icon), rest = (text = ""): string => sentences(text).filter((q) => !first.includes(q)).join(" ");
  return { ...ship, words: `${icon} ${rest(ship.words)}`.trim(), now: rest(ship.now) };
};
const sentences = (text: string): string[] => text.split(/(?<=[.!?])\s+/);
/** Of a ship, a hand or a thing no sentence twice: the Lurker's sheet had one of them three times, once for each of its missiles (2026-12-26). */
export const once = (it: Told): Told => { const had = new Set<string>(), first = (text: string): string => sentences(text).filter((q) => q !== "" && !had.has(q) && had.add(q)).join(" "); return { ...it, words: first(it.words), ...(it.now === undefined ? {} : { now: first(it.now) }), ...(it.next === undefined ? {} : { next: first(it.next) }) }; };

/** A hand that can do nothing now, and looks it: one that was cut lay there as bright as the others and would not be taken up (2026-12-22). */
export const benched = (a: Hand): boolean => a.limp || (a.out ?? 0) > 0;
/** The ship that hangs on this hand, as a Limpet does; one that has shut the hand in is held by it (asked for so, 2026-12-25). */
export const clings = (a: Hand): string | null => (a.stuck != null && a.stuck !== a.on ? a.stuck : null);
/** A hand that the ship it holds has shut in. */
export const isShutIn = (a: Hand): boolean => a.stuck != null && a.stuck === a.on;
/** For how long a hand is no use. */
export const outFor = (a: Hand): string => ((a.out ?? 0) > 1 ? `no use for ${a.out} turns` : "no use this turn");
/** A ship no hand can grab now. Hits and throws may get there all the same, and only where they do not is it "out of reach". `says`: the few words under its name. `why`: the sentence, with whom it waits for by name; `by`: who that is. */
export type Reach = { readonly says: string; readonly why: string; readonly by: string | null };

/** An icon, its number, and what it says when it is pointed at. `dots`: in so many turns. `of`: the kind that comes. */
export type Sign = { readonly icon: Icon; /** Written with a sign of its own where it is what something adds: "+45". */ readonly n?: number | string | undefined; readonly dots?: number | undefined; /** Of a blow: on so many bays. */ readonly times?: number | undefined; readonly size?: number | undefined; readonly of?: string | undefined; readonly color?: string | undefined; /** It is no part of what is said of the grip: it stands clear of that and of the ring (asked for so, 2026-12-25). */ readonly apart?: true; readonly says: string };

export type Battle = NonNullable<ReturnType<Asked["battle"]>> & { readonly lights: { readonly was: number; readonly left: number; readonly grows: number; /** Who puts how many out. */ readonly by: readonly { readonly name: string; readonly n: number }[] } };

export interface Rules {
  /** What an act comes to, as far as she can know it: nothing that was hidden is in it. */
  tries(f: Fight, key: string): Tried;
  /** Who of those aboard does something by this act, and where that is seen. */
  doings(f: Fight, key: string, events: readonly Ev[]): readonly Doing[];
  /** And who has done something before her first act. */
  begun(f: Fight): readonly Doing[];
  /** Whether the act can be done now. */
  can(f: Fight, key: string): boolean;
  /** The fight without the last act of this hand: what can be done there, the key of that act, whose acts go with it, and what is called otherwise there, by the name it has now. null: it has done nothing that can be taken back (asked for so, 2026-12-24). */
  takesBack?(since: Since<Fight>, hand: string): { readonly state: Fight; readonly keys: readonly string[]; readonly did: string; readonly goes: readonly string[]; readonly names: ReadonlyMap<string, string | null> } | null;
  /** The end of this turn, up to where the next begins. */
  ends(f: Fight): Tried;
  /** The grip of a hand on what it holds, or on this one of several. */
  power(f: Fight, hand: Hand, on?: string): number;
  gripOn(f: Fight, id: string): number;
  /** The grip that catches a foe; null when nothing does. */
  pull(f: Fight, foe: Foe): number | null;
  /** The ships that lie on one line with one that a hand holds, and have no more pull than that one, though their own is more (Convoy Line: asked for so, 2026-12-24). */
  tows(f: Fight): readonly { readonly from: string; readonly to: string }[];
  /** Each hand whose line is made fast by her tail while no hand on its ship takes a place, and what stands there: another thing, or that ship (In Tow: asked for so, 2026-12-24). */
  ties(f: Fight): readonly { readonly hand: string; readonly ship: string; readonly to: string }[];
  /** Nothing catches it for as long as another ship guards it. */
  guarded(f: Fight, foe: Foe): boolean;
  caught(f: Fight, foe: Foe): boolean;
  /** Whether its own line names something it goes on with though it is caught. */
  goesOn(f: Fight, foe: Foe): boolean;
  /** The rib an act comes to as things are: the one it is meant for, unless something of hers draws it to another. null: nobody knows. */
  aims(f: Fight, foe: Foe, a: Act): number | null | undefined;
  /** Why no hand can take hold of a ship as things lie; null: one can, or has it. */
  reach(f: Fight, foe: Foe): Reach | null;
  /** What stands in front of a rib. */
  front(f: Fight, rib: number): string | null;
  /** The things she would keep if it ended so. */
  keeps(f: Fight): readonly string[];
  /** What somebody aboard keeps of a fight that is over and paid, and who. */
  kept(f: Fight): ReadonlyMap<string, string>;
  /** The fight as it is paid if it is over when this turn ends, as things lie. */
  paid(f: Fight): Fight;
  /** How often such a thing is paid: a wreck in The Shy One twice, a bundle for each in it. */
  pays(f: Fight, id: string): number;
  /** How a hand looks: a name in the ship's `KINDS`, and whether it is taken metal. */
  looks(hand: Hand): { readonly looks: string; readonly metal: boolean };
  name(hand: Hand): string;
  /** The grip it has when it comes. */
  fresh(hand: Hand): number;
  /** How many of her places it takes: what takes two is seen to (asked for so, 2026-12-23). */
  places(hand: Hand): number;
  /** What the way it has grown is called; null: it has not grown further. */
  grown(hand: Hand): string | null;
  /** The sign of one that was made better (`rules/plus.ts`). */
  plus(hand: Hand): Plus;
  /** Where a hand's own picture is, as `part/palm`: the one on its card. */
  slot(hand: Hand): string;
  /** Who or what took a hand from this turn, by the `by` of a "room" event; "": nobody with a name. */
  took(f: Fight, by: string): string;
  /** Who a foe is. */
  who(kind: string): string;
  /** What a hand holds, in the middle of a sentence, by the word on its card: "container", "missile". */
  noun(x: Thing): string;
  /** What a ship forbids or does all this turn, and what it does at `end` that nothing else on the board shows, in its own words; null: nothing. */
  notice(f: Fight, foe: Foe, end: Tried | null): string | null;
  /** The same for the new look: an icon each, with its number and the sentence it says when it is pointed at (asked for so, 2026-12-23). `words`: what no icon says yet. */
  signs(f: Fight, foe: Foe, end: Tried | null): { readonly icons: readonly Sign[]; readonly words: string | null };
  /** It has broken in this fight, and is back later: null for every other ship (asked for so, 2026-12-24). */
  returns(f: Fight, id: string): Sign | null;
  /** Whether a blow of this ship is a blunt one, that leaves no wound. Without an act: what it strikes with. */
  blunt(f: Fight, foe: Foe, act?: Act): boolean;
  /** A blunt blow of `x` that nothing stops at that bay: the wound that a hand of hers makes of it, and which hand; null: it takes the blood. */
  bruises(f: Fight, rib: number, x: number, by: string): { readonly n: number; readonly hand: string } | null;
  /** What a blow does that nothing stops: in a sentence. */
  gets(blunt: boolean): string;
  /** The ship with the least hull, as the rules have it; undefined: none has a hull. */
  weakest(f: Fight): Foe | undefined;
  /** The blow that a ship still to come has ready, by the place kept for it: it lands in the turn that ship comes. null: every other one (asked for so, 2026-12-24). */
  /** Where a ship that shows two turns strikes next turn, if it is one bay, and for how much. */
  overNext(f: Fight, foe: Foe): { readonly rib: number; readonly n: number; readonly blunt: boolean } | null;
  ready(f: Fight, slot: number): { readonly n: number; /** At so many bays. */ readonly times: number; readonly blunt: boolean; readonly says: string } | null;
  /** What a ship is built of that comes apart one piece a turn; null: every other one (asked for so, 2026-12-24). */
  pieces(f: Fight, foe: Foe): Pieces | null;
  /** Somebody aboard who stands in a bay where no blow lands, and for how many turns yet: Claire. */
  keepsOff(f: Fight): { readonly who: string; readonly rib: number; readonly turns: number; readonly says: string } | null;
  /** How many hands at once haul it away, where that is what it asks for and no grip; null: every other ship. */
  haulers(kind: string): number | null;
  /** What comes down when the pane of the Glasshouse that is hit next breaks; null: nothing (asked for so, 2026-12-24). */
  glass(f: Fight, foe: Foe): Sign | null;
  /** What an icon at a ship says that stands there all the time, in one or two sentences. `a`: the blow it speaks of. */
  means(f: Fight, foe: Foe, icon: "catch" | "caught" | "never" | "hands" | "far" | "burn" | "blow", a?: Act): string;
  /** Of a ship that has taken so much from us in this run, and is there again: what we get back with it. */
  owes(blood: number): readonly Sign[];
  /** The one thing of it that decides whether the hand is used now, in a few words that stand under it. */
  short(hand: Hand): string;
  /** How large a foe is, 1 an ordinary one. */
  bulk(kind: string): number;
  tell(f: Fight, id: string): Told | null;
  /** The special arm the hand sits in, as The Davit: its kind, what it is called, and its words; null: a plain one. */
  arm(f: Fight, hand: Hand): { readonly kind: string; readonly name: string; readonly text: string } | null;
  /** Whether this hand can let go now and hold something else, that is not only another hand. */
  changes(f: Fight, hand: Hand): boolean;
  /** Whether all this hand gives, it gives to a hand it holds: on a ship it is a plain one. */
  forHand(hand: Hand): boolean;
  /** What the city did to the flagship before her first turn, for the lights she landed with, as if it had been told (rules/siege.ts). */
  strikesFirst?(f: Fight): readonly Ev[];
  /** Whether a ship of this kind is a flagship: with it gone the battle is won. */
  crown(kind: string): boolean;
  /** Why a Chain Flail can't throw its chain at this ship: the chain holds it, or it was hung there only now. null: it can, or it is none. */
  flails(f: Fight, hand: string, to: string | null): "held" | "next" | null;
  /** What a hand gives to another it holds besides more grip: "" where that is nothing. */
  lends(before: Fight, then: Fight, held: string): string;
  /** Whether nothing comes of the rule of this hand where it is brought: "ships": it is for ships; "caught": it wants a caught one, and nothing catches this; "hook", "choke": the same for the two that do nothing but catch. null: it does something, or may. */
  idle(f: Fight, hand: string, to: string | null): "ships" | "caught" | "hook" | "choke" | null;
  /** Whether its gift is to take over what another hand holds (Handover Reflex). */
  relieves(f: Fight, hand: Hand): boolean;
  /** The word that the weapons of its people have; null: it has none. */
  word(hand: Hand): string | null;
  /** Whether this hand, put on that one, lets it act again: a weapon of the Court. */
  orders(f: Fight, hand: Hand, to: Hand): boolean;
  /** Whether this hand is one that throws other hands. */
  tosses(hand: Hand): boolean;
  /** Whether this hand drags a ship along her bays, and has one that nobody has caught yet: pulled to a bay it is that which is meant, and not that it lets go (2026-12-26). */
  hauls(f: Fight, hand: Hand): boolean;
  /** Why what is taken up cannot go to a thing, and what to do instead: null when there is nothing to say. */
  refuses(f: Fight, who: string, to: string): Refusal | null;
  /** The act that does the most for her now, for whoever has to be shown one; null: there is none but to end the turn. */
  best(f: Fight, keys: readonly string[]): string | null;
  /** What is certain of the beginning of the next turn if this one ends as things lie; null: there is none. */
  next(f: Fight): Next | null;
  /** What stands with those aboard whose word runs out in a fight, and whether it has: what somebody has bet on it, how many turns somebody still keeps quiet. */
  stands(f: Fight): readonly { readonly says: string; readonly lost: boolean }[];
  /** So many containers she sets out with, and so many lights each that is left lights again at the last stop. */
  readonly cargo: number;
  readonly relights: number;
  /** The first turn whose end puts out a light. */
  readonly dark: number;
  /** What a whole container takes. */
  readonly crates: { readonly n: number };
  /** All that a hand can stow now, each key with a cubicle that is free: what is in it is brought to one of them (asked for so, 2026-12-23). */
  stows?(f: Fight): readonly string[];
  /** Every bay that something held may be set before, its own among them: what the words of her hands give for it there, and which caught ships would come loose (asked for so, 2026-12-24). */
  seats?(f: Fight, id: string): readonly Seating[];
  /** The bays that the words of a hand speak of. */
  bays?(f: Fight, hand: string): readonly number[];
  /** The cubicle of everything that stands in her, by its number. */
  racks?(f: Fight): ReadonlyMap<string, number>;
  /** The cubicles in which nothing stands, without those of what is only out of them, while there are others (asked for so, 2026-12-24). */
  free?(f: Fight): readonly number[];
  /** The battle over the city as things lie, and what its lights are when this turn has ended (`out`: so many the loose ships put out); null: this is no such fight. */
  battle(f: Fight): Battle | null;
  /** Talok: what he is ready for, what he will be ready for next turn if she does no more than she has, and how many times as much hurts him now. */
  readies(f: Fight): { readonly id: string; /** What it does this turn. */ readonly says: string; readonly now: keyof Habit; readonly next: keyof Habit | null; readonly times: number } | null;
  /** Whether a light goes out in the city if the turn ends as things are. */
  dims(f: Fight): boolean;
  /** No ship stands any more and the turn's end is the end of it: "take", or "in" where it was the last of the run, or "next" where another comes at once: no door opens for that one, and nothing is brought home. "lost": she is dead when this turn ends, as things lie. null: it goes on. */
  over(f: Fight): "take" | "in" | "next" | "lost" | null;
  /** Whether anything in her hands, or a wreck in a cubicle, is hers if it ends now. */
  takes(f: Fight): boolean;
  /** So many containers she holds, or that stand before her, find no cubicle if it ends now, and are left behind. */
  behind(f: Fight): number;
}

/** `light`: what the way out has to do with: hands that can do it, or `slot<hand>`, the place where a hand lets go. */
export type Refusal = { readonly text: string; readonly light: readonly string[] };

/** A key of the fight, as a drag does it: what is taken up, and what it is brought to. `to` null: it is let go. */
export type Move = { readonly key: string; readonly verb: string; readonly who: string; readonly to: string | null };
/** The key of what is done, without the act that is taken back for it: only then are its words where they are looked for. */
export const actIn = (key: string): string => (key.startsWith(TAKE_BACK) ? key.split(":").slice(2).join(":") : key);
export function moveOf(key: string): Move | null {
  const [verb = "", a = "", b = ""] = key.split(":");
  switch (verb) {
    case "end": return null;
    case "swarm": return { key, verb, who: "swarm", to: a };
    case "drop": return { key, verb, who: a, to: null };
    // What another hand holds is brought to the hand that takes it over.
    case "pass": return { key, verb, who: b, to: a };
    case "put": return { key, verb, who: a, to: `r${b}` };
    case "sit": return { key, verb, who: a, to: `place${b}` };
    // What a hand holds is brought to a cubicle.
    case "stow": return { key, verb, who: a, to: `n${b}` };
    default: return { key, verb, who: a, to: b };
  }
}

export const holds = (a: Hand, id: string): boolean => a.on === id || a.also?.includes(id) === true;
export const handsOn = (f: Fight, id: string): Hand[] => f.arms.filter((a) => holds(a, id));
/** What this hand holds in the end, all down a chain of hands: ships, wounds, things. */
export const endsOf = (f: Fight, id: string | null, past: readonly string[] = []): readonly string[] => { const a = id === null || past.includes(id) ? undefined : f.arms.find((x) => x.id === id); return a === undefined ? [] : [a.on, ...(a.also ?? [])].flatMap((x) => (x === null ? [] : f.arms.some((q) => q.id === x) ? endsOf(f, x, [...past, a.id]) : [x])); };
export const foeOf = (f: Fight, id: string | null | undefined): Foe | undefined => f.foes.find((x) => x.id === id);
/** Who is caught in this fight, by name. */
export const caughtIn = (rules: Pick<Rules, "caught">, f: Fight) => (id: string): boolean => { const x = foeOf(f, id); return x !== undefined && rules.caught(f, x); };
export const thingOf = (f: Fight, id: string | null | undefined): Thing | undefined => f.things.find((x) => x.id === id);
/** Her containers in this fight, on her back, in a hand or before a rib. */
export const crates = (f: Fight): number => f.things.reduce((n, x) => n + hersIn(x), 0);
/** So many of her containers it is: one, all that are tied together, or those tied to a wreck that are paid beside it. */
export const hersIn = (q: Thing): number => (q.kind === "crate" ? Math.max(1, boxesIn(q)) : Number(q.memo?.["crates"] ?? 0));
export const handOf = (f: Fight, id: string | null | undefined): Hand | undefined => f.arms.find((x) => x.id === id);
/** The cubicle that this hand has stowed something in: it lies over it, tired, as long as it has had its act (asked for so, 2026-12-23). From the next turn on it can act again and hangs in its place like every free hand: it lay there flat with a small 1, and a stranger took it for done (asked for so, 2026-12-24). Null: it has stowed nothing this turn, or has something else to do. */
export const stowedIn = (a: Hand | undefined): number | null => { const n = (a as { readonly memo?: Readonly<Record<string, unknown>> } | undefined)?.memo?.["stowed"]; return a !== undefined && a.on === null && a.acted && !a.limp && a.stuck == null && typeof n === "number" ? n : null; };
export const isWound = (id: string): boolean => /^w\d$/.test(id);
export const RIBS = 5;
/** The worst shot that comes to a rib with nothing in front of it as this turn ends. */
export function open(f: Fight, rules: Rules): { readonly rib: number; readonly n: number } | null {
  const all = rules.ends(f).events.flatMap((e) => (goesIn(e) && typeof e.rib === "number" && (e.n ?? 0) >= 4 && rules.front(f, e.rib) === null ? [{ rib: e.rib, n: e.n as number }] : []));
  return all.sort((a, b) => b.n - a.n)[0] ?? null;
}
