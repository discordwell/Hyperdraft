// The press on the title that stands before the script (Door.tsx), heard at once: the game's own sounds are half a megabyte
// behind it, seconds of a slow line. It is that game's pressed key (audio/sounds/pages.ts `ui.press`) in a few strokes of
// its own, and all of the sound the page's first script carries.

import { MIX } from "../audio/mix.ts";
import { sparing } from "../../../shell/src/ui/spare.ts";

/** How far a pressed key stands under the heaviest blow, dB. */
const UNDER = 20;
/** How long a press may ring on once the game is here and makes a context of its own, ms. */
const STAYS_MS = 1000;

let made: AudioContext | null = null;

/** The browser asks the machine for its sound as a context is made, and the page stands still meanwhile: it is made before the press, asleep, where the browser lets it be. */
export async function doorWaits(): Promise<void> {
  const policy = (navigator as { getAutoplayPolicy?: (kind: "audiocontext") => string }).getAutoplayPolicy?.("audiocontext");
  if (typeof AudioContext === "undefined" || policy === "disallowed") return;
  await sparing(window)();
  if (made !== null) return;
  try {
    made = new AudioContext({ latencyHint: "interactive" });
    void made.suspend();
  } catch {
    // The press makes it.
  }
}

/** The game is here, and is heard from now on. */
export function doorGone(): void {
  const ctx = made;
  made = null;
  // A press just made rings out.
  if (ctx !== null) setTimeout(() => void ctx.close().catch(() => {}), STAYS_MS);
}

/** A key down, `loud` of its loudness (0 to 1): the click, the ring of its lever and a little weight. */
export function doorPressed(loud: number): void {
  if (typeof AudioContext === "undefined" || !(loud > 0)) return;
  try {
    const ctx = (made ??= new AudioContext({ latencyHint: "interactive" })), t = ctx.currentTime + 0.01;
    void ctx.resume();
    const out = new GainNode(ctx, { gain: loud * 10 ** ((MIX.peak - UNDER + MIX.gain.master) / 20) });
    out.connect(ctx.destination);
    /** A stroke `peak` high that is gone after `dur` s. */
    const stroke = (peak: number, dur: number): GainNode => {
      const g = new GainNode(ctx, { gain: 0 });
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(peak, t + 0.001);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      g.connect(out);
      return g;
    };
    const noise = new AudioBuffer({ length: 1024, sampleRate: ctx.sampleRate }), d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const click = new AudioBufferSourceNode(ctx, { buffer: noise });
    click.connect(new BiquadFilterNode(ctx, { type: "bandpass", frequency: 1500, Q: 1 })).connect(stroke(1.4, 0.014));
    click.start(t);
    for (const [from, to, peak, dur] of [[910, 910, 0.35, 0.03], [260, 170, 0.28, 0.025]] as const) {
      const tone = new OscillatorNode(ctx, { frequency: from });
      tone.frequency.exponentialRampToValueAtTime(to, t + dur);
      tone.connect(stroke(peak, dur));
      tone.start(t);
      tone.stop(t + 0.05);
    }
  } catch {
    // A press that cannot be heard is still a press.
  }
}
