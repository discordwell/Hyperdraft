// What the noise of a fight looks like, for whoever plays without sound: every fight is about one (audio/where.ts), it comes from
// whoever sits at the top, and it is there until the fight is won.

import { FIGHTS } from "../audio/where.ts";
import type { NoiseName } from "../audio/noises/index.ts";

const LOUD: Readonly<Partial<Record<NoiseName, string>>> = {
  mower: "BRRRRRRR", rideon: "BRROOOOM", blower: "VVVVVVVV", massage: "DRRRDRRRR", typing: "TAKATAKATAK", blender: "WRRRRRR", speakercall: "HELLO? HELLO?", runclub: "HUP HUP HUP", golf: "TOCK. TOCK.", icebath: "AAAAAH!", robotvac: "WHIRRRR",
  peptalk: "LET'S GOOOO", icemachine: "CLUNK CLUNK", treadmill: "THUP THUP", carwash: "FWSHHHH", pickleball: "POCK. POCK.", megaphone: "STROKE! STROKE!", violin: "SKREEEE", espresso: "PSSSSHT", sleepapp: "BREATHE IN", phones: "BZZT BZZT",
  calmvoice: "DAY 2,190", holdmusic: "PLEASE HOLD", lighthouse: "TAKATAKATAK", alarms: "BEEP BEEP BEEP", skiboots: "CLOMP CLOMP",
};
/** What it is, where the noise alone does not say so: "an engine of the yacht? a money printer?" It was a blender, and he read so after the win (a player by hand, 2026-12-30). */
const WHAT: Readonly<Partial<Record<NoiseName, string>>> = {
  mower: "a mower", rideon: "a ride-on mower", blower: "a leaf blower", massage: "a massage gun", typing: "typing", blender: "a blender", runclub: "a run club", golf: "golf balls", icebath: "an ice bath", robotvac: "a robot vacuum",
  icemachine: "an ice machine", treadmill: "a treadmill", carwash: "a car wash", pickleball: "pickleball", violin: "a violin", espresso: "a coffee machine", phones: "phones", lighthouse: "typing", alarms: "six alarms", skiboots: "ski boots",
};
export const whatOf = (group: string): string | null => ((name) => (name === undefined ? null : (WHAT[name] ?? null)))(FIGHTS[group]);
/** That it has stopped, as one hears it: every won fight said "It is quiet." and nothing else (three players by hand, 2026-12-28). */
const STOPPED: Readonly<Partial<Record<NoiseName, string>>> = {
  mower: "The mower is off.", rideon: "The mower is off.", blower: "The leaf blower has stopped.", massage: "The massage gun has stopped.", typing: "Nobody is typing.", blender: "The blender has stopped.",
  speakercall: "Everybody has hung up.", runclub: "Nobody is running.", golf: "The last ball is in the pond.", icebath: "The ice has melted.", robotvac: "The robot is back in its corner.", peptalk: "Nobody has anything to add.",
  icemachine: "The ice machine has given up.", treadmill: "The treadmill stands still.", carwash: "The brushes stand still.", pickleball: "The ball has rolled away.", megaphone: "Somebody has sat down on the megaphone.", violin: "The violin is back in its case.",
  espresso: "The coffee machine is off.", sleepapp: "You can breathe however you like.", phones: "All the phones are off.", calmvoice: "The voice has said good night.", holdmusic: "Nobody is on hold.", lighthouse: "The light is off.",
  alarms: "All six alarms are off.", skiboots: "Everybody has taken their boots off.",
};
export const stoppedOf = (group: string): string => STOPPED[FIGHTS[group]!] ?? "It is quiet.";
export const noiseOf = (group: string): string | null => ((name) => (name === undefined ? null : (LOUD[name] ?? null)))(FIGHTS[group]);
