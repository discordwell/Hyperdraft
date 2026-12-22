// What the handbook says that the game itself does not: its headings, and the sentences around the run's numbers. A
// number comes in from the data the rules read; none is written here.

const percent = (share: number): number => Math.round(share * 100);
const range = (lo: number, hi: number): string => (lo === hi ? `${lo}` : `${lo} ${hi - lo === 1 ? "or" : "to"} ${hi}`);
const part = (share: number): string => ({ 1: "all", 0.75: "three quarters", 0.5: "half" })[share] ?? `${percent(share)}%`;
const list = (xs: readonly string[]): string => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`);

export const BOOK_WORDS = {
  title: "The Handbook",
  search: "Look something up",
  nothing: (what: string) => `Nothing here about "${what}".`,
  shelves: { words: "Words", stops: "Roadside", souvenirs: "Souvenirs", cards: "Cards" },
  back: "Back",
  close: "Close",
  /** On what comes later in a test: shut until it is asked for. */
  later: (road: string) => `Show the stops on ${road.replace(/^The /, "the ")}`,
  again: "Show the ones you only meet after another",
  costs: "Costs",
  gives: "Gives",
  tuned: "Tuned up",
  with: "Goes well with",
  see: "See also",
  asked: "People ask",
  from: "Where it comes from",
} as const;

export const PARTS = {
  run: "The test",
  stops: "Stops",
  fight: "In a fight",
  begins: "How a fight can begin",
  anyRoad: "Any road",
  again: "Seen before",
  tiers: { opening: "Yours at the start", plain: "Won, found and bought", event: "From somebody at the roadside", boss: "From the end of a road" },
  builds: { starter: "In every ship", guns: "Honking", helm: "Driving", guard: "Shoving", mines: "The road behind you", curse: "Tickets" },
} as const;

/** Names of pages that have none in the game. */
export const PAGE_NAMES = { difficulty: "Regular or Hard", none: "Take none", out: "Throw out", hullMax: "Max hull" } as const;

export const SAYS = {
  begin: (hull: number, gold: number) => `A test begins with ${hull} hull and ${gold} coins.`,
  crew: (n: number) => `After every fight you win, the crew repairs ${n}.`,
  between: (hard: number, regular: number) => `Between two roads ${part(hard)} of the damage is repaired on Hard, and ${part(regular)} of it on Regular.`,
  softer: (share: number) => `On Regular drivers hit for ${percent(1 - share)}% less.`,
  most: "The most hull you can have. Repairs stop there.",
  roads: (names: readonly string[]) => `A test has ${names.length} roads: ${list(names)}.`,
  rows: (n: number) => `A road is ${n} stops long, and then comes the boss.`,
  meets: (kinds: readonly { readonly name: string; readonly least: number; readonly most: number }[]) => `Whichever way you go, you meet ${list(kinds.map((k) => `${range(k.least, k.most)} ${k.name}`))}.`,
  rarity: (uncommon: number, rare: number, climb: number) => `About ${uncommon} in 100 of its cards are uncommon. A rare card has ${rare} chance in 100, and ${climb} more with every card you are shown, until one comes.`,
  rarer: (n: number) => `The chance of a rare card is ${n} in 100 higher here.`,
  fresh: "One of its cards is always of a kind your deck has least of.",
  instead: (gold: number) => `When there is no souvenir left to win, you get ${gold} coins instead.`,
  end: (n: number) => `You take one of ${n} rare cards, and one of the souvenirs that only the end of a road has.`,
  last: (road: string) => `The boss at the end of ${road.replace(/^The /, "the ")} ends the test.`,
  shelf: (cards: number, souvenirs: number, odd: number) => `It has ${cards} cards, ${souvenirs} souvenirs and ${odd} other thing. One card or souvenir is half price.`,
  prices: (common: number, uncommon: number, rare: number, souvenir: number, vary: number) => `A common card is about ${common} coins, an uncommon one ${uncommon}, a rare one ${rare}, a souvenir ${souvenir}. Each can be ${percent(vary)}% more or less.`,
  removal: (n: number, more: number) => `Throwing out a card is ${n} coins, one card a visit, and ${more} more each time you have done it.`,
  odd: (name: string, does: string, price: number) => `${name}: ${does} About ${price} coins.`,
  out: "The card leaves your deck for the rest of the test. A small deck brings its best cards back sooner.",
  bound: (names: readonly string[]) => `${list(names)} cannot be thrown out.`,
  one: "It does one job, and then you drive on.",
  odds: (kinds: readonly (readonly [string, number])[]) => `In 100 of these stops, ${list(kinds.map(([name, n]) => `${n} are ${name}`))}.`,
  oddsOf: { event: "somebody at the roadside", fight: "a fight", shop: "a gas station", find: "a gift shop" },
  choices: "Every choice costs something and gives something, and both are written on it. You can always drive on.",
  promised: "Whoever you will see again waits at the first roadside stop of the next road.",
  tuned: (roads: readonly (readonly [string, number])[]) => `Cards you are offered can be tuned up already: ${list(roads.map(([road, share]) => `${percent(share)} in 100 on ${road.replace(/^The /, "the ")}`))}.`,
  kept: "A souvenir works for the rest of the test. You can have as many as you find.",
  tickets: "A card that cannot be played. It takes a place in your hand.",
  undo: "What has shown you something new cannot be taken back: a card you drew, a stop you drove to.",
  tiers: {
    opening: "You choose one of three when a test begins.",
    plain: (price: number) => `A hard fight pays one, a gift shop gives one away, and a gas station sells them for about ${price} coins.`,
    boss: "You choose one of three at the end of a road.",
    event: "Somebody at the roadside has it.",
  },
  at: (stop: string) => `At the roadside: ${stop}.`,
  rank: (rarity: string, kind: string | null) => (kind === null ? `${rarity}.` : `${rarity}. ${kind}.`),
  road: (road: string | null) => (road === null ? "You can meet it on any road." : `You can meet it on ${road.replace(/^The /, "the ")}.`),
  who: (who: string, says: string) => `${who}: "${says}"`,
  choice: (name: string, price: string, gain: string) => `${name}. Costs: ${price} Gives: ${gain}`,
} as const;

/** What a player argues about, by the page it stands on. test/wiki.test.ts plays each answer. */
export const QUESTIONS = {
  hull: [{ id: "stop-wrecks", q: "Can a roadside stop wreck my ship?", a: "No. A choice that would cost all the hull you have cannot be chosen.", also: ["can I die at an event"] }],
  "max-hull": [{ id: "over-full", q: "Can I repair more than my max hull?", a: "No. What is left over is lost." }],
  dock: [{ id: "both-jobs", q: "Can I repair and tune up at the same garage?", a: "No. One job, then you drive on.", also: ["both at once"] }],
  upgrade: [{ id: "tune-twice", q: "Can I tune up a card twice?", a: "No. Once is all a card can take.", also: ["upgrade again"] }],
  roadside: [{ id: "just-leave", q: "Do I have to choose something?", a: "No. Drive on, and it costs you nothing.", also: ["can I skip an event"] }],
  "throw-out": [{ id: "dearer", q: "Does throwing out a card get more expensive?", a: "Yes, for the rest of the test, at every gas station. Cards you throw out anywhere else do not count.", also: ["remove cards price"] }],
} as const;
