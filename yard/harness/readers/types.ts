// Readers (DESIGN 3.3, 7.4): a model that looks at one recorded frame and answers a question about it, such as whose
// turn it is and what is asked. A reader runs in a reader stage, never inside a loop's budget. The stage photographs
// each page, calibrates each reader on planted pictures and known-good ones, replaces a reader that passes a plant or
// fails a good frame, asks every page the question applies to, and writes the answers to a cache keyed by the frame's
// hash. A loop's check reads that cache and fails a frame with no verdict; two of three trusted model readers decide.
//
// Two kinds of reader. A model reader is handed a picture and the question's words, and nothing else: no facts, no
// tags, no file name, nothing that says what the right answer is (DESIGN risk row 10: "A reader sees only the frame").
// A scripted reader reads a page's fact file; it proves the machinery and judges no game (scripted.ts).

import type { FrameFacts } from "../checks/screen/facts.ts";
import type { RowId } from "../checks/types.ts";

export type { FrameFacts };

/** One frame at one size, as a scripted reader is given it. */
export type ReaderFrame = {
  /** The frame's hash at this size: its save and tags, and what is drawn (frames.ts `frameKey`). */
  readonly key: string;
  readonly frame: { readonly id: string; readonly tags: readonly string[]; readonly hash: string };
  readonly size: string;
  readonly facts: FrameFacts;
};

/** A photograph of one page, as a model reader is handed it: a PNG alone in a folder of its own, under a name that says nothing. */
export type Picture = { readonly file: string };

/** An answer: each field of the question with one of its options. */
export type Answer = Readonly<Record<string, string>>;

export type Grade = { readonly reads: boolean; readonly why: string };

/**
 * What a model reader is told: the question's words and options, never how an answer is graded. `free`: fields the
 * reader answers in its own words, each with what to write (the cold read's "what would they say?"); an answer holds
 * them as written, and no grade reads them. `system`: the reader's standing words, when they are not a picture's.
 */
export type Words = {
  readonly id: string;
  readonly ask: string;
  readonly fields: Readonly<Record<string, Readonly<Record<string, string>>>>;
  readonly free?: Readonly<Record<string, string>>;
  readonly system?: string;
};

export type Question = Words & {
  readonly rows: readonly RowId[];
  /** Which frames it is asked of. */
  applies(f: FrameFacts): boolean;
  /** The answer held to what the engine knows of the frame: whether the screen read. */
  grade(a: Answer, f: FrameFacts): Grade;
  /** Why a frame it applies to cannot be asked (its options lack the right answer), or null. */
  unaskable?(f: FrameFacts): string | null;
  /**
   * How a model reader is calibrated on it (pictures.ts): the sizes the reference's known-good page is photographed
   * at, the plants laid on the judged game's page (each read by the one field it breaks), and the question a known-good
   * page of the reference is asked when this one's options are the judged game's own. Absent: the first look's.
   */
  readonly calibrate?: {
    readonly knownGood: readonly string[];
    /** `question`: the question the planted frame is asked and graded by, when the plant changes the question's words too. */
    readonly plants: Readonly<Record<string, { readonly name: string; readonly field: string; readonly value: string | null; readonly question?: Question }>>;
    readonly onReference?: (gameId: string, f: FrameFacts) => Promise<Question>;
  };
};

/** What one model call cost. */
export type Spend = { readonly ms: number; readonly input: number; readonly output: number };

export type ModelReader = {
  readonly kind: "model";
  readonly id: string;
  /** Changes when its model, prompt or the question's words do: its answers and calibration are its version's. */
  readonly version: string;
  /** The command line tool it calls, named when the stage cannot reach it. */
  readonly tool: string;
  readonly model: string;
  /**
   * One answer; throws a `ToolFault` (the tool did not answer) or a `BadAnswer` (the reply is not an answer). With no
   * picture the reader is handed the question's words alone, in an empty folder of its own.
   */
  read(q: Words, picture: Picture | null): Promise<{ readonly answer: Answer; readonly spend: Spend }>;
};

export type ScriptedReader = {
  readonly kind: "scripted";
  readonly id: string;
  readonly version: string;
  read(q: Question, frame: ReaderFrame): Promise<Answer>;
};

export type Reader = ModelReader | ScriptedReader;

/** The tool did not answer: not on the path, a time limit, a refusal, no reply. `retryAfter`: seconds it said to wait. */
export class ToolFault extends Error {
  readonly tool: string;
  readonly retryAfter: number | null;
  constructor(tool: string, why: string, retryAfter: number | null = null) {
    super(`${tool}: ${why}`);
    this.tool = tool;
    this.retryAfter = retryAfter;
  }
}

/** The reply is not an answer: a field off its options, or a turn that did more than look at the picture. */
export class BadAnswer extends Error {}

/** One reader's answer to one question on one frame. */
export type CacheEntry = {
  readonly key: string;
  readonly question: string;
  readonly reader: string;
  readonly version: string;
  readonly answer: Answer;
  readonly at: string;
  /** The look of the picture the reader was shown (look.ts), or null for a scripted reader on a page read without one. */
  readonly look: string | null;
  /** The game whose folder it was written in, inside what is signed. */
  readonly game?: string;
  /** The reader stage's signature (sign.ts): an entry without one that verifies is not counted. */
  readonly sig?: string;
};

/** One calibration frame: what it was, what was expected, what the reader's answer came to. */
export type CalibrationFrame = { readonly name: string; readonly expect: "reads" | "does not read"; readonly got: "reads" | "does not read" | "no answer"; readonly why: string };

/** How a reader did on the calibration frames of one run. */
export type Calibration = {
  readonly question: string;
  readonly reader: string;
  readonly version: string;
  /** A scripted reader's calibration proves the machinery; only a model reader's judges a game (first-look.check.ts). */
  readonly kind: "model" | "scripted";
  /** The facts it was calibrated before reading: their client build. */
  readonly run: string;
  readonly trusted: boolean;
  readonly frames: readonly CalibrationFrame[];
  /** A model reader's calls on the calibration frames: how many, and the mean time and tokens of one. */
  readonly spend?: { readonly calls: number } & Spend;
  readonly at: string;
  /** The game whose folder it was written in, inside what is signed. */
  readonly game?: string;
  /** The reader stage's signature (sign.ts). */
  readonly sig?: string;
};
