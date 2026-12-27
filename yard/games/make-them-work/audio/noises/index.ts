import type { Noise } from "../kinds.ts";
import { blender } from "./blender.ts";
import { blower } from "./blower.ts";
import { runclub, treadmill } from "./feet.ts";
import { lighthouse, typing } from "./keys.ts";
import { carwash, espresso, massage, robotvac } from "./machines.ts";
import { mower } from "./mower.ts";
import { golf, rideon, skiboots } from "./outside.ts";
import { pickleball } from "./pickleball.ts";
import { calmvoice, icebath, icemachine, megaphone, peptalk, speakercall } from "./talk.ts";
import { alarms, holdmusic, phones, sleepapp, violin } from "./tunes.ts";

/** Every noise there is, in the order one meets them. */
export const NOISES = {
  mower, runclub, blender, icebath, golf, massage, skiboots, icemachine, alarms, blower, typing, peptalk, carwash, pickleball,
  speakercall, megaphone, treadmill, espresso, violin, sleepapp, rideon, calmvoice, phones, holdmusic, robotvac, lighthouse,
} as const satisfies Readonly<Record<string, Noise>>;
export type NoiseName = keyof typeof NOISES;
