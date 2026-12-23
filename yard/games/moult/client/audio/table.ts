// Every sound by its name.

import { BLOWS } from "./blows.ts";
import { COURT } from "./court.ts";
import { FLOOR } from "./floor.ts";
import { LODGERS } from "./lodgers.ts";
import type { Made } from "./matter.ts";
import { sounds } from "./matter.ts";
import { SHELL } from "./shell.ts";
import { THINGS } from "./things.ts";
import { VOICES } from "./voices.ts";

const made = { ...SHELL, ...BLOWS, ...VOICES, ...LODGERS, ...COURT, ...FLOOR, ...THINGS };
export type SoundName = keyof typeof made;
export const MADE: Readonly<Record<SoundName, Made>> = made;
export const SOUNDS = sounds<SoundName>(made);
