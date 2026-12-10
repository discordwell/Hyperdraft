// Intake's types (DESIGN 1.4, 1.5). An owner's message goes in; ledger rows come out, each with a mark, a binding
// (kept or loose), a holder and a scope.
//
// The split of the work: the judge (a model, behind `Judge`) reads the message and says, for each remark, what the
// owner said and what kind of remark it is. Intake's code (rules.ts) then binds each remark by DESIGN 1.5's table:
// the binding and the holder follow from the mark, and no reading of the judge's can turn an example into a kept
// rule or put a gate on a loose row.

import type { StageId } from "../graph.ts";
import type { LedgerRow, Mark } from "../ledger/schema.ts";

/** An owner's message as it arrived. The text never enters the repository: it is kept in the inbox (apply.ts). */
export type Message = {
  readonly game: string;
  /** When it arrived, ISO. */
  readonly at: string;
  /** As typed or dictated. */
  readonly text: string;
};

/** The six kinds of property a gate may hold (DESIGN 1.5). Anything else is held by a census, never a gate. */
export const GATE_KINDS = {
  1: "the game does what its text and its plan say",
  2: "an input leaves state as the player expects",
  3: "the screen shows every control and every state at every size",
  4: "the content is whole",
  5: "an unhedged owner number",
  6: "machine hygiene",
} as const;
export type GateKind = keyof typeof GATE_KINDS;

/** One remark of the message, as the judge reads it. */
export type Remark = {
  /** The owner's words for this remark, copied from the message. Parts are joined with " / ". */
  readonly quote: string;
  /** What it asks of the game, in one sentence. */
  readonly rule: string;
  /** Judged from the whole message (DESIGN 1.4, step 3). */
  readonly mark: Mark;
  /** The judge's reason, in a line: which words told it. */
  readonly why: string;
  /** A short name for the thing, lower-case words joined by hyphens ("no-clock", "summons"): check ids are made from it. */
  readonly name: string;
  /**
   * Whether the property can be decided yes or no with no fair exception, and which of the six kinds it is; null when
   * it cannot. Read only for an instruction, a complaint and an owner number.
   */
  readonly gate: GateKind | null;
  /**
   * Why the remark is this game's alone and no lesson for another game, in a line (its theme, its world, its own content
   * or numbers, a verdict on its build); null when it is a lesson for every game, which is the default: what the owner
   * says while one game is built teaches the next (BRIEF 5.27). A remark that holds a lesson beside this game's fact is
   * two remarks, the fact with its reason and the lesson with none.
   */
  readonly alone: string | null;
  /** A complaint: each instance the owner named. Each is fixed, and only those (1.4, step 6). */
  readonly instances: readonly string[];
  /**
   * The stages whose work the row bears on. A row held by a brief line, or told while it waits for its check, is carried
   * by these stages' briefs only. Empty only for a direction or a question (judge.ts refuses it otherwise).
   */
  readonly stages: readonly StageId[];
  /** Every-game rows this remark contradicts (a theme about a countdown against the no-clock default). */
  readonly conflicts: readonly string[];
};

/** The judge's answer for one message. */
export type Reading = {
  /** Two or three lines of what was understood, because dictation garbles names (1.4, step 2). */
  readonly restate: readonly string[];
  readonly remarks: readonly Remark[];
};

/** What the judge is given beside the message. */
export type JudgeContext = {
  readonly game: string;
  /** The ledger's every-game rows: the theme and the opening notes are read against them (1.5). */
  readonly everyGame: readonly LedgerRow[];
  /** The stage ids of the graph, for `stages`. */
  readonly stages: readonly StageId[];
};

/** The model that reads a message. Tests use recorded readings (judge.ts); no model call runs in a test. */
export type Judge = {
  readonly id: string;
  read(message: Message, ctx: JudgeContext): Promise<Reading>;
};

/** A ledger row without its id: intake numbers rows when it writes them (apply.ts). */
export type NewRow = Omit<LedgerRow, "id">;

/** One remark, bound. */
export type Bound = {
  readonly row: NewRow;
  readonly remark: Remark;
  /** The stages whose briefs carry it, when its holder is a brief line or a line told while it waits; else null. */
  readonly carry: readonly StageId[] | null;
  /** What makes sure, in words: "a gate", "a census", "a band", "built first as given; no check", ... */
  readonly held: string;
  /** Fix items, one an instance the owner named, each for the lane that owns the place. */
  readonly fixes: readonly string[];
  /** Readings the code made beside the judge's, in words (a hedge in a kept remark's words). Shown, never applied. */
  readonly flags: readonly string[];
};

export type IntakeResult = {
  readonly judge: string;
  readonly restate: readonly string[];
  readonly bound: readonly Bound[];
  /** Each conflict with an every-game row: a logged reading with both variants kept, never a silent win (1.5). */
  readonly conflicts: readonly { readonly remark: string; readonly row: string }[];
};
