// What the noise of a fight looks like, for whoever plays without sound: every fight is about one (audio/where.ts), it comes from
// whoever sits at the top, and it is there until the fight is won.

import { FIGHTS } from "../audio/where.ts";
import type { NoiseName } from "../audio/noises/index.ts";

const LOUD: Readonly<Partial<Record<NoiseName, string>>> = {
  mower: "BRRRRRRR", rideon: "BRROOOOM", blower: "VVVVVVVV", massage: "DRRRDRRRR", typing: "TAKATAKATAK", blender: "WRRRRRR", speakercall: "HELLO? HELLO?", runclub: "HUP HUP HUP", golf: "TOCK. TOCK.", icebath: "AAAAAH!", robotvac: "WHIRRRR",
  peptalk: "LET'S GOOOO", icemachine: "CLUNK CLUNK", treadmill: "THUP THUP", carwash: "FWSHHHH", pickleball: "POCK. POCK.", megaphone: "STROKE! STROKE!", violin: "SKREEEE", espresso: "PSSSSHT", sleepapp: "BREATHE IN", phones: "BZZT BZZT",
  calmvoice: "DAY 2,190", holdmusic: "PLEASE HOLD", lighthouse: "TAKATAKATAK", alarms: "BEEP BEEP BEEP", skiboots: "CLOMP CLOMP",
};
export const noiseOf = (group: string): string | null => ((name) => (name === undefined ? null : (LOUD[name] ?? null)))(FIGHTS[group]);
