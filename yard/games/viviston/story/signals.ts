// Seventeen signals, and ten more that only come back because of what was chosen at one of them, and stand at a stop of their own (`Back`). Prices and gains are the
// verbs of `rules/run-verbs.ts`, so that each is said once, by its verb. Two are not there yet:
//   next: "wounded"  the next fight starts with one wound already open;
//   know             something the wiki can't tell you, shown from now on. `lifeboat`: all three people in the next escape
//                    pod, before the first is answered. `ports`: what every dock of this act wants. `graveyard`: what is lying
//                    in the next wreck field. `weak`: where the act's boss is thin, and the first hand on it there counts double.
//
// How they are told (asked for so, 2026-12-23): `says` is one sentence, two at the most: who or what is there and what they want. A choice says
// what you do ("you", never "we": decided by the lead, 2026-12-24), in eight words at the most, and one sees from it why it costs and gives what stands beside it. One that comes back says again
// who it is and what you did. Say the plain fact, no odd detail that has to be worked out, and no number that is neither needed nor gives a size
// one can picture (asked for so, 2026-12-23). `picture` is who or what is alongside, in a few words: it is read out for the painting, and stands on the page
// while there is none. The paintings show harbours; no sentence does. Whoever
// comes aboard by `person` is drawn from all who are still to be met, so nothing here may describe them. The reasons: story/REASONS.md.

import type { TakenId } from "./names.ts"
import type { ShipId } from "./ships.ts"
import { NEW_TALES } from "./signals-2.ts"
import { MORE_TALES } from "./signals-3.ts"
import type { PersonId } from "./people.ts"
import type { AboutKind } from "../rules/about.ts"

export type Use =
  | { readonly v: "cargo" | "pay" | "heal" | "hurt" | "bloodMax" | "racks" | "days" | "lights"; readonly n: number }
  | { readonly v: "card"; readonly id: TakenId }
  | { readonly v: "parts"; readonly family: "taken" | "grown" | null; readonly rarity: "common" | "uncommon" | "rare" | null; readonly n?: number }
  | { readonly v: "home" | "fuse" | "giveBack" }
  /** Somebody leaves her: whoever came aboard first, or this one. */
  | { readonly v: "off"; readonly id?: PersonId | "{who}" }
  | { readonly v: "further"; /** The part she took off a wreck last. */ readonly taken?: true }
  | { readonly v: "person"; /** So many ask, and one may come; one, if nothing is said. */ readonly n?: number }
  | { readonly v: "away"; readonly days: number; readonly whose: "strongest" | "chosen" | /** The hand it is about. */ "{uid}" }
  /** The hand it is about leaves her for good. */
  | { readonly v: "lose"; readonly id: "{part}" | "{best}"; readonly uid: "{uid}" }
  /** One arm more, for the rest of the run. */
  | { readonly v: "arm" }
  /** What comes only as she lands at Viviston, for the last battle. */
  | { readonly v: "landing"; readonly gives: readonly Use[] }
  /** Beside `away`: what that hand brings when it is back, one of these; or at once so much for its grip. */
  | { readonly v: "brings"; readonly gives: readonly (readonly Use[])[] }
  | { readonly v: "wins"; readonly per: number }
  | { readonly v: "wreck"; readonly foes: readonly (ShipId | "{foe}")[] }
  /** The event goes on at one of these pages (`inside`). A risk comes first, one time in `of`, and then nothing else of the choice comes. */
  | { readonly v: "leads"; readonly to: readonly string[] }
  | { readonly v: "risk"; readonly to: string; readonly of: number }
  | { readonly v: "gain"; readonly id: PersonId | "{left}" }
  | { readonly v: "fight"; readonly rank: "fight" | "hard" }
  | { readonly v: "next"; readonly how: "seen" | "tired" | "wounded" | "unseen" | "rested" }
  | { readonly v: "know"; readonly what: "lifeboat" | "ports" | "graveyard" | "weak" }
  | { readonly v: "promise"; readonly id: string }

/**
 * Whoever comes back because of a choice stands at a stop of the chart, seen from the first look at it, and never takes a signal's place (asked for so, 2026-12-24).
 * `when`: in the next act, or so many days later in this one. `at`: the kind of stop, the best first. She meets them there before the stop's own business: before a
 * fight, what they give holds for that very fight. `who` begins what the choice says before it is made ("Maud will be at a dock in act 2"), so it names nobody she has
 * not heard of; `line` is what the chart says at the stop: who it is and what you did.
 */
export type Back = { readonly when: "act" | number; readonly at: readonly [Where, ...Where[]]; readonly who: string; readonly line: string; /** Whoever goes home as a part is left behind: said there, for "News of Mirela in act 2" told nobody who she is (four readers, 2026-12-27). */ readonly leaves?: string }
type Where = "fight" | "hard" | "port" | "quiet" | "lifeboat" | "graveyard"

export type Choice = { readonly id: string; readonly label: string; readonly price: readonly Use[]; readonly gain: readonly Use[]; /** Only where the event is about one, or only where it is not (`about`). */ readonly needs?: AboutKind; readonly lacks?: AboutKind; /** It has happened, and nothing here can be passed by. */ readonly must?: true }
export type Signal = {
  readonly acts?: readonly number[]
  /** A page of the event of that name: only a choice there leads to it. */
  readonly inside?: string
  /** Comes only to somebody who has one: a part off a wreck, a container, a person aboard, or this very person. */
  readonly needs?: "taken" | "cargo" | "person" | PersonId
  /** Not before this day of the run. */
  readonly day?: number
  /** Only in a run that one of these ends: its painting shows that ship. */
  readonly last?: readonly string[]
  /** Or because somebody has gone home, anywhere: the first to go in a run is one of those that have this, and never the one of the run before (asked for so by the owner, 2026-12-27; it was always Wilf). */
  readonly orHome?: true
  /** What of this very run it is about, settled as she comes to it (rules/about.ts), and said by its name in the first sentence: `{who}`, and `{Who}` where a sentence begins with it. */
  readonly about?: readonly AboutKind[]
  readonly picture: string
  readonly says: readonly string[]
  /** What it says to whoever has nothing of the kind yet. */
  readonly plain?: readonly string[]
  readonly choices: readonly Choice[]
} & ({ readonly after?: undefined; readonly back?: undefined } | {
  /** Comes only because it was promised there. */
  readonly after: string
  readonly back: Back
})

export const SIGNALS = {
  // The Approach.
  sister: {
    acts: [1],
    picture: "A woman calling up to you, and one of yours answering her.",
    says: ["One of your arms is rented and was never returned.", "Its owner, Maud, has sent her surgeon to fetch it."],
    choices: [
      { id: "own", label: "Pay Maud what the arm costs", price: [{ v: "pay", n: 2 }], gain: [{ v: "bloodMax", n: 6 }, { v: "promise", id: "maudBack" }] },
      { id: "look", label: "Let her look for it and treat you", price: [{ v: "days", n: 1 }], gain: [{ v: "heal", n: 16 }, { v: "further" }] },
      { id: "wilf", label: "Sell her one of your arms", price: [{ v: "home" }], gain: [{ v: "cargo", n: 1 }] },
    ],
  },
  usher: {
    acts: [1],
    picture: "An old officer, alone, looking up at you.",
    says: ["Low Fever, an officer of the Court, has a fever, and his own ship threw him out for it.", "He is adrift beside a broken Bitaxi ship and wants to go back."],
    choices: [
      { id: "tow", label: "Tow him back to his ship", price: [{ v: "days", n: 1 }], gain: [{ v: "next", how: "unseen" }, { v: "promise", id: "usherAgain" }] },
      { id: "tea", label: "Nurse him a day; ask what lies ahead", price: [{ v: "days", n: 1 }], gain: [{ v: "know", what: "ports" }, { v: "know", what: "weak" }, { v: "heal", n: 16 }] },
      { id: "gun", label: "Leave him; cut the blade off the wreck", price: [{ v: "hurt", n: 5 }], gain: [{ v: "card", id: "sorryGun" }] },
    ],
  },
  knocking: {
    acts: [1],
    needs: "cargo",
    picture: "One of your containers, and two marks where somebody is knocking from the inside.",
    says: ["Somebody is hiding in one of your containers.", "It was the one with your rations, and they are knocking for more."],
    choices: [
      { id: "open", label: "Open it and write the container off", price: [{ v: "pay", n: 1 }], gain: [{ v: "gain", id: "claire" }, { v: "promise", id: "claireAsked" }] },
      { id: "supper", label: "Feed them your blood through the wall", price: [{ v: "hurt", n: 6 }], gain: [{ v: "bloodMax", n: 10 }, { v: "promise", id: "supperPaid" }] },
    ],
  },
  asleep: {
    acts: [1],
    picture: "A young Melk asleep over a long lance on its mount.",
    says: ["A Melk sentry has fallen asleep at his lance.", "Nobody has come to relieve him for days."],
    choices: [
      { id: "blanket", label: "Leave him a container of rations and blankets", price: [{ v: "pay", n: 1 }], gain: [{ v: "next", how: "unseen" }, { v: "promise", id: "blanketBack" }] },
      { id: "gun", label: "Spend a day unbolting his lance", price: [{ v: "days", n: 1 }], gain: [{ v: "card", id: "nightWatchman" }] },
    ],
  },

  // Anywhere.
  rentedArm: {
    acts: [1, 2],
    picture: "A dock master with a clipboard, looking at your hand.",
    says: ["The crane of this dock is broken.", "The dock master wants to rent one of your arms."],
    choices: [
      { id: "hire", label: "Lend him an arm for some days", price: [{ v: "away", days: 3, whose: "strongest" }], gain: [{ v: "cargo", n: 2 }, { v: "promise", id: "armBack" }] },
      { id: "along", label: "Do two days' lifting; it builds muscle", price: [{ v: "days", n: 2 }], gain: [{ v: "further" }, { v: "next", how: "rested" }] },
    ],
  },
  ticking: {
    picture: "A missile stuck in your side, its tail still glowing, and some of yours at work on it.",
    says: ["A missile is stuck in your side and has not gone off.", "Its fuse is still burning."],
    choices: [
      { id: "pull", label: "Pull it out and keep the fuse", price: [{ v: "next", how: "wounded" }], gain: [{ v: "card", id: "stillTicking" }] },
      { id: "round", label: "Grow a new part around it", price: [{ v: "days", n: 1 }], gain: [{ v: "parts", family: "grown", rarity: "uncommon" }] },
      { id: "move", label: "Give up that cubicle; fill it with blood", price: [{ v: "racks", n: -1 }], gain: [{ v: "bloodMax", n: 10 }] },
    ],
  },
  vote: {
    picture: "Some of your crew in the long passage down the middle of you. Every other lamp is out.",
    says: ["Your crew is worn out.", "Half of them want to stop, and half want to press on."],
    choices: [
      { id: "talk", label: "Stop for a day and sleep", price: [{ v: "days", n: 1 }], gain: [{ v: "next", how: "rested" }, { v: "next", how: "rested" }, { v: "heal", n: 10 }] },
      { id: "leave", label: "Let some go home; they pay their passage", price: [{ v: "home" }], /* whoever goes is the worst of the deck, so it is hardly a price (asked for so, 2026-12-23) */ gain: [{ v: "cargo", n: 1 }] },
      { id: "on", label: "Press on all night and save two days", price: [{ v: "next", how: "tired" }], gain: [{ v: "lights", n: 2 }, { v: "next", how: "unseen" }] },
    ],
  },
  afloat: {
    acts: [2, 3],
    picture: "A pilot in a space suit, holding on to one of your fingers.",
    says: ["A pilot of the siege has lost his ship, and is holding on to your finger.", "He says that others are still in the wreck."],
    choices: [
      { id: "keep", label: "Stay a day and search the wreck", price: [{ v: "days", n: 1 }], gain: [{ v: "person" }] },
      { id: "box", label: "Give him a container for what he knows", price: [{ v: "pay", n: 1 }], gain: [{ v: "know", what: "ports" }, { v: "know", what: "graveyard" }, { v: "know", what: "weak" }] },
    ],
  },

  // The Cordon.
  tableLaid: {
    acts: [2],
    picture: "A ship with one long lit window, and nobody behind it.",
    says: ["The crew of this Court ship has deserted to Viviston.", "Everything is still aboard."],
    choices: [
      { id: "eat", label: "Stay a day and eat their stores", price: [{ v: "days", n: 1 }], gain: [{ v: "heal", n: 20 }, { v: "next", how: "rested" }] },
      { id: "chair", label: "Tear out its command block; it cuts you", price: [{ v: "hurt", n: 8 }], gain: [{ v: "card", id: "captainsChair" }] },
    ],
  },
  dinner: {
    acts: [2],
    picture: "Your hand with a letter, and a ship with one small window lit.",
    says: ["Poy Ty Ruy, who leads the Bitaxi in this siege, would rather talk to you than fight."],
    choices: [
      { id: "pudding", label: "Talk a day about what lies ahead", price: [{ v: "days", n: 1 }], gain: [{ v: "know", what: "weak" }, { v: "next", how: "unseen" }] },
      { id: "silver", label: "Steal her escort's shears; they warn the others", price: [{ v: "next", how: "seen" }], gain: [{ v: "card", id: "tinOpener" }] },
      { id: "maps", label: "Buy her maps of a shorter way", price: [{ v: "pay", n: 2 }], gain: [{ v: "lights", n: 3 }] },
    ],
  },
  fairExchange: {
    acts: [2],
    picture: "Another ship like you, holding out her hands.",
    says: ["The Fair Exchange was grown like you.", "Sixty of her three hundred people are left, too few to work her heart."],
    choices: [
      { id: "sixty", label: "Take in all sixty, and their blood", price: [{ v: "racks", n: -2 }], gain: [{ v: "bloodMax", n: 20 }, { v: "heal", n: 16 }] },
      { id: "lend", label: "Swap one of your arms for hers", price: [{ v: "home" }, { v: "pay", n: 2 }], gain: [{ v: "parts", family: "grown", rarity: "rare" }] },
      { id: "pump", label: "Give her some blood for dock news", price: [{ v: "hurt", n: 6 }], gain: [{ v: "know", what: "ports" }, { v: "know", what: "lifeboat" }, { v: "know", what: "graveyard" }] },
    ],
  },
  directions: {
    acts: [2],
    picture: "Ten young people, close together, one of them with a map.",
    says: ["Ten young deserters ask you the way to Viviston.", "They guarded it for the siege, and know every guard post."],
    choices: [
      { id: "tow", label: "Cover them with your body to Viviston", price: [{ v: "hurt", n: 10 }], gain: [{ v: "lights", n: 5 }] },
      { id: "swap", label: "Give them a container for a stolen weapon", price: [{ v: "pay", n: 1 }], gain: [{ v: "parts", family: "taken", rarity: "uncommon" }, { v: "next", how: "unseen" }] },
      { id: "one", label: "Make a cabin for a passenger of theirs", price: [{ v: "racks", n: -1 }], gain: [{ v: "person" }] },
    ],
  },
  school: {
    acts: [2],
    picture: "Children looking up at you, one of them pointing.",
    says: ["A school ship of the Court is adrift with a dead engine.", "The children have never seen a body like yours."],
    choices: [
      { id: "wave", label: "Wave to them, in sight of their escort", price: [{ v: "next", how: "seen" }], gain: [{ v: "promise", id: "register" }] },
      { id: "all", label: "Let a hand push them home, for food", price: [{ v: "away", days: 3, whose: "chosen" }], gain: [{ v: "heal", n: 16 }, { v: "cargo", n: 2 }] },
    ],
  },

  // The Shadow.
  pilot: {
    acts: [3],
    picture: "One of yours shouting to a small ship a long way off.",
    says: ["A pilot from Viviston has come to guide you in.", "He is afraid of your arms, and keeps his distance."],
    choices: [
      { id: "fold", label: "Fold every arm until he comes aboard", price: [{ v: "next", how: "tired" }], gain: [{ v: "know", what: "weak" }, { v: "lights", n: 2 }] },
      { id: "shout", label: "Follow him through the wreckage, out of sight", price: [{ v: "hurt", n: 9 }], gain: [{ v: "next", how: "unseen" }, { v: "next", how: "unseen" }] },
    ],
  },
  wages: {
    acts: [3],
    picture: "A paymaster of the Court, and behind him nine hundred cells of pay that nobody has fetched.",
    says: ["A paymaster of the Court has brought the pay for a warship's crew.", "The whole crew has deserted, and nobody comes to fetch it."],
    choices: [
      { id: "all", label: "Sign for each of them; take it all", price: [{ v: "days", n: 2 }], gain: [{ v: "cargo", n: 5 }] },
      { id: "table", label: "Take a weapon from him; he reports you", price: [{ v: "next", how: "seen" }], gain: [{ v: "parts", family: "taken", rarity: "rare" }] },
    ],
  },
  eastSide: {
    acts: [3],
    picture: "A tall, very strong woman with gray hair and one machine eye, arms folded. Behind her you are setting a container down.",
    says: ["Jennifer Holdstal, who defends Viviston, has a captured weapon for you.", "To haul it out she needs the fighters of five districts."],
    choices: [
      { id: "take", label: "Take it; five districts lose their fighters", price: [{ v: "lights", n: -5 }], gain: [{ v: "parts", family: "taken", rarity: "rare" }, { v: "further" }] },
      { id: "send", label: "Let her keep it, and arm six districts", price: [{ v: "pay", n: 2 }], gain: [{ v: "lights", n: 6 }] },
    ],
  },

  // The ones that come back.
  claireAsked: {
    after: "knocking",
    needs: "claire",
    back: { when: "act", at: ["fight", "hard"], who: "The Court", line: "The Court, which wants Claire back." },
    picture: "A white ship of the Court with its door open and a long gangway down to you. Claire stands at your end of it with her mop.",
    says: ["The Court asks for its princess Claire back.", "It has named a price, and it will pay it."],
    choices: [
      { id: "over", label: "Hand her over", price: [{ v: "off", id: "claire" }], gain: [{ v: "cargo", n: 5 }, { v: "next", how: "unseen" }] },
      { id: "deny", label: "Say she is not here; she hates lying", price: [{ v: "days", n: 1 }], gain: [{ v: "next", how: "unseen" }, { v: "next", how: "unseen" }, { v: "next", how: "unseen" }] },
      { id: "speak", label: "Let her answer them herself", price: [{ v: "next", how: "seen" }], gain: [{ v: "lights", n: 6 }] },
    ],
  },
  maudBack: {
    after: "sister",
    back: { when: "act", at: ["port", "quiet", "graveyard"], who: "Maud", line: "Maud, whose arm you paid for." },
    picture: "An old woman with her bag packed. Her left arm is a young man's.",
    says: ["Maud rents out arms, and you paid her for the one you had kept.", "She has seen yours idle, and wants to put them to work."],
    choices: [
      { id: "room", label: "Turn a cubicle into a cabin for her", price: [{ v: "racks", n: -1 }], gain: [{ v: "gain", id: "maud" }, { v: "cargo", n: 2 }] },
      { id: "city", label: "Pay her way to the resistance in Viviston", price: [{ v: "pay", n: 1 }], gain: [{ v: "lights", n: 5 }] },
    ],
  },
  wilfWrites: {
    after: "sister",
    orHome: true,
    back: { when: "act", at: ["quiet", "port", "graveyard"], leaves: "Wilf of your crew goes home. You'll hear from him", who: "A letter from Wilf", line: "A letter from Wilf, the first of your crew to go home." },
    picture: "A letter, and with it a photograph of one man outside a small house.",
    says: ["Wilf, the first of your crew to go home, has written.", "He has a body of his own again, and is lonely in it."],
    choices: [
      { id: "write", label: "Spend a day writing back", price: [{ v: "days", n: 1 }], gain: [{ v: "next", how: "rested" }, { v: "promise", id: "wilfBack" }] },
      { id: "send", label: "Send him a container; he gives you blood", price: [{ v: "pay", n: 1 }], gain: [{ v: "heal", n: 24 }] },
    ],
  },
  wilfBack: {
    after: "wilfWrites",
    back: { when: "act", at: ["lifeboat", "quiet", "graveyard"], who: "Wilf", line: "Wilf, whose letter you answered." },
    picture: "A man alone in a very small pod.",
    says: ["Wilf, who went home and wrote to you, has come after you in a pod.", "He wants to work with you again."],
    choices: [
      { id: "place", label: "Turn a cubicle into a cabin for him", price: [{ v: "racks", n: -1 }], gain: [{ v: "gain", id: "wilf" }] },
      { id: "coat", label: "Send him ahead with cargo, to distract them", price: [{ v: "pay", n: 1 }], gain: [{ v: "next", how: "unseen" }, { v: "next", how: "unseen" }] },
    ],
  },
  usherAgain: {
    after: "usher",
    back: { when: "act", at: ["fight", "hard"], who: "Low Fever", line: "Low Fever, the officer you towed home." },
    picture: "A square ship of the Court, and Low Fever at its one open shutter.",
    says: ["Low Fever, the Court officer you towed home, has orders to stop you.", "He would rather let you go, but he has to report something."],
    choices: [
      { id: "stop", label: "Let him hold you for a day", price: [{ v: "days", n: 1 }], gain: [{ v: "next", how: "rested" }, { v: "promise", id: "usherLast" }] },
      { id: "seize", label: "Give him a container to report as seized", price: [{ v: "pay", n: 1 }], gain: [{ v: "next", how: "unseen" }, { v: "next", how: "unseen" }] },
    ],
  },
  usherLast: {
    after: "usherAgain",
    back: { when: "act", at: ["quiet", "lifeboat", "graveyard"], who: "Low Fever", line: "Low Fever, the officer you let stop you." },
    picture: "Low Fever in a small pod, wrapped in a blanket, with steam rising off him.",
    says: ["Low Fever, the Court officer you let stop you, has deserted.", "He is on his way to Viviston, where the Court has filled the jails."],
    choices: [
      { id: "door", label: "Turn a cubicle into a cabin for him", price: [{ v: "racks", n: -1 }], gain: [{ v: "gain", id: "usher" }, { v: "next", how: "unseen" }] },
      { id: "row", label: "Lend him an arm to break six jails open", price: [{ v: "away", days: 4, whose: "strongest" }], gain: [{ v: "lights", n: 6 }] },
    ],
  },
  supperPaid: {
    after: "knocking",
    back: { when: 3, at: ["quiet", "graveyard", "port"], who: "The stowaway's container", line: "The container of the stowaway you fed." },
    picture: "A container, open and empty, with one floor plate loose.",
    says: ["The stowaway you fed through the wall of a container has left.", "Under its floor lies what they took along from the Court."],
    choices: [
      { id: "under", label: "Take it; the Court is looking for it", price: [{ v: "next", how: "seen" }], gain: [{ v: "card", id: "sundayBest" }] },
      { id: "keep", label: "Make the container a cabin for somebody else", price: [{ v: "racks", n: -1 }], gain: [{ v: "person" }] },
    ],
  },
  blanketBack: {
    after: "asleep",
    back: { when: "act", at: ["fight", "hard"], who: "The sentry", line: "The sentry you left food and blankets." },
    picture: "A young Melk asleep at his post in two blankets, and behind him a row of ships standing on their tails.",
    says: ["The Melk sentry you left food and blankets now guards the way ahead.", "He is asleep again, in your blankets."],
    choices: [
      { id: "dark", label: "Rest a day, then slip past him", price: [{ v: "days", n: 1 }], gain: [{ v: "next", how: "unseen" }, { v: "heal", n: 10 }] },
      { id: "coat", label: "Leave a container for his spare lance", price: [{ v: "pay", n: 1 }], gain: [{ v: "card", id: "niceGun" }] },
    ],
  },
  armBack: {
    after: "rentedArm",
    back: { when: 3, at: ["port", "quiet", "graveyard"], who: "The dock master", line: "The dock master who rented your arm." },
    picture: "The dock master with his clipboard, and beside him a surgeon with her case open.",
    says: ["The dock master who rented your arm wants it again.", "He has brought his surgeon."],
    choices: [
      { id: "work", label: "Let his surgeon rebuild an arm; it bleeds", price: [{ v: "hurt", n: 8 }], gain: [{ v: "further" }] },
      { id: "sell", label: "Lend him the arm again, for more", price: [{ v: "away", days: 3, whose: "strongest" }], gain: [{ v: "cargo", n: 3 }] },
    ],
  },
  register: {
    after: "school",
    back: { when: "act", at: ["port", "quiet", "graveyard"], who: "The children's teacher", line: "The teacher of the children you waved to." },
    picture: "A gray-haired woman holding up one hand to you, a book beside her.",
    says: ["The children of the Court you waved to have run away to Viviston, and work its searchlights.", "Their teacher wants to go to them."],
    choices: [
      { id: "ashore", label: "Take her there, with rations for them", price: [{ v: "pay", n: 1 }], gain: [{ v: "lights", n: 6 }] },
      { id: "tea", label: "Have her teach you for a day", price: [{ v: "days", n: 1 }], gain: [{ v: "further" }, { v: "bloodMax", n: 5 }] },
    ],
  },
  ...NEW_TALES,
  ...MORE_TALES,
} as const satisfies Record<string, Signal>
/** Those that come back, by the signal they are met with. */
export type BackId = { [K in keyof typeof SIGNALS]: (typeof SIGNALS)[K] extends { readonly back: Back } ? K : never }[keyof typeof SIGNALS]

export type SignalId = keyof typeof SIGNALS
