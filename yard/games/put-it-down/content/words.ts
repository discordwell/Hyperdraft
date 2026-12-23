// Every word of this world that a player reads: the names, what the pages say, and how each verb of the run is said. A card's text and an
// artifact's are made from their verbs, so a number is written once, where the rules read it.

import type { Artifact, Hands } from "../../../packages/run/src/index.ts";
import { runVerbs, tongue, verb } from "../../../packages/run/src/index.ts";
import type { Piano } from "../fight/cards.ts";
import { CARDS, FIGHT_VERBS } from "../fight/cards.ts";
import { ARTIFACTS } from "./artifacts.ts";

const RUN_VERBS = runVerbs({
  gold: (n) => `Save ${n} minutes`, pay: (n) => `Takes ${n} minutes`, heal: (n) => `Get ${n} health back`, mend: (p) => `Get ${p}% of your health back`, hurt: (n) => `Lose ${n} health`,
  healthMax: (n) => (n < 0 ? `Lose ${-n} max health` : `Get ${n} max health`), card: (name, n, up) => `Get ${n === 1 ? "" : `${n} `}${name}${up ? "+" : ""}`,
  remove: (n) => (n === 1 ? "Take a card out of your deck" : `Take ${n} cards out of your deck`), upgrade: (n) => (n === 1 ? "Upgrade a card" : `Upgrade ${n} cards`), copy: () => "Copy a card of your deck",
  gain: (name) => `Get ${name}`, artifact: () => "Find an artifact", offer: (n) => `${n} more card to choose from after a fight`, price: (p) => `Open doors take ${-p}% less time`,
}, { gold: 0.25, healthMax: 2, leastMax: 15, low: { under: 0.4, times: 1.6 }, artifact: 18, remove: 6, upgrade: 7, copy: 5, offer: 8, price: 15 });

/** What an artifact bends for the fight: a number of `book.numbers.rules` that the fight reads (fight/door.ts). */
const bends = (rule: string, says: (n: number) => string, each: number) => verb<{ readonly n: number }>({ rule: (r, p) => void (r[rule] = (r[rule] ?? 0) + p.n), words: (p) => says(p.n), worth: (p) => p.n * each });

export const VERBS = {
  ...RUN_VERBS, ...FIGHT_VERBS,
  further: bends("far", (n) => `Every slide counts ${n === 1 ? "1 place" : `${n} places`} more`, 7),
  hand: bends("cards", (n) => `Draw ${n} more card each turn`, 16),
  his: bends("his", (n) => `He has ${n} more strength each turn`, 16),
  hers: bends("hers", (n) => `She has ${n} more strength each turn`, 16),
  tied: bends("straps", (n) => `Both hold ${n} more, every turn`, 18),
  lidHis: bends("lidHis", (n) => `His end weighs ${n} more`, -9),
  lidHers: bends("lidHers", (n) => `Her end weighs ${n} more`, -9),
};

export const NAMES: Readonly<Record<string, string>> = {
  heave: "Heave", brace: "Brace", shove: "Shove", hoist: "Hoist", startle: "Boo", foot: "Foot Against It",
  andup: "And Up", overto: "Over to You", shoulder: "Shoulder In", geton: "Get On Then", toolbox: "Toolbox", upstairs: "That Goes Up Too", aside: "Stand Back",
  middle: "In the Middle", play: "Play Something", quiet: "Quiet Now", three: "On Three", drop: "Let It Drop", ease: "Ease It Down", lend: "Give Me a Hand",
  seesaw: "Seesaw", wax: "Floor Wax", again: "And Again", shake: "Give It a Shake", counter: "Counterweight", through: "Coming Through", prop: "Crate Under It", straps: "Double Straps",
  gotit: "I've Got It", tune: "Keep Playing", aswere: "As We Were", allgot: "All You've Got", myback: "Never Mind My Back",
  longway: "Long Way Down", rock: "To and Fro", round: "Round Again", near: "Near Enough", second: "Just for a Second", worn: "Already Scratched",
  grip: "New Grip", stuck: "Stuck Key",
  oil: "Oil Tin", cage: "Birdcage", rice: "Sack of Rice", webbing: "Spare Webbing", gloves: "Rubber Gloves", watch: "A Lent Watch",
  door: "The Narrow Door", tuner: "The Blind Tuner", soup: "Soup for Two",
};
export const GROUP_NAMES: Readonly<Record<string, string>> = { lunch: "Lunch", school: "No School Today", recital: "She Used to Play", rules: "House Rules", moving: "Also Moving", party: "It Would Look So Nice Here", meeting: "The House Meeting", lift: "The Lift" };
/** The kinds of stop on the map, and what each holds. */
export const STOPS = {
  fight: { name: "Somebody", says: "Wants it put down." }, hard: { name: "The whole floor", says: "All of one mind. One of them has something for you to take up afterwards." }, shop: { name: "An open door", says: "Somebody who wants company. What is on the table takes as long as you sit there." },
  rest: { name: "Nobody home", says: "The one place to put it down and mean nothing by it." }, unknown: { name: "Unknown", says: "Somebody is there. You see who when you come to it." }, find: { name: "A thing to take up", says: "Since you are going up anyway." }, boss: { name: "The lift", says: "It is broken. It opens all the same." },
} as const;
export const RESTS: Readonly<Record<string, string>> = { sit: "Sit down", mend: "Mend your things" };

/** The map: its name, which way it runs (`up`, `down` or `across`), and the title of the page between two acts. */
export const WAY = { name: "The building", runs: "up", seam: "Further up" } as const;
/** The last page's title. */
export const ENDINGS = { won: "Thirteen floors up", lost: "It stays here" };
/** A card picked out of the deck: the question, what comes of it, and the button. */
export const PICKS = {
  remove: { ask: "Which key comes out?", gone: "Gone for the rest of the run.", take: "Take it out" },
  upgrade: { ask: "Which key is tuned?", gone: "Better for the rest of the run.", take: "Tune it" },
  copy: { ask: "Which one do you want two of?", gone: "One more like it in your deck.", take: "Copy it" },
};
/** How each kind of card is played. */
export const KINDS = { strike: "Played at one of them.", move: "Played at one end of the piano.", trick: "Played anywhere.", burden: "Takes a place in your hand and can't be played." };
/** Why a rest or a choice can't be taken, by the verb of it that can't be done now. */
export const SHUT: Readonly<Record<string, string>> = {
  pay: "There is no time for it.", hurt: "You don't have the health for it.", healthMax: "You don't have the health for it.", heal: "You are not hurt.", mend: "You are not hurt.",
  remove: "You have no card to spare.", upgrade: "None of your cards gets better.", gain: "You have it already.",
};

export const words = tongue<Hands & Piano>({
  verbs: VERBS, cards: CARDS, artifacts: ARTIFACTS as Readonly<Record<string, Artifact>>, names: NAMES,
  phrases: { when: { fightWon: () => "After each fight" }, rest: (says) => `At a rest you can also: ${says}`, unplayable: "It can't be played." },
  weigh: { often: { fightWon: 6 }, energy: 3, dead: 6, fit: 0.7, partners: 4, rest: 0.25 },
});
