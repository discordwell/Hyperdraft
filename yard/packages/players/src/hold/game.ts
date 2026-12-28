// HOLD FAST as a session plays it (bin/hold-session.ts). The game has an engine of its own, which lies with it on its lead's branch
// (games/viviston), so nothing of it is imported here: `openHold` loads it, and what is taken of it is named below.

export type Way = "own" | "metal";
export type CardOffer = { readonly id: string; readonly level: number; readonly way: Way | null };
export type CardInDeck = CardOffer & { readonly uid: string; readonly both?: true; readonly from: string };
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
  readonly turn: number; readonly blood: number; readonly max: number; readonly lights: number; readonly city: number; readonly over: "won" | "lost" | null;
  readonly arms: readonly Hand[]; readonly deck: readonly FightCard[]; readonly gone: readonly FightCard[]; readonly later: readonly FightCard[]; /** Thrown away for the rest of the fight. */ readonly flown?: readonly FightCard[]; readonly foes: readonly Foe[]; readonly things: readonly Thing[];
  /** This turn: the containers that were thrown, each as it was. */
  readonly now: { readonly flew?: readonly { readonly was: Thing }[] };
  readonly wounds: readonly { readonly n: number }[]; readonly places: readonly string[]; readonly people: readonly { readonly id: string }[];
  readonly comes?: readonly { readonly kind: string; readonly slot: number; readonly in: number }[];
  /** Another fight comes at once when this one is won. */
  readonly follows?: true;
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
  readonly difficulty: "regular" | "hard"; readonly dice: { readonly seed: number }; readonly act: number; readonly day: number; readonly lights: number; readonly last?: string; readonly second?: string;
  readonly blood: number; readonly bloodMax: number; readonly racks: number; readonly containers: number; readonly deck: readonly CardInDeck[]; readonly people: readonly { readonly id: string }[]; readonly arms: readonly string[]; readonly begins: readonly string[];
  readonly at: string; readonly been: readonly string[]; readonly asks: readonly Ask[]; readonly place: { readonly at: string; readonly fight?: Fight; readonly rank?: Rank; readonly group?: string; readonly id?: string; readonly since?: { readonly from: Fight; readonly acts: readonly string[] } };
  readonly chart: { readonly stops: readonly { readonly id: string; readonly kind: string; readonly group: string | null }[] }; readonly road?: readonly { readonly act: number; readonly kind: string; readonly group: string | null }[];
  readonly tally: { readonly turns: number; readonly bloodLost: number };
};
export type RunEvent = { readonly e: string } & Readonly<Record<string, unknown>>;
export type Stepped = { readonly ok: true; readonly state: RunState; readonly events: readonly RunEvent[]; readonly reveals: boolean };
export type SeenStop = {
  readonly id: string; readonly x: number; readonly y: number; readonly kind: string; readonly group: string | null; readonly lanes: readonly { readonly to: string; readonly days: number }[];
  readonly been: boolean; readonly here: boolean; readonly days: number; readonly way: readonly string[]; readonly open: boolean; readonly halts: string | null;
  readonly after: { readonly lights: number; readonly blood: number; readonly harder: number; readonly relit: number };
  readonly foes: readonly { readonly id: string; readonly parts: readonly string[]; readonly comes?: number }[]; readonly back?: readonly { readonly kind: string; readonly blood: number }[];
  readonly pays: { readonly shows: readonly number[]; readonly eat: number; readonly strip: number; readonly feasts: boolean; readonly kept: { readonly by: string; readonly all: boolean } | null; readonly person: { readonly is: string; readonly id?: string; readonly n?: number } | null; readonly arm: boolean } | null;
  readonly meets: Meeting | null; readonly returns: string | null;
  readonly told: { readonly of: string; readonly deals?: readonly { readonly who: string; readonly price: number; readonly goods: Goods }[]; readonly things?: readonly RunThing[]; readonly people?: readonly string[] } | null;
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
  signal: { readonly id: string; readonly choices: readonly ({ readonly id: string; readonly price: string; readonly gain: string; readonly gives: readonly { readonly v: string; readonly id?: string; readonly way?: Way }[]; readonly brings: readonly Coming[] } & Can)[] };
  seam: { readonly mends: number };
  /** The last stop: what she had aboard is unloaded, and the last ship comes. */
  arrival: { readonly cargo: number; readonly lights: { readonly before: number; readonly after: number }; readonly flagship: string };
  end: { readonly won: boolean; readonly arrived: number };
};
export type PageKind = keyof Pages;
export type Seen = {
  readonly difficulty: string; readonly act: number; readonly acts: number; readonly day: number; readonly lights: number; readonly lightsMax: number; readonly dark: number;
  readonly siege: { readonly harder: number; readonly next: { readonly lights: number; readonly harder: number } | null };
  readonly blood: number; readonly bloodMax: number; readonly racks: { readonly all: number; readonly parts: number; readonly containers: number; readonly free: number }; readonly containers: number;
  readonly deck: readonly CardInDeck[]; readonly out: readonly { readonly card: CardInDeck; readonly back: number; readonly brings: string }[]; readonly people: readonly { readonly id: string }[]; readonly arms: readonly string[];
  readonly rules: Readonly<Record<string, number>>; readonly begins: readonly string[]; readonly chart: { readonly stops: readonly SeenStop[]; readonly at: string }; readonly road: readonly { readonly act: number; readonly kind: string; readonly group: string | null }[];
  readonly page: unknown; readonly tally: RunState["tally"];
};
export type Group = { readonly act: number; readonly rank: Rank };
export type CardView = { readonly name: string; readonly grip: number; readonly places: number; readonly text: string; readonly rarity: string; readonly family: string; readonly more: boolean };
type Kind = { readonly text: string; readonly n?: Readonly<Record<string, number>>; readonly pull: number; readonly asks?: { readonly icon: string }; readonly tally?: true };
type Signal = { readonly says: readonly string[]; readonly choices: readonly { readonly id: string; readonly label: string }[] };

type Keys = readonly { readonly key: string }[];
/** The engine at work on a state, which it changes. `roll`: a number below `n`. */
type Working = {
  readonly s: Fight; readonly ev: readonly FightEvent[]; roll: (n: number) => number;
  planned(f: Foe, acts: readonly FoeAct[], turn: number): readonly FoeAct[]; late(): void; dawn(first: boolean): void; inReach(f: Foe): boolean;
  kind(f: Foe): { readonly n: unknown; readonly hooks: { canGrab?(c: Working, f: Foe, n: unknown, of: Foe, hand: Hand): boolean | undefined } };
};
export type Hold = {
  readonly run: { newRun(o: { readonly seed: number; readonly difficulty: "regular" | "hard" }): RunState; legal(s: RunState): Keys; step(s: RunState, key: string): Stepped | { readonly ok: false; readonly why: string }; ended(s: RunState): "won" | "lost" | null; observe(s: RunState): Seen };
  readonly book: { readonly door: FightDoor; readonly groups: Readonly<Record<string, Group>>; readonly arms: Readonly<Record<string, { readonly fight?: { readonly on?: object } }>>; readonly numbers: { readonly relights: number; readonly heal: number } };
  readonly tongue: { name(id: string): string; card(id: string, way: Way | "both" | null): CardView; more(id: string): boolean; personGives(id: string): string; personAsks(id: string): string | null };
  readonly engine: { readonly RULES: Readonly<Record<string, number>>; keys(k: Known, s: Fight, every?: boolean): readonly string[]; cubiclesIn(s: Fight): readonly number[]; racksIn(s: Fight): ReadonlyMap<string, number>; readonly Fight: new (k: Known, s: Fight, mute?: boolean) => Working; forecast(k: Known, s: Fight): { readonly state: Fight; readonly events: readonly FightEvent[] }; step(k: Known, s: Fight, key: string): { readonly state: Fight; readonly events: readonly FightEvent[] }; kindIn(k: Known, s: { readonly hard?: true }, id: string, blood?: unknown): Kind | undefined };
  readonly words: { nameOf(k: Known, s: Fight, id: string): string; actText(k: Known, s: Fight, key: string): string; tell(k: Known, s: Fight, id: string): Told; cardText(k: Known, c: Pick<FightCard, "card" | "way" | "learned">): string };
  /** The bay of a cubicle, from 0. */
  readonly bayAt: (cubicle: number) => number;
  readonly fill: (text: string, n: Readonly<Record<string, unknown>>) => string;
  readonly fullHull: (kind: Kind, times: number, hard?: boolean) => number;
  /** null: a ship that is all one. */
  readonly pieces: (f: Fight, foe: Foe) => Pieces | null;
  readonly said: { readonly BEGIN_WORDS: Readonly<Record<string, string>>; readonly COMES_BACK: { where(c: Coming): string; line(id: string): string } };
  /** The sentences of the page before the last battle, as the screen has them (client/words.ts). */
  readonly arrival: { unloads(cargo: number, before: number, after: number): string; keeps(cargo: number): string; comes(name: string): string; first(volleys: number): string };
  /** How often the city strikes the last ship first, with so many lights. */
  readonly volleysAt: (lights: number) => number;
  readonly signals: Readonly<Record<string, Signal>>;
  readonly signalNames: Readonly<Record<string, string>>;
  readonly people: Readonly<Record<string, { readonly was: string }>>;
  readonly players: { readonly quick: Player; readonly fair: Player; playOut(k: Known, from: Fight, who: Player, seed: number, turns?: number): Fight };
  readonly cost: { readonly DICE: number; leftOf(door: FightDoor, m: Meeting, seed: number): number; costOf(blood: number, left: readonly number[]): "dies" | { readonly about: number; readonly bad: number | "dies" | null } };
  readonly meetingOf: (book: unknown, s: RunState, rank: Rank, group: string, then: { readonly blood: number; readonly lights: number; readonly day: number }) => Meeting;
  /**
   * What the page says beside the board, by its own functions (client/fight/rules.ts). `stands`: how often somebody aboard still answers, and how a
   * bet stands. `owes`: of a ship that took so much blood in this run. `next`: what is sure of the next turn; `free`: the caught ships that are loose in it.
   */
  readonly board: {
    stands(f: Fight): readonly { readonly says: string }[]; owes(blood: number): readonly { readonly says: string }[];
    next(f: Fight): { readonly free: ReadonlyMap<string, { readonly grip: number | null; readonly pull: number | null }> } | null;
  };
  readonly groupOn: (g: Group, difficulty: string) => { readonly foes: readonly string[]; readonly arrives?: readonly { readonly foe: number; readonly turn: number }[] };
};
type Player = (k: Known, s: Fight, d: () => number) => readonly string[];

export const GAME = "viviston";
const HOME = new URL(`../../../../games/${GAME}/`, import.meta.url);

export async function openHold(): Promise<Hold> {
  const at = (file: string): Promise<any> => import(new URL(file, HOME).href);
  const [content, engine, words, said, names, signals, people, players, cost, reckon, types, cubicles, client, page, siege] = await Promise.all(["content/index.ts", "fight/engine.ts", "fight/words.ts", "content/words.ts", "content/names.ts", "story/signals.ts", "story/people.ts", "fight/players.ts", "fight/cost.ts", "rules/reckon.ts", "fight/types.ts", "rules/cubicles.ts", "client/fight/rules.ts", "client/words.ts", "rules/siege.ts"].map(at));
  return { run: content.run, book: content.book, tongue: content.tongue, engine, words, bayAt: cubicles.bayAt, fill: words.fill, fullHull: types.fullHull, pieces: (f, foe) => types.piecesOf(engine.kindIn(content.book.door.known, f, foe.kind, foe.memo["blood"]), foe), said, arrival: page.ARRIVAL, volleysAt: siege.volleysAt, signals: signals.SIGNALS, signalNames: names.SIGNAL_NAMES, people: people.PEOPLE, players, cost, meetingOf: reckon.meetingOf, board: client.rules, groupOn: reckon.groupOn };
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
