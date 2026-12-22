// The nine shared sounds as they are heard (packages/shell/src/audio/{patches,shared}.ts), and the games that play them
// over one track (shared.ts, tracks.ts): what the page draws is what the first game plays, sample for sample; a phone's
// speaker plays every one; a hand of cards going by never covers a blow; and no two games have the same track.
//
// Run: pnpm exec vitest run --config tools/audio/vitest.config.ts (from yard/).

import { existsSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { readManifest } from "../../packages/core/node/manifest.ts";
import { measure } from "../../packages/client/tools/audio/loudness.ts";
import { PATCHES } from "../../packages/client/tools/audio/patches.ts";
import { MOMENTARY_UNDER_PEAK, renderVariant } from "../../packages/client/tools/audio/render-sfx.ts";
import type { SharedSound } from "../../packages/shell/src/audio/patches.ts";
import { RATE, levelTake } from "../../packages/shell/src/audio/level.ts";
import { MIX } from "../../packages/shell/src/audio/pick.ts";
import { SHARED_SOUNDS } from "../../packages/shell/src/audio/shared.ts";
import { sourceFileOf } from "./build.ts";
import { loadAudio } from "./report.ts";
import { sharedTable, trackBed } from "./shared.ts";
import { trackCredits } from "./tracks.ts";

const YARD = resolve(import.meta.dirname, "../..");
/** The offline context the shared renderer draws with in Node (the first game's tools' own dependency). */
const NODE_AUDIO = new URL("../../packages/client/node_modules/node-web-audio-api/index.js", import.meta.url).href;
const { OfflineAudioContext } = (await import(/* @vite-ignore */ NODE_AUDIO)) as { readonly OfflineAudioContext: typeof globalThis.OfflineAudioContext };

const NINE = Object.keys(SHARED_SOUNDS) as SharedSound[];

/** A take as the page plays it: drawn by the shell's sound, then levelled as the shell's player levels it. */
async function played(id: SharedSound, variant = 0): Promise<Float32Array> {
  const s = SHARED_SOUNDS[id];
  const ctx = new OfflineAudioContext(1, Math.ceil((RATE * s.ms) / 1000), RATE);
  s.draw(ctx, variant);
  const x = new Float32Array((await ctx.startRendering()).getChannelData(0));
  expect(levelTake(x, MIX.busPeak[s.bus] + s.level, MIX.momentaryUnderPeak)).toBe(true);
  return x;
}

/** The energy of `x` left by a steep high-pass at `hz`, as a share of all of it. */
async function shareAbove(x: Float32Array, hz: number): Promise<number> {
  const ctx = new OfflineAudioContext(1, x.length, RATE);
  const src = ctx.createBufferSource();
  const buf = ctx.createBuffer(1, x.length, RATE);
  buf.getChannelData(0).set(x);
  src.buffer = buf;
  const [a, b] = [ctx.createBiquadFilter(), ctx.createBiquadFilter()];
  for (const f of [a, b]) Object.assign(f, { type: "highpass" }).frequency.value = hz;
  src.connect(a).connect(b).connect(ctx.destination);
  src.start();
  const y = (await ctx.startRendering()).getChannelData(0);
  const energy = (z: Float32Array) => z.reduce((sum, v) => sum + v * v, 0);
  return energy(y) / energy(x);
}

describe("the nine shared sounds", () => {
  it("are the first game's own, sample for sample, in every take", async () => {
    expect(NINE).toHaveLength(9);
    expect(MIX.momentaryUnderPeak).toBe(MOMENTARY_UNDER_PEAK);
    for (const id of NINE)
      for (let v = 0; v < PATCHES[id].variants; v++) {
        const [page, first] = [await played(id, v), await renderVariant(id, PATCHES[id], v)];
        expect(page.length, id).toBe(first.length);
        expect(Math.max(...page.map((x, i) => Math.abs(x - first[i]!))), `${id}.${v}`).toBeLessThan(1e-6);
      }
  });

  it("are each heard on a phone's speaker, which plays little under 150 Hz", async () => {
    for (const id of NINE) expect(await shareAbove(await played(id), 150), id).toBeGreaterThan(0.05);
    // What this keeps out: the first game's falling body, nothing of which a phone plays.
    expect(await shareAbove(await renderVariant("body.fall", PATCHES["body.fall"], 0), 150)).toBeLessThan(0.05);
  });

  it("let a hand of five go by at Fast with its loudest moment under a blow's", async () => {
    const blow = measure(await played("hit.attack")).peak;
    for (const id of ["card.draw", "card.slide"] as const) {
      const takes = await Promise.all([0, 1, 2, 0, 1].map((v) => played(id, v)));
      const step = Math.round(0.045 * RATE);
      const sum = new Float32Array(step * 4 + takes[0]!.length);
      takes.forEach((t, k) => t.forEach((v, i) => (sum[k * step + i]! += v)));
      expect(measure(sum).peak, id).toBeLessThan(blow);
    }
  });
});

describe("the games on one track", () => {
  const games = readdirSync(join(YARD, "games")).filter((g) => existsSync(join(YARD, "games", g, "audio/table.ts")));

  it("each have a track no other game plays", async () => {
    const by = new Map<string, string[]>();
    for (const g of games) for (const b of (await loadAudio(readManifest(g)))!.beds) by.set(b.sha256, [...(by.get(b.sha256) ?? []), g]);
    // The first game's own tracks are the library (tracks.ts): it and one other game may play one.
    const shared = [...by.values()].map((gs) => gs.filter((g) => g !== "four-dollars")).filter((gs) => gs.length > 1);
    expect(shared).toEqual([]);
    // A table reads its game's whole pack.
  }, 120_000);

  it("read every fact of a track from the first game's, and build it here", async () => {
    const t = sharedTable(join(YARD, "games/last-train/audio"), "passenger");
    const b = trackBed("passenger");
    expect(t.beds).toEqual([b]);
    expect(b).toMatchObject({ title: "Passenger", author: "Pro Sensory", licence: "CC0", bus: "music", page: { site: "oga" }, channels: 2 });
    expect(sourceFileOf(b)).toBe("passenger--Passenger_0.mp3");
    expect(t.bedBuild).toEqual({ offline: ["node", "tools/audio/build.ts", "--game", "last-train", "--offline"], online: ["node", "tools/audio/build.ts", "--game", "last-train"] });
    expect(trackCredits("passenger")).toEqual([{ title: "Music", lines: [{ line: '"Passenger" by Pro Sensory. It is given to the public domain under CC0.', page: "https://opengameart.org/content/passenger" }] }]);
  });
});
