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
  lift: { act: 1, rank: "boss", foes: ["lift", "sitter", "boy"] }, // 23.8, 23.8 (3% won)
  step: { act: 1, rank: "boss", foes: ["cage", "sitter", "boy", "widow"] },
  // The afternoon, floors 14 to 20: some of them lie asleep on the lid (`NAPS`).
  winks: { act: 2, rank: "fight", soft: true, foes: ["sitter", "aunt"] },
  lullaby: { act: 2, rank: "fight", soft: true, foes: ["boy", "widow"] },
  whisper: { act: 2, rank: "fight", foes: ["aunt", "keeper"] },
  hammock: { act: 2, rank: "fight", foes: ["sailor", "sitter"] },
  tired: { act: 2, rank: "fight", foes: ["sitter", "night"] },
  visit: { act: 2, rank: "fight", foes: ["aunt", "boy"] },
  needs: { act: 2, rank: "fight", foes: ["widow", "sailor"] },
  tiptoe: { act: 2, rank: "hard", foes: ["sitter", "keeper", "widow"] },
  naptime: { act: 2, rank: "hard", foes: ["boy", "aunt", "boy"] },
  // Floors 21 to 25: the stairs have been washed.
  washing: { act: 2, rank: "fight", foes: ["aunt", "keeper"] },
  deck: { act: 2, rank: "fight", foes: ["sailor", "keeper"] },
  scales: { act: 2, rank: "fight", foes: ["widow", "sitter"] },
  hands: { act: 2, rank: "hard", foes: ["boy", "sailor", "keeper"] },
  duet: { act: 2, rank: "hard", foes: ["widow", "aunt", "widow"] },
  corner: { act: 2, rank: "boss", foes: ["widow", "keeper", "sailor"] },
};
/** The last fight of an act, by its group, and what one stands before there besides its people. The wiki tells of each to whoever has stood there (../client/kept.ts). */
export const LASTS: Readonly<Record<string, "lift" | "cage" | "corner">> = { lift: "lift", step: "cage", corner: "corner" };
/** Who is met only where the stairs are wet, and who only below that (../content/index.ts). */
export const WASHING: readonly string[] = ["washing", "deck", "scales", "hands", "duet"];

/**
 * Who hears it through the wall. When somebody goes home the next of these comes out of the door as the turn ends and gets on, so that as many as began are
 * on it until nobody is left behind the doors. A floor was over in two turns without them, and no key one had taken was ever drawn (the owner's Mac, 12-24).
 * None where the boy would come to the sleeper: the one jumps over the first throw, the other loses nothing by it, and such a floor takes eight turns.
 */
export const LATER: Readonly<Record<string, readonly string[]>> = {
  lunch: ["boy", "widow"], moving: ["sitter", "widow"], school: ["aunt", "widow"],
  rules: ["boy", "aunt", "widow"], hours: ["sitter", "boy", "aunt"], running: ["keeper", "sitter", "aunt"], noon: ["aunt", "keeper"], recital: ["boy", "sitter", "aunt"], shore: ["sitter", "aunt", "widow"],
  night: ["widow", "sitter"], party: ["boy", "keeper", "widow"], meeting: ["sitter", "sailor", "aunt"],
  winks: ["widow", "boy", "sailor"], lullaby: ["sitter", "aunt", "keeper"], whisper: ["boy", "sitter", "widow"], hammock: ["boy", "aunt", "widow"], tired: ["keeper", "aunt", "widow"], visit: ["sitter", "widow", "keeper"], needs: ["boy", "sitter", "aunt"],
  tiptoe: ["boy", "aunt", "sailor"], naptime: ["widow", "sitter", "keeper"],
  washing: ["boy", "sitter", "widow"], deck: ["boy", "aunt", "sitter"], scales: ["boy", "keeper", "aunt"], hands: ["sitter", "aunt", "widow"], duet: ["boy", "keeper", "sitter"],
  corner: ["sitter", "boy", "aunt"],
};
/**
 * From this floor on, counted from 0, on Regular as on Hard: all of them are behind the doors, the piano weighs 1 more at each end from the first turn on (at the lift too), and on a whole floor one of
 * them comes out as the first turn ends and does not wait until somebody has gone home. By count (12-24, 96 runs each) every second ordinary fight up there cost a good player a rung or
 * none. From the sixth floor on it stopped every second newcomer there; and with the one more on the ordinary floors those cost more than the whole ones, which pay a thing as well.
 */
export const UPPER = 8;
export const upper = (floor: number): boolean => floor >= UPPER;
/** From this floor on, counted from 0, it is the second act; and there they want it so many times what they want on the last floors of the first, and with every floor so much more. */
export const NOON = 13;
export const AFTER = { from: 0.45, each: 0.02 } as const;
/** How much more the piano weighs at each end from the first turn on: on the last floors of the morning 1, and in the afternoon 2, on Hard 3; 1 less at the corner, where the next flight carries some of it. */
export const tiredOn = (floor: number, hard: boolean, corner: boolean): number => (floor >= NOON ? (hard ? 3 : 2) - (corner ? 1 : 0) : upper(floor) ? 1 : 0);
/** And from this one on the stairs have been washed: everybody lets go one rung sooner. Before it some lie asleep on the lid as they come, by the group and by their places in it. */
export const WET = 20;
export const NAPS: Readonly<Record<string, readonly number[]>> = { winks: [0], lullaby: [0], whisper: [0], hammock: [0], tired: [0], visit: [0], needs: [0], tiptoe: [0, 2], naptime: [0, 2] };
/** Whoever is woken wants it so much more, as a share of what he wanted at first. */
export const CROSS = 0.25;
/** How many of them there are on a floor: none on the first, where one learns whom one has before one. On the second there was none either, and it was over in one turn (a stranger, 12-24). */
export const laterOn = (floor: number): number => (floor < 1 ? 0 : floor < 5 ? 1 : upper(floor) ? 3 : 2);
/**
 * On Regular they want it a third more with every floor after this one, counted from 0. Without it and without the rule above, which was Hard's alone, a first run by somebody who knows such games
 * won 90 of 100, and nobody was stopped before the ninth floor. With Hard's own numbers from the ninth on a newcomer who goes by what the page shows won 6 of 100 (12-25, 200 runs each).
 */
export const MILD_TILL = 6;
export const STEEPER = 1 / 3;
/** And who they are. On the shore the sitter came alone, and of 70 such fights from the fifth floor on 51 cost nothing (12-24); on Regular he still does, up to the eighth. */
export const behind = (group: string, floor: number, hard: boolean): readonly string[] => (LATER[group] ?? []).slice(0, group === "shore" && !hard && !upper(floor) ? Math.min(1, laterOn(floor)) : laterOn(floor));

/** One trip of the lift: who comes up with it, on Hard and on Regular, and who gets out of it later, one after the other. The first ones are on the lid as the fight begins. */
export type Trip = { readonly lets: Readonly<Record<"hard" | "regular", readonly string[]>>; readonly then: readonly string[] };
/**
 * From the second trip on more of them come than it takes, and what they weigh makes the sum in some ways and not in others: 3, 3, 2 of 3, 3, 2, 2. So one looks for who goes and who
 * stays; with as few as fit one only waited for enough of them (12-24). On Regular three come, and the boy who jumps leaves the other two in it. With the caretaker there in the aunt's
 * place, who weighs as much as the widow, 4 newcomers of 100 found out how and not 62. And among those who come later on a trip there is always one who weighs 2: threes alone never
 * make 8, and with the caretaker and the sitter for the second there was soon nobody else.
 */
export const TRIPS: readonly Trip[] = [
  { lets: { hard: ["sitter", "boy"], regular: ["sitter", "boy"] }, then: ["widow", "boy"] },
  { lets: { hard: ["widow", "keeper", "boy", "aunt"], regular: ["boy", "aunt", "widow"] }, then: ["keeper", "boy"] },
  { lets: { hard: ["sitter", "widow", "aunt", "boy"], regular: ["sitter", "aunt", "boy"] }, then: ["aunt", "sitter"] },
];
/**
 * What it takes, one square for each weight, on Hard and on Regular: so much and not one more. Fewer are not easier by themselves, for it goes by the sum: on Hard 7 and 9 were both won
 * less often than 8, and took longer (12-24).
 */
export const TAKES = { hard: 8, regular: 5 } as const;
/**
 * Mind the Step, the lift's other way: its brake has failed, and the cage hangs under her end, so many rungs down (`stops`, another one every turn and then again
 * from the first). Her end goes down no further, and is taken up again by the lift, a square for each rung; with `squares` of them it is won. `then`: who is still in it, and gets out one after the other.
 * `want`: how many times what is written on them they want it, as `wants` in door.ts says it of the floors, and so do those of Full Up: at the numbers of the first floor a deck
 * of the twelfth sent home whoever was too many, and stood on an empty lid until the right ones came (12-24).
 * 2, 4, 3, 5 and 4 are the eighteen: whoever lets the stop of 1 go by is up in the same turn, and has picked it up once less.
 */
export const CAGE = { stops: [2, 4, 3, 1, 5, 4], squares: 18, then: ["aunt", "widow", "sitter", "boy", "widow"], want: 3.5 } as const;
/**
 * Whatever is picked up again is heavier: so much more the piano weighs at each end each time the lift has taken her end up, for as long as the fight lasts, on Hard and on Regular.
 * While a ride cost nothing her end went down to the last rung of every stop: one rung of 16 on Hard, and nobody lost who came with 12. A strength of his for each rung was walked
 * round by going slower, for strength comes back every turn. By count (12-24, Hard, 91 fights, one turn thought through): who never asks what a ride costs wins 21 of 100, who does 54.
 */
export const HEAVIER = { hard: 2, regular: 1 } as const;
/** After so many turns each time one more gets out of the cage: on Hard, and on Regular. By the other way of the lift it is every turn. With one every second turn, two trips of 8 and 18 squares both ways cost a thinking player half a rung in two turns, and a stranger said the end fell flat (12-24; ~ 1.6 and 2.7 rungs in four to five turns now). */
export const RISES = { hard: 1, regular: 2 } as const;
/**
 * The corner of floor 26: the stairs are too narrow to turn, and one end lies on the next flight, so many rungs higher than the other (`awry`). When both ends have been down at
 * the rung `mark`, in one turn or in several, it comes round a bit, and from the turn's end on it is the other end that lies higher. After `takes` bits, on Hard and on Regular, it is round. They want it `want` times what they would elsewhere on that floor.
 */
export const CORNER = { awry: 2, mark: 3, takes: { hard: 5, regular: 4 }, want: 1.1 } as const;
/** And that in words. */
export const everySo = (turns: number): string => (turns === 1 ? "Every turn" : `Every ${turns} turns`);
/** So many of them it lets out at most. */
export const MOST = 5;
