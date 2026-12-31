// PUT IT DOWN as a session plays it (bin/put-it-down-session.ts). The game lies on its lead's branch (games/put-it-down) and stands on
// packages/run, so nothing of the game is imported here: `openPid` loads it, and what is taken of it is named below.

import type { Act, Observation, RunEvent, RunState as Run } from "../../../run/src/index.ts";
import type { Entries } from "../../../wiki/src/entries.ts";

export const GAME = "put-it-down";
/** The first day of a player: the page has two keys among the first ones offered to whoever has not finished a run yet. */
const FIRST_RUN = { runs: 0 } as const;

type Mine = { readonly gold: true; /** `late` is reckoned as a stop is come to, and still speaks of the last act at the foot of the next: whether the hour is past the minutes say. */ readonly own: { readonly late: boolean; readonly floor: number } };
export type RunState = Run<Mine>;
export type Seen = Observation<Mine>;
export type Does = Act<Mine>;
export type Happens = RunEvent<Mine>;
export type Difficulty = "regular" | "hard";

/** His end, or hers. */
export type End = 0 | 1;
export type Two = readonly [number, number];
export type Body = {
  readonly uid: string; readonly id: string; /** 0 beside him to 8 beside her; -1: on the floor at `side`, or in the piano. */ readonly place: number; readonly side: End; readonly weight: number; readonly want: number;
  readonly hung?: true; readonly inside?: object; readonly fell?: true;
};
export type Fight = {
  readonly turn: number; readonly tips: number; readonly breath: Two; readonly h: Two; readonly reach: Two; readonly just: Readonly<Record<"full0" | "full1", number>>; readonly stay: Readonly<Record<string, number>>; readonly prop: Two; readonly owe: Two;
  readonly rules: Readonly<Record<string, number>>; readonly who: readonly Body[]; readonly waits: readonly { readonly id: string; readonly want: number; readonly side: End }[];
  readonly lift: { readonly gone: number; readonly here: boolean } | null; readonly cage?: { readonly lit: number; readonly n: number }; readonly lid: readonly string[]; readonly skate: End | null;
  /** The corner of the second act: how many bits it has come round, and which end has been down at its mark since. */ readonly corner?: { readonly n: number; readonly been: readonly [boolean, boolean] };
  readonly hand: readonly string[]; readonly draw: readonly string[]; readonly gone: readonly string[]; readonly down: End | null;
};
type Lost = Readonly<Record<string, number>>;
export type Slide = {
  readonly t: "slide"; readonly uid: string; readonly far: number; readonly counts: number; readonly each: number; readonly times?: number; readonly halved?: Lost; readonly dir: -1 | 1; readonly lost: Lost; readonly off?: End; readonly hit?: string;
};
export type Weigh = { readonly t: "weigh"; readonly heavy: Two; readonly up: Two; readonly held: Two; readonly short: Two; readonly rests?: End };
/** What a moment of a fight shows (fight/beam.ts `Ev`). */
export type Ev =
  | Slide | Weigh
  | { readonly t: "tip"; readonly from: Two; readonly to: Two; readonly sink?: true; readonly hops?: readonly string[] }
  | { readonly t: "act"; readonly uid: string; readonly does: string; readonly far: number }
  | { readonly t: "tell"; readonly lost: Lost; readonly music?: true; readonly crash?: { readonly uid: string; readonly n: number }; readonly after?: { readonly behind: readonly number[] } }
  | { readonly t: "strike"; readonly uid: string; readonly lost: Lost }
  | { readonly t: "go"; readonly uids: readonly string[]; /** The fight is over by it, whatever they still want. */ readonly last?: true }
  | { readonly t: "helps"; readonly uids: readonly string[]; readonly carries?: Two }
  | { readonly t: "lift"; readonly does: "goes" | "comes" | "opens"; readonly uids: readonly string[] }
  | { readonly t: "in" | "comes"; readonly uid: string }
  | { readonly t: "thing"; readonly id: string }
  | { readonly t: "cake"; readonly off: End }
  | { readonly t: "wakes"; readonly more: Lost }
  | { readonly t: "round" }
  | { readonly t: "stay" | "crack" | "arrives" };
export type Shown = { readonly fight: Fight; readonly ev: Ev | null };

export type Stepped = { readonly ok: true; readonly state: RunState; readonly events: readonly Happens[]; readonly reveals: boolean };
type Kind = { readonly name: string; readonly weight: number; readonly grip: number; readonly way: string; readonly thing?: true };
/** Who does not slide, and who is in his way. */
export type Stuck = { readonly uid: string; readonly by: Body };
type Said = { readonly title: string; readonly line: string };
type InDeck = { readonly uid: string; readonly id: string; readonly level: number };
export type AskPage = { readonly id: string; readonly kind: string; readonly title: string; readonly text: string; /** Each has a line of its own at the end of the text. */ readonly questions?: readonly unknown[] };

export type Pid = {
  readonly run: { legal(s: RunState): readonly Does[]; step(s: RunState, key: string): Stepped | { readonly ok: false; readonly why: string }; ended(s: RunState): "won" | "lost" | null };
  readonly book: { readonly rest?: readonly { readonly id: string; readonly does: readonly { readonly v: string; readonly n?: number }[] }[] };
  readonly turnMinutes: number;
  /** How many acts a run has. */
  readonly acts: number;
  readonly client: {
    readonly engine: { newRun(o: { readonly seed: number; readonly difficulty: Difficulty }, profile: { readonly runs: number }): RunState; observe(s: RunState): Seen; name(o: Seen, key: string): string; narrate(log: readonly Happens[]): readonly string[] };
    cardName(id: string, level: number): string; losesRun(f: Fight): boolean; pitched(f: Fight, uids: readonly string[]): readonly string[];
  };
  readonly words: {
    readonly words: { name(id: string): string; card(id: string, level: number): { readonly cost: number | null; readonly text: string }; more(id: string, level: number): boolean; artifactWords(id: string): string };
    stopIn(kind: string, act: number): { readonly name: string; readonly says: string }; readonly GROUP_NAMES: Readonly<Record<string, string>>; wonAt(act: number): string; readonly ENDINGS: { readonly lost: string };
    readonly PICKS: Readonly<Record<string, { readonly ask: string; readonly gone: string }>>; readonly SHUT: Readonly<Record<string, string>>; rungs(n: number): string;
  };
  readonly says: {
    readonly BOARD: Readonly<Record<"offer" | "find" | "finds", string>>; readonly KEYS: Readonly<Record<"none" | "on" | "up" | "walk" | "out", string>>; readonly TELLS: Readonly<Record<"none" | "leave" | "on" | "up" | "walk" | "out", string>>; readonly UNDO: { readonly none: string; readonly kept: string };
    readonly RESTS: Readonly<Record<string, string>>; oftener(n: number): Said; till(n: number, act: number): string; hourOf(act: number): string; readonly SEAM: { readonly says: string; rested(back: string | null): string }; readonly TO_AN_ACT: number; floorOf(act: number, row: number): number; onFloor(n: number): string; cleared(n: number): string; HOUSE(floor: number): Said;
  };
  readonly events: Readonly<Record<string, { readonly says: string; readonly named: Readonly<Record<string, string>> }>>;
  readonly door: {
    readonly door: { read(f: Fight, key: string): object | null; step(f: Fight, act: object): { readonly state: Fight; readonly events: readonly Shown[] } };
    cardOf(f: Fight, uid: string): InDeck; costOf(id: string, level: number): Two | null; costNow(f: Fight, uid: string): Two | null; whyNot(f: Fight, uid: string): string | null; nowOf(f: Fight, uid: string): { readonly says: string } | null;
    comesTo(id: string, level: number, deck: readonly { readonly id: string; readonly level: number }[]): number | null; readKey(key: string): { readonly end: End; readonly to: number } | { readonly uid: string; readonly aim: string | null } | null;
    readonly BREATH: Two; /** The seats that count for as long as something holds, or a key lies in the hand. */ seatsHeld(f: Fight): readonly number[];
  };
  readonly beam: {
    readonly TIRE: number; /** Where it slopes more than this the sailor holds on. */ readonly CLINGS: number; /** The rung where an end hangs level, and how many a ladder has. */ readonly START: number; readonly TOP: number; turnOver(f: Fight, log: Shown[]): void; over(f: Fight): "won" | "lost" | null; health(f: Fight): number; slope(f: Fight): number; isThing(w: Body): boolean; /** Something has made him let go: he slides at any slope. */ letGo(f: Fight, w: Body): boolean; signOf(f: Fight): number; lit(f: Fight): number; stopAt(f: Fight, on?: number): number;
    /** The slope from which he slides by himself, on these stairs. */ gripOf(f: Fight, w: Body): number; bitsOf(f: Fight): number; isRound(f: Fight): boolean; /** How high the two ends hang while nobody pulls. */ rest(f: Fight): Two;
    heavierBy(f: Fight): number; own(f: Fight): number; risesOf(f: Fight): number; breaksOf(f: Fight, short: number): number; comesNow(f: Fight): boolean; comesOut(f: Fight): { readonly id: string; readonly in: number } | null;
  };
  readonly foes: { readonly KINDS: Readonly<Record<string, Kind>>; readonly CAGE: { readonly squares: number }; readonly CORNER: { readonly mark: number }; readonly TRIPS: readonly unknown[]; /** What one stands before in an act's last fight, by its group. */ readonly LASTS: Readonly<Record<string, string>>; everySo(turns: number): string };
  readonly means: { willOf(f: Fight, uid: string): string; slidesAt(f: Fight, w: Body): { readonly at: number } | null; /** The sign over his head, and what he does as the turn ends where that is another; null for whoever does nothing. */ meansOf(f: Fight, uid: string): { readonly glyph: string; readonly ends?: string } | null };
  readonly outcomes: { stuckIn(f: Fight, now: Fight): readonly Stuck[]; outcomesOf(f: Fight): { /** Who would slide that way at some rung and at each of them has somebody in his way. */ readonly blocked: readonly Stuck[] } };
  readonly counts: { countedIn(f: Fight): readonly Said[]; heldIn(f: Fight): readonly Said[] };
  readonly behind: { saysOf(f: Fight): Said };
  readonly pages: readonly AskPage[];
  undoSpan(keys: readonly string[]): { readonly steps: number; readonly named: number };
};

const HOME = new URL(`../../../../games/${GAME}/`, import.meta.url);

export async function openPid(): Promise<Pid> {
  const at = (file: string): Promise<any> => import(new URL(file, HOME).href);
  const [content, client, words, says, events, door, beam, foes, means, outcomes, counts, behind, wiki, run, house] = await Promise.all(["content/index.ts", "client/engine.ts", "content/words.ts", "content/says.ts", "content/events.ts", "fight/door.ts", "fight/beam.ts", "fight/foes.ts", "fight/means.ts", "fight/outcomes.ts", "fight/counts.ts", "fight/behind.ts", "wiki/ask.ts", "../../packages/run/src/index.ts", "content/house.ts"].map(at));
  return { run: content.game.rules, book: content.book, turnMinutes: content.TURN_MINUTES, acts: house.ACTS, client, words, says, events: events.EVENTS, door, beam, foes, means, outcomes, counts, behind, pages: [...wiki.ask.pages, ...wiki.ask.later, ...wiki.ask.met], undoSpan: run.undoSpan };
}

/** The game's own wiki, as its page has it. Every fight is played for it, so it is made only where it is asked for. */
export const openWiki = async (): Promise<Entries> => ((await import(new URL("wiki/book.ts", HOME).href)) as { readonly entries: () => Entries }).entries();

export const newRun = (p: Pid, o: { readonly seed: number; readonly difficulty: Difficulty }): RunState => p.client.engine.newRun(o, FIRST_RUN);
/** The fight as the page has it, without the order of the pile; null where a question or another place is the page. */
export const fightOf = (o: Seen): Fight | null => ("at" in o.page && o.page.at === "fight" ? (o.page.fight as Fight) : null);
export const inFight = (p: Pid, s: RunState): Fight | null => (s.asks.length === 0 && s.place.at === "fight" ? fightOf(p.client.engine.observe(s)) : null);
/** The floor they are on; 0 in the street, and at the foot of the next act the one they have come from. */
export const floorIn = (p: Pid, s: Pick<RunState, "act" | "path" | "chart">): number => p.says.floorOf(s.act, s.chart.stops.find((x) => x.id === s.path.at(-1))?.row ?? -1);
