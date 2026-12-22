// Every name in the game, by id. A writer changes this file and words.ts, and nothing else. All but the title stand in.

import type { ARMS } from "./arms.ts";
import type { CARDS } from "./cards.ts";
import type { FOES } from "./foes.ts";
import type { PEOPLE } from "./people.ts";
import type { SALVAGE } from "./salvage.ts";
import type { SIGNALS } from "./signals.ts";
import type { TRADERS } from "./traders.ts";
import type { StopKind } from "../rules/types.ts";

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
};

/** Their ships are named for good manners. */
export const FOE_NAMES: Record<keyof typeof FOES, string> = {
  cutter: "Mind Your Manners", picket: "Papers, Please", privateer: "Finders Keepers", tender: "After You", lancer: "Straight to the Point", warden: "Proper Distance",
  bailiff: "The Usual Channels", proctor: "Not in Front of the Children", usher: "Seen and Not Heard", gatekeeper: "Know Your Station", tollkeeper: "Exact Change Only", monitor: "Queue Here",
  minelayer: "Wipe Your Feet", frigate: "Speak When Spoken To", sweeper: "Tidy As You Go", gunboat: "Elbows Off the Table", inquisitor: "A Word in Private", censor: "Least Said",
  provider: "Waste Not", beadle: "Heads Will Be Counted", blockade: "One at a Time", cordon: "No Exceptions", destroyer: "Quite Enough of That", cruiser: "As Your Father Did",
  escort: "Two Steps Behind", bomber: "Your Own Good", carrier: "Many Hands", herald: "By Appointment", chancellor: "With Regret", marshal: "Everyone in Step",
  almoner: "For the Deserving", dreadnought: "Everything in Its Place", dowager: "What Will People Say",
};

export const PEOPLE_NAMES: Record<keyof typeof PEOPLE, string> = {
  butcher: "The Butcher", breaker: "The Breaker", surveyor: "The Surveyor", nurse: "The Nurse", haggler: "The Haggler", gardener: "The Gardener",
  stevedore: "The Stevedore", gunner: "The Gunner", mason: "The Mason", teacher: "The Teacher", cook: "The Cook", priest: "The Priest",
  sexton: "The Sexton", welder: "The Welder", gleaner: "The Gleaner", tanner: "The Tanner", midwife: "The Midwife", purser: "The Purser",
  sleeper: "The Sleeper", lamplighter: "The Lamplighter", pilot: "The Pilot", listener: "The Listener", bosun: "The Bosun", harpooner: "The Harpooner",
  stoker: "The Stoker", widow: "The Widow", carpenter: "The Carpenter", twins: "The Twins", stowaway: "The Stowaway",
};

export const ARM_NAMES: Record<keyof typeof ARMS, string> = {
  plain: "A Plain Arm", claw: "The Claw", longarm: "The Long Arm", fist: "The Fist", surgeonsarm: "The Surgeon's Arm", lantern: "The Lantern Arm",
  crane: "The Crane",
};

export const SALVAGE_NAMES: Record<keyof typeof SALVAGE, string> = {
  crate: "A Crate Adrift", stack: "A Stack of Containers", larder: "A Cold Larder", keel: "A Good Keel", logbook: "A Dead Ship's Log", surgery: "A Sick Bay",
  tank: "A Blood Tank", beacon: "A Relay Mast",
};

export const SIGNAL_NAMES: Record<keyof typeof SIGNALS, string> = {
  drifter: "A Drifting Yacht", quarantine: "A Yellow Flag", customs: "An Honest Inspector", choir: "Singing on an Old Channel", stowed: "Somebody in Container Nine", duel: "A Challenge, in Writing",
  oldship: "A Ship Like Us", oldshipTwo: "The Ship Like Us, Again", refugees: "A Raft of Refugees", mines: "A Lane Full of Mines", letter: "A Letter for the Provost", homesick: "Somebody Is Homesick",
  wake: "A Funeral at Sea", signalman: "A Lamp in Viviston",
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

/** No id is used twice, so one table serves them all. */
export const NAMES: Readonly<Record<string, string>> = { ...CARD_NAMES, ...FOE_NAMES, ...PEOPLE_NAMES, ...ARM_NAMES, ...SALVAGE_NAMES, ...SIGNAL_NAMES, ...TRADER_NAMES };
