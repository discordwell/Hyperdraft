// Readers (DESIGN 3.3, 7.4): a model that looks at one recorded frame and answers a question about it, such as whose
// turn it is and what is asked. A reader runs in a reader stage, never inside a loop's budget. The stage calibrates
// each reader on planted frames and known-good ones, replaces a reader that passes a plant or fails a good frame, asks
// every frame the question applies to, and writes the answers to a cache keyed by the frame's hash. A loop's check
// reads that cache and fails a frame with no verdict; two of three trusted readers decide.

import type { FrameFacts } from "../../packages/client/src/shared/facts.ts";
import type { RowId } from "../checks/types.ts";

export type { FrameFacts };

/** One frame at one size, as a reader is given it. */
export type ReaderFrame = {
  /** The frame's hash at this size: its save and tags, and what is drawn (frames.ts `frameKey`). */
  readonly key: string;
  readonly frame: { readonly id: string; readonly tags: readonly string[]; readonly hash: string };
  readonly size: string;
  readonly facts: FrameFacts;
  /** A photograph of the frame at this size, when the stage has one: what a model reader looks at. */
  readonly picture: string | null;
};

/** An answer: each field of the question with one of its options. */
export type Answer = Readonly<Record<string, string>>;

export type Grade = { readonly reads: boolean; readonly why: string };

export type Question = {
  readonly id: string;
  readonly rows: readonly RowId[];
  /** The words a reader is given with the frame. */
  readonly ask: string;
  /** Each field and the options a reader picks from, each with the words it is given. */
  readonly fields: Readonly<Record<string, Readonly<Record<string, string>>>>;
  /** Which frames it is asked of. */
  applies(f: FrameFacts): boolean;
  /** The answer held to what the engine knows of the frame: whether the screen read. */
  grade(a: Answer, f: FrameFacts): Grade;
};

export type Reader = {
  readonly id: string;
  /** Changes when the reader does (another model, another prompt): its answers and calibration are its version's. */
  readonly version: string;
  read(q: Question, frame: ReaderFrame): Promise<Answer>;
};

/** One reader's answer to one question on one frame. */
export type CacheEntry = {
  readonly key: string;
  readonly question: string;
  readonly reader: string;
  readonly version: string;
  readonly answer: Answer;
  readonly at: string;
};

/** How a reader did on the calibration frames of one run. */
export type Calibration = {
  readonly question: string;
  readonly reader: string;
  readonly version: string;
  /** The facts it was calibrated before reading: their client build. */
  readonly run: string;
  readonly trusted: boolean;
  /** Each calibration frame: what it was, what was expected, what the reader's answer graded to. */
  readonly frames: readonly { readonly name: string; readonly expect: "reads" | "does not read"; readonly got: "reads" | "does not read"; readonly why: string }[];
  readonly at: string;
};
