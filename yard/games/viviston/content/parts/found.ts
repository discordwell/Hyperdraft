// Where the taken parts are found: what each wreck may carry, and the parts that have one place of their own. A foe's
// record takes its `parts` from CARRIES; the run asks `mayShow` before it shows a part anywhere but on a wreck.

import type { SIGNALS } from "../../story/signals.ts";
import type { StopKind } from "../../rules/types.ts";

/** Parts that several kinds of wreck may carry, and that ports and signals may show too. */
export type Common = "readingLamp" | "dogLead" | "coatHooks" | "doorstop" | "frontDoor" | "bootScraper" | "letterbox" | "sorryGun" | "looseOne" | "kettleLid" | "coldHands" | "wrongWayUp" | "jackInTheBox" | "pileUp";
export type Uncommon = "bigLoudOne" | "longNose" | "niceGun" | "hatStand" | "goodBoots" | "bagOfBolts" | "tinOpener" | "teaUrn" | "oneWithButtons" | "dinnerGong" | "convoyLine" | "burningGlass" | "cargoVise" | "keelhaul";
export type Rare = "halfABridge" | "somebodysAnchor" | "stillTicking" | "captainsChair" | "bilgePump" | "inTow";
/** Parts with one place of their own. */
export type Placed = "paperweight" | "politeCough" | "sundayBest" | "goodSilver" | "fishSlice" | "afterYou" | "wisdomTooth" | "churchOrgan" | "neverLetGo" | "lap";
/** Every part this file knows a place for. */
export type FoundId = Common | Uncommon | Rare | Placed;

/**
 * Parts that rest: no wreck, port, graveyard or signal offers them at present, because the test players left them lying (players/captain.ts).
 * A run that has one keeps it. Take one out of here, and it is on its ship below again, and everywhere else that shows parts.
 * (Asked for so, 2026-12-23.) Training Fibre is her own: False Rib came for it, and three others with a grip of 1 end as one large number, too (2026-12-24).
 */
export const RESTS: readonly (FoundId | "itchyPalm")[] = ["itchyPalm", "churchOrgan", "wrongWayUp", "halfABridge", "somebodysAnchor", "dinnerGong", "hatStand"];
export const rests = (id: string): boolean => (RESTS as readonly string[]).includes(id);

/**
 * What stands on each ship, by the kind of foe, those that rest last. The last fight pays nothing, so the dreadnought is not here.
 * The first three of a row differ: one hits, one holds or shields, one does something odd. Ships that come in one fight have different
 * rows. The Ship Hook stays off ships that nearly every run meets, and no part is on more than seven. (Asked for so, 2026-12-23.)
 */
const ROWS = {
  // The Lanes.
  picket: ["sorryGun", "pileUp", "coldHands", "bootScraper", "goodBoots"],
  greaser: ["bigLoudOne", "frontDoor", "goodBoots"],
  bailiff: ["looseOne", "coatHooks", "coldHands", "keelhaul"],
  tagalong: ["bigLoudOne", "doorstop", "inTow", "hatStand", "wrongWayUp"],
  bumboat: ["longNose", "bagOfBolts", "convoyLine", "hatStand"],
  wrecker: ["tinOpener", "coatHooks", "niceGun", "cargoVise"],
  limpet: ["looseOne", "coldHands", "jackInTheBox"],
  fireship: ["burningGlass", "doorstop", "teaUrn", "stillTicking"],
  // The Ring.
  boom: ["longNose", "dogLead", "inTow", "convoyLine", "hatStand", "halfABridge", "somebodysAnchor"],
  bosun: ["sorryGun", "coatHooks", "captainsChair"],
  cutter: ["tinOpener", "doorstop", "readingLamp"],
  kettle: ["bigLoudOne", "kettleLid", "teaUrn"],
  loft: ["bigLoudOne", "letterbox", "convoyLine", "hatStand"],
  bouncer: ["sorryGun", "frontDoor", "oneWithButtons"],
  tick: ["stillTicking", "coatHooks", "bilgePump"],
  pressBoat: ["looseOne", "pileUp", "readingLamp", "coldHands", "keelhaul"],
  // The Roads.
  monitor: ["burningGlass", "kettleLid", "oneWithButtons", "longNose"],
  oyster: ["tinOpener", "letterbox", "captainsChair"],
  relief: ["niceGun", "doorstop", "captainsChair"],
  hospital: ["bigLoudOne", "dogLead", "bilgePump", "readingLamp"],
  blockship: ["bootScraper", "doorstop", "oneWithButtons"],
  ram: ["bootScraper", "pileUp", "goodBoots", "doorstop"],
  duellist: ["longNose", "coldHands", "goodBoots"],
  lighter: ["tinOpener", "coatHooks", "jackInTheBox", "cargoVise", "keelhaul"],
  // Ships with a name.
  seenAndNotHeard: ["tinOpener", "letterbox", "teaUrn"],
  ifEveryoneDidThat: ["looseOne", "sundayBest", "oneWithButtons"],
  handsToYourself: ["goodSilver", "coatHooks", "cargoVise", "keelhaul", "hatStand"],
  knowYourStation: ["looseOne", "kettleLid", "oneWithButtons", "churchOrgan"],
  thankYouForWaiting: ["sorryGun", "frontDoor", "oneWithButtons"],
  leastSaid: ["politeCough", "kettleLid", "goodBoots"],
  lightsOutAtNine: ["sorryGun", "coldHands", "teaUrn", "dinnerGong"],
  wipeYourFeet: ["bootScraper", "frontDoor", "bilgePump"],
  weDontDoThatHere: ["sorryGun", "kettleLid", "captainsChair"],
  sentence: ["doorstop", "captainsChair", "kettleLid"],
  usualChannels: ["niceGun", "frontDoor", "captainsChair"],
  capstan: ["tinOpener", "frontDoor", "goodBoots", "keelhaul"],
  muster: ["looseOne", "bagOfBolts", "captainsChair"],
  properDistance: ["longNose", "dogLead", "bilgePump", "inTow"],
  orchard: ["tinOpener", "dogLead", "teaUrn"],
  glasshouse: ["burningGlass", "letterbox", "niceGun", "bootScraper"],
  // Those that come only when they are called, and the line to The Winter Garden.
  clerk: ["longNose", "letterbox", "jackInTheBox"],
  porter: ["niceGun", "frontDoor", "pileUp", "hatStand"],
  cable: ["looseOne", "doorstop", "teaUrn"],
} as const satisfies Record<string, readonly FoundId[]>;
export type Carrier = keyof typeof ROWS;
/** What each wreck may carry: its row, without what rests. */
export const CARRIES = Object.fromEntries<readonly FoundId[]>(Object.entries<readonly FoundId[]>(ROWS).map(([foe, row]) => [foe, row.filter((id) => !rests(id))])) as Readonly<Record<Carrier, readonly FoundId[]>>;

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
 * one. Its family and rarity are asked elsewhere: this only keeps the parts with a place of their own to it, and back those that rest.
 */
export function mayShow(id: string, at: Extract<StopKind, "port" | "quiet" | "graveyard" | "signal">): boolean {
  if (rests(id)) return false;
  const place: Place | undefined = (PLACED as Record<string, Place>)[id];
  if (!place) return true;
  return at === "port" ? !!place.port : at === "signal" && place.signal === "shown";
}
/** Grown parts that a graveyard of this act may show beside the taken ones that `mayShow` allows it. */
export const lies = (act: number): string[] => Object.entries<Place>(PLACED).filter(([, at]) => at.graveyard !== undefined && act >= at.graveyard).map(([id]) => id);
