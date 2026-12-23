// Every sound by its name.

import { AROUND } from "./around.ts";
import { BLOWS } from "./blows.ts";
import { COURT } from "./court.ts";
import { FLOOR } from "./floor.ts";
import { LODGERS } from "./lodgers.ts";
import type { Made } from "./matter.ts";
import { sounds } from "./matter.ts";
import { ROAD } from "./road.ts";
import { SHELL } from "./shell.ts";
import { THINGS } from "./things.ts";
import { VOICES } from "./voices.ts";

// They are drawn in this order from the first press on, one after another, so what is wanted first stands first: her cards, her shell, her blows, the wood.
const made = { ...THINGS, ...SHELL, ...BLOWS, ...AROUND, ...ROAD, ...VOICES, ...FLOOR, ...LODGERS, ...COURT };
export type SoundName = keyof typeof made;
export const MADE: Readonly<Record<SoundName, Made>> = made;
export const SOUNDS = sounds<SoundName>(made);
