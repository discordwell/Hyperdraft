// Which ship of the first act looks how: from the kind in the rules to its pictures and its numbers. The fight, the chart and "Hers now" all ask here; how it is drawn is in corvettes.ts.

import type { Way } from '../client/fight/blows.ts';
import { BITES, CUTS, GOES_OFF, HOOKS, LOOMS, SLIDES, STAYS } from './moves.ts';

export type P = readonly [number, number];
/** What a ship is laid together of. */
type Made =
  /** Its hull and the two halves of its bow, that turn about a hinge. */
  | { readonly t: 'jaws'; readonly body: string; readonly beak: string; readonly jaw: string; readonly hinge: P }
  /** One picture, and one of it as it strikes, painted on the same spot; null: there is none. */
  | { readonly t: 'whole'; readonly rest: string; readonly strikes: string | null }
  /** One picture, and of the other only the blades that come out of their slots: each stands between two places along the hull. */
  | { readonly t: 'blades'; readonly rest: string; readonly strikes: string; readonly at: readonly P[] }
  /** One picture with a row of teeth in it that runs: from where to where, `one` tooth wide, and a stretch of it that can be laid again and again. */
  | { readonly t: 'row'; readonly rest: string; readonly from: number; readonly to: number; readonly y: number; readonly high: number; readonly one: number; readonly again: { readonly x: number; readonly teeth: number } }
  /** A hull and what it sends out, on a line of links or by itself. `foot`: where the line leaves the hull. `eye`: where the tool hangs on it, in dots of the tool; `bite`: what of it meets the rib. `page`: all of it in one picture, for where nothing moves. */
  | { readonly t: 'tool'; readonly hull: string; readonly tool: string; readonly line: string | null; readonly foot: P; readonly rest: P; readonly eye: P; readonly bite: P; readonly page: string };
/** Where along it a ship tears, and what tears there: the middle of each hull and how thick it is. */
export type Torn = { readonly x: number; readonly hulls: readonly P[] };
/** All places are in dots of its picture, its bow to the left. */
export type Ship = {
  readonly made: Made;
  /** How it moves as it strikes. */ readonly way: Way;
  /** How long it is there, from its bow to its engines. */ readonly w: number;
  /** It is hung up and turned here. */ readonly mid: P;
  /** What strikes with, on it: this comes to the rib, and the dashed line begins here. */ readonly bow: P;
  /** The middle of the back end of each engine, and how high its flame is. */ readonly fires: readonly (readonly [number, number, number])[];
  /** How thick its hull is where a hand crushes it. */ readonly thick: number;
  /** How long it is on the board, for half the room it has: far off, and in her hand. */ readonly long: { readonly far: number; readonly held: number };
  /** What is left of it, painted; or its own bow, torn off here, where it is so thick around these heights. */ readonly left: string | Torn;
  /** The nearer it is to going off, the more of its other picture is seen; what flies then are its tanks, round these places. */ readonly tanks?: readonly P[];
};

const corvette = (n: 1 | 2 | 3, mid: P, bow: P, hinge: P, fires: readonly P[]): Ship => ({ made: { t: 'jaws', body: `ship-${n}`, beak: `beak-${n}`, jaw: `jaw-${n}`, hinge }, way: BITES, w: 1185, mid, bow, fires: fires.map(([x, y]) => [x, y, 60] as const), thick: 110, long: { far: 4.7, held: 6.4 }, left: 'corvette-broken' });
/** Those that come the most: three that are not alike, met in turn. */
const RAIDERS = [
  corvette(1, [594, 112], [7, 121], [356, 122], [[1173, 80], [1173, 125]]),
  corvette(2, [594, 129], [9, 134], [348, 136], [[1171, 102], [1171, 154]]),
  corvette(3, [594, 113], [15, 119], [484, 122], [[1168, 77], [1168, 135]]),
] as const;

const whole = (rest: string, strikes: string | null, way: Way, more: Omit<Ship, 'made' | 'way'>): Ship => ({ made: { t: 'whole', rest, strikes }, way, ...more });
/** By their ids in the rules. */
const OWN: Readonly<Record<string, Ship>> = {
  // Slick: a blade that lies on its side, a row of teeth along all of its lower edge.
  greaser: { made: { t: 'row', rest: 'slick', from: 40, to: 880, y: 48.5, high: 10, one: 14.22, again: { x: 276, teeth: 12 } }, left: { x: 520, hulls: [[33, 58]] }, way: SLIDES, w: 1000, mid: [501, 36], bow: [420, 56], fires: [[994, 19, 36], [994, 49, 36]], thick: 62, long: { far: 5.2, held: 6 } },
  // Snatcher: a drum of cable, and the hook.
  bailiff: { made: { t: 'tool', hull: 'snatcher', tool: 'hook', line: 'links', foot: [92, 95], rest: [78, 98], eye: [161, 97], bite: [78, 86], page: 'snatcher-page' }, left: { x: 470, hulls: [[104, 184]] }, way: HOOKS, w: 930, mid: [389, 105], bow: [-5, 87], fires: [[842, 78, 62], [842, 128, 62]], thick: 176, long: { far: 3.9, held: 5 } },
  // Lurker: a small hull on a missile that is longer than itself.
  tagalong: whole('lurker', null, BITES, { w: 1000, mid: [501, 94], bow: [4, 136], fires: [[905, 26, 40], [905, 57, 40]], thick: 150, left: { x: 590, hulls: [[40, 72], [134, 98]] }, long: { far: 4.6, held: 5.8 } }),
  // Catcher: two outriggers and the net between them, that draws shut round what it has.
  bumboat: whole('catcher', 'catcher-strikes', STAYS, { w: 1000, mid: [502, 95], bow: [400, 95], fires: [[993, 67, 54], [993, 111, 54]], thick: 120, left: { x: 540, hulls: [[21, 34], [168, 34]] }, long: { far: 4.7, held: 6 } }),
  // Boarder: hardly longer than it is thick, eight cutters shut like a shutter.
  limpet: whole('boarder', 'boarder-strikes', CUTS, { w: 640, mid: [339, 119], bow: [22, 118], fires: [[650, 76, 78], [650, 157, 78]], thick: 200, left: { x: 330, hulls: [[118, 212]] }, long: { far: 3.2, held: 3.9 } }),
  // Fuse: six tanks between bare frames, and nobody aboard.
  fireship: whole('fuse', 'fuse-strikes', GOES_OFF, { w: 1000, mid: [501, 90], bow: [2, 106], fires: [[993, 68, 56], [993, 115, 56]], thick: 150, left: { x: 495, hulls: [[90, 156]] }, tanks: [[215, 99], [333, 99], [450, 99], [568, 99], [683, 99], [800, 99]], long: { far: 4.6, held: 5.8 } }),
  // Ambush: every plate shut, five blades in their slots.
  seenAndNotHeard: { made: { t: 'blades', rest: 'ambush', strikes: 'ambush-strikes', at: [[416, 454], [580, 620], [744, 788], [907, 950], [1070, 1114]] }, way: LOOMS, w: 1500, mid: [752, 202], bow: [4, 204], fires: [[1492, 103, 84], [1492, 175, 84], [1492, 251, 84]], thick: 290, left: { x: 690, hulls: [[200, 306]] }, long: { far: 7.6, held: 7.6 } },
};
/** Those of the Melk that have no picture of their own yet: they stand as a corvette, never as nothing. */
const LIKE_RAIDERS: ReadonlySet<string> = new Set(['picket', 'wrecker', 'clerk', 'ram', 'lighter', 'ifEveryoneDidThat', 'handsToYourself', 'usualChannels']);

/** The ship of a kind that is met as the `n`th of its fight; null: this kind is not painted in this look. */
export const shipOf = (kind: string, n: number): Ship | null => OWN[kind] ?? (LIKE_RAIDERS.has(kind) ? RAIDERS[n % RAIDERS.length]! : null);
export const isPainted = (kind: string): boolean => kind in OWN || LIKE_RAIDERS.has(kind);
/** All of it as it hangs there quietly, for a page: one or more pictures of the same size, the lowest first. */
export const forPage = ({ made }: Ship): readonly string[] => (made.t === 'jaws' ? [made.body, made.beak, made.jaw] : made.t === 'tool' ? [made.page] : [made.rest]);
/** What it is laid together of on the board. */
const parts = ({ made }: Ship): readonly string[] => (made.t === 'jaws' ? [made.body, made.beak, made.jaw] : made.t === 'tool' ? [made.hull, made.tool, ...(made.line === null ? [] : [made.line])] : made.t === 'row' ? [made.rest] : [made.rest, ...(made.strikes === null ? [] : [made.strikes])]);
/** Every picture that is asked for before the first of them is drawn. */
export const PICTURES: readonly string[] = [...new Set(['burst', 'torn', ...[...RAIDERS, ...Object.values(OWN)].flatMap((s) => [...parts(s), ...(typeof s.left === 'string' ? [s.left] : [])])])];
/** The pictures that what is left of it is made of. */
export const wreckage = (s: Ship): readonly string[] => (typeof s.left === 'string' ? [s.left] : [...parts(s), 'torn']);
