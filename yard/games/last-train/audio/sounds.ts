// All of the game's own sounds but the player's own hand (hand.ts), in the order the page draws them.

import { BLOCK_SOUNDS, BLOWS, STRIKES } from "./blows.ts";
import { GIVES } from "./gives.ts";
import { MARKS } from "./marks.ts";
import { PATCHES } from "./patches.ts";
import { FALLS, GOES, LANDS_ON, THROWN, TRAIN, VOICES } from "./voices.ts";

export const SOUNDS = { ...PATCHES, ...BLOWS, ...STRIKES, ...BLOCK_SOUNDS, ...GIVES, ...MARKS, ...VOICES, ...FALLS, ...THROWN, ...LANDS_ON, ...GOES, ...TRAIN };
/** Every sound the game has of its own on the bus of the fight. */
export type TrainSound = keyof typeof SOUNDS;
