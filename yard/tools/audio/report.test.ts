// The audio report (report.ts): each thing it is there to catch, on a made-up game's sounds and tracks. From yard/:
//   node_modules/.bin/vitest run --config tools/audio/vitest.config.ts report

import { createHash } from "node:crypto";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";
import { PATCHES } from "../../packages/client/tools/audio/patches.ts";
import { OfflineAudioContext, renderVariant } from "../../packages/client/tools/audio/render-sfx.ts";
import { RATE, levelTake } from "../../packages/shell/src/audio/level.ts";
import { MIX } from "../../packages/shell/src/audio/pick.ts";
import { SHARED_SOUNDS } from "../../packages/shell/src/audio/shared.ts";
import { testDir } from "../../packages/tmp/src/test.ts";
import type { AudioTable, Bed } from "./report.ts";
import { audioReport } from "./report.ts";

/** Five thousandths of a second at a peak of `db`. */
const burst = (db: number): Float32Array => Float32Array.from({ length: 240 }, (_, i) => 10 ** (db / 20) * Math.sin((2 * Math.PI * i) / 48));
const river: Bed = { id: "river", file: "river", title: "River", author: "Someone", licence: "CC0 1.0", evidence: "https://example.org/river", source: "https://example.org/river.ogg", sha256: createHash("sha256").update("the river").digest("hex"), bus: "music", seconds: 60 };

/** What the report finds wrong in the game, with `over` changed in its table. */
async function wrong(over: Partial<AudioTable> = {}, o: { readonly events?: readonly string[]; readonly loud?: number; readonly built?: boolean; readonly build?: () => { readonly code: number; readonly said: string } } = {}): Promise<string> {
  const dir = testDir("yard-audio-"), build = (): void => ["webm", "m4a"].forEach((x) => writeFileSync(join(dir, "beds", `river.${x}`), "built"));
  for (const d of ["beds", "sources"]) mkdirSync(join(dir, d));
  writeFileSync(join(dir, "sources/river.ogg"), "the river");
  if (o.built !== false) build();
  const t: AudioTable = { cues: { splash: ["oar.dip"], drift: "silent" }, sounds: { "oar.dip": { bus: "effects", variants: 2, level: 0 } }, beds: [river], targets: { busPeak: { effects: -6 }, momentaryUnderPeak: 12, bedLufs: { music: -18 }, truePeak: -1 }, render: async () => burst(-6), bedDir: join(dir, "beds"), sourceDir: join(dir, "sources"), sourceFile: () => "river.ogg", bedBuild: { offline: ["node", "build.ts", "--offline"], online: ["node", "build.ts"] }, ...over };
  const r = await audioReport("lantern-river", t, { events: o.events ?? ["drift", "splash"], loudness: () => ({ integrated: o.loud ?? -18, truePeak: -1.3 }), yard: dir, run: o.build ?? (() => (build(), { code: 0, said: "" })) }), said = r.lines.filter((l) => l.problems.length > 0).map((l) => `${l.what}: ${l.problems.join("; ")}`).join("\n");
  expect(r.pass).toBe(said === "");
  rmSync(dir, { recursive: true });
  return said;
}

it("a game whose sounds are all in order passes", async () => {
  expect(await wrong()).toBe("");
});

it("something that happens without a sound, a sound that is never played, and one that is too loud are named", async () => {
  expect(await wrong({}, { events: ["drift", "splash", "ring"] })).toMatch(/^ring: no cue/);
  expect(await wrong({ sounds: { "oar.dip": { bus: "effects", variants: 1, level: 0 }, "horn.blow": { bus: "effects", variants: 1, level: 0 } } })).toMatch(/^horn\.blow: no cue plays it/);
  expect(await wrong({ render: async () => burst(0) })).toContain("over the bus peak -6");
  expect(await wrong({ render: async () => new Float32Array(240) })).toContain("silent");
});

it("a track that is not free to use, that is another file than was chosen, or that is too loud is named", async () => {
  expect(await wrong({ beds: [{ ...river, licence: "CC BY 4.0" }] })).toContain('licence "CC BY 4.0" is not CC0');
  expect(await wrong({ beds: [{ ...river, evidence: "" }] })).toContain("no licence page");
  expect(await wrong({ beds: [{ ...river, sha256: "0".repeat(64) }] })).toContain("the source's sha256 is not the pinned");
  expect(await wrong({}, { loud: -14 })).toContain("integrated -14 LUFS, target -18");
});

// The report passed in the folder where the tracks had been built, and failed in every other (2026-12-22).
it("a track that is not built here is built first, and the command is named where that fails", async () => {
  expect(await wrong({}, { built: false })).toBe("");
  expect(await wrong({}, { built: false, build: () => ({ code: 1, said: "no network" }) })).toMatch(/`node build\.ts.*` builds it, and here it failed: .*no network/);
});

it("what the report measures is what the page plays", async () => {
  for (const id of ["card.draw", "hit.attack"] as const) {
    const s = SHARED_SOUNDS[id], ctx = new OfflineAudioContext(1, Math.ceil((RATE * s.ms) / 1000), RATE);
    s.draw(ctx as unknown as BaseAudioContext, 0);
    const page = new Float32Array((await ctx.startRendering()).getChannelData(0));
    levelTake(page, MIX.busPeak[s.bus] + s.level, MIX.momentaryUnderPeak);
    const report = await renderVariant(id, PATCHES[id], 0);
    expect([page.length, Math.max(...page.map((x, i) => Math.abs(x - report[i]!))) < 1e-6], id).toEqual([report.length, true]);
  }
});
