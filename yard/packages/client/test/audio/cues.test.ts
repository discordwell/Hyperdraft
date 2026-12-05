// Audio's cue table (SPEC §8.5, §8.7) against real runs: every sound a run's
// events ask for has a patch, the table's special cases make the sounds the
// spec names, and the table reads content, never game state.

import { describe, expect, it } from "vitest";
import type { BlockKind, EventBlock, GameEvent, LogEntry } from "@yard/core";
import { noir } from "@yard/content-noir";
import type { Sound, SoundId } from "../../src/audio/cues.ts";
import { busOf, rankOf, ringCents, soundsFor } from "../../src/audio/cues.ts";
import { PATCHES } from "../../tools/audio/patches.ts";
import { playRun } from "../shared/runs.ts";

const ctx = (within: readonly BlockKind[] = []) => ({ within, content: noir.content });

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
    for (const id of ["card.draw", "card.play", "card.discard", "card.gather", "card.shuffle", "hit.attack", "block.gain", "case.place", "case.stamp", "case.open", "case.closed", "paper.flick", "coins", "step.foot", "body.fall"] as const) {
      expect(heard.get(id) ?? 0, id).toBeGreaterThan(0);
    }
  });
});

describe("the cue table's cases (SPEC §8.5)", () => {
  const ids = (sounds: readonly Sound[]) => sounds.map((s) => s.id);

  it("a hit Block fully absorbs knocks on wood and does not duck the music", () => {
    const s = soundsFor({ e: "hit", target: { unit: "player" }, amount: 6, attack: true, absorbed: 6 }, ctx());
    expect(ids(s)).toEqual(["hit.blocked"]);
    expect(s[0]!.duck).toBeUndefined();
  });

  it("a hit that gets through lands, louder with what got through, and ducks the music", () => {
    const small = soundsFor({ e: "hit", target: { unit: "player" }, amount: 8, attack: true, absorbed: 5 }, ctx());
    const big = soundsFor({ e: "hit", target: { unit: "player" }, amount: 14, attack: true, absorbed: 0 }, ctx());
    expect(ids(small)).toEqual(["hit.blocked", "hit.attack"]);
    expect(small[1]!.duck).toBeLessThan(0);
    expect(big[0]!.gain!).toBeGreaterThan(small[1]!.gain!);
    expect(ids(soundsFor({ e: "hit", target: { unit: "player" }, amount: 3, attack: false, absorbed: 0 }, ctx()))).toEqual(["hit.other"]);
  });

  it("each placed glyph is a note 60 ms after the last, a step higher", () => {
    const s = soundsFor({ e: "placed", step: "s1" as never, optional: false, n: 3, after: 5 }, ctx());
    expect(ids(s)).toEqual(["case.place", "case.place", "case.place"]);
    expect(s.map((x) => x.delay)).toEqual([0, 60, 120]);
    expect(s.map((x) => x.detune)).toEqual([ringCents(2), ringCents(3), ringCents(4)]);
    expect(new Set(s.map((x) => x.detune)).size).toBe(3);
  });

  it("the rival's meter scratches once per box, 200 ms apart", () => {
    expect(soundsFor({ e: "meter", delta: 2, after: 3 }, ctx()).map((x) => x.delay)).toEqual([0, 200]);
  });

  it("draws rise with the hand index", () => {
    const at = (index: number) => soundsFor({ e: "cardMoved", card: 1 as never, from: "unseen", to: "hand", index }, ctx())[0]!;
    expect(at(0).id).toBe("card.draw");
    expect(at(4).detune!).toBeGreaterThan(at(1).detune!);
  });

  it("Junk an enemy creates is slapped in; other created cards are drawn", () => {
    const junk = soundsFor({ e: "cardMoved", card: 1 as never, from: "deck", to: "discard", index: 0 }, ctx(["enemyTurn", "enemyAct"]));
    const made = soundsFor({ e: "cardMoved", card: 1 as never, from: "deck", to: "hand", index: 0 }, ctx(["play"]));
    expect(ids(junk)).toEqual(["card.slap"]);
    expect(ids(made)).toEqual(["card.draw"]);
  });

  it("a swarm scurries in, a boss's arrival ducks the music, others step in", () => {
    const enemies = Object.values(noir.content.enemies);
    const swarm = enemies.find((e) => e.role === "swarm")!;
    const boss = enemies.find((e) => e.role === "boss")!;
    const other = enemies.find((e) => e.role === "bruiser")!;
    const arrive = (def: string) => soundsFor({ e: "arrived", enemy: 1 as never, def: def as never, hp: 5, cast: null, from: null }, ctx());
    expect(ids(arrive(swarm.id))).toEqual(["step.scurry"]);
    expect(arrive(boss.id)[0]!.duck).toBe(-9);
    expect(arrive(other.id)[0]).toEqual({ id: "step.foot" });
  });

  it("a loss stops the music; CASE CLOSED ducks it 9 dB", () => {
    expect(soundsFor({ e: "encounterEnded", result: "loss", way: null, turn: 4 }, ctx())[0]).toEqual({ id: "run.lost", stopMusic: true });
    expect(soundsFor({ e: "encounterEnded", result: "victory", way: "cracked", turn: 4 }, ctx())[0]).toEqual({ id: "case.closed", duck: -9 });
  });

  it("a consequence burns the lead and types its cold text", () => {
    const s = soundsFor({ e: "leadGone", lead: "x" as never, title: "x", why: "consequence" }, ctx());
    expect(s).toEqual([{ id: "card.exhaust" }, { id: "pencil.scratch", delay: 300 }]);
    expect(soundsFor({ e: "leadGone", lead: "x" as never, title: "x", why: "followed" }, ctx())).toEqual([]);
  });

  it("energy relights silently at a turn's start, audibly elsewhere", () => {
    expect(soundsFor({ e: "energy", delta: 3, after: 3 }, ctx(["turnStart"]))).toEqual([]);
    expect(ids(soundsFor({ e: "energy", delta: 1, after: 2 }, ctx(["play"])))).toEqual(["energy.gain"]);
  });

  it("puts the interface sounds on the interface bus and ranks stings over impacts over paper", () => {
    expect(busOf("ui.thud")).toBe("ui");
    expect(busOf("card.draw")).toBe("effects");
    expect(rankOf("case.closed")).toBeGreaterThan(rankOf("hit.attack"));
    expect(rankOf("hit.attack")).toBeGreaterThan(rankOf("card.draw"));
  });
});
