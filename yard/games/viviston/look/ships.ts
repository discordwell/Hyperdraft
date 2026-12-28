// Which ship looks how: from the kind in the rules to its pictures and its numbers. The fight, the chart and "Hers now" all ask here; how it is drawn is in corvettes.ts.

import type { Way } from '../client/fight/blows.ts';
import { url } from './art.ts';
import { COURT } from './court.ts';
import { inked } from './dress.ts';
import { INK, INK_GANG } from './ink-ships.ts';
import { BITES, CHOPS, CUTS, DRILLS, DRIVEN_IN, DROPS, FLAYS, GOES_OFF, HOOKS, KNOCKS, LETS_GO, LOOMS, POSTS, RAKES, RAMS, RUBS, RUNS_OUT, SAWS, SEALED, SKIPS, SLAPS, SLICES, SLIDES, SPEARS, STABS, STAYS, STOOPS, SWINGS } from './moves.ts';
import { CRUSHED, HOUSE, LOOSE, SHEET } from './splinter.ts';
import { heftOf, slides, type Stone } from './stone.ts';

export type P = readonly [number, number];
/** Where a pane lies: its left upper corner, how wide and how high it is. */
export type Pane = readonly [number, number, number, number];
/** A knife on a rail: its picture, its point in that, how high the middle of its rail is, and the stretch of rail that is laid again and again: from where on, how long. It lies behind the hull with its edge up and its point to the stern, and swings out about the slot it comes through, so much of it below that; `slots`: where they are, from the stern on. */
export type Knife = { readonly src: string; readonly tip: P; readonly rail: number; readonly again: P; readonly hides: number; readonly slots: readonly P[] };
/** What a ship is laid together of. */
type Made =
  /** Its hull and the two halves of its bow, that turn about a hinge. `over`: what of the hull lies over them; its bow where they are shut; how far they stand apart where they are painted so, each of them, in radians; and the drum on it, along its edge: its cable goes round as what it hauls comes in, and `strand` is how far, in dots, until it looks the same again. */
  | { readonly t: 'jaws'; readonly body: string; readonly beak: string; readonly jaw: string; readonly hinge: P; readonly over?: { readonly src: string; readonly shut: string; readonly parted: number; readonly drum: readonly P[]; readonly strand: number } }
  /** One picture, and one of it as it strikes, painted on the same spot; null: there is none. */
  | { readonly t: 'whole'; readonly rest: string; readonly strikes: string | null; /** The two are shown by turns as it works, so that its saws run (ink dress). */ readonly flickers?: true; /** All of it, where the board draws a part by itself. */ readonly page?: string }
  /** One picture, and of the other only the blades that come out of their slots: each stands between two places along the hull. */
  | { readonly t: 'blades'; readonly rest: string; readonly strikes: string; readonly at: readonly P[] }
  /** Stone with pieces of it that hang free (stone.ts). */
  | Stone
  /** One picture with a row of teeth in it that runs: from where to where, `one` tooth wide, and a stretch of it that can be laid again and again. */
  | { readonly t: 'row'; readonly rest: string; readonly from: number; readonly to: number; readonly y: number; readonly high: number; readonly one: number; readonly again: { readonly x: number; readonly teeth: number } }
  /** One picture whose point goes into her, so long; and one of it as it dives, its ribs laid on: that begins so far before the first, and its point is hot. */
  | { readonly t: 'lance'; readonly rest: string; readonly strikes: string; readonly before: number; readonly point: number }
  /** One picture with a fan of blades before it, which spread from `root` on, about the height `y`; and one with all of them side by side in one comb, its points at `tip`. From there to `neck` it bends. */
  | { readonly t: 'fan'; readonly rest: string; readonly strikes: string; readonly root: number; readonly y: number; readonly tip: number; readonly neck: number }
  /** One picture with an open loop of cable at its bow, round `at` and all that lies before `to`; and one with that drawn shut to an eye at `eye`. Whatever it takes hangs in there: `hand`, by its wrist. */
  | { readonly t: 'noose'; readonly rest: string; readonly strikes: string; readonly at: P; readonly to: number; readonly eye: P; readonly hand: string; readonly wrist: P }
  /** One picture with round tanks in it, from the bow on, and one where they are full: what it has drunk fills them one after the other. */
  | { readonly t: 'drinks'; readonly rest: string; readonly strikes: string; readonly round: readonly P[]; readonly r: number }
  /** One picture, and one of it with all its blades on end: they stand up only where it rubs, over so many dots, and lie down again behind that. */
  | { readonly t: 'rasp'; readonly rest: string; readonly strikes: string; readonly wide: number }
  /** One picture, and what glows on its drum as that runs, with its place. */
  | { readonly t: 'reel'; readonly rest: string; readonly strikes: string; readonly at: P }
  /** One picture, one of it as it shoots a spar out of its bow, and that spar by itself, its point to the left and so high in its picture; and where the spars can come out: the first one, the lowest, and one between them. */
  | { readonly t: 'spears'; readonly rest: string; readonly strikes: string; readonly spar: string; readonly high: number; /** It lies behind the hull until it goes, and is only so long there; if not said, it is one of those painted at the bow. */ readonly hides?: number; /** It has one neck, and pecks with that at one bay after the other: the picture of it is as long as it can ever be, and only so much of that is seen as it reaches; behind its head, at `at`, lies its crest (ink dress). */ readonly neck?: { readonly crest: string; readonly at: P }; /** It is a knife on a joint, that folds out over the hull: neither the blade, so long from its point on, nor so much round its joint is ever drawn out, only the arm between them. */ readonly folds?: { readonly blade: number; readonly round: number }; readonly roots: readonly [P, P, P] }
  /** Panes in a frame and a garden behind them, four pictures on one spot: the bare frame, the glass by itself, what is seen where a pane is gone, and the cracks. `at`: the opening of each pane, row by row from the bow on; `cut`: what of the pictures is that pane's, with the leaves that reach out over the frame; `hub`: from here its cracks run. */
  | { readonly t: 'panes'; readonly rest: string; readonly glass: string; readonly gone: string; readonly cracks: string; readonly at: readonly Pane[]; readonly cut: readonly Pane[]; readonly hub: readonly P[]; readonly knife?: Knife; /** Each is a picture by itself, that lies at its place in `at`: whole shields, and not what is seen through an opening (ink dress). */ readonly plates?: readonly string[] }
  /** One picture of two blades that stand open about a round joint, and one where they are one point; they shut by so much, in radians. */
  | { readonly t: 'shears'; readonly rest: string; readonly strikes: string; readonly hinge: P; readonly round: number; readonly shuts: number }
  /** One picture with small ships under its keel, from the bow on; under `y` it is taken from the other one, where the perches are empty, for all that have flown. Each has its place from one of `at` to the next, and its own middle is so high as `sits`. */
  | { readonly t: 'perches'; readonly rest: string; readonly empty: string; readonly y: number; readonly at: readonly number[]; readonly sits: number; /** What flies off there. */ readonly lets: string }
  /** A bow of two halves that swing open: the ship at rest, its bow alone as it stands open and where that lies, and round what each half turns. */
  | { readonly t: 'rake'; readonly rest: string; readonly open: string; readonly at: P; readonly hinges: readonly [P, P] }
  /** A round blade that turns about `at`, behind the arm that holds it; `page`: both in one picture (ink dress). */
  | { readonly t: 'wheel'; readonly rest: string; readonly blade: string; readonly at: P; /** It does not run: what hangs on it swings round so far, in radians, as it strikes. */ readonly swings?: number; readonly page: string }
  /** The two halves of a press that stand open before its hull, each in the frame of all of it: shut, each has turned so far about their hinge, in radians (ink dress). */
  | { readonly t: 'press'; readonly rest: string; readonly upper: string; readonly lower: string; readonly hinge: P; readonly shuts: number; /** Open, each stands open so many times as far as that, and not only as it was painted. */ readonly opens?: number; readonly page: string }
  /** A boom that is bent at its `elbow`, and at the end of it two jaws about a `hinge`: it reaches out for a hand of hers, shuts on it, and has it between them, at its `grip` (ink dress). */
  | { readonly t: 'grab'; readonly rest: string; readonly beam: string; readonly upper: string; readonly lower: string; readonly elbow: P; readonly hinge: P; readonly grip: P; readonly shuts: number; readonly hand: string; readonly wrist: P; readonly page: string }
  /** A hull that shows nothing, and long blades that come out from under its plates, one of each from here, turned so (ink dress); `root`: there each of them is fast. */
  | { readonly t: 'claws'; readonly rest: string; readonly blade: string; readonly root: P; readonly at: readonly (readonly [number, number, number])[] }
  /** A blade laid back under its hull, that turns about `hinge` and opens as it strikes, until its `tip` points where it goes; `lies`: where its picture lies in that of the hull (ink dress). */
  | { readonly t: 'knife'; readonly rest: string; readonly blade: string; readonly lies: P; readonly hinge: P; readonly tip: P; readonly page: string }
  /** A hull whose lower jaw is its hold: what it has lies in there, behind the wall that is `near`; its upper jaw stands open and shuts by so much about `hinge` (ink dress). */
  | { readonly t: 'mouth'; readonly rest: string; readonly near: string; readonly jaw: string; readonly lies: P; readonly hinge: P; readonly shuts: number; readonly page: string }
  /** A hull and what it sends out, on lines of links or by itself. `strands`: where each line leaves the hull, and where the tool hangs on it, in dots of the tool. It turns about its `eye`, which lies at `rest` in the hull; `bite`: what of it meets the rib. `grows`: it is larger for what it has taken. `page`: all of it in one picture, for where nothing moves. */
  | { readonly t: 'tool'; readonly hull: string; readonly tool: string; readonly line: string | null; readonly strands: readonly (readonly [P, P])[]; readonly rest: P; readonly eye: P; readonly bite: P; readonly grows?: true; /** How long it is, for one that flies. */ readonly flies?: number; readonly page: string };
/** One that is broken as it was painted so: what broke off its bow, which she keeps, and the hull that goes; each with where its picture lies in that of the ship. `size`: how wide and how high that of the bow is; `kept`: how large she keeps it, against how large it was. `drifts`: its hull goes off at once, and does not come down on her hands before that. */
export type Beaten = { readonly bow: string; readonly bowAt: P; readonly size: P; readonly kept: number; readonly hull: string; readonly hullAt: P; readonly drifts?: true };
/** A painted piece: its picture, where that lies in the picture of the whole ship, and how large it is. */
export type Cut = readonly [name: string, x: number, y: number, w: number, h: number];
/** Where along it a ship tears, and what tears there: the middle of each hull and how thick it is; and for one that is no more than a spar how that lies there, in radians. */
export type Torn = { readonly x: number; readonly hulls: readonly (readonly [number, number, number?])[]; /** How large she keeps its bow against how large it was, if not as large as that of the others. */ readonly kept?: number; /** Both halves as they are painted, each where it lay in the whole: in one picture, or, where their torn edges reach past one another, each in its own. */ readonly painted?: string | { readonly bow: Cut; readonly stern: Cut } };
/** Several of a kind that come as one ship. The first of each sort hangs lowest, in the column of its sort; so each is seen to come away from where it hung (asked for so, 2026-12-24). */
export type Gang = { readonly picture: string; /** The same seen from above, for a page. */ readonly page: string; readonly w: number; /** How long all of it is, in sizes of one of them. */ readonly long: number; readonly columns: readonly number[]; readonly rows: readonly number[]; readonly fires: Ship['fires'] };
/** All places are in dots of its picture, its bow to the left. */
export type Ship = {
  readonly made: Made;
  /** Its belly, round here and so wide and high: it swells by so much as it fills (ink dress). */ readonly swells?: { readonly at: P; readonly r: P; readonly by: number };
  /** How high its picture is, if its middle is not half way down (ink dress). */ readonly high?: number;
  /** It has no ends: from afar, on the map, one sees a stretch of it that both ways is lost in the dark. It lies level, and larger than the others (asked for so by the lead, 2026-12-24). */ readonly far?: string;
  /** How it moves as it strikes. */ readonly way: Way;
  /** How long it is there, from its bow to its engines. */ readonly w: number;
  /** It is hung up and turned here. */ readonly mid: P;
  /** What strikes with, on it: this comes to the rib, and the dashed line begins here. */ readonly bow: P;
  /** The middle of the back end of each engine, and how high its flame is. */ readonly fires: readonly (readonly [number, number, number])[];
  /** Here its engine sits on it, so far up and down from its middle: there it comes off as the ship breaks. */ readonly joint?: P;
  /** So it looks from the moment half of its hull is gone, and it has backed off (asked for so, 2026-12-23). */ readonly half?: Ship;
  /** Water and leaves float out of it as long as it is there. */ readonly leaks?: true;
  /** How it hangs there, in radians, if not as the Melk do; the middle of its glass, that is lit from inside; and its flame, if it is not theirs. */ readonly turn?: number; readonly glass?: P; readonly flame?: string; /** From where to where it is no more than a spar. */ readonly spar?: P; /** Its toothed line leaves its drum here and runs to the next one of its kind. */ readonly line?: P;
  /** A tether is made fast to it here. */ readonly tied?: P;
  /** Its fruit hangs here, under its bough: the places in the order in which the rules fill them. */ readonly bears?: readonly P[];
  /** So it is seen from below, a little from the front, for as long as it comes down from over her: its picture, and where its point and its stern are in that (asked for so, 2026-12-24). */ readonly below?: { readonly picture: string; readonly from: P; readonly to: P; /** So much of its breadth is still seen as it goes over into its side. */ readonly flat: number };
  /** Its bough hangs down as it is held: so it is painted then, from here on to its point, and there by so much; what hangs on it goes down with it (asked for so, 2026-12-24). */ readonly sags?: { readonly picture: string; readonly from: number; readonly by: number };
  /** The chain it hauls her in by goes in here, between the halves of its press, and round its drum there; the halves stand open for as much of it as is in (chain.ts). */ readonly hauls?: readonly [P, P];
  /** Her hand does not tire it: its engine burns on in there, and it shakes. */ readonly pulls?: true;
  /** What it has on her for as long as it is there: feeds.ts. */ readonly feeds?: 'drinks' | 'rubs';
  /** It lies exactly level, whatever moves it and whoever has it (asked for so, 2026-12-24). */ readonly level?: true;
  /** How thick its hull is where a hand crushes it. */ readonly thick: number; /** Stone: it does not give under her hands. */ readonly stiff?: true;
  /** There is no glass where a hand crushes it, only spars, and here is their middle. */ readonly bare?: number;
  /** Beside the place where a hand crushes it other spars run on, from its bow to behind it: only what is as thick as that breaks off there. */ readonly forks?: true;
  /** Where the middle of a thing of ours hangs that it has taken, in dots of its tool, or of its hull if it has none; how much smaller than at her ribs, and how far it lies along the hull, 0 to 1. */ readonly hangs?: { readonly at: P; readonly size: number; readonly along: number; /** It does not hang there but stands, its foot at `at` (asked for so, 2026-12-24). */ readonly stands?: true };
  /** How it hangs, in radians, if not as the others do; it is larger than its room then, stands behind the others and runs out of the picture. And how far the dark has it there, from its stern on, 0 to 1; no part of it is quite out of it. */ readonly great?: { readonly turn: number; readonly dark: number; /** What it shoots out of its bow, and from where. */ readonly tine: string; readonly root: P; /** Where others come out of it. */ readonly gate: P; /** Where hands can push against the back of its bow. */ readonly plates: readonly P[] };
  /** How long it is on the board, for half the room it has: far off, and in her hand. */ readonly long: { readonly far: number; readonly held: number };
  /** What is left of it, painted; or its own bow, torn off here, where it is so thick around these heights. */ readonly left: string | Torn | Beaten;
  /** They come as one, hung on one another. */ readonly gang?: Gang;
  /** The nearer it is to going off, the more of its other picture is seen; what flies then are its tanks, round these places. */ readonly tanks?: readonly P[];
};

/** What is left of one was a picture of a whole ship with its plates burst in the middle, and under her hand it looked like a smaller sound one: she keeps its bow, torn off (asked for so, 2026-12-24). */
const corvette = (n: 1 | 2 | 3, mid: P, bow: P, hinge: P, fires: readonly P[]): Ship => ({ made: { t: 'jaws', body: `ship-${n}`, beak: `beak-${n}`, jaw: `jaw-${n}`, hinge }, way: BITES, w: 1185, mid, bow, fires: fires.map(([x, y]) => [x, y, 60] as const), thick: 110, long: { far: 4.7, held: 6.4 }, left: { x: 640, hulls: [[mid[1], 150]], kept: 1.1 } });
/** Those that come the most: three that are not alike, met in turn. */
const RAIDERS = [
  corvette(1, [594, 112], [7, 121], [356, 122], [[1173, 80], [1173, 125]]),
  corvette(2, [594, 129], [9, 134], [348, 136], [[1171, 102], [1171, 154]]),
  corvette(3, [594, 113], [15, 119], [484, 122], [[1168, 77], [1168, 135]]),
] as const;

const whole = (rest: string, strikes: string | null, way: Way, more: Omit<Ship, 'made' | 'way'>): Ship => ({ made: { t: 'whole', rest, strikes }, way, ...more });
const BITAXI = { turn: -0.15, flame: 'fire-blue' } as const;
/** The Winter Garden as it has backed off: the front of it is gone, its spars are stumps, and the wood hangs out of its windows. It is seen turned away, and shoots out of the stumps (asked for so, 2026-12-23). */
const HALF_GARDEN: Ship = { made: { t: 'spears', rest: 'winter-garden-broken', strikes: 'winter-garden-broken', spar: 'garden-spar', high: 24, hides: 150, roots: [[330, 330], [225, 410], [272, 366]] }, tied: [892, 222], way: SPEARS, leaks: true, w: 900, mid: [450, 270], bow: [40, 215], fires: [], ...BITAXI, turn: -0.02, glass: [470, 190], thick: 220, left: 'winter-garden-broken', long: { far: 3.9, held: 4.1 } };
/** The Glasshouse, as it is cut from its pictures: its openings, what of the pictures belongs to each, and where its cracks begin. */
const PANES: readonly Pane[] = [[774, 171, 358, 107], [1149, 171, 371, 107], [1535, 170, 355, 109], [684, 294, 401, 120], [1098, 293, 380, 121], [1493, 293, 437, 121], [644, 429, 418, 81], [1089, 429, 373, 81], [1488, 429, 414, 81]];
const CUT: readonly Pane[] = [[768, 154, 370, 128], [1143, 154, 383, 128], [1529, 160, 367, 123], [678, 290, 413, 128], [1092, 289, 392, 129], [1487, 289, 449, 129], [638, 425, 430, 125], [1083, 425, 385, 115], [1482, 425, 426, 104]];
const HUB: readonly P[] = [[988, 226], [1297, 226], [1748, 226], [844, 356], [1325, 355], [1667, 355], [894, 471], [1238, 471], [1736, 471]];
/** By their ids in the rules. */
const OWN: Readonly<Record<string, Ship>> = {
  // Grinder: a blade that lies on its side, a row of teeth along all of its lower edge. Painted as the Slick, which it stands for until it has a picture of its own.
  grinder: { made: { t: 'row', rest: 'slick', from: 40, to: 880, y: 48.5, high: 10, one: 14.22, again: { x: 276, teeth: 12 } }, left: { x: 520, hulls: [[33, 58]] }, way: SLIDES, w: 1000, mid: [501, 36], bow: [420, 56], fires: [[994, 19, 36], [994, 49, 36]], thick: 62, long: { far: 5.2, held: 6 } },
  // Snatcher: a drum of cable, and the hook.
  bailiff: { made: { t: 'tool', hull: 'snatcher', tool: 'hook', line: 'links', strands: [[[92, 95], [161, 97]]], rest: [78, 98], eye: [161, 97], bite: [78, 86], page: 'snatcher-page' }, left: { x: 470, hulls: [[104, 184]] }, way: HOOKS, hangs: { at: [62, 128], size: 0.7, along: 0.5 }, w: 930, mid: [389, 105], bow: [-5, 87], fires: [[842, 78, 62], [842, 128, 62]], thick: 176, long: { far: 3.9, held: 5 } },
  // Lurker: a small hull on a missile that is longer than itself.
  tagalong: { made: { t: 'tool', hull: 'lurker-hull', tool: 'missile', line: null, strands: [], rest: [1, 135], eye: [1, 51], bite: [1, 51], page: 'lurker' }, way: LETS_GO, w: 1000, mid: [501, 94], bow: [4, 136], fires: [[905, 26, 40], [905, 57, 40]], thick: 150, left: { x: 590, hulls: [[40, 72], [134, 98]] }, long: { far: 4.6, held: 5.8 } },
  // Catcher: two outriggers and the net between them, that draws shut round what it has.
  bumboat: whole('catcher', 'catcher-strikes', STAYS, { hangs: { at: [440, 95], size: 0.66, along: 1 }, w: 1000, mid: [502, 95], bow: [440, 95], fires: [[993, 67, 54], [993, 111, 54]], thick: 120, left: { x: 540, hulls: [[21, 34], [168, 34]] }, long: { far: 4.7, held: 6 } }),
  // Boarder: hardly longer than it is thick, eight cutters shut like a shutter.
  limpet: whole('boarder', 'boarder-strikes', CUTS, { w: 640, mid: [339, 119], bow: [22, 118], fires: [[650, 76, 78], [650, 157, 78]], thick: 200, left: { x: 330, hulls: [[118, 212]] }, long: { far: 3.2, held: 3.9 } }),
  // Fuse: six tanks between bare frames, and nobody aboard.
  fireship: whole('fuse', 'fuse-strikes', GOES_OFF, { w: 1000, mid: [501, 90], bow: [2, 106], fires: [[993, 68, 56], [993, 115, 56]], thick: 150, left: { x: 495, hulls: [[90, 156]] }, tanks: [[215, 99], [333, 99], [450, 99], [568, 99], [683, 99], [800, 99]], long: { far: 4.6, held: 5.8 } }),
  // Scavenger: a magnet plate, and on it what it has gathered, as large as itself.
  wrecker: { made: { t: 'tool', hull: 'scavenger', tool: 'lump', line: 'links', strands: [[[8, 66], [396, 67]], [[8, 125], [396, 127]], [[8, 182], [396, 183]]], rest: [17, 125], eye: [396, 127], bite: [4, 127], grows: true, page: 'scavenger-page' }, way: SWINGS, w: 966, mid: [120, 120], bow: [-375, 125], fires: [[576, 61, 70], [576, 123, 70], [576, 191, 70]], thick: 215, left: { x: 320, hulls: [[122, 205]] }, long: { far: 4.4, held: 5.2 } },
  // Runner: hardly more than a point with an engine.
  clerk: whole('runner', null, BITES, { w: 300, mid: [151, 91], bow: [2, 90], fires: [[290, 91, 130]], thick: 70, left: { x: 150, hulls: [[91, 66]] }, long: { far: 2.6, held: 3.2 } }),
  // Precedent: three doors, and behind the middle one a square ram.
  ifEveryoneDidThat: whole('precedent', 'precedent-strikes', KNOCKS, { w: 1100, mid: [554, 226], bow: [140, 317], fires: [[1096, 215, 104], [1096, 344, 104]], thick: 400, left: { x: 560, hulls: [[254, 384]] }, long: { far: 4.7, held: 5.2 } }),
  // Flayer: blades all round, and no smooth place on it.
  handsToYourself: whole('flayer', 'flayer-strikes', FLAYS, { w: 1402, mid: [703, 219], bow: [563, 356], fires: [[1396, 169, 70], [1396, 234, 70]], thick: 170, left: { x: 662, hulls: [[232, 150]] }, long: { far: 7.2, held: 7.2 } }),
  // The Harrow: a bow forged out of the bows of forty others, a hull that runs away into the dark.
  usualChannels: { made: { t: 'rake', rest: 'harrow', open: 'harrow-rake', at: [2, 6], hinges: [[470, 338], [512, 345]] }, way: RAKES, w: 1504, mid: [440, 430], bow: [150, 342], fires: [[1494, 308, 40], [1494, 360, 40]], thick: 430, left: { bow: 'harrow-bow', bowAt: [-2, 219], size: [311, 433], kept: 0.55, hull: 'harrow-hull', hullAt: [208, -2] }, great: { turn: -0.21, dark: 0.5, tine: 'harrow-tine', root: [236, 470], gate: [716, 436], plates: [[285, 165], [455, 135]] }, long: { far: 12.6, held: 12.6 } },
  // The Capstan: a drum in a housing, and before it a press of two slabs that stand the wider open the more of its chain is in. Its painting is cut into its layers by bench/capstan.py (asked for so, 2026-12-24).
  capstan: { made: { t: 'jaws', body: 'capstan-body', beak: 'capstan-beak', jaw: 'capstan-jaw', hinge: [385, 306], over: { src: 'capstan-over', shut: 'capstan-shut', parted: 0.118, drum: [[472, 134], [643, 134], [619, 209], [609, 225], [609, 331], [602, 335], [580, 373], [428, 373], [416, 346], [408, 310], [406, 281], [411, 238], [422, 194], [438, 164], [456, 144]], strand: 11.5 } }, hauls: [[13, 306], [395, 306]], /* its chain falls off her link by link */ way: { ...BITES, ends: 1.2 }, w: 1552, mid: [770, 270], bow: [6, 306], fires: [[1540, 246, 62], [1540, 314, 62]], turn: -0.3, thick: 340, left: { bow: 'capstan-bow', bowAt: [1, 122], size: [374, 149], kept: 1.5, hull: 'capstan-hull', hullAt: [4, 5], drifts: true }, long: { far: 7, held: 7 } },
  // The second act: the Bitaxi, pale spars and green glass, level and still, with one small blue-white flame.
  // Peregrine: a lance as long as all the rest of it. It lays its ribs on as it dives, its point is the hotter the oftener its blow has doubled, and in her hand it goes on pulling (asked for so, 2026-12-23).
  kettle: { made: { t: 'lance', rest: 'peregrine', strikes: 'peregrine-strikes', before: 92, point: 148 }, pulls: true, way: STOOPS, w: 1240, mid: [622, 100], bow: [2, 100], fires: [[1236, 96, 54]], ...BITAXI, joint: [1173, 30], glass: [880, 96], spar: [150, 640], thick: 100, left: { x: 640, hulls: [[100, 74]] }, long: { far: 6.2, held: 6.4 } },
  // Shrike: two blades about a joint. For a hand of hers they stand open and shut; for a bay they are one point (asked for so, 2026-12-23).
  cutter: { made: { t: 'shears', rest: 'shrike', strikes: 'shrike-strikes', hinge: [816, 83], round: 46, shuts: 0.093 }, way: STABS, w: 1100, mid: [552, 84], bow: [330, 84], fires: [[1096, 59, 50], [1096, 104, 50]], ...BITAXI, joint: [1004, 50], glass: [760, 84], thick: 150, left: { x: 740, hulls: [[84, 90]] }, long: { far: 5.2, held: 5.6 } },
  // Lyrebird: blades spread like a fan, and hardly any ship behind them; as it strikes they are one flat comb, as long as the three bays it slaps (asked for so, 2026-12-23).
  bouncer: { made: { t: 'fan', rest: 'lyrebird', strikes: 'lyrebird-strikes', root: 850, y: 292, tip: 64, neck: 700 }, way: SLAPS, w: 1240, mid: [620, 150], bow: [64, 267], fires: [[1236, 305, 54]], ...BITAXI, joint: [1171, 30], glass: [980, 298], thick: 200, bare: 247, left: { x: 700, hulls: [[290, 150]] }, long: { far: 5.1, held: 5.3 } },
  // Albatross: a frame and a drum, and a toothed line from the one of them to the other: that and both drums are hot as it saws (asked for so, 2026-12-23).
  boom: { made: { t: 'reel', rest: 'albatross', strikes: 'albatross-hot', at: [50, 125] }, way: SAWS, w: 1200, mid: [602, 190], bow: [145, 316], line: [145, 314], fires: [[1196, 193, 56]], ...BITAXI, joint: [1127, 38], glass: [636, 192], thick: 250, left: { x: 640, hulls: [[22, 31, 0], [193, 250], [361, 28, 0]] }, long: { far: 4.25, held: 4.7 } },
  // Oxpecker: a hollow drill, and behind it four tanks for what it drinks: they are a little fuller every turn, and its line stands in her until it breaks (asked for so, 2026-12-23).
  tick: { made: { t: 'drinks', rest: 'oxpecker', strikes: 'oxpecker-strikes', round: [[432, 129], [577, 129], [722, 129], [868, 129]], r: 65 }, feeds: 'drinks', way: DRILLS, w: 1240, mid: [622, 122], bow: [6, 138], fires: [[1236, 137, 58]], ...BITAXI, joint: [1161, 44], glass: [1022, 138], thick: 150, left: { x: 649, hulls: [[138, 150]] }, long: { far: 5.3, held: 5.6 } },
  // Magpie: a boom with a winch, and one open loop of cable, the size of a wrist: it goes out on its cable, shuts round what it takes, and what it has hangs in it (asked for so, 2026-12-23).
  pressBoat: { made: { t: 'noose', rest: 'magpie', strikes: 'magpie-strikes', at: [61, 100], to: 119, eye: [97, 91], hand: 'hand-hang', wrist: [84, 62] }, way: DROPS, w: 1240, mid: [622, 91], bow: [60, 99], fires: [[1236, 93, 54]], ...BITAXI, joint: [1171, 32], glass: [899, 106], spar: [160, 620], thick: 110, left: { x: 700, hulls: [[109, 62]] }, long: { far: 5.8, held: 6 } },
  // Eider: loose blades, layer on layer, and no hull to be seen. They stand up where it rubs along her, and some of them lie against her until it breaks (asked for so, 2026-12-23).
  leastSaid: { made: { t: 'rasp', rest: 'eider', strikes: 'eider-strikes', wide: 620 }, way: RUBS, feeds: 'rubs', w: 1240, mid: [623, 153], bow: [421, 229], fires: [[1238, 163, 50]], ...BITAXI, joint: [1194, 28], glass: [745, 163], thick: 160, left: { x: 701, hulls: [[156, 170]] }, long: { far: 5.6, held: 5.8 } },
  // Winter Garden: four windows on a wood, and a bow of long spars. It stays where it is; one spar shoots out as far as she is, and for a great blow a thick one. A tether of four strands holds it (asked for so, 2026-12-23).
  properDistance: { made: { t: 'spears', rest: 'winter-garden', strikes: 'winter-garden-strikes', spar: 'garden-spar', high: 24, roots: [[423, 140], [352, 242], [390, 194]] }, tied: [1398, 296], way: SPEARS, w: 1500, mid: [752, 185], bow: [4, 262], fires: [[1502, 265, 66]], ...BITAXI, joint: [1458, 40], turn: -0.1, glass: [636, 180], thick: 215, left: { x: 742, hulls: [[180, 190], [306, 34, 0]] }, half: HALF_GARDEN, long: { far: 5.6, held: 5.8 } },
  // Orchard: a bough of one long spar with three knots, a gallery of trees behind it, and its fruit under the knots. Held, the bough hangs down; it strikes with a knife that folds out of its hull, and breaks where the bough begins (asked for so, 2026-12-24).
  orchard: { made: { t: 'spears', rest: 'orchard-side', strikes: 'orchard-side-strikes', spar: 'orchard-blade', high: 21, folds: { blade: 538, round: 20.7 }, roots: [[1066.7, 261.7], [1066.7, 261.7], [1066.7, 261.7]] }, bears: [[887, 270], [213, 260], [525, 270]], sags: { picture: 'orchard-side-bent', from: 860, by: 139 }, below: { picture: 'orchard-below', from: [5, 16.5], to: [1660, 573], flat: 0.26 }, way: { ...SPEARS, ends: 1.3 }, w: 2148, mid: [1350, 183], bow: [1055, 262], fires: [[2122, 230, 84]], ...BITAXI, joint: [2050, 36], turn: -0.05, glass: [1400, 165], thick: 160, left: { x: 1069, hulls: [], painted: 'orchard-broken' }, long: { far: 8, held: 8.2 } },
  // Glasshouse: nine panes between the ribs of one long dome, and through each that is gone the garden behind it is seen. It comes down over her from the front, an empty frame; it strikes with a pane on a rail, that swings out of its keel; and it breaks in two, with its trees by their roots (asked for so, 2026-12-24).
  glasshouse: { made: { t: 'panes', rest: 'glasshouse', glass: 'glasshouse-glass', gone: 'glasshouse-gone', cracks: 'glasshouse-cracks', at: PANES, cut: CUT, hub: HUB, knife: { src: 'glass-knife', tip: [1.3, 167], rail: 16.6, again: [452.5, 99.2], hides: 215, slots: [[1480, 524], [1180, 524], [880, 524]] } }, below: { picture: 'glasshouse-front', from: [3, 626], to: [1382, 624], flat: 0.52 }, way: SLICES, w: 2152, mid: [1285, 282], bow: [1285, 540], fires: [[2146, 462, 84]], ...BITAXI, turn: -0.05, glass: [1285, 330], thick: 400, left: { x: 1290, hulls: [], painted: { bow: ['glasshouse-bow', 7, -33, 1432, 645], stern: ['glasshouse-stern', 1186, -2, 957, 638] }, kept: 0.64 }, long: { far: 7.7, held: 7.9 } },
  // Rookery: one long gallery, and eight small ships on perches under its keel.
  loft: { made: { t: 'perches', rest: 'rookery', empty: 'rookery-perches', y: 160, at: [0, 192, 326, 459, 592, 726, 860, 995, 1245], sits: 203, lets: 'pigeon' }, way: STAYS, w: 1245, mid: [622, 104], bow: [3, 144], fires: [[1238, 79, 40], [1238, 102, 40]], ...BITAXI, joint: [1180, 44], glass: [560, 105], thick: 112, left: { x: 566, hulls: [[100, 112]] }, long: { far: 6.2, held: 6.4 } },
  // Rook: a point, a pane of glass and an engine, and nothing smaller flies.
  pigeon: whole('rook', null, SKIPS, { w: 482, mid: [241, 78], bow: [2, 126], fires: [[480, 93, 48]], ...BITAXI, joint: [414, 42], glass: [300, 86], spar: [0, 145], thick: 84, left: { x: 236, hulls: [[96, 70]] }, long: { far: 3.2, held: 3.5 } }),
  // Swift: until it has a picture of its own the Lapwing's stands for it, a little larger.
  greaser: whole('lapwing', null, CHOPS, { w: 565, mid: [205, 390], bow: [3, 415], fires: [[374, 409, 60]], ...BITAXI, joint: [293, 38], glass: [105, 409], thick: 120, forks: true, left: { x: 170, hulls: [[107, 58, -0.6], [411, 104], [727, 58, 0.58]] }, long: { far: 2.1, held: 2.3 } }),
  // Lapwing: one straight edge, as wide as all of it is long, and two spars swept back from it.
  porter: whole('lapwing', null, CHOPS, { w: 565, mid: [205, 390], bow: [3, 415], fires: [[374, 409, 60]], ...BITAXI, joint: [293, 38], glass: [105, 409], thick: 120, forks: true, left: { x: 170, hulls: [[107, 58, -0.6], [411, 104], [727, 58, 0.58]] }, long: { far: 1.7, held: 1.84 } }),
  // The third act, the Court. Appeal: the head of a wall, with a door that is shut; the wall itself and its niches are drawn by the board (client/fight/niches.ts). (asked for so, 2026-12-23)
  appeal: { made: { t: 'whole', rest: 'appeal', strikes: null, page: 'appeal-page' }, way: { ...STAYS, ends: 3.1 }, stiff: true, turn: 0, w: 600, mid: [300, 330], bow: [170, 350], fires: [], thick: 300, left: { x: 300, hulls: [[330, 560]], /* it comes apart on the board; only this one piece of its broken head stays to be taken */ painted: { bow: ['appeal-left', 0, 145, 311, 493], stern: ['appeal-left', 0, 145, 311, 493] } }, long: { far: 300 / 144, held: 300 / 144 } },
  // Sentence: the wall of blocks is drawn by the board (client/fight/blocks.ts); what comes loose from it is one block. Not painted yet: these stand in for it (asked for so, 2026-12-24).
  sentence: { made: { t: 'whole', rest: 'sentence-block', strikes: null, page: 'sentence-page' }, way: { ...STAYS, /* her doors rise under its last blocks */ ends: 2.3 }, turn: 0, w: 288, mid: [144, 133], bow: [0, 133], fires: [], thick: 266, left: 'sentence-block', long: { far: 2, held: 1.8 } },
  // Absolute: the wall, its shutters and their light are drawn by the board (client/fight/gates.ts); a shutter by itself is a block of that stone, and what is left of either is a piece of it (asked for so, 2026-12-24).
  everythingInItsPlace: { made: { t: 'whole', rest: 'absolute-page', strikes: null }, far: 'absolute-far', way: { ...POSTS, /* its last light goes out, and its last piece with it */ ends: 3.5 }, stiff: true, turn: 0, w: 1200, mid: [600, 283], bow: [600, 400], fires: [], thick: 354, left: 'absolute-left', long: { far: 3.9, held: 3.9 } },
  station: { made: { t: 'whole', rest: 'absolute-gate', strikes: null }, way: POSTS, stiff: true, turn: 0, w: 398, mid: [199, 115], bow: [199, 190], fires: [], thick: 154, left: 'absolute-slab', long: { far: 2.68, held: 2.68 } },
  ...COURT,
  // Ambush: every plate shut, five blades in their slots.
  // The Infernal Course, long, low and dark red, with nothing sticking out of it: the Ambush in his paint stands for it until it is drawn (2026-12-26).
  talok: whole('course', null, KNOCKS, { w: 1500, mid: [752, 202], bow: [4, 204], fires: [[1492, 103, 84], [1492, 175, 84], [1492, 251, 84]], thick: 290, left: { x: 690, hulls: [[200, 306]] }, long: { far: 7.6, held: 7.6 } }),
  seenAndNotHeard: { made: { t: 'blades', rest: 'ambush', strikes: 'ambush-strikes', at: [[416, 454], [580, 620], [744, 788], [907, 950], [1070, 1114]] }, way: LOOMS, w: 1500, mid: [752, 202], bow: [4, 204], fires: [[1492, 103, 84], [1492, 175, 84], [1492, 251, 84]], thick: 290, left: { x: 690, hulls: [[200, 306]] }, long: { far: 7.6, held: 7.6 } },
};
/** In the ink dress the painted fleet goes before the old one, ship by ship as it is painted (asked for so by the owner, 2026-12-26). */
const ALL: Readonly<Record<string, Ship>> = inked ? { ...OWN, ...INK } : OWN;
/** Those of the Melk that have no picture of their own yet: they stand as a corvette, never as nothing. Two of them are blunt, and come with their bow shut (asked for so, 2026-12-23). */
const LIKE_RAIDERS: ReadonlySet<string> = new Set(['picket', 'ram', 'lighter']), BLUNT: ReadonlySet<string> = new Set(['ram', 'lighter']), RAMMERS = RAIDERS.map((s): Ship => ({ ...s, way: RAMS }));

/** The Muster: twelve of three kinds, each with one blunt tool before its bow, that hang on one another by the clamps on back and belly (tools: muster.py; asked for so, 2026-12-24). The page waits until the engine of the last one has given up. */
const HUNG: Gang = { picture: 'muster-great', page: 'muster-whole', w: 1400, long: 9.2, columns: [1150, 714, 262], rows: [487, 354, 221, 88], fires: [[1392, 62, 66], [1392, 130, 66], [1392, 194, 66], [1392, 264, 66], [1392, 328, 66], [1392, 396, 66], [1392, 462, 66], [1392, 528, 66]] };
const GANG_LONG = { far: 2.6, held: 3.1 } as const, GANG: readonly Ship[] = [
  // A square block as thick as its hull.
  whole('muster-ram', 'muster-ram-strikes', { ...DRIVEN_IN, ends: 1.1 }, { w: 644, mid: [321, 142], bow: [2, 138], fires: [[636, 87, 92], [636, 177, 92]], thick: 205, long: GANG_LONG, gang: HUNG, left: { x: 330, hulls: [[142, 205]], painted: { bow: ['muster-ram-bow', -12, 0, 354, 290], stern: ['muster-ram-stern', 287, -3, 357, 284] } } }),
  // A hammer on a rail.
  whole('muster-hammer', 'muster-hammer-strikes', { ...RUNS_OUT, ends: 1.1 }, { w: 706, mid: [382, 149], bow: [2, 134], fires: [[698, 105, 84], [698, 186, 84]], thick: 176, long: { far: 2.85, held: 3.4 }, gang: HUNG, left: { x: 390, hulls: [[149, 176]], painted: { bow: ['muster-hammer-bow', 60, -4, 339, 277], stern: ['muster-hammer-stern', 261, 30, 450, 248] } } }),
  // A plate on two pistons.
  whole('muster-press', 'muster-press-strikes', { ...RUNS_OUT, ends: 1.1 }, { w: 727, mid: [405, 154], bow: [20, 170], fires: [[716, 102, 88], [716, 193, 88]], thick: 205, long: { far: 2.93, held: 3.5 }, gang: HUNG, left: { x: 400, hulls: [[154, 205]], painted: { bow: ['muster-press-bow', 89, -13, 366, 297], stern: ['muster-press-stern', 364, 19, 364, 259] } } }),
];
/** Kinds of which no two stand alike, met in turn. */
const SEVERAL: Readonly<Record<string, readonly Ship[]>> = { ...Object.fromEntries([...LIKE_RAIDERS].map((kind) => [kind, BLUNT.has(kind) ? RAMMERS : RAIDERS])), muster: inked ? INK_GANG : GANG };

/** The ship of a kind that is met as the `n`th of its fight; null: this kind is not painted in this look. */
export const shipOf = (kind: string, n: number): Ship | null => ALL[kind] ?? SEVERAL[kind]?.[n % SEVERAL[kind]!.length] ?? null;
const mean = (all: readonly number[]): number => all.reduce((n, x) => n + x, 0) / all.length;
/** The middle of all that hang there, in dots of their picture. */
export const middleOf = ({ columns, rows }: Gang): P => [mean(columns), mean(rows)];
/** Where the `n`th that is met hangs as they come as one, from the middle of all of them, in sizes of one. */
export const hangsAt = (kind: string, n: number): P => {
  const all = shipOf(kind, n)?.gang; if (all === undefined) return [0, 0];
  const { columns, rows, long, w } = all, [x, y] = middleOf(all); return [((columns[n % columns.length]! - x) * long) / w, ((rows[Math.floor(n / columns.length) % rows.length]! - y) * long) / w];
};
/** From the middle of a ship that hauls to where its chain goes into its press, as it hangs, in sizes of the ship. Every place of that chain comes from `hauls`, in the picture's own dots: with another picture only those change. */
export const mouthOf = (kind: string): { readonly x: number; readonly y: number } | null => {
  const s = ALL[kind], [x, y] = s?.hauls?.[0] ?? [0, 0]; if (s?.hauls === undefined) return null;
  const k = s.long.far / s.w, a = (x - s.mid[0]) * k, b = (y - s.mid[1]) * k, c = Math.cos(s.turn ?? 0), z = Math.sin(s.turn ?? 0); return { x: a * c - b * z, y: a * z + b * c };
};
/** Whether it lies level wherever it is seen, and never bow down. */
export const isLevel = (kind: string): boolean => ALL[kind]?.level === true || ALL[kind]?.far !== undefined;
/** How heavy a loose piece of a ship of the Court is, 0 to 1; undefined: it has none. */
export const heftIn = (kind: string, piece = 0): number | undefined => { const made = ALL[kind]?.made, it = made?.t === 'stone' ? made.pieces[piece] : undefined; return it === undefined ? undefined : heftOf(it); };
/** How such a piece goes, in seconds: `slides`, so long level to its place; else it falls. `rises`, so long after it came down it goes up again; else it stays there. */
export const waysIn = (kind: string, piece = 0): { readonly slides?: number; readonly rises?: number } => {
  const made = ALL[kind]?.made, it = made?.t === 'stone' ? made.pieces[piece] : undefined, along = it === undefined ? undefined : slides(it);
  return { ...(along === undefined ? {} : { slides: along }), ...(made?.t === 'stone' && made.by !== 'state' ? { rises: SEALED } : {}) };
};
/** How far one of the Court goes up, and to the left beside its number and its blow, in radii from its middle (`frame` in client/fight/hulls-types.ts). */
export function frameOf(kind: string): { readonly top: number; readonly left: number; readonly over: number; readonly brow: number } | null {
  const s = ALL[kind]; if (s?.made.t !== 'stone') return null; const k = s.long.far / s.w, { body, pieces, by } = s.made, all = [body, ...pieces.map((it) => it.cut)], left = (from: number): number => Math.max(0, ...all.filter(([, top]) => top < s.mid[1] - from / k).map(([x]) => (s.mid[0] - x) * k)); return { top: s.mid[1] * k, left: left(0.25), over: left(0.9), brow: Math.max(...[body, ...pieces.map((it) => it.cut).filter(([, , w]) => by !== 'state' || /* a half of its body */ w >= body[2])].filter(([x, , w]) => x < s.mid[0] + 0.3 / k && x + w > s.mid[0] - 0.3 / k).map(([, top]) => (s.mid[1] - top) * k)) };
}
export const isGreat = (kind: string): boolean => ALL[kind]?.great !== undefined;
export const isPainted = (kind: string): boolean => kind in ALL || kind in SEVERAL;
const layers = (made: Made & { readonly t: 'jaws' }): readonly string[] => [made.body, made.beak, made.jaw, ...(made.over === undefined ? [] : [made.over.src])];
const there = (...names: readonly (string | null)[]): readonly string[] => names.filter((name) => name !== null);
/** All of it as it hangs there quietly, for a page: one or more pictures of the same size, the lowest first. */
export const forPage = ({ made }: Ship): readonly string[] => (made.t === 'jaws' ? layers(made) : made.t === 'tool' || made.t === 'wheel' || made.t === 'knife' || made.t === 'mouth' || made.t === 'press' || made.t === 'grab' ? [made.page] : made.t === 'panes' ? (made.plates !== undefined ? [made.glass] : [made.rest, made.glass]) : made.t === 'stone' ? (made.page !== undefined ? [made.page] : there(made.rest, made.over)) : [('page' in made ? made.page : undefined) ?? made.rest]);
/** What it is laid together of on the board. */
const parts = ({ made }: Ship): readonly string[] => (made.t === 'rake' ? [made.rest, made.open] : made.t === 'panes' ? (made.plates !== undefined ? [made.rest, made.glass, ...made.plates, HOUSE] : [made.rest, made.glass, made.gone, made.cracks, ...(made.knife === undefined ? [] : [made.knife.src]), HOUSE]) : made.t === 'perches' ? [made.rest, made.empty] : made.t === 'stone' ? there(made.rest, made.over, made.dark) : made.t === 'jaws' ? [...layers(made), ...(made.over === undefined ? [] : [made.over.shut])] : made.t === 'spears' ? [made.rest, made.strikes, made.spar, ...(made.neck === undefined ? [] : [made.neck.crest])] : made.t === 'noose' ? [made.rest, made.strikes, made.hand] : made.t === 'wheel' || made.t === 'knife' || made.t === 'claws' ? [made.rest, made.blade] : made.t === 'mouth' ? [made.rest, made.near, made.jaw] : made.t === 'press' ? [made.rest, made.upper, made.lower] : made.t === 'grab' ? [made.rest, made.beam, made.upper, made.lower, made.hand] : made.t === 'tool' ? [made.hull, made.tool, ...(made.line === null ? [] : [made.line])] : 'strikes' in made && made.strikes !== null ? [made.rest, made.strikes] : [made.rest]);
export const isBeaten = (left: Ship['left']): left is Beaten => typeof left !== 'string' && 'bow' in left;
const lies = (left: Ship['left']): readonly string[] => (typeof left === 'string' ? [left] : isBeaten(left) ? [left.bow, left.hull] : left.painted === undefined ? [] : typeof left.painted === 'string' ? [left.painted] : [left.painted.bow[0], left.painted.stern[0]]);
/** All that a ship of this kind is drawn with as long as it is whole, whichever of its fight it is: it is not seen before these are here. */
export const wholeOf = (kind: string): readonly string[] => [...new Set(shipsOf(kind).flatMap((s) => [...(s.gang === undefined ? [] : [s.gang.picture]), ...parts(s), s.flame ?? 'fire', ...(s.sags === undefined ? [] : [s.sags.picture]), ...(s.below === undefined ? [] : [s.below.picture]), ...(s.feeds === 'rubs' ? ['eider-blade'] : []), ...(s.tied === undefined ? [] : ['tether']), ...(s.great === undefined ? [] : [s.great.tine, 'harrow-plates'])]))];
/** And as it tears, and what is left of it. */
export const brokenOf = (kind: string): readonly string[] => { const whole = wholeOf(kind); return [...new Set(shipsOf(kind).flatMap((s) => [...(s.half === undefined ? [] : parts(s.half)), ...(s.made.t === 'stone' ? [] : s.glass === undefined ? ['burst', 'torn'] : [CRUSHED.name, SHEET, LOOSE]), ...lies(s.left)]))].filter((name) => !whole.includes(name)); };
const shipsOf = (kind: string): readonly Ship[] => (ALL[kind] !== undefined ? [ALL[kind]] : (SEVERAL[kind] ?? []));
const peopled = (kind: string): string => (ALL[kind]?.made.t === 'stone' ? 'court' : ALL[kind]?.glass === undefined ? 'melk' : 'bitaxi');
/** The kinds of the same people as this one: they are met in the same act. */
export const kinOf = (kind: string): readonly string[] => [...Object.keys(SEVERAL), ...Object.keys(ALL)].filter((k) => peopled(k) === peopled(kind));
/** The pictures that what is left of it is made of. */
export const wreckage = (s: Ship): readonly string[] => (typeof s.left === 'string' ? [s.left] : isBeaten(s.left) ? [s.left.bow] : s.left.painted !== undefined ? [typeof s.left.painted === 'string' ? s.left.painted : s.left.painted.bow[0]] : [...parts(s), s.glass === undefined ? 'torn' : SHEET]);
/** The pictures of the ship that will be met as the `n`th of its fight, one over the other, for where it is shown small; null for one that is not painted in this look. `all`: it stands for all of them, where they come as one. `afar`: it is seen on the map. */
export const smallShip = (kind: string, n: number, all = false, afar = false): readonly string[] | null => { const s = shipOf(kind, n); return s === null ? null : afar && s.far !== undefined ? [url(s.far)] : all && s.gang !== undefined ? [url(s.gang.page)] : forPage(s).toReversed().map(url); };
/** Whether that is a stretch of something that has no ends. */
export const endless = (kind: string): boolean => shipOf(kind, 0)?.far !== undefined;
