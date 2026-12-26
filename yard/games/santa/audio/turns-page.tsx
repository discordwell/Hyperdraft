// A fight as the page plays it, drawn to samples (turns.ts): the shell's own store, replay and player over the game's client, on a clock moved
// by hand, with an offline context for the page's. What is heard here is what a page plays: takes, times, gains, the music and the limiter.
// It is loaded with the client in one module graph (packages/shell/node/load.ts `loadClientWith`).

import { newRun, observe, seed, step } from "../../../packages/core/src/index.ts";
import type { GameState } from "../../../packages/core/src/index.ts";
import { Store } from "../../../packages/shell/src/app/store.ts";
import { installAudio } from "../../../packages/shell/src/audio/install.ts";
import type { AudioWorld } from "../../../packages/shell/src/audio/player.ts";
import type { ActionKey, AudioSound, GameClient } from "../../../packages/shell/src/game.ts";
import { ManualClock } from "../../../packages/shell/src/stage/clock.ts";
import { createReplayer } from "../../../packages/shell/src/stage/timeline.ts";
import type { Shape } from "../client/engine.tsx";
import { game } from "../content/index.ts";

const RATE = 48_000;
type Offline = new (channels: number, length: number, rate: number) => OfflineAudioContext;
export type Said = { readonly at: number; readonly what: string };
export type Fight = { readonly channels: readonly Float32Array[]; readonly said: readonly Said[] };

/** The page's clock, for what asks to be called now and then: the band lays its bars by it. */
const hands = new Map<number, { readonly fn: () => void; readonly each: number; next: number }>();

function pageContext(ctx: OfflineAudioContext, now: () => number, started: (b: AudioBuffer | null, at: number, rate: number) => void): AudioContext {
  const own: Readonly<Record<string, unknown>> = {
    state: "running", resume: () => Promise.resolve(), suspend: () => Promise.resolve(),
    // node-web-audio-api runs a glide that is asked for ahead of its time backwards from there, up to 10^28 (last-train/audio/listen-turns.tsx):
    // so each one is told what it begins from.
    createGain: () => {
      const g = ctx.createGain(), p = g.gain, glide = p.setTargetAtTime.bind(p), cancel = p.cancelScheduledValues.bind(p);
      let glides: { readonly at: number; readonly from: number; readonly to: number; readonly tau: number }[] = [];
      const stands = (t: number): number => ((l) => (l === undefined ? p.value : l.to + (l.from - l.to) * Math.exp(-(t - l.at) / l.tau)))(glides.findLast((l) => l.at <= t));
      p.cancelScheduledValues = (from) => ((glides = glides.filter((l) => l.at < from)), cancel(from));
      p.setTargetAtTime = (to, at, tau) => {
        const from = stands(at);
        glides.push({ at, from, to, tau });
        p.setValueAtTime(from, at);
        return glide(to, at, tau);
      };
      return g;
    },
    createBufferSource: () => {
      const src = ctx.createBufferSource(), start = src.start.bind(src);
      src.start = (at = 0, ...rest: number[]) => (started(src.buffer, at, src.playbackRate.value), start(at, ...rest));
      return src;
    },
  };
  return new Proxy(ctx, {
    get(target, key) {
      if (key === "currentTime") return now();
      if (typeof key === "string" && key in own) return own[key];
      const v = Reflect.get(target, key, target) as unknown;
      return typeof v === "function" ? v.bind(target) : v;
    },
  }) as unknown as AudioContext;
}

/** The first state of a run in which this fight stands. */
function fightAt(id: string, sd: number): GameState {
  let s = newRun(game, { seed: seed(sd), difficulty: "regular" } as never);
  for (let i = 0; i < 60; i++) {
    if (s.screen.screen === "encounter") break;
    const { legal } = observe(game, s), r = step(game, s, legal[0]!.action);
    if (!r.ok) throw new Error(r.reason as string);
    s = r.state;
  }
  if (s.screen.screen !== "encounter") throw new Error(`no fight ${id}`);
  // Everybody lasts for as long as one listens.
  for (const e of s.screen.enc.enemies) e.hp = 900;
  s.screen.enc.player.hp = 70;
  return s;
}

/** Plays cards until none can be, ends the turn, and opens a present on the second dry turn; `thinks` ms between two deeds. */
export async function fight(client: GameClient<Shape>, Ctx: Offline, o: { readonly seconds: number; readonly music: number; readonly effects: number; readonly thinks: number; readonly seed: number }): Promise<Fight> {
  const clock = new ManualClock(), own = globalThis.setInterval;
  let ids = 0, drawing = 0;
  globalThis.setInterval = ((fn: () => void, each: number) => (hands.set(++ids, { fn, each, next: clock.now() + each }), ids)) as never;
  globalThis.clearInterval = ((id: number) => void hands.delete(id)) as never;
  const store = new Store<Shape>({ game: client, clock, storage: null, strict: false, randomSeed: () => 1, replayer: createReplayer });
  store.setSettings({ sound: true, speed: "normal", music: o.music, effects: o.effects });
  store.loadFixture(fightAt("first", o.seed) as never);
  store.settleNow();
  const ctx = new Ctx(2, o.seconds * RATE, RATE), names = new Map<AudioBuffer, string>(), said: Said[] = [];
  const nameOf = new Map<AudioSound, string>(Object.entries((client.audio as { sounds: Record<string, AudioSound> }).sounds).map(([id, s]) => [s, id]));
  const world: AudioWorld = {
    context: () => pageContext(ctx, () => clock.now() / 1000, (b, at, rate) => { const what = b === null ? undefined : names.get(b); if (what !== undefined) said.push({ at, what: `${what}${rate === 1 ? "" : ` at ${rate.toFixed(2)}`}` }); }),
    take: async (sound, variant, rate) => {
      drawing++;
      const c = new Ctx(1, Math.max(1, Math.ceil((rate * sound.ms) / 1000)), rate);
      sound.draw(c, variant);
      const b = await c.startRendering();
      names.set(b, nameOf.get(sound) ?? "?");
      drawing--;
      return b;
    },
    loop: () => Promise.reject(new Error("every bed plays itself")),
    element: () => null,
  };
  let press: () => void = () => undefined;
  installAudio(store, world, (fn) => ((press = fn), () => undefined));
  press();
  for (let quiet = 0; quiet < 20; quiet = drawing === 0 ? quiet + 1 : 0) await new Promise<void>((r) => setTimeout(r, 0));
  const run = (ms: number, on: () => boolean = () => true): void => {
    for (let t = 0; t < ms && on() && clock.now() < (o.seconds - 0.1) * 1000; t += 4) {
      clock.advance(4);
      for (const h of hands.values()) if (clock.now() >= h.next) (h.next += h.each), h.fn();
    }
  };
  run(6000);
  let dry = 0;
  while (clock.now() < (o.seconds - 1) * 1000) {
    const { legal, obs } = store.getSnapshot(), can = legal.map((l) => String(l.key)), enc = obs!.screen.view === "encounter" ? obs!.screen : null;
    if (enc === null) break;
    const turn = (enc.turn - 1) % 3, open = enc.energy === 0 && turn === 2 && dry++ > 6 ? can.find((k) => k === "mech:limit:open") : undefined;
    const key = open ?? (enc.energy > (2 - turn) * 3 ? legal.find((l) => l.action.t === "play") : undefined)?.key ?? legal.find((l) => l.action.t === "endTurn")!.key;
    said.push({ at: clock.now() / 1000, what: `--- ${String(key)} (turn ${enc.turn}, ${enc.energy} left)` });
    const refused = store.press(key as ActionKey);
    if (refused !== null) throw new Error(`${String(key)}: ${refused}`);
    run(20_000, () => store.getSnapshot().shell.busy);
    await new Promise<void>((r) => setTimeout(r, 0));
    run(o.thinks);
  }
  globalThis.setInterval = own;
  const buf = await ctx.startRendering();
  return { channels: [0, 1].map((c) => buf.getChannelData(c)), said };
}
