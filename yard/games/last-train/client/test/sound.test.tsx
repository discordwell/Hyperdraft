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

type Heard = { readonly id: string; readonly at: number };
/** The first turn the lever is pulled Wide open on the Slag Run's train, and then the turn it burns up. */
const WIDE_THEN_BURNS = ["endTurn::wo", "endTurn:"] as const;

/** Takes these acts in a fight on the Slag Run's train; gives what was heard of each, in order, with when it began, ms from the press. `hand`: the first card in the hand. */
async function heardOf(keys: readonly string[], set: { readonly sound?: boolean; readonly speed?: "normal" | "fast"; readonly hand?: string } = {}): Promise<readonly (readonly Heard[])[]> {
  const world = new RecordingWorld();
  const clock = new ManualClock();
  const store = new Store<Shape>({ game: client, clock, storage: null, strict: false, randomSeed: () => 1, replayer: createReplayer });
  store.setSettings({ speed: set.speed ?? "normal", sound: set.sound ?? true });
  const state = structuredClone({ inner: startState(game, "slag", seed(2)), lays: [], seam: [] }) as unknown as LtState;
  if (state.inner.screen.screen !== "encounter") throw new Error("the start is not a fight");
  const { enc } = state.inner.screen;
  enc.player.energy = 12;
  for (const e of enc.enemies) e.hp = 900;
  if (set.hand !== undefined) (state.inner.run.deck as unknown as Record<number, { card: string }>)[FIRST_IN_HAND]!.card = set.hand;
  store.loadFixture(state);
  store.settleNow();
  let press = (): void => undefined;
  installAudio(store, world, (fn) => ((press = fn), () => undefined));
  press();
  const settled = async (): Promise<void> => {
    for (let i = 0; i < 40; i++) await Promise.resolve();
  };
  await settled();
  const out: Heard[][] = [];
  for (const key of keys) {
    const [from, pressed] = [world.started.length, world.now];
    expect(store.press(key as ActionKey), key).toBeNull();
    for (let t = 0; t < 30_000 && store.getSnapshot().shell.busy; t += 20) {
      clock.advance(20);
      world.now += 0.02;
      await settled();
    }
    store.settleNow();
    await settled();
    const heard = world.started.slice(from).flatMap((s) => (s.heard && s.drawn !== null && "sound" in s.drawn ? [{ id: nameOf.get(s.drawn.sound) ?? "?", at: (s.at - pressed) * 1000 }] : []));
    out.push(heard.sort((a, b) => a.at - b.at));
  }
  return out;
}
const FIRST_IN_HAND = 5;

const count = (heard: readonly string[], id: string): number => heard.filter((x) => x === id).length;
const ids = (heard: readonly Heard[]): string[] => heard.map((h) => h.id);
/** When the first of a sound began, ms from the press. */
const first = (heard: readonly Heard[], id: string): number => heard.find((h) => h.id === id)?.at ?? Number.NaN;

describe("the lever and the fire", () => {
  it("are heard: Wide open by its notches, stop, whistle and firebox, a train burning up by each carriage and its last", async () => {
    const [wide, burns] = (await heardOf(WIDE_THEN_BURNS)).map(ids);
    expect(["lever.notch", "lever.stop", "whistle.long", "firebox.open"].map((id) => count(wide!, id))).toEqual([2, 1, 1, 1]);
    expect(count(wide!, "fire.catch")).toBeGreaterThan(1);
    expect(count(burns!, "fire.burst")).toBeGreaterThan(1);
    expect(count(burns!, "fire.last")).toBe(1);
    // Funny once, however many carriages throw their cows.
    expect(count(burns!, "cow.moo")).toBe(1);
  });

  it("are not, with the sound off", async () => {
    expect(await heardOf(WIDE_THEN_BURNS, { sound: false })).toEqual([[], []]);
  });

  // Regression (measured, 2026-12-22): Fast halved the wait for the arm but not the arm, so the whistle blew and six carriages
  // caught before the lever struck its stop, and a burning train burst before the lever moved at any speed.
  it("come in their order at any speed: the arm lands, and then the train answers", async () => {
    for (const speed of ["normal", "fast"] as const) {
      const [wide, burns] = await heardOf(WIDE_THEN_BURNS, { speed });
      const stop = first(wide!, "lever.stop");
      for (const id of ["firebox.open", "whistle.long", "fire.catch", "train.chuff"]) expect(first(wide!, id), `${id} at ${speed}`).toBeGreaterThan(stop);
      expect(first(burns!, "fire.burst"), `the first burst at ${speed}`).toBeGreaterThan(first(burns!, "lever.drop"));
      const [pull] = await heardOf(["endTurn::hb"], { speed });
      expect(first(pull!, "train.chuff"), `the pass at ${speed}`).toBeGreaterThan(first(pull!, "lever.drop"));
    }
  });

  // Regression (measured, 2026-12-23): at Fast each came in half the time, and the arm, which goes by the page's clock, was not there yet.
  it("keep to the arm, which Fast does not hurry", async () => {
    const lever = async (speed: "normal" | "fast"): Promise<readonly (readonly [string, number])[]> => {
      const out: (readonly [string, number])[] = [];
      for (const key of ["endTurn:", "endTurn::hb", "endTurn::wo"]) {
        const [turn] = await heardOf([key], { speed });
        // The last drop is the arm falling home, once the turn has played out.
        for (const h of turn!.slice(0, -1)) if (h.id.startsWith("lever.")) out.push([`${key} ${h.id}`, Math.round(h.at)]);
      }
      return out;
    };
    const slow = await lever("normal");
    expect(slow.map(([id]) => id.split(" ")[1])).toEqual(["lever.drop", "lever.notch", "lever.drop", "lever.notch", "lever.notch", "lever.stop"]);
    expect(await lever("fast")).toEqual(slow);
  });

  // Regression (measured, 2026-12-22): the card of each carriage that burned up swished to the discard pile over its burst.
  it("play no card put away as a carriage burns up", async () => {
    const [, burns] = await heardOf(WIDE_THEN_BURNS);
    const last = first(burns!, "fire.last");
    expect(burns!.filter((h) => h.at <= last && h.id.startsWith("card."))).toEqual([]);
  });

  it("blow one whistle for a highball from the hand, and none as that turn ends", async () => {
    const [played, ended] = (await heardOf([`play:${FIRST_IN_HAND}`, "endTurn:"], { hand: "open_her_up" })).map(ids);
    expect([count(played!, "whistle.short"), count(ended!, "whistle.short")]).toEqual([1, 0]);
    // The lever's own highball in a turn that had one from the hand is still heard.
    const [, pulled] = (await heardOf([`play:${FIRST_IN_HAND}`, "endTurn::hb"], { hand: "open_her_up" })).map(ids);
    expect(count(pulled!, "whistle.short")).toBe(1);
  });

  it("end with the lever falling home, once the turn has played out", async () => {
    for (const heard of await heardOf(["endTurn:", "endTurn::wo"])) expect(heard.at(-1)!.id).toBe("lever.drop");
  });
});

/** The share of a take's power that comes more than `ms` into it, as a phone's speaker has it: nothing low. */
async function after(id: string, ms: number): Promise<number> {
  const take = await table.render(id, 0);
  // A difference over a short lag leaves the low end out, 6 dB an octave.
  const power = take.map((x, i) => (x - (take[i - 1] ?? 0)) ** 2);
  const sum = (x: Float32Array): number => x.reduce((a, b) => a + b, 0);
  return sum(power.subarray(Math.round((ms * RATE) / 1000))) / sum(power);
}

describe("a carriage catching fire", () => {
  // Regression (measured, 2026-12-22): it was a swish a tenth of a second long over a low puff. A phone plays no puff, and what
  // was left was a card being put away.
  it("is told from a card put away by what a phone plays: it goes on after the swish", async () => {
    expect(await after("card.slide", 180)).toBeLessThan(0.02);
    expect(await after("fire.catch", 180)).toBeGreaterThan(0.4);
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
