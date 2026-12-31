// Only a few people still have to work, so he goes from city to city and signs up the ones who love it. The run
// is a Book for packages/run: what stands in it the game has, and what does not it has not (packages/run/README.md lists
// the parts). The fight stands behind `door` (../fight).

import type { Book, CardInDeck, PageRules, RunState } from "../../../packages/run/src/index.ts";
import { runOf } from "../../../packages/run/src/index.ts";
import { STARTER } from "../fight/cards.ts";
import { ALL, JOINS_PAGE, type JoinsAct, type JoinsAsk } from "../fight/joins.ts";
import { DUE, LATE } from "../fight/rules.ts";
import { type ChairsAct, type ChairsAsk, CHAIRS, CHAIRS_PAGE, mayCome } from "../fight/along.ts";
import type { Signed } from "../fight/door.ts";
import { door } from "../fight/door.ts";
import { GROUPS } from "../fight/people.ts";
import { NO_SHOP, map, moreOf, noShopAfter } from "./cities.ts";
import type { Encounter, EncounterSeen } from "./events.ts";
import { ENCOUNTER, meets } from "./events.ts";
import { further } from "./far.ts";
import type { GearAct, GearAsk, GearHands } from "./gear.ts";
import { CHART, DRESSING, GEAR, findAny, found } from "./gear.ts";
import type { Away, Due, Got, Later, MeetHands, Soon } from "./meet.ts";
import { asks, meetHands, settles } from "./meet.ts";
import { words } from "./words.ts";

/**
 * The run's opening, two screens: his Saturday and what he makes of it, and then the list he takes along. The owner's
 * story, 2026-12-27 (letter 699): on his fridge hangs a yellowed list, THIS WEEKEND; he takes it along on the first
 * morning, and that list is the deck.
 */
export const OPENING = ["Saturday, seven in the morning. Until yesterday, Doug was paid to hold that sign. The machines do nearly everything now, and only a few people still have to work. One of them, Bryce next door, is mowing already.", "If only a few people have to work, make it them. They are so good at it."];
export const FRIDGE = ["On his fridge hangs an old list: THIS WEEKEND. None of it is done.", "He takes it along. Somebody out there will do it for him."];

/**
 * What the run keeps for itself. `far`: how far he is (far.ts), for his picture and for nothing a page says. `bag`: the
 * pieces he has and does not wear. `signed`: everybody who has signed, in order, by who they are (fight/people.ts).
 * `crossed`: the cards he got rid of, which stay on his list crossed out (letter 699). `along`: who sits on his chairs, in
 * their order (fight/along.ts). `biggest`: the most hours that were handed over in one turn of it.
 * `bears`: whoever is along costs him patience as each fight begins (fight/people.ts `bearing`). A run begun before that, 28 December
 * 2026, has none of it, and goes on as it began. `met`: the random encounters of earlier runs, the longest ago first, so that what is new comes before
 * them. `later`: money agreed on in one that is still to come or to go, `settled`: what of it came or went with the last fight. `roams`: he stays on the
 * bus, and the next stop can be on any street. `asked`: how often somebody wanted to come along. `passed`: who wanted to come along and
 * was not taken: with three along he is not asked about them again. `soon`: what an encounter has bent for his next fight. `away`: whoever of his is
 * learning something for so many fights more, `back`: who came back from it with the last fight. `due`: what still comes after each of his next fights,
 * `got`: what of it came with the last one.
 */
export type Own = { /** The cards of those who started the last fight, whoever did the most hours in it first (fight/joins.ts `dayOff`); absent until there was one. */ started?: string[]; /** By how much The Long Thread is longer than it began; absent until it was played (fight/rules.ts `longer`). */ thread?: number; far: number; bag: string[]; signed: string[]; crossed: CardInDeck[]; along: string[]; biggest: number; bears?: boolean; met: string[]; later: Later[]; settled: { by: string; n: number }[]; roams: boolean; asked: number; passed: string[]; soon: Partial<Record<Soon, number>>; away: Away[]; back: string[]; due: Due[]; got: Got[]; /** Begun with the patience that the rooms of 30 December 2026 ask for (client/engine.ts). */ harder?: boolean; /** His people are cards of his list (fight/joins.ts), or sit on three chairs, as in a run begun before 30 December 2026 (fight/along.ts). */ people?: "cards" | "chairs" };
/** `bus`: the fight that begins now has the night bus outside. */
export type Mine = { readonly gold: true; readonly begin: "bus"; readonly own: Own; /** `lift`: what an unknown stop always is. */ readonly stop: "lift" | "ride"; readonly place: Encounter; readonly ask: GearAsk | ChairsAsk | JoinsAsk; readonly page: GearAsk | ChairsAsk | JoinsAsk | EncounterSeen; readonly act: GearAct | ChairsAct | JoinsAct; readonly hands: GearHands & MeetHands };

/** What a won fight adds to all there is to tell of the run. */
function told(own: Own, { signed, biggest, started, thread }: Signed): void {
  if (started !== undefined || own.started !== undefined) own.started = [...(started ?? [])];
  if (thread !== undefined) own.thread = (own.thread ?? 0) + thread;
  own.biggest = Math.max(own.biggest, biggest);
  own.signed.push(...signed);
}

/** The chairs' page, and whom he leaves standing there. */
const CHAIRS_ASKED: PageRules<ChairsAsk, Mine> = {
  ...CHAIRS_PAGE,
  act(w, a, at) {
    const { own } = w.s;
    if (a.do === "come" || a.do === "done") own.passed = [...new Set([...own.passed, ...at.from])].filter((who) => a.do !== "come" || who !== a.who);
    CHAIRS_PAGE.act(w, a, at);
  },
};

/** What stands on the list on his fridge, line by line. */
export { STARTER };

/** How much patience he has. What else Hard adds, from the third act on, is TUNE.hard (fight/joins.ts). */
export const PATIENCE = { hard: 60, regular: 130 } as const;

/** The fight's door, with what an encounter has bent for this one fight. */
const bent: typeof door = { ...door, start: (x) => door.start({ ...x, rules: Object.entries((x.own as Partial<Own> | undefined)?.soon ?? {}).reduce((r, [k, n]) => ({ ...r, [k]: (r[k] ?? 0) + n }), x.rules) }) };

export const book: Book<Mine> = {
  tongue: words, cards: ALL, groups: GROUPS, door: bent, map,
  starter: STARTER,
  numbers: {
    acts: 4, health: PATIENCE.hard,
    // `offer`, `price`, `rest` and `mends` are the run's. The others are the fight's own (fight/rules.ts), and what he wears may bend any of them.
    rules: { offer: 3, mends: 8, energy: 3, cards: 5, louder: 0, thicker: 0, ready: 0, early: 0, cans: 0, welcome: 0, comfy: 0, late: LATE, due: DUE, on: 3 },
    // More than 1 is Hard: what it adds from the third act on stands in fight/joins.ts `hard`. What they hand over for a step is the same on both.
    foeHits: { regular: 1, hard: 2 }, mend: { regular: 1, hard: 1 },
  },
  gold: { start: 30, won: { fight: [14, 20], hard: [26, 34], boss: [40, 50] } },
  // Nothing waits for a later act: a rare, a card with a plus, whoever is higher up and every piece of theirs can be met in the
  // first (the owner, 2026-12-27: "if you find a combo enabler early you can build your run around it").
  offers: { uncommon: { fight: 35, hard: 60 }, rare: { start: 4, climb: 2, hard: 8 }, boss: "rare", apart: true, upgraded: [0.1, 0.1, 0.25, 0.4] },
  shop: {
    price: { card: { common: 28, uncommon: 42, rare: 70 }, vary: 0.1, sale: 0.5 },
    shelf: { common: 2, uncommon: 2, rare: 1 }, removal: { price: 25, more: 15 },
  },
  artifacts: GEAR, prizes: { opening: 3 },
  rest: [{ id: "lie", does: [{ v: "mend", share: 0.35 }] }, { id: "feedback", does: [{ v: "upgrade", n: 1 }] },
    // At full patience a bed was no choice (a player on Hard, 2026-12-30).
    { id: "cross", only: "whole", does: [{ v: "remove", n: 1 }] }],
  unknown: { lift: 1 }, stops: { lift: (w) => meets(w, "lift"), ride: (w) => meets(w, "ride") },
  own: () => ({ far: 0, bag: [], signed: [], crossed: [], along: [], biggest: 0, bears: false, met: [], later: [], settled: [], roams: false, asked: 0, passed: [], soon: {}, away: [], back: [], due: [], got: [], harder: true, people: "cards" }),
  begin(w) {
    w.s.own.asked = w.s.dice.seed % 97;
    if (w.s.difficulty === "regular") w.hands.healthMax(PATIENCE.regular - PATIENCE.hard);
  },
  came(w) {
    further(w);
    w.s.own.roams = false;
    const at = w.s.chart.stops.find((x) => x.id === w.s.path.at(-1));
    if (at !== undefined && moreOf(at)?.bus === true) w.s.begins.push("bus");
  },
  parted: (w, card) => void w.s.own.crossed.push(card),
  last: (w, { result }) => told(w.s.own, result.own as Signed),
  won(w, { rank, result }) {
    const { own } = w.s, came = mayCome((result.own as Signed).signed), from = own.people === "cards" || own.along.length < CHAIRS ? came : came.filter((who) => !own.passed.includes(who));
    told(w.s.own, result.own as Signed);
    settles(w, rank === "boss", rank === "hard" && noShopAfter(w.s.chart.stops, w.s.path.at(-1)!) ? NO_SHOP : 0);
    if (from.length > 0) asks(w, from);
    if (rank === "hard" || (rank === "fight" && w.die("gear")() < 0.3)) findAny(w);
  },
  asks: { gear: DRESSING, chairs: CHAIRS_ASKED, joins: JOINS_PAGE },
  hands: (w) => ({ found: (id) => found(w, id), ...meetHands(w) }),
  // The kit's own map too, with one thing more to do on it: `places` is for places of a game's own, and that one takes the place of the kit's.
  places: { encounter: ENCOUNTER, ...({ chart: CHART } as object) },
};

export const game = { content: book, rules: runOf(book) };
/** A run that has just begun, played as before 30 December 2026: three of his people on chairs, who cost him patience as each fight begins. For the counts. */
export const withChairs = (s: RunState<Mine>): RunState<Mine> => ({ ...s, own: { ...s.own, bears: true, people: "chairs" } });

/** What the site answers questions from. The page of the game never reads it (wiki/ask.ts). */
export { ask } from "../wiki/ask.ts";
