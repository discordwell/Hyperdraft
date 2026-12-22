// Every sentence in the game. Verbs are said here once each; no other file holds a line a player reads.

import type { EVENTS } from "./events.ts";
import type { Moment } from "./numbers.ts";
import type { FightWords } from "../rules/stand-in.ts";
import type { RunWords } from "../rules/run-verbs.ts";
import type { Phrases } from "../rules/verbs.ts";

const many = (n: number, one: string, more = `${one}s`): string => (n === 1 ? `a ${one}` : `${n} ${more}`);
const nth = (n: number): string => ["", "", "second", "third", "fourth", "fifth", "sixth"][n] ?? `${n}th`;
/** "After a fight", "After every third fight". */
const after = (what: string) => (every: number): string => (every === 1 ? `After ${/^[aeiou]/.test(what) ? "an" : "a"} ${what}` : `After every ${nth(every)} ${what}`);
const when = (what: string) => (every: number): string => (every === 1 ? `When you ${what}` : `Every ${nth(every)} time you ${what}`);

// ---------------------------------------------------------------------------
// The verbs of the run.

export const RUN_WORDS: RunWords = {
  gold: (n) => `Gain ${n} gold`,
  pay: (n) => `Pay ${n} gold`,
  heal: (n) => `Mend ${n} hull`,
  repair: (percent) => (percent === 0 ? "Mends nothing" : `Mend ${percent}% of the hull`),
  hurt: (n) => `Lose ${n} hull`,
  hullMax: (n) => (n > 0 ? `Gain ${n} max hull` : `Lose ${-n} max hull`),
  card: (name) => `Add ${name} to your deck`,
  remove: (n) => `Remove ${many(n, "card")}`,
  upgrade: (n) => `Upgrade ${many(n, "card")}`,
  copy: (n) => `Copy ${many(n, "card")}`,
  draft: (rarity) => `Take one of three ${rarity === null ? "" : `${rarity} `}cards`,
  artifact: () => "Find an artifact",
  gain: (name) => `Gain ${name}`,
  fight: (rank) => (rank === "hard" ? "Win a hard fight" : "Win a fight"),
  offer: (n) => `Fights offer ${Math.abs(n) === 1 ? "one" : Math.abs(n)} ${n > 0 ? "more" : "less"} card`,
  price: (percent) => `Shops cost ${Math.abs(percent)}% ${percent < 0 ? "less" : "more"}`,
  repairs: (percent) => (percent <= -100 ? "Docks cannot mend the hull" : `Docks mend ${Math.abs(percent)}% ${percent < 0 ? "less" : "more"}`),
};

// ---------------------------------------------------------------------------
// The verbs of the stand-in fight. They go when it goes.

export const FIGHT_WORDS: FightWords = {
  hit: (n, times) => (times === 1 ? `Hit for ${n}` : `Hit for ${n}, ${times === 2 ? "twice" : `${times} times`}`),
  rake: (n) => `Hit every close foe for ${n}`,
  wake: (n) => `Hit for ${n} per step made this turn`,
  shield: (n) => `Gain ${n} guard`,
  aim: (n) => `Hits do ${n} more this fight`,
  mine: (n) => `Lay ${n} mines on a foe`,
  blast: (n) => `Hit for ${n} per mine on the foe`,
  helm: (n) => `Gain ${many(n, "step")}`,
  draw: (n) => `Draw ${many(n, "card")}`,
  power: (n) => `Gain ${n} energy`,
  once: () => "Once a fight",
  leak: (n) => `Lose ${n} hull if this is in hand at the end of a turn`,
  fire: (n, wide) => (wide >= 6 ? `Fires ${n} everywhere` : wide === 0 ? `Fires ${n} at one lane` : `Fires ${n}, ${2 * wide + 1} lanes wide`),
  brace: (n) => `Guards for ${n}`,
  energy: (n) => `Gain ${n} more energy each turn`,
  hand: (n) => `Draw ${n} more ${n === 1 ? "card" : "cards"} each turn`,
};

// ---------------------------------------------------------------------------
// The sentences around the verbs.

export const PHRASES: Phrases = {
  when: {
    gained: () => "At once",
    stop: after("stop"),
    fightWon: after("fight"),
    hardWon: after("hard fight"),
    cardTaken: when("take a card"),
    cardPassed: when("take no card"),
    cardRemoved: when("remove a card"),
    cardUpgraded: when("upgrade a card"),
    cardCopied: when("copy a card"),
    bought: when("buy something"),
    shop: when("enter a shop"),
    dock: when("dock"),
    event: when("meet something unknown"),
    actBegun: () => "When an act begins",
    fightBegun: () => "When a fight begins",
    turnBegun: (every) => (every === 1 ? "Each turn" : `Every ${nth(every)} turn`),
  } satisfies Record<Moment, (every: number) => string>,
  dock: (words) => `Docks can also do this: ${words}`,
  unplayable: "Cannot be played.",
};

/** What each event says, and what each of its choices is called. Prices and gains are said by their verbs. */
export const EVENT_WORDS: { readonly [E in keyof typeof EVENTS]: { readonly says: string; readonly choices: Readonly<Record<(typeof EVENTS)[E]["choices"][number]["id"], string>> } } = {
  wreck: { says: "A ship lies broken in two. Her strongroom is still shut.", choices: { dive: "Go in after it", strip: "Take her fittings" } },
  broker: { says: "\"I buy, I sell, I get rid of things.\"", choices: { clear: "Get rid of something", buy: "See what he has", sell: "Sell him some plating" } },
  raiders: { says: "Raiders are towing a prize home. They have seen you.", choices: { board: "Take it from them", ransom: "Pay to pass, and learn a trick" } },
  doctor: { says: "\"Sit down. This will only hurt the ship.\"", choices: { mend: "Pay for a proper job", graft: "Let him try something" } },
  gambler: { says: "He puts three cards on the table, face down.", choices: { wager: "Bet the ship", cheat: "Cheat" } },
  foundry: { says: "The furnaces are lit and nobody is watching them.", choices: { work: "Pay for the furnace", hire: "Hire the smith", burn: "Do it yourselves" } },
  shrine: { says: "Sailors leave things here for luck. Some of them are worth a lot.", choices: { lighten: "Leave something", rob: "Take something" } },
  convoy: { says: "A rich convoy, well guarded. The captain waves.", choices: { raid: "Attack", trade: "Trade" } },
};

/** The page between two acts: what ended, and why the next begins. */
export const SEAMS: readonly { readonly title: string; readonly says: string }[] = [
  { title: "The gate is open", says: "Behind it the charts are older, and nobody has marked the wrecks." },
  { title: "The Admiral is sunk", says: "His last order was to wake something. Go and see what." },
];

export const DOCK_WORDS: Readonly<Record<string, string>> = { repair: "Repair", refit: "Refit", overhaul: "Overhaul", temper: "Temper" };

export const END_WORDS = { won: "You are through.", lost: (name: string) => `Sunk by ${name}.` } as const;

/** What the buttons say. */
export const BUTTONS = {
  pass: (pays: { readonly gold: number; readonly hull: number } | null) => (pays ? `Take none: gain ${pays.gold} gold, mend ${pays.hull} hull` : "Take none"),
  decline: "Leave it",
  leave: "Sail on",
  back: "Go back",
  remove: "Remove a card",
  on: "Sail on",
} as const;

// ---------------------------------------------------------------------------
// What the page says around the rules. Short: a button is a word or two, and what it means is under the pointer.

/** A thing's name and the line under it when it is pointed at. */
export type Tip = { readonly title: string; readonly line: string };

export const TITLE_WORDS = {
  hook: "Where you stop decides who you hit, and who hits you.",
  go: "Continue",
  fresh: "New run",
  regular: { title: "Regular", line: "Foes hit softer. Between acts the whole hull is mended." },
  hard: { title: "Hard", line: "Foes hit as hard as they can. Between acts three quarters of the damage is mended." },
  /** A new run would end the saved one: the press must be made twice. */
  sure: "Give up the saved run?",
  yes: "Give it up",
  no: "Keep it",
} as const;

export const BAR_WORDS = {
  hull: { title: "Hull", line: "At 0 the ship sinks and the run ends. Docks mend it." },
  gold: { title: "Gold", line: "Shops take it, and some people you meet." },
  deck: { title: "Your deck", line: "Every card you own." },
  chart: { title: "The chart", line: "Every stop of this act." },
  artifacts: { title: "Artifacts", line: "What you have found." },
} as const satisfies Record<string, Tip>;

export const UNDO_WORDS = {
  word: "Undo",
  /** Why there is nothing to undo, on the button itself. */
  yet: "Nothing to undo",
  kept: "You saw something new",
  can: { title: "Undo", line: "Takes back the last thing you did." },
} as const;

export const CHART_WORDS = {
  /** Under the pointer, by the kind of stop. */
  kinds: {
    fight: "Beat them for gold and a card.",
    hard: "Harder. It also pays an artifact.",
    shop: "Buy cards and artifacts, or get rid of a card.",
    dock: "Mend the hull, or upgrade a card.",
    unknown: "Something happens. Now and then it is a fight or a shop.",
    find: "An artifact, for nothing.",
    boss: "The end of this act.",
  },
  gold: (lo: number, hi: number) => `${lo} to ${hi} gold`,
  cards: (n: number) => (n === 1 ? "one card" : `one of ${n} cards`),
  artifact: "an artifact",
  pays: (list: readonly string[]) => `Pays ${list.join(", ")}.`,
  far: "You can no longer get there.",
} as const;

export const OFFER_WORDS = {
  title: { opening: "Take one with you", fight: "Won", hard: "Won", boss: "Won", find: "Something in the water", event: null },
  card: "Take a card",
  artifact: "Take an artifact",
  gained: "Found",
  on: "Sail on",
} as const;

export const PICK_WORDS = {
  title: { remove: "Remove a card", upgrade: "Upgrade a card", copy: "Copy a card" },
  /** The button that does it, by what is being done. */
  doIt: { remove: "Remove", upgrade: "Upgrade", copy: "Copy" },
  left: (n: number) => (n > 1 ? `${n} to go` : ""),
  none: "Pick one to see it",
} as const;

export const SHOP_WORDS = { title: "Shop", sale: "Half price", poor: (n: number) => `${n} gold short`, removed: "Done here" } as const;

export const DOCK_PAGE = { title: "Dock", says: "One job, then you sail.", mends: (n: number) => `+${n}`, whole: "Nothing to mend" } as const;

export const PILE_WORDS = {
  deck: "Your deck",
  draw: "To draw",
  gone: "Discarded",
  artifacts: "Artifacts",
  chart: "The chart",
  close: "Close",
  empty: "Empty",
  /** The draw pile is shown sorted, never in its order. */
  shuffled: "Shown sorted, not in the order you will draw them",
  sort: { build: "Kind", cost: "Cost", name: "Name", taken: "Oldest" },
  upgrade: "Upgraded",
  most: "Fully upgraded",
  tap: "Tap a card to see it",
} as const;

export const CARD_WORDS = {
  rarity: { starter: "Starting card", common: "Common", uncommon: "Uncommon", rare: "Rare", curse: "Dead weight" },
  upgraded: (text: string) => `Upgraded: ${text}`,
  costs: (n: number) => `Costs ${n}.`,
} as const;

export const FIGHT_PAGE = {
  end: { title: "End turn", line: "Everyone moves, then everyone fires." },
  draw: { title: "To draw", line: "What you will draw. When it runs out, the discarded cards are shuffled back in." },
  gone: { title: "Discarded", line: "Cards you have played or let go." },
} as const;

/** The board that stands in for the fight. It goes when that goes. */
export const STAND_IN_WORDS = {
  turn: (n: number) => `Turn ${n}`,
  coming: (n: number) => (n > 0 ? `You lose ${n} hull` : "You lose nothing"),
  energy: { title: "Energy", line: "Cards cost it. It comes back each turn." },
  steps: { title: "Steps", line: "Each moves you a lane." },
  guard: { title: "Guard", line: "Takes hits before the hull does. Gone at your next turn." },
  aim: { title: "Aim", line: "Added to every hit you make this fight." },
  choose: "Choose a foe",
  poor: "Not enough energy",
} as const;

export const END_PAGE = {
  again: "Again",
  title: "Title",
  act: (act: string) => `Reached ${act}`,
  stops: "stops",
  fights: "fights won",
  hard: "hard fights won",
  bosses: "bosses sunk",
  turns: "turns",
  hullLost: "hull lost",
  gold: "gold earned",
  taken: "cards taken",
  removed: "removed",
  upgraded: "upgraded",
} as const;

/** What a step did, a line each, for the log and for a screen reader. */
export const LOG_WORDS = {
  gold: (n: number) => (n < 0 ? `Paid ${-n} gold.` : `Gained ${n} gold.`),
  hull: (n: number) => (n < 0 ? `Lost ${-n} hull.` : `Mended ${n} hull.`),
  hullMax: (n: number) => (n < 0 ? `Lost ${-n} max hull.` : `Gained ${n} max hull.`),
  added: (name: string) => `Added ${name}.`,
  removed: (name: string) => `Removed ${name}.`,
  upgraded: (name: string) => `Upgraded ${name}.`,
  artifact: (name: string) => `Gained ${name}.`,
  spoke: (name: string) => `${name} worked.`,
  fight: (name: string) => `Fighting ${name}.`,
  won: (name: string) => `Beat ${name}.`,
} as const;

/** The words of the rules, each with what it means: marked wherever a sentence uses one. */
export const TERM_WORDS = {
  hull: { name: "Hull", forms: ["hull"], short: "What the ship can take. At 0 she sinks and the run ends." },
  upgrade: { name: "Upgrade", forms: ["[Uu]pgrade[sd]?"], short: "A card can be upgraded once. Hold a right click on it, or press it long, to see what it becomes." },
  "hard-fight": { name: "Hard fight", forms: ["hard fights?"], short: "Stronger foes. It pays more gold and an artifact." },
  dock: { name: "Dock", forms: ["[Dd]ocks?"], short: "A stop where you mend the hull or upgrade a card." },
  // The stand-in fight's. They go when it goes.
  guard: { name: "Guard", forms: ["guard"], short: "Takes hits before the hull does. It is gone at your next turn." },
  step: { name: "Step", forms: ["steps?"], short: "Moves the ship one lane." },
  close: { name: "Close", forms: ["close foe"], short: "In your lane or the one beside it. Hits on a close foe do half as much again." },
  mine: { name: "Mine", forms: ["[Mm]ines?"], short: "At the end of your turn, each mine on a foe hits it for 1." },
  energy: { name: "Energy", forms: ["energy"], short: "Cards cost it. It comes back each turn." },
} as const satisfies Record<string, { readonly name: string; readonly forms: readonly string[]; readonly short: string }>;
