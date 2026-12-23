// Whole turns of Only Skating as the page plays them, drawn to samples (listen.ts --turns): the shell's own store, replay
// and player over the game's client, on a clock moved by hand, with an offline context for the page's. So what is written
// down here is what a page plays: its sounds, their moments, takes and gains, the music sinking and the limiter.
//
// It is loaded with the client in one module graph (packages/shell/node/load.ts `loadClientWith`).

import { installAudio } from "../../../packages/shell/src/audio/install.ts";
import type { AudioWorld } from "../../../packages/shell/src/audio/player.ts";
import { foldTail } from "../../../packages/shell/src/audio/player.ts";
import { Store } from "../../../packages/shell/src/app/store.ts";
import type { ActionKey, AudioSound, GameAudio, GameClient } from "../../../packages/shell/src/game.ts";
import { ManualClock } from "../../../packages/shell/src/stage/clock.ts";
import { stepOutMs } from "../../../packages/shell/src/stage/weight.ts";
import { createReplayer } from "../../../packages/shell/src/stage/timeline.ts";
import { game } from "../content/index.ts";
import type { CardKey } from "../content/keys.ts";
import { fight } from "../content/keys.ts";
import type { GameState } from "../../../packages/core/src/index.ts";
import { LINE } from "../mechanics/types.ts";
import { edit, fightOf, play } from "../test/helpers/fight.ts";
import { script as framed } from "../client/facts.tsx";
import type { Shape } from "../client/shape.tsx";
import type { AirName } from "./beds.ts";

const RATE = 48_000;
/** The place alone before the first press, and what rings on after the last, s. */
const BEFORE = 1.5;
const AFTER = 2;
/** Where in the track it is heard, s: with all of it in, which covers more than its first bars. */
const INTO = 30;

type Offline = new (channels: number, length: number, rate: number) => OfflineAudioContext;
/** What the player has set. */
export type Played = { readonly music: number; readonly effects: number; readonly speed: "normal" | "fast" };
/** A sound as the page started it: when, in seconds from the file's start, at what pitch, and how much louder than drawn, dB. */
export type Started = { readonly at: number; readonly sound: string; readonly rate: number; readonly gain: number };
export type Turn = { readonly name: string; readonly channels: readonly Float32Array[]; readonly started: readonly Started[]; readonly pressed: readonly { readonly at: number; readonly key: string }[] };

const tick = (): Promise<void> => new Promise((r) => setTimeout(r, 0));

/** An offline context that stands for a page's: its time is `now`, and its track is a buffer `INTO` seconds in. */
function pageContext(ctx: OfflineAudioContext, now: () => number, track: AudioBuffer | null, onStart: (buffer: AudioBuffer | null, at: number, rate: number, gain: number) => void): AudioContext {
  const own: Readonly<Record<string, unknown>> = {
    state: "running",
    resume: () => Promise.resolve(),
    suspend: () => Promise.resolve(),
    createMediaElementSource: () => {
      const src = ctx.createBufferSource();
      if (track !== null) src.buffer = track;
      src.loop = true;
      src.start(0, INTO);
      return src;
    },
    // A gain that first glides from a moment ahead stands at 1 until then, as a browser has it: node-web-audio-api runs
    // the glide backwards from its start instead, up to 10^28.
    createGain: () => {
      const g = ctx.createGain(), glide = g.gain.setTargetAtTime.bind(g.gain);
      let glides = false;
      g.gain.setTargetAtTime = (to, at, tau) => {
        if (!glides) g.gain.setValueAtTime(1, at);
        glides = true;
        return glide(to, at, tau);
      };
      return g;
    },
    createBufferSource: () => {
      const src = ctx.createBufferSource(), start = src.start.bind(src), connect = src.connect.bind(src) as (n: AudioNode) => AudioNode;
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

/**
 * A fight to be heard: where it is, what she holds, and what is pressed, each by the start of an action's key (the first
 * legal one is taken; one that is not legal is left out). `worth`: what each trick already on her line (`line` of them,
 * played before anybody listens) counts for, so that a landing late in a run can be heard in a fight that begins here.
 */
export type Script = { readonly name: string; readonly press: readonly string[]; readonly seconds?: number } & (
  | { readonly fight: string; readonly act: 1 | 2 | 3 | 4; readonly deck: readonly string[]; readonly hp?: number; readonly line?: number; readonly worth?: number }
  /** A moment the scripted frames keep (client/facts.tsx), for a page that is no fight. */
  | { readonly frame: string }
);

/** What stands at the head of the names that together are a session: a fight and the pages after it, a Rest, a boss. */
export const SESSION = "session-";
const ROUND = ["play:", "play:", "endTurn:ride", "play:", "play:", "play:", "endTurn:land"] as const;
const AFTER_IT = ["takeThing:", "takeThing:", "takeRelic:", "leaveRelic", "takeCard:", "skipCard", "walkBeat", "travel:"] as const;

export const SCRIPTS: readonly Script[] = [
  { name: "a-long-line", fight: "a2-boss", act: 2, deck: ["kickflip", "three_sixty", "fifty_fifty", "nose_grab", "kickflip", "ollie", "three_sixty", "fifty_fifty"], press: ["play:", "play:", "endTurn:ride", "play:", "play:", "play:", "endTurn:ride", "play:", "play:", "endTurn:land"] },
  { name: "a-hard-blow", fight: "a3-boss", act: 3, hp: 60, deck: ["kickflip", "three_sixty", "fifty_fifty", "nose_grab", "brace"], press: ["play:", "endTurn:ride", "play:", "endTurn:ride", "play:", "endTurn:land"] },
  { name: "a-big-landing", fight: "a2-boss", act: 2, deck: ["kickflip", "three_sixty", "fifty_fifty", "nose_grab", "ollie"], line: 3, worth: 40, press: ["endTurn:land"] },
  { name: "a-turn", fight: "a1-first-boots", act: 1, deck: ["ollie", "kickflip", "three_sixty", "fifty_fifty", "nose_grab"], press: ["play:", "play:", "endTurn:ride", "play:", "play:", "play:", "endTurn:land"] },
  { name: `${SESSION}1-fight`, fight: "a1-first-boots", act: 1, deck: ["ollie", "kickflip", "three_sixty", "fifty_fifty", "nose_grab", "kickflip"], press: [...ROUND, ...ROUND, ...ROUND, ...AFTER_IT], seconds: 75 },
  { name: `${SESSION}2-rest`, frame: "rest", press: ["offDuty:", "walkBeat", "doneChoosing", "travel:"], seconds: 40 },
  { name: `${SESSION}3-boss`, frame: "boss-act-1", press: [...ROUND, ...ROUND], seconds: 75 },
];

/** The fight as it is when somebody starts to listen. */
function opened(script: Script): GameState {
  if ("frame" in script) {
    const save = framed().frames.find((f) => f.id === script.frame)?.save;
    if (save === undefined || save === null) throw new Error(`no frame ${script.frame}`);
    return save as GameState;
  }
  let s = fightOf(game, fight(script.fight as Parameters<typeof fight>[0]), script.deck as readonly CardKey[], { act: script.act, ...(script.hp === undefined ? {} : { hp: script.hp }) });
  for (let i = 0; i < (script.line ?? 0); i++) {
    const { screen } = s, card = screen.screen === "encounter" ? screen.enc.piles.hand[0] : undefined;
    if (card !== undefined) s = play(game, s, card.uid as number).state;
  }
  if (script.worth === undefined) return s;
  const { worth } = script;
  return edit(game, s, (es) => {
    const line = es.enc.mech![LINE] as unknown as { trickPoints: number; cards: { points: number }[] };
    for (const c of line.cards) c.points = worth;
    line.trickPoints = worth * line.cards.length;
  });
}

/** Plays one script and gives what the page sounded like, `seconds` of it at most. */
async function played(client: GameClient<Shape>, Ctx: Offline, track: readonly Float32Array[] | null, script: Script, set: Played, seconds = script.seconds ?? 40): Promise<Turn> {
  const clock = new ManualClock();
  const store = new Store<Shape>({ game: client, clock, storage: null, strict: false, randomSeed: () => 1, replayer: createReplayer });
  store.setSettings({ sound: true, ...set });
  // The stage would measure how far each has to come; there is none here.
  store.replayer.setReach((who) => stepOutMs("medium", 290 + 270 * (Number(/\d+$/.exec(who)?.[0] ?? 1) - 1)));
  store.loadFixture(opened(script) as Shape["state"]);
  store.settleNow();
  const ctx = new Ctx(2, seconds * RATE, RATE);
  let music: AudioBuffer | null = null;
  if (track !== null) {
    music = ctx.createBuffer(track.length, track[0]!.length, RATE);
    track.forEach((x, c) => music!.copyToChannel(x as Float32Array<ArrayBuffer>, c));
  }
  const audio = client.audio as GameAudio<Shape>;
  const names = new Map<AudioBuffer, string>(), nameOf = new Map<AudioSound, string>(Object.entries(audio.sounds).map(([id, s]) => [s, id]));
  const started: Started[] = [], pressed: { at: number; key: string }[] = [];
  let drawing = 0;
  const drawn = async (c: OfflineAudioContext, draw: () => void | Promise<void>): Promise<AudioBuffer> => {
    drawing++;
    await draw();
    const b = await c.startRendering();
    drawing--;
    return b;
  };
  const world: AudioWorld = {
    context: () => pageContext(ctx, () => clock.now() / 1000, music, (b, at, rate, gain) => started.push({ at, sound: (b !== null && names.get(b)) || "?", rate, gain })),
    take: async (sound, variant, rate) => {
      const c = new Ctx(1, Math.max(1, Math.ceil((rate * sound.ms) / 1000)), rate), b = await drawn(c, () => sound.draw(c, variant));
      names.set(b, nameOf.get(sound) ?? "?");
      return b;
    },
    loop: async (bed, rate) => {
      const c = new Ctx(2, Math.ceil((bed.seconds + (bed.tail ?? 0)) * rate), rate), b = foldTail(await drawn(c, () => bed.draw(c)), bed.seconds, (channels, length, r) => c.createBuffer(channels, length, r));
      names.set(b, "(air)" satisfies string | AirName);
      return b;
    },
    element: () => ({ loop: true, preload: "auto", currentTime: 0, paused: true, play: () => Promise.resolve(), pause: () => undefined }) as unknown as HTMLMediaElement,
  };
  let press: () => void = () => undefined;
  installAudio(store, world, (fn) => {
    press = fn;
    return () => undefined;
  });
  press();
  for (let quiet = 0; quiet < 20; quiet = drawing === 0 ? quiet + 1 : 0) await tick();
  const run = async (ms: number, while_: () => boolean = () => true): Promise<void> => {
    for (let t = 0; t < ms && while_(); t += 4) {
      clock.advance(4);
      // What waits on a promise goes on between two frames, as on a page.
      if (t % 32 === 0) await tick();
    }
  };
  const left = (): number => (seconds - AFTER) * 1000 - clock.now();
  await run(BEFORE * 1000);
  for (const want of script.press) {
    const legal = client.engine.legal(store.obs()!).map((l) => String(l.key)), key = legal.find((k) => k.startsWith(want));
    if (key === undefined) {
      pressed.push({ at: clock.now() / 1000, key: `(no ${want}: ${legal.join(" ")})` });
      continue;
    }
    pressed.push({ at: clock.now() / 1000, key });
    const refused = store.press(key as ActionKey);
    if (refused !== null) throw new Error(`${script.name}: ${key} was refused at ${clock.now()}: ${refused}`);
    await run(left(), () => store.getSnapshot().shell.busy);
    // The page takes no press for 300 ms after what it played by itself (app/store.ts); then as fast as a hand that knows what it wants.
    await run(320);
  }
  await run(AFTER * 1000);
  const end = Math.min(seconds * RATE, Math.round((clock.now() / 1000) * RATE)), buf = await ctx.startRendering();
  return { name: script.name, channels: [0, 1].map((c) => buf.getChannelData(c).slice(0, end)), started, pressed };
}

export async function turns(client: GameClient<Shape>, Ctx: Offline, track: readonly Float32Array[] | null, set: Played, only?: readonly string[]): Promise<readonly Turn[]> {
  const out: Turn[] = [];
  for (const s of SCRIPTS) if (only === undefined || only.some((w) => s.name.startsWith(w))) out.push(await played(client, Ctx, track, s, set));
  return out;
}
