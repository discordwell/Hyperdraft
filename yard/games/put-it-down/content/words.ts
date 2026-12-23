// Every word of this world that a player reads: the names, what the pages say, and how each verb of the run is said. A card's text and an
// artifact's are made from their verbs, so a number is written once, where the rules read it.

import type { Artifact, Hands } from "../../../packages/run/src/index.ts";
import { runVerbs, tongue, verb } from "../../../packages/run/src/index.ts";
import type { Piano } from "../fight/cards.ts";
import { CARDS, FIGHT_VERBS } from "../fight/cards.ts";
import type { MarkRule } from "../../../packages/shell/src/ui/hand/marks.ts";
import { ARTIFACTS } from "./artifacts.ts";

// One word for each thing, here and wherever a player reads: a card is a key, to upgrade is to tune, health is the rungs of the two ladders,
// an artifact is a thing on the lid.
const keys = (n: number): string => (n === 1 ? "a key" : `${n} keys`);
export const rungs = (n: number): string => (n === 1 ? "1 rung" : `${n} rungs`);

const RUN_VERBS = runVerbs({
  gold: (n) => `Save ${n} minutes`, pay: (n) => `Takes ${n} minutes`, heal: (n) => `Get ${rungs(n)} back`, mend: (p) => `Get ${p}% of your rungs back`, hurt: (n) => `Break ${rungs(n)}`,
  healthMax: (n) => (n < 0 ? `Lose ${rungs(-n)} for good` : `Get ${n} more ${n === 1 ? "rung" : "rungs"} for good`), card: (name, n, up) => `Get ${n === 1 ? "" : `${n} `}${name}${up ? ", tuned" : ""}`,
  remove: (n) => `Take ${keys(n)} out of your deck`, upgrade: (n) => `Tune ${keys(n)}`, copy: () => "Copy a key of your deck",
  gain: (name) => `Get ${name}`, artifact: () => "Find a thing to take up", offer: (n) => `${n} more ${n === 1 ? "key" : "keys"} to choose from after a fight`, price: (p) => `Open doors take ${-p}% less time`,
}, { gold: 0.25, healthMax: 2, leastMax: 15, low: { under: 0.4, times: 1.6 }, artifact: 18, remove: 6, upgrade: 7, copy: 5, offer: 8, price: 15 });

/** What an artifact bends for the fight: a number of `book.numbers.rules` that the fight reads (fight/door.ts). */
const bends = (rule: string, says: (n: number) => string, each: number) => verb<{ readonly n: number }>({ rule: (r, p) => void (r[rule] = (r[rule] ?? 0) + p.n), words: (p) => says(p.n), worth: (p) => p.n * each });

export const VERBS = {
  ...RUN_VERBS, ...FIGHT_VERBS,
  further: bends("far", (n) => `Every slide counts ${n === 1 ? "1 place" : `${n} places`} more`, 7),
  hand: bends("cards", (n) => `Draw ${n} more ${n === 1 ? "key" : "keys"} each turn`, 16),
  his: bends("his", (n) => `He has ${n} more strength each turn`, 16),
  hers: bends("hers", (n) => `She has ${n} more strength each turn`, 16),
  tied: bends("straps", (n) => `Both hold ${n} more, every turn`, 18),
  calm: bends("bowl", (n) => `If a turn ends level, both have ${n} more strength in the next`, 9),
  slips: verb<{ readonly n: number; readonly tunes: number }>({ rule: (r, p) => void (r["cake"] = p.n), words: (p) => `At a slope of ${p.n} it slides off and is gone. Where nobody is home on floor 12 you can hand it in, and tune ${keys(p.tunes)}`, worth: (p) => p.tunes * 3 }),
  rides: bends("skate", (n) => `It lies at one end. Whoever slides away from there rides it to the other end, and that counts ${n} places more`, 4),
};

export const NAMES: Readonly<Record<string, string>> = {
  heave: "Heave", brace: "Brace", shove: "Shove", hoist: "Hoist", startle: "Boo", foot: "Foot Against It",
  andup: "And Up", overto: "Over to You", shoulder: "Shoulder In", geton: "Get On Then", toolbox: "Toolbox", upstairs: "That Goes Up Too", aside: "Stand Back",
  middle: "In the Middle", play: "Play Something", quiet: "Quiet Now", three: "On Three", drop: "Let It Drop", ease: "Ease It Down", lend: "Give Me a Hand",
  seesaw: "Seesaw", wax: "Floor Wax", again: "And Again", shake: "Give It a Shake", counter: "Counterweight", through: "Coming Through", prop: "Crate Under It", straps: "Double Straps",
  gotit: "I've Got It", tune: "Keep Playing", aswere: "As We Were", allgot: "All You've Got", myback: "Never Mind My Back",
  longway: "Long Way Down", rock: "To and Fro", round: "Round Again", near: "Near Enough", second: "Just for a Second", worn: "Already Scratched",
  grip: "New Grip", stuck: "Stuck Key",
  oil: "Oil Tin", cage: "Birdcage", rice: "Sack of Rice", webbing: "Spare Webbing", gloves: "Rubber Gloves", watch: "A Lent Watch", skate: "Skateboard", bowl: "Goldfish Bowl", cake: "The Cake",
  door: "The Narrow Door", tuner: "The Blind Tuner", soup: "Soup for Two", wedding: "The Wedding",
};
export const GROUP_NAMES: Readonly<Record<string, string>> = { lunch: "Lunch", school: "No School Today", recital: "She Used to Play", rules: "House Rules", moving: "Also Moving", shore: "Shore Leave", party: "It Would Look So Nice Here", meeting: "The House Meeting", lift: "The Lift" };
/** The kinds of stop on the map, and what each holds. */
export const STOPS = {
  fight: { name: "Somebody", says: "Wants it put down." }, hard: { name: "The whole floor", says: "All of one mind. One of them has something for you to take up afterwards." }, shop: { name: "An open door", says: "Somebody who wants company. What is on the table takes as long as you sit there." },
  rest: { name: "Nobody home", says: "The one place to put it down and mean nothing by it." }, unknown: { name: "Unknown", says: "Somebody is there. You see who when you come to it." }, find: { name: "A thing to take up", says: "Since you are going up anyway." }, boss: { name: "The lift", says: "It is broken. It opens all the same." },
} as const;

/** The map: its name, which way it runs (`up`, `down` or `across`), and the title of the page between two acts. */
export const WAY = { name: "The building", runs: "up", seam: "Further up" } as const;
/** The last page's title. */
export const ENDINGS = { won: "Thirteen floors up", lost: "It stays here" };
/** A key picked out of the deck: the question, what comes of it, and the button. */
export const PICKS = {
  remove: { ask: "Which key comes out?", gone: "Gone for the rest of the run.", take: "Take it out" },
  upgrade: { ask: "Which key is tuned?", gone: "Better for the rest of the run.", take: "Tune it" },
  copy: { ask: "Which one do you want two of?", gone: "One more like it in your deck.", take: "Copy it" },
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

const says = (find: RegExp, glyph: string, text = "#"): MarkRule => ({ find, glyph, text: (m) => text.replace("#", m[1] ?? "1") });
/** What a key does, for a face too narrow for its words: a sign and the number, or two or three words where no number says it. `#` is the number found,
 * and the sign one of ../client/glyphs.tsx. */
export const MARKS: readonly MarkRule[] = [
  says(/end up (\d+)/, "up"), says(/Both ends up (\d+)/, "bothUp"), says(/(?:goes|end) down (\d+)/, "trade"), says(/change heights/, "swap", "swap"), says(/go back to where/, "back", "as before"),
  says(/drops to (\d+)/, "drop", "to #"), says(/end on the floor\./, "lay", "down"), says(/up by all that weighs/, "counter", "by weight"),
  says(/He holds (\d+)/, "hold"), says(/She holds (\d+)/, "hold"), says(/It holds (\d+) there/, "prop"), says(/both hold (\d+) more/, "straps", "+# hold"), says(/holds hers too/, "one", "for both"), says(/breaks no rung/, "soft", "no break"), says(/Break (?:his|her) top/, "crack", "a rung"),
  says(/gets? (\d+) strength(?! for)/, "arms"), says(/have (\d+) less/, "arms", "then -#"), says(/[Aa]ll the strength/, "lend", "all"),
  says(/goes (\d+) places/, "push"), says(/until something stops/, "push", "far"), says(/One lets go/, "startle", "one slides"), says(/Everybody on it lets go/, "shake", "all slide"), says(/Nothing falls off (?:his|her)/, "shut", "no fall"),
  says(/Put (?:a|(\d+)) crates? on/, "crate"), says(/floor gets on/, "mount", "all get on"), says(/does nothing this turn/, "still", "they wait"), says(/nobody (?:on it )?does anything/, "quiet", "if level"), says(/to the middle/, "middle", "one goes"),
  says(/it (\d+) less for each rung/, "note", "# a rung"), says(/it (\d+) less, and/, "notes", "# and up"), says(/it (\d+) less for each weight/, "hitBy", "# a weight"), says(/it (\d+) less\.$/, "note"),
  says(/for every 2 rungs broken every slide counts (\d+) places? more/, "worn", "+# a slide"), says(/slide counts (\d+) places? more(?! for)/, "far", "+#"), says(/counts (\d+) places more, a third/, "again", "+#"), says(/fall takes (\d+) more/, "high", "+# a rung"),
  says(/gets on again/, "round", "crates"), says(/slope of (\d+) or less/, "near", "# is level"), says(/can't be played/, "still", "no use"), says(/[Dd]raw (\d+)/, "draw"),
];
