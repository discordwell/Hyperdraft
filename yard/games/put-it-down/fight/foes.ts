// Who lives on these floors. Each wants it put down for a reason of his own, and the reason is what he does.

import type { Group } from "../../../packages/run/src/index.ts";

/**
 * What one does at the end of a turn, each on the lid as it begins. `settle`: sits, and is heavier each turn, twice. `put`: a crate comes on at the other end,
 * also when she gets on again. `play`: plays, and everybody else wants it more. `jump`: runs to the other end in one turn and jumps there in the next; fallen
 * off he runs round, and gets on at the other end. `tug`: hangs from the end he is nearer to, his heels on the floor, and pulls. `rope`: he has a rope round him, and holds on where
 * it slopes more than 4 (beam.ts `CLINGS`). `sleep`: goes to the middle and sleeps there, a wall: whoever runs into him takes from him and does not wake him. `lift`: it is no body on the
 * board, it stands at her end, and is fought in one of two ways (beam.ts `Lift`, `Cage`).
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
  cage: { name: "The cage", want: 0, weight: 0, grip: 9, way: "lift" },
  crate: { name: "A crate", want: 0, weight: 1, grip: 1, way: "none", thing: true },
};

/**
 * Where somebody stands when a fight begins: one at her end, the next at his, and so on, so their order says who stands with whom. Behind each, what it costs
 * in rungs of 16 on the third floor and on the eleventh, on Hard, with the first ten keys, played by one who thinks each turn through and no further:
 * `node games/put-it-down/players/fights.ts 40 plain near all 3`, and 11 (12-24). All but where it says so were won. With those behind the doors. The lift's people want as much on every floor.
 * Each but the soft ones has somebody whose habit works while an end goes down (the boy, the sailor, the sleeper) or the caretaker, so that the deepest pull is not the answer to it.
 * `soft`: they may stand at the first stop of an act, and at no later one (../content/index.ts).
 */
export const GROUPS: Readonly<Record<string, Group>> = {
  lunch: { act: 1, rank: "fight", soft: true, foes: ["sitter", "aunt"] }, // 4.6, 12.8
  moving: { act: 1, rank: "fight", soft: true, foes: ["aunt", "boy"] }, // 2.9, 14.8 (83% won)
  school: { act: 1, rank: "fight", soft: true, foes: ["boy", "sitter"] }, // 1.8, 10.7
  rules: { act: 1, rank: "fight", foes: ["keeper", "sitter"] }, // 4.0, 13.7 (95% won)
  hours: { act: 1, rank: "fight", foes: ["keeper", "widow"] }, // 4.2, 14.6 (93% won)
  running: { act: 1, rank: "fight", foes: ["boy", "widow"] }, // 2.6, 15.5 (80% won)
  noon: { act: 1, rank: "fight", foes: ["night", "widow"] }, // 5.2, 12.8 (90% won)
  recital: { act: 1, rank: "fight", foes: ["sailor", "widow"] }, // 4.4, 15.9 (80% won)
  shore: { act: 1, rank: "fight", foes: ["sailor", "boy"] },
  night: { act: 1, rank: "hard", foes: ["night", "keeper", "aunt"] }, // 8.3, 22.4 (18% won)
  party: { act: 1, rank: "hard", foes: ["sailor", "sitter", "aunt"] }, // 5.8, 23.1 (8% won)
  meeting: { act: 1, rank: "hard", foes: ["boy", "boy", "widow"] }, // 5.3, 22.6 (15% won)
  // The lift, one way or the other: a run meets one of the two.
  lift: { act: 1, rank: "boss", foes: ["lift", "sitter", "boy"] }, // 3.1, 3.1
  step: { act: 1, rank: "boss", foes: ["cage", "sitter", "boy", "widow"] },
};

/**
 * Who hears it through the wall. When somebody goes home the next of these comes out of the door as the turn ends and gets on, so that as many as began are
 * on it until nobody is left behind the doors. A floor was over in two turns without them, and no key one had taken was ever drawn (the owner's Mac, 12-24).
 * None where the boy would come to the sleeper: the one jumps over the first throw, the other loses nothing by it, and such a floor takes eight turns.
 */
export const LATER: Readonly<Record<string, readonly string[]>> = {
  lunch: ["boy", "widow"], moving: ["sitter", "widow"], school: ["aunt", "widow"],
  rules: ["boy", "aunt", "widow"], hours: ["sitter", "boy", "aunt"], running: ["keeper", "sitter", "aunt"], noon: ["aunt", "keeper"], recital: ["boy", "sitter", "aunt"], shore: ["sitter"],
  night: ["widow", "sitter"], party: ["boy", "keeper", "widow"], meeting: ["sitter", "sailor", "aunt"],
};
/** How many of them there are on a floor, counted from 0: none on the first, where one learns whom one has before one. On the second there was none either, and it was over in one turn (a stranger, 12-24). */
export const laterOn = (floor: number): number => (floor < 1 ? 0 : floor < 5 ? 1 : floor < 9 ? 2 : 3);

/** One trip of the lift: how many squares its sign has, one for each weight, who comes with it, and who gets out of it later, one after the other. */
export type Trip = { readonly takes: number; readonly lets: readonly string[]; readonly then: readonly string[] };
/**
 * Whoever comes with it is too light to fill it: it takes one more who got out, a man who has sat long enough, or crates. So one lets them come, and
 * carries them, or throws what there is at once with something heavy behind it.
 */
export const TRIPS: readonly Trip[] = [
  { takes: 9, lets: ["sitter", "boy"], then: ["widow", "boy"] },
  { takes: 10, lets: ["boy", "aunt", "aunt"], then: ["keeper", "sitter"] },
  { takes: 10, lets: ["widow", "keeper", "boy"], then: ["aunt", "sitter"] },
];
/**
 * Mind the Step, the lift's other way: its brake has failed, and the cage hangs under her end, so many rungs down (`stops`, another one every turn and then again
 * from the first). Her end goes down no further, and is taken up again by the lift, a square for each rung; with `squares` of them it is won. `then`: who is still in it, and gets out one after the other.
 * `want`: how many times what is written on them they want it, as `wants` in door.ts says it of the floors.
 * 2, 4, 3, 5 and 4 are the eighteen: whoever lets the stop of 1 go by is up in the same turn, and has picked it up once less.
 */
export const CAGE = { stops: [2, 4, 3, 1, 5, 4], squares: 18, then: ["aunt", "widow", "sitter", "boy", "widow"], want: 3.5 } as const;
/**
 * Whatever is picked up again is heavier: so much more the piano weighs at each end each time the lift has taken her end up, for as long as the fight lasts, on Hard and on Regular.
 * While a ride cost nothing her end went down to the last rung of every stop: one rung of 16 on Hard, and nobody lost who came with 12. A strength of his for each rung was walked
 * round by going slower, for strength comes back every turn. By count (12-24, Hard, 91 fights, one turn thought through): who never asks what a ride costs wins 21 of 100, who does 54.
 */
export const HEAVIER = { hard: 2, regular: 1 } as const;
/** After so many turns each time one more gets out: on Hard, and on Regular. With one every second turn, two trips of 8 and 18 squares both ways cost a thinking player half a rung in two turns, and a stranger said the end fell flat (12-24; ~ 1.6 and 2.7 rungs in four to five turns now). */
export const RISES = { hard: 1, regular: 2 } as const;
/** And that in words. */
export const everySo = (turns: number): string => (turns === 1 ? "Every turn" : `Every ${turns} turns`);
/** So many of them it lets out at most. */
export const MOST = 5;
