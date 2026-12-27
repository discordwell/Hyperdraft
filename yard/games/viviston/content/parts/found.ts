// Where the taken parts are found: what each wreck may carry, and the parts that have one place of their own. A foe's
// record takes its `parts` from CARRIES; the run asks `mayShow` before it shows a part anywhere but on a wreck.

import { MADE } from "./peoples.ts";
import type { SIGNALS } from "../../story/signals.ts";
import type { StopKind } from "../../rules/types.ts";

/** Parts that several kinds of wreck may carry, and that ports and signals may show too. */
export type Common = "readingLamp" | "dogLead" | "coatHooks" | "doorstop" | "frontDoor" | "bootScraper" | "letterbox" | "sorryGun" | "looseOne" | "kettleLid" | "coldHands" | "wrongWayUp" | "jackInTheBox" | "pileUp";
export type Uncommon = "bigLoudOne" | "longNose" | "niceGun" | "hatStand" | "goodBoots" | "bagOfBolts" | "tinOpener" | "teaUrn" | "oneWithButtons" | "dinnerGong" | "convoyLine" | "burningGlass" | "cargoVise" | "keelhaul";
export type Rare = "halfABridge" | "somebodysAnchor" | "stillTicking" | "captainsChair" | "bilgePump" | "inTow";
/** Parts that few carry, each with places of its own. */
export type Placed = "paperweight" | "politeCough" | "sundayBest" | "goodSilver" | "fishSlice" | "afterYou" | "wisdomTooth" | "churchOrgan" | "neverLetGo" | "lap";
/** Every part this file knows a place for. */
export type FoundId = Common | Uncommon | Rare | Placed;

/**
 * Parts that rest: no wreck, port, graveyard or signal offers them at present, because the test players left them lying (players/captain.ts).
 * A run that has one keeps it. Take one out of here, and it is on its ship below again, and everywhere else that shows parts.
 * (Asked for so, 2026-12-23.) Training Fibre is her own: Swing Gate came for it, and three others with a grip of 1 end as one large number, too (2026-12-24).
 */
export const RESTS: readonly (FoundId | "itchyPalm")[] = ["itchyPalm", "churchOrgan", "wrongWayUp", "halfABridge", "somebodysAnchor", "hatStand"];
export const rests = (id: string): boolean => (RESTS as readonly string[]).includes(id);

/**
 * What stands on each ship, by the kind of foe, those that rest last. The last fight pays nothing, so the three last ships are not here.
 * A wreck carries the parts of its own people (client/whose.ts): Melk iron holds on and crushes, Bitaxi ceramic does not stay, the Court's white
 * gives orders and takes back. Some Melk carry one stolen piece as well, the Catcher two. No part is on more than seven.
 */
const ROWS = {
  // Melk of the Approach.
  picket: ["bootScraper", "coldHands", "pileUp", "goodBoots"],
  grinder: ["frontDoor", "goodSilver", "dogLead"],
  bailiff: ["keelhaul", "coatHooks", "coldHands", "looseOne"],
  tagalong: ["niceGun", "bagOfBolts", "stillTicking", "bigLoudOne"],
  bumboat: ["bagOfBolts", "readingLamp", "longNose", "tinOpener"],
  wrecker: ["niceGun", "coatHooks", "cargoVise", "doorstop"],
  limpet: ["keelhaul", "coldHands", "jackInTheBox"],
  fireship: ["dogLead", "stillTicking", "burningGlass"],
  // Melk in Bitaxi pay.
  boom: ["keelhaul", "dogLead", "pileUp", "halfABridge", "somebodysAnchor"],
  loft: ["jackInTheBox", "dogLead", "bagOfBolts"],
  bouncer: ["bootScraper", "frontDoor", "readingLamp"],
  tick: ["niceGun", "coatHooks", "teaUrn"],
  pressBoat: ["keelhaul", "coldHands", "readingLamp"],
  // Bitaxi.
  greaser: ["sorryGun", "looseOne", "bigLoudOne", "hatStand"],
  kettle: ["longNose", "inTow", "bigLoudOne"],
  cutter: ["tinOpener", "looseOne", "sorryGun"],
  bosun: ["looseOne", "longNose", "sorryGun"],
  // The Court, and two kinds of Melk.
  monitor: ["burningGlass", "kettleLid", "oneWithButtons", "dinnerGong"],
  oyster: ["letterbox", "convoyLine", "captainsChair"],
  hospital: ["bilgePump", "doorstop", "letterbox"],
  blockship: ["doorstop", "convoyLine", "kettleLid"],
  duellist: ["sundayBest", "letterbox", "oneWithButtons"],
  relief: ["captainsChair", "doorstop", "oneWithButtons"],
  ram: ["bootScraper", "readingLamp", "pileUp", "goodBoots"],
  lighter: ["cargoVise", "keelhaul", "jackInTheBox", "tinOpener"],
  // Ships with a prisoner.
  seenAndNotHeard: ["niceGun", "frontDoor", "teaUrn", "letterbox"],
  ifEveryoneDidThat: ["goodBoots", "dogLead", "pileUp", "sorryGun"],
  handsToYourself: ["goodSilver", "coatHooks", "cargoVise", "keelhaul"],
  knowYourStation: ["politeCough", "coldHands", "goodBoots"],
  thankYouForWaiting: ["sundayBest", "oneWithButtons", "doorstop"],
  leastSaid: ["paperweight", "inTow", "tinOpener"],
  lightsOutAtNine: ["convoyLine", "kettleLid", "bilgePump", "dinnerGong"],
  wipeYourFeet: ["bilgePump", "letterbox", "convoyLine"],
  weDontDoThatHere: ["kettleLid", "captainsChair", "oneWithButtons"],
  sentence: ["doorstop", "captainsChair", "kettleLid"],
  // At the end of an act.
  usualChannels: ["niceGun", "frontDoor", "stillTicking", "captainsChair"],
  capstan: ["keelhaul", "coldHands", "cargoVise", "goodBoots"],
  muster: ["bootScraper", "bagOfBolts", "jackInTheBox", "oneWithButtons"],
  properDistance: ["longNose", "inTow", "bigLoudOne", "sorryGun", "churchOrgan"],
  orchard: ["cargoVise", "coatHooks", "teaUrn", "burningGlass"],
  glasshouse: ["bootScraper", "frontDoor", "pileUp"],
  // Those that come only when they are called, and the line to The Heron.
  clerk: ["bootScraper", "frontDoor", "jackInTheBox"],
  porter: ["looseOne", "tinOpener", "longNose"],
  cable: ["sorryGun", "inTow", "bigLoudOne"],
} as const satisfies Record<string, readonly FoundId[]>;
export type Carrier = keyof typeof ROWS;
/** What each wreck may carry: its row, without what rests. */
export const CARRIES = Object.fromEntries<readonly FoundId[]>(Object.entries<readonly FoundId[]>(ROWS).map(([foe, row]) => [foe, row.filter((id) => !rests(id))])) as Readonly<Record<Carrier, readonly FoundId[]>>;

type Signals = typeof SIGNALS;
type Named = { readonly [S in keyof Signals]?: { readonly [C in Signals[S]["choices"][number]["id"]]?: FoundId } };

/**
 * Signals that give one part by name: by the signal, then the choice. The Returning Blade always comes beside whatever else
 * that choice gives.
 */
export const GIVEN = {
  usher: { gun: "sorryGun" },
  asleep: { gun: "longNose" },
  ticking: { pull: "stillTicking" },
  tableLaid: { chair: "captainsChair" },
  dinner: { silver: "tinOpener" },
  blanketBack: { coat: "niceGun" },
  /** We give him something to say he has seized, and that is what this hand does. */
  usherAgain: { seize: "afterYou" },
  supperPaid: { under: "sundayBest" },
  /** It lay on the envelopes. */
  wages: { all: "paperweight" },
} as const satisfies Named;

/**
 * The only places of the parts that have one. `wreck`: that ship's. `port`: a trader may sell it. `signal`: "shown", any
 * signal that shows parts of its family and rarity may show it, and so may a Wisdom Tooth that comes out; "given", only
 * where GIVEN names it. `graveyard`: from this act on it lies among the taken parts there.
 */
export type Place = { readonly wreck?: Carrier; readonly port?: true; readonly signal?: "shown" | "given"; readonly graveyard?: number };
export const PLACED = {
  paperweight: { wreck: "leastSaid", signal: "given" },
  politeCough: { wreck: "knowYourStation" },
  sundayBest: { wreck: "thankYouForWaiting", signal: "given" },
  goodSilver: { wreck: "handsToYourself" },
  fishSlice: { port: true },
  afterYou: { signal: "given" },
  wisdomTooth: { port: true, signal: "shown" },
  churchOrgan: { wreck: "knowYourStation" },
  neverLetGo: { signal: "shown", graveyard: 2 },
  lap: { signal: "shown", graveyard: 2 },
} as const satisfies Record<Placed, Place>;

/**
 * Whether a stop that shows parts of its own accord (a port, quiet water, a graveyard, a signal's `parts`) may show this
 * one. Its family and rarity are asked elsewhere: this only keeps the parts with a place of their own to it, and back those that rest.
 */
export function mayShow(id: string, at: Extract<StopKind, "port" | "quiet" | "graveyard" | "signal">): boolean {
  if (rests(id)) return false;
  const place: Place | undefined = (PLACED as Record<string, Place>)[id];
  if (!place) return true;
  return at === "port" ? !!place.port : at === "signal" && place.signal === "shown";
}
/**
 * The Court's weapons come off its ships, and those are in the last act: who wanted to build on them had her first hands and what she grew until then (counted, asked for so by the lead,
 * 2026-12-26). So each dock and each wreck field of acts 1 and 2 has one of them: with act 2 alone who had only the Court's reached the city with 3.4 of them, and with iron only with 10.
 */
export const sure = (at: "port" | "graveyard", act: number): string[] => (act <= 2 ? MADE.court.filter((id) => mayShow(id, at) && !rests(id as FoundId)) : []);
/** Grown parts that a graveyard of this act may show beside the taken ones that `mayShow` allows it. */
export const lies = (act: number): string[] => Object.entries<Place>(PLACED).filter(([, at]) => at.graveyard !== undefined && act >= at.graveyard).map(([id]) => id);
