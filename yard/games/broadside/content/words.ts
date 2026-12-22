// Every sentence in the game. Verbs are said here once each; no other file holds a line a player reads.

import type { EVENTS } from "./events.ts";
import type { Moment } from "./numbers.ts";
import type { DriverWords, FightWords, ItemWords } from "../fight/index.ts";
import { K } from "../fight/numbers.ts";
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
  card: (name, n) => (n > 1 ? `Add ${n} ${name} cards to your deck` : `Add ${name} to your deck`),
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
// The verbs of the fight. "It" is the ship that is honked at.

const times = (n: number): string => (n === 2 ? "twice" : `${n} times`);
const harder = (n: number): string => (n === 2 ? "double" : n === 3 ? "triple" : `${n} times as hard`);

export const FIGHT_WORDS: FightWords = {
  hit: (n, by) => (by === 1 ? `Hits for ${n}` : `Hits for ${n}, ${times(by)}`),
  near: (by) => `Door to door it hits ${harder(by)}`,
  tally: (n) => `${n} more for each ship you passed before it`,
  wait: (n) => `${n} more for each turn it waited here`,
  spill: (n) => `${n} more for each card at the wheel`,
  run: (by) => `Hits for as far as you have driven this turn${by === 1 ? "" : `, ${times(by)}`}`,
  drill: (n) => `Each hit makes all your honks ${n} louder this fight`,
  again: (always) => (always ? "Always honks twice" : "Honks again if both sides honked"),
  push: (n) => `Shoves it ${n}`,
  crash: (by) => `If it crashes, that hits ${harder(by)}`,
  pile: (n) => `Each crash it makes adds ${n} for each space to every later crash this fight`,
  spin: (all) => (all ? "Turns every ship you pass right round, and its course too" : "Turns the first ship you pass right round, and its course too"),
  burst: (n) => `Where your drive ends, it shoves every ship within ${K.NEAR} away by ${n}`,
  heavy: (n) => `Stays. Everything you shove goes ${n} farther`,
  save: (by) => `Stays. What your bumpers stop is added to your next honk${by === 1 ? "" : `, ${times(by)}`}`,
  stare: (n) => `Draw ${many(n, "card")} for each driver that aims at you`,
  bumper: (n) => `Bumper ${n}`,
  grow: (n) => `Grows by ${n} each turn`,
  burn: (n) => `Burn ${n}`,
  kindle: (n) => `${n} more for each ship that is burning`,
  spread: (n) => `So does every ship within ${n} of it`,
  bellows: (by) => `${by === 2 ? "Doubles" : "Triples"} its burn`,
  flash: (by) => `Hits for all the burn on it${by === 1 ? "" : `, ${times(by)}`}`,
  reload: (both) => (both ? "Stays. Whatever honks is loaded again" : "Stays. What honks on this side is loaded again"),
  far: () => "This side reaches twice as far",
  cones: (n, every) => `Off the back: a cone every ${every === 1 ? "space" : `${every} spaces`}. A cone hits for ${n}`,
  tar: (by) => `Stops it. On your next turn you hit it ${harder(by)}`,
  keep: (wide) => (wide ? "Stays. What you leave on the road stays, twice as wide" : "Stays. What you leave on the road stays there"),
  smoke: () => "Off the back: no honk crosses it, and a ship that touches it cannot honk",
  prow: (by) => `On the front. Stays. Crashing into a ship hits ${harder(by)} and costs you nothing`,
  tow: (all) => (all ? "Hooks every ship you pass and tows them to where you end" : "Hooks the first ship you pass and tows it to where you end"),
  mute: (all) => (all ? "It cannot honk this turn" : "The side you hit cannot honk this turn"),
  answer: (by) => `Stays. When this side is hit, it honks back${by === 1 ? "" : `, ${times(by)}`}`,
  once: () => "Once a fight",
  wheel: (words) => `At the wheel: ${words}`,
  top: (n) => `Top speed ${n} higher this fight`,
  skid: () => "End up facing any way you like",
  back: () => "Drive your course, then all the way back",
  draw: (n) => `Draw ${many(n, "card")}`,
  bend: (n) => (n === 1 ? "Steer sharper" : `Steer sharper, ${times(n)}`),
  gas: (n) => (n === 1 ? "Go faster or slower" : `Go faster or slower, ${times(n)}`),
  leak: (n) => `Lose ${n} hull if this is in hand at the end of a turn`,
  loud: (n) => `All your honks are ${n} louder this fight`,
  bumpers: (n) => `Get a bumper all round that stops ${n}`,
  hand: (n) => `Draw ${n} more ${n === 1 ? "card" : "cards"} each turn`,
  sides: (n) => `Your left and right sides hold ${n} more`,
  trunk: (n) => `Your back holds ${n} more`,
  keel: () => "Going fast no longer widens your turns",
  hot: (n) => `Every card that hits also burns ${n}`,
  spark: () => "A burning ship that is wrecked throws its burn on every ship within 4",
  parade: (n) => `Pass 3 ships in one drive and you draw ${n} more next turn`,
  bell: (n) => `The first card at the wheel each turn draws ${n === 1 ? "a card" : `${n} cards`}`,
};

/** What each driver does. "You" is the student; it hits its friends just as hard. */
export const DRIVER_WORDS: DriverWords = {
  ahead: (reach, hit) => `Honks ahead at everything in line within ${reach}, for ${hit}`,
  sides: (reach, hit) => `Honks both ways at every ship it passes within ${reach}, for ${hit}`,
  oneSide: (reach, hit) => `Honks at every ship it passes within ${reach}, for ${hit}: from its left side one turn, from its right side the next`,
  everyOther: () => "Its sides are open every other turn",
  stands: (reach, hit) => `Drives one turn. The next it is parked, and hits every ship within ${reach} for ${hit}`,
  touch: (hit) => `Hits every ship it touches for ${hit}`,
  follows: (hit) => `Follows you wherever you go, and crashes into you for ${hit}. Brake, and it hurts itself: ${K.CRASH} for each space it had left`,
  drops: (hit) => `Drops bottles. One hits any ship that touches it for ${hit}`,
  cover: () => "Takes every honk meant for a ship behind it",
  straight: () => "Never turns",
  heavy: () => "Too heavy to shove, and a crash hurts it half as much",
  left: () => "Is left behind when the ship in front is wrecked",
};

/** The item on Gloria's clipboard, one a fight. */
export const ITEM_WORDS: ItemWords = {
  spot: () => "End a turn in the parking spot",
  cones: () => "Drive between the two cones",
  line: () => "End a turn at the white line, and don't cross it",
  pass: (who, left) => `Pass the ${who} door to door, with your ${left ? "left" : "right"} side`,
  by: (turn) => `By turn ${turn}`,
};

// ---------------------------------------------------------------------------
// The sentences around the verbs.

export const PHRASES: Phrases = {
  when: {
    gained: () => "",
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

export const END_WORDS = { won: "You are through.", lost: (name: string) => `Sunk by ${name.replace(/^The /, "the ")}.` } as const;

/** What the buttons say. */
export const BUTTONS = {
  pass: (pays: { readonly gold: number; readonly hull: number } | null) => (pays ? `Take none: gain ${pays.gold} gold, mend ${pays.hull} hull` : "Take none"),
  decline: (n: number) => (n > 1 ? "Take none" : "Leave it"),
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
  hook: "You're taking your driving test in a battleship.",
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
  /** Over each half of a page that offers both. */
  half: { cards: "One card", artifacts: "One artifact" },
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
  /** What it gives at the wheel, whatever else it says. */
  wheel: { turn: "At the wheel: steer sharper.", thrust: "At the wheel: go faster or slower." },
  costs: (n: number) => `Costs ${n}.`,
} as const;

export const FIGHT_PAGE = {
  end: { title: "End turn", line: "You drive and honk. Then they do." },
  draw: { title: "To draw", line: "What you will draw. When it runs out, the discarded cards are shuffled back in." },
  gone: { title: "Discarded", line: "Cards you have played or let go." },
} as const;

/** What the fight's board says beside its pictures and numbers. */
export const BOARD_WORDS = {
  side: { port: "Left side", starboard: "Right side", bow: "Front", stern: "Back", helm: "Wheel" },
  turn: (n: number) => `Turn ${n}`,
  /** From a turn on, drivers hit harder each turn. */
  louder: (n: number) => `They hit +${n}`,
  /** Why a hit counts for more, after its "×2". */
  close: "door to door",
  aims: "aims at you",
  tar: "stopped",
  burn: (n: number) => `Takes ${n} when it sets off, then 1 less each turn`,
  /** Hits that no card made. */
  from: { small: "Your small horns", ram: "Crash", crash: "Crash", mine: "Cones and bottles", fire: "Fire", spark: "Fire" },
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
  wheel: { name: "The wheel", forms: ["the wheel"], short: "Any card can go to the wheel instead of a side. It buys a sharper turn or more speed, for this turn." },
  bumper: { name: "Bumper", forms: ["[Bb]umper"], short: "Stops that much harm to its side of the ship. It stays until it is used up." },
  burn: { name: "Burn", forms: ["[Bb]urns?"], short: "A ship loses that much hull before it drives, and then burns 1 less." },
  crash: { name: "Crash", forms: ["crash(?:es)?", "[Cc]rashing"], short: `A ship that is shoved and cannot go on takes ${K.CRASH} for each space that was left, and so does the ship it hit, which is shoved on by the rest. If you drive into one, it takes as much as you have driven, and you take ${K.RECOIL} and stop.` },
  shove: { name: "Shove", forms: ["[Ss]hoves?"], short: "Moves a ship away from you, and the course it had planned moves with it." },
  aims: { name: "Aims at you", forms: ["[Aa]ims? at you"], short: "Its honk would hit you where your drive ends. Until then you hit it double." },
  "door-to-door": { name: "Door to door", forms: ["[Dd]oor to door"], short: "So near that a honk hits double. If it has a gun on that side, it honks back." },
  stays: { name: "Stays", forms: ["Stays"], short: "It is not used up by honking. It keeps its place in that side." },
} as const satisfies Record<string, { readonly name: string; readonly forms: readonly string[]; readonly short: string }>;
