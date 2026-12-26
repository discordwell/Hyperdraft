// What stands on a page where a sentence stood: an icon and its number (asked for so, 2026-12-23). Each is told from every other at 18 pixels,
// and means one thing wherever it is: in a fight, on the chart, at a dock, in the wiki and in the words of what is pointed at.

/** One layer: what it is filled with, or with `line` the way of a pen so broad. Each has a dark edge of its own over those before it: so fingers part from one another. */
type Layer = readonly [d: string, line?: number];
/** A hand from the side that closes, its thumb against its fingers. */
const CLOSES: readonly Layer[] = [
  ['M9.4 8L13.6 2.6L19.2 3.2L22 7.4', 3.3], ['M7.4 10.4L11.8 5.4L17.4 6L20 10.6', 3.6],
  ['M0.8 18.4L5.4 9.2C6.4 7.4 8.6 7 10.2 8.2C11.8 9.4 12 11.4 11.2 13L10.8 14.2L14.4 16.2L17.6 14A1.9 1.9 0 0 1 19.8 17.1L15.4 20.2A2 2 0 0 1 13.4 20.3L9.4 18.4L7.2 22.8Z'],
];
/** The same, shut. */
const SHUT: readonly Layer[] = [
  ['M8.6 9L13 4.4L18.4 5.6L20.4 10L18 13.4', 3.3], ['M7 11L11 7.6L16 8.6L17.4 12.8L14.4 14.6', 3.8],
  ['M0.8 18.4L5 9.6C6 7.8 8 7.4 9.6 8.4C11.4 9.6 11.4 11.6 10.8 13L10.6 13.4L14.4 13.6A2 2 0 0 1 14.6 17.6L11 18L9 18.4L7 22.8Z'],
];
/** Each on a field of 24 by 24. */
export const ICONS = {
  /** What it takes to catch it. */
  catch: CLOSES,
  caught: SHUT,
  never: [...CLOSES, ['M2.6 3.4L21.4 21.4', 2.6]],
  /** An open hand that reaches for a ship and does not get there. */
  far: [['M8.4 9.6L16.6 1.9', 3], ['M8.4 10.4L18.4 4.4', 3.2], ['M8.2 12L18.8 8.2', 3.4], ['M0.8 19.4L4.6 10C5.4 8 7.8 7.2 9.6 8.4C11.4 9.6 11.8 11.4 11.4 13L11.2 14L17 13.4A1.9 1.9 0 0 1 17.6 17.2L11.6 18.4L8.6 18.6L7 23Z'], ['M24 12.6L27.6 6L38 1.2L36.2 6.4L30 10.8Z']],
  burn: [['M12.6 1.4C13.6 5.4 19.6 8.6 19.6 15A7.6 7.6 0 0 1 4.4 15C4.4 11.8 6 9.8 7.6 8C7.8 9.8 8.4 10.8 9.6 11.4C9.2 7.4 10.4 3.8 12.6 1.4ZM12.4 13C11 14.6 9.4 15.8 9.4 17.8A2.8 2.8 0 0 0 15 17.8C15 15.8 13.4 14.8 12.4 13Z']],
  /** The two kinds of blow. One with an edge: a slanted cut, and the drop that begins at it; it opens a wound (asked for so, 2026-12-23). */
  edge: [['M22.8 1.2C17.4 2.2 7 8 2.4 14.4C9.8 13.4 20 7 22.8 1.2Z'], ['M10 11.4C11 14.6 14.2 16.4 14.2 19.4A4.2 4.2 0 0 1 5.8 19.4C5.8 16.4 9 14.6 10 11.4Z']],
  /** And a blunt one: the square face of a hammer that comes down; it takes the blood at once. */
  block: [['M9 1H15V7.4H22V21.6H2V7.4H9Z']],
  /** What an open wound of hers takes with each turn. */
  bleeds: [['M12 1.2C13.2 6.4 19.6 10.4 19.6 15.6A7.6 7.6 0 0 1 4.4 15.6C4.4 10.4 10.8 6.4 12 1.2Z']],
  /** The same drop with a plus in it: what we get back (asked for so, 2026-12-23). */
  gives: [['M12 1.2C13.2 6.4 19.6 10.4 19.6 15.6A7.6 7.6 0 0 1 4.4 15.6C4.4 10.4 10.8 6.4 12 1.2ZM10.7 11V14.3H7.4V16.9H10.7V20.2H13.3V16.9H16.6V14.3H13.3V11Z']],
  missile: [['M12 23.04L7.4 16.6L7.4 7.4L2.8 0.96L9.24 3.72L14.76 3.72L21.2 0.96L16.6 7.4L16.6 16.6Z']],
  blast: [['M11 0.8L13.6 5.2L18.4 1.8L17.8 7L23.2 7.4L19.6 11.4L23.4 15.4L18 16L18.6 21.6L13.8 18.8L11.2 23.4L8.8 18.8L3.6 21L5 15.8L0.6 13.6L4.6 10.6L1.4 5.6L6.8 6.6L7.2 2ZM11.8 8L10.2 10.4L7.6 10.2L8.8 12.6L7.6 14.8L10.2 14.6L11.6 16.8L13 14.6L15.8 15L14.6 12.6L16 10.4L13.2 10.4Z']],
  comes: [['M1.4 16.6L9.4 8.6L22.6 3.6L20.6 8.2L13.4 13.8Z'], ['M17.6 14V22M13.6 18H21.6', 2.8]],
  takes: [['M1.2 11.4H15.4V22H1.2ZM4 13.6V19.8H5.6V13.6ZM7.5 13.6V19.8H9.1V13.6ZM11 13.6V19.8H12.6V13.6Z'], ['M11.6 12.4L18 6', 2.8], ['M13.8 2H22.2V10.4Z']],
  clasps: [['M9 17.8H18.2Q21.4 17.8 21.4 14', 3.2], ['M9.6 2.6A2.9 2.9 0 0 1 15.4 2.6V23.4H9.6Z'], ['M23 6.8H8.8A5.5 5.5 0 0 0 7.4 17.6', 3.2]],
  weakens: [['M7.52 6.4L10.88 2.08L15.36 2.56L17.6 5.92', 2.6], ['M5.92 8.32L9.44 4.32L13.92 4.8L16 8.48', 2.9], ['M0.64 14.72L4.32 7.36C5.12 5.92 6.88 5.6 8.16 6.56C9.44 7.52 9.6 9.12 8.96 10.4L8.64 11.36L11.52 12.96L14.08 11.2A1.52 1.52 0 0 1 15.84 13.68L12.32 16.16A1.6 1.6 0 0 1 10.72 16.24L7.52 14.72L5.76 18.24Z'], ['M13.4 20.6H22.2', 3]],
  /** What hurts the hand that is on it: a drop in its palm. */
  pricks: [['M8.2 23.6L8 20.4L5.8 18.1L1.5 13.3A1.6 1.6 0 0 1 3.9 11.1L8.2 15.9L6.2 11.9L4 5.1A1.5 1.5 0 0 1 6.8 4.1L9 10.9L9.5 10.5L8.9 2.5A1.6 1.6 0 0 1 11.9 2.3L12.5 10.3L12.9 10.4L13.9 2.6A1.5 1.5 0 0 1 16.9 3L15.9 10.8L15.9 11.6L18.7 5.8A1.4 1.4 0 0 1 21.3 7L18.5 12.8L17.6 15.4L15.8 20.4L15.6 23.6ZM12 12.2C13.9 14.6 15 15.9 15 17.5A3 3 0 0 1 9 17.5C9 15.9 10.1 14.6 12 12.2Z']],
  mends: [['M5 2.4H16.4L21.6 7.6V21.6H7.6L2.4 16.4V5ZM10.5 7V10.5H7V13.5H10.5V17H13.5V13.5H17V10.5H13.5V7Z']],
  dims: [['M4.4 2.4H19.6V21.6H4.4ZM6.8 4.8V10.8H10.9V4.8ZM13.1 4.8V10.8H17.2V4.8ZM6.8 13.2V19.2H10.9V13.2ZM13.1 13.2V19.2H17.2V13.2Z']],
  light: [['M6.6 7.4H11.2V13.4H6.6ZM12.8 7.4H17.4V13.4H12.8ZM6.6 15H11.2V21H6.6ZM12.8 15H17.4V21H12.8Z'], ['M12 1.6V4M4.4 3.8L5.4 4.9M19.6 3.8L18.6 4.9M1.4 11.4H3.4M20.6 11.4H22.6', 1.9]],
  /** One of Viviston's people who comes out to fight: round as a ball, with four bent limbs. */
  swarm: [['M12 6.2A6 6 0 1 0 12 18.2A6 6 0 1 0 12 6.2Z'], ['M7.4 9.4L3.6 6.4L1.6 9.8M16.6 9.4L20.4 6.4L22.4 9.8M7.6 15.4L4 17.4L3.4 21.8M16.4 15.4L20 17.4L20.6 21.8', 2.5]],
  /** A small ship with its flame long behind it: no hand is in it, and so it is never taken for `far`. */
  leaves: [['M10 14L1.8 22.2', 2.8], ['M6.6 11.6L2.8 15.4M12.4 17.4L8.6 21.2', 2.2], ['M8.6 10.8L12.8 5L22.8 1.2L19 11.2L13.2 15.4L12.6 11.4Z']],
  /** An arrow that turns round, as on UNDO: what was done is taken back (asked for so, 2026-12-24). */
  back: [['M4.4 9H14.8A5.7 5.7 0 0 1 14.8 20.4H8.6', 3], ['M9.4 2.6V15.4L1.4 9Z']],
  /** A ship that breaks out of the ring of our hands. */
  loose: [['M12.6 4.4A9 9 0 1 0 20.6 12.2', 3], ['M8.6 17.2L12.4 9.4L23 1L20.4 6.6L15.2 13.6Z']],
  drifts: [['M1.8 12H3.4M7 12H9.4', 2.6], ['M12.4 4.8L22.6 12L12.4 19.2Z']],
  /** A missile whose nose touches her back, and two sparks. */
  lands: [['M1.6 21.8Q12 15.4 22.4 21.8', 2.8], ['M12 17L8.9 12.8V6.6L6 2L10.2 3.6H13.8L18 2L15.1 6.6V12.8Z'], ['M5.4 14.4L2.8 11.6M18.6 14.4L21.2 11.6', 2.2]],
  /** An open hand that comes up. */
  draws: [['M8.2 23.6L8 20.4L5.8 18.1L1.5 13.3A1.6 1.6 0 0 1 3.9 11.1L8.2 15.9L6.2 11.9L4 5.1A1.5 1.5 0 0 1 6.8 4.1L9 10.9L9.5 10.5L8.9 2.5A1.6 1.6 0 0 1 11.9 2.3L12.5 10.3L12.9 10.4L13.9 2.6A1.5 1.5 0 0 1 16.9 3L15.9 10.8L15.9 11.6L18.7 5.8A1.4 1.4 0 0 1 21.3 7L18.5 12.8L17.6 15.4L15.8 20.4L15.6 23.6Z']],
  /** One that is shut on something and stays there: its place is taken as the next turn begins (asked for so, 2026-12-24). */
  holds: [['M8.4 23.6V20.4L4.6 16.8V12.6H20.6V16.8L17 20.4V23.6Z'], ['M4 7.4A2 2 0 0 1 8 7.4V13.2H4Z'], ['M8.2 6.2A2.1 2.1 0 0 1 12.4 6.2V13.2H8.2Z'], ['M12.6 6.4A2.1 2.1 0 0 1 16.8 6.4V13.2H12.6Z'], ['M17 7.8A1.9 1.9 0 0 1 20.8 7.8V13.2H17Z'], ['M3.4 12.6H12.6A2.1 2.1 0 0 1 12.6 16.8H7Z']],
  /** One that hangs down from its wrist. */
  spent: [['M15.4 0.6L15.8 3.6L18.2 6.9L20.8 12.5A1.6 1.6 0 0 1 18 13.9L15.4 8.3L17.3 13.3L17.9 19.9A1.5 1.5 0 0 1 14.9 20.1L14.3 13.5L13.9 14L13.9 22.2A1.5 1.5 0 0 1 10.9 22.2L10.9 14L10.5 13.7L10.1 21.5A1.5 1.5 0 0 1 7.1 21.3L7.5 13.5L7.3 12.2L6.6 18.2A1.4 1.4 0 0 1 4 17.8L4.7 11.8L5.4 8.2L7.6 3.6L8 0.6Z']],
  /** An open hand, and the arrow out of the way it goes, as on `takes`: one of hers is away, and the number says for how many days. */
  away: [['M5.47 23.66L5.32 21.3L3.69 19.59L0.51 16.04A1.18 1.18 0 0 1 2.29 14.41L5.47 17.97L3.99 15.01L2.36 9.97A1.11 1.11 0 0 1 4.43 9.23L6.06 14.27L6.43 13.97L5.99 8.05A1.18 1.18 0 0 1 8.21 7.9L8.65 13.82L8.95 13.9L9.69 8.12A1.11 1.11 0 0 1 11.91 8.42L11.17 14.19L11.17 14.78L13.24 10.49A1.04 1.04 0 0 1 15.16 11.38L13.09 15.67L12.42 17.6L11.09 21.3L10.94 23.66Z'], ['M14.6 10.6L19 6.2', 2.8], ['M14.4 2H22.4V10Z']],
  /** A disc, one half lit and one dark (asked for so, 2026-12-23). */
  day: [['M12 1.6A10.4 10.4 0 1 0 12 22.4A10.4 10.4 0 1 0 12 1.6ZM12.8 4.2A7.85 7.85 0 0 1 12.8 19.8Z']],
  /** The cut of a blow, and the sign of times: the number after it says how many times as large the next one is (asked for so, 2026-12-24). */
  swells: [['M17.4 0.8C13 1.6 4.6 6.4 0.8 11.8C6.8 11 15.2 5.6 17.4 0.8Z'], ['M7 13.2L18.6 23.2M18.6 13.2L7 23.2', 3.2]],
  /** A container, and the way of a blow that goes round it (Talok, 2026-12-26). */
  passes: [['M7.6 11H16.8V21.6H7.6Z'], ['M1.8 20.4C1.4 1.6 21.4 0.6 21.4 13.6', 2.8], ['M17 12.6H25.8L21.4 19.4Z']],
  /** A ring with a dot in it: here it hurts more, and the number says how many times (Talok, 2026-12-26). */
  weak: [['M12 3.2A8.8 8.8 0 1 0 12 20.8A8.8 8.8 0 1 0 12 3.2Z', 2.9], ['M12 8.4A3.6 3.6 0 1 0 12 15.6A3.6 3.6 0 1 0 12 8.4Z']],
  /** A thick plate, and a small dart that glances off it (asked for so, 2026-12-24). */
  thick: [['M19.2 2.4V21.6', 5.2], ['M2.2 3.6L13.4 11.6L7 16.2', 2.8], ['M1.4 20.6L3.8 12.4L9.6 19.8Z']],
  /** Shears: a hand that holds is cut, lets go, and is no use next turn (asked for so, 2026-12-24, as all that follow down to `noSqueeze`). */
  cuts: [["M7.6 15.4L17.4 1.8M16.4 15.4L6.6 1.8", 2.9], ["M5.6 15.6A3 3 0 1 0 5.7 15.6ZM18.4 15.6A3 3 0 1 0 18.5 15.6Z", 2.5]],
  /** A hand that lies there, and sleep over it: the number says how many. */
  sleeps: [["M1 21.6V16.4L6 13.4C7.6 12.4 9.6 12.4 11.2 13.2L21.6 16.4A1.7 1.7 0 0 1 21 19.7L12.4 18.8L15.8 20A1.4 1.4 0 0 1 15.4 22.6L8.6 21.6Z"], ["M11.6 2.2H20.6L12 9.6H21.2", 2.7]],
  /** A hand from above that has opened, and the container under it: the number says how many let go. */
  drops: [["M8.6 0.8H15.4L16 4.4L21.8 9.6L20.2 11.6L14.6 8L12.8 11.4H11.2L9.4 8L3.8 11.6L2.2 9.6L8 4.4Z"], ["M5.4 14.6H18.6V23H5.4ZM8 16.8V20.8H9.4V16.8ZM11.3 16.8V20.8H12.7V16.8ZM14.6 16.8V20.8H16V16.8Z"]],
  /** A hand of hers, and the hammer that answers it: so many acts are free, and each after that is one more blow. */
  answers: [["M6.2 14.6L6 11.9L4.1 10L0.8 6.4A1.3 1.3 0 0 1 2.8 4.6L6.2 8.4L4.8 5.2L3.2 1.9A1.2 1.2 0 0 1 5.4 1L7.4 5.6L7.7 5.4L7.4 1A1.2 1.2 0 0 1 9.8 0.9L10.2 5.4L10.6 5.4L11.6 1.2A1.2 1.2 0 0 1 13.9 1.7L12.9 6.8L12.4 9L11.2 12.2L11 14.6Z"], ["M15.6 9.4H19.4V13.4H23.2V22.8H11.8V13.4H15.6Z"]],
  /** A large dart, a plate, and the little of it that comes through: no more than the number does. */
  limits: [["M1.6 12H6", 4.2], ["M5.6 3.6L13.6 12L5.6 20.4Z"], ["M16.6 2V22", 2.6], ["M19.8 9L23.6 12L19.8 15Z"]],
  /** A line in a fist, and the way it is hauled: so many lengths each hand on it brings in. */
  hauls: [["M14.4 0.8V16", 2.6], ["M8 4.6H18.8", 3], ["M8 8.4H19.6", 3], ["M8 12.2H18.8", 3], ["M0.8 5L4.4 3H9.8V13.8H4.4L0.8 12Z"], ["M8.2 16.4H20.6L14.4 23.4Z"]],
  /** What flies, struck out; and what is pressed from both sides, struck out: neither is to be had this turn. */
  noThrow: [["M12.4 5.2L21.2 1.4L23.4 11.2L14.6 15Z"], ["M9.4 8.8L1.6 12.2M11.4 14L4.4 17M13.4 19.2L8.6 21.2", 2.2], ["M2.6 2.6L21.4 21.4", 2.6]],
  noSqueeze: [["M0.8 5L9 12L0.8 19ZM23.2 5L15 12L23.2 19Z"], ["M12 4V20", 2.6], ["M2.6 3.4L21.4 21.4", 2.6]],
  box: [['M1 6H23V18.6H1ZM4 8.4V16.2H5.6V8.4ZM8.3 8.4V16.2H9.9V8.4ZM12.6 8.4V16.2H14.2V8.4ZM16.9 8.4V16.2H18.5V8.4Z']],
} as const satisfies Readonly<Record<string, readonly Layer[]>>;
export type Icon = keyof typeof ICONS;
/** How broad the field of one is that is not 24. */
export const WIDE: Partial<Readonly<Record<Icon, number>>> = { far: 39 };
