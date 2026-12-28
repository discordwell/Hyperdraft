// Where the taken parts are found: which are a ship's own, what else its wreck may show, and the parts that have one place of their own. A foe's
// record takes its `parts` from CARRIES; the run asks `beside` for the rest of a wreck, and `mayShow` before it shows a part anywhere else.

import { peopleOf } from "../whose.ts";
import { CITYS, MADE } from "./peoples.ts";
import type { SIGNALS } from "../../story/signals.ts";
import type { StopKind } from "../../rules/types.ts";

/** Parts that several kinds of wreck may carry, and that ports and signals may show too. */
export type Common = "readingLamp" | "dogLead" | "coatHooks" | "doorstop" | "frontDoor" | "bootScraper" | "letterbox" | "sorryGun" | "looseOne" | "kettleLid" | "coldHands" | "wrongWayUp" | "jackInTheBox" | "pileUp";
export type Uncommon = "bigLoudOne" | "longNose" | "niceGun" | "hatStand" | "goodBoots" | "bagOfBolts" | "tinOpener" | "teaUrn" | "oneWithButtons" | "dinnerGong" | "convoyLine" | "burningGlass" | "cargoVise" | "keelhaul" | "tugOfWar" | "trapeze";
export type Rare = "halfABridge" | "somebodysAnchor" | "stillTicking" | "captainsChair" | "bilgePump" | "inTow";
/** Parts that few carry, each with places of its own. */
export type Placed = "paperweight" | "politeCough" | "sundayBest" | "goodSilver" | "fishSlice" | "afterYou" | "wisdomTooth" | "churchOrgan" | "neverLetGo" | "lap";
/** Every part this file knows a place for. */
export type FoundId = Common | Uncommon | Rare | Placed;

/**
 * Parts that rest: no wreck, port, graveyard or signal offers them at present, because the test players left them lying (players/captain.ts).
 * A run that has one keeps it. Take one out of here, and it is on its ship below again, and everywhere else that shows parts.
 * Perch and Chain Flail rested too, until 2026-12-27: they are two of the few parts for hands that hold hands, and who wanted such a deck could find neither.
 * (Asked for so, 2026-12-23.) Training Fibre is her own: Swing Gate came for it, and three others with a grip of 1 end as one large number, too (2026-12-24).
 */
export const RESTS: readonly (FoundId | "itchyPalm")[] = ["itchyPalm", "churchOrgan", "wrongWayUp", "halfABridge"];
export const rests = (id: string): boolean => (RESTS as readonly string[]).includes(id);

/**
 * A ship's own parts, by the kind of foe, those that rest last: what one sees on it, and what it does to her. Each wreck shows one of these first; a rare one seldom, but at a prison ship and at the way out (`ownOdds` in rules/stock.ts); what else it shows is
 * anybody's guess (`beside`). So who has met a ship knows what may be cut out of it, and the chart says nothing of it any more. (Asked for so by the owner, 2026-12-28: "I'd like the loot that ships drop to be a bit
 * more random. Maybe it's a part from a list and then parts from sort of a random list." "It just becomes something you have to learn, like Spire.") A few Melk carry a stolen piece here, too.
 * The more often one meets a ship, the longer its list: the Raider stands in three of four plain fights of act 1, had two parts, and one of them came in half of those fights: a known reward again, only without the label (counted, asked for so by the lead,
 * 2026-12-28). What one learns stays true: Raiders carry what rams and piles up, Snatchers hooks and chains, Looters whatever takes hold of cargo. As a ship's own, no part comes in more than one in five plain fights of acts 1 and 2. In the last act it is
 * more, for the Court has only ten weapons. The parts for chains count for little here: they come rarely until she has one (`withHers`), so a list that has one needs two others beside a rare one.
 * The last fight pays nothing, so the three last ships are not here.
 */
const ROWS = {
  // Melk of the Approach. The Raider: what rams, and what piles up.
  picket: ["bootScraper", "pileUp", "frontDoor", "cargoVise", "goodBoots"],
  grinder: ["goodSilver", "teaUrn"],
  bailiff: ["coatHooks", "keelhaul", "coldHands", "tugOfWar"],
  // One thick missile; and it keeps behind another, as whoever has a Hostage Line or a Lure Magnet does. A Slow Fuse lay here and on the Fuse, and three of four decks had one (counted 2026-12-28).
  tagalong: ["bigLoudOne", "dogLead", "readingLamp"],
  bumboat: ["bagOfBolts", "jackInTheBox"],
  wrecker: ["niceGun", "tinOpener", "somebodysAnchor"],
  // It sticks to a hand of hers and lets go of nothing, and a Perch does: so a chain of hands can be begun in act 1 (counted 2026-12-27: it could not).
  limpet: ["hatStand", "coldHands"],
  fireship: ["stillTicking", "jackInTheBox", "teaUrn"],
  // Melk in Bitaxi pay.
  boom: ["tugOfWar", "keelhaul", "goodSilver", "somebodysAnchor", "halfABridge"],
  loft: ["jackInTheBox", "dogLead"],
  bouncer: ["frontDoor", "bootScraper", "coldHands"],
  tick: ["teaUrn", "coldHands"],
  pressBoat: ["cargoVise", "goodBoots", "teaUrn"],
  // Bitaxi.
  greaser: ["sorryGun", "hatStand"],
  kettle: ["longNose", "bigLoudOne"],
  cutter: ["tinOpener", "looseOne"],
  // Two long legs, and others do its work.
  bosun: ["looseOne", "sorryGun", "hatStand", "inTow"],
  // The Court, and two kinds of Melk.
  monitor: ["burningGlass", "kettleLid", "dinnerGong", "oneWithButtons"],
  oyster: ["letterbox", "kettleLid", "convoyLine"],
  hospital: ["bilgePump", "doorstop", "convoyLine"],
  blockship: ["convoyLine", "doorstop"],
  duellist: ["sundayBest", "letterbox", "dinnerGong", "oneWithButtons"],
  // It does the work of others, and takes their wrecks.
  relief: ["captainsChair", "trapeze", "doorstop", "niceGun"],
  ram: ["bootScraper", "pileUp", "goodBoots"],
  // Whatever takes hold of cargo.
  lighter: ["cargoVise", "coatHooks", "bagOfBolts", "jackInTheBox", "readingLamp"],
  // Ships with a prisoner.
  seenAndNotHeard: ["letterbox", "frontDoor", "niceGun"],
  ifEveryoneDidThat: ["sorryGun", "goodBoots", "dogLead"],
  handsToYourself: ["goodSilver", "keelhaul", "tugOfWar"],
  knowYourStation: ["politeCough", "coldHands"],
  thankYouForWaiting: ["sundayBest", "oneWithButtons", "trapeze"],
  leastSaid: ["paperweight", "tinOpener"],
  lightsOutAtNine: ["dinnerGong", "kettleLid"],
  wipeYourFeet: ["convoyLine", "bilgePump"],
  weDontDoThatHere: ["captainsChair", "oneWithButtons", "kettleLid"],
  sentence: ["kettleLid", "captainsChair"],
  // At the end of an act.
  usualChannels: ["somebodysAnchor", "captainsChair", "niceGun"],
  capstan: ["keelhaul", "tugOfWar", "somebodysAnchor"],
  muster: ["oneWithButtons", "bagOfBolts", "jackInTheBox"],
  properDistance: ["longNose", "inTow", "churchOrgan"],
  orchard: ["coatHooks", "cargoVise", "teaUrn"],
  glasshouse: ["frontDoor", "bootScraper", "somebodysAnchor"],
  // Those that come only when they are called, and the line to The Heron.
  clerk: ["bootScraper", "jackInTheBox"],
  porter: ["looseOne", "tinOpener"],
  cable: ["inTow", "sorryGun"],
} as const satisfies Record<string, readonly FoundId[]>;
export type Carrier = keyof typeof ROWS;
/** A ship's own parts, without what rests. */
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
/** What a wreck of this ship may show beside its own part: all that its people make, and what they can only have stolen, from the others or from Viviston. What has one place of its own, or rests, is in neither. */
export function beside(foe: string): { readonly made: readonly string[]; readonly stolen: readonly string[] } {
  const who = peopleOf(foe), may = (ids: readonly string[]): string[] => ids.filter((id) => !rests(id) && !(id in PLACED)), made = who === null ? [] : MADE[who];
  return { made: may(made), stolen: may([...Object.values(MADE).flat(), ...CITYS]).filter((id) => !made.includes(id)) };
}
/** Grown parts that a graveyard of this act may show beside the taken ones that `mayShow` allows it. */
export const lies = (act: number): string[] => Object.entries<Place>(PLACED).filter(([, at]) => at.graveyard !== undefined && act >= at.graveyard).map(([id]) => id);
