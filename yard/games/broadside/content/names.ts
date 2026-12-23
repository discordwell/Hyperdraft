// Every name in the game, by id. A writer changes this file and words.ts, and nothing else.

import type { ARTIFACTS } from "./artifacts.ts";
import type { CARDS } from "./cards.ts";
import type { EVENTS } from "./events.ts";
import type { FOES, GROUPS } from "./foes.ts";
import type { ODD } from "./shop.ts";
import type { StopKind } from "../../../packages/run/src/types.ts";

export const TITLE = "Student Driver";

export const CARD_NAMES: Record<keyof typeof CARDS, string> = {
  gun: "Honk", blast: "Merge", plate: "Bumper",
  twin: "Beep Beep", tally: "Rush Hour", wait: "Are We There Yet", drill: "Road Rage", cross: "Honk in the Tunnel", long: "Foghorn", loader: "Stuck Horn",
  pot: "Road Flare", kindle: "Hot Engines", cones: "Road Work", tar: "Fresh Tar", bellows: "Can of Gas", flash: "Backfire", smoke: "Bad Exhaust", slow: "Skid Marks",
  wheel: "Running Start", spill: "White Knuckles", prow: "Bull Bar", sail: "Overdrive", skid: "Parking Brake", back: "Back It Up",
  sledge: "Cut Them Off", spin: "Wrong Way", stare: "Rubberneck", pile: "Pile-Up", save: "Buckle Up", burst: "Double Park", heavy: "Right of Way",
  through: "Pass It On", full: "Everybody In", hold: "Bottled Up", haze: "Heat Haze", slick: "Oil Leak", bump: "Speed Bump", fuel: "Fuel Leak",
  decoy: "Fake Left", recall: "Forgot Something", renew: "Extra Credit", dare: "Game of Chicken",
  floor: "Floor It", short: "Short Stop", donut: "Donuts", about: "U-Turn", plow: "Hit and Run",
  blind: "Blind Spot", grudge: "Remember Me", echo: "What He Said", over: "Write-Off", litter: "Litterbug", taste: "Taste of Your Own", feud: "Not My Fault",
  rear: "Rear Window", hello: "Nice to Meet You", parts: "Spare Parts", blare: "Turn It Up", record: "Bad Reputation", sweep: "Lost and Found", fuse: "Short Fuse",
  zone: "School Zone", hang: "Getting the Hang of It", witness: "Eyewitness", ditch: "Ditch It", wide: "Swing Wide", seat: "Hot Seat",
  hook: "Tow Rope", chain: "High Beams", lookout: "Look Both Ways", answer: "Car Alarm", tip: "Insurance Claim",
  leak: "Unpaid Ticket", ballast: "Parking Ticket", bag: "The Bag", yellow: "Gloria's Ticket",
};

export const ARTIFACT_NAMES: Record<keyof typeof ARTIFACTS, string> = {
  strongbox: "Full Ashtray", shipwright: "Owner's Manual", clearout: "Trash Bag", sealed: "Somebody Else's Mail",
  surgeon: "Duct Tape", purse: "Swear Jar", ledger: "Coupon Book", spyglass: "Binoculars", crane: "Bumper Jack", keel: "Second Coat of Paint", logbook: "Punch Card", hammock: "Mechanic's Number",
  whetstone: "Sticker Chart", hermit: "Old Habits", gunner: "Old Horn", awning: "Bumper Sticker", rack: "Toaster", rudder: "Little Tug",
  roofrack: "Roof Rack", power: "Power Steering", decals: "Flame Decals", jerry: "Jerry Can", finger: "Foam Finger", dice: "Fuzzy Dice",
  bobble: "Bobblehead", cruise: "Cruise Control", cupHolder: "Cup Holder", siphon: "Siphon Hose", sensor: "Parking Sensor", mirrors: "Side Mirrors", tires: "Bald Tires", star: "Gold Star", hole: "Hole in the Trunk",
  chair: "Perfectly Good Chair", dog: "Dog", cone: "Traffic Cone", otherBag: "His Other Bag", toy: "Toy From the Bag", ornament: "Hood Ornament", papers: "Forty Years of Papers", microphone: "Microphone", cups: "Good Cups",
  furnace: "Marching Band", press: "Carpool", overload: "Racing Stripe", mint: "Found Wallet",
  stopSign: "Stop Sign on an Arm", porch: "Porch Light", signal: "Stuck Turn Signal",
};

export const EVENT_NAMES: Record<keyof typeof EVENTS, string> = {
  armchair: "The Armchair", junkyard: "The Junkyard", parking: "The Parking Spot", yardSale: "The Yard Sale", roundabout: "The Roundabout", lemonade: "The Lemonade Stand", tugboats: "The Tugboats", bag: "The Bag", envelope: "The Envelope",
  ride: "The Ride", carwash: "The Car Wash", breakdown: "The Breakdown", dog: "The Dog",
  witness: "The Witness", insurance: "The Insurance Man", jam: "The Traffic Jam", roadwork: "Road Work", drivethrough: "The Drive-Through", oldTicket: "The Old Ticket", newlyweds: "The Newlyweds", break: "The Break", postcard: "The Postcard",
  lemonadeTwo: "The Lemonade Building", tugboatsTwo: "The Tugboats Again", bagTwo: "The Bag Again", letter: "The Letter",
  whiteShip: "The White Ship", parkingLot: "The Parking Lot", shed: "The Shed", microphone: "The Microphone", telescope: "The Telescope", beach: "The Beach", newlywedsTwo: "The Newlyweds Again", sea: "The Sea", house: "The House",
};

export const FOE_NAMES: Record<keyof typeof FOES, string> = {
  courier: "Courier", paper: "Paper Boy", sunday: "Sunday Driver", milk: "Milk Truck", tailgater: "Tailgater", camper: "Camper", phone: "On the Phone", hog: "Lane Hog", weaver: "Weaver", plow: "Snowplow", tanker: "Tanker", repo: "Repo Man", rig: "Big Rig", load: "Trailer", bus: "School Bus", trailer: "Back Seats",
};

export const GROUP_NAMES: Record<keyof typeof GROUPS, string> = {
  gate: "Two Couriers", sunday: "Sunday Traffic", round: "The Milk Round", brakes: "Brake Check", pair: "Family Outing", wide: "Wide Turn", picket: "The Morning Rush", tail: "Too Close Behind", jam: "The Jam", bossOne: "The School Bus",
  dial: "Speed Dial", after: "After You", check: "Brake Check", snow: "Snow in July", smoke: "No Smoking", special: "Special Delivery", late: "Thirty Days Late", boxed: "Boxed In", picketTwo: "Gridlock", tailTwo: "Fast Lane", bossTwo: "Wide Load",
  gateThree: "The Chauffeurs", roundThree: "Cream Delivery", pairThree: "Private Party", picketThree: "The Motorcade", tailThree: "The Escort", bossThree: "Gloria",
};

export const ODD_NAMES: Record<keyof typeof ODD, string> = { toolkit: "Toolkit", plating: "Spare Fender", crate: "Mystery Box", mould: "Key Copier", patching: "Patch Kit" };

export const STOP_NAMES: Record<StopKind, string> = { fight: "Fight", hard: "Hard Fight", shop: "Gas Station", dock: "Garage", unknown: "Roadside", find: "Gift Shop", boss: "Boss" };

export const ACT_NAMES = ["Side Streets", "The Freeway", "The Coast Road"];

/** Every name by its id. Ids are one family: no card shares one with an artifact. */
export const NAMES: Readonly<Record<string, string>> = { ...CARD_NAMES, ...ARTIFACT_NAMES };
