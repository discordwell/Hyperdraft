// A context for running a screen check in a test: a fresh temporary root (a plant writes its pages under it), and the
// base's frames written there as a facts folder when a test wants an unplanted page.

import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { Check, Ctx, Game, Plant, Verdict } from "../../types.ts";
import type { BaseFrame } from "../../../plants/screen/base.ts";
import type { FrameFacts } from "../facts.ts";
import { plantRoot } from "../../../plants/screen/base.ts";

export const STAMP = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "test", contentHash: "test", commit: "test", load: 0 };

/** No check of this group reads the game; the facts stand for it. */
export const NO_GAME = {} as Game;

export type TestRoot = { readonly ctx: Ctx; remove(): void };

export function testRoot(gameId = "four-dollars"): TestRoot {
  const root = mkdtempSync(join(tmpdir(), "yard-s2-"));
  return { ctx: { gameId, plan: { source: "a test", counts: {} }, root, stamp: STAMP, workers: 1, plant: null }, remove: () => rmSync(root, { recursive: true, force: true }) };
}

/** The check run on a plant. */
export async function onPlant(check: Check, plant: Plant, ctx: Ctx): Promise<Verdict> {
  const made = await plant.make(NO_GAME, ctx);
  return check.run(made.game, made.ctx);
}

/** The check run on frames of the base, as they are. */
export function onFrames(check: Check, ctx: Ctx, frames: readonly BaseFrame<FrameFacts>[], name = "unplanted"): Promise<Verdict> {
  return check.run(NO_GAME, plantRoot(ctx, name, frames));
}

/** The faults' codes and paths, one string each. */
export const faultsOf = (v: Verdict): string[] => (v.faults ?? []).map((f) => `${f.code} ${f.path}`);
