// Who lives on these floors. Each wants it put down for a reason of his own, and the reason is what he does.

import type { Group } from "../../../packages/run/src/index.ts";

/**
 * What one does at the end of a turn. `settle`: gets on, sits, and is heavier each turn. `put`: stays on the floor, puts a crate on at one
 * end, then at the other. `climb`: gets on and goes to the higher end. `jump`: runs to the other end, jumps there. `tug`: stays on the
 * floor, goes to the end that hung lower when the turn began, and pulls at it; left alone,
 * he gets on. `tie`: stays on the floor, ties the end he stands at when the turn is over, and goes to the other one; left alone, he gets on. `sleep`: gets on, goes to the middle and sleeps there, a wall: whoever runs into him takes from him and does not wake him. `lift`: it is no body on the board, it stands at her end (beam.ts `Lift`).
 */
export type Way = "settle" | "put" | "climb" | "jump" | "tug" | "tie" | "sleep" | "lift" | "none";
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
  sitter: { name: "The man with his lunch", want: 105, weight: 2, grip: 2, way: "settle" },
  aunt: { name: "The aunt with the crates", want: 106, weight: 2, grip: 2, way: "put" },
  boy: { name: "The boy", want: 80, weight: 2, grip: 1, way: "jump" },
  widow: { name: "The widow who played", want: 128, weight: 2, grip: 3, way: "climb" },
  keeper: { name: "The caretaker", want: 72, weight: 2, grip: 3, way: "tug" },
  sailor: { name: "The sailor", want: 90, weight: 2, grip: 3, way: "tie" },
  night: { name: "The man off the night shift", want: 90, weight: 2, grip: 4, way: "sleep" },
  lift: { name: "The lift", want: 0, weight: 0, grip: 9, way: "lift" },
  crate: { name: "A crate", want: 0, weight: 1, grip: 1, way: "none", thing: true },
};

/**
 * Where somebody stands when a fight begins: one at her end, the next at his, and so on. Behind them: of how many in 100 the player wins who only
 * ever drops the end opposite first (`recipe` in ../players/fights.ts), and the one who thinks a turn through, with the first ten keys, on Hard. Where the
 * first wins more than about 75, a floor asks nothing that the one before it has not asked: only the first stop of an act may (`soft`, and
 * ../content/index.ts keeps those off every later one). The girl who plays one song and holds down keys of the hand is left out: to let an end
 * down costs nothing and takes no key, so with her fingers and without them every floor went alike.
 */
export const GROUPS: Readonly<Record<string, Group>> = {
  lunch: { act: 1, rank: "fight", soft: true, foes: ["sitter", "aunt"] },
  moving: { act: 1, rank: "fight", soft: true, foes: ["aunt", "boy"] },
  rules: { act: 1, rank: "fight", foes: ["keeper", "sitter"] }, // 38, 98
  hours: { act: 1, rank: "fight", foes: ["keeper", "widow"] }, // 56, 99
  running: { act: 1, rank: "fight", foes: ["keeper", "boy"] }, // 73, 100
  // With one boy, or with another who sleeps, he gives in to whoever keeps it steep in every turn (24 of 24).
  noon: { act: 1, rank: "fight", foes: ["night", "boy", "boy"] }, // 13, 98
  recital: { act: 1, rank: "fight", foes: ["sitter", "widow"] }, // 71, 100
  // Never the sailor with the caretaker: both stay on the floor, and nobody is there to be thrown. With one other alone he gives in to the
  // opening whoever it is (80 to 98).
  shore: { act: 1, rank: "fight", foes: ["sailor", "aunt", "sitter"] }, // 75, 98
  // The man who sleeps needs somebody who pulls: with the boy alone he is a rest (3 turns, 0.3 rungs).
  night: { act: 1, rank: "hard", foes: ["night", "boy", "keeper"] },
  party: { act: 1, rank: "hard", foes: ["sitter", "widow", "aunt"] },
  meeting: { act: 1, rank: "hard", foes: ["boy", "keeper", "sitter"] },
  lift: { act: 1, rank: "boss", foes: ["lift", "sitter", "boy"] },
};

/** One trip of the lift: how many squares its sign has, one for each weight, and who comes with it. */
export type Trip = { readonly takes: number; readonly lets: readonly string[] };
/** The first is full once the man has finished his lunch. The second is full only while both the aunts stand in it, who are never on the lid to be thrown. */
export const TRIPS: readonly Trip[] = [
  { takes: 6, lets: ["sitter", "boy"] },
  { takes: 8, lets: ["boy", "aunt", "aunt"] },
];
/** After so many turns here its floor comes up 1 more under her end: on Hard, and on Regular. */
export const RISES = { hard: 2, regular: 4 } as const;
