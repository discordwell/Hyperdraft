// Calibration (DESIGN 7.4: "Readers are calibrated on planted frames each run ... and replaced if they pass a plant or
// fail a known-good frame"). For the first look: two real fight frames of the trunk during a choice, which must read,
// and the same frames with the owner's two faults planted, which must not: the tray over the hand, and a wall of words.
// The frames come from the screen plants' base (harness/plants/screen/base.json.gz), so calibration needs no browser.

import type { FrameFactsV1 as FrameFacts } from "../checks/screen/facts.ts";
import type { BaseName, Mutable } from "../plants/screen/base.ts";
import { baseFrame } from "../plants/screen/base.ts";
import { layTray } from "../plants/screen/hand-covered.plant.ts";
import { layWall } from "../plants/screen/words-wall.plant.ts";
import { frameKey } from "./frames.ts";
import type { Calibration, Question, Reader, ReaderFrame } from "./types.ts";

export type CalFrame = { readonly name: string; readonly expect: "reads" | "does not read"; readonly frame: ReaderFrame };

const SIZE = "1440x900";

function frameOf(name: BaseName, label: string, change?: (p: Mutable<FrameFacts>) => void): ReaderFrame {
  const f = baseFrame(name);
  const facts = f.pages[SIZE] as Mutable<FrameFacts>;
  change?.(facts);
  return { key: frameKey(`${f.hash}:${label}`, SIZE, facts), frame: { id: `${f.id} (${label})`, tags: f.tags, hash: f.hash }, size: SIZE, facts, picture: null };
}

/** The calibration frames of a question: known-good frames that must read, planted ones that must not. */
export function calibrationFrames(q: Question): readonly CalFrame[] {
  if (q.id !== "first-look") throw new Error(`no calibration frames for the question ${q.id}`);
  return [
    { name: "an exhaust choice, as the trunk draws it", expect: "reads", frame: frameOf("exhaust", "known good") },
    { name: "a scry choice, as the trunk draws it", expect: "reads", frame: frameOf("scry", "known good") },
    { name: "the tray over the hand (an exhaust choice)", expect: "does not read", frame: frameOf("exhaust", "planted tray", (p) => layTray(p)) },
    { name: "a wall of words (a scry choice)", expect: "does not read", frame: frameOf("scry", "planted wall", (p) => layWall(p, "planted-wall")) },
  ];
}

/** Asks a reader every calibration frame and grades its answers: trusted only when every frame came out as expected. */
export async function calibrate(reader: Reader, q: Question, frames: readonly CalFrame[], run: string): Promise<Calibration> {
  const out: Calibration["frames"][number][] = [];
  for (const c of frames) {
    const g = q.grade(await reader.read(q, c.frame), c.frame.facts);
    out.push({ name: c.name, expect: c.expect, got: g.reads ? "reads" : "does not read", why: g.why });
  }
  return { question: q.id, reader: reader.id, version: reader.version, run, trusted: out.every((x) => x.got === x.expect), frames: out, at: new Date().toISOString() };
}

/** Why a calibration did not trust its reader, in a line. */
export function distrust(c: Calibration): string {
  const bad = c.frames.filter((x) => x.got !== x.expect);
  return bad.map((x) => (x.expect === "does not read" ? `passed the plant "${x.name}"` : `failed the known-good frame "${x.name}" (${x.why})`)).join("; ");
}
