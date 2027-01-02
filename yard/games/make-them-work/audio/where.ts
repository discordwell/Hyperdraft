// Which noise lies under which fight, which one wakes him, which morning answers it, and which song is his in an act. The keys are the
// fights' own (fight/people.ts GROUPS) and the cities' (content/cities.ts CITIES).

import type { Morning } from "./morning.ts";
import type { NoiseName } from "./noises/index.ts";

export const FIGHTS: Readonly<Record<string, NoiseName>> = {
  // Saturday. It is his noise from first to last: the boss of the act is the man with the mower.
  lawn: "mower", recoveryroom: "massage", smoothie: "blender", slides: "typing", kitchen: "blender", study: "speakercall", errands: "runclub", golfhouse: "golf", homeoffice: "speakercall", sauna: "icebath", phones: "phones", boxes: "robotvac", lunch: "mower",
  lawoffice: "typing", nightdesk: "alarms", nightward: "phones", mill: "robotvac", slopehouse: "runclub", garage: "blower", farewell: "peptalk", lab: "espresso", cartbarn: "golf", liftlot: "skiboots", porch: "speakercall", longtable: "peptalk", thesis: "icemachine", penthouse: "speakercall", triplex: "treadmill", retreat: "typing", thirteenth: "carwash", villa: "pickleball",
  studio: "icebath", glassfloor: "peptalk", corridor: "speakercall", boathouse: "megaphone", places: "violin", members: "espresso", questions: "typing", market: "phones", embassy: "espresso", coworking: "speakercall", briefing: "holdmusic", heights: "blender", breakfast: "espresso", screens: "phones", standing: "treadmill", gym: "treadmill", helpline: "holdmusic", plunge: "icebath", winewall: "espresso", sleeplab: "sleepapp", offchart: "phones", longlist: "typing", onebridge: "speakercall", cubes: "icemachine", roundhouse: "typing", greenhouse: "massage", bigtree: "blower",
  foodtruck: "blender", lecture: "peptalk", redphone: "phones", stairs: "runclub",
  scaffold: "blender", waitinglist: "violin", overnight: "phones", interview: "violin", roofgarden: "blower", fatherslawn: "rideon", finishline: "runclub", wineladder: "espresso",
  openhouse: "phones", copyshop: "robotvac", rollcall: "megaphone", powerplant: "icemachine", theletter: "typing", twelvedays: "peptalk", everyroom: "speakercall", nightlight: "lighthouse", lobby: "icemachine", launchpad: "holdmusic", weatherroom: "blower", graveyard: "violin", twodoors: "typing", finishedgame: "espresso", keepposted: "holdmusic", hundredzeros: "robotvac",
  quiet: "robotvac", tower: "blender", gala: "runclub", summit: "blower", waiting: "violin", pool: "pickleball", garden: "blower", rooflawn: "rideon", plsfix: "phones", smalltable: "violin", calmvoice: "calmvoice", posted: "holdmusic", lighthouse: "lighthouse",
};

/** What he wakes to as an act begins. */
export const WAKES: Readonly<Record<string, NoiseName>> = { saltlake: "skiboots", raleigh: "icemachine", pittsburgh: "alarms", austin: "icebath", boston: "megaphone", washington: "speakercall", newyork: "rideon", sanfrancisco: "calmvoice", grandtotal: "blower", openrange: "runclub", careful: "robotvac" };
export const wakes = (city: string): NoiseName => WAKES[city] ?? "mower";

/** The bird a place is known by comes first. Nobody explains any of it. */
export const MORNINGS: Readonly<Record<string, Morning>> = {
  dayton: { birds: ["robin", "cardinal", "sparrow", "dove"], far: [["plane", 70]], city: 0 }, madison: { birds: ["robin", "chickadee", "cardinal", "sparrow"], far: [["bell", 80]], city: 0 },
  muncie: { birds: ["robin", "cardinal", "dove", "sparrow"], far: [["train", 85]], city: 0 }, akron: { birds: ["robin", "chickadee", "cardinal", "dove"], far: [["train", 95]], city: 0.05 },
  duluth: { birds: ["whitethroat", "gull", "chickadee", "robin"], far: [["ship", 75]], city: 0 }, syracuse: { birds: ["chickadee", "robin", "cardinal", "sparrow"], far: [["bell", 95]], city: 0.05 },
  binghamton: { birds: ["chickadee", "robin", "dove", "sparrow"], far: [["carousel", 60]], city: 0 }, yakima: { birds: ["meadowlark", "robin", "dove", "sparrow"], far: [["sprinkler", 32]], city: 0 },
  lincoln: { birds: ["meadowlark", "robin", "dove", "cardinal"], far: [["train", 80]], city: 0 }, mobile: { birds: ["wren", "cardinal", "gull", "dove"], far: [["ship", 110]], city: 0 },
  pueblo: { birds: ["meadowlark", "dove", "sparrow", "robin"], far: [["sprinkler", 40], ["train", 120]], city: 0 }, altoona: { birds: ["robin", "chickadee", "cardinal", "dove"], far: [["train", 60]], city: 0 },
  saltlake: { birds: ["gull", "robin", "meadowlark", "sparrow"], far: [["tram", 50]], city: 0.3 }, raleigh: { birds: ["wren", "cardinal", "robin", "dove"], far: [["bell", 75], ["radio", 70]], city: 0.2 }, pittsburgh: { birds: ["robin", "sparrow", "cardinal", "pigeon"], far: [["train", 80], ["tram", 65]], city: 0.35 },
  austin: { birds: ["grackle", "wren", "dove", "cardinal"], far: [["radio", 48], ["truck", 90]], city: 0.4 }, boston: { birds: ["chickadee", "gull", "sparrow", "robin"], far: [["subway", 60], ["bell", 85]], city: 0.5 }, washington: { birds: ["thrush", "cardinal", "robin", "sparrow"], far: [["siren", 60], ["truck", 90]], city: 0.45 },
  grandtotal: { birds: ["grackle", "pigeon", "sparrow", "dove"], far: [["tram", 60], ["truck", 85]], city: 0.5 }, openrange: { birds: ["meadowlark", "dove", "sparrow", "robin"], far: [["sprinkler", 45], ["train", 110]], city: 0.1 }, careful: { birds: ["thrush", "chickadee", "whitethroat", "robin"], far: [["bell", 90]], city: 0.1 },
  newyork: { birds: ["pigeon", "sparrow", "robin", "sparrow"], far: [["truck", 55], ["subway", 50], ["radio", 80], ["siren", 95]], city: 0.8 }, sanfrancisco: { birds: ["whitethroat", "gull", "sparrow", "pigeon"], far: [["foghorn", 42], ["cablecar", 60], ["tram", 90]], city: 0.6 },
};
export const morningOf = (city: string): Morning => MORNINGS[city] ?? MORNINGS["dayton"]!;

/** The song of each act, and of whoever waits at the end of any of them: the names of their files (songs/, made by songs.ts). */
export const ACTS = ["a-small-town", "the-city", "the-big-city", "the-campus"] as const, BOSS = "the-boss";
export type Song = (typeof ACTS)[number] | typeof BOSS;
export const songOf = (act: number): Song => ACTS[Math.max(1, Math.min(act, ACTS.length)) - 1]!;
/** These noises are a tune themselves, and no song is heard beside them. */
export const TUNES: ReadonlySet<NoiseName> = new Set<NoiseName>(["violin", "holdmusic"]);
