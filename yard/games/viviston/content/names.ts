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

const ARM_NAMES: Record<keyof typeof ARMS, string> = {
  plain: "A Plain Arm", davit: "Locked Joint", shyOne: "Sheltered Fold", nightWatch: "Late Reflex", backDoor: "Return Duct", redArm: "Fever Arm", crane: "Great Shoulder",
};

const SALVAGE_NAMES: Record<keyof typeof SALVAGE, string> = {
  crate: "A Container Adrift", stack: "A Stack of Containers", larder: "A Cold Store", keel: "A Sound Frame", logbook: "A Siege Code Book", surgery: "An Operating Room",
  tank: "A Blood Tank", beacon: "A Rack of Rifles",
};

/** Apart from the others: a signal has the id of the person it is about, here and there. No name has a person's in it: who only comes later is not told of before. */
export const SIGNAL_NAMES: Record<keyof typeof SIGNALS, string> = {
  sister: "An Arm Overdue", usher: "An Officer Thrown Out", knocking: "The Stowaway", asleep: "The Sleeping Sentry",
  rentedArm: "An Arm for Hire", ticking: "A Missile in Your Side", vote: "A Worn-Out Crew", afloat: "A Pilot without a Ship",
  tableLaid: "A Deserted Ship", dinner: "A Bitaxi Captain", fairExchange: "The Fair Exchange", directions: "Ten Deserters", school: "The School Ship",
  pilot: "The Pilot", wages: "The Paymaster", eastSide: "A Captured Weapon", claireAsked: "The Court Asks", onYourBack: "On Your Back",
  maudBack: "The Owner of the Arm", wilfWrites: "A Letter from Home", wilfBack: "Back from Home", usherAgain: "The Officer Returns", usherLast: "The Officer Deserts",
  supperPaid: "The Stowaway's Loot", blanketBack: "The Sentry Again", armBack: "The Dock Master Again", register: "The Teacher",
  bet: "A Bet", gangs: "Two Gangs", sprout: "An Arm in the Cargo", hisPiece: "The Captain You Beat", thief: "A Hand That Steals", twoIntoOne: "Two Hands into One", dummy: "A Dummy", nest: "A Nest", calf: "The Whale Calf",
  wantsOff: "A Seat in a Pod", before: "The One Before You", beforeCrew: "The One Before You", beforeCargo: "The One Before You", trial: "A Hand on Trial", trialWon: "A Hand on Trial", trialLost: "A Hand on Trial", shadow: "The Shadow of a Hand", sunk: "Listed as Sunk", stuck: "Stuck Together",
  theHead: "The Captain's Head", plumberSpy: "The Plumber", plumberRises: "The Chief Engineer", plumberKhan: "The Khan with the Wrench", khanMother: "Somebody Else's Present", sonsLetPass: "Four Brothers and Their Mother", strike: "The Strike", unionHelps: "Who Strikes Next",
  loveLetters: "Love Letters", pilotStays: "One Suitcase", radioOne: "The Radio Play", radioTwo: "The Radio Play Goes On", radioThree: "The Last Part", bribe: "Three Times the Bribe", bribePaid: "An Honest Man", window: "The Window", boaster: "The Man Who Did It", strawberries: "Strawberries", harvest: "Nine Tons of Strawberries",
  leftBehind: "An Empty Chair", motherVisits: "A Visit", motherLeads: "The Tidiest District", shipsBand: "The Band Plays On", shoulder: "The Shoulder on the Shelf", oldestHuman: "The Oldest Human Alive", models: "The Model Builder", jennifer: "Walter's Wife", khanCourt: "A Khan Nobody Obeys", bets: "The Odds on You",
  theBill: "The Bill", cleaner: "The Cleaner", drawing: "A Drawing", ballGame: "A Hand Short", twoDistricts: "The Harbor and the Hill", judge: "Seven Curtains",
  nadiaWrites: "A Letter from the Front", nadiaBack: "A Stolen Ship", ferdieOwes: "A Letter from the Bank", ferdieSold: "House for Sale", inesWeds: "An Invitation", inesKin: "The In-Laws",
  brunoCooks: "Four Hundred Places", brunoMoves: "The Cook Comes By", mirelaHeld: "News from Prison", mirelaOut: "The Law of the Court",
  bait: "Bait", baitOne: "Bait", baitTwo: "Bait", baitAll: "Bait", baitBlast: "Bait",
};

/** A name says who has it to sell, and why is in story/REASONS.md; under 24 letters, for a dock's cards are narrow (asked for so, 2026-12-23). */
const TRADER_NAMES: Record<keyof typeof TRADERS, string> = {
  retiredGunner: "A Retired Lancer", dockWidow: "A Shipbreaker's Widow", twoBrothersCrane: "A Salvage Crew", pawnbroker: "A Parts Broker", shipPieces: "A Ship Being Scrapped", collector: "A Weapons Collector",
  deserter: "A Deserter", riggingSchool: "A Grafting School", honestSmuggler: "A Smuggler", understudy: "A Rigger out of Work", manKey: "A Customs Guard", lateShift: "A Yard's Night Shift",
  someonesUncle: "An Old Salvager", lostPropertyOffice: "Unclaimed Cargo", choirTour: "A Crew Paid Off", nightPorter: "A Dock Loader", bankrupt: "A Bankrupt Captain", secondMate: "A Stranded Pilot",
  orphanage: "A Passage Agent", prisonBarge: "A Prison Transport", lodgingHouse: "A Lodging House", familyTooMany: "An Overfull Ship", hiringHall: "The Hiring Hall", hospitalShip: "A Hospital Ship",
  boneSetter: "The Shipwright", struckoffSurgeon: "A Struck-Off Surgeon", veterinary: "A Field Surgeon", tattooist: "A Hide Grower", dentist: "The Nerve Surgeon", carefulStudent: "A Surgery Student",
  bloodBank: "The Blood Bank", butcherArrears: "A Donor in Debt", volunteers: "Volunteer Donors", tiredRegiment: "A Regiment on Leave", soupKitchen: "A Feeding Clinic", generousWhale: "Another Ship Like You",
};

export const STOP_NAMES: Record<StopKind, string> = { gate: "The way in", fight: "Fight", hard: "Prison ship", port: "Dock", quiet: "The drift", lifeboat: "Escape pod", graveyard: "Wreck field", signal: "Signal", boss: "The way out" };
export const ACT_NAMES = ["The Approach", "The Cordon", "The Siege"] as const;

/** What an event says of whoever it is about where no run says who that is: in the wiki. */
const HOLES: Readonly<Record<string, string>> = { "{who}": "Whoever it is about", "{left}": "Whoever it is about", "{part}": "That hand", "{best}": "That hand", "{foe}": "ship of that kind" };
/** But for the signals and the foes, no id is used twice, so one table serves them all. */
export const NAMES: Readonly<Record<string, string>> = { ...HOLES, ...namesOf(CARDS), ...FOE_NAMES, ...namesOf(PEOPLE), ...ARM_NAMES, ...SALVAGE_NAMES, ...TRADER_NAMES };
