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
  boy: { name: "The boy", want: 72, weight: 2, grip: 1, way: "jump" },
  widow: { name: "The widow who played", want: 112, weight: 2, grip: 3, way: "climb" },
  keeper: { name: "The caretaker", want: 72, weight: 2, grip: 3, way: "tug" },
  sailor: { name: "The sailor", want: 78, weight: 2, grip: 3, way: "tie" },
  night: { name: "The man off the night shift", want: 80, weight: 2, grip: 4, way: "sleep" },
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

/** One trip of the lift: how many squares its sign has, one for each weight, and who comes with it. */
export type Trip = { readonly takes: number; readonly lets: readonly string[] };
/**
 * The first is full once the man has sat for one turn. The second wants both the aunts, who are never on the lid to be thrown, and the boy, and a crate.
 * They were 6 and 8: of 100 runs of the test player `looks` that met it 41 came past it on Regular and 32 on Hard, and now about 90 and 80.
 */
export const TRIPS: readonly Trip[] = [
  { takes: 5, lets: ["sitter", "boy"] },
  { takes: 7, lets: ["boy", "aunt", "aunt"] },
];
/** After so many turns here its floor comes up 1 more under her end: on Hard, and on Regular. */
export const RISES = { hard: 2, regular: 4 } as const;
/**
 * So many rungs up its floor is when it is back, for each trip it has made. On Regular none: most newcomers who were stopped by it were stopped
 * after its first trip, their end hanging at 1 to 3. Of 603 of them who came to it 545 came past, and without that rung 568; for the player who
 * knows nothing changed (213 of 213 either way, 0.6 rungs lost, 3.6 turns). Two weights more on its second sign stop 243 of the 603 (12-24).
 */
export const BACK_UP = { hard: 1, regular: 0 } as const;
