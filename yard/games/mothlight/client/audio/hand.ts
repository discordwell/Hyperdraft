// The page's sounds in the game's own hand: what gives under a finger before there is a press, and what lands somewhere
// when it gets there and not when it was asked for. Nothing before the shell has its sound ready.

import type { BedHand, SoundAsk } from "../../../../packages/shell/src/game.ts";
import type { SoundName } from "./table.ts";

let hand: BedHand | null = null;
export const takeHand = (given: BedHand): void => void (hand = given);

export const play = (sound: SoundName, how: Omit<SoundAsk, "sound"> = {}): void => hand?.play({ sound, ...how });
