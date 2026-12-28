// PONDEROUS as a session plays it (bin/broadside-session.ts). Its engine is its own and lies with the game (games/broadside), in plain
// JavaScript: nothing of it is imported here. `openShip` loads it, and what is taken of it is named below.

const HOME = new URL("../../../../games/broadside/", import.meta.url);
/** The game's name, as every session keeps it. */
export const GAME = "broadside";

/** A space of the grid: x, y. */
export type Cell = readonly [number, number];
export type Hard = "hard" | "regular";
export type Key = { readonly key: string; readonly kind: string; readonly text?: string; readonly undo?: string; readonly ship?: string; readonly part?: string; readonly again?: boolean; readonly to?: { readonly cell?: Cell; readonly own?: Cell; readonly along?: string; readonly id?: string; readonly bay?: number | string; readonly with?: string } };
export type Happening = { readonly t: string; readonly [k: string]: any };

// ---------------------------------------------------------------------------
// A fight, as `see` tells it (play/grid/shadow/README.md).

export type Holds = null | "gun" | "torpedo" | "mine" | "out" | "ball";
export type Way = { readonly in: number; readonly cells: readonly Cell[]; readonly meets: string | null; readonly n: number };
export type Bay = {
  readonly bay: number | "bow"; readonly side: string; readonly cells: readonly Cell[]; readonly at: Cell; readonly holds: Holds; readonly id: string | null; readonly n: number | null; readonly hull: number; readonly of: number; readonly shut: string | null;
  readonly next?: Cell; readonly run?: readonly Way[]; readonly windows?: readonly { readonly by: -1 | 0 | 1; readonly in: number | null; readonly n: number }[]; readonly reach?: readonly { readonly in: number; readonly cells: readonly Cell[] }[]; readonly waits?: true; readonly load?: true; readonly empty?: string;
};
export type Order = { readonly text: string; readonly in: number; readonly by?: number };
export type Great = {
  readonly at: Cell; readonly face: number; readonly facing: Cell; readonly cells: readonly Cell[]; readonly hull: number; readonly hullMax: number; readonly speed: number; readonly parts: readonly { readonly id: string; readonly bay?: number }[];
  readonly armor: Readonly<Record<Side, { readonly armor: number; readonly of?: number }>> | null; readonly then: { readonly at: Cell; readonly face: number; readonly cells: readonly Cell[] } | null; readonly orders: readonly Order[]; readonly bays: readonly Bay[]; readonly tube?: Bay; readonly fires?: boolean; readonly silent?: string | null;
  readonly cone?: readonly { readonly by: -1 | 0 | 1; readonly cells: readonly Cell[] }[];
};
export type Side = "port" | "starboard" | "bow" | "stern";
export type Him = Great & {
  readonly name: string; readonly sealed: boolean; readonly cards: number; readonly deck: readonly string[]; readonly crew: number; readonly spent: number; readonly out: readonly [number, number];
  readonly signs: readonly { readonly id: string; readonly n?: number | null; readonly turns?: number; readonly more?: string }[]; /** The rule that only the last captain of an act has: the spaces it is about, and the arms he still has. */ readonly end: { readonly line?: readonly Cell[] | null; readonly cells?: readonly Cell[]; readonly sweeps?: readonly Cell[]; readonly arms?: readonly number[] } | null; readonly later: { readonly parts: readonly string[]; readonly from: number; readonly in: number; readonly told: boolean } | null;
  readonly also: readonly { readonly by: number; readonly go: number; readonly needs: readonly string[] }[];
};
export type Out = {
  readonly id: string; readonly kind: string; readonly card: string; readonly mine: boolean; readonly cell: Cell; readonly face?: number; readonly hull: number; readonly of: number; readonly fuel: number | null; readonly move: number; readonly sent: boolean; readonly on: string | null; readonly at?: Cell; readonly with?: number | string | null;
  readonly next: Cell | null; readonly does: string; readonly ends: string | null; readonly rests: boolean; readonly twice: boolean; readonly canTwice: boolean; readonly done: boolean; readonly idle: boolean; readonly held: number; readonly hook?: boolean; readonly cover?: boolean; readonly load: unknown; readonly loot?: { readonly him: readonly (readonly [number, string])[]; readonly foes: readonly (readonly [string, string])[] };
};
export type Foe = {
  readonly id: string; readonly kind: string; readonly at: Cell; readonly face: number; readonly cells: readonly Cell[]; readonly size: number; readonly reached: number; readonly ends: string | null; readonly next: Cell | null; readonly shell?: "shut" | "open"; readonly open?: number | null;
  /** It does its work this turn, or in so many (1: this one); the shot of a Railgun is among what falls. */ readonly aims: boolean; readonly fires: number; readonly held: number; readonly hook?: true; readonly rests?: string;
};
export type Small = { readonly id: string; readonly kind: string; readonly card?: string; readonly mine: boolean; readonly at: Cell; readonly face: number; readonly hull: number; readonly ship?: true; readonly run?: readonly Way[] };
export type Seen = {
  readonly turn: number; readonly crew: readonly [number, number]; readonly hand: readonly { readonly uid: string; readonly id: string; readonly cost: number }[];
  readonly piles: { readonly draw: number; readonly spent: number; readonly of: { readonly draw: readonly string[]; readonly spent: readonly string[] }; readonly note: string }; readonly out: readonly [number, number];
  readonly ships: readonly Out[]; readonly gone: readonly string[]; readonly prizes: readonly string[]; readonly me: Great; readonly him: Him | null; readonly waits: boolean; readonly foes: readonly Foe[]; readonly small: readonly Small[];
  readonly rubble: readonly Cell[]; readonly drift: Cell | null; readonly mass: { readonly at: Cell; readonly cells: readonly Cell[]; readonly pulls: readonly Cell[] } | null;
  readonly falls: readonly { readonly id: string; readonly by?: string; readonly at?: Cell; readonly in: number; readonly cells: readonly Cell[]; readonly n: number }[]; readonly comes: readonly { readonly id: string; readonly kind: string; readonly in: number; readonly cells: readonly Cell[]; readonly size: number }[];
  readonly left: number | null; readonly chase: number | null;
};
export type Fight = { readonly over?: unknown; readonly him?: unknown; /** `turns`: how often it can still turn. */ readonly torps?: readonly { readonly id: number; readonly kind: string; readonly turns?: number }[]; readonly [k: string]: unknown };

/** What the page draws of a turn, from one table (play/grid/board/sight.js). */
export type Span = { readonly part: number | string; readonly from: number; readonly to: number; readonly card: boolean; readonly by: readonly string[]; readonly does: readonly string[] };
export type Sight = {
  readonly now: readonly { readonly part: number | string; readonly n: number; readonly lost: readonly string[] }[]; readonly next: readonly Span[]; readonly after: readonly { readonly part: number | string; readonly n: number }[]; readonly top: { readonly from: number; readonly to: number; readonly card: boolean; readonly lost: boolean };
  readonly left: number; readonly worst: number; readonly doomed: readonly { readonly id: string; readonly bay: number | null; readonly mine: boolean }[]; readonly gone: readonly { readonly id: string; readonly mine: boolean; readonly why: string }[]; readonly leaves: readonly string[];
  readonly pale: readonly { readonly id: string; readonly kind: string; readonly card?: string; readonly mine: boolean; readonly at: Cell; readonly face: number; readonly cells?: readonly Cell[]; readonly from: { readonly of?: string; readonly bay?: number | string } | null; readonly comes: boolean; readonly dead: boolean }[];
  readonly his: readonly { readonly part: string; readonly n: number; readonly all: number; readonly armor: number }[]; readonly small: readonly { readonly id: string; readonly n: number; readonly of: number | null; readonly took: number | null; readonly mine: boolean }[];
  readonly swings: readonly { readonly by: number; readonly n: number }[]; readonly blows: readonly { readonly by: string; readonly id: string; readonly to: string; readonly part: number | string; readonly n: number; readonly dmg: number; readonly kills: boolean; readonly lost?: boolean; readonly stops: { readonly why: string; readonly who: string } | null }[];
};
export type Future = { readonly seen: Seen; readonly turns: readonly { readonly before: Seen; readonly after: Seen; readonly over: string | null; readonly events: readonly Happening[] }[] };
export type Mark = { readonly to: string; readonly place: number | string; readonly n: number; readonly lost: readonly string[] };

export type Rules = {
  readonly ROAD: { readonly bays: readonly string[]; readonly trades: readonly string[]; readonly cards: Readonly<Record<string, readonly [number, string]>>; readonly acts: readonly { readonly ground?: string; /** who can hold its end */ readonly end: readonly string[] }[]; /** who comes in another form on Hard, and who stands at an end only for one who has lost a ship before */ readonly harder: Readonly<Record<string, string>>; readonly heirs: readonly string[] };
  readonly FOES_OF: Readonly<Record<string, readonly (readonly [number, string, ...unknown[]])[]>>;
  see(f: Fight): Seen; legal(f: Fight): readonly Key[]; step(f: Fight, key: string): { readonly state: Fight; readonly events: readonly Happening[] }; over(f: Fight): string | null; veiled(f: Fight): Fight; gripped(ship: unknown): boolean;
  losses(f: Fight, turns?: number): readonly unknown[]; looming(f: Fight): Iterable<unknown>; /** `laid`: what the most needs that he would have to hold. */
  loomed(f: Fight): { readonly laid: { readonly cards: readonly string[] } | null } | undefined; saves(f: Fight): readonly unknown[];
  brings(f: Fight): Readonly<Record<Side, { readonly armor: number; readonly now: number; readonly all: number; readonly can: readonly { readonly id: string; readonly n: number }[] }>> | null;
  worth(f: Fight): readonly { readonly key: string; readonly why: string }[]; stops(f: Fight): readonly { readonly id: string; readonly hurts: number; readonly by: readonly { readonly keys: readonly string[]; readonly ship?: string; readonly card?: string; readonly bay?: number }[] }[];
  refuses(f: Fight, id: string, along?: string): readonly { readonly to: Key["to"]; readonly why: string; readonly n?: number }[];
};

// ---------------------------------------------------------------------------
// A run (play/run/road.mjs).

export type Stop = { readonly kind: string; readonly id?: string; readonly signal?: string; readonly trade?: number; readonly card?: string; readonly part?: string; readonly steel?: number; readonly instead?: string };
export type Won = { readonly left: number; readonly steel?: number; readonly jammed?: number; readonly mended?: number; readonly lost?: readonly string[]; readonly prizes?: readonly string[]; readonly away?: unknown; readonly his?: readonly [number, number] };
export type Here = {
  readonly won?: Won; readonly offer?: readonly string[]; readonly one?: { readonly parts: readonly string[]; readonly crew: number }; readonly signal?: string; readonly card?: string | null; readonly part?: string | null; readonly shown?: number;
  readonly finds?: readonly { readonly card?: string; readonly part?: string; readonly steel?: number; readonly hull?: number }[]; readonly stock?: readonly { readonly id: string; readonly price: number }[]; readonly goods?: readonly { readonly id: string; readonly price: number }[]; readonly rebuild?: number; readonly plates?: number; readonly strike?: number;
};
export type Fought = { readonly act: number; readonly at: number; readonly id?: string; readonly kind: string; readonly before: number; readonly left: number; readonly away?: 1; readonly match?: { readonly keys: readonly string[] } | null };
export type Run = {
  readonly seed: number; readonly hard: Hard; readonly place: "stop" | "fight" | "end"; readonly end: "won" | "lost" | null; readonly act: number; readonly at: number; readonly way: readonly (number | null)[]; readonly deck: readonly string[]; readonly parts: readonly string[]; readonly sits: readonly (string | null)[]; readonly left: readonly string[]; readonly lost?: unknown;
  readonly hull: number; readonly of: number; readonly steel: number; readonly wrecked: readonly string[]; readonly ordered: number | null; readonly here: Here | null; readonly next: readonly string[]; readonly fight: Fight | null; readonly fighting: string | null; readonly match: { readonly keys: readonly string[] } | null; readonly log: readonly Fought[];
  readonly want: { readonly card?: number | null; readonly one?: string | null; readonly pick?: string; readonly further?: boolean; readonly does?: readonly string[]; readonly keep?: readonly number[]; readonly buys?: readonly string[]; readonly builds?: readonly number[]; readonly refit?: string; readonly strike?: string; readonly plates?: number; readonly next?: number; readonly after?: number; readonly places?: readonly number[] };
  readonly chart: { readonly rows: readonly (readonly Stop[])[]; readonly cross: readonly (readonly number[])[]; readonly end: string };
};
export type Ask = "card" | "one" | "pick" | "refit" | "strike" | "place" | "course";
export type RunSeen = {
  readonly act: number; readonly place: string; readonly at: number; readonly rows: number; readonly stop: Stop; readonly asks: Ask | null; readonly then: Run; readonly refits: readonly string[]; readonly roof?: number;
  readonly course: { readonly next: number | null; readonly nexts: readonly number[]; readonly after: number | null; readonly afters: readonly number[]; readonly back: boolean; readonly set: boolean };
  readonly seats?: { readonly come: readonly string[]; readonly places: readonly (number | null)[]; readonly sits: readonly (string | null)[]; readonly off: readonly string[]; readonly open: string | null };
  readonly choices?: readonly { readonly id: string; readonly text: string; readonly costs: string; readonly gives: string; readonly can: boolean }[]; readonly watches?: { readonly of: number; readonly left: number }; readonly further?: number | null;
};
export type Captain = { readonly name: string; readonly about: string; readonly hull: number; readonly deck: readonly string[]; readonly parts: readonly string[]; readonly does?: string; readonly asks?: string; readonly heir?: unknown; readonly carries?: unknown };
export type Road = {
  /** The run with its fight as this one: what comes after it, once that is over (`done`). */ stands(s: Run, fight: Fight, done: boolean): Run; /** A run that stands before this end of an act, his first orders yet to come. */ meets(seed: number, end: string, has: Pick<Run, "deck" | "parts" | "sits" | "hull" | "steel" | "left">): Run;
  start(seed: number, hard: Hard): Run; legal(s: Run, again?: boolean): readonly Key[]; step(s: Run, key: string): { readonly state: Run; readonly events: readonly Happening[] }; see(s: Run): RunSeen; stopAt(s: Run, at?: number, lane?: number): Stop; rows(s: Run): number;
  holds(s: Run, act?: number): string; captain(id: string, left?: readonly string[], lost?: unknown): Captain; partOf(s: Run, id: string): string | null; lineup(id: string): { readonly name: string } | undefined; refitted(id: string): string; plain(id: string): string; isCard(id: string): boolean; isShip(id: string): boolean;
  readonly PARTS: Readonly<Record<string, "small" | "great">>; readonly REFITTED: Readonly<Record<string, string>>;
};

export type Said = { readonly name: string; readonly text: string; readonly brief?: string; readonly his?: string; /** what a small foe does that does not shoot: "sends a torpedo" */ readonly acts?: string };
export type Words = {
  readonly title: string; readonly first: string; readonly turn: readonly string[]; readonly match: readonly string[]; readonly ground: readonly string[]; readonly cards: Readonly<Record<string, Said & { readonly goes: string; readonly cost: number }>>; readonly parts: Readonly<Record<string, Said>>; readonly kinds: Readonly<Record<string, Said>>;
  readonly rubble: { readonly name: string; readonly text: readonly string[]; readonly drifts: string }; readonly mass: { readonly name: string; readonly text: readonly string[] };
  hung(id: string, bay: number): Said; turns(v: Seen): string;
};
/** The one table of a run's prices and gains, by the names it has there. */
export type Table = {
  readonly ACTS: readonly { readonly name: string; readonly rows: number; readonly mends?: number }[]; readonly STOPS: Readonly<Record<string, string>>; readonly RARE: Readonly<Record<string, string>>; readonly FIGHT: { readonly steel: number; readonly mended: number }; readonly CAPTAIN: { readonly steel: number; readonly crew: number }; readonly END: { readonly steel: number; readonly mends: number; readonly parts: number };
  readonly REGULAR: { readonly mended: number; readonly crew: number; readonly mends: number }; readonly HULL: Readonly<Record<Hard, number>>; readonly JAM: { readonly at: number; readonly brings: number }; readonly TURNED: { readonly hull: number }; readonly WRECK: { readonly looks: readonly number[] };
  readonly QUIET: { readonly watches: number; readonly mend: { readonly hull: number; readonly times: number }; readonly strip: { readonly hull: number } }; readonly YARD: { readonly price: { readonly small: number; readonly great: number }; readonly cards: { readonly price: Readonly<Record<string, number>> }; readonly plates: { readonly price: number }; readonly strike: number; readonly more: number };
  readonly SIGNALS: Readonly<Record<string, { readonly name: string; readonly choices: Readonly<Record<string, readonly [string, unknown, unknown]>> }>>; told(choice: readonly [string, unknown, unknown], trades?: readonly string[], name?: (id: string) => string): { readonly costs: string; readonly gives: string };
};

export type Ship = {
  readonly run: Road; readonly fight: Rules; readonly words: Words; readonly table: Table; readonly signs: Readonly<Record<string, { readonly name: string; readonly says: string }>>;
  /** The lanes that are open from `lane` between a row, counted from 0, and the one after it. */
  on(chart: Run["chart"], row: number, lane: number): readonly number[];
  future(rules: Rules, f: Fight, ends: number): Future; sight(future: Future, later: unknown, ahead: readonly unknown[]): Sight; taken(future: Future): { readonly marks: readonly Mark[] };
  boxOf(future: Future, m: Mark, words: Words, gripped: Rules["gripped"]): { readonly title: string; readonly lines: readonly string[]; readonly stops: string }; lostBy(future: Future, id: string, words: Words): string | null; amount(m: Mark): string; when(n: number): string; called(id: string, words: Words): string;
  /** Whether a key at a stop can be taken back, and how many keys one Undo takes. */
  backs(key: string): boolean; undone(keys: readonly string[]): { readonly steps: number; readonly named: number };
};

export async function openShip(): Promise<Ship> {
  const from = (file: string): Promise<any> => import(new URL(file, HOME).href);
  const [{ run, fight }, { WORDS }, table, { on }, { future }, { sight, taken }, { boxOf, lostBy, amount, when, called }, { ICONS }, { backs, undone }] = await Promise.all(
    ["content/run.ts", "play/grid/shadow/words.mjs", "play/run/table.mjs", "play/run/chart.mjs", "play/grid/board/future.js", "play/grid/board/sight.js", "play/grid/board/signs.js", "play/grid/board/icons.js", "play/run/undo.mjs"].map(from),
  );
  return { run, fight, words: WORDS, table, signs: ICONS, on, future, sight, taken, boxOf, lostBy, amount, when, called, backs, undone };
}

export const cardName = (g: Ship, id: string): string => g.words.cards[id]?.name ?? id;
export const partName = (g: Ship, id: string): string => g.words.parts[id]?.name ?? id;
/** The fight the run is in, once he has given his orders. */
export const inFight = (s: Run): Fight | null => (s.place === "fight" ? s.fight : null);
/** Whether a key ends what can be taken back: the page's own rule (games/broadside/client/engine.ts). */
export const stays = (g: Ship, was: Run, is: Run, key: string, events: readonly Happening[]): boolean => (was.place === "stop" ? !g.backs(key) : is.place !== "fight" || /^(end|his)\b/.test(key) || events.some((e) => e.t === "draw"));
