// The board: where everything stands, how it moves, what is under the pointer, and the turn played out. It keeps nothing
// of the rules; what would come of a drag is the fight itself, stepped on a copy.

import { type Crack, draws } from "./crack.ts";
import { type Air, bentBy, FIRST as TO_WRIST, HALF, hang, type Laid, WRIST } from "./chain-lay.ts";
import { lasts as crackLasts } from "./crack-time.ts";
import type { Arms, Reach, Spot } from "./arms-types.ts";
import type { Answers, HerBody, Loosens, Sees, Told as ToHer } from "../ship.ts";
import type { People } from "../peoples.ts";
import { peopleOf as knownOf } from "../peoples.ts";
import { Aura } from "./aura.ts";
import { IN_BAY, TURNS, bayAt } from "../../rules/cubicles.ts";
import { comesDown, comesOver, deep, HAULS, QUARRIED, STANDS, TEARS } from "../../look/hauled.ts";
import { dims } from "../../ship/dead.ts";
import { weighs } from "../../ship/struck.ts";
import { quiet } from "../../../../packages/shell/src/art/coming.ts";
import { pace } from "../../ship/watch.ts";
import { ready } from "../../ship-painted/ahead.ts";
import { painted } from "../art.ts";
import { called, effect, gripAt, itsOwn, loose, taken } from "./drag.ts";
import { enough } from "./enough.ts";
import { holdsNext, laidOf, nextTurn, takesNext } from "./laid.ts";
import { type Back, backOf, takesBack, tries } from "./takeback.ts";
import type { Icon } from "../../look/icons.ts";
import { type Since, TAKE_BACK } from "../../rules/fight-door.ts";
import { boxPaint } from "../racks.ts";
import { saidNow as lightsSaid, tellsLights } from "../ink/said.ts";
import { BAR, BATTLE } from "../words.ts";
import type { Weapon } from "../weapons.ts";
import { NO_HOLD, takesOf, weaponOf } from "../weapons.ts";
import { BLOWS, mark, missile, type Way } from "./blows.ts";
import { type Aim, type Away, Strikes, stand as goesTo, turn as turned } from "./strikes.ts";
import { Swallows } from "./swallows.ts";
import { adrift, Runs } from "./runs.ts";
import { Hauls, type Taker, TOOLS } from "./takes.ts";
import { Bends, type Dent } from "./bends.ts";
import { Bringing } from "./bringing.ts";
import { RULES } from "../../fight/engine.ts";
import { farSize, GREAT, isBehind, lands, lateAs, lateFoes, lateSlot, rankSize, ranks } from "./late.ts";
import { FAR_PER_SPEED, forceOf, pxOf, Tips } from "./hits.ts";
import { BOX, PLAIN, box, boxSeen, crushed, picture, plate, ship, torn, wreck } from "./foes.ts";
import { type Metal, metalOf } from "./metal.ts";
import type { Hull, Hulls } from "./hulls-types.ts";
import { makeHulls, piece } from "./hulls.ts";
import { columnsOf, type Free, SIGN, type Stood } from "./blow-column.ts";
import { HAND, fine, fromUnder, hidden, inRing, noted as notes } from "./finger.ts";
import { C, OWED, dark, type Face, GAINS, NAMES, NAMES_PHONE, TAKES, UNDER, drop, even, fold, font, grounded, named, palm, pitch, plated, quote, speech, standing, under, wiped, write } from "./ink.ts";
import { city, ray, revolt } from "./city.ts";
import type { PutsCity } from "../../look/city/on-board.ts";
import { among, type Grasp, grasp, leaning, onBlock, PLACED, sized, strewn, heldBy } from "./grasp.ts";
import { CROSSES, Clasps, SHUTS } from "./clasps.ts";
import { PANE, paneLeft, panes } from "../../content/foes/glasshouse.ts";
import { gives } from "./ring.ts";
import { inked, newBody } from "../../look/dress.ts";
import { blot, rays, ruled } from "../ink/marks.ts";
import { INKS } from "../ink/inks.ts";
import { penned } from "../ink/pen.ts";
import { barred, hullRing, ringed } from "../ink/ring.ts";
import { pieceMarks } from "./ring.ts";
import { stroke } from "../ink/stroke.ts";
import { inTurns } from "../../fight/words.ts";
import { broad, each, HIGH, icon, knowsFace, lay, outline, type Stands, type Token, turns, waitWide, wordOf } from "./tokens.ts";
import { Flights, type Hit } from "./flights.ts";
import { armTag } from "./arm-tag.ts";
import { type Gift, gifts, Givers } from "./given.ts";
import { KNOCKS, Quills } from "./quill.ts";
import type { Longer, Playing } from "./play.ts";
import { freeing, play, runningIn } from "./play.ts";
import type { Leaves } from "./ends.ts";
import { stepsBack } from "./steps-back.ts";
import { type Box, type Choice, fan, inside, meant, OPENS, PASSES, type Popped, RESTED, RESTS, type Ring, seated, SIZE, stands } from "./popout.ts";
import { type Area, areas, type Field, coversHere, fieldAt, type Ground, rightOn, type Under, type Up, within } from "./fields.ts";
import { after, DARK, GOLD, STOWS, golden, letsGo, noted, trails, wide } from "./ends.ts";
import { gold } from "./gold.ts";
import { Past } from "./past.ts";
import { Seats } from "./seats.ts";
import { givesWay } from "./gives-way.ts";
import { gape } from "./gape.ts";
import { type Gush, gashAt, gush, lasts, SETTLES } from "./gash.ts";
import type { Act, Ev, Fewer, Fight, Foe, Hand, Move, Next, Refusal, Rules, Seating, Sign, Thing, Told, Tried } from "./seam.ts";
import type { Eye, Plate } from "./kinds.ts";
import type { Mark } from "./marks.ts";
import { aside, beside } from "./marks.ts";
import { type Asks, Wrists } from "./wrists.ts";
import { has, nestOf, shows, torn as tornLoose } from "./shows.ts";
import { apart, bayOf, linked, pairOf, ROPES, winds } from "./chains.ts";
import { behind, convoy, DRAWN, filed, grazes, hooked, inFile, moorings, moved, near, RANK, sign, tag, towline } from "./kinds.ts";
import type { Line } from "./teach.ts";
import { asNow, byDoing, carries, CLOSES, END, fightBegins, firstHand, known, leads, learnt, line, oncePerFight, PULLS_OVER, saidNow, saw, stays, TAKES_A_SHIP } from "./teach.ts";
import { takes } from "./taken.ts";
import type { News } from "./left.ts";
import { counts, reads } from "./left.ts";
import { comes } from "./play.ts";
import type { Moment } from "../steps/moment.ts";
import { momentOf } from "../steps/moment.ts";
import { lastBy } from "../steps/by.ts";
import type { Frame } from "../steps/play.ts";
import { stepsNow } from "../steps/play.ts";
import { inStack, stack, stackSize } from "./stack.ts";
import { Unspent } from "./unspent.ts";
import { RIBS, asItLay, benched, bledIn, boxesIn, caughtIn, clings, crates, endsOf, fewerIn, fewerSaid, foeOf, goesIn, handOf, handsOn, hersIn, holds, isShutIn, isWound, actIn, meets, moveOf, outFor, stowedIn, thingOf, untouched, withAll } from "./seam.ts";
import { does, idles, turnedOn } from "./foretell.ts";
import type { Over } from "./arrival.ts";
import { Arrival } from "./arrival.ts";
import { Entry, OUTSIDE } from "./entry.ts";
import { ageOf, Fruits, isFruit, waits } from "./fruit.ts";
import { FREE, Freed } from "./freed.ts";
import { berth, HAS_WALL, headSize, type Niches, nichesOf, type Page, walled, wallFoot } from "./niches.ts";
import { type Beam, comesFrom, footOf, GATE, gated, gatesOf, type Walls, gateSize, HAS_GATES, laidOn, numberOn, numberOnPiece, offStone, ON_BLOCK, seatIn } from "./gates.ts";
import { Blocks, HANGS, left as until, type Room, slabIn } from "./blocks.ts";
import { quick } from "../move/pace.ts";
import { hangsAt, mouthOf } from "../../look/ships.ts";
import { herBack } from "../../look/art.ts";
import { lasts as doorsLast } from "../../look/doors.ts";
import { crossed } from "../../look/plus.ts";
import { type Line as Line_, noteAt, type Place, type Size, type Taken } from "../../look/note.ts";
import { breaksApart, flying, planter } from "../../look/missile.ts";
import { footAt, GIVES, LONG, palmOf, restOf, rowIn, type Says, saysIn, slides, unitOf, turretsFor } from "../../look/stand.ts";
import { type Led, ledPast } from "../../look/led.ts";
import { type Swing, swung, taken as takenBy, wayOf } from "../../look/swing.ts";

/** Known once a hand was called by its number: until then the numbers beside the hands say nothing to anybody (asked for so by the lead, 2026-12-22). */
const BY_KEYS = "by keys";
/** What the rules say of a ship when it has fired. */
/** What her own guns are drawn in, as the turn plays and before it. */
const HERS = "#ffe6a3";
/** What she will be sorry for if she does nothing about it. */
const WARN = "#ff9384";
/** How far the mark before a blow's number reaches, in heights of the number: the mark and the gap after it. */
/** So much nearer to one than to another a finger has to be to mean that one, px. */
const FINGER = 9;
/** So far the pointer may move while something is carried before what that would do is asked anew, px: a hand on a mouse trembles by one or two, and at the border of two places what was carried swung to and fro by up to 130 px (reported 2026-12-27). */
const TREMBLES = 5;
/** So far something may have gone on while something is carried before it is looked anew what lies where, px. And what `chosen` says where the pointer is right on something that no ring is about. */
const GLIDED = 8, ELSE = -2;
const MARKED = 1.26;
/** So much larger is a number in the frame over its bay than on her armour. */
const LARGER = 1.25;
const NOWHERE: ReadonlySet<number> = new Set();
/** What she loses, beside her blood: lighter than a warning, for it is small and lies on the sky. */
const OURS = "#ffb3a5";
/** Half as long as a ship of the row is, on a phone and on a page, before what makes one larger than another. */
const BULK = { phone: 56, page: 90 };
/** How many plates an act in the hand has at most. */
const PLATES = 3;
const when = (turns: number): string => inTurns(Math.max(1, turns));

/** What the board needs of her: what her body answers and is told (`../ship.ts`), her arms, and what is on her back. */
export type Her = Pick<Answers & HerBody, "place" | "coming" | "under" | "paint" | "canvas" | "arms" | "grasps" | "rests" | "stacks" | "shard" | "tool"> & Partial<Pick<Answers, "pick" | "falls">> & {
  /** The run ends, and her hands will leave her back (`HerBody.loosens`). */
  readonly loosens?: (won: boolean) => Loosens | null;
  tell(what: Pick<ToHer, "wounds" | "comes" | "struck" | "dead" | "hang" | "golden" | "dented" | "lights" | "sees" | "pulled" | "open" | "swings" | "swallows" | "runs" | "dips">): void;
  /** The containers on her back, as she is drawn: their part ids. */
  boxes(): readonly string[];
  /** These of them are not on her back any more. */
  lifted(boxes: readonly string[]): void;
};
export type Voice = (what: Ev) => void;
/** Her blood, the containers she would have if the fight ended now, and the lights of Viviston that burn. */
export type Living = { readonly blood: number; readonly bloodMax: number; readonly containers: number; /** The colour of each of them, as they stand in her; null: it has none of its own. */ readonly paints: readonly (string | null)[]; readonly lights: number; /** The last ship is broken, and what is left of it still drifts. */ readonly won: boolean };
/** Only what will be different. */
export type Goes = Partial<Omit<Living, "bloodMax" | "won" | "paints">>;
/** The edges of what is said, in the window. */
export type Edges = { readonly left: number; readonly top: number; readonly right: number; readonly bottom: number };
/** What one board hands on to the next where a ship comes as the last one still falls. */
export type Falls = {
  /** Draws what falls, `dt` seconds on. False: it is down. */
  draw(g: CanvasRenderingContext2D, t: CanvasRenderingContext2D, dt: number): boolean;
  /** The next board has drawn its first picture: the last one of the old board goes. */
  taken(): void;
};
export type Options = {
  /** The fight before this one has only just been won, and its ship still falls. */
  readonly falls?: Falls;
  readonly rules: Rules;
  readonly her: Her;
  /** What the bar over the page shows: as the board draws it now, and what of it is different when the turn ends. At every change, and while a turn plays. */
  readonly living?: (now: Living, goes: Goes) => void;
  /** Sends one of the fight's keys. */
  readonly act: (key: string) => void;
  /** Says what is pointed at, beside `at`; null: nothing. */
  /** `stands`: the one place where all that is pointed at says what it is; left out, on a card beside the thing. It answers where that stands now, null: nothing is said. */
  readonly tell: (what: { readonly told: Told; readonly stands?: Says; readonly at: Spot & { readonly r: number }; /** What the card lies on in no case. */ readonly clear: readonly Mark[]; /** Its picture, where it has one. */ readonly art: string | null; /** The numbers of its words as things lie. */ readonly now: Moment; /** What it does, step by step. */ readonly steps: readonly Frame[] | null } | null) => Edges | null;
  /** A line of teaching, over what it is about; null: none. */
  /** `shy`: only where it covers no number. `turn` and `acts`: of the board it is said about, whose things may still be `moving`. It says whether it is shown. */
  readonly note: (what: { readonly text: string; readonly shy: boolean; readonly at: Spot & { readonly r: number; /** It speaks of a blow at this rib. */ readonly rib?: number }; readonly turn: number; readonly acts: number; readonly moving: boolean } | null) => boolean;
  readonly say: Voice;
  /** The picture of Viviston, where there is one. */
  readonly city?: PutsCity | null;
  readonly calm: boolean;
  /** The fight is one that is gone back to, and its first picture was then: everybody is where they were, and nobody comes in (`move/pace.ts`). */
  readonly settles?: (since: number) => boolean;
  /** Counts the moments of the way back that were gone to or looked at (`move/pace.ts`). */
  readonly jumps?: () => number;
  /** Whether she wants the turns quick: then nothing in them takes longer for its order. */
  readonly brief?: () => boolean;
  /** What the clock of a turn is laid by from its first picture on: 1 as drawn, 0.5 for whoever has it fast. What is seen of it says so only from the second one on, and by then the first of it has been heard. */
  readonly pace?: () => number;
  /** How much longer than the others each ship of this fight is on its way to its first blow, ms. */
  readonly longer?: (v: Fight) => Longer;
};
/** So long a finger stays on a hand before it is only read, s. */
const READS = 0.6;
export type Shown = {
  readonly see: Fight;
  /** Null once the fight is over. */
  readonly next: Fight | null;
  readonly played: { readonly n: number; readonly key: string; readonly events: readonly Ev[] } | null;
  readonly clock: () => number | null;
  readonly legal: ReadonlySet<string>;
  /** Her acts that can still be taken back, each by itself. */
  readonly since?: Since<Fight>;
  /** Of the run. */
  readonly act?: number;
};
export type Fx =
  | { readonly k: "say"; x: number; y: number; /** It stands so far from the middle of this ship, or of this rib of hers, and goes with it. */ of?: { readonly id: string; readonly x: number; readonly y: number; /** And goes off that way. */ readonly way: Spot; /** The ship was in the air as it came, and there it stood under it. */ readonly flew?: true; /** Where it was when the ship was home again, and when that was. */ readonly from?: Spot & { readonly at: number } }; readonly text: string; /** How large it is written; 38 if nobody says. */ readonly px?: number; /** So much this ship has lost or won in this turn. */ readonly lost?: { readonly id: string; readonly n: number }; /** The city says it. */ readonly city?: true; readonly color: string; readonly from: number; readonly life: number; /** It is still read when the turn it came in is over, and as long however fast that plays: by the clock on the wall, from this second of it on. */ readonly stays?: true; readonly since?: number }
  /** One hand's part of what is done to a ship: it stands so far from where the sum will stand, and runs there. */
  | { readonly k: "part"; readonly by: Spot; readonly of: { readonly id: string; readonly x: number; readonly y: number }; readonly text: string; readonly from: number; readonly life: number }
  /** What a blunt blow takes, on its way into her blood. */
  | { readonly k: "returns"; readonly x: number; readonly y: number; readonly to: Spot; readonly n: number; readonly from: number; readonly life: number }
  /** A hand that was thrown, on its way back into her with its new number. */
  | { readonly k: "home"; readonly x: number; readonly y: number; readonly to: Spot; readonly n: number; readonly from: number; readonly life: number }
  | { readonly k: "pours"; readonly x: number; readonly y: number; readonly to: Spot; readonly text: string; readonly px: number; readonly from: number; readonly life: number }
  | { readonly k: "mark"; readonly x: number; readonly y: number; readonly weapon: Weapon; readonly color: string; readonly from: number; readonly life: number }
  | { readonly k: "chips"; /** The kind of ship they come from. */ readonly of?: string | undefined; /** They come from all along this, to both sides of the place, and fly off mostly the way it goes. */ readonly line?: Spot | undefined; readonly x: number; readonly y: number; /** Which way most of them go. */ readonly way: Spot; readonly n: number; readonly size: number; readonly color: string; readonly from: number; readonly life: number; readonly seed: number }
  /** A blow on its way up a chain of hands (crack.ts); `pace`: so many times as fast. */
  | { readonly k: "crack"; readonly of: Crack; readonly pace: number; readonly from: number; readonly life: number }
  | { readonly k: "revolt"; readonly a: Spot; readonly b: Spot; readonly of: string; readonly keel: Spot; readonly lead: number; readonly from: number; readonly life: number }
  /** The missiles of the city on their way up to these ships, there after `lead` s; and then what is seen as they hit. */
  | { readonly k: "volley"; readonly to: readonly (readonly Spot[])[]; readonly lead: number; readonly from: number; readonly life: number; readonly seed: number }
  | { readonly k: "ray"; readonly a: Spot; readonly b: Spot; readonly r: number; readonly from: number; readonly life: number }
  | { readonly k: "bits"; readonly x: number; readonly y: number; readonly n: number; readonly color: string; readonly from: number; readonly life: number; readonly seed: number }
  | { readonly k: "dust"; readonly x: number; readonly y: number; readonly from: number; readonly life: number; readonly seed: number }
  /** A planter that is broken: how it lay, how long it is, and which way what grew in it drifts on, by the second. */
  | { readonly k: "pot"; readonly x: number; readonly y: number; readonly turn: number; readonly long: number; readonly way: Spot; readonly from: number; readonly life: number }
  /** Blood out of a wound that opens. */
  | ({ readonly k: "gush"; readonly from: number; readonly life: number } & Gush)
  | { readonly k: "drops"; readonly x: number; readonly y: number; readonly n: number; readonly from: number; readonly life: number }
  | { readonly k: "ring"; readonly x: number; readonly y: number; readonly r: number; readonly color: string; readonly from: number; readonly life: number };

/** Of this colour are the pieces that break off a ship. */
const PLATE = "#66727f", STONE = "#a7a297", /** Which of the pieces that fly about is an engine (look/index.ts). */ ENGINE = 6;
/** A blow that was shown before the turn ended: whose, at which rib, and where its way and its number were. */
type Warned = { readonly id: string; readonly by: string; readonly rib: number; readonly from: Spot; readonly to: Spot; readonly at: Spot; readonly flies: boolean; readonly n: number; readonly weapon: Weapon; readonly as: Struck; readonly px?: number; /** One of many small ones. */ readonly rains?: boolean };
/** What the ways of many blows are drawn in, by the place of their ship. */
const TONES = ["#ff8b78", "#f0b872", "#cf9cf0"] as const;
/** What will be written of the turn to come, as beside her blood. */
const TO_COME = "#ffb3a5";
/** The icon of what strikes. */
type Struck = "edge" | "block" | "missile";
/** Of a blow that a hand of hers makes a wound of: how large it comes, and which hand. */
type Soft = { readonly whole: number; readonly hand: string };
/** What comes to a bay is one number for each of the two kinds of blow, however many ships send it (asked for so, 2026-12-23): the first of them takes the others in. While what is held stops some of them, the number is what is left of all. */
function summed(all: { readonly id: string; readonly text: string; readonly rib?: number; readonly as?: Struck; readonly dots?: number; readonly struck?: true; readonly off?: true; readonly alpha: number; readonly color: string; readonly was?: number; readonly full?: number; readonly also?: readonly string[]; readonly soft?: Soft }[], /** These stand each by itself. */ apart: ReadonlySet<string>): void {
  const alike = new Map<string, (typeof all)[number][]>(); for (const q of all) if (q.rib !== undefined && !apart.has(q.id)) { const key = `${q.rib} ${q.as} ${q.dots ?? 0} ${q.struck === true}`; alike.set(key, [...(alike.get(key) ?? []), q]); }
  for (const some of alike.values()) {
    if (some.length < 2) continue; const come = some.filter((q) => q.off !== true), told = come.length > 0 ? come : some, sum = (of: typeof some, n: (q: (typeof all)[number]) => number): number => of.reduce((m, q) => m + n(q), 0), { off, ...first } = told[0]!, soft = told.find((q) => q.soft !== undefined)?.soft;
    all[all.indexOf(told[0]!)] = { ...first, ...(come.length > 0 || off === undefined ? {} : { off }), text: `${sum(told, (q) => parseInt(q.text))}`, was: sum(some, (q) => q.was ?? parseInt(q.text)), ...(told.some((q) => q.full !== undefined) ? { full: sum(told, (q) => q.full ?? parseInt(q.text)) } : {}), alpha: Math.max(...told.map((q) => q.alpha)), also: some.flatMap((q) => (q === told[0] ? [] : [q.id])), ...(soft === undefined ? {} : { soft: { ...soft, whole: sum(told, (q) => q.soft?.whole ?? parseInt(q.text)) } }) }; for (const q of some) if (q !== told[0]) all.splice(all.indexOf(q), 1);
  }
}
/** Seconds: so long the pointer stays on a ship before the numbers of the hands there come out, and so long one is on its way in or out of sight. */
const ASKS = 0.18, FADES = 0.14;
/** Seconds in which the parts of several hands run to where their sum will stand. */
const RUNS = 0.13;
/** So long after the doors over her back begin to fall the first ship sets out, in seconds: they begin slowly, and the first is seen to fall then; and so long it waits for them at most. */
const BEFORE = 0.36, HOLDS = 12;
/** What is done in the middle of a place where several things can be done: the first of these. */
const FIRST: readonly string[] = ["pass", "grab", "strike", "use", "sit", "drop", "put", "throw", "move", "stow"];
/** What puts a hand on something. */
const TAKES_HOLD: ReadonlySet<string> = new Set(["grab", "move"]);
/** How sharply the second of these hands of a chain turns against the first. */
const apart_ = (laid: Laid | undefined, a: string, b: string): number => { const p = laid?.at.get(a), q = laid?.at.get(b); return p === undefined || q === undefined ? 0 : bentBy(p, q); };
const ease = (k: number): number => (k < 0 ? 0 : k > 1 ? 1 : k * k * (3 - 2 * k));
const signed = (n: number): string => `${n < 0 ? "−" : "+"}${Math.abs(n)}`;
const clone = (f: Fight): Fight => structuredClone(f);

/** The first of these that is so far from all of those; else the one that is farthest from the nearest. */
const clearest = (all: readonly Spot[], from: readonly Spot[], far: number): Spot => all.reduce((best, q) => (clear(q, from, far) > clear(best, from, far) + 1 ? q : best));
/** How far this is from the nearest of those, and no more than `far`. */
const clear = (q: Spot, from: readonly Spot[], far: number): number => Math.min(far, ...from.map((n) => Math.hypot(n.x - q.x, n.y - q.y)));
/** How far a place is from the line between two others. */
const off = (p: Spot, a: Spot, b: Spot): number => {
  const x = b.x - a.x, y = b.y - a.y, q = Math.max(0, Math.min(1, ((p.x - a.x) * x + (p.y - a.y) * y) / (x * x + y * y || 1)));
  return Math.hypot(p.x - a.x - q * x, p.y - a.y - q * y);
};
/** Where the i-th of n hands stands round what they hold: an angle, spread out under it. */
/** Whose shield it is. Whoever is nobody's rides with the Melk. */
const peopleOf = (kind: string): People => knownOf(kind) ?? "melk";
/** How far a free hand comes towards the pointer: one that hangs under her hardly does, for the page ends there. How wide its words may be. */
const HEAVES = 8, SAYS = 190;
/** So near to a ship a hand that is pulled is not let go of; so far a hand at work comes off what it holds under the pointer, on a page 1440 wide; so near the pointer has to be for all of them to loosen; and how they stir while nobody does anything, in seconds. */
/** So far off the plates, in sizes of its palm, a hand stands open that takes hold only next turn (asked for so, 2026-12-24). */
const CLEAR = 0.8;
const NOBODY: ReadonlySet<string> = new Set();
const CALLS = { first: 0.7, apart: 0.22, lasts: 0.95, every: 2.8, up: 34 } as const;
/** What is ours is blue and what hurts them brick red, as everywhere; where nothing comes of it there is only ink. */
const FIELD = { ours: "36,84,150", harm: "158,42,30", none: "31,27,38" } as const;
/** Said where a hand would hold another and nothing would come of it. */
const NOTHING = "Adds nothing";
/** So many missiles the city has for each ship it strikes. */
const SALVO = 7;
/** What a part's own act is called where it has a word of its own. */
/** What these parts do they do with the hands of their chain. */
/** So long is a chain now, in the words of its parts. */
const LINKED = "chain of ";
const CHAINS: ReadonlySet<string> = new Set(["graspReflex", "tugOfWar", "trapeze", "armInArm", "crackTheWhip", "fingerLadder", "somebodysAnchor"]);
const USES: Readonly<Record<string, string>> = { afterYou: "Give it", somebodysAnchor: "Throw the chain", burningGlass: "Call the city", trapeze: "Swing over", crackTheWhip: "Crack it" };
/** What each field is called while it is only there, as the owner saw it on the sketch (2026-12-27). A bay and a cubicle show it themselves. */
const WORDS: Readonly<Record<string, (f: Field) => string>> = { throw: () => "Throw it", stow: () => "Stow it", grab: (f) => (/^f/.test(f.on ?? "") ? "Hold it" : ""), move: (f) => (/^f/.test(f.on ?? "") ? "Hold it" : ""), strike: () => "Hit it", use: () => "Use it", put: () => "Cover", swarm: (f) => (f.on === "her" ? "You" : "Send them") };
/** `?drag=old` in the address: the way before the fields, for comparing. */
const FIELDS = new URLSearchParams(globalThis.location?.search ?? "").get("drag") !== "old";
const ASIDE_OF = 60, LOOSE = 13, NEAR_HANDS = 90, STIRS = { first: 0.9, apart: 0.28, lasts: 0.75, every: 5 } as const;
/** A container that is carried is no more than a third wider than one that stands in her (asked for so, 2026-12-23). */
const CARRIED = 4 / 3, /** and how wide a stack before a bay may be, in containers */ BROAD = 1.6;
/** What she holds from below or from above is between her fingers and her thumb: how far beside its middle her hand is, for its width, so that its number is read; and how far her palm is outside its edge, in halves of a palm (asked for so, 2026-12-23). */
const ROUND = { aside: 0.27, off: 0.75, /** and low over a stack */ low: -0.5 } as const;
/** How far from one another two ships are, from middle to middle, when one of them is held over a rib. */
const ASIDE = 330;
/** How far over her back the middle of a caught ship is at least, on trial: in the lesson, whose words take room above, it sank onto her (asked for so, 2026-12-23). */
const HELD = 150;
/** A ship of theirs that blocks for her is so much smaller than in their rank, and none is larger than this many times an ordinary one: about 235 dots long on a page 1440 wide (asked for so, 2026-12-23). */
const ROWED = 0.48, MOST = 1.1;
/** For so many seconds a ship is still taken hold of where it lay before it moved. */
const REMEMBERED = 3;
/** So far from its plates a ship still gets the hand that is let go of there. */
const REACHES = 190;
/** So far beside what is seen of a ship it is still that ship that is meant. */
const ROOM = 16;
/** So far from the middle of a wound it takes what is brought to it. */
const WOUND = 78;
/** So near to the number of a hand on a ship it is that hand that is meant, and not the ship. */
const ON_NUMBER = 18;
/** Seconds a turn may wait to begin its playing. */
const LONGEST = 2.5;
/** Seconds the board stands still as a ship breaks. */
const HALT = 0.09;
/** How far a cubicle is open over the middle of the container in it, in heights of that. */
const UP = 1;
/** What comes back out of a broken ship: seconds until it sets out, in which all of it leaves, and each drop is on its way. */
/** Seconds a hand that was thrown needs from the ship back into her. */
const HOMES = 0.85;
const REPAYS = { waits: 0.22, runs: 0.75, flies: 0.8 } as const;
/** And so many ways the picture is thrown as she is driven down. */
const SHAKES = 7;
/** So many milliseconds the board takes to go out. */
const EBBS = 260;
/** Seconds from one jerk of a great one in her hands to the next. */
const JERKS = 2.9;
/** How far a great one leans down over her as it comes. */
const LEANS = 92;
/** How much lower than the others a great one hangs, and how far left of its middle and over it what is said of it stands. */
const LOW = 24, BESIDE = 196, OVER = 110;
/** Seconds from the first to the last of her hands as a turn's end goes over her from left to right; for how long each of them draws back, and comes. */
const SWEEP = 0.28, GOES = 0.2, COMES = 0.24;
/** The same where the whole arm slides out from behind her and back: all of it within half a second (asked for so, 2026-12-23). */
const SLIDES = { sweep: 0.08, goes: 0.24, /** new ones wait for those that go */ after: 0.18, comes: 0.32 } as const;
/** They strike from where they are: what they strike with goes all the way. */
const HEAVY: ReadonlySet<string> = new Set(["station", "everythingInItsPlace", "properDistance", "orchard", "glasshouse"]);
/** So much further out stand the words at a wreck that has a ring round it. */
const RING = 14;
/** How far her back is over the middle of a rib, for `k`. */
const BACK = 165;
/** Pictures of cards that cannot be read whole in the ring at a wrist: what of them is its middle, across and down, and how much nearer it is (asked for by the lead, 2026-12-23). */
const NEARER: Readonly<Record<string, readonly [number, number, number]>> = { sling: [0.28, 0.5, 1.9], seam: [0.42, 0.45, 1.9], midwife: [0.5, 0.5, 1.6], milkTeeth: [0.4, 0.42, 1.6] };
/** From so many hands on, their places are too narrow for words anybody can read: a name stands there, and the words are on the card of the hand pointed at. With eight they are read still (asked for by the lead, 2026-12-23). */
const CROWD = 9;
/** How lit a free hand under the pointer is. From half on it is drawn as one that is led, and turns sideways out of its place: it hangs until it is picked up (2026-12-23). */
const HOVERED = 0.49;
/** So far over a finger is what it carries into her, in pixels of the window. */
const LIFTS = 48;
const around = (i: number, n: number): number => Math.PI / 2 + (i - (n - 1) / 2) * -Math.min(0.95, 2.7 / n);

export class Stage {
  private readonly back: HTMLCanvasElement;
  private readonly top: HTMLCanvasElement;
  private readonly g: CanvasRenderingContext2D;
  private readonly t: CanvasRenderingContext2D;
  /** Where the rings round the ships are drawn: in ink behind them, on a sheet of its own (asked for so, 2026-12-26). */
  private readonly r: CanvasRenderingContext2D; /** What her hands hold: over the ships, under those hands. */ private readonly inHands: CanvasRenderingContext2D;
  private readonly hulls: Hulls | null;
  private readonly arms: Arms;
  private w = 1; private h = 1; /** How high the bar over the board is. */ bar = 54;
  /** One of the design's pixels at 1728 by 934, in CSS pixels; `z` the same for what has to be read or touched. */
  private k = 1; private z = 1; private phone = false;
  private shown: Shown | null = null;
  private moves: readonly Move[] = [];
  /** The fight as it is drawn: while a turn plays, on its way. */
  view: Fight | null = null;
  private playing: Playing | null = null;
  private played = -1;
  /** Where things are drawn, easing to where they belong. */
  readonly pos = new Map<string, { x: number; y: number; vx: number; vy: number; shake: number; seen: number }>();
  private home = new Map<string, Spot>();
  private mouse: Spot = { x: -999, y: -999 }; /** Where the pointer truly is while something is carried: what is carried is drawn there, and what it would do goes by `mouse`, which stays where it is as long as the pointer only trembles. */ private raw: Spot = { x: -999, y: -999 }; private get pointer(): Spot { return this.grab === null || this.raw.x < -900 || Math.hypot(this.raw.x - this.mouse.x, this.raw.y - this.mouse.y) > TREMBLES ? this.mouse : this.raw; } /** Where the pointer was in the picture before. */ private moused: Spot = { x: -999, y: -999 };
  /** What is held at the pointer: `by` what was pressed, the rest as in drag.ts. `only`: it was taken up to do this and nothing else. */
  private grab: { readonly by: string; /** What moves with the pointer. */ id: string; /** It is a hand that was pulled off a container or a wreck: what it held comes along only where that is taken in, to a bay or a cubicle. */ readonly alone: boolean; readonly hand: string | null; readonly load: string | null; readonly only: string | null; /** Its key picked it. */ readonly keyed: boolean; readonly from: Spot; stuck: boolean; moved: boolean; /** It has been off what it was pulled from. */ away?: true; /** Where it was taken up with the pointer, and how near to it means never mind. */ start?: Mark; /** How far from the middle of what it carries it was taken hold of. */ beside?: Spot; /** Where the middle of the hand was then, from the pointer, when it was a hand at work that was taken. */ palm?: Spot; /** It had been picked up by a press already, and was pressed again. */ again?: true; readonly since: number } | null = null;
  private aimed: string | null = null;
  private hot: string | null = null;
  /** What the pointer is over, or what is dragged over it would go to, in this picture. */
  private onto: string | null = null;
  /** What was last told of what is carried. */
  private would: Fight | null | undefined;
  private fx: Fx[] = [];
  private shut = new Map<string, number>();
  /** Where along her each arm leaves her. */
  private readonly roots = new Map<string, number>();
  /** Where each arm is on its way to leave her: her body has the last word (`under`), and that is `roots`. */
  private readonly bound = new Map<string, number>();
  /** Which of her containers each of the fight's is. */
  /** The container of hers that each of the fight's is, and the cubicle that one stands in. */
  private berths = new Map<string, string>(); private first = new Map<string, number>(); private away = "";
  /** The cubicle of everything that stands in her now. */
  private racks: ReadonlyMap<string, number> = new Map();
  /** How much smaller the ships are drawn when there are many. */
  private crowd = 1; /** She has been seen. */ private stood = false; private waited = 0; /** She is not there yet, and the ships already are. */ private missing = false; /** Her picture is on the page, and not only on its way. */ private beheld = false;
  private readonly seats = new Seats(); private readonly fruits = new Fruits();
  /** A fruit is off the bough: picked by a hand of hers, or taken by the ship. */
  offBough(id: string, picked: boolean): void {
    if (this.fruits.opens(id, this.now)) return this.glassBursts(this.p(id), "box");
    const q = this.view === null ? undefined : thingOf(this.view, id); if (q === undefined || !isFruit(q) || this.o.calm) return;
    if (picked) this.picks(q, this.p(id)); else this.fruits.taken(id, false, this.now);
  }
  /** A hand of hers picks one: its glass bursts, and the bough springs back up without it. */
  private picks(q: Thing, p: Spot): void { this.fruits.taken(q.id, true, this.now); this.glassBursts(p, q.of ?? "box"); if (q.by != null) this.shake(q.by, 0.6); }
  /** What was in a fruit she picked goes from there to where it belongs (asked for so, 2026-12-24). `quiet`: the act takes no time and is on the board at once, so the pick itself is shown here, from the board before it. */
  private picked(was: Fight, to: Fight, events: readonly Ev[], quiet: boolean): void {
    for (const q of was.things) {
      const by = isFruit(q) ? events.find((e) => e.t === "grab" && (e.to ?? e.id) === q.id) : undefined, now = thingOf(to, q.id); if (by === undefined || (now !== undefined && isFruit(now))) continue;
      const p = this.p(q.id), hand = by.arm == null ? undefined : this.pos.get(by.arm);
      if (quiet) this.picks(q, p);
      if (q.of === "drop" && events.some((e) => e.t === "drink")) this.owed = { ...p, at: this.now };
      if (q.of === "fist" && hand !== undefined) this.add({ k: "say", x: hand.x, y: hand.y - 60 * this.z, text: `+${q.n}`, color: C.good, from: this.now, life: 1 });
    }
  }
  /** The glass of a fruit bursts: shards of it, and of what was in it a cloud in its colour. */
  private glassBursts({ x, y }: Spot, of: string): void { const { now, z } = this, seed = now * 5 + x; this.add({ k: "bits", x, y, n: 20, color: "#cfeac0", from: now, life: 0.8, seed }); this.add({ k: "bits", x, y, n: 14, color: of === "drop" ? "#d8324a" : of === "fist" ? "#ecdcc0" : "#e08a3c", from: now, life: 0.6, seed: seed + 3 }); this.add({ k: "ring", x, y, r: 78 * z, color: "rgba(206,240,176,.6)", from: now, life: 0.4 }); }
  /** Arms of people aboard that give her hands something; and what they have given in which turn, which a hand can throw at once. */
  private readonly givers = new Givers(); private readonly given = new Map<string, number>();
  /** Her hands that close now, and those that press. */
  private readonly clasps = new Clasps();
  /** What she throws, on its way; and what was let go of over whom it is thrown at, which waits there for its turn to begin. */
  private readonly flights = new Flights(); private poised: { readonly id: string; readonly at: Spot; readonly since: number; /** For so many seconds, if not as long as a turn may need to begin. */ readonly until?: number } | null = null;
  /** Whoever was called into the fight: by whom, and in which turn. */
  private readonly sent = new Map<string, { readonly by: string; readonly turn: number }>();
  /** Whoever let go of what it had taken: of what, and in which turn. */
  private readonly dropped = new Map<string, { readonly what: string; readonly turn: number }>();
  /** It is won: what she keeps goes in under her ribs, and the rest is left behind. */
  private going: { readonly from: number; readonly ids: ReadonlySet<string>; /** Seconds until each container on her back is gold. */ readonly gold: ReadonlyMap<string, number>; /** Those that have not come in or are not gold yet. */ readonly out: Set<string>; /** The cubicle that each of the wrecks goes into, if there is one for it; null: they go as containers do. */ readonly into: ReadonlyMap<string, number> | null } | null = null;
  /** What the word at the pointer says now. */
  pill: string | null = null;
  /** Her hands and the ships are painted: the fight opens with everybody there. */
  private open = false;
  private dots = 0; private frame = 0; private last = 0; now = 0; private quake = 0;
  private outlook: { readonly see: Fight; readonly key: string | null; /** What is shown: the act in the air, or that the hand is off its ship. */ readonly as: string | null; /** What follows it at once, and from where. */ readonly on: { readonly key: string; readonly from: Fight; readonly events: readonly Ev[] } | null; readonly then: Fight; readonly tried: readonly Ev[]; readonly end: { readonly state: Fight; readonly events: readonly Ev[] } | null } | null = null;
  private gone = false;
  /** When somebody last did anything, and the movement being shown to one who has not. */
  private fast = new Set<string>(); /** Seconds nobody has moved, by the real clock. Nobody sits while a turn plays: what is shown to one who does began at a hand that had no place yet (2026-12-23). */ private sat = 0; /** The movement that is shown, since when, and the line it belongs to (null: to none). */ private lesson: { readonly move: Move; readonly from: number; readonly of: string | null } | null = null; private said: (Line & { readonly turn: number | null }) | null = null;
  /** Why something did not go where it was put, until the next press; and where the pointer was left after a drop: until it moves it points at nothing. */
  private refusal: (Line & Refusal & { readonly spot?: Spot }) | null = null; /** Since when it stands there. */ private refusedAt = 0; private rested: Spot | null = null;

  private readonly aura: Aura; /** What flies past when a boss breaks. */ private readonly past = new Past();
  private readonly host: HTMLElement;
  private readonly o: Options;
  /** A fight that is gone back to, as its first pictures are drawn (`Options`), and when the first was. */
  private returned: boolean;
  private jumped = 0;
  private shownAt: number | null = null;
  constructor(host: HTMLElement, o: Options) {
    fightBegins(); this.host = host; this.o = o; this.jumped = o.jumps?.() ?? 0; this.returned = o.falls === undefined && o.settles?.(performance.now()) === true; this.arrives = leads() && this.fliesIn && !this.returned;
    const canvas = (name: string): HTMLCanvasElement => { const c = document.createElement("canvas"); c.className = name; host.append(c); return c; };
    this.back = canvas("hff-back");
    this.aura = new Aura(() => o.her.canvas());
    this.hulls = makeHulls(host); const held = canvas("hff-held");
    this.arms = o.her.arms(host);
    this.top = canvas("hff-top");
    this.g = this.back.getContext("2d") as CanvasRenderingContext2D;
    this.t = this.top.getContext("2d") as CanvasRenderingContext2D;
    if (inked) { penned(this.t); const c = canvas("hff-rings"); this.back.after(c); this.r = penned(c.getContext("2d") as CanvasRenderingContext2D); } else this.r = this.t;
    this.inHands = held.getContext("2d") as CanvasRenderingContext2D;
    this.frame = requestAnimationFrame(this.loop);
  }
  /** In the lesson, and in the fight after it, one board makes room for the next as one movement (asked for so by the lead, 2026-12-23): the ships fly in and off over the top, and her hands go in and grow out. */
  private arrives: boolean;
  private cameAt: number | null = null;
  /** The ships of a fight that begins, until all of them are there (`arrival.ts`). */
  private fleet: Arrival | null = null;
  /** The ships of a new fight come in a moment after the doors over her back begin to fall, so that it is seen why they do (asked for so, 2026-12-23). */
  private heldOff = 0;
  private holdsOff(dt: number): boolean { const falls = this.o.her.falls?.() ?? Infinity; if (!this.young || this.grab !== null || this.now - this.hurried < 0.5 || falls >= BEFORE || (this.heldOff += dt) > HOLDS) return false; this.cameAt = this.now; return true; }
  private get young(): boolean { return this.arrives && this.now - (this.cameAt ??= this.now) < 1.4; }
  /** Her doors are shut and the ships of a fight that begins have been in their places. What is pressed before is held, and done then: blows fell on open doors out of an empty sky (asked for so, 2026-12-23). */
  private came = true;
  /** Whether ships have a way in at all. At instant there is none: it was divided by the time it takes, their places were no numbers, and the fight stood still, in the lesson too (2026-12-26). */
  private get fliesIn(): boolean { return !this.o.calm && quick() > 0; }
  get awaits(): boolean { return !this.came; }
  /** How much is seen of what is written about the ships: as a fight begins they fly in with none of it, and it comes all at once when they are there. Her hands and what she has are there from the start (asked for so by the lead, 2026-12-23). */
  private legible = 1;
  private cleared: Promise<unknown> | null = null;
  putAway(): Promise<unknown> { return (this.cleared ??= this.o.calm || this.cameAt === null ? Promise.resolve() : Promise.all([this.host, this.arms.feet?.() ?? null].map((el) => el?.animate([{ opacity: 1 }, { opacity: 1, offset: 0.4 }, { opacity: 0 }], { duration: 480, fill: "forwards" }).finished))); }
  /** What a hand begins the fight with is still in its cubicle: it is seen to be taken out as soon as anything may be done (asked for so, 2026-12-24). */
  private unlifted = false;
  private takesOut(): void {
    if (!this.unlifted || !this.came) return; this.unlifted = false; const see = (this.shown as Shown).see, had = this.view as Fight; if (this.playing !== null || !untouched(see)) return;
    this.view = clone(see); for (const a of see.arms) if (a.on !== null && handOf(had, a.id)?.on === null) this.voice({ t: "grab", arm: a.id, id: a.on });
  }
  /** A boss comes in its own way (`entry.ts`). Null: none does, or it is there. */
  private entry: Entry | null = null; /** When somebody cut that short: then they are all in their places at once. */ private hurried = -9;
  private greets(v: Fight): void {
    const great = v.foes.toSorted((a, b) => this.o.rules.bulk(b.kind) - this.o.rules.bulk(a.kind))[0]; if (great === undefined) return;
    // Whom one has met before comes in half the time, in the same order; the fast setting does so from the first.
    const met = `met.${great.kind}`; this.entry = new Entry(great.id, great.kind, Math.min(quick(), known(met) ? 0.5 : 1), () => this.hulls?.outline?.(great.kind) ?? null); learnt(met); this.arrives = false; if (!this.o.calm) this.cameAt = this.now; this.voice({ t: "hushed" });
    if (this.o.calm || quick() === 0 || leads()) this.hurry();
  }
  /** The city strikes first: what it does before her first turn, once the flagship is there; since when it plays, by the clock of the board. */
  private first_: { readonly events: readonly Ev[]; since: number | null } | null = null;
  private opensFire(): void {
    const it = this.first_; if (it === null || it.since !== null || this.entry !== null || !this.open || this.missing) return;
    it.since = this.now + 0.25; this.playing = play(it.events, null, this.o.brief?.() === true, this.o.longer?.(this.view as Fight));
  }
  /** The clock of what plays: the page's, or its own for what no act of hers has done. */
  private get ticks(): number | null { const at = this.first_?.since ?? null; if (at === null) return this.shown?.clock() ?? null; const t = 1000 * (this.now - at); return t < (this.playing?.ms ?? 0) ? Math.max(0, t) : null; }
  /** Pressed before that is over: the flagship is there at once, or it is done. */
  hastens(): void { if (this.first_ === null) return; if (this.entry !== null) this.hurry(); else if (this.first_.since !== null && this.shown !== null) this.settle(this.shown); }
  hurry(): void { const { entry } = this; if (entry === null) return; this.speaks(entry, true); this.entry = null; this.formed.clear(); this.massed = false; this.plate = 0; this.hurried = this.now; }
  private speaks(entry: Entry, cut = false): void { for (const e of entry.tells(this.now, cut)) { this.voice(e); if (e.t === "snaps" || e.t === "hooked") this.jolt(1); else if (e.t === "tugs") this.jolt(0.2 + 0.13 * (e.n ?? 0)); else if (e.t === "clacks") this.jolt(0.7); else if (e.t === "pushes" && this.formed.size > 0) this.jolt(0.6); } }
  /** So long her hands have stood still, before a boss that brings the cold. s */
  private lag = 0;
  /** Whose words are gone, 0 to 1: of one that comes out of the dark there is nothing to be read until it has struck and hangs there again; then they come up softly (asked for so, 2026-12-23). */
  private readonly unsaid = new Map<string, number>();
  private hushes(v: Fight): void { for (const f of v.foes) { const was = this.unsaid.get(f.id) ?? 0, to = (!this.o.calm && this.lurks(f) && this.strikes.strikes(f.id)) || /* another one lies over it */ (v.foes.some((q) => q !== f && this.great(q)) && this.hulls?.hides?.(this.p(f.id), f.id) === true) ? 1 : 0; if (to > 0 || was > 0) this.unsaid.set(f.id, was < to ? Math.min(1, was + this.passed / 0.12) : Math.max(to, was - this.passed / 0.6)); } }
  private lurks(f: Foe): boolean { return this.wayOf(f)?.longer !== undefined; }
  /** How it moves as it strikes now: a great one that tore itself loose rams the turn after. */
  private wayOf(f: Foe): Way | null { const way = this.hulls?.way?.(f.kind) ?? null; return this.gapes(f) > 0 || this.rams(f.id) ? (way?.rams ?? way) : way; }
  /** Who has torn itself loose in the turn that is played now, before the rules' own word on it is here; and who has struck since. */
  private readonly tore = new Map<string, number>(); private readonly rammed = new Map<string, number>();
  /** Whether what it does this turn is its great blow. */
  private rams(id: string): boolean { return this.view !== null && this.rammed.get(id) === this.view.turn; }
  /** Whether a great one stands open over her: from when it tore itself loose until it has struck, or is held again. */
  private gapes(f: Foe): number { const v = this.view; if (v === null || !this.great(f)) return 0; if (this.tore.get(f.id) === v.turn) return 1; const how = tornLoose(f, v); return how === null || this.rammed.get(f.id) === v.turn || this.o.rules.caught(v, f) ? 0 : 1; }
  /** It tears itself loose: it swells and jerks under their hands, and backs off. */
  tears(id: string): void {
    const f = this.view === null ? undefined : foeOf(this.view, id); if (f === undefined || this.view === null) return; this.tore.set(id, this.view.turn); if (this.o.calm) return;
    const q = this.pos.get(id), k = this.k; this.shake(id, 1); this.jolt(0.8); for (const a of handsOn(this.view, id)) { this.clasps.gives(a.id, this.now); const h = this.pos.get(a.id); if (h !== undefined) h.shake = 1; } if (q !== undefined) { q.vx += 260 * k; q.vy -= 520 * k; }
    const p = this.p(id); this.add({ k: "chips", of: f.kind, x: p.x, y: p.y, way: { x: 0, y: 1 }, n: 12, size: 13, color: PLATE, from: this.now, life: 1.4, seed: this.now * 5 + p.x });
  }
  /** How hard a great one that is caught pulls at the hands that have it, about 0 to 1: always, and every three seconds with a jerk. It takes them along, and her with them (asked for so, 2026-12-23). */
  private tugs(f: Foe): number {
    const v = this.view; if (v === null || this.o.calm || !this.trial || !this.great(f) || this.drags(f.id) || !this.o.rules.caught(v, f)) return 0;
    const u = this.now % JERKS; return 0.32 + 0.18 * Math.sin(this.now * 1.3) + 0.8 * Math.min(1, u / 0.07) * Math.exp(-3 * Math.max(0, u - 0.07));
  }
  private pulled = 0; private jerked = -1;
  private pulls(v: Fight, at: Map<string, Spot>): void {
    const f = v.foes.find((q) => this.great(q)), how = f === undefined ? 0 : this.tugs(f), p = f === undefined ? undefined : at.get(f.id); if (f !== undefined && how > 0) { const jerk = Math.floor(this.now / JERKS); if (jerk !== this.jerked) { this.jerked = jerk; this.voice({ t: "strains", id: f.id }); } } if (f !== undefined && p !== undefined && how > 0) at.set(f.id, { x: p.x + 24 * this.k * how, y: p.y - 18 * this.k * how });
    const to = how === 0 && this.pulled < 0.01 ? 0 : this.pulled + (how - this.pulled) * (1 - Math.exp(-this.passed * 9)); if (to !== this.pulled) { this.pulled = to; this.o.her.tell({ pulled: to }); }
  }
  /** When a hand was thrown off a ship. */
  private readonly off = new Map<string, number>();
  throwsOff(id: string, hand: string): void {
    if (this.o.calm || !this.tore.has(id)) return; const p = this.p(id), q = this.pos.get(hand), z = this.z; this.off.set(hand, this.now); this.fists.delete(hand); this.jolt(0.35); this.opens(hand);
    if (q !== undefined) { /* each to its own side, and no two alike */ const n = this.off.size, side = (this.roots.get(hand) ?? q.x) < p.x ? -1 : 1; q.vx += side * (1050 + 420 * (n % 3)) * z; q.vy -= (1150 - 330 * (n % 3)) * z; q.shake = 1; }
  }
  /** How far the fingers of one that was thrown off still stand open, 0 to 1. */
  private thrown(id: string): number { const at = this.off.get(id); if (at === undefined) return 0; const t = this.now - at; if (t > 1) { this.off.delete(id); return 0; } return Math.min(1, t / 0.07) * (1 - Math.max(0, (t - 0.45) / 0.55)); }
  /** How plainly what is said of a ship is to be read: not while it strikes. */
  private read(id: string): number { return (this.landed(id)?.read ?? 1) * (1 - (this.astray.get(id)?.how ?? 0)) * (1 - (this.unsaid.get(id) ?? 0)); }
  /** Under one that comes so large and low her free hands press themselves flat, the nearest to where it strikes first (asked for so, 2026-12-23). */
  private ducks(v: Fight, at: Map<string, Spot>): void {
    if (this.o.calm) return; for (const f of v.foes) { const blow = this.lurks(f) ? this.strikes.doing(f.id, this.now) : null; if (blow === null) continue;
      for (const a of v.arms) { const p = at.get(a.id); if (a.on !== null || a.waits != null || p === undefined || this.drags(a.id) || this.pushing.has(a.id)) continue; const late = Math.min(0.14, Math.abs(p.x - blow.to.x) / (5200 * this.z)); if (blow.t > -0.5 + late && blow.t < 0.75 + late) at.set(a.id, { x: p.x, y: p.y + 30 * this.k }); } }
  }
  /** The hands that push now, and which of the places on it each has; and those that have pushed and are not home again. */
  private readonly pushing = new Map<string, number>(); private readonly pushed = new Set<string>();
  /** While a great one has her under it, the two free hands beside it push against its plates, and fall back when it lets go (asked for so, 2026-12-23). */
  private pushes(v: Fight, at: Map<string, Spot>): void {
    // It is over, and what is left of it comes down on her: all that are free push it off (asked for so, 2026-12-23).
    const off = this.o.calm || !this.trial || this.phone ? [] : (this.hulls?.shoves?.() ?? []);
    if (off.length > 0) {
      const [from, to] = [off[0]!.x, off.at(-1)!.x], { z } = this, root = (a: Hand): number => this.roots.get(a.id) ?? 0;
      // Each of them right over its own shoulder, and none on another; then it stays at that plate.
      if (this.pushing.size === 0) { let last = from - 60 * z; for (const a of v.arms.filter((q) => q.on === null && !this.drags(q.id)).toSorted((p, q) => root(p) - root(q))) { last = Math.max(root(a) + 46 * z, last + 92 * z); if (last < to) this.pushing.set(a.id, (last - from) / (to - from)); } }
      for (const [id, u] of this.pushing) if (handOf(v, id)?.on === null) { const x = from + u * (to - from), i = Math.max(1, off.findIndex((p) => p.x >= x)), a = off[i - 1]!, b = off[i]!; at.set(id, { x, y: a.y + ((b.y - a.y) * (x - a.x)) / (b.x - a.x || 1) }); this.pushed.add(id); }
      return;
    }
    const great = this.o.calm ? undefined : v.foes.find((f) => this.great(f)), to = great === undefined ? [] : (this.hulls?.pushed?.(great.id) ?? []); if (to.length === 0) return this.pushing.clear();
    const left = Math.min(...to.map((p) => p.x)) - 60 * this.z, root = (a: Hand): number => this.roots.get(a.id) ?? Infinity;
    if (this.pushing.size === 0) v.arms.filter((a) => a.on === null && a.waits == null && !this.drags(a.id) && root(a) < left).toSorted((a, b) => root(b) - root(a)).slice(0, to.length).forEach((a, i) => this.pushing.set(a.id, to.length - 1 - i));
    for (const [id, i] of this.pushing) if (handOf(v, id)?.on === null) { at.set(id, to[i]!); this.pushed.add(id); }
  }
  /** Where everybody is while it comes. */
  private approaches(v: Fight, at: Map<string, Spot>, entry: Entry): void {
    this.speaks(entry); if (entry.stiff(this.now)) this.lag += this.passed;
    const ranked = entry.ranked(this.now); if (ranked !== null) {
      // They are one great ship over her, the first of them along its keel; the first three fall off it one after the other into the row, and with the first the others go back behind it.
      const way = { x: 1.02 * this.w * ranked.off, y: -0.25 * this.w * ranked.off }; this.massed = ranked.gone === 0; this.plate = this.massed ? 1 - ranked.open : 0; const put = (id: string, p: Spot): void => { const q = { x: p.x + way.x, y: p.y + way.y }; at.set(id, q); this.pos.set(id, { ...q, vx: 0, vy: 0, shake: 0, seen: this.now }); };
      v.foes.toSorted((a, b) => a.slot - b.slot).forEach((f, i) => { if (i >= ranked.gone) { this.formed.add(f.id); put(f.id, this.inGreat(f.kind, i, ranked.open)); } else if (this.formed.delete(f.id)) { this.landing.set(f.id, { t: this.now, as: f.id, size: this.massedSize() / this.bulk(f), from: this.p(f.id), lit: true }); this.jolt(0.35); } });
      if (this.massed) lateFoes(v).filter((f) => isBehind(f.slot)).forEach((f, i) => put(f.id, this.inGreat(f.kind, v.foes.length + i, ranked.open)));
    }
    const great = at.get(entry.id); if (great === undefined) return;
    // Those that Appeal has out already stand in their niches until it is light.
    const out = entry.letsOut(); if (out !== null) for (const f of v.foes) if (f.memo?.["blood"] !== undefined && !this.landing.has(f.id) && this.now < out) { const as = lateAs(f.slot), from = berth({ ...f, id: as }, this.page); if (from !== null) { this.landing.set(f.id, { t: out, as, size: this.inNiche(f.kind, f.slot), from }); this.pos.set(f.id, { ...from, vx: 0, vy: 0, shake: 0, seen: this.now }); } }
    const long = v.foes.find((f) => f.id === entry.id)?.kind === "everythingInItsPlace", high = great.y + 1.95 * this.radius(entry.id);
    const hauled = entry.hauled(this.now), pair = hauled === null ? null : pairOf(v), comes = pair === null ? null : new Map([[pair.ship.id, this.links(pair, hauled ?? 0).ship], [pair.chain.id, at.get(pair.chain.id) as Spot]]);
    for (const f of v.foes) {
      const to = comes?.get(f.id); if (to !== undefined) { at.set(f.id, to); this.pos.set(f.id, { ...to, vx: 0, vy: 0, shake: 0, seen: this.now }); continue; }
      const p = at.get(f.id) as Spot, off = entry.off(f.id, long || ROPES[f.kind] !== undefined, this.now), far = long ? high : Math.max(high, p.y + 2 * this.radius(f.id)); if (off === null) continue;
      // It comes along its keel: the bows point down to the left. The long one lies level, and sinks.
      const q = { x: p.x + (long ? 0 : (this.hulls?.way?.(f.kind)?.slant ?? 0.42) * far * off), y: p.y - far * off + (f.id === entry.id ? /* over her, before it hangs in its place */ (entry.rears(this.now)?.near ?? 0) * LEANS * this.k : 0) }; at.set(f.id, q); this.pos.set(f.id, { ...q, vx: 0, vy: 0, shake: 0, seen: this.now });
    }
    v.arms.filter((a) => a.on === null && !this.drags(a.id)).map((a) => ({ id: a.id, p: at.get(a.id) as Spot })).sort((a, b) => Math.abs(a.p.x - great.x) - Math.abs(b.p.x - great.x)).forEach(({ id, p }, i) => {
      if (this.o.her.rests !== true) return void at.set(id, { x: p.x, y: p.y - 78 * this.k * entry.draws(i, this.now) });
      // Each shuts and draws back along her as the shadow comes to it, and opens again when that is gone (asked for so, 2026-12-23).
      const how = entry.shrinks(1 - p.x / this.w, this.now); if (how > 0.35) this.fists.set(id, this.now + 0.08); at.set(id, { x: p.x - 58 * this.k * how, y: p.y + 20 * this.k * how });
    });
    entry.looks(this.w, this.h, this.now, () => [this.o.her.canvas(), ...this.sheets()]);
    if (entry.over(this.now)) this.entry = null;
  }
  private outside(id: string, p: Spot): Spot { return id[0] === "a" ? (this.trial ? /* it comes and goes as a whole, with its arm (`come`) */ p : { x: p.x, y: this.rib(2).y + 80 * this.k }) : foeOf(this.view as Fight, id) === undefined ? p : { x: p.x, y: -200 * this.z }; }
  dispose(): void { this.gone = true; stepsBack([]); this.victory?.lingers(); if (this.said !== null && this.said.turn !== null) learnt(this.said.what); this.golds = {}; this.gilds(); this.tellsBent({}); if (this.eyed !== "") this.o.her.tell({ sees: null }); cancelAnimationFrame(this.frame); this.arms.dispose(); this.hulls?.dispose(); this.host.replaceChildren(); }
  size(w: number, h: number, bar: number, phone: boolean): void {
    this.w = w; this.h = h; this.bar = bar; this.phone = phone;
    this.k = Math.min(w / 1728, h / 934); this.z = this.k * (phone ? 1.42 : 1);
    this.sharp();
    const d = Math.min(2, devicePixelRatio || 1);
    this.arms.size(w, h, d); this.hulls?.size(w, h, d);
  }
  /** The two flat canvases, with as many dots to a point as the page can keep up with (ship/watch.ts). */
  private sharp(): void {
    const d = (this.dots = pace.ratio());
    for (const [c, g] of [[this.back, this.g], [this.top, this.t], [this.inHands.canvas, this.inHands], ...(this.r === this.t ? [] : [[this.r.canvas, this.r] as const])] as const) { c.width = Math.round(this.w * d); c.height = Math.round(this.h * d); g.setTransform(d, 0, 0, d, 0, 0); }
  }
  /** When the board last became another one. */
  private shifted = 0;
  private stowing: ReadonlySet<string> = new Set();
  /** The hand whose act was just taken back by itself, and which act of the page that was. */
  private turned: { readonly hand: string; readonly n: number } | null = null;
  /** The containers she had as this fight began, or as she set out if those were more. */
  private cargo = 0;
  show(s: Shown): void {
    let comes_: string | null = null; const was = this.shown;
    this.shown = s; for (const m of s.legal) { const who = /^grab:\w+:q(\w+)$/.exec(m)?.[1]; if (who !== undefined) knowsFace(who); }
    if (was?.see !== s.see) this.shifted = this.now;
    if (was !== null && was.see !== s.see) this.refusal = null;
    // The first act of hers ends what the city does before it, as a press on the board does. While an act plays the page still has the board before it, and by that alone the opening went on in place of the whole turn (2026-12-27).
    if (was !== null && this.first_ !== null && (was.see !== s.see || (s.played !== null && s.played.n > this.played))) { if (this.playing !== null) this.settle(was); this.first_ = null; }
    this.outlook = null;
    // The rules name one cubicle for what a hand can stow; here it is brought to whichever is free (asked for so, 2026-12-23).
    this.stowing = new Set([...s.legal].some((k) => k.startsWith("stow:")) ? (this.o.rules.stows?.(s.see) ?? []) : []); this.moves = [...new Set([...s.legal, ...this.stowing])].flatMap((k) => moveOf(k) ?? []);
    if (was === null && s.see.rank === "boss" && !this.o.calm) { const big = [...s.see.foes].sort((a, b) => b.max - a.max)[0]; if (big !== undefined && !this.painted(big.kind)) this.past.ready(big.kind, big.id); }
    if (was === null && this.o.falls !== undefined) this.before_ = this.o.falls;
    if (was === null) this.cargo = Math.max(this.o.rules.cargo, crates(s.see));
    if (was === null && !this.returned) { this.arrives ||= this.fliesIn && untouched(s.see); if (meets(s.see)) this.greets(s.see); if (this.arrives || this.entry !== null) { this.legible = 0; this.came = false; } if (this.arrives && this.entry === null) this.fleet = new Arrival(s.see.foes.filter((f) => ROPES[f.kind] === undefined), quick(), s.see.rank === "hard"); }
    /* the act that broke the last ship is still the last one played as the next ship comes */ if (s.played !== null && was !== null && s.played.n !== this.played) this.hurry();
    if (was === null) void ready({ hands: s.see.arms.map((a) => this.o.rules.looks(a).looks), foes: s.see.foes.map((f) => f.kind) }).then(() => { this.open = true; this.sat = 0; });
    if (this.view === null || was === null) { const lay = this.returned || this.o.calm || s.played !== null ? null : asItLay(s.see); this.unlifted = lay !== null; this.view = clone(lay ?? s.see); this.played = s.played?.n ?? -1; const first = was !== null || this.returned || this.o.calm || quick() === 0 || !untouched(s.see) ? [] : (this.o.rules.strikesFirst?.(s.see) ?? []); if (first.length > 0) { this.first_ = { events: first, since: null }; for (const e of first) if (e.t === "hurt") { const f = foeOf(this.view, e.id ?? null); if (f !== undefined) f.hull += e.n ?? 0; } } return; }
    const jumped = this.o.jumps?.() ?? 0; if (jumped !== this.jumped) { this.jumped = jumped; return this.leaps(s); }
    // An undo brings the count of the act before it back with it: that act has been seen, and nothing plays it.
    const takes = s.played !== null && s.played.n > this.played ? takesBack(s.played.key) : null, first = takes === null || was.since === undefined ? null : backOf(this.o.rules, was.see, was.since, takes.hand), old = first?.state ?? was.see;
    if (s.played !== null && s.played.n > this.played && takes?.instead !== "") {
      // Done in place of another act, it begins where that one had not been done.
      if (first !== null) { this.givers.clear(); this.given.clear(); this.settle({ ...s, see: old }, true); }
      this.played = s.played.n;
      for (const e of s.played.events) if (e.t === "call" && e.id != null && e.by != null) this.sent.set(e.id, { by: this.o.rules.who(foeOf(old, e.by)?.kind ?? ""), turn: (s.next ?? s.see).turn });
      for (const e of s.played.events) if (e.t === "drops" && e.id != null && e.by != null) this.dropped.set(e.by, { what: e.id, turn: (s.next ?? s.see).turn });
      const to = s.next ?? s.see;
      if (s.played.key === "end") { const less = fewerIn(s.played.events, (by) => this.o.rules.took(to, by)); this.short = less === null ? null : { turn: to.turn, ...less }; }
      this.ended = Infinity; /* the page after a fight that is won is no fight, and `to` is still the board before */ this.playing = play(s.played.events, this.o.rules.over(old) === null && (to.over === "won" || s.played.events.some((e) => e.t === "won") || ["in", "take"].includes(this.o.rules.over(to) ?? "")) && !s.played.events.some((e) => e.next === true) ? (to.rank === "boss" ? "boss" : "last") : null, this.o.brief?.() === true, this.o.longer?.(old));
      if (s.played.key !== "end") for (const g of gifts(s.played.events)) this.given.set(g.thing, to.turn);
      if (s.played.key.startsWith("grab:") || s.played.key.startsWith("move:")) comes_ = this.comesHandy(old, to, s.played.events);
      this.idle = null;
      if (s.played.key === "end") this.host.dataset["ships"] = "act";
      // When the fight is over the page may have no board after it: then it says at least that.
      const over = s.played.events.some((e) => e.t === "won") ? "won" : s.played.events.some((e) => e.t === "lost") ? "lost" : null;
      this.tells(s, old, over === null || to.over !== null ? to : { ...to, over });
      if (s.played.key === "end") this.voice({ t: "ends", n: s.played.events.filter((e) => ["wound", "batter", "block", "blank", "lob"].includes(e.t)).length });
      if (!this.o.calm) this.picked(old, to, s.played.events, this.playing.ms === 0);
      this.view = clone(this.playing.ms > 0 ? old : s.see);
      if (this.playing.ms === 0) { for (const g of gifts(s.played.events)) this.gives(g); for (const e of s.played.events) { this.voice(e); if (e.t === "linked") this.lengthens(e.arm ?? "", e.n ?? 0); if (e.t === "putoff") this.putsOff(e); /* set down before a bay, it takes no time, and its hands answer at once */ if (e.t === "put" && e.id !== undefined && typeof e.rib === "number") this.gains(e.id, e.rib); } this.playing = null; }
    } else {
      // Taken back before its first picture, it never begins: nothing is waited for, and on a slow machine that was a dead fight of many seconds (2026-12-22).
      const undone = (s.played?.n ?? 0) < this.played || takes !== null;
      this.played = s.played?.n ?? 0; if (takes !== null) this.turned = { hand: takes.hand, n: this.played };
      if (this.left !== null && this.left.n > this.played) this.left = null;
      if (undone) { this.givers.clear(); this.given.clear(); this.o.say({ t: "undone" }); }
      if (undone || (s.see !== was.see && (this.playing === null || s.clock() === null))) this.settle(s, undone);
    }
    if (this.grab !== null && this.legalFor(this.grab.by).length === 0) this.grab = null;
    // What is pressed before the next frame is already where it belongs.
    this.home = this.layout(this.view); if (comes_ !== null) { this.putsHandy(comes_, this.view); this.home = this.layout(this.view); }
  }
  /** The fight's containers and the ones on her back are the same ones: from the bow to the stern, the lower before the upper. */
  private moor(v: Fight): void {
    this.racks = this.o.her.stacks === true ? (this.o.rules.racks?.(v) ?? new Map()) : new Map();
    const { her } = this.o, mine = v.things.filter((q) => q.kind === "crate" && q.home !== null).sort((a, b) => (a.home as number) - (b.home as number) || (parseInt(a.id.slice(1), 10) || 0) - (parseInt(b.id.slice(1), 10) || 0));
    if (this.berths.size === 0 && mine.length > 0) {
      const hers = her.boxes().flatMap((id) => { const p = her.place(id); return p === null ? [] : [{ id, ...p }]; }).sort((a, b) => (Math.abs(a.x - b.x) > 14 * this.k ? b.x - a.x : b.y - a.y));
      // On a new run she still has the containers of her last picture for a moment: tied to those, the others would lie on no rack of hers for the whole fight.
      if (hers.length === 0 || hers.length < her.boxes().length) return;
      // Each has the rack it was stacked in as the fight began, also one that is in a hand or gone when the page is opened: it changed its colour (asked for so, 2026-12-23).
      // In open bays they are counted alike: the third container of the fight is the third of hers, in the same cubicle.
      const all = v.cubicles ?? TURNS, begun = hers.map((_, i) => ({ id: `c${i}`, home: bayAt(all[i % all.length]!), i })), inLine = her.stacks === true ? [] : begun.toSorted((a, b) => a.home - b.home || a.i - b.i);
      for (const { id, i } of begun) { this.berths.set(id, her.stacks === true ? `box:${i}` : hers[inLine.findIndex((q) => q.i === i)]!.id); /* a fight from an older build knows of no cubicles: there each stands where she has it */ if (v.cubicles?.[i] !== undefined) this.first.set(id, v.cubicles[i]!); this.paint(id); }
    }
    for (const q of mine) if (!this.paints.has(q.id)) this.paint(q.id);
    // Asked for as soon as the page waits for nothing, so that it is here when one is torn.
    if (this.trial) void quiet().then(() => { for (const q of mine) torn(this.paint(q.id)); });
    // One that held a blow before the page was opened is as it was; and a whole one has no dent of the fight before.
    if (this.playing === null) for (const q of v.things) if (q.kind === "crate" && q.n > 0) { const whole = this.o.rules.crates.n, bent = this.bends.struck(q.id); if (q.n < whole && !bent) this.bends.dent(q.id, 0, 1 - q.n / whole, -99); else if (q.n >= whole && bent) this.bends.mends(q.id); }
    // It is dented back in her as it was in the hand (asked for so, 2026-12-24).
    if (this.trial) this.tellsBent(Object.fromEntries(mine.flatMap((q) => { const box = this.liesAt(q.id), all = this.bends.of(q.id); return box?.startsWith("box:") === true && all.length > 0 ? [[box, all]] : []; })));
    const { gripped } = this, still = new Set(mine.flatMap((q) => (q.id === gripped ? [] : (this.liesAt(q.id) ?? [])))), gone = her.boxes().filter((b) => !still.has(b)), key = gone.join();
    if (this.berths.size > 0 && key !== this.away) { this.away = key; her.lifted(gone); }
  }
  /** The container that the pointer has out of its place, until it lies there again or a hand has it: she does not draw it, and its place stands empty (asked for so, 2026-12-23). */
  private get gripped(): string | null {
    const { grab, view: v } = this, up = grab !== null && (grab.moved || grab.stuck) && this.isStowed(grab.id) ? grab.id : null; if (up !== null) return (this.wasGripped = up);
    const id = this.wasGripped, home = id === null ? null : this.liesAt(id), at = home === null ? null : this.o.her.place(home), p = id === null ? undefined : this.pos.get(id);
    if (id === null || v === null || at === null || p === undefined || !this.isStowed(id) || Math.hypot(p.x - at.x, p.y - at.y) < 3 * this.k) this.wasGripped = null;
    return this.wasGripped;
  }
  private wasGripped: string | null = null;
  private isStowed(id: string): boolean { return this.liesAt(id) !== null; }
  /** Whether a hand has to take this first: it stands in its cubicle, or it drifts. */
  private inNoHand(id: string): boolean { return this.isStowed(id) || (FIELDS && this.shown !== null && loose(this.shown.see, id)); }
  /** Where on her a stowed thing stands: her own container, where she had it as the fight began, or else the cubicle that the fight gave it. */
  private liesAt(id: string): string | null {
    if (thingOf(this.view as Fight, id)?.home == null) return null;
    const box = this.berths.get(id), n = this.racks.get(id);
    return box !== undefined && (n === undefined || !this.first.has(id) || n === this.first.get(id)) ? box : n === undefined ? null : `cubicle:${n}`;
  }
  /** She is there, and what she carries is still being put on her. */
  private unmoored(): boolean { return this.berths.size === 0 && this.o.her.boxes().length > 0 && this.o.her.place("rib:0") !== null; }
  /** A turn plays, or not everybody who is in the fight can be drawn yet. */
  get busy(): boolean { return this.playing !== null || this.first_ !== null || !this.open || this.missing; }

  // ---- where things belong ----
  /** `level`: where it is when no blow has moved her: what is on its way to her comes when she lies so again. */
  rib(i: number, level = false): Mark {
    const at = this.o.her.place(`rib:${i}`, level);
    return at ?? { x: this.w * (0.715 - 0.108 * i), y: this.h * 0.655, r: 40 * this.k };
  }
  /** Where the number of a wound stands: on it, or, where a blow ends on the same strip, beside that. */
  private woundAt(i: number): Mark & { readonly wide?: number } { return this.o.her.place(`bleeds:${i}`) ?? this.rib(i); }
  /** Where a thing in her hand hangs over her back: where no other arm crosses it and no hand on a ship is over it, so that it can be found and taken up, and each number is seen to be whose it is (a player read 5, 13, 5 in one column, 2026-12-22). It stays there while that is as good. */
  private berth(v: Fight, id: string, taken: readonly Spot[]): Spot {
    const had = this.berthed.get(id), arms = v.arms.flatMap((a) => { const root = this.roots.get(a.id), on = a.on === null || a.on === id || isWound(a.on) ? undefined : this.pos.get(a.on); return root === undefined || on === undefined ? [] : [[{ x: root, y: this.rib(2).y }, on] as const]; });
    const grips = v.arms.flatMap((a) => (foeOf(v, a.on) === undefined ? [] : (this.home.get(a.id) ?? [])));
    const all = Array.from({ length: RIBS }, (_, i) => { const x = this.rib(i).x - 78 * this.k, back = this.trial ? this.o.her.under(x) : null; return { x, y: back === null ? this.bar + 330 * this.k : back.y - 0.5 * this.deep() - 10 * this.u }; });
    /* what is held from below, a missile or a plate, is over her tail, clear of her and of the row of what blocks (asked for so, 2026-12-23) */ if (this.trial && this.hung(v, id) === null) all.splice(0, all.length, ...[398, 336, 274, 212].map((x) => ({ x: (713 / 1440) * this.w + (x - 713) * this.u, y: (326 / 800) * this.h })));
    /* on another thing it never hangs, wherever it was before: two containers lay in one heap, and a wreck behind the container of a bay (three players, 2026-12-28) */ const heaps = (p: Spot): boolean => taken.some((q) => Math.abs(p.x - q.x) < 1.15 * this.crate(id) && Math.abs(p.y - q.y) < 1.1 * this.deep(id));
    const free = (p: Spot): number => (heaps(p) ? -300 * this.z : 0) + Math.min(130 * this.z, ...taken.map((q) => 0.8 * Math.hypot(p.x - q.x, p.y - q.y)), ...arms.map(([a, b]) => off(p, a, b)), ...grips.map((q) => 0.8 * Math.hypot(p.x - q.x, p.y - q.y)));
    // It keeps its place while the turn lasts, unless another hand has it: it walked off when some other hand acted, and the next drag took hold of nothing (2026-12-22).
    const by = handsOn(v, id).map((a) => a.id).join(" ");
    if (had !== undefined && (this.grab !== null || (had.by === by && !heaps(all[had.at] as Spot) && (had.turn === v.turn || /* what came down as the last turn ended lies where it landed (asked for so, 2026-12-24) */ (had.turn === v.turn - 1 && this.racked.has(id)))))) return all[had.at] as Spot;
    /* what has just broken comes down over the cubicle that was lit for it (asked for so, 2026-12-24) */ const lit = had === undefined ? this.racked.get(id) : undefined;
    let best = had?.at ?? (lit === undefined || all.length !== RIBS ? 0 : bayAt(lit));
    /* one that is new here has no place to keep */ const keeps = had === undefined && lit === undefined ? 0 : 34 * this.z; all.forEach((p, i) => { if (free(p) > free(all[best] as Spot) + keeps) best = i; });
    this.berthed.set(id, { at: best, by, turn: v.turn });
    return all[best] as Spot;
  }
  /** Where a wreck is held, if that is there: the containers that hang under it are over her too, and not before what lies in her. */
  private clearOf(q: Thing, p: Spot): Spot {
    const tied = q.kind === "wreck" && this.trial ? boxesIn(q) : 0, back = tied === 0 ? null : this.o.her.under(p.x), row = this.deep() / CARRIED;
    return back === null ? p : { x: p.x, y: Math.min(p.y, back.y + 0.25 * row - this.tiedAt() - (stackSize(tied).high - 0.5) * row) };
  }
  /** How far under the middle of a wreck the upper row of those stands: on a phone close, or the arm over them is in the ships. */
  private tiedAt(): number { return this.phone ? 0.55 * this.deep() : 0.9 * this.deep() + 14 * this.z; }
  private readonly berthed = new Map<string, { readonly at: number; readonly by: string; readonly turn: number }>();
  /** Which place each thing that drifts has. */
  private readonly adrift = new Map<string, number>();
  /** Each wreck that nobody holds and that goes into the hollow of a ship, how far it was and how far of that it has come: at 1 it is in there, and that ship is drawn with it (asked for so, 2026-12-24). */
  private readonly nested = new Map<string, { readonly far: number; readonly way: number; readonly long: number }>();
  private nests(v: Fight, q: Thing): (Spot & { readonly long: number }) | null { const f = this.going === null ? nestOf(q, v) : undefined; return f === undefined ? null : (this.hulls?.hollow?.(f.id, q.of ?? "") ?? null); }
  /** How wide a container is out of her. */
  private crate(id?: string): number { const stands = this.trial ? this.o.her.place("rack:0", true)?.wide : undefined; return Math.min((this.trial ? 142 : 98) * this.z, stands === undefined ? Infinity : ((id === undefined ? undefined : this.scales.get(id)) ?? CARRIED) * stands); }
  /** How much larger than in its rack each container is: one that is taken out grows on its way, and one that blocks is as high as its row lets it be, so that her fingers do not hide it (asked for so, 2026-12-23). */
  private readonly scales = new Map<string, number>();
  /** How large a container is that blocks. */
  private blocks = { wide: 0, high: 0 };
  private growing(v: Fight, dt: number): void {
    if (this.trial) this.swaying(v, dt);
    const stands = this.trial ? this.o.her.place("rack:0", true) : null, row = rowIn({ w: this.w, h: this.h }); if (stands?.high === undefined) return;
    const most = Math.max(CARRIED, (0.96 * (row.bottom - row.top)) / stands.high); this.blocks = { wide: Math.min(142 * this.z, most * (stands.wide ?? 0)), high: most * stands.high }; for (const q of v.things) if (q.kind === "crate") { const to = q.home !== null || [...this.sets.values()].some((s) => s.id === q.id) ? 1 : q.rib !== null && !this.drags(q.id) ? most : CARRIED, was = this.scales.get(q.id); this.scales.set(q.id, was === undefined || this.o.calm || q.home !== null ? to : to + (was - to) * Math.exp(-11 * dt)); }
  }
  /** What hangs from a hand trails a little behind it on its way and swings out as it stands (asked for so, 2026-12-23). */
  private readonly sways = new Map<string, { x: number; turn: number; speed: number }>();
  private swaying(v: Fight, dt: number): void {
    for (const id of this.sways.keys()) if (thingOf(v, id) === undefined) this.sways.delete(id);
    for (const q of v.things) {
      const x = this.p(q.id).x, own = this.sways.get(q.id), hangs = !this.o.calm && this.hung(v, q.id)?.up === false; if (!hangs) { this.sways.delete(q.id); continue; } if (own === undefined || dt <= 0) { if (own === undefined) this.sways.set(q.id, { x, turn: 0, speed: 0 }); continue; }
      const goal = Math.max(-0.2, Math.min(0.2, (x - own.x) / dt / (2600 * this.z))), t = Math.min(dt, 0.03); own.x = x; for (let left = Math.min(dt, 0.12); left > 1e-6; left -= t) { const by = Math.min(t, left); own.speed += (70 * (goal - own.turn) - 5.5 * own.speed) * by; own.turn += own.speed * by; }
    }
  }
  /** And how high: it is the same container as the one that stood in her. */
  private deep(id?: string): number { const stands = this.trial ? this.o.her.place("rack:0", true) : null; return this.crate(id) * (stands?.wide === undefined || stands.high === undefined ? BOX : stands.high / stands.wide); }
  /** On trial a container or a wreck hangs from the hand that has it: how high it is there; which way the hand comes, for its fingers hide that half. Null for all else. */
  private hung(v: Fight, id: string | null): { readonly wide: number; readonly high: number; readonly way: number; /** It is held up from below, in the row of what blocks. */ readonly up: boolean; /** A stack on a phone: the hand and the bend of its arm are low over it, or that bend stands in the sign of a ship's blow (asked for so, 2026-12-25). */ readonly low: boolean } | null {
    const q = this.o.her.rests !== true ? undefined : thingOf(v, id), a = q === undefined ? undefined : handsOn(v, q.id).find((b) => b.id !== this.sawing); if (q === undefined || a === undefined || (q.kind !== "crate" && q.kind !== "wreck")) return null;
    const up = q.rib !== null && !this.drags(q.id) && !this.drags(a.id); return { wide: q.kind === "crate" ? this.crate(q.id) : 120 * this.z, high: q.kind === "crate" ? this.deep(q.id) : 34 * this.z, way: up ? -1 : this.seatX(a.id) <= this.p(q.id).x ? 1 : -1, up, low: !up && this.phone && boxesIn(q) > 1 };
  }
  /** Where the arm of this hand has its own place on her back. Which side of a thing a hand takes goes by that: by the foot of its arm, which comes along after the hand, it changed sides in every picture (found 2026-12-25). */
  private seatX(hand: string): number { return this.footOn("back", this.roomOf(hand), this.among)?.x ?? this.roots.get(hand) ?? 0; }
  /** Nothing catches it now, and that is said where others say what does. */
  private uncatchable(f: Foe): boolean { const { rules } = this.o, v = this.felt(this.view as Fight); return this.trial && this.inRow(f) && rules.pull(v, f) === null && !rules.caught(v, f); }
  /** What is said of it stands together at its bow: its number, under that its name, and under that whether it can be caught; and it hangs lower than the others (asked for so, 2026-12-23). */
  private great(f: Foe): boolean { return !this.phone && this.hulls?.great?.(f.kind) === true; }
  /** The chain of the Capstan: where its ship and its middle are, and how long a length of it is. */
  /** The chain as it hung last: when its ship has just broken it is there a moment longer, and stays where it was, with our hands on it. */
  private chained: { readonly id: string; readonly hook: Spot; readonly at: ReturnType<typeof linked> } | null = null;
  /** How many lengths were out before, and since when that is so no more. */
  private reeled: { readonly id: string; readonly hull: number; readonly was: number; readonly t: number } | null = null;
  /** The ship does not slide: its drum turns tooth by tooth, and after the press the chain runs out again (chains.ts). */
  private winding({ id, hull }: Foe): number {
    if (this.reeled?.id !== id) this.reeled = { id, hull, was: hull, t: -Infinity }; else if (this.reeled.hull !== hull) this.reeled = { id, hull, was: this.reeled.hull, t: this.now };
    return this.o.calm || this.entry !== null ? 0 : winds(this.now - this.reeled.t, this.reeled.was - hull);
  }
  private links({ chain, ship }: NonNullable<ReturnType<typeof pairOf>>, /** So many lengths more are out, as it comes. */ more = 0): ReturnType<typeof linked> { return linked(this.bite(chain), { x: this.w * 0.83, y: this.bar + 108 * this.z }, this.bulk(ship), chain.hull + more, chain.max, this.painted(ship.kind) ? mouthOf(ship.kind) : null); }
  /** Where that has its hook in her: on her back, over its bay. */
  private bite(chain: Foe): Spot { const rib = bayOf(chain); return { x: this.frontOf(rib).x, y: this.rib(rib).y - 130 * this.z }; }
  /** Half as wide as a ship is drawn. There is air above her: they are as large as they can be side by side. A ship on a cable grows as it is brought in. */
  private bulk(f: Foe): number { if (f.kind === HAS_GATES || (f.kind === GATE && this.view !== null && gated(this.view))) return gateSize(f, this.page.k); if (f.kind === HAS_WALL) return headSize(this.page.k); if (f.kind === HANGS) return this.slabs.lies(this.sky).high; return this.z * (this.phone ? (this.trial ? /* the row of what blocks is under them, and the bar over them */ BULK.phone : 66) : this.o.her.rests === true ? BULK.page : 74) * (f.kind === "cable" ? 1.15 : f.kind === "chain" ? 0.58 : Math.min(/* three of them hang side by side before the wall, each before its own opening */ this.view !== null && walled(this.view) ? 1.08 : 1.6, this.o.rules.bulk(this.view !== null && filed(this.view) ? RANK : f.kind))) * this.crowd * (f.kind === "properDistance" ? 0.68 + 0.32 * near(this.view as Fight) : 1); }
  /** The wall that Appeal is the head of, and where on it who has its place (`niches.ts`). */
  private wall: Pick<Niches, "draw"> | null = null;
  /** Absolute: a wall, the shutters in it, and what light falls out of them in this picture (`gates.ts`). */
  private gates: Walls | null = null; private readonly beams: Beam[] = [];
  /** It is that wall, or a shutter that has its place in it: one that hangs before a bay, or is on its way there, has none. */
  private inGates(v: Fight, f: Foe): boolean { return f.kind === HAS_GATES || (f.kind === GATE && gated(v) && !moved(f) && !this.drags(f.id)); }
  /** Sentence: the blocks that hang over her, and the room they have (`blocks.ts`). */
  private readonly slabs = new Blocks(() => { const v = this.view, f = v === null ? undefined : slabIn(v); return v === null || f === undefined ? null : this.o.rules.pieces(v, f); });
  /** What stands at a ship as its hull, and how much of that lies beyond it: of one in pieces it is the one at stake, and never more than this turn can take; 0: it has taken that (asked for so, 2026-12-24). */
  private stake(f: Foe): { readonly is: number; readonly beyond: number } { const it = this.o.rules.pieces(this.view as Fight, f); return it === null ? { is: f.hull, beyond: 0 } : { is: it.left, beyond: f.hull - it.left }; }
  private get sky(): Room { const row = rowIn({ w: this.w, h: this.h }); return { w: this.w, h: this.h, bar: this.bar, k: this.phone ? this.w / 1728 : this.k, foot: row.top }; }
  /** How large the great number of Sentence is; on a piece of it, hardly wider than that. */
  private get slabbed(): number { return this.phone ? 1.05 : 2.5 * Math.max(0.72, this.slabs.lies(this.sky).k / this.sky.k); }
  private get pieced(): number { const wide = this.slabs.piece(this.sky); return wide === null ? this.slabbed : Math.min(this.slabbed, (1.1 * wide) / (3 * 0.62 * 43 * this.z)); }
  private get slabPx(): number { return this.phone ? 18 : Math.max(18, 0.62 * 43 * this.slabbed * this.z); }
  /** So wide is what is said of its blow, as `tokens.ts` lays it: the icon, the number, and when it comes, so that no hand moves when that goes. */
  private saidWide(f: Foe): number { const n = f.acts.reduce((all, a) => all + (a.t === "shot" ? (a.n ?? 0) : 0), 0); return (2.82 + 0.56 * String(n).length) * this.slabPx; }
  /** What is said of it stands on the stone: its hull, as large as the wall lets it be; and under that how much of it falls, and in how many turns. */
  private slab(t: CanvasRenderingContext2D, f: Foe, end: Fight | null, falls: number): void {
    const v = this.view as Fight, { rules } = this.o, k = this.small(f) * this.z, { x, y } = this.mark(f), px = this.slabPx, { is, beyond } = this.stake(f), left = end === null ? is : Math.max(0, (foeOf(end, f.id)?.hull ?? 0) - beyond), dots = until(f), blow = f.acts.find((a) => a.t === "shot"), /* in the turn it falls, what this turn leaves of the blow */ all = dots === 0 && end !== null ? falls : f.acts.reduce((n, a) => n + (a.t === "shot" ? (a.n ?? 0) : 0), 0);
    // What the act in the hand makes of it is said beside it, and moves nothing.
    if (is > 0) write(t, is, x, y, 43 * k); if (!this.busy && left !== is) this.then(t, left > 0 ? `→${left}` : "✕", is, left, false, x + this.after(f), y, (left > 0 ? 30 : 36) * k, C.good, "left", left > 0 ? "serif" : "sans");
    /* once it has fallen nothing more of it is to come */ if (!this.slabs.lying) this.puts(t, f, [{ icon: this.strikesWith(f), n: `${all}`, ...(dots > 0 ? { dots } : {}), color: "#ffc9bd", says: rules.means(v, f, "blow", blow) }], { x: x - this.slabs.aside(this.sky), y: y + 0.95 * 43 * this.slabbed * this.z }, "center", px);
  }
  /** So much of it comes down on her as this turn ends, or on one bay of hers, whatever is held there. */
  private weighs(f: Foe, end: Tried, rib?: number | string | null): number { return end.events.reduce((n, e) => n + ((goesIn(e) || e.t === "block" || e.t === "blank") && e.by === f.id && (rib === undefined || e.rib === rib) ? (e.n ?? 0) : 0), 0); }
  private get page(): Page { return { w: this.w, bar: this.bar, k: this.phone ? this.w / 1728 : this.k }; }
  /** Three of them hang side by side before the wall: each is drawn no longer than its part of it allows, and its ring is as large as ever (asked for so, 2026-12-24). */
  private shorter(f: Foe): number { const long = f.kind !== HAS_WALL && walled(this.view as Fight) ? this.hulls?.long?.(f.kind) : undefined; return long === undefined ? 1 : Math.min(1, (490 * this.page.k) / (long * this.bulk(f))); }
  private inWall(v: Fight, at: Map<string, Spot>, only: (f: Foe) => boolean): void {
    if (walled(v)) for (const f of [...v.foes, ...lateFoes(v)]) { const p = at.get(f.id), q = moved(f) || !only(f) || this.drags(f.id) ? null : berth(f, this.page); if (p !== undefined && q !== null) at.set(f.id, { x: q.x, y: f.kind === HAS_WALL || lateSlot(f.id) !== null ? q.y : p.y }); }
    for (const f of v.foes) { const q = this.inGates(v, f) ? seatIn(f, this.page) : null; if (q !== null) at.set(f.id, q); }
  }
  /** It blocks for her, in the row over her back. The Harrow lies across all of her. */
  private rowed(f: Foe): boolean { return this.trial && f.rib !== null && moved(f) && !this.great(f); }
  /** There it is only the ship: its ring, its catch and its name are said while it is pointed at, or when it would get loose (asked for so, 2026-12-23). One that is not caught there, with a Breastbone or a Dead Ahead, still says what it takes to catch it (asked for so, 2026-12-24). */
  private onlyShip(f: Foe, freed: boolean): boolean { return this.rowed(f) && !freed && this.hot !== f.id && this.grab === null && this.o.rules.caught(this.view as Fight, f); }
  /** So low may the last word under a ship stand: over the row, and over the numbers of what blocks there. Null: there is no row. */
  private overRow(): number | null { return this.trial ? rowIn({ w: this.w, h: this.h }).top - 46 * this.z : null; }
  radius(id: string): number {
    const v = this.view as Fight, f = foeOf(v, id), late = lateSlot(id) === null ? undefined : lateFoes(v).find((q) => q.id === id); if (late !== undefined) return this.bulk(late) * (this.backs_.get(id) ?? 0.4);
    if (f !== undefined && this.formed.has(id)) return this.massedSize();
    if (f !== undefined) return this.rowed(f) ? ROWED * Math.min(this.bulk(f), MOST * 90 * this.z) : this.bulk(f) * (moved(f) && !this.great(f) ? 0.8 : 1);
    return id === "city" ? 96 * this.z : isWound(id) ? 50 * this.z : handOf(v, id) !== undefined ? this.palm(id) : 44 * this.z;
  }
  /** How large the outline of whoever comes later is now, as a part of what it will be. */
  private readonly backs_ = new Map<string, number>();
  /** Who is just coming in from there: since when, what its outline was called, and how large that was. */
  private readonly landing = new Map<string, { readonly t: number; readonly as: string; readonly size: number; readonly from: Spot; /** It hung on the others until now, and had its light there. */ readonly lit?: true }>();
  /** Of the playing turn: whoever was to come later comes. */
  /** The next shutter of Absolute is brought round along its wall. False: this is none. */
  bringsRound(id: string): boolean { const v = this.view, f = v === null ? undefined : foeOf(v, id); if (v === null || f === undefined || f.kind !== GATE || !gated(v)) return false; if (!this.o.calm) this.pos.set(id, { ...comesFrom(this.page, f), vx: 0, vy: 0, shake: 0, seen: this.now }); return true; }
  comesIn(id: string, slot: number): void {
    const as = lateAs(slot), from = this.p(as), size = this.backs_.get(as) ?? farSize(1); this.pos.set(id, { ...from, vx: 0, vy: 0, shake: 0, seen: this.now }); this.pos.delete(as); this.backs_.delete(as);
    if (!this.o.calm) this.landing.set(id, { t: this.now, as, size, from });
  }
  private get air(): Over { return { w: this.w, h: this.h, bar: this.bar, z: this.z }; }
  /** The ships of a fight that begins come on, and she feels it as they stop. */
  private comeOn(): void {
    const { fleet } = this; if (fleet === null) return;
    if (this.grab !== null) fleet.hurries(this.now);
    fleet.tells(this.now, this.o.her.falls?.() ?? Infinity, doorsLast(true));
    for (const { id, hard } of fleet.stops(this.now)) if (hard > 0) { this.jolt(hard); this.shake(id, hard); }
    if (this.view === null || this.view.foes.every((f) => !fleet.has(f.id) || fleet.seen(f.id, this.p(f.id), this.now, this.air).over)) this.fleet = null;
  }
  private landed(id: string): ReturnType<typeof lands> | null { const q = this.landing.get(id); if (q === undefined) return null; const it = lands(this.now - q.t, q.size); if (it.over) { this.landing.delete(id); return null; } return it; }
  /** The outlines of those who come later grow with each turn, and their dots stand under them (asked for so, 2026-12-23). */
  private nears(v: Fight, dt: number): void {
    for (const id of [...this.backs_.keys()]) if (!(v.comes ?? []).some((q) => lateAs(q.slot) === id)) this.backs_.delete(id);
    const rows = ranks(v); for (const x of v.comes ?? []) {
      const { slot, in: turns } = x, id = lateAs(slot), had = this.backs_.get(id), to = x.sent === true ? this.inNiche(x.kind, slot) : isBehind(slot) ? (this.massed ? this.massedSize() / this.bulk(lateFoes(v).find((q) => q.id === id)!) : rankSize(rows.find((q) => q.id === id)?.rank ?? 0)) : farSize(turns); this.backs_.set(id, had === undefined || this.massed || this.o.calm ? to : had + (to - had) * (1 - Math.exp(-3.5 * dt)));
    }
  }
  /** How much is seen of Appeal, and of each ship in its niche, as it comes. */
  private seenAs(f: Foe): number { const rises = this.entry?.rises(this.now); return rises === undefined ? 1 : f.kind === HAS_WALL ? rises.stone : (rises.niches[f.slot - 1] ?? 1); }
  /** In its niche it is as large as that lets it be, however many turns it still waits. */
  private inNiche(kind: string, slot: number): number { const long = this.hulls?.long?.(kind) ?? PLAIN; return Math.min(0.5, (238 * this.page.k) / (long * this.bulk({ id: lateAs(slot), kind, slot, hull: 1, max: 1, rib: null, tame: false, acts: [] }))); }
  private lates(t: CanvasRenderingContext2D, v: Fight): void {
    // Of those behind the row one sign says how many come next, and when.
    const next = ranks(v).filter((q) => q.rank === 0), mid = next[Math.floor(next.length / 2)];
    if (mid !== undefined && this.formed.size === 0) { const p = this.p(mid.id), px = this.iconPx(); t.save(); t.globalAlpha = 0.9 * this.legible; this.puts(t, { id: mid.id }, [{ icon: "comes", n: `${next.length}`, dots: mid.in, says: "" }], { x: p.x - 10 * this.z, y: p.y + this.across() + this.radius(mid.id) * 0.62 + 0.9 * px }, "center"); t.restore(); }
    // As it comes, the one that is out from the start stands in its niche too.
    const full = this.entry?.rises(this.now)?.full === true ? v.foes.flatMap((f) => (f.memo?.["blood"] === undefined ? [] : [{ kind: f.kind, slot: f.slot, in: 0, blood: Number(f.memo["blood"]), sent: true as const }])) : [];
    for (const x of [...full, ...(v.comes ?? []).filter((q) => !isBehind(q.slot))]) {
      const { slot, in: turns } = x, id = lateAs(slot), p = full.includes(x as never) ? berth({ id, kind: x.kind, slot } as Foe, this.page) ?? this.p(id) : this.p(id), px = this.iconPx(); t.save();
      // A blow that lands as soon as it is there is known from the start, as that of a ship on the board is (asked for so, 2026-12-24).
      if (x.sent !== true) { const ready = this.o.rules.ready(v, slot); t.globalAlpha = 0.9 * this.legible; this.puts(t, { id }, [ready === null ? { dots: turns, says: "" } : { icon: ready.blunt ? "block" : "edge", n: `${ready.n}`, ...(ready.times > 1 ? { times: ready.times } : {}), dots: turns, color: "#ffc9bd", says: ready.says }], { x: p.x + 0.45 * this.radius(id), y: p.y + this.radius(id) * 0.62 + 0.9 * px }, "center"); }
      // The blood that one took stands in its niche with it, and is there as soon as that is light.
      else { t.globalAlpha = this.entry === null ? 1 : this.seenAs({ kind: x.kind, slot } as Foe); this.puts(t, { id }, [...this.o.rules.owes(x.blood ?? 0), ...(this.entry === null ? [{ dots: turns, says: "" }] : [])], { x: p.x, y: p.y + 68 * this.page.k }, "center"); }
      t.restore();
    }
  }
  /** Those of the row that are still a part of the great ship they come as, while a boss like that comes in. */
  private readonly formed = new Set<string>();
  /** All of them still are, and how closed its seams are, 1 to 0. */
  private massed = false; private plate = 0;
  /** How large each is there: however many share the row, it is no smaller for them. */
  private massedSize(): number { return this.phone ? GREAT.phone.size * BULK.phone * this.z : GREAT.page.size * BULK.page * this.z; }
  /** Where the `n`th of them hangs in the great ship over her. `open`: how far its seams are. */
  private inGreat(kind: string, n: number, open: number): Spot {
    const { z } = this, turn = 0.24, one = this.massedSize(), [x, y] = hangsAt(kind, n), back = x * one * (1 + 0.15 * open), side = y * one * (1 + 0.4 * open);
    return { x: this.w * 0.5 + back * Math.cos(turn) + side * Math.sin(turn), y: this.bar + GREAT[this.phone ? "phone" : "page"].under * z - back * Math.sin(turn) + side * Math.cos(turn) + 4 * this.k * Math.sin(this.now * 0.9) };
  }
  /** How far it is from one to the next across a rank. */
  private across(): number { return 46 * this.z; }
  /** Where one of a rank is: the first rank lies over her tail, the others behind it along the way they point, further back and out of the picture. */
  private inRank(rank: number, file: number, many: number): Spot {
    const { z } = this, turn = 0.24, back = [0, 104, 196, 280][rank] ?? 280 + 80 * (rank - 3), wide = this.across() * (rankSize(rank) / rankSize(0)), side = (file - (many - 1) / 2) * wide;
    return { x: this.w * 0.835 + z * back * Math.cos(turn) + side * Math.sin(turn), y: this.bar + (this.phone ? 62 : 104) * z - z * back * Math.sin(turn) + side * Math.cos(turn) + (this.o.calm ? 0 : 4 * this.k * Math.sin(this.now * 0.5)) };
  }
  /** How the ships lay in their row last: where the first is, and how far it is from ship to ship where two are closest. */
  private lined = { first: Infinity, air: Infinity };
  /** Whether what is said of the ships in the row has room beside them, and how far to the left of each it begins; null: none, for five in a row stand so close that their numbers were one long line, and what is hers now has the corner. All of a row have it the same way (asked for so, 2026-12-23). */
  private roomy(): number | null {
    const { z, phone } = this, air = this.lined.air / z, out = this.trial ? /* over its own hull */ 142 : air < 300 ? 148 : 182;
    return phone || air < 262 || this.lined.first - (out + 40) * z < 122 * z ? null : out;
  }
  /** Whether it lies in the row. One before a rib has another beside it there, and what is no ship has its numbers on it. */
  private inRow(f: Foe): boolean { return !DRAWN.has(f.kind) && f.kind !== HANGS && (!f.kind.startsWith("turret") || this.trial) && !moved(f); }
  /** Half as wide as one is that stands in the file. */
  private halfOf(f: Foe): number { return 0.5 * (this.hulls?.long?.(f.kind) ?? PLAIN) * this.radius(f.id); }
  /** And how far to the left of its middle its number stands, also where it hangs without the others: clear of its stone and of its ring; null: it is none of those. */
  private besideFile(f: Foe): number | null { return this.trial && inFile(f) && !moved(f) && !this.drags(f.id) ? Math.max(this.halfOf(f) + 30 * this.z, 0.97 * this.radius(f.id)) : null; }
  /** Whether there is stone beside its number, and room for that alone: what this turn leaves of it stands under it then, and its blows under that. */
  private narrow(f: Foe): boolean { return this.besideFile(f) !== null || (this.inRow(f) && (this.hulls?.frame?.(f.kind) ?? null) !== null && (this.view as Fight).foes.filter((q) => this.inRow(q)).length > 1); }
  /** How far to the left of this ship what is said of it begins, or null. Where nothing is said on its ring it is nearer: it was as near to the ship beside it. */
  private leftOf(f: Foe): number | null {
    const file = this.besideFile(f), stone = this.hulls?.frame?.(f.kind) ?? null; if (file !== null) return file / this.z;
    const out = this.inRow(f) ? this.roomy() : /* over a rib it has the room for that on trial, and its hull is free of it (asked for so, 2026-12-23) */ this.trial && moved(f) && !DRAWN.has(f.kind) && !this.drags(f.id) ? 132 : null, v = this.view as Fight;
    const r = this.radius(f.id) / this.z, /* beside other ships there is no room for all of it (`narrow`) */ clear = stone === null ? 0 : Math.max(stone.left * r + (out === null ? (f.hull > 99 ? 36 : 28) : 30), stone.over === 0 || this.narrow(f) ? 0 : stone.over * r + (out === null ? /* three digits, and three after them */ (f.hull > 99 ? 108 : 94) : 112));
    return out === null ? /* on a phone too a number stands beside stone and not on it (asked for so, 2026-12-24) */ (stone === null || !this.inRow(f) ? null : clear) : Math.max(clear, this.trial || (this.o.rules.reach(v, f) === null && this.o.rules.pull(v, f) !== null) ? out : 128) + (f.hull > 99 ? 14 : 0) + (f.kind === "glasshouse" ? /* it is broader than the others up there, and nothing is to lie on its panes (asked for so, 2026-12-24) */ 182 : 0);
  }
  /** How far to the right of this ship its fires may be seen: to the numbers of the next one in the row. */
  private free(f: Foe, foes: readonly Foe[]): number {
    if (this.besideFile(f) !== null && filed(this.view as Fight)) return Infinity;
    const x = this.p(f.id).x, next = this.inRow(f) ? foes.filter((q) => q !== f && this.inRow(q) && this.p(q.id).x > x).map((q) => this.mark(q).x - 42 * this.z) : []; return Math.min(...next) - x;
  }
  /** How large the numbers of a ship are: smaller where they lie on it for want of room. */
  private small(f: Foe): number { return f.kind === HAS_GATES ? /* its number is the great one of this fight */ (this.phone ? 1.2 : 1.5) * (this.onBlock(f)?.how ?? 1) : f.kind === HANGS ? /* its number is the great one of this fight */ this.pieced : this.rowed(f) ? 0.8 : this.inRow(f) && this.roomy() === null ? 0.84 : 1; }
  /** On which half of its hull the numbers of a ship before a bay stand: where fewer hands and things are, and it changes only for clearly more room. Past its bow they stood over what the next hand holds, and read as that one's (asked for so, 2026-12-23). */
  private readonly halves = new Map<string, 1 | -1>();
  private half(f: Foe): 1 | -1 {
    const v = this.view as Fight, z = this.z, p = this.p(f.id), had = this.halves.get(f.id); if (had !== undefined && (this.busy || this.grab !== null)) return had;
    const near = [...handsOn(v, f.id).map((a) => ({ x: this.p(a.id).x, half: 40 * z })), ...v.things.flatMap((q) => (q.home === null && handsOn(v, q.id).length > 0 && Math.abs(this.p(q.id).y - p.y) < 90 * z ? [{ x: this.p(q.id).x, half: 0.5 * this.crate(q.id) }] : [])), ...v.foes.flatMap((q) => (q.id !== f.id && moved(q) ? [{ x: this.p(q.id).x, half: 120 * z }] : []))];
    const free = (side: 1 | -1): number => Math.min(...near.map((q) => Math.abs(q.x - p.x - side * 80 * z) - q.half)) + (side === had ? 24 * z : 0), side = free(-1) > free(1) ? -1 : 1; this.halves.set(f.id, side); return side;
  }
  /** What else is said of it stands in lines over its number. */
  private readonly saidOf = new Set<string>();
  private overIt(f: Foe, what: "burns" | "said" | "loads"): Spot {
    const m = this.mark(f), has = { burns: grazes(f) > 0, said: this.saidOf.has(f.id), loads: true }, line = (what === "burns" ? 0 : has.burns ? 1 : 0) + (what === "loads" && has.said ? 1 : 0);
    return { x: m.x + 18 * this.z, y: m.y - (36 + 30 * line) * this.z };
  }
  /** The block of Absolute that its number stands on; null: it is no wall in pieces. */
  private onBlock(f: Foe): (Spot & { readonly how: number }) | null { const v = this.view as Fight, it = f.kind === HAS_GATES ? this.o.rules.pieces(v, f) : null; return it === null ? null : numberOnPiece(v, it, this.page, this.phone); }
  /** Where a ship's number stands: off its hull, in one line with its catch, which stands on the top of its ring; what this turn leaves of it is between the two, what it burns is under it. All of that lay on the ship, and with two hands on it there was no ship left (asked for so, 2026-12-23). Before a rib it is over its shoulder, for the bows point down to the left. What is no ship has it in its middle. */
  private mark(f: Foe): Spot {
    const r = this.radius(f.id), p = this.nudged(f), out = this.leftOf(f);
    if (out !== null && this.great(f)) return { x: p.x - BESIDE * this.z, y: /* its name too stands over the fingers of the hands on it (asked for so, 2026-12-23) */ Math.max(this.bar + 26 * this.z, p.y - OVER * this.z) };
    // One that is pulled has its hull in the middle of its ring, and what catches it on the ring: nothing else is said of it then (asked for so, 2026-12-23).
    if (this.iconic && !this.finger && this.drags(f.id)) return { x: p.x - 24 * this.z, y: p.y };
    if (this.rowed(f) && !this.drags(f.id)) { const side = this.half(f), x = side > 0 ? 58 : -112; /* over the frame beside it, which has a number of its own, and over what stands there */ if (this.placed !== null || this.hasNext(f, side > 0 ? -1 : 1)) return { x: p.x + x * this.z, y: rowIn({ w: this.w, h: this.h }).top - 18 * this.z }; return { x: p.x + x * this.z, y: /* its hull leans */ p.y - 0.12 * x * this.z }; }
    if (out !== null) return { x: p.x - out * this.z, y: Math.max(this.bar + 26 * this.z, p.y - r - 11 * this.z) };
    const block = this.onBlock(f); if (block !== null) return block;
    if (this.inGates(this.view as Fight, f)) return numberOn(f, p, this.page.k);
    if (DRAWN.has(f.kind)) return p;
    if (f.kind === HANGS) { const m = this.slabs.middle(this.sky), q = this.slabs.lies(this.sky); return { x: p.x + m.x - q.x + this.slabs.aside(this.sky), y: p.y + m.y - q.y + this.slabs.drops }; }
    const glass = this.beforeGlass(f); if (glass !== null) return { x: glass, y: Math.max(this.bar + 20 * this.z, p.y - r * 0.8) };
    return f.kind.startsWith("turret") && !this.trial ? { x: p.x + r * 0.36, y: p.y - r * 0.5 } : this.inRow(f) ? { x: p.x - r * (/* its block stands in the middle, and the number not on it */ this.hulls?.level?.(f.kind) === true ? 0.98 : 0.72), y: Math.max(p.y - r * 0.8, this.catchAt(f).y + (this.phone ? 33 : 27) * this.z) } : { x: p.x - r * 0.56, y: p.y - r * 0.66 };
  }
  /** Whether something stands at the bay beside this ship's, or that one is lit, where a blow's number stands in it (asked for so, 2026-12-24). */
  private hasNext(f: Foe, by: 1 | -1): boolean { const v = this.view as Fight, rib = (f.rib ?? NaN) + by; return this.framed.has(rib) || [...v.things, ...v.foes].some((q) => q.rib === rib); }
  /** On a phone the numbers of the Glasshouse stand before its panes, with room for what this turn leaves of its hull: they lay on the first of them (asked for so, 2026-12-24). */
  private beforeGlass(f: Foe): number | null { const q = this.phone && this.inRow(f) ? this.hulls?.panes?.(f.id)[0] : undefined; return q === undefined ? null : q.x - q.wide - this.after(f) - 78 * this.small(f) * this.z; }
  /** Where it is for what is written on it: one that is dragged steps aside with that. */
  private nudged(f: Foe): Spot { const q = this.p(f.id); return this.drags(f.id) ? { x: q.x + this.nudge.x, y: q.y + this.nudge.y } : q; }
  /** Where it stands what it burns. */
  private burns(f: Foe): Spot { if (this.phone && this.inRow(f) && this.besideFile(f) === null) return inRing(this.nudged(f), this.radius(f.id)).burns; const m = this.mark(f), k = this.small(f) * this.z; return this.rowed(f) ? this.overIt(f, "burns") : { x: m.x + 10 * k, y: m.y + (this.great(f) ? 66 : 37) * k }; }
  /** How far right of its number what this turn leaves of it begins. */
  private after(f: Foe): number { const { is } = this.stake(f); return (is > 99 ? 46 : is > 9 ? 33 : 20) * this.small(f) * this.z; }
  /** Where stands what it will fire and when: under what it burns, or before its bow. It looked for a free place in every picture, and hopped about (asked for so, 2026-12-23). Null: it lies before a rib, or is no ship. */
  /** `under`: the so manieth line there, 0 the first. */
  private loads(f: Foe, under = 0): Spot | null {
    const at = this.loadsAt(f), row = at === null ? null : this.overHeld(f, at)?.[under]; if (row != null) return row;
    return at === null || under === 0 ? at : { x: at.x, y: at.y + under * this.lineOf };
  }
  /** From one line of what it strikes with to the next. */
  private get lineOf(): number { return this.phone ? 17 : 31 * this.z; }
  private loadsAt(f: Foe): Spot | null {
    // Before a bay its other signs and its hull stand under this: the last line keeps its place, and the others stand over it.
    if (this.rowed(f)) { const at = this.overIt(f, "loads"); return { x: at.x, y: at.y - Math.max(0, this.linesOf(f, 1).length - 1) * this.lineOf }; }
    if (!this.inRow(f)) return null;
    const m = this.mark(f), p = this.p(f.id); if (this.beforeGlass(f) !== null) return { x: m.x - 14 * this.z, y: m.y + 58 * this.z };
    if (this.phone) return this.leftOf(f) !== null ? { x: m.x + 7 * this.z, y: m.y + (this.narrow(f) && this.falling.has(f.id) ? 82 : 54) * this.z } : this.overBays(inRing(this.nudged(f), this.radius(f.id)).loads);
    return this.leftOf(f) === null ? { x: p.x - this.radius(f.id) - 24 * this.z, y: p.y - (/* in two lines it stood on the grip number of the one below it */ this.twoLines && f.slot % 2 === 0 ? 38 : 6) * this.z } : { x: m.x, y: m.y + (this.great(f) ? 103 : 74) * this.z };
  }
  /** Never as low as the signs at her bays: in the lesson, where the ships hang lower, what a ship strikes with stood in that row, and three blows were read as five (a player, 2026-12-28). */
  private overBays(at: Spot): Spot { const row = Math.min(this.metAt(0).y, this.metAt(4).y) - 24 * this.z; return { x: at.x, y: Math.min(at.y, row - 1.25 * this.lineOf) }; }
  /** On a phone the ships are close over what is held out over her bays. Where that lies under any line of what a ship will strike with, all of it stands side by side in one line over it: a second line stood on the container and on its number. It keeps its height for the turn (asked for so, 2026-12-23 and 2026-12-24). Null: nothing lies there. */
  private overHeld(f: Foe, at: Spot): readonly Spot[] | null {
    const row = this.sideBySide(f, at); if (row === null) return null;
    // It begins where it began, or as near to that as it is clear of the grip of each hand on the ship and of what the ship burns.
    const { px, lines, held, over, drawn } = row, wide = lines.reduce((sum, q) => sum + q.left + q.right, 0), first = at.x - (lines[0]?.left ?? 0), reads = (n: Spot, half: number): readonly { readonly from: number; readonly to: number }[] => (Math.abs(n.y - drawn - over) < 1.2 * px ? [{ from: n.x - half * px, to: n.x + half * px }] : []);
    const shut = [...handsOn(this.asSeen, f.id).flatMap((a) => reads(this.onWrist(a) ?? this.p(a.id), 0.6)), ...(grazes(f) > 0 ? reads(this.burns(f), 1.4) : [])];
    const left = [first, ...shut.flatMap((q) => [q.from - wide, q.to])].filter((x) => shut.every((q) => x + wide <= q.from + 0.1 || x >= q.to - 0.1)).reduce((best, x) => (Math.abs(x - first) < Math.abs(best - first) ? x : best), Infinity);
    const high = Math.min(over, ...held.filter((q) => q.right > left && q.left < left + wide).map((q) => q.top)); this.overIts.set(f.id, { turn: (this.view as Fight).turn, y: high });
    let from = left; return lines.map((q) => { const spot = { x: from + q.left, y: high + drawn }; from += q.left + q.right; return spot; });
  }
  /** What a ship strikes with and what it loads, a line for each, as they are written: the icon, the number in the middle, and a stroke for each blow or a dot for each turn. How far each goes to the left and to the right of its middle. */
  private linesOf(f: Foe, px: number): readonly { readonly left: number; readonly right: number }[] { return [...this.blowsOf(f).map((q) => ({ n: `${q.n}${q.of.rib === null ? "?" : ""}`, more: q.times > 1 ? q.times : 0 })), ...f.acts.flatMap((a) => (a.t === "load" && a.n !== undefined ? [{ n: `${a.n}`, more: a.in ?? 1 }] : []))].map(({ n, more }) => ({ left: (1.48 + 0.28 * n.length) * px, right: (0.28 * n.length + 0.42 * (more + 1)) * px })); }
  /** Whether it stands in one line, and how high, before anybody asks where its hands have their numbers: those keep clear of the ship's, and this of them. `at`: where the first line would stand. */
  private sideBySide(f: Foe, at: Spot): { readonly px: number; readonly lines: readonly { readonly left: number; readonly right: number }[]; readonly held: readonly { readonly left: number; readonly right: number; /** Where the middle of a line stands that is just over it. */ readonly top: number }[]; readonly over: number; /** How far the ship is from where it rests. */ readonly drawn: number } | null {
    if (!this.phone || !this.trial || !this.inRow(f)) return null;
    const v = this.view as Fight, px = 25 * this.z, half = 0.64 * px, had = this.overIts.get(f.id), rests = this.homeOf(f.id), now = this.nudged(f), drawn = now.y - rests.y;
    const lines = this.linesOf(f, px);
    // Where things rest, and not where they fly by.
    const held = v.things.flatMap((q) => { if (q.home !== null || this.drags(q.id)) return []; const p = this.homeOf(q.id), deep = 0.5 * this.deep(q.id) + half; return [{ left: p.x - 0.5 * this.crate(q.id), right: p.x + 0.5 * this.crate(q.id), top: p.y - deep - 1, foot: p.y + deep }]; });
    const x = at.x - now.x + rests.x, y = at.y - drawn, under = held.filter((q) => lines.some((l, i) => q.left < x + l.right && q.right > x - l.left && q.top < y + 17 * i && q.foot > y + 17 * i));
    return under.length === 0 && had?.turn !== v.turn ? null : { px, lines, held, drawn, over: Math.min(had?.turn === v.turn ? had.y : Infinity, ...under.map((q) => q.top)) };
  }
  /** How high that line stands, and since which turn. */
  private readonly overIts = new Map<string, { readonly turn: number; readonly y: number }>();
  /** There are more than six, and they lie in two lines. */
  private twoLines = false;
  /** Where the same stands beside a ship before a rib, from its middle, and how far something else reached into it when it was put there. */
  private readonly settled = new Map<string, Spot & { readonly over: number; readonly turn: number }>();
  /** The room that is taken by the numbers of a ship: its hull and what is left of it, what it burns, what it will fire. */
  /** `grips`: for the number of a hand, to which what stands over a container gives way. */
  private numbers(f: Foe, grips = false): Mark[] {
    const all = grips && this.phone && this.iconic, k = this.small(f) * this.z, m = this.mark(f), at = all || f.acts.some((a) => a.t === "load" && a.n !== undefined) ? this.loadsAt(f) : null, l = at === null || (grips && this.sideBySide(f, at) !== null) ? null : this.loads(f), line = (at: Spot, xs: readonly number[], y: number, r: number, z = this.z): Mark[] => xs.map((x) => ({ x: at.x + x * z, y: at.y + y * z, r: r * z }));
    return [...line(m, [0, 58], 0, 27, k), ...line(m, [f.hull > 99 ? 98 : 84], 0, 24, k), ...(grazes(f) > 0 ? line(this.burns(f), [-26, 0, 26], 0, 14) : []), ...(l === null ? [] : /* the 3 of a hand lay on the 18 of the blow (asked for so, 2026-12-24) */ all ? this.linesOf(f, 25).flatMap(({ left, right }, i) => line({ x: l.x, y: l.y + 17 * i }, Array.from({ length: Math.ceil((left + right) / 20) + 1 }, (_, n) => Math.min(right, 20 * n - left)), 0, 13)) : this.phone ? line(l, [0, 40, 80, 120], 0, 14) : line(l, [-24, 0, 24], 9, 18))];
  }
  /** So far the number of a ship that is dragged steps aside of the numbers that keep their place. */
  private nudge: Spot = { x: 0, y: 0 };
  private sidestep(v: Fight): void {
    this.nudge = { x: 0, y: 0 };
    const f = this.lift === null ? undefined : foeOf(v, this.lift), z = this.z;
    if (f === undefined) return;
    const c = this.catchAt(f), own = [...this.numbers(f), ...(this.phone ? [-60, -24, 0, 24, 60].map((x) => ({ x: c.x + x * z, y: c.y, r: 12 * z })) : [])], read = [...this.figures(v).filter((q) => own.every((m) => Math.abs(q.y - m.y) > 1 || Math.abs(q.x - m.x) > 1)), ...this.incoming.values()];
    const free = (d: Spot): number => Math.min(...own.map((m) => clear({ x: m.x + d.x, y: m.y + d.y }, read, 44 * z)));
    this.nudge = [[0, 0], [0, 34], [0, -30], [-40, 0], [40, 0], [0, 62], [-40, 40], [40, 40], [-80, 0]].map(([x = 0, y = 0]) => ({ x: x * z, y: y * z })).reduce((best, d) => (free(d) > free(best) + 1 ? d : best));
  }
  /** Where the palm of a hand on a wound is, from its middle: straight over it, before the wall between two bays, with the finger tips on its upper end, so that she is seen to press it shut and the machine beside it is seen as well; a second hand lies close beside the first (asked for so, 2026-12-23). `i`: its place among them from the left as they lie, and there it stays: two whose arms come from the same side changed places with every picture (found 2026-12-25). */
  private overWound(hand: string, i: number, many: number, at: Spot): { readonly r: number; readonly turn: number } { const x = (many > 1 ? 38 * (i - (many - 1) / 2) : this.seatX(hand) <= at.x ? -5 : 5) * this.u, y = -70 * this.u; return { r: Math.hypot(x, y), turn: Math.atan2(y, x) }; }
  /** So many pixels of this window are one of a page 1440 wide (`look/stand.ts`). */
  private get u(): number { return unitOf({ w: this.w, h: this.h }); }
  /** Where the arm in this seat leaves her, over her back or under her: evenly spread, for any number of them. Null: she is not seen. */
  private footOn(side: "back" | "under", seat: number, among: number): Spot | null { return !this.trial ? null : this.o.her.place(`${side === "back" ? "arm" : "under"}:${seat}/${among}`); }
  /** Where a hand is that has nothing to do. One that a ship clings to is over her back. */
  private side(a: Hand | undefined): "back" | "under" { return a === undefined || clings(a) === null ? "under" : "back"; }
  /** Where a hand lies that has just stowed something: on her back over that bay, tired, through the next turn (asked for so, 2026-12-23). `foot`: where its arm comes up from behind her. */
  private overBay(a: Hand | undefined): { readonly palm: Spot; readonly foot: Spot } | null {
    const waits = this.trial ? this.leansTo(a) : null; if (waits !== null && "palm" in waits) return waits;
    const n = waits?.home ?? (this.trial ? stowedIn(a) : null), c = n === null ? null : this.o.her.place(`cubicle:${n}`), v = this.view, { u } = this; if (c === null || v === null || herBack.at(c.x) === null) return null;
    // Beside the arms that stand there with something, not among them.
    const stand = v.arms.flatMap((q) => { const p = q === a || q.on === null || foeOf(v, q.on) !== undefined ? undefined : this.home.get(q.id); return p === undefined ? [] : [p.x]; }), room = (by: number): number => Math.min(60, ...stand.map((x) => Math.max(c.x + (by - 50) * u - x, x - (c.x + (by + 40) * u)) / u - 26));
    const by = [0, -30, 30, -60, 60, -95, 95].filter((q) => herBack.at(c.x + (q - 50) * u) !== null && herBack.at(c.x + (q + 40) * u) !== null).reduce((best, q) => (room(best) >= 0 || room(q) <= room(best) ? best : q), 0), x = c.x + (by + 12) * u, foot = c.x + (by - 50) * u;
    return { palm: { x, y: herBack.at(x)! - 13 * u }, foot: { x: foot, y: herBack.at(foot)! } };
  }
  /** Where a hand stands that takes a container or a wreck next turn: open under it where that drifts, or over the cubicle it is in (asked for so, 2026-12-24). */
  private leansTo(a: Hand | undefined): { readonly home: number } | { readonly palm: Spot; readonly foot: Spot } | null {
    const v = this.view, q = v === null || a === undefined ? undefined : thingOf(v, takesNext(v, a)); if (a === undefined || q === undefined) return null; if (q.home !== null) return { home: q.home };
    const p = this.home.get(q.id) ?? this.p(q.id), x = p.x, foot = Math.max(this.rib(4).x, Math.min(this.rib(0).x, x)), y = herBack.at(foot); return y === null ? null : { palm: { x, y: p.y + this.radius(q.id) + 1.5 * this.palm(a.id) + /* clear of what tells when it is gone */ 40 * this.z }, foot: { x: foot, y } };
  }
  private restAt(a: Hand | undefined, seat: number, among: number): Spot | null { const lies = this.overBay(a); if (lies !== null) return lies.palm; const side = this.side(a), foot = this.footOn(side, seat, among), { x, y } = restOf(side, this.trial ? 1 : among, this.phone), k = LONG * this.u * (this.trial ? this.shrunk : 1); return foot === null ? null : { x: foot.x + x * k, y: foot.y + y * k }; }
  /** Another number each time she has other hands than before. */
  private others(arms: readonly Hand[]): number { const of = arms.map((a) => a.id).join(" "); if (of !== this.had.of) this.had = { of, n: this.had.n + 1 }; return this.had.n; }
  private had = { of: "", n: 0 };
  /** How far from the middle of what it holds a palm stands: the fingers are long, and a small ship must be seen. */
  private reachOf(hand: string, to: string): number { const r = this.radius(to); return isWound(to) ? 62 * this.z : foeOf(this.view as Fight, to) === undefined ? r + 14 * this.z : Math.max(r + 14 * this.z, 0.45 * r + 2.5 * this.palm(hand)); }
  /** Whether it takes two of her places: then it is half as large again (asked for so, 2026-12-23). */
  private large(a: Hand): boolean { return this.trial && this.o.rules.places(a) > 1; }
  /** The room each hand has under her: `seat`, where its arm leaves her, counted in even places from her stern, and how far it reaches to both sides, with its part and its number. How many places there are, and how much smaller all of them are together where they would not fit between her tail and her brow. */
  private readonly rooms = new Map<string, { readonly seat: number; readonly from: number; readonly to: number }>(); private among = 1; private shrunk = 1;
  /** `shrunk`, as it is on its way to that: her hands grow and shrink with their moving, not at once. */
  private shrinks: number | null = null;
  private roomOf(id: string): number { return this.rooms.get(id)?.seat ?? 0; }
  /** They hang with the same gap between any two, however wide each is with its part: a part lay over the number and the hand beside it (asked for so, 2026-12-23). */
  private divides(arms: readonly Hand[]): void {
    const { u } = this, n = (this.among = Math.max(1, arms.length)), from = this.footOn("under", -0.5, n), to = this.footOn("under", n - 0.5, n), mid = this.footOn("under", (n - 1) / 2, n); this.rooms.clear(); this.shrunk = 1; for (const id of this.feet.keys()) if (!arms.some((a) => a.id === id)) this.feet.delete(id);
    if (!this.trial || from === null || to === null || mid === null) return;
    const all = arms.toSorted((p, q) => (this.seats.of(p.id) ?? 0) - (this.seats.of(q.id) ?? 0)).map((a) => { const size = palmOf(1, this.large(a)) * LONG * u, its = this.arms.spans?.(a.card, size, restOf("under", 1, this.phone).y * LONG * u, mid.y) ?? { left: size, right: 1.8 * size, number: 1.75 * size }, figure = (this.o.rules.power(this.view as Fight, a) > 9 ? 15 : 9) * u; return { id: a.id, left: Math.max(its.left, its.number + figure), right: its.right }; });
    const long = to.x - from.x, wide = all.reduce((sum, q) => sum + q.left + q.right, 0), least = 7 * u, k = (this.shrunk = Math.max(0.6, Math.min(1, (long - n * least) / Math.max(1, wide)))), gap = (long - k * wide) / n; let on = from.x + gap / 2;
    for (const q of all) { const at = on + k * q.left; on = at + k * q.right + gap; this.rooms.set(q.id, { seat: ((at - from.x) / long) * n - 0.5, from: at - k * q.left - gap / 2, to: at + k * q.right + gap / 2 }); }
  }
  /** Half the breadth of its palm. On trial it is the same for every hand, whatever it does and whatever it has, but for those that take two places (asked for so, 2026-12-23); else it is on a ship no larger than the ship lets it be. */
  palm(id: string): number { const a = handOf(this.view as Fight, id); if (this.trial) return (this.shrinks ?? this.shrunk) * palmOf(1, a !== undefined && this.large(a)) * LONG * this.u * (handOf(this.view as Fight, a?.on ?? null) === undefined ? 1 : (this.smaller.get(id) ?? 1)); const free = this.z * (a === undefined ? 30 : Math.min(38, 25 + 1.6 * a.grip)), f = a === undefined ? undefined : this.grasped(a.on); return f === undefined ? free : sized(free, this.keel(f)); }
  /** The ship that this is, where each hand on a ship has a place of its own. */
  private grasped(id: string | null): Foe | undefined { const f = this.o.her.grasps === true ? foeOf(this.view as Fight, id) : undefined; return f === undefined || (DRAWN.has(f.kind) && !this.inGates(this.view as Fight, f)) ? undefined : f; }
  /** From the middle of a ship to its bow. Until it has been drawn, and where its weapon is made fast elsewhere, where all bows are: on the left, and down. */
  private keel(f: Foe): Spot { if (this.inGates(this.view as Fight, f)) return { x: -0.9 * this.radius(f.id), y: 0 }; if (f.kind === HANGS) { const { wide, high } = this.slabs.lies(this.sky); return { x: high - wide, y: 0 }; } const r = this.radius(f.id), b = this.bow(f), l = Math.hypot(b.x, b.y), far = Math.min((this.o.her.rests === true ? 1.9 : 1.05) * r, l); /* the bow of a great one is high over its middle: along that line the last hand lay beside its hull */ if (this.great(f)) return { x: -far, y: -0.085 * far }; return l < 0.6 * r ? { x: -0.86 * r, y: 0.36 * r } : { x: (b.x / l) * far, y: (b.y / l) * far }; }
  /** How large the number of a hand on a ship is. */
  private figure(size: number): number { return this.trial ? 24 * this.u : Math.max(1.12 * size, 24 * this.z, this.phone ? 15 : 0); }
  /** Whether Sentence has come down over this hand: it is behind the stone then, and nothing is said of it (asked for so, 2026-12-24). */
  private pinned(a: Hand): boolean { return this.slabs.drops > 24 * this.k && foeOf(this.view as Fight, a.on)?.kind === HANGS; }
  /** How this hand holds the ship it is on. The hands lie along the hull in the order they are in, and each has the next of the places from left to right: in any other order two of them changed places without end, and lay on one another in the middle (asked for so, 2026-12-23). */
  private grip(v: Fight, a: Hand): Grasp | null {
    const f = this.grasped(a.on); if (f === undefined) return null;
    const size = this.palm(a.id), all = this.abreast(v, f.id); if (this.inGates(v, f)) return laidOn(f, all.indexOf(a), all.length, size, this.page.k, this.tool(a)?.long ?? null);
    // Under Sentence they stand side by side, and lie with their fingers on its lower edge.
    if (f.kind === HANGS) {
      // On both sides of what is said of it, for a tool in a hand lay under its number; where the stone that is left is too narrow for that, side by side under it, and only their fingers are on it.
      const { from, to, low } = this.slabs.edge(f, this.sky), i = all.indexOf(a), left = Math.ceil(all.length / 2), gap = this.saidWide(f) / 2 + 1.4 * size, least = Math.min(-from, to) - 0.9 * size, beside = least >= gap + 2 * size * (left - 1), step = Math.min(4.6 * size, (least - gap) / Math.max(1, left - 1)), tool = this.tool(a), pinned = this.pinned(a), under = beside || pinned ? 0 : /* with a tool only its end is on it */ tool !== null ? (tool.long - 0.6) * size : 1.4 * size;
      const x = !beside ? (from + to) / 2 + (Math.max(to - from - 1.8 * size, 2.3 * size * all.length) * (i + 0.5 - all.length / 2)) / all.length : i < left ? -gap - (left - 1 - i) * step : gap + (i - left) * step;
      /* what they point at is deep in the stone: at its edge a hand that closed was so near to it that every push turned it off its arm */ const p = this.p(f.id), back = (this.o.her.under(p.x + x)?.y ?? Infinity) - p.y, y = low + this.slabs.drops - 2.4 * size;
      return { at: { x, y: /* and while it lies on her they are between it and her back, not before her side */ pinned ? Math.min(y, back - 4.4 * size) : y }, turn: Math.PI / 2, palm: 2.6 * size + under, number: 3.9 * size + under, /* and no plate of it is dented */ thick: 0.1 * size, under: pinned, slim: false };
    }
    const places = all.map((_, i) => this.holds(i, f, size, all.length)).sort((p, q) => p.at.x - q.at.x), g = places[all.indexOf(a)] as Grasp;
    const tool = this.tool(a); if (tool !== null) return this.worked(f, g, size, tool, this.leaner(f, all, places, size).has(a.id));
    return this.upright(g, all.length);
  }
  /** On trial each reaches straight up over the hull. */
  private upright(g: Grasp, many: number): Grasp { return this.trial && many <= PLACED && g.deep !== true ? { ...g, palm: g.palm * 0.72, number: g.number * 0.86, turn: Math.PI / 2 + (g.turn - Math.PI / 2) * 0.25 } : g; }
  /** Those on this ship that lean to the other side than they would by themselves. It is found once for all of them and holds until one comes or goes: the ship sways under them, and a hand that chose anew each time jumped from side to side. */
  private leaner(f: Foe, all: readonly Hand[], places: readonly Grasp[], size: number): ReadonlySet<string> {
    const key = `${all.map((a) => `${a.id}${a.card}`).join()} ${Math.round(this.w)}`, old = this.leaners.get(f.id); if (old?.key === key) return old.who; if (all.length < 2) return NOBODY;
    const ways = all.map((a, i) => { const g = places[i]!, tool = this.tool(a); return tool === null || g.deep === true ? [heldBy(tool === null ? this.upright(g, all.length) : this.worked(f, g, size, tool))] : [false, true].map((other) => heldBy(this.worked(f, g, size, tool, other))); });
    const at = this.home.get(f.id) ?? this.p(f.id), take = leaning(ways, size, (p) => Math.max(0, 1.5 * size - at.x - p.x, at.x + p.x + 1.5 * size - this.w)), who = new Set(all.filter((_, i) => take[i] === 1).map((a) => a.id));
    this.leaners.set(f.id, { key, who }); return who;
  }
  private readonly leaners = new Map<string, { readonly key: string; readonly who: ReadonlySet<string> }>();
  /** A place on a ship, as it leans now. */
  private onPlates(id: string, on: Spot, at: Spot): Spot { const q = this.trial ? turned(at, this.leans(id)) : at; return { x: on.x + q.x, y: on.y + q.y }; }
  /** The part that this hand works with on a ship, on trial. */
  private tool(a: Hand | undefined): { readonly long: number; readonly past: boolean } | null { return a === undefined || !this.trial ? null : (this.o.her.tool?.(a.card) ?? null); }
  /** How far before the heel of a hand that strikes its part is; null: it strikes with its fist. */
  private tooled(id: string): number | null { const t = this.tool(handOf(this.view as Fight, id)); return t === null ? null : t.long * this.palm(id); }
  /** A hand with a part stands off the hull, so that the end of the part is on it: straight before the plates, and where her back is too near for that, from the side their lower face looks to (asked for so, 2026-12-23). */
  private worked(f: Foe, g: Grasp, size: number, { long, past }: { readonly long: number; readonly past: boolean }, /** To the other side. */ other = false): Grasp {
    const { x, y } = /* one that lies level is met from below */ this.hulls?.block?.(f.id) != null ? { x: -1, y: 0 } : this.keel(f), side = x * y < 0 ? 1 : -1, square = Math.acos(Math.min(1, Math.abs(y) / (Math.hypot(x, y) || 1))), at = this.home.get(f.id) ?? this.p(f.id), room = (this.o.her.under(at.x + g.at.x)?.y ?? Infinity) - 34 * this.k - at.y - g.at.y;
    /* what she holds in it reaches into the hollow, and her arm comes straight from below */ if (g.deep === true) { const low = Math.max(g.palm, Math.min((long + 0.6) * size, room)); return { ...g, palm: low, number: low }; }
    const plates = (turn: number): number => this.hulls?.plates?.(f.id, g.at, turn) ?? 0.5 * g.thick, way = (low: number): number => (side > 0 !== other ? low : Math.PI - low), off = (turn: number): number => long * size + (past ? -plates(turn + Math.PI) : plates(turn));
    const turn = way(Math.min(square, Math.asin(Math.max(0.2, Math.min(1, room / off(way(square))))))), far = off(turn); return { ...g, palm: far, number: far, turn, thick: plates(turn), under: false };
  }
  /** The i-th place for a hand on this ship. On trial the second is the stern, so that the bow is seen. */
  private holds(i: number, f: Foe, size: number, n: number): Grasp {
    const block = this.trial ? this.hulls?.block?.(f.id) ?? null : null, level = block === null ? null : onBlock(i, n, block, size, this.figure(size)); if (level !== null) return level;
    const spar = (along: number): boolean => this.hulls?.slim?.(f.kind, (along * Math.hypot(this.keel(f).x, this.keel(f).y)) / this.radius(f.id)) ?? false;
    return this.trial && n > PLACED ? strewn(i, n, this.keel(f), size, this.figure(size), spar) : grasp(this.trial && (i === 1 || i === 2) ? 3 - i : i, this.keel(f), size, this.figure(size), spar);
  }
  /** How far the hands lie from one another when there are so many, and how wide a name is then. On trial they are spread over her as `look/stand.ts` says (asked for so, 2026-12-23). */
  private pitch(hands: number): ReturnType<typeof pitch> { const its = pitch(this.w, this.z, hands, this.phone); if (!this.trial) return its; const step = (footAt(1, hands) - footAt(0, hands)) * LONG * this.u; return { step, name: step - 14 * this.z, words: Math.min(178 * this.z, step - 10 * this.z) }; }
  /** The look on trial, with room for it. */
  /** Whether icons and their numbers stand where a sentence stood: a page is made for the tenth hour, and pointing explains (asked for so, 2026-12-23). */
  private get iconic(): boolean { return this.o.her.rests === true; }
  /** The icons at the ships as they were drawn last: whose each is, what it says when it is pointed at, and where it stands. `iconsWere`: those of the picture before. */
  private icons: (Stands & { readonly id: string; readonly says: string; /** What it is called, where that is not the name of the thing. */ readonly title?: string; readonly icon?: Icon | undefined })[] = []; private iconsWere: typeof this.icons = [];
  private iconAt(at: Spot): (typeof this.icons)[number] | undefined { const pad = this.finger ? 9 : 4 * this.z; return [...this.icons, ...this.iconsWere].find((q) => at.x > q.x - pad && at.x < q.x + q.w + pad && at.y > q.y - pad && at.y < q.y + q.h + pad); }
  /** Lays icons at a ship; the one pointed at is a little brighter. */
  private puts(t: CanvasRenderingContext2D, f: { readonly id: string }, all: readonly (Token & { readonly says: string })[], at: Spot, align: "left" | "center" | "right" = "center", px = this.iconPx()): readonly Stands[] {
    const on = this.hot === f.id ? this.iconAt(this.mouse) : undefined, boxes = lay(t, all.map((q) => (on?.id === f.id && on.says === q.says ? { ...q, color: q.color ?? "#fff" } : q)), at, px, align);
    boxes.forEach((q, i) => { const { icon, says } = all[i]!, /* a number alone is met a little beside it too */ off = icon === undefined ? 0.5 * px : 0; this.icons.push({ ...q, x: q.x - off, w: q.w + 2 * off, id: f.id, says, icon }); }); return boxes;
  }
  /** How high the number at an icon is: on a phone the icon is 18 pixels high, and no smaller anywhere. */
  private iconPx(): number { return this.phone ? 14 : Math.max(15, fine(false, this.z, 21)); }
  /** What a ship does that has no room under it, and stands beside what catches it. */
  private readonly besides_ = new Map<string, readonly Sign[]>();
  /** What becomes of the hold on a caught ship by itself: it tears loose as this turn ends, or is free in the next. */
  private loosens(f: Foe, next: Next | null, end: readonly Ev[] | undefined): (Token & { readonly says: string }) | null {
    /* also one that is held and not caught (2026-12-26) */ if (end?.some((e) => e.t === "letgo" && e.from === f.id && e.why === "made") === true) return { icon: "loose", color: WARN, says: "Tears loose as the turn ends." };
    const free = next?.free.get(f.id); if (free === undefined) return null;
    return { ...(free.grip === null || free.pull === null ? { icon: "loose" as const } : { n: `→${free.grip}/${free.pull}`, size: Math.min(1, Math.max(0.8, fine(this.phone, this.z) / this.iconPx())) }), ...(free.grip === null || free.pull === null ? { dots: 1 } : {}), color: TO_COME, says: `Free next turn${free.grip === null || free.pull === null ? "." : `: grip ${free.pull} holds it, and your hands will have ${free.grip}.`}` };
  }
  /** What her hands have on it next turn with those that wait until then (asked for so, 2026-12-24). */
  private rising(f: Foe, next: Next | null): { readonly grip: number; readonly pull: number; readonly says: string } | null {
    const { grip, pull } = next?.late.get(f.id) ?? { grip: null, pull: null }; if (grip === null || pull === null) return null;
    return { grip, pull, says: grip >= pull ? `Caught next turn: your hands will have ${grip}, and grip ${pull} holds it.` : `Next turn your hands will have ${grip}. Grip ${pull} catches it.` };
  }
  private get trial(): boolean { return this.o.her.rests === true; }
  /** Where that is which blocks for a rib: on trial in the row of its own, over the bay beside it (`look/stand.ts`; asked for so, 2026-12-23). */
  private frontOf(rib: number, level = false): Spot { const own = this.trial ? this.o.her.place(`front:${rib}`, level) : null; if (own !== null) return { x: own.x, y: rowIn({ w: this.w, h: this.h }).y }; const r = this.rib(rib, level); return { x: r.x, y: r.y - 196 * this.k - (this.phone ? 6 : 0) }; }
  private layout(v: Fight): Map<string, Spot> {
    const at = new Map<string, Spot>(), { rules } = this.o, has = (f: Foe): Hand | undefined => (f.rib !== null ? undefined : v.arms.find((a) => clings(a) === f.id)), behind = ranks(v), late = lateFoes(v).filter((f) => !isBehind(f.slot)), off = [...v.foes.filter((f) => has(f) === undefined), ...late].sort((a, b) => a.slot - b.slot), held = (f: Foe): boolean => !late.includes(f) && rules.caught(v, f);
    // More than six lie in two lines, each between two of the other, so that they need not be small (asked for so, 2026-12-24).
    const two = this.trial && off.length > RULES.foes, step = (0.7 * this.w) / Math.max(1, off.length), deep = (this.phone ? 44 : /* so that what one of the upper line strikes for stands clear of the grip over the next below */ 102) * this.z;
    this.twoLines = two; this.crowd = 1;
    this.crowd = Math.min(1, two ? ((Math.hypot(step, 0.76 * deep) - 14 * this.z) * off.length) / off.reduce((n, f) => n + 2 * this.bulk(f), 0) : (this.w * 0.62 - (off.length - 1) * 46 * this.z) / Math.max(1, off.reduce((n, f) => n + 2 * this.bulk(f), 0)));
    const y = this.bar + (this.trial ? 136 : 122) * this.k, wide = off.map((f) => this.bulk(f) * (this.trial && held(f) ? 1.5 : 1)), /* the room over her tail is theirs */ aside = behind.length > 0 ? 0.12 : 0, room = Math.min(this.w * ((this.trial ? 0.7 : 0.62) - aside), wide.reduce((n, x) => n + 2 * x, 0) + (this.trial ? /* so that the fires of one end before the numbers of the next (asked for so, 2026-12-23) */ (off.length - 1) * 250 : off.length * 150) * this.k), gap = off.length < 2 ? 0 : (room - wide.reduce((n, x) => n + 2 * x, 0)) / (off.length - 1);
    // A phone's ribs are close: of two ships before neighbouring ones, one stands lower, so that both can be read.
    const lower = (f: Foe): number => (this.phone && !this.trial && f.rib !== null && f.rib % 2 === 1 && v.foes.some((g) => moved(g) && Math.abs((g.rib as number) - (f.rib as number)) === 1) ? 38 : 0);
    for (const { id, rank, file, many } of behind) at.set(id, this.inRank(rank, file, many));
    let x = this.w * (0.53 - 0.9 * aside) - room / 2 + (off.length < 2 ? room / 2 - (wide[0] ?? 0) : 0);
    off.forEach((f, i) => {
      const r = wide[i]!, caught = held(f), still = this.hulls?.way?.(f.kind)?.still === true, sway = still ? -14 * this.k : this.o.calm ? 0 : Math.sin(this.now * 0.7 + f.slot * 1.9) * 5 * this.k;
      at.set(f.id, f.rib !== null && moved(f) ? { x: this.frontOf(f.rib).x, y: this.frontOf(f.rib).y - (this.trial ? 0 : r * 0.35) + lower(f) } : { x: x + r, y: Math.min(y + r * (this.phone ? 0.2 : 0.24) + (caught ? (this.o.her.rests === true ? 116 : 34) * this.k : this.great(f) ? LOW * this.z : 0), caught && this.trial && !this.great(f) ? (this.o.her.under(x + r)?.y ?? Infinity) - (HELD + /* the more hands, the higher: they need the room below it */ 32 * Math.max(0, Math.min(6, handsOn(v, f.id).length) - PLACED)) * this.k : Infinity) + sway });
      x += 2 * r + gap;
      if (two && !(f.rib !== null && moved(f))) at.set(f.id, { x: 0.07 * this.w + (i + 0.5) * step, y: this.bar + r + 32 * this.z + (f.slot % 2) * deep + (caught ? 60 * this.k : 0) + sway });
    });
    // Those in the file have as much room as each is wide, with its number before it.
    if (this.trial && filed(v)) {
      const row = off.filter((f) => !moved(f)).map((f) => ({ f, left: Math.max(this.halfOf(f) + 54 * this.z, this.bulk(f) + 24 * this.z), right: Math.max(this.halfOf(f), this.bulk(f) + /* its ring lies so far outside of that */ 14 * this.z) })), all = row.reduce((n, q) => n + q.left + q.right, 0), apart = Math.max(0, Math.min(34 * this.k, (0.92 * this.w - all) / Math.max(1, row.length - 1))); let from = 0.52 * this.w - (all + apart * (row.length - 1)) / 2;
      for (const { f, left, right } of row) { at.set(f.id, { x: from + left, y: at.get(f.id)!.y }); from += left + right + apart; }
    }
    // Nothing but what blocks is ever in the row over her back: a ship, caught or not, stays over it with its hull and with all that is written under it, as far as there is room for what stands over it (asked for so, 2026-12-23).
    const words = this.overRow(); if (words !== null) for (const f of off) {
      if (this.rowed(f) || this.great(f) || late.includes(f)) continue;
      const p = at.get(f.id) as Spot, r = this.bulk(f), hull = Math.abs(this.keel(f).y) + 0.4 * r - 26 * this.z, short = p.y + Math.max(hull, rules.caught(v, f) ? 0 : r + this.wordsEnd(v, f)) - words;
      at.set(f.id, { x: p.x, y: p.y - Math.max(0, Math.min(short, p.y - this.bar - r - 29 * this.z)) });
    }
    // One with pieces that hang over it stands so low that all of them are seen (asked for so, 2026-12-24).
    for (const f of off) { const p = at.get(f.id)!, frame = this.hulls?.frame?.(f.kind) ?? null; if (frame !== null) at.set(f.id, { x: p.x, y: Math.max(p.y, this.bar + frame.top * this.bulk(f), /* and one whose block is higher than its ring has room over it for what is said there */ frame.brow > 1 ? this.bar + frame.brow * this.bulk(f) + 28 * this.z : 0) }); }
    // None goes under the bar with its ring and its numbers, however many hands need room below it (2026-12-26).
    for (const f of off) if (this.hangsFree(f) && !late.includes(f)) { const p = at.get(f.id)!; at.set(f.id, { x: p.x, y: Math.max(p.y, this.ceiling(f)) }); }
    // Far back is a little higher.
    for (const f of late) { const p = at.get(f.id) as Spot; at.set(f.id, { x: p.x, y: Math.max(this.bar + 0.62 * this.bulk(f), p.y - 0.3 * this.bulk(f)) }); }
    this.inWall(v, at, () => true); const slab = slabIn(v); if (slab !== undefined && !this.drags(slab.id)) { const q = this.slabs.lies(this.sky); at.set(slab.id, { x: q.x, y: q.y }); }
    if (this.trial) for (const f of off) { const how = this.slackness(f.id), p = at.get(f.id), /* one that stands before a bay keeps its height there, and on a phone there is no room below it */ [wide, low] = moved(f) ? [10, 0] : [26, this.phone ? 0 : 34]; if (how > 0 && p !== undefined) at.set(f.id, { x: p.x + (this.o.calm ? 0 : wide * how * this.k * Math.sin(this.now * 1.9 + f.slot)), y: p.y + low * how * this.k }); }
    // While a hand is up nothing that could take it moves.
    if (this.grab !== null) for (const f of off) { const p = this.still.get(f.id); if (p !== undefined && !moved(f) && f.id !== this.grab.id && at.has(f.id)) at.set(f.id, { ...p }); }
    // The ship on the cable is hauled in with it.
    const winch = off.find((f) => f.kind === "cable"), hauled = off.find((f) => f.kind === "properDistance" && f.rib === null);
    if (winch !== undefined && hauled !== undefined) { const a = at.get(hauled.id) as Spot, b = at.get(winch.id) as Spot; at.set(hauled.id, { x: a.x + (b.x - a.x) * 0.4 * (1 - winch.hull / Math.max(1, winch.max)), y: a.y }); }
    // Pulled down to let go, or over something it goes to instead, it is the hand alone that comes: what it held, and whoever else holds that, stay where they are. The whole knot came down, and it looked like throwing the ship away (asked for so by the lead, 2026-12-22).
    // Whoever is held in front of a rib, or is about to be, has the room there, with its count over it and the other's name between them: a ship that stands off gives way to the side.
    const aim = this.grab === null ? null : this.over(); if (this.grab?.alone === true) this.grab.id = aim !== null && aim.who === this.grab.load ? aim.who : (this.grab.hand as string); const into = aim?.verb === "put" ? Number(aim.to?.slice(1)) : -1, lift = this.lift = this.grab === null ? null : aim?.verb === "drop" || aim?.verb === "move" ? (this.grab.hand ?? this.grab.id) : this.grab.id;
    // On trial one that is held over a rib has that part of the row for itself, with its number and its ring: the others lay over both (asked for so, 2026-12-23).
    const before = this.trial && (this.phone || v.foes.some((g) => this.great(g) && (moved(g) || g.id === aim?.who))) ? v.foes.flatMap((g) => (g.id === aim?.who && into >= 0 ? [this.frontOf(into).x] : /* also while it is taken up from there: the others went back into its room, and it was let go of where one of them had been */ moved(g) ? [this.frontOf(g.rib as number).x] : [])) : [];
    if (before.length > 0) { const rest = off.filter((f) => !moved(f) && f.id !== lift && !(f.id === aim?.who && into >= 0)); givesWay(rest.map((f) => at.get(f.id)!.x), before, { from: this.w * 0.18 + 90 * this.k, to: this.w * 0.88 - 90 * this.k, step: ASIDE * this.k, clear: ASIDE * this.k }).forEach((x, i) => at.set(rest[i]!.id, { x, y: at.get(rest[i]!.id)!.y })); }
    else if (words === null) for (const f of off) if (!moved(f) && f.kind !== "station" && f.kind !== "everythingInItsPlace" && f.id !== lift) {
      const p = at.get(f.id) as Spot, r = this.bulk(f) + 18 * this.z;
      let { x: to } = p;
      for (let rib = 0; rib < RIBS; rib++) {
        const g = v.foes.find((q) => (q.rib === rib && moved(q)) || (rib === into && q.id === aim?.who)), stood = g !== undefined ? this.bulk(g) * 0.8 + 48 * this.z : rib === into || [...v.things, ...v.foes].some((q) => q.rib === rib) ? 52 * this.z : 0, c = this.frontOf(rib), cy = c.y - (g === undefined ? 0 : this.bulk(g) * 0.35), need = stood === 0 ? 0 : r + stood, dy = Math.abs(p.y - cy);
        if (dy < need && Math.abs(to - c.x) < Math.sqrt(need * need - dy * dy)) to = c.x + (to < c.x ? -1 : 1) * Math.sqrt(need * need - dy * dy);
      }
      at.set(f.id, { x: Math.max(r + 8, Math.min(this.w - r - 8, to)), y: p.y });
    }
    // And none of them gives way onto another.
    const free = off.filter((f) => !moved(f) && f.id !== lift);
    for (let again = 0; again < 4; again++) for (const f of free) for (const g of free) {
      const a = at.get(f.id) as Spot, b = at.get(g.id) as Spot, need = this.bulk(f) + this.bulk(g), short = need - Math.hypot(a.x - b.x, a.y - b.y);
      if (f.slot >= g.slot || short <= 0) continue;
      const to = (b.x >= a.x ? 1 : -1) * short * 0.55, inside = (p: Spot, q: Foe, by: number): Spot => ({ x: Math.max(this.bulk(q) + 8, Math.min(this.w - this.bulk(q) - 8, p.x + by)), y: p.y });
      at.set(f.id, inside(a, f, -to)); at.set(g.id, inside(b, g, to));
    }
    // The Capstan hangs on its chain, a length nearer for each that is in, and our hands take that in its middle (asked for so, 2026-12-23).
    const pair = pairOf(v); if (pair === null) { const { chained } = this; if (chained !== null && v.foes.some((f) => f.id === chained.id)) at.set(chained.id, chained.at.chain); } else { const more = this.winding(pair.chain), l = this.links(pair, more); if (more !== 0) for (const [id, to] of [[pair.chain.id, l.chain], [pair.ship.id, l.ship]] as const) { const q = this.pos.get(id); if (q !== undefined) Object.assign(q, to, { vx: 0, vy: 0 }); } this.chained = { id: pair.chain.id, hook: this.bite(pair.chain), at: l }; at.set(pair.chain.id, l.chain); at.set(pair.ship.id, { x: l.ship.x, y: l.ship.y + (this.o.calm || this.grab !== null ? 0 : 3 * this.k * Math.sin(this.now * 0.7)) }); }
    this.inWall(v, at, (f) => f.kind === HAS_WALL || lateSlot(f.id) !== null);
    // What drifts keeps its place when another is taken away beside it: a second hand is already on its way there (2026-12-22).
    const drifts = v.things.filter((q) => !isFruit(q) && this.fruits.fell(q.id, this.z, this.now) === null && (q.land === undefined || q.land === null) && q.home === null && q.rib === null && handsOn(v, q.id).length === 0 && this.nests(v, q) === null);
    for (const id of [...this.nested.keys()]) { const q = thingOf(v, id); if (q === undefined || this.nests(v, q) === null) this.nested.delete(id); }
    for (const id of [...this.adrift.keys()]) if (!drifts.some((q) => q.id === id)) this.adrift.delete(id);
    for (const q of drifts) if (!this.adrift.has(q.id)) { const had = new Set(this.adrift.values()); let n = 0; while (had.has(n)) n++; this.adrift.set(q.id, n); }
    let lofted = 0;
    const taken: Spot[] = v.things.flatMap((q) => (q.rib !== null && q.home === null ? [this.frontOf(q.rib)] : []));
    const stacks = [0, 0, 0, 0, 0]; if (v.foes.length > 0) this.fruits.forgets();
    for (const q of v.things) {
      const held = handsOn(v, q.id).length > 0, fell = this.fruits.fell(q.id, this.z, this.now);
      if (q.land !== undefined && q.land !== null) at.set(q.id, typeof q.land === "number" ? this.aloftAt(q.land, 262) : this.aloft(v, q, lofted++));
      else if (q.home !== null && this.isStowed(q.id)) { const to = this.o.her.place(this.liesAt(q.id) as string) ?? this.rib(q.home), way = this.sinking(q.id), from = this.sinks.get(q.id)?.from; at.set(q.id, way === null || from === undefined ? to : { x: from.x + (to.x - from.x) * comesOver(way), y: from.y + (to.y - from.y) * comesDown(way) }); }
      else if (q.home !== null) { const n = stacks[q.home]!++, r = this.rib(q.home); at.set(q.id, { x: r.x + (n % 2 ? 26 : -26) * this.k, y: r.y - (112 + 32 * Math.floor(n / 2)) * this.k }); }
      else if (q.rib !== null) at.set(q.id, this.clearOf(q, this.frontOf(q.rib)));
      else if (!held && fell !== null) at.set(q.id, fell);
      else if (isFruit(q) && !held && q.by != null) at.set(q.id, this.fruits.hangs(q, this.hulls?.bears?.(q.by) ?? [], at.get(q.by) ?? this.p(q.by), this.z, this.now, this.passed, this.o.calm, (x) => [0, 60, 120, 180, 240, 300].map((by) => herBack.at(x + by * this.u)).find((y) => y !== null) ?? null, this.entry === null || this.entry.bears(ageOf(q), this.now)));
      else if (held) { const p = this.berth(v, q.id, taken); taken.push(p); at.set(q.id, this.clearOf(q, p)); }
      else if (this.nests(v, q) !== null) { const to = this.nests(v, q)!, p = this.pos.get(q.id); at.set(q.id, to); const had = this.nested.get(q.id); if (had?.way !== 1) { const left = this.o.calm || p === undefined ? 0 : Math.hypot(p.x - to.x, p.y - to.y), far = had?.far ?? Math.max(1, left); this.nested.set(q.id, { far, way: left < 4 * this.z ? 1 : Math.max(had?.way ?? 0, Math.min(0.99, 1 - left / far)), long: to.long }); } }
      else { const n = this.adrift.get(q.id) ?? 0; const p = this.driftsAt(n); at.set(q.id, { /* on a phone under what the city says, and beside her head (asked for so, 2026-12-24) */ x: p.x, y: p.y + (this.o.calm ? 0 : 8 * this.k * Math.sin(this.now * 0.9 + (n + 1) * 2)) }); }
    }
    for (const q of v.things) { const p = this.flights.has(q.id) ? null : this.unspent.at(q.id, this.z, this.now); if (p !== null) at.set(q.id, p); }
    for (const { id, rack } of this.sets.values()) { const p = at.has(id) ? this.o.her.place(`cubicle:${rack}`) : null; if (p !== null) at.set(id, { x: p.x, y: p.y }); }
    /* it goes there at once, and not first to where it would stand by itself */ if (this.follows?.to[0] === "r" && at.has(this.follows.id)) at.set(this.follows.id, { ...this.frontOf(Number(this.follows.to[1])) });
    for (const [id, { until, x, y }] of this.waits) if (until <= this.now || !at.has(id) || this.towed(id)) this.waits.delete(id); else at.set(id, { x, y });
    if (this.going !== null) {
      let i = 0;
      for (const q of v.things) if (q.home === null) { const p = this.p(q.id), r = this.rib([1, 2, 0, 3, 4][i % 5]!), loose = this.fruits.fell(q.id, this.z, this.now), gone = this.now - this.going.from; at.set(q.id, /* what fell off the Orchard and found no cubicle is seen to drift off (asked for so, 2026-12-24) */ loose !== null && !this.going.ids.has(q.id) ? { x: loose.x + (70 + 60 * gone) * gone * this.z, y: loose.y - 55 * gone * this.z } : this.going.ids.has(q.id) ? ((q.kind === "wreck" && this.going.into !== null ? (this.rackAt(this.going.into.get(q.id)) ?? at.get(q.id)) : undefined) ?? { x: r.x + 40 * this.k, y: r.y - 66 * this.k }) : { x: this.w + 200 * this.z, y: p.y - 30 * this.k }); if (this.going.ids.has(q.id)) i++; }
    }
    for (const [id, to] of at) if (this.bringing.has(id)) { if (this.towed(id) || this.flights.has(id)) this.bringing.drops(id); else at.set(id, this.bringing.at(id, to, this.now)); }
    for (let r = 0; r < RIBS; r++) { const p = this.woundAt(r); at.set(`w${r}`, { x: p.x, y: p.y }); }
    // Her hands: the empty ones hang under her, the others are at what they hold.
    // The first of them has its fingertips clear of the numbers of her blood.
    const across = (seat: number, among: number): number => { const { step } = this.pitch(among), mid = this.w * (this.phone ? 0.47 : this.o.her.rests === true ? 0.51 : 0.48), first = mid - ((among - 1) / 2) * step; if (this.trial) return this.restAt(undefined, seat, among)?.x ?? mid + (seat - (among - 1) / 2) * step; return (this.phone ? first : Math.max(first, 352 * this.z)) + seat * step; }, low = this.h - (this.phone ? 74 : 210 * this.k);
    const row = this.seats.lay(v.arms.map((a) => a.id), /* on trial they move together or apart as soon as there is one more or less (asked for so, 2026-12-23) */ this.trial ? this.others(v.arms) : v.turn, this.trial ? /* there is a place for each */ () => true : (seat, among) => across(seat, among) + this.pitch(among).name / 2 < this.pile(true).x - 40 * this.z, (seat, among) => across(seat, among) + this.pitch(among).name / 2 < this.ends() || this.trial);
    this.divides(v.arms); for (const a of v.arms) at.set(`slot${a.id}`, this.restAt(a, this.roomOf(a.id), this.among) ?? { x: across(row.seat(a.id), row.among), y: low });
    // A ship that clings to a hand is where that hand hangs. An arm that stands it bites with its bow, over the wrist: over the elbow it lay on the names (asked for so, 2026-12-23).
    const cling = (f: Foe, p: Spot): void => { const bow = this.keel(f); at.set(f.id, this.trial ? { x: p.x - 20 * this.k - bow.x, y: p.y - 50 * this.k - bow.y } : { x: p.x + 30 * this.z, y: p.y - 92 * this.z }); };
    for (const f of v.foes) { const a = has(f), p = a === undefined ? undefined : at.get(`slot${a.id}`); if (p !== undefined) cling(f, p); }
    // What is brought to a ship or a hand stands beside it, and no number lies on another.
    const bring = (to: string | null | undefined, r: number): Spot => {
      const p = to == null ? undefined : (at.get(to) ?? at.get(`slot${to}`)), hand = to != null && handOf(v, to) !== undefined;
      if (p === undefined || to == null || (foeOf(v, to) === undefined && !hand)) return this.carriedAt;
      if (hand) {
        const load = this.grab?.hand ?? null, z = this.z;
        if (load === null) return { x: p.x + 14 * z, y: p.y - 40 * z - r };
        // What another hand brings hangs over it with that hand below: where neither lies on a number.
        const read = [...v.wounds.flatMap((w, i) => { const q = this.woundAt(i); return w.n > 0 ? [q, { x: q.x + 74 * z, y: q.y + 45 * z }, { x: q.x - 62 * z, y: q.y + 40 * z }] : []; }), ...v.arms.flatMap((a) => (a.id === load || a.on !== null ? [] : [this.p(a.id)]))];
        const lies = (q: Spot): number => [q, { x: q.x, y: q.y + 54 * z }].reduce((n, c) => n + read.filter((o) => Math.hypot(o.x - c.x, o.y - c.y) < 48 * z).length, 0);
        const around = [[14, 0], [-60, 0], [70, 0], [14, -50], [-70, -50], [80, -50], [14, -110], [-90, -110], [100, -110]].map(([x = 0, y = 0]) => ({ x: p.x + x * z, y: p.y + (y - 92) * z - r }));
        return around.reduce((best, q) => (lies(q) < lies(best) ? q : best));
      }
      const far = this.radius(to) + r, turn = Math.atan2(Math.max(far * 0.5, this.mouse.y - p.y + far * 0.7), this.mouse.x - p.x), own = lift === null ? undefined : foeOf(v, lift), z = this.z;
      const all = [0, 0.35, -0.35, 0.7, -0.7, 1.05, -1.05].map((q) => ({ x: p.x + Math.cos(turn + q) * far, y: p.y + Math.sin(turn + q) * far }));
      // What is brought has its number on it, and a ship has it at its shoulder: that comes to stand on no hand that holds the other.
      const up = own === undefined ? 0 : this.radius(own.id), hands = handsOn(v, to).map((a) => this.p(a.id)), clear = (q: Spot): boolean => hands.every((h) => (own === undefined ? [0, 30] : [0, 58, 84]).every((dx) => Math.hypot(h.x - (q.x - up * 0.56 + dx * z), h.y - (q.y - up * 0.66)) > 46 * z));
      return all.find(clear) ?? (all[0] as Spot);
    }, meets = this.grab === null ? null : (aim?.to ?? this.beneath());
    const stands = into < 0 || this.grab === null ? null : rules.front(v, into), put = this.frontOf(Math.max(0, into));
    // What is brought to a rib where something stands already is shown over its shoulder.
    // One that is gripped itself goes with the pointer wherever that is: it is the hand that comes to it.
    if (lift !== null && this.inNoHand(lift)) at.set(lift, this.mouse);
    else if (lift !== null && this.placed !== null) { /* it stands there already */ } else if (lift !== null && at.has(lift) && stands !== null && stands !== lift) at.set(lift, { x: put.x + 74 * this.z, y: put.y - (this.phone ? 40 : 78) * this.z });
    else if (lift !== null && at.has(lift)) at.set(lift, bring(meets, foeOf(v, lift) === undefined ? 40 * this.z : this.radius(lift) + 20 * this.z));
    if (lift !== null && this.placed === null && at.has(lift) && thingOf(v, lift) !== undefined) { const { tip } = this; if (tip !== this.mouse) at.set(lift, tip); }
    for (const [id, p] of this.aloof()) if (at.has(id) || handOf(v, id) !== undefined) at.set(id, p);
    const seen = this.sees(v), tip = (a: Hand, deep: number): void => {
      if (at.has(a.id) || deep > 60) return;
      const stays = this.grab === null || lift === a.id || (lift !== null && a.on === lift) ? undefined : this.handsAt.get(a.id); if (stays !== undefined) return void at.set(a.id, { ...stays });
      const slot = at.get(`slot${a.id}`) as Spot;
      if (lift === a.id) {
        // Over a place it can go to, it stands at the edge as it will hold, and the numbers stay in sight.
        const m = this.over(), p = m === null || m.to === null || !(foeOf(v, m.to) !== undefined || m.verb === "grab" || m.verb === "move") ? undefined : at.get(m.to);
        // While there is something to choose it is where the pointer is: shown where it would go, it leapt from one to the next (2026-12-27).
        if (this.pop !== null) return void at.set(a.id, this.atPull);
        // Over another hand's place it hangs above that hand.
        if (m?.verb === "sit") return void at.set(a.id, { x: this.mouse.x, y: this.mouse.y - 104 * this.z });
        // On trial, over another hand, it stays where the pointer has it until it is let go: it went to where the other one hangs under her (asked for so, 2026-12-23).
        if (this.trial && [m?.to, meets].some((to) => to != null && to !== a.id && handOf(v, to) !== undefined)) return void at.set(a.id, this.atPull);
        if (p === undefined || m === null) return void at.set(a.id, meets === null ? this.atPull : bring(meets, meets === null ? 0 : this.reachOf(a.id, meets) - this.radius(meets)));
        const ship = a.on === m.to ? undefined : this.grasped(m.to);
        if (ship !== undefined) { const those = handsOn(seen, ship.id), n = those.length, g = this.holds(this.trial && n >= PLACED ? those.filter((q) => this.p(q.id).x < this.mouse.x).length : n, ship, sized(this.palm(a.id), this.keel(ship)), n + 1), to = { x: p.x + g.at.x + g.number * Math.cos(g.turn), y: p.y + g.at.y + g.number * Math.sin(g.turn) };
          /* only near it, it goes with the pointer and leans that way */ const w = 1 - 0.7 * Math.max(0, Math.min(1, (this.offPlates(ship, this.mouse) - 60 * this.k) / (REACHES * this.k - 60 * this.k))); return void at.set(a.id, { x: this.pointer.x + (to.x - this.pointer.x) * w, y: this.pointer.y + (to.y - this.pointer.y) * w }); }
        const r = this.reachOf(a.id, m.to as string), dx = this.mouse.x - p.x, dy = Math.max(r * 0.5, this.mouse.y - p.y + r * 0.7), far = Math.hypot(dx, dy) || 1;
        // Between the hands that hold there already, not on one of them.
        const n = handsOn(seen, m.to as string).filter((q) => q !== a).length, held = Array.from({ length: n }, (_, i) => around(i, n)), to = Math.atan2(dy, dx), open = v.wounds.flatMap((w, i) => (w.n > 0 && m.to !== `w${i}` ? [this.woundAt(i)] : []));
        const clear = (q: number): boolean => held.every((h) => Math.abs(h - q) > 0.44) && open.every((w) => Math.hypot(p.x + r * Math.cos(q) - w.x, p.y + r * Math.sin(q) - w.y) > 46 * this.z);
        const turn = [to, ...held.flatMap((h) => [h - 0.46, h + 0.46]), ...[0.3, 0.6, 0.9, 1.2].flatMap((q) => [to - q, to + q])].filter(clear).sort((x, y) => Math.abs(x - to) - Math.abs(y - to))[0] ?? to;
        return void at.set(a.id, { x: p.x + r * Math.cos(turn), y: p.y + r * Math.sin(turn) });
      }
      // The longest fingers end 3.8 sizes below the palm: a great hand hangs higher, clear of its name.
      const hangs = Math.min(slot.y, this.label(a, slot).top - 6 * this.z - 3.8 * this.palm(a.id));
      if (a.on === null && this.handy !== null && this.handy.id === a.id && this.handy.turn === v.turn) return void at.set(a.id, { ...this.handy.at });
      if (a.on === null && this.trial) return void at.set(a.id, { x: slot.x, y: slot.y + (this.o.calm ? 0 : 1.5 * this.k * Math.sin((this.now - this.lag) * 1.1 + slot.x)) });
      if (a.on === null) return void at.set(a.id, { x: slot.x, y: hangs + (this.o.calm ? 0 : 4 * this.k * Math.sin((this.now - this.lag) * 1.5 + slot.x)) + (benched(a) ? 16 * this.k : 0) });
      const all = this.abreast(seen, a.on), i = all.indexOf(a), other = handOf(seen, a.on);
      if (other !== undefined) { tip(other, deep + 1); const p = at.get(other.id) as Spot, to = this.fromHolder(seen, a, at); return void at.set(a.id, { x: p.x + to.x, y: p.y + to.y }); }
      const p = at.get(a.on);
      if (p === undefined) return void at.set(a.id, slot);
      const hung = i === 0 ? this.hung(v, a.on) : null; if (hung !== null) /* her fingers are round it: before it from below, for what blocks, and else from above, for it hangs from her (asked for so, 2026-12-23) */ return void at.set(a.id, { x: p.x + hung.way * ROUND.aside * hung.wide, y: p.y + (hung.up ? 1 : -1) * (0.5 * hung.high + (hung.low ? ROUND.low : ROUND.off) * this.palm(a.id)) });
      const link = this.linkOf(seen, a); if (link !== null) /* so near that its fingers are round the link */ return void at.set(a.id, { x: p.x + link.x, y: p.y + link.y + link.r + 0.9 * this.palm(a.id) });
      const g = this.grip(seen, a), by = g === null && this.trial && isWound(a.on) ? this.overWound(a.id, i, all.length, p) : null, r = (by?.r ?? g?.number ?? this.reachOf(a.id, a.on)) + (a.laid === true ? CLEAR * this.palm(a.id) : 0), turn = by?.turn ?? g?.turn ?? (/* what lies before a rib and what bleeds there is reached from her back, from above */ this.trial && (isWound(a.on) || (thingOf(v, a.on)?.rib ?? null) !== null) ? -1 : 1) * around(i, all.length), open = v.wounds.flatMap((w, rib) => (w.n > 0 && a.on !== `w${rib}` ? [this.woundAt(rib)] : [])), others = v.arms.flatMap((q) => (q !== a && q.on !== null && !this.drags(q.id) ? at.get(q.id) ?? [] : [])), hulls = v.foes.flatMap((f) => { const o = at.get(f.id), now = this.p(f.id); return f.id === a.on || o === undefined ? [] : this.numbers(f).map((m) => ({ x: o.x + m.x - now.x, y: o.y + m.y - now.y })); });
      // Round what it holds, off the numbers of the wounds beside it, of the ships beside it and of the hands on those.
      at.set(a.id, clearest((g === null ? [0, 0.4, -0.4, 0.8, -0.8, 1.2, -1.2] : [0, 0.25, -0.25, 0.5, -0.5]).map((q) => ({ x: p.x + (g?.at.x ?? 0) + r * Math.cos(turn + q), y: p.y + (g?.at.y ?? 0) + r * Math.sin(turn + q) })), [...open, ...others, ...hulls], (g === null ? 46 : 32) * this.z));
    };
    /* a hand that goes empty stays on the hull until that tears */ for (const [hand, p] of this.bringing.holding(this.now)) if (handOf(v, hand)?.on === null && !this.towed(hand)) at.set(hand, p);
    for (const a of seen.arms) tip(a, 0);
    /* it stands in her: the hand lets go of it and rises, so that it is seen */ if (this.going?.into != null) for (const a of v.arms) { const p = a.on === null || this.bringing.has(a.on) || !this.going.into.has(a.on) ? undefined : at.get(a.on); if (p !== undefined) at.set(a.id, { x: p.x + 20 * this.z, y: p.y - 150 * this.z }); }
    for (const a of v.arms) { const id = this.bringing.of(a.id), p = id === null ? undefined : at.get(id), to = at.get(a.id); if (id !== null && a.on === id && p !== undefined && to !== undefined && !this.towed(a.id)) { const z = 45 * this.z, down = this.going?.into?.has(id) === true, q = this.bringing.grip(id, /* it is set down into her: held over its middle, along the way it stands there, and a level one from above (asked for so, 2026-12-24) */ down ? (this.hulls?.level?.(thingOf(v, id)?.of ?? "") === true ? { x: 0, y: -z } : { x: z * Math.cos(STANDS), y: -z * Math.sin(STANDS) }) : { x: to.x - p.x, y: to.y - p.y }, this.now), x = p.x + q.x; at.set(a.id, { x, y: Math.min(p.y + q.y, /* round one that is low over her it stays over her back */ down ? Infinity : Math.max(to.y, (herBack.at(x) ?? Infinity) - this.palm(a.id))) }); } }
    for (const f of v.foes) { const a = has(f), p = a === undefined ? undefined : at.get(a.id); if (p !== undefined) cling(f, p); }
    v.arms.forEach((a, i) => { const p = at.get(`slot${a.id}`); if (p !== undefined) at.set(`place${(a as { at?: number }).at ?? i}`, p); });
    // A place of hers with no hand in it is beside the last hand, as far off as the next one would be: no hand could be brought there (found 2026-12-25).
    if (this.moves.some((m) => m.verb === "sit" && m.to !== null && !at.has(m.to))) { const x = v.arms.flatMap((a) => at.get(`slot${a.id}`)?.x ?? []), last = Math.max(...x), y = at.get(`slot${v.arms[0]!.id}`)!.y, step = this.pitch(this.seats.among).name; let n = 0; for (const m of this.moves) if (m.verb === "sit" && m.to !== null && !at.has(m.to)) at.set(m.to, { x: Math.min(this.w - 60 * this.z, last + ++n * step), y }); }
    const line = off.flatMap((f) => (this.inRow(f) && !this.drags(f.id) ? (at.get(f.id)?.x ?? []) : [])).sort((a, b) => a - b); this.lined = { first: line[0] ?? Infinity, air: Math.min(...line.slice(1).map((x, i) => x - (line[i] ?? x))) };
    return at;
  }
  /** The hands on something from left to right as they lie there now: a hand that was brought to its right side stays right, and does not cross the others. One that is being taken off keeps its place among them until it is let go. Those on a wreck or a container go by where their arms leave her: the first of them has its place on its far side, and by where they stood they changed places with every picture (found 2026-12-25). */
  private abreast(v: Fight, id: string): readonly Hand[] { const kind = this.trial ? thingOf(v, id)?.kind : undefined, /* by where their arms leave her, and not by where they came from: after an Undo, and after Continue, two that hold a ship had changed places (2026-12-26) */ rooted = this.trial && (foeOf(v, id) !== undefined || kind === "wreck" || kind === "crate"), x = (a: Hand): number => (this.grab?.hand === a.id ? this.grab.from.x : rooted ? this.seatX(a.id) : this.pos.get(a.id)?.x ?? 0); return handsOn(v, id).toSorted((a, b) => x(a) - x(b)); }
  /** Whatever is thrown, or waits to be, with its place: it belongs nowhere else. */
  private aloof(): readonly (readonly [string, Spot])[] {
    const { poised } = this, all = this.flights.ids().map((id) => [id, this.flights.at(id) as Spot] as const);
    return poised === null || this.flights.has(poised.id) || this.now - poised.since > (poised.until ?? 0.4) ? all : [...all, [poised.id, poised.at]];
  }
  /** Of the playing turn: a hand that holds on has less grip from now on. It gives a little, and takes hold again. */
  tires(hand: string): void { const q = this.pos.get(hand); if (q !== undefined && !this.o.calm) { q.vy += 330 * this.z; q.shake = Math.max(q.shake, 0.5); } }
  /** Until when a hand that strikes stays shut: also a part of its way home. */
  private readonly fists = new Map<string, number>();
  /** Of the playing turn: what is thrown sets out, with the hands on it, and hits in `takes` seconds. */
  /** `kept`: whoever it is thrown at has a net out and keeps it. */
  /** `comes`: it comes back to the hand that threw it. */
  flings(id: string, to: string, takes: number, harm: number, kept = false, comes = false): void {
    const first = !this.flights.onward(id, this.now); this.passes.set(id, [...(first ? [] : (this.passes.get(id) ?? [])), { to, at: { x: this.p(to).x, y: this.p(to).y } }]);
    const v = this.view as Fight, by = kept ? foeOf(v, to) : undefined, net = by === undefined || !this.painted(by.kind) ? null : (): Spot => { const p = this.p(to), b = this.bow(by); return { x: p.x + b.x, y: p.y + b.y }; }, { x, y } = this.p(id), from = { x, y }; this.poised = null; if (x < -900 || this.p(to).x < -900) return;
    const grips = new Map(handsOn(v, id).map((a) => { const q = this.p(a.id); return [a.id, { x: q.x - from.x, y: q.y - from.y }] as const; })), side = this.p(to).x < from.x ? -1 : 1;
    if (id[0] === "a") this.fists.set(id, this.now + takes + 0.45);
    if (first) for (const a of handsOn(v, id)) { const q = this.p(a.id); if (comes) this.catches.set(a.id, { x: q.x, y: q.y }); else this.catches.delete(a.id); }
    this.flights.add(id, to, from, grips, this.now, Math.max(0.05, takes), side * (id[0] === "f" ? 0.6 : 2.2), harm, net, comes); this.enters(to, from, null, Math.max(0, takes - 0.08));
  }
  /** Where a hand stands and waits for what comes back to it: where it was as it threw. */
  private readonly catches = new Map<string, Spot>();
  /** Whom each throw has hit so far, and where that ship lay. */
  private readonly passes = new Map<string, readonly { readonly to: string; readonly at: Spot }[]>();
  /** Of the playing turn: it flies back into the hand that threw it, the way it came, where the ships are or were, and nothing of it fades (asked for so, 2026-12-24). One that hit them all again has only the way from the last to the hand. */
  comesBack(id: string, takes: number, /** The hands on it have never let go of it, and come back with it (asked for so, 2026-12-24). */ held = false): void {
    const { x, y } = this.p(id), hits = this.passes.get(id) ?? [], again = new Set(hits.map((h) => h.to)).size < hits.length, over = again ? [] : hits.slice(0, -1).toReversed(); this.passes.delete(id); if (this.o.calm || x < -900) return;
    this.flights.returns(id, { x, y }, () => [...over.map((h) => { const p = this.p(h.to); return p.x < -900 ? h.at : { x: p.x, y: p.y }; }), this.home.get(id) ?? { x, y }], this.now, Math.max(0.05, takes), held ? /* it swings as it is let go of, and lies as it lay when it is home */ 0.6 : 2.2, held);
  }
  /** The middle of "next turn" for a hand that has to wait: over it, or beside the ring of the ship it holds, for under that nobody could read it, and lower down the grips stand (asked for so, 2026-12-23). To the right, or to the left where the page ends. */
  private wait(v: Fight, a: Hand): Spot & { readonly half: number; readonly px: number } {
    const { z } = this, f = foeOf(v, a.on), px = fine(this.phone, z, 18), half = 2.6 * px; if (f === undefined) { const p = this.p(a.id); return /* one that holds something before a rib has that over it, with its own number (asked for so, 2026-12-23) */ this.trial && thingOf(v, a.on)?.rib != null ? { x: p.x - 26 * z - half, y: p.y, half, px } : { x: p.x, y: p.y - 44 * z, half, px }; }
    const p = this.p(f.id), out = this.radius(f.id) + 26 * z + half; return { x: p.x + (p.x + out + half > this.w - 12 * z ? -out : out), y: p.y + 6 * z, half, px };
  }
  /** What a hand was about to do has to wait until the next turn: whoever says so strikes that hand aside, and it goes home with what it has. */
  private putsOff({ arm, by, key }: Ev): void {
    const hand = arm ?? "", f = foeOf(this.view as Fight, by), what = moveOf(key ?? "")?.who ?? hand; if (f === undefined || this.o.calm || !this.pos.has(hand)) { this.poised = null; return; }
    const { x, y } = this.p(what); this.poised = { id: what, at: { x, y }, since: this.now, until: KNOCKS }; this.quills.add(f.id, hand, this.wrist(hand), this.now);
  }
  private readonly quills = new Quills();
  private readonly bends = new Bends(); private readonly tips = new Tips();
  private knocks({ hand, by, at }: { readonly hand: string; readonly by: string; readonly at: Spot }): void {
    const v = this.view as Fight, on = handOf(v, hand)?.on ?? null, f = this.p(by), x = at.x - f.x, y = at.y - f.y, long = Math.hypot(x, y) || 1, z = this.z;
    for (const id of on === null || foeOf(v, on)?.id === by ? [hand] : [hand, on]) { const q = this.pos.get(id); if (q !== undefined) { q.vx += (x / long) * 1500 * z; q.vy += Math.abs(y / long) * 700 * z + 300 * z; q.shake = 1; } }
    this.add({ k: "chips", x: at.x, y: at.y, way: { x: x / long, y: y / long }, n: 5, size: 7, color: PLATE, from: this.now, life: 0.8, seed: this.now * 7 + at.x }); this.add({ k: "bits", x: at.x, y: at.y, n: 9, color: "#e8dccb", from: this.now, life: 0.5, seed: this.now * 3 });
  }
  /** Whether this is on its way, or stands in what it hit. */
  flies(id: string): boolean { return this.flights.has(id); }
  /** What each hand is carrying into which cubicle now. */
  private readonly sets = new Map<string, { readonly id: string; readonly rack: number; readonly takes: number; readonly until: number }>();
  /** How far one that a hand carries into a cubicle is on its way there. */
  private setting(id: string): number { const s = [...this.sets.values()].find((q) => q.id === id); return s === undefined ? 0 : 1 - Math.max(0, Math.min(1, (s.until - this.now) / Math.max(0.01, s.takes))); }
  /** Of the playing turn: a hand carries what it has into a cubicle, and is there in `takes` seconds. */
  /** `stays`: so much longer the hand is there, s. */
  stows(hand: string, id: string, rack: number, takes: number, stays = 0): void { this.sets.set(hand, { id, rack, takes, until: this.now + takes + stays }); }
  private readonly unspent = new Unspent(); /** What is thrown now and does not break. */ private readonly whole = new Set<string>();
  staysWhole(id: string): void { this.whole.add(id); }
  /** What she threw comes off the hull it struck: the nth of them. `or`: about where, if that was not seen. */
  comesOffWhole(id: string, nth: number, or: Spot, off = id): void { if (this.o.calm || this.unspent.has(id)) return; const p = this.unspent.comesOff(id, nth, or, this.now, off); this.pos.set(id, { ...p, vx: 0, vy: 0, shake: 0, seen: this.now }); }
  /** A hand is on it, and brings it into that cubicle in so many seconds. */
  fetches(hand: string, id: string, rack: number, takes: number): void { this.stows(hand, id, rack, takes); this.unspent.goes(id, this.now, takes); this.bringing.turns(id, { id: hand, at: { ...this.p(hand) } }, { ...this.p(id) }, this.now, 0, takes); }
  /** It is hers again. */
  fetched(id: string): void { this.unspent.lands(id); this.whole.delete(id); }
  fetching(id: string): boolean { return this.unspent.has(id); }
  get calmly(): boolean { return this.o.calm; }
  /** A hand has let go, so as to throw or because what it had stands in its place: it is open at once. */
  opens(hand: string): void { this.sets.delete(hand); this.shut.set(hand, Math.min(0.2, this.shut.get(hand) ?? 0)); }
  /** What is thrown has hit: whoever is hit gives way and tips over, and what breaks off flies on past it. */
  private lands({ id, to, way, harm, kept }: Hit): void {
    const v = this.view as Fight, z = this.z, q = this.pos.get(to), f = foeOf(v, to), p = this.p(id), ship = foeOf(v, id) !== undefined, r = this.tooled(id) ?? 0.6 * this.radius(id), x = p.x + way.x * r, y = p.y + way.y * r, seed = this.now * 7 + x, thing = thingOf(v, id);
    // A net gives, and nothing breaks.
    if (kept) { if (q !== undefined && !this.o.calm) { q.vx += way.x * 900 * z; q.vy += way.y * 900 * z; } this.jolt(0.15); return; }
    const { stop, shove, back, tips, plates, sparks } = forceOf(harm), metal = f === undefined ? null : metalOf(f.kind); this.add({ k: "bits", x, y, n: sparks, color: "#f8f4ec", from: this.now, life: 0.7, seed });
    this.pots(id, { x: way.x < 0 ? -0.9 : 0.9, y: 0.5 });
    if (thing?.kind === "crate" && /* it is as whole as it was */ !this.whole.has(id)) this.add({ k: "chips", x, y, way: { x: -way.x, y: -way.y }, n: 12, size: 9, color: this.paint(id) ?? "#a05a3c", from: this.now, life: 1.3, seed });
    this.shake(to, 0.4 + 0.6 * Math.min(1, harm / 8)); if (this.o.calm) return;
    // On trial they are the painted splinters; an engine or half a bow stays on the hull until that breaks.
    if (plates > 0 && this.trial) this.add({ k: "chips", of: f?.kind, x, y, way, n: 2 * plates, size: 11, color: PLATE, from: this.now, life: 1.3, seed });
    else if (plates > 0 && metal !== null) this.bends.sheds(metal, { x, y }, way, plates, this.radius(to), this.now);
    if (q !== undefined && f !== undefined) {
      // It is thrown back with the hands on it, but not out of the picture.
      const great = HEAVY.has(f.kind) ? 0.2 : 1, at = this.p(to), air = Math.max(24 * z, at.y - this.bar - 0.75 * this.radius(to)), how = Math.min(back * z * great, way.y < 0 ? air / (FAR_PER_SPEED * -way.y) : Infinity);
      q.vx += way.x * how; q.vy += way.y * how; this.tips.add(to, tips * great * (way.x < 0 ? -1 : 1), this.now);
      for (const a of handsOn(v, to)) { const h = this.pos.get(a.id); if (h !== undefined) { h.vx += 1.3 * way.x * how; h.vy += 1.3 * way.y * how; } }
    }
    if (stop === 0) return;
    this.stop = { left: stop, owes: 0 }; const pushed = (k: number, offset: number): Keyframe => ({ translate: `${(way.x * shove * this.k * k).toFixed(2)}px ${(way.y * shove * this.k * k).toFixed(2)}px`, offset, easing: "ease-out" });
    this.shaken = this.host.parentElement?.animate([pushed(0, 0), pushed(1, 0.22), pushed(-0.16, 0.66), pushed(0, 1)], { delay: (stop * 1000) / this.rate, duration: 300 / this.rate });
  }
  /** The middle of what is hit there: of a ship of the Court its block, for between that and what hangs over it there is nothing (asked for so, 2026-12-24). */
  body(id: string): Spot { const { x, y } = this.at()(id); return { x, y: y + (this.hulls?.block?.(id)?.y ?? 0) }; }
  at = () => (id: string): Spot => (this.pos.has(id) || this.home.has(id) ? this.p(id) : { x: this.w / 2, y: this.h / 2 });
  /** Where a thing is now. A ship that strikes is out of its place, and the hands on it go with it. */
  private p(id: string): Spot { const floats = this.floating?.at(this.floats.indexOf(id)) ?? null; if (floats !== null) return floats; const q = this.goesRound(id), a = this.out(id), b = this.raised.get(id), up = 14 * this.k * (this.widens.get(id) ?? 0), late = id[0] === "a" ? 0.24 * this.trailed.how : 0; return a === undefined && b === undefined && up === 0 && late === 0 ? q : { x: q.x + (a?.x ?? 0) + (b?.x ?? 0) + late * (this.trailed.to.x - q.x), y: q.y + (a?.y ?? 0) + (b?.y ?? 0) + up + late * (this.trailed.to.y - q.y) }; }
  /** How far a ship leans out of the way it hangs in its place. */
  private leans(id: string): number { return (this.sways.get(id)?.turn ?? Math.max(-0.35, Math.min(0.35, (this.pos.get(id)?.vx ?? 0) * 0.0009))) + (this.astray.get(id)?.lean ?? 0) + this.tips.lean(id, this.now); }
  /** Its place; and a hand that holds a ship keeps its place on the plates when the ship leans, on trial (asked for so, 2026-12-23). One that is only on its way there does so the more the nearer it is. */
  private goesRound(id: string): Spot {
    const q = this.place(id), a = id[0] === "a" && this.view !== null ? handOf(this.view, id) : undefined, f = this.trial && a !== undefined && !this.handGoesAlone(a) ? this.grasped(a.on) : undefined, h = this.home.get(id), lean = f === undefined ? 0 : this.leans(f.id); if (f === undefined || h === undefined || Math.abs(lean) < 0.002) return q;
    const c = this.place(f.id), to = turned({ x: q.x - c.x, y: q.y - c.y }, lean), near = Math.max(0, 1 - Math.hypot(q.x - h.x, q.y - h.y) / (90 * this.k)); return { x: q.x + (c.x + to.x - q.x) * near, y: q.y + (c.y + to.y - q.y) * near };
  }
  private out(id: string): Away | undefined { return this.astray.size === 0 ? undefined : (this.astray.get(id) ?? (id[0] === "a" && this.view !== null && !this.handGoesAlone(handOf(this.view, id)) ? this.astray.get(handOf(this.asSeen, id)?.on ?? "") : undefined)); }
  /** Her free hands, from left to right. */
  private freed(v: Fight): readonly Hand[] { return v.arms.filter((a) => a.on === null && this.grab?.id !== a.id).toSorted((a, b) => (this.home.get(a.id)?.x ?? 0) - (this.home.get(b.id)?.x ?? 0)); }
  /** The hand under the pointer comes up towards it at once and opens, the two beside it make a little room, and the others stay; as soon as the pointer is gone all of them are back (asked for so, 2026-12-23). A finger that has not moved yet does the same, and the hand comes out from under it. That is only seen: what is pressed is where it belongs, or it would slip from under the pointer. */
  private raises(v: Fight, dt: number): void {
    this.widens.clear(); if (this.finale !== null) this.freed(v).forEach((a, i) => { const how = benched(a) ? 0 : wide(i, this.now - (this.finale ?? this.now)); if (how !== 0) this.widens.set(a.id, how); });
    for (const id of this.off.keys()) { const how = this.thrown(id); if (how > 0) this.widens.set(id, how); }
    const { grab, k, mouse } = this, led = this.finger && grab !== null && !grab.moved ? grab.hand : null, x = (a: Hand): number => (this.home.get(`slot${a.id}`) ?? this.place(a.id)).x;
    const row = v.arms.filter((a) => a.on === null && (a.id === led || grab?.id !== a.id)).toSorted((a, b) => x(a) - x(b)), at = this.busy ? -1 : row.findIndex((a) => a.id === (led ?? this.hot)), it = row[at];
    const goals = new Map<string, Spot>(); if (it !== undefined) { goals.set(it.id, { x: led !== null ? 0 : Math.max(-14 * k, Math.min(14 * k, 0.3 * (mouse.x - x(it)))), y: -this.rises(it) }); const aside = this.aside(v, it, row); row.forEach((a, i) => { const by = Math.sign(i - at); if (by !== 0 && (this.trial || Math.abs(i - at) === 1)) goals.set(a.id, { x: by * aside, y: 0 }); }); }
    for (const [id, how] of this.calls_(row, at >= 0)) { goals.set(id, { x: 0, y: -CALLS.up * k * how }); this.widens.set(id, how); }
    for (const [id, how] of this.loosened(v, dt)) { const e = this.arms.ends?.(id) ?? null, long = e === null ? 0 : Math.hypot(e.elbow.x - e.hand.x, e.elbow.y - e.hand.y); if (e !== null && long > 1) goals.set(id, { x: (LOOSE * k * how * (e.elbow.x - e.hand.x)) / long, y: (LOOSE * k * how * (e.elbow.y - e.hand.y)) / long }); }
    for (const id of new Set([...this.raised.keys(), ...goals.keys()])) {
      const goal = goals.get(id) ?? { x: 0, y: 0 }, was = this.raised.get(id) ?? { x: 0, y: 0 }, q = 1 - Math.exp(-dt * 48), now = { x: was.x + (goal.x - was.x) * q, y: was.y + (goal.y - was.y) * q };
      if (Math.abs(now.x) + Math.abs(now.y) < 0.4 && goal.x === 0 && goal.y === 0) this.raised.delete(id); else this.raised.set(id, now);
    }
  }
  /** How loosely each hand at work holds that can still be pulled elsewhere, 0 to 1: under the pointer it comes off the plates and opens, as a free one does. Where no other hand can do anything, all of them do so by half as the pointer comes near, and one after the other for a moment while nobody does anything: one sees of the hands themselves that they can still be pulled, and not which or where to (asked for so, 2026-12-24: in three of four turns without a new hand one of these would have been worth pulling, and strangers only pressed End). */
  private loosened(v: Fight, dt: number): ReadonlyMap<string, number> {
    const out = new Map<string, number>(); if (!this.trial || this.busy) { this.still_ = 0; return out; }
    const led = this.finger && this.grab !== null && !this.grab.moved && /* on the ship it opens none: that comes along in the fist */ this.grab.id === this.grab.hand ? this.grab.hand : null, on = led ?? (this.grab === null ? this.hot : null), at = on === null ? undefined : handOf(v, on);
    if (at !== undefined && (this.works(v, at) || this.goesFree(at.id, false)) && this.goesUp(at.id)) out.set(at.id, 1);
    const all = this.grab === null ? this.pullable(v) : []; this.still_ = all.length === 0 ? 0 : this.still_ + dt; if (all.length === 0) return out;
    const near = all.some((a) => (this.fromHand(a, this.mouse)?.hand ?? Infinity) < NEAR_HANDS * this.z), t = this.still_ % (STIRS.every + STIRS.apart * all.length);
    for (const [i, a] of all.entries()) if (!out.has(a.id)) { const wave = Math.sin(Math.PI * Math.max(0, Math.min(1, (t - STIRS.first - i * STIRS.apart) / STIRS.lasts))); out.set(a.id, Math.max(near ? 0.55 : 0, near ? 0 : 0.8 * wave)); }
    return out;
  }
  /** Until the first hand holds a ship her hands are what moves: one after the other, from her tail to her head, comes up towards the ships and opens, and hangs down again (2026-12-26). While one of them is pointed at or is up they are still. */
  private calls_(row: readonly Hand[], one: boolean): readonly (readonly [id: string, how: number])[] {
    if (this.busy || this.o.calm || one || this.grab !== null || !this.came || this.fleet !== null || !firstHand()) { this.calledAt = null; return []; }
    const t = (this.now - (this.calledAt ??= this.now)) % (CALLS.every + CALLS.apart * row.length);
    return row.flatMap((a, i) => { const how = Math.sin(Math.PI * Math.max(0, Math.min(1, (t - CALLS.first - i * CALLS.apart) / CALLS.lasts))); return how > 0 ? [[a.id, how] as const] : []; });
  }
  private calledAt: number | null = null;
  /** For how long there has been nothing left to do but to pull a hand that holds, in seconds. */
  private still_ = 0;
  /** From left to right the hands at work that can go elsewhere, where none that is free can do anything: else none. */
  private pullable(v: Fight): readonly Hand[] {
    if (this.o.rules.over(v) !== null || v.arms.some((a) => a.on === null && this.goesUp(a.id))) return [];
    return v.arms.filter((a) => !a.acted && this.works(v, a) && this.legalFor(a.id).some((m) => m.verb !== "drop")).toSorted((a, b) => this.p(a.id).x - this.p(b.id).x);
  }
  /** How loosely a hand at work holds just now, 0 to 1. */
  private slack(a: Hand): number { const up = a.on === null ? undefined : this.raised.get(a.id); return up === undefined ? 0 : Math.min(1, Math.hypot(up.x, up.y) / (LOOSE * this.k)); }
  /** How far the others give way to the one that is pointed at: on trial so far that neither it nor its name lies over a name, a number or a hand of theirs (asked for so, 2026-12-23). */
  private aside(v: Fight, it: Hand, row: readonly Hand[]): number {
    const { t, k, z } = this; if (!this.trial) return 16 * k;
    t.save(); const wide = (a: Hand): number => { const { name } = this.label(a); t.font = font(name.px); return Math.max(0, ...name.lines.map((q) => t.measureText(q).width)); }, mine = wide(it), theirs = Math.max(0, ...row.filter((a) => a !== it && this.isNamed(a)).map(wide)); t.restore();
    return Math.max((this.tool(it) === null ? 22 : 34) * k, (mine + theirs) / 2 + 12 * z - this.pitch(this.seats.among).step);
  }
  /** How far a hand comes up when it is pointed at, on the phone out from under the finger. One that can do nothing hardly does; nor one that lies on her back, for its name stands over it. */
  private rises(a: Hand): number { return (benched(a) ? 14 : this.phone ? 58 : this.trial ? HEAVES : 46) * this.k; }
  /** How far up it is, 0 to 1. */
  private risen(a: Hand): number { return a.on !== null ? 0 : Math.max(0, Math.min(1, -(this.raised.get(a.id)?.y ?? 0) / this.rises(a))); }
  private readonly raised = new Map<string, Spot>(); /** How far each of her free hands has opened because it is over, 0 to 1. */ private readonly widens = new Map<string, number>();
  private readonly place = (id: string): Spot => this.pos.get(id) ?? this.home.get(id) ?? (id === "d" || id === "o" ? this.pile(id === "d") : id === "blood" ? { x: this.phone ? 30 : 66 * this.z, y: this.h - (this.phone ? 78 : 130 * this.z) } : id === "city" ? this.window : id[0] === "q" ? this.o.her.place(`person:${id.slice(1)}`) : null) ?? { x: -999, y: -999 };
  private readonly strikes = new Strikes(); /** The ships that are out of their places, and how far. */ private astray: ReadonlyMap<string, Away> = new Map();
  /** What a ship strikes with. Whoever has nothing of its own, and strikes for another, does it with itself. */
  private weapon(f: Foe): Weapon { return weaponOf(f.kind) ?? "ram"; }
  /** The metal of a missile that has left its ship: that of whoever here has any. */
  private iron(): Metal { const all = this.view?.foes ?? []; return metalOf((all.find((f) => weaponOf(f.kind) === "missile") ?? all[0])?.kind ?? "picket"); }
  /** From the middle of a ship to where its weapon is made fast, as it hangs in its place. */
  private bow(f: Foe): Spot {
    const had = this.strikes.bow(f.id), r = this.radius(f.id), gun = f.kind === "station" || f.kind === "everythingInItsPlace" ? null : (this.hulls?.gun(f.id) ?? null), a = this.astray.get(f.id), q = this.place(f.id); if (had !== null) return had;
    if (gun === null) return f.kind === "station" ? { x: -1, y: r * 0.45 } : { x: -0.62 * r, y: 0.62 * r };
    const x = gun.x - q.x - (a?.x ?? 0), y = gun.y - q.y - (a?.y ?? 0), c = Math.cos(-(a?.lean ?? 0)), n = Math.sin(-(a?.lean ?? 0)); // A tool is made fast behind the tip of the bow: at the very end of a needle it looked balanced there.
    const on = BLOWS[this.weapon(f)].by === undefined && (this.hulls?.way?.(f.kind) ?? null) === null ? 0.84 : 1; return { x: on * (c * x - n * y), y: on * (n * x + c * y) };
  }
  /** `to`: what it strikes. The great ones, the shutters and what clings to a hand stay where they are, and whoever strikes the very hand that has it. */
  private strikesAt(f: Foe, to: Spot, self = false, held = false): Aim { return { id: f.id, weapon: this.weapon(f), to, bow: this.bow(f), size: Math.max(0.8, Math.min(1.35, this.radius(f.id) / (92 * this.z))), fixed: held || HEAVY.has(f.kind), self, way: this.wayOf(f) ?? undefined }; }
  /** Where the number of a hand on a ship stands: on its own wrist, as that was drawn last (asked for so, 2026-12-23), or further down its arm, or in its palm. */
  private placesOf(a: Hand): readonly Spot[] {
    const p = this.p(a.id), at = this.arms.heel?.(a.id) ?? p;
    // With a container or a wreck it is never as low as her hull: the wrist of a large one is before an empty cubicle, and its 7 was read as that of the cubicle (2026-12-26). It goes up beside the hand, and on to it only where something is read there already.
    if (thingOf(this.asSeen, handOf(this.asSeen, a.id)?.on ?? a.on) !== undefined) { const edge = [at.x, this.rib(2).x].flatMap((x) => herBack.at(x) ?? [])[0] ?? Infinity, low = edge - 0.45 * this.figure(this.palm(a.id)), on = [0, 0.12, 0.24, 0.36, 0.48, 0.6, 0.72, 0.86, 1].map((q) => ({ x: at.x + q * (p.x - at.x), y: at.y + q * (p.y - at.y) })), first = on.find((q) => q.y <= low), wrist = this.arms.along?.(a.id, 0) ?? p, out = 1.1 * this.palm(a.id) + 0.3 * this.figure(this.palm(a.id)), /* on the side that its arm does not come from */ to = this.seatX(a.id) <= p.x ? 1 : -1; /* always as many of them, for each is known by its number */ return at.y <= low || first === undefined ? on : [{ x: wrist.x + to * out, y: low }, { x: wrist.x - to * out, y: low }, ...on.slice(2).map((q) => (q.y <= low ? q : first))]; }
    // On the hand before its arm: four hands on a ship that hung low had none at all, for all the places on their arms were before her bays (2026-12-26).
    return [at, ...[0.25, 0.5, 0.75].map((q) => ({ x: at.x + q * (p.x - at.x), y: at.y + q * (p.y - at.y) })), /* and on its arm not before her bays: a container brought to it there did not go to the ship */ ...[20, 34, 48, 62].map((q) => { const on = this.arms.along?.(a.id, q * this.z) ?? p; return on.y < this.bayAt(0).y - this.bayAt(0).high / 2 ? on : p; }), p];
  }
  /** The arm of a hand, as it was drawn last, from its fingers down. */
  private armOf(a: Hand): readonly Spot[] { return [this.p(a.id), ...[0, 24, 48, 72, 96, 120, 150].flatMap((q) => this.arms.along?.(a.id, q * this.z) ?? [])]; }
  /** What the number of a hand that holds something keeps off: those of the ships and of their blows, the names, the hands that rest, and the number of what drifts or is held: on a phone the 7 of one with a wreck lay under the 10 of a blow (reported 2026-12-24). An arm that passes another ship on its way does not put its number on that ship's. */
  private besideHands(): Mark[] {
    const { foes, arms, things } = this.asSeen;
    return [...foes.flatMap((f) => (this.felled.has(f.id) ? [] : this.numbers(f, true))), /* what stands on their rings, as it was drawn last */ ...this.iconsWere.flatMap((q) => (foes.some((f) => f.id === q.id) ? this.boards(q) : [])), ...this.callMarks(), ...arms.flatMap((q) => (q.on === null && !this.drags(q.id) ? [{ ...this.p(q.id), r: 14 * this.z }] : [])), ...things.flatMap((q) => (this.drags(q.id) ? [] : [...(this.tallies.get(q.id) ?? []), /* and all of what stands before a bay: on a phone it could not be seen under the grips of the hands on the ship over it (2026-12-26) */ ...(q.home === null && q.rib !== null ? [{ ...this.p(q.id), r: 0.42 * this.crate(q.id) }] : [])]))];
  }
  private readonly numbersOn = new Wrists();
  /** The ship that is asked about: the pointer, or what is in the air, stays on it or on a hand there. */
  private about_: { readonly on: string | null; readonly since: number } = { on: null, since: 0 };
  /** The hands whose own number is not written, and how much of each number is seen: it goes and comes in a moment. */
  private untold: ReadonlySet<string> = new Set(); private readonly fades = new Map<string, number>();
  private seenOf(a: Hand): number { const to = this.untold.has(a.id) && !this.drags(a.id) ? 0 : 1, was = this.fades.get(a.id) ?? to, step = this.passed / FADES, is = this.o.calm ? to : Math.max(was - step, Math.min(was + step, to)); this.fades.set(a.id, is); return is; }
  /** The fight as its hands are seen: one that waits is at the ship it takes hold of next turn (`laid.ts`). */
  private get asSeen(): Fight { return this.sees(this.view as Fight); }
  private sees(v: Fight): Fight { return this.trial ? laidOf(v) : v; }
  /** Whether this hand is seen where it takes hold next turn. */
  private waitsAt(v: Fight, a: Hand): boolean { return this.trial && holdsNext(v, a); }
  /** Where its number can be pressed: nowhere while it is not written, as in a crowd. On the palm of the next hand a number that nobody saw took the finger, and that hand could not be had (a player on a phone, 2026-12-28). */
  private toldAt(a: Hand): Spot | null { const at = this.onWrist(a); return this.untold.has(a.id) ? null : at; }
  private onWrist(a: Hand): Spot | null {
    const v = this.asSeen; if (!this.trial) return null; const on = handOf(v, a.id)?.on ?? a.on; if (on === null || isWound(on)) return this.drags(a.id) ? null : (this.arms.heel?.(a.id) ?? null);
    if (this.wrists.at !== this.now) {
      const of = new Map<string, Spot>(), untold = new Set<string>(), held = v.arms.filter((q) => q.on !== null && !isWound(q.on) && !this.drags(q.id)), put: Mark[] = [];
      // And off a blow that is told at that bay, sign and number: in tow by her tail the 5 of a hand lay on the 7 of the blow, and they read as one (asked for so, 2026-12-24).
      const told = [...this.columns].flatMap(([id, { px }]) => { const q = this.incoming.get(id); if (q === undefined) return []; /* and off its words: "30 after next" stood under the 8 of a lance (a player, 2026-12-28) */ const [, foe, i] = /^x(.+)\.(\d+)$/.exec(id) ?? [], waits = foeOf(v, foe)?.acts[Number(i)]?.in ?? 0, words = waits > 0 ? waitWide(this.t, waits, px) / px : 0; return [-MARKED - 0.3, -0.5 * MARKED, 0, 0.4, ...Array.from({ length: Math.ceil(words / 0.6) }, (_, k) => 0.8 + 0.6 * k)].map((x) => ({ x: q.x + x * px, y: q.y, r: 0.6 * px })); });
      const { power } = this.o.rules, one = this.figure(1), ons = new Set(held.map((q) => q.on as string)); this.numbersOn.forgets(ons);
      for (const on of ons) {
        const hands = held.filter((q) => q.on === on).toSorted((p, q) => Number(q.id === this.hot) - Number(p.id === this.hot)), asked = this.about_.on === on && this.now - this.about_.since > ASKS;
        const all = hands.map((q): Asks => { const px = this.figure(this.palm(q.id)); return { id: q.id, wide: 0.28 * px * `${power(v, q)}`.length + 1, high: 0.4 * px, places: this.placesOf(q), arm: this.armOf(q) }; }), who = `${v.turn} ${hands.map((q) => `${q.id}:${power(v, q)}`).toSorted().join(" ")}`;
        const ship = foeOf(v, on), nth = this.numbersOn.told({ on, who, all, ship: ship !== undefined, there: hands.every((q) => this.come(q.id) >= 1 && this.arms.along?.(q.id, 0) !== null), asked, busy: this.grab !== null }, { read: [...this.besideHands(), ...told, ...put], gap: 0.3 * one, clear: 0.15 * one }, this.now);
        for (const q of all) {
          /* the only one, and the one that is pointed at, are written whatever lies there */ if (!nth.has(q.id) && all.length > 1 && !(asked && q.id === this.hot)) untold.add(q.id);
          const p = this.numbersOn.spot(q, nth.get(q.id), this.now, this.o.calm); of.set(q.id, p); if (!untold.has(q.id)) put.push({ ...p, r: Math.max(q.wide, q.high) });
        }
      }
      this.wrists = { at: this.now, of }; this.untold = untold;
    }
    return this.wrists.of.get(a.id) ?? null;
  }
  /** Where the sign of a hand that was made better stands: across its wrist from its number. Where that is on another number, which would read as one that is gained, or on the ring round a ship, which is as bright, it stands further down its arm (asked for so, 2026-12-24). */
  private crosses(a: Hand, many: number, read: readonly Mark[]): Spot | null {
    if (!this.trial) return null; const z = this.z, v = this.view as Fight, half = (9 + 7 * (many - 1)) * z, all = [0, 12, 24, 36, 48, 60].flatMap((far) => this.arms.plus?.(a.id, far * z) ?? []);
    const rings = v.foes.flatMap((f) => (this.felled.has(f.id) || this.onlyShip(f, false) ? [] : [{ ...this.p(f.id), r: this.radius(f.id) + 15 * z }])), free = (q: Spot): boolean => read.every((n) => Math.hypot(n.x - q.x, n.y - q.y) > n.r + half) && rings.every((n) => Math.abs(Math.hypot(n.x - q.x, n.y - q.y) - n.r) > half + 5 * z);
    return all.find(free) ?? all[0] ?? null;
  }
  private wrists: { readonly at: number; readonly of: ReadonlyMap<string, Spot> } = { at: NaN, of: new Map() };
  /** The wrist of a hand of hers, on the side of it where her body is. */
  private wrist(hand: string): Spot { const p = this.p(hand), x = (this.roots.get(hand) ?? p.x) - p.x, y = this.middle.y - p.y, far = (1.7 * this.palm(hand)) / Math.max(1, Math.hypot(x, y)); return { x: p.x + x * far, y: p.y + y * far }; }
  /** A ship that goes for a hand of hers. */
  private cutsAt(f: Foe, hand: string): Aim { const a = handOf(this.view as Fight, hand); return { ...this.strikesAt(f, this.wrist(hand), false, a !== undefined && holds(a, f.id)), hand }; }
  private readonly hauls = new Hauls();
  private readonly gulps = new Swallows();
  private readonly downs = new Runs();
  /** Whether a ship of this kind is painted striking and taking, so that nothing of that is drawn over it. */
  private painted(kind: string): boolean { return (this.hulls?.way?.(kind) ?? null) !== null; }
  /** A ship with what it takes things with; `what`: a thing or a hand of hers. */
  private taker(f: Foe, what: string | null): Taker | null {
    const tool = takesOf(f.kind), v = this.view as Fight, q = what === null ? f.has?.at(-1) : thingOf(v, what), a = handOf(v, what), had = f.memo?.["card"]; if (tool === null) return null;
    // A hand that is with them is the picture of its card, as it was round its wrist.
    const slot = a !== undefined ? this.o.rules.slot(a) : typeof had === "string" && had !== "" ? this.o.rules.slot({ card: had, way: f.memo?.["way"] || null } as unknown as Hand) : null;
    return { id: f.id, tool, what, painted: this.painted(f.kind), keeps: TOOLS[tool].keeps === true || NO_HOLD.includes(f.kind), gripped: handsOn(v, f.id).length > 0, bow: this.bow(f), size: Math.max(0.8, Math.min(1.2, this.radius(f.id) / (92 * this.z))), belly: f.acts.some((b) => b.t === "shot"), load: q !== undefined ? (g, stowed) => { g.scale(1 - 0.4 * stowed, 1 - 0.4 * stowed); this.pictured(g, q); } : slot !== null ? (g, stowed) => { g.globalAlpha *= stowed; this.disc(g, slot, 24 * this.z); } : null };
  }
  /** Those that have their tool out at the bow: whoever takes something this turn, whoever still has it hanging there, and the net, which is for whatever we throw. */
  private takers(v: Fight): readonly Taker[] {
    return v.foes.flatMap((f): Taker[] => {
      // Caught, it has what it keeps until it breaks, and nothing else.
      const tool = takesOf(f.kind); if (tool === null || this.felled.has(f.id) || (this.o.rules.caught(v, f) && f.has?.some((x) => x.memo?.["gift"] === 1) !== true)) return []; const takes = f.acts.some((a) => ["seize", "lift", "press"].includes(a.t)), keep = (f.has?.length ?? 0) > 0 || (f.memo?.["card"] ?? "") !== "";
      const by = this.taker(f, null); return by !== null && (takes || TOOLS[tool].always === true || (by.keeps && keep)) ? [by] : [];
    });
  }
  /** The picture of a hand's card in a ring. */
  private disc(g: CanvasRenderingContext2D, slot: string, r: number, rim = "rgba(235,228,216,.75)"): void { const im = picture(slot); if (im === null) return; const [x, y, zoom] = NEARER[slot.split(/[/-]/)[1] ?? ""] ?? [0.5, 0.5, 1], k = (r * 2.3 * zoom) / Math.max(im.naturalWidth, im.naturalHeight), w = im.naturalWidth * k, h = im.naturalHeight * k; g.save(); g.beginPath(); g.arc(0, 0, r, 0, 7); g.fillStyle = "#0d1719"; g.fill(); g.save(); g.clip(); g.drawImage(im, -x * w, -y * h, w, h); g.restore(); g.lineWidth = 2.2 * this.z; g.strokeStyle = rim; g.stroke(); g.restore(); }
  /** A thing of ours as it is where no light falls on it and nothing is said of it. */
  private pictured(g: CanvasRenderingContext2D, q: Thing): void {
    const z = this.z, im = q.kind === "wreck" && this.hulls !== null ? piece(q.of ?? "picket", q.id) : null;
    if (q.kind === "crate") box(g, this.paint(q.id), q.home !== null ? 50 * this.k : this.crate(q.id), q.home !== null ? undefined : this.deep(q.id)); else if (q.kind === "shell") this.shell(g, 96 * z, false, q); else if (q.kind === "plate") plate(g, 50 * z); else if (im !== null) g.drawImage(im, -66 * z, -54 * z, 132 * z, 108 * z); else wreck(g, q.of ?? "pike", 54 * z);
  }
  /** What a painted ship has of ours to be seen on it. */
  private carries(f: Foe): NonNullable<Hull["load"]> | null { const q = has(f, this.view as Fight); return q === undefined || (this.nested.get(q.id)?.way ?? 1) < 1 || !this.painted(f.kind) ? null : { wreck: q.kind === "wreck" ? (q.of ?? null) : null, lies: this.nested.has(q.id) || q.id === `${f.id}.job`, draw: (g) => { this.pictured(g, q); } }; }
  /** Of the playing turn: a ship takes that thing, or that hand, in `lead` seconds; `thrown`: it comes by itself. Whether that is seen. */
  takes(id: string, what: string, lead: number, thrown = false): boolean {
    const f = this.view === null ? undefined : foeOf(this.view, id), by = f === undefined ? null : this.taker(f, what); if (by === null) return false; if (thrown && by.painted) return true; const at = this.p(what), to = what[0] === "a" ? this.wrist(what) : at;
    this.hauls.add(by, to, { x: to.x - at.x, y: to.y - at.y }, this.now, lead, this.o.calm); return true;
  }
  /** Whoever strikes this turn or the next, with where to: they hold their weapons ready, for all to see. */
  private armed(v: Fight): readonly Aim[] {
    return v.foes.flatMap((f): Aim[] => {
      if (f.kind === "everythingInItsPlace" || f.kind === HANGS || this.felled.has(f.id) || this.o.rules.caught(v, f)) return []; const hand = f.acts.find((a) => (a.in ?? 0) <= 1 && a.id !== undefined && handOf(v, a.id) !== undefined && a.t !== "stick" && a.t !== "press")?.id; if (hand !== undefined) return [this.cutsAt(f, hand)]; const i = f.acts.findIndex((a) => ["shot", "lob", "blast", "load"].includes(a.t) && a.n !== undefined && (a.in ?? 0) <= 1), a = f.acts[i]; if (a === undefined) return [];
      const rib = this.aim(f, a), p = this.place(f.id); return [this.strikesAt(f, typeof rib === "number" ? this.rib(rib) : { x: p.x - 40 * this.z, y: this.rib(2).y }, a.t === "blast")];
    });
  }
  /** Where a shot of a ship goes now, with what is dragged let go of. Whatever draws a line, lights a rib or takes a drop asks this, and never the act itself: under a Reading Lamp all of them come to its rib (2026-12-22: the ring there said +27, and the lines went to three others). */
  private aim(f: Foe, a: Act): number | null | undefined { const { then } = this.outlook ?? {}, v = this.view as Fight; return this.o.rules.aims(!this.busy && then !== undefined && foeOf(then, f.id) !== undefined ? then : v, f, a); }
  /** What stands before a rib. What is carried through the air stands before none until it is over one. */
  private before(v: Fight, rib: number): string | null { const id = this.o.rules.front(v, rib); return id !== null && this.inAir && this.grab?.load === id ? null : id; }
  /** Whether what is carried is over nothing that takes it, and away from where it was taken up and from the rib it stands before. */
  private get inAir(): boolean { const at = this.grab === null || this.outlook?.key !== null || this.nevermind() ? undefined : this.column(this.carried); return at !== undefined && (at === null || at !== (thingOf(this.view as Fight, this.grab?.load) ?? foeOf(this.view as Fight, this.grab?.load))?.rib); }
  /** The ribs that are struck as this turn ends. */
  /** Where a missile hangs that comes down at this rib. Those of the Glasshouse hang under its keel and not on its panes (asked for so, 2026-12-24). */
  private aloftAt(rib: number, low: number): Spot { return { x: this.rib(rib).x + 58 * this.k, y: this.bar + (low + (!this.phone && this.view?.foes.some((f) => f.kind === "glasshouse") === true ? 74 : 0)) * this.k }; }
  private targets(v: Fight): ReadonlySet<number> { return new Set([...v.foes.flatMap((f) => f.acts.map((a) => ((a.in ?? 0) > 0 || a.n === undefined || !this.runs(f, a) ? null : this.aim(f, a)))), ...v.things.map((q) => ((q.air ?? 0) > 0 ? null : q.land))].filter((r) => typeof r === "number")); }
  /** Where a blow at this rib ends when nothing stands before it: on what it meets in her open bay, and never on the level rib between two storeys (asked for so, 2026-12-23). */
  private metAt(rib: number): Spot { const p = this.rib(rib); return this.trial && this.o.her.stacks === true ? this.dents(rib, false) : { x: p.x, y: p.y - 52 * this.k }; }
  /** How the numbers of the blows stood on her as they were drawn last. */
  private readonly columns = new Map<string, Stood>();
  /** Where a blow from there meets the container before this bay: at the side of it that is turned to the ship. On a phone, where both stand as high, its way ended in the black over the container. */
  private brink(id: string, rib: number, from: Spot, x: number): Spot {
    const y = this.frontOf(rib).y, wide = this.crate(id), dx = from.x - x, dy = from.y - y, part = Math.min(1, (0.5 * wide + 5 * this.z) / (Math.abs(dx) || 1), (0.4 * wide + 6 * this.z) / (Math.abs(dy) || 1));
    return { x: x + part * dx, y: y + part * dy };
  }
  /** Shots and shells that come down on a rib, in the order they are drawn from its left: each has its own place there. */
  private landings(v: Fight): Map<string, Spot> {
    const all: { readonly id: string; readonly rib: number; readonly from: number }[] = [];
    for (const f of v.foes) f.acts.forEach((a, i) => { const rib = this.aim(f, a); if (rib !== undefined && rib !== null && a.n !== undefined && a.t !== "lob") all.push({ id: `x${f.id}.${i}`, rib, from: this.p(f.id).x }); });
    for (const q of v.things) if (typeof q.land === "number") all.push({ id: q.id, rib: q.land, from: this.p(q.id).x });
    const out = new Map<string, Spot>();
    for (let r = 0; r < RIBS; r++) {
      const here = all.filter((a) => a.rib === r).sort((a, b) => a.from - b.from), front = this.before(v, r), { x, y } = front === null ? this.metAt(r) : { x: this.frontOf(r).x, y: this.frontOf(r).y - 44 * this.z - (foeOf(v, front) !== undefined ? 22 * this.z : 0) };
      const apart = front === null && this.o.her.place(`blows:${r}`) !== null ? 0 : 46 * this.z; here.forEach((a, i) => out.set(a.id, { x: x + (i - (here.length - 1) / 2) * apart, y }));
    }
    return out;
  }

  // ---- the pointer ----
  /** All that can be done by pulling at this. `ships`: with a part whose gift is for a hand on a ship as well, where that has its own place beside the hand. */
  private legalFor(id: string, ships = false): readonly Move[] {
    const { see } = this.shown as Shown, keyed = this.grab?.by === id && this.grab.keyed, all = taken(see, this.moves, id, keyed, this.goesFree(id, keyed)).moves, moves = this.felled.size === 0 ? all : all.filter((m) => m.to === null || !this.felled.has(m.to)), only = this.grab?.by === id ? this.grab.only : null;
    const its = only === null ? [...moves, ...(this.backFor(id)?.moves ?? []).filter((m) => itsOwn(see, id, m) && !this.felled.has(m.to ?? "") && !moves.some((q) => q.to === m.to))] : moves.filter((m) => m.verb === only); return ships ? its : this.toHands(id, its);
  }
  /** A part whose gift is for a hand has no use for a ship, or for a wound of hers, while a hand there may have it: that hand is the goal, and the ship is none (asked for so, 2026-12-24). */
  private toHands(id: string, all: readonly Move[]): readonly Move[] {
    const v = this.view as Fight, up = handOf(v, id); if (!this.trial || up === undefined || !this.o.rules.forHand(up)) return all;
    const held = new Set(all.flatMap((m) => (TAKES_HOLD.has(m.verb) ? endsOf(v, m.to) : []))); return all.filter((m) => !TAKES_HOLD.has(m.verb) || m.to === null || (foeOf(v, m.to) === undefined && !isWound(m.to)) || !held.has(m.to));
  }
  /** What the hand that is pulled at, or that alone holds this, did last and can still take back (`takeback.ts`; asked for so, 2026-12-24). */
  private backFor(id: string): Back | null {
    const { see, since } = this.shown as Shown, on = since === undefined || leads() ? [] : handOf(see, id) !== undefined ? [id] : handsOn(see, id).map((a) => a.id);
    return since === undefined || on.length !== 1 ? null : backOf(this.o.rules, see, since, on[0]!);
  }
  /** It is pressed and not pulled, or picked by its number and led nowhere yet: that takes its act back, and nobody else's (asked for so, 2026-12-24). A finger that stays on it only reads it. */
  private pressed(): Move | null {
    const g = this.grab; if (g === null && this.touched !== null) return this.now - this.touched.at > READS ? null : (this.backFor(this.touched.id)?.alone ?? null);
    return g === null || g.only !== null || (g.stuck ? this.mouse !== g.from : g.moved || (this.finger && this.now - g.since > READS)) ? null : (this.backFor(g.by)?.alone ?? null);
  }
  /** A finger is on the sign of taking back itself: a tap does it, and held there it is explained like every other sign. */
  private touched: { readonly id: string; readonly at: number } | null = null;
  /** Whether this hand holds a container, a wreck or a ship that can be taken somewhere itself, and could hold something else instead (`drag.ts`). By its key it is one with what it holds, for no key takes that up. */
  private goesFree(id: string, keyed: boolean): boolean {
    const { see } = this.shown as Shown, a = keyed ? undefined : handOf(see, id), q = thingOf(see, a?.on), f = foeOf(see, a?.on ?? null); if (a === undefined || (f !== undefined ? !this.goesAlong(f) : q === undefined || q.home !== null)) return false;
    return this.moves.some((m) => m.who === id && m.verb === "move") || (this.backFor(id)?.moves ?? []).some((m) => m.to !== null && m.to !== a.on && itsOwn(see, id, m) && TAKES_HOLD.has(m.verb));
  }
  private goesUp(id: string): boolean { return this.legalFor(id).length > 0 || this.backFor(id) !== null; }
  private take(by: string, stuck: boolean, moved: boolean, only: string | null = null, keyed = false): void { this.seizes(by, stuck, moved, only, keyed); this.o.say({ t: "touch" }); }
  private seizes(by: string, stuck: boolean, moved: boolean, only: string | null, keyed: boolean): void {
    const alone = only === null && this.goesFree(by, keyed), { id, hand, load } = taken((this.shown as Shown).see, this.moves, by, keyed, alone);
    this.grab = { by, id, hand, load, only, keyed, alone, from: this.mouse, stuck, moved, since: this.now };
    this.still = new Map((this.view as Fight).foes.flatMap((f) => (this.pos.has(f.id) ? [[f.id, { ...this.place(f.id) }] as const] : [])));
    this.kept = new Map([...this.incoming, ...this.anchors]); this.keptBy = { ...this.rib(2) };
    this.handsAt = new Map(FIELDS && this.trial ? (this.view as Fight).arms.flatMap((a) => { const p = a.on === null || a.id === hand || a.on === id ? undefined : this.home.get(a.id); return p === undefined ? [] : [[a.id, { ...p }] as const]; }) : []);
  }
  /** How far down she goes. */
  private belly(floor: readonly number[] = [0, 1, 2, 3].flatMap((i) => { const p = this.o.her.place(`cubicle:${i}`); return p === null ? [] : [p.y + (p.high ?? 0) / 2 + 26 * this.k]; })): number { return floor.length > 0 ? Math.max(...floor) : this.rib(2).y + 100 * this.k; }
  /** How each chain hangs (`chain-lay.ts`), by its hand on the ship. It stays so until its hands or what lies round it change, and goes along with that hand. */
  private readonly strings = new Map<string, { readonly key: string; readonly from: Spot; readonly laid: Laid }>();
  /** Which hand that is, and what hangs on it, each after the one it holds. */
  private chainOf(v: Fight, a: Hand): { readonly first: Hand; readonly all: readonly Hand[] } {
    let first = a; for (let i = 0; i < 60; i++) { const on = handOf(v, first.on); if (on === undefined) break; first = on; }
    const all: Hand[] = [], more = (id: string): void => { for (const q of v.arms) if (q.on === id && all.length < 80) { all.push(q); more(q.id); } }; more(first.id); return { first, all };
  }
  /** From the middle of the hand that it holds to its own. */
  private fromHolder(v: Fight, a: Hand, at: ReadonlyMap<string, Spot>): Spot {
    const { first, all } = this.chainOf(v, a), p = at.get(first.id) ?? this.p(first.id), had = this.strings.get(first.id), { z } = this, open = v.wounds.map((w) => (w.n > 0 ? 1 : 0)).join("");
    /* its arm goes from the ship as it will lie there, and not as it comes */ const g = foeOf(v, first.on) === undefined ? null : this.grip(v, first), ship = at.get(first.on ?? "") ?? { x: p.x, y: p.y - 1 }, way = g?.turn ?? Math.atan2(p.y - ship.y, p.x - ship.x);
    const key = [first.on, Math.round(way * 4), ...all.map((q) => `${q.id}>${q.on}`), "|", ...v.foes.map((f) => f.id), "|", ...v.things.map((q) => `${q.id}${q.home ?? "-"}${q.rib ?? "-"}`), "|", open, this.w, this.h, v.turn].join(" "); let it = had;
    if (it === undefined || it.key !== key || Math.hypot(p.x - it.from.x, p.y - it.from.y) > 40 * z) {
      const size = (id: string): number => this.palm(id) / (this.smaller.get(id) ?? 1);
      const links = all.map((b) => ({ id: b.id, on: b.on as string, size: size(b.id) })), start = { ...p, id: first.id, size: size(first.id), way }, air = this.airs(v, at, new Set([first.id, ...all.map((b) => b.id)]));
      it = { key, from: { ...p }, laid: hang(links, start, air, had?.laid ?? null) };
      this.strings.set(first.id, it); for (const b of all) this.smaller.set(b.id, it.laid.k);
    }
    const { laid } = it, to = laid.at.get(a.id) ?? { x: 0, y: 0 }, on = a.on === null ? undefined : laid.at.get(a.on); return { x: to.x - (on?.x ?? 0), y: to.y - (on?.y ?? 0) };
  }
  /** Hands of a long chain are smaller than the others, all of it alike. */
  private readonly smaller = new Map<string, number>();
  /** What of the sky is free for a chain: not where a ship is, a number, an open wound, what is held or drifts, another hand of hers, a sign, she herself, or what stands in the corners. */
  private airs(v: Fight, at: ReadonlyMap<string, Spot>, but: ReadonlySet<string>): Air {
    const { z, w, h } = this, marks: Mark[] = [...this.corners(v), ...this.callMarks(), ...this.named], strew = (a: Spot, b: Spot, r: number): void => { const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / r)); for (let i = 0; i <= n; i++) marks.push({ x: a.x + ((b.x - a.x) * i) / n, y: a.y + ((b.y - a.y) * i) / n, r }); };
    for (const f of v.foes) if (!this.felled.has(f.id)) { const p = at.get(f.id) ?? this.p(f.id), now = this.p(f.id), r = this.radius(f.id), b = this.bow(f); marks.push({ ...p, r: 0.8 * r }); strew({ x: p.x + b.x, y: p.y + b.y }, { x: p.x - 1.1 * b.x, y: p.y - 1.1 * b.y }, 0.4 * r); for (const m of this.numbers(f)) marks.push({ x: p.x + m.x - now.x, y: p.y + m.y - now.y, r: m.r }); }
    for (const [i, q] of v.wounds.entries()) if (q.n > 0) marks.push({ ...this.woundAt(i), r: 40 * z });
    for (const q of v.things) if (q.home === null) marks.push({ ...(at.get(q.id) ?? this.p(q.id)), r: /* a finger takes it from there, and had the hand beside it */ Math.max(0.6 * this.crate(q.id), this.finger ? 36 : 40 * z) });
    for (const q of v.arms) { const p = at.get(q.id) ?? at.get(`slot${q.id}`); if (but.has(q.id) || p === undefined) continue; marks.push({ ...p, r: 2 * this.palm(q.id) }); /* and its number, on its wrist: a hand on a hand lay on the 6 of a third one (a player, 2026-12-28) */ if (q.on !== null) { const x = (this.roots.get(q.id) ?? p.x) - p.x, y = this.middle.y - p.y, far = (2.6 * this.palm(q.id)) / Math.max(1, Math.hypot(x, y)); marks.push({ x: p.x + x * far, y: p.y + y * far, r: 1.1 * this.palm(q.id) }); } }
    const ways: Mark[] = [...this.incoming.values()].map((q) => ({ x: q.x, y: q.y, r: 24 * z })); for (const [a, b] of this.ways) { const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / (20 * z))); for (let i = 0; i <= n; i++) ways.push({ x: a.x + ((b.x - a.x) * i) / n, y: a.y + ((b.y - a.y) * i) / n, r: 6 * z }); }
    const eye = this.o.her.place("eye"); if (eye !== null) marks.push({ x: eye.x, y: eye.y, r: 1.4 * eye.r });
    const boxes = [{ x: 0, y: h - 226 * z, w: 200 * z, h: 226 * z }, { x: w - 320 * z, y: h - 180 * z, w: 320 * z, h: 180 * z }]; if (v.battle !== undefined && v.lights !== undefined) { const { x, y } = this.lightsAt(), px = (this.phone ? 54 : 50) * z; boxes.push(/* and what they lose and gain, over them */ { x: 0, y: y - 2.6 * px, w: x + 2.4 * px, h: 3.2 * px }); } for (const el of document.querySelectorAll(".hfs-says, .hfs-tag")) { const { left, top, width, height } = el.getBoundingClientRect(); if (width > 0) boxes.push({ x: left, y: top, w: width, h: height }); }
    return { w, top: this.bar, low: h, marks, ways, boxes, bays: [this.rib(4).x - 60 * z, this.rib(0).x + 60 * z], her: ((had) => (x_: number) => { const x = Math.round(x_); let it = had.get(x); if (it === undefined) { const top = herBack.at(x), low = herBack.belly(x); had.set(x, (it = top === null || low === null ? null : [top, low])); } return it; })(/* asked for at every spot where a hand of the chain could hang, and it is the same all the way down: half of what an act took with a chain was this (measured 2026-12-27) */ new Map<number, readonly [number, number] | null>()), home: (p) => { let best = this.rib(2) as Spot, least = Infinity; for (let x = this.rib(4).x - 40 * z; x < w; x += 24) for (const y of [herBack.at(x), herBack.belly(x)]) if (y !== null && Math.hypot(x - p.x, y - p.y) < least) { least = Math.hypot(x - p.x, y - p.y); best = { x, y }; } return best; } };
  }
  /** The new hand that came because one joined the chain (Grasp Reflex): it is there where the pointer has just let go, so that it can go on to the chain at once (asked for so by the owner's coordinator, 2026-12-27). In this turn, and until it holds something. */
  private handy: { readonly id: string; readonly at: Spot; readonly turn: number } | null = null; private letAt: Spot | null = null;
  private comesHandy(from: Fight, to: Fight, events: readonly Ev[]): string | null {
    const by = events.findIndex((e) => e.t === "part" && handOf(to, e.arm ?? null)?.card === "graspReflex"); return by < 0 ? null : (events.slice(by).find((e) => e.t === "draw" && handOf(from, e.arm ?? null) === undefined)?.arm ?? null);
  }
  /** Its place: as near as a finger has room to pull it over to the end of the chain, and off the hands, the wounds and the containers, where these are once the chain has its new hand. */
  private putsHandy(id: string, v: Fight): void {
    const at = this.letAt, { z, home } = this; if (at === null || !FIELDS || !this.trial) return;
    const far = this.finger ? 84 : 118 * z, taken = [...v.arms.filter((a) => a.on !== null).flatMap((a) => home.get(a.id) ?? []), ...v.wounds.flatMap((w, r) => (w.n > 0 ? [this.woundAt(r)] : [])), ...v.things.map((q) => this.p(q.id))], end = this.endOf(v, v.arms.find((a) => a.on !== null && Math.hypot((home.get(a.id)?.x ?? 0) - at.x, (home.get(a.id)?.y ?? 0) - at.y) < 80 * z)), mid = (end === undefined ? undefined : home.get(end.id)) ?? at;
    const all = [1, 1.35].flatMap((k) => Array.from({ length: 16 }, (_, i) => ({ x: mid.x + k * far * Math.cos((i * Math.PI) / 8), y: mid.y + k * far * Math.sin((i * Math.PI) / 8) }))).filter((q) => q.x > 60 * z && q.x < this.w - 60 * z && q.y > this.bar + 70 * z && q.y < this.belly() + 60 * z); if (all.length > 0) this.handy = { id, at: clearest(all, taken, 78 * z), turn: v.turn };
  }
  /** Where every other hand at work was then: each keeps its place until this one is let go of. The hands of a chain jumped about while one was brought to them, and the wrong one was met (2026-12-27). */
  private handsAt: ReadonlyMap<string, Spot> = new Map();
  /** Where each ship was as a hand was taken up: until it is let go of, none of them moves out from under it. The next hand went where a ship had just been, for that sank as it was caught (a player, 2026-12-23). */
  private still: ReadonlyMap<string, Spot> = new Map();
  /** Where the ships lie, and where they lay before they moved on: there they are still taken hold of for a while, by whoever aims at what was seen last. */
  private readonly lain = new Map<string, Spot>(); private old: readonly { readonly id: string; readonly at: Spot; readonly until: number }[] = [];
  private movesOn(v: Fight, at: ReadonlyMap<string, Spot>): void {
    const { grab, now } = this; this.old = this.old.filter((q) => q.until > now || (grab !== null && q.until > grab.since));
    for (const f of v.foes) { const p = at.get(f.id), was = this.lain.get(f.id); if (p === undefined || this.towed(f.id)) continue; if (was !== undefined && Math.hypot(p.x - was.x, p.y - was.y) < 24 * this.z) continue; if (was !== undefined) this.old = [...this.old, { id: f.id, at: was, until: now + REMEMBERED }]; this.lain.set(f.id, { ...p }); }
  }
  /** All the places where this ship is taken hold of: where it is seen, where it will be, and where it was. */
  private wheres(id: string): readonly Spot[] { const h = this.home.get(id), s = this.grab === null ? undefined : this.still.get(id); return [this.p(id), ...(h === undefined ? [] : [h]), ...(s === undefined ? [] : [s]), ...this.old.flatMap((q) => (q.id === id ? [q.at] : []))]; }
  /** Each place is asked for by several rules one after the other: it is worked out once, and anew in the next picture. */
  private once(far: (at: Spot) => number): (at: Spot) => number { let x = NaN, y = NaN, when = NaN, was = 0; return (at) => { if (at.x !== x || at.y !== y || when !== this.now) { was = far(at); ({ x, y } = at); when = this.now; } return was; }; }
  /** How far this is from a ship, at the nearest of its places; not above nought: on it. */
  private offPlates(f: Foe, at: Spot, places = this.wheres(f.id)): number { const p = this.p(f.id); return Math.min(...places.map((q) => this.offSeen(f, at.x - q.x, at.y - q.y, p))); }
  /** The same for a place so far from its middle: what is seen of it counts, from its bow to its stern. Measured to where its weapon is made fast, the nose of a long one took nothing (asked for so, 2026-12-24). */
  private offSeen(f: Foe, x: number, y: number, p: Spot): number {
    const { z } = this, box = (mid: number, wide: number, high: number): number => Math.hypot(Math.max(0, Math.abs(x - mid) - wide), Math.max(0, Math.abs(y) - high)), line = (to: Spot): number => off({ x, y }, { x: 0, y: 0 }, to);
    if (f.kind === HANGS) { const { wide, high } = this.slabs.lies(this.sky); return box(0, wide, high); }
    if (this.inGates(this.view as Fight, f)) return offStone(f, { x: p.x + x, y: p.y + y }, p, this.page);
    if (ROPES[f.kind] !== undefined) { const to = this.hook(f.id), ship = (this.view as Fight).foes.find((q) => q.kind === ROPES[f.kind]), hook = { x: to.x - p.x, y: to.y - p.y }, end = f.kind === "chain" ? { x: -hook.x, y: -hook.y } : ship === undefined ? { x: 0, y: 0 } : { x: this.p(ship.id).x - p.x, y: this.p(ship.id).y - p.y }; /* its links hang lower than that line, and a hand let go of on one of them went to the container behind it (2026-12-27) */ const link = f.kind === "chain" ? (this.hulls?.off?.(f.id, { x: p.x + x, y: p.y + y }) ?? Infinity) : Infinity; return Math.min(link, line(hook) - 14 * z, line(end) - 14 * z); }
    const seen = this.hulls?.off?.(f.id, { x: p.x + x, y: p.y + y }); return seen ?? line(this.keel(f)) - 0.32 * this.radius(f.id);
  }
  /** The ship that is seen here, the one in front where two of them lie on one another; or else the nearest within so much of it. A great one is behind the others: just beside one of them it is that one that is meant. */
  private hullAt(at: Spot, within: number, only: (f: Foe) => boolean = () => true): Foe | null {
    const room = ROOM * this.z, all = (this.view as Fight).foes.flatMap((f, i) => {
      if (this.felled.has(f.id) || this.towed(f.id) || !only(f)) return [];
      const on = this.offPlates(f, at, [this.p(f.id)]) <= 0, far = on ? 0 : 1 + Math.max(0, this.offPlates(f, at)), /* what is no ship is only taken hold of where it is seen */ most = DRAWN.has(f.kind) ? Math.min(within, room) : within;
      /* what the others stand before stays behind them, also when the pointer came over it to them: on a phone no hand came past the wall of the last ship to one of its shutters (found 2026-12-25) */ const back = f.kind === HAS_GATES || this.hulls?.great?.(f.kind) === true;
      return on || far < most ? [{ f, far: far + (this.great(f) ? room : 0), front: f.id === this.onto && !back ? Infinity : /* a rope ends in the middle of its ship: there it is the ship */ ROPES[f.kind] !== undefined ? -1 : back ? -0.5 : i }] : [];
    });
    return all.toSorted((a, b) => a.far - b.far || b.front - a.front)[0]?.f ?? null;
  }
  /** Which of several acts is meant in the middle of a place, the lowest first. A hand picked by its key can throw the ship it holds as well: that has its place beside the ship, for whoever picks a hand means the hand. */
  private rank(m: Move): number { return m.verb === "throw" && this.grab?.keyed === true && foeOf(this.view as Fight, m.who) !== undefined ? FIRST.length : FIRST.indexOf(m.verb); }
  /** What the hand that is up does with this ship when it is brought to its middle. */
  private takesHold(f: Foe): Move | undefined {
    if (this.grab === null) return undefined; const all = this.legalFor(this.grab.by), own = all.filter((m) => m.to === f.id && !this.flung(m)).sort((a, b) => this.rank(a) - this.rank(b))[0], v = this.view as Fight, up = handOf(v, this.grab.by);
    return own ?? (this.trial && up !== undefined && this.o.rules.forHand(up) ? this.toNearest(f.id, all) : undefined);
  }
  /** Of the hands on this ship or this wound that may have what is up it is the nearest, by its fingers or by its wrist (asked for so, 2026-12-24). */
  private toNearest(on: string, all: readonly Move[]): Move | undefined {
    const v = this.view as Fight, far = (m: Move): number => { const a = handOf(v, m.to) as Hand; return Math.min(...[this.p(a.id), this.onWrist(a)].flatMap((p) => (p === null ? [] : [Math.hypot(p.x - this.mouse.x, p.y - this.mouse.y)]))); };
    return all.filter((m) => TAKES_HOLD.has(m.verb) && endsOf(v, m.to).includes(on)).toSorted((a, b) => far(a) - far(b))[0];
  }
  /** Over a wound that hands hold, a part whose gift is for a hand goes to the nearest of them (asked for so, 2026-12-24). */
  private woundsHand(all: readonly Move[]): Move | undefined {
    const up = handOf(this.view as Fight, this.grab?.by); if (!this.trial || up === undefined || !this.o.rules.forHand(up)) return undefined;
    const far = (r: number): number => { const p = this.p(`w${r}`); return Math.hypot(p.x - this.mouse.x, p.y - this.mouse.y); }; let near: Move | undefined, least = WOUND * this.z;
    for (let r = 0; r < RIBS; r++) { const d = far(r), m = d < least ? this.toNearest(`w${r}`, all) : undefined; if (m !== undefined) { near = m; least = d; } } return near;
  }
  /** What lies under the hand that is up. Among the hands that hold a ship it is the ship, if that can take it, and one of those hands only on its very number: with six of them there was hardly a place left on the hull. */
  private brought(): string | null {
    const met = this.beneath(), a = met === null ? undefined : handOf(this.view as Fight, met), f = a === undefined || !this.trial ? undefined : this.grasped(a.on); if (a === undefined || f === undefined || this.takesHold(f) === undefined) return met;
    const p = this.onWrist(a) ?? this.p(a.id); return Math.hypot(p.x - this.mouse.x, p.y - this.mouse.y) < ON_NUMBER * this.z ? met : f.id;
  }
  /** Let go of anywhere near a ship, a hand reaches the last bit by herself. Not as low as her hands lie: there it is put down again. */
  private reached(): Move | undefined {
    const { grab, mouse } = this; if (grab === null || grab.hand === null || grab.id !== grab.hand || !grab.moved || mouse.y > (this.o.her.under(mouse.x)?.y ?? this.home.get(`slot${grab.hand}`)?.y ?? Infinity) - 60 * this.k) return undefined;
    const own = handOf(this.view as Fight, grab.hand)?.on ?? null, /* on a ship that cannot be held it is that one that is meant, and it says why not */ on = this.hullAt(mouse, 0); if (on !== null && on.id !== own && this.takesHold(on) === undefined) return undefined;
    const f = this.hullAt(mouse, REACHES * this.k, (q) => q.id === own || this.takesHold(q) !== undefined); return f === null || f.id === own ? undefined : this.takesHold(f);
  }
  /** Where each mark stood when the drag began: until it is over only what they say changes, and never their place (asked for so by the lead, 2026-12-22). */
  private kept: ReadonlyMap<string, Spot> = new Map();
  /** Where her middle rib was then: she may still be coming into the picture. */
  private keptBy: Spot = { x: 0, y: 0 };
  /** The blows whose number stands under a ship and not at a rib of hers. */
  private readonly afar = new Set<string>();
  /** Where the marks of each wound were put last: "grown2". */
  private readonly anchors = new Map<string, Spot>();
  private put(id: string, at: () => Spot): Spot { const p = this.stays(id) ?? at(); this.anchors.set(id, p); return p; }
  private stays(id: string): Spot | undefined { const p = this.grab === null ? undefined : this.kept.get(id), at = this.rib(2); return p === undefined || this.afar.has(id) ? p : { x: p.x + at.x - this.keptBy.x, y: p.y + at.y - this.keptBy.y }; }
  /** Where a hand goes that lets go: to its own place under her, and one that rests on her back to where it will lie, when it comes from a ship. From before a rib it would lie among the ribs there (asked for so, 2026-12-23). */
  private seat(id: string): Spot | undefined { const p = this.home.get(`slot${id}`), v = this.view as Fight, back = p === undefined || !this.trial || foeOf(v, handOf(v, id)?.on) === undefined ? null : this.o.her.under(p.x); return p === undefined || back === null ? p : { x: p.x, y: Math.max(p.y, back.y) }; }
  /** The blows that the hand which is up can take: the numbers of two that land at one bay are not one number then, or only the first of them could be had (found 2026-12-25). */
  private takeable(): ReadonlySet<string> { return new Set(this.grab === null ? [] : this.legalFor(this.grab.by).flatMap((m) => (m.to?.[0] === "x" ? [m.to] : []))); }
  /** The people aboard whom the hand that is up can hold. */
  private aboard(): readonly string[] { return [...new Set(this.grab === null ? [] : this.legalFor(this.grab.by).flatMap((m) => (m.to?.[0] === "q" ? [m.to.slice(1)] : [])))]; }
  /** Nobody is seen on her: only while such a hand is up their faces stand on her side, side by side, and it is brought to one of them. The Cradle could hold nobody (found 2026-12-25). */
  private faceAt(who: string): Mark | null {
    /* between two walls, off the numbers of her wounds, the last of them before her eye; two in one gap where there are more than five */
    const all = this.aboard(), i = all.indexOf(who), many = all.length > RIBS ? 2 : 1, wide = Math.abs(this.rib(1).x - this.rib(0).x), k = many * RIBS - all.length + i;
    const from = Math.min(this.rib(0).x, this.rib(RIBS - 1).x); return i < 0 ? null : { x: from + (wide * (k + 0.5)) / many, y: this.rib(2).y, r: Math.min(this.phone ? 22 : 40 * this.z, (0.46 * wide) / many) };
  }
  /** Where what is held has to be brought for this. Two things that can be done to the same foe have a side of it each. */
  spot(m: Move): Mark | null { const area = m.verb === "stow" || this.ground === null ? undefined : this.areas.find((a) => a.field.move?.key === m.key); return area === undefined ? this.goal(m) : { ...area.word, r: area.room }; }
  /** The same by the thing itself, as the way before the fields has it. */
  private goal(m: Move): Mark | null {
    const { verb, to } = m, z = this.z, v = this.view as Fight;
    // A hand lets go at its own place under her.
    if (to === null) { const p = this.seat(m.who); return p === undefined ? null : { x: p.x, y: p.y, r: 96 * z }; }
    // The nearest free cubicle takes it from as far as a container is wide, for a cubicle is small (asked for so, 2026-12-23).
    if (verb === "stow") { const p = this.o.her.place(`cubicle:${to.slice(1)}`); return p === null ? null : { x: p.x, y: p.y, r: 1.15 * (p.wide ?? 50 * this.k) }; }
    if (verb === "put") return { ...this.frontOf(+to.slice(1)), r: 104 * this.k };
    if (to.startsWith("place")) { const p = this.home.get(to); return p === undefined ? null : { x: p.x, y: p.y, r: 60 * z }; }
    if (/^r\d$/.test(to)) return { ...this.rib(+to.slice(1)), r: 74 * z };
    if (to[0] === "x") { const p = this.incoming.get(to); return p === undefined ? null : { ...p, r: 36 * z }; }
    if (to[0] === "q") return this.faceAt(to.slice(1));
    if (to === "d" || to === "o" || (to[0] === "a" && handOf(v, to) === undefined)) { const p = this.pile(to === "d"); return { x: p.x, y: p.y, r: 60 * z }; }
    // A container on her back lies where the one in this hand can be put: only on the box itself is it the box that is meant.
    const box = verb === "move" ? (thingOf(v, to)?.home ?? null) : null, covers = box !== null && this.legalFor(this.grab?.by ?? m.who).some((q) => q.verb === "put" && q.to === `r${box}`);
    const up = handOf(v, this.grab?.by ?? m.who), its = handOf(v, to), gives = up !== undefined && (this.o.rules.forHand(up) || (its !== undefined && this.o.rules.orders(v, up, its)));
    const mate = verb === "move" && !gives ? this.mates(up, to) : undefined, low = mate === undefined ? undefined : this.belowRing(mate); if (low !== undefined) return { ...low, r: 40 * z };
    const ship = its === undefined || !this.trial ? undefined : this.grasped(its.on), small = its !== undefined && ship !== undefined && this.takesHold(ship) !== undefined, at = this.p(to), wrist = small ? (this.onWrist(its) ?? at) : at, p = small && gives ? { x: (at.x + wrist.x) / 2, y: (at.y + wrist.y) / 2 } : wrist, r = covers ? 40 * z : isWound(to) ? WOUND * z : small ? (gives ? 44 * z + Math.hypot(at.x - wrist.x, at.y - wrist.y) / 2 : ON_NUMBER * z) : handOf(v, to) !== undefined ? 48 * z : this.radius(to) + 26 * z, twin = this.legalFor(this.grab?.by ?? m.who).filter((q) => q.to === to);
    // The middle of a ship always means to hold it, and the middle of a hand to take over what that one holds; whatever else can be done has a place of its own beside it (asked for so by the lead, 2026-12-22).
    // Of a hand whose gift is for a hand it is the middle that holds: put on that hand, as its sentence says, it took over what was in it (asked for so, 2026-12-23).
    const order = (q: Move): number => (gives && q.verb === "pass" ? FIRST.length : this.rank(q));
    const i = twin.sort((a, b) => order(a) - order(b)).findIndex((q) => q.key === m.key);
    if (!this.flung(m) && (i <= 0 || twin.every((q) => q.verb === verb))) return { ...p, r };
    /* A hand on a ship is taken over from on its number, and itself taken hold of a little lower, on its arm. */ if (small) return { x: p.x, y: p.y + 2 * i * r, r };
    const own = 42 * z, far = r + own * 0.7, others = [...v.foes, ...v.things.filter((q) => q.home === null), ...v.arms].flatMap((q) => (q.id === to || q.id === this.grab?.hand || q.id === this.grab?.id ? [] : [this.p(q.id)]));
    const sides = [1, -1].map((side) => ({ x: p.x + side * (far + Math.floor(Math.max(0, i - 1) / 2) * 2 * own), y: p.y })).filter((q) => q.x > own && q.x < this.w - own);
    return { ...(i > 1 && sides.length > 1 ? sides[(i - 1) % 2] as Spot : clearest(sides.length > 0 ? sides : /* at the edge there is room on neither side */ [{ x: Math.max(own, Math.min(this.w - own, p.x)), y: p.y + r }], others, r + 2 * own)), r: own };
  }
  /** The hand of this name, if it is on the same ship as this one. */
  private mates(a: Hand | undefined, to: string | null): Hand | undefined { const v = this.view as Fight, b = handOf(v, to); return a !== undefined && b !== undefined && b !== a && a.on === b.on && foeOf(v, a.on) !== undefined ? b : undefined; }
  /** Its arm, just below the ring of the ship: there the one beside it takes hold of it. In the ring that one is back where it was (asked for so, 2026-12-24: brought back, it took hold of the other, and the ship came loose). */
  private belowRing(a: Hand): Spot | undefined { const z = this.z, on = a.on as string, p = this.p(on), out = this.radius(on) + 44 * z; return Array.from({ length: 24 }, (_, i) => this.arms.along?.(a.id, (30 + 12 * i) * z) ?? null).find((q): q is Spot => q !== null && Math.hypot(q.x - p.x, q.y - p.y) > out); }
  /** A hand of hers is thrown from beside a ship only, also where it cannot take hold of it: the middle then says why. Taken up to be thrown, it is thrown wherever it is let go. */
  private flung(m: Move): boolean { const v = this.view as Fight; return m.verb === "throw" && this.grab?.only !== "throw" && handOf(v, m.who) !== undefined && foeOf(v, m.to) !== undefined; }
  /** Where the middle of what is carried is: under the pointer, wherever it was taken hold of; it comes there as it is lifted. It hung as far beside as it was taken, and whoever took a long ship by its tail, or pointed at a bay with it, was a whole bay off (asked for so, 2026-12-24, and by two readers, 2026-12-27). */
  private get carried(): Spot { return this.carriedFrom(this.mouse); }
  private carriedFrom(m: Spot): Spot { const { grab } = this, by = grab?.beside; if (by === undefined) return m; const w = FIELDS ? 1 - Math.min(1, Math.hypot(m.x - grab!.from.x, m.y - grab!.from.y) / (this.finger ? 46 : 80 * this.k)) : 1; return { x: m.x - by.x * w, y: m.y - by.y * w }; }
  /** Where what is seen to be carried is: a hand that is pulled alone is at the pointer, while the ship it has stays where it is until it is brought to a bay. */
  private get carriedAt(): Spot { const { grab, pointer: mouse } = this; return grab?.alone === true && grab.id === grab.hand ? mouse : this.carriedFrom(mouse); }
  /** Where what is held is brought to: the pointer. A finger that carries something into her has it over itself, so that it hides neither that nor the cubicle: it stays at the line of her back until the finger is far enough below (asked for so, 2026-12-23). */
  private get tip(): Spot {
    const { grab, mouse: m } = this, top = herBack.at(m.x); if (!this.finger || !this.trial || top === null || grab === null || !this.legalFor(grab.by).some((q) => q.verb === "stow")) return this.carried;
    return m.y <= top ? m : { x: m.x, y: Math.max(top, m.y - LIFTS) };
  }
  /** What stood where as this was taken up, and what it can be brought to: the fields of `fields.ts`. Null: nothing is up, or it is nothing they know (somebody aboard), or the way before them is asked for (`?drag=old`). */
  private get ground(): { readonly g: Ground; readonly up: Up } | null {
    const { grab } = this, see = this.shown?.see; if (!FIELDS || grab === null || see === undefined || !this.trial || this.busy) return null;
    const had = this.grounds, moves = this.legalFor(grab.by), /* the numbers of two blows at one bay part once a hand is up that can take one of them */ blows = moves.map((m) => { const p = m.to?.[0] === "x" ? this.incoming.get(m.to) : undefined; return p === undefined ? "" : `${m.to} ${Math.round(p.x)} ${Math.round(p.y)}`; }).join(""); if (had !== null && had.since === grab.since && had.by === grab.by && had.see === see && had.w === this.w && had.h === this.h && had.many === moves.length && had.blows === blows) return this.slides(had);
    const v = this.asSeen, up = this.upAs(v, moves); if (up === null) return null;
    this.grounds = { g: this.groundOf(v, moves, handOf(v, grab.by) === undefined ? null : grab.hand), up, see, by: grab.by, since: grab.since, w: this.w, h: this.h, many: moves.length, blows, areas: null, gets: new Map(), at: this.now, looked: this.now, of: null }; return this.grounds;
  }
  /** The same with everything where it is now: what an act before had set in motion, or a row that closes up, was still on its way as this was taken up, and what lay under the pointer then was another (2026-12-27). Looked at once in a picture. */
  private slides(had: NonNullable<typeof this.grounds>): NonNullable<typeof this.grounds> {
    if (had.looked === this.now) return had; had.looked = this.now; const { g } = had, v = this.asSeen, off = (p: Spot, q: Spot): boolean => Math.hypot(p.x - q.x, p.y - q.y) > GLIDED;
    const up_ = (id: string): boolean => id === had.up.id || this.drags(id); if (!g.things.some((x) => !up_(x.id) && off(this.p(x.id), x.at)) && !g.arms.some((a) => !up_(a.id) && off(this.drawn.get(a.id)?.palm ?? this.p(a.id), a.palm))) return had;
    /* only where they are: what is up itself is put back where it was taken from, and what the board shows already of what would come of it is not so yet */ const now = this.groundOf(v, this.legalFor(had.by), handOf(v, had.by) === undefined ? null : (this.grab?.hand ?? null));
    had.g = { ...g, things: g.things.map((x) => { const q = up_(x.id) ? undefined : now.things.find((y) => y.id === x.id); return q === undefined ? x : { ...x, at: q.at, told: q.told }; }), arms: g.arms.map((a) => { const q = up_(a.id) ? undefined : now.arms.find((y) => y.id === a.id); return q === undefined ? a : { ...a, line: q.line, palm: q.palm }; }) }; had.at = this.now; return had;
  }
  /** What is brought from outside the board, as the Swarmers are out of the bar: the fields of it are there as long as it is `up`, and `at` is where it is. The answer is the field it is over. */
  guest(moves: readonly Move[] | null, at: Spot | null, own: string | null = null): Field | null {
    if (moves === null || this.view === null || !FIELDS || !this.trial) { this.visit = null; return null; }
    if (this.visit?.moves !== moves) this.visit = { moves, at, g: this.groundOf(this.asSeen, moves, null), up: { what: "swarm", id: "swarm", own, moves, orders: new Set(), home: null, pops: false, relieves: false, seat: null, over: new Set(), hauls: false, full: false }, areas: null };
    this.visit.at = at; return at === null || at.y < this.bar ? null : fieldAt(this.visit.g, this.visit.up, at);
  }
  private visit: { readonly moves: readonly Move[]; at: Spot | null; readonly g: Ground; readonly up: Up; areas: readonly Area[] | null } | null = null;
  /** Where everything lies for `moves`. `but`: the hand that is up itself. */
  private groundOf(v: Fight, moves: readonly Move[], but: string | null): Ground {
    const { z } = this, row = rowIn({ w: this.w, h: this.h }), bays = Array.from({ length: RIBS }, (_, i) => this.frontOf(i).x), [from, to] = [Math.min(...bays), Math.max(...bays)], roof = (x: number): number => this.o.her.under(Math.max(from, Math.min(to, x)))?.y ?? this.rib(2).y - 100 * this.k, least = this.phone ? 56 : 90;
    const racks = moves.flatMap((m) => { const p = m.verb === "stow" ? this.o.her.place(`cubicle:${m.to!.slice(1)}`) : null; return p === null ? [] : [{ to: m.to!, at: { x: p.x, y: p.y } }]; }), floor = [0, 1, 2, 3].flatMap((i) => { const p = this.o.her.place(`cubicle:${i}`); return p === null ? [] : [p.y + (p.high ?? 0) / 2 + 26 * this.k]; }), belly = this.belly(floor);
    return {
      w: this.w, h: this.h, skin: this.finger ? 26 : 14, least, frames: row.top, top: Math.min(row.top - 0.2 * least, Math.min(...bays.map(roof)) - least), roof, belly, round: this.phone ? 30 : 25, bays, wounds: [0, 1, 2, 3, 4].map((r) => ({ x: this.woundAt(r).x, y: this.woundAt(r).y })), pitch: Math.abs(bays[1]! - bays[0]!), free: racks,
      ships: v.foes.filter((f) => !this.felled.has(f.id)).map((f) => { const p = { ...(this.still.get(f.id) ?? this.p(f.id)) }, r = this.radius(f.id), on = Array.from({ length: 41 }, (_, i) => p.x + (i / 20 - 1) * 2.6 * r).filter((x) => [-0.8, -0.4, 0, 0.4, 0.8].some((k) => this.offPlates(f, { x, y: p.y + k * r }, [p]) <= 0)); return { id: f.id, at: p, from: on[0] ?? p.x - r, to: on.at(-1) ?? p.x + r, off: this.once((at) => this.offPlates(f, at, [p])), bay: moved(f) ? f.rib : null, depth: ROPES[f.kind] !== undefined ? 3 : f.kind === HAS_GATES ? 2 : this.great(f) || this.hulls?.great?.(f.kind) === true ? 1 : 0, bare: DRAWN.has(f.kind) && f.kind !== HAS_GATES }; }),
      arms: v.arms.filter((a) => a.id !== but).map((a) => { const p = { ...this.p(a.id) }, e = a.on === null ? null : (this.arms.ends?.(a.id) ?? null); return { id: a.id, on: a.on, palm: { ...(this.drawn.get(a.id)?.palm ?? p) }, line: e !== null ? [...(isWound(a.on ?? "") ? [{ ...e.foot }] : /* from where it comes up over her: what is behind her is not seen */ e.elbow.y < roof(e.elbow.x) && e.foot.y > roof(e.foot.x) ? [((u: number) => ({ x: e.foot.x + u * (e.elbow.x - e.foot.x), y: e.foot.y + u * (e.elbow.y - e.foot.y) }))((e.foot.y - roof(e.foot.x)) / Math.max(1, e.foot.y - e.elbow.y))] : e.foot.y <= roof(e.foot.x) ? [{ ...e.foot }] : []), { ...e.elbow }, { ...e.hand }, p] : a.on === null ? [{ x: p.x, y: belly }, p, { x: p.x, y: p.y + 40 * this.k }] : [{ x: p.x, y: roof(p.x) }, p] }; }),
      /* and what is still on its way down to a bay: a missile was none, and could hardly be caught (reported 2026-12-27) */ things: v.things.map((q) => { const p = { ...this.p(q.id) }, box = q.home === null ? null : this.o.her.place(this.liesAt(q.id) ?? ""), [wide, high] = box !== null ? [box.wide ?? 50 * this.k, box.high ?? 50 * this.k] : q.kind === "crate" ? [this.crate(q.id), this.deep(q.id)] : q.kind === "wreck" ? [78 * z, 64 * z] : isFruit(q) ? [2 * this.fruits.radius(q.id, z), 2 * this.fruits.radius(q.id, z)] : [70 * z, 98 * z]; return { id: q.id, at: /* where it is seen, also on its way into its cubicle */ box === null || Math.hypot(p.x - box.x, p.y - box.y) > GLIDED ? p : { x: box.x, y: box.y }, told: box !== null ? [] : [{ x: p.x, y: p.y, r: 24 * z }, { x: p.x + 30 * z, y: p.y, r: 16 * z }], wide, high, bay: q.rib, aboard: q.home !== null }; }),
      signs: moves.flatMap((m) => {
        const { to: on } = m; if (on === null || foeOf(v, on) !== undefined || handOf(v, on) !== undefined || isWound(on) || thingOf(v, on) !== undefined || /^[rn]\d+$/.test(on)) return [];
        const s = this.goal(m), shot = /^x(.+)\.(\d+)$/.exec(on), by = shot === null ? undefined : foeOf(v, shot[1]), act = by?.acts[Number(shot?.[2])], hit = by === undefined || act === undefined ? null : (this.aim(by, act) ?? null); return s === null ? [] : [{ to: on, at: { x: s.x, y: s.y }, r: s.r, bay: hit }];
      }),
    };
  }
  private grounds: { g: Ground; /** Since when it is this, when that was last looked at, and which ground `areas` are of. */ at: number; looked: number; of: Ground | null; readonly up: Up; readonly see: Fight; readonly by: string; readonly since: number; readonly w: number; readonly h: number; readonly many: number; readonly blows: string; areas: readonly Area[] | null; readonly gets: Map<string, string> } | null = null;
  /** What is up, as the fields know it. */
  private upAs(v: Fight, moves: readonly Move[]): Up | null {
    const { grab } = this; if (grab === null) return null; const a = handOf(v, grab.by), it = foeOf(v, grab.by) ?? thingOf(v, grab.by);
    if (a === undefined && it === undefined && !isWound(grab.by)) return null;
    const by = a ?? handOf(v, grab.hand), has = thingOf(v, by?.on ?? null), hand = { moves, full: has !== undefined && has.home === null && (has.kind === "crate" || has.kind === "wreck") && !this.moves.some((m) => m.verb === "stow" && m.who === has.id), orders: new Set(by === undefined ? [] : v.arms.filter((b) => b.id !== by.id && this.o.rules.orders(v, by, b)).map((b) => b.id)), home: this.letsGo(grab.by), pops: true, relieves: by !== undefined && this.o.rules.relieves(v, by), seat: by === undefined ? null : (this.seat(by.id) ?? null), over: this.takesOver(v, moves), hauls: by !== undefined && this.o.rules.hauls(v, by) };
    if (a !== undefined && grab.only !== "throw") return { ...hand, what: this.o.rules.forHand(a) ? "gift" : "hand", id: a.id, own: a.on };
    if (it !== undefined && a === undefined && this.inNoHand(grab.by)) return { ...hand, what: this.isStowed(grab.by) ? "aboard" : "loose", id: grab.by, own: null, home: null };
    // What can go nowhere itself is pulled for the hand on it.
    if (a === undefined && !moves.some((m) => m.who === grab.by && ["throw", "put", "stow"].includes(m.verb))) return by === undefined ? null : { ...hand, what: "hand", id: by.id, own: grab.by };
    return { ...hand, what: "load", id: grab.by, own: null };
  }
  /** Whether the window is divided into fields for what is up. */
  get byFields(): boolean { return FIELDS && this.trial; }
  /** The fight once this is done, also with the act of a hand taken back for it: asked of the rules alone such a key is no act, and no picture was finished as long as a gift lay over another hand (found 2026-12-27). */
  private doneBy(key: string): Fight { const { see, since } = this.shown!; return tries(this.o.rules, see, since, key).state; }
  /** The things in the hand of another that the one that is up takes over, and does not hold as well: two hands on one are only worth it where the rules of a part say so (the owner, 2026-12-27: "take over from a hand!" was one circle too many). */
  private takesOver(v: Fight, moves: readonly Move[]): ReadonlySet<string> {
    const end = (key: string): Fight => this.o.rules.ends(this.doneBy(key)).state, sum = (all: readonly { readonly n?: number; readonly hull?: number }[], of: "n" | "hull"): number => all.reduce((k, q) => k + (q[of] ?? 0), 0);
    /** Something comes of both of them holding it: less blood lost, more done to them, more left of it. */
    const better = (too: string, over: string): boolean => { const a = end(too), b = end(over); return a.blood > b.blood || sum(a.foes, "hull") < sum(b.foes, "hull") || sum(a.things, "n") > sum(b.things, "n"); };
    return new Set(moves.flatMap((m) => { const over = m.verb !== "pass" || handOf(v, m.to) === undefined ? undefined : actIn(m.key).split(":")[2], too = over === undefined || thingOf(v, over) === undefined ? undefined : moves.find((q) => q.to === over && TAKES_HOLD.has(q.verb)); return over === undefined || thingOf(v, over) === undefined || (too !== undefined && better(too.key, m.key)) ? [] : [over]; }));
  }
  /** The field the pointer is in. Null: there are none, `undefined` beside it: nothing is there. */
  private get field(): Field | null { const q = this.ground; return q === null ? null : fieldAt(q.g, q.up, this.mouse); }
  /** All of them, as they are drawn. */
  private get areas(): readonly Area[] { const q = this.ground; if (q === null || this.grounds === null) return []; const its = this.grounds; if (its.areas === null || (its.of !== its.g && this.now - its.at > 0.12)) { its.areas = areas(its.g, its.up, this.bar, this.phone ? 5 : 8); its.of = its.g; } return its.areas; }
  /** What has come out beside the thing under the pointer, where more than one act is to be had there. */
  private pop: Popped | null = null; private popsAt: { readonly of: string; readonly since: number; readonly at: Spot; seen: number } | null = null; /** Since when the pointer rests on something else while they are out. */ private popElse: { readonly since: number; readonly at: Spot } | null = null;
  private leftOwn = false;
  /** Which of them is meant; -1: none, and nothing is done here; ELSE: none, for the pointer is right on something else, and that is it. */
  private chosen(out: Popped): number {
    const { mouse } = this, i = meant(out, mouse, this.drawn.get(out.of)?.palm ?? out.hand), v = this.asSeen, it = this.right;
    /* a ring lies over all else, and on it it is that */ if (it === null || it.id === out.of || out.rings.some((q) => Math.hypot(q.x - mouse.x, q.y - mouse.y) <= q.r + 4)) return i; const own = out.choices.findIndex((c) => c.of === it.id || c.move.to === it.id);
    // Of a wound and the container over it the one that the pointer is on is meant. Beside a hand the way leads over the ship it holds, and there the direction says it.
    if (own >= 0) return handOf(v, out.of) !== undefined || foeOf(v, out.of) !== undefined ? i : own;
    const f = foeOf(v, it.id); return f !== undefined && it.off > 0.5 * this.radius(f.id) ? i : ELSE;
  }
  /** What lies right under the pointer. */
  private get right(): Under | null { const q = this.ground; if (q === null) return null; if (this.right_.now !== this.now || this.right_.at !== this.mouse || this.right_.g !== q.g) this.right_ = { now: this.now, at: this.mouse, g: q.g, is: rightOn(q.g, q.up, this.mouse) }; return this.right_.is; }
  private right_: { readonly now: number; readonly at: Spot | null; readonly g: Ground | null; readonly is: Under | null } = { now: -1, at: null, g: null, is: null };
  /** The one that has just gone, and since when: it goes back into the hand, and nothing comes out there again at once. */
  private popWent: { readonly pop: Popped; readonly since: number; /** The pull that went away from it: only for that one it stays away. */ readonly by: number } | null = null; private popSince = 0;
  /** Brings them out, keeps them there, and takes them away again; asked once in every picture. As long as they are out nothing else is met (asked for so by the lead, 2026-12-27). */
  private pops(): void {
    const { grab, mouse } = this; if (grab === null || !(grab.moved || grab.stuck) || this.ground === null || this.nevermind()) { if (this.pop !== null) { this.popWent = { pop: this.pop, since: this.now, by: NaN }; stepsBack([]); } this.pop = this.popsAt = null; this.leftOwn = false; return; }
    /* on its way off its own ship nothing comes out there, only when it comes back or rests: over the next ship the areas of the first still stood in the way */ const own_ = this.ground.up.own, off_ = this.ground.g.ships.find((s) => s.id === own_)?.off(mouse) ?? 1; if (off_ > 0) this.leftOwn = true; const early = own_ !== null && foeOf(this.asSeen, own_) !== undefined && !this.leftOwn;
    if (this.pop !== null) { /* on the way to one of them it crosses other things, and loses none of them; at rest on one of those it is that */ if (this.chosen(this.pop) !== ELSE) this.popElse = null; else if (this.popElse === null || Math.hypot(mouse.x - this.popElse.at.x, mouse.y - this.popElse.at.y) > (this.phone ? 0.6 : 1) * PASSES) this.popElse = { since: this.now, at: mouse }; if (this.outStays(this.pop) && (this.popElse === null || this.now - this.popElse.since < 4 * OPENS)) { this.popsAt = null; return; } this.popElse = null; this.popWent = { pop: this.pop, since: this.now, by: grab.since }; this.pop = null; stepsBack([]); }
    const it = this.several(); if (it === null || it.choices.length < 2 || (it.of === this.popWent?.pop.of && this.popWent.by === grab.since && this.now - this.popWent.since < RESTS)) { this.popsAt = null; return; }
    if (this.popsAt?.of !== it.of || Math.hypot(mouse.x - this.popsAt.at.x, mouse.y - this.popsAt.at.y) > PASSES) this.popsAt = { of: it.of, since: this.now, at: mouse, seen: 0 };
    /* a machine that draws ten pictures in a second had them out for whoever only came by */ this.popsAt.seen++; if (this.now - this.popsAt.since < (early ? RESTED : OPENS) || this.popsAt.seen < 4) return;
    const size = SIZE[this.phone ? "phone" : "desk"], words = Math.max(...it.choices.map((c) => this.popWords(c).wide)), /* pointed at along its arm, far from the hand, they lie round the pointer: from there all of them would lie one way */ at = !isWound(it.of) && Math.hypot(mouse.x - it.at.x, mouse.y - it.at.y) > 1.7 * size.goes ? { x: mouse.x, y: mouse.y } : { x: it.at.x, y: it.at.y }, { side, rings } = fan(it.choices.map((c) => c.slot), words, at, { w: this.w, h: this.h, bar: this.bar, phone: this.phone }, ((kin) => { const { g } = this.ground!; return [...g.ships, ...g.things].flatMap((x) => (kin.has(x.id) || x.id === grab.id || x.id === grab.by ? [] : [x.at])); })(new Set([it.of, ...it.choices.map((c) => c.of), handOf(this.asSeen, it.of)?.on ?? ""])));
    this.pop = { of: it.of, at, hand: it.at, from: { x: mouse.x, y: mouse.y }, side, choices: it.choices, now: it.now, rings, near: /* where nothing is usual, as on its own ship, nothing is done by the way: only at a ring */ it.now < 0 ? size.off - size.r : size.goes }; this.popSince = this.now; this.popWent = null; this.popsAt = null; stepsBack(rings.flatMap((q, i) => [{ x: q.x, y: q.y - 6, w: 2 * q.r, h: 2 * q.r + 14 }, this.wordRoom(q, side, it.choices[i]!)])); this.o.say({ t: "over" });
  }
  /** The room that the words beside a ring take. */ private wordRoom(q: Ring, side: 1 | -1, c: Choice): Box { const { lines, wide } = this.popWords(c); return { x: q.x + side * (q.r + 7 + wide / 2), y: q.y, w: wide, h: lines.length * 1.02 * this.popPx }; }
  private outStays(out: Popped): boolean { return stands(out, this.mouse, this.right === null); }
  /** What stands beside one of them: its name in lines, and under it what comes of it, where that is no number for the gap of its ring. */
  private popWords(c: Choice): { readonly lines: readonly string[]; readonly wide: number; readonly under: boolean } {
    const { t } = this, px = this.popPx; t.save(); t.font = font(px); const under = c.says.length > 6, lines = [...fold(t, c.title, this.phone ? 96 : 118, px), ...(under ? fold(t, c.says, this.phone ? 96 : 118, px) : [])], wide = Math.max(...lines.map((q) => t.measureText(q).width)); t.restore(); return { lines, wide, under };
  }
  private get popPx(): number { return this.phone ? 13 : Math.max(17, 17 * this.z); }
  /** The acts of the hand that is up with what is under the pointer, where there are several: with another hand at work, with a wounded bay that has a container in it, with a ship that it can do more to than hold. */
  private several(q: { readonly g: Ground; readonly up: Up } | null = this.ground): { readonly of: string; readonly at: Spot; readonly choices: readonly Choice[]; readonly now: number } | null {
    const v = this.asSeen; if (q === null || !(["hand", "gift", "load"] as readonly string[]).includes(q.up.what)) return null; const { up, g } = q, { mouse, z } = this, here = fieldAt(g, up, mouse), /* also what one that has acted can do instead: those are only here, and of three things there was one (found by stage, 2026-12-27) */ own = (up.what === "gift" ? /* a Perch could help to hold a ship by no pull at all: over it the hand there is meant (found in a whole run by finger, 2026-12-27) */ this.legalFor(up.id, true) : up.moves).filter((m) => m.who === up.id), takes = (to: string | null): Move | undefined => own.find((m) => m.to === to && TAKES_HOLD.has(m.verb));
    const holdIt = (id: string | null): string => (thingOf(v, id) !== undefined ? "Hold it too" : `Hold ${noun(id)}`), noun = (id: string | null): string => (foeOf(v, id) !== undefined ? "the ship" : isWound(id ?? "") ? "the wound" : handOf(v, id) !== undefined ? "the other hand" : `the ${thingOf(v, id) === undefined ? "bay" : this.o.rules.noun(thingOf(v, id)!)}`), out = (of: string, at: Spot, all: readonly (Omit<Choice, "slot"> | null)[], now: string | undefined): ReturnType<Stage["several"]> => { const some = all.flatMap((c) => (c === null ? [] : [c])), choices = seated(some, some.map(({ move: m }) => (m === up.home ? 3 : m.verb === "pass" || !TAKES_HOLD.has(m.verb) ? 1 : handOf(v, m.to) !== undefined ? 2 : 0))); return choices.length === 0 ? null : { of, at, choices, now: choices.findIndex((c) => c.move.key === now) }; };
    /* by name: of the hands of a chain two areas read alike (2026-12-27) */ const named_ = (a: Hand): string => `Hold the ${this.o.rules.name(a).replace(/^The /, "")}`;
    const one = (m: Move | undefined, title: string, of: string): Omit<Choice, "slot"> | null => (m === undefined ? null : { move: m, title, says: this.decides(m), of });
    const far = (a: Hand): number => { const d = this.fromHand(a, mouse), n = this.toldAt(a); return Math.min(d === null ? Math.hypot(this.p(a.id).x - mouse.x, this.p(a.id).y - mouse.y) - 26 * z : Math.min(d.hand, /* its arm too, where it is seen over her, but the hand of another before that */ mouse.y < g.roof(mouse.x) ? Math.max(0.5, d.arm) : Infinity), n === null ? Infinity : Math.hypot(n.x - mouse.x, n.y - mouse.y) - 13 * z); }, /* so far round its fingers, its wrist and its number: 4 px beside them nothing came (2026-12-27) */ reach = this.finger ? 26 : 18;
    /* right on something it is that, and another hand only where its palm or its number is the nearest there; its arm, and a little round it, only where there is nothing else (three players, 2026-12-27: the hand went to a wreck beside the ship) */
    const it = rightOn(g, up, mouse), near_ = v.arms.filter((a) => a.id !== up.id && a.on !== null && !this.drags(a.id) && /* what this one has comes along to a bay, and that hand with it */ !(a.on === up.own && up.moves.some((m) => m.verb === "put"))), told = near_.flatMap((a) => { const n = this.toldAt(a), d = n === null ? Infinity : Math.hypot(n.x - mouse.x, n.y - mouse.y); return d <= 13 * z && d < (it?.off ?? Infinity) ? [{ a, d }] : []; }).toSorted((x, y) => x.d - y.d)[0]?.a;
    const met = told ?? (it !== null ? near_.find((a) => a.id === it.id) : near_.map((a) => ({ a, d: Math.max(0, far(a)), palm: ((p) => Math.hypot(p.x - mouse.x, p.y - mouse.y))(this.drawn.get(a.id)?.palm ?? this.p(a.id)) })).filter((x) => x.d <= reach).toSorted((x, y) => x.d - y.d || x.palm - y.palm)[0]?.a) ?? /* or on what one of them holds, that is no ship: a missile in the hand of another was only taken over, and wanted to be held too (2026-12-27) */ ((has) => has === undefined ? undefined : near_.filter((a) => a.on === has).toSorted((x, y) => Math.hypot(this.p(x.id).x - mouse.x, this.p(x.id).y - mouse.y) - Math.hypot(this.p(y.id).x - mouse.x, this.p(y.id).y - mouse.y))[0])(thingOf(v, it?.id ?? here?.on ?? null)?.id ?? ((from) => (handOf(v, from)?.on != null && thingOf(v, handOf(v, from)!.on) !== undefined && here?.move?.verb === "pass" ? handOf(v, from)!.on! : undefined))(here?.on ?? null));
    /* a long chain is joined at its end, wherever on it one points: of ten hands every second was missed, and hardly anybody wants a branch in the middle (measured by cast, 2026-12-27). One that is for a hand goes to the hand itself */ const b = met !== undefined && up.what === "hand" && this.isLong(v, met) ? (this.endOf(v, met) ?? met) : met;
    // A container in an Offering Hand is thrown at a ship or given to it.
    if (up.what === "load") { const /* over a shutter also where the place before the bay is meant */ to = here?.move?.verb === "put" ? (g.ships.find((x) => x.bare && x.off(mouse) <= 0 && up.moves.some((m) => m.verb === "throw" && m.to === x.id))?.id ?? null) : (here?.on ?? null), by = handsOn(v, up.id)[0], s = foeOf(v, to); return s === undefined || by === undefined || (g.ships.find((x) => x.id === s.id)?.off(mouse) ?? 1) > reach ? null : out(s.id, this.still.get(s.id) ?? this.p(s.id), [/* and what the hand would do there: whether the ship was meant or the hand is decided where it is let go of, the same two in the same order whichever of them is up (of four readers three had the one and wanted the other, 2026-12-27) */ foeOf(v, up.id) === undefined ? null : one(this.handOff(v, up.id, s.id), "Hold it", s.id), one(up.moves.find((m) => m.verb === "throw" && m.to === s.id), foeOf(v, up.id) === undefined ? "Throw it" : "Throw the ship", s.id), one(this.moves.find((m) => m.verb === "use" && m.who === by.id && m.to === s.id), this.useOf(by.id), s.id), one(coversHere(g, up, mouse), "Cover the bay", s.id)], here?.move?.key); }
    if (b !== undefined && b.on !== up.id) {
      // Beside it on its own ship: let go of there it stays where it was. It took hold of the other, and the ship came loose (2026-12-24).
      if (b.on === up.own) return out(b.id, this.drawn.get(b.id)?.palm ?? this.p(b.id), [one(up.moves.find((m) => m.verb === "use" && m.to === up.own), this.useOf(up.id), up.own!), one(takes(b.id), named_(b), b.id), up.home === null ? null : one(up.home, "Let go", up.id)], undefined);
      const over = up.moves.find((m) => m.verb === "pass" && m.to === b.id), /* in a chain the hand that is pointed at is meant, and not the one it holds (asked for so for the chains of hands, 2026-12-27) */ linked = handOf(v, b.on) !== undefined, on = linked ? undefined : takes(b.on), hand = takes(b.id), /* so it is where a hand on a hand is worth more than its rest: with Oksana or Achille aboard, for one (2026-12-27) */ grows = hand !== undefined && (linked || this.isForChains(v, b) || (v.arms.some((a) => a.on === b.id) ? this.decides(hand) !== NOTHING : ![NOTHING, "", "Stops tiring"].includes(this.decides(hand)))), palm = this.drawn.get((met ?? b).id)?.palm ?? this.p((met ?? b).id), held = thingOf(v, b.on), /* right on what it holds, that is meant, and not the hand */ onIt = held !== undefined && Math.hypot(this.p(held.id).x - mouse.x, this.p(held.id).y - mouse.y) < Math.hypot(palm.x - mouse.x, palm.y - mouse.y), now = up.relieves || (onIt && up.over.has(held.id)) ? over : up.what === "gift" || ((grows || up.orders.has(b.id)) && !onIt) ? hand : up.over.has(b.on ?? "") ? over : on;
      return out(b.id, palm, [one(on, holdIt(b.on), b.on as string), one(over, "Take over", b.id), one(hand, named_(b), b.id)], now?.key);
    }
    const f = here; if (f === null || f.on === null) return null;
    // A bay that bleeds, and a container in it: right on that container it is that, else the wound, and the other of them beside it.
    const on_ = thingOf(v, f.on), its = on_?.home != null ? g.bays.findIndex((b) => Math.abs(b - (this.o.her.place(this.liesAt(on_.id) ?? "")?.x ?? Infinity)) < g.pitch / 2) : -1, hurt = isWound(f.on) ? f.on : its >= 0 && takes(`w${its}`) !== undefined ? `w${its}` : null;
    if (hurt !== null) {
      const bay = Number(hurt[1]), box = on_?.home != null ? on_ : v.things.filter((x) => x.home !== null && takes(x.id) !== undefined).map((x) => ({ x, p: this.o.her.place(this.liesAt(x.id) ?? "") })).filter(({ p }) => p !== null && Math.abs(p.x - g.bays[bay]!) < g.pitch / 2).toSorted((a, c) => Math.hypot(a.p!.x - mouse.x, a.p!.y - mouse.y) - Math.hypot(c.p!.x - mouse.x, c.p!.y - mouse.y))[0]?.x, /* round the wound wherever in the bay it is asked for, and so always at one place: from one hand to the next the ring that closes it lay where the other had been, and a container was lifted (a player, 2026-12-28) */ at = this.woundAt(bay);
      return box === undefined ? null : out(hurt, { x: at.x, y: at.y }, [one(takes(hurt) ?? f.move ?? undefined, "Close the wound", hurt), one(takes(box.id), `Take ${noun(box.id)}`, box.id)], f.move?.key);
    }
    const s = foeOf(v, f.on); if (s === undefined || (g.ships.find((x) => x.id === s.id)?.off(mouse) ?? 1) > reach) return null;
    const does = (verb: string): Move | undefined => up.moves.find((m) => m.to === s.id && m.verb === verb), stays = s.id === up.own;
    return out(s.id, this.still.get(s.id) ?? this.p(s.id), [stays ? null : one(takes(s.id), "Hold it", s.id), one(does("strike"), "Hit it", s.id), one(does("use"), this.useOf(up.id), s.id), one(does("throw"), "Throw this hand", s.id), stays || foeOf(v, up.own) === undefined ? null : one(this.moves.find((m) => m.verb === "throw" && m.who === up.own && m.to === s.id), "Throw the ship", s.id), stays && does("use") !== undefined && up.home !== null ? one(up.home, "Let go", s.id) : null], stays ? undefined : f.move?.key);
  }
  /** Whether an act hurts somebody, and has that colour. A chain that swings over only holds. */
  private hurts(m: Move): boolean { return ["strike", "throw"].includes(m.verb) || (m.verb === "use" && handOf(this.asSeen, m.who)?.card !== "trapeze"); }
  /** What the hand nearest to where this ship was taken hold of would do at another. */
  private handOff(v: Fight, ship: string, to: string): Move | undefined {
    const from = this.grab?.from ?? this.mouse, off = (a: Hand): number => { const p = this.drawn.get(a.id)?.palm ?? this.p(a.id); return Math.hypot(p.x - from.x, p.y - from.y); };
    return handsOn(v, ship).toSorted((a, b) => off(a) - off(b)).flatMap((a) => this.legalFor(a.id).filter((m) => m.who === a.id && m.to === to && TAKES_HOLD.has(m.verb)))[0];
  }
  /** What the act of its own is called that this hand has. */
  private useOf(id: string): string { return USES[handOf(this.asSeen, id)?.card ?? ""] ?? "Use it"; }
  /** The acts that a hand has with what it holds itself, each on a sign beside it: nobody had found that the City Mirror (Rebel Radio since) could do anything (2026-12-27). */
  private readonly actSigns = new Map<string, Box & { readonly move: Move; readonly at: Fight; readonly palm: Spot }>(); private signDown: string | null = null;
  private onSign(): Move | null { if (this.busy || leads()) return null; for (const s of this.actSigns.values()) if (inside(s, this.mouse, this.finger ? 8 : 2) && this.moves.some((m) => m.key === s.move.key)) return s.move; return null; }
  private drawsActs(t: CanvasRenderingContext2D, v: Fight): void {
    const mine = this.busy || leads() || !FIELDS || !this.trial || this.grab !== null ? [] : this.moves.filter((m) => m.verb === "use" && handOf(v, m.who)?.on === m.to && foeOf(v, m.to) !== undefined); for (const id of [...this.actSigns.keys()]) if (!mine.some((m) => m.who === id)) this.actSigns.delete(id);
    if (mine.length === 0) return; const px = this.popPx, hot = this.onSign(); t.save();
    for (const m of mine) {
      const title = this.useOf(m.who), says = this.decides(m); t.font = font(px); const wide = t.measureText(title).width, w = wide + t.measureText(says).width + 2.1 * px, h = Math.max(this.phone ? 34 : 30, 1.9 * px); let s = this.actSigns.get(m.who); const p = this.drawn.get(m.who)?.palm ?? this.p(m.who);
      /* and anew once the hand has come to where it goes: it stayed where the hand came from, beside another (2026-12-27) */ if (s === undefined || s.at !== this.shown!.see || Math.hypot(s.w - w, s.h - h) > 1 || Math.hypot(s.palm.x - p.x, s.palm.y - p.y) > 24 * this.z) { const q = this.beside({ x: p.x, y: p.y, r: 1.2 * this.palm(m.who) }, w, h, /* never on the middle of the ship, where that is taken hold of: a press there used the hand */ [{ ...this.p(m.to!), r: 24 * this.z }], null, true); s = { x: q.x + w / 2, y: q.y + h / 2, w, h, move: m, at: this.shown!.see, palm: { x: p.x, y: p.y } }; this.actSigns.set(m.who, s); }
      const lit = hot?.key === m.key; t.fillStyle = "rgba(13,23,25,.96)"; t.beginPath(); t.roundRect(s.x - w / 2, s.y - h / 2, w, h, 5); t.fill(); t.lineWidth = lit ? 4 : 2; t.strokeStyle = lit ? `rgb(${FIELD.harm})` : C.chalk; t.stroke(); write(t, title, s.x - w / 2 + 0.7 * px, s.y, px, lit ? `rgb(${FIELD.harm})` : "#ffffff", "left"); write(t, says, s.x + w / 2 - 0.7 * px, s.y, px, `rgb(${FIELD.harm})`, "right");
    }
    t.restore();
  }
  /** The number that decides about an act: the ring it leaves, the grip that hand has then, what it takes off a hull or closes of a wound. */
  private decides(m: Move): string {
    if (this.worths.see !== this.shown!.see) this.worths = { see: this.shown!.see, says: new Map() }; const { says } = this.worths, had = says.get(m.key); if (had !== undefined) return had;
    const { rules } = this.o, see = this.shown!.see, then = tries(rules, see, this.shown!.since, m.key), v = then.state, to = m.verb === "pass" ? actIn(m.key).split(":")[2]! : m.to, was = foeOf(see, to), is = foeOf(v, to), b = handOf(see, to), n = ((): string => {
      if (was !== undefined && ["strike", "use", "throw"].includes(m.verb)) { const by = was.hull - (is?.hull ?? 0); return by > 0 ? `−${by}` : ""; }
      if (is !== undefined) { const pull = rules.pull(v, is); return pull === null ? "" : `${rules.gripOn(v, is.id)}/${pull}`; }
      if (b !== undefined) {
        // The hand that is held, or else any other that has more of it, this one with them; and where nothing comes of it that is said, or a hand is spent on it unawares (2026-12-27).
        const comes = then.events.filter((e) => e.t === "draw").length; if (comes > 0) return comes === 1 ? "A new hand comes" : `${comes} new hands come`; const grows = [b, ...see.arms.filter((q) => q.id !== b.id)].flatMap((q) => { const a = handOf(v, q.id), from = rules.power(see, q), at = a === undefined ? from : rules.power(v, a); return at > from ? [`${from}→${at}`] : []; })[0], up = handOf(see, m.who);
        if (grows !== undefined) return grows; const lent = rules.lends(see, v, b.id); return lent !== "" ? lent : up !== undefined && (rules.forHand(up) || rules.orders(see, up, b)) ? "" : NOTHING;
      }
      if (isWound(to ?? "")) { const w = see.wounds[Number(to![1])]?.n ?? 0, left = v.over === null ? (rules.ends(v).state.wounds[Number(to![1])]?.n ?? 0) : w; return `${w}→${left}`; }
      const q = thingOf(see, to); if (q !== undefined && TAKES_HOLD.has(m.verb) && see.arms.some((x) => x.id !== m.who && x.on === q.id)) { const sum = (f: Fight): number => { const e = f.over === null ? rules.ends(f).state : f; return e.blood - e.foes.reduce((k, x) => k + x.hull, 0) + e.things.reduce((k, x) => k + (x.n ?? 0), 0); }; if (sum(v) <= sum(see)) return NOTHING; }
      return q === undefined ? "" : String(q.n);
    })(); says.set(m.key, n); return n;
  }
  private lone: { readonly at: Spot | null; readonly now: number; readonly m: Move | null } = { at: null, now: -1, m: null };
  private worths: { readonly see: Fight | null; readonly says: Map<string, string> } = { see: null, says: new Map() };
  /** The first bay that a ship out of the sky was drawn over, in this pull. */
  private entered: { readonly since: number; readonly rib: number } | null = null;
  /** Drawn along her bays by a hand that drags ships, a ship out of the sky is set down at the first of them and goes on from there to the one it is let go of at: so its words sound, and four of four did it, and nothing squeezed (2026-12-27). */
  private alongHer(): { readonly m: Move; readonly on: string; readonly to: string } | null {
    const { grab } = this, see = this.shown?.see, f = grab === null || see === undefined ? undefined : (foeOf(see, grab.by) ?? /* or by a hand that has it, for that brings it along to a bay */ foeOf(see, handOf(see, grab.by)?.on ?? null)); if (grab === null || see === undefined || f === undefined || f.rib !== null || this.ground === null) return null;
    const bay = /^r(\d)$/.exec(this.field?.key ?? "")?.[1]; if (bay === undefined) { this.entered = null; return null; } if (this.entered?.since !== grab.since) this.entered = { since: grab.since, rib: Number(bay) };
    const from = this.entered.rib, to = Number(bay); if (from === to || this.nevermind()) return null;
    if (this.along_?.see !== see || this.along_.id !== f.id || this.along_.from !== from || this.along_.to !== to) { const { rules } = this.o, first = `put:${f.id}:${from}`, on = `put:${f.id}:${to}`, at = rules.can(see, first) ? rules.tries(see, first).state : null; this.along_ = { see, id: f.id, from, to, is: at !== null && rules.can(at, on) && rules.tries(at, on).events.some((e) => e.t === "haul") ? { m: { key: first, verb: "put", who: f.id, to: `r${to}` }, on, to: `r${to}` } : null }; }
    return this.along_.is;
  }
  private along_: { readonly see: Fight; readonly id: string; readonly from: number; readonly to: number; readonly is: { readonly m: Move; readonly on: string; readonly to: string } | null } | null = null;
  /** What letting go here does, by the field it is in. */
  private inField(): Move | null {
    const { grab, stepped } = this, alone = this.pressed(); if (grab === null || alone !== null) return alone;
    const chosen = stepped?.at === this.mouse ? this.legalFor(grab.by).find((m) => m.key === stepped.key) : undefined; if (chosen !== undefined || this.nevermind()) return chosen ?? null;
    const out = this.pop; if (out !== null && this.outStays(out)) { const i = this.chosen(out); if (i !== ELSE) return out.choices[i]?.move ?? null; }
    // Of a hand with which only one thing can be done nothing comes out, and it is that.
    if (this.ground?.up.what === "hand" || this.ground?.up.what === "gift") { if (this.lone.at !== this.mouse || this.lone.now !== this.now) { const it = this.several(); this.lone = { at: this.mouse, now: this.now, m: it !== null && handOf(this.asSeen, it.of) !== undefined && handOf(this.asSeen, it.of)!.on !== this.ground.up.own && (it.choices.length === 1 || it.now >= 0) ? it.choices[Math.max(0, it.now)]!.move : null }; } if (this.lone.m !== null) return this.lone.m; }
    const f = this.field, way = this.alongHer(); if (way !== null) return way.m; if (f === null) return null;
    // A hand takes it out, and with that it is there.
    if (this.inNoHand(grab.by)) return f.move ?? (f.on === null || this.boundFor()?.no != null ? null : this.whoTakes(grab.by));
    return f.move;
  }
  /** The act that letting go here would be. A hand that is pulled and is in the ring of its own ship is back there, also where another one of that ship lies under it. */
  private over(): Move | null {
    if (this.grab === null) return this.onSign(); if (this.sure !== null) return this.sure.m;
    if (this.ground !== null) return this.inField();
    const m = this.meant(), { grab } = this, a = grab === null || grab.id !== grab.hand || m?.verb !== "move" ? undefined : handOf(this.view as Fight, grab.hand);
    return a !== undefined && !this.o.rules.forHand(a) && this.offWhat() === null && this.mates(a, m!.to) !== undefined ? null : m;
  }
  private meant(): Move | null {
    const { grab } = this;
    if (grab === null) return null;
    const alone = this.pressed(); if (alone !== null) return alone;
    // Chosen by the arrow keys it is that one, also where two lie on one another.
    const { stepped } = this, chosen = stepped?.at === this.mouse ? this.legalFor(grab.by).find((m) => m.key === stepped.key) : undefined;
    if (chosen !== undefined || this.nevermind()) return chosen ?? null;
    if (this.hauledTo() !== undefined) return null;
    if (this.isStowed(grab.by)) return this.boundFor()?.no != null ? null : this.whoTakes(grab.by);
    for (const [key, q] of this.calls) if (Math.abs(this.mouse.x - q.x) < q.w && Math.abs(this.mouse.y - q.y) < q.h) { const its = this.legalFor(grab.by).find((m) => m.key === key); if (its !== undefined) return its; }
    let top: Move | null = null, near = 1; const met = this.brought();
    // A shot that can be taken comes before whatever lies behind its number (asked for so by the lead, 2026-12-22).
    // And a hand at work, from its fingers to its wrist, comes before the ship it is on for a part whose gift is for a hand (asked for so, 2026-12-23).
    const all = this.legalFor(grab.by), shots = all.filter((m) => m.to !== null && m.to[0] === "x"), up = handOf(this.view as Fight, grab.by), hands = up === undefined ? [] : all.filter((m) => { const b = m.verb === "pass" ? undefined : handOf(this.view as Fight, m.to); return b !== undefined && (this.o.rules.forHand(up) || this.o.rules.orders(this.view as Fight, up, b)); });
    // What has a place of its own beside a ship comes next, and then the ship itself wherever it is seen: before the ring of the one beside it, and before the bay it hangs over (asked for so, 2026-12-24).
    const v = this.view as Fight, /* the number of a hand on a ship is on it as well, though that hangs a little under it or beside it, for whatever has no use for that hand (2026-12-26) */ numbered = foeOf(v, v.arms.find((a) => { if (a.id === grab.hand || all.some((m) => m.to === a.id) || this.untold.has(a.id) || foeOf(v, a.on) === undefined) return false; const q = this.onWrist(a); return q !== null && Math.hypot(q.x - this.mouse.x, q.y - this.mouse.y) < 13 * this.z; })?.on), /* it lies over her bays, and what is behind a link is not what is meant */ rope = thingOf(v, met)?.home == null ? null : this.hullAt(this.mouse, 0, (f) => ROPES[f.kind] !== undefined && this.takesHold(f) !== undefined), first = foeOf(v, met) ?? numbered ?? rope ?? (met === null || this.afar.has(met) || /* what drifts before it, or a hand there, that has no use for this: on the number of such a hand a container was let go of over a ship and nothing came of it (2026-12-24) */ ((thingOf(v, met) ?? handOf(v, met)) !== undefined && !all.some((m) => m.to === met)) ? this.hullAt(this.mouse, ROOM * this.z) : null), /* where two lie on one another and the one in front has no use for it, it goes to the one behind that has: the Barrier is broad, and nobody can take hold of who is before it. A rope is no ship: it ends in the middle of its own (2026-12-24) */ ship = first === null || this.takesHold(first) !== undefined ? first : (this.hullAt(this.mouse, 0, (f) => ROPES[f.kind] === undefined && this.takesHold(f) !== undefined) ?? first), held = ship === null ? undefined : this.takesHold(ship), seen = ship !== null && held !== undefined && this.offPlates(ship, this.mouse, [this.p(ship.id)]) <= 0;
    if (held !== undefined && ship !== null && numbered?.id === ship.id) return held;
    const wound = seen ? undefined : this.woundsHand(all); if (wound !== undefined) return wound;
    // A container brought right on to a ship is meant for that ship, also where it can't be thrown yet: on a phone it went to the bay under it (2026-12-26).
    if (ship !== null && held === undefined && (grab.alone || thingOf(v, grab.id) !== undefined) && this.offPlates(ship, this.mouse, [this.p(ship.id)]) <= 0 && this.mouse.y < rowIn({ w: this.w, h: this.h }).top) return null;
    // A ship that stands before a bay is thrown at as any other is: a container brought on to it changed places with it, and nothing was thrown (2026-12-26). To change them, that ship is brought to the other bay.
    for (const f of this.asIs.foes) { if (f.rib === null || f.id === grab.id) continue; /* before its own bay: it may be shown already where it would go */ const p = this.p(f.id), its = this.takesHold(f); if (its?.verb === "throw" && this.offPlates(f, { x: this.mouse.x + p.x - this.frontOf(f.rib).x, y: this.mouse.y }, [p]) <= 0) return its; }
    // Such a place may lie on the hull of the next one, and there that one is meant; only what is great stands behind all of them, and a wall behind its windows (2026-12-24).
    const besides = all.filter((m) => { const f = foeOf(v, m.to); return f !== undefined && this.takesHold(f)?.key !== m.key && (!seen || ship === null || f.id === ship.id || this.great(ship) || ship.kind === HAS_GATES); });
    // A hand that is pulled off what it holds goes to what is under it, a thing or another hand, before the bay that is behind it: what it holds is put there by a pull at that (2026-12-26).
    const goes = grab.alone && (thingOf(v, met) ?? handOf(v, met)) !== undefined ? all.find((m) => m.verb === "move" && m.to === met) : undefined; if (goes !== undefined) return goes;
    // A great one hangs down before the places over her bays, and on a phone others do too: in the frame of a bay it is the bay that is meant.
    const bays = all.filter((m) => { if (m.verb !== "put" || m.to === null) return false; const { x, y, wide, high } = this.bayAt(+m.to.slice(1)), at = this.carried; return Math.abs(at.x - x) < wide / 2 && Math.abs(at.y - y) < high / 2; });
    for (const some of [shots, hands, besides, bays, seen ? [] : all]) if (top === null) for (const m of some) {
      const s = this.spot(m);
      if (s === null) continue;
      const ship = m.to === null ? undefined : foeOf(this.view as Fight, m.to), p = ship === undefined ? null : this.p(ship.id), tip = m.verb === "stow" ? this.tip : m.verb === "put" ? this.carried : this.mouse;
      const d = Math.min(...(p === null || ship === undefined ? [s] : this.wheres(ship.id).map((q) => ({ x: s.x + q.x - p.x, y: s.y + q.y - p.y }))).map((q) => Math.hypot(q.x - tip.x, q.y - tip.y))) / s.r;
      if (d < near) { near = d; top = m; }
    }
    if (held !== undefined && (top === null || top.verb === "drop")) return held;
    // Over another hand it is not let go of: that one takes it, or says why not. One at work takes it wherever it is seen, and not only in the ring round its number (2026-12-24).
    const over = met === null ? undefined : handOf(v, met), other = over !== undefined, its = over === undefined || over.on === null ? null : (hands.find((m) => m.to === met) ?? all.filter((m) => m.to === met).sort((a, b) => FIRST.indexOf(a.verb) - FIRST.indexOf(b.verb))[0] ?? null);
    // Its fingers lie before her cubicles, on a phone above all: on a hand it is that hand, and not a container behind it (2026-12-26).
    if (over !== undefined && its !== null && top !== null && thingOf(v, top.to)?.home != null && (this.fromHand(over, this.mouse)?.hand ?? Infinity) <= 0) return its;
    // The number of a shot may stand aside of its rib: what is brought to it is meant for that rib all the same.
    const shot = met !== null && met[0] === "x" && (top === null || top.verb === "put" || top.verb === "drop" || (top.verb === "move" && top.to !== null && isWound(top.to))) ? /^x(.+)\.(\d+)$/.exec(met) : null, from = shot === null ? undefined : foeOf(this.view as Fight, shot[1]), act = shot === null ? undefined : from?.acts[Number(shot[2])], hit = from === undefined || act === undefined ? undefined : this.aim(from, act);
    if (hit != null) { const put = this.laid(grab.by, hit); if (put !== undefined) return put; }
    // All of a rib takes what can stand before it: the end of the shot, the mark on her belly, the rib, and the place above (asked for so, 2026-12-22).
    if (top === null || top.verb === "drop") { const rib = this.column(this.carried), put = rib === null ? undefined : this.laid(grab.by, rib); if (put !== undefined) return put; }
    if (top !== null) return top.verb === "drop" && other ? its : top;
    if (other) return its;
    // What is written of a blow that is still to come stands beside its ship, and there the ship is meant.
    if (met === null || met[0] === "x" || foeOf(this.view as Fight, met) !== undefined) { const m = this.reached(); if (m !== undefined) return m; }
    // As low as the hands hang, it is brought back under her, wherever that is.
    const down = this.seat(grab.hand ?? "");
    return (down !== undefined && grab.moved && this.mouse.y > down.y - 24 * this.k) || (met === null && this.pulledOff()) ? this.letsGo(grab.by) : null;
  }
  /** What letting go of it comes to. One that was free as the turn began and has only been put there since is free again. */
  private letsGo(id: string): Move | null { const back = this.backFor(id); return back !== null && handOf(back.state, back.hand)?.on === null && handOf(this.asSeen, id)?.on !== null ? back.alone : (this.legalFor(id).find((m) => m.verb === "drop") ?? null); }
  /** What the hand that is pulled is off: it is outside the ring round that ship and no longer on what is seen of its hull, or as far from her wound. Null: it is off nothing, or back at it. (Reported 2026-12-24: a wall is far broader than its ring, and a hand that was moved along it was let go of, and done for the turn.) */
  private offWhat(): string | null {
    const { grab, mouse } = this, v = this.asSeen, on = grab === null || grab.id !== grab.hand || !grab.moved ? null : (handOf(v, grab.hand)?.on ?? null); if (on === null || thingOf(v, on) !== undefined) return null;
    const p = this.p(on), f = foeOf(v, on); return Math.hypot(p.x - mouse.x, p.y - mouse.y) > (isWound(on) ? WOUND * this.z : this.radius(on) + 26 * this.z) && (f === undefined || this.offPlates(f, mouse, [p]) > 0) ? on : null;
  }
  /** Whether this hand is pulled and goes without what it holds: it is off that, or that was taken up and the hand alone goes on to another. Swayed by the lean of the ship it had left, it flew out over the next one (asked for so, 2026-12-24). */
  private handGoesAlone(a: Hand | undefined): boolean { const { grab } = this; return a !== undefined && a.on !== null && grab !== null && grab.hand === a.id && (this.offWhat() === a.on || (grab.id === a.id && this.comesOff()) || (grab.id === a.on && this.lift === a.id)); }
  /** Whether it is near no other ship, which would be meant and says why it cannot be had. There is nothing else there, and it lets go (asked for so, 2026-12-24: a stranger wanted one to let go, "and found no way"). */
  private pulledOff(): boolean { const on = this.offWhat(); return on !== null && this.hullAt(this.mouse, ASIDE_OF * this.k, (f) => f.id !== on) === null; }
  /** Over what will not have it the hand is off its ship all the same: the board shows that ship without it, or nothing says that it comes loose (asked for so, 2026-12-24). And it does so from the first pixels of the pull, wherever that goes, until the hand is brought back into the ring: one sees at once that it is the hand that comes, and what the ship is without it (reported 2026-12-24). */
  private without(): Move | null { return this.comesOff() ? this.letsGo((this.grab as NonNullable<typeof this.grab>).by) : null; }
  /** Whether a hand is pulled off a ship by its arm, and has not been brought back to it. */
  private comesOff(): boolean {
    const { grab, mouse } = this, f = grab === null || grab.id !== grab.hand ? undefined : foeOf(this.view as Fight, handOf(this.view as Fight, grab.hand)?.on ?? null); if (grab === null || f === undefined) return false;
    const p = this.p(f.id), back = grab.away === true && Math.hypot(mouse.x - p.x, mouse.y - p.y) < this.ringOf(f); return !back && Math.hypot(mouse.x - grab.from.x, mouse.y - grab.from.y) > 2;
  }
  /** What is spoken of while a finger is down on something: a ship as long as it only lies there, and nothing once that is pulled; else the hand (reported 2026-12-24: with the ship under the finger the words were of the hand). */
  private pressedOn({ by, id, hand, moved }: NonNullable<typeof this.grab>): string | null { const v = this.view as Fight; return foeOf(v, id) === undefined && /* and so of a container that is pressed itself (2026-12-26) */ thingOf(v, by) === undefined ? hand : moved ? null : by; }
  /** Whether a hand that is pulled would be done for this turn if it were let go of here. It hangs there already as those do that are; where it may take hold it does not (reported 2026-12-24: nothing said so before). */
  private goesSpent(a: Hand): boolean { return this.grab?.hand === a.id && this.grab.id === a.id && a.on !== null && this.outlook?.key != null && this.over()?.verb === "drop" && handOf(this.outlook.then, a.id)?.limp === true; }
  /** Where the middle of a hand is that is pulled off by its arm: as far from the pointer as it was then, and at the pointer once that has gone some way. */
  private get atPull(): Spot { const { grab, mouse } = this, c = this.carriedAt, q = grab?.palm; if (grab === null || q === undefined) return c; const w = 1 - Math.min(1, Math.hypot(mouse.x - grab.from.x, mouse.y - grab.from.y) / (150 * this.k)); return { x: c.x + q.x * w, y: c.y + q.y * w }; }
  /** Which hand takes the container that the pointer has out of its place: the one it is brought to, or else the nearest that is free (asked for so, 2026-12-23). */
  private whoTakes(id: string): Move | null {
    const far = (m: Move): number => { const p = this.p(m.to as string); return Math.hypot(p.x - this.mouse.x, p.y - this.mouse.y); }, /* a move that has no goal (letting go of it) goes to no hand: with one among them every picture of the board ended in an error (found by finger, 2026-12-26) */ all = this.legalFor(id).filter((m) => m.to !== null).toSorted((a, b) => far(a) - far(b)), [first] = all;
    return first !== undefined && far(first) < 48 * this.z ? first : (all.find((m) => m.verb === "grab") ?? null);
  }
  /** The bay in front of which a container is let go of that comes out of its cubicle: there it goes on to once a hand has it, for that costs nothing. `no`: why it can't, and then no hand takes it. Before this it went to the bay that is struck hardest, and out of Fourth Gate's to none, with the hand's act spent. Or the ship that it is brought to: with Jane Novak aboard it is thrown there in the same turn, and without her it can't be (2026-12-26). */
  private boundFor(): { readonly key: string; readonly to: string; readonly no: string | null } | null {
    const way = this.alongHer(); if (way !== null) return { key: way.on, to: way.to, no: null };
    const { grab } = this, see = this.shown?.see, id = grab?.by; if (grab === null || see === undefined || id === undefined || !this.inNoHand(id) || this.nevermind()) return null;
    const f = this.ground === null ? undefined : this.field, bay = f === undefined ? this.inFrameOf(this.carried) : /^r\d$/.test(f?.on ?? "") ? Number(f!.on!.slice(1)) : undefined, rib = bay, to = f !== undefined ? (f?.on == null || handOf(see, f.on) !== undefined ? undefined : f.on) : rib !== undefined ? `r${rib}` : this.hullAt(this.mouse, 0)?.id, m = to === undefined ? null : this.whoTakes(id); if (to === undefined || m === null) return null;
    // On to her: the hand that takes it brings it in, to the cubicle nearest to where it is let go of, or changes it there for a container.
    if (to === "n") {
      if (this.intoHer?.see !== see || this.intoHer.by !== m.key) { const { rules } = this.o, then = this.doneBy(m.key); this.intoHer = { see, by: m.key, all: (rules.stows?.(then) ?? []).filter((key) => key.startsWith(`stow:${id}:`)), no: rules.refuses(then, id, "n")?.text ?? "" }; }
      const { all, no } = this.intoHer, off = (key: string): number => { const p = this.o.her.place(`cubicle:${key.split(":")[2]}`); return p === null ? Infinity : Math.hypot(p.x - this.mouse.x, p.y - this.mouse.y); }, key = all.toSorted((a, b) => off(a) - off(b))[0];
      return key === undefined ? { key: `stow:${id}`, to, no } : { key, to: `n${key.split(":")[2]}`, no: null };
    }
    if (this.onTo?.see !== see || this.onTo.by !== m.key || this.onTo.to !== to) {
      const { rules } = this.o, key = rib !== undefined ? `put:${id}:${rib}` : `throw:${id}:${to}`, then = this.doneBy(m.key), why = (): string => rules.refuses(then, id, to)?.text ?? "";
      this.onTo = { see, by: m.key, to, is: rib !== undefined && thingOf(then, id)?.rib === rib ? null : { key, to, no: rules.can(then, key) ? null : rib !== undefined ? why() || "It can't stand before a bay." : /can be thrown next turn/.test(why()) ? "Bring it to a hand or a bay. Next turn it can be thrown." : why() || "Bring it to a hand or a bay." } };
    }
    return this.onTo.is;
  }
  /** The bay in whose frame this lies. */
  private inFrameOf({ x, y }: Spot): number | undefined { return Array.from({ length: RIBS }, (_, i) => i).find((i) => { const q = this.bayAt(i); return Math.abs(x - q.x) < q.wide / 2 && Math.abs(y - q.y) < 0.75 * q.high; }); }
  /** The bay to which a hand is pulled that drags ships along her, while nobody has caught the one it is on: it is told so, and does not let go (2026-12-26). */
  private hauledTo(): number | undefined { const { grab } = this, a = grab === null || !grab.moved || grab.id !== grab.hand ? undefined : handOf(this.view as Fight, grab.hand); return a === undefined || !this.o.rules.hauls(this.view as Fight, a) || this.hullAt(this.mouse, 0) !== null ? undefined : this.inFrameOf(this.mouse); }
  private onTo: { readonly see: Fight; readonly by: string; readonly to: string; readonly is: { readonly key: string; readonly to: string; readonly no: string | null } | null } | null = null;
  private intoHer: { readonly see: Fight; readonly by: string; readonly all: readonly string[]; readonly no: string } | null = null;
  /** What is sent as soon as a hand has it. */
  private follows: { readonly key: string; readonly see: Fight; readonly id: string; readonly to: string } | null = null;
  /** Brought back to where it was taken up: never mind, whatever lies there. A player only looked at what a throw would do, and the containers went to the hand beside them (2026-12-22; asked for so by the lead). */
  private nevermind(): boolean {
    const { grab, mouse } = this, at = grab?.start; if (at === undefined || Math.hypot(mouse.x - at.x, mouse.y - at.y) >= at.r) return false;
    /* what stood before a bay and is brought up over a ship is for the ship, however near to its place that hangs (2026-12-26) */ const { top } = rowIn({ w: this.w, h: this.h }); return !(grab!.moved && at.y > top && mouse.y < top && this.hullAt(mouse, 0) !== null);
  }
  /** A goal that hangs beside it keeps its middle: a caught ship is often a finger's width from the rib it can stand before. One that would cost what the hand holds takes less of it away. */
  private room(id: string, at: Spot): number { if (FIELDS && this.trial) return Math.max(14, 26 * this.z); return Math.min(60 * this.z, ...this.legalFor(id).flatMap((m) => { const p = m.verb === "drop" ? null : this.spot(m), d = p === null ? 0 : 0.6 * Math.hypot(p.x - at.x, p.y - at.y); return p === null ? [] : [m.verb === "move" ? Math.max(42 * this.z, d) : d]; })); }
  /** What can be done with this at a rib that is bare: it stands before it, or a hand takes hold of the rib itself (Thick Skin was let go of over one twice, and "There is nothing to hold here."; 2026-12-22). */
  private laid(id: string, rib: number): Move | undefined { return this.legalFor(id).filter((m) => m.to === `r${rib}`).sort((a, b) => Number(b.verb === "put") - Number(a.verb === "put"))[0]; }
  /** The rib in whose column this lies, from over her back down to the mark on her belly; null: none. */
  private column(at: Spot): number | null {
    const ribs = Array.from({ length: RIBS }, (_, i) => i), /* a rib and the open bay beside it are one place */ x = (rib: number): number => (this.rib(rib).x + this.frontOf(rib).x) / 2, near = ribs.reduce((a, b) => (Math.abs(x(b) - at.x) < Math.abs(x(a) - at.x) ? b : a)), p = this.rib(near), wide = Math.abs(this.rib(1).x - this.rib(0).x) * 0.55;
    return Math.abs(x(near) - at.x) < wide && at.y > this.frontOf(near).y - /* a ship that is carried along over her is drawn down to the bay it is over, from as high as a caught one lies (asked for so, 2026-12-24) */ (this.grab?.beside === undefined ? 90 : 135) * this.k && at.y < p.y + 74 * this.k ? near : null;
  }
  /** Whoever aboard can do something of their own now: `q` and their id. */
  private people(): readonly string[] { return [...new Set(this.moves.filter((m) => m.who[0] === "q").map((m) => m.who))]; }
  /** Where the hands that wait, and those that are spent, are counted. */
  /** Where the button that ends the turn begins: it does not shrink with the window. */
  private ends(): number { return this.w - (this.phone ? 156 : Math.max(232 * this.z, 202)); }
  private pile(deck: boolean): Spot { return { x: this.iconic ? this.w - (this.phone ? 80 : 132 * this.z) - (deck ? 0 : this.phone ? 96 : 146 * this.z) : this.w - (deck ? 176 : 78) * this.z, y: this.h - (this.phone ? 62 : 118 * this.z) }; }
  /** Where this belongs; a ship that draws back before its blow, and the hands on it, are drawn that far from there and are taken there. */
  private met(id: string): Spot | undefined { const h = this.adrift.has(id) ? this.place(id) : this.home.get(id), a = this.out(id); return h === undefined || a === undefined ? h : { x: h.x + a.x, y: h.y + a.y }; }
  /** Where a free hand is seen that still moves to its place in the row, or comes home to it; null: it is there. As a turn ends a hand that stays with her may have another place, and two that passed each other were taken for one another (found by a finger's test, 2026-12-24). */
  private seenAt(a: Hand): Spot | null {
    const at = this.met(a.id), palm = a.on === null && !this.drags(a.id) && this.overBay(a) === null ? this.drawn.get(a.id)?.palm : undefined, up = this.raised.get(a.id); if (at === undefined || palm === undefined) return null;
    return Math.hypot(palm.x - (up?.x ?? 0) - at.x, palm.y - (up?.y ?? 0) - at.y) > 40 * this.z ? palm : null;
  }
  /** The free hand whose place in the row this is: all that its arm and its hand take up, and to the middle between it and the next one. What answers is that place and not the raised arm, so that going along goes from one to the next, there and back (asked for so, 2026-12-23). */
  private seated(v: Fight, at: Spot, but: readonly (string | null)[]): string | null {
    const u = this.u, row = v.arms.flatMap((a) => { const side = this.side(a), foot = this.footOn(side, this.roomOf(a.id), this.among), y = foot === null ? NaN : (at.y - foot.y) / u; return foot === null || a.on !== null || this.overBay(a) !== null || but.includes(a.id) || this.seenAt(a) !== null || !(side === "under" ? y > -12 && y < 170 : y > -140 && y < 12) ? [] : [{ id: a.id, off: side === "under" && this.rooms.has(a.id) ? Math.max(0, this.rooms.get(a.id)!.from - at.x, at.x - this.rooms.get(a.id)!.to) : Math.max(0, Math.abs(foot.x + 0.6 * restOf(side, 1, this.phone).x * LONG * u - at.x) - 40 * u) }]; }), near = row.reduce<(typeof row)[number] | null>((best, q) => (best === null || q.off < best.off ? q : best), null);
    return near !== null && near.off < 12 * u ? near.id : null;
  }
  /** Whose icon or blow is pointed at. It is asked before all else, for it is small and stands before the arms; a press there still takes what lies under it (asked for so, 2026-12-23). */
  private signAt(v: Fight, at: Spot): string | null {
    if (!this.iconic) return null;
    const q = this.iconAt(at); if (q !== undefined && (foeOf(v, q.id) ?? thingOf(v, q.id) ?? handOf(v, q.id) ?? (["d", "o", "blood", "lights"].includes(q.id) || lateSlot(q.id) !== null ? q : undefined)) !== undefined) return q.id;
    for (const [id, { px }] of this.columns) { const p = this.incoming.get(id); if (p !== undefined && at.x > p.x - (MARKED + 0.6) * px && at.x < p.x + 0.9 * px && Math.abs(at.y - p.y) < 0.75 * px) return id; }
    return null;
  }
  /** The ship whose hull number, or what it comes to, or name is here: the largest sign at a ship gave no answer (asked for so, 2026-12-24). */
  private numberAt(v: Fight, at: Spot): string | null {
    return !this.iconic ? null : v.foes.find((f) => { if (this.felled.has(f.id) || this.drags(f.id)) return false; const { x, y } = this.mark(f), k = this.small(f) * this.z, half = this.after(f), name = this.titled.get(f.id); return (Math.abs(at.y - y) < 24 * k && at.x > x - half && at.x < x + half + (this.falling.has(f.id) ? 72 * k : 0)) || (name !== undefined && at.x > name.x && at.x < name.x + name.w && Math.abs(at.y - name.y - name.h / 2) < 0.7 * name.h); })?.id ?? null;
  }
  /** What is pointed at. A number lies over a ship, and a hand over a number. */
  private pointedAt(v: Fight, at: Spot): string | null { const below = this.under(at); return this.signAt(v, at) ?? (below === null || foeOf(v, below) !== undefined ? this.numberAt(v, at) : null) ?? below; }
  /** The ship in whose ring this is, if it can be taken somewhere itself: one that is caught, or that a Dead Ahead or a Hostage Line brings before a bay though it is not (asked for so, 2026-12-24: whoever took that one by its middle had the hand). */
  private ringed(v: Fight, at: Spot): string | null {
    const off = (f: Foe): number => { const p = this.p(f.id); return Math.hypot(p.x - at.x, p.y - at.y) / this.ringOf(f); };
    return v.foes.filter((f) => !this.felled.has(f.id) && off(f) < 1 && this.goesAlong(f)).toSorted((a, b) => off(a) - off(b))[0]?.id ?? null;
  }
  /** How far from its middle the ring of a ship ends, and the arms of the hands on it begin. */
  private ringOf(f: Foe): number { return this.radius(f.id) + 4 * this.z; }
  /** Whether a ship can be taken somewhere itself: thrown, or set before a bay. */
  private goesAlong(f: Foe): boolean { return this.legalFor(f.id).some((m) => m.verb === "put" || m.verb === "throw"); }
  /** What is under the pointer: hands first, at the places where they belong and not where they are on their way. */
  under(at: Spot, ...but: readonly (string | null)[]): string | null {
    if (this.view === null) return null;
    const v = this.asSeen; let top: string | null = null, near = 1;
    /* the new hand that hangs beside a chain, and not under her */ const up_ = this.handy !== null && this.handy.turn === v.turn && !but.includes(this.handy.id) ? handOf(v, this.handy.id) : undefined; if (up_ !== undefined && up_.on === null && Math.hypot(this.p(up_.id).x - at.x, this.p(up_.id).y - at.y) < (this.finger ? 34 : 46 * this.z)) return up_.id;
    const test = (id: string, r: number, p: Spot | undefined = this.met(id)): void => { if (p === undefined || but.includes(id)) return; const d = Math.hypot(p.x - at.x, p.y - at.y) / r; if (d < near) { near = d; top = id; } };
    // As long as a hand is on its way each of them is where it is seen, and the nearest is meant.
    const moves = this.trial && v.arms.some((a) => this.seenAt(a) !== null);
    // Whoever pulls at a hand at work means that hand, wherever it is seen, and not the ship under it (asked for so, 2026-12-24: a stranger pulled at a hand and had the ship).
    /* what is held before a bay is had wherever it is seen, also over another arm: whoever took a container by it had the arm behind it, and a ship came loose (2026-12-26) */ const shown = this.trial && but.length === 0, box = shown ? this.boxAt(v, at) : null; if (box !== null) return box; const seen = shown ? this.handAt(v, at) : null, fast = shown && (seen === null || foeOf(v, handOf(v, seen)?.on ?? null) !== undefined) ? this.ringed(v, at) : null;
    // Of a ship that can be taken somewhere its ring and all inside it is the ship. A hand is taken there by its arm, below the ring (asked for so, 2026-12-24), and since 2026-12-26 by itself as well, as on a container: "Pull this hand" was done at its palm, and the ship came. Whoever takes the ship by its middle and brings it to a bay has it there all the same, for a hand takes along to a bay what it has. Not once it is caught: then it is to be thrown, and a finger had the hand that lay on it instead, five times in three fights (2026-12-27).
    // Since then it is said and shown before the press which of the two it would be (`which`), and on the hand it is the hand, caught or not, on all the rest of the ship the ship (asked for so by the owner's coordinator, 2026-12-27, after five of ten had wanted one hand and got the whole ship).
    // One of a chain is had where it is seen, also over the arm of another.
    if (FIELDS && seen !== null) { const its = handOf(v, handOf(v, seen)?.on ?? null), off = (id: string): number => { const p = this.drawn.get(id)?.palm ?? this.p(id); return Math.hypot(p.x - at.x, p.y - at.y); }; /* and a free one that another hangs on is had at its own palm: pulled there after an order it stayed, and the order was taken back (a player on a phone, 2026-12-28) */ if (its !== undefined) return its.on === null && !but.includes(its.id) && off(its.id) < off(seen) ? its.id : seen; }
    // The very middle of the ship is always the ship: on a phone two hands covered a small one whole, and nothing of it was left to take it by.
    if (FIELDS && fast !== null) { const mid = this.p(fast), far = Math.hypot(mid.x - at.x, mid.y - at.y); if (far < (this.finger ? 18 : 14 * this.z) && handsOn(v, fast).every((a) => { const p = this.drawn.get(a.id)?.palm ?? this.p(a.id); return far <= Math.hypot(p.x - at.x, p.y - at.y); })) return fast; }
    // With five hands on it only a ninth of a ship was still the ship, and who pulled it at its claw to drag it along the bays took one hand off (a player on a phone three times, 2026-12-27): on a ship that can be taken somewhere a hand is had at the middle of its palm and at its number, and all the rest of the hull is the ship.
    if (FIELDS && seen !== null) { const a = handOf(v, seen)!, f = foeOf(v, a.on), its = this.toldAt(a), palm = this.drawn.get(a.id)?.palm ?? this.p(a.id); if (f !== undefined && this.goesAlong(f) && !(its !== null && Math.hypot(its.x - at.x, its.y - at.y) < 13 * this.z) && Math.hypot(palm.x - at.x, palm.y - at.y) > Math.max(this.finger ? 11 : 0, 0.55 * this.palm(a.id)) && this.offPlates(f, at, [this.p(f.id)]) <= 0) return f.id; }
    // And beside the hand itself, where a finger still means it, the ship is meant where that is the nearer one.
    if (FIELDS && seen !== null) { const f = foeOf(v, handOf(v, seen)?.on ?? null), a = handOf(v, seen)!, its = this.toldAt(a); if (f !== undefined) { const p = this.p(f.id), beside = its !== null && Math.hypot(its.x - at.x, its.y - at.y) < 13 * this.z ? 0 : (this.fromHand(a, at)?.hand ?? 0); /* its number is the ship's, unless the hand itself lies there */ if (beside > 0 && this.goesAlong(f) && this.numberAt(v, at) === f.id) return f.id; return beside > 2 && this.goesAlong(f) && Math.max(0, Math.hypot(p.x - at.x, p.y - at.y) - this.ringOf(f)) < beside ? f.id : seen; } }
    if (fast !== null && (seen === null || (handOf(v, seen)?.on === fast && !(this.goesFree(seen, false) && this.onItsBack(handOf(v, seen)!, at))))) return fast; /* and one that is caught is the ship under the whole of its hand */ const its = seen === null ? null : this.shipUnder(v, handOf(v, seen)!, at); if (its !== null) return its; const sleeve = shown ? this.sleeveAt(v, at, fast !== null) : null; if (sleeve !== null) return sleeve; if (seen !== null) return seen;
    for (const a of v.arms) if (shown && this.works(v, a) && this.fromHand(a, at) !== null) continue; else if (a.on !== null || !this.trial) test(a.id, a.on === null ? 62 * this.z : 38 * this.z); else if (moves && this.overBay(a) === null) test(a.id, 62 * this.z, this.drawn.get(a.id)?.palm); /* or its number, beside its wrist */ if (this.trial) for (const a of v.arms) if (a.on !== null) test(a.id, 20 * this.z, this.toldAt(a) ?? undefined);
    if (this.trial) for (const a of v.arms) if (this.overBay(a) !== null) test(a.id, 36 * this.u);
    if (top === null && this.trial) top = this.seated(v, at, but);
    if (top === null && !this.trial && this.hot !== null && this.raised.has(this.hot)) test(this.hot, 62 * this.z, this.p(this.hot));
    // And where it is seen, if it is still on its way: her hands move along when one of them goes.
    if (top === null && !this.trial) for (const a of v.arms) if (a.on === null) test(a.id, 62 * this.z, this.p(a.id));
    // A container or a wreck with another hand lying over it is taken where it is nearer than that hand.
    for (const q of v.things) if (q.home === null) test(q.id, (/* only where it is seen: around it is the ship */ this.nested.has(q.id) ? 30 : 50) * this.z);
    const arm = shown && top === null ? this.armAt(v, at) : null; if (arm !== null) return arm;
    // So is a ship with hands along its hull.
    for (const f of v.foes) if (!this.felled.has(f.id) && this.grasped(f.id) !== undefined && handsOn(v, f.id).length > 0) test(f.id, 38 * this.z);
    if (top !== null) return top;
    // By its number a ship is had as well: a reader took a caught one there twice, and had nothing (2026-12-27).
    if (FIELDS && shown) { const its = this.numberAt(v, at); if (its !== null && !but.includes(its) && this.goesUp(its)) return its; }
    for (const [id, p] of this.incoming) test(id, 28 * this.z, p);
    for (const q of v.things) if (q.home !== null) { const p = this.trial ? this.o.her.place(this.liesAt(q.id) ?? "") : null; if (p?.wide === undefined || p.high === undefined) test(q.id, 26 * this.k); else if (top === null && !but.includes(q.id) && 2 * Math.abs(p.x - at.x) < p.wide && 2 * Math.abs(p.y - at.y) < p.high) top = q.id; }
    // A ship is met on all that is seen of it, and only then in its ring: that lies over the one beside it.
    const ship = top === null && this.trial ? this.hullAt(at, 0, (f) => !but.includes(f.id)) : null; if (ship !== null) top = ship.id; else {
      for (const f of v.foes) if (!this.felled.has(f.id)) test(f.id, this.radius(f.id) + 10 * this.z);
      for (const { slot } of v.comes ?? []) test(lateAs(slot), this.radius(lateAs(slot)) + 22 * this.z);
    }
    for (let r = 0; r < RIBS; r++) if (v.wounds[r]!.n > 0) test(`w${r}`, /* beside it stand pieces on her strip that are pointed at as well */ (this.grab === null && this.trial ? 28 : 50) * this.z);
    if (v.deck !== undefined) { test("d", 34 * this.z, this.pile(true)); test("o", 34 * this.z, this.pile(false)); }
    for (const id of this.people()) test(id, 34 * this.z, this.o.her.place(`person:${id.slice(1)}`) ?? undefined);
    // Where nothing else is, a ship is met a little beside its hull too: whoever took one by the fire at its tail had nothing (asked for so, 2026-12-24).
    if (top === null && this.trial) top = this.hullAt(at, 1.5 * ROOM * this.z, (f) => !but.includes(f.id))?.id ?? null;
    // "Goes out next turn" was pointed at, and nothing answered (2026-12-22).
    if (top === null && this.grab === null && this.watches(v) && Math.abs(at.x - this.window.x) < 90 * this.z && at.y > this.window.y - 50 * this.z && at.y < this.window.y + (this.phone ? 48 * this.z + 30 : 96 * this.z)) return "city";
    return top;
  }
  /** The container or the wreck in a hand of hers that is seen here: all of it but where that hand lies on it and is the nearer of the two. */
  private boxAt(v: Fight, at: Spot): string | null {
    const { z } = this; return v.things.filter((q) => q.home === null && (q.kind === "crate" || q.kind === "wreck" || q.kind === "shell") && !this.nested.has(q.id) && !this.drags(q.id)).flatMap((q) => {
      const by = handsOn(v, q.id), p = this.p(q.id), [wide, high] = q.kind === "crate" ? [this.crate(q.id), this.deep(q.id)] : q.kind === "wreck" ? [78 * z, 64 * z] : [44 * z, 88 * z], x = Math.abs(at.x - p.x), y = at.y - p.y; if (by.length === 0 || x > wide / 2 || Math.abs(y) > high / 2) return [];
      return by.some((a) => { const palm = this.drawn.get(a.id)?.palm ?? this.p(a.id); return (this.fromHand(a, at)?.hand ?? Infinity) <= 0 && Math.hypot(at.x - palm.x, at.y - palm.y) <= Math.hypot(x, y) + 6 * z; }) ? [] : [{ id: q.id, far: x + Math.abs(y) }];
    }).toSorted((a, b) => a.far - b.far)[0]?.id ?? null;
  }
  /** Whether it holds a container or a wreck, which it can be pulled off as off a ship. */
  private carriesOne(v: Fight, a: Hand): boolean { const q = thingOf(v, a.on); return q !== undefined && q.home === null && !this.drags(a.id); }
  /** Whether this hand is at work on a ship or on her wound. */
  private works(v: Fight, a: Hand): boolean { return a.on !== null && (isWound(a.on) || foeOf(v, a.on) !== undefined) && !this.drags(a.id); }
  /** How far this is from a hand at work as it is seen, as if it were not lifted by being pointed at: else it would slip from under the pointer. */
  private fromHand(a: Hand, at: Spot): { readonly hand: number; readonly arm: number; readonly palm: number } | null { const up = this.raised.get(a.id); return this.arms.off?.(a.id, up === undefined ? at : { x: at.x + up.x, y: at.y + up.y }) ?? null; }
  /** The hand at work that is seen here, from its fingers to its wrist, or whose number this is. Of two that lie on one another it is the one whose middle is nearer. */
  private handAt(v: Fight, at: Spot): string | null {
    const z = this.z, near = v.arms.flatMap((a) => {
      if (!this.works(v, a) && !this.carriesOne(v, a) && (handOf(v, a.on) === undefined || this.drags(a.id))) return [];
      const q = this.fromHand(a, at), its = this.toldAt(a); if (q === null) return [];
      const number = its !== null && Math.hypot(its.x - at.x, its.y - at.y) < 13 * z, r = this.drawn.get(a.id), /* of a chain each is had by its middle, also where its picture is open there: the thin one between two broad ones was never met */ mid = r?.link === undefined ? null : Math.hypot(r.palm.x - at.x, r.palm.y - at.y), off = number || (mid !== null && mid < 1.4 * r!.size) ? 0 : q.hand - (this.hot === a.id ? 5 * z : 0);
      return off > (this.finger ? 15 : 6) * z ? [] : [{ id: a.id, off: Math.max(0, off), palm: number ? -1 : (mid ?? q.palm) }];
    }), least = Math.min(...near.map((q) => q.off));
    const [first, ...rest] = near.filter((q) => q.off === least).toSorted((a, b) => a.palm - b.palm); if (first === undefined) return null;
    /* seven hands lay on one ship 9 px apart, and the finger had one that was done instead of the one beside it that was to act (a player on a phone, 2026-12-28): of palms that a finger cannot tell apart it is one that can still act */ const done = (id: string): boolean => handOf(v, id)?.acted === true, other = this.finger && first.palm >= 0 && done(first.id) ? rest.find((q) => q.palm - first.palm < FINGER && !done(q.id) && this.legalFor(q.id).length > 0) : undefined;
    return (other ?? first).id;
  }
  /** How far this is up from the middle of a hand towards its fingers, and how far its wrist is down from there. */
  private alongHand(a: Hand, at: Spot): { readonly up: number; readonly wrist: number } {
    const p = this.drawn.get(a.id)?.palm ?? this.p(a.id), w = this.arms.along?.(a.id, 0) ?? p, wrist = Math.hypot(p.x - w.x, p.y - w.y) || 1; return { up: ((at.x - p.x) * (p.x - w.x) + (at.y - p.y) * (p.y - w.y)) / wrist, wrist };
  }
  /** The caught ship that this hand lies on, where the hand itself is, down to its wrist: what lies on such a ship is the ship, and the hand has its arm. */
  private shipUnder(v: Fight, a: Hand, at: Spot): string | null {
    const f = foeOf(v, a.on), its = this.toldAt(a); if (f === undefined || !this.o.rules.caught(v, f) || !this.goesAlong(f) || (its !== null && Math.hypot(its.x - at.x, its.y - at.y) < 13 * this.z)) return null;
    const { up, wrist } = this.alongHand(a, at); return up > -0.6 * wrist ? f.id : null;
  }
  /** Whether this is on the hand itself from its knuckles down. Its fingers lie on the ship and are that: on a phone nothing else was left to take a small one by. */
  private onItsBack(a: Hand, at: Spot): boolean {
    const { up } = this.alongHand(a, at);
    /* pointed at it rises off the ship a little, and is still what is pointed at */ const hot = this.hot === a.id && this.grab === null ? 1 : 0; return (this.fromHand(a, at)?.hand ?? Infinity) <= 16 * hot * this.z && up <= (0.3 + 0.75 * hot) * this.palm(a.id);
  }
  /** The hand whose arm this is, just below the ring of a ship that can itself be taken somewhere. That is where such a hand is pulled off, so its place there is broad, as broad as a finger, and comes before all that lies behind it (reported 2026-12-24: the way to move the hand has to be as near as the way to throw). `ring`: in the ring of another ship it is that ship but where the arm itself is seen. */
  private sleeveAt(v: Fight, at: Spot, ring: boolean): string | null {
    const { z } = this, wide = ring ? 0 : this.finger ? 21 : 12 * z, long = Math.max(48, 84 * z);
    return v.arms.flatMap((a) => {
      const f = this.works(v, a) ? foeOf(v, a.on) : undefined; if (f === undefined || !this.goesAlong(f)) return [];
      const p = this.p(f.id), out = Math.hypot(p.x - at.x, p.y - at.y) - this.ringOf(f), q = out < 0 || out > long || at.y < p.y ? null : this.fromHand(a, at), far = q === null ? Infinity : Math.min(q.arm, q.hand);
      return q === null || far > wide ? [] : [{ id: a.id, far, palm: q.palm }];
    }).toSorted((a, b) => a.far - b.far || a.palm - b.palm)[0]?.id ?? null;
  }
  /** The hand at work whose arm is seen here. Where the arm passes another ship, that ship is meant. */
  private armAt(v: Fight, at: Spot): string | null {
    const far = this.finger ? 18 : 6 * this.z, [near] = v.arms.flatMap((a) => { const arm = this.works(v, a) || this.carriesOne(v, a) ? this.fromHand(a, at)?.arm : undefined; return arm === undefined || arm > far ? [] : [{ a, arm }]; }).toSorted((p, q) => p.arm - q.arm);
    if (near === undefined) return null;
    const over = this.hullAt(at, 0); return over === null || over.id === near.a.on ? near.a.id : null;
  }
  /** What lies under the pointer beneath the hand that is dragged and what it holds. */
  private beneath(): string | null { const g = this.grab; return g === null ? null : this.under(this.mouse, g.id, g.by, g.hand, g.load, ...(g.load === null || this.lift !== g.load ? [] : handsOn(this.view as Fight, g.load).map((a) => a.id))); }
  /** A finger is on the board, and not a mouse. */
  finger = false;
  move(at: Spot): void { if (this.early !== null) { this.early.now = at; return; } const { onIcon } = this; if (onIcon !== null && Math.hypot(at.x - onIcon.x, at.y - onIcon.y) > 9) { this.onIcon = null; this.mouse = onIcon; const its = this.touched?.id; this.touched = null; if (!this.busy) this.takesUp(onIcon, its); } this.raw = at; if (this.grab === null || Math.hypot(at.x - this.mouse.x, at.y - this.mouse.y) > TREMBLES) this.mouse = at; this.pulledAt(at); this.stir(); if (this.rested !== null && Math.hypot(at.x - this.rested.x, at.y - this.rested.y) > 7) this.rested = null; if (this.grab !== null && Math.hypot(at.x - this.grab.from.x, at.y - this.grab.from.y) > 9) this.grab.moved = true; if (this.grab !== null && this.offWhat() !== null) this.grab.away = true; }
  /** A hand that is pulled while the last act is still played. It was not taken up, and nothing came of the pull but the words of the ship it ended on (a player on a phone, 2026-12-27): it goes up as soon as the board is free, and if it was let go of already it goes there then. `done`: where that was. */
  private early: { readonly id: string; readonly at: Spot; readonly since: number; now: Spot; done: Spot | null } | null = null; private falls_: { readonly to: Spot; readonly since: number; seen: number } | null = null;
  /** Asked once in every picture. What it goes to is lit before it goes. */
  private takesEarly(): void {
    if (this.falls_ !== null) { if (this.grab === null) this.falls_ = null; else if (++this.falls_.seen > 2 && this.now - this.falls_.since > 0.06) { const { to } = this.falls_; this.falls_ = null; this.up(to); } return; }
    const { early } = this; if (early === null || this.busy || this.shown === null || this.shown.legal.size === 0) return; this.early = null;
    const { id, at, now, done, since } = early, pulled = Math.hypot(now.x - at.x, now.y - at.y) > 9; if ((done !== null && (!pulled || this.now - since > 2.5)) || this.shown.see.over !== null || this.grab !== null || !this.goesUp(id)) { if (done === null) this.move(now); return; }
    this.home = this.layout(this.view as Fight); this.mouse = this.raw = at; this.takesUp(at, id); if (this.grab === null) return; this.move(now); if (done !== null) this.falls_ = { to: done, since: this.now, seen: 0 };
  }
  down(at: Spot): void {
    if (this.falls_ !== null) { const { to } = this.falls_; this.falls_ = null; this.up(to); }
    if (this.playing !== null && this.first_ === null && this.entry === null && this.grab === null && this.shown !== null) { const id = this.under(at); this.early = null; if (id !== null && (handOf(this.view as Fight, id) !== undefined || this.goesUp(id))) { this.leave(); this.early = { id, at, since: this.now, now: at, done: null }; return; } }
    this.early = null; this.move(at); if (this.first_ !== null) return this.hastens();
    if (this.busy || this.shown === null || this.shown.see.over !== null) return;
    this.refusal = null;
    // Pressed like a button: it goes off as the press ends on it, and one that slides off it has done nothing.
    if (this.grab === null) { const sign = this.onSign(); if (sign !== null) { this.signDown = sign.key; return; } }
    this.home = this.layout(this.view as Fight);
    // What was picked up by a press and is pressed again is pulled from there like anything else; pressed once more without a pull it is put down.
    if (this.grab?.stuck === true) { const g = this.grab, on = this.over() !== null ? null : this.under(at); if (on === null || ![g.by, g.id, g.hand, g.load].includes(on)) { /* a finger may be there to read: a tap does it, and one that rests leaves the hand up (found on a phone, 2026-12-26) */ if (this.finger) this.fingerAt = { at, since: this.now }; else this.release(); return; } this.grab = null; this.takesUp(at, on); this.regrabbed(); return; }
    // The sign of taking back can be tapped itself, and a hand that can go back is meant where it is nearer than the icon beside it (asked for so, 2026-12-24).
    const sign = this.iconic ? this.iconAt(at) : undefined, its = sign?.icon === "back" ? sign.id : null, below = this.under(at), off = (x: number, y: number): number => Math.hypot(at.x - x, at.y - y);
    if (this.finger && sign !== undefined && (its !== null || below === null || handOf(this.view as Fight, below) === undefined || this.backFor(below) === null || off(this.p(below).x, this.p(below).y) > off(sign.x + sign.w / 2, sign.y + sign.h / 2))) { this.onIcon = at; if (its !== null) this.touched = { id: its, at: this.now }; return; }
    this.takesUp(at, its ?? below);
  }
  /** Where a finger came down, and when, while a hand that was picked up by a tap waits for its goal. */
  private fingerAt: { readonly at: Spot; readonly since: number } | null = null;
  /** What such a finger rests on, for so long that it is read and nothing is done there. */
  private get reading(): string | null { const q = this.fingerAt; return q === null || this.grab === null || this.now - q.since <= READS || Math.hypot(this.mouse.x - q.at.x, this.mouse.y - q.at.y) > 9 ? null : this.under(this.mouse, this.grab.by, this.grab.hand, this.grab.load); }
  private regrabbed(): void { if (this.grab !== null) this.grab.again = true; }
  /** What is pressed and nobody can take up. */
  private tugged: { readonly id: string; readonly at: Spot } | null = null;
  private pulledAt(at: Spot): void {
    const { tugged } = this; if (tugged === null || Math.hypot(at.x - tugged.at.x, at.y - tugged.at.y) < 14 * this.k) return;
    this.tugged = null; const no = this.refuses(tugged.id, tugged.id); if (no !== null && no.text !== "") { this.refusedAt = this.now; this.refusal = { what: "", at: tugged.id, ...no }; }
  }
  /** Where a finger came down on an icon. A tap there has it explained; pulled from there it takes up what lies under the icon: a hand among the icons of its ship could not be moved by a finger at all (found on a phone's page, 2026-12-24). */
  private onIcon: Spot | null = null;
  private takesUp(at: Spot, id = this.under(at)): void {
    if (id !== null && !this.goesUp(id)) {
      // A hand that can do nothing now says why, each time it is pulled at.
      const hand = handOf(this.view as Fight, id) !== undefined, no = hand ? this.refuses(id, id) : null; /* and a thing or a ship once it is pulled: pressed, it is only read */ this.tugged = hand ? null : { id, at };
      if (no !== null && no.text !== "") { this.refusedAt = this.now; this.refusal = { what: "", at: id, ...no }; }
      this.o.say({ t: "refused", id });
    }
    if (id !== null && this.goesUp(id)) { this.take(id, false, false); const g = this.grab as NonNullable<typeof this.grab>, v = this.view as Fight, q = this.isStowed(g.id) ? undefined : (foeOf(v, g.id) ?? (this.finger ? undefined : thingOf(v, g.id))); g.start = { ...at, r: this.room(id, at) }; const has = q ?? (g.alone ? foeOf(v, handOf(v, g.id)?.on ?? null) : undefined); if (has !== undefined && this.trial) { const p = this.p(has.id); g.beside = { x: at.x - p.x, y: at.y - p.y }; } if (g.id === g.hand && this.trial && (g.alone || foeOf(v, handOf(v, g.id)?.on ?? null) !== undefined)) { const p = this.p(g.id); g.palm = { x: p.x - at.x, y: p.y - at.y }; } }
  }
  /** The act that was shown last, and where the pointer was then. */
  private told_: { readonly since: number; readonly at: Spot; readonly m: Move | null } | null = null; /** While it is let go of: that act, not asked for again, for what lies there may have moved a little since. */ private sure: { readonly m: Move | null } | null = null;
  up(to: Spot): void { if (this.early !== null) { /* of a turn that was ended only a hand that is still held is taken up after it */ if (this.shown?.played?.key === "end") this.early = null; else this.early.now = this.early.done = to; return; } this.letAt = to; try { this.ends_(to); } finally { this.sure = null; } }
  private ends_(to: Spot): void {
    // What was shown is what is done: a finger that lifts goes on by some pixels, and what it let go of went to what lay there, with the words of another before it (reported 2026-12-27).
    const shown = this.grab !== null && this.told_?.since === this.grab.since && Math.hypot(to.x - this.told_.at.x, to.y - this.told_.at.y) <= (this.finger ? 18 : 7) ? this.told_.at : null, at = shown ?? to;
    this.move(at); this.tugged = null; if (shown !== null && this.grab?.moved === true) this.sure = { m: this.told_!.m };
    if (this.signDown !== null) { const key = this.signDown; this.signDown = null; if (this.onSign()?.key === key) this.send(key); return; }
    if (this.fingerAt !== null) { const { at: from, since } = this.fingerAt, reads_ = this.now - since > READS && Math.hypot(at.x - from.x, at.y - from.y) <= 9; this.fingerAt = null; if (this.grab !== null && !reads_) this.release(); return; }
    const taps = this.touched === null ? null : this.pressed(); this.touched = this.onIcon = null;
    if (this.grab === null) { if (taps !== null) this.send(taps.key); return; }
    // A press without a pull picks up; the next press puts down.
    if (!this.grab.moved && !this.grab.stuck && this.pressed() === null) {
      // A finger that rested on it has read what it is, and holds nothing: the next pull at it did nothing and said nothing (reported 2026-12-26).
      if (this.grab.again === true || (this.finger && this.now - this.grab.since > READS)) { this.grab = null; this.rested = this.mouse; return; }
      this.grab.stuck = true; this.grab.moved = false; return;
    }
    if (!this.grab.stuck) this.release();
  }
  private release(): void {
    if (this.nevermind() && this.over() === null) { this.grab = null; this.rested = this.mouse; this.o.say({ t: "laid" }); return; }
    const m = this.over(), on = m === null ? null : this.boundFor(), toss = this.tossed(), no = m === null ? (this.refused() ?? (toss === null ? this.missed() : null)) : null;
    this.grab = null; this.rested = this.mouse;
    if (m?.verb === "throw" && this.pos.has(m.who)) { const { x, y } = this.p(m.who); this.poised = { id: m.who, at: { x, y }, since: this.now }; }
    if (on !== null && this.shown !== null) this.follows = { ...on, see: this.shown.see, id: (m!.verb === "put" ? m!.who : m!.to) as string };
    if (m !== null) return this.send(m.key);
    // A hand that throws hands, brought to another: that one is taken up, and goes to a ship with the next press.
    if (toss !== null) return this.take(toss, true, true, "throw");
    if (no !== null) { this.refusedAt = this.now; this.refusal = { what: "", at: no.to, text: no.text, light: no.light, ...(no.to === "" || no.to[0] === "r" ? { spot: this.mouse } : {}) }; this.o.say({ t: "refused", id: no.to }); }
    if (no?.to[0] !== "a") this.o.say({ t: "homes" });
  }
  /** An open hand that can do nothing now and is pressed closes, once (asked for so, 2026-12-23). */
  private closes(id: string): number { const t = (this.now - this.refusedAt) / 0.35; return this.o.calm || this.refusal?.at !== id || t >= 1 || handOf(this.view as Fight, id)?.on !== null ? 0 : 0.8 * Math.sin(Math.PI * t); }
  /** In the lesson one order is open, and what the rules say against another is not true there: "Take the container on top first." stood under a hand on its way to the ship, and none could be taken (2026-12-23). The lesson's own sentence says what to do. */
  private refuses(who: string, to: string): Refusal | null { const v = this.view as Fight; const back = handOf(v, who) === undefined ? null : this.backFor(who); return leads() ? null : this.o.rules.refuses(/* a hand that can take its act back is told what else is in the way */ back !== null && back.moves.length > 0 ? back.state : v, who, to); }
  /** What is under the pointer and will not take what is brought to it, why, and what to do instead. */
  private refused(): (Refusal & { readonly to: string }) | null {
    if (this.ground !== null) return this.refusedHere();
    const g = this.grab, v = this.view as Fight, to = g === null ? null : (this.beneath() ?? this.hullAt(this.mouse, ROOM * this.z)?.id ?? null);
    const on = this.boundFor(); if (on?.no != null) return { to: on.to, text: on.no, light: [] };
    const hauls = this.hauledTo(), its = hauls === undefined || g === null ? null : this.refuses(g.hand as string, `r${hauls}`); if (its !== null) return { to: `r${hauls}`, ...its };
    if (g === null || to === null || this.nevermind()) return null;
    // Out of its cubicle, and no hand is there that takes it.
    if (this.isStowed(g.by) && this.whoTakes(g.by) === null) { const no = this.refuses(g.by, g.by); return no === null || no.text === "" ? null : { to: g.by, ...no }; }
    // Of a hand that is pulled alone it is the hand that is spoken of, and not what it holds.
    const no = (g.load === null || g.id === g.hand ? null : this.refuses(g.load, to)) ?? this.refuses(g.hand ?? g.id, to);
    // Nothing that is brought to something else ends without a word (2026-12-26).
    if (no === null && g.moved && !leads() && ![g.by, g.id, g.hand, g.load, handOf(v, g.hand)?.on].includes(to)) return { to, text: g.id === g.hand ? "Pull it to a ship, a wound or a container." : "Bring it to a ship, or to a bay.", light: [] };
    return no === null || no.text === "" ? null : { to, ...no };
  }
  /** The same by the field: what is meant there, and why nothing comes of it. */
  private refusedHere(): (Refusal & { readonly to: string }) | null {
    const g = this.grab, f = this.field, own = this.ground?.up.own ?? null, /* right over something that drifts it is that one, also where the sky behind it is a ship's, or nobody's: a hand that had stowed was pulled to a second wreck after the fight, and no word came (2026-12-27) */ lies_ = g === null || g.hand === null || f?.move != null ? undefined : thingOf(this.view as Fight, this.beneath()), to = lies_ !== undefined && lies_.home === null && lies_.id !== own ? lies_.id : (f?.on ?? null);
    // Let go of beside her, and it is in more than one hand.
    if (g !== null && g.moved && f?.key === "home" && this.ground?.up.what === "load" && handsOn(this.view as Fight, g.by).length > 1 && !this.nevermind()) return { to: "", text: "More than one hand holds it. Pull one off by its arm.", light: handsOn(this.view as Fight, g.by).map((a) => a.id) };
    // Out of its cubicle, and no hand is there that takes it.
    if (g !== null && !this.nevermind() && this.inNoHand(g.by) && this.whoTakes(g.by) === null) { const no = this.refuses(g.by, g.by); return no === null || no.text === "" ? null : { to: g.by, ...no }; }
    if (g === null || to === null || f?.move != null || to === own || this.nevermind()) return null;
    if (this.inNoHand(g.by)) { const on = this.boundFor(); if (on === null || on.no === null) return null; return { to: on.to, text: on.no, light: [] }; }
    const v = this.view as Fight, up = thingOf(v, g.by) ?? foeOf(v, g.by); if (up !== undefined && to === `r${up.rib}`) return null;
    const no = (g.load === null || (g.id === g.hand && to !== "n") ? null : this.refuses(g.load, to)) ?? this.refuses(g.hand ?? g.id, to);
    if (no !== null && no.text !== "") return { to, ...no };
    return g.moved && !leads() ? { to, text: g.id === g.hand ? "Pull it to a ship, a wound or a container." : "Bring it to a ship, or to a bay.", light: [] } : null;
  }
  /** Let go of where there is nothing at all: why nothing came of it. Brought back to where it was taken up, it was only put down again. */
  private missed(): (Refusal & { readonly to: string }) | null {
    if (this.ground !== null) return null;
    const g = this.grab, slot = g === null ? undefined : this.home.get(`slot${g.hand ?? g.id}`);
    const rib = this.column(this.carried);
    if (g === null || !g.moved || Math.hypot(this.mouse.x - g.from.x, this.mouse.y - g.from.y) < (rib === null ? 90 : 40) * this.z || (slot !== undefined && this.mouse.y > slot.y - 60 * this.k) || this.beneath() !== null) return null;
    const to = rib !== null ? `r${rib}` : /* near a ship it is of that one that is spoken */ (this.hullAt(this.mouse, REACHES * this.k)?.id ?? ""), no = this.refuses(g.load ?? g.hand ?? g.id, to);
    return no === null || no.text === "" ? null : { to, ...no };
  }
  /** The other hand under the pointer that the one brought to it can throw. */
  private tossed(): string | null {
    const v = this.view as Fight, a = this.grab === null ? undefined : handOf(v, this.grab.by), to = this.beneath();
    return a !== undefined && to !== null && handOf(v, to) !== undefined && this.o.rules.tosses(a) && this.moves.some((m) => m.who === to && m.verb === "throw") ? to : null;
  }
  private send(key: string): void { if (this.busy || (this.shown?.legal.has(key) !== true && !this.stowing.has(key) && (takesBack(key) === null || this.shown?.since === undefined))) return; if (key !== "end") learnt("move"); if (key.startsWith("throw:f")) learnt("fling"); /* what it costs was said while it was in the hand */ if (key.startsWith("throw:c")) learnt("cargo"); if (key.startsWith("move:")) { learnt("holds"); learnt("frees"); if (thingOf(this.shown?.see as Fight, key.split(":")[2])?.kind === "crate") learnt(PULLS_OVER); } if (key.startsWith("stow:")) learnt("wreck shown"); this.o.act(key); }
  /** Somebody is there: nothing needs showing. */
  private stir(): void { this.sat = 0; if (this.lesson !== null && this.now - this.lesson.from > 0.4) this.lesson = null; }
  /** The line of teaching has been read. */
  heard(): void { /* a finger that takes the line away has the ship it spoke of say all of itself */ if (this.finger && this.said !== null && foeOf(this.view as Fight, this.said.at) !== undefined) this.mouse = this.p(this.said.at); this.refusal = null; if (this.said?.what === TAKES_A_SHIP) return; if (this.said !== null && oncePerFight(this.said.what)) saidNow(this.said.what, -1); else if (this.said !== null) learnt(this.said.what); this.said = null; this.o.note(null); }
  /** The mouse is on the yellow line: the ship it speaks of says all of itself, and the line stays (asked for so, 2026-12-24). */
  onNote = false;
  leave(): void { if (this.grab === null || this.grab.stuck) this.mouse = { x: -999, y: -999 }; }
  cancel(): boolean { const had = this.grab !== null; this.early = this.falls_ = null; this.tugged = null; this.signDown = null; this.grab = this.onIcon = this.touched = this.fingerAt = null; return had; }
  /** The other button: the hand under the pointer lets go, or all that hold the thing under it. */
  other(at: Spot): void {
    if (this.busy) return;
    if (this.cancel()) return;
    this.home = this.layout(this.view as Fight);
    const id = this.under(at), v = this.view as Fight;
    if (id === null) return;
    const hand = handOf(v, id) ?? handsOn(v, id).at(-1);
    if (hand !== undefined) this.send(`drop:${hand.id}`);
  }
  /** Point where, press who: the pointer is on something and the number of a hand is pressed, and that hand goes there; what it holds it throws at that ship, sets before that bay, or brings in (the owner, 2026-12-27: "Maybe some hotkeys + if you hover over something?"). Where the pointer is on nothing the hand is taken up, and the pointer has it. */
  point(n: number): void {
    this.letAt = null; const a = this.byNumber(n), here = a === undefined || this.busy || (this.grab !== null && this.grab.keyed !== true) ? null : this.offer(a); learnt(BY_KEYS);
    if (here === null || (here.asks !== undefined && this.grab === null)) return this.pick(n);
    this.grab = null; if (here.no !== undefined) { this.refusedAt = this.now; this.refusal = { what: "", at: a!.id, text: here.no, light: [] }; this.o.say({ t: "refused", id: a!.id }); return; } if (here.done === true) return this.saysNo(a!.id); if ((here.says !== undefined || here.sure === true) && here.move !== null && TAKES_HOLD.has(here.move.verb)) return this.send(here.move.key); this.take(here.by, false, true); this.release();
  }
  /** What the thing under the pointer is, that a hand holds or that drifts: it is brought in, or says why not. False: there is none. */
  bringsIn(): boolean {
    const v = this.view as Fight, id = this.busy || this.grab !== null ? null : this.under(this.mouse), q = thingOf(v, id) ?? thingOf(v, handOf(v, id)?.on); if (q === undefined || q.home !== null || !FIELDS || !this.trial) return false;
    learnt(BY_KEYS); if (!this.goesUp(q.id)) { const no = this.refuses(q.id, q.id); if (no !== null && no.text !== "") { this.refusedAt = this.now; this.refusal = { what: "", at: q.id, ...no }; } return true; }
    const at = this.mouse, into = this.woundAt(2), bays = [0, 1, 2, 3, 4].map((i) => this.frontOf(i).x); this.take(q.id, false, true); this.mouse = { x: Math.max(Math.min(...bays), Math.min(Math.max(...bays), at.x)), y: into.y }; this.release(); this.mouse = this.rested = at; return true;
  }
  /** What this hand would do with the pointer where it is: with what it holds, and only where that can go nowhere by itself, or is a ship that can't go there, itself. `move` null: it is meant there and can't. Null: the pointer is on nothing it could have to do with. */
  /** Whether a part that lives by its chain is in the one this hand is in: there each new hand is for the chain. */
  private isForChains(v: Fight, b: Hand): boolean { let on: Hand | undefined = b; for (let i = 0; i < 60 && on !== undefined; i++) { if (CHAINS.has(on.card)) return true; on = handOf(v, on.on); } return false; }
  /** Whether it is in a chain of so many hands that one can't point at a single one of them any more. */
  private isLong(v: Fight, a: Hand): boolean { let root = a, n = 1; for (let i = 0; i < 60; i++) { const next = handOf(v, root.on); if (next === undefined) break; root = next; } const all = new Set([root.id]); for (let more = true; more; ) { more = false; for (const q of v.arms) if (q.on !== null && all.has(q.on) && !all.has(q.id)) { all.add(q.id); more = true; } } n = all.size; return n >= 8; }
  /** The last hand of the chain that this one is in; none: it is in no chain. With the pointer resting on a chain each number adds its hand at the end: so four keys make it four hands longer (2026-12-27). */
  private endOf(v: Fight, a: Hand | undefined): Hand | undefined {
    if (a === undefined || (handOf(v, a.on) === undefined && !v.arms.some((q) => q.on === a.id))) return undefined;
    const deep = (q: Hand, n = 0): { readonly q: Hand; readonly n: number } => (n > 60 ? { q, n } : v.arms.filter((h) => h.on === q.id).map((h) => deep(h, n + 1)).reduce((best, x) => (x.n > best.n ? x : best), { q, n })); return deep(a).q;
  }
  private offer(a: Hand): { readonly by: string; readonly move: Move | null; readonly says?: string; /** It is this act whatever the pointer is on. */ readonly sure?: true; /** Why not. */ readonly no?: string; readonly done?: true; /** There are several, and none is what it is usually for: the hand comes up, and they beside it. */ readonly asks?: readonly Choice[] } | null {
    if (!FIELDS || !this.trial || this.mouse.x < 0 || this.mouse.y < this.bar) return null;
    // Whoever points at a chain and presses the number of a hand in it means another: it tore the whole of it apart.
    const at = handOf(this.shown!.see, this.under(this.mouse)), root = (q: Hand | undefined): string | null => { let on = q; for (let i = 0; i < 60; i++) { const next = handOf(this.shown!.see, on?.on ?? null); if (next === undefined) break; on = next; } return on?.id ?? null; };
    if (at !== undefined && a.on !== null && (a.id !== at.id || this.shown!.see.arms.some((q) => q.on === a.id)) && root(at) === root(a)) return { by: a.id, move: null, no: "That hand is in this chain already." };
    const v = this.shown!.see, has = thingOf(v, a.on) ?? foeOf(v, a.on), goes = has !== undefined && (thingOf(v, a.on)?.home ?? null) === null && this.moves.some((m) => m.who === has.id && ["throw", "put", "stow"].includes(m.verb));
    for (const by of goes ? (foeOf(v, a.on) === undefined ? [has.id] : [has.id, a.id]) : [a.id]) {
      const q = this.asIf(by); if (q === null) continue; const f = fieldAt(q.g, q.up, this.mouse); if (f === null || !this.isOn(q.g, f)) continue;
      // What is done a number never takes back: that is Undo's (2026-12-27: a hand had thrown for 9, and its number gave the ship the 9 back).
      if (f.move?.key.startsWith(TAKE_BACK) === true) return { by, move: null, done: true };
      const it = by === a.id ? this.several(q) : null, end = a.on !== null || it === null ? undefined : this.endOf(v, handOf(v, it.of)), on = end === undefined ? undefined : q.up.moves.find((m) => m.to === end.id && TAKES_HOLD.has(m.verb));
      if (end !== undefined && on !== undefined) return { by, move: on, says: `Hold the ${this.o.rules.name(end).replace(/^The /, "")}` };
      if (f.move !== null || it !== null || (goes && foeOf(v, a.on) === undefined)) return { by, move: it !== null ? (it.choices[Math.max(0, it.now)]?.move ?? f.move) : f.move, ...(it === null || it.now < 0 ? {} : { sure: true as const }), ...(it !== null && it.choices.length > 1 && thingOf(v, handOf(v, it.of)?.on ?? null) !== undefined ? { asks: it.choices } : {}) };
    }
    return null;
  }
  /** Whether the pointer is on what is meant, and not only in the sky round it or under her. */
  private isOn(g: Ground, f: Field): boolean {
    if (f.key === "home" || f.key === "back") return false; const s = g.ships.find((x) => x.id === f.key.split("/")[0]), { x, y } = this.mouse; if (s !== undefined) return s.bay !== null || s.off(this.mouse) <= 0.3 * g.least;
    return f.key !== "stow" || (y < g.belly + 0.3 * g.least && x > Math.min(...g.bays) - 1.6 * g.pitch && x < Math.max(...g.bays) + 2.6 * g.pitch);
  }
  /** The fields as they would be with this up, asked for by a pointer that only points. */
  private asIf(by: string): { readonly g: Ground; readonly up: Up } | null {
    const see = this.shown!.see; if (this.guesses.see !== see || this.now - this.guesses.since > 1) this.guesses = { see, since: this.now, of: new Map(), says: this.guesses.see === see ? this.guesses.says : new Map() };
    let q = this.guesses.of.get(by); if (q !== undefined) return q; const { grab, grounds, still, kept, keptBy } = this; this.grab = null;
    try { if (this.goesUp(by)) { this.seizes(by, false, true, null, false); const { ground } = this; q = ground === null ? null : { g: ground.g, up: ground.up }; } else q = null; } finally { Object.assign(this, { grab, grounds, still, kept, keptBy }); }
    this.guesses.of.set(by, q); return q;
  }
  private guesses: { readonly see: Fight | null; readonly since: number; readonly of: Map<string, { readonly g: Ground; readonly up: Up } | null>; readonly says: Map<string, string> } = { see: null, since: 0, of: new Map(), says: new Map() };
  /** Its number was pressed, and it can do nothing: why. */
  private saysNo(id: string): void { const no = leads() ? null : this.o.rules.refuses(this.view as Fight, id, id); if (no !== null && no.text !== "") { this.refusedAt = this.now; this.refusal = { what: "", at: id, ...no }; this.o.say({ t: "refused", id }); } }
  pick(n: number): void {
    const a = this.byNumber(n);
    if (a === undefined || this.busy) return;
    const same = this.grab?.by === a.id;
    this.grab = null;
    if (same) return; if (!this.goesUp(a.id)) return this.saysNo(a.id);
    if (this.mouse.x < 0) this.mouse = { ...(this.home.get(`slot${a.id}`) ?? this.mouse) };
    this.take(a.id, true, true, null, true);
  }
  /** With a hand picked by its key: the pointer goes to the next place it may go. */
  step(by: 1 | -1): void {
    if (this.grab === null) return;
    const at = this.over(), spots = this.legalFor(this.grab.by).flatMap((m) => { const s = this.spot(m); return s === null ? [] : [{ m, s }]; }).sort((a, b) => a.s.x - b.s.x || a.s.y - b.s.y);
    if (spots.length === 0) return;
    const i = spots.findIndex((q) => q.m.key === at?.key), to = spots[(i + by + spots.length) % spots.length]!;
    this.mouse = { x: to.s.x, y: to.s.y };
    this.stepped = { key: to.m.key, at: this.mouse };
    this.o.say({ t: "over" });
  }
  /** What the arrow keys chose last, for as long as the pointer has not moved since: two goals at one place held them fast, and those behind could not be reached. */
  private stepped: { readonly key: string; readonly at: Spot } | null = null;
  confirm(): void { if (this.grab !== null) this.release(); }
  end(): void { this.cancel(); this.send("end"); }
  get holding(): boolean { return this.grab !== null; }
  /** What is felt under the pointer: a hand of hers, or what can be taken up. */
  get meets(): string | null { const id = this.busy || this.grab !== null || this.rested !== null ? null : this.under(this.mouse); return id !== null && (handOf(this.view as Fight, id) !== undefined || this.goesUp(id)) ? id : null; }
  /** A ship in the sky that is no part of a wall, stands at no bay and has no greater one's way of hanging there. */
  private hangsFree(f: Foe): boolean { return this.trial && !moved(f) && !this.great(f) && !DRAWN.has(f.kind) && f.kind !== HANGS && ROPES[f.kind] === undefined && this.keptIn(f); }
  private keptIn(f: Foe): boolean { const v = this.view as Fight; return !this.inGates(v, f) && !walled(v) && (this.hulls?.frame?.(f.kind) ?? null) === null; }
  /** The highest place a ship may have, for its ring to be seen whole, and the number on that. */
  private ceiling(f: Foe): number { return this.bar + this.radius(f.id) + 24 * this.z; }
  /** Whether what is under the pointer can be taken up. */
  get canTake(): boolean { const id = this.under(this.mouse); return !this.busy && id !== null && this.goesUp(id); }

  // ---- what would come of it ----
  private look(): NonNullable<Stage["outlook"]> {
    const { see, since } = this.shown as Shown, key = (this.over() ?? this.pressed())?.key ?? null, as = key ?? this.without()?.key ?? null;
    const on = key === null ? null : (this.boundFor()?.key ?? null);
    if (this.outlook === null || this.outlook.see !== see || this.outlook.key !== key || this.outlook.as !== as || (this.outlook.on?.key ?? null) !== on) {
      const { rules } = this.o, first = as === null ? null : tries(rules, see, since, as), next = first === null || on === null ? null : rules.tries(first.state, on), tried = first === null || next === null ? first : { state: next.state, events: [...first.events, ...next.events] }, then = tried?.state ?? see;
      this.outlook = { see, key, as, on: on === null || first === null || next === null ? null : { key: on, from: first.state, events: next.events }, then, tried: tried?.events ?? [], end: then.over === null ? rules.ends(then) : null };
    }
    return this.outlook;
  }

  // ---- every frame ----
  private readonly loop = (t: number): void => {
    if (this.gone) return;
    this.frame = requestAnimationFrame(this.loop);
    // The clock is the real one, so that a slow window shows fewer pictures and not a slower fight.
    const past = Math.max(0.001, t / 1000 - this.last), dt = this.halts(Math.min(0.5, this.turns(past))); this.sat = this.playing === null ? this.sat + Math.min(3, past) : 0; this.last = t / 1000; this.now += dt;
    if (!this.open || this.shown === null || this.view === null || document.hidden) return;
    this.takesEarly(); this.pops();
    // She is there first; where she cannot be drawn at all, the fight begins without her.
    // And she is there when she is seen: made anew she has no place at first, and then comes out of nothing in a third of a second, and her hands and containers stood in the sky without her (2026-12-23).
    const on = this.o.her.canvas(), nowhere = this.o.her.place("rib:2") === null, absent = this.o.her.coming() || (on !== null && (nowhere || (!this.beheld && +getComputedStyle(on).opacity < 0.9)));
    this.beheld = !absent;
    if (this.waited < 3 && (absent || nowhere)) { this.waited += past; return; }
    this.waited = Math.max(3, this.waited);
    // On a slow machine the ships are there before her: nothing of hers hangs in the sky meanwhile. A body that never comes is not waited for.
    this.missing = absent && this.waited < 25;
    if (this.missing) { this.waited += past; if (this.entry !== null) return; }
    this.playOn(); this.lands_(); this.takesOut();
    if (this.follows !== null && !this.busy && this.shown.see !== this.follows.see) { const { key } = this.follows; this.follows = null; this.send(key); }
    this.lets(this.view);
    this.moor(this.view);
    // It hits a little inside the edge of the hull: that gives.
    const v = this.places_(), { young } = this, { hit, off } = this.flights.go(this.now, dt, (id) => this.p(id), (id, to) => 0.62 * this.radius(to) + (this.tooled(id) ?? 0.4 * this.radius(id)), Math.min(120 * this.z, 0.13 * this.h), this.o.calm);
    hit.forEach((h) => { this.unspent.strikes(h.id, v.turn, this.p(h.id), h.way, this.astray.get(h.id)?.lean ?? 0); this.lands(h); });
    for (const { id, way } of off) { this.unspent.lets(id, this.p(id), this.astray.get(id)?.lean ?? 0, this.now); if (this.unspent.has(id)) continue; const q = this.pos.get(id); if (q !== undefined) { q.vx = -way.x * 520 * this.z; q.vy = -way.y * 520 * this.z; } }
    this.shownAt ??= t; this.returned &&= this.o.settles?.(this.shownAt) === true;
    this.passed = this.returned ? 9 : dt;
    this.nears(v, dt); const last = this.home, at = (this.home = this.layout(v)); this.shrinks = this.shrinks === null || this.o.calm ? this.shrunk : this.shrunk + (this.shrinks - this.shrunk) * Math.exp(-12 * dt); this.movesOn(v, at); this.growing(v, dt); const { pointer } = this, moved = { x: pointer.x - this.moused.x, y: pointer.y - this.moused.y }; this.moused = { x: pointer.x, y: pointer.y };
    if (this.cleared !== null) for (const [id, p] of at) at.set(id, this.outside(id, p));
    this.pushes(v, at); this.ducks(v, at); this.pulls(v, at);
    if (this.entry !== null) this.approaches(v, at, this.entry);
    this.comeOn();
    const out: (readonly [id: string, x: number])[] = [], away = this.holdsOff(dt), soon = this.o.calm || this.returned ? Infinity : dt;
    for (const [id, lies] of at) {
      const q = this.pos.get(id), on = handOf(v, id)?.on ?? null, to = (on !== null && this.flights.has(on) ? this.catches.get(id) : undefined) ?? lies, thrown = this.flights.at(id) ?? (on === null ? null : this.flights.grip(id, on, this.now));
      if (this.fleet?.has(id) === true) { const p = this.fleet.seen(id, to, this.now, this.air).at; this.pos.set(id, { ...p, vx: 0, vy: 0, /* it is shaken as it stops, and that fades: it stood there far too bright until the first move */ shake: Math.max(0, (q?.shake ?? 0) - dt * 3.4), seen: this.now }); continue; }
      const lands_ = q === undefined ? null : this.landed(id); if (q !== undefined && lands_ !== null) { const { from } = this.landing.get(id)!; Object.assign(q, { x: from.x + (to.x - from.x) * lands_.way, y: from.y + (to.y - from.y) * lands_.way, vx: 0, vy: 0, seen: this.now }); continue; }
      const sent = this.dive(id) ?? this.volley(id, to); if (q !== undefined && sent !== null) { Object.assign(q, sent, { vx: 0, vy: 0, seen: this.now }); continue; }
      // Whoever throws is still swinging when it lets go.
      if (q !== undefined && thrown !== null) { const speed = this.flights.speed(on !== null && this.flights.has(on) ? on : id); Object.assign(q, thrown, { vx: speed.x, vy: speed.y, seen: this.now }); continue; }
      if (q !== undefined && (this.due.get(id) ?? 0) > this.now && !this.towed(id)) { q.shake = Math.max(0, q.shake - dt * 3.4); q.seen = this.now; continue; }
      // What her hand hauls down goes no other way than that, and the hand with it: no spring is between them (asked for so, 2026-12-24).
      if (q !== undefined && (this.bringing.has(id) || this.sinks.has(id) || this.unspent.has(id))) { Object.assign(q, to, { vx: 0, vy: 0, shake: Math.max(0, q.shake - dt * 3.4), seen: this.now }); continue; }
      if (q !== undefined && on !== null && this.bringing.has(on) && /* it hangs still until it tears */ this.bringing.part(on, this.now) > 0) { const was = last.get(on), now = at.get(on); if (was !== undefined && now !== undefined) { q.x += now.x - was.x; q.y += now.y - was.y; } }
      // A new hand grows out of her.
      if (q === undefined && id[0] === "a" && !this.returned) out.push([id, to.x]);
      if (q === undefined) { this.pos.set(id, { ...(!this.returned && ((id[0] === "a" && !this.o.calm) || (young && lateSlot(id) === null && (thingOf(v, id)?.home ?? null) === null)) ? this.outside(id, to) : to), vx: 0, vy: 0, shake: 0, seen: this.now }); continue; }
      if (this.towed(id) || !v.arms.some((a) => a.on === id)) this.givers.lets(id, this.now);
      const held = this.givers.carried(id, to, this.now);
      if (away && foeOf(v, id) !== undefined) { /* the jolt it stopped with fades here too */ q.shake = Math.max(0, q.shake - dt * 3.4); q.seen = this.now; continue; }
      if (held !== null) { Object.assign(q, held, { vx: 0, vy: 0, shake: 0, seen: this.now }); continue; }
      if (this.towed(id) || (this.poised?.id === id && !(this.now - this.poised.since > (this.poised.until ?? Infinity))) || (on !== null && this.towed(on))) {
        // It goes with the pointer without lag; only where it is brought to something and stands at its edge it slides there. The way it goes tips it over.
        const had = last.get(id) ?? to, goes = { x: to.x - had.x, y: to.y - had.y }, /* where it is shown goes no further at once than the pointer: it is there with it. Where it is to be shown elsewhere now, for another place begins, it glides there: it jumped by some 50 px (counted 2026-12-27) */ along = Math.hypot(goes.x, goes.y) < 1.3 * Math.hypot(moved.x, moved.y) + 3 ? goes : moved, k = this.o.calm ? 0 : Math.exp(-dt / 0.08), x = to.x + (q.x + along.x - to.x) * k, y = to.y + (q.y + along.y - to.y) * k, tips = 1 - Math.exp(-dt * 14);
        q.vx += ((x - q.x) / dt - q.vx) * tips; q.vy += ((y - q.y) / dt - q.vy) * tips; q.x = x; q.y = y;
      }
      else if (this.o.calm || this.returned) { q.x = to.x; q.y = to.y; }
      /* until the ships are there she goes to her place, and what lies in her lies still in her */ else if (!this.came && (thingOf(v, id)?.home ?? null) !== null) Object.assign(q, { x: to.x, y: to.y, vx: 0, vy: 0 });
      else { // a spring with a little weight in it
        // What is on her goes with her as a blow moves her, and no spring is between them.
        const had = last.get(id); if (had !== undefined && (isWound(on ?? id) || (thingOf(v, id)?.home ?? null) !== null)) { const x = to.x - had.x, y = to.y - had.y; if (Math.hypot(x, y) < 40 * this.z) { q.x += x; q.y += y; } }
        // Nothing takes a piece of a ship along: it drifts where it goes.
        const slow = this.nested.has(id) || this.hulls?.level?.(foeOf(v, id)?.kind ?? "") === true, stiff = handOf(v, id) !== undefined ? (this.off.has(id) ? 34 : 210) : this.adrift.has(id) && this.going === null ? 7 : this.now - this.hurried < 0.5 ? 420 : /* stone does not hurry, and is not carried past its place */ slow ? (young || this.entry !== null ? 13 : 40) : young || this.entry !== null ? 24 : 120, damp = 2 * Math.sqrt(stiff) * (slow ? 1 : 0.82);
        const steps = Math.max(2, Math.ceil(dt / 0.02)); for (let i = 0; i < steps; i++) { const h = dt / steps; q.vx += ((to.x - q.x) * stiff - q.vx * damp) * h; q.vy += ((to.y - q.y) * stiff - q.vy * damp) * h; q.x += q.vx * h; q.y += q.vy * h; }
      }
      q.shake = Math.max(0, q.shake - dt * 3.4); q.seen = this.now;
    }
    // Before a boss nothing is heard, not even they.
    if (this.entry === null) out.sort((a, b) => a[1] - b[1]).forEach(([arm], n) => this.o.say({ t: "joins", arm, n, in: 1000 * Math.max(0, (this.due.get(arm) ?? 0) - this.now) }));
    // Whoever takes something up at once sees at once what it is worth. As the ships go it goes before them: a plate keeps to the edge of the page, and "6 to catch" stood there without its ship (2026-12-23).
    const fleet = this.fleet?.here(this.now), there = fleet?.all !== false && v.foes.every((f) => { const q = this.pos.get(f.id), to = at.get(f.id); if (this.fleet?.has(f.id) === true) return true; return q === undefined || to === undefined || Math.hypot(q.x - to.x, q.y - to.y) < 16 * this.z; });
    this.came ||= this.entry === null && ((fleet?.one ?? there) || (!young && this.now - this.hurried > 1.4)) && (this.o.her.falls?.() ?? Infinity) >= doorsLast(true);
    if (this.cleared !== null || this.hushed) this.legible = Math.max(0, this.legible - dt / (this.hushed ? 0.4 : 0.12));
    else if (this.entry?.written(this.now) === false) this.legible = 0;
    else if (this.legible > 0 || !young || this.grab !== null || there) this.legible = Math.min(1, this.legible + dt / 0.22);
    for (const g of this.givers.caught(this.now)) this.grows(g);
    // Each of the things she takes home is heard as it comes in, and each container on her back as it turns gold.
    this.bringsDown(v);
    if (this.going !== null) for (const id of this.going.out) if (/* it says so by itself */ !this.bringing.has(id)) { const { from, gold, out } = this.going, due = gold.get(id), q = this.p(id), to = at.get(id); if (due !== undefined ? this.now >= from + due : to === undefined || Math.hypot(q.x - to.x, q.y - to.y) < 30 * this.z) { out.delete(id); this.voice(due === undefined ? { t: "stow", id } : { t: "gold", id, n: [...gold.keys()].indexOf(id) }); } }
    for (const [id, q] of this.pos) if (q.seen !== this.now && this.now - q.seen > 1.2) this.pos.delete(id);
    this.strikes.ready(this.armed(v), soon); this.hauls.ready(this.takers(v), soon);
    this.strikes.follows((hand) => (handOf(v, hand) === undefined ? null : this.wrist(hand)), this.now); this.astray = this.hauls.away(this.now, this.strikes.away(this.now, this.place, this.z), this.place, this.z, (hand) => { if (this.playing !== null) { v.arms = v.arms.filter((a) => a.id !== hand); this.shorn.add(hand); } });
    this.astray = this.gulps.away(this.now, this.astray);
    this.astray = this.downs.away(this.now, this.astray); if (!this.o.calm) this.astray = adrift(v.foes.filter((f) => (f.still ?? 0) > 0 && f.kind !== HANGS && ROPES[f.kind] === undefined && handsOn(v, f.id).length === 0), this.now, this.astray);
    /* nor does one draw back under the bar before it strikes */ if (!this.busy) this.astray = new Map([...this.astray].map(([id, q]) => { const f = foeOf(v, id), to = at.get(id); return f === undefined || to === undefined || q.y >= 0 || !this.hangsFree(f) || this.towed(id) ? [id, q] : [id, { ...q, y: Math.min(0, Math.max(q.y, this.ceiling(f) - to.y)) }]; }));
    this.hushes(v); for (const { hand, on } of this.clasps.shut(this.now)) this.clasped(hand, on);
    for (const q of this.quills.strikes(this.now)) this.knocks(q);
    this.tightens(v); if (!this.o.calm) this.raises(this.sees(v), dt);
    if (this.flights.ids().length > 0) this.astray = new Map([...this.astray, ...this.flights.ids().map((id) => [id, { x: 0, y: 0, lean: this.o.calm ? 0 : this.flights.lean(id, this.now), how: 1 }] as const)]);
    if (pace.ratio() !== this.dots) this.sharp();
    this.draw(v); this.victory?.draw();
    pace.drew();
  };
  /** How hard this hand presses what it holds: by itself, or with all that hold it. */
  private pressing(a: Hand): number { return a.on === null ? 0 : this.clasps.pull(this.clasps.alone(a.id) ? a.id : a.on, this.now, true); }
  /** As a hull so large gives to her hands. A wall gives hardly, and they press it from below: by its size they came through it, and lay across their own arms (seen 2026-12-24). */
  private soft(id: string): number { return this.kindOf(id) === HANGS ? 70 * this.k : this.radius(id); }
  /** Hands that press a ship are nearer to it, and it comes to them: that much are they out of their places. */
  private tightens(v: Fight): void {
    const all = this.clasps.pressed().flatMap((id) => { const hands = handsOn(v, id); if (hands.length === 0) return []; const how = this.clasps.pull(id, this.now), near = hands.map((a) => 0.55 * this.soft(id) * this.pressing(a)); return how === 0 && near.every((n) => n === 0) ? [] : [{ id, how, near, hands }]; }); if (all.length === 0) return;
    const out = new Map(this.astray);
    for (const { id, how, near, hands } of all) {
      const p = this.p(id), was = this.astray.get(id) ?? { x: 0, y: 0, lean: 0, how: 0 }, wall = this.kindOf(id) === HANGS, far = hands.map((a) => { if (wall) return { x: 0, y: 1 }; const q = this.p(a.id), x = q.x - p.x, y = q.y - p.y, long = Math.hypot(x, y) || 1; return { x: x / long, y: y / long }; });
      const r = this.soft(id), mid = { x: far.reduce((n, q) => n + q.x, 0) / far.length, y: far.reduce((n, q) => n + q.y, 0) / far.length }, turns = wall ? 0 : (mid.x < 0 ? -1 : 1) * Math.max(0, how);
      out.set(id, { ...was, x: was.x + mid.x * 0.12 * r * how, y: was.y + mid.y * 0.12 * r * how, lean: was.lean + 0.2 * turns });
      hands.forEach((a, i) => { const q = far[i] as Spot; out.set(a.id, { ...was, x: was.x - q.x * (near[i] as number), y: was.y - q.y * (near[i] as number) }); });
    }
    this.astray = out;
  }
  /** So many seconds of the fight are in this picture. A turn that plays faster, because the player has it so or has pressed to go on, takes everything on the board along: its blows came in long after their wounds (2026-12-23). */
  private turns(past: number): number {
    // What plays by the board's own clock takes nothing from the page's.
    if (this.first_?.since != null) { this.clocked = null; this.ahead = 0; this.rate = this.o.pace?.() || 1; return past * this.rate; }
    const t = this.playing === null ? null : (this.shown?.clock() ?? null), was = this.clocked; this.clocked = t;
    const on = t === null || was === null ? 0 : (t - was) / 1000, goes = Math.max(past, on - this.ahead);
    // The clock of the turn does not move in every picture: what the board went without it is not gone twice.
    this.ahead = t === null || was === null ? 0 : Math.min(0.1, this.ahead + goes - on); this.rate = t !== null && was === null ? 1 / (this.o.pace?.() || 1) : goes < 1.3 * past ? 1 : goes / past; return goes;
  }
  /** How much faster than the clock on the wall the turn plays; and by how many seconds the board is before the clock of the turn. */
  private rate = 1; private ahead = 0;
  private clocked: number | null = null; /** Seconds since the picture before this one. */ private passed = 0;
  /** The page has gone on to this state: what was playing is over, also when not one picture of it was drawn (a hidden window). */
  private settle(s: Shown, undone = false): void {
    // The page after it is no fight, and what the page still has is the fight before its last turn: for one picture all of its ships stood there again, whole (found 2026-12-24).
    const done = this.playing?.begun === true && !undone && s.next === null;
    if (this.playing?.begun === true) this.playing.rest(this, this.view as Fight);
    if (this.playing?.begun === true && !undone && !this.o.calm) this.relieves(this.view as Fight, s.see);
    if (this.playing !== null) this.fx = this.fx.filter((e) => e.k !== "say" || e.stays === true);
    if (s.see.over === null && !done) this.ebbs("");
    this.shaken?.cancel(); this.closer?.cancel(); this.o.her.tell({ struck: null });
    /* cut short: everything stands where it belongs */ if (undone || (this.playing !== null && this.clocked !== null && this.clocked < this.playing.ms - 1000 * Math.max(0.05, 2 * this.passed))) { this.bringing.clear(); this.sinks.clear(); for (const id of this.quarried.keys()) this.quarried.set(id, 0); }
    this.playing = null; this.first_ = null; this.sets.clear(); this.going = null; this.idle = null; this.view = done ? this.view : clone(s.see); if (undone) { this.finale = null; this.past.clear(); this.gashes.clear(); } this.flights.clear(); this.unspent.clear(); this.whole.clear(); this.poised = null; this.locked.clear();
    if (/* last: what was left of that act may be what won */ undone && this.victory !== null) { this.victory.dispose(); this.victory = null; this.hushed = false; this.back.style.clipPath = this.back.style.visibility = ""; }
  }
  /** Another moment of this fight is looked at on the way back, or the fight itself again: it stands there whole, no act is played or heard for it, and no hand of hers goes from the one to the other (asked for so, 2026-12-24). */
  private leaps(s: Shown): void {
    this.givers.clear(); this.given.clear(); this.settle(s, true); this.played = s.played?.n ?? 0; if (this.left !== null && this.left.n > this.played) this.left = null;
    this.returned = true; this.shownAt = null; this.grab = null;
    for (const of of [this.due, this.spent, this.shorn, this.drawn, this.goals, this.swings, this.waits, this.landing, this.bared]) of.clear();
    for (const a of s.see.arms) this.anew.set(a.id, this.now);
    this.home = this.layout(this.view as Fight);
  }
  /** The hands that are spent draw back into her, and those of the next turn come out in their places: one after the other from left to right. All of them can be taken from the first moment. */
  private relieves(old: Fight, v: Fight): void {
    const x = (id: string): number => this.home.get(`slot${id}`)?.x ?? 0, turn = (at: number): number => this.turnOf(at);
    for (const a of old.arms) { const last = this.drawn.get(a.id); if (last !== undefined && (a.on === null || this.trial) && handOf(v, a.id) === undefined) this.spent.set(a.id, { last, from: turn(x(a.id)) }); }
    const at = this.layout(v); for (const a of v.arms) if (a.on === null && handOf(old, a.id) === undefined) this.due.set(a.id, turn(at.get(`slot${a.id}`)?.x ?? 0) + (this.trial ? SLIDES.after : 0.06));
  }
  /** When a hand that hangs there has its turn to come or to go: from left to right. */
  private turnOf(x: number): number { return this.now + (this.trial ? SLIDES.sweep : SWEEP) * Math.max(0, Math.min(1, (x - this.rib(4).x) / Math.max(1, this.rib(0).x - this.rib(4).x))); }
  /** Whichever hand she has now and had not in the picture before comes out of her, and whichever she has no more goes back, also in the middle of a turn: never does one stand there at once, or is gone at once (asked for so, 2026-12-23). */
  private swaps(v: Fight): void {
    if (!this.trial || this.o.calm || this.returned) return;
    for (const [id, last] of this.drawn) if (handOf(v, id) === undefined && !this.spent.has(id)) this.spent.set(id, { last, from: this.now });
    for (const a of v.arms) { if (this.spent.delete(a.id)) continue; if (!this.drawn.has(a.id) && !this.due.has(a.id)) this.due.set(a.id, this.turnOf(this.home.get(`slot${a.id}`)?.x ?? 0)); }
  }
  /** As each of her hands was drawn last; those that draw back, since when; and when each new one comes. */
  private readonly drawn = new Map<string, Reach>(); private readonly spent = new Map<string, { readonly last: Reach; readonly from: number }>(); /** Those whose hand a ship has taken off. */ private readonly shorn = new Set<string>(); private readonly due = new Map<string, number>();
  /** How far a new hand has come out of her, 0 to 1. */
  /** Whether a hand is out of her, and not still to come. */ isOut(id: string): boolean { return this.drawn.has(id) && this.come(id) >= 1; } /** The place on her lid over a hand that hangs there free: whatever is said of it stands there, and not on the hand. */ lidOver(id: string): Spot | null { const a = handOf(this.view as Fight, id), foot = a === undefined || a.on !== null || this.grab?.id === id ? null : this.footOn("under", this.roomOf(id), this.among); return foot === null ? null : { x: foot.x, y: foot.y - (this.phone ? 13 : 24 * this.z) }; }
  private come(id: string): number { const from = this.due.get(id); if (from === undefined) return 1; const how = (this.now - from) / (this.trial ? SLIDES.comes : COMES); if (how >= 1) this.due.delete(id); const at = Math.max(0, Math.min(1, how)); return this.trial ? 1 - (1 - at) ** 3 : at; }
  /** The free hand that rests nearest over this `x` sets something down there, on her own sheets (`look/brings.ts`), and is not seen here until it is given back. Null: her hands are not there yet, or none is free. */
  lends(x: number): { readonly arm: readonly [seat: number, among: number]; readonly rests: Spot; readonly palm: number; readonly back: () => void } | null {
    const all = this.open && !this.missing ? (this.view?.arms ?? []) : [], off = (a: Hand): number => Math.abs(this.p(a.id).x - x), a = all.filter((q) => q.on === null && this.pos.has(q.id)).toSorted((p, q) => off(p) - off(q))[0], seat = a === undefined ? undefined : this.seats.of(a.id);
    if (a === undefined || seat === undefined || this.due.has(a.id)) return null;
    this.due.set(a.id, Infinity); const foot = this.trial ? this.footOn("back", this.roomOf(a.id), this.among) : null;
    return { arm: [this.roomOf(a.id), this.among], /* it goes back behind her where it came from, and comes out under her */ rests: foot === null ? this.p(a.id) : { x: foot.x, y: foot.y - 34 * this.u }, palm: this.palm(a.id), back: () => { if (this.due.get(a.id) === Infinity) this.due.set(a.id, this.trial ? this.now : -Infinity); } };
  }
  /** Which of her posts an arm stands on while her back is open: the nearest to where it will have what it has, and another only when its hand is far from there: it reaches three bays far (asked for so, 2026-12-23). -1: it stands over her while she is shut. */
  private readonly posted = new Map<string, number>(); /** The arms that stand on her turrets now, and where each reaches. */ private readonly wanted = new Map<string, number>();
  private upon(id: string, over: boolean, part: number, to: number, ends: number, free: boolean): number {
    const was = this.posted.get(id), posts = over ? herBack.posts(part) : []; if (!over) this.posted.delete(id); else if (posts.length < 2) this.posted.set(id, -1); if (!over) this.wanted.delete(id);
    if (posts.length < 2) return this.steps(id, to, free);
    // Each of her new arms has a turret for itself, in the order in which they take what they take, so that no two cross that need not; only what is more than she has turrets shares (asked for so, 2026-12-26).
    if (newBody) {
      /* by where its hand is going, for several take the same ship */ this.wanted.set(id, this.home.get(id)?.x ?? ends); for (const other of this.wanted.keys()) if (this.view?.arms.some((a) => a.id === other) === false) this.wanted.delete(other);
      const all = [...this.wanted].sort((a, b) => a[1] - b[1] || (a[0] < b[0] ? -1 : 1)), alone = herBack.posts(0), at = turretsFor(all.map(([, x]) => x), alone), n = all.findIndex(([other]) => other === id), shares = at.filter((i) => i === at[n]).length > 1;
      if (was === undefined) this.feet.delete(id); this.posted.set(id, at[n]!); return this.steps(id, (shares ? posts : alone)[at[n]!]!, false);
    }
    const off = (i: number, x: number): number => Math.abs((posts[i] ?? Infinity) - x), at = was !== undefined && off(was, to) < 3 * Math.abs(posts[1]! - posts[0]!) ? was : posts.reduce((best, _, i) => (off(i, ends) < off(best, ends) ? i : best), 0);
    /* it has just come up from behind her, and does so there */ if (was === undefined) this.feet.delete(id); this.posted.set(id, at); return this.steps(id, posts[at]!, false);
  }
  /** Where its foot is now on its way along her: it never jumps (asked for so, 2026-12-23). */
  private steps(id: string, to: number, free: boolean): number { const from = this.rib(2).x, was = this.feet.get(id), now = was === undefined || this.o.calm || /* it is where its hand is, and that does not jump */ free ? to - from : was + (to - from - was) * (1 - Math.exp(-12 * this.passed)); this.feet.set(id, now); return from + now; }
  private readonly feet = new Map<string, number>();
  /** On which side of her an empty hand has its arm, and how far its fingers are up (asked for so, 2026-12-24). Null: it holds something, or she is not there. */
  private ledBy(a: Hand, p: Spot, over: Spot | null, below: Spot | null, from: number, till: number): Led | null {
    if (a.on !== null || a.stuck != null || over === null || below === null || this.overBay(a) !== null) { this.led.delete(a.id); return null; }
    const size = this.palm(a.id), last = this.drawn.get(a.id), it = ledPast(this.led.get(a.id) ?? (last?.out === undefined ? null : { under: last.out.y > 0, fresh: false, before: false, at: last.palm }), { at: { x: p.x, y: /* that it rises a little while it is pointed at does not bring it past her: it stood on its head on a phone (2026-12-24) */ p.y - (this.raised.get(a.id)?.y ?? 0) }, her: { from, till, top: (x) => herBack.at(x) ?? over.y, foot: (x) => herBack.belly(x) ?? below.y }, alone: !this.drags(a.id), size, hangs: restOf("under", 1, this.phone).y * LONG * this.u * this.shrunk });
    this.led.set(a.id, it); return it;
  }
  private readonly led = new Map<string, Led>();
  /** Where the elbow of a hand is that lies close over her and points along her at what it holds. */
  private elbow(a: Hand, p: Spot, over: number): { readonly x: number; readonly holds: number } { const q = a.on === null ? p : this.p(a.on), along = (q.x - p.x) / (Math.hypot(q.x - p.x, q.y - p.y) || 1), clamp = (n: number): number => Math.max(0, Math.min(1, n)); return { x: p.x - along * (2 * this.palm(a.id) + 34 * this.u), holds: clamp((Math.abs(along) - 0.55) / 0.3) * clamp((130 * this.u - over) / (60 * this.u)) }; }
  /** The hands that are on their way by themselves (look/swing.ts); what each had and where it was, and what waits where it is until a hand is there (asked for so, 2026-12-23). */
  private readonly swings = new Map<string, Swing & { readonly last: Reach }>(); private readonly goals = new Map<string, { readonly on: string | null; readonly under: boolean }>(); private readonly waits = new Map<string, Spot & { readonly until: number }>(); private readonly anew = new Map<string, number>();
  private setsOut(v: Fight, a: Hand, p: Spot): (Swing & { readonly last: Reach }) | null {
    const q = this.home.get(a.id) ?? p, inHer = (s: Spot): boolean => s.y > (herBack.at(s.x) ?? Infinity) && s.y < (herBack.belly(s.x) ?? -Infinity), mid = (x: number): number => ((herBack.at(x) ?? Infinity) + (herBack.belly(x) ?? Infinity)) / 2, under = a.on === null && this.overBay(a) === null && q.y > mid(q.x), was = this.goals.get(a.id), last = this.drawn.get(a.id); this.goals.set(a.id, { on: a.on, under });
    if (!this.trial || this.o.calm || this.drags(a.id) || (a.on !== null && this.drags(a.on)) || clings(a) !== null || (a.on !== null && isWound(a.on)) || last?.out === undefined || was === undefined || this.due.has(a.id)) { this.swings.delete(a.id); return null; }
    if (was.on !== a.on || was.under !== under) {
      this.swings.delete(a.id); const /* one that was led round her has its arm from below, and is over her already: what it takes it has from her back at once, and does not go behind her first (asked for so, 2026-12-24) */ over = a.on !== null && last.on === null && last.palm.y < mid(last.palm.x), same = last.out.y > 0 === under || over, far = Math.hypot(last.palm.x - q.x, last.palm.y - q.y) / this.u; if (inHer(last.palm) || inHer(q) || (same && (under || far < 70))) return null;
      const go = { from: this.now, under, start: same ? last.palm : null, weight: Math.max(0, this.palm(a.id) / (34 * this.u) - 1), last }; this.swings.set(a.id, go); if (!same) this.anew.set(a.id, this.now);
      const thing = a.on === null ? undefined : thingOf(v, a.on), at = thing === undefined || handsOn(v, thing.id).length > 1 ? null : this.p(thing.id); if (thing !== undefined && at !== null && /* it drifts on until the hand has it */ !this.unspent.has(thing.id) && at.y < (herBack.at(at.x) ?? Infinity)) this.waits.set(thing.id, { x: at.x, y: at.y, until: takenBy(go) });
    }
    return this.swings.get(a.id) ?? null;
  }
  /** Of a hand that is on its way, how it is drawn just now. */
  private onItsWay(go: Swing & { readonly last: Reach }, r: Reach): Reach {
    const way = wayOf(go, this.now); if (way === null) { this.swings.delete(r.id); return r; }
    if ("sunk" in way) return { ...go.last, on: null, comes: way.sunk, lit: 0, tremble: 0, fist: false, pushes: false };
    const line = (go.under ? herBack.belly(r.root.x) : herBack.at(r.root.x)) ?? r.root.y; return { ...r, palm: swung(go, way.on, r.root, r.palm, line, this.u), ...(go.start === null ? { comes: Math.min(1, way.on / 0.35) } : {}) };
  }
  /** Whether it is behind her for a moment. */
  private isSunk(id: string): boolean { const go = this.swings.get(id), way = go === undefined ? null : wayOf(go, this.now); return way !== null && "sunk" in way; }
  /** Hands that draw back into her. */
  private goes(): readonly Reach[] {
    return [...this.spent].flatMap(([id, { last, from }]) => {
      const how = Math.max(0, (this.now - from) / (this.trial ? SLIDES.goes : GOES)); if (how >= 1) { this.spent.delete(id); this.shorn.delete(id); return []; }
      if (this.trial) return [{ ...last, ...(this.shorn.has(id) ? { bare: true as const } : {}), on: null, comes: (last.comes ?? 1) * (1 - how * how), lit: 0, tremble: 0, fist: false, pushes: false }];
      const e = how * how, { root, palm, size } = last; return [{ ...last, palm: { x: palm.x + (root.x - palm.x) * 0.75 * e, y: palm.y + (root.y - palm.y) * 0.75 * e }, size: size * (1 - 0.7 * e), shut: Math.max(last.shut, 0.6 * e), lit: 0, tremble: 0 }];
    });
  }
  /** It pales and hangs not at once, but within a quarter of a second. */
  private wilts(id: string, tired: number, limp: number): { readonly tired: number; readonly limp: number } {
    const was = this.wilt.get(id) ?? { tired, limp }, k = this.o.calm ? 1 : 1 - Math.exp(-this.passed * 11), now = { tired: was.tired + (tired - was.tired) * k, limp: was.limp + (limp - was.limp) * k }; this.wilt.set(id, now); return now;
  }
  private readonly wilt = new Map<string, { readonly tired: number; readonly limp: number }>();
  /** Since when a turn waits to begin. */
  private idle: number | null = null;
  private playOn(): void {
    this.opensFire(); const p = this.playing, s = this.shown as Shown;
    if (p === null) return;
    const t = this.ticks;
    // The page says when it is over; until it has begun its clock says nothing either. It may never begin, when it was taken back
    // before its first picture: nobody waits longer than this for it (2026-12-22: "the fight is dead after Undo"). One that the
    // board itself holds back does begin: given up, its whole turn went by without a picture (2026-12-24).
    if (t === null && (p.begun || (!this.awaits && /* at Instant its clock never runs: nearly every turn stood still for as long as that (found 2026-12-27) */ (this.o.pace?.() === 0 || this.now - (this.idle ??= this.now) > LONGEST)))) return this.settle(s);
    // A new object each time something has changed: what the rules were asked about the old one no longer holds.
    if (t !== null && p.to(t, this, this.view as Fight)) this.view = { ...(this.view as Fight) };
    // The board goes out as its last turn ends, and the page after it comes.
    if (t !== null && p.last && !this.o.calm) this.ebbs(`${Math.max(0, Math.min(1, (p.ms - t) / EBBS))}`);
  }
  /** How much of the board is seen, and of the feet of her arms, which are drawn behind her: a hand went, and its arm stood there without it (found 2026-12-24). */
  private ebbs(seen: string): void { /* the end of the battle over the city stands until the next page lies over it */ if (seen !== "" && this.victory !== null) return; const feet = this.arms.feet?.() ?? null; for (const el of feet === null ? [this.host] : [this.host, feet]) el.style.opacity = seen; }
  /** How far under a thing (or over it) a word can stand that no hand lies on. */
  private freeAt(v: Fight, p: Spot, more: number, at: (id: string) => Spot): number { const { z } = this, by = v.arms.map((a) => at(a.id)); return ([43 + more, -44 - more, 66 + more, -62 - more].find((y) => !by.some((o) => Math.abs(o.x - p.x) < 56 * z && Math.abs(o.y - p.y - y * z) < 28 * z)) ?? 86 + more) * z; }
  /** Where something will be when it has arrived. */
  private readonly homeOf = (id: string): Spot => this.home.get(id) ?? this.p(id);
  /** The place of a name beside what somebody has given, from the middle of that: free where it will be when it has arrived, also of "ready to throw". */
  private nameAt(v: Fight, id: string, { w, h }: { readonly w: number; readonly h: number }): Spot {
    const { z } = this, at = this.homeOf, p = at(id), y = p.y + this.freeAt(v, p, RING, at), words = [-44, -22, 0, 22, 44].map((x) => ({ x: p.x + x * z, y, r: (this.phone ? 9 : 11 * z) })), found = this.beside({ ...p, r: 50 * z }, w, h, [...words, ...v.arms.map((a) => ({ ...at(a.id), r: 27 * z }))]);
    return { x: found.x - p.x, y: found.y - p.y };
  }
  /** Somebody aboard puts this thing into a hand of hers. */
  gives(g: Gift): void { this.givers.add(g, this.o.rules.took(this.view as Fight, `q${g.who}`), this.at()(g.thing), this.now, this.o.calm); }
  /** Whether the number of this has still to jump. */
  owes(id: string): boolean { return this.givers.owed(id) !== 0; }
  /** It is caught: chalk flies off the palm (asked for by the lead, 2026-12-23), and what the rules let it grow by is seen on it. */
  private grows({ thing, more, by }: { readonly thing: string; readonly more: number; readonly by: boolean }): void {
    if (thingOf(this.view as Fight, thing) === undefined) return;
    const { x, y } = this.p(thing), { now, z } = this, says = by ? 0 : this.freeAt(this.view as Fight, this.homeOf(thing), RING, this.homeOf);
    if (by) this.add({ k: "dust", x, y, from: now, life: 1.1, seed: now * 7 + x });
    if (more !== 0) this.o.say({ t: "grow", id: thing, n: more });
    // What no arm carries off is in its hand already: over "ready to throw" there, if that stands above.
    if (more === 0) return;
    const up = says < 0 ? says - 26 * z : -52 * z, at = clearest([0, 50, -50, 90, -90].map((by) => ({ x: x + by * z, y: y + up })), this.figures(this.view as Fight), 20 * z);
    this.add({ k: "say", ...at, text: `+${more}`, color: C.good, from: now, life: 1, stays: true });
  }
  /** Whether a hand can throw this at once because somebody has just given it to it. */
  private quick(v: Fight, id: string): boolean { return !this.busy && this.given.get(id) === v.turn && this.moves.some((m) => m.verb === "throw" && m.who === id); }
  /** The last grip it took: every hand on it draws tight at once, it is jerked toward her, and its ring shuts. */
  private locks(id: string): void { if (this.o.calm) return; this.clasps.press(id, this.now, 0.06, 0.9); this.locked.set(id, this.now); const q = this.pos.get(id); if (q !== undefined) { q.vy += 800 * this.z; q.shake = 1; } this.jolt(0.45); }
  private readonly locked = new Map<string, number>();
  /** How far the bar on its ring has given way (`ring.ts`), and since when it is there or not. */
  private bars(id: string, shut: boolean): number { const was = this.barredAt.get(id); if (shut !== (was?.shut ?? false)) this.barredAt.set(id, { shut, at: this.now }); const is = this.barredAt.get(id); return is === undefined ? 1 : gives(is.shut, this.o.calm ? 9 : this.now - is.at); }
  private readonly barredAt = new Map<string, { readonly shut: boolean; readonly at: number }>();
  /** Says once that a ship is held fast. No event of the rules says it: it is what the hands on it add up to. */
  private hold(all: Fight): void {
    const v = this.felt(all), now = new Set(v.foes.filter((f) => this.o.rules.caught(v, f)).map((f) => f.id));
    for (const id of now) if (!this.fast.has(id)) { this.o.say({ t: "caught", id }); if (this.stood) this.locks(id); }
    this.fast = now;
  }
  /** The top of its ring, where its pull is written. */
  /** It lies on her flank before a rib, and her hands come down on it: what is written of it stands under it. */
  private catchAt(f: Foe): Spot { if (this.great(f) && this.uncatchable(f)) { const m = this.mark(f); return { x: m.x, y: m.y + 63 * this.z }; } const p = this.phone ? this.nudged(f) : this.p(f.id); return { x: p.x, y: Math.max(this.bar + (this.phone ? 8 : 14 * this.z), p.y - this.radius(f.id) * /* not on its stone */ Math.max(1, this.hulls?.frame?.(f.kind)?.brow ?? 0) - 15 * this.z) }; }
  /** One of several hands on one wound: its number is not written, for the wound itself says what comes of them all (asked for so by the lead, 2026-12-22). */
  private shares(v: Fight, a: Hand): boolean { return a.on !== null && isWound(a.on) && this.hot !== a.id && this.grab?.id !== a.id && this.grab?.hand !== a.id && handsOn(v, a.on).length > 1; }
  /** It moves with the pointer: its number gives way to the others, and none of them to it. */
  private towed(id: string): boolean { return this.grab !== null && ((this.lift ?? this.grab.id) === id || this.grab.hand === id); }
  private drags(id: string): boolean { return this.placed === null && this.towed(id); }
  /** Held over a bay that takes it, a ship, a container or a wreck stands there already, just as it will once it is let go of, and what stood there is gone where that sends it: one lets go of what one sees (asked for so, 2026-12-24). `was`: the board as it is. */
  private placed: { readonly as: Fight; readonly was: Fight; readonly key: string } | null = null;
  private get asIs(): Fight { return this.placed !== null && this.placed.as === this.view ? this.placed.was : (this.view as Fight); }
  private places_(): Fight {
    const was = this.asIs, m = this.trial && this.grab !== null && !this.busy ? this.over() : null; if (m?.verb !== "put") { this.placed = null; return (this.view = was); }
    if (this.placed?.key !== m.key || this.placed.was !== was) {
      // One that is dragged past her bays (Keelhaul) stands at the last it gets to, also where it comes loose or breaks there (asked for so, 2026-12-24).
      const { then } = this.look(), way = this.pastBays(m), foes = was.foes.map((f) => { const rib = f.id === m.who && way.length > 0 ? way.at(-1)!.rib : foeOf(then, f.id)?.rib; return rib === undefined || rib === f.rib ? f : { ...f, rib }; }), things = was.things.map((q) => { const it = thingOf(then, q.id); return it === undefined || (it.rib === q.rib && it.home === q.home) ? q : { ...q, rib: it.rib, home: it.home }; });
      this.placed = { as: { ...was, foes, things }, was, key: m.key };
    }
    return (this.view = this.placed.as);
  }
  /** What moves with the pointer. */
  private lift: string | null = null;
  private own: Mark | null = null;
  /** Where the number of what is dragged stands: as near to its middle as no other number does. */
  private apart(p: Spot, read: readonly Mark[]): Spot { const z = this.z, more = [...read, ...this.loaded()], seen = this.seen(p, more); return seen !== p ? seen : clearest([[0, 0], [0, 30], [-32, 0], [32, 0], [0, -34], [-34, 34], [34, 34], [0, 62], [-62, 0], [62, 0], [-60, 50], [60, 50], [-34, -34], [34, -34], [0, -62], [-88, 0], [88, 0]].map(([x = 0, y = 0]) => ({ x: p.x + x * z, y: p.y + y * z })), [...more, ...this.incoming.values()], 42 * z); }
  /** Where the number stands of what a hand carries under the finger, as drawn last: the hand's own has another place. */
  private load: Spot | null = null;
  private loaded(): Mark[] { const p = this.load, z = this.z; return p === null ? [] : [{ ...p, r: 24 * z }, { x: p.x + 34 * z, y: p.y, r: 20 * z }]; }
  /** Where a number is read though a finger is down on its place. */
  private seen(p: Spot, read: readonly Spot[]): Spot { return this.finger && this.grab !== null ? fromUnder(p, this.mouse, [...read, ...this.incoming.values()], { x: 20, y: this.bar + 14, right: this.w - 20 }) : p; }
  /** All the numbers that are read, where they stand: of ships, things, hands and wounds. */
  private figures(v: Fight): Mark[] {
    const z = this.z, out: Mark[] = [];
    for (const f of v.foes) if (!this.felled.has(f.id)) { out.push(...this.numbers(f)); if (this.o.rules.pull(v, f) !== null && !this.onlyShip(f, false)) { const c = this.catchAt(f); out.push({ ...c, r: 14 * z }, { x: c.x - 24 * z, y: c.y, r: 12 * z }, { x: c.x + 24 * z, y: c.y, r: 12 * z }); if (moved(f) && handsOn(v, f.id).length > 0) for (const x of [-26, 0, 26]) out.push({ x: c.x + x * z, y: c.y - 20 * z, r: 12 * z }); } }
    for (const q of v.things) if (q.home === null && !this.drags(q.id)) { const p = this.p(q.id); out.push({ ...p, r: 27 * z }, { x: p.x + 40 * z, y: p.y, r: 20 * z }, ...(this.trial && handsOn(v, q.id).length > 0 ? [{ x: p.x + 72 * z, y: p.y, r: 20 * z }] : [])); }
    for (const a of this.sees(v).arms) if (!this.shares(v, a) && !this.drags(a.id)) { const at = this.onWrist(a) ?? this.p(a.id); /* one that is not written keeps nothing off */ if (!this.untold.has(a.id)) out.push({ ...at, r: 27 * z }); }
    // "next turn" is read over a hand that has to wait.
    for (const a of v.arms) if (a.waits != null && !this.waitsAt(v, a)) { const { x, y, half, px } = this.wait(v, a); for (const q of [-0.7, 0, 0.7]) out.push({ x: x + q * half, y, r: 0.8 * px }); }
    v.wounds.forEach((w, i) => { if (w.n > 0) { const p = this.p(`w${i}`); out.push({ ...p, r: 27 * z }); } });
    out.push(...this.grown.values(), ...this.bled.values(), ...this.named, ...this.foot, ...[...this.signs.values(), ...(this.left?.at == null ? [] : [this.left.at])].flatMap((at) => this.boards(at)));
    return out;
  }
  /** The number at each rib where a wound will open, as drawn last. */
  private readonly grown = new Map<number, Mark>();
  /** Where it stands under what drifts when it is gone, as drawn last. */
  private readonly drifting: Mark[] = [];
  /** The names of two things that can be done at one place, as drawn last. */
  private readonly named: Mark[] = [];
  /** The ships that have a sign beside them, as drawn last. */
  private signs = new Map<string, Plate>();
  private sign(t: CanvasRenderingContext2D, v: Fight, then: Fight, seen: readonly Foe[], end: Tried | null, next: Next | null, eye: Eye): void {
    const had = this.signs;
    this.signs = new Map(); this.besides_.clear();
    if (this.busy) return;
    const z = this.z, read = [...this.figures(v), ...this.titles(seen), ...this.corners(v), ...this.drifting, ...this.callMarks()], others = (f: Foe): Mark[] => (this.loose(f) ? seen.filter((q) => q !== f && this.loose(q)).map((q) => ({ ...this.p(q.id), r: this.radius(q.id) })) : []);
    for (const f of seen) {
      // With what is dragged let go of: who is caught then says nothing more, and who is not says it again.
      const now = foeOf(then, f.id), does = now === undefined || !this.iconic ? null : this.o.rules.signs(then, now, end), text = now === undefined ? null : does !== null ? does.words : this.o.rules.notice(then, now, end);
      // One that breaks and will be back says so before the last hand is on it (asked for so, 2026-12-24).
      const back = this.iconic ? this.o.rules.returns(end?.state ?? then, f.id) : null, icons = [...(does?.icons ?? []), ...(back === null ? [] : [back])];
      if (icons.length > 0) { if (moved(f) || (f.kind !== "cable" && (/* under it is stone, and nothing is said on that (asked for so, 2026-12-24) */ (this.hulls?.frame?.(f.kind) ?? null) !== null || /* the arm of a hand on it goes through that place, and on a phone a shutter's own number lies on it */ handsOn(v, f.id).length > 0 || (this.phone && f.kind === "station") || this.covered(f)))) this.besides_.set(f.id, icons); else { t.save(); t.globalAlpha = this.read(f.id); read.push(...this.puts(t, f, icons, this.footOf(f)).flatMap((q) => this.boards(q))); t.restore(); } }
      if (text === null) continue;
      const at = sign(t, f, text, this.phone, eye, [...read, ...(this.hulls?.along?.(f.id) ?? []).map((q) => ({ ...q, r: 20 * z }))], { top: this.bar, right: this.w }, this.grab === null ? null : (had.get(f.id) ?? null), now?.acts.some((a) => a.t === "leave" && this.runs(now, a)) === true ? WARN : C.lamp, others(f), seen.filter((q) => q !== f).flatMap((q) => this.numbers(q)));
      this.signs.set(f.id, at); read.push(...this.boards(at));
    }
    // Caught now, and not when the next turn begins: two such ships and no empty hand broke a run that had been told of neither (asked for so by the lead, 2026-12-22).
    /* on trial it stands beside what holds it */ if (!this.iconic) for (const f of seen) {
      const free = next?.free.get(f.id), key = `${f.id} next`;
      if (free === undefined) continue;
      // One that tears itself out of all hands says that, and not "0 of 11" (2026-12-23).
      const torn = end?.events.some((e) => e.t === "letgo" && e.from === f.id && e.why === "made") === true, says = torn ? "Tears loose as the turn ends." : `Free next turn${free.grip === null || free.pull === null ? "" : `: ${free.grip}\u00a0of\u00a0${free.pull}`}`;
      const at = sign(t, f, says, this.phone, eye, read, { top: this.bar, right: this.w }, this.grab === null ? null : (had.get(key) ?? null), WARN, others(f));
      this.signs.set(key, at); read.push(...this.boards(at));
    }
  }
  /** Where stands what a ship does as the turn ends: at its foot, where its name stood. The Cable has it beside the number of its lengths, for that is what it speaks of, and off its line. */
  private footOf(f: Foe): Spot { const p = this.p(f.id); if (f.kind === "cable") return { x: p.x + (this.phone ? 26 : 38 * this.z), y: p.y + (this.phone ? 19 : 32 * this.z) }; return { x: p.x, y: p.y - (this.lifted.get(f.id) ?? 0) + this.radius(f.id) + this.lowName() * this.z }; }
  /** The names over her resting hands: the middle of each, half as wide and half as high as it is. */
  private called: readonly (Mark & { readonly half: number })[] = [];
  /** Where the number of a hand stands that is about to stow: beside its wrist, off the cubicle and what is in it (asked for so, 2026-12-23). */
  private besideBay(a: Hand, m: Move, read: readonly Mark[]): Spot {
    if (this.finger) {
      // A finger hides what is close to its hand: there the number stands beside the finger, off the cubicle the thing goes into.
      const f = this.mouse, c = this.o.her.place(`cubicle:${m.to!.slice(1)}`), half = 0.5 * (c?.wide ?? 0), seen = c === null ? [] : [-1, 0, 1].map((x) => ({ x: c.x + x * half, y: c.y, r: half }));
      const sides = [0, -24, 26].flatMap((y) => [66, -66, 88, -88].map((x) => ({ x: f.x + x, y: f.y + y }))).filter((q) => q.x > 26 && q.x < this.w - 26 && q.y < this.h - 20);
      return clearest(sides, [...read, ...this.callMarks(), ...this.incoming.values(), ...seen], 44);
    }
    const z = this.z, p = this.arms.heel?.(a.id) ?? this.p(a.id), c = this.o.her.place(`cubicle:${m.to!.slice(1)}`), bay = c === null ? [] : [{ x: c.x, y: c.y, r: 0.6 * (c.wide ?? 0) }];
    const eye = this.o.her.place("eye"), sees = eye === null ? [] : [{ x: eye.x, y: eye.y, r: 26 * z }];
    return clearest([[44, -14], [-44, -14], [50, -40], [-50, -40], [58, 14], [-58, 14], [50, -70], [-50, -70]].map(([x = 0, y = 0]) => ({ x: p.x + x * z, y: p.y + y * z })), [...read, ...this.callMarks(), ...this.incoming.values(), ...bay, ...sees], 40 * z);
  }
  private callMarks(): Mark[] { return this.called.flatMap(({ x, y, half, r }) => [-0.8, -0.4, 0, 0.4, 0.8].map((q) => ({ x: x + q * half, y, r }))); }
  /** How much higher the words under a ship stand than they would, so that they lie on no name of her hands and not on what is said of a ship that clings to one: those of a large ship came down on them (asked for so, 2026-12-23). */
  private lifted: ReadonlyMap<string, number> = new Map();
  private calling(v: Fight): void {
    const { z } = this;
    this.called = !this.trial ? [] : v.arms.flatMap((a) => { const slot = this.home.get(`slot${a.id}`); if (slot === undefined || a.on !== null || this.grab?.id === a.id || benched(a) || !this.isNamed(a)) return []; const { x, y, more, name } = this.label(a, slot); return [{ id: a.id, x, y: y - more / 2, half: this.widest(name) / 2, r: more / 2 + 0.6 * name.px }]; });
    const words = [...this.called, /* nor on the number of one that rests under it (asked for so, 2026-12-23) */ ...(this.trial ? v.arms : []).flatMap((a) => { const q = a.on !== null || this.grab?.id === a.id ? undefined : this.onWrist(a) ?? this.pos.get(a.id), px = 0.6 * this.figure(this.palm(a.id)); return q === undefined ? [] : [{ x: q.x, y: q.y, half: px, r: px }]; }), ...(this.trial ? v.foes : []).flatMap((f) => { if ((this.inRow(f) && !v.arms.some((a) => clings(a) === f.id)) || this.o.rules.pull(v, f) === null) return []; const c = this.catchAt(f); return [{ id: f.id, /* it begins at the right of the ship's number, and so reaches further to the right */ x: c.x + 45 * z, y: c.y, half: 90 * z, r: 14 * z }]; })];
    const over = this.overRow(); this.lifted = new Map(v.foes.map((f) => { const p = this.p(f.id), low = p.y + this.radius(f.id) + (this.iconic || this.o.rules.reach(v, f) === null ? this.lowName() : 51) * z + 0.7 * fine(this.phone, z); return [f.id, Math.max(0, ...words.flatMap((q) => (Math.abs(q.x - p.x) < q.half + 62 * z && q.y > p.y && !("id" in q && q.id === f.id) ? [low - (q.y - q.r)] : [])), ...(over === null || moved(f) ? [] : [low - over]))]; }));
  }
  /** All words that stand on the board, as marks. */
  get readable(): readonly Mark[] { return standing(this.t); }
  /** The names under ships, as marks. */
  /** How far under its ring the name of a ship stands: on trial on the ring itself, for under it her arms stand with theirs (asked for so, 2026-12-23). */
  private lowName(): number { return this.trial ? 4 : 31; }
  /** How far under its ring the last word on a ship ends: its name, or that no hand gets there. */
  private wordsEnd(v: Fight, f: Foe): number { return ((this.iconic || this.o.rules.reach(v, f) === null ? this.lowName() : 51) + 14) * this.z; }
  private titles(foes: readonly Foe[]): Mark[] { const { z } = this; return (this.iconic ? [] : foes).filter((f) => !DRAWN.has(f.kind)).flatMap((f) => { const p = this.p(f.id), far = this.o.rules.reach(this.view as Fight, f) !== null; return [-34, 0, 34].flatMap((q) => [this.lowName(), ...(far ? [this.phone ? -(2 * this.radius(f.id)) / z - 15 : 51] : [])].map((y) => ({ x: p.x + q * z, y: p.y - (this.lifted.get(f.id) ?? 0) + this.radius(f.id) + y * z, r: 14 * z }))); }).concat(this.iconic ? [...this.icons, ...this.iconsWere].filter((q) => foes.some((f) => f.id === q.id)).flatMap((q) => [0.2, 0.8].map((u) => ({ x: q.x + u * q.w, y: q.y + q.h / 2, r: 0.55 * q.h }))) : [], foes.filter((f) => f.kind === "station" || f.kind === "everythingInItsPlace").flatMap((f) => { const p = this.p(f.id), wide = f.kind === "station" ? 48 : 66; return [-1, -0.33, 0.33, 1].map((q) => ({ x: p.x + q * wide * z, y: p.y + (f.kind === "station" ? this.radius(f.id) + 31 * z : 96 * z), r: 14 * z })); }), foes.filter((f) => f.kind === "cable").flatMap((f) => { const p = this.p(f.id); return [-110, -66, -22, 22, 66, 110].map((q) => ({ x: p.x + q * z, y: p.y - this.radius(f.id) - 30 * z, r: 24 * z })); })); }
  /** What is hers by now, at the top left, and the small window on the city at the top right, as marks. */
  private corners(v: Fight): Mark[] {
    const { z, bar } = this, wrecks = Math.min(3, this.o.rules.keeps(v).filter((id) => thingOf(v, id)?.kind !== "crate").length);
    if (this.iconic) return [...Array.from({ length: wrecks }, (_, i) => ({ ...this.heldAt(i), r: 40 * z })), ...(this.watches(v) ? [-60, 0, 60].flatMap((q) => [10, 50].map((y) => ({ x: this.window.x + q * z, y: this.window.y + y * z, r: 74 * z }))) : []), ...this.besieged(v)];
    return [{ x: 66 * z, y: bar + 24 * z, r: 60 * z }, { x: 60 * z, y: bar + 66 * z, r: 40 * z }, ...Array.from({ length: wrecks }, (_, i) => ({ x: (154 + 76 * i) * z, y: bar + 66 * z, r: 24 * z })), ...(this.watches(v) ? /* and what is said under it */ [-60, 0, 60].flatMap((q) => [10, 50].map((y) => ({ x: this.window.x + q * z, y: this.window.y + y * z, r: 74 * z }))) : [])];
  }
  /** Whether something is in the air that cannot be brought to this ship, for it is out of reach: it does not light up under it. */
  private beyond(v: Fight, id: string): boolean { const f = foeOf(v, id); return this.grab !== null && f !== undefined && this.over()?.to !== id && this.o.rules.reach(v, f) !== null; }
  /** A ship by itself, and no part of the last one's great hull. */
  private loose(f: Foe): boolean { return f.kind !== "station" && f.kind !== "everythingInItsPlace"; }
  /** A sign as marks that nothing else may stand on. */
  private boards({ x, y, w, h }: Plate): Mark[] { return [0.12, 0.37, 0.63, 0.88].map((q) => ({ x: x + q * w, y: y + h / 2, r: Math.max(h / 2, w / 8) })); }
  /** The round pictures of the cards, at the wrists. */
  private readonly discs: Mark[] = [];
  /** The numbers of what is coming, on top of all: each at the end of its shot, or as near to it as no other number stands (asked for so, 2026-12-22). */
  private readonly incoming = new Map<string, Spot>();
  /** This turn brought fewer hands than she has places, and who took them. */
  private short: (Fewer & { readonly turn: number }) | null = null;
  /** How high the words over the two piles reach, and where they stand. */
  private piled = 0; private readonly foot: Mark[] = []; /** Where what the people say there begins; it is kept while the ships act and nothing is said. */ private overWords = Infinity;
  /** How many hands come next turn as things lie, by the button that ends this one (asked for so by the lead, 2026-12-22: a turn with none, and no word of it before, broke a run). */
  private fresh(t: CanvasRenderingContext2D, v: Fight, then: Fight): void {
    this.piled = 0; this.foot.length = 0;
    const quiet = this.busy || v.over !== null || v.deck === undefined || leads(), last = !quiet && ["take", "in"].includes(this.o.rules.over(v) ?? ""), next = quiet || last ? null : this.o.rules.next(then); if (last) /* no turn comes after this one (2026-12-27) */ this.coming = null;
    if (this.iconic) this.herPlaces(t, next); if (next === null) return;
    const [least, most] = next.hands, z = this.z, px = fine(this.phone, z, 17), a = this.pile(true), b = this.pile(false), x = this.iconic ? a.x : this.phone ? this.w - 80 : (a.x + b.x) / 2, none = most === 0, low = this.iconic ? a.y : a.y - (this.phone ? 24 : 40 * z);
    if (!this.iconic) {
      const lines = none ? fold(t, next.full ? "No new hand next turn: all are holding on." : "No new hand next turn.", this.phone ? 152 : 216 * z, px, "serif", 700) : [""];
      if (!none) this.comers(t, x, low, px, least, most);
      lines.forEach((q, i) => { const y = low - (lines.length - 1 - i) * 1.18 * px; if (none) write(t, q, x, y, px, WARN); for (const dx of [-0.4, 0, 0.4]) this.foot.push({ x: x + dx * (this.phone ? 130 : 200 * z), y, r: 0.75 * px }); });
      this.piled = lines.length * 1.18 * px + 8 * z;
    }
    for (const { says, lost } of this.o.rules.stands(v)) {
      const small = fine(this.phone, z), up = low - this.piled, said = fold(t, says, this.phone ? 152 : 216 * z, small, "serif", 700);
      said.forEach((q, i) => { const y = up - (said.length - 1 - i) * 1.18 * small; write(t, q, x, y, small, lost ? WARN : C.lamp); for (const dx of [-0.4, 0, 0.4]) this.foot.push({ x: x + dx * (this.phone ? 130 : 200 * z), y, r: 0.75 * small }); });
      this.piled += said.length * 1.18 * small + 6 * z;
    }
    this.overWords = this.o.rules.stands(v).length === 0 ? Infinity : low - this.piled;
  }
  /** The hands that come next turn are small hands, and one that may not come is paler: "4 or 5 new hands next turn" was not understood (asked for so by the lead, 2026-12-23). */
  private comers(t: CanvasRenderingContext2D, x: number, y: number, px: number, least: number, most: number): void {
    const word = "Next turn", high = 1.35 * px, step = 1.05 * high, many = most > 6, says = many && least !== most ? `${least} to ${most}` : `${most}`, row = many ? 1 : most;
    t.save(); t.font = font(px); const wide = t.measureText(word).width, count = many ? t.measureText(says).width + 0.3 * px : 0, from = x - (wide + 0.5 * px + count + row * step) / 2;
    write(t, word, from, y, px, C.bone, "left"); if (many) write(t, says, from + wide + 0.5 * px, y, px, C.bone, "left");
    for (let i = 0; i < row; i++) { t.globalAlpha = many || i < least ? 1 : 0.38; palm(t, from + wide + 0.5 * px + count + (i + 0.5) * step, y - 0.06 * px, high, C.bone); }
    t.restore();
  }
  /** Her places, over the button that ends the turn: an open hand for each new one that comes with the next turn, a paler one for each that may not, and a shut one of hers where a hand holds on and stays, which shuts as that one takes hold (dark, it said that a hand was gone: "5" became 0 and nobody knew why, asked for so, 2026-12-24); beside them how many come. Tiny hands that became fewer beside the same hand with the number of her deck said nothing to a stranger (asked for so, 2026-12-24). While the ships act they stand as they are, and go out as the new hands come out of her. */
  private herPlaces(t: CanvasRenderingContext2D, now: Next | null): void {
    if (now !== null) this.coming = now; const next = this.coming, v = this.view as Fight; if (next === null || v.over !== null || v.deck === undefined || leads()) return void (this.lit.length = 0);
    const [least, most] = next.hands, { x, y } = this.pile(true), px = this.phone ? 17 : 25 * this.z, n = least === most ? `${most}` : `${least}–${most}`, all = next.stay + most, due = /* one that is lent, as a fight begins, comes without an hour */ v.arms.filter((a) => { const at = this.due.get(a.id) ?? 0; return at > this.now && at < Infinity; }).length;
    t.save(); /* how many fewer that is stands beside it (asked for so, 2026-12-25) */ const less = next.fewer === null ? "" : `\u2212${next.fewer.n}`; t.font = font(0.8 * px); const minus = less === "" ? 0 : t.measureText(less).width + 0.35 * px; t.font = font(px); const count = 0.3 * px + t.measureText(n).width, after = count + minus + 0.62 * px, high = Math.min(1.24 * px, ((this.phone ? 142 : 204 * this.z) - after) / (0.94 * all)), step = 0.94 * high, from = x - (all * step + after) / 2; if (this.lit.length > all) this.lit.length = all;
    for (let i = 0; i < all; i++) {
      const to = i < (due > 0 ? Math.min(due, least) : least) ? 1 : i < most && due === 0 ? 0.45 : 0, was = this.lit[i] ?? to, is = (this.lit[i] = this.o.calm ? to : was + Math.sign(to - was) * Math.min(Math.abs(to - was), 3 * this.passed)), size = high * (1 + 0.5 * (is === to ? 0 : Math.sin(Math.PI * is)));
      const at = from + (i + 0.5) * step - size / 2, taken = i >= most && due === 0; if (taken && is < 1) { t.save(); t.globalAlpha = 1 - is; icon(t, "holds", at, y, 0.86 * size, HERS); t.restore(); } if (!taken || is > 0) { t.save(); if (taken) t.globalAlpha = is; icon(t, "draws", at, y, size, `rgba(235,228,216,${(inked ? 0.5 : 0.2) + (inked ? 0.5 : 0.8) * is})`); t.restore(); }
    }
    write(t, n, from + all * step + 0.3 * px, y, px, most === 0 ? WARN : C.bone, "left"); if (less !== "") write(t, less, from + all * step + count + 0.35 * px, y, 0.8 * px, WARN, "left"); if (!inked) turns(t, 1, from + all * step + after - 0.62 * px, y, px, most === 0 ? WARN : C.bone);
    /* four of five took them for the hands of this turn, and the dot that says when for nothing (2026-12-26) */ if (inked) write(t, "Next turn", from + (all * step + after) / 2 - 0.2 * px, y - 0.62 * high - 0.5 * fine(this.phone, this.z), Math.max(this.phone ? 12 : 15, 0.68 * px), C.bone); t.restore();
    const deck = this.o.rules.tell(v, "d"); this.icons.push({ x: from, y: y - high / 2, w: all * step + after, h: high, id: "d", title: `${most === 0 ? "No" : least === most ? n : `${least} to ${most}`} new ${most === 1 ? "hand" : "hands"} next turn`, says: `${next.fewer === null ? "" : `${fewerSaid(next.fewer)} `}One for each free place. A hand that still holds then keeps its place. ${deck === null ? "" : `${deck.title}: ${deck.words}`}` });
    for (const dx of [-0.42, -0.21, 0, 0.21, 0.42]) this.foot.push({ x: x + dx * (all * step + after), y, r: 0.6 * high }); this.piled = /* the number is as tall in a long row */ Math.max(0.7 * high, 0.55 * px) + 6 * this.z + (inked ? 1.2 * fine(this.phone, this.z) : 0);
  }
  private coming: Next | null = null; /** How much of each place is lit, 0 to 1. */ private readonly lit: number[] = [];
  /** The empty place beside her hands says why nobody hangs there. */
  private gap(t: CanvasRenderingContext2D, v: Fight): void {
    const it = this.short, z = this.z;
    if (it === null || it.turn !== v.turn || this.busy) return;
    const slots = v.arms.flatMap((a) => this.home.get(`slot${a.id}`) ?? []), { step, name } = this.pitch(Math.max(5, this.seats.among)), y = slots[0]?.y ?? this.h - 210 * this.k;
    const last = Math.max(this.w * 0.48 - step, ...slots.map((q) => q.x)), first = Math.min(this.w * 0.48 + step, ...slots.map((q) => q.x)), pile = this.pile(true), blood = this.phone ? 112 : 200 * z;
    // A place at the end of the row, if one is free there. Else the words stand over the hands still to come, and never on her blood or on Undo.
    const free = last + step * 1.5 < pile.x ? last + step : first - step - name / 2 > blood ? first - step : null, px = fine(this.phone, z), wide = free === null ? 200 * z : name;
    if (free !== null) { t.save(); t.strokeStyle = C.bone; t.globalAlpha = 0.6; t.lineWidth = 2.2 * z; t.setLineDash([6 * z, 9 * z]); t.beginPath(); t.arc(free, y, 34 * z, 0, 7); t.stroke(); t.restore(); }
    if (this.iconic) { const q = lay(t, [{ icon: "draws", n: `\u2212${it.n}`, color: WARN }], free !== null ? { x: free, y } : { x: (pile.x + this.pile(false).x) / 2, y: pile.y - 30 * z - this.piled }, this.iconPx())[0] as Stands; this.icons.push({ ...q, id: "d", title: "This turn", says: fewerSaid(it) }); return; }
    const what = fold(t, it.n === 1 ? "One hand fewer" : `${it.n} hands fewer`, wide, px, "serif", 700), who = it.by === "" ? [] : fold(t, it.by, wide, px, "serif", 700), lines = [...what, ...who];
    // It ran into "to come" by a letter (2026-12-22).
    t.save(); t.font = font(px, "serif", 700); const half = Math.max(...lines.map((q) => t.measureText(q).width)) / 2; t.restore();
    const x = free === null ? (pile.x + this.pile(false).x) / 2 : free < pile.x ? Math.min(free, pile.x - 34 * z - half) : free, top = free !== null ? y + (this.phone ? 46 : 112 * this.k) : pile.y - 30 * z - this.piled - lines.length * 1.15 * px;
    lines.forEach((q, i) => write(t, q, x, top + i * 1.15 * px, px, i < what.length ? C.bone : C.lamp));
  }
  /** Whether something with a number lies where this ship's name would stand, or the longer line that no hand gets there. */
  private covered(f: Foe): boolean {
    const p = this.p(f.id), y = p.y + this.radius(f.id) + 18 * this.z, z = this.z, v = this.view as Fight;
    const sent = this.sent.get(f.id)?.turn === v.turn ? 12 * z : 0, [half, low] = this.o.rules.reach(v, f) === null ? [62, 40] : [108, 60], near = (at: Spot): boolean => Math.abs(at.x - p.x) < half * z + 3 * sent && at.y - y - sent > -40 * z - sent && at.y - y - sent < low * z + sent;
    return [...v.arms, ...v.things].some((q) => near(this.p(q.id))) || v.foes.some((q) => q !== f && !this.felled.has(q.id) && (near(this.mark(q)) || near(this.catchAt(q)))) || [...this.incoming.values()].some(near);
  }
  /** Where a note of this size stands beside something without lying on it, and on as little else that is read as can be: its corner. `close`: it is a card, and belongs to that alone. */
  beside(at: Mark, w: number, h: number, more: readonly Mark[] = [], had: Spot | null = null, close = false): Spot & { readonly clear: boolean } {
    const v = this.view, z = this.z, read: Mark[] = [], numbers: Mark[] = [...more];
    if (v !== null) {
      numbers.push(...this.figures(v), ...(this.grab === null || this.own === null ? [] : [this.own]), ...this.loaded(), ...this.discs, ...[...this.incoming.values()].map((p) => ({ ...p, r: 24 * z })));
      // Her side is where she is looked at: what is written stands above her or under her.
      read.push(...v.wounds.flatMap((_, i) => { const { x, y } = this.p(`w${i}`); return [{ x, y, r: 40 * z }, { x, y: y - 0.5 * BACK * this.k, r: 62 * z }]; }));
      if (this.showsKeys) for (const a of v.arms) if (a.on === null) { const p = this.p(a.id), s = this.palm(a.id); numbers.push({ x: p.x + s * 1.25, y: p.y - s * 0.9, r: 9 * z }); }
      for (const f of v.foes) { const p = this.p(f.id), r = this.radius(f.id); read.push({ ...p, r: r + 18 * z }); }
      numbers.push(...this.titles(v.foes), ...this.corners(v));
      // The names under her other hands are read as well, and the words under them.
      if (!this.phone) for (const a of v.arms) { const slot = this.home.get(`slot${a.id}`); if (a.on !== null || slot === undefined || !this.isNamed(a)) continue; const { y, room } = this.label(a, slot); for (const dx of [-0.32, 0, 0.32]) { numbers.push({ x: slot.x + dx * room.name, y, r: 11 * z }); read.push({ x: slot.x + dx * room.name, y: y + 40 * z, r: 30 * z }); } }
      for (const at of this.signs.values()) read.push(...this.boards(at));
      for (const q of v.things) if (q.home === null) read.push({ ...this.p(q.id), r: 46 * z }); /* nor on a container on her back, that is taken there (asked for so, 2026-12-23) */ else if (this.trial) read.push({ ...this.p(q.id), r: 26 * z });
      if (v.deck !== undefined) for (const deck of [true, false]) numbers.push({ ...this.pile(deck), r: 30 * z });
      // On a phone the end of the turn fills its corner: a line about it stands beside it, not on it.
      if (this.phone) for (const x of [136, 82, 30]) read.push({ x: this.w - x, y: this.h - 25, r: 20 });
    }
    return beside(at, w, h, numbers, read, 14 * z, { x: 8, y: this.bar + 6, right: this.w - 8, low: this.h - 8 }, had, close);
  }
  /** All that a note may not lie on, each as it was drawn last: every word and number, the ships, her arms and hands, the ways of the blows, what stands at the foot of the page, and wherever she is all from the bar to the foot. There the words of what is pointed at stand, the row of what blocks, she herself, and under her the hands that hang and go to and fro (asked for so, 2026-12-23). `over`: only she herself. */
  private taken(v: Fight, over: boolean): Taken {
    const { z, w, h } = this, read: Mark[] = [...this.readable, ...this.figures(v), ...this.titles(v.foes), ...this.corners(v), ...this.callMarks(), ...this.discs], rounds: Mark[] = [], boxes = [{ x: 0, y: h - 226 * z, w: 200 * z, h: 226 * z }, { x: w - 320 * z, y: h - 180 * z, w: 320 * z, h: 180 * z }];
    const strew = (all: Mark[], a: Spot, b: Spot, r: number): void => { const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / Math.max(8, r))); for (let i = 0; i <= n; i++) all.push({ x: a.x + ((b.x - a.x) * i) / n, y: a.y + ((b.y - a.y) * i) / n, r }); };
    for (const [a, b] of this.ways) strew(rounds, a, b, 4 * z);
    for (const f of v.foes) if (!this.felled.has(f.id)) { const p = this.p(f.id), r = this.radius(f.id), b = this.bow(f); rounds.push({ ...p, r }); strew(rounds, { x: p.x + b.x, y: p.y + b.y }, { x: p.x - 1.15 * b.x, y: p.y - 1.15 * b.y }, 0.34 * r); }
    for (const q of v.things) if (q.home === null) rounds.push({ ...this.p(q.id), r: 52 * z });
    for (const a of v.arms) {
      // From its fingers up to where it leaves her.
      const p = this.p(a.id), s = this.palm(a.id), wrist = this.arms.along?.(a.id, 0) ?? p, far = Math.hypot(p.x - wrist.x, p.y - wrist.y) || 1; strew(read, wrist, { x: p.x + ((p.x - wrist.x) / far) * 2.4 * s, y: p.y + ((p.y - wrist.y) / far) * 2.4 * s }, 1.1 * s);
      for (let on = 0, was = wrist; on < 40; on++) { const next = this.arms.along?.(a.id, (on + 1) * 20 * z) ?? was; if (Math.hypot(next.x - was.x, next.y - was.y) < 1) break; rounds.push({ ...next, r: 0.6 * s }); was = next; }
    }
    const eye = this.o.her.place("eye"); if (eye !== null) read.push(eye);
    // A caption lies on no wall, and on no other caption.
    if (inked && !over && (this.wall !== null || this.gates !== null)) boxes.push({ x: 0, y: 0, w, h: footOf(this.page) }); /* nor on a sign of the battle over the city: it lay on "Ready for holding ships", the one thing to know of that ship (2026-12-27) */ if (inked) for (const el of document.querySelectorAll(".hfs-says, .hfs-tag")) { const { left, top, width, height } = el.getBoundingClientRect(); boxes.push({ x: left, y: top, w: width, h: height }); }
    /* the first line of all may lie on her head: it belongs beside her hands, and on a phone there is no other place there (2026-12-26) */ const head = this.said?.what === TAKES_A_SHIP ? this.frontOf(0).x + 0.6 * (this.o.her.place("front:0")?.wide ?? 0) : Infinity;
    for (let x = 0; x < w && x < head; x += 8) { const back = herBack.at(x), belly = over ? herBack.belly(x) : null; if (back !== null) boxes.push(belly === null ? { x, y: 0, w: 8, h } : { x, y: back, w: 8, h: belly - back }); }
    return { read, rounds, boxes };
  }
  /** Whether notes stand where nothing else is (`look/note.ts`). */
  get clears(): boolean { return this.trial; }
  /** Where a note about this stands, in one of these shapes: its line leads to the way of the blow, where it speaks of a bay that is struck, else to the thing itself. */
  notes(about: Mark & { readonly rib?: number }, sizes: readonly Size[], had: Place | null): Place | null {
    const v = this.view, first = /* the ring round a hand or a thing said nothing to three of five while its words stood in the far corner (2026-12-26): what is said of anything stands beside that, and only what is said of the turn in a corner */ this.refusal === null && this.said !== null && (this.said.at !== END || /* beside the number it speaks of */ this.said.what === "none"); /* before they are there nobody knows what they will take, and there is nothing yet to speak of */ if (v === null || this.arms.there?.() === false || this.o.her.coming() || (this.arms.along !== undefined && v.arms.length > 0 && v.arms.every((a) => this.arms.along!(a.id, 0) === null))) return null;
    const { w, h, z } = this, ways = this.struckBy.filter(({ rib }) => rib === about.rib);
    const place = (all: readonly Size[], over: boolean): Place | null => noteAt(all, ways.length === 0 ? [about] : ways.flatMap(({ from: a, to: b }) => /* the half that is seen: the first lies under a ship that is held close */ [0.55, 0.65, 0.75, 0.85].map((u) => ({ x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, r: 5 * z }))), this.taken(v, over), { w, h, top: this.bar }, had, inked && !first);
    // Beside her column if there is room; a small window has none, and there it stands over her back or under her, clear of her, her hands and the ships (asked for so, 2026-12-24).
    return place(sizes.slice(0, 3), false) ?? place(sizes, false) ?? place(sizes, true);
  }
  /** From where to where, 0 to 1, the line of a note goes behind her and behind ships: over them it was a stroke through the picture (three of three on a phone, 2026-12-26). */
  behind({ from: a, to: b }: Line_): readonly (readonly [number, number])[] {
    const v = this.view, out: [number, number][] = [], n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 4)); if (v === null) return out;
    const hidden = ({ x, y }: Spot): boolean => (y > (herBack.at(x) ?? Infinity) && y < (herBack.belly(x) ?? -Infinity)) || v.foes.some((f) => !this.felled.has(f.id) && this.offPlates(f, { x, y }, [this.p(f.id)]) <= 0);
    for (let i = 0; i < n; i++) if (hidden({ x: a.x + ((b.x - a.x) * (i + 0.5)) / n, y: a.y + ((b.y - a.y) * (i + 0.5)) / n })) { const last = out.at(-1); if (last !== undefined && last[1] >= i / n - 1e-6) last[1] = (i + 1) / n; else out.push([i / n, (i + 1) / n]); }
    return out;
  }
  /** Of the playing turn (play.ts). */
  add(fx: Fx): void { if (this.o.calm && (fx.k === "bits" || fx.k === "chips")) return; if (this.fx.length < 90) this.fx.push(fx.k !== "say" ? (/* it is of stone, and no metal comes off it */ fx.k === "chips" && (fx.of === HANGS || fx.of === HAS_GATES || fx.of === GATE) ? { ...fx, color: STONE } : fx) : { ...(fx.of === undefined || isWound(fx.of.id) ? this.besides(fx) : fx), ...(fx.stays === true ? { since: this.sat } : {}) }); }
  /** How far on it is, 0 to 1. */
  private readonly aged = (e: Fx): number => (this.now < e.from ? this.now - e.from : e.k === "say" && e.since !== undefined && /* what a ship lost that is no more doesn't wait for the hand to rest: the next one came to its place, and the two numbers stood on each other (asked for so, 2026-12-24) */ !(e.lost !== undefined && e.lost.id[0] === "f" && this.view !== null && foeOf(this.view, e.lost.id) === undefined) ? Math.max(this.sat - e.since, /* what a great one lost goes with it */ this.now - Math.max(e.from, this.ended) - 0.4) : this.now - e.from) / e.life;
  /** When a great one broke that ends slowly; until then never. */ private ended = Infinity;
  /** What a ship loses or gains sets out on the outer side of its number and goes up and away from it, while the new number stays where it always is: both stood on one place, and then so close that they read as one (asked for so by the lead, 2026-12-23). A ship that is thrown has it at the end that points away from the hit, for the other's is there too. */
  counts(id: string, n: number): void {
    const f = foeOf(this.view as Fight, id); if (f === undefined || n === 0) return;
    // Two blows in one turn are one number that grows: the second stood on the first (asked for so, 2026-12-23). But what it got back in between closes that number: a pane of the Glasshouse was whole again, and a throw of 5 said 17.
    const last = this.fx.findLast((e): e is Fx & { readonly k: "say" } => e.k === "say" && e.lost?.id === id && this.aged(e) < 1), had = last !== undefined && Math.sign(last.lost!.n) === Math.sign(n) ? last : undefined, all = n + (had?.lost?.n ?? 0); if (had !== undefined) this.fx = this.fx.filter((e) => e !== had);
    const p = this.p(id), of = this.numbered(f, all); this.add({ k: "say", x: p.x + of.x, y: p.y + of.y, of, lost: { id, n: all }, text: signed(all), px: this.lostPx(f, all), color: n < 0 ? C.chalk : WARN, from: this.now, life: 1, stays: true });
  }
  /** How large that is written: at the great number never larger than it. */
  private lostPx(f: Foe, n: number): number { return f.kind === HANGS ? Math.min(pxOf(n), 0.8 * 43 * this.small(f)) : pxOf(n); }
  private numbered(f: Foe, n: number, but?: Fx): { readonly id: string; readonly x: number; readonly y: number; readonly way: Spot; readonly flew?: true } {
    const { id } = f;
    const z = this.z, p = this.p(id), px = this.lostPx(f, n), wide = (q: number): number => 11 * z * String(q).length, m = this.mark(f), others = this.fx.flatMap((e) => (e.k === "say" && e !== but && e.of?.id === id && this.now - e.from < 0.7 * e.life ? [e.px ?? 38] : [])), /* one under the other, and none on another */ under = others.length === 0 ? 0 : others.reduce((n, q) => n + q, 0) + (px - others[0]!) / 2, own = ((wide(Math.abs(n)) + 12 * z) * px) / 38, out = wide(f.hull) + 18 * z + own, side = m.x - out - own - 40 * z > 0 ? -1 : 1;
    /* over the great number, and not on it */ if (f.kind === HANGS) return { id, x: m.x - p.x - (0.62 * String(this.stake(f).is).length / 2 + 0.3) * 43 * this.small(f) * z - own, y: m.y - p.y - (6 - 0.95 * under) * z, way: { x: -30 * z, y: -36 * z } };
    return this.flights.has(id) ? { id, x: 0, y: this.radius(id), way: { x: 0, y: 26 * z }, flew: true } : /* beside it is stone, and no room on the other side: under it, where no blow of its own is written */ side > 0 && this.narrow(f) && !f.acts.some((a) => a.n !== undefined) ? { id, x: m.x - p.x, y: m.y - p.y + (78 + 0.95 * under) * z, way: { x: 0, y: 26 * z } } : /* never up under the strip: a loss of 104 was half behind it (2026-12-27) */ ((top) => ({ id, x: m.x - p.x + side * out, y: top - p.y, way: { x: side * 30 * z, y: -Math.min(36 * z, Math.max(0, top - this.bar - 0.55 * px)) } }))(Math.max(this.bar + 0.55 * px, m.y - (6 - 0.95 * under) * z));
  }
  /** Several blows at one ship at nearly the same time: their numbers stand side by side. */
  private besides<T extends Fx & { readonly k: "say" }>(fx: T): T {
    const z = this.z, now = this.fx.filter((e) => e.k === "say" && fx.from - e.from < e.life), /* nor does what a container took stand on the hull number of the ship held beside it (asked for so, 2026-12-24) */ hulls = (this.view?.foes ?? []).filter((f) => handsOn(this.view as Fight, f.id).length > 0).map((f) => this.mark(f));
    const reads = (q: Spot): boolean => hulls.every((m) => Math.abs(m.x - q.x) > 50 * z || Math.abs(m.y - q.y) > 30 * z), all = [0, -44].flatMap((y) => [0, 62, -62, 124, -124].map((x) => ({ x: fx.x + x * z, y: fx.y + y * z })));
    // On the side of the container away from the ship, at the height of what it has left: over or beside the hull number it was the ship's.
    const held = (this.view?.foes ?? []).find((f) => handsOn(this.view as Fight, f.id).length > 0), out = held !== undefined && this.p(held.id).x < fx.x ? 1 : -1, by = hulls.some((m) => Math.abs(m.x - fx.x) < 120 * z && Math.abs(m.y - fx.y) < 110 * z);
    const shown = now.flatMap((e) => (e.k !== "say" ? [] : [e.of === undefined || isWound(e.of.id) ? e : { x: this.p(e.of.id).x + e.of.x, y: this.p(e.of.id).y + e.of.y }]));
    const free = [...(by ? [{ x: fx.x + out * 74 * z, y: fx.y + 46 * z }] : []), ...all].find((q) => reads(q) && shown.every((e) => Math.abs(e.x - q.x) > 58 * z || Math.abs(e.y - q.y) > 40 * z));
    return free === undefined ? fx : { ...fx, ...free, ...(fx.of === undefined ? {} : { of: { ...fx.of, x: fx.of.x + free.x - fx.x, y: fx.of.y + free.y - fx.y } }) };
  }
  /** It goes down into this bay whole, and is there in `lead` seconds (Gullet: asked for so, 2026-12-24). */
  swallows(id: string, rib: number | null, lead: number): void {
    if (this.o.calm || rib === null || !this.pos.has(id)) return;
    const p = this.p(id), bay = [0, 1].flatMap((i) => this.o.her.place(`cubicle:${4 * rib + i}`) ?? []), to = bay.length === 0 ? this.rib(rib) : { x: bay.reduce((n, q) => n + q.x, 0) / bay.length, y: bay[0]!.y };
    // Its bow is what it strikes with: that goes in first.
    const f = foeOf(this.view as Fight, id), gun = f === undefined ? null : (this.hulls?.gun(id) ?? null), bow = gun === null ? Math.PI : Math.atan2(gun.y - p.y, gun.x - p.x), lean = Math.atan2(Math.sin(Math.PI / 2 - bow), Math.cos(Math.PI / 2 - bow));
    this.gulps.add(id, { x: to.x - p.x, y: to.y - p.y }, 0.25 * this.radius(id), 0.8 * lean, this.now, lead); this.happens = { at: () => this.p(id), until: this.now + lead + 0.6 }; this.o.her.tell({ swallows: { x: to.x, lead: lead / this.rate } });
    this.add({ k: "ring", x: to.x, y: to.y, r: 80 * this.z, color: "rgba(255,190,178,.55)", from: this.now + 0.92 * lead, life: 0.45 });
  }
  /** Where her brow is, the foremost of her. */
  private brow(): Spot { const { under } = this.o.her, tail = under(-9999), head = under(9999), long = (head?.x ?? 0) - (tail?.x ?? 0); return head === null ? this.rib(0) : { x: head.x + 0.27 * long, y: head.y + 0.16 * long }; }
  /** She sets out for the ship that is held out before her brow, and is there in `lead` seconds; the harder, the farther (Dead Ahead: asked for so, 2026-12-24). */
  runsDown(id: string, lead: number, harm: number): void {
    if (this.o.calm || !this.pos.has(id)) return; const p = this.p(id), brow = this.brow(), far = (36 + 1.6 * Math.min(25, harm)) * this.k, x = Math.min(this.w - 40 * this.z, brow.x + far + 22 * this.z);
    this.downs.add(id, { x: x - p.x, y: brow.y - p.y }, far, this.now, lead); this.o.her.tell({ runs: { lead: lead / this.rate, far } }); this.happens = { at: () => this.p(id), until: this.now + lead + 0.9 };
  }
  /** And meets it: plates fly, and for a moment all of it stands still. */
  runDown(id: string, harm: number): void {
    const p = this.p(id), z = this.z, how = Math.min(1, harm / 20); this.shake(id, 1); this.add({ k: "bits", x: p.x - 18 * z, y: p.y, n: 12 + Math.round(26 * how), color: "#c9d3dc", from: this.now, life: 0.8, seed: this.now * 7 + p.x }); if (this.o.calm) return;
    this.add({ k: "ring", x: p.x - 18 * z, y: p.y, r: (60 + 60 * how) * z, color: "rgba(255,214,170,.6)", from: this.now, life: 0.35 }); this.jolt(0.35 + 0.65 * how); this.stop = { left: 0.03 + 0.05 * how, owes: 0 };
  }
  /** Two blows meet before that bay (False Rib: asked for so, 2026-12-24). */
  clash(rib: number, harm: number): void {
    const p = this.stops(rib), z = this.z, how = Math.min(1, harm / 20); this.add({ k: "bits", x: p.x, y: p.y, n: 14 + Math.round(20 * how), color: "#ffd9a0", from: this.now, life: 0.8, seed: this.now * 7 + harm }); if (this.o.calm) return;
    this.add({ k: "ring", x: p.x, y: p.y, r: (54 + 40 * how) * z, color: "rgba(255,214,170,.6)", from: this.now, life: 0.35 }); this.jolt(0.3 + 0.5 * how); this.stop = { left: 0.03 + 0.05 * how, owes: 0 };
  }
  /** It is dragged on to the next bay along her, and leaves plates behind on the way (Keelhaul: asked for so, 2026-12-24). */
  haulsOn(id: string, rib: number, lead: number): void {
    const f = foeOf(this.view as Fight, id), q = this.pos.get(id); if (f === undefined) return; const from = this.p(id), z = this.z; f.rib = rib; if (this.o.calm || q === undefined) return;
    const to = this.frontOf(rib), way = Math.sign(to.x - from.x), low = 0.55 * this.radius(id); q.vx += 3.2 * (to.x - from.x); q.shake = 1; this.jolt(0.28);
    this.add({ k: "chips", of: this.kindOf(id), x: (from.x + to.x) / 2, y: from.y - low, way: { x: -way, y: -0.35 }, n: 6, size: 12, color: PLATE, from: this.now + 0.4 * lead, life: 0.9, seed: this.now * 5 + to.x });
    this.add({ k: "bits", x: to.x - way * 30 * z, y: from.y - low, n: 16, color: "#ffd9a0", from: this.now + CROSSES * lead, life: 0.6, seed: this.now * 7 + to.x });
  }
  shake(id: string, how: number): void { const q = this.pos.get(id); if (q !== undefined) q.shake = how; }
  jolt(how: number): void { if (!this.o.calm) this.quake = Math.max(this.quake, how); }
  /** The whole picture under a heavy blow. */
  private shaken: Animation | undefined; private closer: Animation | undefined;
  /** Wounds that open just now: since when, from where to where, and by how hard a blow. */
  private readonly gashes = new Map<number, { readonly at: number; readonly from: number; readonly to: number; readonly n: number }>();
  /** A blow of `n` with an edge opens this rib of hers, from `was` to `is`, both as what bleeds there. `at_once`: nobody is shown how. */
  gashed(rib: number, was: number, is: number, n: number, by: string | null, at_once: boolean): void {
    if (at_once || this.o.calm) { this.gashes.delete(rib); this.o.her.tell({ wounds: { [rib]: gape(is) } }); return; }
    const p = this.rib(rib), from = by !== null && this.pos.has(by) ? this.p(by) : { x: p.x, y: p.y - 1 }, far = Math.hypot(from.x - p.x, from.y - p.y) || 1, had = this.gashes.get(rib);
    this.gashes.set(rib, { at: this.now, from: had === undefined ? gape(was) : gashAt(this.now - had.at, had.from, had.to, had.n), to: gape(is), n });
    this.add({ k: "gush", x: p.x, y: p.y, way: { x: (from.x - p.x) / far, y: (from.y - p.y) / far }, n, seed: this.now * 7 + p.x, from: this.now, life: lasts(n) });
  }
  private opensOn(): void {
    if (this.gashes.size === 0) return; const wounds: Record<number, number> = {};
    for (const [rib, { at, from, to, n }] of this.gashes) { const t = this.now - at; wounds[rib] = gashAt(t, from, to, n); if (t >= SETTLES) this.gashes.delete(rib); }
    this.o.her.tell({ wounds });
  }
  /** A weapon is in this rib of hers. `room`: milliseconds of the turn until the next one is. A heavy one holds everything still for a moment, and then the whole picture shakes, she and the ships and the numbers as one (asked for so, 2026-12-23). */
  /** `by`: whose blow it was, if it was a blunt one: that way it pushes her. */
  struck(rib: number, harm: number, room: number, by: string | null = null): void {
    const { stop, level } = weighs(harm), k = Math.min(1, room / 1000 / level); const at = by === null ? this.rib(rib) : this.dents(rib), from = by !== null && this.pos.has(by) ? this.p(by) : { x: at.x, y: 0 }, far = Math.hypot(at.x - from.x, at.y - from.y) || 1; this.o.her.tell({ struck: { at, harm, room: (by === null ? k * level : room / 1000) / this.rate, ...(by === null ? {} : { push: { x: (at.x - from.x) / far, y: (at.y - from.y) / far } }) } }); this.happens = { at: () => this.rib(rib), until: this.now + 1.2 }; if (this.o.calm) return;
    // From 10 her free hands are flung out to the side the blow came down on, and swing home: their numbers with them.
    const flung = harm < 10 ? 0 : 55 * Math.min(20, harm) * this.z * k, side = this.rib(rib, true).x < this.rib(2, true).x ? -1 : 1; if (flung > 0) for (const a of (this.view as Fight).arms) { const q = a.on === null ? this.pos.get(a.id) : undefined; if (q !== undefined) { q.vx += side * flung; q.vy -= 0.5 * flung; } }
    if (stop === 0) return;
    // The eye goes nearer to where it went in, and back.
    if (by === null) { const box = this.host.getBoundingClientRect(), up = this.host.parentElement?.getBoundingClientRect(), transformOrigin = `${(at.x * box.width) / this.w + box.x - (up?.x ?? 0)}px ${(at.y * box.height) / this.h + box.y - (up?.y ?? 0)}px`, still = stop * k; this.closer = this.host.parentElement?.animate([{ scale: "1", transformOrigin, easing: "ease-out" }, { scale: "1.03", transformOrigin, offset: 0.12 }, { scale: "1.03", transformOrigin, offset: Math.max(0.12, Math.min(0.5, still / (still + 0.45) + 0.05)), easing: "ease-in-out" }, { scale: "1", transformOrigin }], { duration: ((still + 0.45) * 1000) / this.rate }); }
    // Under the great blow of a great one all of it stands still longer, and shakes harder and for longer (asked for so, 2026-12-23).
    const rams = [...this.rammed.keys()].some((id) => this.rams(id)) && harm >= 15; if (rams) this.jolt(1);
    this.stop = { left: stop * k * (rams ? 1.7 : 1), owes: 0 }; const wide = (rams ? 24 : 9) * this.k, all = Array.from({ length: SHAKES + 1 }, (_, i) => { const q = wide * (1 - i / SHAKES) ** 1.4; return { translate: `${(q * Math.sin(i * 2.4) * 0.7).toFixed(2)}px ${(q * Math.cos(i * 2.9)).toFixed(2)}px` }; });
    this.shaken = this.host.parentElement?.animate([{ translate: "0 0" }, ...all], { delay: (stop * k * (rams ? 1.7 : 1) * 1000) / this.rate, duration: (rams ? 420 : 220) / this.rate });
  }
  voice(e: Ev): void {
    const id = e.id; if (this.busy && (e.t === "hurt" || e.t === "break") && id != null && this.pos.has(id)) this.happens = { at: () => this.p(id), until: this.now + 0.9 };
    // What grows on its way to a hand is heard as the hand has it (`grows`).
    // A hand that is brought to something is heard to touch it as it is seen to, however fast the turn plays, and by how large that is (asked for so, 2026-12-24).
    const on_ = e.t === "grab" || e.t === "pass" ? (e.to ?? e.id) : null, says: Ev = on_ != null && this.pos.has(on_) ? { ...e, in: this.o.calm ? 0 : (1000 * SHUTS) / this.rate, large: this.radius(on_) / this.z } : (e.t === "grips" || e.t === "down" || e.t === "haul" || e.t === "slides") && typeof e.in === "number" ? { ...e, in: e.t !== "grips" && this.o.calm ? 0 : e.in / this.rate } : e;
    if (e.t !== "grow" || !this.owes(e.id ?? "")) this.o.say(says);
    // It has been brought there: now it closes, and what it holds feels that (`clasped`).
    if ((e.t === "grab" || e.t === "pass") && !this.o.calm) { const { arm, id, to } = e, hand = e.t === "pass" ? id : arm, on = to ?? id; if (hand != null && on != null) this.clasps.closes(hand, on, this.now); }
  }
  /** The fight as it is felt: a hand that is still closing does not hold yet, so the ring and the catch wait for its fingers. */
  private felt(v: Fight): Fight {
    const open = this.clasps.open(); if (open.length === 0) return v;
    const key = open.join(); if (this.feels?.of === v && this.feels.key === key) return this.feels.as;
    this.feels = { of: v, key, as: { ...v, arms: v.arms.map((a) => (open.includes(a.id) && a.on !== null ? { ...a, on: null } : a)) } }; return this.feels.as;
  }
  private feels: { readonly of: Fight; readonly key: string; readonly as: Fight } | null = null;
  /** A hand has shut: what it holds is pulled toward it a little, and tips. */
  private clasped(hand: string, on: string): void {
    const q = this.pos.get(on), a = this.p(hand), p = this.p(on), long = Math.hypot(a.x - p.x, a.y - p.y) || 1, v = this.view as Fight, f = foeOf(v, on); if (q === undefined || isWound(on) || handOf(v, on) !== undefined) return;
    const how = (f === undefined ? 240 : HEAVY.has(f.kind) ? 140 : 760) * this.z; q.vx += ((a.x - p.x) / long) * how; q.vy += ((a.y - p.y) / long) * how; if (f !== undefined) q.shake = Math.max(q.shake, 0.55);
  }
  /** Of the playing turn: all hands on a ship open and clench, and it gives in `lead` seconds: the harder, the more of its hull that takes. */
  presses(id: string, lead: number, share: number): void { if (!this.o.calm) this.clasps.press(id, this.now, lead, 0.55 + 0.55 * Math.min(1, share / 0.3)); }
  /** Of several hands on a ship this one opens and closes now, and stays closed until the ship gives to all of them. */
  clenches(hand: string, lead: number): void { if (!this.o.calm) this.clasps.press(hand, this.now, lead, 0.85, Infinity); }
  /** This one hand squeezes the ship it holds, now and by itself: it shuts, pulls the ship toward it, and splinters fly from under it. */
  nips(hand: string, id: string): void {
    const p = this.p(id), a = this.p(hand), long = Math.hypot(a.x - p.x, a.y - p.y) || 1, way = { x: (a.x - p.x) / long, y: (a.y - p.y) / long }, q = this.pos.get(id); if (this.o.calm) return;
    this.clasps.press(hand, this.now, 0.05, 1); if (q !== undefined) { q.vx += way.x * 260 * this.z; q.vy += way.y * 260 * this.z; }
    this.add({ k: "chips", of: this.kindOf(id), x: (a.x + p.x) / 2, y: (a.y + p.y) / 2, way, n: 4, size: 10, color: PLATE, from: this.now, life: 0.8, seed: this.now * 5 + a.x });
  }
  /** It has come to stand where hands of hers give something for that: they close, a ship starts under them, and what the bay said rises over it (asked for so, 2026-12-24). */
  gains(id: string, rib: number): void {
    const { next } = this, stands = (foeOf(next, id) ?? thingOf(next, id))?.rib === rib, all = stands ? (this.o.rules.seats?.(next, id).find((q) => q.rib === rib)?.gives.filter((q) => !q.ends) ?? []) : []; if (all.length === 0) return;
    for (const { arm } of all) this.clasps.press(arm, this.now, 0.05, 1); if (id[0] === "f") this.presses(id, 0.05, 0.3);
    const p = this.frontOf(rib), z = this.z; [...new Set(all.map((q) => q.says))].forEach((text, i) => this.add({ k: "say", x: p.x, y: p.y - (96 + 26 * i) * z, text, px: this.phone ? 14 / z : 24, color: GAINS.words, from: this.now, life: 1.6 }));
    this.voice({ t: "gains", id });
  }
  /** What a hand squeezes with besides its own grip: what stands on both sides of the ship comes at it as jaws do, the ship buckles, and they go back (asked for so, 2026-12-24). */
  jaws(hand: string): void {
    const v = this.view as Fight, a = handOf(v, hand), f = foeOf(v, a?.on ?? null); if (this.o.calm || a === undefined || f === undefined || a.card !== "cargoVise") return;
    const to = this.p(f.id); for (const q of [...v.things, ...v.foes]) { const it = this.pos.get(q.id); if (q.rib === null || f.rib === null || Math.abs(q.rib - f.rib) !== 1 || it === undefined) continue; it.vx += 13 * (to.x - it.x); this.shake(f.id, 1); this.add({ k: "bits", x: (to.x + it.x) / 2, y: to.y, n: 8, color: PLATE, from: this.now, life: 0.7, seed: this.now * 5 + it.x }); }
  }
  /**
   * It has taken its part of the hull. That stands by the number of the hull, each over the one before it, and in `secs` they are one: at the
   * hands they stood among the grips, and nobody could say which was which (asked for so, 2026-12-24). No hand's: it comes out of the ship itself.
   */
  takesPart(id: string, hand: string | null, n: number, secs: number): void {
    const f = foeOf(this.view as Fight, id); if (f === undefined || n === 0) return;
    const z = this.z, p = this.p(id), a = hand === null ? { x: p.x, y: p.y + 0.6 * this.radius(id) } : this.p(hand), long = Math.hypot(a.x - p.x, a.y - p.y) || 1, way = { x: (a.x - p.x) / long, y: (a.y - p.y) / long };
    // What it has lost in this turn already stands where the sum will.
    const lost = this.fx.findLast((e): e is Fx & { readonly k: "say" } => e.k === "say" && e.lost?.id === id && e.lost.n < 0 && this.aged(e) < 1), of = lost?.of ?? this.numbered(f, -n), sum = { x: p.x + of.x, y: p.y + of.y }, out = of.x < 0 ? -1 : 1;
    const read = [...this.fx.flatMap((e) => (e.k === "part" ? [{ x: this.p(e.of.id).x + e.of.x + e.by.x, y: this.p(e.of.id).y + e.of.y + e.by.y }] : e.k === "say" ? [{ x: e.x, y: e.y }] : [])), ...this.figures(this.view as Fight), ...this.incoming.values()];
    const all = [[0, 0], [0, -1], [0, -2], [0, -3], [0, -4], [1, 0], [1, -1], [1, -2], [2, 0], [2, -1], [0, 1], [1, 1], [0, 2]].map(([x = 0, y = 0]) => ({ x: sum.x + 62 * x * out * z, y: sum.y + 35 * y * z })).filter((q) => q.y > this.bar + 20 * z && q.x > 30 * z && q.x < this.w - 30 * z), at = all.length === 0 ? sum : clearest(all, read, 34 * z);
    this.add({ k: "part", of, by: { x: at.x - sum.x, y: at.y - sum.y }, text: signed(-n), from: this.now, life: Math.max(0.05, secs) });
    this.shake(id, 0.45); if (this.o.calm) return;
    this.add({ k: "chips", of: this.kindOf(id), x: (a.x + p.x) / 2, y: (a.y + p.y) / 2, way, n: 5, size: 10, color: PLATE, from: this.now, life: 0.8, seed: this.now * 5 + a.x });
  }
  /** From the middle of a ship that is all spars most of the way to its bow; none for a hull of plates. */
  private spar(id: string, part = 0.7): Spot | undefined { const f = this.view === null ? undefined : foeOf(this.view, id); if (f === undefined || this.hulls?.way?.(f.kind)?.still !== true) return undefined; const to = this.keel(f); return { x: part * to.x, y: part * to.y }; }
  private kindOf(id: string): string | undefined { return this.view === null ? undefined : foeOf(this.view, id)?.kind; }
  /** The hull has given: it shakes, and splinters come out from under every palm. */
  yields(id: string): void {
    const p = this.p(id), z = this.z, how = this.clasps.gives(id, this.now) || 0.6; this.shake(id, 1); for (const a of handsOn(this.view as Fight, id)) this.clasps.gives(a.id, this.now); this.jolt(0.32 * how);
    handsOn(this.view as Fight, id).forEach((a, i) => { const q = this.p(a.id), x = p.x + (q.x - p.x) * 0.5, y = p.y + (q.y - p.y) * 0.5, long = Math.hypot(q.x - p.x, q.y - p.y) || 1; this.add({ k: "chips", of: this.kindOf(id), line: this.spar(id, 0.3), x, y, way: { x: (q.x - p.x) / long, y: (q.y - p.y) / long }, n: Math.round(12 * how), size: 12, color: PLATE, from: this.now, life: 1, seed: this.now * 5 + i * 3.1 + x }); this.add({ k: "bits", x, y, n: Math.round(12 * how), color: "#dfe8f0", from: this.now, life: 0.5, seed: this.now * 3 + i + y }); });
    if (handsOn(this.view as Fight, id).length === 0) this.add({ k: "bits", x: p.x, y: p.y, n: 7, color: "#8da0b3", from: this.now, life: 0.75, seed: this.now * 7 + p.x * z });
  }
  get her(): Her { return this.o.her; }
  get unit(): number { return this.z; }
  /** The fight a playing turn is on its way to. */
  get next(): Fight { const s = this.shown as Shown; return s.next ?? s.see; }
  /** The battle over the city is won, and its end is drawn by itself (`freed.ts`; asked for so, 2026-12-27). */
  private victory: Freed | null = null;
  /** Everybody lets go, what is left of the ships is taken over as it hangs there, and nothing speaks of them any more. */
  private endsIt(why: "lit" | "broken", crown: ConstructorParameters<typeof Freed>[1]["crown"], others: readonly string[], falls?: number): void {
    if (this.victory !== null) return; const v = this.view as Fight, small = others.flatMap((id) => { const it = this.hulls?.portrait?.(id) ?? null; return it === null ? [] : [it]; }).toSorted((a, b) => a.at.x - b.at.x), root = this.host.parentElement;
    v.arms = v.arms.map((a) => (a.on === null ? a : { ...a, on: null })); /* and what drifts, or was in a hand, is gone with them: half a container hung in the sky over the city that was free (a player, 2026-12-28) */ v.things = v.things.filter((q) => q.home !== null); v.foes = v.foes.filter((f) => !others.includes(f.id) && !(this.o.rules.crown(f.kind) && f.kind !== HAS_WALL && f.kind !== HAS_GATES && (why === "lit" || crown !== null))); this.fx = []; this.hushed = true;
    const hers = [...(root?.querySelectorAll<HTMLElement>(":scope > :is(.hf-hold, .hf-her, .hf-front)") ?? []), ...this.host.querySelectorAll<HTMLElement>(":scope > :is(.hff-look:not([data-fleet]), .hff-arms)")];
    this.victory = new Freed(this.host, { why, crown, small, lights: why === "lit" ? 40 : Math.max(0, this.next.lights ?? 40), ...(falls === undefined ? {} : { falls }), page: { w: this.w, h: this.h, z: this.z, phone: this.phone }, calm: this.o.calm || this.o.brief?.() === true, words: FREE, stays: this.shown?.played?.key !== "end" }, hers);
  }
  /** The flagship breaks as large as it is, and not as any ship does; a house and a wall have a way of their own to go, and go it. Whether it is seen to here. */
  sunders(id: string, free: Ev | null): boolean {
    const v = this.view as Fight, f = foeOf(v, id); if (free === null || free.id !== id || f === undefined) return false; const it = f.kind === HAS_WALL || f.kind === HAS_GATES ? null : (this.hulls?.portrait?.(id) ?? null);
    this.endsIt("broken", it, runningIn(free), f.kind === HAS_WALL ? 5.15 : f.kind === HAS_GATES ? 4.4 : undefined); if (it === null) this.back.style.clipPath = `inset(0 0 ${Math.max(0, this.h - 1.07 * (f.kind === HAS_WALL ? wallFoot(this.page) : footOf(this.page)))}px 0)`; else this.back.style.visibility = "hidden"; return it !== null;
  }
  frees(e: Ev): void {
    const v = this.view as Fight, f = e.id === undefined ? undefined : foeOf(v, e.id); if (e.why !== "lit") return this.endsIt("broken", null, runningIn(e));
    const wall = (rises: "house" | "wall"): { readonly wall: HTMLCanvasElement; readonly rises: "house" | "wall" } => { const c = Object.assign(document.createElement("canvas"), { width: this.back.width, height: this.back.height }); const low = Math.ceil((rises === "house" ? wallFoot(this.page) : footOf(this.page)) * (this.back.height / this.h)); /* below its foot there is only what stood behind her hands */ c.getContext("2d")?.drawImage(this.back, 0, 0, c.width, low, 0, 0, c.width, low); return { wall: c, rises }; };
    this.endsIt("lit", f === undefined ? null : f.kind === HAS_WALL ? wall("house") : f.kind === HAS_GATES ? wall("wall") : (this.hulls?.portrait?.(f.id) ?? null), runningIn(e).filter((id) => { const q = foeOf(v, id); return q !== undefined && !this.inGates(v, q); }));
  }
  /** The fight is won. */
  homeward(room = STOWS): void { if (this.victory !== null) return; const v = this.view as Fight; /* another ship comes: her doors stay shut, and her containers go back into her (asked for so, 2026-12-24) */ if (v.follows === true) { this.hushed = true; const ids = this.o.rules.keeps(v); this.going = { from: this.now, ids: new Set(ids), out: new Set(ids), gold: new Map(), into: null }; /* those of the next fight grow out of her after that */ if (!this.o.calm) for (const el of [...this.host.querySelectorAll<HTMLElement>(".hff-look:not([data-fleet])"), this.arms.feet?.() ?? null]) el?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 1000 * room, easing: "ease-in", fill: "forwards" }); return; } /* it is won: the doors of her back rise, before her hands come up on the next page (asked for so, 2026-12-23) */ this.won = true; this.stoneTill = 0; this.o.her.tell({ open: true }); /* The last ship of the run is broken: her hands rise, and go on rising as the page changes (asked for so, 2026-12-23). */ if (this.o.rules.over(v) === "in" && this.o.her.loosens !== undefined) { this.hushed = true; this.host.dataset["over"] = "won"; this.floating = this.o.her.loosens(true); this.letsLoose(); this.doubled = true; } const ids = this.o.rules.keeps(v); const own = ids.filter((id) => (thingOf(v, id)?.home ?? null) !== null).sort((a, b) => this.p(a).x - this.p(b).x), into = this.setsHome(v, ids, room), lands = into === null ? null : this.bringing.last(this.now); /* what comes down into her is looked at until it lies there: only then do her containers turn gold, the nearest to it first (asked for so, 2026-12-24) */ if (lands !== null) { const at = this.rackAt(into?.get(lands.id)) ?? this.p(lands.id); own.sort((a, b) => Math.abs(this.p(a).x - at.x) - Math.abs(this.p(b).x - at.x)); } this.going = { from: this.now, ids: new Set(ids), out: new Set(ids), gold: new Map(own.map((id, i) => [id, lands === null ? golden(i, own.length) : after(i, own.length, lands.in, room)])), into }; takes(ids.flatMap((id) => { const q = thingOf(v, id); return q?.kind === "wreck" && /* one that only holds containers of hers is not among what she has won */ q.memo?.["pays"] !== 0 ? [{ id, kind: q.of ?? "picket" }] : []; })); }
  /** The paint of a container, the same in her hand as on her back. */
  private paint(id: string): string | null {
    const at = this.berths.get(id), now = at === undefined ? null : this.o.her.paint(at);
    // Once it is lifted she no longer has it to look at.
    if (now !== null) this.paints.set(id, now);
    /* one that was made in this fight, and has never stood in her */ return now ?? this.paints.get(id) ?? (/^c\d+$/.test(id) ? boxPaint(Number(id.slice(1)) % 16) : null);
  }
  private readonly paints = new Map<string, string>();
  /** How far home a thing is, 0 to 1. */
  private homing(id: string): number { return this.going === null || !this.going.ids.has(id) || /* it is seen going into her, and lies there until the page changes (asked for so, 2026-12-24) */ (this.going.into !== null && thingOf(this.view as Fight, id)?.kind === "wreck") ? 0 : Math.max(0, Math.min(1, (this.now - this.going.from - (this.going.gold.get(id) ?? 0)) / STOWS)); }
  /** The small window on Viviston. */
  /** Whom something thrown high comes down on: the ship it was thrown at, or when that is gone the weakest, as the rules have it. */
  private below(v: Fight, q: Thing): Foe | undefined { return foeOf(v, typeof q.land === "string" ? q.land : null) ?? this.o.rules.weakest(v); }
  /** Something thrown high hangs over the shoulder of the ship it comes down on, `n` others before it. */
  private aloft(v: Fight, q: Thing, n: number): Spot {
    const f = this.below(v, q), z = this.z;
    if (f === undefined) return { x: this.w * 0.48 + 110 * n * z, y: this.bar + 90 * z };
    const p = this.p(f.id), r = this.radius(f.id), out = r + (48 + 92 * n) * z, right = p.x + out < this.w - (v.battle === undefined ? 60 : 270) * z;
    return { x: right ? p.x + out : p.x - out, y: Math.max(this.bar + 46 * z, p.y - r * 0.72) };
  }
  /** Three ships at once have stood here: the tail of the third lies where the city would be, so for this fight it is lower down, before her head, and on a phone above what is said over the button (asked for so, 2026-12-24). Where Appeal or Absolute stands it hangs under the foot of their wall: over that, in the grey, neither could be read. */
  private crowded: "ships" | "wall" | null = null;
  /** The radio in the hand `by` has called Viviston, and the ship breaks from the inside in `lead` seconds. */
  /** The missiles of the city, and as they hit. */
  private salvo(t: CanvasRenderingContext2D, e: Fx & { readonly k: "volley" }): void {
    const { z, h } = this, s = this.now - e.from, rnd = (i: number): number => Math.abs(Math.sin(e.seed + i * 12.9898) * 43758.5453) % 1, MANY = SALVO, FLIES = 0.68;
    e.to.forEach((to, k) => { for (let i = 0; i < MANY; i++) {
      const n = i + MANY * k, b = to[i]!, a = { x: this.w * (0.2 + (0.6 * (i + rnd(n))) / MANY), y: h - 60 * z }, starts = (1 - FLIES) * e.lead * (i / (MANY - 1)), q = e.lead === 0 ? 1.01 : (s - starts) / (FLIES * e.lead);
      if (q <= 0) continue;
      const at = (u: number): Spot => { const v = u * (0.55 + 0.45 * u), side = Math.sin(v * Math.PI) * (rnd(n + 9) - 0.5) * 90 * z; return { x: a.x + (b.x - a.x) * v + side, y: a.y + (b.y - a.y) * v }; };
      if (q < 1) {
        // Small, far under her, and larger as it comes.
        const p = at(q), was = at(Math.max(0, q - 0.24)), size = 0.4 + 0.8 * q, long = Math.hypot(p.x - was.x, p.y - was.y) || 1, x = (p.y - was.y) / long, y = (was.x - p.x) / long, wide = 7 * z * size;
        t.beginPath(); t.moveTo(was.x, was.y); t.lineTo(p.x + wide * x, p.y + wide * y); t.lineTo(p.x - wide * x, p.y - wide * y); t.closePath(); t.fillStyle = "rgba(13,23,25,.96)"; t.fill(); t.lineWidth = 1.6; t.strokeStyle = C.chalk; t.lineJoin = "round"; t.stroke();
        t.save(); t.translate(p.x, p.y); t.rotate(Math.atan2(p.y - was.y, p.x - was.x) - Math.PI / 2); this.shell(t, 74 * z * size, true); t.restore(); continue;
      }
      // It bursts as a comic draws it: a star of paper with an ink line.
      const since = s - starts - FLIES * e.lead, big = Math.min(1, since / 0.07) * Math.max(0, 1 - Math.max(0, since - 0.16) / 0.3), r = (46 + 34 * rnd(n + 5)) * z * big; if (r < 2) continue;
      t.beginPath(); for (let j = 0; j < 18; j++) { const way = (j * Math.PI) / 9 + rnd(n), far = j % 2 === 0 ? r * (0.85 + 0.4 * rnd(n + j)) : 0.52 * r; t.lineTo(b.x + far * Math.cos(way), b.y + far * Math.sin(way)); } t.closePath(); t.fillStyle = "rgba(13,23,25,1)"; t.fill(); t.lineWidth = 2.4; t.strokeStyle = C.chalk; t.lineJoin = "round"; t.stroke();
    } });
  }
  /** As its lights change the city says by how much, at their number, and at each loose ship that puts one out: one never understood how they come on (a player, 2026-12-27). */
  lights_(e: Ev): void {
    const grows = Number((e as { readonly grows?: number }).grows ?? 0), at = this.lightsAt(), z = this.z; if (grows > 0) this.add({ k: "say", x: at.x + 34 * z, y: at.y - 34 * z, text: `+${grows}`, px: 44, color: C.good, from: this.now, life: 1.3 });
    for (const { id, n } of (e.by ?? []) as unknown as readonly { readonly id: string; readonly n: number }[]) { if (this.view === null || foeOf(this.view, id) === undefined) continue; const p = this.p(id), r = this.radius(id); this.add({ k: "say", x: p.x + 0.62 * r, y: p.y + 0.66 * r, text: `−${n}`, px: 34, color: WARN, from: this.now, life: 1.1 }); }
  }
  private lightsAt(): Spot { return { x: this.phone ? 30 : 66 * this.z, /* on a phone clear of the arrow over her blood: it stood on it (2026-12-27) */ y: this.phone ? this.h - 146 : this.h - 372 * this.z }; }
  /** At 10, 20 and 30 lights the city strikes: its missiles come up from its own roofs, seven for each ship, and are there together. What it is stands over the city meanwhile (2026-12-27). */
  storms(ids: readonly string[], lead: number, at?: number): void { /* one saying of the city at a time: it strikes up to three times before the first turn, and whoever ends that at once had two on each other (2026-12-27) */ const text = BATTLE.strikes(at); this.fx = this.fx.filter((e) => e.k !== "say" || e.city !== true); this.add({ k: "say", city: true, x: this.w / 2, y: this.h - (this.phone ? 70 : 92 * this.z), text, px: this.phone ? 26 / this.z : 46, color: C.chalk, from: this.now, life: lead + 1.4 }); const rnd = (i: number): number => Math.abs(Math.sin(this.now * 5 + i * 78.233) * 12543.11) % 1, to = ids.map((id, k) => { const f = this.view === null ? undefined : foeOf(this.view, id), { x, y } = this.body(id), r = this.radius(id), all = Array.from({ length: 90 }, (_, i) => ({ x: x + (rnd(2 * i + 7 * k) - 0.5) * 3.4 * r, y: y + (rnd(2 * i + 1 + 7 * k) - 0.5) * 2.4 * r })), on = f === undefined ? [] : all.filter((q) => q.y > this.bar && this.offPlates(f, q) <= 0); return Array.from({ length: SALVO }, (_, i) => on[i] ?? all[i]!); }); if (to.length > 0) this.add({ k: "volley", to, lead: this.o.calm ? 0 : lead, from: this.now, life: (this.o.calm ? 0 : lead) + 0.5, seed: this.now * 3 + 1 }); }
  revolts(id: string, by: string, lead: number): void { const f = this.view === null ? undefined : foeOf(this.view, id); this.add({ k: "revolt", a: this.p(by === "" ? id : by), b: this.p(id), of: id, keel: f === undefined ? { x: this.radius(id), y: 0 } : this.keel(f), lead, from: this.now, life: lead + 0.45 }); }
  /** A blow runs up a chain of hands, from the one on the ship to the last one, and that one flies (crack.ts; asked for so, 2026-12-27). */
  cracks(hands: Crack["hands"], to: string, lead: number): void { this.add({ k: "crack", of: { hands, to }, pace: crackLasts(hands.length) / Math.max(1, 1000 * lead), from: this.now, life: this.o.calm ? 1.1 : lead }); }
  /** As it passes a hand, that one is thrown to the side, each to the other side than the one before, and harder each time. */
  jerks(hand: string, next: string, nth: number): void { const q = this.pos.get(hand), b = this.pos.get(next); if (q === undefined || b === undefined || this.o.calm) return; const long = Math.hypot(b.x - q.x, b.y - q.y) || 1, hard = (nth % 2 === 0 ? 1 : -1) * Math.min(1500, 420 + 95 * nth) * this.z; q.vx -= ((b.y - q.y) / long) * hard; q.vy += ((b.x - q.x) / long) * hard; }
  /** A hand has joined a chain that brings the next one: how long it is now, larger each time. */
  lengthens(hand: string, n: number): void { const p = this.pos.get(hand), on = handOf(this.view as Fight, hand)?.on; if (p === undefined) return; this.fx = this.fx.filter((e) => !(e.k === "say" && e.text.startsWith(LINKED))); this.add({ k: "say", x: p.x + 74 * this.z, y: p.y - 6 * this.z, text: `${LINKED}${n}`, px: Math.min(46, 22 + 2 * n), color: C.chalk, from: this.now, life: 0.8 }); if (on != null) this.jerks(hand, on, n); }
  get window(): Spot { return { x: this.w - 118 * this.z, y: this.crowded === null ? this.bar + 74 * this.z : this.phone ? this.h * (this.crowded === "wall" ? 0.53 : 0.38) : this.bar + 400 * this.z }; }
  /** What she loses rises from the drop itself, left of all that is written beside it: it stood on top of "4 ships burn us for 5 a turn", and neither could be read (the lead, 2026-12-23). One number for what several ships take one after the other: it grows. */
  loses(n: number): void {
    const { x, y } = this.tolls(), { toll } = this, all = n + (toll !== null && this.now - toll.fx.from < 0.7 ? toll.n : 0);
    const fx = { k: "say" as const, x, y, text: `−${all}`, color: "#ff7a68", from: this.now, life: 1 }; this.fx = this.fx.filter((e) => all === n || e !== toll?.fx); this.fx.push(fx); this.toll = { n: all, fx };
  }
  private tolls(): Spot { return { x: this.phone ? 30 : 66 * this.z, y: this.h - (this.phone ? 78 : 130 * this.z) - 44 * this.z }; }
  /** What a blunt blow takes falls from there straight into her blood, in one gush, and is there in so many seconds (asked for so, 2026-12-23). */
  pours(rib: number, n: number, takes: number, many: boolean): void { const { x, y } = this.dents(rib); this.add({ k: "pours", x, y, to: this.tolls(), text: /* the sum of many is told once, at the drop */ many ? "" : `${n}`, px: pxOf(n), from: this.now, life: Math.max(0.24, many ? 0 : takes) }); }
  /** A hand that was thrown comes back from the ship it hit: it flies into her, and the number on it is the one it has the next time (asked for so, 2026-12-24). */
  comesHome(id: string, n: number): void { const { x, y } = this.at()(id), bays = [0, 1, 2, 3, 4].map((r) => this.rib(r)), to = bays.toSorted((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0]!; this.fx.push({ k: "home", x, y, to: { x: to.x, y: to.y }, n, from: this.now, life: HOMES }); }
  private toll: { readonly n: number; readonly fx: Fx } | null = null;
  /** What a ship once took from her comes back as it breaks: it runs out of it and into her blood, a drop for each, and only what is there is counted (asked for so, 2026-12-24). */
  returns(n: number): void { const { owed } = this; this.owed = null; if (owed === null || this.now - owed.at > 0.6 || this.o.calm || n <= 0) return; const { x, y } = owed; this.fx.push({ k: "returns", x, y, to: this.tolls(), n, from: this.now, life: REPAYS.waits + REPAYS.runs + REPAYS.flies }); }
  /** From where: set as such a ship breaks. */ private owed: (Spot & { readonly at: number }) | null = null;
  private returning(): number { return this.fx.reduce((sum, e) => (e.k !== "returns" ? sum : sum + Math.round(e.n * (1 - Math.max(0, Math.min(1, (this.now - e.from - REPAYS.waits - REPAYS.flies) / REPAYS.runs))))), 0); }
  /** Her blood in the picture before, and when it last grew less: the drop beats then, once; and when a drop of it last came back to her. */
  private pulse = { blood: 0, at: -9, back: -9 };
  /** The numbers of the end of this turn that an act has moved, each with when: those answer with the beat her blood has. A hand on a wound moved the arrow at her blood, far from the hand, and nothing led there (asked for so, 2026-12-24). */
  private readonly moved = new Map<string, { readonly n: number; readonly turn: number; readonly at: number; readonly up: boolean }>();
  /** How much of its beat this number still has; `n`: what it is without the act in the hand, null while nobody can say. */
  private answers(id: string, n: number | null, turn: number): { readonly beat: number; readonly up: boolean } {
    const had = this.moved.get(id); if (n !== null && (had === undefined || had.turn !== turn || had.n !== n)) this.moved.set(id, { n, turn, up: n > (had?.n ?? n), at: had !== undefined && had.turn === turn ? this.now : -9 });
    const it = this.moved.get(id); return { beat: this.o.calm || it === undefined ? 0 : Math.exp(-6 * (this.now - it.at)), up: it?.up === true };
  }
  /** Where something stands that has no place of its own. */
  /** Where this is now, for what lies over the board (`swarm.tsx`): a ship, a wound, she herself (`her`) or the city. Null: it is not there. */
  spotOf(id: string): (Spot & { readonly r: number; /** Left of its number and of its blows, and how high the number stands: what is said of it there covers neither (a player had to move ships to read them, 2026-12-27). `top`: the foot of the bar. `loses`: what it has just lost stands there. */ readonly free?: Spot & { readonly top: number; readonly loses: boolean } }) | null {
    const v = this.view; if (v === null) return null;
    if (id === "city") return { x: this.w, y: this.bar + (this.phone ? 6 : 12), r: 0 };
    if (id === "her") { const p = this.rib(2); return { x: p.x, y: p.y + (this.phone ? 46 : 104 * this.z), r: 40 * this.z }; }
    if (isWound(id)) return (v.wounds[Number(id[1])]?.n ?? 0) > 0 ? { ...this.rib(Number(id[1])), r: 42 * this.z } : null;
    return (lateSlot(id) === null ? foeOf(v, id) === undefined || this.felled.has(id) : !(v.comes ?? []).some((x) => x.slot === lateSlot(id))) ? null : { ...this.p(id), r: this.radius(id), ...((f) => (f === undefined || !this.o.rules.crown(f.kind) ? {} : { free: this.freeLeft(f) }))(foeOf(v, id)) };
  }
  private freeLeft(f: Foe): Spot & { readonly top: number; readonly loses: boolean } { const m = this.mark(f), x = this.p(f.id).x; return { top: this.bar, loses: this.fx.some((e) => e.k === "say" && e.lost?.id === f.id && (e.of?.x ?? 0) < 0 && this.aged(e) < 1), x: Math.min(m.x - 11 * this.z * String(f.hull).length, ...this.icons.flatMap((q) => (q.id === f.id && q.x < x - 0.5 * this.radius(f.id) ? [q.x] : []))), y: m.y }; }
  /** Whether this place is on her. */
  isOnHer(at: Spot): boolean { const ribs = Array.from({ length: RIBS }, (_, r) => this.rib(r)), xs = ribs.map((p) => p.x), top = Math.min(...ribs.map((p) => p.y)); return at.y > top - 50 * this.z && at.x > Math.min(...xs) - 160 * this.z && at.x < Math.max(...xs) + 160 * this.z; }
  get middle(): Spot { return { x: this.w * 0.5, y: this.bar + 250 * this.k }; }
  front(rib: number): Spot { return this.frontOf(rib); }
  /** Where a blunt blow meets her that nothing stops: on the leaf of armour beside that rib (asked for so, 2026-12-23). What comes out of Absolute comes down with its light, in the middle of the bay (asked for so, 2026-12-24). */
  dents(rib: number, level = true): Spot { const r = this.rib(rib, level); if (!this.trial) return r; const { x } = this.frontOf(rib, level); return { x, y: this.o.her.under(x)?.y ?? r.y }; }
  /** Where a blow meets what is held in front of a rib. */
  stops(rib: number): Spot { const p = this.frontOf(rib, true); return { x: p.x, y: p.y - 26 * this.z }; }

  /** The windows that have come down after their ship. */
  private readonly felled = new Set<string>();
  /** The windows of the long ship have no light without it; and when nothing more can come of it they fall as it did (asked for so by the lead, 2026-12-22: five of them hung in the sky, and nobody knew that it was over). As her hands rise at the end of the run they fall one after another, held or not: they stayed until the next page (asked for so, 2026-12-23). */
  private stands(v: Fight): readonly Foe[] {
    if (v.foes.every((f) => f.kind !== "station") || v.foes.some((f) => f.kind === "everythingInItsPlace")) { this.felled.clear(); return v.foes; }
    /* those of Absolute have gone with their wall */ if (this.gates !== null) { for (const f of v.foes) if (f.kind === GATE) this.felled.add(f.id); return v.foes.filter((f) => f.kind !== GATE); }
    const over = this.o.rules.over(v) === "in", rises = this.hushed && over && this.going !== null ? this.now - this.going.from : null;
    if (!over) { if (!this.busy) this.felled.clear(); }
    else if (!this.busy || rises !== null) v.foes.filter((f) => f.kind === "station").forEach((f, i) => { if (this.felled.has(f.id) || (rises === null ? handsOn(v, f.id).length > 0 : rises < 0.16 * i)) return; this.felled.add(f.id); this.hulls?.breaks(f.id, null); });
    return v.foes.flatMap((f) => (f.kind !== "station" ? [f] : this.felled.has(f.id) ? [] : [{ ...f, acts: [] }]));
  }
  private readonly scrapes = new Map<string, number>();
  /** What it scrapes off her this turn. */
  private rakes(f: Foe, end: Fight | null): number {
    const n = end === null ? (this.scrapes.get(f.id) ?? grazes(f)) : f.acts.reduce((k, a) => k + (a.t === "graze" && this.runs(f, a) ? (a.n ?? 0) : 0), 0);
    this.scrapes.set(f.id, n);
    return n;
  }
  /** The end of this turn as things lie, with what is dragged let go of, and who is caught as it comes; null while a turn plays. */
  private fate: { readonly end: Tried; readonly held: (id: string) => boolean } | null = null;
  /** The end of this turn without what is held over a place now; null while nothing is. A number that is another one then has a plate (asked for so, 2026-12-23). */
  private rest: Tried | null = null;
  /** Writes a number of the end of this turn; `was`: what it is without the act in the hand, `up`: more of it is good for her. */
  private then(t: CanvasRenderingContext2D, text: string, was: number, is: number, up: boolean, x: number, y: number, px: number, color: string, align: CanvasTextAlign = "center", face: Face = "serif"): void {
    if (this.rest === null || was === is) write(t, text, x, y, px, color, align, face); else this.changed(Math.abs(is - was), t.globalAlpha, () => plated(t, text, x, y, px, is > was === up ? C.good : WARN, align, face), () => write(t, text, x, y, px, color, align, face));
  }
  /** What the act in the hand changes, in this frame: no more than three plates stand at once, those of the largest changes, and the rest is written as ever (asked for so, 2026-12-23). */
  private readonly changes: { readonly size: number; readonly draw: (plate: boolean) => void }[] = [];
  private changed(size: number, alpha: number, plate: () => void, plain: () => void): void { this.changes.push({ size, draw: (plates) => { const { t } = this; t.save(); t.setLineDash([]); t.globalAlpha = alpha; (plates ? plate : plain)(); t.restore(); } }); }
  /** `other`: how much else stands on a plate of its own. */
  private plates(other: number): void { this.changes.sort((a, b) => b.size - a.size).forEach((q, i) => { q.draw(i < PLATES - other); }); }
  /** Whether a ship does this as the turn ends. Nothing on the board speaks of an act that will not be done. */
  private runs(f: Foe, a: Act): boolean { return this.fate !== null && does(f, a, this.fate.end, this.fate.held); }
  /** The shots her hands make others fire at a ship as the turn ends: a caught one in the Captain's Chair at whoever is weakest. */
  private guns(): readonly { readonly key: string; readonly from: string; readonly to: string; readonly n: number }[] {
    return turnedOn(this.fate?.end.events ?? []).map((q, i) => ({ key: `x${q.from}.g${i}`, ...q }));
  }
  /** What a ship bleeds by itself this turn, as drawn last. */
  private readonly bled = new Map<string, Mark>();
  /** Every canvas of its own that a picture is drawn on. */
  private sheetsOf(g: CanvasRenderingContext2D, t: CanvasRenderingContext2D): readonly CanvasRenderingContext2D[] { return this.r === t ? [g, this.inHands, t] : [g, this.r, this.inHands, t]; }
  private draw(v: Fight): void {
    if (this.playing === null) delete this.host.dataset["ships"];
    const { g, t, rules, z, k } = { g: this.g, t: this.t, rules: this.o.rules, z: this.z, k: this.k }, busy = this.busy;
    const o = busy || (this.shown as Shown).see.over !== null ? null : this.look(), then = o?.then ?? v, end = o?.end ?? null;
    this.fate = end === null ? null : { end, held: caughtIn(rules, then) };
    this.rest = this.grab === null || o?.as == null || v.over !== null ? null : rules.ends(this.asIs);
    this.hot = this.grab !== null || busy || this.rested !== null || /* nothing is pointed at before the ships have arrived: one that passed under a resting pointer said all of itself on its way (asked for so, 2026-12-24) */ !this.came || this.fleet !== null ? null : this.onNote && this.said !== null && foeOf(v, this.said.at) !== undefined ? this.said.at : this.pointedAt(v, this.mouse);
    this.onto = this.pointed(); const near = handOf(v, this.onto)?.on ?? this.onto; if (near !== this.about_.on) this.about_ = { on: near, since: this.now };
    this.sidestep(v);
    this.told_ = this.grab === null ? null : { since: this.grab.since, at: { ...this.mouse }, m: this.over() }; this.aimed = o?.key ?? null; this.goBack = this.goingBack(v);
    const would = o === null || this.grab === null ? undefined : this.inAir ? null : then;
    if (would !== this.would) { this.would = would; carries(would); }
    this.hold(v);
    // Under a finger nothing can be pointed at: the hand it has picked up says what it is.
    const focus = this.hot ?? this.reading ?? (this.finger && this.grab !== null && o?.key == null ? this.pressedOn(this.grab) : null), about = this.hot === null ? null : this.about(v, focus);
    for (const c of this.sheetsOf(g, t)) {
      c.clearRect(0, 0, this.w, this.h);
      // A canvas that is only cleared may go on showing what was on it: a plate that was thrown hung over its rib for as long as nothing else was drawn there (2026-12-22). A dot nobody can see is something drawn.
      c.fillStyle = "rgba(0,0,0,.01)"; c.fillRect(0, 0, 1, 1);
    }
    this.iconsWere = this.icons; this.icons = [];
    wiped(t); this.ways.length = this.struckBy.length = this.beams.length = 0; this.calling(v);
    g.save(); t.save(); this.inHands.save(); if (this.r !== t) this.r.save();
    this.opensOn();
    if (this.quake > 0) { const q = this.quake * 7 * k; for (const c of this.sheetsOf(g, t)) c.translate(Math.sin(this.now * 83) * q, Math.cos(this.now * 71) * q * 0.7); this.quake = Math.max(0, this.quake - 2.7 * this.passed); }
    this.stepsBack(v); this.ghosts.length = 0; this.afar.clear(); this.changes.length = 0;
    // the blows, along the way each ship will come, each with its number and the mark of its weapon at that end
    const lands = this.landings(then), numbers: { readonly id: string; readonly text: string; readonly soft?: Soft; readonly at: Spot; readonly to: Spot; readonly color: string; readonly alpha: number; readonly note?: string; /** It lands in so many turns: a dot for each stands after it. */ /** It is only told, and nothing that can be taken or asked. */ readonly told?: true; readonly dots?: number; /** It lands, and does nothing: a line runs through it. */ readonly struck?: true; /** It stands at this ship, the mark of a blow before it, and says this when it is pointed at. */ readonly sign?: { readonly of: Foe; readonly says: string; readonly as: Struck }; readonly px?: number; /** It has a place of its own and goes nowhere else. */ readonly stands?: true; /** The ship beside which it stays where it first stood. */ readonly by?: string; /** How large it is without the act in the hand. */ readonly was?: number; /** How large it was struck, where something before the bay takes a part of it. */ readonly full?: number; /** What it is struck with: its mark stands over the number. In the new look that says no more than which of the two kinds of blow it is, or that it is a missile. */ readonly with?: Weapon; readonly as?: Struck; /** On her, at this rib: it stands in the column there. */ readonly rib?: number; /** So many blows of that, one at each of so many bays: a small mark for each stands after it. */ readonly times?: number; /** The other blows whose sum it is. */ readonly also?: readonly string[]; /** It will not come, as things are. */ readonly off?: true }[] = [], fans = new Map<string, { readonly to: Spot; readonly lit: boolean; readonly dim: number; readonly cuts: boolean; readonly flies?: true }[]>(), dimmed = (id: string): boolean => about !== null && !about.has(id), /** Over these bays a missile that is about to be let go will come down: seen while its ship is pointed at. */ comesDown: Spot[] = [];
    const standing = this.stands(v); if (walled(v) || gated(v)) this.crowded = "wall"; else if (standing.length > 2) this.crowded ??= "ships";
    const seen = standing.filter((f) => !this.bare(f));
    /** Where a shot from there ends at the ring of a ship. */
    const rim = (id: string, from: Spot): Spot => { const p = this.p(id), far = Math.hypot(from.x - p.x, from.y - p.y) || 1, r = Math.min(far, this.radius(id) + 8 * z); return { x: p.x + ((from.x - p.x) / far) * r, y: p.y + ((from.y - p.y) / far) * r }; };
    const goesBy = new Set<number>(), fresh: Omit<Warned, "at">[] = [], /** Of each bay where a part of a blow gets past what stands before it: so much, and whether all of that is blunt. */ comesThrough = new Map<number, { readonly n: number; readonly blunt: boolean; readonly dim: number }>();
    if (busy) this.warns(g, t);
    if (!busy) {
      const come = this.grab === null ? null : rules.ends(this.asIs), held = caughtIn(rules, v);
      for (const f of seen) {
        const now = foeOf(then, f.id);
        // Where it strikes next turn: at the ship stood only how hard, and a Champion strikes for 51 (2026-12-28).
        const soon = !this.iconic || this.grab !== null ? null : rules.overNext(v, f); if (soon !== null) numbers.push({ id: `next${f.id}`, text: `${soon.n}`, with: this.weapon(f), as: soon.blunt ? "block" : "edge", dots: 1, at: { x: this.metAt(soon.rib).x, y: this.metAt(soon.rib).y - 24 * z }, rib: soon.rib, to: this.metAt(soon.rib), off: true, color: C.bone, alpha: 0.85 * (about !== null && !about.has(f.id) ? 0.22 : 1), told: true });
        f.acts.forEach((a, i) => {
          // Until the turn it falls in, the one number over it says all.
          if (f.kind === HANGS && until(f) > 0) return;
          const acts = this.runs(f, a), id = `x${f.id}.${i}`, from = this.p(f.id), r = this.radius(f.id);
          // A gun that loads says always what it will fire and when: a turn is planned on it (asked for so by the lead, 2026-12-22).
          if (a.t === "load" && ((this.iconic && this.drags(f.id)) || idles(f, a))) return;
          if (a.t === "load" && a.n !== undefined && now !== undefined && end !== null && foeOf(end.state, f.id) !== undefined) {
            const at = this.loads(f, this.iconic ? /* each in a line of its own: the Capstan loads two at once (asked for so, 2026-12-23) */ this.blowsOf(f).length + f.acts.slice(0, i).filter((q) => q.t === "load" && q.n !== undefined).length : 0);
            if (at !== null) { this.afar.add(id); numbers.push({ id, text: `${a.n}`, ...this.later(f, a), at, to: at, color: C.bone, alpha: dimmed(f.id) ? 0.35 : this.phone ? 1 : 0.85, px: 25, stands: true }); return; }
            const gun = this.hulls?.gun(f.id) ?? { x: from.x - r * 0.7, y: from.y + r * 0.7 }, far = Math.hypot(gun.x - from.x, gun.y - from.y) || 1, off = { x: gun.x + ((gun.x - from.x) / far) * 30 * z, y: gun.y + ((gun.y - from.y) / far) * 14 * z };
            this.afar.add(id); numbers.push({ id, text: `${a.n}`, ...this.later(f, a), at: off, to: { x: off.x, y: off.y + 9 }, color: C.bone, alpha: dimmed(f.id) ? 0.35 : 0.85, px: 25, by: f.id });
            return;
          }
          const rib = this.aim(f, a), n = /* what this turn takes off Sentence falls no more */ f.kind === HANGS && end !== null ? this.weighs(f, end, a.rib) : now?.acts[i]?.t === a.t ? (now.acts[i]?.n ?? a.n) : a.n;
          if (rib === undefined || a.n === undefined || n === undefined) return;
          const waits = (a.in ?? 0) > 0;
          if (rib === null) {
            // One that will not be fired is not shown, as with those whose rib is known: two pale "9?" lay behind her arms (2026-12-22).
            if (!acts && !waits && now !== undefined && (come === null || !does(f, a, come, held))) return;
            // At the ship stands what it strikes with, and that says it.
            if (this.iconic && this.inRow(f)) return;
            // One mark for each shot nobody knows the place of, side by side.
            const blind = f.acts.filter((q) => q.rib === null && q.n !== undefined), x = from.x + (blind.indexOf(a) - (blind.length - 1) / 2) * 62 * z, y = from.y + r + 44 * z;
            this.afar.add(id); numbers.push({ id, text: `${n}?`, was: a.n, ...(this.iconic ? { sign: { of: f, says: rules.means(v, f, "blow", a), as: this.strikesWith(f, a) } } : {}), at: { x, y }, to: { x, y: y + 9 }, color: "#ffc9bd", alpha: (now === undefined || (!waits && !acts) ? 0.32 : 1) * this.read(f.id) });
            return;
          }
          const gun = DRAWN.has(f.kind) && f.kind !== "station" ? null : (this.hulls?.gun(f.id) ?? null);
          const muzzle = gun ?? { x: from.x + (i - (f.acts.length - 1) / 2) * r * 0.5, y: from.y + r * 0.72 }, weapon = a.t === "lob" ? "missile" : this.weapon(f), flies = BLOWS[weapon].by === "flies" && a.t !== "blast";
          // One that a ship before the rib takes ends at that ship's ring, not among its numbers.
          const shield = a.t === "lob" ? undefined : foeOf(then, this.before(then, rib));
          if (shield !== undefined && !this.trial) this.afar.add(id);
          const met = lands.get(id) ?? this.metAt(rib), to = a.t === "lob" ? this.aloftAt(rib, 250) : shield !== undefined ? rim(shield.id, muzzle) : /* a blunt one ends on her armour, one with an edge in her */ this.trial && this.strikesWith(f, a) === "block" && this.before(then, rib) === null ? this.dents(rib) : this.trial && this.before(then, rib) !== null ? this.brink(this.before(then, rib)!, rib, muzzle, met.x) : met;
          const off = waits || !acts || now === undefined, dim = about !== null && !about.has(id) ? 0.22 : 1;
          // One that will not be fired is only shown paling while it is being stopped; a pale number that stays has no meaning.
          if (off && !waits && (come === null || !does(f, a, come, held))) return;
          // One that somebody aboard makes harmless was as red as one that wounds (2026-12-22).
          const came = end?.events.filter((e) => e.by === f.id && e.rib === rib) ?? [], harmless = !off && came.some((e) => e.t === "blank") && !came.some((e) => goesIn(e) || e.t === "block");
          // Missiles it lets go now come down a turn later: they are one sign at their ship, and where each of them is meant for is seen while that is pointed at. Their numbers at the bays lay over the missiles that were in the air already (asked for so, 2026-12-23).
          if (this.iconic && a.t === "lob") { if (!off && about?.has(id) === true) { const { x } = this.metAt(rib), y = (this.o.her.under(x)?.y ?? this.metAt(rib).y) - 2 * z; fans.set(f.id, [...(fans.get(f.id) ?? []), { to: { x, y: y - 27 * z }, dim, lit: true, cuts: false, flies: true }]); comesDown.push({ x, y }); this.kindles(`rib:${rib}`, 1); } return; }
          // Those of the great hull's windows run over it.
          this.struckBy.push({ rib, from: muzzle, to });
          // The blows of one ship on many bays are one bundle that opens towards them (asked for so, 2026-12-23).
          const rains = this.trial && a.t === "shot" && this.blowsOf(f).reduce((n, q) => n + q.times, 0) > 1; if (f.kind === HANGS) { /* all of it comes down: nobody has to be shown the way */ } else if (rains) { if (!off && !harmless) fans.set(f.id, [...(fans.get(f.id) ?? []), { to, dim, lit: about?.has(id) === true, cuts: this.strikesWith(f, a) === "edge" }]); }
          else if (!inked && this.inGates(v, f)) this.beams.push({ id: f.id, to, bay: this.bayAt(rib), dim: (off || harmless ? 0.3 : 1) * dim });
          else this.way(f.kind === "station" ? t : g, muzzle, to, off || harmless, dim, about?.has(id) === true, flies, false, this.trial && this.strikesWith(f, a) === "block", n);
          // Under her arms it is still one line: it runs over them, paler, so that two never read as one that bends.
          if (!off && !harmless && !rains && f.kind !== "station") { this.way(t, muzzle, to, false, 0.6 * dim, about?.has(id) === true, flies, false, false, n); }
          // One that comes itself stands there already, as an outline.
          if (!off && !harmless && !rains && (weapon === "ram" || weapon === "hammer") && !HEAVY.has(f.kind)) { const at = this.place(f.id), d = goesTo(this.strikesAt(f, to), at, z); this.ghosts.push({ id: f.id, at: { x: at.x + d.x, y: at.y + d.y }, lean: d.lean, seen: (about?.has(id) === true ? 1 : 0.7) * dim * this.legible }); }
          if (!off && !harmless && this.grab === null) fresh.push({ id, by: f.id, rib, to, flies, ...(rains ? { rains } : {}), n, weapon, as: this.strikesWith(f, a), from: { x: muzzle.x - from.x, y: muzzle.y - from.y } });
          const soft = harmless ? null : this.softened(then, f, a, rib, n);
          const through = off || harmless ? n : this.getsPast(then, end, f, a, rib, n), had = this.softened(v, f, a, rib, a.n)?.n ?? (this.rest === null ? a.n : this.getsPast(this.asIs, this.rest, f, a, rib, a.n));
          // Stopped whole, it leaves nothing on her: her bay is whole, and the line ends at what stands there. Only where a hand can take the blow itself does it stand there to be taken, struck through.
          const stopped = through <= 0 && a.t !== "lob"; if (stopped && !this.moves.some((m) => m.to === id)) return;
          if (!off && !harmless && through > 0 && a.t !== "lob") goesBy.add(rib);
          if (through < n) { const had = comesThrough.get(rib); comesThrough.set(rib, { n: (had?.n ?? 0) + through, blunt: had?.blunt !== false && this.strikesWith(f, a) === "block", dim: Math.max(had?.dim ?? 0, dim) }); }
          numbers.push({ id, text: `${stopped ? n : (soft?.n ?? through)}`, ...(through < n && !stopped ? { full: n } : {}), was: had, with: weapon, as: soft === null ? this.strikesWith(f, a) : "edge", ...(soft === null ? {} : { soft: { whole: n, hand: soft.hand } }), ...(waits ? (this.iconic ? { dots: a.in ?? 1 } : { note: when(a.in ?? 1) }) : harmless || stopped ? (this.iconic ? { struck: true as const } : { note: "does nothing" }) : {}), at: !this.trial || a.t === "lob" ? { x: to.x, y: to.y - (a.t === "lob" ? 4 : harmless ? 34 : 24) * z } : /* on its rib, also when something stands before it: over that it hung in the black, and stayed there when it was carried off (asked for so, 2026-12-23) */ { x: lands.get(id)?.x ?? this.metAt(rib).x, y: this.metAt(rib).y - (harmless ? 34 : 24) * z }, ...(this.trial && a.t !== "lob" ? { rib } : {}), to: muzzle, ...(off ? { off: true as const } : {}), color: off || harmless || stopped ? C.bone : "#ffc9bd", alpha: off ? (/* one of a later turn is told by its colour and its word, and not by how pale it is: at a third two players could not read it (2026-12-24, 2026-12-28) */ waits ? 0.85 * dim : 0.32) : Math.max(0.35, harmless || stopped ? 0.75 * dim : dim) });
        });
        // What it strikes with this turn stands at the ship once, however many bays it goes for (asked for so, 2026-12-23).
        if (this.iconic && !DRAWN.has(f.kind) && now !== undefined && !this.drags(f.id)) this.blowsOf(f).forEach(({ as, n, times, of }, i) => { const at = this.loads(f, i); if (at === null || !(this.runs(f, of) || (come !== null && does(f, of, come, held)))) return; const id = `x${f.id}.${as}`; this.afar.add(id); numbers.push({ id, text: `${n}${of.rib === null ? "?" : ""}`, ...(times > 1 ? { times } : {}), sign: { of: f, says: rules.means(v, f, "blow", of), as }, at, to: at, color: "#ffc9bd", alpha: (this.runs(f, of) ? 1 : 0.32) * (dimmed(f.id) ? 0.35 : 1) * this.read(f.id), px: 25, stands: true }); });
      }
      for (const { x, y } of comesDown) icon(t, "missile", x - 13 * z, y - 13 * z, 26 * z, "#ffc9bd");
      for (const [id, all] of fans) { const f = foeOf(v, id)!, p = this.p(id); this.fan(g, id, this.hulls?.gun(id) ?? { x: p.x, y: p.y + this.radius(f.id) * 0.7 }, all); }
      if (end !== null && this.grab === null) { const struck = new Set(then.foes.flatMap((f) => f.acts.flatMap((a) => (this.runs(f, a) && a.t !== "lob" ? [this.aim(f, a)] : [])))); this.standsBy = new Set(v.foes.flatMap((f) => (rules.caught(v, f) && !this.great(f) && (f.rib === null || !struck.has(f.rib)) && [...goesBy].some((rib) => this.moves.some((m) => m.key === `put:${f.id}:${rib}`)) ? [f.id] : []))); }
      // What gets past a container goes on through it, into her (asked for so, 2026-12-24).
      for (const [rib, { n, blunt, dim }] of comesThrough) { const id = this.before(then, rib)!, { x, y } = this.frontOf(rib), foot = { x, y: y + (foeOf(then, id) === undefined ? 0.5 * this.crate(id) : 0.4 * this.radius(id)) }, to = blunt ? this.dents(rib) : this.woundAt(rib); for (const c of [g, t]) this.way(c, foot, to, false, (c === g ? 1 : 0.6) * dim, false, false, false, blunt, n); }
      // A shot she has made somebody fire at a ship is seen like theirs, in the light of her own guns (a player had it only in the sum, 2026-12-22).
      for (const { key, from, to, n } of this.guns()) {
        const by = foeOf(v, from), p = this.p(from), r = this.radius(from), dim = about !== null && !about.has(key) ? 0.22 : 1;
        if ((by ?? thingOf(v, from)) === undefined || seen.every((f) => f.id !== to)) continue;
        if (from === to) { const at = { x: p.x + r + 34 * z, y: p.y - 10 * z }; this.afar.add(key); numbers.push({ id: key, text: `${n}`, ...(this.iconic && by !== undefined ? { sign: { of: by, says: `Strikes itself for ${n} as the turn ends.`, as: this.strikesWith(by) } } : { note: "at itself" }), at, to: { x: at.x + 9, y: at.y }, color: HERS, alpha: 1 }); continue; }
        const muzzle = (by === undefined || DRAWN.has(by.kind) ? null : this.hulls?.gun(from)) ?? { x: p.x, y: p.y }, tip = rim(to, muzzle);
        this.way(g, muzzle, tip, false, dim, about?.has(key) === true, false, true);
        this.way(t, muzzle, tip, false, 0.6 * dim, about?.has(key) === true, false, true);
        this.afar.add(key); numbers.push({ id: key, text: `${n}`, with: by === undefined ? "missile" : this.weapon(by), as: by === undefined ? "missile" : this.strikesWith(by), at: { x: tip.x, y: tip.y - 24 * z }, to: muzzle, color: HERS, alpha: Math.max(0.35, dim) });
      }
      for (const q of v.things) if (typeof q.land === "number" && lands.has(q.id)) { const to = lands.get(q.id) as Spot, p = this.p(q.id); this.way(g, { x: p.x, y: p.y + 40 * z }, to, false, about !== null && !about.has(q.id) ? 0.22 : 1, about?.has(q.id) === true, true); }
    }
    const eye: Eye = { z, now: this.now, calm: this.o.calm, p: (id) => this.p(id), burns: (f) => this.burns(f), hook: (f) => this.hook(f.id), top: (f) => this.catchAt(f), r: (id) => this.radius(id), rib: (n) => this.rib(n), front: (n) => this.frontOf(n), ...(this.trial ? { under: this.lowName() } : {}) }, quiet = (id: string): number => (about !== null && !about.has(id) ? 0.45 : 1);
    behind(g, standing === v.foes ? v : { ...v, foes: [...standing] }, eye, quiet, this.hulls !== null);
    // Somebody aboard stands at her bay, small, for as long as nothing lands there.
    const off = busy || v.over !== null ? null : rules.keepsOff(v); if (off !== null) { const at = this.metAt(off.rib); this.puts(t, { id: `r${off.rib}` }, [{ face: off.who, dots: off.turns, size: 1.5, says: off.says }], { x: at.x, y: at.y - 20 * z }); }
    this.count(t);
    // Chalk hangs over the hands and under every number.
    this.effects(t, this.fx.filter((e) => e.k === "dust")); this.bends.pieces(t, this.now);
    const small = fine(this.phone, z, 18), inHand = (id: string): Spot | null => (v.arms.some((a) => a.on === id) ? this.p(id) : null);
    for (const n of this.givers.names(this.now, this.o.calm, inHand, (id, text) => this.nameAt(v, id, speech(t, text, 400 * z, small)))) { t.save(); t.globalAlpha = n.seen; quote(t, [n.text], n.at.x, n.at.y, small, C.chalk); t.restore(); }
    this.links_(t, v); this.places(t, focus);
    for (const f of seen) { t.save(); t.globalAlpha = quiet(f.id) * this.read(f.id); const from = this.sent.get(f.id); 
      // What it scrapes off her is written while it will: not of one that breaks this turn (asked for so by the lead, 2026-12-22).
      const scrapes = this.rakes(f, end?.state ?? null);
      /* the great one of an act has its name as it comes, and not after */ const beside = this.great(f) && this.inRow(f) && (!this.iconic || untouched(v)); if (beside) { const m = this.mark(f), px = fine(this.phone, z), name = rules.who(f.kind); write(t, name, m.x, m.y + 36 * z, px, C.bone, "center", "sans", 400); t.font = font(px, "sans"); const w = t.measureText(name).width; this.titled.set(f.id, { x: m.x - w / 2, y: m.y + 36 * z - 0.6 * px, w, h: 1.2 * px }); } else this.titled.delete(f.id);
      if (this.iconic) { if (scrapes > 0 && !this.drags(f.id)) this.puts(t, f, [{ icon: "burn", n: scrapes, color: "#ffb3a5", says: rules.means(v, f, "burn") }], this.burns(f), "center", /* few ships burn her, and those are to be seen (asked for so, 2026-12-23) */ 1.35 * this.iconPx()); t.restore(); continue; }
      tag(t, f, beside || this.covered(f) ? "" : rules.who(f.kind), from?.turn === v.turn ? from.by : null, handsOn(v, f.id).length > 0, scrapes, this.phone, eye, busy ? null : (rules.reach(v, f)?.says ?? null), this.lifted.get(f.id));
      // One that is held before a rib has no room for its name under it.
      if (moved(f) && handsOn(v, f.id).length > 0 && !this.onlyShip(f, false)) { const c = this.catchAt(f); write(t, rules.who(f.kind), c.x, c.y - (this.phone ? 13 : 20 * z), fine(this.phone, z), C.bone, "center", "sans", 400); }
      t.restore();
    }
    this.sign(t, v, then, seen, end, busy ? null : rules.next(then), eye);
    for (const f of seen) this.foe(g, t, f, end?.state ?? null, about !== null && !about.has(f.id) ? 0.45 : 1, end !== null && f.kind === HANGS ? this.weighs(f, end) : 0);
    moorings(g, v, eye, quiet); convoy(g, this.strung(v, then), eye, quiet);
    if (this.legible < 1) for (const c of this.sheetsOf(g, t)) { c.save(); c.globalCompositeOperation = "destination-in"; c.fillStyle = `rgba(0,0,0,${this.legible})`; c.fillRect(-this.w, -this.h, 3 * this.w, 3 * this.h); c.restore(); }
    this.entry?.light(t, this.w, this.h, this.now);
    if (this.before_ !== null) { this.before_.taken(); if (!this.before_.draw(g, t, this.passed)) this.before_ = null; }
    if (walled(v)) this.wall ??= nichesOf();
    if (this.wall !== null) { const shakes = this.wall.draw(g, v, this.page, this.now, this.passed, this.o.calm, !walled(v), this.entry?.rises(this.now), (x) => herBack.at(x)); if (shakes > 0) this.jolt(shakes); }
    if (gated(v)) this.gates ??= gatesOf();
    if (this.gates !== null) {
      const wall = v.foes.find((f) => f.kind === HAS_GATES), felt = this.felt(v), shakes = this.gates.draw(g, v, this.page, this.now, this.passed, this.o.calm, { there: wall !== undefined && (this.entry?.off(wall.id, true, this.now) ?? 0) < 1, alpha: 1, at: (id) => this.p(id), caught: (f) => rules.caught(felt, f), pieces: wall === undefined ? null : rules.pieces(v, wall), rams: (f) => (this.strikes.doing(f.id, this.now)?.p.near ?? 0) > 0.02, out: (f) => !this.inGates(v, f), beams: this.beams, jolt: wall === undefined ? { x: 0, y: 0 } : this.jitter(wall.id), hangs: wall === undefined || wall.rib === null ? null : this.frontOf(wall.rib), back: (x) => herBack.at(x), her: herBack.outline() }); if (shakes > 0) this.jolt(shakes);
    }
    const slab = standing.find((f) => f.kind === HANGS), hung = slab === undefined ? null : this.p(slab.id), back = this.o.her.under(this.w * 0.475)?.y ?? this.sky.foot + 90 * this.k, shaken = slab === undefined ? hung : this.jitter(slab.id);
    if (this.slabs.draw(g, slab, hung === null ? null : { x: hung.x + (shaken?.x ?? 0), y: hung.y + (shaken?.y ?? 0) }, this.sky, back, this.now, this.o.calm, { alpha: slab !== undefined && about !== null && !about.has(slab.id) ? 0.7 : 1, comes: this.entry?.drawn(this.now) ?? null }) && slab !== undefined) this.voice({ t: "sinks", id: slab.id, n: until(slab) });
    this.lates(t, v); this.ships(v, standing, lands, about);
    const weapons = (): void => {
      this.gates?.rams(g, this.page, v.foes.flatMap((f) => { const does = this.inGates(v, f) ? this.strikes.doing(f.id, this.now) : null; return does === null ? [] : [{ ...does, id: f.id }]; }), v);
      this.strikes.draw(g, this.now, this.o.calm ? 0 : this.now, (id) => this.p(id), this.astray, z, (id) => (about !== null && !about.has(id) ? 0.45 : 1), (id) => metalOf(foeOf(v, id)?.kind ?? "picket"));
      this.hauls.draw(g, t, this.now, this.o.calm ? 0 : this.now, (id) => this.p(id), this.astray, z, (id) => (about !== null && !about.has(id) ? 0.45 : 1), (id) => metalOf(foeOf(v, id)?.kind ?? "picket"));
    };
    // What the ships carry is theirs, and is there with them.
    if (this.missing) { weapons(); this.arms.draw([], this.now, this.o.calm); this.o.note(null); this.o.tell(null); g.restore(); t.restore(); this.inHands.restore(); if (this.r !== t) this.r.restore(); return; }
    this.drifting.length = 0; this.load = null;
    this.fruits.leaves(g, this.z, this.now); this.golds = {}; for (const q of v.things) this.thing(/* nearer to us than the ship it comes from (asked for so, 2026-12-24) */ /* and what stands before a bay lies before the stone that hangs low over it (asked for so, 2026-12-24) */ (((q.rib !== null && q.home === null) || this.isPlanter(q)) && handsOn(v, q.id).length === 0) || /* while she comes in, only what is before her goes with her: a wreck in a cubicle waited where she would be (2026-12-25) */ (!this.came && q.home !== null) ? t : /* what a hand has is before the ships, and under that hand: on a phone the Raider lay over a container before her bay, and it could not be seen (2026-12-26) */ handsOn(v, q.id).length > 0 || this.towed(q.id) ? this.inHands : g, t, q, end?.state ?? null, (about !== null && !about.has(q.id) ? 0.5 : 1) * this.leftBehind(q.id));
    this.gilds();
    { const tail = this.stock(); if (tail !== null) towline(t, this.tied(v, then), tail, eye); }
    this.grave = end !== null && end.state.over === null && rules.ends(end.state).state.over === "lost";
    for (let r = 0; r < RIBS; r++) this.wound(t, v, r, end, about !== null && !about.has(`w${r}`) ? 0.4 : 1);
    if (end !== null) this.foreshows(end); else if (busy) this.foreshown = "";
    weapons();
    this.quills.draw(t, this.now, z, (id) => { const f = foeOf(v, id), p = this.p(id); if (f === undefined) return null; const b = this.bow(f); return { x: p.x + b.x * 0.35, y: p.y + b.y * 0.35 }; }, (id) => metalOf(foeOf(v, id)?.kind ?? "picket"), (id) => this.hulls?.shoots?.(id, t) ?? false); for (const f of v.foes) if (this.strikes.strikes(f.id)) this.hulls?.before?.(f.id, t);
    this.hauls.loose(new Set(v.arms.flatMap((a) => (clings(a) === null ? [] : [a.id])))); for (const a of v.arms) { const f = foeOf(v, clings(a)); if (f !== undefined && /* one that is painted holds it itself */ !this.painted(f.kind)) this.hauls.tie(g, t, a.id, this.wrist(a.id), this.p(f.id), this.now, z, metalOf(f.kind)); }
    // What a great one covers as it lies over her is covered: no letter shines through it (asked for so, 2026-12-23).
    this.clear = 1 - (this.hulls?.covers?.(t) ?? 0);
    this.prey(t, v);
    this.hands(v, end?.events ?? null, about);
    this.places(t, focus, true);
    this.seeThrough(v);
    const read = [...this.figures(v), ...this.callMarks()], had = new Map(this.incoming);
    this.incoming.clear();
    // Those that keep their place come first: what is new finds one beside them.
    // A shot that is drawn to another rib by what is dragged takes its number along.
    const drawn = new Set(this.grab === null ? [] : v.foes.flatMap((f) => f.acts.flatMap((a, i) => (rules.aims(this.asIs, f, a) === this.aim(f, a) ? [] : [`x${f.id}.${i}`])))), stays = (id: string): Spot | undefined => (drawn.has(id) ? undefined : this.stays(id));
    // Those that land on her stand in columns between her bays. While a hand is up each stays as it is, but where what is dragged draws one to another rib.
    this.sums.clear(); if (this.iconic) { summed(numbers, this.takeable()); for (const q of numbers) if (q.rib !== undefined && q.dots === undefined) { const it = { n: parseInt(q.text), as: q.as ?? "edge", ids: [q.id, ...(q.also ?? [])], ...(q.full === undefined ? {} : { full: q.full }), ...(q.soft === undefined ? {} : { soft: q.soft }) }; for (const id of it.ids) this.sums.set(id, it); } }
    const onHer = numbers.filter((n) => n.rib !== undefined); const apart = this.takeable(); if (this.grab === null || drawn.size > 0 || apart.size > 0) this.columns.clear();
    if (this.iconic) this.onArmour(t, onHer, numbers.flatMap((n) => (n.sign === undefined || n.alpha === 0 ? [] : [{ ...n.at, px: (n.px ?? 31) * z }]))).forEach((at, i) => { const { id } = onHer[i]!; if (!this.columns.has(id)) this.columns.set(id, at); });
    else t.font = font(100), columnsOf(onHer.map((n) => ({ rib: n.rib as number, text: `${n.text}${n.dots === undefined ? "" : ` ${wordOf(n.dots)}`}`, low: n.note === undefined ? 0 : 0.8 })), (rib) => this.o.her.place(`blows:${rib}`) as Free | null, (q) => t.measureText(q).width / 100, 31 * z, fine(this.phone, z)).forEach((at, i) => { const { id } = onHer[i]!; if (at !== null && !this.columns.has(id)) this.columns.set(id, at); });
    const struckNow = numbers.filter((n) => n.rib !== undefined && n.dots === undefined && n.off !== true && !this.framed.has(n.rib)); this.brackets(t, new Set(struckNow.map((n) => n.rib as number)));
    const placed = numbers.map((n) => { const at = this.columns.get(n.id); if (n.rib === undefined || at === undefined) return n; const on = drawn.size > 0 || apart.has(n.id) ? at : (stays(n.id) ?? at), px = at.px / z; const { rib } = n, later = n.dots !== undefined && numbers.some((q) => q.rib === rib && q.dots === undefined); return this.framed.has(rib) ? { ...n, at: this.inFrame(rib, at), /* in the frame there is room for one line, and that is of this turn */ alpha: later ? 0 : 1, px: LARGER * px, stands: true as const } : { ...n, at: on, px, stands: true as const }; });
    for (const { id, at, stands } of placed) { const p = stands === true ? at : stays(id); if (p !== undefined) read.push({ ...p, r: 25 * z }); }
    for (const { id, text, at, to, color, alpha, note, dots = 0, times = 0, also = [], struck, sign, px = 31, with: weapon, as = "edge", was = parseInt(text), stands, by, told } of placed) {
      const ship = by === undefined ? null : this.p(by), low = (0.5 * px + 10) * z, taken = this.phone && note !== undefined ? [...read, ...read.flatMap((m) => [-3.5, 0, 3.5].map((k) => ({ ...m, x: m.x + k * z * note.length, y: m.y - low })))] : read, over = (q: Spot): number => Math.max(0, ...taken.map((m) => m.r + 20 * z - Math.hypot(m.x - q.x, m.y - q.y))), kept = this.settled.get(id), there = ship === null || kept?.turn !== v.turn ? null : { x: ship.x + kept.x, y: ship.y + kept.y };
      // It goes elsewhere only when something comes to lie on it: it hopped about as the ships rocked (asked for so, 2026-12-23).
      const p = stands === true ? at : stays(id) ?? (there !== null && over(there) <= (kept?.over ?? 0) + 6 * z ? there : null) ?? aside(at, to, taken, had.get(id), z, seen.filter((f) => this.loose(f) && !id.startsWith(`x${f.id}.`)).map((f) => ({ ...this.p(f.id), r: this.radius(f.id) })));
      if (ship !== null && p !== there) this.settled.set(id, { x: p.x - ship.x, y: p.y - ship.y, over: over(p), turn: v.turn });
      if (told !== true) for (const q of [id, ...also]) this.incoming.set(q, p); for (const q of also) { const c = this.columns.get(id); if (c !== undefined) this.columns.set(q, c); } read.push({ ...p, r: 25 * z });
      t.globalAlpha = this.plainly(id) * (note === undefined || px < 31 || this.phone ? alpha : 0.75) * this.legible * this.bares(`#${id}`, p, null); this.then(t, text, was, parseInt(text), false, p.x, p.y, px * z, color); if (note !== undefined) notes(t, note, p, px * z, z, this.phone, stands === true);
      if (dots > 0 || struck === true || sign !== undefined) {
        t.font = font(px * z); const half = t.measureText(text).width / 2, high = 1.28 * px * z; turns(t, dots, p.x + half, p.y, px * z, color); each(t, times, sign?.as ?? "edge", p.x + half, p.y, px * z, color);
        if (struck === true) for (const [wide, tone] of [[6, "rgba(4,6,10,.9)"], [2.6, color]] as const) { t.lineCap = "round"; t.lineWidth = wide * z; t.strokeStyle = tone; t.beginPath(); t.moveTo(p.x - half - 4 * z, p.y + 0.4 * px * z); t.lineTo(p.x + half + 4 * z, p.y - 0.4 * px * z); t.stroke(); }
        if (sign !== undefined) { const from = p.x - half - 0.2 * px * z - high; icon(t, sign.as, from, p.y, high, color); this.icons.push({ x: from, y: p.y - high / 2, w: high + 2 * half + waitWide(t, dots, px * z) + (times + 1) * 0.42 * px * z, h: high, id: sign.of.id, says: sign.says }); read.push({ x: from + high / 2, y: p.y, r: high / 2 }); }
      }
      if (weapon !== undefined && this.iconic && this.columns.has(id)) { this.beforeIt(t, as, text, p, px * z, color); read.push({ x: p.x - 1.2 * px * z, y: p.y, r: 0.6 * px * z }); }
      else if (weapon !== undefined) { const [up, high] = this.columns.has(id) ? [SIGN.up * px * z, SIGN.high * px * z] : [32 * z, (this.phone ? 17 : 25) * z]; this.struckWith(t, weapon, as, p.x, p.y - up, high, color); read.push({ x: p.x, y: p.y - up, r: 10 * z }); }
      t.globalAlpha = 1;
    }
    if (!busy) this.warned = fresh.map((w) => ({ ...w, ...(this.iconic && this.columns.has(w.id) ? { px: this.columns.get(w.id)!.px } : {}), at: this.incoming.get(w.id) ?? w.to }));
    // She is dead: of all that is written only the empty drop stays.
    if (this.hushed) { this.hers(t, v, then, end?.state ?? null); this.piles(t, v); t.save(); t.globalCompositeOperation = "destination-in"; t.fillStyle = `rgba(0,0,0,${this.legible})`; t.fillRect(-this.w, -this.h, 3 * this.w, 3 * this.h); t.restore(); }
    t.save(); this.city(t, v, end?.state ?? null); this.blood(t, v, end?.state ?? null); t.restore();
    // And that goes into the dark a little after her (asked for so, 2026-12-23).
    if (this.dying !== null) { t.save(); t.globalCompositeOperation = "destination-in"; t.fillStyle = `rgba(0,0,0,${Math.max(0, Math.min(1, 2 - 2 * (this.now - this.dying)))})`; t.fillRect(-this.w, -this.h, 3 * this.w, 3 * this.h); t.restore(); }
    if (!this.hushed) this.hers(t, v, then, end?.state ?? null);
    this.living(v, end?.state ?? null);
    if (!this.hushed) this.piles(t, v);
    this.lights(t, v);
    this.fresh(t, v, then);
    this.gap(t, v);
    if (!busy) this.wayOut(t);
    this.teach(t, v);
    this.gazes(); this.shines();
    this.plates([...this.signs.keys()].filter((k) => k.endsWith(" next") && this.rest !== null && !rules.next(v)?.free.has(k.slice(0, -5))).length);
    this.word(t, v); this.handles(t, v); this.keycaps(t, v); this.drawsActs(t, v); this.drawsPop(t, v);
    this.effects(t, this.fx.filter((e) => e.k !== "dust" && e.k !== "say" && e.k !== "part" && e.k !== "crack" && e.k !== "pours" && e.k !== "returns" && e.k !== "home"));
    // When all is over what was done to a ship goes out with everything else that is written.
    this.effects(t, this.fx.filter((e) => e.k === "say" || e.k === "part" || e.k === "crack" || e.k === "pours" || e.k === "returns" || e.k === "home"), this.hushed ? this.legible : 1);
    this.past.draw(t, this.now, this.h);
    if (this.cold) this.warm(t);
    g.restore(); t.restore(); this.inHands.restore(); if (this.r !== t) this.r.restore();
    // Why nothing came of it is read first; the card of the same thing lies where that stands (asked for so by the lead, 2026-12-22).
    if (this.refusal !== null && focus === this.refusal.at && this.now - this.refusedAt > reads(this.refusal.text) + 2) this.refusal = null;
    // The keys cannot point: a hand taken up by its number and brought nowhere yet is what is asked about.
    const it = focus ?? (this.grab !== null && lastBy() === "keys" && this.stepped?.at !== this.mouse ? this.grab.by : null);
    const palm = it === null ? undefined : handOf(v, it), sign = it === null || !this.iconic || this.grab !== null ? undefined : this.iconAt(this.mouse), whole = it === null || it === this.refusal?.at ? null : it === "blood" ? { title: "Your blood", words: "" } : it === "lights" ? { title: BATTLE.count, words: "" } : this.words(v, it), /* an icon of a ship explains itself first and then the ship: at the icon of the first boss a stranger read that it can't be caught, and nowhere that throws come late (asked for so, 2026-12-24) */ words = whole === null || sign === undefined || sign.id !== it ? whole : foeOf(v, it) !== undefined ? withAll(whole, sign.says) : { title: sign.title ?? whole.title, words: sign.says }, told = words === null || (this.finger && this.pill !== null) || (palm !== undefined && this.saysAll(v, palm, words)) ? null : words;
    if (it !== null) this.asked = new Set([it, ...(about ?? [])]);
    this.card = this.o.tell(told === null || it === null ? null : { told, ...(this.trial ? { stands: this.saysOf(it) } : {}), now: momentOf(rules, v), /* in the new look its words and the icons say it whole, and small drawings under them were not to be read (asked for so, 2026-12-23) */ steps: palm === undefined || this.trial ? null : stepsNow(v, palm.id), art: palm === undefined ? null : painted(rules.slot(palm)), at: this.cardAt(v, it), clear: this.spares(v, it) }) ?? null;
    void rules;
  }
  /** Where the words about this stand: always in the one place, and beside it if it is there itself (asked for so, 2026-12-23). */
  private saysOf(id: string): Says {
    const at = saysIn({ w: this.w, h: this.h }), beside = this.roomFor(this.view as Fight, at, id); if (beside !== null) return beside;
    const p = this.p(id), u = this.u, r = (thingOf(this.view as Fight, id) !== undefined ? 0.5 * this.crate(id) + 22 * u : 1.6 * this.palm(id)), here = thingOf(this.view as Fight, id)?.home === null || (handOf(this.view as Fight, id)?.on ?? null) !== null; if (!here || p.y + r < at.top || p.y - r > at.foot ) return at;
    return p.x > this.w / 2 ? { ...at, to: p.x - r } : { ...at, from: p.x + r };
  }
  /** The widest room for words in that place between what is held there, ships and containers and the hands that have them; an arm that only goes through to a ship counts where there is room enough beside it. Null: nothing is held there, or there is no room (asked for so, 2026-12-23). */
  private roomFor(v: Fight, at: Says, about: string): Says | null {
    const u = this.u, z = this.z, lies: (readonly [number, number])[] = [], goes: (readonly [number, number])[] = [], /* the arms that hold what is asked about: the words lay on them, and there her hands are taken hold of (2026-12-26) */ own: (readonly [number, number])[] = [], its = handOf(v, about)?.on ?? about, row = (p: Spot, high: number): boolean => p.y + high > at.top && p.y - high < at.foot;
    for (const q of v.things) { const p = this.home.get(q.id) ?? this.p(q.id), half = 0.5 * this.crate(q.id) + 26 * u; if (q.home === null && !this.drags(q.id) && row(p, half / 2)) lies.push([p.x - half, p.x + half]); }
    for (const f of v.foes) { const p = this.home.get(f.id) ?? this.p(f.id), { x, y } = this.keel(f); if (!this.felled.has(f.id) && !this.drags(f.id) && row(p, Math.abs(y) + 0.3 * this.radius(f.id))) lies.push([p.x - Math.max(Math.abs(x), this.radius(f.id)) - 40 * z, p.x + Math.max(Math.abs(x), this.radius(f.id)) + 40 * z]); }
    for (const a of v.arms) { const e = this.arms.ends?.(a.id) ?? null, over = this.overBay(a); if (over !== null) lies.push([over.foot.x - 10 * u, over.palm.x + 52 * u]); else if (e !== null && a.on !== null && !this.drags(a.id) && e.hand.y < at.foot) (a.on === its && foeOf(v, its) !== undefined ? own : goes).push([Math.min(e.foot.x, e.elbow.x, e.hand.x) - 22 * u, Math.max(e.foot.x, e.elbow.x, e.hand.x) + 22 * u]); }
    /* and the bays that are lit for what is pointed at (asked for so, 2026-12-24) */ if (this.grab === null) for (const rib of this.framed) { const { x, wide } = this.bayAt(rib); lies.push([x - wide / 2 - 14 * u, x + wide / 2 + 14 * u]); }
    if (lies.length + own.length === 0) return null;
    const best = (all: readonly (readonly [number, number])[]): readonly [number, number] => { let to = at.from, most: readonly [number, number] = [at.from, at.from], worth = -Infinity; for (const [a, b] of [...all.toSorted((p, q) => p[0] - q[0]), [at.to, at.to] as const]) { const wide = a - to, n = Math.min(wide, 640 * u) - 0.4 * Math.max(0, to - at.x, at.x - a); if (wide > 0 && n > worth) { worth = n; most = [to, a]; } to = Math.max(to, b); } return most; };
    for (const [all, least] of [[[...lies, ...own, ...goes], 380], [[...lies, ...own], 270], ...(own.length > 0 ? [[own, 270] as const] : [])] as const) { const [from, to] = best(all); if (to - from >= least * u) return { ...at, from, to }; }
    return null;
  }
  /** Where words stand now, and what they are about: all else that is there steps back as long as they are read, and comes again (asked for so, 2026-12-23). */
  private card: Edges | null = null; private asked: ReadonlySet<string> = new Set(); private readonly backs = new Map<string, number>();
  private stepsBack(v: Fight): void {
    const c = this.card, z = this.z, near = (q: Spot | undefined, r: number): boolean => c !== null && q !== undefined && q.x > c.left - r && q.x < c.right + r && q.y > c.top - r && q.y < c.bottom + r, along = (a: Spot, b: Spot): boolean => Array.from({ length: 9 }, (_, i) => i / 8).some((k) => near({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k }, 6 * z));
    const does = (id: string, is: boolean): void => { const was = this.backs.get(id) ?? 0, to = is && this.trial && !this.asked.has(id) ? 1 : 0, now = this.o.calm || Math.abs(to - was) < 0.01 ? to : was + (to - was) * (1 - Math.exp(-14 * this.passed)); if (now === 0) this.backs.delete(id); else this.backs.set(id, now); };
    const has = new Set(v.things.filter((q) => q.home === null && near(this.p(q.id), 0.5 * this.crate(q.id))).map((q) => q.id)); for (const a of v.arms) { const e = a.on === null ? null : (this.arms.ends?.(a.id) ?? null); if (e !== null && (along(e.foot, e.elbow) || along(e.elbow, e.hand)) && thingOf(v, a.on) !== undefined) has.add(a.on as string); does(a.id, e !== null && (has.has(a.on as string) || along(e.foot, e.elbow) || along(e.elbow, e.hand))); }
    for (const q of v.things) does(q.id, has.has(q.id)); for (const [id, p] of this.incoming) does(id, near(p, 14 * z)); for (const id of this.backs.keys()) if (handOf(v, id) === undefined && thingOf(v, id) === undefined && !this.incoming.has(id)) this.backs.delete(id);
  }
  private plainly(id: string): number { return (1 - 0.86 * (this.backs.get(id) ?? 0)) * this.rubble(id) * (this.goBack.has(id) ? 0.45 : 1); }
  /** The hands whose act goes back with what is aimed at: paler, each with the sign of it, for as long as nobody has let go (asked for so, 2026-12-24). */
  private goBack: ReadonlySet<string> = new Set();
  private goingBack(v: Fight): ReadonlySet<string> { const it = this.busy ? null : takesBack(this.aimed), back = it === null ? null : this.backFor(it.hand); return new Set(back === null ? [] : [...back.goes, ...(it?.instead === "" ? [back.hand] : [])].filter((id) => handOf(v, id) !== undefined)); }
  /** A light behind each of the fewest free hands that fill the ring of the ship which is pointed at, or which a hand is held over: that hand is counted then, and those that are still missing are marked (asked for so, 2026-12-24). */
  private fills(v: Fight): void {
    const aim = this.grab === null ? null : this.over(), ship = this.busy || !this.iconic || leads() ? undefined : this.grab === null ? foeOf(v, this.hot) : aim?.verb === "grab" || aim?.verb === "move" ? foeOf(v, aim.to) : undefined; if (ship === undefined) return;
    const hands = enough(this.o.rules, this.grab === null ? (this.shown as Shown).see : (this.outlook?.then ?? (this.shown as Shown).see), ship.id), them = hands.flatMap((id) => { const a = handOf(v, id); return a === undefined || a.on !== null || this.drags(id) ? [] : [a]; }); if (them.length < hands.length) return;
    // It falls on all of the hand and past its outline: a ring round its number was read as what catches a ship (asked for so, 2026-12-24).
    const g = this.g, r = 118 * this.z; for (const a of them) { const p = this.p(a.id); if (inked) { g.save(); g.globalAlpha = this.come(a.id); g.translate(p.x, p.y + 10 * this.z); rays(g, 0.72 * r); g.restore(); continue; } const light = g.createRadialGradient(0, 0, 0, 0, 0, r); for (const [at, much] of [[0, 0.44], [0.3, 0.34], [0.55, 0.17], [0.78, 0.05], [1, 0]] as const) light.addColorStop(at, `rgba(255,222,150,${much})`); g.save(); g.globalAlpha = this.come(a.id); g.translate(p.x, p.y + 14 * this.z); g.scale(this.o.rules.places(a) > 1 ? 1.35 : 1, 1); g.fillStyle = light; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.restore(); }
  }
  /** The sign at each hand that goes back, and at the one that is pointed at and could (asked for so, 2026-12-24). */
  private signsBack(t: CanvasRenderingContext2D, v: Fight): void {
    const over = this.grab !== null || this.busy || this.hot === null ? null : (this.backFor(this.hot)?.hand ?? null);
    for (const a of v.arms) if (this.goBack.has(a.id) || over === a.id) {
      const p = this.onWrist(a) ?? this.p(a.id), away = 0.8 * this.figure(this.palm(a.id)) + 0.6 * this.iconPx();
      this.puts(t, { id: over === a.id && this.hot !== null ? this.hot : a.id }, [{ icon: "back", says: over === a.id ? "Press the hand, and what it did is taken back. The other hands stay. Pull it elsewhere, and it does that instead." : "What it did goes back too." }], { x: p.x + away, y: p.y - away }, "center", 1.2 * this.iconPx());
    }
  }
  /** The pieces that a hand pulled out of a wall as it broke, and since when each is seen (asked for so, 2026-12-24). */
  private readonly quarried = new Map<string, number>();
  /** What else is left of a wall is seen once that has come down (`niches.ts`). */
  private rubble(id: string): number { const p = this.pieces.get(id), out = this.quarried.get(id); return p === undefined || this.o.calm || this.view === null ? 1 : out !== undefined ? Math.max(0, Math.min(1, (this.now - out) / 0.05)) : ![HAS_WALL, HAS_GATES].includes(thingOf(this.view, id)?.of ?? "") ? 1 : Math.max(0, Math.min(1, (this.now - p.from - (thingOf(this.view, id)?.of === HAS_GATES ? 3.1 : 1.6)) / 1)); }
  /** What has to do with the thing pointed at; null: nothing is pointed at, or it concerns only itself. */
  private about(v: Fight, id: string | null): ReadonlySet<string> | null {
    if (id === null || id === "blood") return null;
    const out = new Set<string>([id]), foe = foeOf(v, id.startsWith("x") ? id.slice(1).split(".")[0] : id);
    const lands = (key: string, rib: number): void => { out.add(key); out.add(`w${rib}`); const f = this.o.rules.front(v, rib); if (f !== null) out.add(f); };
    const acts = (f: Foe, a: Act): boolean => (a.in ?? 0) > 0 || this.runs(f, a);
    if (foe !== undefined) { out.add(foe.id); foe.acts.forEach((a, i) => { const to = this.aim(foe, a); if (acts(foe, a) && to !== undefined && to !== null && (id === foe.id || id === `x${foe.id}.${i}`)) lands(`x${foe.id}.${i}`, to); }); }
    // Whom it is going for, by its own words: "the hand that's held on longest" (asked for so by the lead, 2026-12-22).
    if (foe !== undefined && id === foe.id) for (const a of foe.acts) if (a.id !== undefined && acts(foe, a)) out.add(a.id);
    for (const q of this.guns()) if (q.key === id || q.from === id || q.to === id) { out.add(q.from); out.add(q.to); out.add(q.key); }
    const thing = thingOf(v, id), rib = isWound(id) ? +id.slice(1) : (thing?.rib ?? null);
    if (typeof thing?.land === "number") lands(id, thing.land);
    if (rib !== null) { for (const f of v.foes) f.acts.forEach((a, i) => { if (this.aim(f, a) === rib && acts(f, a)) { out.add(f.id); lands(`x${f.id}.${i}`, rib); } }); for (const q of v.things) if (q.land === rib) out.add(q.id); }
    const on = handOf(v, id)?.on;
    if (on !== undefined && on !== null) out.add(on);
    for (const a of handsOn(v, id)) out.add(a.id);
    return out.size > 1 ? out : null;
  }
  /** What its card stands beside: a free hand where it is once it has come up. */
  private cardAt(v: Fight, id: string): Mark {
    const { z } = this, a = handOf(v, id), up = a === undefined || a.on !== null ? 0 : this.rises(a) / 2;
    if (a !== undefined) { const p = up === 0 ? this.p(id) : this.place(id); return { x: p.x, y: p.y - up, r: 84 * z + up }; }
    return { ...(id[0] === "x" && id.includes(".") ? (this.incoming.get(id) ?? this.mouse) : this.p(id)), r: this.radius(id) + (foeOf(v, id) !== undefined ? 40 * z : 0) };
  }
  /** What no card lies on, whatever it is about: her other hands, where they hang or hold, and the ribs that are struck or open; that of a ship on no rib at all (asked for so, 2026-12-23). */
  private spares(v: Fight, id: string): readonly Mark[] {
    const { z } = this, ship = foeOf(v, id.startsWith("x") ? id.slice(1).split(".")[0] : id) !== undefined, struck = new Set(v.foes.flatMap((f) => f.acts.flatMap((a) => { const to = this.aim(f, a); return typeof to === "number" ? [to] : []; })));
    const hands = v.arms.filter((a) => a.id !== id).flatMap((a) => { const p = this.home.get(a.id) ?? this.p(a.id), r = this.palm(a.id); if (a.on === null && this.trial) /* it lies along her back, its arm behind it */ return [-3.4, -1.7, 0, 1.7].map((on) => ({ x: p.x + on * r, y: p.y, r: 1.5 * r })); return (a.on === null ? [-2.4, 0, 1.7, 3] : [0]).map((down) => ({ x: p.x, y: p.y + down * r, r: 1.5 * r })); });
    return [...hands, ...v.wounds.flatMap((w, rib) => (ship || w.n > 0 || struck.has(rib) ? [{ ...this.rib(rib), r: 38 * z }] : []))];
  }
  /** Whether all there is to say of a hand stands under it: then it has no card, which would only say its name and its grip again (asked for so, 2026-12-23). */
  private saysAll(v: Fight, a: Hand, told: Told): boolean {
    if (this.trial || a.on !== null || (told.now ?? "") !== "" || (told.next ?? "") !== "") return false;
    const bare = (q: string): string => q.toLowerCase().replace(/[^a-z0-9+]+/g, " ").trim(), lines = this.phone || this.trial || this.seats.among >= CROWD ? null : this.worded(v, a)?.lines;
    return bare(told.words) === "" || (lines != null && bare(lines.join(" ")) === bare(told.words));
  }
  private words(v: Fight, id: string): Told | null {
    // The number at a bay says what comes to it, from whomever.
    const at = this.iconic ? this.sums.get(id) : undefined;
    if (at !== undefined) { const all = at.ids.flatMap((q) => foeOf(v, q.slice(1).split(".")[0]) ?? []), who = [...new Set(all.map((f) => this.o.rules.who(f.kind)))]; return { title: who.join(", "), words: `${new Set(all).size > 1 ? "Strike" : "Strikes"} for ${at.soft?.whole ?? at.full ?? at.n} here${at.full === undefined ? "" : `, and ${at.n} gets through`}. ${at.soft === undefined ? this.o.rules.gets(at.as !== "edge") : `It takes no blood: ${at.soft.hand} makes a wound of ${at.n} of it.`}` }; }
    if (id[0] === "x") { const f = foeOf(v, id.slice(1).split(".")[0]); return f === undefined ? null : this.o.rules.tell(v, f.id); }
    return this.o.rules.tell(v, id);
  }
  /** The way something will come: thin and dashed, for nobody shoots here (asked for by the lead, 2026-12-23). `flies`: a missile, and its dashes creep. `hers`: she makes a ship strike another. */
  private way(g: CanvasRenderingContext2D, a: Spot, b: Spot, off: boolean, alpha: number, lit: boolean, flies: boolean, hers = false, /** A cut comes along a broken line and a blunt blow along a whole and paler one, as in a bundle of them (asked for so, 2026-12-23). */ blunt = false, /** How large the blow is: a Raider's is as broad as it is heavy beside a small one. */ n = 0): void {
    const z = this.z, broad = Math.min(2.2, 0.11 * Math.max(0, n - 7)); this.ways.push([a, b]); if (inked) { if (g === this.t) stroke(g, a, b, { wide: (4.4 + 2 * broad) * z, alpha: alpha * (off ? 0.3 : 1), flies, hers, blunt, lit, z }); return; } g.save(); g.globalAlpha = alpha * (off ? 0.22 : lit ? 0.85 : blunt ? 0.4 : 0.5); g.lineCap = "round"; g.strokeStyle = hers ? HERS : lit ? "#ffb3a5" : "#ff8b78"; g.lineWidth = ((lit ? 2.6 : 1.9) + broad) * z; g.setLineDash(flies ? [3 * z, 12 * z] : blunt ? [] : [7 * z, 11 * z]); if (flies && !this.o.calm) g.lineDashOffset = -((this.now * 14) % 15) * z;
    g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); g.restore();
  }
  /** All such ways, as drawn last; and of those that end at a rib of hers, which that is. */
  private readonly ways: (readonly [from: Spot, to: Spot])[] = []; private readonly struckBy: { readonly rib: number; readonly from: Spot; readonly to: Spot }[] = [];
  /** The blows that are still to come in the turn that plays: the way and the number of each stay until it lands (asked for so, 2026-12-23). */
  private warned: readonly Warned[] = [];
  /** Where the numbers of the blows stand that land on her: on the armour over the rib, each with its mark before it and those of one rib side by side. Between two bays there was room for 14 pixels of them, and they are read from an arm's length: never under 16 (asked for so, 2026-12-23). */
  private onArmour(t: CanvasRenderingContext2D, all: readonly { readonly rib?: number; readonly text: string; readonly dots?: number }[], /** The signs at the ships: on a phone one of those hangs as low, and there the sign of a bay stands beside it, over the same bay. */ others: readonly (Spot & { readonly px: number })[] = []): readonly { readonly x: number; readonly y: number; readonly px: number }[] {
    const { z, u } = this, most = Math.max(18, 25 * z), apart = 9 * z; t.font = font(100);
    const wide = all.map((q) => t.measureText(q.text).width / 100 + (q.dots === undefined ? 0 : waitWide(t, q.dots, 100) / 100) + MARKED), ribs = this.rib(1).x - this.rib(0).x, /* a hand that holds a container before that bay lay on the whole of it (a player, 2026-12-28) */ palms = (this.view as Fight).arms.flatMap((a) => { const p = a.on === null || thingOf(this.view as Fight, a.on) === undefined || this.drags(a.id) ? undefined : this.home.get(a.id); return p === undefined ? [] : [{ x: p.x, y: p.y, px: 1.6 * this.palm(a.id) }]; });
    // What strikes in a later turn stands in a line of its own over that, and smaller: beside it that pushed the sign of this turn off the middle of its bay (2026-12-26).
    return all.map((q, i) => {
      const later = q.dots !== undefined, here = all.flatMap((o, n) => (o.rib === q.rib && (o.dots !== undefined) === later ? [n] : [])), sum = here.reduce((n, o) => n + wide[o]!, 0), under = later && all.some((o) => o.dots === undefined && (o.rib === q.rib || /* on a phone it is broader than its bay: "27 after next" ran into the 18 of the one beside it, and both were read as one (2026-12-28) */ (this.phone && Math.abs((o.rib ?? NaN) - (q.rib ?? NaN)) === 1))), room = (Math.abs(ribs) - 14 * z - apart * (here.length - 1)) / sum, px = under ? Math.max(this.phone ? 12 : 16, Math.min(0.78 * most, room)) : Math.max(16, Math.min(most, room)), at = this.countsAt(q.rib as number), before = here.slice(0, here.indexOf(i)).reduce((n, o) => n + wide[o]! * px + apart, 0), broad_ = sum * px + apart * (here.length - 1), y = inked ? at.y - 0.72 * px - (under ? 1.25 * most : 0) : (this.o.her.under(at.x)?.y ?? at.y - 100 * u) + 14 * u, spare = Math.max(0, (Math.abs(ribs) - broad_) / 2), hits = (x: number): boolean => (later ? [...others, ...palms] : others).some((o) => Math.abs(o.y - y) < 0.55 * (o.px + px) && o.x + 0.8 * o.px > x - broad_ / 2 && o.x - 2.2 * o.px < x + broad_ / 2), aside = [0, 0.5, -0.5, 1, -1].map((k) => k * spare).find((x) => !hits(at.x + x)), mid = at.x + (aside ?? 0), left = mid - broad_ / 2 + before, own = t.measureText(q.text).width / 100;
      return { x: left + (MARKED + own / 2) * px, y: /* no room over the bay: in it, under its bracket */ aside === undefined && inked ? at.y + 0.95 * px : y, px };
    });
  }
  /** The numbers of the blows at this bay stand about here on her armour: before Absolute in the light that falls there (asked for so, 2026-12-24). */
  private countsAt(rib: number): Spot { return this.metAt(rib); }
  /** Which bay it is that is struck: a bracket over that one, from wall to wall, and the sign of the blow in the middle of it. On the wall between two bays all of five who saw it first were unsure which was meant (2026-12-26). */
  private brackets(t: CanvasRenderingContext2D, ribs: ReadonlySet<number>): void {
    if (!inked) return; const { z } = this;
    for (const rib of ribs) { const { x, y } = this.countsAt(rib), half = (this.o.her.place(`front:${rib}`)?.wide ?? 100 * this.k) / 2, foot = 11 * z; t.save(); t.globalAlpha = this.legible; t.beginPath(); t.moveTo(x - half, y + foot); t.lineTo(x - half, y); t.lineTo(x + half, y); t.lineTo(x + half, y + foot); ruled(t, 1.5 * z, INKS.red); t.restore(); }
  }
  /** Where a number that stands on her armour over this bay is in the frame over that, a little larger. */
  private inFrame(rib: number, at: Spot): Spot { const p = this.frontOf(rib); return { x: p.x + LARGER * (at.x - this.countsAt(rib).x), y: p.y }; }
  /** Its mark, before the number of a blow. */
  private beforeIt(t: CanvasRenderingContext2D, as: Struck, text: string, at: Spot, px: number, color: string): void { t.font = font(px); icon(t, as, at.x - t.measureText(text).width / 2 - (0.16 + 0.55 + 0.55) * px, at.y, 1.1 * px, color); }
  /** What a ship strikes with this turn: one of a kind for each, and at how many bays. `of`: the first of them. */
  private blowsOf(f: Foe): readonly { readonly as: Struck; readonly n: number; readonly times: number; readonly of: Act }[] {
    const out: { as: Struck; n: number; times: number; of: Act }[] = [];
    for (const a of f.acts) { if ((a.t !== "shot" && a.t !== "lob") || a.n === undefined || (a.in ?? 0) > 0) continue; const as = this.strikesWith(f, a), had = out.find((q) => q.as === as && q.n === a.n); if (had === undefined) out.push({ as, n: a.n, times: 1, of: a }); else had.times++; }
    return out;
  }
  /** The ways of many blows of one ship: one bundle as it leaves the ship, thin and quiet, that opens towards the bays. A cut is a broken line, as where it is one alone, and a blunt one a whole one; and each ship that has many has a tone of its own, so that one tells whose they are where they cross (asked for so, 2026-12-23). */
  private fan(g: CanvasRenderingContext2D, id: string, a: Spot, all: readonly { readonly to: Spot; readonly lit: boolean; readonly dim: number; readonly cuts: boolean; /** A missile: its way is dotted. */ readonly flies?: true }[]): void {
    const z = this.z, x = all.reduce((n, q) => n + q.to.x, 0) / all.length, y = Math.min(...all.map((q) => q.to.y)), m = { x: a.x + (x - a.x) * 0.62, y: a.y + (y - a.y) * 0.5 };
    /* in ink a bundle is as red as one blow alone, and each of its strokes thinner: so pale as they were nobody could tell which ship strikes which bay (2026-12-26) */ if (inked) { for (const { to, lit, dim, flies } of all) { this.ways.push([a, to]); stroke(g, a, to, { wide: 3 * z, alpha: dim * (lit ? 1 : 0.55), flies: flies === true, hers: false, blunt: false, lit, z }); } return; }
    const f = foeOf(this.view as Fight, id); g.save(); g.lineCap = "round"; g.strokeStyle = TONES[(f?.slot ?? 0) % TONES.length]!;
    for (const { to, lit, dim, cuts, flies } of all) { g.setLineDash(flies === true ? [3 * z, 9 * z] : cuts ? [7 * z, 9 * z] : []); this.ways.push([m, to]); g.globalAlpha = dim * (lit ? 0.85 : cuts ? 0.5 : 0.34); g.lineWidth = (lit ? 2.2 : cuts ? 1.7 : 1.25) * z; g.beginPath(); g.moveTo(a.x, a.y); g.quadraticCurveTo(m.x, m.y, to.x, to.y); g.stroke(); }
    g.restore();
  }
  /** The numbers on her armour as drawn last: what each comes to, and the blows it is made of. */
  private readonly sums = new Map<string, { readonly n: number; readonly as: Struck; readonly ids: readonly string[]; readonly full?: number; readonly soft?: Soft }>();
  /** Which of the two kinds of blow this is, and that a missile is one: what stands beside its number (asked for so, 2026-12-23). */
  /** The ships she holds that stand before no blow while one gets past them into her, and could be set before it. Such a one hangs loose in her hands, lower and swinging along her bays, until it stands there or nothing gets in: beginners caught a ship and let the next blow go by it (asked for so, 2026-12-24). None is chosen: which ship, and before which bay, is not said. */
  private standsBy: ReadonlySet<string> = new Set();
  private readonly slacks = new Map<string, number>();
  private slackness(id: string): number { const to = this.standsBy.has(id) ? 1 : 0, was = this.slacks.get(id) ?? 0, is = this.o.calm || Math.abs(to - was) < 0.01 ? to : was + (to - was) * (1 - Math.exp(-3 * this.passed)); this.slacks.set(id, is); return is; }
  /** How much of a blow gets past what stands before this bay, by the end of the turn that follows from `see`; all of it where nothing stands there. A container before a Raider's blow looked like an answer to it: the way of the blow ended there, and 23 stood on her as before (asked for so, 2026-12-24). */
  private getsPast(see: Fight, end: Tried | null, f: Foe, a: Act, rib: number, n: number): number {
    if (end === null || a.t === "lob" || this.before(see, rib) === null || f.acts.filter((q) => q.t !== "lob" && this.aim(f, q) === rib).length > 1) return n;
    return end.events.reduce((m, e) => m + (goesIn(e) && e.by === f.id && e.rib === rib ? (e.n ?? 0) : 0), 0);
  }
  /** A blunt blow at a bay with nothing in its way, of which a hand of hers makes a wound: that wound, and which hand (asked for so, 2026-12-24). */
  private softened(see: Fight, f: Foe, a: Act, rib: number, n: number): { readonly n: number; readonly hand: string } | null { return a.t === "lob" || this.strikesWith(f, a) !== "block" || this.before(see, rib) !== null ? null : this.o.rules.bruises(see, rib, n, f.id); }
  private strikesWith(f: Foe, a: Act | undefined = f.acts.find((q) => q.t === "shot")): Struck { return a?.t === "lob" ? "missile" : this.o.rules.blunt(this.view as Fight, f, a) ? "block" : "edge"; }
  /** The mark over the number of a blow. */
  private struckWith(t: CanvasRenderingContext2D, weapon: Weapon, as: Struck, x: number, y: number, size: number, color: string): void { if (this.iconic) icon(t, as, x - size / 2, y, size, color); else mark(t, weapon, x, y, size, color); }
  /** What a ship will strike for in a later turn: when is told by dots. */
  private later(f: Foe, a: Act): { readonly note: string } | { readonly dots: number; readonly sign: { readonly of: Foe; readonly says: string; readonly as: Struck } } { return this.iconic ? { dots: a.in ?? 1, sign: { of: f, says: this.o.rules.means(this.view as Fight, f, "blow", a), as: this.strikesWith(f, a) } } : { note: when(a.in ?? 1) }; }
  private warns(g: CanvasRenderingContext2D, t: CanvasRenderingContext2D): void {
    const { z } = this;
    const there = this.warned.filter((w) => foeOf(this.view as Fight, w.by) !== undefined), wall = slabIn(this.view as Fight)?.id, of = (w: Warned): Spot => { const p = this.p(w.by); return { x: p.x + w.from.x, y: p.y + w.from.y }; };
    for (const by of new Set(there.flatMap((w) => (w.rains === true && w.by !== wall ? [w.by] : [])))) { const all = there.filter((w) => w.by === by && w.rains === true); this.fan(g, by, of(all[0]!), all.map(({ to, as }) => ({ to, lit: false, dim: this.legible, cuts: as === "edge" }))); }
    for (const w of there) {
      const from = of(w), by = foeOf(this.view as Fight, w.by); if (!inked && by !== undefined && this.inGates(this.view as Fight, by)) this.beams.push({ id: w.by, to: w.to, bay: this.bayAt(w.rib), dim: this.legible }); else if (w.rains !== true) for (const c of [g, t]) this.way(c, from, w.to, false, (c === g ? 1 : 0.6) * this.legible, false, w.flies, false, this.trial && w.as === "block");
      // Those of one kind at one bay are one number, and it grows less as they land.
      const alike = this.iconic ? there.filter((q) => q.rib === w.rib && q.as === w.as) : [w]; if (alike[0] !== w) continue; const text = `${alike.reduce((n, q) => n + q.n, 0)}`;
      t.save(); t.globalAlpha = this.legible; write(t, text, w.at.x, w.at.y, w.px ?? 31 * z, "#ffc9bd"); if (w.px !== undefined) this.beforeIt(t, w.as, text, w.at, w.px, "#ffc9bd"); else this.struckWith(t, w.weapon, w.as, w.at.x, w.at.y - 32 * z, (this.phone ? 17 : 25) * z, "#ffc9bd"); t.restore();
    }
  }
  /** It has landed, or was stopped there. */
  fallen(by: string, rib: number): void { this.warned = this.warned.filter((w) => w.by !== by || w.rib !== rib); }
  /** Where the ships that strike with themselves will stand as they do. */
  private readonly ghosts: { readonly id: string; readonly at: Spot; readonly lean: number; readonly seen: number }[] = [];
  private jitter(id: string): Spot { const q = this.pos.get(id); return q === undefined || q.shake === 0 || this.o.calm ? { x: 0, y: 0 } : { x: Math.sin(this.now * 91) * 9 * q.shake * this.k, y: Math.cos(this.now * 77) * 5 * q.shake * this.k }; }
  /** The plain ship stands in for the painted one until that is there, and is as large: the Harrow was a quarter of itself for a whole turn on a slow machine (2026-12-23). */
  private plain(kind: string): number { return (this.hulls?.long?.(kind) ?? PLAIN) / PLAIN; }
  private foe(g: CanvasRenderingContext2D, t: CanvasRenderingContext2D, f: Foe, end: Fight | null, alpha: number, falls = 0): void {
    const { rules } = this.o, v = this.felt(this.view as Fight), p = this.p(f.id), j = this.jitter(f.id), q = this.pos.get(f.id), r = this.radius(f.id), z = this.z, caught = rules.caught(v, f), pull = rules.pull(v, f), grip = rules.gripOn(v, f.id), free = this.busy ? undefined : rules.next(this.outlook?.then ?? v)?.free.get(f.id);
    // What the act in the air does to the grip on it: a hand that goes over to another ship changes two of them at once.
    const then = this.busy || this.grab === null ? undefined : this.outlook?.then, after = then === undefined ? undefined : foeOf(then, f.id), will = then === undefined || after === undefined ? grip : rules.gripOn(then, f.id), freed = caught && then !== undefined && after !== undefined && !rules.caught(then, after);
    g.save(); g.globalAlpha = alpha; g.translate(p.x + j.x, p.y + j.y);
    const roll = this.o.calm ? 0 : caught ? 0.11 * Math.sin(this.now * 7 + f.slot) : 0.03 * Math.sin(this.now * 0.8 + f.slot * 2);
    g.rotate(roll + Math.max(-0.35, Math.min(0.35, (q?.vx ?? 0) * 0.0009)));
    if ((this.hulls === null || this.hulls.there?.(f.kind) === false) && !DRAWN.has(f.kind) && f.kind !== HANGS) ship(g, f.kind, r * this.plain(f.kind), this.hot === f.id ? 1 : 0);
    g.restore();
    // Its ring and its hull are not told while it strikes: there is a weapon to be seen, and a wound.
    t.save(); t.globalAlpha = alpha * this.read(f.id); const { r: round } = this; if (round !== t) { round.save(); round.globalAlpha = t.globalAlpha; }
    // Out of reach: its ring is broken and says no number, for no hand can fill it now.
    /* one that lay out of reach until another is caught does so again as the hand that caught it is pulled off, and no more as one is brought to it (asked for so, 2026-12-24) */ const as = then === undefined || after === undefined ? v : then, far = pull !== null && !this.busy && rules.reach(as, after ?? f) !== null;
    if (far) { round.save(); round.strokeStyle = "rgba(174,188,203,.5)"; round.lineWidth = 3 * z; round.setLineDash([4 * z, 15 * z]); round.beginPath(); round.arc(p.x, p.y, r + 15 * z, 0, 7); round.stroke(); round.restore(); }
    else if (pull !== null && !this.onlyShip(f, freed)) {
      // It shuts once as the ship is caught, and fills notch by notch as a hand closes.
      const since = this.now - (this.locked.get(f.id) ?? -9), shuts = caught ? Math.max(0, 1 - since / 0.16) : 0, lit = caught ? pull : this.clasps.ring(f.id, Math.min(pull, grip), this.passed, this.o.calm);
      const rr = r + (15 + 26 * shuts) * z, gap = Math.min(0.06, 0.9 / pull);
      t.lineCap = "butt"; t.save(); if (this.trial && !this.iconic) this.openRing(t, f, end);
      if (this.iconic) ringed(round, p, r + 15 * z, z, { pull, lit: this.clasps.ring(f.id, Math.min(pull, grip), this.passed, this.o.calm), grip, will, caught, freed, stays: free === undefined ? undefined : (free.grip ?? 0), since: this.o.calm ? 9 : since, warn: WARN }, () => { if (this.trial) this.openRing(round, f, end); });
      else for (let i = 0; i < pull; i++) { const a = -Math.PI / 2 + (i / pull) * Math.PI * 2, on = caught || i < lit, fresh = caught ? shuts : on && lit < Math.min(pull, grip) + 0.01 && i >= lit - 1.5 && lit < grip ? 1 : 0; t.strokeStyle = i < grip && i >= will && (freed || !caught) ? WARN : caught && !freed ? (free !== undefined && i >= (free.grip ?? 0) ? WARN : C.good) : on ? (fresh > 0 ? "#fff6ea" : C.flesh) : "rgba(235,228,216,.24)"; t.lineWidth = (on ? 8 + 6 * fresh : 4) * z; t.beginPath(); t.arc(p.x, p.y, rr, a + gap, a + (Math.PI * 2) / pull - gap); t.stroke(); }
      t.restore();
    }
    const built = f.kind === HANGS || f.kind === HAS_GATES ? /* those are walls, and their pieces blocks of them */ null : rules.pieces(this.view as Fight, f); if (built !== null) { round.save(); this.openRing(round, f, end); hullRing(round, p, r + 1.5 * z, z, built); round.restore(); }
    // Another ship guards it: its ring is shut, comes apart into its notches as that one is caught, and begins to as soon as the hand that is dragged would catch it (asked for so, 2026-12-24).
    const shut = rules.guarded(v, f), need = then === undefined || after === undefined || (pull === null && !shut) ? pull : (rules.pull(then, after) ?? pull), bar = this.bars(f.id, shut);
    barred(round, p, r + 15 * z, z, need ?? 1, shut && need !== null ? Math.max(0.3, bar) : bar, () => this.openRing(round, f, end)); if (round !== t) round.restore();
    // What it takes to catch it stands on its ring (asked for so by the lead, 2026-12-22), and says what it is a number of: grip that
    // catches and grip that hurts were taken for one (asked for so, 2026-12-23). One that was caught by other means than grip has no count.
    if (this.iconic) this.holdsAt(t, f, { caught: then !== undefined && after !== undefined ? rules.caught(then, after) : caught, far, as, need, grip, will, warns: freed || will < grip, loosens: freed ? null : this.loosens(f, this.busy ? null : rules.next(this.outlook?.then ?? v), this.outlook?.end?.events), rises: freed || this.busy ? null : this.rising(f, rules.next(this.outlook?.then ?? v)), only: this.onlyShip(f, freed) }); else {
    const holds = then !== undefined && after !== undefined ? rules.caught(then, after) : caught, never = this.uncatchable(f), said = never ? "" : far || pull === null || (caught && grip < pull) ? "" : will !== grip ? `${grip}→${will} of ${after === undefined || then === undefined ? pull : (rules.pull(then, after) ?? pull)}` : grip > 0 ? `${grip} of ${pull}` : `${pull}`;
    if ((said !== "" || (holds && !far) || never) && !this.onlyShip(f, freed) && /* on its way to another hand it hangs low, and what comes to her is not covered by what it takes to catch it (2026-12-23) */ !(this.drags(f.id) && ((c) => [...this.incoming.values()].some((q) => Math.abs(q.y - c.y) < 34 * z && Math.abs(q.x - c.x) < 120 * z))(this.catchAt(f)))) {
      const at = this.catchAt(f), px = this.phone ? 12 : fine(false, z, 19), small = this.phone ? px : fine(false, z), word = never ? /* a newcomer waited for its ring (asked for so, 2026-12-23) */ "can't be caught" : holds ? "caught" : "to catch";
      t.font = font(px); const count = t.measureText(said).width; t.font = font(small, "sans", 600); const more = t.measureText(word).width, gap = said === "" ? 0 : 0.35 * px, whole = count + gap + more + 0.8 * px;
      // Where the ships stand too close for the word, its number is there without it.
      // It begins where what the turn leaves of the ship ends, whether that stands there now or not, and so is a little to the right of the middle where the ships are close.
      const m = this.mark(f), least = this.leftOf(f) === null ? -Infinity : m.x + ((f.hull > 99 ? 126 : 106) + (this.trial ? 8 : 0)) * this.small(f) * z, mid = (w: number): number => Math.max(at.x, least + w / 2);
      const room = said === "" || v.foes.every((q) => { if (q.id === f.id || this.felled.has(q.id)) return true; const c = this.catchAt(q), n = this.mark(q), x = mid(whole); return (Math.abs(c.y - at.y) > 1.3 * px || Math.abs(c.x - x) > whole + 0.3 * px) && (this.leftOf(q) === null ? !this.phone || Math.abs(n.y - at.y) > 19 || Math.abs(n.x + 10 - x) > whole / 2 + 22 : Math.abs(n.y - at.y) > 34 * z || n.x < x || n.x - 30 * z > x + whole / 2); });
      const wide = room ? whole : count + 0.7 * px, x = never && this.great(f) ? at.x : mid(wide), color = freed || will < grip ? WARN : holds ? C.good : C.chalk;
      // The ring stops for its number: it ran through it, and "15 of 15" looked struck out.
      t.fillStyle = "rgba(13,23,25,.86)"; t.beginPath(); t.roundRect(x - wide / 2, at.y - 0.62 * px, wide, 1.24 * px, 0.5 * px); t.fill();
      if (!room) write(t, said, x, at.y, px, color);
      else { const from = x - (whole - 0.8 * px) / 2; if (said !== "") write(t, said, from, at.y, px, color, "left"); write(t, word, from + count + gap, at.y, small, color, "left", "sans", 600); }
    }
    }
    if (f.kind === HANGS) { this.slab(t, f, end, falls); return void t.restore(); }
    const { is: hull, beyond } = this.stake(f), left = end === null ? hull : Math.max(0, (foeOf(end, f.id)?.hull ?? 0) - beyond), { x, y } = this.mark(f), k = this.small(f) * z;
    if (hull > 0 || beyond === 0) write(t, hull, x + j.x, y, 43 * k, ...(this.onBlock(f) === null ? [] : [ON_BLOCK] as const));
    // Its piece went this turn: the number of the next stands there already, paler and with the dot of the next turn (2026-12-26: with none it looked broken).
    else if (this.onBlock(f) === null && f.kind !== "glasshouse") { const next = rules.pieces(this.view as Fight, { ...f, lost: 0 })?.left ?? 0, px = 34 * k; if (next > 0) { t.save(); t.globalAlpha *= 0.55; write(t, next, x + j.x, y, px); t.font = font(px); turns(t, 1, x + j.x + 0.5 * t.measureText(`${next}`).width, y, px, C.bone); t.restore(); } }
    const its = rules.pieces(this.view as Fight, f); if (its !== null && f.kind !== "glasshouse") { const wide = (10.5 * its.many - 3.5) * k; if (this.onBlock(f) === null) pieceMarks(t, x + j.x - wide / 2, y + 28 * k, k, its); else pieceMarks(t, x + j.x + 0.62 * this.after(f) + 6 * k, y, k, its); } /* beside it is stone, or on Absolute's block the number of a shutter: there it stands under it */ const under = this.narrow(f) || this.onBlock(f) !== null, /* and ends where that number does, not on the stone (asked for so, 2026-12-24) */ thenAt = under ? { x: x + 0.62 * this.after(f), y: y + 38 * k } : { x: x + this.after(f), y };
    // What it loses is green in the hand and after it: it was the pale red of our own losses once it was held (asked for so, 2026-12-23).
    if (f.kind === "glasshouse" && !far) this.onPane(t, f, left);
    // The green cross is for what breaks: one that goes away unbroken has none (2026-12-22: it stood at a Bailiff that left with a container).
    const breaks = [...(this.outlook?.tried ?? []), ...(this.fate?.end.events ?? [])].some((e) => e.t === "break" && e.id === f.id);
    // One that would go away unbroken loses nothing by it.
    const gone = (q: Fight, by: readonly Ev[]): number => Math.max(0, (foeOf(q, f.id)?.hull ?? (by.some((e) => e.t === "break" && e.id === f.id) ? 0 : f.hull)) - beyond), was = this.rest === null || end === null ? left : gone(this.rest.state, this.rest.events), is = left > 0 || breaks || beyond > 0 ? left : hull;
    // A number that stays what it is is no change: "30 →30" stood at a ship that goes off unbroken (2026-12-23).
    if (is !== hull) this.falling.add(f.id); else this.falling.delete(f.id); if (is !== hull) this.then(t, is > 0 || beyond > 0 ? /* a piece of it, and the ship is still there: the cross is for one that breaks */ `→${is}` : "✕", was, is, false, thenAt.x, thenAt.y, (is > 0 || beyond > 0 ? 30 : 36) * k, /* a length of the chain that goes in is none of ours */ is <= hull && f.kind !== "chain" ? C.good : WARN, under ? "right" : "left", is > 0 || beyond > 0 ? "serif" : "sans");
    // A drop at a ship is what the ship itself bleeds, and nothing else (asked for so by the lead, 2026-12-22).
    const bleeds = left > 0 ? (this.fate?.end.events.reduce((n, e) => n + (e.t === "hurt" && e.id === f.id && e.by === "bleeding" ? (e.n ?? 0) : 0), 0) ?? 0) : 0;
    this.bled.delete(f.id);
    if (bleeds > 0) { t.font = font(30 * k); const at = x + this.after(f) + t.measureText(`→${left}`).width + 15 * z; drop(t, at, y, 7.5 * z); write(t, `−${bleeds}`, at + 11 * z, y + z, 21 * z, C.good, "left"); this.bled.set(f.id, { x: at + 12 * z, y, r: 22 * z }); }
    // And what is left of it as the next turn ends, where a hand that waits takes hold of it then: with one dot, as all that comes a turn later (asked for so, 2026-12-24).
    const later = this.busy || /* the next turn is at the next piece */ rules.pieces(this.view as Fight, f) !== null ? null : (rules.next(this.outlook?.then ?? v)?.late.get(f.id)?.hull ?? null); this.bled.delete(`${f.id} next`);
    if (later !== null && later !== is) {
      const px = (this.phone ? 26 : 30) * k, text = later > 0 ? `→${later}` : "✕"; t.font = font(30 * k); const from = bleeds > 0 ? this.bled.get(f.id)!.x + 26 * z : x + this.after(f) + (is === f.hull ? 0 : t.measureText(is > 0 ? `→${is}` : "✕").width + 9 * z);
      t.font = font(px); const wide = t.measureText(text).width, c = this.catchAt(f), /* where the ring's number is in the way it stands under the other */ low = is !== f.hull && need !== null && Math.abs(c.y - y) < px && from + wide + 0.6 * px > c.x - 3.4 * this.iconPx(), at = low ? { x: x + this.after(f), y: y + 0.95 * px } : { x: from, y };
      write(t, text, at.x, at.y, px, C.good, "left", later > 0 ? "serif" : "sans"); turns(t, 1, at.x + wide, at.y, px, C.good); this.bled.set(`${f.id} next`, { x: at.x + wide / 2, y: at.y, r: 0.6 * wide });
    }
    t.restore();
  }
  /** When a line went out to each ship that lies on one now. */
  private readonly lines = new Map<string, number>();
  /** The lines between ships, and those there would be if one let go here. As one goes out the ship on it is pulled up short (Convoy Line: asked for so, 2026-12-24). */
  private strung(v: Fight, then: Fight): readonly { readonly from: string; readonly to: string; readonly since: number | null }[] {
    const { rules } = this.o, on = rules.tows(v), key = (q: { readonly from: string; readonly to: string }): string => `${q.from} ${q.to}`, fresh = on.filter((q) => !this.lines.has(key(q)));
    for (const k of [...this.lines.keys()]) if (!k.includes("~") && !on.some((q) => key(q) === k)) this.lines.delete(k);
    for (const q of fresh) { this.lines.set(key(q), this.now); const a = this.pos.get(q.from), b = this.pos.get(q.to); if (a !== undefined && b !== undefined && !this.o.calm) { b.vx += (a.x - b.x) * 0.6; b.vy += (a.y - b.y) * 0.6; b.shake = 0.7; } }
    if (fresh.length > 0) this.voice({ t: "strung", n: fresh.length });
    return [...on.map((q) => ({ ...q, since: this.lines.get(key(q)) ?? null })), ...(then === v ? [] : rules.tows(then).filter((q) => !on.some((o) => key(o) === key(q))).map((q) => ({ ...q, since: null })))].filter((q) => this.pos.has(q.from) && this.pos.has(q.to));
  }
  /** Her tail, right before her flukes: from her last bay on her back falls, and where it leaps up a fluke lies over it. */
  private stock(): (Spot & { readonly thick: number }) | null {
    const by = 3 * this.u; let at: (Spot & { readonly thick: number }) | null = null, was = -Infinity;
    for (let x = this.rib(4).x; x > this.rib(4).x - 260 * this.u; x -= by) { const top = herBack.at(x), low = herBack.belly(x); if (top === null || low === null || top < was - 3 * by) break; was = top; at = { x: x + 14 * this.u, y: (top + low) / 2, thick: low - top }; }
    return at;
  }
  /** The lines that are made fast about her tail, and those that would be if one let go here (In Tow: asked for so, 2026-12-24). */
  private tied(v: Fight, then: Fight): Parameters<typeof towline>[1] {
    const { rules } = this.o, on = rules.ties(v), key = (q: { readonly hand: string; readonly to: string }): string => `${q.hand}~${q.to}`, fresh = on.filter((q) => !this.lines.has(key(q)));
    for (const q of fresh) this.lines.set(key(q), this.now); if (fresh.length > 0) this.voice({ t: "strung", n: fresh.length });
    for (const k of [...this.lines.keys()]) if (k.includes("~") && !on.some((q) => key(q) === k)) this.lines.delete(k);
    return [...on.map((q) => ({ ...q, since: this.lines.get(key(q)) ?? null })), ...(then === v ? [] : rules.ties(then).filter((q) => !on.some((o) => key(o) === key(q))).map((q) => ({ ...q, since: null })))]
      .flatMap((q) => (this.pos.has(q.hand) && this.pos.has(q.to) ? [{ hand: this.arms.ends?.(q.hand)?.hand ?? this.p(q.hand), round: q.to === q.ship ? null : q.to, since: q.since }] : []));
  }
  /** What it takes to catch a ship, or that it is caught, or cannot be, and beside that what becomes of it. */
  private holdsAt(t: CanvasRenderingContext2D, f: Foe, how: { readonly caught: boolean; readonly far: boolean; /** The board it is said of: with what is in the air let go of. */ readonly as: Fight; readonly need: number | null; readonly grip: number; readonly will: number; readonly warns: boolean; readonly loosens: (Token & { readonly says: string }) | null; /** What her hands have on it next turn with those that wait until then. */ readonly rises: { readonly grip: number; readonly pull: number; readonly says: string } | null; readonly only: boolean }): void {
    const { rules } = this.o, v = this.view as Fight, { caught, far, need, grip, will } = how, never = this.uncatchable(f) && need === null, at = this.catchAt(f), m = this.mark(f), z = this.z, had = rules.pull(v, f), eased = !caught && had !== null && need !== null && need < had;
    /* a hand struck out stood at the Barrier, which asks for hands (2026-12-24), and one hand with a 3 was read by nobody (2026-12-26): there are as many as it takes, and those that are on it are ours */ const hauls: readonly (Token & { readonly says: string })[] = never ? Array.from({ length: rules.haulers(f.kind) ?? 0 }, (_, i) => ({ icon: "draws" as const, size: 1.15, ...(i < handsOn(how.as, f.id).length ? { color: C.good } : {}), says: rules.means(v, f, "hands") })) : [];
    const is: (Token & { readonly says: string }) | null = hauls.length > 0 ? hauls[0]! : never ? { /* a hand struck out was read as "no hand can grab it", and hands do hold it (2026-12-26) */ ...(inked ? { n: "can't be caught", size: 0.86 } : { icon: "never" as const }), says: rules.means(v, f, "never") } : far ? { ...(inked ? /* a hand and a ship, small, at the edge of the bar: nobody could tell what it was (2026-12-28) */ (rules.reach(how.as, f)?.by == null ? { n: "in reach", dots: 1, size: 0.86 } : { n: "out of reach", size: 0.86 }) : { icon: "far" as const, dots: rules.reach(how.as, f)?.by == null ? 1 : 0 }), says: rules.means(how.as, f, "far") } : caught ? { icon: "caught", color: HERS, /* what her hands have on it together, and what it takes: nobody could see which hand it can spare (asked for so, 2026-12-24). What it falls to stands behind that, as at her blood: "10/12" was taken for now (asked for so, 2026-12-23) */ ...(grip === 0 || need === null ? {} : { n: will !== grip ? `${grip}→${will}/${need}` : `${grip}/${need}` }), says: `${rules.means(v, f, "caught")}${grip === 0 || need === null ? "" : ` Your hands have ${grip} on it, and grip ${need} holds it.`}` } : need === null ? null : /* the ring with its number is the sign, and no fist beside it (the owner's choice, asked for so, 2026-12-23) */ /* what it comes to next turn stands in its place, not beside it (asked for so, 2026-12-24) */ { ...(how.rises !== null && will === grip ? { dots: 1 } : {}), n: will !== grip ? `${grip}→${will}/${need}` : /* what is in the hand would make it easier to catch (Convoy Line: asked for so, 2026-12-24) */ eased ? `${had}→${need}` : how.rises !== null ? `${grip > 0 ? grip : ""}→${how.rises.grip}/${need}` : grip > 0 ? `${grip}/${need}` : `${need}`, ...(how.warns ? { color: WARN } : eased ? { color: C.good } : {}), says: how.rises !== null && will === grip ? how.rises.says : rules.means(v, f, "catch") };
    const more = this.drags(f.id) ? [] : [...hauls.slice(1), ...(how.loosens === null ? [] : [how.loosens]), /* it cannot be caught yet, and can then */ ...(how.rises !== null && need === null ? [{ n: `→${how.rises.grip}/${how.rises.pull}`, dots: 1, says: how.rises.says }] : []), ...(this.besides_.get(f.id) ?? [])];
    // One that blocks for her has nothing on it: what is said of it stands before its number.
    // No ring stands round it, so that it is free next turn is said by an icon and not by a number of the ring.
    if (how.only) { const all = more.map((q) => (q === how.loosens && q.icon === undefined ? { ...q, icon: "loose" as const, n: undefined, size: 1, dots: 1 } : q)); if (all.length > 0) { this.saidOf.add(f.id); this.puts(t, f, all, this.overIt(f, "said")); } else this.saidOf.delete(f.id); return; }
    // It begins where what the turn leaves of the ship ends, whether that stands there now or not.
    const apart = (this.drags(f.id) ? [] : (this.besides_.get(f.id) ?? [])).filter((q) => q.apart === true), all = [...(is === null ? [] : [is]), ...more.filter((q) => !(apart as readonly unknown[]).includes(q))]; if (all.length + apart.length === 0) return;
    const least = this.onBlock(f) !== null ? /* its sign stood on the marks of its pieces (found 2026-12-26) */ ((q) => q.x + q.w + 8 * z)(this.numberBox(f, how.as)) : this.leftOf(f) === null || /* there it stands under the number */ this.besideFile(f) !== null ? -Infinity : m.x + ((f.hull > 99 ? 126 : 106) + 8) * this.small(f) * z, /* under five arms and torn plates it was read by nobody (2026-12-26) */ its = this.iconPx(), /* where the next ship's number would be under its end, it is a size smaller (2026-12-26) */ px = this.phone || this.meetsNext(f, how.as, Math.max(at.x, least), at.y, broad(t, [...all, ...apart], 1.25 * its)) ? its : 1.25 * its, wide = broad(t, all, px), /* letters have more over their middle than a sign: the mark of "can't" was under the bar (a player, 2026-12-28) */ y = is === null || !inked ? at.y : never || (far && is.n !== undefined) ? Math.max(at.y, this.bar + (this.phone ? 1.05 : 0.86) * px) : is.icon !== undefined ? Math.max(at.y, this.bar + 0.5 * HIGH * px * (is.size ?? 1) + 2) : at.y, left = this.besideNumbers(f, how.as, never && this.great(f) ? at.x - wide / 2 : Math.max(at.x - wide / 2, least, /* on a phone those words began under the ship's number */ this.phone && far && is?.n !== undefined ? ((q) => (Math.abs(q.y + q.h / 2 - y) < q.h / 2 + 0.5 * px ? q.x + q.w + 5 * z : -Infinity))(this.numberBox(f, how.as)) : -Infinity), y, wide, px), boxes = this.puts(t, f, all, { x: left, y }, "left", px);
    // Where the number stands lower than the top of the ring, that is to the right of its line.
    if (apart.length > 0) { const p = this.p(f.id), r = this.radius(f.id), up = p.y - at.y, line = Math.abs(up) < r ? p.x + Math.sqrt(r * r - up * up) : -Infinity; this.puts(t, f, apart, { x: Math.max(all.length === 0 ? left : left + wide + 0.9 * px, line + 0.6 * px), y: at.y }, "left", px); }
    // Pulled along itself it says nothing of it. Kept all the same, as a place that was none, that stopped the board for good: a caught ship was taken up that is free next turn (2026-12-24).
    const said = how.loosens === null ? undefined : boxes[all.indexOf(how.loosens)]; if (said !== undefined) this.signs.set(`${f.id} next`, said);
  }
  /** On the pane of the Glasshouse that is hit next: what it still takes this turn, and in our green when what is done now breaks it (asked for so, 2026-12-24). */
  private onPane(t: CanvasRenderingContext2D, f: Foe, left: number): void {
    const n = paneLeft(f.hull), i = panes(f.hull).findIndex((x) => x > 0), pane = this.hulls?.panes?.(f.id)[i]; if (this.busy || pane === undefined) return;
    /* beside the hands and arms that lie on it: a 12 and the 3 of a hand read as 123 (asked for so, 2026-12-24) */ const at = handsOn(this.view as Fight, f.id).some((a) => Math.abs(this.p(a.id).x - pane.x) < pane.wide) ? { ...pane, x: pane.x - 0.62 * pane.wide } : pane;
    const { rules } = this.o, v = this.view as Fight, /* as high as the pane has room for */ px = Math.max(this.phone ? 13 : 16, Math.min(1.7 * at.r, 30 * this.z)), /* its row went this turn, and no more of it does */ waits = rules.pieces(v, f)?.left === 0, glass = rules.glass(v, f); if (waits && this.phone) return; /* there what it strikes with stands in one line over it */
    this.puts(t, f, [waits ? { n, dots: 1, color: TO_COME, says: `No more of it breaks this turn. Hit it for ${n} next turn, and this plate does.` } : { n, says: `Hit it for ${n}${n < PANE ? " more" : ""} this turn, and this plate breaks.`, ...(left <= f.hull - n ? { color: C.good } : {}) }], at, "center", px);
    if (glass !== null && !waits) this.puts(t, f, [{ ...glass, color: "#ffc9bd" }], { x: at.x, y: at.y + 1.35 * px }, "center", px);
  }
  /** Where the name of a great ship stood last, beside its ring. */
  private readonly titled = new Map<string, Plate>(); /** The ships beside whose hull stands what it comes to. */ private readonly falling = new Set<string>();
  /** Whether what is so wide and begins there lies on the number of a ship further right. */
  private meetsNext(f: Foe, end: Fight | null, x: number, y: number, wide: number): boolean { const { turn, foes } = this.view as Fight; if (this.tight.get(f.id) === turn) return true; const meets = foes.some((q) => { if (q.id === f.id || this.felled.has(q.id) || this.p(q.id).x <= this.p(f.id).x) return false; const b = this.numberBox(q, end); return x + wide > b.x - 8 * this.z && Math.abs(y - (b.y + b.h / 2)) < b.h; }); if (meets) this.tight.set(f.id, turn); return meets; }
  /** Those whose row was too wide, and in which turn: it stays the smaller one until that ends, for the ships rock. */ private readonly tight = new Map<string, number>();
  /** The room that a ship's number takes, with what this turn leaves of it. */
  private numberBox(f: Foe, end: Fight | null): Stands {
    const { x, y } = this.mark(f), k = this.small(f) * this.z, { is, beyond } = this.stake(f), left = end === null ? is : Math.max(0, (foeOf(end, f.id)?.hull ?? 0) - beyond);
    const half = Math.max(24 * k, is > 99 ? this.after(f) : 0), its = this.onBlock(f) === null ? null : this.o.rules.pieces(this.view as Fight, f);
    return { x: x - half, y: y - 20 * k, w: half + (its !== null ? /* there the marks of its pieces stand beside it, and what the turn leaves of it under it */ 0.62 * this.after(f) + (6 + 10.5 * its.many) * k : left === is ? half : this.after(f) + 54 * k), h: 40 * k };
  }
  /** Where the number of each ship stands on the page, with what this turn leaves of it. */
  hullNumbers(): readonly Stands[] { const v = this.view, end = this.outlook?.end?.state ?? null; return v === null ? [] : v.foes.filter((f) => !this.felled.has(f.id) && !this.drags(f.id)).map((f) => this.numberBox(f, end)); }
  /** Where the signs on the top of a ring begin: at `x`, or beside the number of another ship that stands there, for two ships that Appeal lets out can stand so close (asked for so, 2026-12-25). */
  private besideNumbers(f: Foe, end: Fight, x: number, y: number, wide: number, px: number): number {
    const v = this.view as Fight, gap = 1.1 * px, there = v.foes.filter((q) => !this.felled.has(q.id) && !this.drags(q.id)).map((q) => ({ own: q === f, ...this.numberBox(q, end) })).filter((q) => Math.abs(q.y + q.h / 2 - y) < q.h / 2 + 0.5 * px);
    const hits = (at: number, own: boolean): boolean => there.some((q) => (own || !q.own) && at < q.x + q.w && at + wide > q.x);
    if (!hits(x, false)) return x;
    const free = there.flatMap((q) => [q.x - gap - wide, q.x + q.w + gap]).filter((at) => at > gap && at + wide < this.w - gap && !hits(at, true));
    return free.length === 0 ? x : free.reduce((a, b) => (Math.abs(b - x) < Math.abs(a - x) ? b : a));
  }
  /** The ring of a ship is open where words stand: as it shut it ran through the name of the ship and through its signs (asked for so, 2026-12-23). */
  private openRing(t: CanvasRenderingContext2D, f: Foe, end: Fight | null): void {
    const off = 5 * this.z, name = this.titled.get(f.id), hull = this.numberBox(f, end);
    /* between two signs side by side, or its hull and a sign, no crumb of it is left */ const own = [hull, ...this.iconsWere.filter((i) => i.id === f.id), /* nor beside the number of another ship that stands on this ring (asked for so, 2026-12-25) */ ...(this.view?.foes ?? []).filter((q) => q !== f && !this.felled.has(q.id) && !this.drags(q.id)).map((q) => this.numberBox(q, end))].map((i, _n, all) => ({ ...i, w: Math.max(i.w, ...all.filter((q) => Math.abs(q.y + q.h / 2 - i.y - i.h / 2) < i.h / 2 && q.x > i.x && q.x - i.x - i.w < 40 * this.z).map((q) => q.x - i.x)) }));
    for (const q of [...this.signs.values(), ...own, ...(name === undefined ? [] : [name])]) { t.beginPath(); t.rect(0, 0, this.w, this.h); t.rect(q.x - off, q.y - off, q.w + 2 * off, q.h + 2 * off); t.clip("evenodd"); }
  }
  /** Its picture has not come yet: no ring, number or name stands round nothing. One that keeps us waiting is drawn plainly. */
  private bare(f: Foe): boolean { return this.hulls?.there?.(f.kind) === false && !DRAWN.has(f.kind) && this.now - (this.began ??= this.now) < 4; }
  private began: number | null = null;
  /**
   * Whatever is pointed at, or has something dragged over it, is seen through the arms that lie on it: there they have a third of
   * their strength (asked for so by the lead, 2026-12-22).
   */
  private seeThrough(v: Fight): void {
    const canvas = this.host.querySelector<HTMLElement>(".hff-arms"), at = this.onto, pointed = at === null ? undefined : (foeOf(v, at) ?? thingOf(v, at));
    // So is a ship that they hold before a rib: nothing else is left to see of it.
    const all = [...(pointed === undefined ? [] : [pointed.id]), ...v.foes.flatMap((f) => (moved(f) && f.id !== at && handsOn(v, f.id).length > 0 ? [f.id] : []))];
    const to = all.map((id) => { const p = this.p(id), r = this.radius(id) + 6 * this.z; return `radial-gradient(circle ${Math.round(r * 1.25)}px at ${Math.round(p.x)}px ${Math.round(p.y)}px, rgba(0,0,0,.33) 78%, #000 100%)`; }).join();
    if (canvas === null || to === this.through) return;
    this.through = to; canvas.style.maskImage = to; canvas.style.maskComposite = "intersect";
  }
  private through = "";
  /** What the pointer is over, or what is dragged over it would go to. */
  private pointed(): string | null { return this.busy ? null : this.grab === null ? this.hot : (this.over()?.to ?? this.beneath()); }
  /** The part of the chain that this hand has, from the middle of it, and half its height; null where it has none of its own. */
  private linkOf(v: Fight, a: Hand): (Spot & { readonly r: number }) | null {
    const { chained } = this; if (chained === null || a.on !== chained.id) return null;
    const all = this.abreast(v, a.on), { chain, one } = chained.at, at = apart(all.indexOf(a), all.length, chained.hook, chain, this.palm(a.id)); return at === null ? null : { ...at, r: 0.34 * one };
  }
  /** Where the rope of a boss ends: in her. As the boss comes it reaches down to her, and before that there is none of it in the sky (asked for so, 2026-12-23). */
  private hook(id: string): Spot { const p = this.p(id), f = foeOf(this.view as Fight, id); if (f?.kind === "chain") { const to = this.bite(f), k = this.entry?.casts(this.now) ?? 1; return { x: this.w + (to.x - this.w) * k, y: -0.3 * this.h + (to.y + 0.3 * this.h) * k }; } const to = hooked({ z: this.z, rib: (n) => this.rib(n) }), k = 1 - Math.max(0, this.entry?.off(id, true, this.now) ?? 0); return { x: p.x + (to.x - p.x) * k, y: p.y + (to.y - p.y) * k }; }
  /** How long a length of the Capstan's chain is, whether our hands hold it, and whether one more goes in as this turn ends. */
  private runs_(v: Fight, f: Foe): { readonly one?: number; readonly held?: boolean; readonly goes?: boolean } { const pair = f.kind === "chain" ? pairOf(v) : null; if (pair === null) return {}; const comes = this.entry?.hauled(this.now) ?? null, held = comes === null ? this.o.rules.caught(v, f) : /* it goes tight with the first pull */ comes < OUTSIDE; return { one: this.links(pair).one, held, goes: comes === null && !held }; }
  /** The painted ships and the pieces of them. */
  private ships(v: Fight, foes: readonly Foe[], lands: ReadonlyMap<string, Spot>, about: ReadonlySet<string> | null): void {
    if (this.hulls === null) return;
    const { rules, calm } = this.o, z = this.z, list: Hull[] = [], felt = this.felt(v);
    const common = (id: string) => { const p = this.p(id), q = this.pos.get(id); return { at: { x: p.x, y: p.y }, lean: this.leans(id), shake: calm ? 0 : (q?.shake ?? 0), lit: (this.onto === id && !this.beyond(v, id)) || this.grab?.id === id ? 1 : 0, hands: handsOn(v, id).map((a) => { const g = this.grip(v, a); return g === null ? this.p(a.id) : { x: p.x + g.at.x, y: p.y + g.at.y }; }) }; };
    /* the last of a gang that is brave in numbers shakes (asked for so, 2026-12-23) */ const alone = foes.length === 1 && foes[0]!.kind === "muster" && (v.comes ?? []).length === 0 && !calm;
    for (const f of foes) {
      if (f.kind === HANGS || this.inGates(v, f)) continue;
      const c = common(f.id), r = this.radius(f.id), pull = rules.pull(v, f), i = f.acts.findIndex((a) => typeof a.rib === "number" && a.n !== undefined && (a.in ?? 0) <= 0), caught = rules.caught(felt, f), pressed = this.clasps.pull(f.id, this.now), far = this.fleet?.has(f.id) === true ? this.fleet.seen(f.id, c.at, this.now, this.air) : null, comes = far ?? this.landed(f.id);
      list.push({ ...c, ...(ROPES[f.kind] !== undefined && (f.kind !== "chain" || pairOf(v) !== null) ? { rope: { from: v.foes.find((q) => q.kind === ROPES[f.kind])?.id ?? null, to: this.hook(f.id), left: f.hull, of: f.max, ...this.runs_(v, f) } } : {}), ...shows(f, v), ...(f.memo?.["blood"] === undefined ? {} : { white: true as const }), blow: this.strikes.doing(f.id, this.now), ...(this.weights.some((q) => q.by === "order" && q.id === f.id) ? { orders: this.weights.filter((q) => q.by === "order" && q.id === f.id).map((q) => ({ t: this.now - q.at, ...(q.piece === undefined ? {} : { piece: q.piece }) })) } : {}), takes: this.hauls.doing(f.id, this.now, (id) => this.p(id), this.astray, z), has: (f.has?.length ?? 0) > 0 || v.arms.some((a) => clings(a) === f.id), load: this.carries(f), knocks: this.quills.of(f.id, this.now), ...(this.entry?.id === f.id ? { far: Math.max(0, this.entry.off(f.id, true, this.now) ?? 0), rears: this.entry.rears(this.now) } : {}), gapes: Math.max(this.gapes(f), /* it works its rake against the hands that have it */ 0.3 * Math.max(0, this.tugs(f) - 0.35)), ...(this.great(f) && f.rib !== null && moved(f) ? { spans: this.w * 0.53 } : {}), ...(this.rowed(f) ? { rowed: true } : {}), id: f.id, kind: f.kind, wreck: false, r: r * (comes?.size ?? 1) * this.shorter(f) * this.gulps.size(f.id, this.now), ...(this.formed.has(f.id) ? { late: { dark: 0, as: f.id, plate: this.plate } } : comes === null ? {} : { late: { dark: this.landing.get(f.id)?.lit === true ? 0 : comes.dark, as: this.landing.get(f.id)?.as ?? f.id } }), ...(far === null ? {} : { lean: far.lean }), squeezed: pressed, shake: Math.max(c.shake, 0.6 * pressed, comes?.flash ?? 0, alone ? 0.16 : 0), number: this.mark(f), free: this.free(f, foes), hurt: Math.min(1, 1 - Math.max(0, f.hull) / Math.max(1, f.max) + 0.3 * this.clasps.dents(f.id, this.now)), gripped: caught ? 1 : pull === null ? 0 : Math.min(0.95, rules.gripOn(felt, f.id) / pull + 0.3 * Math.max(0, pressed)), aims: caught || i < 0 ? null : (lands.get(`x${f.id}.${i}`) ?? this.rib(this.aim(f, f.acts[i]!) as number)), alpha: (about !== null && !about.has(f.id) ? 0.45 : 1) * (rules.pieces(v, f)?.left === 0 && (caught || i < 0) ? /* this turn takes nothing more of it; but one that still strikes is not pale: a missile was thrown at a Strongarm that looked broken, and its 32 came (2026-12-26) */ 0.5 : 1) * this.seenAs(f) * this.gulps.seen(f.id, this.now) });
    }
    for (const f of lateFoes(v)) { const c = common(f.id); list.push({ ...c, id: f.id, kind: f.kind, wreck: false, r: this.radius(f.id), number: { x: -1e4, y: 0 }, hurt: 0, gripped: 0, hands: [], aims: null, lit: 0, late: { dark: /* those that stay behind lose their light as it opens */ isBehind(f.slot) ? 1 - this.plate : 1, as: f.id, ...(isBehind(f.slot) ? { plate: this.plate } : {}) }, ...(this.trial ? {} : { ghost: true }), alpha: 0.92 * (about !== null && !about.has(f.id) ? 0.5 : 1) * this.seenAs(f) }); }
    /* one that stands in a cubicle is drawn there (asked for so, 2026-12-23) */ for (const q of v.things) if (q.kind === "wreck" && this.nested.get(q.id)?.way !== 1 && !(this.trial && q.id !== this.gripped && this.isStowed(q.id) && this.sinking(q.id) === null)) {
      const c = common(q.id), held = c.hands.length > 0, fades = !held && q.left !== null && q.land == null ? [0.55, 0.75, 0.95][Math.min(2, q.left)]! : 1;
      list.push({ ...c, id: q.id, kind: q.of ?? "picket", wreck: true, ...(Number(q.memo?.["sawn"] ?? 0) > 0 ? { sawn: { side: q.memo!["sawn"] === 2 ? 2 : 1, off: this.cutOff.get(q.id) ?? null } as const } : {}), r: this.sized(q.id) * (1 - 0.5 * this.homing(q.id)) * (1 - 0.4 * this.setting(q.id)) * (1 - 0.5 * (this.sinking(q.id) ?? 0)), number: c.at, hurt: 1, gripped: held ? 0.6 : 0, aims: null, alpha: this.plainly(q.id) * (1 - this.homing(q.id) ** 4) * fades * (about !== null && !about.has(q.id) ? 0.5 : 1), ...(this.nested.has(q.id) ? { nests: this.nested.get(q.id)! } : {}), ...this.goesInto(q.id) });
    }
    // The one pointed at comes on top, and over it whoever strikes. Under all of them the outlines of those that will.
    const top = (h: Hull): number => (h.id === this.onto ? 1 : 0) + 2 * (this.astray.get(h.id)?.how ?? 0), ghosts = this.ghosts.flatMap(({ id, at, lean, seen }, i) => { const h = list.find((q) => q.id === id); return h === undefined ? [] : [{ ...h, id: `${id}~${i}`, at, lean, hands: [], aims: null, shake: 0, lit: 0, gripped: 0, number: { x: -1e4, y: 0 }, alpha: seen, ghost: true }]; });
    this.hulls.draw([...ghosts, ...list.sort((a, b) => top(a) - top(b))], this.now, calm);
  }
  /** A missile points where it goes: into her, while nobody has it; in a hand of hers, at them. */
  private points(q: Thing): number { const p = this.p(q.id), to = typeof q.land === "number" && this.view !== null && handsOn(this.view, q.id).length === 0 ? this.rib(q.land) : { x: p.x + 40, y: p.y - 100 }; return Math.atan2(to.y - p.y, to.x - p.x); }
  /** A piece of the floor of the Glasshouse, in the air or in a hand (asked for so, 2026-12-24). */
  /** It breaks where it is now, and what grew in it drifts on that way; false: this is no planter. */
  pots(id: string, way: Spot = { x: 0.35, y: -1 }): boolean {
    const q = this.view === null ? undefined : thingOf(this.view, id); if (!this.isPlanter(q)) return false; if (this.o.calm) return true;
    const p = this.p(id), z = this.z, seed = this.now * 7 + p.x; this.add({ k: "pot", x: p.x, y: p.y, turn: this.slants(q), long: 1.15 * 96 * z, way: { x: 60 * z * way.x, y: 60 * z * way.y }, from: this.now, life: 1.9 });
    this.add({ k: "bits", x: p.x, y: p.y, n: 22, color: "#8a5f4a", from: this.now, life: 0.8, seed }); this.add({ k: "bits", x: p.x, y: p.y, n: 12, color: "#e9dcc6", from: this.now, life: 0.6, seed: seed + 3 }); return true;
  }
  /** How such a one is turned, its nose or its foot down at 0. */
  private slants(q: Thing): number { return (this.volleys.get(q.id)?.lies ?? this.points(q)) - Math.PI / 2; }
  private isPlanter(q?: Thing): q is Thing { return this.trial && q?.kind === "shell" && (q.memo?.["from"] ?? foeOf(this.view as Fight, q.by)?.kind) === "glasshouse"; }
  /** A missile, its middle here and its nose down: in the new look one of those the Lurker has in its tube (asked for so, 2026-12-23). */
  private shell(g: CanvasRenderingContext2D, long: number, burns: boolean, q?: Thing): void { if (this.isPlanter(q) && planter(g, 1.15 * long)) return; if (!this.trial || !flying(g, 1.08 * long, burns ? 0.8 : 0, this.o.calm ? 0 : this.now)) missile(g, long, burns, this.o.calm ? 0 : this.now, this.iron()); }
  /** Those that have just left the tube of their ship: from where and which way, since when, and how each lies now. */
  private readonly volleys = new Map<string, { readonly from: Spot; readonly way: Spot; readonly t: number; lies: number }>();
  /** One missile leaves its tube: out along it first, then it turns and hangs before the bay it is meant for; and the ship kicks back a little (asked for so, 2026-12-23). False: that is not to be seen here. */
  sendsOut(id: string, by: string): boolean {
    const gun = this.trial && !this.o.calm ? (this.hulls?.gun(by) ?? null) : null, p = this.p(by), q = this.pos.get(by); if (gun === null) return false;
    const x = gun.x - p.x, y = gun.y - p.y, far = Math.hypot(x, y) || 1, way = { x: x / far, y: y / far }, z = this.z, from = { x: gun.x - 52 * z * way.x, y: gun.y - 52 * z * way.y };
    this.volleys.set(id, { from, way, t: this.now, lies: Math.atan2(way.y, way.x) }); this.pos.set(id, { ...from, vx: 0, vy: 0, shake: 0, seen: this.now }); if (q !== undefined) { q.vx -= 210 * z * way.x; q.vy -= 210 * z * way.y; }
    this.add({ k: "bits", x: gun.x, y: gun.y, n: 6, color: "#ffcf9e", from: this.now, life: 0.4, seed: this.now * 7 + gun.x }); return true;
  }
  /** Where such a one is on its way to its place; null: it is there. */
  private volley(id: string, to: Spot): Spot | null {
    const it = this.volleys.get(id); if (it === undefined) return null; const t = (this.now - it.t) / 0.8, q = this.view === null ? undefined : thingOf(this.view, id); if (t >= 1 || t < 0 || q === undefined || this.drags(id)) { this.volleys.delete(id); return null; }
    const z = this.z, u = 1 - (1 - t) ** 2.2, { from, way } = it, m = { x: from.x + 300 * z * way.x, y: from.y + 300 * z * way.y }, at = { x: (1 - u) ** 2 * from.x + 2 * u * (1 - u) * m.x + u * u * to.x, y: (1 - u) ** 2 * from.y + 2 * u * (1 - u) * m.y + u * u * to.y };
    const goes = Math.atan2((1 - u) * (m.y - from.y) + u * (to.y - m.y), (1 - u) * (m.x - from.x) + u * (to.x - m.x)), k = Math.max(0, Math.min(1, (t - 0.35) / 0.65)), turns = this.points(q) - goes; it.lies = goes + Math.atan2(Math.sin(turns), Math.cos(turns)) * k * k * (3 - 2 * k); return at;
  }
  /** Missiles that go down into her now: from where, once they have set out, and where and when they are there. */
  private readonly dives_ = new Map<string, { from: Spot | null; readonly to: Spot; readonly at: number; readonly takes: number }>();
  /** Of the playing turn: a missile is there in `lead` seconds, and until its last `takes` it hangs where it is; then it goes faster and faster (asked for so, 2026-12-23). */
  dives(id: string, to: Spot, lead: number, takes: number): void { if (!this.o.calm && this.pos.has(id)) this.dives_.set(id, { from: null, to, at: this.now + lead, takes: Math.min(takes, lead) }); }
  /** Whether it has gone down, and bursts there. */
  dived(id: string): boolean { return this.dives_.delete(id); }
  /** Where one is that goes down; null: none does, or not yet. */
  private dive(id: string): Spot | null {
    const it = this.dives_.get(id), q = this.pos.get(id); if (it === undefined || q === undefined) return null; if (this.view === null || thingOf(this.view, id) === undefined) { this.dives_.delete(id); return null; }
    const t = Math.min(1, 1 - (it.at - this.now) / it.takes); if (t <= 0) return null; const { x, y } = (it.from ??= { x: q.x, y: q.y }), u = t * t; return { x: x + (it.to.x - x) * u, y: y + (it.to.y - y) * u };
  }
  /** Of the playing turn: a ship comes in and strikes there in `lead` seconds. `stops`: her shield holds it. `self`: it is the missile itself. Whether that is seen. */
  blow(id: string, to: Spot, lead: number, how: "strikes" | "stops" | "self" = "strikes", rests = Infinity): boolean {
    const f = this.view === null ? undefined : foeOf(this.view, id); if (f === undefined) return false; /* a wall has nothing to strike with but itself */ if (f.kind === HANGS) return true;
    const from = this.p(id), at = how === "stops" ? (this.aura.skin(from, to)?.at ?? to) : to; this.strikes.add(this.strikesAt(f, at, how === "self"), this.now, lead, this.o.calm, rests / 1000); if (this.gapes(f) > 0 && tornLoose(f, this.view as Fight) === "rams") this.rammed.set(id, (this.view as Fight).turn); if (this.o.calm) return true; if (this.hulls?.way?.(f.kind)?.heavy === true) this.weights.push({ id, at: this.now + lead, by: "own", heft: 1, felt: false });
    this.aura.struck(how === "stops" ? "stops" : "rubs", from, to, peopleOf(f.kind), how === "stops" ? 1 : 0.6, this.now + lead * (how === "stops" ? 1 : 0.85)); return true;
  }
  /** The pieces of the Court on their way down: whose, when each lands, how heavy it is, and whether what stands near has felt it. Those that come down in a moment of the play are in `orders` as well, all of a ship or one `piece`; `own`: with its own blow, which is heard anyway (asked for so, 2026-12-24). */
  private weights: { readonly id: string; readonly at: number; readonly by: "own" | "order" | "state"; readonly piece?: number; readonly heft: number; felt: boolean }[] = [];
  private heft(id: string, piece?: number): number | undefined { const f = this.view === null ? undefined : foeOf(this.view, id); return f === undefined ? undefined : this.hulls?.heft?.(f.kind, piece); }
  /** Whether what it does to a hand is seen on the ship itself, in a piece that comes down. */
  caps(id: string): boolean { return this.heft(id) !== undefined; }
  /** Of the playing turn: in `lead` seconds all its pieces are down, because another one strikes for which it gave the order, or one of them, because it does what that is for. */
  orders(id: string, lead: number, piece?: number): void { const heft = this.heft(id, piece); if (!this.o.calm && heft !== undefined) this.arrivesIn(id, lead, "order", heft, piece); }
  /** Such a piece is at its place in `secs`: one that slides is heard on its way there (asked for so, 2026-12-24). */
  private arrivesIn(id: string, secs: number, by: "order" | "state", heft: number, piece?: number): void { this.weights.push({ id, at: this.now + secs, by, ...(piece === undefined ? {} : { piece }), heft, felt: false }); if (this.waysOf(id, piece).slides !== undefined) this.voice({ t: "slides", id, n: heft, in: 1000 * this.lasts(secs) }); }
  private waysOf(id: string, piece?: number): { readonly slides?: number; readonly rises?: number } { return this.hulls?.ways?.((this.view === null ? undefined : foeOf(this.view, id))?.kind ?? "", piece) ?? {}; }
  /** So many points a second everything else is pushed down that hangs right beside a weight that lands; less further off, and least where hands have it. */
  private lands_(): void {
    for (const { id, piece, in: secs = 0 } of this.hulls?.landed?.() ?? []) this.arrivesIn(id, secs, "state", this.heft(id, piece) ?? 1, piece);
    if (this.weights.length === 0) return; this.weights = this.weights.filter((q) => this.now - q.at < 4);
    for (const q of this.weights) if (!q.felt && this.now >= q.at) {
      q.felt = true; const from = this.pos.get(q.id); if (from === undefined || this.view === null) continue; const { slides, rises } = this.waysOf(q.id, q.piece); if (q.by !== "own" && slides === undefined) this.voice({ t: "seals", id: q.id, n: q.heft, ...(rises === undefined ? {} : { up: Math.round((1000 * this.lasts(rises)) / this.rate) }) }); this.jolt(0.55 * q.heft ** 2);
      for (const f of this.view.foes) { const p = f.id === q.id ? undefined : this.pos.get(f.id); if (p !== undefined) p.vy += 420 * q.heft ** 2 * this.z * Math.exp(-Math.hypot(p.x - from.x, p.y - from.y) / (420 * this.z)); }
    }
  }
  /** The same for a hand of hers. */
  cuts(id: string, hand: string, lead: number): boolean { const f = this.view === null ? undefined : foeOf(this.view, id); if (f === undefined) return false; this.strikes.add(this.cutsAt(f, hand), this.now, lead, this.o.calm); return true; }
  /** Whether what it strikes with goes off where it lands. */
  bursts(id: string): boolean { const f = this.view === null ? undefined : foeOf(this.view, id); return f !== undefined && BLOWS[this.weapon(f)].by === "flies"; }
  /** What stood in its way gives, and the same blow goes on into her. */
  goesOn(id: string, to: Spot, lead: number, rests = Infinity, sweeps = false): void { this.strikes.goesOn(id, to, this.now, lead, rests / 1000, sweeps); }
  /** How a container of hers is painted, and what tells this look from another. */
  /** On trial a container that held a blow is a picture of its own. */
  private crushed(id: string): ((g: CanvasRenderingContext2D) => void) | null { return this.o.her.rests === true && /* only a long one is painted so */ this.deep(id) < 0.6 * this.crate(id) ? crushed(this.paint(id), this.crate(id)) : null; }
  private boxed(id: string, wide = this.crate(id), high = this.deep(id)): { readonly key: string; readonly paint: (g: CanvasRenderingContext2D) => void } { const paint = this.paint(id); return { key: `${paint} ${boxSeen(paint)}`, paint: (g) => box(g, paint, wide, this.trial ? high : undefined) }; }
  /** What she holds before a rib has stopped a blow of `n`, and `left` of it is there: it is driven back towards her with every hand on it, comes up again, and shows for good where it was struck (asked for so, 2026-12-23). */
  checks(id: string, by: string, rib: number, n: number, left: number): void {
    const v = this.view as Fight, p = this.p(id), to = this.rib(rib), long = Math.hypot(to.x - p.x, to.y - p.y) || 1, hard = n / Math.max(1, n + left);
    if (thingOf(v, id)?.kind === "crate") {
      const at = this.pos.has(by) ? 0.13 * Math.sign(this.p(by).x - p.x) : 0; this.bends.dent(id, at, hard, this.now);
      this.strikes.goesOn(by, { x: p.x + at * this.crate(id), y: p.y + (this.bends.deep(id, at) - 0.5) * this.deep(id) }, this.now, 0.06);
    }
    if (this.o.calm) return;
    const how = (900 + 70 * Math.min(14, n)) * this.z, back = (key: string, k: number): void => { const q = this.pos.get(key); if (q !== undefined) { q.vx += ((to.x - p.x) / long) * how * k; q.vy += ((to.y - p.y) / long) * how * k; } };
    back(id, 1); for (const a of handsOn(v, id)) back(a.id, 1.35);
  }
  /** It was not enough: it comes apart in the moment it is struck, the hands on it are thrown open, and the blow goes on. */
  shatters(id: string, rib: number): void {
    const v = this.view as Fight, q = thingOf(v, id), p = this.p(id), to = this.rib(rib), z = this.z, long = Math.hypot(to.x - p.x, to.y - p.y) || 1; if (q === undefined || this.o.calm) return;
    const way = { x: (to.x - p.x) / long, y: (to.y - p.y) / long }, halves = this.trial && q.kind === "crate" ? torn(this.paint(id)) : null;
    if (halves !== null) this.bends.tears(id, p, this.crate(id), this.deep(id), halves, way, this.now);
    else if (q.kind === "crate") this.bends.burst(id, p, this.crate(id), this.deep(id), this.boxed(id).paint, way, this.now);
    else if (q.kind === "plate") this.bends.burst(id, p, 105 * z, 90 * z, (g) => plate(g, 50 * z), way, this.now);
    else if (q.kind === "wreck") this.hulls?.breaks(id, null);
    for (const a of handsOn(v, id)) { const h = this.pos.get(a.id), at = this.p(a.id), far = Math.hypot(at.x - p.x, at.y - p.y) || 1; this.opens(a.id); if (h !== undefined) { h.vx += ((at.x - p.x) / far) * 620 * z; h.vy += ((at.y - p.y) / far) * 620 * z; } }
  }
  /** What it was struck with, for whoever is spared the movement. */
  marks(id: string, at: Spot, color: string): void { const f = this.view === null ? undefined : foeOf(this.view, id); this.add({ k: "mark", x: at.x, y: at.y, weapon: f === undefined ? "missile" : this.weapon(f), color, from: this.now, life: 0.7 }); }
  /** What is thrown at a ship, or struck into it by another, goes slowly through its shield too. */
  enters(id: string, from: Spot, by: string | null, after: number): void { const f = by === null || this.view === null ? undefined : foeOf(this.view, by); if (!this.o.calm) this.hulls?.struck?.(id, from, "closes", f === undefined ? "ours" : peopleOf(f.kind), 1, after); }
  /** The two shields rub, hers and that of a ship beside her, and burn along her flank. */
  rubs(id: string): void {
    const f = this.view === null ? undefined : foeOf(this.view, id), p = this.p(id), x = Math.max(this.rib(4).x, Math.min(this.rib(0).x, p.x)), to = { x, y: this.rib(2).y }; if (f === undefined || this.o.calm || this.hulls?.struck?.(id, to, "rubs", "ours", 0.75, 0) !== true) return;
    this.aura.struck("rubs", { x, y: p.y }, to, peopleOf(f.kind), 1, this.now);
  }
  /** It goes off. */
  goesOff(id: string): void { const { x, y } = this.p(id), from = this.now, z = this.z; if (!this.o.calm && this.hulls?.goesOff?.(id) === true) return; this.add({ k: "bits", x, y, n: 40, color: "#ffb27a", from, life: 0.75, seed: from * 7 + x }); this.add({ k: "ring", x, y, r: 220 * z, color: "#ffb27a", from, life: 0.5 }); }
  /** Its shield goes out in `after` seconds: that comes before the ship itself. */
  falls(id: string, after: number): void { if (!this.o.calm) this.hulls?.falls?.(id, after); }
  /** It breaks, and tears in so many ms on the clock on the wall, undefined at once: for a moment everything stands still, and the hands that were on it are thrown open. What is left of it is at first as large as it was. `last`: no other is left. */
  breaks(id: string, into: string | null, last: Leaves | null = null, /** The hand that has what is left of it. */ by: string | null = null): number | undefined {
    const slab = foeOf(this.view as Fight, id); if (last !== null) { this.finale = this.now; /* her doors rise and the city shines as the last of Sentence goes, or of Absolute, and not over the stone (asked for so, 2026-12-24) */ const stays = slab?.kind === HANGS || slab?.kind === HAS_GATES; this.won = !stays; this.stoneTill = stays && !this.o.calm ? this.now + (this.o.longer?.(this.view as Fight)(id, "ends") ?? 0) / 1000 : 0; }
    if (!this.o.calm && (slab?.kind === HANGS || slab?.kind === HAS_GATES || slab?.kind === HAS_WALL)) this.down_ = this.now + (this.o.longer?.(this.view as Fight)(id, "ends") ?? 0) / 1000;
    if (slab?.kind === HAS_GATES || slab?.kind === HAS_WALL) this.ruin = { foot: this.wallsFoot(this.view as Fight) ?? 0, till: this.now + (this.o.longer?.(this.view as Fight)(id, "ends") ?? 0) / 1000 };
    if (last === "boss" && !this.o.calm) this.past.breaks(this.p(id), this.now);
    if (slab?.kind === HANGS) { const v = this.view as Fight, free = v.things.filter((q) => q.of === HANGS && !v.arms.some((a) => a.on === q.id)); this.slabs.breaks(slab, this.p(id), this.sky, this.now, [...(this.stake(slab).is > 0 ? [{ text: `${this.stake(slab).is}`, at: this.mark(slab), px: 43 * this.small(slab) * this.z }] : []), ...this.fx.flatMap((e) => (e.k === "say" && e.lost?.id === id && e.of !== undefined ? [{ text: e.text, at: { x: this.p(id).x + e.of.x + e.of.way.x * ease(this.aged(e)), y: this.p(id).y + e.of.y + e.of.way.y * ease(this.aged(e)) }, px: (e.px ?? 38) * this.z }] : []))], free.map((q) => ({ ...this.p(q.id), r: this.radius(q.id), lean: this.leans(q.id) }))); this.down_ = Math.max(this.down_, this.now + this.slabs.lasts); v.things = v.things.filter((q) => !free.includes(q)); this.fx = this.fx.filter((e) => e.k !== "say" || e.lost?.id !== id); }
    if (this.trial && !this.o.calm && this.hulls?.great?.(this.kindOf(id) ?? "") === true) this.ended = this.now;
    { const f = this.view === null ? undefined : foeOf(this.view, id); if (Number(f?.memo?.["blood"] ?? 0) > 0) this.owed = { ...this.p(id), at: this.now }; }
    /* a wall breaks as a wall does (niches.ts, blocks.ts, gates.ts) */ const set = slab !== undefined && this.inGates(this.view as Fight, slab), stone = set || slab?.kind === HANGS || slab?.kind === HAS_WALL; if (set && !this.o.calm) this.gates?.breaks(slab, this.now); const gives = stone ? undefined : this.hulls?.breaks(id, into); if (into !== null) this.pieces.set(into, { r: this.radius(id), from: this.now }); this.fruits.loosens(this.z, this.now, this.o.calm, (x) => herBack.at(x)); if (this.o.calm) return undefined;
    this.halt(HALT); const p = this.p(id); if (this.trial && !stone) this.add({ k: "chips", of: this.kindOf(id), line: this.spar(id), x: p.x, y: p.y, way: { x: 0, y: -1 }, n: 18, size: 12, color: PLATE, from: this.now, life: 1.5, seed: this.now * 11 + p.x });
    if (set) this.add({ k: "bits", x: p.x, y: p.y, n: 26, color: "#c9c3b4", from: this.now, life: 1.1, seed: this.now * 7 + p.x });
    /* with the wall go its shutters, and the hands on them */ const all = (this.view as Fight).arms.filter((a) => a.on === id || (slab?.kind === HAS_GATES && foeOf(this.view as Fight, a.on)?.kind === GATE));
    const gone = gives?.tears ?? 0, wall = gone === 0 ? undefined : Math.round((1000 * this.lasts(gone)) / this.rate);
    if (into !== null) { const n = this.takesIn(this.view as Fight, [[into, p.x]]).get(into); if (n === undefined) this.racked.delete(into); else this.racked.set(into, n); }
    /* on trial it hangs bent in all of them until it tears, and then in the one that has it (asked for so, 2026-12-24) */ if (this.trial) { const has = by === null ? null : this.p(by), /* a wall cracks, and the piece comes out of it where her hand is; the rest falls after it (asked for so, 2026-12-24) */ quarried = stone && has !== null && into !== null, { tears, hauls, off, comes } = gives ?? { tears: quarried ? TEARS.held : 0, hauls: quarried ? QUARRIED : HAULS, off: quarried ? { x: has.x - p.x, y: has.y - p.y } : { x: 0, y: 0 } }, /* each in its hollow, wherever its last blow had thrown it */ at = (hand: string): Spot => (comes === undefined ? undefined : this.home.get(hand)) ?? this.p(hand); if (quarried) this.quarried.set(into, this.now + tears); if (quarried) this.add({ k: "bits", x: has.x, y: has.y, n: 22, color: "#c9c3b4", from: this.now + tears, life: 0.9, seed: this.now * 13 + has.x }); this.bringing.breaks(into ?? id, { x: p.x + off.x, y: p.y + off.y }, this.now, { tears, hauls, ...(comes === undefined ? {} : { comes }) }, by === null ? null : { id: by, at: at(by) }, new Map(all.flatMap((a) => (a.id === by ? [] : [[a.id, { ...at(a.id) }]])))); for (const a of all) { const q = this.pos.get(a.id); this.fists.set(a.id, this.now + tears + (a.id === by ? hauls + 0.05 : 0)); if (q !== undefined) q.shake = 1; } return wall; }
    for (const a of all) { const q = this.pos.get(a.id), at = this.p(a.id), long = Math.hypot(at.x - p.x, at.y - p.y) || 1; this.opens(a.id); if (q !== undefined) { q.vx += ((at.x - p.x) / long) * 620 * this.z; q.vy += ((at.y - p.y) / long) * 620 * this.z; } }
    return wall;
  }
  private readonly bringing = new Bringing(); /** The cubicle that each wreck was promised as its ship broke. */ private readonly racked = new Map<string, number>();
  /** This hand has its saw in what it is on, and does not carry it. */
  private sawing: string | null = null;
  saws(arm: string): void { this.sawing = arm; }
  /** A wreck that goes into a cubicle with no hand on it: from where, and since when. It is seen going down there, and stands there then. */
  private readonly sinks = new Map<string, { readonly from: Spot; readonly since: number }>();
  sinksIn(id: string): void { this.fetched(id); if (this.trial && !this.o.calm) this.sinks.set(id, { from: { ...this.p(id) }, since: this.now }); }
  private sinking(id: string): number | null { const one = this.sinks.get(id); if (one === undefined) return null; const way = (this.now - one.since) / HAULS; if (way < 1) return way; this.sinks.delete(id); return null; }
  /** What was cut off a wreck, and off which: it is of its kind, as large as that is now, and the two go apart (asked for so, 2026-12-24). */
  private readonly cutOff = new Map<string, string>();
  cutsOff(whole: string, half: string): void {
    this.sawing = null; const p = this.p(whole), was = this.pieces.get(whole), far = (this.o.calm ? 0 : 30) * this.z, q = this.pos.get(whole); this.cutOff.set(half, whole); if (was !== undefined) this.pieces.set(half, was);
    this.pos.set(half, { x: p.x + far, y: p.y, vx: 14 * far, vy: 0, shake: 1, seen: this.now }); if (q !== undefined) { q.vx -= 14 * far; q.shake = 1; }
  }
  /** The middle of a cubicle, and how large it is. */
  private rackAt(n: number | undefined): (Spot & { readonly wide: number; readonly high: number }) | undefined { const p = n === undefined ? null : this.o.her.place(`cubicle:${n}`); return p?.wide === undefined || p.high === undefined ? undefined : { x: p.x, y: p.y, wide: p.wide, high: p.high }; }
  /** The cubicle that takes what is left of each of these ships, when it comes in through her back from there: the nearest that is free, and one of the upper row before any below it. None: it stays in the hand (asked for so, 2026-12-24). It keeps the one it had as its ship broke; what other hands hold already comes before it. */
  private takesIn(v: Fight, all: readonly (readonly [id: string, x: number])[]): ReadonlyMap<string, number> {
    const free = new Set(this.o.rules.free?.(v) ?? []), to = new Map<string, number>(), far = (n: number, x: number): number => Math.abs((this.rackAt(n)?.x ?? Infinity) - x) + (n % IN_BAY < IN_BAY / 2 ? 0 : 2 * this.w);
    const held = v.things.flatMap((q) => (q.kind === "wreck" && q.home === null && this.racked.has(q.id) && handsOn(v, q.id).length > 0 ? [q.id] : [])); for (const id of held) { const n = this.racked.get(id)!; if (free.delete(n)) to.set(id, n); }
    for (const [id, x] of all) if (!to.has(id)) { const n = [...free].filter((q) => this.rackAt(q) !== undefined).toSorted((a, b) => far(a, x) - far(b, x))[0]; if (n !== undefined) { free.delete(n); to.set(id, n); } }
    return to;
  }
  /** The fight is won: what is left of ships goes from her hands into her, one a little after another, all of it in `room` seconds. */
  private setsHome(v: Fight, ids: readonly string[], room: number): ReadonlyMap<string, number> | null {
    if (!this.trial || this.o.calm || this.floating !== null) return null;
    const all = ids.filter((id) => { const q = thingOf(v, id); return q?.kind === "wreck" && q.home === null && handsOn(v, id).length > 0; }), into = this.takesIn(v, all.map((id) => [id, this.p(id).x])), each = Math.max(0, Math.min(0.12, (room - HAULS - 0.1) / Math.max(1, all.length - 1)));
    all.forEach((id, i) => { const by = handsOn(v, id)[0]!.id; this.bringing.turns(id, { id: by, at: { ...this.p(by) } }, { ...this.p(id) }, this.now, i * each); }); return into;
  }
  /** How it is drawn as it goes down into her. */
  private goesInto(id: string): Pick<Hull, "into"> { const sinks = this.sinking(id), there = sinks === null ? null : this.o.her.place(this.liesAt(id) ?? ""); if (sinks !== null && there?.wide !== undefined && there.high !== undefined) return { into: { at: there, wide: there.wide, high: there.high, way: sinks } }; const at = this.rackAt(this.going?.into?.get(id)); return at === undefined ? {} : { into: { at, wide: at.wide, high: at.high, way: this.bringing.part(id, this.now) } }; }
  /** The hull has torn: whoever does not have it lets go. It is down: she goes down under it. */
  private bringsDown(v: Fight): void {
    const { opens, nears, lands } = this.bringing.goesOn(this.now, (id, by) => handOf(v, by)?.on === id), z = this.z;
    for (const hand of opens) { const q = this.pos.get(hand); this.fists.delete(hand); this.opens(hand); if (q !== undefined) q.vy += 420 * z; }
    for (const { id, in: left } of nears) this.voice({ t: "down", id, in: 1000 * left });
    for (const id of lands) {
      if (thingOf(v, id)?.kind === "crate") { this.jolt(0.12); continue; }
      const p = this.p(id), back = this.o.her.under(p.x)?.y ?? p.y, size = 2 * (this.pieces.get(id)?.r ?? 60 * z) / z; this.o.her.tell({ dips: deep(size) }); this.jolt(0.2 + 0.02 * deep(size));
      if (/* one that is held up over a bay does not touch her */ this.hung(v, id)?.up !== true) for (const way of [-1, 1]) this.add({ k: "bits", x: p.x + way * 34 * z, y: back - 5 * z, n: 7, color: way < 0 ? "#c9c3b4" : PLATE, from: this.now, life: 0.8, seed: this.now * 7 + p.x + way }); this.going?.out.delete(id);
    }
  }
  /** A block has come loose from Sentence: it is where it was in the wall, and as large (asked for so, 2026-12-24). */
  sheds(id: string, f: Foe): void {
    const n = Number(f.memo?.["loose"] ?? 0), q = this.slabs.cell(n, this.p(f.id), this.sky); (f as { memo: Foe["memo"] }).memo = { ...f.memo, loose: n + 1 }; this.voice({ t: "sheds", id, by: f.id });
    this.pos.set(id, { x: q.x, y: q.y, vx: (q.x < this.w / 2 ? -40 : 60) * this.z, vy: 90 * this.z, shake: 0, seen: this.now }); this.pieces.set(id, { r: q.r, from: this.now }); if (!this.o.calm) this.add({ k: "bits", x: q.x, y: q.y, n: 9, color: "#c9c3b4", from: this.now, life: 0.8, seed: this.now * 7 + q.x });
  }
  /** Sentence lets go of the sky, and is down on her after `takes` seconds. */
  letsFall(id: string): void { /* what it lost is not carried down with it */ this.fx = this.fx.filter((e) => e.k !== "say" || e.lost?.id !== id); if (!this.o.calm) this.slabs.falls(this.now); }
  /** It lifts off her, and what holds it is still on it. */
  lifts(): void { if (!this.o.calm) this.slabs.rises(this.now); }
  /** It is down on her: nothing in the game is heavier. */
  liesOn(id: string, n: number): void {
    if (this.o.calm) return; const p = this.p(id), z = this.z, hard = Math.min(1, 0.45 + n / 300), back = this.o.her.under(p.x)?.y ?? this.sky.foot, { wide } = this.slabs.lies(this.sky); this.quake = Math.max(this.quake, 3.2 * hard); this.halt(0.09 + 0.1 * hard);
    for (let i = 0; i < 7; i++) { const x = p.x + (i / 3 - 1) * wide * 0.92; this.add({ k: "bits", x, y: (this.o.her.under(x)?.y ?? back) - 6 * z, n: Math.round(26 * hard), color: i % 2 ? "#c9c3b4" : "#ffd68a", from: this.now, life: 1.3, seed: this.now * 7 + x }); }
    for (const a of (this.view as Fight).arms) { const q = this.pos.get(a.id); if (q !== undefined) { q.vy += 900 * z * hard; q.shake = 1; this.fists.set(a.id, this.now + 0.9); } }
  }
  /** Nothing is said any more. */
  hush(): void { this.hushed = true; if (this.o.calm) this.legible = 0; this.host.dataset["over"] = "lost"; this.floating = this.o.her.loosens?.(false) ?? null; }
  /** Her hands as they leave her back, and which of them is which, from her stern on: along the way they go here they go on into the last page. */
  private floating: Loosens | null = null; private floats: readonly string[] = [];
  /** Her hands leave her back, for the last page. */
  private letsLoose(): void { const row = this.view === null ? [] : this.astern(this.view); this.floating?.goes(row.map((a) => ({ ...this.p(a.id), part: a.card }))); this.floats = row.map((a) => a.id); }
  private astern(v: Fight): readonly Hand[] { return v.arms.toSorted((a, b) => (this.roots.get(a.id) ?? 0) - (this.roots.get(b.id) ?? 0)); }
  private hushed = false;
  /** She dies: her hands let go one after another, and what is seen of her drifts off and loses its light. */
  dies(): void { this.stop = { left: 0, owes: 0 }; this.dying = this.now; this.letsLoose(); this.o.her.tell({ dead: "goes" }); for (const arms of this.darkens()) { dims(arms, "goes", this.o.calm); if (!this.o.calm) { arms.style.transition += `, opacity ${DARK.takes}s ease-in ${DARK.from}s`; arms.style.opacity = "0"; } } }
  /** All that her hands are drawn on: in the new look there are two, for some lie behind what is held. */
  private sheets(): readonly HTMLCanvasElement[] { return [...this.host.querySelectorAll<HTMLCanvasElement>(".hff-arms, .hff-look")]; }
  /** All that goes dark with her: their feet too, which are drawn behind her. They stood there alone, in full light, while she and her hands were gone (2026-12-24). */
  private darkens(): readonly HTMLCanvasElement[] { const feet = this.arms.feet?.() ?? null; return feet === null ? this.sheets() : [...this.sheets(), feet]; }
  private hangs = false; private dying: number | null = null; /** How far her hands have come after her, and where to. */ private trailed = { how: 0, to: { x: 0, y: 0 } };
  /** Her hands rise, and are not drawn by the last page's own yet (`limbs.ts`): from then on those here would be there twice. */
  private doubled = false;
  private lets(v: Fight): void {
    if (this.doubled && this.floating?.stands() === true) { this.doubled = false; for (const arms of this.darkens()) { arms.style.transition = "opacity .16s ease-in .06s"; arms.style.opacity = "0"; } }
    if (this.dying === null) return;
    const t = this.now - this.dying;
    // The arms she fought with go into the dark, and there her own hang under her again: nobody sees one for the other.
    if (t >= DARK.from + DARK.takes && !this.hangs) { this.hangs = true; this.o.her.tell({ hang: true }); }
    const row = this.astern(v), go = new Set(row.filter((a, i) => (!a.limp || a.on !== null) && t >= letsGo(i, row.length)).map((a) => a.id));
    this.trailed = { how: trails(t), to: this.rib(2) };
    if (go.size > 0) { for (const id of go) this.opens(id); v.arms = v.arms.map((a) => (go.has(a.id) ? { ...a, on: null, limp: true } : a)); }
  }
  /** The last ship has broken. */
  private finale: number | null = null;
  /** The last ship breaks in so many seconds. */
  shuts(within: number): void { this.finale = this.now + within; }
  /** So many seconds nothing on the board moves. */
  halt(secs: number): void { if (!this.o.calm) this.stop = { left: secs, owes: this.stop.owes }; }
  private stop = { left: 0, owes: 0 }; private readonly pieces = new Map<string, { readonly r: number; readonly from: number }>();
  /** Time on the board stands nearly still while something breaks, and makes good for it at once afterwards. */
  private halts(dt: number): number {
    const { left, owes } = this.stop; if (left <= 0 && owes <= 0) return dt;
    // Of a picture in which it ends, one part stands and the other makes good already: so it takes the same time on every screen.
    const still = Math.min(Math.max(0, left), dt), held = 0.9 * still, back = Math.min(owes + held, 0.6 * (dt - still)); this.stop = { left: left - still, owes: owes + held - back }; return dt - held + back;
  }
  /** How long it takes until the board has gone on by so many seconds: it stands first and makes good for that afterwards, and for what it still owes of a blow before. */
  private lasts(secs: number): number { const { left, owes } = this.stop, stood = 0.1 * left, back = (owes + 0.9 * left) / 0.6; return secs <= stood ? 10 * secs : secs <= stood + 1.6 * back ? left + (secs - stood) / 1.6 : secs - owes; }
  /** What she was told last of her containers that held a blow. */
  private bent = "{}";
  private tellsBent(all: Readonly<Record<string, readonly Dent[]>>): void { const now = JSON.stringify(all); if (now !== this.bent) { this.bent = now; this.o.her.tell({ dented: all }); } }
  /** How large a piece of a ship is drawn: it was the ship, and is soon small enough for a hand. */
  private sized(id: string): number { const own = (this.phone ? 58 : 66) * this.z, was = this.pieces.get(id); if (was === undefined || this.o.calm) return own; return own + (Math.max(own, was.r) - own) * Math.exp(-2.2 * (this.now - was.from)); }
  /** Her containers that turn gold in this picture, by their place on her, and what she was told of them last. */
  private golds: Record<string, number> = {}; private gilded = "{}";
  private gilds(): void { const now = JSON.stringify(this.golds); if (now !== this.gilded) { this.gilded = now; this.o.her.tell({ golden: this.golds }); } }
  /** One that hangs on a ship: what is in it is seen in it, how much is written on it, and the dots under it are the turns until it is ripe. */
  private fruit(g: CanvasRenderingContext2D, t: CanvasRenderingContext2D, q: Thing, alpha: number): void {
    const { z } = this, p = this.p(q.id), r = this.fruits.radius(q.id, z), left = waits(q); if (this.going !== null) return;
    if (!this.fruits.there(q.id)) { if (this.fruits.fell(q.id, z, this.now) !== null) { this.fruits.falls(g, q.id, p, z, this.now); write(t, q.n, p.x, p.y, 34 * z); } return; }
    g.save(); g.globalAlpha = alpha; this.fruits.draw(g, q, p, z, this.now, this.hot === q.id || this.onto === q.id, this.o.calm); g.restore();
    t.save(); t.globalAlpha = Math.max(0.5, alpha); write(t, q.n, p.x, p.y, (left === 0 ? 34 : 26) * z); if (left > 0) { const px = this.iconPx(); turns(t, left, p.x - 0.5 * waitWide(t, left, px) - 0.12 * px, p.y + r + 11 * z, px, C.bone); } t.restore();
  }
  /** How quiet each container in her lies, 0 to 1. */
  private readonly quietly = new Map<string, number>();
  /** The strongest colours on the page lie in her bays, and were taken for what one plays with (2026-12-26). So a container lies there pale until a hand of hers has held a ship, and later as long as no hand can take it; it has its colours as soon as somebody reaches for it. */
  private quiets(g: CanvasRenderingContext2D, q: Thing): void {
    const to = this.hot === q.id || this.onto === q.id || this.towed(q.id) || this.lesson?.move.to === q.id ? 0 : firstHand() ? 1 : 0, was = this.quietly.get(q.id) ?? to, is = this.o.calm ? to : was + Math.sign(to - was) * Math.min(Math.abs(to - was), 5 * this.passed); this.quietly.set(q.id, is);
    const lies = is === 0 ? null : this.o.her.place(this.liesAt(q.id) as string); if (lies?.wide === undefined || lies.high === undefined) return;
    g.save(); g.globalAlpha = 0.62 * is; g.fillStyle = INKS.paper; g.fillRect(lies.x - lies.wide / 2, lies.y - lies.high / 2, lies.wide, lies.high); g.restore();
  }
  /** Where the number of what lies there or is held was written last. */
  private readonly tallies = new Map<string, readonly Mark[]>();
  private thing(g: CanvasRenderingContext2D, t: CanvasRenderingContext2D, q: Thing, end: Fight | null, alpha: number): void {
    this.tallies.delete(q.id); /* what is in a hollow has no number on that stone */ if (this.nested.has(q.id)) return; /* nor is a piece of the flagship seen that comes off as it breaks: it breaks there as large as it is */ if (this.victory !== null && q.home === null) return;
    if (isFruit(q)) return this.fruit(g, t, q, alpha);
    const v = this.view as Fight, p = this.p(q.id), j = this.jitter(q.id), z = this.z, held = handsOn(v, q.id).length > 0, stowed = q.home !== null && q.id !== this.gripped, flies = this.flights.has(q.id), drifts = !held && !flies && q.left !== null && (q.land === undefined || q.land === null);
    const home = this.homing(q.id);
    // Two that drift side by side: the words of the second stand a line lower (asked for so by the lead, 2026-12-22).
    const above = v.things.slice(0, v.things.indexOf(q)).filter((x) => x.left !== null && x.home === null && handsOn(v, x.id).length === 0 && Math.abs(this.p(x.id).x - p.x) < 150 * z && Math.abs(this.p(x.id).y - p.y) < 20 * z).length;
    // A container on her back turns gold where it lies, for it is she who is drawn there.
    const where = this.liesAt(q.id), own = where !== null && !where.startsWith("cubicle:"), berth = stowed && home > 0 && own ? where : undefined, spot = berth === undefined ? null : this.o.her.place(berth);
    const light = v.follows === true ? 0 : (this.now - (this.going?.from ?? 0) - (this.going?.gold.get(q.id) ?? 0)) / GOLD;
    if (inked && stowed && own && q.kind === "crate" && home === 0) this.quiets(g, q);
    /* on trial it lies behind her ribs, and she draws it herself: a plate of another size lay over them (asked for so, 2026-12-23) */ if (spot !== null && this.trial) { if (light > 0) this.golds[berth as string] = this.o.calm ? 4 : Math.min(4, Math.round(light * 25) / 25); } else if (spot !== null) gold(g, spot, light, this.o.calm);
    const other = this.trial && stowed && !own && where !== null ? this.o.her.place(where) : null;
    g.save(); g.globalAlpha = alpha * this.plainly(q.id) * (1 - home ** 4) * (drifts ? [0.55, 0.75, 0.95][Math.min(2, q.left ?? 2)]! : 1); g.translate(p.x + j.x, p.y + j.y);
    const sways = q.kind === "crate" && !flies ? (this.sways.get(q.id)?.turn ?? 0) : 0; if (Math.abs(sways) > 0.002) { const up = this.deep(q.id) / 2; g.translate(0, -up); g.rotate(sways); g.translate(0, up); }
    if (drifts && !this.o.calm) g.rotate(0.12 * Math.sin(this.now * 0.6 + p.x));
    if (flies) g.rotate(this.astray.get(q.id)?.lean ?? 0); else if (this.unspent.has(q.id)) g.rotate(this.unspent.lean(q.id, this.now));
    /* out of the glass of a fruit it comes small */ { const k = 0.3 + 0.7 * this.fruits.unfolds(q.id, this.now); if (k < 1) g.scale(k, k); }
    // The turn a last foe would break: what is in her hands is hers, and shines; what is not says how long it stays.
    const won = end?.over === "won", hers = v.follows !== true && (won && held || home > 0) && (q.kind === "wreck" || q.kind === "crate");
    /* one that the fight stowed in another cubicle turns gold there as the others do, and has no cloud of light over her (asked for so, 2026-12-24) */ if (hers && spot === null && other === null && inked) blot(g, 78 * z); else if (hers && spot === null && other === null) { const r = 96 * z, c = g.createRadialGradient(0, 0, 0, 0, 0, r); c.addColorStop(0, "rgba(255,210,122,.85)"); c.addColorStop(0.5, "rgba(255,190,92,.35)"); c.addColorStop(1, "rgba(255,190,92,0)"); g.fillStyle = c; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); }
    if (stowed && (own || this.unmoored())) { /* she carries it herself, or will in a moment */ }
    else if (q.kind === "crate" && stowed && !this.trial) box(g, this.paint(q.id), 50 * this.k);
    else if (q.kind === "crate") {
      const /* one that the fight stowed in another cubicle is as large there as those that she draws */ there = stowed && where !== null ? this.o.her.place(where) : null, wide = there?.wide ?? this.crate(q.id), high = there?.high ?? this.deep(q.id);
      const { key, paint } = this.boxed(q.id, wide, high), lit = this.onto === q.id || this.quick(v, q.id), many = boxesIn(q);
      if (many > 1) this.stacks(g, q, many, wide, high, stowed ? 1 : this.hung(v, q.id)?.up === true ? BROAD : 0, this.trial && held && !flies ? (lit ? 2 : 1) : 0); else {
      // One in her hand shines softly round its own edge, and has no frame (asked for so, 2026-12-23).
      if (this.trial && held && !flies && inked) { g.save(); this.bends.edge(g, q.id, 0, 0, this.crate(q.id), this.deep(q.id), this.crushed(q.id) !== null); ruled(g, (lit ? 3 : 1.6) * z, lit ? INKS.blue : INKS.black); g.restore(); } else if (this.trial && held && !flies) { g.save(); g.shadowColor = lit ? "rgba(255,214,140,1)" : "rgba(255,226,190,.85)"; g.shadowBlur = (lit ? 34 : 24) * z * g.getTransform().a; g.fillStyle = "#1a0f16"; this.bends.edge(g, q.id, 0, 0, this.crate(q.id), this.deep(q.id), this.crushed(q.id) !== null); g.fill(); g.restore(); }
      this.bends.draw(g, q.id, key, wide, high, paint, this.now, this.o.calm, this.crushed(q.id)); } }
    else if (q.kind === "wreck" && stowed && where !== null && this.trial) { const there = this.sinking(q.id) !== null ? null : this.o.her.place(where); if (there?.wide !== undefined && there.high !== undefined) this.stores(g, q, there.wide, there.high); }
    else if (q.kind === "shell") { g.rotate(this.slants(q)); this.shell(g, 96 * z, !held, q); }
    else if (q.kind === "plate") plate(g, 50 * z);
    else if (this.hulls === null || q.kind !== "wreck") wreck(g, q.of ?? "pike", 54 * z);
    /* the containers that are tied to a wreck hang under it (asked for so, 2026-12-25) */ if (q.kind === "wreck" && this.trial && (held || flies || this.unspent.has(q.id)) && boxesIn(q) > 0) { g.translate(0, this.tiedAt()); this.stacks(g, q, boxesIn(q), this.crate(), this.deep(), 0, 0); }
    g.restore();
    if (hers && other !== null && home > 0) gold(g, other, light, this.o.calm);
    if (!stowed && this.going !== null && !this.going.ids.has(q.id) && this.fruits.fell(q.id, z, this.now) !== null) write(t, q.n, p.x + j.x, p.y + j.y, 34 * z, "#ffb3a5");
    // At home, too, it says what it is worth now, unless it is a whole container: a dented one was thrown for less than was thought (asked for so, 2026-12-24).
    if (stowed && this.going === null && this.trial && this.sinking(q.id) === null && (q.kind !== "crate" || q.n !== this.o.rules.crates.n)) { const lies = (where === null ? null : this.o.her.place(where)) ?? p; t.save(); t.globalAlpha = Math.max(0.5, alpha) * this.plainly(q.id); write(t, q.n, lies.x, lies.y, Math.max(this.phone ? 13 : 17, 22 * z)); t.restore(); }
    if (stowed && this.going === null && this.iconic && this.keepers.has(q.id) && this.sinking(q.id) === null) { const lies: Spot & { readonly wide?: number; readonly high?: number } = (where === null ? null : this.o.her.place(where)) ?? p; /* on the corner of its cubicle, clear of its number: a phone's cubicle is hardly larger than a face */ const out = this.phone ? 4 : 0; this.unkept(t, q.id, { x: lies.x + (lies.wide ?? 56 * z) / 2 + out, y: lies.y - (lies.high ?? 62 * z) / 2 - out }, false); }
    /* on the bent hull nothing is written yet */ const torn = this.bringing.has(q.id) ? Math.min(1, 3 * this.bringing.part(q.id, this.now)) : 1; if (stowed || this.going !== null || torn === 0) return;
    t.save(); t.globalAlpha = Math.max(0.5, alpha) * this.plainly(q.id) * torn;
    const left = end === null || typeof q.land === "number" ? q.n : (thingOf(end, q.id)?.n ?? 0);
    // What the price of somebody aboard leaves out, though she holds it (asked for so by the lead, 2026-12-22).
    const goes = left === q.n && this.leaves.has(q.id), quick = held && this.quick(v, q.id);
    // It can be thrown while an arm still brings it; that is said in words when it is there.
    // That it can be thrown at once is told by the light round its edge.
    if (this.iconic && held && !quick) { const y = p.y + j.y + 58 * z, x = p.x + j.x, /* beside the number of the hand that holds it up, and not on it */ wrist = handsOn(v, q.id).map((a) => this.onWrist(a)).find((w) => w != null && Math.abs(w.x - x) < 50 * z && Math.abs(w.y - y) < 26 * z); const last = goes ? handsOn(v, q.id).map((a) => this.onWrist(a)).find((w) => w != null) : undefined; this.unkept(t, q.id, { x: wrist == null ? x : wrist.x + 50 * z, y }, goes, last); }
    const says = this.iconic ? null : quick ? (this.givers.holds(q.id) ? null : "ready to throw") : goes ? "comes loose this turn" : held && (this.unpaid.has(q.id) || this.keepers.has(q.id)) ? "not paid" : null;
    if (says !== null) {
      // The bar says one container fewer: this is the one (2026-12-22; its words were asked for so by the lead).
      if (goes && this.trial) {
        // It was written through the number of a blow at the same rib (asked for so, 2026-12-23).
        const x = p.x + j.x, read = [...this.figures(v), ...[...this.incoming.values()].flatMap((m) => [m, { x: m.x, y: m.y - 32 * z }])].map((m) => ({ x: x + 0.4 * (m.x - x), y: m.y })), at = clearest([-58, 58, -84, 84, -110].map((y) => ({ x, y: p.y + y * z })), read, 34 * z); grounded(t, says, at.x, at.y, fine(this.phone, z), "#ffb3a5");
      } else write(t, says, p.x + j.x, p.y + (quick ? this.freeAt(v, this.homeOf(q.id), RING, this.homeOf) : this.freeAt(v, p, 0, (id) => this.p(id))), fine(this.phone, z), quick ? C.lamp : "#ffb3a5", "center", "sans");
    }
    // Its edge shows through the hands that lie on it.
    if (quick && q.kind !== "crate") { t.strokeStyle = C.lamp; t.lineWidth = 2.4 * z; t.beginPath(); t.arc(p.x + j.x, p.y + j.y, 42 * z, 0, 7); t.stroke(); }
    if (held && !flies && q.kind === "crate" && !this.trial) { t.strokeStyle = this.onto === q.id || quick ? C.lamp : C.bone; t.lineWidth = (this.onto === q.id ? 4 : 2.2) * z; this.bends.edge(t, q.id, p.x + j.x, p.y + j.y, this.crate(q.id), this.deep(q.id), this.crushed(q.id) !== null); t.stroke(); }
    /* over a cubicle a finger leaves room for the one number that changes: that of the hand (asked for so, 2026-12-23) */ const bare = this.finger && this.drags(q.id) && this.aimed?.startsWith("stow:") === true;
    const its = bare ? (this.load = p) : this.drags(q.id) && (this.phone || this.finger) ? (this.load = this.apart(p, this.figures(v).flatMap((m) => [m, { ...m, x: m.x - 34 * z }]))) : p;
    /* on a phone the mark of how long it drifts stands on it too, under its number: under it that lay on the next one, and on what is said of her hands (asked for so, 2026-12-24) */ const low = this.phone && this.iconic && drifts ? 11 * z : 0;
    const lifted = its === p ? this.hung(v, q.id) : null, /* nothing stands beside it: its number is on it, clear of her fingers, and with that what is left of it (asked for so, 2026-12-23) */ aside = lifted === null ? 0 : -lifted.way * 0.2 * lifted.wide - (left === q.n ? 0 : (left > 0 ? 26 : 15) * z); if (!bare) { const n = q.n - this.givers.owed(q.id), many = `${n}`.length + (left === q.n ? 0 : 2); write(t, n, its.x + j.x + aside, its.y - low, 34 * z); /* the sign of a blow, as the ships have it: so much it hits for, and so much it stops ("weight, grip or blood?" asked three of four, 2026-12-27) */ if (this.trial && left === q.n && (q.kind === "wreck" || q.kind === "crate")) icon(t, "block", its.x + j.x + aside - (9 * `${n}`.length + 24) * z, its.y - low + 1 * z, 22 * z, C.chalk); this.tallies.set(q.id, Array.from({ length: many }, (_, i) => ({ x: its.x + aside + (i - (`${n}`.length - 1) / 2) * 19 * z, y: its.y - low, r: 13 * z }))); }
    const was = this.rest === null || end === null || typeof q.land === "number" ? left : (thingOf(this.rest.state, q.id)?.n ?? 0);
    if (left !== q.n && !bare) this.then(t, left > 0 ? `→${left}` : "✕", was, left, true, its.x + aside + (lifted === null ? 22 : 13) * z, its.y - low - 2 * z, 26 * z, left > q.n ? C.good : "#ffb3a5", "left", left > 0 ? "serif" : "sans");
    if (typeof q.land === "string") {
      // Where it comes down, and when.
      const f = this.below(v, q), wait = q.air ?? 0;
      if (f !== undefined) { const to = this.p(f.id), r = this.radius(f.id) * 0.55, far = Math.hypot(to.x - p.x, to.y - p.y) || 1, x = to.x + ((p.x - to.x) / far) * r, y = to.y + ((p.y - to.y) / far) * r; t.save(); t.strokeStyle = C.good; t.lineWidth = 2.6 * z; t.lineCap = "round"; t.setLineDash([2 * z, 9 * z]); t.beginPath(); t.moveTo(p.x, p.y + 34 * z); t.quadraticCurveTo(p.x, y, x, y); t.stroke(); t.restore(); }
      if (this.iconic) this.puts(t, q, [{ icon: "lands", dots: Math.max(0, wait), says: `Lands ${inTurns(wait)}.` }], { x: p.x, y: p.y + 52 * z });
      else write(t, `lands ${inTurns(wait)}`, p.x, p.y + 46 * z, fine(this.phone, z), C.bone, "center", "sans");
    }
    // Under what is dragged over it, the word at the pointer speaks instead.
    if (drifts && (this.grab === null || Math.hypot(this.mouse.x - p.x, this.mouse.y - p.y - 60 * z) > 96 * z)) {
      const y = low > 0 ? p.y + 31 * z : p.y + (68 + 20 * above) * z;
      if (this.iconic) { const left = Math.max(0, q.left ?? 0), won = end?.over === "won"; this.puts(t, q, [{ icon: "drifts", dots: won ? 0 : left, ...(won ? { color: "#ffb3a5" } : {}), says: won ? "Left behind: the fight ends with this turn." : `Drifts off ${inTurns(left)}.` }], { x: p.x, y: y - 14 * z }); }
      else write(t, end?.over === "won" ? "left behind" : `gone ${inTurns(q.left ?? 0)}`, p.x, y, fine(this.phone, z), end?.over === "won" ? "#ffb3a5" : C.bone, "center", "sans");
      this.drifting.push(...[-36, -12, 12, 36].map((x) => ({ x: p.x + x * z, y, r: 13 * z })));
    }
    if (drifts && !this.iconic) for (let i = 0; i <= (q.left ?? 0); i++) { t.fillStyle = C.bone; t.beginPath(); t.arc(p.x + (i - (q.left ?? 0) / 2) * 13 * z, p.y + 48 * z, 3.4 * z, 0, 7); t.fill(); }
    t.restore();
  }
  /** What each open wound was said to come to before the turn began to play: that stays its number until the turn is over. */
  private readonly promised = new Map<number, number>();
  /**
   * At a rib stands one number, behind a drop: how large the wound is once this turn has ended, for so much it bleeds in every turn after it; a green nought where it closes.
   * What goes this turn is the arrow at her blood. What it has now, a plus for what comes on top and a minus for what goes stood here, and this turn could not be told from the next (asked for so, 2026-12-23).
   */
  private wound(t: CanvasRenderingContext2D, v: Fight, r: number, end: Tried | null, alpha: number): void {
    const z = this.z, w = v.wounds[r]!, p = this.woundAt(r), rest = this.rest ?? end, adds = (it: Tried | null): number => it?.events.reduce((n, e) => n + (e.t === "wound" && e.rib === r ? (e.n ?? 0) : 0), 0) ?? 0, struck = adds(end), was = adds(rest);
    if (end !== null) { if (w.n > 0) this.promised.set(r, end.state.wounds[r]!.n); else this.promised.delete(r); }
    const size = end?.state.wounds[r]!.n ?? this.promised.get(r) ?? w.n, before = rest?.state.wounds[r]!.n ?? size;
    const moved = this.answers(`w${r}`, end === null ? null : before, v.turn); this.grown.delete(r); if (this.grab === null) this.anchors.delete(`grown${r}`);
    t.save(); t.globalAlpha = alpha;
    if (w.n > 0) {
      const a = (30 + Math.min(34, w.n * 1.7)) * z, b = (15 + Math.min(20, w.n)) * z, c = t.createRadialGradient(p.x, p.y, 0, p.x, p.y, a);
      c.addColorStop(0, "#2c0310"); c.addColorStop(0.55, "#8d0f28"); c.addColorStop(0.86, "#d2374a"); c.addColorStop(1, "rgba(210,55,74,0)");
      // She opens there herself; where she is not drawn, a plain red mouth.
      if (this.o.her.place("rib:0") === null) { t.fillStyle = c; t.beginPath(); t.moveTo(p.x - a * 1.15, p.y); t.quadraticCurveTo(p.x - a * 0.2, p.y - b * 1.7, p.x + a * 1.15, p.y - b * 0.2); t.quadraticCurveTo(p.x + a * 0.1, p.y + b * 1.8, p.x - a * 1.15, p.y); t.fill(); }
      if (end !== null && !this.o.calm && Math.random() < 0.012 * (end.events.find((e) => e.t === "bleed" && e.rib === r)?.n ?? 0)) this.add({ k: "drops", x: p.x, y: p.y + b, n: 1, from: this.now, life: 0.9 });
    }
    // One that is stopped by the act in the hand says so where it would have landed.
    if (struck > 0 || was > 0) {
      t.globalAlpha = alpha * this.legible;
      t.strokeStyle = struck > 0 ? C.hurt : C.good; t.lineWidth = 3.4 * z;
      if (inked) { /* a ring of the pen round where it opens, or stays shut */ t.beginPath(); t.ellipse(p.x, p.y, Math.min(24 * z, (p.wide ?? 60 * z) / 2), 26 * z, 0, 0, 7); ruled(t, 1.3 * z, struck > 0 ? INKS.red : INKS.blue); }
      else if (this.o.her.rests === true) { /* on trial the rib itself reddens, less wide than its crack, which is what one sees (asked for so, 2026-12-23) */ const far = 30 * z, wide = Math.min(far, (p.wide ?? 2 * far) / 2), glow = t.createRadialGradient(0, 0, 4 * z, 0, 0, far), css = struck > 0 ? "226,40,48" : "120,220,150"; glow.addColorStop(0, `rgba(${css},.42)`); glow.addColorStop(0.55, `rgba(${css},.22)`); glow.addColorStop(1, `rgba(${css},0)`); /* and never over the pieces beside it (asked for so, 2026-12-23) */ t.save(); t.translate(p.x, p.y); t.scale(wide / far, 1); t.fillStyle = glow; t.beginPath(); t.ellipse(0, 0, far, far, 0, 0, 7); t.fill(); t.restore(); }
      else { t.setLineDash([8 * z, 7 * z]); t.lineDashOffset = this.o.calm ? 0 : -this.now * 14 * z; t.beginPath(); t.ellipse(p.x, p.y, 54 * z, 33 * z, 0, 0, 7); t.stroke(); t.setLineDash([]); }
    }
    if (w.n > 0) this.drips(t, size, before, p, /* the word was too long for the foot of a rib (asked for so, 2026-12-23) */ p.wide === undefined ? "shut" : "0", moved, /* one that bleeds as much this turn already is told by its number alone */ size !== (end?.events.find((e) => e.t === "bleed" && e.rib === r)?.n ?? size));
    else if (struck > 0 || was > 0) {
      const near = [...v.arms.map((a) => this.p(a.id)), ...v.things.flatMap((q) => (q.home === null ? [this.p(q.id)] : [])), ...v.wounds.flatMap((q, i) => (i !== r && q.n > 0 ? [this.woundAt(i)] : []))];
      const at = { ...this.put(`grown${r}`, () => clearest((p.wide !== undefined ? /* up and down her rib, for pieces stand to both sides */ [[0, 0], [0, 66]] : [[0, 0], [-44, 0], [44, 0], [-62, 40], [-62, -38], [-14, -46], [38, -44], [-92, 14], [66, -30], [0, 62]]).map(([x = 0, y = 0]) => ({ x: p.x + x * z, y: p.y + y * z })), near, 44 * z)), r: 27 * z, ...(p.wide === undefined ? {} : { wide: p.wide }) };
      this.grown.set(r, at); this.drips(t, size, before, at, "0", moved, true);
    }
    t.restore();
  }
  /** Where a blow will open her as this turn ends, or open a wound further, that wound lies there already as it will be next turn, dark, for it does not bleed yet (asked for so, 2026-12-24). */
  private foreshows(end: Tried): void {
    const comes = Array.from({ length: RIBS }, (_, r) => (end.events.some((e) => e.t === "wound" && e.rib === r) ? gape(end.state.wounds[r]!.n) : 0)), said = comes.join();
    if (said !== this.foreshown) { this.foreshown = said; this.o.her.tell({ comes }); }
  }
  private foreshown = "";
  /** Whether she is dead when the turn after this one ends, if nothing is done in it: the numbers of her wounds are red then. */
  private grave = false;
  /** So much bleeds in each turn, from the next one on: a drop and a number, both in the middle of `at`. `wide`: no more room than this is free there, and the number stands alone in it, the drop small over it (asked for so, 2026-12-23). `none`: what stands there for nought. */
  private drips(t: CanvasRenderingContext2D, n: number, was: number, at: Spot & { readonly wide?: number }, none: string, moved: { readonly beat: number; readonly up: boolean }, later: boolean): void {
    const z = this.z, text = n > 0 ? `${n}` : none, most = n > 0 || at.wide !== undefined ? 38 * z : 26 * z, alone = at.wide !== undefined; t.font = font(most); /* it bleeds from the next turn on, and the drop at her blood is what goes now: the word after the number tells them apart */ const dot = this.iconic && n > 0 && later && !alone ? waitWide(t, 1, most) : 0, own = t.measureText(text).width, long = own + dot;
    // As large with two figures as with one: a 16 was written smaller than a 7, and the worst wound was the one least seen (asked for so, 2026-12-24). The dot alone reaches out of the room there is.
    const rests = at.wide === undefined ? most : Math.min(most, (most * (at.wide - 3 * z)) / Math.max(own, t.measureText("00").width)), px = rests * (1 + 0.45 * moved.beat);
    if (n <= 0) { this.then(t, text, was, n, false, at.x, at.y, px, C.good); return; }
    const r = (alone ? 5 : 7.5) * z, left = at.x - (long - 3 * r) / 2, x = alone ? at.x : left - 2 * r, y = alone ? at.y - 0.5 * rests - 1.1 * r : at.y;
    drop(t, x, y, 1.4 * r, "rgba(9,16,18,.82)"); drop(t, x, y, r, C.hurt); const color = moved.beat > 0.05 ? (moved.up ? C.hurt : C.good) : this.grave ? C.hurt : C.chalk;
    if (alone) this.then(t, text, was, n, false, at.x, at.y, px, color); else this.then(t, text, was, n, false, left, at.y, px, color, "left");
    if (dot > 0) turns(t, 1, left + long - dot, at.y, px, color); else if (alone && later && this.iconic) write(t, wordOf(1), at.x, at.y + 0.86 * px, Math.max(this.phone ? 10.5 : 11, 0.6 * px), color);
  }
  /** The names of the arms that are not plain, each under its place, as marks: what a drag says hid two of them on a phone, once any hand could sit in every arm (2026-12-23). */
  private armNames(v: Fight): Mark[] {
    const wide = this.pitch(this.seats.among).name, r = this.phone ? 7 : 11 * this.z;
    return v.arms.flatMap((a) => { const slot = this.home.get(`slot${a.id}`); if (slot === undefined || this.o.rules.arm(v, a) === null) return []; const y = a.on === null || this.grab?.id === a.id ? slot.y + (this.phone ? 46 : 112 * this.k) : (this.label(a, slot).sits?.y ?? slot.y); return [-0.35, 0, 0.35].map((q) => ({ x: slot.x + q * wide, y, r })); });
  }
  /** At the pointer, while something is dragged: what letting go here will do, or why nothing will come of it. */
  /** How many lights of the city it costs to throw what is up: where it would be thrown by letting go now, or, as long as it is over nothing that takes it, at whatever ship it is brought to. It was said only after the throw, and by then four of five had thrown one (2026-12-26). In the last battle the containers have lit theirs already. */
  private costs(m: Move | null): number {
    const { grab } = this, v = this.asIs, { see, since } = this.shown as Shown, { rules } = this.o, q = thingOf(v, grab?.load ?? grab?.id); if (grab === null || q === undefined || v.battle !== undefined || (q.kind !== "crate" && boxesIn(q) === 0) || this.nevermind()) return 0;
    const { on } = this.outlook ?? {}; if (on != null && on.key.startsWith("throw:")) return Math.max(0, this.crates(rules.paid(see), v) - this.crates(rules.paid(this.outlook!.then), v)) * rules.relights;
    const by = m?.verb === "throw" ? m : m === null && this.refused() === null ? this.legalFor(grab.by).find((x) => x.verb === "throw" && x.who === q.id) : undefined, then = by === undefined ? undefined : tries(rules, see, since, by.key)?.state;
    return then === undefined ? 0 : Math.max(0, this.crates(rules.paid(see), v) - this.crates(rules.paid(then), v)) * rules.relights;
  }
  /** Of a ship that can be thrown, and of a container or a wreck in a hand that could hold something else, two things can be pulled, and four of five who were new got the one when they wanted the other (2026-12-26): while either is pointed at, or a finger is down on it, both have their name, the one that would come in its frame. */
  private handles(t: CanvasRenderingContext2D, v: Fight): void { if (FIELDS && this.trial) this.which(t, v); else this.handlesWas(t, v); }
  /** What a press here would take, before it is pressed: the one hand, ringed alone, or the ship with every hand on it. Five of ten wanted one hand off a caught ship and had the whole ship, some of them twice (2026-12-27). */
  private which(t: CanvasRenderingContext2D, v: Fight): void {
    const { grab, z } = this, id = this.busy || this.onSign() !== null ? null : grab === null ? this.hot : grab.moved || grab.stuck ? null : grab.by, a = handOf(v, id), on = a === undefined ? id : a.on, f = foeOf(v, on), box = f === undefined ? thingOf(v, on) : undefined, hands = on === null ? [] : handsOn(v, on);
    if (id === null || leads() || (f ?? box) === undefined || hands.length === 0 || !(f !== undefined ? this.goesAlong(f) : box!.home === null && hands.some((q) => this.goesFree(q.id, false)))) return;
    const noun = f !== undefined ? "ship" : this.o.rules.noun(box!), says = a !== undefined ? "This hand" : `The ${noun}, with ${hands.length === 1 ? "its hand" : `${hands.length} hands`}`, ringed_ = a !== undefined ? [a] : hands, color = `rgb(${FIELD.ours})`; t.save(); t.lineWidth = 3; t.strokeStyle = color;
    for (const q of ringed_) { const p = this.drawn.get(q.id)?.palm ?? this.p(q.id); t.beginPath(); t.arc(p.x, p.y, 24 * z, 0, 7); t.stroke(); }
    if (a === undefined) { const p = this.p(on!), r = f === undefined ? 0.72 * this.crate(box!.id) : this.ringOf(f); t.beginPath(); t.arc(p.x, p.y, r, 0, 7); t.stroke(); }
    const px = this.phone ? 13 : Math.max(16, 16 * z); t.font = font(px); const w = t.measureText(says).width + 1.4 * px, h = 1.8 * px, at = this.finger ? { x: this.mouse.x, y: this.mouse.y - 44, r: 6 } : { ...this.mouse, r: 20 }, q = this.beside(at, w, h, this.finger ? hidden(this.mouse) : [], null, true);
    t.fillStyle = "rgba(13,23,25,.96)"; t.beginPath(); t.roundRect(q.x, q.y, w, h, 4); t.fill(); t.lineWidth = 1.5; t.strokeStyle = C.chalk; t.stroke(); write(t, says, q.x + w / 2, q.y + h / 2, px, color); t.restore();
  }
  private handlesWas(t: CanvasRenderingContext2D, v: Fight): void {
    const { grab, z } = this, id = this.busy ? null : grab === null ? this.hot : grab.moved || grab.stuck ? null : grab.by, own = handOf(v, id), on = own === undefined ? id : own.on, f = foeOf(v, on), box = f === undefined ? thingOf(v, on) : undefined, it = f ?? box; if (id === null || it === undefined || leads() || (f !== undefined ? !this.goesAlong(f) : !handsOn(v, it.id).some((q) => this.goesFree(q.id, false)))) return void this.held_.clear();
    const px = this.phone ? 12.5 : Math.max(16, 18 * z), a = own ?? handsOn(v, it.id).filter((q) => this.goesUp(q.id)).toSorted((p, q) => q.grip - p.grip)[0], low = a === undefined ? undefined : f === undefined ? (this.arms.ends?.(a.id)?.hand ?? this.p(a.id)) : this.belowRing(a), throws = this.legalFor(it.id).some((m) => m.verb === "throw"), noun = box === undefined ? "ship" : this.o.rules.noun(box), read = [...this.figures(v), ...this.incoming.values()].map((q) => ({ r: 18 * z, ...q })), arms = v.arms.flatMap((q) => { const e = q.on === null ? null : (this.arms.ends?.(q.id) ?? null); return e === null ? [] : [0.1, 0.35, 0.6, 0.85].map((u) => ({ x: e.elbow.x + (e.hand.x - e.elbow.x) * u, y: e.elbow.y + (e.hand.y - e.elbow.y) * u, r: 13 * z })); });
    const p = this.p(it.id), tags = [{ key: "ship", says: `${throws ? "Throw" : "Move"} the ${noun}`, at: { x: p.x, y: p.y, r: f === undefined ? 0.62 * this.crate(it.id) : this.ringOf(f) + 2 * z }, is: own === undefined }, ...(a === undefined || low === undefined ? [] : [{ key: "hand", says: "Move the hand", at: { ...low, r: 15 * z }, is: own !== undefined }])];
    t.save(); t.font = font(px); const c = this.card, taken: Mark[] = c === null ? [] : Array.from({ length: 24 }, (_, i) => ({ x: c.left + ((i % 8) + 0.5) * ((c.right - c.left) / 8), y: c.top + (Math.floor(i / 8) + 0.5) * ((c.bottom - c.top) / 3), r: Math.max((c.right - c.left) / 14, (c.bottom - c.top) / 5) }));
    for (const { key, says, at, is } of tags.toReversed()) {
      const w = t.measureText(says).width + 1.3 * px, h = 1.75 * px, q = this.beside(at, w, h, [...read, ...arms, ...taken], this.held_.get(`${it.id} ${key}`) ?? null, true); this.held_.set(`${it.id} ${key}`, { x: q.x, y: q.y }); for (const u of [0.15, 0.5, 0.85]) taken.push({ x: q.x + u * w, y: q.y + h / 2, r: h / 2 });
      t.fillStyle = "rgba(13,23,25,.9)"; t.beginPath(); t.roundRect(q.x, q.y, w, h, 5 * z); t.fill(); if (is) { t.lineWidth = Math.max(2, 2.4 * z); t.strokeStyle = "#ffffff"; t.stroke(); } write(t, says, q.x + w / 2, q.y + h / 2, px, is ? "#ffffff" : C.lagoon);
    }
    t.restore();
  }
  /** Where those names stood in the picture before. */
  private readonly held_ = new Map<string, Spot>();
  /** Where the signs of the page lie over the board, which are drawn over its words: looked up once for each time something is taken up, for it lays out the page. */
  private signsOver(since: number): readonly Mark[] {
    if (this.signs_.since !== since) this.signs_ = { since, all: [...document.querySelectorAll(".hfs-tag")].flatMap((el) => { const { left, top, width, height } = el.getBoundingClientRect(); return width === 0 ? [] : [0.15, 0.5, 0.85].map((u) => ({ x: left + u * width, y: top + height / 2, r: Math.max(height / 2, 0.18 * width) + 2 })); }) };
    return this.signs_.all;
  }
  private signs_: { readonly since: number; readonly all: readonly Mark[] } = { since: NaN, all: [] };
  private word(t: CanvasRenderingContext2D, v: Fight): void {
    const o = this.outlook, { grab, z } = this;
    this.pill = null;
    if (grab === null || o === null || this.busy || this.reading !== null) return;
    const m = this.over(), no = m === null ? (this.refused() ?? /* on its way, what is held says where it can go; a hand that is pulled says that it lets go */ (grab.moved && grab.load !== null && grab.id !== grab.hand ? this.missed() : null)) : null, flung = o.on !== null && /^(throw|stow):/.test(o.on.key) ? moveOf(o.on.key) : null, says = flung !== null ? effect(flung, o.on!.from, { state: o.then, events: o.on!.events }, o.end, this.o.rules, { brief: !this.finger }) : m !== null ? ((text) => (text === "" || /* the area it is says that by the hand's name */ (this.pop !== null && ["Hold this hand", "Use"].includes(text)) ? null : text.replace(/^Use\b/, m.verb === "use" ? this.useOf(m.who) : "Use")))(effect(m, this.asIs, { state: o.then, events: o.tried }, o.end, this.o.rules, { brief: !this.finger })) : this.tossed() !== null ? "Takes it, to throw" : grab.only === "throw" && no === null ? "Now onto a ship" : (no?.text ?? null);
    // A hand that can throw there does not go over to the ship: whoever waits over it is told what does (2026-12-22).
    const waits = m?.verb === "throw" && this.sat > 0.8 && handOf(v, grab.by) !== undefined && foeOf(v, m.to) !== undefined && handOf(v, m.who) === undefined && this.o.rules.reach(v, foeOf(v, m.to) as Foe) === null;
    const whole = waits ? `${says}${/[.]$/.test(says ?? "") ? "" : "."} To hold this ship, use another hand.` : says;
    // Where the place under the hand has its name written already, that is not said again beside it (asked for so, 2026-12-23).
    // What stands in its bay already, with what it stops, is not said as well (asked for so, 2026-12-24).
    const text = whole !== null && this.placed !== null ? whole.replace(/^(Stands here|Stops \d+( of \d+)?)(\. |\.?$)/, "") || null : whole !== null && this.iconic && m !== null && this.calls.has(m.key) ? whole.replace(/^(Holds this hand( instead)?|Takes it over)(\. |\.?$)/, "") || null : whole;
    // Under a finger its hull cannot be read: what is left of it stands with the word (asked for so, 2026-12-23).
    const ship = this.finger && m !== null && (m.verb === "grab" || m.verb === "move") ? foeOf(v, m.to) : undefined, left = ship === undefined || o.end === null ? undefined : (foeOf(o.end.state, ship.id)?.hull ?? 0), hull = ship === undefined || left === undefined || left === ship.hull ? [] : [left > 0 ? `${ship.hull} → ${left}` : "Breaks"];
    const costs = this.costs(m), price = costs === 0 ? [] : [BAR.price(costs, text !== null)];
    // A cross on a ship says that it breaks as the turn ends. Whoever takes that back by what he does now is told so before he lets go: five hands went to a wound, and the ship they had broken lived on (a player, 2026-12-28).
    const was_ = m === null || o.end === null || this.shown === null ? null : this.o.rules.ends(this.shown.see).events, lives = was_ === null ? [] : this.shown!.see.foes.filter((f) => was_.some((e) => e.t === "break" && e.id === f.id) && (foeOf(o.end!.state, f.id)?.hull ?? 0) > 0).map((f) => BAR.lives(this.o.rules.who(f.kind), foeOf(o.end!.state, f.id)!.hull)), /* and one that is broken already comes back with the act that broke it: a won field was full again, and nothing had said so (a player, 2026-12-28) */ again = m === null || !m.key.startsWith("back:") || this.shown === null ? [] : o.then.foes.filter((f) => foeOf(this.shown!.see, f.id) === undefined && f.hull > 0).map((f) => BAR.again(this.o.rules.who(f.kind), f.hull));
    this.pill = text === null && price.length === 0 && lives.length === 0 && again.length === 0 ? null : [...(text === null ? [] : [text]), ...hull, ...price, ...lives, ...again].map((q, i, all) => (i < all.length - 1 && !/[.!?]$/.test(q) && (lives.length > 0 || again.length > 0) ? `${q}.` : q)).join(" ");
    if (this.pill === null) return;
    /* its name says it already, where two things can be done to one */ if (m !== null && hull.length === 0 && price.length === 0 && lives.length === 0 && again.length === 0 && this.calls.has(m.key) && text === called(m, v, this.o.rules)) return;
    const px = this.phone ? 13 : Math.max(16, 19 * z), to = m?.to ?? no?.to ?? null, by = to === null ? undefined : this.home.get(to), at = by === undefined || to === null || (this.finger && Math.hypot(by.x - this.mouse.x, by.y - this.mouse.y) > 80) ? { ...this.mouse, r: 60 * z } : { x: by.x, y: by.y, r: this.radius(to) + 26 * z };
    t.save(); t.font = font(px);
    // The place before the rib where a container off her back will stand is what "this rib" points at.
    const front = m === null || m.to === null || thingOf(v, m.to)?.home == null ? null : (thingOf(o.then, m.to)?.rib ?? null), clear = [...(this.pop?.rings ?? []), /* and the words beside them */ ...((out) => out === null ? [] : out.rings.flatMap((q, i) => { const b = this.wordRoom(q, out.side, out.choices[i]!); return [-0.4, 0, 0.4].map((k) => ({ x: b.x + k * b.w, y: b.y, r: Math.max(b.h / 2, b.w / 6) })); }))(this.pop), ...(this.finger ? hidden(this.mouse) : []), ...(/* her blood with Undo under it, and the button: Undo lay on the first word of what a throw would do, and on a desk the end of a sentence ran under the button (two players, 2026-12-27) */ [[0, 200 * z, 226 * z], [this.w - 320 * z, this.w, 180 * z]].flatMap(([from, to, high]) => Array.from({ length: 4 }, (_, i) => Array.from({ length: 3 }, (_, j) => ({ x: from! + ((i + 0.5) * (to! - from!)) / 4, y: this.h - ((j + 0.5) * high!) / 3, r: Math.max((to! - from!) / 8, high! / 6) + 3 }))).flat())), ...(this.phone ? /* the lights of the city, and what they gain and lose (found 2026-12-27) */ (v.battle === undefined ? [] : [...[0, 25, 50, 75].map((up) => ({ x: 34, y: this.lightsAt().y - up, r: 24 })), ...this.signsOver(grab.since)]) : this.readable), ...this.drifting, ...this.armNames(v), ...(front === null ? [] : [{ ...this.frontOf(front), r: 48 * z }])];
    // Two halves have a line each: what the hand leaves over what it takes, and the throw over how to hold the ship.
    const wide_ = (this.phone ? 20 : 24) * px, lines = [...(text === null ? [] : m === null ? fold(t, text, px * (this.finger ? 12 : 17), px, "serif", 700) : (/* three sentences in one line ran out of their box at both its ends (a player, 2026-12-28) */ m.verb === "move" || waits || t.measureText(text).width > wide_ ? text.split(/(?<=\.) /) : [text]).flatMap((q) => fold(t, q, wide_, px, "serif", 700))), ...hull, ...price, ...lives, ...again], w = 1.03 * Math.max(...lines.map((q) => t.measureText(q).width)) + px * 1.5, h = px * (0.6 + 1.2 * lines.length), p = this.beside(at, w, h, m === null ? clear : clear.concat(this.legalFor(grab.by).flatMap((q) => (q.to === m.to && q.key !== m.key ? this.spot(q) ?? [] : []))), null, this.finger);
    t.fillStyle = "rgba(13,23,25,.9)"; t.beginPath(); t.roundRect(p.x, p.y, w, h, [4 * z, 13 * z, 5 * z, 11 * z]); t.fill();
    t.lineWidth = 1.6 * z; t.strokeStyle = m === null ? "rgba(235,228,216,.4)" : C.chalk; t.stroke(); t.restore();
    lines.forEach((q, i) => write(t, q, p.x + w / 2, p.y + h / 2 + (i - (lines.length - 1) / 2) * 1.2 * px, px, lives.includes(q) || again.includes(q) ? OURS : m === null ? C.bone : "#ffffff"));
  }
  /** The hand or the thing a ship is going for has a red ring, and a thin line says whose it is; from the ship that is pointed at, or held in the hand, a strong one. */
  private prey(t: CanvasRenderingContext2D, v: Fight): void {
    const z = this.z, end = this.fate?.end;
    if (this.busy) return;
    for (const f of v.foes) if (!this.bare(f)) for (const a of f.acts) {
      // A ship that breaks before it gets there, or is caught, goes for nothing any more (2026-12-22).
      if (!this.runs(f, a)) continue;
      // One that takes whatever stands highest does not say what that is: the end of the turn does.
      const id = a.id ?? (a.t === "lift" ? end?.events.find((e) => e.t === "seize" && e.by === f.id)?.id : undefined);
      if (id === undefined || (a.in ?? 0) > 0 || (handOf(v, id) ?? thingOf(v, id)) === undefined) continue;
      /* round the hand as it is drawn and not round its wrist, which on a phone is behind her back (asked for so, 2026-12-25) */
      const p = this.drawn.get(id)?.palm ?? this.p(id), q = this.p(f.id), eyed = this.hot === f.id || this.grab?.id === f.id || this.hot === id, it = thingOf(v, id), hangs = it !== undefined && isFruit(it), r = hangs ? this.fruits.radius(id, z) + 8 * z : 30 * z, far = Math.hypot(q.x - p.x, q.y - p.y) || 1, own = this.radius(f.id); if (hangs && !this.fruits.there(id)) continue;
      t.save(); t.strokeStyle = C.hurt; t.globalAlpha = (eyed ? 1 : 0.75) * this.plainly(id); /* red on her skin is seen by its dark edge, and is never thinner than two pixels (asked for so, 2026-12-25) */ const wide = Math.max(eyed ? 3 : 2, (eyed ? 4 : 2.6) * z);
      t.beginPath(); t.arc(p.x, p.y, r, 0, 7); t.save(); t.strokeStyle = "rgba(9,16,18,.75)"; t.lineWidth = wide + 2.5; t.setLineDash([]); t.stroke(); t.restore();
      t.lineWidth = wide; t.setLineDash([9 * z, 6 * z]); t.stroke();
      // What hangs on the ship itself needs no line to it.
      if (far > own + r && !hangs) { if (!eyed) { t.globalAlpha = 0.4; t.lineWidth = 1.8 * z; } t.beginPath(); t.moveTo(q.x + ((p.x - q.x) / far) * own, q.y + ((p.y - q.y) / far) * own); t.lineTo(p.x + ((q.x - p.x) / far) * r, p.y + ((q.y - p.y) / far) * r); t.stroke(); }
      t.restore();
    }
  }
  /** What the way out of a refusal has to do with is ringed, while the words stand there (asked for so by the lead, 2026-12-22). */
  private wayOut(t: CanvasRenderingContext2D): void {
    const z = this.z;
    for (const id of (this.grab === null ? this.refusal : this.over() === null ? this.refused() : null)?.light ?? []) {
      const p = this.home.get(id); if (p === undefined) continue;
      t.save(); t.strokeStyle = C.lamp; t.lineWidth = 3.4 * z; t.setLineDash([7 * z, 9 * z]); t.lineDashOffset = this.o.calm ? 0 : -this.now * 14 * z;
      t.beginPath(); t.arc(p.x, p.y, foeOf(this.view as Fight, id) === undefined ? 50 * z : this.radius(id), 0, 7); t.stroke(); t.restore();
    }
  }
  /** What is in her hand and will not be hers all the same: it comes loose as this turn ends, or the price of somebody aboard leaves it out (asked for so, 2026-12-23). */
  private unkept(t: CanvasRenderingContext2D, id: string, at: Spot, goes: boolean, /** The number of the hand that lets go of it: after that it is said, and over a bay it was read of the container there. */ by?: Spot | null): void {
    const who = this.keepers.get(id);
    if (who !== undefined) this.puts(t, { id }, [this.facedBy(who)], at);
    else if (this.unpaid.has(id)) this.puts(t, { id }, [{ icon: "box", n: 0, color: "#ffb3a5", says: "Pays nothing if the fight ends with this turn." }], at);
    else if (goes) this.puts(t, { id }, [/* neither a ship that breaks out of a ring nor a hand that opens was read by anybody there (2026-12-26) */ { n: "lets go", size: this.phone ? 0.8 : 0.72, color: "#ffb3a5", says: "The hand that holds it lets go as the turn ends." }], by == null ? at : { x: by.x + 0.5 * this.iconPx(), y: by.y }, by == null ? "center" : "left");
  }
  /** The face of whoever keeps it, a little larger than an icon. */
  private facedBy(who: string): Token & { readonly says: string } { return { face: who, size: 1.5, says: `${this.o.rules.who(who)} takes it back if the fight ends with this turn.` }; }
  /** What a container off her back is worth where it will stand, and what is left of it as the turn ends: neither could be seen before it was let go of (asked for so, 2026-12-23). */
  private comes(t: CanvasRenderingContext2D, id: string, place: Spot): void {
    const at = this.seen(place, this.figures(this.view as Fight)), z = this.z, n = thingOf(this.outlook?.then ?? (this.view as Fight), id)?.n ?? 0, end = this.outlook?.end, left = end == null ? n : (thingOf(end.state, id)?.n ?? 0);
    // Below the name of a ship that stands over it.
    const { foes } = this.view as Fight, names = [...this.titles(foes), ...(this.phone ? foes.flatMap((f) => this.numbers(f)) : [])], y = at.y + ([0, 12, 24, -12, -24, 36, 48, ...(this.phone ? [60, 72, -36, -48, 84] : [])].find((dy) => names.every((q) => Math.abs(q.y - at.y - dy * z) > 25 * z || Math.abs(q.x - at.x) > 76 * z)) ?? 0) * z;
    t.save(); t.setLineDash([]); t.globalAlpha = 1; write(t, n, at.x - (left === n ? 0 : 16 * z), y, 34 * z); if (left !== n) this.then(t, left > 0 ? `→${left}` : "✕", n, left, true, at.x + 6 * z, y, 26 * z, left > n ? C.good : "#ffb3a5", "left", left > 0 ? "serif" : "sans");
    if (this.iconic) this.unkept(t, id, { x: at.x, y: y + 34 * z }, left === n && this.leaves.has(id));
    const says = this.iconic ? null : this.unpaid.has(id) || this.keepers.has(id) ? "not paid" : left === n && this.leaves.has(id) ? "comes loose this turn" : null;
    if (says !== null) { const px = fine(this.phone, z); this.changed(0, 1, () => plated(t, says, at.x, y + 30 * z, px, WARN, "center", "sans"), () => write(t, says, at.x, y + 30 * z, px, "#ffb3a5", "center", "sans")); }
    t.restore();
  }
  /** What of her is lit in this picture: for a body that rests its hands the rib and the container themselves say that they are meant, and nothing is drawn over them (asked for so, 2026-12-23). */
  private kindled = new Map<string, number>(); private shone = "";
  private kindles(id: string | undefined, how: number): void { if (id !== undefined && how > 0) this.kindled.set(id, Math.max(this.kindled.get(id) ?? 0, Math.round(how * 20) / 20)); }
  /** What her eyes have to look at: what is struck just now, she or a ship, else the hand that is taken up, else what is pointed at; the ships, the one that strikes her next before the others, and while the turn plays in the same order; and whoever comes out of the dark (asked for so, 2026-12-23). */
  private eyed = "";
  private happens: { readonly at: () => Spot; readonly until: number } | null = null;
  private strikers: ReadonlyMap<string, number> = new Map();
  private gazes(): void {
    const v = this.view; if (this.o.her.rests !== true || v === null) return; if (this.happens !== null && this.now > this.happens.until) this.happens = null;
    if (this.fate !== null) { const next = new Map<string, number>(); for (const e of this.fate.end.events) if ((goesIn(e) || e.t === "block") && e.by != null && e.rib != null && !next.has(e.by)) next.set(e.by, e.rib); this.strikers = next; }
    const id = this.onto ?? this.hot, near = this.happens?.at() ?? (this.grab !== null ? this.mouse : id !== null && this.pos.has(id) ? this.p(id) : null), spot = (p: Spot): Spot => ({ x: Math.round(p.x / 4) * 4, y: Math.round(p.y / 4) * 4 });
    const sees: Sees = { near: near === null ? null : spot(near), ships: [...this.strikers.keys(), ...v.foes.flatMap((f) => (this.strikers.has(f.id) ? [] : [f.id]))].flatMap((id) => { const rib = this.strikers.get(id); return foeOf(v, id) === undefined ? [] : [{ id, at: spot(this.p(id)), ...(rib === undefined ? {} : { onto: spot(this.rib(rib)) }) }]; }), all: this.entry === null ? null : spot(this.p(this.entry.id)) }, key = JSON.stringify(sees);
    if (key !== this.eyed) { this.eyed = key; this.o.her.tell({ sees }); }
  }
  private shines(): void { if (this.o.her.rests !== true) return; const all = [...this.kindled].map((q) => q.join(" ")).sort().join(); if (all !== this.shone) { this.shone = all; this.o.her.tell({ lights: Object.fromEntries(this.kindled) }); } this.kindled = new Map(); }
  /** From the place before a rib down to that rib, as a path. */
  private belongs(t: CanvasRenderingContext2D, rib: number, s: Spot): void { const z = this.z, p = this.rib(rib); t.moveTo(s.x, s.y + 40 * z); t.lineTo(p.x, p.y - 36 * z); t.moveTo(p.x + 58 * z, p.y); t.ellipse(p.x, p.y, 58 * z, 36 * z, 0, 0, 7); }
  /** What has come out: a ring for each act, as the ring of a ship, with its sign in it, its number in the gap at the top and its name beside it. The one that is meant is whole, blue and a little larger (asked for so by the owner, 2026-12-27: "circular rather than rectangular b/c everything else you grab is a circle"). */
  private drawsPop(t: CanvasRenderingContext2D, v: Fight): void {
    const went = this.popWent, out = this.pop ?? went?.pop ?? null; if (out === null || this.busy) return; const { z, phone } = this, past = this.o.calm ? 1 : Math.min(1, (this.now - (this.pop !== null ? this.popSince : went!.since)) / 0.1), how = this.pop !== null ? 1 - (1 - past) ** 2 : 1 - past; if (this.pop === null && how <= 0) return;
    const px = this.popPx, hot = this.pop === null ? -1 : this.chosen(out), ink = C.chalk, paper = "rgba(13,23,25,.93)"; t.save(); t.lineJoin = "round"; t.lineCap = "butt"; t.globalAlpha *= how;
    t.strokeStyle = `rgb(${FIELD.ours})`; t.lineWidth = 3; t.beginPath(); t.arc(out.hand.x, out.hand.y, 24 * z, 0, 7); t.stroke();
    out.choices.forEach((c, i) => {
      const q = out.rings[i]!, lit = i === hot, harm = this.hurts(c.move), r = q.r * (lit ? 1.1 : 1) * (0.5 + 0.5 * how), x = out.at.x + (q.x - out.at.x) * how, y = out.at.y + (q.y - out.at.y) * how, color = `rgb(${harm ? FIELD.harm : FIELD.ours})`, words = this.popWords(c), says = words.under ? "" : c.says, high = 1.12 * px;
      t.fillStyle = paper; t.beginPath(); /* its line has a pale edge, as a ship's ring has: on a dark ship the strokes were not seen */ t.arc(x, y, r + (lit ? 5 : 3.6), 0, 7); t.fill(); t.font = font(high); const gap = says === "" ? 0 : (t.measureText(says).width / 2 + 5) / r, from = -Math.PI / 2 + gap, to = 1.5 * Math.PI - gap, wide = lit ? 5 : 2.6;
      if (lit) { t.strokeStyle = color; t.lineWidth = wide; t.beginPath(); t.arc(x, y, r, from, to); t.stroke(); } else { const n = Math.max(8, Math.round((r * (to - from)) / 15)), one_ = (to - from) / n; t.strokeStyle = ink; t.lineWidth = wide; for (let k = 0; k < n; k++) { t.beginPath(); t.arc(x, y, r, from + (k + 0.14) * one_, from + (k + 0.86) * one_); t.stroke(); } }
      const big = 0.98 * r, a = handOf(v, c.of), f = foeOf(v, c.of), of = f?.kind ?? (thingOf(v, c.of)?.kind === "wreck" ? thingOf(v, c.of)!.of : null), im = of == null ? null : outline(of, 1.35 * r, /* its picture is made beside the page, and there dark is dark */ lit ? color : inked ? "#26212c" : ink);
      if (im !== null) { const tall = (1.35 * r * im.height) / im.width; t.drawImage(im, x - 0.675 * r, y - tall / 2, 1.35 * r, tall); }
      else if (c.move.verb === "pass") { /* two hands: one comes and one goes */ t.save(); t.globalAlpha *= 0.38; lay(t, [{ icon: "holds" }], { x: x + 0.3 * r, y: y - 0.2 * r }, 0.8 * r, "center", ink); t.restore(); lay(t, [{ icon: "holds" }], { x: x - 0.22 * r, y: y + 0.16 * r }, 0.8 * r, "center", lit ? color : ink); }
      else lay(t, [{ icon: a !== undefined ? "clasps" : isWound(c.of) ? "bleeds" : "box" }], { x, y }, big, "center", lit ? color : ink);
      if (says !== "") { t.save(); if (says === NOTHING) t.globalAlpha *= 0.6; write(t, says, x, y - r, high, lit && says !== NOTHING ? color : "#ffffff"); t.restore(); }
      /* what lies under them is paler, without an edge: on the blow of the next ship they were hard to read (2026-12-27) */ const under = this.wordRoom({ x, y, r }, out.side, c); t.fillStyle = "rgba(13,23,25,.26)"; for (const by of [9, 5, 1]) { t.beginPath(); t.roundRect(under.x - under.w / 2 - by, under.y - under.h / 2 - by, under.w + 2 * by, under.h + 2 * by, by + 4); t.fill(); }
      words.lines.forEach((line, k) => write(t, line, x + out.side * (r + 7), y + (k - (words.lines.length - 1) / 2) * 1.02 * px, px, lit ? color : "#ffffff", out.side === 1 ? "left" : "right"));
    });
    t.restore();
  }
  /** The number each hand has for this turn, 1 to 9 and 0 for the tenth: from left to right, and where there are more than ten those that are free as it begins come first. In a chain of nine hands the free ones had none, just when they were wanted (2026-12-27). */
  private readonly keyIds: { turn: number; ids: (string | undefined)[] } = { turn: -1, ids: [] };
  private keyRow(v: Fight): readonly (Hand | undefined)[] {
    const row = this.keyIds; if (row.turn !== v.turn || !row.ids.some((id) => handOf(v, id ?? null) !== undefined)) { row.turn = v.turn; row.ids = (v.arms.length > 10 ? [...v.arms.filter((a) => a.on === null), ...v.arms.filter((a) => a.on !== null)] : v.arms).map((a) => a.id); }
    for (const a of v.arms) if (!row.ids.includes(a.id)) { const free = row.ids.findIndex((id) => handOf(v, id ?? null) === undefined); if (free < 0) row.ids.push(a.id); else row.ids[free] = a.id; }
    return row.ids.slice(0, 10).map((id) => handOf(v, id ?? null));
  }
  private byNumber(n: number): Hand | undefined { return this.view === null ? undefined : this.keyRow(this.shown?.see ?? this.view)[n - 1]; }
  /** Where the small card lies, so that the list keeps off it. */
  cardLies: { readonly left: number; readonly top: number; readonly right: number; readonly bottom: number } | null = null;
  /** Whether the hands show their numbers: to whoever has pressed one, at a keyboard. */
  private get showsKeys(): boolean { return known(BY_KEYS) && !this.phone && !this.finger; }
  /** The numbers of her hands as the keys they are, each at its wrist, across from its grip; and beside the pointer, once it rests on something, what each of them would do there. */
  private keycaps(t: CanvasRenderingContext2D, v: Fight): void {
    if (!FIELDS || !this.trial || !this.showsKeys || this.busy || leads()) return; const z = this.z, px = Math.max(12, 14 * z), /* light in this file is dark on the page (client/ink/): they are black keys with white numbers */ cap = (n: number, x: number, y: number): void => { const h = 0.72 * px; t.fillStyle = "#fbf3e2"; t.strokeStyle = "#231f1a"; t.lineWidth = 1.5; t.beginPath(); t.roundRect(x - h, y - h, 2 * h, 2 * h, 0.25 * px); t.fill(); t.stroke(); t.font = font(px); t.fillStyle = "#231f1a"; t.textAlign = "center"; t.textBaseline = "middle"; t.fillText(String(n), x, y + 0.04 * px); };
    t.save(); this.keyRow(v).forEach((a, i) => { if (a === undefined) return; if (this.drags(a.id)) return; const p = this.p(a.id), s = this.palm(a.id), at = a.on === null ? { x: p.x + 1.3 * s, y: p.y - 0.9 * s } : (this.arms.plus?.(a.id, 0) ?? null); if (at !== null) cap((i + 1) % 10, at.x, at.y); });
    const key = this.grab !== null || this.mouse.x < 0 ? "" : `${Math.round(this.mouse.x / 6)} ${Math.round(this.mouse.y / 6)}`; if (key !== this.rests_.key) this.rests_ = { key, since: this.now };
    if (key !== "" && this.now - this.rests_.since > 0.18) {
      const { rules } = this.o, all = this.keyRow(v).flatMap((a, i) => { if (a === undefined) return []; const q = this.offer(a); return q === null || q.move === null ? [] : [{ n: i + 1, m: q.move, asks: q.asks, named: q.says, free: a.on === null }]; }).toSorted((a, b) => Number(b.free) - Number(a.free) || a.n - b.n).filter((q, i, them) => /* the ship that five hands hold is set down once */ them.findIndex((x) => x.m.key === q.m.key) === i), says = this.guesses.says; let asked = 0;
      const lines = all.flatMap(({ n, m, asks, named }) => { if (named !== undefined) return [{ n, text: named }]; if (asks !== undefined) return [{ n, text: asks.map((c) => c.title).join(" / ") }]; let text = says.get(m.key); if (text === undefined && asked++ === 0) { const then = tries(rules, this.shown!.see, this.shown!.since, m.key); says.set(m.key, (text = effect(m, this.asIs, then, then.state.over === null ? rules.ends(then.state) : null, rules, {}) || (WORDS[m.verb]?.({ key: "", on: m.to, move: m }) ?? ""))); } return text === undefined || text === "" ? [] : [{ n, text }]; });
      if (lines.length > 0) {
        const size = Math.max(14, 16 * z), row = 1.5 * size; t.font = font(size); const w = Math.max(...lines.map((q) => t.measureText(q.text).width)) + 3.2 * size, h = row * lines.length + 0.6 * size, card = this.cardLies, /* next to the small card, on the side away from the pointer */ p = card !== null ? { x: Math.max(6, Math.min(this.w - w - 6, card.left > this.mouse.x ? card.left : card.right - w)), y: card.bottom + 6 + h < this.h - 6 && !(card.bottom < this.mouse.y && card.left < this.mouse.x && card.right > this.mouse.x) ? card.bottom + 6 : Math.max(this.bar + 6, card.top - 6 - h) } : this.beside({ ...this.mouse, r: 34 * z }, w, h, /* off her blood, the lights of the city and Undo: it lay on both */ [0, 1, 2, 3, 4, 5].flatMap((i) => [40, 110, 180].map((x) => ({ x: x * z, y: this.h - (40 + 75 * i) * z, r: 40 * z }))).slice(0, v.battle === undefined ? 9 : 18), null, true);
        t.fillStyle = "rgba(13,23,25,.96)"; t.beginPath(); t.roundRect(p.x, p.y, w, h, 5); t.fill(); t.lineWidth = 1.5; t.strokeStyle = C.chalk; t.stroke(); lines.forEach((q, i) => { const y = p.y + 0.3 * size + (i + 0.5) * row; cap(q.n % 10, p.x + 1.1 * size, y); write(t, q.text, p.x + 2.3 * size, y, size, "#ffffff", "left"); });
      }
    }
    t.restore();
  }
  private rests_: { readonly key: string; readonly since: number } = { key: "", since: 0 };
  /** Whoever brings a hand to another sees that the two would hang together: a thin line goes over to it until it is let go of (the owner, 2026-12-27: "some crazy combo strat that's just hands holding hands"). At rest the hands themselves show it. */
  private links_(t: CanvasRenderingContext2D, v: Fight): void {
    const { grab, z } = this, m = grab === null ? null : this.over(), up = m === null || !TAKES_HOLD.has(m.verb) || handOf(v, m.to) === undefined ? undefined : handOf(v, grab!.hand); if (up === undefined) return;
    const palm = (id: string): Spot => this.drawn.get(id)?.palm ?? this.p(id), p = palm(up.id), q = palm(m!.to!); t.save(); t.lineCap = "round"; for (const [wide, color] of [[5, C.chalk], [2.4, `rgb(${FIELD.ours})`]] as const) { t.strokeStyle = color; t.lineWidth = wide * z; t.beginPath(); t.moveTo(p.x, p.y); t.lineTo(q.x, q.y); t.stroke(); } t.restore();
  }
  /** What the hand of a field would grip with, once the one that is up is on it: "→19". */
  private gets(m: Move): string {
    const q = this.grounds; if (q === null || q.up.what !== "gift" || handOf(q.see, m.to) === undefined) return "";
    let says = q.gets.get(m.key); if (says === undefined) { const { rules } = this.o, a = handOf(q.see, m.to)!, then = this.doneBy(m.key), b = handOf(then, a.id), was = rules.power(q.see, a), is = b === undefined ? was : rules.power(then, b); q.gets.set(m.key, (says = is === was ? "" : `→${is}`)); }
    return says;
  }
  /** The fields of what is up: the one under the pointer lit, the others only their edges. */
  private fields(t: CanvasRenderingContext2D, some: readonly Area[], now: Field | null): void {
    const z = this.z, read = [...this.figures(this.view as Fight), ...this.incoming.values(), ...this.readable, ...this.titles((this.view as Fight).foes), ...this.discs, ...[...this.icons, ...this.iconsWere].flatMap((q) => [0.15, 0.5, 0.85].map((k) => ({ x: q.x + k * q.w, y: q.y + q.h / 2, r: q.h / 2 + 3 * z })))].map((q) => ({ r: 18 * z, ...q })); t.save(); t.lineJoin = "round";
    const free = new Map((this.view as Fight).arms.flatMap((a) => (a.on === null && !this.drags(a.id) ? [a.id, `place${(a as { readonly at?: number }).at}`].map((id) => [id, this.p(a.id)] as const) : []))), round = Math.max(/* they may pass one another as the row closes up */ 20 * z, Math.min((this.phone ? 30 : 52 * z), ...[...free.values()].flatMap((q, i, all) => all.slice(i + 1).flatMap((b) => (b.x === q.x ? [] : [0.5 * Math.hypot(b.x - q.x, b.y - q.y) - 1])))));
    for (const { field, edges, word, room } of some.toSorted((a, b) => Number(a.field.key === now?.key) - Number(b.field.key === now?.key))) {
      const lit = field.key === now?.key, m = field.move, harm = m !== null && this.hurts(m), color = harm ? FIELD.harm : field.key === "drop" ? FIELD.none : FIELD.ours, path = new Path2D(), /* a hand that hangs there has a ring round it, as everything else that one takes hold of (asked for so by the owner, 2026-12-27) */ hangs = m === null ? undefined : (free.get(m.to ?? "") ?? (/^place/.test(m.to ?? "") ? (this.spot(m) ?? undefined) : undefined)); if (hangs !== undefined) path.arc(hangs.x, hangs.y, round, 0, 7); else for (const line of edges) { line.forEach((q, i) => (i === 0 ? path.moveTo(q.x, q.y) : path.lineTo(q.x, q.y))); path.closePath(); }
      if (m === null && !lit) continue;
      t.save(); t.clip(path, "evenodd"); t.globalAlpha = m === null ? 0.5 : 1;
      t.fillStyle = `rgba(${m === null ? FIELD.none : color},${lit ? 0.2 : 0.05})`; t.fill(path, "evenodd"); t.lineWidth = (lit ? 7 : 2.4) * Math.max(0.6, z); t.strokeStyle = `rgba(${m === null ? FIELD.none : color},${lit ? 0.95 : 0.4})`; t.stroke(path); t.restore();
      // What it is, where nothing is brought to it yet: what comes of it is said at the pointer then.
      const gains = m === null ? "" : this.gets(m), says = lit || m === null || /* where something is to be chosen, only that has words */ (this.pop !== null && Math.hypot(word.x - this.pop.at.x, word.y - this.pop.at.y) < (this.phone ? 204 : 315)) ? "" : gains || (field.key === "drop" ? (this.grounds !== null && (foeOf(this.grounds.see, this.grounds.up.own ?? this.grounds.up.id) !== undefined || isWound(this.grounds.up.own ?? "")) ? "Let go" : "Drop it") : (m.verb === "use" ? this.useOf(m.who) : (WORDS[m.verb]?.(field) ?? ""))), px = (gains === "" ? 1 : 1.5) * (this.phone ? 12 : Math.max(15, 18 * z)); if (says !== "") {
        t.save(); t.font = font(px); const half = t.measureText(says).width / 2, bay = /^r(\d)$/.exec(field.key), from = bay === null ? word : { x: this.frontOf(Number(bay[1])).x, y: word.y };
        // Clear of all that is read there already.
        const at = field.key === "drop" ? [0.5, 0.42, 0.58, 0.34, 0.66, 0.26].map((x) => ({ x: x * this.w, y: this.h - (this.phone ? 11 : 26 * this.k) })).find((p) => edges.some((line) => within(line, p)) && read.every((q) => Math.abs(q.x - p.x) > half + q.r || Math.abs(q.y - p.y) > 0.4 * px + q.r)) : half > 1.05 * room ? undefined : [0, 1, -1, 2, -2, 3, -3].flatMap((j) => (bay === null ? [0, 1, -1, 2, -2] : [0]).map((i) => ({ x: from.x + 0.8 * i * half, y: from.y + 1.1 * j * px }))).find((p) => edges.some((line) => within(line, p)) && read.every((q) => Math.abs(q.x - p.x) > half + q.r || Math.abs(q.y - p.y) > 0.7 * px + q.r));
        if (at !== undefined) { t.globalAlpha = 0.85; write(t, says, at.x, at.y, px, field.key === "drop" ? C.chalk : `rgb(${color})`); } t.restore();
      }
    }
    t.restore();
  }
  /** Where what is held may go, or, quieter, what is pointed at. */
  private places(t: CanvasRenderingContext2D, focus: string | null, over = false): void {
    if (!over) { this.named.length = 0; this.calls.clear(); this.framed.clear(); this.gainedWas = this.gained; this.gained = new Map(); }
    if (this.busy) return;
    if (over) for (const { lines, wide, x, y, px } of this.gained.values()) {
      // On a ground of their own: they stand over arms too (asked for so, 2026-12-24).
      const high = (1.05 * lines.length + 0.25) * px; t.fillStyle = "rgba(13,23,25,.8)"; t.beginPath(); t.roundRect(x - wide / 2, y - high / 2, wide, high, 0.4 * px); t.fill();
      lines.forEach((q, i) => write(t, q.text, x, y + (i - (lines.length - 1) / 2) * 1.05 * px, px, q.color));
    }
    const id = this.grab?.by ?? focus, byField = this.ground !== null; if (byField && !over) this.fields(t, this.areas, this.nevermind() || (this.pop !== null && this.chosen(this.pop) !== ELSE) ? null : this.field);
    const { visit } = this; if (visit !== null && !over) this.fields(t, (visit.areas ??= areas(visit.g, visit.up, this.bar, this.phone ? 5 : 8)), visit.at === null || visit.at.y < this.bar ? null : fieldAt(visit.g, visit.up, visit.at));
    if (id === null) return;
    const dim = this.grab === null ? 0.4 : 1, all = this.legalFor(id), struck = this.targets(this.view as Fight), up = handOf(this.view as Fight, id), fits = up !== undefined && this.o.rules.forHand(up);
    const carries = this.trial && this.grab !== null && (this.grab.alone || (foeOf(this.view as Fight, this.grab.id) ?? thingOf(this.view as Fight, this.grab.id)) !== undefined); if (carries && !over) this.opensBays(t, this.isStowed(id) ? this.standsAt(id, all) : all);
    if (this.trial && this.grab !== null && !over) { this.opensUp(t); this.lightsCargo(t); for (const face of this.aboard()) { const { r, ...at } = this.faceAt(face)!; lay(t, [{ face }], at, (1.5 * r) / HIGH); } }
    const loose = carries ? this.freesAt(all) : NOWHERE;
    // The bays that the words of a hand speak of, while it is pointed at, whether anything stands there or not (asked for so, 2026-12-24).
    if (this.trial && !carries && !over && focus !== null && up !== undefined && focus === up.id) for (const rib of this.o.rules.bays?.(this.view as Fight, focus) ?? []) { this.frames(t, rib, "spoken"); if (this.before(this.asIs, rib) === null) this.framed.add(rib); }
    // Pointed at, what a hand has shows the open bays that are hit: a wreck stayed in the hand beside one, and nothing said that it could stand there (asked for so, 2026-12-24).
    const shows = this.trial && this.grab === null && all.some((m) => m.verb === "put"); if (shows && !over) this.opensBays(t, all.filter((m) => m.verb === "put" && m.to !== null && struck.has(+m.to.slice(1)) && this.before(this.asIs, +m.to.slice(1)) === null));
    // The rib that is struck is the brightest, also beside the one under the hand (asked for so, 2026-12-23).
    if (this.o.her.rests === true && this.grab !== null && all.some((m) => /^r\d$/.test(m.to ?? ""))) for (const r of struck) if (!loose.has(r)) this.kindles(`rib:${r}`, this.column(this.mouse) === r ? 1 : 0.85);
    for (const m of all) {
      if (byField && (over || m.key !== this.aimed)) continue;
      const s = this.goal(m), twins = !byField && m.to !== null && all.some((q) => q.to === m.to && q.verb !== m.verb);
      // Two things that can be done to one hand: their places lie on her arms, and not behind them (a stranger looked for "Hold this hand" eleven times, 2026-12-22).
      const front = this.grab !== null && twins && this.onto === m.to && m.key !== this.aimed && handOf(this.view as Fight, m.to as string) !== undefined;
      if (s === null) continue;
      const names = !byField && (this.flung(m) || twins) && (handOf(this.view as Fight, m.to as string) === undefined || (this.grab !== null && this.onto === m.to)), px = this.phone ? 12 : Math.max(16, 20 * this.z), name = names ? called(m, this.view as Fight, this.o.rules) : "";
      // Its room is taken at once, though it is written later: the numbers of her hands keep off it.
      if (names && !over) this.calls.set(m.key, { x: s.x, y: this.row(t, name, px, s), w: 0, h: 0.85 * px });
      if (front !== over) continue;
      if (m.to === null) {
        if (this.grab === null) continue;
        t.save(); t.globalAlpha = m.key === this.aimed ? 1 : 0.5; t.strokeStyle = m.key === this.aimed ? "#ffffff" : C.bone; t.lineWidth = 2.4 * this.z; t.setLineDash([7 * this.z, 9 * this.z]); t.beginPath(); t.arc(s.x, s.y, 46 * this.z, 0, 7); t.stroke(); t.restore();
        continue;
      }
      if (m.verb === "stow") { if (this.grab !== null) this.opensTo(t, m); continue; }
      /* half of what it was, so that the eye goes to the one that is struck (asked for so, 2026-12-23) */ if ((carries || shows) && m.verb === "put") { if (!loose.has(+m.to.slice(1))) this.kindles(`rib:${m.to.slice(1)}`, m.key === this.aimed ? 0.3 : 0.12); continue; }
      const hot = m.key === this.aimed, { verb, to } = m, harm = ["throw", "strike"].includes(verb) || to[0] === "f", z = this.z, hand = verb === "pass" ? undefined : handOf(this.view as Fight, to), lights = hand !== undefined && up !== undefined && (fits || this.o.rules.orders(this.view as Fight, up, hand));
      /* no ring on each of the hands that hold a ship */ if (!hot && !lights && this.trial && this.grasped(handOf(this.view as Fight, to)?.on ?? null) !== undefined) continue;
      t.save(); const back = this.plainly(to); t.globalAlpha = (hot ? 1 : 0.62) * dim * back; t.strokeStyle = hot ? "#ffffff" : harm ? "#f2b7a6" : C.lagoon; t.lineWidth = (hot ? 5 : 2.4) * z;
      // One whose gift is for a hand: the hands light up for it, and all else it can take hold of steps back (asked for so, 2026-12-23).
      if (fits && !hot) { t.globalAlpha = (lights ? 1 : 0.3) * dim * back; if (lights) { t.strokeStyle = C.lamp; t.lineWidth = 4 * z; } }
      if ((carries || (this.trial && this.grab !== null && !fits)) && m.verb !== "strike") { t.strokeStyle = hot ? "#ffffff" : TAKES.line; t.lineWidth = (hot ? 5 : 3) * z; t.globalAlpha = back; } else if (!hot && !lights) t.setLineDash([7 * z, 9 * z]);
      t.beginPath();
      // A hand that takes hold of a bay itself shows the ones it can have, in the green of what a bay gives (asked for so, 2026-12-24).
      if (/^r\d$/.test(to) && this.o.her.rests === true && this.trial && !over) { t.save(); t.globalAlpha = back; t.setLineDash([]); this.frames(t, Number(to.slice(1)), hot ? "into" : this.grab === null ? "spoken" : "gives"); t.restore(); t.beginPath(); }
      if (/^r\d$/.test(to) && this.o.her.rests === true) this.kindles(`rib:${to.slice(1)}`, this.grab === null ? 0.2 : /* half of what it was, so that the eye goes to the one that is struck (asked for so, 2026-12-23) */ hot ? 0.3 : 0.12);
      else if (/^r\d$/.test(to)) {
        // A rib that a hand takes hold of itself is marked on her belly too, where its wound would be: that and the place above it are one goal (2026-12-22).
        const rib = Number(to.slice(1)), up = this.frontOf(rib), itself = verb !== "put";
        t.roundRect(up.x - 58 * z, up.y - 40 * z, 116 * z, 80 * z, 12 * z);
        if (itself) this.belongs(t, rib, up);
        // Plain against her fins, and lit with its rib while what is held is over any of it.
        if (this.grab !== null) { t.globalAlpha = 1; t.fillStyle = hot ? "rgba(255,210,122,.34)" : "rgba(9,16,18,.38)"; t.fill(); t.strokeStyle = hot ? C.lamp : C.bone; t.lineWidth = (hot ? 5 : 3) * z; }
        if (hot && !itself) this.belongs(t, rib, up);
      }
      else if (this.o.her.rests === true && this.isStowed(to)) { /* what a hand can take out of her is framed as the cubicles are that take what is carried (asked for so, 2026-12-24) */ const p = this.trial && this.grab !== null && !hot ? this.o.her.place(this.liesAt(to) ?? "") : null; if (p?.wide !== undefined && p.high !== undefined) { t.globalAlpha = (fits ? 0.3 : 1) * back; t.roundRect(p.x - p.wide / 2 - 3 * z, p.y - p.high / 2 - 3 * z, p.wide + 6 * z, p.high + 6 * z, 4 * z); } this.kindles(this.liesAt(to) ?? undefined, hot ? 1 : this.grab === null ? 0.2 : 0.35); if (this.trial && hot && this.grab !== null && !over) this.comesTo(t, m); }
      else if (thingOf(this.view as Fight, to)?.home != null) t.roundRect(s.x - 36 * this.k, s.y - 25 * this.k, 72 * this.k, 50 * this.k, 4 * this.k);
      else if (!byField) t.arc(s.x, s.y, isWound(to) ? 58 * z : s.r - 5 * z, 0, 7);
      /* a place with no hand in it says what it is, as one with a hand does */ if (verb === "sit" && !(this.view as Fight).arms.some((a) => `place${(a as { at?: number }).at}` === to)) { const its = this.o.rules.arm(this.view as Fight, { ...up!, at: Number(to.slice(5)) } as Hand); if (its !== null) { t.save(); t.setLineDash([]); write(t, its.name, s.x, s.y, this.fits(its.name, fine(this.phone, z), 1.7 * s.r), C.lagoon, "center", "sans"); t.restore(); t.beginPath(); t.arc(s.x, s.y, s.r - 5 * z, 0, 7); } }
      // Dark under light, so that it stands out from skin and from the sky; never filled, as a number may stand in it.
      if (over && s.r < 45 * z) { t.globalAlpha = 1; t.strokeStyle = "rgba(9,16,18,.75)"; t.lineWidth = 9 * z; t.setLineDash([]); t.stroke(); t.strokeStyle = hot ? "#ffffff" : C.lamp; t.lineWidth = (hot ? 5 : 3.6) * z; }
      t.stroke(); t.setLineDash([]);
      // A container taken from her back stands before the rib it lay at: which one that is shows before it is let go of (asked for so by the lead, 2026-12-22).
      const stands = hot && this.grab !== null && thingOf(this.view as Fight, to)?.home != null ? thingOf(this.outlook?.then ?? (this.view as Fight), to)?.rib : null;
      if (stands != null && this.o.her.rests === true) { this.kindles(`rib:${stands}`, struck.has(stands) ? 1 : 0.3); this.comes(t, to, this.frontOf(stands)); }
      else if (stands != null) { const at = this.frontOf(stands); t.strokeStyle = C.lamp; t.fillStyle = "rgba(255,210,122,.34)"; t.beginPath(); t.roundRect(at.x - 58 * z, at.y - 40 * z, 116 * z, 80 * z, 12 * z); t.fill(); this.belongs(t, stands, at); t.stroke(); this.comes(t, to, at); }
      // Two things to do at one place: each has its name, over it or under it. Of a hand they are named when it is the one that is meant: there are many hands.
      const call = this.calls.get(m.key);
      if (names && call !== undefined) {
        t.font = font(px); this.calls.set(m.key, { ...call, w: this.grab === null ? 0 : t.measureText(name).width / 2 + 8 * z });
        write(t, name, s.x, call.y, px, hot ? "#ffffff" : C.chalk);
      }
      t.restore();
    }
  }
  /** The bays before which this can stand once a hand has it. */
  private standsAt(id: string, all: readonly Move[]): readonly Move[] {
    const { see } = this.shown as Shown, by = all.find((m) => m.verb === "grab"), { rules } = this.o; if (by === undefined || thingOf(see, id) === undefined) return all;
    if (this.stands_?.see !== see || this.stands_.id !== id) { const then = this.doneBy(by.key), own = thingOf(then, id)?.rib; this.stands_ = { see, id, all: Array.from({ length: RIBS }, (_, rib) => ({ key: `put:${id}:${rib}`, verb: "put", who: id, to: `r${rib}` })).filter((m, rib) => rib === own || rules.can(then, m.key)) }; }
    return this.stands_.all;
  }
  private stands_: { readonly see: Fight; readonly id: string; readonly all: readonly Move[] } | null = null;
  /** Each bay that what is carried can stand before, as a frame as wide as the bay in the row where it will stand: all in one quiet light, brighter where a blow comes down, with the number of that in it, and the brightest round what stands there now (asked for so, 2026-12-24: "we should show highlights of the acceptable positions"). */
  private opensBays(t: CanvasRenderingContext2D, all: readonly Move[]): void {
    const puts = all.filter((m) => m.verb === "put" && m.to !== null), into = this.placed === null ? undefined : puts.find((m) => m.key === this.aimed), struck = this.targets(this.asIs), seats = this.seatsOf(puts), own = this.grab === null || puts[0] === undefined ? undefined : (foeOf(this.asIs, puts[0].who) ?? thingOf(this.asIs, puts[0].who))?.rib;
    // Dragged past them, each of the bays on the way says what the ship loses there, and the last one how it ends (Keelhaul: asked for so, 2026-12-24).
    const way = into === undefined ? [] : this.pastBays(into); this.onTheWay(t, way);
    // Where it stands already it may stand as well, and where a caught ship comes loose by it there is no frame (asked for so, 2026-12-24). One that is dragged there has been squeezed at every bay, and that is worth its coming loose.
    for (const { rib, hot } of [...puts.map((m) => ({ rib: Number(m.to!.slice(1)), hot: m === into })), ...(own == null ? [] : [{ rib: own, hot: false }])]) {
      const at = seats.get(rib); if (at !== undefined && at.loose.length > 0 && !at.drags) continue;
      const said = this.grab === null ? [] : (at?.gives ?? []).filter((q, i, all) => all.findIndex((r) => r.says === q.says) === i);
      // What will not last is no gain: its words are a warning, and its bay stays in the quiet light (asked for so, 2026-12-24).
      this.frames(t, rib, hot ? "into" : said.some((q) => !q.ends) ? "gives" : struck.has(rib) ? "struck" : "open", struck.has(rib));
      if (!hot && this.before(this.outlook?.then ?? this.asIs, rib) === null) this.framed.add(rib);
      if (said.length > 0 && !way.some((q) => q.rib === rib)) this.gained.set(rib, this.gainAt(t, rib, said));
    }
  }
  /** The bays a ship is dragged past if it is let go of now, each with what it loses there. Empty: it is only set down. */
  private pastBays(m: Move): readonly { readonly rib: number; readonly says: Seating["gives"] }[] {
    const { then, tried } = this.look(), way: { rib: number; n: number }[] = [];
    for (const e of tried) if (e.t === "haul" && typeof e.rib === "number") way.push({ rib: e.rib, n: 0 }); else if (e.t === "hurt" && e.id === m.who && way.length > 0) way.at(-1)!.n += e.n ?? 0;
    const ship = foeOf(then, m.who), ends = ship === undefined ? "Breaks" : ship.rib === null ? "Comes loose" : null;
    return way.map(({ rib, n }, i) => ({ rib, says: [{ arm: m.who, says: `−${n}`, ends: false }, ...(ends !== null && i === way.length - 1 ? [{ arm: m.who, says: ends, ends: ship !== undefined }] : [])] }));
  }
  /** A bay that the words of a hand would speak of once what is under the hand now is done, and don't yet: the last container leaves it, and a Gullet could swallow there. It has its frame before the hand lets go, and what the ship in that hand would have of it (asked for so, 2026-12-24). */
  private opensUp(t: CanvasRenderingContext2D): void {
    const { rules } = this.o, { then, key } = this.look(); if (key === null) return;
    for (const a of then.arms) {
      const was = rules.bays?.(this.asIs, a.id) ?? [], news = handOf(this.asIs, a.id) === undefined ? [] : (rules.bays?.(then, a.id) ?? []).filter((rib) => !was.includes(rib)), ship = foeOf(then, a.on);
      for (const rib of news) {
        const gives = ship === undefined ? [] : (rules.seats?.(then, ship.id).find((q) => q.rib === rib)?.gives.filter((q) => q.arm === a.id) ?? []);
        const free = this.before(then, rib) === null; this.frames(t, rib, "gives", false, /* no veil over the ship that stands there */ !free); if (free) this.framed.add(rib); if (gives.length > 0) this.gained.set(rib, this.gainAt(t, rib, gives));
      }
    }
  }
  private frames(t: CanvasRenderingContext2D, rib: number, how: "open" | "struck" | "gives" | "into" | "spoken", hit = false, bare = false): void {
    const z = this.z, { x, y, wide, high } = this.bayAt(rib), [fill, line, width] = { open: [TAKES.fill, TAKES.line, 1.5], struck: [TAKES.bright, TAKES.edge, 2.4], gives: [hit ? TAKES.bright : GAINS.fill, GAINS.line, 3], into: [TAKES.bright, "#ffffff", 3], spoken: [GAINS.quiet, GAINS.edge, 2] }[how] as [string, string, number];
    t.save(); t.beginPath(); t.roundRect(x - wide / 2, y - high / 2, wide, high, 4 * z); t.fillStyle = fill; if (!bare) t.fill(); /* the bay that is struck is the brightest, beside one that gives something too (asked for so, 2026-12-23) */ if (hit && how !== "into") { t.shadowColor = line; t.shadowBlur = 16 * z; } t.lineWidth = width * z; t.strokeStyle = line; t.stroke(); t.restore();
  }
  /** What may be had at each bay for what is carried, by the bay. */
  private seatsOf(puts: readonly Move[]): ReadonlyMap<number, Seating> { return new Map((puts[0] === undefined ? [] : (this.o.rules.seats?.(this.asIs, puts[0].who) ?? [])).map((q) => [q.rib, q])); }
  private freesAt(all: readonly Move[]): ReadonlySet<number> { return new Set([...this.seatsOf(all.filter((m) => m.verb === "put")).values()].flatMap((q) => (q.loose.length > 0 ? [q.rib] : []))); }
  /** What is to be had at a bay in its two or three words, over its frame or under it, on no number and no name (asked for so, 2026-12-24). */
  private gained = new Map<number, { readonly lines: readonly { readonly text: string; readonly color: string }[]; readonly wide: number; readonly x: number; readonly y: number; readonly px: number }>();
  /** Those of the picture before: words stay where they are as long as nothing comes under them. */
  private gainedWas: typeof this.gained = new Map();
  private gainAt(t: CanvasRenderingContext2D, rib: number, says: Seating["gives"]) {
    const px = this.phone ? 12 : Math.max(16, 19 * this.z), { x, y, wide, high } = this.bayAt(rib), /* so wide that it doesn't reach the next bay's */ room = Math.max(wide, 0.96 * Math.abs(this.frontOf(1).x - this.frontOf(0).x)), lines = says.flatMap((q) => fold(t, q.says, room, px, "serif", 700).map((text) => ({ text, color: q.ends ? WARN : GAINS.words }))), /* one line stands above its frame, and more of them higher by as much as they are more */ more = 0.525 * px * (lines.length - 1); t.save(); t.font = font(px); const widest = lines.map((q) => q.text).reduce((a, b) => (t.measureText(b).width > t.measureText(a).width ? b : a)), long = t.measureText(widest).width; t.restore();
    return { lines, wide: long + 0.8 * px, x, y: this.row(t, widest, px, { x, y, r: high / 2 + more }, 0.6 * px + more, this.gainedWas.get(rib)?.y), px };
  }
  /** Where that line stood in the picture before. */
  private wayAt: number | undefined;
  /** What a ship loses at each bay it is dragged past stands in one line over all of them or under them, larger than what a bay gives: it is read from one end to the other (Keelhaul: asked for so, 2026-12-24). */
  private onTheWay(t: CanvasRenderingContext2D, way: ReturnType<Stage["pastBays"]>): void {
    if (way.length === 0) return void (this.wayAt = undefined);
    const px = this.phone ? 15 : Math.max(20, 24 * this.z), step = Math.abs(this.frontOf(1).x - this.frontOf(0).x), bays = way.map((q) => ({ ...q, ...this.bayAt(q.rib) })), { y: mid, high } = bays[0]!, xs = bays.map((q) => q.x);
    const said = bays.map((q) => ({ ...q, lines: q.says.flatMap((s) => fold(t, s.says, 0.96 * step, px, "serif", 700).map((text) => ({ text, color: s.ends ? WARN : GAINS.words }))) })), more = 1.05 * px * (Math.max(...said.map((q) => q.lines.length)) - 1);
    const x = (Math.min(...xs) + Math.max(...xs)) / 2, y = this.row(t, "", px, { x, y: mid, r: high / 2 }, 0.6 * px, this.wayAt, (Math.max(...xs) - Math.min(...xs)) / 2 + 0.3 * step, more), over = y < mid;
    this.wayAt = y - (over ? more : 0) > this.bar + px ? y : undefined;
    for (const { rib, lines, x: at } of said) {
      const [n, ...ends] = lines; if (n === undefined) continue;
      t.save(); t.font = font(px); const wide = Math.max(...lines.map((q) => t.measureText(q.text).width)); t.restore();
      this.gained.set(rib, { lines: over ? [...ends, n] : lines, wide: wide + 0.8 * px, x: at, y: y + (over ? -1 : 1) * 0.525 * px * ends.length, px });
    }
  }
  /** The frame of a bay: as wide as the bay, in the row where what is carried will stand. */
  private bayAt(rib: number): Spot & { readonly wide: number; readonly high: number } { const { top, bottom } = rowIn({ w: this.w, h: this.h }); return { x: this.frontOf(rib).x, y: (top + bottom) / 2, wide: this.o.her.place(`front:${rib}`)?.wide ?? 0.8 * Math.abs(this.rib(1).x - this.rib(0).x), high: bottom - top }; }
  /** The bays whose frame stands empty in this picture: the number of what comes down there stands in it, and not on her armour. */
  private readonly framed = new Set<number>();
  /** A cubicle that is free, while something is held that can go into it: quietly lit; the one it would go into now clearly, with it standing in there, pale (asked for so, 2026-12-23). */
  private opensTo(t: CanvasRenderingContext2D, m: Move, hot = m.key === this.aimed): void { this.lightsRack(t, +m.to!.slice(1), thingOf(this.view as Fight, m.who), hot, this.p(m.who)); }
  /** Before the hand is let go: what is left of each ship that breaks by it, or as this turn ends, and is in a hand of hers then, stands already, pale, in the cubicle that takes it. What nobody will have lights none (asked for so, 2026-12-24). */
  private lightsCargo(t: CanvasRenderingContext2D): void {
    const o = this.outlook, v = this.view as Fight; if (o === null) return;
    const after = o.end?.state ?? o.then, all = [...o.tried, ...(o.end?.events ?? [])].flatMap((e) => { const f = e.t === "break" ? foeOf(v, e.id) : undefined; return f === undefined || e.wreck == null || handsOn(after, e.wreck).length === 0 ? [] : [{ id: e.wreck, kind: "wreck", of: f.kind, x: this.p(f.id).x }]; }), to = this.takesIn(after, all.map((q) => [q.id, q.x]));
    for (const q of all) { const n = to.get(q.id); if (n !== undefined) this.lightsRack(t, n, q, true, { x: q.x, y: -this.h }); }
  }
  private lightsRack(t: CanvasRenderingContext2D, n: number, q: Pick<Thing, "id" | "kind" | "of"> | undefined, hot: boolean, held: Spot): void {
    const p = this.rackAt(n), z = this.z; if (p === undefined) return;
    const edge = 3 * z, /* a wreck stands higher in it than a container */ top = this.upIn(q) * p.high; t.save(); t.beginPath(); t.roundRect(p.x - p.wide / 2 - edge, p.y - top - edge, p.wide + 2 * edge, top + p.high / 2 + 2 * edge, 4 * z); t.fillStyle = hot ? TAKES.bright : TAKES.fill; t.fill();
    /* asked for now, so that it is here when it is set down */ if (q?.kind === "wreck" && this.hulls !== null) piece(q.of ?? "picket", q.id, 2);
    /* pale, and gone where the thing itself is held before it */ const off = Math.min(1, Math.hypot(held.x - p.x, held.y - p.y) / p.wide);
    if (hot && q !== undefined && off > 0.1) { t.save(); t.globalAlpha = (q.kind === "wreck" ? 0.8 : 0.55) * off; t.translate(p.x, p.y); this.stores(t, q, p.wide, p.high, 1); t.restore(); }
    t.lineWidth = (hot ? 3 : 1.5) * z; t.strokeStyle = hot ? "#ffffff" : TAKES.line; t.stroke(); t.restore();
  }
  /** A container that a hand is about to take out of her stands already, pale, where it will be then (asked for so, 2026-12-23). */
  private comesTo(t: CanvasRenderingContext2D, m: Move): void {
    const q = thingOf(this.view as Fight, m.to), rib = q === undefined || q.home === null || this.outlook === null ? null : thingOf(this.outlook.then, q.id)?.rib; if (q?.kind !== "crate" || rib == null) return;
    const p = this.frontOf(rib), { wide, high } = this.blocks, { key, paint } = this.boxed(q.id, wide, high); t.save(); t.translate(p.x, p.y); t.globalAlpha = 0.5; this.bends.draw(t, q.id, key, wide, high, paint, this.now, this.o.calm, this.crushed(q.id));
    t.globalAlpha = 0.8; t.lineWidth = 2 * this.z; t.strokeStyle = C.chalk; t.strokeRect(-wide / 2, -high / 2, wide, high); t.restore();
  }
  /** How far what stands in a cubicle goes up over its middle, in heights of that: a wreck with its torn end as far as it is open, a container half of one, and so does a block of stone, which has no torn end (asked for so, 2026-12-24). */
  private upIn(q: Pick<Thing, "kind" | "of"> | undefined): number { return !inked && q?.kind === "wreck" && this.hulls?.level?.(q.of ?? "picket") !== true ? UP : 0.5; }
  /** Several containers that are one: under the hand, each as large as in her rack; where it stands, all of them in the room of one, and before a bay to both sides beyond that, or five of them were too small to be seen. `room`: so many containers wide; 0 under the hand. */
  private stacks(g: CanvasRenderingContext2D, q: Thing, n: number, wide: number, high: number, room: 0 | 1 | typeof BROAD, light: 0 | 1 | 2): void {
    const size = stackSize(n), stands = room > 0, k = stands ? Math.min(room / size.wide, 1 / size.high) : 1 / CARRIED, paints = this.paintsOf(q, n); g.save(); if (stands) g.translate(0, (-(size.high - 1) * k * high) / 2);
    if (light > 0 && inked) { g.beginPath(); for (const [x, y] of inStack(n)) g.rect((x - 0.48) * k * wide, (y - 0.48) * k * high, 0.96 * k * wide, 0.96 * k * high); ruled(g, (light === 2 ? 3 : 1.6) * this.z, light === 2 ? INKS.blue : INKS.black); } else if (light > 0) { g.shadowColor = light === 2 ? "rgba(255,214,140,1)" : "rgba(255,226,190,.85)"; g.shadowBlur = (light === 2 ? 34 : 24) * this.z * g.getTransform().a; g.fillStyle = "#1a0f16"; for (const [x, y] of inStack(n)) g.fillRect((x - 0.48) * k * wide, (y - 0.48) * k * high, 0.96 * k * wide, 0.96 * k * high); g.shadowColor = "transparent"; g.shadowBlur = 0; }
    stack(g, paints, k * wide, k * high); g.restore();
  }
  /** The paint of each container in it: of those that lay in her as the fight began, their own. */
  private paintsOf(q: Thing, n: number): readonly (string | null)[] { const lay = String(q.memo?.["lay"] ?? "").split(" ").map((it) => it.split(",")[0]!).filter((id) => id[0] === "c"); return Array.from({ length: n }, (_, i) => this.paint(lay[i] ?? (i === 0 ? q.id : `c${parseInt(q.id.slice(1), 10) + 5 * i}`))); }
  /** What stands in a cubicle, about its middle: a container as it is, and of a wreck its broken end, up as it was let down, the rest behind the wall, and darker than a container (asked for so, 2026-12-23); a block of stone whole and level. `light`: how bright that is. */
  private stores(g: CanvasRenderingContext2D, q: Pick<Thing, "id" | "kind" | "of">, wide: number, high: number, light = 0.74): void {
    if (q.kind === "crate") { const whole = thingOf(this.view as Fight, q.id), many = whole === undefined ? 0 : boxesIn(whole); if (whole !== undefined && many > 1) return this.stacks(g, whole, many, wide, high, 1, 0); const { key, paint } = this.boxed(q.id, wide, high); this.bends.draw(g, q.id, key, wide, high, paint, this.now, this.o.calm, this.crushed(q.id)); return; }
    // All of the broken ship is seen, on what is behind her cubicle: cut close and darkened it was a nearly black square (2026-12-26).
    if (inked) { const im = this.hulls === null ? null : piece(q.of ?? "picket", q.id, 2); if (im === null) return; const k = Math.min((1.75 * wide) / im.naturalWidth, (1.75 * high) / im.naturalHeight); g.save(); g.beginPath(); g.rect(-wide / 2, -high / 2, wide, high); g.clip(); g.drawImage(im, -0.5 * im.naturalWidth * k, -0.5 * im.naturalHeight * k, im.naturalWidth * k, im.naturalHeight * k); g.restore(); return; }
    const up = this.upIn(q), whole = up !== UP, im = this.hulls === null ? null : piece(q.of ?? "picket", q.id, 2); g.save(); g.beginPath(); g.rect(-wide / 2, -up * high, wide, (up + 0.5) * high); g.clip(); g.fillStyle = "#0b060c"; g.fillRect(-wide / 2, -up * high, wide, (up + 0.5) * high);
    if (im !== null) { const k = whole ? high / im.naturalHeight : (2.3 * wide) / im.naturalWidth; g.filter = `brightness(${light}) saturate(${0.5 + 0.5 * light})`; if (!whole) { g.translate(-0.36 * wide, 0.34 * wide); g.rotate(-0.86); } g.drawImage(im, -0.5 * im.naturalWidth * k, -0.5 * im.naturalHeight * k, im.naturalWidth * k, im.naturalHeight * k); g.filter = "none"; }
    g.restore();
  }
  /** Where the names of what can be done stand, half as wide and half as high as they are: what is brought to a name is brought to its place. */
  private readonly calls = new Map<string, Spot & { readonly w: number; readonly h: number }>();
  /** How high the name of what can be done at a place stands over it, or under it: where it lies on no number and no other name. */
  private row(t: CanvasRenderingContext2D, name: string, px: number, s: Mark, /** Half the height of it. */ tall = 0.6 * px, /** Where it stood in the picture before. */ was?: number, /** Half as wide as it is, where that is not the name's own. */ side?: number, /** How much more stands over it, which must not lie under the bar. */ above = 0): number {
    const z = this.z, v = this.view as Fight, read = [...this.figures(v), ...v.foes.flatMap((f) => { const q = this.p(f.id), y = q.y + this.radius(f.id) + this.lowName() * z; return [-46, -23, 0, 23, 46].map((x) => ({ x: q.x + x * z, y, r: 15 * z })); }), ...[...this.incoming.values()].map((p) => ({ ...p, r: 24 * z }))];
    t.save(); t.font = font(px); const half = side ?? t.measureText(name).width / 2 + 4 * z; t.restore();
    const all = [0, 1, 2, 3, 4, 5, 6].flatMap((i) => [s.y - s.r - 12 * z - i * 0.9 * px, s.y + s.r + 14 * z + i * 0.9 * px]).filter((y) => y > this.bar + px + above && y < this.h - px);
    const hit = (y: number): number => read.filter((q) => Math.hypot(Math.max(Math.abs(q.x - s.x) - half, 0), Math.max(Math.abs(q.y - y) - tall, 0)) < q.r * 0.8).length;
    const at = was !== undefined && hit(was) === 0 ? was : all.reduce((best, y) => (hit(y) < hit(best) ? y : best), all[0] ?? s.y - s.r);
    for (let x = s.x - half; x <= s.x + half; x += px) this.named.push({ x, y: at, r: px });
    return at;
  }
  /** As large as `px`, or as small as it must be to stand in this much room: beside it another arm has its name. */
  private fits(text: string, px: number, room: number): number { const { t } = this; t.save(); t.font = font(px, "sans"); const wide = t.measureText(text).width; t.restore(); return Math.max(0.68 * px, Math.min(px, (px * room) / Math.max(1, wide))); }
  /** The words under an empty hand: whole, or none where the window is too small for them. Two equal hands have the same, wherever they are (asked for so by the lead, 2026-12-23). */
  private worded(v: Fight, a: Hand): { readonly lines: readonly string[]; readonly px: number } | null {
    const { t, z } = this, px = under(z), lines = even(t, this.o.rules.short(a), this.pitch(this.seats.among).words, px * z);
    return lines.length > UNDER ? null : { lines, px };
  }
  /** How much is seen of her where a great one can lie over her: 0 while it does. The names of her hands wait until it is off. */ private clear = 1;
  /** How plainly a word or a number of a hand is seen: none stands on a ship that strikes, and none at all while the Ambush is out (asked for so, 2026-12-23). */
  private readonly bared = new Map<string, number>();
  private bares(id: string, at: Spot, but: string | null): number {
    const to = this.hulls?.hides?.(at, but) === true ? 0 : 1, was = this.bared.get(id) ?? 1, now = this.o.calm || Math.abs(to - was) < 0.01 ? to : was + (to - was) * (1 - Math.exp(-this.passed * 18));
    if (now === 1) this.bared.delete(id); else this.bared.set(id, now); return now;
  }
  /** The number of a hand is enough: with ten arms ten names ran into one another. Its name is the first of the words that stand over her while it is pointed at, and nowhere else; on a phone it stands by the hand (asked for so, 2026-12-23). */
  private isNamed(a: Hand): boolean { return this.o.her.rests !== true || (!this.trial && this.isPointedAt(a)); }
  private isPointedAt(a: Hand): boolean { return this.hot === a.id || this.onto === a.id || this.grab?.id === a.id; }
  /** Its name in so much room, as large as there is room for and never too small to be read. */
  private name(a: Hand, room: number): ReturnType<typeof named> { return named(this.t, this.o.rules.name(a), room, this.phone ? NAMES_PHONE : NAMES.map(({ px, most }) => ({ px: fine(false, this.z, px), most })), 1); }
  private widest(name: ReturnType<typeof named>): number { const { t } = this; t.font = font(name.px); return Math.max(...name.lines.map((q) => t.measureText(q).width)); }
  /** A hand's name in its place: its lines, the middle of the last one, and where it begins. */
  private label(a: Hand, slot: Spot = this.home.get(`slot${a.id}`) as Spot) {
    const { z } = this, room = this.pitch(this.seats.among), name = this.name(a, room.name), more = (name.lines.length - 1) * name.px, y = slot.y + (this.phone ? 52 : 122 * this.k) + more * 0.5;
    const sits = this.o.rules.arm(this.view as Fight, a), top = y - more - name.px * 0.5, px = sits === null ? 0 : this.fits(`in ${sits.name}`, fine(this.phone, z), room.name);
    return { name, room, more, x: slot.x, y, top: sits === null ? top : top - 1.4 * px, sits: sits === null ? null : { name: `in ${sits.name}`, px, y: top - 0.75 * px } };
  }
  /** What a hand of a chain holds, the wrist of the one before it, and where its own is held by the next: that one's arm is hidden behind her fingers from there on. */
  private inChain(v: Fight, a: Hand, p: Spot): Pick<Reach, "link" | "held"> {
    const on = handOf(v, a.on), next = v.arms.filter((q) => q.on === a.id && !this.drags(q.id) && this.come(q.id) > 0), first = this.chainOf(v, a).first.id, laid = this.strings.get(first)?.laid, by = next.length < 2 ? next[0] : next.toSorted((x, y) => apart_(laid, a.id, x.id) - apart_(laid, a.id, y.id))[0], out: { link?: NonNullable<Reach["link"]>; held?: NonNullable<Reach["held"]> } = {};
    if (on !== undefined && !this.drags(on.id)) { const q = this.p(on.id), way = laid?.at.get(on.id)?.way, size = this.palm(on.id), its = way === undefined ? Math.atan2(p.y - q.y, p.x - q.x) : way, mine = laid?.at.get(a.id)?.way ?? its, far = on.id === first ? TO_WRIST : HALF + (laid !== undefined && apart_(laid, on.id, a.id) > 0.85 ? 0 : WRIST);
      const to = on.id === first ? { x: p.x - Math.cos(mine) * HALF * this.palm(a.id), y: p.y - Math.sin(mine) * HALF * this.palm(a.id) } : { x: q.x + Math.cos(its) * far * size, y: q.y + Math.sin(its) * far * size }; let nth = 1; for (let o = on; nth < 80; nth++) { const up = handOf(v, o.on); if (up === undefined) break; o = up; } out.link = { to, nth, side: laid?.side ?? 1 }; }
    if (by !== undefined) { const q = this.p(by.id), way = laid?.at.get(by.id)?.way ?? Math.atan2(q.y - p.y, q.x - p.x), size = this.palm(by.id); out.held = { at: { x: q.x - Math.cos(way) * HALF * size, y: q.y - Math.sin(way) * HALF * size }, way, size, by: by.card }; }
    return out;
  }
  private hands(as: Fight, events: readonly Ev[] | null, about: ReadonlySet<string> | null): void {
    const v = this.sees(as);
    const { rules, calm } = this.o, t = this.t, z = this.z, slips = new Set(events?.filter((e) => e.t === "slip").map((e) => e.arm));
    const strains = (a: Hand): number => { const f = foeOf(v, a.on); return f === undefined ? 0 : this.tugs(f); };
    const pulls = new Set(calm && this.trial && !this.busy && this.grab === null ? this.pullable(v).map((a) => a.id) : []);
    const reach = (its: Hand): Reach => {
      /* one that is pulled off its ship has nothing, and is led like any other: it went on pointing back at the ship it had left, with its arm bent over the next one (asked for so, 2026-12-24) */ const a: Hand = this.handGoesAlone(its) || /* whoever holds somebody aboard hangs at rest */ its.on?.[0] === "q" ? { ...its, on: null } : its, spent = this.goesSpent(its);
      const p = this.p(a.id), dragged = this.grab?.id === a.id || this.grab?.hand === a.id, slot = this.home.get(`slot${a.id}`) ?? p, up = a.on !== null || dragged, fist = this.now < (this.fists.get(a.id) ?? 0), look = rules.looks(a), /* one that takes hold next turn stands open before the plates (asked for so, 2026-12-24) */ has = a.on !== null && a.laid !== true, to = has || (dragged && !spent) ? 1 : 0;
      const shut = this.shut.get(a.id) ?? 0, next = calm ? to : (this.clasps.how(a.id, this.now) ?? shut + ((has ? 1 : 0) - shut) * (1 - Math.exp(-this.passed * 10.5)));
      this.shut.set(a.id, next);
      // It leaves her above its own place, and stays there whatever it reaches for; never through a wound.
      const fore = this.rib(0), aft = this.rib(4), rib = this.rib(2), aim = this.trial ? slot.x : Math.max(aft.x - 60 * this.k, Math.min(fore.x + 60 * this.k, slot.x * 0.9 + rib.x * 0.1));
      const abreast = foeOf(v, a.on) === undefined || dragged ? 0 : this.abreast(v, a.on as string).length, open = this.trial ? -1 : v.wounds.findIndex((w, i) => w.n > 0 && Math.abs(this.rib(i).x - aim) < 72 * this.k), clear = open < 0 ? aim : this.rib(open).x + (aim < this.rib(open).x ? -72 : 72) * this.k;
      const was = this.bound.get(a.id) ?? clear, near = calm ? clear : was + (clear - was) * 0.25, low = aft.y + ((near - aft.x) / (fore.x - aft.x || 1)) * (fore.y - aft.y);
      /* an arm that works comes up from behind her back */ const seat = this.roomOf(a.id), many = this.among, below = this.footOn("under", seat, many), over = this.footOn("back", seat, many), from = this.footOn("under", -0.5, many)?.x ?? 0, till = this.footOn("under", many - 0.5, many)?.x ?? 0, led = this.ledBy(a, p, over, below, from, till), lies = dragged ? null : this.overBay(a), go = this.setsOut(v, a, p), under = go !== null ? go.under : led !== null ? led.under : lies === null && clings(a) === null && below !== null && p.y > below.y - 14 * this.u, own = this.footOn(under ? "under" : "back", seat, many), beside = 46 * this.u, stem = lies !== null ? { y: lies.foot.y, x: this.steps(a.id, lies.foot.x, false) } : own === null ? null : { y: own.y, x: this.upon(a.id, !under, (seat + 0.5) / many - 0.5, a.on === null ? /* it goes along behind her with a hand that is led, and is right at its wrist as that comes out past her edge; it leans the more, the farther out that is; beside her there is nothing it could come out of */ Math.max(from, Math.min(till, p.x - Math.sign(p.x - own.x) * Math.min(Math.abs(p.x - own.x), under ? beside * (led?.fresh === true ? Math.max(0, Math.min(1, (p.y - own.y) / (4 * this.palm(a.id)))) : 1) : Math.max(0, 0.42 * (own.y - p.y))))) : under ? own.x : slides(seat, many, own.x, p.x, own.y - p.y, this.u, this.elbow(a, p, own.y - p.y)), (a.on === null || dragged ? undefined : this.home.get(a.on)?.x) ?? p.x, a.on === null && (!under || dragged || (led?.up ?? 0) > 0.02)) }, side = stem === null ? this.o.her.under(near) : { ...stem, nx: 0, ny: under ? 1 : -1, tone: 0 }, sits = rules.arm(v, a), on = a.on === null ? null : { ...this.p(a.on), r: isWound(a.on) ? 34 * z : this.radius(a.on), is: isWound(a.on) ? "wound" as const : foeOf(v, a.on) !== undefined ? "ship" as const : "thing" as const }, link = dragged ? null : this.linkOf(v, a);
      this.bound.set(a.id, near); this.roots.set(a.id, side?.x ?? near);
      // On a ship it holds the place on the hull that is its own, and its number stands on its wrist.
      const g = on === null ? null : this.grip(v, a), free = this.trial ? this.palm(a.id) : this.z * Math.min(38, 25 + 1.6 * a.grip), size = g === null ? this.palm(a.id) : free + (this.palm(a.id) - free) * next, lifted = on === null || handsOn(v, a.on as string)[0] !== a ? null : this.hung(v, a.on), hull = this.bringing.hauls(a.id, this.now) ? /* her arms are before the block that she hauls off */ { x: p.x, y: p.y - 1.4 * size, r: 0.2 * size, is: "ship" as const, hull: "over" as const, tall: true } : on !== null && link !== null ? { ...on, x: on.x + link.x, y: on.y + link.y, r: link.r } : on !== null && lifted !== null ? { ...on, hull: lifted.up ? "up" as const : "edge" as const } : g === null || on === null ? on : { ...on, ...this.onPlates(a.on as string, on, g.at), r: g.thick, ...(this.hulls?.tall?.(this.grasped(a.on)?.kind ?? "") === true ? { hull: "over" as const, tall: true } : { hull: this.pinned(a) ? "pinned" as const : g.under ? "under" as const : "over" as const }) };
      const goes = this.home.get(a.id) ?? slot; if (!this.pushing.has(a.id) && Math.hypot(p.x - goes.x, p.y - goes.y) < 90 * this.k) this.pushed.delete(a.id); const pushes = this.pushed.has(a.id);
      const gone = g === null || hull === null ? 0 : (g.number - g.palm) * next, far = hull === null ? 1 : Math.hypot(hull.x - p.x, hull.y - p.y) || 1, palm = gone === 0 || hull === null ? p : { x: p.x + ((hull.x - p.x) / far) * gone, y: p.y + ((hull.y - p.y) / far) * gone };
      const r: Reach = { id: a.id, ...look, ...(this.anew.has(a.id) ? { anew: this.anew.get(a.id)! } : {}), ...(this.slabs.flat && this.pinned(a) ? { seen: 0 } : this.backs.has(a.id) || this.goBack.has(a.id) ? { seen: this.plainly(a.id) } : /* whose areas those are: the other hands there step back */ this.pop !== null && handOf(v, this.pop.of) !== undefined && this.pop.of !== a.id && !this.drags(a.id) && a.on !== null ? { seen: 0.38 } : {}), ...(this.trial ? { ...(clings(a) === null && lies === null && (go === null || go.under) ? { passes: led === null ? null : go !== null ? 0 : led.up } : {}), ...(this.due.has(a.id) ? { comes: this.come(a.id) } : {}), part: a.card, ...(isShutIn(a) ? { shutIn: true as const } : {}), ...(foeOf(v, a.on) !== undefined && !dragged ? { weighs: this.o.rules.power(v, a) } : {}), close: GIVES[(this.seats.of(a.id) ?? 0) % GIVES.length]! } : {}), ...(sits === null ? {} : { arm: sits.kind }), root: side ?? { x: near, y: low }, ...(side === null ? {} : { out: { x: side.nx, y: side.ny }, tone: side.tone }), palm, on: /* before a wall lies all of an arm whose hand touches it where it is drawn, be it only its foot, or that comes down before it to what it holds: that of Absolute, and that of Appeal, where a hand behind a ship would be behind the wall as well; and also while what is left of the wall falls (asked for so, 2026-12-24) */ hull !== null && palm.y - (lifted === null ? 1 : 3) * size < (this.wallsFoot(v) ?? -Infinity) ? { ...hull, tall: true, ...(g?.under === true && !this.pinned(a) && walled(v) ? { hull: "over" as const } : {}) } : hull, ...(abreast > PLACED && this.trial ? { crowd: true } : {}), ...(this.trial && (slips.has(a.id) || this.slack(a) > 0.4) && a.on !== null && !dragged ? { loose: true } : {}), ...(fist ? { fist } : {}), ...(g?.slim === true ? { round: true } : {}), ...(lifted?.low === true ? { short: true } : {}), ...(pushes ? { pushes } : {}), size: size * (1 - 0.2 * this.trailed.how) * (this.trial ? 1 : 0.35 + 0.65 * this.come(a.id)) * (1 + (this.phone ? 0.05 : 0.12) * (benched(a) ? 0 : this.risen(a))) * (1 + 0.1 * Math.max(0, this.widens.get(a.id) ?? 0)) * (1 + 0.1 * Math.max(0, this.clasps.alone(a.id) ? this.pressing(a) : 0)), spread: Math.max(a.laid === true ? 0.6 : 0, this.widens.get(a.id) ?? 0, benched(a) ? 0 : (this.phone ? 0.3 : 0.75) * this.risen(a)), shut: this.closes(a.id) + 0.85 * Math.max(0, -(this.widens.get(a.id) ?? 0)) + next * (a.on === null ? 1 : 1 + Math.min(0, 1.2 * this.pressing(a))), tremble: slips.has(a.id) || this.pushing.has(a.id) ? 1 : a.on === null ? 0 : Math.max(0, strains(a), Math.min(1, 0.7 * this.pressing(a))), ...this.wilts(a.id, a.waits != null ? (this.waitsAt(v, a) ? 0.4 : 1) : Math.max(0, 1 - a.grip / Math.max(1, Math.min(3, rules.fresh(a)))), benched(a) || spent ? 1 : 0), lit: dragged || this.off.has(a.id) ? 1 : this.onto !== a.id ? (calm && pulls.has(a.id) ? 0.4 : 0.4 * this.slack(a)) : a.on === null ? HOVERED : 1 };
      return go !== null ? this.onItsWay(go, r) : dragged ? r : { ...r, ...this.inChain(v, a, p) };
    };
    // The one that reaches farthest lies under the others: on its way it passes what they hold, and lay on it (asked for so, 2026-12-23). By where each goes, so that none changes places with another on its way there.
    const far = new Map(v.arms.map((a) => { const q = this.home.get(a.id) ?? this.p(a.id); return [a.id, this.grab?.hand === a.id ? -1 : Math.hypot(q.x - (this.roots.get(a.id) ?? q.x), q.y - this.rib(2).y)] as const; }));
    const list = [...v.arms].sort((a, b) => (far.get(b.id) ?? 0) - (far.get(a.id) ?? 0));
    // Between two bodies of hers there is nothing they could grow out of.
    this.stood ||= this.o.her.under(this.rib(2).x) !== null;
    // One more of hers: it leaves her as the others do, under the place of whoever it is.
    const sits = (who: string): (Spot & Pick<Reach, "out" | "tone">) | null => { const at = this.o.her.place(`person:${who}`); if (at === null || at.r <= 0) return null; const side = this.o.her.under(at.x); return side === null ? { x: at.x, y: at.y } : { x: side.x, y: side.y, out: { x: side.nx, y: side.ny }, tone: side.tone }; };
    const away = this.stood && this.o.her.under(this.rib(2).x) === null, bow = this.rib(0), stern = this.rib(4); if (!away) this.aura.look(`${Math.round(this.w)} ${Math.round(this.h)}`, bow, stern, this.now);
    const mine = /* on trial nothing glows round her */ away || (this.trial) ? null : this.aura.drawn(bow, stern, this.now);
    /* all that hold something are counted before the first of them is placed on her turrets */ if (newBody) for (const a of v.arms) if (a.on !== null) this.wanted.set(a.id, this.home.get(a.id)?.x ?? this.p(a.id).x);
    this.swaps(v); const drawn = list.filter((a) => this.come(a.id) > 0).map(reach); this.drawn.clear(); for (const q of drawn) this.drawn.set(q.id, q);
    this.arms.draw(away ? [] : [...this.goes(), ...drawn, ...this.givers.arms(this.now, sits, 30 * z, 44 * z)], this.now - this.lag, calm, [...(this.hulls?.shields?.() ?? []), ...(mine === null ? [] : [mine])]);
    /* which of them she grew on the way (2026-12-27): on her lid over the place where it leaves her, for nothing lies on a hand or its number. A phone has no room for letters that can be read: there its name is among the words of the hand that is pointed at */
    if (this.trial && !away && !this.phone) for (const a of v.arms) { const its = rules.arm(v, a), seat = this.roomOf(a.id), foot = its === null ? null : this.footOn("under", seat, this.among), next = this.footOn("under", seat + 1, this.among); if (its !== null && foot !== null) armTag(t, its.name, foot, 14 * z, next === null ? 90 * z : Math.abs(next.x - foot.x) - 4 * z); }
    /* the wrists asked for earlier in this picture were those of the last one (2026-12-24: the numbers stood on her back as the Harrow opened its mouth) */ this.wrists = { at: NaN, of: new Map() };
    // What it was told to do waits for the next turn: where it will go, and that it is not there yet. Where this turn's end is the fight's, there is none.
    for (const a of this.o.rules.over(v) === null ? v.arms : []) {
      const m = a.waits == null || this.waitsAt(v, a) ? null : moveOf(a.waits), to = m === null ? null : this.spot(m), p = this.p(a.id);
      if (to === null) continue;
      // Another hand threw it away meanwhile: the line ran to the corner of the screen (2026-12-22).
      if (to.x < -900) { t.save(); if (this.iconic) this.puts(t, a, [{ icon: "loose", color: WARN, says: "Too late: what it was to take is gone." }], { x: p.x, y: p.y - 44 * z }); else write(t, "too late: it's gone", p.x, p.y - 44 * z, fine(this.phone, z, 18), C.lamp); t.restore(); continue; }
      t.save(); t.strokeStyle = C.lamp; t.globalAlpha = 0.75 * (1 - (this.astray.get(m?.to ?? "")?.how ?? 0)); t.lineWidth = 3 * z; t.setLineDash([3 * z, 11 * z]); t.lineCap = "round"; t.beginPath(); t.moveTo(p.x, p.y); t.quadraticCurveTo((p.x + to.x) / 2 + 40 * z, (p.y + to.y) / 2, to.x, to.y); t.stroke(); t.setLineDash([]);
      const at = this.wait(v, a); t.globalAlpha = 1; if (this.iconic) this.puts(t, a, [{ dots: 1, color: C.lamp, says: `${nextTurn(m!)}.` }], at, "center", 1.4 * this.iconPx()); else grounded(t, "next turn", at.x, at.y, at.px, C.lamp); t.restore();
    }
    const read = this.figures(v), aim = this.over();
    this.discs.length = 0; const atWork: Hand[] = [];
    const row = calm || this.finale === null ? null : this.freed(v);
    v.arms.forEach((a, i) => {
      const p = this.p(a.id), slot = this.home.get(`slot${a.id}`) as Spot, s = this.palm(a.id);
      // Never pale because something else is pointed at: that reads as a hand that is out of use (asked for so by the lead, 2026-12-22).
      t.save(); t.globalAlpha = (this.pinned(a) ? 0 : benched(a) ? 0.45 : a.waits != null && !this.waitsAt(v, a) ? 0.6 : 1) * (this.trial ? Math.max(0, 2 * this.come(a.id) - 1) : this.come(a.id)) * this.plainly(a.id) * (/* nothing is said of them either while a boss comes */ this.trial && meets(v) ? this.legible : 1) * (row === null || this.finale === null ? 1 : noted(Math.max(0, row.findIndex((q) => q.id === a.id)), this.now - this.finale)) * (/* nor while the last of a great one is heaved off her */ this.playing === null || this.finale === null ? 1 : Math.min(1, Math.max(0, 1 - (this.now - this.ended - 0.5) / 0.4)));
      const full = t.globalAlpha, along = this.grab !== null && !this.drags(a.id) && a.on !== null && this.drags(a.on) && [...this.incoming.values()].some((q) => Math.hypot(q.x - p.x, q.y - p.y) < 44 * z);
      // The hands that come along with what is dragged pass under the numbers that stay where they were.
      // A hand that is spent lies pale and says nothing more, where others reach over it (asked for so, 2026-12-23).
      const spent = this.trial && (benched(a) || this.goesSpent(a));
      const seen = this.seenOf(a); t.globalAlpha = full * seen * this.bares(`${a.id}#`, p, a.on);
      if (!spent && seen > 0.02 && !this.isSunk(a.id) && !this.shares(v, a) && !along && !(this.iconic && a.on !== null && this.drags(a.on) && foeOf(v, a.on) !== undefined) && !(this.finger && this.load !== null && this.drags(a.id) && aim?.verb !== "stow")) { const /* and on the page, where its hand is led over the edge */ inside = (q: Spot): Spot => ({ x: Math.max(26 * z, Math.min(this.w - 26 * z, q.x)), y: Math.min(this.h - 26 * z, q.y) }), at = this.drags(a.id) ? inside(aim?.verb === "stow" && this.trial ? this.besideBay(a, aim, read) : this.apart((this.trial ? this.arms.heel?.(a.id) : null) ?? p, [...read, ...this.callMarks()])) : (this.onWrist(a) ?? p); if (this.drags(a.id)) this.own = { ...at, r: 24 * z }; this.worth(t, v, a, aim, at, this.grasped(a.on) === undefined && !this.trial ? s * 1.12 : this.figure(s), this.finger && aim?.verb === "stow"); if (this.rest !== null && slips.has(a.id) && !this.rest.events.some((e) => e.t === "slip" && e.arm === a.id)) { const px = fine(this.phone, z, 17), y = at.y + 1.05 * s; if (this.iconic) this.puts(t, a, [{ icon: "loose", color: WARN, says: "Slips off as this turn ends." }], { x: at.x, y }); else this.changed(rules.power(v, a), 1, () => plated(t, "slips", at.x, y, px, WARN, "center", "sans"), () => write(t, "slips", at.x, y, px, WARN, "center", "sans")); } }
      // A hand that is shut in has no grip to speak of: there stands how many turns that lasts (asked for so, 2026-12-25).
      if (isShutIn(a) && seen > 0.02) { t.globalAlpha = Math.min(1, 2 * t.globalAlpha); this.puts(t, a, [{ dots: a.out!, size: 1.7, says: `Shut in: ${outFor(a)}.` }], this.onWrist(a) ?? p); }
      // That it was made better stands across its wrist from its number (asked for so, 2026-12-24).
      const signs = this.isSunk(a.id) ? 0 : rules.plus(a).length, plus = signs === 0 ? null : this.crosses(a, signs, read);
      /* also of one that is spent, a little plainer than that lies there */ if (spent) t.globalAlpha = Math.min(1, 1.8 * t.globalAlpha);
      if (plus !== null) crossed(t, { ...plus, high: this.phone ? 8 : 12 * z, many: signs });
      // Whom it holds is seen on its wrist: the small face, as wherever somebody aboard has to do with a thing.
      [a.on, ...(a.also ?? [])].flatMap((who) => (who?.[0] === "q" ? [who] : [])).forEach((who, n) => { const at = this.arms.along?.(a.id, (n === 0 ? 0 : 46 * z * n) + (this.phone ? 20 : 40 * z)); if (at != null) lay(t, [{ face: who.slice(1) }], at, (this.phone ? 20 : 34 * z) / HIGH); });
      // Whose arm it is stands by its place under her also while its hand is away (asked for so by the lead, 2026-12-22).
      const its = a.on === null && this.grab?.id !== a.id ? null : rules.arm(v, a);
      t.globalAlpha = full * this.clear * this.bares(a.id, a.on === null && this.grab?.id !== a.id && !spent ? this.label(a, slot) : slot, a.on);
      if (its !== null && this.isNamed(a)) write(t, its.name, slot.x, slot.y + (this.phone ? 46 : 112 * this.k), this.fits(its.name, fine(this.phone, z), this.pitch(this.seats.among).name), C.lagoon, "center", "sans");
      if (a.on === null && this.grab?.id !== a.id && !spent) {
        const { name, more, x: mid, y, sits: where } = this.label(a, slot), /* on trial they stand large in their one place (asked for so, 2026-12-23) */ words = this.phone || this.trial || this.seats.among >= CROWD ? null : this.worded(v, a);
        if (where !== null && this.isNamed(a)) write(t, where.name, mid, where.y, where.px, C.lagoon, "center", "sans");
        if (this.isNamed(a)) { if (this.o.her.rests === true) dark(t, name.lines, mid, y - more / 2, name.px); name.lines.forEach((q, n) => write(t, q, mid, y - more + n * name.px, name.px, rules.grown(a) === null ? C.chalk : C.lamp)); }
        words?.lines.forEach((line, n) => write(t, line, mid, y + (6.5 + words.px * (0.93 + 1.1 * n)) * z, words.px * z, C.bone, "center", "sans", 400));
        // The picture of its card, round the wrist: the eye goes from the card to the hand.
        const im = /* not in the new look, where it never stood */ this.trial ? null : picture(rules.slot(a)), r = (this.phone ? 24 : 27) * z;
        if (im !== null && a.stuck == null) {
          // Where it would lie on a number it is a little further along the arm, or not there at all.
          // Only the arm itself knows where it goes: with eight of them the picture hung on another one's (asked for so, 2026-12-23).
          const at = [0, 14, 28, 42].map((q) => this.arms.along?.(a.id, 0.5 * r + q * z) ?? null).find((q) => q !== null && read.every((n) => Math.hypot(n.x - q.x, n.y - q.y) > r + n.r * 0.8));
          if (at != null) {
            this.discs.push({ x: at.x, y: at.y, r });
            t.save(); t.translate(at.x, at.y); this.disc(t, rules.slot(a), r, rules.grown(a) === null ? "rgba(235,228,216,.75)" : C.lamp); t.restore();
          }
        }
        /* its key is not shown where it would lie on the number of the hand that is carried */
        const key = { x: p.x + s * 1.25, y: p.y - s * 0.9 }, own = this.grab === null || this.drags(a.id) ? null : this.own;
        if (!FIELDS && known(BY_KEYS) && !this.phone && a.waits == null && (own === null || Math.hypot(own.x - key.x, own.y - key.y) > own.r + 9 * z)) write(t, i + 1, key.x, key.y, fine(false, z), C.lagoon, "center", "sans");
      }
      t.restore();
      if ((a.on !== null || this.grab?.id === a.id) && this.o.her.rests === true && this.isNamed(a)) atWork.push(a);
    });
    // One that works or is on its way says its name beside its number, off all that is read there, and over the other hands.
    for (const a of atWork) this.namedAtWork(t, v, a, read);
    this.signsBack(t, v); this.fills(v);
  }
  private namedAtWork(t: CanvasRenderingContext2D, v: Fight, a: Hand, read: readonly Mark[]): void {
    const { z } = this, s = this.palm(a.id), p = this.drags(a.id) ? (this.own ?? this.p(a.id)) : (this.onWrist(a) ?? this.p(a.id)), name = this.name(a, this.phone ? SAYS : SAYS * z), high = (name.lines.length - 1) * name.px;
    const half = this.widest(name) / 2, near = 0.62 * this.figure(s) + 0.5 * high + 0.9 * name.px, away = 0.6 * this.figure(s) + half + 0.5 * name.px;
    // Off every word that stands there already: the name of a hand over a ship lay on the ship's (asked for so, 2026-12-23).
    const others = [...read.filter((q) => Math.hypot(q.x - p.x, q.y - p.y) > 6 * z), ...[...this.signs.values()].flatMap((q) => this.boards(q)), ...this.readable.filter((q) => Math.hypot(q.x - p.x, q.y - p.y) > 6 * z)], room = (q: Spot): number => Math.min(0.6 * name.px, ...others.map((n) => Math.hypot(Math.max(0, Math.abs(n.x - q.x) - half - 0.4 * name.px), Math.max(0, Math.abs(n.y - q.y) - high / 2)) - n.r - 0.4 * name.px));
    const at = [[0, near], [0, -near], [-away, 0], [away, 0], [0, 1.5 * near], [0, -1.6 * near], [-away, near], [away, near], [-away, -near], [away, -near], [0, 2.2 * near], [0, -2.3 * near], [-away, 1.8 * near], [away, 1.8 * near]].map(([x = 0, y = 0]) => ({ x: Math.max(half + 8, Math.min(this.w - half - 8, p.x + x)), y: p.y + y })).reduce((a, b) => (room(b) > room(a) + 0.5 ? b : a));
    dark(t, name.lines, at.x, at.y, name.px); name.lines.forEach((q, n) => write(t, q, at.x, at.y - high / 2 + n * name.px, name.px, this.o.rules.grown(a) === null ? C.chalk : C.lamp));
  }
  /** The number of a hand: its grip, and while something is in the air what that makes of it, over what is aimed at and wherever else it holds. */
  private worth(t: CanvasRenderingContext2D, v: Fight, a: Hand, m: Move | null, at: Spot, px: number, /* on a dark ground, where it lies on her or on another hand */ plate = false): void {
    const { rules } = this.o, now = rules.power(v, a), then = this.busy ? undefined : this.outlook?.then, will = m === null || then === undefined ? now : gripAt(m, a, v, then, rules), held = then === undefined ? undefined : handOf(then, a.id);
    /* it takes hold next turn: one dot, as for all that comes a turn later (asked for so, 2026-12-24) */ const [as, its] = then !== undefined && held !== undefined ? [then, held] : [v, a];
    if (this.waitsAt(as, its)) { t.font = font(px); const half = t.measureText(`${will}`).width / 2; turns(t, 1, at.x + half, at.y, px, C.bone); this.icons.push({ id: a.id, x: at.x + half, y: at.y - px / 2, w: 0.6 * px, h: px, says: `${nextTurn(moveOf(its.waits!)!)}.` }); }
    if (will === now) { write(t, now, at.x, at.y, px); return; }
    const color = will > now ? C.good : WARN;
    if (plate) return plated(t, `→ ${will}`, at.x, at.y, px, color);
    write(t, will, at.x, at.y, px, color);
    // Only the arrow, as beside a hull: what it had before stood between two other hands and read as theirs, "34→8".
    write(t, "→", at.x - t.measureText(`${will}`).width / 2 - 2 * this.z, at.y, px * 0.62, color, "right");
  }
  /** What she has, and an arrow to what she has when this turn has ended; none where nothing changes. What the turn after takes stands at her wounds (`wound`): with it up to five numbers stood here, and nobody could tell which went when (asked for so, 2026-12-23). */
  private blood(t: CanvasRenderingContext2D, v: Fight, end: Fight | null): void {
    const z = this.z, x = this.phone ? 30 : 66 * z, y = this.h - (this.phone ? 78 : 130 * z), after = end?.blood ?? v.blood;
    // The end of her must not look like any other number (asked for so by the lead, 2026-12-22).
    const lost = end?.over === "lost";
    if (lost && !inked) { const cx = x + 78 * z, cy = y - 60 * z, c = t.createRadialGradient(cx, cy, 0, cx, cy, 92 * z); c.addColorStop(0, "rgba(255,52,34,.75)"); c.addColorStop(1, "rgba(255,40,30,0)"); t.fillStyle = c; t.beginPath(); t.arc(cx, cy, 92 * z, 0, 7); t.fill(); }
    const has = v.blood - this.returning(), beats = (since: number): number => (this.o.calm ? 0 : Math.exp(-6 * (this.now - since)));
    if (has < this.pulse.blood) this.pulse.at = this.now; else if (has > this.pulse.blood && has < v.blood) this.pulse.back = this.now; this.pulse.blood = has; const beat = beats(this.pulse.at), back = beats(this.pulse.back);
    drop(t, x, y, 21 * z * (1 + 0.45 * beat + 0.3 * back), C.wound); write(t, has, x + 34 * z, y, 62 * z, beat > 0.3 ? "#ffb3a5" : back > 0.05 ? C.good : C.chalk, "left"); const wide = t.measureText(`${has}`).width;
    if (lost) { write(t, "→0", x + 34 * z, y - 60 * z, 58 * z * (this.o.calm ? 1 : 1 + 0.07 * Math.sin(this.now * 6)), inked ? C.hurt : "#ffffff", "left"); t.font = font(58 * z); this.takesOf(t, { x: x + 54 * z + t.measureText("→0").width, y: y - 60 * z }); return; }
    t.globalAlpha = this.legible;
    const was = this.rest?.state.blood ?? after, moved = this.answers("blood", end === null ? null : was, v.turn);
    // On a phone her first hand is close by. Where her arms stand on her back the first of them would stand in it: there it is over her blood (asked for so, 2026-12-23).
    if (after !== v.blood || was !== after) { const over = this.trial, px = (this.phone ? 28 : 38) * z; this.then(t, `→${after}`, was, after, true, over ? x - 22 * z : x + (this.phone ? 38 : 46) * z + wide, over ? y - 52 * z : y + 4 * z, px * (1 + 0.45 * moved.beat), after >= v.blood || (moved.beat > 0.05 && moved.up) ? C.good : OURS, "left");
      t.font = font(px); this.takesOf(t, { x: (over ? x - 22 * z : x + (this.phone ? 38 : 46) * z + wide) + t.measureText(`→${after}`).width + 16 * z, y: over ? y - 52 * z : y + 4 * z });
    }
  }
  /** In the battle over the city its lights, as large as her blood and over it, with an arrow to what is left as this turn ends: at the top alone nobody saw how quickly they went out (asked for so, 2026-12-27). */
  private city(t: CanvasRenderingContext2D, v: Fight, end: Fight | null): void {
    if (v.battle === undefined || v.lights === undefined) return;
    const { z } = this, { x, y } = this.lightsAt(), px = (this.phone ? 54 : 50) * z, told = lightsSaid(), /* what is pointed at with the Swarmers up is known at the top */ sent = this.visit !== null, now = v.lights, after = sent && told !== null ? told.left : (end?.lights ?? now);
    if (!sent && end !== null && told !== null && told.left !== after) tellsLights({ left: after, line: told.line });
    icon(t, "light", x - 0.42 * px, y, 0.84 * px, C.chalk); write(t, Math.abs(now), x + 34 * z, y, px, C.chalk, "left"); let wide = t.measureText(`${Math.abs(now)}`).width;
    if (now < 0) { const small = 0.42 * px; write(t, "black", x + 40 * z + wide, y + 2 * z, small, C.chalk, "left"); wide += 6 * z + t.measureText("black").width; }
    if (after !== now) { t.globalAlpha = this.legible; const was = this.rest?.state.lights ?? after; this.then(t, `→${Math.abs(after)}`, was, after, true, x - 22 * z, y - 0.86 * px, (this.phone ? 28 : 38) * z, after > now ? C.good : OURS, "left"); t.globalAlpha = 1; }
    const it = this.busy || end === null ? null : this.o.rules.battle(this.outlook?.then ?? v)?.lights ?? null, out = it?.by.reduce((n, q) => n + q.n, 0) ?? 0;
    if (it !== null && it.grows > 0) {
      const all = [{ icon: "light" as const, n: `+${it.grows}`, color: C.good, says: BATTLE.comesOn(it.grows) }, ...(out > 0 ? [{ icon: "light" as const, n: `−${out}`, color: OURS, says: BATTLE.goesOut(out) }] : [])], left = x - 0.42 * px;
      // On a phone her blood is right under it, with what this turn leaves of that between them, and her engines are beside it: there they stand over it, one over the other.
      if (this.phone) all.toReversed().forEach((q, i) => void this.puts(t, { id: "lights" }, [q], { x: left, y: y - (after === now ? 0.95 : 1.6) * px - 17 * i }, "left")); else this.puts(t, { id: "lights" }, all, { x: left, y: y + 0.86 * px }, "left");
    }
    if (told !== null) this.icons.push({ x: x - 0.5 * px, y: y - 1.3 * px, w: 34 * z + wide + 0.5 * px, h: 1.8 * px, id: "lights", says: told.line, icon: "light" });
  }
  /** What of it her wounds bleed stands apart from what the ships take: a hand on a wound helps only against the one of them (asked for so, 2026-12-23), and it goes also when the last ship breaks in this turn, which was only seen once that had broken (reported 2026-12-24). */
  private takesOf(t: CanvasRenderingContext2D, at: Spot): void {
    const took = this.iconic && this.fate !== null && !this.busy ? this.fate.end.events : [], bleeds = bledIn(took), block = took.reduce((n, e) => n + (e.t === "batter" ? (e.n ?? 0) : 0), 0), burn = took.reduce((n, e, i) => n + (e.t === "bleed" && e.rib == null && took[i - 1]?.t !== "batter" ? (e.n ?? 0) : 0), 0);
    if (block + bleeds === 0) return;
    const all = [...(block > 0 ? [{ icon: "block" as const, n: block, says: `Blunt blows take ${block} as this turn ends, and leave no wound.` }] : []), ...(bleeds > 0 ? [{ icon: "bleeds" as const, n: bleeds, says: `Your wounds bleed ${bleeds} as this turn ends, even if the last ship breaks first.` }] : []), ...(burn > 0 ? [{ icon: "burn" as const, n: burn, says: `Ships burn you for ${burn} as this turn ends.` }] : [])];
    this.puts(t, { id: "blood" }, all.map((q) => ({ ...q, color: OURS })), at, "left");
  }
  /** How many hands are still to come and how many are spent, and who aboard can do something. */
  private piles(t: CanvasRenderingContext2D, v: Fight): void {
    const z = this.z;
    if (this.iconic) { const n = v.gone?.length ?? 0; if (v.deck !== undefined && !leads() && (n > 0 || this.hot === "o")) { t.save(); t.globalAlpha = this.phone || this.hot === "o" ? 1 : 0.8; lay(t, [{ icon: "spent", n }], this.pile(false), this.phone ? 14 : 21 * z); t.restore(); } }
    else if (v.deck !== undefined && !leads()) for (const [id, n, word] of [["d", v.deck.length, "to come"], ["o", v.gone?.length ?? 0, "spent"]] as const) { const p = this.pile(id === "d"); if (id === "o" && n === 0 && this.hot !== id) continue; t.save(); t.globalAlpha = this.phone || this.hot === id ? 1 : 0.78; t.font = font(28 * z); const wide = t.measureText(`${n}`).width, high = 24 * z; write(t, n, p.x + 0.5 * high, p.y - 8 * z, 28 * z, C.chalk); palm(t, p.x - 0.5 * wide - 2 * z, p.y - 9 * z, high, C.chalk); write(t, word, p.x, p.y + 15 * z, fine(this.phone, z), C.bone, "center", "sans", 400); t.restore(); }
    if (!this.busy) for (const id of this.people()) { const p = this.p(id), hot = this.hot === id || this.grab?.id === id; t.save(); t.strokeStyle = C.lamp; t.lineWidth = (hot ? 4 : 2.4) * z; t.globalAlpha = hot ? 1 : 0.7; t.beginPath(); t.arc(p.x, p.y, 26 * z, 0, 7); t.stroke(); if (this.grab?.id === id) { t.setLineDash([4 * z, 8 * z]); t.beginPath(); t.moveTo(p.x, p.y); t.lineTo(this.mouse.x, this.mouse.y); t.stroke(); } t.restore(); }
  }
  /** From the turn before the first light goes, the small window on Viviston. */
  /** Whether the small window on the city is there: when a light is about to go. The battle over the city has a place of its own (`swarm.tsx`). */
  private watches(v: Fight): boolean { return v.battle === undefined && (v.lights ?? 0) > 0 && v.turn >= this.o.rules.dark - 1; }
  /** Where the lights and the Swarmers of the battle lie over the board (`swarm.tsx`), for what is said beside a thing. */
  private besieged(v: Fight): readonly (Spot & { readonly r: number })[] { const [wide, high, r] = this.phone ? [150, 74, 22] : [230, 120, 34]; return v.battle === undefined ? [] : Array.from({ length: Math.ceil(wide / r) }, (_, i) => Array.from({ length: Math.ceil(high / r) }, (_, j) => ({ x: this.w - (i + 0.5) * r, y: this.bar + (j + 0.7) * r, r: 0.8 * r }))).flat(); }
  private lights(t: CanvasRenderingContext2D, v: Fight): void {
    const { dark } = this.o.rules;
    // When the last ship is gone the city answers, for some seconds as bright as it can (asked for so by the lead, 2026-12-22).
    const open = this.o.rules.over(v) === "in";
    /* and Sentence is gone when its last block is off her */ this.opened = open && this.won ? (this.opened ?? this.now) : null;
    const since = this.opened === null ? null : this.now - this.opened;
    if (!this.watches(v)) return;
    city(t, this.window, this.z, fine(this.phone, this.z, 16), v.lights ?? 0, open || dark - v.turn > 1 ? null : Math.max(0, dark - v.turn), this.o.city ?? null, since === null ? 0 : this.o.calm ? 0.7 : Math.min(1, since / 0.9) * (0.45 + 0.55 / (1 + Math.max(0, since - 5) ** 2)));
  }
  /** Who is left, `n`: the act it is told of, `ms`: when, in the time of the playing act. */
  private left: { readonly n: number; readonly says: string; readonly ms: number; from: number | null; at: Plate | null } | null = null;
  private tells(s: Shown, before: Fight, after: Fight): void {
    const { n, events } = s.played as NonNullable<Shown["played"]>, news: News | null = /* there the box speaks, and here the wall shows it */ leads() || walled(before) ? null : counts({ events, before, after });
    if (news !== null) this.left = { n, says: news.says, ms: comes(events, news.at, this.o.brief?.() === true, this.o.longer?.(before)), from: null, at: null };
  }
  private count(t: CanvasRenderingContext2D): void {
    const it = this.left;
    if (it === null) return;
    const px = fine(this.phone, this.z, 18), { lines, w, h } = speech(t, it.says, Infinity, px);
    if (it.from === null) {
      // Its moment in the turn that plays; when that was hurried, at once.
      const t0 = this.playing === null ? null : (this.shown as Shown).clock();
      if (this.playing !== null && (t0 === null || t0 < it.ms)) return;
      it.from = this.now;
      it.at = { x: this.phone ? 90 : 150 * this.z, y: this.bar + (this.phone ? 6 : 12 * this.z), w, h };
    }
    const since = this.now - it.from, long = reads(it.says);
    if (it.at === null || since > long) { this.left = null; return; }
    t.save(); t.globalAlpha = this.o.calm ? 1 : Math.min(1, since / 0.18, (long - since) / 0.4); quote(t, lines, it.at.x, it.at.y, px, C.chalk); t.restore();
  }
  /** Since when nobody stands between her and the city. */
  private opened: number | null = null;
  /** The middle of the button that ends the turn, or on a phone, where it fills its corner, what stands over it. */
  private button(): Mark { return this.phone ? { x: this.iconic ? this.pile(true).x : (this.pile(true).x + this.pile(false).x) / 2, y: this.pile(true).y - 6, r: 24 } : { x: this.w - 132 * this.z, y: this.h - 52 * this.z, r: 106 * this.z }; }
  /** After an act: something is still on its way to where it belongs. */
  private moving(): boolean { return this.now - this.shifted < 1.2 && [...this.pos].some(([id, q]) => { const to = this.home.get(id); return to !== undefined && Math.hypot(q.x - to.x, q.y - to.y) > 8 * this.z; }); }
  /** `shy`: it is only shown where it covers no number. Whether it is shown. */
  private speak(v: Fight, { at: id, text, spot, what }: Line & { readonly spot?: Spot }, shy = false): boolean {
    // About a rib it stands above her back: her side is where she is looked at (asked for by the lead, 2026-12-23). In the new look it speaks of the blow that ends there, and stands beside its way (`notes`).
    const rib = isWound(id) && spot === undefined, at = spot ?? (id === END ? this.button() : this.p(id)), p = !rib ? at : this.trial ? { ...this.countsAt(Number(id.slice(1))), /* the wound itself is ringed, and its line comes down to her over that */ ...(what === CLOSES ? { x: this.woundAt(Number(id.slice(1))).x } : {}) } : { x: at.x, y: at.y - BACK * this.k };
    return this.o.note({ text, shy, turn: v.turn, acts: this.played, moving: this.moving(), at: { x: p.x, y: p.y, ...(rib && what !== CLOSES ? { rib: Number(id.slice(1)) } : {}), r: id === END ? this.button().r : rib ? 6 * this.z : isWound(id) ? 58 * this.z : handOf(v, id) !== undefined ? 40 * this.z : this.radius(id) + 20 * this.z } }) !== false;
  }
  /** How high the so manieth row of what drifts lies. Where people have their words over the button the last row ends above those: on a phone it lay under them (asked for so, 2026-12-25). */
  private driftsAt(n: number): Spot {
    const { k } = this, full = this.phone ? 54 : 150 * k, least = this.phone ? 42 : 94 * k, many = 1 + Math.max(0, ...this.adrift.values());
    // They end over what is said of the next turn, and over the button: nine wrecks lay on both (two players, 2026-12-28). Where they would, they begin higher, and where that is not enough there are more than two beside one another.
    const low = Math.min(this.overWords - (this.phone ? 28 : 78 * k), this.h - (this.phone ? 113 : 232 * k)), under = this.bar + 230 * k + (this.phone ? 26 : 0), fits = (from: number): number => 1 + Math.max(0, Math.floor((low - from) / least)), first = 2 * fits(under) >= many ? under : this.bar + (this.phone ? 62 : 120 * k), wide = Math.max(2, Math.ceil(many / fits(first))), last = Math.ceil(many / wide) - 1, col = n % wide;
    return { x: this.phone ? this.w - 58 - 70 * col : this.w - (96 + 150 * col) * this.z, y: first + Math.floor(n / wide) * (last === 0 ? full : Math.min(full, Math.max(least, (low - first) / last))) };
  }
  /** Whether a loose thing is still on its way to where it will drift. */
  private sails(id: string): boolean { const q = this.pos.get(id), to = this.home.get(id); return this.adrift.has(id) && q !== undefined && to !== undefined && Math.hypot(q.x - to.x, q.y - to.y) > 40 * this.z; }
  /** Her hands and all the ships are there to be seen, and stand where they stay: before that there is nothing to speak of (asked for so, 2026-12-24). */
  get here(): boolean {
    const v = this.view; if (v === null || this.legible < 1 || this.o.her.coming() || this.arms.there?.() === false || (this.arms.along !== undefined && v.arms.some((a) => this.arms.along!(a.id, 0) === null))) return false;
    return v.foes.every((f) => DRAWN.has(f.kind) || this.hulls?.there?.(f.kind) !== false);
  }
  private teach(t: CanvasRenderingContext2D, v: Fight): void {
    const s = this.shown as Shown;
    // No word stands on a board whose ships are still coming, or going. Said before they are there, its line ended on her bare hide and stayed so (2026-12-24).
    if (this.busy || !this.here || this.cleared !== null || s.see.over !== null) { this.o.note(null); this.lesson = null; return; }
    if (this.refusal !== null) { this.speak(v, this.refusal); return; }
    // The line about what is new. It goes for good when it is pressed away, or when what it is about has passed.
    const now = line(v, this.o.rules, this.grab?.id ?? null, new Map([...this.dropped].flatMap(([id, { what, turn }]) => (turn === v.turn ? [[id, what] as const] : []))), crates(v) < this.cargo, s.act, this.turned?.n === this.played ? this.turned.hand : null);
    if (this.said !== null && this.grab === null && !stays(this.said, now, v.turn)) { if (!byDoing(this.said.what)) learnt(this.said.what); this.said = null; }
    this.said = this.said !== null ? asNow(this.said, now) : now === null || known(now.what) ? null : { ...now, turn: null };
    // Beside a piece that is still under way it would run along, and of a wall nothing is left to hold before that has come down.
    if (this.said === null || this.grab !== null || (this.hot !== null && !this.onNote && this.said.what !== TAKES_A_SHIP) || this.sails(this.said.at) || this.rubble(this.said.at) < 1) this.o.note(null);
    else if (this.speak(v, this.said, true)) {
      this.said = { ...this.said, turn: this.said.turn ?? v.turn }; saw(this.said.what); if (oncePerFight(this.said.what)) saidNow(this.said.what, v.turn);
      // Among several hands and things it is this one that is meant (asked for so by the lead, 2026-12-22).
      const { at, what } = this.said, p = what !== TAKES_A_SHIP && (handOf(v, at) !== undefined || (thingOf(v, at) !== undefined && thingOf(v, at)?.home === null)) ? this.p(at) : null;
      if (what === CLOSES) { const q = this.woundAt(Number(at.slice(1))); t.save(); t.strokeStyle = C.lamp; t.lineWidth = 3.4 * this.z; t.beginPath(); t.arc(q.x, q.y, 36 * this.z, 0, 7); t.stroke(); t.restore(); }
      if (p !== null) { t.save(); t.strokeStyle = C.lamp; t.lineWidth = 3.4 * this.z; t.beginPath(); const lifted = this.hung(v, at); /* round what she holds up it is close, off its hand's number (asked for so, 2026-12-23) */ const q = thingOf(v, at), many = q?.kind === "crate" && lifted?.up === true ? boxesIn(q) : 0, size = stackSize(many), wide = (lifted?.wide ?? 0) * (many > 1 ? Math.min(BROAD, size.wide / size.high) : 1); if (lifted !== null) t.roundRect(p.x - wide / 2 - 10 * this.z, p.y - lifted.high / 2 - 10 * this.z, wide + 20 * this.z, lifted.high + 20 * this.z, 12 * this.z); else t.arc(p.x, p.y, (handOf(v, at) !== undefined ? 27 : 56) * this.z, 0, 7); t.stroke(); t.restore(); }
    }
    // The movement, once, to one who sits still. The lesson shows each one it asks for, as long as it waits for it.
    // Not beside a line that has a movement of its own: that one is shown, or the words said one thing and the hand did another (2026-12-24).
    const { said } = this, own = said !== null && /^(fling|cover|wound|wreck)/.test(said.what), of = own ? said.what : null;
    // One that was begun beside another line, or for a hand that has gone since, stops: a turn ended by its button left it running, and it came from beyond the page to a ship while the words spoke of a container (2026-12-24).
    if (this.lesson !== null && (this.lesson.of !== of || !s.legal.has(this.lesson.move.key))) this.lesson = null;
    if ((leads() ? s.legal.size > 0 && !s.legal.has(END) : !known("move") && !own && !firstHand()) && this.lesson === null && this.grab === null && this.sat > (!leads() ? 8 : /* what comes after the last word */ [...s.legal].every((k) => k.startsWith("stow:")) ? 0.8 : 1.6)) {
      const key = this.o.rules.best(s.see, [...s.legal]) ?? (leads() ? [...s.legal][0] ?? null : null), move = key === null ? null : moveOf(key);
      this.sat = 0;
      if (move !== null) this.lesson = { move, from: this.now, of };
    }
    // What a line speaks of is shown, once, to one who sits before it: the first ship that can be thrown, a container for the rib that is hit, a hand for a wound, and a wreck into a cubicle.
    const shown = said === null ? "" : `${said.what} shown`, fights = this.o.rules.over(v) === null;
    if (said !== null && own && !known(shown) && fights && this.lesson === null && this.grab === null && this.sat > 4) {
      const all = [...s.legal].map((q) => ({ q, to: thingOf(v, q.split(":")[2] ?? "") })), crates = all.filter(({ q, to }) => q.startsWith("grab:") && to?.kind === "crate" && to.home !== null), near = crates.filter(({ to }) => `w${to?.home}` === said.at);
      const key = this.o.rules.best(s.see, (said.what === "fling" ? all.filter(({ q }) => q.startsWith(`throw:${said.at}:`)) : said.what === "wreck" ? all.filter(({ q }) => q.startsWith(`stow:${said.at}:`)) : said.what.startsWith("wound") ? all.filter(({ q }) => q.startsWith("grab:") && q.endsWith(`:${said.at}`)) : near.length > 0 ? near : crates).map(({ q }) => q)), move = key === null ? null : moveOf(key);
      this.sat = 0;
      if (move !== null) { learnt(shown); this.lesson = { move, from: this.now, of }; }
    }
    // Whatever is done meanwhile is what one looks at: the line ran on over a breaking ship.
    if (this.busy || !fights) this.lesson = null;
    if (this.lesson === null) return;
    const { move, from } = this.lesson, q = (this.now - from) / 2.6, a = this.pullsAt(move.who), b = this.spot(move), z = this.z;
    if (q >= 2 || b === null) { if (!leads()) learnt("move"); this.lesson = null; return; }
    const /* into a cubicle and not under it */ stows = move.verb === "stow", low = stows ? 0 : 26 * z, at = ease(((q % 1) - 0.15) / 0.6), x = a.x + (b.x - a.x) * at, y = a.y + (b.y + low - a.y) * at - 60 * z * Math.sin(at * Math.PI), fade = Math.min(1, (q % 1) * 8, (1 - (q % 1)) * 6);
    // The lesson asks for no stowing: once it is shown, the hand does it (asked for so, 2026-12-23).
    if (stows && leads() && at >= 1) { this.lesson = null; queueMicrotask(() => this.send(move.key)); return; }
    // The container that is taken lights up as it is reached, and the rib it will stand before.
    const crate = thingOf(v, move.to), rib = /^r\d$/.test(move.to ?? "") ? move.to!.slice(1) : (crate?.home ?? null), near = ease(2 * at - 1) * Math.max(0, fade); if (rib !== null) this.kindles(`rib:${rib}`, near); if (crate !== undefined) this.kindles(this.berths.get(crate.id), near);
    if (stows) { t.save(); t.globalAlpha = Math.max(0, fade); for (const m of this.moves) if (m.verb === "stow" && m.who === move.who) this.opensTo(t, m, m.key === move.key && at > 0.5); t.restore(); }
    t.save(); t.globalAlpha = fade; t.strokeStyle = C.lamp; t.lineWidth = 5 * z; t.lineCap = "round"; t.setLineDash([3 * z, 12 * z]);
    t.beginPath(); for (let i = 0; i <= 20; i++) { const u = (at * i) / 20; t.lineTo(a.x + (b.x - a.x) * u, a.y + (b.y + low - a.y) * u - 60 * z * Math.sin(u * Math.PI)); } t.stroke(); t.setLineDash([]);
    // Where one would press: a bright point in a ring. No hand is drawn there: the only ones there are, are hers.
    t.translate(x, y); t.fillStyle = "#fff9ee"; t.strokeStyle = "#fff9ee"; t.lineWidth = 2.4 * z;
    t.beginPath(); t.arc(0, 0, 5.5 * z, 0, 7); t.fill(); t.beginPath(); t.arc(0, 0, 17 * z, 0, 7); t.stroke();
    // A dotted way and a ring said nothing by themselves (three of five, 2026-12-26): what it shows has its two or three words. The lesson has its own sentence.
    if (inked && !leads()) { const deed = move.verb === "throw" ? "Throw it" : move.verb === "stow" ? "Stow it" : move.verb === "put" ? "Set it here" : move.verb === "move" ? "Move the hand" : foeOf(v, move.to) !== undefined || isWound(move.to ?? "") ? "Hold it" : "Take it"; write(t, deed, 0, /* over a wound its number stands */ (isWound(move.to ?? "") ? 34 : -30) * z, Math.max(this.phone ? 13 : 16, 19 * z), C.lamp); }
    t.restore();
  }
  /** Where one would press to pull at this: a hand on a ship that can be taken somewhere itself is had by its arm, below the ring. */
  private pullsAt(id: string): Spot { const v = this.view as Fight, a = handOf(v, id), f = a === undefined ? undefined : foeOf(v, a.on); return (a === undefined || f === undefined || !this.goesAlong(f) ? undefined : this.belowRing(a)) ?? this.p(id); }
  /** What is in her hands, and would be hers if the fight ended so. */
  /** So many containers she has when the fight is over, if that is how it ends. */
  private crates(at: Fight, v: Fight): number { const { rules } = this.o; return rules.keeps(at).reduce((n, id) => { /* one that comes back to her is hers as it lands (asked for so, 2026-12-24) */ if (this.unspent.has(id)) return n; const q = thingOf(at, id) ?? thingOf(v, id); return n + (q === undefined ? 0 : q.kind === "crate" ? rules.pays(at, id) : hersIn(q)); }, 0); }
  /** The last ship is broken: the doors over her back rise while it still drifts (asked for so, 2026-12-23). */
  private won = false;
  /** Until then the last of a wall comes down. A press that breaks it is over long before, and her doors rose into the stone. */
  private stoneTill = 0;
  /** A wall that is broken still stands there, and falls: until when, and where its foot was. For that long her arms went behind it, and her hands had none (found 2026-12-24). */
  private ruin: { readonly foot: number; readonly till: number } | null = null;
  /** Where another ship comes at once, what is not brought home goes out before the board does. */
  private leftBehind(id: string): number { return this.going === null || this.view?.follows !== true || this.going.ids.has(id) ? 1 : Math.max(0, 1 - (this.now - this.going.from) / 0.4); }
  /** Until when the stone of a broken wall falls. */
  private down_ = -Infinity;
  /** What the next fight goes on with, where its ship comes as this one still falls: the stone, by the clock of this board (asked for so, 2026-12-24). */
  handsOver(): Omit<Falls, "taken"> {
    const v = this.view as Fight, { page, sky } = this, back = this.o.her.under(this.w * 0.475)?.y ?? sky.foot + 90 * this.k; let at = this.now;
    return {
      draw: (g, t, dt) => {
        if (at >= this.down_) return false;
        at += dt;
        this.wall?.draw(g, v, page, at, dt, false, true, undefined, (x) => herBack.at(x));
        this.gates?.draw(g, v, page, at, dt, false, { there: false, alpha: 1, at: (id) => this.p(id), caught: () => false, pieces: null, rams: () => false, out: (f) => !this.inGates(v, f), beams: [], jolt: { x: 0, y: 0 }, hangs: null, back: (x) => herBack.at(x), her: herBack.outline() });
        this.slabs.draw(g, undefined, null, sky, back, at, false, { alpha: 1, comes: null });
        this.past.draw(t, at, sky.h);
        return true;
      },
    };
  }
  /** What still falls of the fight before this one. */
  private before_: Falls | null = null;
  /** The foot of the wall that is seen now. Null: there is none. */
  /** The colours of those `crates` counts, from her first berth on: the bar let go of its last one whichever was thrown (found by players, 2026-12-26). */
  private colours(v: Fight): readonly (string | null)[] {
    const { rules } = this.o, berth = (id: string): number => Number(/\d+$/.exec(this.berths.get(id) ?? "")?.[0] ?? Infinity);
    return rules.keeps(v).flatMap((id) => { const q = this.unspent.has(id) ? undefined : thingOf(v, id); return q === undefined ? [] : [{ id, paints: q.kind === "crate" ? this.paintsOf(q, rules.pays(v, id)) : Array.from({ length: hersIn(q) }, () => null) }]; })
      .sort((a, b) => { const x = berth(a.id), y = berth(b.id); return x === y ? 0 : x - y; }).flatMap((q) => q.paints);
  }
  private wallsFoot(v: Fight): number | null { return this.gates !== null && gated(v) ? footOf(this.page) : walled(v) ? wallFoot(this.page) : this.ruin !== null && this.now < this.ruin.till ? this.ruin.foot : null; }
  /** While nothing plays the fight as it is says whether it is won: asked once for each. */
  private judged: Fight | null = null;
  /** What the bar was told last. */
  private told = "";
  private living(v: Fight, end: Fight | null): void {
    if (this.o.living === undefined) return;
    const see = this.shown?.see ?? null; if (this.playing === null && see !== null && this.judged !== see && this.now >= this.stoneTill) { this.judged = see; this.won = ["take", "in"].includes(this.o.rules.over(see) ?? ""); }
    const now: Living = { blood: v.blood - this.returning(), bloodMax: v.max, containers: this.crates(v, v), paints: this.colours(v), lights: v.lights ?? 0, won: this.won };
    const at = end === null || this.lies === null ? now : { blood: end.blood, containers: this.crates(this.lies, v), lights: end.lights ?? 0 };
    const goes: Goes = { ...(at.blood === now.blood ? {} : { blood: at.blood }), ...(at.containers === now.containers ? {} : { containers: at.containers }), ...(at.lights === now.lights ? {} : { lights: at.lights }) }, all = JSON.stringify([now, goes]);
    if (all !== this.told) { this.told = all; this.o.living(now, goes); }
  }
  /** The fight as it is paid if it is over when this turn ends, as things lie: what "Hers now" always means (asked for so by the lead, 2026-12-22). While something plays it stays as it was. */
  private lies: Fight | null = null;
  /** What she holds then that is not paid all the same. */
  private unpaid: ReadonlySet<string> = new Set();
  /** What somebody aboard keeps of it, and who: it has their face, in a hand or in a cubicle (reported 2026-12-24: a prison ship that came alone paid nothing, twice, and nothing had said so). */
  private keepers: ReadonlyMap<string, string> = new Map();
  /** What is hers now and will not be when the turn ends, though nothing uses it up: somebody lets go of it, or something takes it. */
  private leaves: ReadonlySet<string> = new Set();
  /** Of what is hers if the fight ends now that which the bar does not say, for its row of containers says those: each as its picture and its number, over her blood, where no ship ever is (asked for so, 2026-12-23). */
  private held(t: CanvasRenderingContext2D, v: Fight, at: Fight, won: boolean): void {
    const z = this.z, all = new Map<string, { readonly q: Thing; n: number }>();
    for (const id of this.o.rules.keeps(at)) { const q = thingOf(at, id) ?? thingOf(v, id); if (q === undefined || q.kind === "crate") continue; const key = `${q.kind} ${q.of ?? ""}`, had = all.get(key), n = this.o.rules.pays(at, id); if (n === 0) continue; if (had === undefined) all.set(key, { q, n }); else had.n += n; }
    // A ship that breaks with this turn is no wreck yet: whose it will be is said here, and there is still time for another.
    for (const id of this.keepers.keys()) { const q = thingOf(at, id); if (q?.kind === "wreck" && thingOf(v, id) === undefined) all.set(id, { q, n: 0 }); }
    [...all.values()].slice(0, 3).forEach(({ q, n }, i) => {
      const { x, y } = this.heldAt(i), im = q.kind !== "wreck" || this.hulls === null ? null : piece(q.of ?? "picket", q.id);
      t.save(); t.translate(x, y); if (won) { t.shadowColor = C.lamp; t.shadowBlur = 18 * z; } if (q.kind === "plate") plate(t, 20 * z); else if (q.kind === "shell") this.shell(t, 40 * z, false, q); else if (im !== null) t.drawImage(im, -34 * z, -28 * z, 68 * z, 56 * z); else wreck(t, q.of ?? "pike", 20 * z); t.restore();
      const who = n === 0 ? this.keepers.get(q.id) : undefined, its = who === undefined ? null : this.facedBy(who);
      if (its === null) write(t, n, x + 36 * z, y, 26 * z, C.chalk, "left"); else lay(t, [its], { x: x + 36 * z, y }, this.iconPx(), "left"); this.icons.push({ x: x - 34 * z, y: y - 28 * z, w: 90 * z, h: 56 * z, /* a ship that breaks this turn is no wreck yet */ id: thingOf(v, q.id) === undefined ? "d" : q.id, title: this.o.rules.tell(at, q.id)?.title ?? "", says: its?.says ?? "Yours if the fight ends with this turn." });
    });
  }
  private heldAt(i: number): Spot { const z = this.z; return this.phone ? { x: 34 + 92 * z * i, y: /* clear of the blood she will have, and of the city's lights */ this.h - (this.view?.battle === undefined ? 134 : 196) } : { x: (66 + 104 * i) * z, y: this.h - 250 * z }; }
  private hers(t: CanvasRenderingContext2D, v: Fight, then: Fight, end: Fight | null): void {
    if (end !== null) {
      this.lies = this.o.rules.paid(then);
      const pays = new Set(this.o.rules.keeps(this.lies));
      this.keepers = this.o.rules.kept(this.lies);
      this.unpaid = new Set(end.things.flatMap((q) => ((q.kind === "crate" || q.kind === "wreck") && !pays.has(q.id) && !this.keepers.has(q.id) && thingOf(v, q.id) !== undefined && handsOn(end, q.id).length > 0 ? [q.id] : [])));
      this.leaves = new Set(end.over !== null ? [] : this.o.rules.keeps(then).filter((id) => !pays.has(id) && !this.unpaid.has(id) && !this.keepers.has(id) && thingOf(then, id)?.home === null && (thingOf(end, id)?.n ?? 1) > 0));
    }
    if (leads()) return;
    const z = this.z, won = end?.over === "won", at = v.over !== null || this.lies === null ? v : this.lies, y = this.bar + 24 * z;
    if (this.iconic) { this.held(t, v, at, won); return; }
    write(t, this.going !== null ? "Yours" : "Yours now", 26 * z, y, 19 * z, won || this.going !== null ? C.lamp : C.lagoon, "left");
    const keeps = this.o.rules.keeps(at).flatMap((id) => { const q = thingOf(at, id) ?? thingOf(v, id); return q === undefined ? [] : [q]; }), crates = keeps.filter((q) => q.kind === "crate"), rest = keeps.filter((q) => q.kind !== "crate");
    t.save(); t.translate(48 * z, y + 40 * z); box(t, crates[0] === undefined ? null : this.paint(crates[0].id), 44 * z); t.restore();
    write(t, this.crates(at, v), 78 * z, y + 41 * z, 28 * z, C.chalk, "left");
    rest.forEach((q, i) => { const times = this.o.rules.pays(at, q.id); if (times > 1) write(t, `×${times}`, (186 + 76 * (i % 3)) * z, y + (62 + 62 * Math.floor(i / 3)) * z, 20 * z, C.lamp); });
    rest.forEach((q, i) => { t.save(); t.translate((154 + 76 * (i % 3)) * z, y + (42 + 62 * Math.floor(i / 3)) * z); if (q.kind === "plate") plate(t, 24 * z); else if (q.kind === "shell") this.shell(t, 44 * z, false, q); else { if (won) { t.shadowColor = C.lamp; t.shadowBlur = 18 * z; } const im = this.hulls === null ? null : piece(q.of ?? "picket", q.id); if (im !== null) t.drawImage(im, -50 * z, -41 * z, 100 * z, 82 * z); else wreck(t, q.of ?? "pike", 27 * z); } t.restore(); });
  }
  /** One of each thing a turn shows, too faint to be seen, in the first picture of the fight: whatever a browser draws for the first time it has to make ready first, and the first shot was held up by it (2026-12-22). */
  private cold = true;
  private warm(t: CanvasRenderingContext2D): void {
    this.cold = false;
    const x = this.w / 2, y = this.h * 0.4, from = this.now - 0.4, z = this.z;
    this.effects(t, [{ k: "chips", x, y, way: { x: 0, y: 1 }, n: 3, size: 9, color: "#39434e", from, life: 1, seed: 1 }, { k: "bits", x, y, n: 6, color: "#d2374a", from, life: 1, seed: 1 }, { k: "drops", x, y, n: 4, from, life: 1 }, { k: "ring", x, y, r: 60 * z, color: "#e8cbbf", from, life: 1 }, { k: "mark", x, y, weapon: "saw", color: "#ffb3a5", from, life: 1 }, { k: "say", x, y, text: "−+0123456789", color: "#ff7a68", from, life: 1 }], 0.004);
  }
  /** `faint`: how much of them is seen. */
  private effects(t: CanvasRenderingContext2D, all: readonly Fx[] = this.fx, faint = 1): void {
    const z = this.z;
    for (const e of all) {
      const q = this.aged(e);
      if (q < 0 || q > 1) continue;
      t.save();
      if (e.k === "say") {
        if (e.of !== undefined && this.view !== null && (isWound(e.of.id) || foeOf(this.view, e.of.id) !== undefined)) {
          // One that was swung and is home again has its loss by its hull number, and no more under it, where the hands are (asked for so, 2026-12-24).
          const f = e.of.flew === true && e.lost !== undefined && !this.flights.has(e.of.id) ? foeOf(this.view, e.of.id) : undefined; if (f !== undefined && e.lost !== undefined) e.of = { ...this.numbered(f, e.lost.n, e), from: { x: e.of.x, y: e.of.y, at: this.now } };
          const p = this.p(e.of.id), { from } = e.of, goes = from === undefined || this.o.calm ? 1 : ease((this.now - from.at) / 0.2); e.x = p.x + e.of.x + ((from?.x ?? 0) - e.of.x) * (1 - goes); e.y = p.y + e.of.y + ((from?.y ?? 0) - e.of.y) * (1 - goes);
        }
        // It comes a little too large, for a tenth of a second.
        const px = ((e.px ?? 38) + (this.o.calm ? 0 : 15 * Math.max(0, 1 - (this.now - e.from) / 0.1))) * z;
        t.globalAlpha = faint * (q < 0.7 ? 1 : (1 - q) / 0.3); write(t, e.text, e.x + (e.of?.way.x ?? 0) * ease(q), Math.max(this.bar + 0.6 * px, e.y + (e.of?.way.y ?? -42 * z) * ease(q)), px, e.color);
      }
      else if (e.k === "part") {
        const runs = this.o.calm ? 0 : Math.max(0, 1 - (e.life - (this.now - e.from)) / RUNS) ** 2, p = this.p(e.of.id), pops = this.o.calm ? 0 : 15 * Math.max(0, 1 - (this.now - e.from) / 0.1);
        t.globalAlpha = faint * (1 - 0.4 * runs); write(t, e.text, p.x + e.of.x + e.by.x * (1 - runs), p.y + e.of.y + e.by.y * (1 - runs), (34 + pops) * z, C.chalk);
      }
      else if (e.k === "pours") {
        // It is thrown out of her and falls; behind it runs what it is a number of.
        const at = (u: number): Spot => (this.o.calm ? e : { x: e.x + (e.to.x - e.x) * u, y: e.y + (e.to.y - e.y) * u * u - 46 * z * 4 * u * (1 - u) * (1 - u) }), head = at(q);
        for (let i = 0; i < 14 && !this.o.calm; i++) { const u = q - 0.02 * i, p = at(Math.max(0, u)), s = Math.max(1, (1 - i / 14) * 0.3 * e.px) * z; if (u <= 0) break; t.globalAlpha = faint * 0.85 * (1 - i / 14); t.fillStyle = "#b3162c"; t.beginPath(); t.arc(p.x, p.y, s, 0, 7); t.fill(); }
        if (e.text !== "") { t.globalAlpha = faint; write(t, e.text, head.x, head.y, (e.px + (38 - e.px) * q) * z, "#ff7a68"); }
      }
      else if (e.k === "home") {
        // It comes off the hull, turns over and falls into her; whoever is spared the way sees it where it goes in.
        const u = this.o.calm ? 1 : ease(q), way = e.to.x < e.x ? -1 : 1, by = { x: (e.x + e.to.x) / 2 + way * 90 * z, y: Math.min(e.y, e.to.y) + 0.2 * Math.abs(e.to.y - e.y) }, x = (1 - u) ** 2 * e.x + 2 * u * (1 - u) * by.x + u * u * e.to.x, y = (1 - u) ** 2 * e.y + 2 * u * (1 - u) * by.y + u * u * e.to.y;
        t.globalAlpha = faint * Math.min(1, (1 - q) * 6); t.save(); t.translate(x, y); t.rotate(way * (this.o.calm ? 0 : 7 * (1 - u))); /* as it lay there */ wreck(t, "pike", 54 * z); t.restore(); write(t, `${e.n}`, x, y, 38 * z, C.good);
      }
      else if (e.k === "returns") {
        // Left of her and past the head of the wall, so that nobody loses it out of sight.
        const by = { x: e.to.x + 0.1 * (e.x - e.to.x), y: e.y + 0.3 * (e.to.y - e.y) }, on = (u: number): Spot => ({ x: (1 - u) ** 2 * e.x + 2 * u * (1 - u) * by.x + u * u * e.to.x, y: (1 - u) ** 2 * e.y + 2 * u * (1 - u) * by.y + u * u * e.to.y }), t0 = this.now - e.from - REPAYS.waits, all = Math.min(40, e.n);
        for (let i = 0; i < all; i++) {
          const u = (t0 - (REPAYS.runs * i) / all) / REPAYS.flies; if (u <= 0 || u >= 1) continue; const p = on(ease(u)), way = on(Math.min(1, ease(u) + 0.02)), wild = (i * 0.618) % 1 - 0.5, out = 26 * z * wild * Math.sin(Math.PI * Math.min(1, u * 1.15)), long = Math.hypot(way.x - p.x, way.y - p.y) || 1, s = (5 + 5 * ((i * 0.37) % 1)) * z;
          t.save(); t.globalAlpha = faint * Math.min(1, u * 8); t.translate(p.x - ((way.y - p.y) / long) * out, p.y + ((way.x - p.x) / long) * out); t.rotate(Math.atan2(way.y - p.y, way.x - p.x)); t.fillStyle = "#d0142f"; t.beginPath(); t.ellipse(0, 0, s * (1 + 0.9 * Math.sin(Math.PI * u)), s, 0, 0, 7); t.fill(); t.fillStyle = OWED; t.beginPath(); t.arc(s * 0.5, -s * 0.3, s * 0.3, 0, 7); t.fill(); t.restore();
        }
        const u = ease(Math.min(1, t0 / REPAYS.flies)), p = on(Math.max(0, u)); if (u < 1) { t.globalAlpha = faint; write(t, `+${e.n}`, p.x + 34 * z, p.y - 26 * z, 38 * z, OWED); }
      }
      else if (e.k === "mark") { t.globalAlpha = faint * (q < 0.6 ? 1 : (1 - q) / 0.4); mark(t, e.weapon, e.x, e.y, 58 * z, e.color); }
      else if (e.k === "chips") {
        // Pieces of plate: each turns over at its own pace and goes on at its own speed, for nothing holds it back; only the light on it goes.
        const to = Math.atan2(e.way.y, e.way.x);
        t.fillStyle = e.color; t.strokeStyle = inked ? "rgba(38,33,44,.9)" : "rgba(214,226,238,.5)"; t.lineWidth = Math.max(0.7, z);
        // In a drawing each of them has its own line round it: there are fewer, and they are larger.
        const many = inked ? Math.ceil(0.4 * e.n) : e.n, large = inked ? 1.5 : 1;
        for (let i = 0; i < many; i++) {
          const u = Math.abs(Math.sin(e.seed + i * 12.9898) * 437.585) % 1, w = Math.abs(Math.sin(e.seed * 3 + i * 78.233) * 125.431) % 1, way = e.line === undefined ? to + (u - 0.5) * 3.4 : Math.atan2(e.line.y, e.line.x) + (i % 2) * Math.PI + (u - 0.5) * 0.9, far = (30 + 210 * w * w) * (0.25 * (1 - (1 - q) ** 5) + 0.75 * q) * z, s = large * e.size * (0.35 + 0.65 * ((u * 7.7) % 1)) * z, turns = Math.cos(u * 9 + q * (4 + 9 * w));
          t.save(); t.globalAlpha = faint * Math.min(1, (1 - q) * 2.4); t.translate(e.x + (e.line?.x ?? 0) * (2 * w - 1) + Math.cos(way) * far, e.y + (e.line?.y ?? 0) * (2 * w - 1) + Math.sin(way) * far); t.rotate(e.line === undefined ? w * 6.3 + q * (u - 0.5) * 9 : way + (w - 0.5) * 0.7 + q * (u - 0.5) * 6); t.scale(1, 0.25 + 0.75 * Math.abs(turns));
          if (e.color === PLATE && (inked || !this.phone) && this.o.her.shard?.(t, inked && Math.floor(w * 97) % 8 === ENGINE && i > 0 ? /* one engine, not three */ i % 4 : Math.floor(w * 97) % (/* an engine or half a bow comes off only where a hull breaks */ e.n > 14 ? 8 : 4), (e.size > 11 && e.n <= 12 ? /* in her grip it only sheds slivers */ 3.4 : 7.5) * s, e.of) === true) { t.restore(); continue; }
          t.beginPath(); t.moveTo(-s, -s * 0.5); t.lineTo(s * 0.5, -s * (0.3 + 0.5 * w)); t.lineTo(s, s * 0.35); t.lineTo(-s * 0.4 * u, s * 0.6); t.closePath(); t.fill(); t.stroke(); t.restore();
        }
      } else if (e.k === "volley") { t.globalAlpha = faint; this.salvo(t, e); }
      else if (e.k === "ray") { t.globalAlpha = faint; ray(t, e.a, e.b, e.r, q, z); }
      else if (e.k === "crack") draws(e.of, 1000 * (this.now - e.from) * e.pace, z, this.o.calm, (id) => (this.pos.has(id) ? this.p(id) : null), (text, x, y, px, quiet) => { t.globalAlpha = faint * quiet; write(t, text, x, Math.max(this.bar + 0.6 * px, y), px, C.chalk); });
      else if (e.k === "revolt") { t.globalAlpha = faint; revolt(t, e.a, this.pos.has(e.of) ? this.p(e.of) : e.b, e.keel, (this.now - e.from) / e.lead, (e.life / e.lead) - 1, z); }
      // Fine stuff thrown off: most of it dust, drawn out while it is quick, and nothing falls out here.
      else if (e.k === "bits") {
        t.strokeStyle = e.color; t.lineCap = "round";
        for (let i = 0; i < e.n * 2; i++) {
          const s = Math.sin(e.seed + i * 12.9898) * 43758.5453, u = s - Math.floor(s), d = Math.sin(e.seed * 3 + i * 78.233) * 12543.11, w = d - Math.floor(d), way = u * 6.283, x = Math.cos(way), y = Math.sin(way);
          const far = (14 + 150 * w * w) * z, now = far * (1 - (1 - q) ** 3), was = Math.max(0, now - far * 0.3 * (1 - q) ** 2), grain = (0.7 + 2.1 * ((u * 17.3) % 1) ** 3) * z;
          t.globalAlpha = faint * (1 - q) * (0.35 + 0.65 * ((w * 9.7) % 1)); t.lineWidth = grain; t.beginPath(); t.moveTo(e.x + x * was, e.y + y * was); t.lineTo(e.x + x * now, e.y + y * now + 0.01); t.stroke();
        }
      } else if (e.k === "pot") { const s = this.now - e.from; t.globalAlpha = faint * Math.min(1, (1 - q) * 2.5); t.translate(e.x, e.y); breaksApart(t, e.long, s, { x: e.way.x * s, y: e.way.y * s }, e.turn); }
      else if (e.k === "dust") {
        // It goes out quickly, thins, and drifts on the way it went: nothing falls out here. Three soft ones to every two grains.
        for (let i = 0; i < 40; i++) {
          const u = Math.abs(Math.sin(e.seed + i * 12.9898) * 437.585) % 1, w = Math.abs(Math.sin(e.seed * 3 + i * 78.233) * 125.431) % 1, way = (i + u) * 2.4, far = (16 + 62 * w) * (0.35 + 0.65 * (1 - (1 - q) ** 4)) * z, x = e.x + Math.cos(way) * far + 30 * q * z, y = e.y + Math.sin(way) * far * 0.85 - 16 * q * z;
          t.globalAlpha = faint * (1 - q) ** 1.5 * (0.35 + 0.65 * u);
          if (i % 5 > 2) { t.globalAlpha *= 0.7; t.fillStyle = "#efece4"; t.beginPath(); t.arc(x, y, (0.4 + 0.9 * u) * z, 0, 7); t.fill(); continue; }
          const r = (9 + 15 * u + 18 * q) * z, soft = t.createRadialGradient(x, y, 0, x, y, r);
          soft.addColorStop(0, "rgba(240,238,230,.30)"); soft.addColorStop(0.45, "rgba(236,234,226,.13)"); soft.addColorStop(1, "rgba(236,234,226,0)");
          t.fillStyle = soft; t.beginPath(); t.arc(x, y, r, 0, 7); t.fill();
        }
      } else if (e.k === "gush") { t.globalAlpha = faint; gush(t, e, this.now - e.from, z); }
      else if (e.k === "drops") for (let i = 0; i < e.n; i++) { const s = Math.min(1, Math.max(0, q * 1.35 - i * 0.05)); if (s > 0 && s < 1) { t.globalAlpha = faint * (1 - s); drop(t, e.x + Math.sin(i * 7.3 + e.from) * 24 * z, e.y + 130 * s * s * z, 6 * z); } }
      else { t.globalAlpha = faint * (1 - q); t.strokeStyle = e.color; t.lineWidth = 7 * z * (1 - q) + 1; t.beginPath(); t.arc(e.x, e.y, e.r * (1.5 - 0.5 * ease(q)), 0, 7); t.stroke(); }
      t.restore();
    }
    this.fx = this.fx.filter((e) => this.aged(e) < 1);
  }
}
const k = (s: Stage): number => s.unit;
