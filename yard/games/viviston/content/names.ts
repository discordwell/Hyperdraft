// Every name in the game, by id. Parts have theirs in `parts/`; ships and people have theirs in `story/`.

import type { StopKind } from "../rules/types.ts";
import { PEOPLE } from "../story/people.ts";
import type { ARMS } from "./arms.ts";
import { CARDS } from "./cards.ts";
import { FOE_NAMES } from "./foes.ts";
import type { SALVAGE } from "./salvage.ts";
import type { SIGNALS } from "./signals.ts";
import type { TRADERS } from "./traders.ts";

export const TITLE = "HOLD FAST";

const namesOf = (of: Readonly<Record<string, { readonly name: string }>>): Record<string, string> => Object.fromEntries(Object.entries(of).map(([id, x]) => [id, x.name]));

export const ARM_NAMES: Record<keyof typeof ARMS, string> = {
  plain: "A Plain Arm", davit: "The Davit", shyOne: "The Shy One", nightWatch: "The Night Watch", backDoor: "The Back Door", redArm: "The Red Arm", crane: "The Crane",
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

export const STOP_NAMES: Record<StopKind, string> = { gate: "Open water", fight: "Fight", hard: "Prison ship", port: "Port", quiet: "Quiet water", lifeboat: "Lifeboat", graveyard: "Graveyard", signal: "Signal", boss: "The way out" };
export const ACT_NAMES = ["The Lanes", "The Ring", "The Roads"] as const;

/** But for the signals and the foes, no id is used twice, so one table serves them all. */
export const NAMES: Readonly<Record<string, string>> = { ...namesOf(CARDS), ...FOE_NAMES, ...namesOf(PEOPLE), ...ARM_NAMES, ...SALVAGE_NAMES, ...TRADER_NAMES };
