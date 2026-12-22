// Every check states which side of the line its failures fall on (the owner, 2026-12-21, BRIEF 5.89): unplayable, private
// or advice. An unplayable check names the fault codes that mean it, so nothing else it says holds a stage's work back.

import { createHash } from "node:crypto";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { testDir } from "../../packages/tmp/src/test.ts";
import { join } from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { openHarness, sideOf, type Registry } from "../checks/registry.ts";
import { censusPath } from "../checks/content/fire-census.check.ts";
import endsCheck from "../checks/fights/every-fight-ends.check.ts";
import type { Check, Ctx, Game, Side, Verdict } from "../checks/types.ts";
import { longFight, plantEnds } from "../plants/fights/only-wide-ends.plant.ts";
import type { Trap } from "../../packages/sim/src/index.ts";
import { runFaults, type WholeRun } from "../checks/screen/whole.ts";
import { settle, nothingExamined } from "../run/verdict.ts";
import { loadGame } from "../cmd/check.ts";
import { engineEvents } from "../../tools/audio/events.ts";
import type { AudioCtx, AudioTable } from "../../tools/audio/report.ts";
import { probe1 } from "../../packages/content-probe/src/index.ts";
import { game as scaffold } from "../scaffold/content/index.ts";
import { onPlant, testRoot, type TestRoot } from "../checks/screen/test/ctx.ts";
import { checkFiles, row, toyHarness, type Toy } from "./toy.ts";

const HARNESS = new URL("..", import.meta.url).pathname;
const STAMP = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "t", contentHash: "t", commit: "t", load: 0 };

let registry: Registry;
let root: string;
beforeAll(async () => {
  registry = (await openHarness(HARNESS)).registry;
  root = testDir("yard-side-");
});
afterAll(() => rmSync(root, { recursive: true, force: true }));

const checkOf = (id: string): Check => {
  const c = registry.checks.get(id);
  if (c === undefined) throw new Error(`no check ${id}`);
  return c;
};

/** The checks that can hold a stage's work back, each with its fault codes and what they mean. No other check can. */
const UNPLAYABLE: Readonly<Record<string, object>> = {
  "content.fire-census": { "content.census-crash": "crash", "content.census-refused": "refused", "content.census-stuck": "stuck", "content.census-no-end": "no-end" },
  "fights.every-fight-ends": { "fights.never-ends": "no-end" },
  "page.every-card-renders": { "page.threw": "crash", "page.blank": "crash" },
  "screen.recording-replays": { "screen.whole-run": "no-end", "screen.whole-stuck": "stuck" },
};

const fault = (code: string) => ({ code, path: "-", message: "-", row: null, fix: null });
const fail = (...codes: string[]): Pick<Verdict, "state" | "faults"> => ({ state: "fail", faults: codes.map(fault) });

describe("a check's side", () => {
  let toy: Toy | null = null;
  afterEach(() => {
    toy?.remove();
    toy = null;
  });

  it("is refused when it states none, or an unplayable side with no codes or a kind that is none of the six", async () => {
    const stating = (id: string, side: unknown): Record<string, string> => {
      const files = checkFiles({ id, side: null });
      const file = `checks/${id.replace(".", "/")}.check.ts`;
      return { ...files, [file]: files[file]!.replace("export default { ", `export default { side: ${JSON.stringify(side)}, `) };
    };
    toy = toyHarness([row("T1")], {
      ...checkFiles({ id: "t.bare", side: null }),
      ...stating("t.codeless", { is: "unplayable", why: "a crash" }),
      ...stating("t.empty", { is: "unplayable", codes: {}, why: "a crash" }),
      ...stating("t.taste", { is: "unplayable", codes: { "t.dull": "dull" }, why: "a page could be prettier" }),
      ...stating("t.quiet", { is: "advice" }),
      ...stating("t.both", { is: "advice", codes: { "t.red": "crash" }, why: "a toy" }),
      ...stating("t.ok", { is: "unplayable", codes: { "t.red": "crash" }, why: "a toy" }),
    });
    const r = (await openHarness(toy.dir)).registry;
    const reasons = (id: string) => r.refused.filter((x) => x.id === id).map((x) => x.reason);
    expect(reasons("t.bare")).toEqual([expect.stringContaining("states no side")]);
    for (const id of ["t.codeless", "t.empty"]) expect(reasons(id)).toEqual([expect.stringContaining("side.codes names no fault code")]);
    expect(reasons("t.taste")).toEqual([expect.stringContaining("'dull' (t.dull) is not one of no-build, no-start, crash")]);
    expect(reasons("t.quiet")).toEqual([expect.stringContaining("side.why is empty")]);
    expect(reasons("t.both")).toEqual([expect.stringContaining("an unplayable side's alone")]);
    expect([...r.checks.keys()]).toEqual(["t.ok"]);
  });

  it("is read from a failure's fault codes, and a pass falls on none", () => {
    const side = (s: Side) => ({ side: s });
    const crash = side({ is: "unplayable", codes: { "t.red": "crash" }, why: "a toy" });
    expect(sideOf(crash, fail("t.stale", "t.red"))).toBe("unplayable");
    expect(sideOf(crash, fail("t.stale"))).toBe("advice");
    expect(sideOf(crash, { state: "fail" })).toBe("advice");
    expect(sideOf(crash, { state: "pass" })).toBe(null);
    expect(sideOf(side({ is: "private", why: "a toy" }), fail("t.any"))).toBe("private");
    expect(sideOf(side({ is: "advice", why: "a toy" }), fail("t.any"))).toBe("advice");
    expect(sideOf(side({ is: "advice", why: "a toy", beforeHosting: true }), fail("t.any"))).toBe("before hosting");
    const some = side({ is: "advice", why: "a toy", beforeHosting: ["t.licence"] });
    expect([sideOf(some, fail("t.licence")), sideOf(some, fail("t.cue"))]).toEqual(["before hosting", "advice"]);
  });

  it("is advice for a check that threw, examined too little or could not read its record", () => {
    const check: Check = { ...checkOf("fights.every-fight-ends"), least: () => 3 };
    const plan = { source: "a test", counts: {} };
    const settled = [
      settle(check, { error: new Error("boom") }, STAMP, plan),
      settle(check, { value: { check: check.id, state: "pass", examined: 1, stamp: STAMP, evidence: "one" } }, STAMP, plan),
      nothingExamined(check, STAMP, "no record"),
    ];
    expect(settled.map((v) => [v.state, sideOf(check, v)])).toEqual([["fail", "advice"], ["fail", "advice"], ["fail", "advice"]]);
  });
});

describe("the harness's checks", () => {
  it("these are unplayable, one is private, and every other is advice", () => {
    expect(registry.refused).toEqual([]);
    const checks = [...registry.checks.values()];
    expect(Object.fromEntries(checks.flatMap((c) => (c.side.is === "unplayable" ? [[c.id, c.side.codes]] : [])))).toEqual(UNPLAYABLE);
    expect(checks.filter((c) => c.side.is === "private").map((c) => c.id)).toEqual(["art.public-paths"]);
    expect(checks.filter((c) => c.side.is === "advice" && c.side.beforeHosting !== undefined).map((c) => c.id)).toEqual(["audio.report", "page.credits-shown", "research.entries"]);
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

describe("a planted failure", () => {
  it("music under a licence the game does not hold is settled before hosting; an event with no cue is plain advice", async () => {
    const ctx: AudioCtx = { gameId: "lantern-river", plan: { source: "test", counts: {} }, root: HARNESS, stamp: STAMP, workers: 1, plant: null, audio: madeUpAudio(), loudness: () => ({ integrated: -18, truePeak: -1.2 }) };
    const bed = await planted("audio.report", "audio.bed-not-cc0", probe1, ctx as Ctx);
    expect([bed.state, codes(bed)]).toEqual(["fail", ["audio.bed-licence"]]);
    expect(sideOf(checkOf("audio.report"), bed)).toBe("before hosting");
    const cue = await planted("audio.report", "audio.silent-event", probe1, ctx as Ctx);
    expect([cue.state, codes(cue)]).toEqual(["fail", ["audio.cues"]]);
    expect(sideOf(checkOf("audio.report"), cue)).toBe("advice");
  });

  it("a census that met a crash or a refused action is unplayable; a wrong forecast, a dawdled fight and an unfired card are advice", async () => {
    const stub = await loadGame("stub");
    const ctx: Ctx = { gameId: "stub", plan: { source: "a test", counts: {} }, root, stamp: STAMP, workers: 0, plant: null };
    const read = async (plant: string, problem?: { readonly kind?: string; readonly message: string }): Promise<unknown> => {
      const made = await registry.plants.get(plant)!.make(stub, ctx);
      if (problem !== undefined) {
        const f = censusPath(made.ctx.runs!, "stub");
        writeFileSync(f, JSON.stringify({ ...(JSON.parse(readFileSync(f, "utf8")) as object), problems: [{ what: "greedy run", seed: 1, ...problem }] }));
      }
      const v = await checkOf("content.fire-census").run(made.game, made.ctx);
      return [codes(v), sideOf(checkOf("content.fire-census"), v)];
    };
    expect(await read("content.census-crash")).toEqual([["content.census-crash"], "unplayable"]);
    expect(await read("content.census-crash", { kind: "refused", message: "invariant: legal action play:1 was rejected" })).toEqual([["content.census-refused"], "unplayable"]);
    expect(await read("content.census-crash", { kind: "no-end", message: "no end after 60000 actions" })).toEqual([["content.census-no-end"], "unplayable"]);
    expect(await read("content.census-crash", { kind: "broken", message: "invariant: Incoming showed 5" })).toEqual([["content.census-broken"], "advice"]);
    expect(await read("content.census-crash", { kind: "long", message: "no end after 60000 actions, inside a fight" })).toEqual([["content.census-long"], "advice"]);
    // A census made before its problems said their kind.
    expect(await read("content.census-crash", { message: "invariant: Incoming showed 5" })).toEqual([["content.census-broken"], "advice"]);
    expect(await read("content.census-crash", { message: "TypeError: x is undefined" })).toEqual([["content.census-crash"], "unplayable"]);
    expect(await read("content.card-never-fired")).toEqual([["content.never-fired"], "advice"]);
  });

  it("a fight neither player ends is unplayable, and one both lose is advice, however a play came to it", async () => {
    const stub = await loadGame("stub");
    const ctx: Ctx = { gameId: "stub", plan: { source: "a test", counts: {} }, root, stamp: STAMP, workers: 1, plant: "test" };
    const f = longFight(stub, "game");
    const trap = (end: "lost" | "capped", id: string): Trap => ({ run: `the first-time player's run, seed ${id}`, seed: 1, fight: 0, case: f.case, name: f.name, tier: "street", act: 1, turn: 2, player: { ...f.player, end }, wider: { ...f.wider, end }, fault: "soft-lock", why: [], board: "a board", says: "No play wins it from there" });
    const read = async (id: string, traps: readonly Trap[]) => {
      const planted = plantEnds(stub, ctx, id, []);
      const file = join(planted.runs!, "stub", "lab", "fight-ends.json");
      writeFileSync(file, JSON.stringify({ ...(JSON.parse(readFileSync(file, "utf8")) as object), first: { runs: 1, fights: 1, traps } }));
      const v = await endsCheck.run(stub, planted);
      return [codes(v), sideOf(endsCheck, v)];
    };
    expect(await read("both-lose", [trap("lost", "a")])).toEqual([["fights.soft-lock"], "advice"]);
    // The same fight met twice: the soft lock does not hide the one that never ends.
    expect(await read("neither-ends", [trap("lost", "a"), trap("capped", "b")])).toEqual([["fights.never-ends"], "unplayable"]);
  });

  it("a browser run with no ending, or a page that would not take an offered action, is unplayable; a page that shows a wrong number is advice", async () => {
    const t: TestRoot = testRoot("bench");
    try {
      const stuck = await onPlant(checkOf("screen.recording-replays"), registry.plants.get("screen.whole-no-ending")!, t.ctx);
      expect(stuck.state).toBe("fail");
      expect(codes(stuck)).toContain("screen.whole-run");
      expect(sideOf(checkOf("screen.recording-replays"), stuck)).toBe("unplayable");
      const drift = await onPlant(checkOf("screen.recording-replays"), registry.plants.get("screen.whole-diverged")!, t.ctx);
      expect([drift.state, codes(drift)]).toEqual(["fail", ["screen.whole-diverged"]]);
      expect(sideOf(checkOf("screen.recording-replays"), drift)).toBe("advice");
      const run = (kind: "refused" | "control" | "number"): WholeRun => ({ difficulty: "regular", size: "1440x900", seed: 1, result: null, actions: 3, pages: ["fight"], acts: { reached: 1, of: 1 }, diverged: { at: 3, after: "end", kind, path: "end", page: "x", engine: "y" }, gestures: {}, replay: null, error: null, ms: 1 });
      expect((["refused", "control", "number"] as const).map((k) => runFaults(run(k))[0]!.kind)).toEqual(["stuck", "stuck", "diverged"]);
    } finally {
      t.remove();
    }
  });

  it("words too small on a screen are advice", async () => {
    const t = testRoot();
    try {
      const v = await onPlant(checkOf("screen.text-size"), registry.plants.get("screen.text-tiny")!, t.ctx);
      expect(v.state).toBe("fail");
      expect(v.faults!.length).toBeGreaterThan(0);
      expect(sideOf(checkOf("screen.text-size"), v)).toBe("advice");
    } finally {
      t.remove();
    }
  });

  it("a card that says too much fails its band, and is advice", async () => {
    const ctx: Ctx = { gameId: "stub", plan: { source: "a test", counts: {} }, root: "/nowhere", stamp: STAMP, workers: 0, plant: null };
    const v = await planted("content.card-words", "content.card-words-long", scaffold as unknown as Game, ctx);
    expect([v.state, codes(v)]).toEqual(["fail", ["content.card-words"]]);
    expect(sideOf(checkOf("content.card-words"), v)).toBe("advice");
  });

  it("a line the readers find does not read cold is advice", async () => {
    const t = testRoot();
    try {
      const v = await onPlant(checkOf("words.cold-read"), registry.plants.get("words.cold-read-owner-line")!, t.ctx);
      expect([v.state, codes(v)]).toEqual(["fail", ["words.cold-read"]]);
      expect(sideOf(checkOf("words.cold-read"), v)).toBe("advice");
    } finally {
      t.remove();
    }
  });
});
