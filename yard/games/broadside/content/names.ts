// Every name in the game, by id. A writer changes this file and words.ts, and nothing else.

import type { ARTIFACTS } from "./artifacts.ts";
import type { CARDS } from "./cards.ts";
import type { EVENTS } from "./events.ts";
import type { FOES, GROUPS } from "./foes.ts";
import type { ODD } from "./shop.ts";
import type { StopKind } from "../rules/types.ts";

export const TITLE = "Broadside";

export const CARD_NAMES: Record<keyof typeof CARDS, string> = {
  gun: "Gun", plate: "Plate", steer: "Steer", heavy: "Heavy Gun",
  pair: "Twin Guns", sweep: "Sweep", passing: "Passing Shot", bulkhead: "Bulkhead", watch: "Lookout", charge: "Charge", screen: "Mine Screen", slip: "Slip Away", salvage: "Salvage",
  ranging: "Ranging Shot", sight: "Gunsight", volley: "Volley", wake: "Ride the Wake", hardover: "Hard Over", burst: "Burst", nets: "Mine Nets", bulwark: "Bulwark",
  salvo: "Full Salvo", deadeye: "Dead Eye", field: "Minefield", flank: "Flank Speed", allhands: "All Hands", patch: "Patch the Hull",
  leak: "Leak", ballast: "Ballast",
};

export const ARTIFACT_NAMES: Record<keyof typeof ARTIFACTS, string> = {
  strongbox: "Strongbox", shipwright: "Shipwright's Tools", clearout: "Empty Hold", sealed: "Sealed Crate",
  surgeon: "Ship's Surgeon", purse: "Fat Purse", ledger: "Merchant's Ledger", spyglass: "Spyglass", crane: "Dock Crane", keel: "Iron Keel", logbook: "Logbook", hammock: "Good Timber",
  whetstone: "Whetstone", hermit: "Old Habits", gunner: "Master Gunner", awning: "Storm Shutters", rack: "Mine Rack", rudder: "Balanced Rudder",
  smith: "The Smith",
  furnace: "Second Furnace", press: "Press Gang", overload: "Cracked Boiler", mint: "Stolen Mint",
};

export const EVENT_NAMES: Record<keyof typeof EVENTS, string> = {
  wreck: "The Wreck", broker: "The Broker", raiders: "Raiders", doctor: "The Doctor", gambler: "The Gambler", foundry: "The Foundry", shrine: "The Shrine", convoy: "The Convoy",
};

export const FOE_NAMES: Record<keyof typeof FOES, string> = {
  skiff: "Skiff", cutter: "Cutter", barge: "Barge", lancer: "Lancer", hunter: "Hunter", gunboat: "Gunboat", warden: "Warden", raptor: "Raptor", galleon: "Galleon",
  first: "The Gatekeeper", second: "The Admiral", third: "The Leviathan",
};

export const GROUP_NAMES: Record<keyof typeof GROUPS, string> = {
  pickets: "Two Skiffs", patrol: "Patrol", barges: "Armed Barge", lancers: "Lancer and Escort", wolves: "Wolf Pack", bossOne: "The Gatekeeper",
  scouts: "Scouts", blockade: "Blockade", gunline: "Gun Line", wardens: "Warden's Guard", pack: "Hunting Party", bossTwo: "The Admiral",
  outriders: "Outriders", wall: "The Wall", treasure: "Treasure Ship", raptors: "Raptors", flagship: "Flagship", bossThree: "The Leviathan",
};

export const ODD_NAMES: Record<keyof typeof ODD, string> = { toolkit: "Toolkit", plating: "Spare Plating", crate: "Unmarked Crate", mould: "Casting Mould", patching: "Tar and Planks" };

export const STOP_NAMES: Record<StopKind, string> = { fight: "Fight", hard: "Hard Fight", shop: "Shop", dock: "Dock", unknown: "Unknown", find: "Artifact", boss: "Boss" };

export const ACT_NAMES = ["Act 1", "Act 2", "Act 3"];

/** Every name by its id. Ids are one family: no card shares one with an artifact. */
export const NAMES: Readonly<Record<string, string>> = { ...CARD_NAMES, ...ARTIFACT_NAMES };
