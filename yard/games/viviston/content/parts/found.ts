// Where the taken parts are found: what each wreck may carry, and the parts that have one place of their own. A foe's
// record takes its `parts` from CARRIES; the run asks `mayShow` before it shows a part anywhere but on a wreck.

import type { SIGNALS } from "../../story/signals.ts";
import type { StopKind } from "../../rules/types.ts";

/** Parts that several kinds of wreck may carry, and that ports and signals may show too. */
export type Common = "readingLamp" | "dogLead" | "coatHooks" | "doorstop" | "frontDoor" | "bootScraper" | "letterbox" | "sorryGun" | "looseOne" | "kettleLid" | "coldHands" | "wrongWayUp" | "jackInTheBox";
export type Uncommon = "bigLoudOne" | "longNose" | "niceGun" | "hatStand" | "goodBoots" | "bagOfBolts" | "tinOpener" | "teaUrn" | "oneWithButtons" | "dinnerGong";
export type Rare = "halfABridge" | "somebodysAnchor" | "stillTicking" | "captainsChair" | "bilgePump";
/** Parts with one place of their own. */
export type Placed = "paperweight" | "politeCough" | "sundayBest" | "goodSilver" | "fishSlice" | "afterYou" | "wisdomTooth" | "churchOrgan" | "neverLetGo" | "lap";
/** Every part this file knows a place for. */
export type FoundId = Common | Uncommon | Rare | Placed;

/** What each wreck may carry, by the kind of foe. The last fight pays nothing, so the dreadnought is not here. */
export const CARRIES = {
  // The Lanes.
  picket: ["sorryGun", "readingLamp", "letterbox", "longNose"],
  greaser: ["bootScraper", "wrongWayUp", "goodBoots"],
  bailiff: ["coldHands", "coatHooks", "dogLead"],
  tagalong: ["wrongWayUp", "doorstop", "bigLoudOne"],
  bumboat: ["jackInTheBox", "hatStand", "teaUrn"],
  wrecker: ["looseOne", "tinOpener", "halfABridge"],
  limpet: ["kettleLid", "frontDoor", "coatHooks"],
  fireship: ["teaUrn", "bagOfBolts", "stillTicking"],
  // The Ring.
  boom: ["dogLead", "halfABridge", "somebodysAnchor"],
  bosun: ["sorryGun", "dinnerGong", "captainsChair"],
  cutter: ["bootScraper", "letterbox", "tinOpener"],
  kettle: ["kettleLid", "teaUrn", "bigLoudOne"],
  loft: ["letterbox", "jackInTheBox", "bagOfBolts"],
  bouncer: ["frontDoor", "bootScraper", "dinnerGong"],
  tick: ["coatHooks", "bilgePump", "stillTicking"],
  pressBoat: ["coldHands", "goodBoots", "halfABridge"],
  // The Roads.
  monitor: ["longNose", "bigLoudOne", "niceGun"],
  oyster: ["frontDoor", "letterbox", "kettleLid"],
  relief: ["oneWithButtons", "niceGun", "captainsChair"],
  hospital: ["readingLamp", "hatStand", "bilgePump"],
  blockship: ["doorstop", "halfABridge", "somebodysAnchor"],
  ram: ["bootScraper", "doorstop", "goodBoots"],
  duellist: ["coldHands", "longNose", "niceGun"],
  lighter: ["jackInTheBox", "coatHooks", "hatStand"],
  // Ships with a name.
  seenAndNotHeard: ["readingLamp", "kettleLid", "longNose"],
  ifEveryoneDidThat: ["sundayBest", "looseOne", "oneWithButtons"],
  handsToYourself: ["goodSilver", "coatHooks", "hatStand"],
  knowYourStation: ["churchOrgan", "looseOne", "bigLoudOne"],
  thankYouForWaiting: ["sorryGun", "letterbox", "oneWithButtons"],
  leastSaid: ["politeCough", "letterbox", "tinOpener"],
  lightsOutAtNine: ["readingLamp", "coldHands", "dinnerGong"],
  wipeYourFeet: ["bootScraper", "stillTicking", "somebodysAnchor"],
  weDontDoThatHere: ["frontDoor", "kettleLid", "captainsChair"],
  usualChannels: ["frontDoor", "letterbox", "captainsChair"],
  properDistance: ["dogLead", "longNose", "niceGun"],
} as const satisfies Record<string, readonly FoundId[]>;
export type Carrier = keyof typeof CARRIES;

type Signals = typeof SIGNALS;
type Named = { readonly [S in keyof Signals]?: { readonly [C in Signals[S]["choices"][number]["id"]]?: FoundId } };

/**
 * Signals that give one part by name: by the signal, then the choice. The Paperweight always comes beside whatever else
 * that choice gives.
 */
export const GIVEN = {
  usher: { gun: "sorryGun" },
  asleep: { gun: "longNose" },
  ticking: { pull: "stillTicking" },
  tableLaid: { chair: "captainsChair" },
  dinner: { silver: "goodSilver" },
  blanketBack: { coat: "niceGun" },
  /** We give him something to say he has seized, and that is what this hand does. */
  usherAgain: { seize: "afterYou" },
  /** It lay on the note. */
  supperPaid: { under: "paperweight" },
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
  paperweight: { signal: "given" },
  politeCough: { wreck: "leastSaid" },
  sundayBest: { wreck: "ifEveryoneDidThat" },
  goodSilver: { wreck: "handsToYourself", signal: "given" },
  fishSlice: { port: true },
  afterYou: { signal: "given" },
  wisdomTooth: { port: true, signal: "shown" },
  churchOrgan: { wreck: "knowYourStation" },
  neverLetGo: { signal: "shown", graveyard: 2 },
  lap: { signal: "shown", graveyard: 2 },
} as const satisfies Record<Placed, Place>;

/**
 * Whether a stop that shows parts of its own accord (a port, quiet water, a graveyard, a signal's `parts`) may show this
 * one. Its family and rarity are asked elsewhere: this only keeps the parts with a place of their own to it.
 */
export function mayShow(id: string, at: Extract<StopKind, "port" | "quiet" | "graveyard" | "signal">): boolean {
  const place: Place | undefined = (PLACED as Record<string, Place>)[id];
  if (!place) return true;
  return at === "port" ? !!place.port : at === "signal" && place.signal === "shown";
}
/** Grown parts that a graveyard of this act may show beside the taken ones that `mayShow` allows it. */
export const lies = (act: number): string[] => Object.entries<Place>(PLACED).filter(([, at]) => at.graveyard !== undefined && act >= at.graveyard).map(([id]) => id);
