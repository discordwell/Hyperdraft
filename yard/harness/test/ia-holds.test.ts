// A gate holds a stage only for what leaves the game unplayable (BRIEF 5.47, LN385; harness unit IA). Every check
// states, read from the registry, whether its failure holds a stage and why; one that holds names the clause of LN385
// it falls under. A failure that holds opens fix rounds as before; every other gets one fix round and is carried
// (run/state.ts). Before this unit every gate held, 64 checks; now 12 do, 6 of them only on the faults named.

import { createHash } from "node:crypto";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { holdsStage, openHarness, type Registry } from "../checks/registry.ts";
import type { Check, Ctx, Game, Verdict } from "../checks/types.ts";
import { loadGame } from "../cmd/check.ts";
import { engineEvents } from "../../tools/audio/events.ts";
import type { AudioCtx, AudioTable } from "../../tools/audio/report.ts";
import { probe1 } from "../../packages/content-probe/src/index.ts";
import { game as scaffold } from "../scaffold/content/index.ts";
import { onPlant, testRoot, type TestRoot } from "../checks/screen/test/ctx.ts";
import { checkFiles, row, toyHarness, type Toy } from "./toy.ts";
import { testDir } from "../../packages/tmp/src/test.ts";

const HARNESS = new URL("..", import.meta.url).pathname;
const STAMP = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "t", contentHash: "t", commit: "t", load: 0 };

let registry: Registry;
let root: string;
beforeAll(async () => {
  registry = (await openHarness(HARNESS)).registry;
  root = testDir("yard-ia-holds-");
});
afterAll(() => rmSync(root, { recursive: true, force: true }));

const checkOf = (id: string): Check => {
  const c = registry.checks.get(id);
  if (c === undefined) throw new Error(`no check ${id}`);
  return c;
};

/** The checks whose failure holds a stage, each with the clause it falls under and the fault codes it holds on. */
const HOLDING: Readonly<Record<string, string>> = {
  "art.public-paths": "secret",
  "audio.report": "licence on audio.bed-licence",
  "content.fire-census": "run-ends on content.census-crash",
  "fights.every-fight-ends": "fight-ends on fights.never-ends, fights.soft-lock",
  "jobs.one-head": "loop on jobs.red",
  "page.credits-shown": "licence",
  "page.every-card-renders": "screen-loads",
  "research.entries": "licence",
  "research.names": "maker",
  "research.names-searched": "maker",
  "screen.recording-replays": "run-ends on screen.whole-run",
  "stop.page": "screen-loads on stop.no-copy, stop.copy",
};

describe("the holding fact", () => {
  let toy: Toy | null = null;
  afterEach(() => {
    toy?.remove();
    toy = null;
  });

  it("is refused when a check states none, holds for a reason LN385 does not name, or names a clause and holds nothing", async () => {
    /** A toy check's files with this holding fact written into its record. */
    const stating = (id: string, holds: unknown): Record<string, string> => {
      const files = checkFiles({ id, holds: null });
      const file = `checks/${id.replace(".", "/")}.check.ts`;
      return { ...files, [file]: files[file]!.replace("export default { ", `export default { holds: ${JSON.stringify(holds)}, `) };
    };
    toy = toyHarness([row("T1")], {
      ...checkFiles({ id: "t.bare", holds: null }),
      ...stating("t.taste", { stage: true, for: "quality", why: "a page could be prettier" }),
      ...stating("t.both", { stage: false, for: "loop", why: "a toy" }),
      ...stating("t.ok", { stage: true, for: "fight-ends", why: "a fight that cannot end", only: ["t.never-ends"] }),
    });
    const r = (await openHarness(toy.dir)).registry;
    const reasons = (id: string) => r.refused.filter((x) => x.id === id).map((x) => x.reason);
    expect(reasons("t.bare")).toEqual([expect.stringContaining("has no holding fact")]);
    expect(reasons("t.taste")).toEqual([expect.stringContaining("holds.for 'quality' is not one of loop, fight-ends")]);
    expect(reasons("t.both")).toEqual([expect.stringContaining("names a clause or fault codes for a failure that holds no stage")]);
    expect(r.checks.get("t.ok")?.holds).toEqual({ stage: true, for: "fight-ends", why: "a fight that cannot end", only: ["t.never-ends"] });
  });

  it("holds a failure of a holding check, never a pass; with fault codes named, only a failure that carries one", () => {
    const fail = (...codes: string[]): Pick<Verdict, "state" | "faults"> => ({ state: "fail", faults: codes.map((code) => ({ code, path: "-", message: "-", row: null, fix: null })) });
    const whole = { holds: { stage: true, for: "loop", why: "a toy" } } as const;
    const named = { holds: { stage: true, for: "loop", why: "a toy", only: ["t.red"] } } as const;
    const none = { holds: { stage: false, why: "a toy" } } as const;
    expect(holdsStage(whole, fail("t.any"))).toBe(true);
    expect(holdsStage(whole, { state: "undecided" })).toBe(true);
    expect(holdsStage(whole, { state: "pass" })).toBe(false);
    expect(holdsStage(named, fail("t.stale"))).toBe(false);
    expect(holdsStage(named, fail("t.stale", "t.red"))).toBe(true);
    expect(holdsStage(named, { state: "fail" })).toBe(false);
    expect(holdsStage(none, fail("t.any"))).toBe(false);
  });
});

describe("the harness's checks", () => {
  it("each state a holding fact, and only these hold a stage", () => {
    expect(registry.refused).toEqual([]);
    const held = Object.fromEntries(
      [...registry.checks.values()].flatMap((c) => (c.holds.stage ? [[c.id, `${c.holds.for}${c.holds.only === undefined ? "" : ` on ${c.holds.only.join(", ")}`}`]] : [])),
    );
    expect(held).toEqual(HOLDING);
  });

  it("hold fewer stages than the gates did", () => {
    const checks = [...registry.checks.values()];
    // 68: the YARD kit's four wiki checks of a game's terms (wiki.term-unused, wiki.rule-word, wiki.term-figures,
    // wiki.term-makers) are gates that hold no stage. 72: its four phone checks (screen.phone-press-size,
    // screen.phone-no-hover-only, screen.phone-fits, screen.phone-turn) are too. Its six explanation checks
    // (harness/checks/screen/explain.ts) advise: no gate among them.
    expect(checks.filter((c) => c.cls === "gate").length).toBe(72);
    expect(["screen.keyword-marked", "screen.hover-tooltip-click-wiki", "screen.right-click-holds-the-explanation", "screen.nested-explanations-click-to-wiki", "screen.right-click-shows-upgrades", "screen.one-symbol-a-kind-everywhere"].map((id) => registry.checks.get(id)?.cls)).toEqual(Array(6).fill("advisory"));
    expect(checks.filter((c) => c.holds.stage).length).toBe(Object.keys(HOLDING).length);
    // A band or a census never held a stage, and holds none now.
    expect(checks.filter((c) => c.cls !== "gate" && c.holds.stage).map((c) => c.id)).toEqual([]);
  });
});

/** A made-up game's audio that keeps every rule (as audio-check.test.ts makes it). */
function madeUpAudio(): AudioTable {
  const dir = mkdtempSync(join(root, "audio-"));
  for (const d of ["beds", "sources"]) mkdirSync(join(dir, d));
  writeFileSync(join(dir, "sources", "river--river.ogg"), "the river's bytes");
  for (const x of ["webm", "m4a"]) writeFileSync(join(dir, "beds", `river.${x}`), "built");
  const peak = 10 ** (-6 / 20);
  return {
    cues: Object.fromEntries(engineEvents().map((e) => [e, ["oar.dip"]])),
    sounds: { "oar.dip": { bus: "effects", variants: 1, level: 0 } },
    beds: [{ id: "river", file: "river", title: "River", author: "Someone", licence: "CC0 1.0", evidence: "https://example.org/river", source: "https://example.org/river.ogg", sha256: createHash("sha256").update("the river's bytes").digest("hex"), bus: "music", seconds: 60 }],
    targets: { busPeak: { effects: -6 }, momentaryUnderPeak: 12, bedLufs: { music: -18 }, truePeak: -1 },
    render: async () => Float32Array.from({ length: 240 }, (_, i) => peak * Math.sin((2 * Math.PI * 1000 * i) / 48_000)),
    bedDir: join(dir, "beds"),
    sourceDir: join(dir, "sources"),
    sourceFile: (b) => `${b.id}--river.ogg`,
  };
}

const planted = async (checkId: string, plantId: string, game: Game, ctx: Ctx): Promise<Verdict> => {
  const p = registry.plants.get(plantId);
  if (p === undefined) throw new Error(`no plant ${plantId}`);
  const made = await p.make(game, ctx);
  return checkOf(checkId).run(made.game, made.ctx);
};
const codes = (v: Verdict): string[] => (v.faults ?? []).map((f) => f.code);

describe("a planted failure of a check that holds", () => {
  it("music under a licence the game does not hold fails the audio report and holds the stage; an event with no cue is carried", async () => {
    const ctx: AudioCtx = { gameId: "lantern-river", plan: { source: "test", counts: {} }, root: HARNESS, stamp: STAMP, workers: 1, plant: null, audio: madeUpAudio(), loudness: () => ({ integrated: -18, truePeak: -1.2 }) };
    const bed = await planted("audio.report", "audio.bed-not-cc0", probe1, ctx as Ctx);
    expect([bed.state, codes(bed)]).toEqual(["fail", ["audio.bed-licence"]]);
    expect(holdsStage(checkOf("audio.report"), bed)).toBe(true);
    const cue = await planted("audio.report", "audio.silent-event", probe1, ctx as Ctx);
    expect([cue.state, codes(cue)]).toEqual(["fail", ["audio.cues"]]);
    expect(holdsStage(checkOf("audio.report"), cue)).toBe(false);
  });

  it("a census that met a run the engine could not finish holds the stage; a card no player fired is carried", async () => {
    const stub = await loadGame("stub");
    const ctx: Ctx = { gameId: "stub", plan: { source: "a test", counts: {} }, root, stamp: STAMP, workers: 0, plant: null };
    const crash = await planted("content.fire-census", "content.census-crash", stub, ctx);
    expect([crash.state, codes(crash)]).toEqual(["fail", ["content.census-crash"]]);
    expect(holdsStage(checkOf("content.fire-census"), crash)).toBe(true);
    const unfired = await planted("content.fire-census", "content.card-never-fired", stub, ctx);
    expect([unfired.state, codes(unfired)]).toEqual(["fail", ["content.never-fired"]]);
    expect(holdsStage(checkOf("content.fire-census"), unfired)).toBe(false);
  });

  it("a browser run that reaches no ending holds the stage; a page out of step with the engine is carried", async () => {
    const t: TestRoot = testRoot("bench");
    try {
      const stuck = await onPlant(checkOf("screen.recording-replays"), registry.plants.get("screen.whole-no-ending")!, t.ctx);
      expect(stuck.state).toBe("fail");
      expect(codes(stuck)).toContain("screen.whole-run");
      expect(holdsStage(checkOf("screen.recording-replays"), stuck)).toBe(true);
      const drift = await onPlant(checkOf("screen.recording-replays"), registry.plants.get("screen.whole-diverged")!, t.ctx);
      expect([drift.state, codes(drift)]).toEqual(["fail", ["screen.whole-diverged"]]);
      expect(holdsStage(checkOf("screen.recording-replays"), drift)).toBe(false);
    } finally {
      t.remove();
    }
  });
});

describe("a planted failure of a check that no longer holds", () => {
  it("words too small on a screen are reported, and hold no stage", async () => {
    const t = testRoot();
    try {
      const v = await onPlant(checkOf("screen.text-size"), registry.plants.get("screen.text-tiny")!, t.ctx);
      expect(v.state).toBe("fail");
      expect(v.faults!.length).toBeGreaterThan(0);
      expect(holdsStage(checkOf("screen.text-size"), v)).toBe(false);
    } finally {
      t.remove();
    }
  });

  it("a card that says too much fails its band, and holds no stage", async () => {
    const ctx: Ctx = { gameId: "stub", plan: { source: "a test", counts: {} }, root: "/nowhere", stamp: STAMP, workers: 0, plant: null };
    const v = await planted("content.card-words", "content.card-words-long", scaffold as unknown as Game, ctx);
    expect([v.state, codes(v)]).toEqual(["fail", ["content.card-words"]]);
    expect(holdsStage(checkOf("content.card-words"), v)).toBe(false);
  });

  it("a line the readers find does not read cold fails the cold read, and holds no stage", async () => {
    const t = testRoot();
    try {
      const v = await onPlant(checkOf("words.cold-read"), registry.plants.get("words.cold-read-owner-line")!, t.ctx);
      expect([v.state, codes(v)]).toEqual(["fail", ["words.cold-read"]]);
      expect(holdsStage(checkOf("words.cold-read"), v)).toBe(false);
    } finally {
      t.remove();
    }
  });
});
