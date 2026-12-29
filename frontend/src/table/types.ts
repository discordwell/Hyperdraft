/** What the server's table says (`src/server/routes/table.py`). One shape, `Page`, answers every request. */

export type Who = 'you' | 'foe';

/** A value in a previewed board that something hidden decides. */
export interface Unsure {
  unsure: true;
  /** One of the cards of a pile that may lie there or not: how many they are is unsure too. */
  maybe?: true;
  /** A card that nobody has seen (it comes off a deck): it is none of those that lay there before. */
  new?: true;
}
export const isUnsure = (v: unknown): v is Unsure => typeof v === 'object' && v !== null && (v as Unsure).unsure === true;
/** The one that stands in every forecast the page is given: drawn as text it reads "?", in a board that never thought of it too. A plain
 * `{unsure: true}` drawn so made React drop the whole page, twice on one day (the draft's Jadelight Ranger, Pokemon's "Ready"; 2026-12-24). */
const drawn = (it: Unsure): Unsure => Object.defineProperties(it, {
  [Symbol.iterator]: { value: function* () { yield '?'; } }, // React draws what it can walk through
  toString: { value: () => '?' },
});
const UNSURE = drawn({ unsure: true }), MAYBE = drawn({ unsure: true, maybe: true }), NEW = drawn({ unsure: true, new: true });
/** A forecast fresh from the server, with that one in every place where something hidden decides. */
export function drawable<T>(told: T): T {
  if (isUnsure(told)) return (told.maybe ? MAYBE : told.new ? NEW : UNSURE) as T;
  if (typeof told === 'object' && told !== null) for (const [key, value] of Object.entries(told)) if (typeof value === 'object') (told as Record<string, unknown>)[key] = drawable(value);
  return told;
}

/** Every game's board has the two sides and its cards by id; the rest is the game's own (`src/table/games/<id>.py`). */
export interface Board {
  turn: number;
  /** Whose turn it is, in a game where the other side may answer in it. */
  active?: Who | null;
  you: Record<string, unknown>;
  foe: Record<string, unknown>;
  cards: Record<string, { name: string } & Record<string, unknown>>;
}

export interface Move {
  id: string;
  label: string;
  kind: string;
  source: string | null;
  targets: string[];
  modes: number[];
  placement: string | null;
  x: number | null;
  /** Why it cannot be made now; null when it can. */
  why_not: string | null;
  /** Set by a game's own `moves`: only a pull finds it. Its thing has no light for it, and a press there reads the thing as before. */
  pulled?: boolean;
  /** It turns something up: it cannot be taken back, and its preview has `Unsure` parts. */
  chance: boolean;
  attackers: string[];
  blocks: [string, string][];
}

/**
 * Something that happened inside one step, shown in order before the step's board is. The kinds are the game's own; the
 * frame draws these fields of any of them, and a game that sends others says how they read (`GameModule.beat`).
 */
export type Beat = {
  kind: string;
  /** A line goes from here to each of the targets. */
  source?: string | null;
  targets?: string[];
  /** Said at the targets: "Countered", "Guarded". A number that `set` changes says so by itself. */
  words?: string;
  /** What they say is seen on the table itself (night falls, a stone goes over): they stand in the list of what happened, and do not float over it. */
  seen?: boolean;
  /** It is good for whom it happens to: green instead of red. */
  good?: boolean;
  /** The board from this beat on, by path: `{ 'c12.health': 2, 'foe.minions': [...] }`. */
  set?: Record<string, unknown>;
  /** A card held up with its words while this beat lasts. The source of a beat of kind `trap`, `spring` or `secret` is, by itself. */
  shows?: string;
  /** Where the card it shows comes from, its back up: a key of `el` (`zone:foe.deck`). Default: where it lies, or out of a hand. */
  drawn_from?: string;
  /** The card it shows is only seen, not read: it takes the time of `lasts`, whatever its words are. */
  glance?: boolean;
  /** What the played card is for where that is none of the things: a key of `el`. Held up, it goes on toward there. */
  toward?: string;
  /** What the line at the top says while this is told, in place of what the step was: nobody ended a turn that took 5 of 25 (Depths' mine, 2026-12-29). */
  tells?: string;
  /** With it your turn begins: the sign of it comes now, and what the turn brings you after this beat (Finance: the bill of theirs falls first, in the same step; 2026-12-29). */
  calls?: boolean;
  /** How long it stays, against the others: 2 is twice as long. */
  lasts?: number;
  /** What is used in this step does it before everybody's eyes: its card is held up only while it has words nobody has read. */
  acts?: boolean;
  /** From this beat on the card that was played stands on the board, and is no longer held up over it. */
  down?: boolean;
  /** Its line in the log. After the name of `by`, from its verb on ("springs the trap Jaws"); without `by`, a whole line.
   * Default: made of the names and numbers above. Null: the step's own line has said it. */
  says?: string | null;
  by?: Who;
  /** The voice it is heard with (`audio/types.ts`); null for none. Default: what its numbers say (`heard.ts`). */
  sound?: string | null;
} & Record<string, unknown>;

export interface Step<B extends Board = Board> {
  n: number;
  by: Who | null;
  /** The move's kind, `alone` for one that nobody chose, or the table's own: `deal`, `undo`, `fault`, `over`. */
  kind: string;
  label: string;
  source: string | null;
  targets: string[];
  placement: string | null;
  board: B;
  beats: Beat[];
  undoes: number | null;
}

export interface Deck {
  id: string;
  name: string;
  line?: string;
  /** The same to whoever plays against it: "Put out their torches" stood under "Against" (27 December 2026). */
  across?: string;
  art?: string | null;
  side?: string | null;
  /** The pictures of the five cards that make it, its face in the middle. */
  makes?: string[];
  /** What Hard puts beside this one, by the toss, where nobody has chosen the other deck. */
  answers?: string[];
}

export type Level = 'regular' | 'hard';
export const LEVEL_WORDS: Readonly<Record<Level, string>> = { regular: 'Regular', hard: 'Hard' };

/** The seat of an AI from outside. `code` lets it in; `name` is null until it has sat down. */
export interface Guest extends Visitor {
  side: Who;
}

/** A person's own AI in a seat of theirs, at a match or at a draft. */
export interface Visitor {
  /** What opens the seat; told until somebody sits in it. */
  code: string | null;
  name: string | null;
  /** Heard from in the last two minutes. */
  here: boolean;
  /** Its last remark, made at that step. */
  said: { at: number; text: string } | null;
}

export interface Page<B extends Board = Board> {
  id: string;
  game: string;
  level: Level;
  decks: Record<Who, Deck>;
  /** What this match is one of several in (a draft and its three matches); null for a match by itself. */
  run?: string | null;
  /** The number of the last step there is; `steps` holds those after the one asked from. */
  last: number;
  steps: Step<B>[];
  turn: Who | null;
  /** Nobody at this page moves: it looks over the shoulder of the AI in `you`. `turn` stays `foe` until the end. */
  watch: boolean;
  /** Whose move it is, also in a watched match. */
  moving: Who | null;
  guest: Guest | null;
  /** The kind of decision you owe: `main`, `block`, `target`, `choice`, ... */
  ask: string | null;
  moves: Move[];
  undo: { can: boolean; why: string | null };
  over: {
    won: boolean | null;
    cause: string;
    turns: number;
    /** The game itself broke and the match could not go on. */
    broke?: boolean;
  } | null;
  /** Answers to a move or an undo: why it was not done. */
  refused?: string | null;
  /** The move was made against an older step; look again. */
  late?: boolean;
  /** The move was not made: it would lose you the match. Sent again as it is, it is made. */
  loses?: boolean;
  /** You have lost it, in a game that names the turn that cost it (`Dearest`). */
  dearest?: boolean;
}

/** The turn that cost a lost match (`src/table/dearest.py`), in the server's words. Between the steps `at` and `to` it was played; `steps` follow on `at`: the better way, played out. */
export interface Dearest<B extends Board = Board> {
  turn: number;
  /** "Turn 4 cost you the most". */
  says: string;
  /** What the two ways are called. */
  yours: string;
  better: string;
  at: number;
  to: number;
  steps: Step<B>[];
}

/** `won`: it wins the match, whatever is hidden. */
export type Preview<B extends Board = Board> = { ok: true; sure: boolean; won?: boolean; board: B } | { ok: false; reason: string };

export interface GameOnTable {
  id: string;
  name: string;
  decks: Deck[];
  first: Record<Who, string>;
  levels: Level[];
  /** One deck can go through six others here, and take cards out of them (`road/`). */
  road?: boolean;
}

export interface OpenMatch {
  game: string;
  deck?: string;
  foe_deck?: string;
  level?: Level;
  /** The side an AI from outside plays; with `you`, the page watches it. */
  guest?: Who;
  /** The deal; without one, chance. A lesson is given in a deal of its own. */
  seed?: number;
  options?: Record<string, unknown>;
}
