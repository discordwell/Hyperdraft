// A sound falls with what is seen, however fast the replay goes by and whatever a press passes over (audio/player.ts).

import { describe, expect, it } from "vitest";
import { RecordingWorld } from "../node/audio-world.ts";
import { REACH, ceilingCurve } from "../src/audio/ceiling.ts";
import { sharedAudio, SHARED_SOUNDS } from "../src/audio/shared.ts";
import type { AudioSound, Beat, Speed } from "../src/game.ts";
import { flush, onHit, page, tone } from "./sound.ts";

const SOUNDS = { blow: tone(), puff: tone(), bell: tone() };
type Heard = Extract<Beat, { readonly beat: "sound" }>;
const heard = (sound: keyof typeof SOUNDS, how: Omit<Heard, "beat" | "sound"> = {}): Beat => ({ beat: "sound", sound, ...how });

/** A run's first blow with these beats beside it; `press`: he presses so many ms after it began. When each was heard, ms after that. */
async function struck(beats: readonly Beat[], o: { readonly speed?: Speed; readonly press?: number; readonly world?: RecordingWorld; readonly then?: () => void } = {}) {
  const p = page({ sounds: SOUNDS, bed: () => null, event: (e) => (e.e === "hit" ? "blow" : null) }, { cues: onHit(...beats), ...o });
  await p.press();
  p.store.newRun("regular");
  await p.go(2000);
  p.strikes();
  const from = p.world.now;
  if (o.press !== undefined) {
    while (p.when(SOUNDS.blow).length === 0 && p.world.now < from + 3) await p.go(10);
    await p.go(o.press);
    p.store.skip();
    o.then?.();
  }
  await p.go(4000);
  const [blow = from] = p.when(SOUNDS.blow);
  return (sound: keyof typeof SOUNDS) => p.when(SOUNDS[sound]).map((at) => Math.round(1000 * (at - blow!)));
}

describe("a sound laid behind a blow", () => {
  // Moult, 2026-12-23: at Fast it came as the next thing had begun. Last Train, the same day: its lever's sounds came at
  // Fast in half the time, and its arm goes by the page's own clock.
  it("comes as much sooner as the replay goes by faster, and one that goes by the page's clock does not", async () => {
    const both = [heard("puff", { after: 400 }), heard("bell", { after: 400, real: true })];
    const [normal, fast] = [await struck(both), await struck(both, { speed: "fast" })];
    expect([normal("puff"), normal("bell")]).toEqual([[400], [400]]);
    expect([fast("puff"), fast("bell")]).toEqual([[200], [400]]);
  });

  // Last Train, 2026-12-23: a train stopped by a press was heard to puff on.
  it("is not heard where a press passed over its moment, and what comes later is not lost", async () => {
    const when = await struck([{ beat: "hold", ms: 1000, press: "ends" }, heard("puff", { after: 250 }), heard("puff", { after: 500 }), heard("bell", { after: 900 })], { press: 100 });
    expect(when("puff")).toEqual([]);
    expect(when("bell")).toHaveLength(1);
    expect(when("bell")[0]).toBeLessThan(900);
  });

  // 2026-12-23: a crash first drawn as the blow asked for it was heard half a second after it was seen.
  it("is not heard late where it was still being drawn as the press passed it over", async () => {
    let drawn = (): void => {};
    class Slow extends RecordingWorld {
      override async take(sound: AudioSound, variant: number, rate: number) {
        if (sound === SOUNDS.puff) await new Promise<void>((go) => (drawn = go));
        return super.take(sound, variant, rate);
      }
    }
    const when = await struck([{ beat: "hold", ms: 1000, press: "ends" }, heard("puff", { after: 475 })], { world: new Slow(), press: 100, then: () => drawn() });
    expect(when("puff")).toEqual([]);
  });
});

// Delve!'s lead, 2026-12-23: a card that burned tore as well.
it("a beat's own sound comes in the place of its event's where it says so", async () => {
  const when = await struck([heard("puff", { instead: true })]);
  expect([when("puff").length, when("blow").length]).toEqual([1, 0]);
});

it("what a press passes over is heard as one sound, its heaviest blow", async () => {
  const p = page({ sounds: SOUNDS, bed: () => null });
  await p.press();
  const hit = (amount: number): Beat => ({ beat: "hit", who: "foe", amount, blocked: false, by: null });
  (["puff", "blow", "puff"] as const).forEach((sound, seq) => p.player.onCue({ cue: { t: "panel", panel: "x", edge: "start" }, beats: [hit(seq === 1 ? 30 : 4)], at: seq * 100, dur: 100, seq, snap: false, replay: 9, passed: true }, [{ sound, from: "beat" }], 400));
  await p.go(200);
  expect([p.when(SOUNDS.puff), p.when(SOUNDS.blow).length]).toEqual([[], 1]);
});

it("nothing passes the ceiling, and what stands under it is left as it is", () => {
  const curve = ceilingCurve(-1), at = (x: number): number => curve[Math.round(((x / REACH + 1) / 2) * (curve.length - 1))]!;
  expect(Math.max(...curve)).toBeLessThanOrEqual(10 ** (-1 / 20) + 1e-6);
  for (const x of [-0.7, 0, 0.1, 0.7]) expect(at(x)).toBeCloseTo(x, 3);
});

it("a game that has made no sound of its own is heard: a blow as it lands, over its track, five at once as one", async () => {
  const p = page(sharedAudio({ "../audio/built/song.webm": "song.webm" }));
  await p.press();
  p.store.newRun("regular");
  await flush();
  expect(p.beds()).toEqual(["song.webm"]);
  p.strikes();
  await p.go(2000);
  expect(p.when(SHARED_SOUNDS["hit.attack"])).toHaveLength(1);
  for (let seq = 0; seq < 5; seq++) p.player.onCue({ cue: { t: "event", event: { e: "hit" } }, beats: [], at: 0, dur: 0, seq, snap: false, replay: 1 } as never, [{ sound: "hit.attack", from: "beat" }], 0);
  await flush();
  expect(p.when(SHARED_SOUNDS["hit.attack"])).toHaveLength(2);
});
