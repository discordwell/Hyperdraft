// Who lives on these floors. Each wants it put down for a reason of his own, and the reason is what he does.

import type { Group } from "../../../packages/run/src/index.ts";

/**
 * What one does at the end of a turn, each on the lid as it begins. `settle`: sits, and is heavier each turn, twice. `put`: a crate comes on at the other end,
 * also when she gets on again. `play`: plays, and everybody else wants it more. `jump`: runs to the other end in one turn and jumps there in the next; fallen
 * off he runs round, and gets on at the other end. `tug`: hangs from the end he is nearer to, his heels on the floor, and pulls. `rope`: he has a rope round him, and holds on where
 * it slopes more than 4 (beam.ts `CLINGS`). `sleep`: goes to the middle and sleeps there, a wall: whoever runs into him takes from him and does not wake him. `lift`: it is no body on the
 * board, it stands at her end (beam.ts `Lift`).
 */
export type Way = "settle" | "put" | "play" | "jump" | "tug" | "rope" | "sleep" | "lift" | "none";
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
  sailor: { name: "The sailor", want: 78, weight: 3, grip: 3, way: "rope" },
  night: { name: "The man off the night shift", want: 80, weight: 3, grip: 4, way: "sleep" },
  lift: { name: "The lift", want: 0, weight: 0, grip: 9, way: "lift" },
  crate: { name: "A crate", want: 0, weight: 1, grip: 1, way: "none", thing: true },
};

/**
 * Where somebody stands when a fight begins: one at her end, the next at his, and so on, so their order says who stands with whom. Behind each, what it costs
 * in rungs of 16 on the third floor and on the eleventh, on Hard, with the first ten keys, played by one who thinks each turn through and no further:
 * `node games/put-it-down/players/fights.ts 60 plain near all 3`, and 11 (12-24). All but where it says so were won. The lift's people want as much on every floor.
 * Each but the soft ones has somebody whose habit works while an end goes down (the boy, the sailor, the sleeper) or the caretaker, so that the deepest pull is not the answer to it.
 * `soft`: they may stand at the first stop of an act, and at no later one (../content/index.ts).
 */
export const GROUPS: Readonly<Record<string, Group>> = {
  lunch: { act: 1, rank: "fight", soft: true, foes: ["sitter", "aunt"] }, // 3.4, 5.7
  moving: { act: 1, rank: "fight", soft: true, foes: ["aunt", "boy"] }, // 0.3, 2.2
  school: { act: 1, rank: "fight", soft: true, foes: ["boy", "sitter"] }, // 1.2, 3.9
  rules: { act: 1, rank: "fight", foes: ["keeper", "sitter"] }, // 2.0, 5.7
  hours: { act: 1, rank: "fight", foes: ["keeper", "widow"] }, // 1.9, 5.6
  running: { act: 1, rank: "fight", foes: ["boy", "widow"] }, // 1.5, 3.9
  noon: { act: 1, rank: "fight", foes: ["night", "widow"] }, // 3.7, 5.3
  recital: { act: 1, rank: "fight", foes: ["sailor", "widow"] }, // 2.6, 5.0
  shore: { act: 1, rank: "fight", foes: ["sailor", "boy", "sitter"] }, // 2.9, 6.8
  night: { act: 1, rank: "hard", foes: ["night", "keeper", "aunt"] }, // 2.3, 8.1
  party: { act: 1, rank: "hard", foes: ["sailor", "sitter", "aunt"] }, // 4.8, 8.4
  meeting: { act: 1, rank: "hard", foes: ["boy", "boy", "widow"] }, // 3.4, 6.5
  lift: { act: 1, rank: "boss", foes: ["lift", "sitter", "boy"] }, // 2.9, 2.9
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
