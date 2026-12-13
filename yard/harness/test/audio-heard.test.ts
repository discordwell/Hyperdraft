// The sound checks that read a game's page (harness/checks/audio/heard.check.ts, beds-under.check.ts; asks G5-shell-plays,
// G5-shell-audio-shape; LN202) on the frame fixture, whose client gives a sound table (games/stub-frame/client/audio.ts):
// as it is, the page is heard; drawn by a shell that ignores the table, the gate fails and names the cue; with no bed
// under a fight, the census lists each fight in each act; a game with no sound is not read.

import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Registry } from "../checks/registry.ts";
import { openHarness } from "../checks/registry.ts";
import type { Ctx, Verdict } from "../checks/types.ts";
import { STAMP } from "../checks/screen/test/ctx.ts";
import { game as scaffold } from "../scaffold/content/index.ts";
import { plantedRoot } from "../plants/page/base.ts";

const HARNESS = join(import.meta.dirname, "..");

let registry: Registry;
let root: string;
const ctx = (gameId = "stub-frame"): Ctx => ({ gameId, plan: { source: "a test", counts: {} }, root, stamp: STAMP, workers: 1, plant: null });
beforeAll(async () => {
  registry = (await openHarness(HARNESS)).registry;
  root = mkdtempSync(join(tmpdir(), "yard-audio-"));
});
afterAll(() => rmSync(root, { recursive: true, force: true }));

const run = (id: string, gameId?: string): Promise<Verdict> => registry.checks.get(id)!.run(scaffold, ctx(gameId));
const onPlant = async (id: string, plant: string): Promise<Verdict> => {
  const made = await registry.plants.get(plant)!.make(scaffold, ctx());
  return registry.checks.get(id)!.run(made.game, made.ctx);
};

describe("a game's page heard", () => {
  it("registers both checks, refused by nothing", () => {
    expect(registry.refused.filter((r) => r.id.startsWith("audio."))).toEqual([]);
    expect(registry.checks.get("audio.heard")?.cls).toBe("gate");
    expect(registry.checks.get("audio.beds-under")?.cls).toBe("advisory");
  });

  it("hears the frame fixture: nothing before the press, the table's take for each cue it voices, a bed under each page", async () => {
    const v = await run("audio.heard");
    expect(v.faults ?? [], v.evidence).toEqual([]);
    expect(v.state).toBe("pass");
    expect(v.evidence).toMatch(/nothing before the first press/);
    expect(v.evidence).not.toMatch(/\(0 sounds named by a beat\)/);
    expect(v.examined).toBeGreaterThan(5);
  }, 300_000);

  it("fails a shell that ignores the table, naming what it left unheard", async () => {
    const v = await onPlant("audio.heard", "audio.shell-deaf");
    expect(v.state).toBe("fail");
    const codes = new Set((v.faults ?? []).map((f) => f.code));
    expect(codes).toContain("audio.cue-unheard");
    expect(codes).toContain("audio.bed-unlaid");
    expect((v.faults ?? []).find((f) => f.code === "audio.cue-unheard")?.message).toMatch(/the table names .*hit/);
  }, 300_000);

  // The HV check (2026-12-12): the second game's own sound rules threw on its own row event, and the check threw with
  // them ("threw: Cannot read properties of undefined"), naming nothing a lane could mend.
  it("fails a table whose rule throws on an event, naming the rule and the event, and reads the rest", async () => {
    const c = plantedRoot(ctx(), "hv.event-throws", "yard/games/stub-frame/client/planted/event-throws.tsx");
    const v = await registry.checks.get("audio.heard")!.run(scaffold, c);
    expect(v.state).toBe("fail");
    const threw = (v.faults ?? []).filter((f) => f.code === "audio.rule-threw");
    expect(threw).toHaveLength(1);
    expect(threw[0]!.message).toMatch(/^the table's event rule threw on the event cardMoved: Cannot read properties of undefined/);
    expect(v.examined).toBeGreaterThan(5);
  }, 300_000);

  it("lists every page with no bed under it, and none for the fixture as it is", async () => {
    const clean = await run("audio.beds-under");
    expect(clean.entries ?? []).toEqual([]);
    const v = await onPlant("audio.beds-under", "audio.bed-missing");
    const fights = (v.entries ?? []).filter((e) => e.path.startsWith("fight, act"));
    expect(fights.length).toBe(scaffold.content.acts.length * 2);
  }, 300_000);

  it("reads nothing of a game with no sound", async () => {
    const v = await run("audio.heard", "stub-map");
    expect(v.state, v.evidence).toBe("blind");
  }, 300_000);
});
