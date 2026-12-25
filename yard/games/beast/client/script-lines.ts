// When each line of the last room's script is said (content/act3/script.ts), and what stands on the page at any moment of
// it: pure, read by the page (script-stage.tsx) and by the replay that waits for the two scenes (beats.tsx).
//
// Every line is shown whole, letter for letter, one after another, each from where it is said: his from him, hers from her
// at the laptop, the machine's on the machine. Regression (2026-12-23): the turn's lines were laid as captions, three at the
// most, and a turn with more showed its first sentence alone, so his answers on T2 and the end of T3's line never came.

import type { ScriptLine } from "../content/act3/script.ts";
import { AFTER_FIVE, CLOSING, PREPARES, RUTH_COMES, SCRIPT, TYPED } from "../content/act3/script.ts";
import type { ClosePart } from "./shape.tsx";

/** Where a line is said: over him, over her at the laptop, or on the machine's own screen. */
export type Place = "him" | "her" | "machine";
/** Whose fingers put a line on the machine, or null for a line that is said. */
export type Hand = "hers" | "its" | null;

/** A line and its moments, in ms from the turn's opening at Normal: said from `at`, whole at `whole`, gone at `upto`. */
export type Timed = { readonly line: ScriptLine; readonly place: Place; readonly hand: Hand; readonly at: number; readonly from: number; readonly whole: number; readonly upto: number };

/** How long a line takes to read once. */
const READS = { least: 300, letter: 24 } as const;
/** A letter said aloud, ms. */
const SAYS = 24;
export const readsIn = (text: string): number => READS.least + READS.letter * text.length;
/** How long a line of what the two of them say as she comes in stands before the next, over their heads in the room (2026-12-25, as asked: each long enough to be read); a press takes the next. */
const TALK = { least: 850, letter: 48 } as const;
const standsFor = (l: ScriptLine): number => (RUTH_COMES.includes(l) ? TALK.least + TALK.letter * l.text.length : readsIn(l.text));

/** The window comes up out of the lid, and goes back in; the verb stands alone this long; a letter of hers and one of the machine's; ENTER; hers stand on. */
export const TERMINAL = { opens: 260, shuts: 200, verb: 380, hers: 42, its: 19, enter: 190, sent: 520 } as const;
// 2026-12-23, as asked: two seconds at the least, and only then does what the turn brings land. It was 0.8 s, with that and the deal over it.
/** How long a line of the machine's stands whole, before its window goes back in. */
export const STANDS = 2000;
// 2026-12-23, as asked: T2 is a small exchange, her question, a breath, his answer, a shorter breath, and what he adds.
/** Between a question and its answer, and between that and what he adds. */
export const BREATHS = { answer: 420, adds: 230 } as const;

const placeOf = (l: ScriptLine): Place => (l.by === "player" ? "him" : l.by === "keeper" ? "her" : "machine");

/** What Claude's line opens with, its logo and its verb: it stands before the rest is typed. */
export function verbOf(l: ScriptLine): string {
  return l.by === "terminal" ? (/^\S+ \S+ /.exec(l.text)?.[0] ?? "") : "";
}

/** The lines a turn's scene holds the replay for: what the two of them say as Ruth comes in, what is said as T5 is over, and the close as T7 is survived. */
const SCENES: Readonly<Record<number, readonly ScriptLine[]>> = { [PREPARES]: RUTH_COMES, 6: AFTER_FIVE, 8: CLOSING };
export const sceneAt = (turn: number): readonly ScriptLine[] => SCENES[turn] ?? [];

/** The turn that opens on the close. Its scene is one hold, so one press ends all of it. */
export const CLOSES_ON = 8;
/** How many of a turn's lines the replay waits on, each as it is told. */
export const heldAt = (turn: number): number => (turn === CLOSES_ON ? 1 : sceneAt(turn).length);

const asks = 500, finger = asks + readsIn(CLOSING[0]!.text);
/** When the close goes on, in ms from its start at Normal: the room has gone still; the machine asks; the camera is on her finger; ENTER is down. */
export const CLOSE = { asks, finger, down: finger + 900 } as const;
// 2026-12-23, as asked: a full second of nothing after the key, no sound, no motion and no line. Fast does not shorten it.
export const NOTHING = 1000;
export const closePart = (ms: number): ClosePart => (ms < CLOSE.asks ? "still" : ms < CLOSE.finger ? "asks" : ms < CLOSE.down ? "finger" : "down");

/** The lines a turn opens on: all of them, or without its scene where that was `seen`. */
export function linesAt(turn: number, seen: boolean): readonly ScriptLine[] {
  const all = SCRIPT[turn] ?? [];
  return seen ? all.slice(sceneAt(turn).length) : all;
}

/** Lines one after another. `still`: all at once, for as long as they all take to read (motion off, and Instant). */
export function timed(lines: readonly ScriptLine[], still = false): readonly Timed[] {
  if (still) {
    // What is said after what is typed waits till that has been read: it would stand behind the machine's window.
    const out: Timed[] = [];
    for (let i = 0, at = 0; i < lines.length; ) {
      const machine = placeOf(lines[i]!) === "machine", next = lines.findIndex((l, k) => k > i && (placeOf(l) === "machine") !== machine), group = lines.slice(i, next < 0 ? lines.length : next);
      const upto = at + Math.max(group.reduce((a, l) => a + standsFor(l), 0), STANDS);
      out.push(...group.map((line): Timed => ({ line, place: placeOf(line), hand: null, at, from: at, whole: at, upto })));
      at = upto;
      i += group.length;
    }
    return out;
  }
  const out: Omit<Timed, "upto">[] = [];
  let t = 0;
  lines.forEach((line, i) => {
    const place = placeOf(line), before = out.at(-1);
    if (place !== "machine") {
      const at = before === undefined ? 0 : t + (before.place === place ? BREATHS.adds : BREATHS.answer);
      out.push({ line, place, hand: null, at, from: at, whole: at });
      t = at + standsFor(line);
      return;
    }
    const typed = line.by === "terminal" || TYPED.includes(line);
    const at = before === undefined ? 0 : t;
    const opens = before?.place === "machine" ? 0 : TERMINAL.opens;
    if (!typed) {
      out.push({ line, place, hand: null, at, from: at + opens, whole: at + opens });
      t = at + opens + readsIn(line.text);
      return;
    }
    const hand = line.by === "terminal" ? "its" : "hers";
    const verb = verbOf(line);
    const from = at + opens + (verb === "" ? 0 : TERMINAL.verb);
    const whole = from + (line.text.length - verb.length) * TERMINAL[hand];
    out.push({ line, place, hand, at, from, whole });
    t = whole + (hand === "its" ? STANDS + TERMINAL.shuts : i === lines.length - 1 || placeOf(lines[i + 1]!) !== "machine" ? TERMINAL.sent : TERMINAL.enter);
  });
  // What was said stands until the talk is over: until the machine's window comes up, or the last of it is read.
  // And the machine's window is back in it before anybody speaks again: a line of hers would stand behind it.
  return out.map((x, i) => ({ ...x, upto: out.slice(i).find((y) => (y.place === "machine") !== (x.place === "machine"))?.at ?? t }));
}

/** How much of a line stands at `ms`: its letters, or null before it is said and once it is gone. */
export function lettersAt(x: Timed, ms: number): number | null {
  if (ms < x.at || ms >= x.upto) return null;
  if (x.hand === null || ms >= x.whole) return x.line.text.length;
  const verb = verbOf(x.line).length;
  return ms < x.from ? verb : verb + Math.floor((x.line.text.length - verb) * ((ms - x.from) / (x.whole - x.from)));
}

/** Who is saying a line at `ms`, his mouth or hers open for as long as it takes to say, or null. */
export const sayingAt = (lines: readonly Timed[], ms: number): "him" | "her" | null =>
  lines.map((x) => (x.place !== "machine" && ms >= x.at && ms < x.at + SAYS * x.line.text.length ? x.place : null)).find((by) => by !== null) ?? null;

/**
 * How long the replay waits on line `i` of a turn off its scene: on the machine's until it has been read and its window is
 * back in the lid, so what comes in comes after it; on the last of what is said as Ruth sits down (it is told as his turn to
 * prepare is over, 2026-12-25), until all of it is over; on any other not at all.
 */
export function turnHold(turn: number, i: number, still: boolean): number {
  const lines = SCRIPT[turn] ?? [];
  const waits = lines[i]?.by === "terminal" || (turn === PREPARES && i === lines.length - 1);
  return waits ? timed(linesAt(turn, true), still)[i - sceneAt(turn).length]!.upto : 0;
}

/** How long the replay waits on line `i` of a turn's scene: until the next is said, and the last until it has been read. */
export function sceneHold(turn: number, i: number): number {
  const lines = timed(sceneAt(turn));
  const x = lines[i];
  return x === undefined ? 0 : (lines[i + 1]?.at ?? x.upto) - x.at;
}
