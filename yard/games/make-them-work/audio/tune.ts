// The only song there is in this game, in G, where the mower's blade is. He whistles it on the first day and on the last.

export type Note = { /** Beats from the start. */ readonly at: number; readonly key: number; readonly long: number; /** The first of a phrase: he always has that one. */ readonly first?: true };
const T = 2 / 3, U = 1 / 3;
const line = (from: number, ...notes: readonly (readonly [at: number, key: number, long: number])[]): readonly Note[] => notes.map(([at, key, long], i) => ({ at: from + at, key, long, ...(i === 0 ? { first: true as const } : {}) }));
/** A stroll up, a look round, a stroll down; the same again, further; what he is really thinking of; and home. */
export const TUNE: readonly Note[] = [
  ...line(0, [0, 79, 1], [1, 83, T], [1 + T, 86, 1 + U], [3, 88, T], [3 + T, 86, 1 + U]), ...line(5, [0, 84, T], [T, 88, U], [1, 91, 1], [2, 88, T], [2 + T, 86, 1 + U]), ...line(9, [0, 83, T], [T, 81, U], [1, 79, 1], [2, 83, 1], [3, 81, 2.4]),
  ...line(15, [0, 78, T], [T, 81, U], [1, 79, 1], [2, 83, T], [2 + T, 86, 1 + U], [4, 88, T], [4 + T, 86, 1 + U]), ...line(21, [0, 84, T], [T, 88, U], [1, 91, 1], [2, 93, T], [2 + T, 91, 1 + U]), ...line(25, [0, 88, T], [T, 85, U], [1, 88, 1], [2, 84, T], [2 + T, 81, U], [3, 79, 2.8]),
  ...line(32, [0, 88, 1 + T], [1 + T, 86, U], [2, 83, 1], [3, 79, 1]), ...line(36, [0, 86, 1 + T], [1 + T, 84, U], [2, 83, 1], [3, 78, 1]), ...line(40, [0, 84, 1 + T], [1 + T, 83, U], [2, 79, 1], [3, 76, 1]), ...line(44, [0, 78, T], [T, 81, U], [1, 84, T], [1 + T, 86, U], [2, 90, 1.6]),
  ...line(48, [0, 79, 1], [1, 83, T], [1 + T, 86, 1 + U], [3, 88, T], [3 + T, 86, 1 + U]), ...line(53, [0, 84, T], [T, 88, U], [1, 91, 1], [2, 88, T], [2 + T, 86, U]), ...line(56, [0, 84, T], [T, 83, U], [1, 81, T], [1 + T, 78, U], [2, 74, 1], [3, 78, T], [3 + T, 81, U], [4, 79, 3.4]),
];
export const BEATS = 64;
/** What stands under each bar: the bass's two notes, and the three that are laid on them. */
export const CHORDS: readonly (readonly [root: number, fifth: number, ...rest: readonly number[]])[] = [
  [43, 50, 59, 62, 64], [48, 43, 60, 64, 67], [43, 47, 59, 62, 67], [38, 45, 60, 62, 66],
  [43, 50, 59, 62, 64], [48, 43, 60, 64, 67], [45, 38, 61, 64, 67], [43, 50, 59, 62, 67],
  [40, 47, 59, 64, 67], [47, 42, 59, 62, 66], [48, 40, 60, 64, 67], [38, 42, 60, 62, 66],
  [43, 50, 59, 62, 64], [48, 49, 60, 64, 67], [50, 38, 60, 62, 66], [43, 38, 59, 62, 67],
];
