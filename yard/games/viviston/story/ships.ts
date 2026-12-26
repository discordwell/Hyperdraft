// The ships of the Melk, the Bitaxi and the Lishanist Court (WORLD.md): eight kinds an act, nine hard ones with
// somebody locked up in each, three bosses. A Melk ship is called by what it does, a Bitaxi ship is a bird, and a ship of
// the Court is a word of law or office. `parts` are names out of TAKEN: what may be cut out of it. How each looks, what it
// does and what it asks of a ship that fights with her hands is in ships-told.ts, which no player reads.

import type { PersonId } from "./people.ts"
import type { TakenId } from "./names.ts"

type Parts = readonly [TakenId, TakenId, TakenId]
export type Kind = { readonly name: string; readonly act: 1 | 2 | 3; readonly parts: Parts }
export type Hard = Kind & { readonly prisoner: PersonId }
export type Boss = Kind & { readonly frees: PersonId | null }

export const SHIPS = {
  // The Approach: the Melk, in gangs.
  picket: { name: "Raider", act: 1, parts: ["sorryGun", "readingLamp", "longNose"] },
  greaser: { name: "Slick", act: 1, parts: ["fishSlice", "goodBoots", "wrongWayUp"] },
  bailiff: { name: "Snatcher", act: 1, parts: ["coldHands", "coatHooks", "dogLead"] },
  tagalong: { name: "Lurker", act: 1, parts: ["bigLoudOne", "wrongWayUp", "doorstop"] },
  bumboat: { name: "Catcher", act: 1, parts: ["umbrella", "hatStand", "teaUrn"] },
  wrecker: { name: "Scavenger", act: 1, parts: ["tinOpener", "halfABridge", "looseOne"] },
  limpet: { name: "Boarder", act: 1, parts: ["kettleLid", "frontDoor", "nutcracker"] },
  fireship: { name: "Fuse", act: 1, parts: ["stillTicking", "teaUrn", "bagOfBolts"] },

  // The Cordon: the Bitaxi, who strike and are gone, and one officer of the Court.
  boom: { name: "Albatross", act: 2, parts: ["dogLead", "somebodysAnchor", "nutcracker"] },
  bosun: { name: "Adjutant", act: 2, parts: ["dinnerGong", "captainsChair", "sorryGun"] },
  cutter: { name: "Shrike", act: 2, parts: ["goodSilver", "tinOpener", "fishSlice"] },
  kettle: { name: "Peregrine", act: 2, parts: ["kettleLid", "teaUrn", "bigLoudOne"] },
  loft: { name: "Rookery", act: 2, parts: ["letterbox", "nightWatchman", "bagOfBolts"] },
  bouncer: { name: "Lyrebird", act: 2, parts: ["umbrella", "bootScraper", "bigShutters"] },
  tick: { name: "Oxpecker", act: 2, parts: ["politeCough", "coatHooks", "stillTicking"] },
  pressBoat: { name: "Magpie", act: 2, parts: ["coldHands", "goodBoots", "halfABridge"] },

  // The Shadow: the Court, between the city and its light, and whoever rides with it.
  monitor: { name: "Eclipse", act: 3, parts: ["longNose", "bigLoudOne", "churchOrgan"] },
  oyster: { name: "Conclave", act: 3, parts: ["bigShutters", "frontDoor", "letterbox"] },
  relief: { name: "Successor", act: 3, parts: ["oneWithButtons", "niceGun", "captainsChair"] },
  hospital: { name: "Halcyon", act: 3, parts: ["readingLamp", "goodSilver", "sundayBest"] },
  blockship: { name: "Barrier", act: 3, parts: ["somebodysAnchor", "paperweight", "halfABridge"] },
  ram: { name: "Maul", act: 3, parts: ["bootScraper", "doorstop", "goodBoots"] },
  duellist: { name: "Champion", act: 3, parts: ["niceGun", "sundayBest", "goodSilver"] },
  lighter: { name: "Looter", act: 3, parts: ["hatStand", "coatHooks", "paperweight"] },
} as const satisfies Record<string, Kind>

/** The ships with a prisoner. */
export const HARD = {
  seenAndNotHeard: { name: "Ambush", act: 1, prisoner: "tam", parts: ["bigShutters", "longNose", "nightWatchman"] },
  ifEveryoneDidThat: { name: "Precedent", act: 1, prisoner: "pim", parts: ["sundayBest", "oneWithButtons", "politeCough"] },
  handsToYourself: { name: "Flayer", act: 1, prisoner: "ulla", parts: ["goodSilver", "coatHooks", "hatStand"] },
  knowYourStation: { name: "Rank", act: 2, prisoner: "keepDry", parts: ["churchOrgan", "looseOne", "nightWatchman"] },
  thankYouForWaiting: { name: "Auditor", act: 2, prisoner: "sixtieth", parts: ["oneWithButtons", "letterbox", "sorryGun"] },
  leastSaid: { name: "Eider", act: 2, prisoner: "luis", parts: ["fishSlice", "politeCough", "umbrella"] },
  lightsOutAtNine: { name: "Curfew", act: 3, prisoner: "bashir", parts: ["dinnerGong", "coldHands", "readingLamp"] },
  wipeYourFeet: { name: "Clearance", act: 3, prisoner: "colin", parts: ["bootScraper", "stillTicking", "somebodysAnchor"] },
  weDontDoThatHere: { name: "Edict", act: 3, prisoner: "bernadette", parts: ["frontDoor", "churchOrgan", "kettleLid"] },
  sentence: { name: "Sentence", act: 3, prisoner: "warden", parts: ["churchOrgan", "paperweight", "dinnerGong"] },
} as const satisfies Record<string, Hard>

/** One at the end of each act. */
export const BOSSES = {
  usualChannels: { name: "The Harrow", act: 1, frees: "esperanza", parts: ["frontDoor", "letterbox", "captainsChair"] },
  capstan: { name: "The Capstan", act: 1, frees: "esperanza", parts: ["tinOpener", "frontDoor", "goodBoots"] },
  muster: { name: "The Muster", act: 1, frees: "esperanza", parts: ["looseOne", "bagOfBolts", "captainsChair"] },
  properDistance: { name: "The Winter Garden", act: 2, frees: "obuya", parts: ["longNose", "dogLead", "niceGun"] },
  orchard: { name: "The Orchard", act: 2, frees: "obuya", parts: ["tinOpener", "dogLead", "teaUrn"] },
  glasshouse: { name: "The Glasshouse", act: 2, frees: "obuya", parts: ["bootScraper", "letterbox", "niceGun"] },
  everythingInItsPlace: { name: "Absolute", act: 3, frees: null, parts: ["churchOrgan", "bigLoudOne", "dinnerGong"] },
  appeal: { name: "Appeal", act: 3, frees: null, parts: ["churchOrgan", "bigLoudOne", "dinnerGong"] },
  talok: { name: "Infernal Course", act: 3, frees: null, parts: ["bootScraper", "frontDoor", "goodBoots"] },
} as const satisfies Record<string, Boss>

export type ShipId = keyof typeof SHIPS
export type HardId = keyof typeof HARD
export type BossId = keyof typeof BOSSES
