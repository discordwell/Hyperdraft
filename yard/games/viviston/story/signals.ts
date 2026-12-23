// Sixteen signals, and nine more that only come back because of what was chosen at one of them. Prices and gains are the
// verbs of `rules/run-verbs.ts`, so that each is said once, by its verb. Two are not there yet:
//   next: "wounded"  the next fight starts with one wound already open;
//   know             something the wiki can't tell you, shown from now on. `lifeboat`: all three people in the next escape
//                    pod, before the first is answered. `ports`: what every dock of this act wants. `graveyard`: what is lying
//                    in the next wreck field. `weak`: where the act's boss is thin, and the first hand on it there counts double.
//
// How they are told (asked for so, 2026-12-23): `says` is one sentence, two at the most: who or what is there and what they want. A choice says
// what we do, in eight words at the most, and one sees from it why it costs and gives what stands beside it. One that comes back says again
// who it is and what we did. `picture` is what the painting shows (client/art/log), or what is alongside while there is none. Whoever
// comes aboard by `person` is drawn from all who are still to be met, so nothing here may describe them. The reasons: story/REASONS.md.

import type { TakenId } from "./names.ts"
import type { PersonId } from "./people.ts"

export type Use =
  | { readonly v: "containers" | "pay" | "heal" | "hurt" | "bloodMax" | "racks" | "days" | "lights"; readonly n: number }
  | { readonly v: "card"; readonly id: TakenId }
  | { readonly v: "parts"; readonly family: "taken" | "grown" | null; readonly rarity: "common" | "uncommon" | "rare" | null }
  | { readonly v: "further" | "home" | "person" }
  | { readonly v: "gain"; readonly id: PersonId }
  | { readonly v: "fight"; readonly rank: "fight" | "hard" }
  | { readonly v: "next"; readonly how: "seen" | "tired" | "wounded" | "unseen" | "rested" }
  | { readonly v: "know"; readonly what: "lifeboat" | "ports" | "graveyard" | "weak" }
  | { readonly v: "promise"; readonly id: string }

export type Choice = { readonly id: string; readonly label: string; readonly price: readonly Use[]; readonly gain: readonly Use[]; /** The label once Wilf has gone. */ readonly without?: string }
export type Signal = {
  readonly acts?: readonly number[]
  /** Comes only because it was promised there. */
  readonly after?: string
  /** Or because somebody has gone home, anywhere: the first to go in a run is always Wilf. */
  readonly orHome?: true
  readonly picture: string
  readonly says: readonly string[]
  readonly choices: readonly Choice[]
}

export const SIGNALS = {
  // The Approach.
  sister: {
    acts: [1],
    picture: "A woman standing in an open boat, calling up to us. One of ours is leaning over the rail.",
    says: ["One of us came aboard in an arm hired from Maud, and never gave it back.", "Maud's surgeon has come for it."],
    choices: [
      { id: "own", label: "Pay Maud what the arm costs", price: [{ v: "pay", n: 2 }], gain: [{ v: "promise", id: "maudBack" }] },
      { id: "look", label: "Let her search us and treat our wounds", price: [{ v: "days", n: 1 }], gain: [{ v: "heal", n: 16 }] },
      { id: "wilf", label: "Sell her an arm; Wilf goes home too", without: "Sell her one of our arms", price: [{ v: "home" }], gain: [{ v: "containers", n: 1 }, { v: "promise", id: "wilfWrites" }] },
    ],
  },
  usher: {
    acts: [1],
    picture: "An old officer in a small boat, his great hat in front of him, looking up at us.",
    says: ["Low Fever, an officer of the Court, was put off his ship because he runs one degree too warm.", "In his boat lies the hammer of a Melk ship."],
    choices: [
      { id: "tow", label: "Tow him back to his ship", price: [{ v: "next", how: "seen" }], gain: [{ v: "promise", id: "usherAgain" }] },
      { id: "tea", label: "Warm him a day; ask about The Harrow", price: [{ v: "days", n: 1 }], gain: [{ v: "know", what: "weak" }] },
      { id: "gun", label: "Take the hammer; it falls on our hand", price: [{ v: "hurt", n: 7 }], gain: [{ v: "card", id: "sorryGun" }] },
    ],
  },
  knocking: {
    acts: [1],
    picture: "One of our containers, and two marks where somebody is knocking from the inside.",
    says: ["Somebody is hiding in one of our containers.", "They have eaten what was in it, and are knocking for more."],
    choices: [
      { id: "open", label: "Open it and write the container off", price: [{ v: "pay", n: 1 }], gain: [{ v: "person" }] },
      { id: "supper", label: "Feed them our blood through the wall", price: [{ v: "hurt", n: 6 }], gain: [{ v: "promise", id: "supperPaid" }] },
    ],
  },
  asleep: {
    acts: [1],
    picture: "A young Melk asleep over a long lance on its mount, and beside him a slate with sixteen marks.",
    says: ["A Melk sentry has fallen asleep at his lance.", "Nobody has relieved him for sixteen watches."],
    choices: [
      { id: "blanket", label: "Leave him a container of food and blankets", price: [{ v: "pay", n: 1 }], gain: [{ v: "promise", id: "blanketBack" }] },
      { id: "gun", label: "Spend the night unbolting his lance", price: [{ v: "next", how: "tired" }], gain: [{ v: "card", id: "nightWatchman" }] },
    ],
  },

  // Anywhere.
  rentedArm: {
    acts: [1, 2],
    picture: "A dock master with a clipboard, looking at our hand, which lies on his dock.",
    says: ["The crane of this dock is broken.", "The dock master wants to hire one of our arms."],
    choices: [
      { id: "hire", label: "Lend him an arm for some days", price: [{ v: "next", how: "tired" }], gain: [{ v: "containers", n: 2 }, { v: "promise", id: "armBack" }] },
      { id: "along", label: "Do two days' lifting; it builds muscle", price: [{ v: "days", n: 2 }], gain: [{ v: "further" }] },
    ],
  },
  ticking: {
    picture: "A missile stuck in our side, its tail still glowing, and some of ours at work on it.",
    says: ["A missile is stuck in our side and has not gone off.", "Its fuse is still burning."],
    choices: [
      { id: "pull", label: "Pull it out and keep the fuse", price: [{ v: "next", how: "wounded" }], gain: [{ v: "card", id: "stillTicking" }] },
      { id: "round", label: "Grow a new part round it", price: [{ v: "days", n: 2 }], gain: [{ v: "parts", family: "grown", rarity: "uncommon" }] },
      { id: "move", label: "Give up that rack; flood it with blood", price: [{ v: "racks", n: -1 }], gain: [{ v: "bloodMax", n: 10 }] },
    ],
  },
  vote: {
    picture: "The long passage down the middle of us, every second lamp out, and the crew sitting along the wall.",
    says: ["Our crew is worn out.", "Half of them want to stop, and half want to press on."],
    choices: [
      { id: "talk", label: "Stop for a day and sleep", price: [{ v: "days", n: 1 }], gain: [{ v: "next", how: "rested" }] },
      { id: "leave", label: "Let some go home; they leave their food", price: [{ v: "home" }], gain: [{ v: "containers", n: 2 }] },
      { id: "on", label: "Press on all night and save two days", price: [{ v: "next", how: "tired" }], gain: [{ v: "lights", n: 2 }] },
    ],
  },
  afloat: {
    acts: [2, 3],
    picture: "A pilot in a space suit, holding on to one of our fingers. There are two holes in our head.",
    says: ["The pilot who put two holes in us has lost his ship, and is holding on to our finger.", "He says that others are still in the wreck."],
    choices: [
      { id: "keep", label: "Search the wreck all night for the others", price: [{ v: "next", how: "tired" }], gain: [{ v: "person" }] },
      { id: "box", label: "Give him a container for what he knows", price: [{ v: "pay", n: 1 }], gain: [{ v: "know", what: "graveyard" }] },
    ],
  },

  // The Cordon.
  tableLaid: {
    acts: [2],
    picture: "A black ship with one long lit window. Behind it a table is laid, and nobody is there.",
    says: ["A ship of the Court, with the lights on and the table laid.", "The crew has deserted to Viviston."],
    choices: [
      { id: "eat", label: "Stay a day and eat their stores", price: [{ v: "days", n: 1 }], gain: [{ v: "heal", n: 20 }] },
      { id: "chair", label: "Tear out its command block; it cuts us", price: [{ v: "hurt", n: 8 }], gain: [{ v: "card", id: "captainsChair" }] },
    ],
  },
  dinner: {
    acts: [2],
    picture: "A black ship with one small window open and a candle in it. Our hand is holding a sealed letter.",
    says: ["A Bitaxi captain has sent us a sealed letter.", "She would rather talk to us than fight."],
    choices: [
      { id: "pudding", label: "Talk a day about The Winter Garden", price: [{ v: "days", n: 1 }], gain: [{ v: "know", what: "weak" }] },
      { id: "silver", label: "Steal her blade; she warns the others", price: [{ v: "next", how: "seen" }], gain: [{ v: "card", id: "goodSilver" }] },
      { id: "now", label: "Fight her for her cargo", price: [{ v: "fight", rank: "fight" }], gain: [{ v: "containers", n: 3 }] },
    ],
  },
  fairExchange: {
    acts: [2],
    picture: "Another ship like us in a cloud of dust, holding out her hands.",
    says: ["The Fair Exchange was grown like us.", "Sixty of her three hundred people are left, too few to work her heart."],
    choices: [
      { id: "sixty", label: "Take in all sixty, and their blood", price: [{ v: "racks", n: -2 }], gain: [{ v: "bloodMax", n: 16 }, { v: "heal", n: 16 }] },
      { id: "lend", label: "Swap one of our arms for hers", price: [{ v: "home" }], gain: [{ v: "parts", family: "grown", rarity: "rare" }] },
      { id: "pump", label: "Pump her heart all night for dock news", price: [{ v: "next", how: "tired" }], gain: [{ v: "know", what: "ports" }] },
    ],
  },
  directions: {
    acts: [2],
    picture: "Ten young people in a boat built for four. One has a map, and another is looking out ahead.",
    says: ["Ten young deserters ask us the way to Viviston.", "In the siege they closed the city's mirrors, and they can open them again."],
    choices: [
      { id: "tow", label: "Cover them with our body to Viviston", price: [{ v: "hurt", n: 10 }], gain: [{ v: "lights", n: 5 }] },
      { id: "swap", label: "Give them a container for a stolen weapon", price: [{ v: "pay", n: 1 }], gain: [{ v: "parts", family: "taken", rarity: "common" }] },
      { id: "one", label: "Make a cabin for a passenger of theirs", price: [{ v: "racks", n: -1 }], gain: [{ v: "person" }] },
    ],
  },
  school: {
    acts: [2],
    picture: "Children along the rail of a ship, one of them pointing up at us, and two warships behind.",
    says: ["A school ship of the Court lies here with a dead engine.", "The children have never seen a body like ours."],
    choices: [
      { id: "wave", label: "Wave to them, in sight of their escort", price: [{ v: "next", how: "seen" }], gain: [{ v: "promise", id: "register" }] },
      { id: "all", label: "Push them home all night, for food", price: [{ v: "next", how: "tired" }], gain: [{ v: "heal", n: 16 }] },
    ],
  },

  // The Shadow.
  pilot: {
    acts: [3],
    picture: "One of ours at the rail, shouting to a small boat a long way off.",
    says: ["A pilot from Viviston has come to guide us in.", "He is afraid of our arms, and keeps his distance."],
    choices: [
      { id: "fold", label: "Fold every arm until he comes aboard", price: [{ v: "next", how: "tired" }], gain: [{ v: "know", what: "weak" }] },
      { id: "shout", label: "Follow him through the wreckage, out of sight", price: [{ v: "hurt", n: 9 }], gain: [{ v: "next", how: "unseen" }] },
    ],
  },
  wages: {
    acts: [3],
    picture: "A man at a folding table on an empty deck, behind stacks of pay packets.",
    says: ["A Court paymaster has five containers of pay for the nine hundred men of Absolute.", "Nobody has come for it."],
    choices: [
      { id: "all", label: "Sign nine hundred times and take it all", price: [{ v: "days", n: 2 }], gain: [{ v: "containers", n: 5 }] },
      { id: "table", label: "Take a weapon from him; he reports us", price: [{ v: "next", how: "seen" }], gain: [{ v: "parts", family: "taken", rarity: "uncommon" }] },
    ],
  },
  eastSide: {
    acts: [3],
    picture: "A woman at a desk in the port office, talking. Behind her we are setting a container down on the pier.",
    says: ["Mrs. Adeyemi, who runs the docks of Viviston, has a captured weapon for us.", "To haul it out she needs the crews of five of the city's mirrors."],
    choices: [
      { id: "take", label: "Take it; five mirrors close without their crews", price: [{ v: "lights", n: -5 }], gain: [{ v: "parts", family: "taken", rarity: "rare" }] },
      { id: "send", label: "Let her keep it, and send food", price: [{ v: "pay", n: 2 }], gain: [{ v: "lights", n: 6 }] },
    ],
  },

  // The ones that come back.
  maudBack: {
    after: "sister",
    picture: "An old woman in a boat with her bag packed. Her left arm is a young man's.",
    says: ["Maud hires out arms, and we paid her for the one we had kept.", "She has seen ours idle, and wants to put them to work."],
    choices: [
      { id: "room", label: "Turn a rack into a cabin for her", price: [{ v: "racks", n: -1 }], gain: [{ v: "gain", id: "maud" }] },
      { id: "city", label: "Pay her way to Viviston's mirror crews", price: [{ v: "pay", n: 1 }], gain: [{ v: "lights", n: 5 }] },
    ],
  },
  wilfWrites: {
    after: "sister",
    orHome: true,
    picture: "A letter, and with it a photograph of one man outside a small house.",
    says: ["Wilf, the first of us to go home, has written.", "He has a body of his own again, and is lonely in it."],
    choices: [
      { id: "write", label: "Spend a day answering, all of us", price: [{ v: "days", n: 1 }], gain: [{ v: "promise", id: "wilfBack" }] },
      { id: "send", label: "Send him a container; he gives us blood", price: [{ v: "pay", n: 1 }], gain: [{ v: "heal", n: 18 }] },
    ],
  },
  wilfBack: {
    after: "wilfWrites",
    picture: "A man alone in a very small pod, close behind us.",
    says: ["Wilf, who went home and wrote to us, has come after us in a pod.", "He wants to work with us again."],
    choices: [
      { id: "place", label: "Turn a rack into a cabin for him", price: [{ v: "racks", n: -1 }], gain: [{ v: "gain", id: "wilf" }] },
      { id: "coat", label: "Send him ahead with cargo, to distract them", price: [{ v: "pay", n: 1 }], gain: [{ v: "next", how: "unseen" }] },
    ],
  },
  usherAgain: {
    after: "usher",
    picture: "A square ship of the Court across our way, and Low Fever at its one open shutter.",
    says: ["Low Fever, the Court officer we towed home, has orders to stop us.", "He would rather let us go, but he has to report something."],
    choices: [
      { id: "stop", label: "Let him hold us for a day", price: [{ v: "days", n: 1 }], gain: [{ v: "promise", id: "usherLast" }] },
      { id: "seize", label: "Give him a container to report as seized", price: [{ v: "pay", n: 1 }], gain: [{ v: "next", how: "unseen" }] },
    ],
  },
  usherLast: {
    after: "usherAgain",
    picture: "Low Fever in a small boat, wrapped in a blanket, with steam rising off him.",
    says: ["Low Fever, the Court officer we let stop us, has grown too warm for the Court and deserted.", "He is on his way to Viviston."],
    choices: [
      { id: "door", label: "Turn a rack into a warm cabin", price: [{ v: "racks", n: -1 }], gain: [{ v: "gain", id: "usher" }] },
      { id: "row", label: "Lend him an arm to open six mirrors", price: [{ v: "next", how: "tired" }], gain: [{ v: "lights", n: 6 }] },
    ],
  },
  supperPaid: {
    after: "knocking",
    picture: "The container somebody lived in, open and empty, with one floor plate loose.",
    says: ["The stowaway we fed through the wall of a container has left.", "Under its floor lie pieces of warships they had stolen."],
    choices: [
      { id: "under", label: "Take one; its owners are looking for it", price: [{ v: "next", how: "seen" }], gain: [{ v: "parts", family: "taken", rarity: "rare" }] },
      { id: "keep", label: "Make the container a cabin for somebody else", price: [{ v: "racks", n: -1 }], gain: [{ v: "person" }] },
    ],
  },
  blanketBack: {
    after: "asleep",
    picture: "A Raider across our way with its engines turned low, and a young Melk at the hatch.",
    says: ["The Melk sentry we left food and blankets now guards the way ahead.", "He does not want to fight us."],
    choices: [
      { id: "dark", label: "Rest a day until he looks away", price: [{ v: "days", n: 1 }], gain: [{ v: "next", how: "unseen" }, { v: "heal", n: 10 }] },
      { id: "coat", label: "Buy his spare lance for a container", price: [{ v: "pay", n: 1 }], gain: [{ v: "card", id: "niceGun" }] },
    ],
  },
  armBack: {
    after: "rentedArm",
    picture: "The dock master with his clipboard, and beside him a surgeon with her case open.",
    says: ["The dock master who hired our arm wants it again.", "He has brought his surgeon."],
    choices: [
      { id: "work", label: "Let his surgeon rebuild an arm; it bleeds", price: [{ v: "hurt", n: 8 }], gain: [{ v: "further" }] },
      { id: "sell", label: "Lend him the arm again, for more", price: [{ v: "next", how: "tired" }], gain: [{ v: "containers", n: 3 }] },
    ],
  },
  register: {
    after: "school",
    picture: "A grey-haired woman in a small boat, holding up one hand to us. A book lies on the table beside her.",
    says: ["The children of the Court we waved to have run away to Viviston, and work its mirrors.", "Their teacher wants to go to them."],
    choices: [
      { id: "ashore", label: "Take her there, with food for them", price: [{ v: "pay", n: 1 }], gain: [{ v: "lights", n: 6 }] },
      { id: "tea", label: "Have her teach us for a day", price: [{ v: "days", n: 1 }], gain: [{ v: "further" }] },
    ],
  },
} as const satisfies Record<string, Signal>

export type SignalId = keyof typeof SIGNALS
