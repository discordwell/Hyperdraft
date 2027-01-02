// Whole turns of Last Train as the page plays them, drawn to samples (listen.ts): the shell's own store, replay and player
// over the game's client, on a clock moved by hand, with an offline context for the page's. So what is heard here is what
// a page plays: its takes, its times, its gains, its music sinking and its limiter.
//
// It is loaded with the client in one module graph (packages/shell/node/load.ts `loadClientWith`).

import { installAudio } from "../../../packages/shell/src/audio/install.ts";
import type { AudioWorld } from "../../../packages/shell/src/audio/player.ts";
import { foldTail } from "../../../packages/shell/src/audio/player.ts";
import { Store } from "../../../packages/shell/src/app/store.ts";
import type { ActionKey, AudioBed, AudioSound, GameAudio, GameClient } from "../../../packages/shell/src/game.ts";
import { ManualClock } from "../../../packages/shell/src/stage/clock.ts";
import { createReplayer } from "../../../packages/shell/src/stage/timeline.ts";
import { seed } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { startState } from "../content/starts.ts";
import type { TrainState } from "../mechanics/types.ts";
import { TRAIN } from "../mechanics/types.ts";
import type { LtState, Shape } from "../client/shape.tsx";

const RATE = 48_000;
/** The music alone before the pull, and what rings on after the turn, s. */
const BEFORE = 1.2;
const AFTER = 1.5;
/** How long the page has stood before that, s: the fight's music is past its first bars, and covers more. */
const INTO = 24;

type Offline = new (channels: number, length: number, rate: number) => OfflineAudioContext;
/** What the player has set: how loud each is, and how fast a turn goes by. */
export type Played = { readonly music: number; readonly effects: number; readonly speed: "normal" | "fast" };
/** A sound as the page started it: when, in seconds from the file's start, at what pitch, and how much louder than drawn, dB. */
export type Started = { readonly at: number; readonly sound: string; readonly rate: number; readonly gain: number };
export type Turn = { readonly name: string; readonly channels: readonly Float32Array[]; readonly started: readonly Started[] };

const tick = (): Promise<void> => new Promise((r) => setTimeout(r, 0));

/** The song under the turns, two channels at 48 kHz. */
export type Song = readonly Float32Array[];

/** An offline context that stands for a page's: its time is `now`. */
function pageContext(ctx: OfflineAudioContext, now: () => number, onStart: (buffer: AudioBuffer | null, at: number, rate: number, gain: number) => void): AudioContext {
  const own: Readonly<Record<string, unknown>> = {
    state: "running",
    resume: () => Promise.resolve(),
    suspend: () => Promise.resolve(),
    createMediaElementSource: () => ctx.createBufferSource(),
    // A gain that first glides from a moment ahead stands at 1 until then, as a browser has it: node-web-audio-api runs
    // the glide backwards from its start instead, up to 10^28.
    createGain: () => {
      const g = ctx.createGain();
      const glide = g.gain.setTargetAtTime.bind(g.gain);
      let glides = false;
      g.gain.setTargetAtTime = (to, at, tau) => {
        if (!glides) g.gain.setValueAtTime(1, at);
        glides = true;
        return glide(to, at, tau);
      };
      return g;
    },
    createBufferSource: () => {
      const src = ctx.createBufferSource();
      const start = src.start.bind(src);
      const connect = src.connect.bind(src) as (n: AudioNode) => AudioNode;
      let gain = 1;
      src.connect = ((n: AudioNode) => {
        if ("gain" in n) gain = (n as GainNode).gain.value;
        return connect(n);
      }) as typeof src.connect;
      src.start = (at = 0, ...rest: number[]) => {
        onStart(src.buffer, at, src.playbackRate.value, 20 * Math.log10(gain));
        start(at, ...rest);
      };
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

/** Plays one act from a fight's state and gives what the page sounded like, `seconds` of it at most. */
async function played(client: GameClient<Shape>, Ctx: Offline, song: Song, at: LtState, key: string, name: string, set: Played, seconds = 24): Promise<Turn> {
  const clock = new ManualClock();
  // The page's own songs come over the line, on a clock of their own: this one lies there.
  const beds: Record<string, AudioBed> = { ...(client.audio as GameAudio<Shape>).beds, songs: { seconds: song[0]!.length / RATE, draw: (c) => {
    const b = c.createBuffer(2, song[0]!.length, RATE), src = c.createBufferSource();
    song.forEach((x, ch) => b.copyToChannel(x as Float32Array<ArrayBuffer>, ch));
    src.buffer = b;
    src.connect(c.destination);
    src.start(0);
  } } };
  const heard: GameClient<Shape> = { ...client, audio: { ...(client.audio as GameAudio<Shape>), beds } };
  const store = new Store<Shape>({ game: heard, clock, storage: null, strict: false, randomSeed: () => 1, replayer: createReplayer });
  store.setSettings({ sound: true, ...set });
  store.loadFixture(at);
  store.settleNow();
  const ctx = new Ctx(2, (INTO + seconds) * RATE, RATE);
  const names = new Map<AudioBuffer, string>();
  const nameOf = new Map<AudioSound, string>(Object.entries((client.audio as { sounds: Record<string, AudioSound> }).sounds).map(([id, s]) => [s, id]));
  const started: Started[] = [];
  let drawing = 0;
  const world: AudioWorld = {
    context: () => pageContext(ctx, () => clock.now() / 1000, (b, at, rate, gain) => started.push({ at: at - INTO, sound: (b !== null && names.get(b)) || "?", rate, gain })),
    take: async (sound, variant, rate) => {
      drawing++;
      const c = new Ctx(1, Math.max(1, Math.ceil((rate * sound.ms) / 1000)), rate);
      sound.draw(c, variant);
      const b = await c.startRendering();
      names.set(b, nameOf.get(sound) ?? "?");
      drawing--;
      return b;
    },
    // A bed of the train's is drawn as the page draws it, at 48 kHz.
    loop: async (bed) => {
      drawing++;
      const id = Object.entries(beds).find(([, b]) => b === bed)?.[0] ?? "?";
      const c = new Ctx(2, Math.round((bed.seconds + (bed.tail ?? 0)) * RATE), RATE);
      await bed.draw(c);
      const b = foldTail(await c.startRendering(), bed.seconds);
      names.set(b, id);
      drawing--;
      return b;
    },
    element: () => ({ loop: true, preload: "auto", currentTime: 0, paused: true, play: () => Promise.resolve(), pause: () => undefined, load: () => undefined, removeAttribute: () => undefined, setAttribute: () => undefined }) as unknown as HTMLMediaElement,
  };
  let press: () => void = () => undefined;
  installAudio(store, world, (fn) => {
    press = fn;
    return () => undefined;
  });
  press();
  for (let quiet = 0; quiet < 20; quiet = drawing === 0 ? quiet + 1 : 0) await tick();
  const run = (ms: number, while_: () => boolean = () => true): void => {
    for (let t = 0; t < ms && while_(); t += 4) clock.advance(4);
  };
  run((INTO + BEFORE) * 1000);
  const refused = store.press(key as ActionKey);
  if (refused !== null) throw new Error(`${name}: ${key} was refused: ${refused}`);
  run((seconds - BEFORE - AFTER) * 1000, () => store.getSnapshot().shell.busy);
  await tick();
  run(AFTER * 1000);
  const end = Math.min((INTO + seconds) * RATE, Math.round((clock.now() / 1000) * RATE));
  const buf = await ctx.startRendering();
  return { name, channels: [0, 1].map((c) => buf.getChannelData(c).slice(INTO * RATE, end)), started: started.filter((x) => x.at >= 0) };
}

/** Enough energy to do anything, and foes that outlast it; `fire` left on the train, or put out. */
function rich(s: LtState, fire: boolean): LtState {
  const r = structuredClone(s);
  if (r.inner.screen.screen !== "encounter") throw new Error("the fight is over");
  const { enc } = r.inner.screen;
  enc.player.energy = 12;
  for (const e of enc.enemies) e.hp = 900;
  if (!fire) (enc.mech![TRAIN] as unknown as { alight: TrainState["alight"] }).alight = {};
  return r;
}

/** The turns to hear: a turn ended with two cards laid, a highball, Wide open on the train of six that makes, and the turn it burns up. */
export async function turns(client: GameClient<Shape>, Ctx: Offline, song: Song, set: Played): Promise<readonly Turn[]> {
  const engine = client.engine;
  const legal = (s: LtState): string[] => engine.legal(engine.observe(s)).map((l) => String(l.key));
  const after = (s: LtState, key: string): LtState => {
    const r = engine.step(s, key as ActionKey);
    if (!r.ok) throw new Error(`${key} was refused: ${r.reason}`);
    return r.state;
  };
  let s = rich({ inner: startState(game, "slag", seed(2)), seam: [] }, false);
  const out: Turn[] = [];
  const act = async (name: string, key: string, fire = false): Promise<void> => {
    out.push(await played(client, Ctx, song, s, key, name, set));
    s = rich(after(s, key), fire);
  };
  for (const flatcar of [5, 6]) {
    const lay = legal(s).find((k) => k.startsWith("lay:") && k.endsWith(`@${flatcar}`));
    if (lay === undefined) throw new Error(`nothing to lay on carriage ${flatcar}`);
    await act(`turn-0-lay-${flatcar}`, lay);
  }
  await act("turn-1-end-turn", "endTurn:");
  await act("turn-2-highball", "endTurn::hb");
  await act("turn-3-wide-open", "endTurn::wo", true);
  await act("turn-4-burns-up", "endTurn:");
  return out;
}
