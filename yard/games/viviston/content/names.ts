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
  plain: "A Plain Arm", davit: "Locked Joint", shyOne: "Sheltered Fold", nightWatch: "Late Reflex", backDoor: "Return Duct", redArm: "Fever Arm", crane: "Great Shoulder",
};

export const SALVAGE_NAMES: Record<keyof typeof SALVAGE, string> = {
  crate: "A Container Adrift", stack: "A Stack of Containers", larder: "A Cold Store", keel: "A Sound Frame", logbook: "A Dead Ship's Log", surgery: "An Operating Room",
  tank: "A Blood Tank", beacon: "A Relay Mirror",
};

/** Apart from the others: a signal may be called for the person it is about, by the same id. */
export const SIGNAL_NAMES: Record<keyof typeof SIGNALS, string> = {
  sister: "Somebody's Sister", usher: "One Degree Too Warm", knocking: "Knocking", asleep: "Nine Days On",
  rentedArm: "An Arm for Hire", ticking: "Still Burning", vote: "The Vote", afloat: "A Strong Grip",
  tableLaid: "Every Perch Empty", dinner: "Talk First", fairExchange: "The Fair Exchange", directions: "Ten in a Hull for Four", school: "Thirty at the Shutters",
  pilot: "The Pilot", wages: "Nine Hundred Portions", eastSide: "The East Quarter",
  maudBack: "Another Left Arm", wilfWrites: "A Card with a Hill", wilfBack: "A Good Coat", usherAgain: "Four Degrees Up", usherLast: "Going Our Way",
  supperPaid: "Swept Out", blanketBack: "Our Blanket", armBack: "Back on Thursday", register: "Thirty Names",
};

export const TRADER_NAMES: Record<keyof typeof TRADERS, string> = {
  retiredGunner: "A Retired Lancer", dockWidow: "The Dock Widow", twoBrothersCrane: "Two Brothers with a Crane", pawnbroker: "A Parts Broker", shipPieces: "A Ship in Pieces", collector: "The Collector",
  deserter: "A Deserter", riggingSchool: "The Splicers", honestSmuggler: "An Honest Smuggler", understudy: "A Relief Rigger", manKey: "A Man with a Key", lateShift: "The Late Shift",
  someonesUncle: "An Old Salvager", lostPropertyOffice: "Unclaimed Cargo", choirTour: "A Crew Paid Off", nightPorter: "The Night Loader", bankrupt: "A Bankrupt", secondMate: "A Second Pilot",
  orphanage: "The Orphanage", prisonBarge: "A Prison Transport", lodgingHouse: "The Long Berths", familyTooMany: "A Family of Nine", hiringHall: "The Hiring Hall", hospitalShip: "A Hospital Ship",
  boneSetter: "The Bone Setter", struckoffSurgeon: "A Struck-Off Surgeon", veterinary: "A Field Surgeon", tattooist: "A Skin Grower", dentist: "The Nerve Surgeon", carefulStudent: "A Careful Student",
  bloodBank: "The Blood Bank", butcherArrears: "A Donor in Debt", volunteers: "The Volunteers", tiredRegiment: "A Tired Regiment", soupKitchen: "The Feeding Station", generousWhale: "Another Ship Like Us",
};

export const STOP_NAMES: Record<StopKind, string> = { gate: "The way in", fight: "Fight", hard: "Prison ship", port: "Dock", quiet: "The drift", lifeboat: "Escape pod", graveyard: "Wreck field", signal: "Signal", boss: "The way out" };
export const ACT_NAMES = ["The Approach", "The Cordon", "The Shadow"] as const;

/** But for the signals and the foes, no id is used twice, so one table serves them all. */
export const NAMES: Readonly<Record<string, string>> = { ...namesOf(CARDS), ...FOE_NAMES, ...namesOf(PEOPLE), ...ARM_NAMES, ...SALVAGE_NAMES, ...TRADER_NAMES };
