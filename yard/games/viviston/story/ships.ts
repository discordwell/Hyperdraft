// The ships of the Melk, the Bitaxi and the Lishanist Court (WORLD.md): the ordinary kinds of each act, the hard ones with
// somebody locked up in each, and one at the end of each act. A Melk ship is called by what it does, a Bitaxi ship is a bird, and a ship of
// the Court is a word of law or office. What may be cut out of each is in content/parts/found.ts. How each looks, what it
// does and what it asks of a ship that fights with her hands is in ships-told.ts, which no player reads.

import type { PersonId } from "./people.ts"

export type Kind = { readonly name: string; readonly act: 1 | 2 | 3 }
export type Hard = Kind & { readonly prisoner: PersonId }
export type Boss = Kind & { readonly frees: PersonId | null }

export const SHIPS = {
  // The Approach: the Melk, clan by clan.
  picket: { name: "Raider", act: 1 },
  grinder: { name: "Grinder", act: 1 },
  bailiff: { name: "Snatcher", act: 1 },
  tagalong: { name: "Lurker", act: 1 },
  bumboat: { name: "Catcher", act: 1 },
  wrecker: { name: "Scavenger", act: 1 },
  limpet: { name: "Boarder", act: 1 },
  fireship: { name: "Fuse", act: 1 },

  // The Cordon: the Melk in Bitaxi pay, and a few Bitaxi.
  boom: { name: "Sawline", act: 2 },
  bosun: { name: "Magpie", act: 2 },
  cutter: { name: "Shrike", act: 2 },
  kettle: { name: "Peregrine", act: 2 },
  loft: { name: "Kennel", act: 2 },
  bouncer: { name: "Anvil", act: 2 },
  tick: { name: "Leech", act: 2 },
  pressBoat: { name: "Strongarm", act: 2 },
  greaser: { name: "Swift", act: 2 },

  // The Siege: the Court, between the city and its light, and the Melk who have stayed for the loot.
  monitor: { name: "Eclipse", act: 3 },
  oyster: { name: "Conclave", act: 3 },
  relief: { name: "Successor", act: 3 },
  hospital: { name: "Pardon", act: 3 },
  blockship: { name: "Barrier", act: 3 },
  ram: { name: "Maul", act: 3 },
  duellist: { name: "Champion", act: 3 },
  lighter: { name: "Looter", act: 3 },
} as const satisfies Record<string, Kind>

/** The ships with a prisoner. */
export const HARD = {
  seenAndNotHeard: { name: "Ambush", act: 1, prisoner: "tam" },
  ifEveryoneDidThat: { name: "Mocker", act: 1, prisoner: "pim" },
  handsToYourself: { name: "Flayer", act: 1, prisoner: "ulla" },
  knowYourStation: { name: "Old Khan", act: 2, prisoner: "keepDry" },
  thankYouForWaiting: { name: "Auditor", act: 2, prisoner: "sixtieth" },
  leastSaid: { name: "Eider", act: 2, prisoner: "luis" },
  lightsOutAtNine: { name: "Curfew", act: 3, prisoner: "bashir" },
  wipeYourFeet: { name: "Clearance", act: 3, prisoner: "colin" },
  weDontDoThatHere: { name: "Edict", act: 3, prisoner: "bernadette" },
  sentence: { name: "Sentence", act: 3, prisoner: "warden" },
} as const satisfies Record<string, Hard>

/** One at the end of each act. */
export const BOSSES = {
  usualChannels: { name: "The Forty", act: 1, frees: "esperanza" },
  capstan: { name: "The Winch", act: 1, frees: "esperanza" },
  muster: { name: "The Muster", act: 1, frees: "esperanza" },
  properDistance: { name: "The Heron", act: 2, frees: "obuya" },
  orchard: { name: "The Haul", act: 2, frees: "obuya" },
  glasshouse: { name: "The Shieldwall", act: 2, frees: "obuya" },
  everythingInItsPlace: { name: "Absolute", act: 3, frees: null },
  appeal: { name: "Appeal", act: 3, frees: null },
  talok: { name: "Infernal Course", act: 3, frees: null },
} as const satisfies Record<string, Boss>

export type ShipId = keyof typeof SHIPS
export type HardId = keyof typeof HARD
export type BossId = keyof typeof BOSSES
