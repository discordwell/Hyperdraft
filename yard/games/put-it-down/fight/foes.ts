// Who lives on these floors. Each wants it put down for a reason of his own, and the reason is what he does.

import type { Group } from "../../../packages/run/src/index.ts";

/**
 * What one does at the end of a turn. `settle`: gets on, sits, and is heavier each turn. `put`: stays on the floor, puts a crate on at one
 * end, then at the other. `climb`: gets on and goes to the higher end. `jump`: runs to the other end, jumps there. `tug`: stays on the
 * floor, goes to the end that hung lower when the turn began, and pulls at it; left alone,
 * he gets on. `lift`: its floor comes up under her end, and it lets somebody out.
 */
export type Way = "settle" | "put" | "climb" | "jump" | "tug" | "lift" | "none";
export type Kind = {
  readonly name: string;
  readonly want: number;
  readonly weight: number;
  /** The slope at which they slide. */
  readonly grip: number;
  readonly way: Way;
  readonly thing?: true;
  /** When this one is through, the floor is. */
  readonly chief?: true;
};

export const KINDS: Readonly<Record<string, Kind>> = {
  sitter: { name: "The man with his lunch", want: 105, weight: 2, grip: 2, way: "settle" },
  aunt: { name: "The aunt with the crates", want: 90, weight: 2, grip: 2, way: "put" },
  boy: { name: "The boy", want: 84, weight: 1, grip: 1, way: "jump" },
  widow: { name: "The widow who played", want: 120, weight: 2, grip: 3, way: "climb" },
  keeper: { name: "The caretaker", want: 84, weight: 1, grip: 3, way: "tug" },
  lift: { name: "The lift", want: 165, weight: 0, grip: 9, way: "lift", chief: true },
  crate: { name: "A crate", want: 0, weight: 1, grip: 1, way: "none", thing: true },
};

/** Where somebody stands when a fight begins: one at her end, the next at his, and so on. */
export const GROUPS: Readonly<Record<string, Group>> = {
  lunch: { act: 1, rank: "fight", soft: true, foes: ["sitter", "aunt"] },
  school: { act: 1, rank: "fight", soft: true, foes: ["boy", "sitter"] },
  recital: { act: 1, rank: "fight", foes: ["widow", "boy"] },
  rules: { act: 1, rank: "fight", foes: ["keeper", "sitter"] },
  moving: { act: 1, rank: "fight", foes: ["aunt", "boy", "boy"] },
  party: { act: 1, rank: "hard", foes: ["sitter", "widow", "aunt"] },
  meeting: { act: 1, rank: "hard", foes: ["keeper", "boy", "sitter", "boy"] },
  lift: { act: 1, rank: "boss", foes: ["lift", "sitter", "boy"] },
};
