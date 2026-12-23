// The page levels a game's take as the audio report's renderer does (packages/shell/src/audio/level.ts beside
// packages/client/tools/audio/render-sfx.ts `renderPatch`): the same patch, drawn raw and levelled in the page's way,
// gives the report's samples, so the mix the report passes is the mix the player hears.

import { describe, expect, it } from "vitest";
import { measure } from "../../packages/client/tools/audio/loudness.ts";
import { PATCHES } from "../../packages/client/tools/audio/patches.ts";
import { renderPatch } from "../../packages/client/tools/audio/render-sfx.ts";
import { Synth, hashString } from "../../packages/client/tools/audio/synth.ts";
import { RATE, levelTake, meter } from "../../packages/shell/src/audio/level.ts";

/** The offline context the shared renderer draws with in Node (the first game's tools' own dependency). */
const NODE_AUDIO = new URL("../../packages/client/node_modules/node-web-audio-api/index.js", import.meta.url).href;

describe("a take's level", () => {
  it("meters as the shared meter does", () => {
    const x = new Float32Array(RATE / 2);
    for (let i = 0; i < x.length; i++) x[i] = Math.sin(i / 9) * Math.exp(-i / 4000) * 0.8;
    const a = meter(x);
    const b = measure(x);
    expect(a.peak).toBeCloseTo(b.peak, 9);
    expect(a.momentary).toBeCloseTo(b.momentary, 9);
  });

  it("is the report's renderer's, sample for sample", async () => {
    const { OfflineAudioContext } = (await import(/* @vite-ignore */ NODE_AUDIO)) as { readonly OfflineAudioContext: typeof globalThis.OfflineAudioContext };
    for (const id of ["card.draw", "hit.attack"] as const) {
      const p = PATCHES[id];
      if (p === undefined) continue;
      for (let v = 0; v < Math.min(2, p.variants); v++) {
        const want = await renderPatch(id, p, v, -10);
        const ctx = new OfflineAudioContext(1, Math.ceil((RATE * p.ms) / 1000), RATE);
        p.draw(new Synth(ctx as unknown as BaseAudioContext, hashString(id) + v * 7919));
        const raw = new Float32Array((await ctx.startRendering()).getChannelData(0));
        expect(levelTake(raw, -10 + p.level, 12)).toBe(true);
        expect(raw.length).toBe(want.length);
        let most = 0;
        for (let i = 0; i < raw.length; i++) most = Math.max(most, Math.abs(raw[i]! - want[i]!));
        expect(most).toBeLessThan(1e-6);
      }
    }
  });
});
