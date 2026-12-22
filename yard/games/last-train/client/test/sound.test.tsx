// The game's own sounds (audio/patches.ts) as a page plays them: the pulls that matter are heard, a train burning up is
// one event and not eight, and nothing plays with the sound off. What each sounds like is measured by the audio report
// (tools/audio/report.ts) and heard from its files (audio/listen.ts), not here.

import { describe, expect, it } from "vitest";
import { seed } from "../../../../packages/core/src/index.ts";
import { RATE, measure } from "../../../../packages/client/tools/audio/loudness.ts";
import { RecordingWorld } from "../../../../packages/shell/node/audio-world.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { installAudio } from "../../../../packages/shell/src/audio/install.ts";
import { MIX, soundsOf } from "../../../../packages/shell/src/audio/pick.ts";
import type { ActionKey, AudioSound, Block } from "../../../../packages/shell/src/game.ts";
import { ManualClock } from "../../../../packages/shell/src/stage/clock.ts";
import { createReplayer } from "../../../../packages/shell/src/stage/timeline.ts";
import { cueTiming } from "../../../../packages/shell/src/stage/timing.ts";
import { audio as table } from "../../audio/table.ts";
import { game } from "../../content/index.ts";
import { startState } from "../../content/starts.ts";
import { audio } from "../audio.ts";
import { cues } from "../beats.tsx";
import { client } from "../index.tsx";
import type { LtEvent, LtState, Shape } from "../shape.tsx";

const nameOf = new Map<AudioSound, string>(Object.entries(audio.sounds).map(([id, s]) => [s as AudioSound, id]));

/** Pulls the lever twice on the Slag Run's train, Wide open and then the turn it burns up; gives what was heard of each. */
async function pulled(sound: boolean): Promise<readonly (readonly string[])[]> {
  const world = new RecordingWorld();
  const clock = new ManualClock();
  const store = new Store<Shape>({ game: client, clock, storage: null, strict: false, randomSeed: () => 1, replayer: createReplayer });
  store.setSettings({ speed: "normal", sound });
  const state = { inner: startState(game, "slag", seed(2)), lays: [], seam: [] } as LtState;
  if (state.inner.screen.screen !== "encounter") throw new Error("the start is not a fight");
  state.inner.screen.enc.player.energy = 12;
  for (const e of state.inner.screen.enc.enemies) e.hp = 900;
  store.loadFixture(state);
  store.settleNow();
  let press = (): void => undefined;
  installAudio(store, world, (fn) => ((press = fn), () => undefined));
  press();
  const settled = async (): Promise<void> => {
    for (let i = 0; i < 40; i++) await Promise.resolve();
  };
  await settled();
  const out: string[][] = [];
  for (const key of ["endTurn::wo", "endTurn:"]) {
    const from = world.started.length;
    expect(store.press(key as ActionKey)).toBeNull();
    for (let t = 0; t < 30_000 && store.getSnapshot().shell.busy; t += 20) {
      clock.advance(20);
      world.now += 0.02;
      await settled();
    }
    store.settleNow();
    await settled();
    out.push(world.started.slice(from).flatMap((s) => (s.heard && s.drawn !== null && "sound" in s.drawn ? [nameOf.get(s.drawn.sound) ?? "?"] : [])));
  }
  return out;
}

const count = (heard: readonly string[], id: string): number => heard.filter((x) => x === id).length;

describe("the lever and the fire", () => {
  it("are heard: Wide open by its notches, stop, whistle and firebox, a train burning up by each carriage and its last", async () => {
    const [wide, burns] = await pulled(true);
    expect(["lever.notch", "lever.stop", "whistle.long", "firebox.open"].map((id) => count(wide!, id))).toEqual([2, 1, 1, 1]);
    expect(count(wide!, "fire.catch")).toBeGreaterThan(1);
    expect(count(burns!, "fire.burst")).toBeGreaterThan(1);
    expect(count(burns!, "fire.last")).toBe(1);
    // Funny once, however many carriages throw their cows.
    expect(count(burns!, "cow.moo")).toBe(1);
  });

  it("are not, with the sound off", async () => {
    expect(await pulled(false)).toEqual([[], []]);
  });
});

/** What a turn's train events ask for, drawn and laid at their own times, before the page's master gain. */
async function mixed(children: readonly LtEvent[]): Promise<{ readonly heard: readonly string[]; readonly mix: Float32Array }> {
  const turn = { block: "endTurn", label: "", children } as unknown as Block<LtEvent>;
  const mix = new Float32Array(6 * RATE);
  const heard: string[] = [];
  let ms = 0;
  for (const event of children) {
    const cue = { t: "event", event, within: [turn] } as never;
    const beats = cues.beats(cue, { view: null, before: null, obs: null } as never);
    for (const ask of soundsOf(audio, { cue, beats } as never)) {
      const take = await table.render(ask.sound, count(heard, ask.sound) % table.sounds[ask.sound]!.variants);
      heard.push(ask.sound);
      const [rate, gain, at] = [ask.rate ?? 1, 10 ** ((ask.gain ?? 0) / 20), Math.round(((ms + (ask.after ?? 0)) * RATE) / 1000)];
      for (let i = 0; i * rate < take.length; i++) mix[at + i]! += gain * take[Math.floor(i * rate)]!;
    }
    ms += cueTiming(beats, { level: "light", reach: () => 0 }).gap;
  }
  return { heard, mix };
}

const told = (ev: string, i: number, n = 0): LtEvent => ({ e: "mech", by: "train", ev, n, about: { card: i, block: i } }) as unknown as LtEvent;
const hit = { e: "hit", target: { unit: "enemy", uid: 1 }, amount: 3, attack: false, absorbed: 0 } as unknown as LtEvent;
const EIGHT = [0, 1, 2, 3, 4, 5, 6, 7];

describe("a train of eight", () => {
  it("burns up as one event: under the ceiling one sound has, and the limiter untouched", async () => {
    const { heard, mix } = await mixed(EIGHT.flatMap((i) => [told("burnUp", i), ...(i < 7 ? [told("cows", i + 1, 2)] : []), hit]));
    expect(["fire.burst", "fire.last", "cow.moo"].map((id) => count(heard, id))).toEqual([7, 1, 1]);
    const m = measure(mix);
    expect(m.momentary).toBeLessThan(MIX.busPeak.effects - MIX.momentaryUnderPeak);
    expect(m.peak + MIX.gain.master).toBeLessThan(MIX.truePeak);
  });

  it("catches from the lever as one breath: all eight add under 2 dB to the whistle and the firebox they catch under", async () => {
    const alone = await mixed([told("wide", 0, 8)]);
    const { heard, mix } = await mixed([told("wide", 0, 8), ...EIGHT.map((i) => told("light", i, 2))]);
    expect(count(heard, "fire.catch")).toBe(8);
    const m = measure(mix);
    expect(m.momentary - measure(alone.mix).momentary).toBeLessThan(2);
    expect(m.peak + MIX.gain.master).toBeLessThan(MIX.truePeak);
  });
});
