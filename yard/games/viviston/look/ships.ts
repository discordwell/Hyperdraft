// Which ship of the first act looks how: from the kind in the rules to its pictures and its numbers. The fight, the chart and "Hers now" all ask here; how it is drawn is in corvettes.ts.

type P = readonly [number, number];
/** What a ship is laid together of. A corvette: its hull and the two halves of its bow, that turn about a hinge. Any other: one picture, and one of it as it strikes, painted on the same spot; null: there is none yet. */
type Made = { readonly t: 'jaws'; readonly body: string; readonly beak: string; readonly jaw: string; readonly hinge: P } | { readonly t: 'whole'; readonly rest: string; readonly strikes: string | null };
/** All places are in dots of its picture, its bow to the left. */
export type Ship = {
  readonly made: Made;
  /** How long it is there, from its bow to its engines. */ readonly w: number;
  /** It is hung up and turned here. */ readonly mid: P;
  /** What strikes with, on it: this comes to the rib, and the dashed line begins here. */ readonly bow: P;
  /** The middle of the back end of each engine, and how high its flame is. */ readonly fires: readonly (readonly [number, number, number])[];
  /** How thick its hull is where a hand crushes it. */ readonly thick: number;
  /** How long it is on the board, for half the room it has: far off, and in her hand. */ readonly long: { readonly far: number; readonly held: number };
  /** What is left of it, painted; null: its own hull, burst across. */ readonly broken: string | null;
};

const corvette = (n: 1 | 2 | 3, mid: P, bow: P, hinge: P, fires: readonly P[]): Ship => ({ made: { t: 'jaws', body: `ship-${n}`, beak: `beak-${n}`, jaw: `jaw-${n}`, hinge }, w: 1185, mid, bow, fires: fires.map(([x, y]) => [x, y, 60] as const), thick: 110, long: { far: 4.7, held: 6.4 }, broken: 'corvette-broken' });
/** Those that come the most: three that are not alike, met in turn. */
const RAIDERS = [
  corvette(1, [594, 112], [7, 121], [356, 122], [[1173, 80], [1173, 125]]),
  corvette(2, [594, 129], [9, 134], [348, 136], [[1171, 102], [1171, 154]]),
  corvette(3, [594, 113], [15, 119], [484, 122], [[1168, 77], [1168, 135]]),
] as const;

const whole = (rest: string, more: Omit<Ship, 'made' | 'broken'>): Ship => ({ made: { t: 'whole', rest, strikes: null }, broken: null, ...more });
/** By their ids in the rules. */
const OWN: Readonly<Record<string, Ship>> = {
  // Slick: a blade that lies on its side, a row of teeth along all of its lower edge.
  greaser: whole('slick', { w: 1000, mid: [501, 36], bow: [3, 49], fires: [[994, 19, 36], [994, 49, 36]], thick: 62, long: { far: 5.2, held: 6 } }),
  // Snatcher: a drum of cable, and the hook.
  bailiff: whole('snatcher', { w: 960, mid: [481, 104], bow: [14, 92], fires: [[953, 78, 62], [953, 127, 62]], thick: 176, long: { far: 3.9, held: 5 } }),
  // Lurker: a small hull on a missile that is longer than itself.
  tagalong: whole('lurker', { w: 1000, mid: [501, 94], bow: [4, 136], fires: [[905, 26, 40], [905, 57, 40]], thick: 150, long: { far: 4.6, held: 5.8 } }),
  // Catcher: two outriggers and the net between them.
  bumboat: whole('catcher', { w: 1000, mid: [502, 95], bow: [4, 98], fires: [[993, 67, 54], [993, 111, 54]], thick: 120, long: { far: 4.7, held: 6 } }),
  // Boarder: hardly longer than it is thick, its cutters shut like a shutter.
  limpet: whole('boarder', { w: 640, mid: [339, 119], bow: [22, 118], fires: [[650, 76, 78], [650, 157, 78]], thick: 200, long: { far: 3.2, held: 3.9 } }),
  // Fuse: six tanks between bare frames, and nobody aboard.
  fireship: whole('fuse', { w: 1000, mid: [501, 83], bow: [2, 99], fires: [[993, 61, 56], [993, 108, 56]], thick: 150, long: { far: 4.6, held: 5.8 } }),
  // Ambush: every plate shut, five blades in their slots.
  seenAndNotHeard: whole('ambush', { w: 1500, mid: [752, 161], bow: [4, 163], fires: [[1492, 62, 84], [1492, 134, 84], [1492, 210, 84]], thick: 290, long: { far: 7.6, held: 7.6 } }),
};
/** Those of the Melk that have no picture of their own yet: they stand as a corvette, never as nothing. */
const LIKE_RAIDERS: ReadonlySet<string> = new Set(['picket', 'wrecker', 'clerk', 'ram', 'lighter', 'ifEveryoneDidThat', 'handsToYourself', 'usualChannels']);

/** The ship of a kind that is met as the `n`th of its fight; null: this kind is not painted in this look. */
export const shipOf = (kind: string, n: number): Ship | null => OWN[kind] ?? (LIKE_RAIDERS.has(kind) ? RAIDERS[n % RAIDERS.length]! : null);
export const isPainted = (kind: string): boolean => kind in OWN || LIKE_RAIDERS.has(kind);
/** Its pictures as it hangs there quietly, the lowest first. */
export const atRest = ({ made }: Ship): readonly string[] => (made.t === 'jaws' ? [made.body, made.beak, made.jaw] : [made.rest]);
/** Every picture that is asked for before the first of them is drawn. */
export const PICTURES: readonly string[] = ['burst', ...new Set([...RAIDERS, ...Object.values(OWN)].flatMap((s) => [...atRest(s), ...(s.made.t === 'whole' && s.made.strikes !== null ? [s.made.strikes] : []), ...(s.broken === null ? [] : [s.broken])]))];
/** The pictures that what is left of it is made of. */
export const WRECKAGE = (s: Ship): readonly string[] => (s.broken === null ? [...atRest(s), 'burst'] : [s.broken]);
