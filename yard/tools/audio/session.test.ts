// A session is mixed offline by a context whose curves are not a browser's in every case (session.ts `steady`).

import { expect, it } from "vitest";
import { OfflineAudioContext } from "../../packages/client/tools/audio/render-sfx.ts";
import { RATE } from "../../packages/client/tools/audio/loudness.ts";
import { steady } from "./session.ts";

// Regression (2026-12-24): under a dip that lasts, the beds played 15 dB too loud instead of falling silent, so a session
// with SCP-1471 in it measured -17.6 LUFS where the page plays -20.
it("keeps a gain where a curve has brought it until the next begins, laid ahead or cancelled and laid anew", async () => {
  const seconds = 6, ctx = new OfflineAudioContext(1, RATE * seconds, RATE), one = ctx.createConstantSource(), gain = steady(ctx.createGain(), () => ctx.currentTime);
  one.connect(gain).connect(ctx.destination);
  one.start(0);
  const down = 0.01, sinks = (at: number, until: number) => {
    gain.gain.cancelScheduledValues(at);
    gain.gain.setTargetAtTime(down, at, 0.015);
    gain.gain.setTargetAtTime(1, until, 0.1);
  };
  void ctx.suspend(1).then(() => (sinks(1.025, 3), ctx.resume()));
  // A second while the first lasts, as another blow lays it: from here on, and for longer.
  void ctx.suspend(2).then(() => (sinks(2.025, 4), ctx.resume()));
  const heard = (await ctx.startRendering()).getChannelData(0), at = (s: number) => heard[Math.round(s * RATE)]!;
  expect(at(1.02)).toBeCloseTo(1, 3);
  for (const s of [1.3, 1.9, 2.02, 2.3, 3, 3.5, 3.99]) expect(at(s), `at ${s} s`).toBeCloseTo(down, 3);
  expect(at(5.9)).toBeCloseTo(1, 3);
  expect(heard.reduce((most, x) => Math.max(most, Math.abs(x)), 0)).toBeLessThan(1.001);
});
