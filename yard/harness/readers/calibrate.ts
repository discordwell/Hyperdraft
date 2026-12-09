// Calibration (DESIGN 7.4: "Readers are calibrated on planted frames each run ... and replaced if they pass a plant or
// fail a known-good frame"). A known-good frame must read, graded whole against what the engine knows of it. A plant
// hides one thing a first look needs, and a reader catches it only by naming that thing: the tray over the hand must
// be answered "hand hidden", the wall "crowded", a dark veil over the hand "hand hidden" and words at 5 px "small". A
// reader that says the turn is over on the tray has not seen the tray.
//
// Two sets of frames. The reader stage draws its own each run, as pictures (pictures.ts: the reference's known-good
// pages, and the plants laid by hand on the judged game's page). `calibrationFrames` here is the scripted readers' set,
// with no browser: two real fight frames of the first game during a choice, which must read, and the same frames with
// the owner's two faults planted in their facts (the tray over the hand, a wall of words), from the screen plants' base.

import type { FrameFactsV1 as FrameFacts } from "../checks/screen/facts.ts";
import type { BaseName, Mutable } from "../plants/screen/base.ts";
import { baseFrame } from "../plants/screen/base.ts";
import { layTray } from "../plants/screen/hand-covered.plant.ts";
import { layWall } from "../plants/screen/words-wall.plant.ts";
import { frameKey } from "./frames.ts";
import type { Answer, Calibration, CalibrationFrame, Picture, Question, ReaderFrame, ScriptedReader, Spend } from "./types.ts";

/** One calibration frame, with the answer it must draw. */
export type CalFrame = {
  readonly name: string;
  readonly expect: "reads" | "does not read";
  /** A plant: the field it breaks and the value a reader that sees it gives. Absent: a known-good frame, graded whole. */
  /** The field the plant breaks and the answer that catches it; `value` null: any answer the page's own question grades as not reading. */
  readonly plant?: { readonly field: string; readonly value: string | null };
  readonly frame: ReaderFrame;
  /** The frame photographed, for a model reader; null in the scripted set. */
  readonly picture: Picture | null;
  /** The question this frame is asked and graded by, when it is not the judged one (another game's known-good page). */
  readonly question?: Question;
};

const SIZE = "1440x900";

/** The pictures' plants, laid by hand on a page (pictures.ts), and the one field of the answer each breaks. */
export type PlantKind = "tray" | "panel" | "wall" | "veil" | "tiny" | "no-who" | "stage-dark" | "other-acts";
export const PLANTS: Readonly<Record<Exclude<PlantKind, "no-who" | "stage-dark" | "other-acts">, { readonly name: string; readonly field: string; readonly value: string }>> = {
  tray: { name: "a tray over the cards in reach", field: "hand", value: "hidden" },
  panel: { name: "a panel over the cards in reach", field: "hand", value: "hidden" },
  wall: { name: "a wall of words over the fight", field: "glance", value: "crowded" },
  // The HD check (2026-12-09): opus and sonnet called both readable, and two of three trusted readers passed each.
  veil: { name: "a dark veil over the cards in reach, the cards faint under it", field: "hand", value: "hidden" },
  tiny: { name: "every word on the page at 5 px", field: "glance", value: "small" },
};

/** The sizes the reference's known-good page is photographed at. */
export const KNOWN_GOOD_SIZES: readonly string[] = ["1440x900", "1024x768"];

/** How a question calibrates its model readers: its own, or the first look's. */
export const calibrationOf = (q: Question): NonNullable<Question["calibrate"]> => q.calibrate ?? { knownGood: KNOWN_GOOD_SIZES, plants: PLANTS };

/** How many pictures a model reader is calibrated on for a question: the known-good pages and the plants. */
export const pictureFrames = (q: Question): number => calibrationOf(q).knownGood.length + Object.keys(calibrationOf(q).plants).length;

function frameOf(name: BaseName, label: string, change?: (p: Mutable<FrameFacts>) => void): ReaderFrame {
  const f = baseFrame(name);
  const facts = f.pages[SIZE] as Mutable<FrameFacts>;
  change?.(facts);
  return { key: frameKey(`${f.hash}:${label}`, SIZE, facts), frame: { id: `${f.id} (${label})`, tags: f.tags, hash: f.hash }, size: SIZE, facts };
}

/** The scripted readers' calibration frames: known-good frames that must read, planted ones that must not. */
export function calibrationFrames(q: Question): readonly CalFrame[] {
  if (q.id !== "first-look") throw new Error(`no calibration frames for the question ${q.id}`);
  return [
    { name: "an exhaust choice, as the trunk draws it", expect: "reads", frame: frameOf("exhaust", "known good"), picture: null },
    { name: "a scry choice, as the trunk draws it", expect: "reads", frame: frameOf("scry", "known good"), picture: null },
    { name: "the tray over the hand (an exhaust choice)", expect: "does not read", plant: { field: "hand", value: "hidden" }, frame: frameOf("exhaust", "planted tray", (p) => layTray(p)), picture: null },
    { name: "a wall of words (a scry choice)", expect: "does not read", plant: { field: "glance", value: "crowded" }, frame: frameOf("scry", "planted wall", (p) => layWall(p, "planted-wall")), picture: null },
  ];
}

/** One frame's answer graded: a known-good frame whole, a plant by the one field it breaks. */
export function gradeFrame(q: Question, c: CalFrame, a: Answer | { readonly none: string }): CalibrationFrame {
  if ("none" in a) return { name: c.name, expect: c.expect, got: "no answer", why: a.none };
  if (c.plant !== undefined) {
    const caught = c.plant.value === null ? !(c.question ?? q).grade(a, c.frame.facts).reads : a[c.plant.field] === c.plant.value;
    return { name: c.name, expect: c.expect, got: caught ? "does not read" : "reads", why: `${c.plant.field} is ${a[c.plant.field] ?? "no answer"}` };
  }
  const g = (c.question ?? q).grade(a, c.frame.facts);
  return { name: c.name, expect: c.expect, got: g.reads ? "reads" : "does not read", why: g.why };
}

/** A reader's calibration from its answers on the frames, in order: trusted only when every frame came out as expected. */
export function calibration(reader: { readonly id: string; readonly version: string; readonly kind: "model" | "scripted" }, q: Question, frames: readonly CalFrame[], answers: readonly (Answer | { readonly none: string })[], run: string, spend?: { readonly calls: number } & Spend): Calibration {
  const out = frames.map((c, i) => gradeFrame(q, c, answers[i] ?? { none: "not asked" }));
  return { question: q.id, reader: reader.id, version: reader.version, kind: reader.kind, run, trusted: out.every((x) => x.got === x.expect), frames: out, ...(spend === undefined ? {} : { spend }), at: new Date().toISOString() };
}

/** Asks a scripted reader every calibration frame and grades its answers. */
export async function calibrate(reader: ScriptedReader, q: Question, frames: readonly CalFrame[], run: string): Promise<Calibration> {
  const answers: Answer[] = [];
  for (const c of frames) answers.push(await reader.read(q, c.frame));
  return calibration(reader, q, frames, answers, run);
}

/** Why a calibration did not trust its reader, in a line. */
export function distrust(c: Calibration): string {
  const bad = c.frames.filter((x) => x.got !== x.expect);
  return bad.map((x) => (x.got === "no answer" ? `gave no answer on "${x.name}" (${x.why})` : x.expect === "does not read" ? `passed the plant "${x.name}"` : `failed the known-good frame "${x.name}" (${x.why})`)).join("; ");
}
