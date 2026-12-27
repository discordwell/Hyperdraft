// Every word of this world that a player reads: the names, what the pages say, and how each verb of the run is said. A
// card's text and a piece of clothing's are made from their verbs, so a number is written once, where the rules read it.

import type { Artifact, Hands } from "../../../packages/run/src/index.ts";
import { runVerbs, tongue, verb } from "../../../packages/run/src/index.ts";
import type { Work } from "../fight/cards.ts";
import { CARDS, FIGHT_VERBS } from "../fight/cards.ts";
import type { GearHands, Slot } from "./gear.ts";
import { GEAR, gearVerb } from "./gear.ts";
import { HERO, PARTNER, RIVAL } from "./who.ts";

const RUN_VERBS = runVerbs({
  gold: (n) => `Get $${n}`, pay: (n) => `Pay $${n}`, heal: (n) => `Get ${n} patience back`, mend: (p) => `Get ${p}% of your patience back`, hurt: (n) => `Lose ${n} patience`,
  card: (name, n, up) => `Get ${n === 1 ? "" : `${n} `}${name}${up ? "+" : ""}`,
  remove: (n) => (n === 1 ? "Take a card off your roster" : `Take ${n} cards off your roster`), upgrade: (n) => (n === 1 ? "Promote a card" : `Promote ${n} cards`),
  price: (p) => `Everything at a closing-down sale costs ${-p}% less`, rests: (p) => `Lying down gives ${p}% more patience`,
}, { gold: 0.25, low: { under: 0.4, times: 1.6 }, remove: 6, upgrade: 7, price: 15, rests: 10 });

/** What a piece bends for the fight: a number of `book.numbers.rules` that the fight reads (fight/door.ts). */
const bends = (rule: string, says: (n: number) => string, each: number) => verb<{ readonly n: number }>({ rule: (r, p) => void (r[rule] = (r[rule] ?? 0) + p.n), words: (p) => says(p.n), worth: (p) => p.n * each });

export const VERBS = {
  ...RUN_VERBS, ...FIGHT_VERBS, piece: gearVerb,
  louder: bends("louder", (n) => `Whenever you hand somebody hours, hand over ${n} more`, 10),
  thicker: bends("thicker", (n) => `Whenever you shrug, shrug off ${n} more`, 8),
  ready: bends("ready", (n) => `Begin each fight shrugging off ${n}`, 2),
  early: bends("early", (n) => `Draw ${n} more card on the first turn of a fight`, 6),
};

export const NAMES: Readonly<Record<string, string>> = {
  ask: "Could You Maybe", shrug: "Shrug", note: "Sticky Note", otherlawn: "The Other Lawn", reply: "Reply All", sowhat: "So What", nap: "Nap", lunch: "Long Lunch", allhands: "All-Hands Meeting", street: "The Whole Street",
  visor: "Golf Visor", helmet: "Old Bike Helmet", beret: "Red Beret", fleece: "Fleece Vest", robe: "Bathrobe", jacket: "Work Jacket", chinos: "Pressed Chinos", track: "Track Pants", overalls: "Overalls",
  boat: "Boat Shoes", runners: "Running Shoes", boots: "Rubber Boots", golf: "One Golf Glove", driving: "Driving Gloves", dish: "Dish Gloves",
  accounts: "Somebody from Accounts", mirror: "The Mirrored Elevator", movers: "Forty Boxes", clipboard: "The Girl with the Clipboard", voice: "The Voice in the Elevator",
};
/** The places on him, as the pages say them. */
export const SLOT_NAMES: Readonly<Record<Slot, string>> = { head: "Head", torso: "Torso", pants: "Pants", feet: "Feet", gloves: "Gloves" };
/** The building a fight is in. */
export const GROUP_NAMES: Readonly<Record<string, string>> = {
  lawn: "Two Lawns", recoveryroom: "The Recovery Room", slides: "Consulting, Second Floor", kitchen: "The Office Kitchen", study: "The Study Room", errands: "The Run Club's Office", golfhouse: "The House on the Golf Course", homeoffice: "The House with the Home Office", sauna: "The House with the Sauna", lunch: "Lunch with Dad",
  lawoffice: "The Law Office", nightdesk: "The Night Desk", garage: "The Garage", longtable: "The Long Table", thesis: "The Doctorate Office", penthouse: "The Penthouse", triplex: "The Triplex", retreat: "The Writing Retreat", thirteenth: "The Thirteenth Car Wash", villa: "The Retirement Villa",
  studio: "The Podcast Studio", glassfloor: "The Glass Floor", corridor: "The Corridor", boathouse: "The Boathouse", places: "The Kindergarten Office", members: "The Members' Club", heights: "Marina Heights", breakfast: "Second Breakfast", screens: "Eight Screens", sleeplab: "The Sleep Lab",
  quiet: "The Quiet Floor", tower: "The Tower", gala: "The Charity Run", summit: "The Summit", waiting: "The Waiting List", pool: "The Apartment with the Pool", garden: "The Garden on the Roof",
  rooflawn: "The Lawn on the Roof", plsfix: "Pls Fix", smalltable: "The Very Small Table", calmvoice: "The Calm Voice", posted: "Keep Me Posted", lighthouse: "The House Where the Light Is Always On",
};
/** The kinds of stop on the map, and what each holds. */
export const STOPS = {
  fight: { name: "Office", says: "Strivers, at their desks since six." }, hard: { name: "Luxury apartment", says: "Somebody higher up, at home. There is always something to wear in the closet." },
  shop: { name: "Closing-down sale", says: "Cards for sale, and one of yours can go home for good." }, rest: { name: "A couch", says: "Lie down, or give one of your cards feedback, which promotes it." },
  unknown: { name: "Elevator", says: "Somebody is in it, and has thirty floors." }, boss: { name: "The last building", says: "Whoever the others get up early for." },
} as const;
export const RESTS: Readonly<Record<string, string>> = { lie: "Lie down", feedback: "Give somebody feedback" };

/** The map: its name, which way it runs, and the title of the page between two acts. */
export const WAY = { name: "The calendar", runs: "across", seam: "The night bus" } as const;
/** What every boss who has been beaten says to him, and why there is a next city (under.md, 2026-12-27). */
/** What somebody posts who has just signed (the story's own lines, letter 692). */
const POSTS = [
  `Thrilled to announce that I'm mowing ${HERO}'s lawn.`, `Some personal news. I work for ${HERO} now.`, "He never told me what the goal was. That's leadership.",
  `I asked ${HERO} for feedback. He was asleep. Powerful.`, `${HERO} said 'sure'. I'm still processing that.`, "Nobody tells you how heavy a sign is. Here's what I learned.", "Unpopular opinion: lawns. Agree?",
] as const;
/** The post of the last who signed. Where a run begins in the list is a matter of who signed first in it. */
export const postOf = (signed: readonly string[]): string => POSTS[([...(signed[0] ?? "")].reduce((n, c) => n + c.charCodeAt(0), 0) + signed.length) % POSTS.length]!;
/** What she says as he gets on for the first time. */
export const FIRST_RIDE = `${PARTNER}: "You're in slippers."`;
/** The tag on his shirt, and what the two say of it in the last picture (letter 692). */
export const TAG = { word: "Trainee", asks: `${PARTNER}: "Who's this?"`, says: `${HERO}: "The trainee."` } as const;
export const MENTOR = "\"You have to meet my mentor. I'll make an intro.\"";
/**
 * The last page. The owner, 2026-12-27: "he's happy, watching reels in bed with his girlfriend, and the strivers are
 * mowing his lawn." The first page is the same room on a Saturday at seven in the morning, with one mower outside.
 */
export const ENDINGS = {
  won: { title: "Saturday, 11:40", says: `${HERO} and ${PARTNER} are watching a reel. It is ${RIVAL}, filming himself mowing ${HERO}'s lawn.` },
  lost: { title: "\"Fine. I'll download the app.\"", says: `It is five in the morning. ${HERO} is up.` },
} as const;
/** A card picked off the roster: the question, what comes of it, and the button. */
export const PICKS = {
  remove: { ask: "Which one goes home for good?", gone: "\"I slept until ten. Is this allowed?\" Off your roster for the rest of the run.", take: "Send it home" },
  upgrade: { ask: "Which one gets promoted?", gone: "Better for the rest of the run.", take: "Promote it" },
  copy: { ask: "Which one do you want two of?", gone: "One more like it on your roster.", take: "Copy it" },
};
/** How each kind of card is played. */
export const KINDS = { hand: "Played on one of them.", room: "Played on the room." };
/** Why a rest or a choice can't be taken, by the verb of it that can't be done now. */
export const SHUT: Readonly<Record<string, string>> = {
  pay: "You don't have the money.", hurt: "You don't have the patience for it.", heal: "You have all your patience.", mend: "You have all your patience.",
  remove: "You have no card to spare.", upgrade: "None of your cards gets better.", piece: "You have it already.",
};
/** The owner's words for the rarities, 2026-12-27: "Rarity is white collar / executive / owner instead of common/uncommon/rare." The rules keep the kit's three. */
export const RARITIES: Readonly<Record<string, string>> = { starter: "From the first day", common: "White collar", uncommon: "Executive", rare: "Owner" };

export const words = tongue<Hands & Work & GearHands>({
  verbs: VERBS, cards: CARDS, artifacts: GEAR as Readonly<Record<string, Artifact>>, names: NAMES,
  phrases: { when: { fightWon: () => "After each fight" }, rest: (says) => `On a couch you can also: ${says}`, unplayable: "It can't be played." },
  weigh: { often: { fightWon: 14 }, energy: 3, dead: 6, fit: 0.7, partners: 4, rest: 0.25 },
});
