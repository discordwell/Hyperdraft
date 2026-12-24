// A press while a replay plays, as the page's sound hears it (audio/player.ts `onPress`, `passes`): the replay itself
// (stage/timeline.ts) says how much of what was to come the press passes over and how much quicker the rest goes by, and
// what a cue has laid ahead on the audio clock goes with it.

import { describe, expect, it } from "vitest";
import type { AudioSound, Beat, CueTable, Delivered, GameAudio, GameClient } from "../src/game.ts";
import { installAudio } from "../src/audio/install.ts";
import type { Asked } from "../src/audio/pick.ts";
import type { DrawnBed } from "../src/audio/player.ts";
import { createReplayer } from "../src/stage/timeline.ts";
import { RecordingWorld } from "../node/audio-world.ts";
import type { TinyShape } from "./fixture/engine.ts";
import { tiny } from "./fixture/game.tsx";
import { testStore } from "./helpers.ts";

const tone = (): AudioSound => ({ bus: "effects", variants: 1, ms: 120, level: -2, draw: () => undefined });
const SOUNDS = { puff: tone(), bell: tone(), knock: tone(), slam: tone(), step: tone() };
type Name = keyof typeof SOUNDS;
const SEA: DrawnBed = { seconds: 6, draw: () => undefined };

const flush = async () => {
  for (let i = 0; i < 40; i++) await Promise.resolve();
};

const heard = (sound: Name, how: Omit<Extract<Beat, { beat: "sound" }>, "beat" | "sound"> = {}): Beat => ({ beat: "sound", sound, ...how });

/** A page that draws a sound only once it is asked for, and has done with it when it is told so. */
class Slow extends RecordingWorld {
  private readonly held: (() => void)[] = [];
  spare = () => new Promise<void>(() => undefined);
  override async take(sound: AudioSound, variant: number, rate: number) {
    await new Promise<void>((go) => this.held.push(go));
    return super.take(sound, variant, rate);
  }
  drawn(): void {
    for (const go of this.held.splice(0)) go();
  }
}

/** A run's first blow told by these beats and nothing else, over a sea that has come up, the page's clock and the audio clock moved on together. */
async function struck<W extends RecordingWorld = RecordingWorld>(hit: readonly Beat[], world: W = new RecordingWorld() as W) {
  const cues: CueTable<TinyShape> = { ...tiny.cues, beats: (cue) => (cue.t === "event" && cue.event.e === "hit" ? hit : []) };
  const audio: GameAudio<TinyShape> = { sounds: SOUNDS, beds: { sea: SEA }, bed: () => "sea" };
  const { store, clock } = testStore({ game: { ...tiny, audio, cues } as GameClient<TinyShape>, speed: "normal", replayer: createReplayer });
  let press: (() => void) | null = null;
  const player = installAudio(store, world, (fn) => ((press = fn), () => undefined))!;
  press!();
  await flush();
  store.newRun("regular");
  const go = async (ms: number) => {
    for (let i = 0; i < ms; i += 10) {
      world.now += 0.01;
      clock.advance(10);
      await flush();
    }
  };
  await go(2000);
  const key = store.getSnapshot().legal.find((l) => l.action.t === "play" && store.obs()!.hand.find((h) => l.action.t === "play" && h.uid === l.action.uid)?.card === "hit")!.key;
  expect(store.press(key)).toBeNull();
  const from = world.now;
  /** When each sound was heard, ms after the step began: those that never began are left out. */
  const when = (sound: Name) => world.started.filter((s) => s.drawn !== null && "sound" in s.drawn && s.drawn.sound === SOUNDS[sound] && (s.cut === null || s.cut.at > s.at)).map((s) => Math.round(1000 * (s.at - from)));
  return { store, world, player, go, when };
}

describe("a sound laid ahead of its cue", () => {
  // Regression (Last Train, 2026-12-23): a train stopped by a press was heard to puff on.
  it("goes with the hold a press ends: what was to come in the part passed over is not heard, and what comes later comes sooner by as much", async () => {
    const p = await struck([{ beat: "hold", ms: 1000, press: "ends" }, heard("puff"), heard("puff", { after: 250, rate: 1.1 }), heard("puff", { after: 500, rate: 1.2 }), heard("bell", { after: 900 })]);
    await p.go(100);
    p.store.skip();
    await p.go(1000);
    // The press takes the replay to 300 ms before the hold's end: from 100 to 700.
    expect(p.when("puff")).toEqual([25]);
    expect(p.when("bell")).toEqual([325]);
  });

  it("comes as much sooner as a press hurries the replay, but for one that goes by the page's own clock", async () => {
    const p = await struck([{ beat: "hold", ms: 1000 }, heard("puff", { after: 475 }), heard("bell", { after: 475, real: true })]);
    await p.go(100);
    p.store.skip();
    await p.go(1000);
    expect(p.when("puff")).toEqual([200]);
    expect(p.when("bell")).toEqual([500]);
  });

  it("still lands with its cue's end, begun part way where it has to be", async () => {
    const p = await struck([{ beat: "hold", ms: 1000 }, heard("puff", { lands: 100 })]);
    await p.go(100);
    p.store.skip();
    await p.go(1000);
    // The hold ends 100 + 900 / 4 ms on, and the sound's loudest falls there.
    expect(p.when("puff")).toEqual([Math.round(225 + 25 / 4)]);
  });

  // Regression (2026-12-23): a crash asked for by the blow and first drawn then was heard half a second after it was seen.
  it("goes with a press as well while it is still being drawn, and is not heard where the press passed it over", async () => {
    for (const [press, at] of [[undefined, [200]], ["ends", []]] as const) {
      const p = await struck([{ beat: "hold", ms: 1000, ...(press === undefined ? {} : { press }) }, heard("slam", { after: 475 })], new Slow());
      await p.go(100);
      p.store.skip();
      await p.go(50);
      p.world.drawn();
      await p.go(1000);
      expect(p.when("slam")).toEqual(at);
    }
  });

  it("takes the music's way of giving to it along: what is not heard sinks nothing", async () => {
    const p = await struck([{ beat: "hold", ms: 1000, press: "ends" }, heard("knock", { after: 300, dip: 20, dipFor: 300 })]);
    const whole = p.world.bedLevel(SEA, p.world.now);
    await p.go(100);
    expect(p.world.bedLevel(SEA, p.world.now + 0.4)).toBeLessThan(whole / 5);
    p.store.skip();
    expect(p.world.bedLevel(SEA, p.world.now + 0.4)).toBeCloseTo(whole, 5);
  });
});

describe("what a press passes over", () => {
  /** What the player hears of these cues, told all at once as the page gets past them. */
  const past = async (...told: readonly { readonly beats: readonly Beat[]; readonly asked: readonly Asked[] }[]) => {
    const p = await struck([]);
    told.forEach(({ beats, asked }, seq) => p.player.onCue({ cue: { t: "panel", panel: "x", edge: "start" }, beats, at: seq * 100, dur: 100, seq, snap: false, replay: 9, passed: true } satisfies Delivered<never>, asked, 400));
    await flush();
    await p.go(200);
    return p;
  };
  const hit = (amount: number): Beat => ({ beat: "hit", who: "foe", amount, blocked: false, by: null });
  const by = (sound: Name, rate = 1): readonly Asked[] => [{ sound, rate, from: "beat" }];

  it("is heard as one sound, its heaviest blow, and not as all of them at once", async () => {
    const p = await past({ beats: [hit(4)], asked: by("knock") }, { beats: [hit(30)], asked: by("slam") }, { beats: [hit(5)], asked: by("knock", 1.2) }, { beats: [], asked: by("step") });
    expect([p.when("knock"), p.when("slam").length, p.when("step")]).toEqual([[], 1, []]);
    expect(p.player.probe().log.map((l) => [l.sound, l.outcome])).toEqual([["knock", "snap"], ["knock", "snap"], ["step", "snap"], ["slam", "played"]]);
  });

  it("is heard by its last sound where nobody was struck", async () => {
    const p = await past({ beats: [], asked: by("step") }, { beats: [], asked: by("step", 1.1) }, { beats: [], asked: by("bell") }, { beats: [], asked: [] });
    expect([p.when("step"), p.when("bell").length]).toEqual([[], 1]);
  });
});
