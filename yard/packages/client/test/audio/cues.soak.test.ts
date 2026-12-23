// The client's session over many played actions (screen fix 5, 2026-12-05; loops-verify gap 1): the cue table over
// four whole runs' events. They play the game with the sim's random player, so they run in `pnpm full` (and `pnpm
// client:test`), not in `pnpm gfx`, which reads recorded states and never plays.

import { describe, expect, it } from "vitest";
import type { BlockKind, EventBlock, GameEvent, LogEntry } from "@yard/core";
import { noir } from "@yard/content-noir";
import type { SoundId } from "../../src/audio/cues.ts";
import { plainCtx, soundsFor } from "../../src/audio/cues.ts";
import { PATCHES } from "../../src/audio/patches.ts";
import { playRun } from "../shared/runs.ts";

const ctx = (within: readonly BlockKind[] = []) => ({ ...plainCtx(noir.content), within });

function walk(entries: readonly LogEntry[], within: readonly BlockKind[], out: { e: GameEvent; within: readonly BlockKind[] }[]): void {
  for (const x of entries) {
    if ("block" in x) walk(x.children, [...within, x.block], out);
    else out.push({ e: x, within });
  }
}

function eventsOf(blocks: readonly EventBlock[]): { e: GameEvent; within: readonly BlockKind[] }[] {
  const out: { e: GameEvent; within: readonly BlockKind[] }[] = [];
  walk(blocks, [], out);
  return out;
}

describe("the cue table over real runs", () => {
  const heard = new Map<SoundId, number>();
  const kinds = new Set<string>();
  const atTurnStart: string[] = [];
  for (const [seed, policy] of [
    [7, "greedy"],
    [3, "random"],
    [11, "random"],
    [19, "greedy"],
  ] as const) {
    playRun(seed, policy, ({ committed }) => {
      if (!committed.ok) return;
      for (const { e, within } of eventsOf(committed.replay.events)) {
        kinds.add(e.e);
        for (const s of soundsFor(e, ctx(within))) heard.set(s.id, (heard.get(s.id) ?? 0) + 1);
        if (e.e === "turnStarted") atTurnStart.push(...soundsFor(e, ctx(within)).map((s) => s.id));
      }
    });
  }

  it("asks only for sounds that have a patch", () => {
    for (const id of heard.keys()) expect(PATCHES[id], id).toBeDefined();
  });

  // Screen look 3, defect 10 (2026-12-05): a clock ticked at every turn's start, the sound of a timer.
  it("starts a turn with no sound of its own, so nothing ticks like a clock", () => {
    expect(kinds.has("turnStarted")).toBe(true);
    expect(atTurnStart).toEqual([]);
  });

  it("makes the common sounds of an encounter", () => {
    for (const id of ["card.draw", "card.play", "card.discard", "card.gather", "card.shuffle", "blow.fist.1", "guard.blunt.1", "hurt.1", "block.gain", "case.stamp", "case.open", "case.closed", "paper.flick", "coins", "step.stone", "fall.go", "fall.stone"] as const) {
      expect(heard.get(id) ?? 0, id).toBeGreaterThan(0);
    }
  });
});
