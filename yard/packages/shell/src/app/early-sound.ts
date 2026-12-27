// The page that stands before the script is heard as he presses it, by the game's own sound for a press. Regression (the
// leads of two games on a slow line, 2026-12-25): the first press of a visit made no sound in any game, for all of them come
// with the script. A small file of their own (tools/audio/press.ts), asked for with the script's; where it is not here yet a
// press is silent, and never heard late.

import { wakeSound } from "../audio/awake.ts";
import { playThroughRinger } from "../audio/ringer.ts";
import { sparing } from "../ui/spare.ts";
import type { PressAt } from "../ui/again.ts";
import { isAgain } from "../ui/again.ts";

/** `clips`: where each sound in the file begins and how long it is, in samples. `by`: which is heard as a control goes down, and which as it is pressed, by its name; -1 for none. */
export type EarlySounds = { readonly src: string; readonly clips: readonly (readonly [at: number, length: number])[]; readonly by: Readonly<Record<string, readonly [down: number, press: number]>> };

/** The file's samples a second, half of what the page's own sounds have, and the bytes that stand before the first. */
export const EARLY_RATE = 24_000;
const HEAD = 44;
/** What a byte of the file says, by G.711's mu-law, which keeps a quiet sample as true as a loud one: at two bytes each two games' files held their story up by a third of a second (2026-12-25). */
export function sampleOf(byte: number): number {
  const b = ~byte & 255, v = ((((b & 15) << 3) + 132) << ((b >> 4) & 7)) - 132;
  return ((b & 128) !== 0 ? -v : v) / 32_768;
}
/** A machine that takes longer than this to begin has missed the press, ms. */
const LATE_MS = 200;

/** Hears his presses on `page` for as long as `lives`, at `loud` of their loudness, 0 to 1, as it is then. `isDown`: a control whose press is kept already. */
export function pressesHeard(s: EarlySounds, page: HTMLElement, loud: () => number, lives: () => boolean, isDown: (control: Element) => boolean): { readonly ask: () => void; readonly context: () => AudioContext | null } {
  let ctx: AudioContext | null = null, wave: AudioBuffer | null = null, asked = false, sunk = false, last: PressAt | null = null;
  const context = (): AudioContext => {
    playThroughRinger();
    return (ctx ??= new AudioContext({ latencyHint: "interactive" }));
  };
  const hear = (...clips: readonly number[]): void => {
    // Without the file no machine is asked for either: that holds up the press's own answer.
    if (wave === null || !(loud() > 0)) return;
    try {
      const it = context(), from = performance.now();
      const sounds = (): void => {
        const out = new GainNode(it, { gain: loud() });
        out.connect(it.destination);
        for (const [at, length] of clips.flatMap((n) => (n < 0 ? [] : [s.clips[n]!]))) {
          const source = new AudioBufferSourceNode(it, { buffer: wave });
          source.connect(out);
          source.start(0, at / EARLY_RATE, length / EARLY_RATE);
        }
      };
      // In the press itself where the machine runs: what the press leads to keeps the page busy, and an answer waited for comes after it.
      if (it.state === "running") sounds();
      else void it.resume().then(() => performance.now() - from > LATE_MS || sounds(), () => {});
    } catch {
      // A press that cannot be heard is still a press.
    }
  };
  /** What a press here is heard by, or null where it is no press. */
  const its = (e: Event): readonly [number, number] | null => {
    const el = lives() && e.target instanceof Element ? e.target.closest("[data-control], [data-setting]") : null;
    return el === null || isDown(el) ? null : (s.by[el.getAttribute("data-control") ?? el.getAttribute("data-setting")!] ?? null);
  };
  page.addEventListener("pointerdown", (e) => {
    const press = e.button === 0 && e.pointerType === "mouse" ? its(e) : null;
    if ((sunk = press !== null)) hear(press![0]);
  }, true);
  page.addEventListener("click", (e) => {
    const press = its(e), at = { x: e.clientX, y: e.clientY, at: e.timeStamp }, again = e.detail !== 0 && last !== null && isAgain(last, at), down = !sunk;
    sunk = false;
    if (press === null || again) return;
    last = at;
    // Under a mouse it was heard going down with the button.
    hear(down ? press[0] : -1, press[1]);
  }, true);
  return {
    ask: () => {
      if (asked || !(loud() > 0) || typeof AudioContext === "undefined") return;
      asked = true;
      void wakeSound();
      void (async () => {
        const answer = await fetch(new URL(s.src, document.baseURI), { priority: "low" });
        if (!answer.ok) return;
        const file = new Uint8Array(await answer.arrayBuffer(), HEAD), x = new AudioBuffer({ length: file.length, sampleRate: EARLY_RATE });
        const samples = x.getChannelData(0);
        file.forEach((byte, i) => (samples[i] = sampleOf(byte)));
        wave = x;
        // The browser asks the machine for its sound as a context is made, and the page stands still meanwhile: made before the press, asleep, where the browser lets it be.
        const { getAutoplayPolicy } = navigator as { getAutoplayPolicy?: (kind: "audiocontext") => string };
        if (getAutoplayPolicy?.call(navigator, "audiocontext") === "disallowed") return;
        await sparing(window)();
        if (lives()) context();
      })().catch(() => {});
    },
    context: () => ctx,
  };
}
