// HOLD FAST as a session plays it (bin/hold-session.ts). The game has an engine of its own, which lies with it on its lead's branch
// (games/viviston), so nothing of it is imported here: `openHold` loads it, and what is taken of it is named below.

export type Way = "own" | "metal";
export type CardOffer = { readonly id: string; readonly level: number; readonly way: Way | null };
/** `fed`: the days since it was made better, by which it goes on getting stronger. */
export type CardInDeck = CardOffer & { readonly uid: string; readonly both?: true; readonly fed?: number; readonly from: string };
export type Use = { readonly v: string } & Readonly<Record<string, unknown>>;
export type Rank = "fight" | "hard" | "boss";
export type Can = { readonly open: boolean; readonly why: string | null };
export type Goods =
  | { readonly kind: "part"; readonly card: CardOffer }
  | { readonly kind: "person"; readonly id: string }
  | { readonly kind: "surgery" }
  | { readonly kind: "blood"; readonly n: number };
export type Coming = { readonly id: string; readonly act: number; readonly days: number | null; readonly at: string };
export type RunThing = { readonly hands: number; readonly lifted: boolean; readonly card: CardOffer | null; readonly salvage: string | null };
/** All she comes to a fight with, but not its dice. */
export type Meeting = { readonly act: number; readonly rank: Rank; readonly group: string; readonly blood: number; readonly bloodMax: number; readonly begins: readonly string[]; readonly rules: Readonly<Record<string, number>> };

// A fight, as its engine keeps it.
/** `uid`: the part of her deck it is (`CardInDeck.uid`); null: it came up in this fight. */
export type FightCard = { readonly id: string; readonly uid: string | null; readonly card: string; readonly way: Way | null; readonly plus: number; readonly learned: readonly { readonly card: string; readonly way: string | null }[]; readonly ever: Readonly<Record<string, number | string>> };
export type Hand = FightCard & { readonly grip: number; readonly on: string | null; readonly also: readonly string[]; readonly acted: boolean; readonly limp: boolean; readonly stuck: string | null; readonly out: number; readonly waits: string | null; readonly at: number };
/** `rib` null: nobody knows yet. `in`: turns until it comes. `if`: only while that ship is there and not caught. `always`: though this one is caught. */
export type FoeAct = { readonly t: string; readonly rib?: number | null; readonly n?: number; readonly in?: number; readonly if?: string; readonly always?: boolean };
/** `slot`: its place in the row, from the left. `has`: what it has taken; `thin`: what stands beside its act while its weak spot is known. */
export type Foe = { readonly id: string; readonly kind: string; readonly slot: number; readonly has: readonly Thing[]; readonly thin: string | null; readonly hull: number; readonly max: number; readonly rib: number | null; readonly tame: boolean; readonly memo: Readonly<Record<string, unknown>>; readonly bleeds: number; readonly still: number; readonly acts: readonly FoeAct[]; readonly next: readonly FoeAct[] | null };
export type Thing = { readonly id: string; readonly kind: string; readonly n: number; readonly of: string | null; readonly rib: number | null; readonly home: number | null; readonly rack?: number; readonly land: number | string | null; readonly by: string | null; readonly card: FightCard | null; readonly memo: Readonly<Record<string, unknown>> };
export type Fight = {
  readonly turn: number; readonly blood: number; readonly max: number; /** Less than 0: so many are black. */ readonly lights: number; readonly over: "won" | "lost" | null;
  readonly arms: readonly Hand[]; readonly deck: readonly FightCard[]; readonly gone: readonly FightCard[]; readonly later: readonly FightCard[]; /** Thrown away for the rest of the fight. */ readonly flown?: readonly FightCard[]; readonly foes: readonly Foe[]; readonly things: readonly Thing[];
  /** This turn: the containers that were thrown, each as it was. */
  readonly now: { readonly flew?: readonly { readonly was: Thing }[] };
  readonly wounds: readonly { readonly n: number }[]; readonly places: readonly string[]; readonly people: readonly { readonly id: string }[];
  readonly comes?: readonly { readonly kind: string; readonly slot: number; readonly in: number }[];
  /** Another fight comes at once when this one is won. */
  readonly follows?: true;
  /** The battle over the city, in the last fight alone. */
  readonly battle?: object;
  /** How far a part of hers had gone on growing as she came here, by its `uid`. */
  readonly fed?: Readonly<Record<string, number>>;
};
/** Where a ship in pieces stands: how many it is built of, how many are gone, what the one at stake had, and what this turn can still take of it. */
export type Pieces = { readonly many: number; readonly gone: number; readonly of: number; readonly left: number };
export type FightEvent = { readonly t: string } & Readonly<Record<string, unknown>>;
export type Told = { readonly title: string; readonly words: string; readonly now?: string; readonly next?: string };
export type Asked = {
  power(hand: string, on?: string): number; gripOn(id: string): number; pull(foe: string): number; caught(foe: string): boolean; front(rib: number): string | null; keeps(): readonly string[];
  seats(id: string): readonly { readonly rib: number; readonly gives: readonly { readonly arm: string; readonly says: string; readonly ends: boolean }[]; readonly loose: readonly string[]; readonly drags: boolean }[];
  tell(id: string): Told;
};
type Known = { readonly foes: ReadonlyMap<string, unknown> };
export type FightDoor = { readonly known: Known; start(o: Meeting & { readonly seed: number }): Fight; see(f: Fight): Fight; won(f: Fight): boolean; ask(f: Fight): Asked; health(f: Fight): { readonly foes: number; readonly foesMax: number }; guess(f: Fight, seed: number): Fight; result(f: Fight): { readonly containers: number; readonly wrecks: readonly { readonly foe: string }[]; readonly kept: readonly { readonly foe: string; readonly by: string }[]; /** What those aboard give and take for it. */ readonly earned: readonly Use[] } };

// A run.
export type Ask = { readonly ask: string } & Readonly<Record<string, unknown>>;
export type Wreck = { readonly foe: string; readonly parts: readonly CardOffer[]; readonly fate: string | null };
export type RunState = {
  readonly difficulty: "regular" | "hard"; readonly dice: { readonly seed: number }; readonly act: number; readonly day: number; readonly lights: number; /** The group at the end of each act. */ readonly bosses: readonly string[];
  readonly blood: number; readonly bloodMax: number; readonly racks: number; readonly containers: number; readonly deck: readonly CardInDeck[]; readonly people: readonly { readonly id: string }[]; readonly arms: readonly string[]; readonly begins: readonly string[];
  readonly at: string; readonly been: readonly string[]; readonly asks: readonly Ask[]; readonly place: { readonly at: string; readonly fight?: Fight; readonly rank?: Rank; readonly group?: string; readonly id?: string; readonly since?: { readonly from: Fight; readonly acts: readonly string[] } };
  readonly chart: { readonly stops: readonly { readonly id: string; readonly kind: string; readonly group: string | null }[] }; readonly road?: readonly { readonly act: number; readonly kind: string; readonly group: string | null }[];
  readonly tally: { readonly turns: number; readonly bloodLost: number; /** The group she was lost to. */ readonly lostTo?: string | null };
};
export type RunEvent = { readonly e: string } & Readonly<Record<string, unknown>>;
export type Stepped = { readonly ok: true; readonly state: RunState; readonly events: readonly RunEvent[]; readonly reveals: boolean };
export type SeenStop = {
  readonly id: string; readonly x: number; readonly y: number; readonly kind: string; readonly group: string | null; readonly lanes: readonly { readonly to: string; readonly days: number }[];
  readonly been: boolean; readonly here: boolean; readonly days: number; readonly way: readonly string[]; readonly open: boolean; readonly halts: string | null;
  readonly after: { readonly lights: number; readonly blood: number; readonly harder: number; readonly relit: number; /** The city has fallen by then. */ readonly fallen: boolean };
  /** `group` and `foes`: told of the ship at the end of an act alone. `whose`: the people of each ship there, where at least that is told. */
  readonly foes: readonly { readonly id: string }[]; readonly whose: readonly (string | null)[]; readonly back?: readonly { readonly kind: string; readonly blood: number }[];
  readonly pays: { readonly shows: readonly number[]; readonly eat: number; readonly strip: number; readonly feasts: boolean; readonly kept: { readonly by: string; readonly all: boolean } | null; readonly person: { readonly is: string; readonly id?: string; readonly n?: number } | null; readonly arm: boolean } | null;
  readonly returns: string | null;
};
export type Room = Can & { readonly overboard: boolean };
export type After = { readonly lights: number; readonly blood: number; readonly harder: number };
/** What a page has, by its kind (rules/observe.ts). */
export type Pages = {
  wrecks: { readonly rank: Rank; readonly group: string; readonly wrecks: readonly Wreck[]; readonly kept?: readonly { readonly foe: string; readonly by: string }[]; readonly graft: Room; readonly eat: number; readonly feasts: boolean; readonly strip: Can & { readonly n: number } };
  aboard: { readonly who: readonly string[]; readonly from: string };
  arm: { readonly kinds: readonly string[] };
  parts: { readonly from: string; readonly cards: readonly CardOffer[]; readonly take: Room };
  room: { readonly card: CardOffer | null; readonly container: boolean; readonly cards: readonly string[] };
  further: { readonly uid: string | null; readonly cards: readonly string[]; readonly back: boolean; readonly days: number; readonly price: number; readonly fuses?: true };
  home: { readonly back: boolean; readonly days?: number; readonly into?: string; readonly price: number; readonly cards: readonly { readonly uid: string; readonly frees: boolean; readonly gives: string }[]; readonly brings: readonly Coming[] };
  chart: { readonly feed: { readonly n: number; readonly containers: number; readonly days: number; readonly after: After } | null };
  fight: { readonly rank: Rank; readonly group: string; readonly fight: Fight; readonly since?: { readonly acts: readonly string[] }; readonly next?: string };
  port: { readonly deals: readonly ({ readonly key: string; readonly who: string; readonly price: number; readonly goods: Goods; readonly done: boolean; readonly gets: number } & Can)[]; readonly home: Can & { readonly price: number; readonly next: number } };
  quiet: { readonly days: number; readonly after: After; readonly heal: Can & { readonly n: number; readonly to: number }; readonly further: Can; readonly grow: Room & { readonly n: number } };
  graveyard: { readonly hands: number; readonly held: number; readonly overboard: number; readonly behind: number; readonly things: readonly (RunThing & Can & { readonly key: string; readonly words: string })[] };
  signal: { readonly id: string; /** What of this run it is about. */ readonly about?: object; readonly choices: readonly ({ readonly id: string; readonly price: string; readonly gain: string; readonly gives: readonly { readonly v: string; readonly id?: string; readonly way?: Way }[]; readonly brings: readonly Coming[] } & Can)[] };
  seam: { readonly mends: number };
  /** The last stop: what she had aboard is unloaded, and the last ship comes. */
  arrival: { /** The run was left in the middle of that battle, and it starts over. */ readonly again?: true; readonly cargo: number; readonly lights: { readonly before: number; readonly after: number }; readonly flagship: string };
  end: { readonly won: boolean; readonly arrived: number };
};
export type PageKind = keyof Pages;
export type Seen = {
  readonly difficulty: string; readonly act: number; readonly acts: number; readonly day: number; /** Less than 0: so many are black. */ readonly lights: number;
  readonly siege: { readonly harder: number; readonly next: { readonly lights: number; readonly harder: number } | null };
  readonly blood: number; readonly bloodMax: number; readonly racks: { readonly all: number; readonly parts: number; readonly containers: number; readonly free: number }; readonly containers: number;
  readonly deck: readonly CardInDeck[]; readonly out: readonly { readonly card: CardInDeck; readonly back: number; readonly brings: string }[]; readonly people: readonly { readonly id: string }[]; readonly arms: readonly string[];
  /** What comes as she lands at the city, and how many lights are among it. */
  readonly landing?: { readonly words: string; readonly lights: number };
  readonly rules: Readonly<Record<string, number>>; readonly begins: readonly string[]; readonly chart: { readonly stops: readonly SeenStop[]; readonly at: string }; readonly road: readonly { readonly act: number; readonly kind: string; readonly group: string | null }[];
  readonly page: unknown; readonly tally: RunState["tally"];
};
export type Group = { readonly act: number; readonly rank: Rank };
export type CardView = { readonly name: string; readonly grip: number; readonly places: number; readonly text: string; readonly rarity: string; readonly family: string; readonly more: boolean };
/** The same as the page shows it: with the sign of a part made better, the name of the way it went, and all that it has gone on growing. `reminds`: what the word of its people means. */
export type PartFace = Pick<CardView, "name" | "grip" | "places" | "text" | "rarity"> & { readonly way: string | null; readonly reminds?: string };

type Keys = readonly { readonly key: string }[];
/** The engine at work on a state, which it changes. `roll`: a number below `n`. */
type Working = {
  readonly s: Fight; readonly ev: readonly FightEvent[]; roll: (n: number) => number;
  planned(f: Foe, acts: readonly FoeAct[], turn: number): readonly FoeAct[]; late(): void; dawn(first: boolean): void; inReach(f: Foe): boolean;
  kind(f: Foe): { readonly n: unknown; readonly hooks: { canGrab?(c: Working, f: Foe, n: unknown, of: Foe, hand: Hand): boolean | undefined } };
};
export type Hold = {
  readonly run: { newRun(o: { readonly seed: number; readonly difficulty: "regular" | "hard" }): RunState; legal(s: RunState): Keys; step(s: RunState, key: string): Stepped | { readonly ok: false; readonly why: string }; ended(s: RunState): "won" | "lost" | null; observe(s: RunState): Seen };
  readonly book: { readonly door: FightDoor; readonly groups: Readonly<Record<string, Group>>; /** The people whose ship it is. */ whose(foe: string): string | null; readonly arms: Readonly<Record<string, { readonly fight?: { readonly on?: object } }>>; readonly people: Readonly<Record<string, { readonly fight?: { readonly n?: Readonly<Record<string, number>> } }>>; readonly numbers: { readonly relights: number; readonly heal: number } };
  readonly tongue: { name(id: string): string; card(id: string, way: Way | "both" | null): CardView; more(id: string): boolean; personGives(id: string): string; personAsks(id: string): string | null };
  readonly engine: { readonly RULES: Readonly<Record<string, number>>; keys(k: Known, s: Fight, every?: boolean): readonly string[]; cubiclesIn(s: Fight): readonly number[]; racksIn(s: Fight): ReadonlyMap<string, number>; readonly Fight: new (k: Known, s: Fight, mute?: boolean) => Working; forecast(k: Known, s: Fight): { readonly state: Fight; readonly events: readonly FightEvent[] }; step(k: Known, s: Fight, key: string): { readonly state: Fight; readonly events: readonly FightEvent[] } };
  readonly words: { nameOf(k: Known, s: Fight, id: string): string; actText(k: Known, s: Fight, key: string): string; tell(k: Known, s: Fight, id: string): Told; cardText(k: Known, c: Pick<FightCard, "card" | "way" | "learned">): string };
  /** The bay of a cubicle, from 0. */
  readonly bayAt: (cubicle: number) => number;
  /** null: a ship that is all one. */
  readonly pieces: (f: Fight, foe: Foe) => Pieces | null;
  /** How often the city strikes the last ship first, with so many lights. */
  readonly volleysAt: (lights: number) => number;
  /** All the lights there are: all lit, the last battle is won; all black, the city has fallen. */
  readonly whole: number;
  readonly page: Client;
  readonly players: { readonly quick: Player; readonly fair: Player; playOut(k: Known, from: Fight, who: Player, seed: number, turns?: number): Fight };
  readonly meetingOf: (book: unknown, s: RunState, rank: Rank, group: string, then: { readonly blood: number; readonly lights: number; readonly day: number }) => Meeting;
  /**
   * What the page says beside the board, by its own functions (client/fight/rules.ts). `stands`: how often somebody aboard still answers, and how a
   * bet stands. `owes`: of a ship that took so much blood in this run. `next`: what is sure of the next turn; `free`: the caught ships that are loose in it.
   */
  readonly board: {
    stands(f: Fight): readonly { readonly says: string }[]; owes(blood: number): readonly { readonly says: string; /** What of it comes back. */ readonly n?: number | string }[]; keepsOff(f: Fight): { readonly says: string } | null;
    /** What stands at a ship in signs, each with its sentence; `end`: the end of this turn. */
    signs(f: Fight, foe: Foe, end: unknown): { readonly icons: readonly { readonly says?: string }[]; readonly words: string | null }; ends(f: Fight): unknown;
    reach(f: Fight, id: string): { readonly why: string } | null; dims(f: Fight): boolean;
    /** `n`: her Swarmers, or less than 0: theirs. `at`: how many are where. `shades`: ships that put lights out as this turn ends. */
    battle(f: Fight): { readonly n: number; readonly aim: string; readonly at: ReadonlyMap<string, number>; readonly shades: readonly { readonly id: string; readonly n: number }[]; readonly lights: { readonly left: number; readonly grows: number; readonly by: readonly { readonly name: string; readonly n: number }[] } } | null;
    /** What the ship is ready for that goes by what she does most. */
    readies(f: Fight): { readonly id: string; readonly says: string; readonly now: string; readonly next: string | null; readonly times: number } | null;
    crown(kind: string): boolean;
    next(f: Fight): { readonly free: ReadonlyMap<string, { readonly grip: number | null; readonly pull: number | null }> } | null;
  };
  readonly groupOn: (g: Group, difficulty: string) => { readonly foes: readonly string[]; readonly arrives?: readonly { readonly foe: number; readonly turn: number }[] };
};
type Player = (k: Known, s: Fight, d: () => number) => readonly string[];

type Button = { readonly title: string; readonly line: string };
/** What the page says of itself, by its own functions (client/): a sentence that is changed there is changed here with it. */
export type Client = {
  readonly words: {
    litOr(lights: number): string;
    readonly WHY: Readonly<Record<string, string>>;
    readonly CHART: {
      readonly act: readonly string[]; readonly falls: string; readonly hits: string; readonly times: { line(n: number): string }; readonly feed: { readonly title: string };
      called(n: number): string; lands(what: string): string; hull(n: number): string; with(lights: number): string;
    };
    readonly ROOM: { takes(free: number): string; readonly overboard: string; waits(name: string): string; readonly lost: string };
    readonly ABOARD: { title(n: number): string; under(from: string, n: number, refuse: boolean): string };
    readonly ARM: { readonly title: string; under(arms: number, more: boolean): string };
    readonly PARTS: { readonly grow: string; readonly signal: string; readonly ages: string };
    readonly FURTHER: { readonly title: string; readonly ways: string; readonly twin: string; readonly fuses: string; readonly other: { stop(many: number, days: number): string; page(days: number): string; part(days: number): string }; pays(days: number, price: number): string };
    readonly HOME: { pays(n: number): string };
    goesWords(days: number | undefined, into: string | undefined): { readonly title: string; readonly asks: string; readonly frees: string };
    readonly PORT: { readonly surgeryIs: string; readonly home: { readonly line: string } };
    readonly QUIET: { readonly further: { readonly line: string }; readonly grow: { line(n: number): string } };
    readonly SEAM: { left(lights: number): string; lights(n: number, more: number): string; mends(n: number): string };
    readonly ARRIVAL: { readonly title: string; readonly again: string; unloads(cargo: number, before: number, after: number): string; keeps(cargo: number): string; comes(name: string): string; first(volleys: number): string };
    readonly BATTLE: {
      readonly who: { readonly line: string }; readonly her: string; readonly wound: string; readonly city: string; readonly none: string; readonly still: string; readonly there: string; readonly theirs: { line(n: number): string }; readonly readyFor: string;
      ship(n: number, takes: number | null, go: number): string; wins(kind: string): string; strikes(at: number | undefined): string; lights(itsShips: boolean): string; grows(by: number, out: readonly { readonly name: string; readonly n: number }[]): string; blackens(by: number): string;
      shades(n: number): string; record(turns: number | null, blood: number): string; hurt(times: number): string; next(what: string): string; readonly ready: Readonly<Record<string, string>>; readonly means: Readonly<Record<string, string>>; readonly otherwise: string;
    };
    readonly END: { readonly won: string; readonly lost: string; readonly fallen: string; where(act: number, day: number): string; lostLine(who: string, near: null): string; arrived(n: number): string; carried(n: number): string; lights(n: number): string };
    readonly BAR: { readonly lights: { line(lights: number): string } };
    readonly SAID: { relit(n: number): string; stronger(n: number, name: string): string };
    readonly FIGHT: { readonly lost: Button; readonly falls: Button; readonly lit: Button; readonly bled: { readonly title: string; line(n: number, has: number): string } };
  };
  signalWords(id: string, about?: object): { readonly name: string; readonly says: readonly string[]; choice(id: string): string };
  wasOf(id: string): string | null;
  readonly beginWords: Readonly<Record<string, string>>;
  readonly COMES_BACK: { where(c: Coming): string; line(id: string): string };
  stopName(kind: string, act: number): string;
  stopLine(kind: string, act: number): string;
  whoOf(foes: SeenStop["foes"]): readonly { readonly id: string; readonly n: number }[];
  /** null: its number is none of plates. */
  hullOf(id: string, share: number, difficulty: string): number | null;
  readonly PEOPLES: Readonly<Record<string, string>>;
  /** Who aboard makes a part better the other way too, how many wait for it, and the days it takes beyond the one. */
  otherWay(obs: Seen): { readonly who: string; readonly many: number; readonly days: number } | null;
  /** Who has her keep the old one of every part that gets better. */
  twins(obs: Seen): string | null;
  goesBoth(c: CardInDeck): boolean;
  /** Said before a page is made: the parts of the ship it is about. */
  speaksOf(parts: readonly { readonly id: string }[]): void;
  faceOf(c: AnyCard): PartFace;
  /** "5, +1 for 12 days"; null: it has not gone on growing. */
  grownTo(c: { readonly id: string; readonly way: string | null; readonly both?: true; readonly fed?: number }): string | null;
  becomes(c: CardInDeck, way: Way, days: number): AnyCard;
};
/** A part, whether it is in her deck or not. */
export type AnyCard = CardOffer & { readonly both?: true; readonly fed?: number };

export const GAME = "viviston";
const HOME = new URL(`../../../../games/${GAME}/`, import.meta.url);

export async function openHold(): Promise<Hold> {
  const at = (file: string): Promise<any> => import(new URL(file, HOME).href);
  const [content, engine, words, players, reckon, types, cubicles, board, siege, ...client] = await Promise.all(["content/index.ts", "fight/engine.ts", "fight/words.ts", "fight/players.ts", "rules/reckon.ts", "fight/types.ts", "rules/cubicles.ts", "client/fight/rules.ts", "rules/siege.ts", "client/words.ts", "client/say.ts", "client/stop.ts", "client/whose.ts", "client/helps.ts", "client/face.ts"].map(at));
  const [its, ...rest] = client;
  return { run: content.run, book: content.book, tongue: content.tongue, engine, words, bayAt: cubicles.bayAt, pieces: (f, foe) => types.piecesOf(engine.kindIn(content.book.door.known, f, foe.kind, foe.memo["blood"]), foe), volleysAt: siege.volleysAt, whole: siege.WHOLE, page: Object.assign({ words: its }, ...rest), players, meetingOf: reckon.meetingOf, board: board.rules, groupOn: reckon.groupOn };
}

/** The page she is at: its kind, and what it has. */
export type Page = { [K in PageKind]: { readonly kind: K } & Pages[K] }[PageKind];
export function pageOf(obs: Seen): Page {
  const page = obs.page as { readonly ask?: PageKind; readonly at?: PageKind };
  return { ...page, kind: (page.ask ?? page.at)! } as Page;
}
/** A fight is on, and not a question before it. */
export const inFight = (s: RunState): Fight | null => (s.asks.length === 0 && s.place.at === "fight" ? (s.place.fight ?? null) : null);
/** The sign of a part that was made better: + in one way, ++ in both. */
const plus = (c: { readonly way: Way | null; readonly both?: true }): string => (c.way === null ? "" : c.both === true ? "++" : "+");
export const faceOf = (c: { readonly way: Way | null; readonly both?: true }): Way | "both" | null => (c.both === true ? "both" : c.way);
export const cardName = (h: Hold, c: { readonly id: string; readonly way: Way | null; readonly both?: true }): string => `${h.tongue.name(c.id)}${plus(c)}`;
