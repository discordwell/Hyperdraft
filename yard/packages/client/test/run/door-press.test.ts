// The first press of all is heard (run/door-press.ts). Regression (a first visit on a line of 90 KB a second, 2026-12-24):
// a choice pressed on the title that stands before the script made no sound, and nothing did for eleven seconds.

import { afterEach, expect, it, vi } from "vitest";
import { OfflineAudioContext } from "../../tools/audio/render-sfx.ts";

afterEach(() => void vi.unstubAllGlobals());

/** Presses the door with the sound at `loud`; the samples that come out of the page in the first tenth of a second. */
async function press(loud: number, before = false): Promise<Float32Array> {
  vi.resetModules();
  const web = await import("node-web-audio-api"), ctx = new OfflineAudioContext(1, 4800, 48_000), contexts: unknown[] = [];
  const sound = Object.assign(ctx, { resume: async () => {}, suspend: async () => {} });
  for (const name of ["GainNode", "AudioBuffer", "AudioBufferSourceNode", "BiquadFilterNode", "OscillatorNode"] as const) vi.stubGlobal(name, web[name]);
  vi.stubGlobal("AudioContext", function () { contexts.push(sound); return sound; });
  vi.stubGlobal("navigator", {});
  vi.stubGlobal("window", { addEventListener() {}, requestAnimationFrame() {}, requestIdleCallback: (go: () => void) => void setTimeout(go, 0) });
  const { doorPressed, doorWaits } = await import("../../src/run/door-press.ts");
  if (before) await doorWaits();
  doorPressed(loud);
  expect(contexts.length).toBe(before || loud > 0 ? 1 : 0);
  return (await ctx.startRendering()).getChannelData(0);
}
const peak = (x: Float32Array): number => 20 * Math.log10(x.reduce((m, v) => Math.max(m, Math.abs(v)), 1e-9));

it.each([["made in it", false], ["that waited for it", true]])("a press on the door is a click within a tenth of a second, in a context %s", async (_, before) => {
  const heard = await press(1, before);
  expect(peak(heard)).toBeGreaterThan(-32);
  expect(peak(heard)).toBeLessThan(-6);
  expect(peak(heard.slice(3840))).toBeLessThan(-60);
});

it("and none where he has turned the sound off", async () => {
  expect(peak(await press(0))).toBeLessThan(-100);
});
