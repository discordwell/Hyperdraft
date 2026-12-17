// The registered check `audio.report` and its plant (DESIGN 7.6, L47; the report is tools/audio/report.ts, BUILD.md M2),
// on a made-up game's audio: the check passes the table, and fails the plant, which takes one event's cue out, naming
// that event. The first game's own table is the audio report's (tools/audio/report.test.ts).

import { createHash } from "node:crypto";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { openHarness } from "../checks/registry.ts";
import type { Ctx } from "../checks/types.ts";
import { engineEvents } from "../../tools/audio/events.ts";
import type { AudioCtx, AudioTable } from "../../tools/audio/report.ts";
import { probe1 } from "../../packages/content-probe/src/index.ts";

const HARNESS = new URL("..", import.meta.url).pathname;

/** A made-up game's audio: every engine event plays one patch, one bed with its source and built files at hand. */
function madeUp(): AudioTable {
  const dir = mkdtempSync(join(tmpdir(), "yard-audio-check-"));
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

describe("audio.report, as registered", () => {
  it("passes a game's audio that keeps every rule, and fails its plant, naming the event left with no cue", async () => {
    const { registry } = await openHarness(HARNESS);
    const check = registry.checks.get("audio.report");
    const plant = registry.plants.get("audio.silent-event");
    expect(check?.rows).toEqual(["L47"]);
    expect(check?.plants).toEqual(["audio.silent-event", "audio.bed-not-cc0"]);
    const stamp = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "", contentHash: "", commit: "", load: 0 };
    const ctx: AudioCtx = { gameId: "lantern-river", plan: { source: "test", counts: {} }, root: HARNESS, stamp, workers: 1, plant: null, audio: madeUp(), loudness: () => ({ integrated: -18, truePeak: -1.2 }) };
    const pass = await check!.run(probe1, ctx);
    expect([pass.state, pass.faults]).toEqual(["pass", []]);
    const planted = await plant!.make(probe1, ctx as Ctx);
    const fail = await check!.run(planted.game, planted.ctx);
    const dropped = [...engineEvents()].sort()[0]!;
    expect(fail.state).toBe("fail");
    expect(fail.faults).toEqual([{ code: "audio.cues", path: dropped, message: 'no cue: give it a sound, or "silent"', row: "L47", fix: null }]);
  });
});
