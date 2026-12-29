// Every word of this world that a player reads: the names, what the pages say, and how each verb of the run is said. A card's text and an
// artifact's are made from their verbs, so a number is written once, where the rules read it.

import type { Artifact, Hands } from "../../../packages/run/src/index.ts";
import { runVerbs, tongue, verb } from "../../../packages/run/src/index.ts";
import type { Piano } from "../fight/cards.ts";
import { CARDS, FIGHT_VERBS } from "../fight/cards.ts";
import { ARTIFACTS } from "./artifacts.ts";
import { minutes } from "./says.ts";

// One word for each thing, here and wherever a player reads: a card is a key, to upgrade is to tune, health is the rungs of the two ladders,
// an artifact is a thing on the lid.
const keys = (n: number): string => (n === 1 ? "a key" : `${n} keys`);
export const rungs = (n: number): string => (n === 1 ? "1 rung" : `${n} rungs`);

const RUN_VERBS = runVerbs({
  gold: (n) => `Save ${minutes(n)}`, pay: (n) => `Takes ${minutes(n)}`, heal: (n) => `Get ${rungs(n)} back`, mend: (p) => `Get ${p}% of your rungs back`, hurt: (n) => `Break ${rungs(n)}`,
  healthMax: (n) => (n < 0 ? `Lose ${rungs(-n)} for good` : `Get ${n} more ${n === 1 ? "rung" : "rungs"} for good`), card: (name, n, up) => `Get ${n === 1 ? "" : `${n} `}${name}${up ? "+" : ""}`,
  remove: (n) => `Take ${keys(n)} out of your deck`, upgrade: (n) => `Tune ${keys(n)}`, copy: () => "Copy a key of your deck",
  gain: (name) => `Get ${name}`, artifact: () => "Find a thing to take up", offer: (n) => `${n} more ${n === 1 ? "key" : "keys"} to choose from after a fight`, price: (p) => `Open doors take ${-p}% less time`,
}, { gold: 0.25, healthMax: 2, leastMax: 15, low: { under: 0.4, times: 1.6 }, artifact: 18, remove: 6, upgrade: 7, copy: 5, offer: 8, price: 15 });

/** What an artifact bends for the fight: a number of `book.numbers.rules` that the fight reads (fight/door.ts). */
const bends = (rule: string, says: (n: number) => string, each: number) => verb<{ readonly n: number }>({ rule: (r, p) => void (r[rule] = (r[rule] ?? 0) + p.n), words: (p) => says(p.n), worth: (p) => p.n * each });

export const VERBS = {
  ...RUN_VERBS, ...FIGHT_VERBS,
  further: bends("far", (n) => `Every slide counts ${n === 1 ? "1 place" : `${n} places`} more`, 7),
  hand: bends("cards", (n) => `Draw ${n} more ${n === 1 ? "key" : "keys"} each turn`, 16),
  his: bends("his", (n) => `He carries ${n} more, every turn`, 16),
  hers: bends("hers", (n) => `She carries ${n} more, every turn`, 16),
  tied: bends("straps", (n) => `Both carry ${n} more, every turn`, 18),
  calm: bends("bowl", (n) => `After a turn in which you do not tip it, both carry ${n} more for one turn`, 9),
  slips: verb<{ readonly n: number; readonly tunes: number }>({ rule: (r, p) => void (r["cake"] = p.n), words: (p) => `At a slope of ${p.n} it slides off and is gone. Where nobody is home on floor 12 you can hand it in, and tune ${keys(p.tunes)}`, worth: (p) => p.tunes * 3 }),
  spare: bends("spare", (n) => `Some keys break rungs of yours. After each fight up to ${n === 1 ? "1 of those is" : `${n} of those are`} whole again`, 4),
  beats: bends("beat", (n) => `A key that counts the times there was music in this fight counts each as ${n + 1}`, 6),
  brings: bends("brings", (n) => `A fight begins with ${n === 1 ? "a crate" : `${n} crates`} at each end`, 8),
  seats: bends("cushion", () => "Whoever comes out of a door takes the middle seat, if nobody has it", 12),
  chairs: bends("chair", () => "Strength he does not need when a turn ends he has in the next one besides", 14),
  // Without the one less it won 5 runs of 100 too many by itself (384 on Hard, 12-28).
  keeps: verb<{ readonly n: number; readonly less: number }>({ rule: (r, p) => { r["stand"] = p.n; r["cards"] = (r["cards"] ?? 0) - p.less; }, words: (p) => `Keys you have not played stay in your hand, and you draw ${p.less} less each turn`, worth: () => 12 }),
  rides: bends("skate", (n) => `It lies at one end. The next slide or push away from the last two places there, a crate's too, takes it to the other end and counts ${n} places more`, 4),
};

/**
 * A name shows something, an object, a deed, a joke: what somebody would call out on a staircase. What the thing does stands below it. It is
 * changed only where it points the wrong way (the owner, 12-24, of another game's card: "I really don't understand how "sand the rails" reduces drag").
 */
export const NAMES: Readonly<Record<string, string>> = {
  heave: "Heave", brace: "Brace", shove: "Shove", hoist: "Hoist", startle: "Boo", foot: "Foot Against It",
  andup: "And Up", overto: "Over to You", seasick: "Seasick", geton: "Get On Then", toolbox: "One More Crate", upstairs: "That Goes Up Too", aside: "Stand Back",
  middle: "In the Middle", play: "Play Something", hum: "Hum Along", encore: "Encore", guilt: "Look What You Did", quiet: "Lullaby", three: "On Three", drop: "Let It Hang", ease: "Ease It Down", lend: "Give Me a Hand",
  seesaw: "Seesaw", wax: "Floor Wax", again: "And Again", shake: "Give It a Shake", counter: "Counterweight", through: "Coming Through", prop: "Crate Under It", straps: "Double Straps",
  inyougo: "In You Go", bestseat: "Best Seat in the House", yourback: "Put Your Back into It",
  afteryou: "After You", useful: "Make Yourself Useful", otherside: "Other Side, Please",
  heavier: "Heavier Than He Looks", racket: "What a Racket", nosaw: "Nobody Saw That", thatlldo: "That'll Do", whosnext: "Who's Next?", ifhegoes: "If He Goes, I Go",
  gotit: "I've Got It", tune: "Keep Playing", aswere: "As We Were", allgot: "All You've Got", myback: "Never Mind My Back",
  longway: "Mind Your Heads", rock: "To and Fro", round: "Round Again", near: "Near Enough", second: "Just for a Second", worn: "Already Scratched",
  grip: "New Grip", stuck: "Stuck Key",
  oil: "Oil Tin", cage: "Birdcage", rice: "Sack of Rice", webbing: "Spare Webbing", gloves: "Rubber Gloves", watch: "A Lent Watch", skate: "Skateboard", bowl: "Goldfish Bowl", cake: "The Cake", thermos: "Thermos", ladder: "Stepladder", sewing: "Toy Piano", truck: "Hand Truck", cushion: "Velvet Cushion", chair: "Deck Chair", stand: "Music Stand",
  door: "The Narrow Door", tuner: "The Blind Tuner", soup: "Soup for Two", wedding: "The Wedding", exam: "The Examination", dentist: "The Dentist", cards: "The Last Trick", echo: "The Echo", basket: "The Basket",
};
export const GROUP_NAMES: Readonly<Record<string, string>> = { lunch: "Lunch", recital: "She Used to Play", rules: "House Rules", hours: "Quiet Hours", running: "No Running", noon: "Not Before Noon", moving: "Also Moving", school: "No School Today", shore: "Shore Leave", party: "The Decorators", meeting: "The House Meeting", night: "Night Shift", lift: "Full Up", step: "Mind the Step",
  winks: "Forty Winks", lullaby: "A Lullaby", whisper: "Not So Loud", hammock: "The Hammock", tired: "Two Who Sleep", visit: "Visiting Hours", needs: "She Needs Her Rest", tiptoe: "On Tiptoe", naptime: "Nap Time",
  washing: "Washing Day", deck: "Swabbing the Deck", scales: "Wet Hands", hands: "All Hands", duet: "A Duet", corner: "The Corner" };
/** The kinds of stop on the map, and what each holds. The open door's line and the lift's are ../under.md's, word for word (12-24). */
export const STOPS = {
  fight: { name: "Somebody", says: "A fight: people who want it put down." }, hard: { name: "The whole floor", says: "A harder fight: people who are all of one mind." }, shop: { name: "An open door", says: "Somebody had a piano put down here. Keys and a thing for yours. Each takes some minutes." },
  rest: { name: "Nobody home", says: "You can mend broken rungs or tune a key here, for some of your minutes." }, unknown: { name: "Unknown", says: "Mostly somebody with an offer, sometimes a fight. You see who when you come to it." }, find: { name: "A thing to take up", says: "One thing to stand on the piano. It helps you in every fight from then on." }, boss: { name: "The lift", says: "The last fight before floor 14. The lift works, and people come out of it." },
} as const;

/** The last fight of the acts after the first, on the map and in its key. */
const LAST = [STOPS.boss, { name: "The corner", says: "The last fight before floor 27. The stairs are too narrow there to turn." }] as const;
/** What a kind of stop is called in an act, and what it holds. */
export const stopIn = (kind: string, act: number): { readonly name: string; readonly says: string } => (kind === "boss" ? (LAST[act - 1] ?? LAST[1]) : STOPS[kind as keyof typeof STOPS]);

/** The map: its name, and which way it runs (`up`, `down` or `across`). `seam`: the page between two acts, for whoever takes a step back. */
export const WAY = { name: "The building", runs: "up", seam: "The broken lift" } as const;
/** The title of the page after an act's last fight, and of the last page of a run: after the lift it is ../under.md's, word for word (12-24). */
export const ENDINGS = { won: ["Now it really is out of order", "Round the corner"], lost: "It stays here" } as const;
export const wonAt = (act: number): string => ENDINGS.won[act - 1] ?? ENDINGS.won[1];
/** A key picked out of the deck: the question, what comes of it, and the button. */
export const PICKS = {
  remove: { ask: "Which key comes out?", several: (n: number) => `Which ${n} keys come out?`, gone: "Gone for the rest of the run.", take: "Take it out" },
  upgrade: { ask: "Which key is tuned?", several: (n: number) => `Which ${n} keys are tuned?`, gone: "Better for the rest of the run.", take: "Tune it" },
  copy: { ask: "Which one do you want two of?", several: (n: number) => `Which ${n} do you want two of?`, gone: "One more like it in your deck.", take: "Copy it" },
};
/** How each kind of card is played. */
export const KINDS = { strike: "Played at one of them.", move: "Played at one end of the piano.", trick: "Played anywhere.", burden: "Takes a place in your hand and can't be played." };
/** Why a rest or a choice can't be taken, by the verb of it that can't be done now. */
export const SHUT: Readonly<Record<string, string>> = {
  pay: "There is no time for it.", hurt: "Too few rungs are left for it.", healthMax: "Too few rungs are left for it.", heal: "No rung is broken.", mend: "No rung is broken.",
  remove: "You have no key to spare.", upgrade: "None of your keys can be tuned.", gain: "You have it already.",
};

export const words = tongue<Hands & Piano>({
  verbs: VERBS, cards: CARDS, artifacts: ARTIFACTS as Readonly<Record<string, Artifact>>, names: NAMES,
  phrases: { when: { fightWon: () => "After each fight" }, rest: (says) => `Where nobody is home you can also: ${says}`, unplayable: "It can't be played." },
  weigh: { often: { fightWon: 6 }, energy: 3, dead: 6, fit: 0.7, partners: 4, rest: 0.25 },
});
