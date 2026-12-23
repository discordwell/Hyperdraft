// A drawn sound is the same in a browser as in the tool that measures it (src/audio/synth.ts).

import { expect, test } from "vitest";
import { Synth } from "../src/audio/synth.ts";

// Regression: Chrome starts an oscillator at the pitch its frequency held before the first scheduled one, so a stroke
// after 0 began at the default 440 Hz, up to 3 dB off what was measured.
test("a tone struck later than the sound's start has its own pitch before it is struck", () => {
  const frequency = { value: 440, setValueAtTime: () => frequency, exponentialRampToValueAtTime: () => frequency };
  const ctx = { destination: {}, createOscillator: () => ({ type: "sine", frequency, start: () => undefined, stop: () => undefined }) };
  new Synth(ctx as unknown as BaseAudioContext, 1).osc("sine", 180, 0.05, 0.1);
  expect(frequency.value).toBe(180);
});
