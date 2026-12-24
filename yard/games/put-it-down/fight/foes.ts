// Who lives on these floors. Each wants it put down for a reason of his own, and the reason is what he does.

import type { Group } from "../../../packages/run/src/index.ts";

/**
 * What one does at the end of a turn, each on the lid as it begins. `settle`: sits, and is heavier each turn. `put`: a crate comes on at the other end,
 * also when she gets on again. `play`: plays, and everybody else wants it more. `jump`: runs to the other end, and jumps there; fallen off he runs round, and
 * gets on at the other end. `tug`: hangs from the end he is nearer to, on the floor, and pulls. `tie`: ties the end he is nearer to. `sleep`: goes to the middle
 * and sleeps there, a wall: whoever runs into him takes from him and does not wake him. `lift`: it is no body on the board, it stands at her end (beam.ts `Lift`).
 */
export type Way = "settle" | "put" | "play" | "jump" | "tug" | "tie" | "sleep" | "lift" | "none";
export type Kind = {
  readonly name: string;
  readonly want: number;
  readonly weight: number;
  /** The slope at which they slide. */
  readonly grip: number;
  readonly way: Way;
  readonly thing?: true;
};

export const KINDS: Readonly<Record<string, Kind>> = {
  sitter: { name: "The man with his lunch", want: 105, weight: 3, grip: 2, way: "settle" },
  aunt: { name: "The aunt with the crates", want: 106, weight: 2, grip: 2, way: "put" },
  boy: { name: "The boy", want: 72, weight: 2, grip: 1, way: "jump" },
  widow: { name: "The widow who played", want: 112, weight: 3, grip: 3, way: "play" },
  keeper: { name: "The caretaker", want: 72, weight: 3, grip: 3, way: "tug" },
  sailor: { name: "The sailor", want: 78, weight: 3, grip: 3, way: "tie" },
  night: { name: "The man off the night shift", want: 80, weight: 3, grip: 4, way: "sleep" },
  lift: { name: "The lift", want: 0, weight: 0, grip: 9, way: "lift" },
  crate: { name: "A crate", want: 0, weight: 1, grip: 1, way: "none", thing: true },
};

/**
 * Where somebody stands when a fight begins: one at her end, the next at his, and so on, so their order says who stands with whom. Behind them:
 * what the opening every stranger found (one end down in the first turn, the other up) costs a good player in rungs of 16, on Hard and on Regular,
 * with the first ten keys (`node games/put-it-down/players/opening.ts 120 hard all plain 301`, 12-23). Where that is nothing, a floor asks nothing that the one
 * before it has not asked: only the first stop of an act may (`soft`, and ../content/index.ts keeps those off every later one). The aim is 2 and 1.
 * The girl who plays one song and holds down keys of
 * the hand is left out: to let an end down costs nothing and takes no key, so with her fingers and without them every floor went alike.
 */
export const GROUPS: Readonly<Record<string, Group>> = {
  lunch: { act: 1, rank: "fight", soft: true, foes: ["sitter", "aunt"] },
  moving: { act: 1, rank: "fight", soft: true, foes: ["aunt", "boy"] },
  rules: { act: 1, rank: "fight", foes: ["keeper", "sitter"] }, // 3.1, 2.2
  hours: { act: 1, rank: "fight", foes: ["keeper", "widow"] }, // 3.6, 1.3
  running: { act: 1, rank: "fight", foes: ["keeper", "boy"] }, // 1.9, 1.5
  noon: { act: 1, rank: "fight", foes: ["boy", "night", "widow"] }, // 4.2, 0.8
  recital: { act: 1, rank: "fight", foes: ["sitter", "widow", "boy"] }, // 7.1, 0.9
  // Never the sailor with the caretaker: both stay on the floor, and nobody is there to be thrown. Of the companies tried with
  // him this one alone held on both difficulties; why, nobody has looked.
  shore: { act: 1, rank: "fight", foes: ["sailor", "widow", "night"] }, // 2.1, 0.9
  // The man who sleeps needs somebody who pulls: with the boy alone he is a rest (3 turns, 0.3 rungs).
  night: { act: 1, rank: "hard", foes: ["boy", "night", "keeper"] }, // 5.0, 2.1
  party: { act: 1, rank: "hard", foes: ["sitter", "widow", "aunt"] }, // 3.9, 0.7
  meeting: { act: 1, rank: "hard", foes: ["boy", "boy", "keeper"] }, // 5.2, 2.4
  lift: { act: 1, rank: "boss", foes: ["lift", "sitter", "boy"] }, // 5.6, 3.0
};

/** One trip of the lift: how many squares its sign has, one for each weight, who comes with it, and who gets out of it later, one after the other. */
export type Trip = { readonly takes: number; readonly lets: readonly string[]; readonly then: readonly string[] };
/**
 * Whoever comes with it is too light to fill it: it takes one more who got out, a man who has sat long enough, or crates. So one lets them come, and
 * carries them, or throws what there is at once with something heavy behind it.
 */
export const TRIPS: readonly Trip[] = [
  { takes: 8, lets: ["sitter", "boy"], then: ["widow", "boy"] },
  { takes: 10, lets: ["boy", "aunt", "aunt"], then: ["keeper", "sitter"] },
];
/** After so many turns each time one more gets out: on Hard, and on Regular. */
export const RISES = { hard: 2, regular: 3 } as const;
/** So many of them it lets out at most. */
export const MOST = 5;
