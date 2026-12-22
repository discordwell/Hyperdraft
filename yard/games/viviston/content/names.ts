// Every name in the game, by id. A writer changes this file and words.ts, and nothing else. All but the title stand in.

import type { ARMS } from "./arms.ts";
import type { CARDS } from "./cards.ts";
import type { FOES } from "./foes.ts";
import type { SALVAGE } from "./salvage.ts";
import type { SIGNALS } from "./signals.ts";
import type { TRADERS } from "./traders.ts";
import type { StopKind } from "../rules/types.ts";
import { TAKEN } from "../story/names.ts";
import { PEOPLE } from "../story/people.ts";

export const TITLE = "HOLD FAST";

export const CARD_NAMES: Record<keyof typeof CARDS, string> = {
  shove: "Shove", brace: "Brace", reach: "Reach", muster: "Muster", hook: "Boarding Hook", deckgun: "Deck Gun",
  plating: "Belt Plating", shutter: "Blast Shutter", scatter: "Scattergun", ram: "Ram Prow", winch: "Winch", lamp: "Search Lamp",
  chaff: "Chaff Locker", torpedo: "Torpedo", grapnel: "Grapnel", ladder: "Boarding Ladder", broadside: "Broadside", turret: "Twin Turret",
  bulkhead: "Bulkhead", derrick: "Derrick", magazine: "Magazine", drill: "Drill Head", screen: "Point Screen", capstan: "Capstan",
  mainbattery: "Main Battery", citadel: "Citadel", conning: "Conning Tower", barrage: "Rolling Barrage", knuckle: "Knuckle", callus: "Callus",
  clutch: "Clutch", gulp: "Gulp", rush: "Rush of Blood", hum: "Hum", lungful: "Lungful", chorus: "Chorus",
  swarm: "Many Fingers", scab: "Scab", bloom: "Bloom", heart: "Second Heart", gullet: "Gullet", hydra: "All of Us at Once",
  shrapnel: "Shrapnel", grudge: "A Grudge",
  sorryGun: TAKEN.sorryGun.name, nightWatchman: TAKEN.nightWatchman.name, stillTicking: TAKEN.stillTicking.name, captainsChair: TAKEN.captainsChair.name, goodSilver: TAKEN.goodSilver.name, niceGun: TAKEN.niceGun.name,
};

/** Their ships are named for good manners. */
export const FOE_NAMES: Record<keyof typeof FOES, string> = {
  cutter: "Mind Your Manners", picket: "Papers, Please", privateer: "Finders Keepers", tender: "After You", lancer: "Straight to the Point", gatewarden: "Proper Distance",
  bailiff: "The Usual Channels", proctor: "Not in Front of the Children", gatekeeper: "Know Your Station", tollkeeper: "Exact Change Only", monitor: "Queue Here",
  minelayer: "Wipe Your Feet", frigate: "Speak When Spoken To", sweeper: "Tidy As You Go", gunboat: "Elbows Off the Table", inquisitor: "A Word in Private", censor: "Least Said",
  provider: "Waste Not", blockade: "One at a Time", cordon: "No Exceptions", destroyer: "Quite Enough of That", cruiser: "As Your Father Did",
  escort: "Two Steps Behind", bomber: "Your Own Good", carrier: "Many Hands", herald: "By Appointment", chancellor: "With Regret", marshal: "Everyone in Step",
  dreadnought: "Everything in Its Place", dowager: "What Will People Say",
};

export const PEOPLE_NAMES: Readonly<Record<string, string>> = Object.fromEntries(Object.entries(PEOPLE).map(([id, p]) => [id, p.name]));

export const ARM_NAMES: Record<keyof typeof ARMS, string> = {
  plain: "A Plain Arm", claw: "The Claw", longarm: "The Long Arm", fist: "The Fist", surgeonsarm: "The Surgeon's Arm", lantern: "The Lantern Arm",
  crane: "The Crane",
};

export const SALVAGE_NAMES: Record<keyof typeof SALVAGE, string> = {
  crate: "A Crate Adrift", stack: "A Stack of Containers", larder: "A Cold Larder", keel: "A Good Keel", logbook: "A Dead Ship's Log", surgery: "A Sick Bay",
  tank: "A Blood Tank", beacon: "A Relay Mast",
};

/** Apart from the others: a signal may be called for the person it is about, by the same id. */
export const SIGNAL_NAMES: Record<keyof typeof SIGNALS, string> = {
  sister: "Somebody's Sister", usher: "The Eleventh Usher", knocking: "Knocking", asleep: "The Boy on the Picket",
  rentedArm: "An Arm for Hire", ticking: "The Ticking", vote: "The Vote", afloat: "A Man in the Water",
  tableLaid: "A Table for Twelve", dinner: "Dinner at Seven", fairExchange: "The Fair Exchange", directions: "Ten in a Boat for Four", school: "The School Boat",
  pilot: "The Pilot", wages: "Pay Day", eastSide: "The East Side",
  maudBack: "The Suitcase", wilfWrites: "A Postcard", wilfBack: "A Good Coat", usherAgain: "The Fourth Usher", usherLast: "The First Usher",
  supperPaid: "The Bed Made", blanketBack: "Our Blanket", armBack: "Back on Thursday", register: "The Register",
};

export const TRADER_NAMES: Record<keyof typeof TRADERS, string> = {
  retiredGunner: "A Retired Gunner", dockWidow: "The Dock Widow", twoBrothersCrane: "Two Brothers with a Crane", pawnbroker: "The Pawnbroker", shipPieces: "A Ship in Pieces", collector: "The Collector",
  deserter: "A Deserter", riggingSchool: "The Rigging School", honestSmuggler: "An Honest Smuggler", understudy: "The Understudy", manKey: "A Man with a Key", lateShift: "The Late Shift",
  someonesUncle: "Someone's Uncle", lostPropertyOffice: "The Lost Property Office", choirTour: "A Choir on Tour", nightPorter: "The Night Porter", bankrupt: "A Bankrupt", secondMate: "The Second Mate",
  orphanage: "The Orphanage", prisonBarge: "A Prison Barge", lodgingHouse: "The Lodging House", familyTooMany: "A Family with Too Many", hiringHall: "The Hiring Hall", hospitalShip: "A Hospital Ship",
  boneSetter: "The Bone Setter", struckoffSurgeon: "A Struck-Off Surgeon", veterinary: "The Veterinary", tattooist: "A Tattooist", dentist: "The Dentist", carefulStudent: "A Careful Student",
  bloodBank: "The Blood Bank", butcherArrears: "A Butcher in Arrears", volunteers: "The Volunteers", tiredRegiment: "A Tired Regiment", soupKitchen: "The Soup Kitchen", generousWhale: "A Generous Whale",
};

export const STOP_NAMES: Record<StopKind, string> = { gate: "Open water", fight: "Fight", hard: "Hard fight", port: "Port", quiet: "Quiet water", lifeboat: "Lifeboat", graveyard: "Graveyard", signal: "Signal", boss: "Boss" };
export const ACT_NAMES = ["The Lanes", "The Ring", "The Roads"] as const;

/** But for the signals, no id is used twice, so one table serves them all. */
export const NAMES: Readonly<Record<string, string>> = { ...CARD_NAMES, ...FOE_NAMES, ...PEOPLE_NAMES, ...ARM_NAMES, ...SALVAGE_NAMES, ...TRADER_NAMES };
