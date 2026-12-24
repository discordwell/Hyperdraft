// Every sound and every loop, by name.

import type { AudioBed, AudioSound } from "../../../../packages/shell/src/game.ts";
import { BITES } from "./bites.ts";
import { BLOWS } from "./blows.ts";
import { COMING } from "./comes.ts";
import { DEEDS } from "./deeds.ts";
import { LIGHT } from "./light.ts";
import { MUSIC } from "./music.ts";
import { SONGS } from "./places.ts";
import { SEA } from "./sea.ts";
import { THINGS } from "./things.ts";
import { CHORDS, TUNES } from "./tune.ts";
import { VOICES } from "./voices.ts";
import { FAILING } from "./wings.ts";

const all = { ...THINGS, ...LIGHT, ...BLOWS, ...BITES, ...CHORDS, ...VOICES, ...COMING, ...DEEDS };
export type SoundName = keyof typeof all;
export const SOUNDS: Readonly<Record<SoundName, AudioSound>> = all;

const loops = { ...SEA, ...SONGS, ...TUNES, ...MUSIC, wings: FAILING };
export type BedName = keyof typeof loops;
export const BEDS: Readonly<Record<string, Extract<AudioBed, { readonly seconds: number }>>> = loops;
