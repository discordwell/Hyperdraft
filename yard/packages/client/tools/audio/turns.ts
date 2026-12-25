// Whole turns of Harrow as its page plays them, drawn to samples (listen-turns.ts): the client's own store, replay and
// sound (src/audio/install.ts) on a clock moved by hand, with an offline context for the page's. So what is written down
// is what a page plays: its sounds, their moments, takes and gains, the tune sinking and the ceiling.

import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { noir } from "@yard/content-noir";
import type { CardId, CardUid } from "@yard/core";
import { sound } from "../../src/audio/door.ts";
import type { AudioHooks } from "../../src/audio/install.ts";
import { EncounterFx } from "../../src/encounter/fx/fx.ts";
import { faceOf } from "../../src/shared/app/face.ts";
import { Store } from "../../src/shared/app/store.ts";
import { ManualClock } from "../../src/shared/timeline/clock.ts";
import type { FirstTurn } from "../../src/shared/hooks/fixtures.ts";
import { firstTurnSession } from "../../src/shared/hooks/fixtures.ts";
import type { Settings, Volumes } from "../../src/shared/session/save.ts";
import { PUBLIC_AUDIO } from "./paths.ts";
import { OfflineAudioContext as Offline } from "./render-sfx.ts";

export const RATE = 48_000;
/** The place alone before the first press, and what rings on after the last, s. */
const BEFORE = 1.6, AFTER = 2.5;
/** How long a page is looked at before anything on it is pressed, ms. */
const LOOKS = 3200;
/** Where in its tune it is heard, s. */
const INTO = 24;

/**
 * A fight to be heard and what is done in it: `hit` plays the first card that strikes, or the first that can be played, `spend` ends the turn with as
 * much spent as can be, `end` with nothing, and `no` carries a card he is refused. `pages`: then what comes after it is gone through as a player does, each page
 * looked at for a while: the reward, the close, the way home, the office and the map.
 */
export type Part = { readonly fight: string; readonly how?: FirstTurn; readonly act: readonly ("hit" | "spend" | "end" | "no")[]; readonly pages?: true };
export type Script = { readonly name: string; readonly parts: readonly Part[]; /** How long it may take, s. */ readonly seconds?: number };

const CLOSED: Part = { fight: "ninth_street_shakedown", how: { oneBlow: true }, act: ["hit"] };
const BOSS = "the_ledger_cage";

export const SCRIPTS: readonly Script[] = [
  { name: "a-first-fight", parts: [{ fight: "shell_game_act1", act: ["hit", "spend", "hit", "hit", "end", "hit", "spend"] }] },
  { name: "a-case-closed", parts: [CLOSED] },
  { name: "a-refusal", parts: [{ fight: "shell_game_act1", act: ["hit", "no", "no"] }] },
  { name: "a-hard-night", parts: [{ fight: "the_paddy_wagon_act3", act: ["hit", "hit", "spend", "hit", "end"] }] },
  { name: "at-the-dance", parts: [{ fight: "the_eleventh_day_of_the_dance", act: ["spend", "hit", "end"] }] },
  {
    // What the game is heard at (mix.ts): a case, the pages after it, the office, and a boss to his end.
    name: "a-session",
    seconds: 180,
    parts: [
      { fight: "shell_game_act1", act: ["hit", "spend", "hit", "hit", "end", "hit", "spend"] },
      { ...CLOSED, pages: true },
      { fight: BOSS, act: ["hit", "hit", "spend", "hit", "end", "hit", "spend"] },
      { fight: BOSS, how: { oneBlow: true }, act: ["hit"] },
    ],
  },
];

export type Started = { readonly at: number; readonly sound: string; readonly gain: number; readonly what: string; readonly from: string };
export type Turn = { readonly name: string; readonly channels: readonly Float32Array[]; readonly started: readonly Started[]; readonly pressed: readonly { readonly at: number; readonly key: string }[] };

const tick = (): Promise<void> => new Promise((r) => setTimeout(r, 0));

/** A file of the built site's beds as samples. */
function decoded(ctx: OfflineAudioContext, path: string): AudioBuffer {
  const r = spawnSync("ffmpeg", ["-nostdin", "-v", "error", "-i", path, "-f", "f32le", "-ar", String(RATE), "-ac", "2", "pipe:1"], { maxBuffer: 1 << 30 });
  if (r.status !== 0) throw new Error(String(r.stderr));
  const all = new Float32Array(r.stdout.buffer.slice(r.stdout.byteOffset, r.stdout.byteOffset + r.stdout.byteLength)), b = ctx.createBuffer(2, all.length / 2, RATE);
  for (const c of [0, 1]) b.copyToChannel(Float32Array.from({ length: b.length }, (_, i) => all[i * 2 + c]!), c);
  return b;
}

/**
 * A gain's glides as a browser has them. Everything is laid down before a sample is drawn, so what it stands at by now is
 * worked out here; and node-web-audio-api runs a glide that follows another backwards from its start, up to 10^28, unless
 * the value it sets out from is written down there too.
 */
function glides(p: AudioParam): void {
  type Leg = { readonly at: number; readonly from: number; readonly to: number; readonly tau: number };
  let legs: Leg[] = [];
  const stands = (t: number): number => {
    const l = legs.findLast((x) => x.at <= t);
    if (l === undefined) return p.value;
    return l.to + (l.from - l.to) * Math.exp(-(t - l.at) / l.tau);
  };
  const set = p.setValueAtTime.bind(p), glide = p.setTargetAtTime.bind(p), cancel = p.cancelScheduledValues.bind(p);
  p.setValueAtTime = (v, at) => {
    const x = Math.abs(v - p.value) < 1e-9 ? stands(at) : v;
    legs.push({ at, from: x, to: x, tau: 1 });
    return set(x, at);
  };
  p.setTargetAtTime = (to, at, tau) => {
    const from = stands(at);
    legs.push({ at, from, to, tau });
    set(from, at);
    return glide(to, at, tau);
  };
  p.cancelScheduledValues = (at) => {
    legs = legs.filter((l) => l.at < at);
    return cancel(at);
  };
}

/** An offline context that stands for a page's: its time is `now`, and a media element is its file, `INTO` seconds in. */
function pageContext(ctx: OfflineAudioContext, now: () => number): AudioContext {
  const own: Readonly<Record<string, unknown>> = {
    state: "running",
    resume: () => Promise.resolve(),
    suspend: () => Promise.resolve(),
    decodeAudioData: (b: ArrayBuffer) => Promise.resolve(decoded(ctx, Buffer.from(b).toString())),
    createMediaElementSource: (el: { src: string }) => {
      const src = ctx.createBufferSource();
      src.buffer = decoded(ctx, join(PUBLIC_AUDIO, "..", el.src));
      src.loop = true;
      src.start(now(), INTO);
      return src;
    },
    createGain: () => {
      const g = ctx.createGain();
      glides(g.gain);
      return g;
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

/** What of a browser the page's sound touches, for as long as `fn` runs. */
async function asPage<T>(ctx: OfflineAudioContext, clock: ManualClock, fn: () => Promise<T>): Promise<T> {
  const nothing = { addEventListener: () => undefined, removeEventListener: () => undefined }, g = globalThis as unknown as Record<string, unknown>;
  const put: Record<string, unknown> = {
    window: { ...nothing, location: { search: "" }, requestIdleCallback: (go: () => void) => setTimeout(go, 0) },
    document: { ...nothing, visibilityState: "visible", documentElement: { clientWidth: 1728, getAttribute: () => null, setAttribute: () => {}, removeAttribute: () => {} }, createElement: () => ({ canPlayType: () => "probably" }) },
    navigator: {},
    performance: Object.assign(Object.create(performance) as object, { now: () => clock.now() }),
    AudioContext: class {
      constructor() {
        return pageContext(ctx, () => clock.now() / 1000);
      }
    },
    OfflineAudioContext: Offline,
    Audio: class {
      src = "";
      paused = true;
      currentTime = 1;
      playbackRate = 1;
      load(): void {}
      addEventListener(): void {}
      play(): Promise<void> {
        this.paused = false;
        return Promise.resolve();
      }
      pause(): void {
        this.paused = true;
      }
    },
    // A bed's file is read by its own path.
    fetch: (url: string) => Promise.resolve(url.endsWith("index.json") ? { ok: true, json: () => Promise.resolve(JSON.parse(readFileSync(join(PUBLIC_AUDIO, "index.json"), "utf8")) as unknown) } : { ok: true, arrayBuffer: () => Promise.resolve(Uint8Array.from(Buffer.from(join(PUBLIC_AUDIO, "..", url))).buffer) }),
  };
  const was = Object.fromEntries(Object.keys(put).map((k) => [k, Object.getOwnPropertyDescriptor(g, k)]));
  for (const [k, value] of Object.entries(put)) Object.defineProperty(g, k, { value, configurable: true, writable: true });
  try {
    return await fn();
  } finally {
    for (const [k, d] of Object.entries(was)) if (d === undefined) delete g[k];
    else Object.defineProperty(g, k, d);
  }
}

export type Played = { readonly volumes?: Partial<Volumes>; readonly speed?: Settings["speed"] };

/** Plays one script and gives what the page sounded like, `seconds` of it at most. */
export async function played(script: Script, set: Played = {}): Promise<Turn> {
  const seconds = script.seconds ?? 48, clock = new ManualClock(), ctx = new Offline(2, seconds * RATE, RATE) as unknown as OfflineAudioContext;
  return asPage(ctx, clock, async () => {
    const { installAudio } = await import("../../src/audio/install.ts");
    const store = new Store({ game: noir, clock, storage: null, strict: false, randomSeed: () => 1 });
    store.setSettings({ speed: "instant", volumes: { ...store.getSnapshot().settings.volumes, ...set.volumes } });
    const sits = (p: Part) => store.load(firstTurnSession(noir, p.fight, p.how));
    sits(script.parts[0]!);
    clock.advance(400);
    store.timeline.finish();
    store.setSettings({ speed: set.speed ?? "normal" });
    // The symbols are the effects' to tell; every place on the page is one place here.
    const fx = new EncounterFx(store, () => ({ x: 100, y: 100, w: 20, h: 20 }));
    const engine = installAudio(store, { hooks: true });
    engine.unlock();
    const hooks = (globalThis as unknown as { window: { __yardAudio: AudioHooks } }).window.__yardAudio, started: Started[] = [], pressed: { at: number; key: string }[] = [];
    // Everything drawn before anybody listens, as it is a moment after the first press.
    for (let still = 0, had = -1; still < 40; still = engine.state().loaded === had || engine.state().loaded === 0 ? still + 1 : 0) {
      had = engine.state().loaded;
      await new Promise((r) => setTimeout(r, 50));
    }
    const heard = () => {
      for (const e of hooks.drain()) started.push({ at: (clock.now() + e.after) / 1000, sound: e.file ?? e.sound, gain: e.gain, what: e.outcome, from: e.event });
    };
    /** A bed comes over the line and is drawn in time that is not on this clock: it is waited for, as a page's is there before anybody listens. */
    const beds = async () => {
      const waits = () => [engine.state().music, engine.state().ambience, engine.state().rain].some((b) => b.id !== null && !b.playing && b.error === null);
      for (let i = 0; i < 1500 && waits(); i++) await new Promise((r) => setTimeout(r, 10));
    };
    const run = async (ms: number, going: () => boolean = () => true) => {
      for (let t = 0; t < ms && going(); t += 4) {
        clock.advance(4);
        heard();
        if (t % 32 === 0) await tick().then(beds);
      }
    };
    const strikes = (uid: CardUid): boolean => noir.content.cards[faceOf(store, uid)?.card as CardId]?.type === "attack";
    const room = () => (seconds - AFTER) * 1000 - clock.now();
    await run(BEFORE * 1000);
    /** A page is looked at, and then something on it is pressed. */
    const turns = async (go: () => void) => {
      await run(Math.min(LOOKS, room()));
      sound("press");
      go();
      await run(room(), () => store.timeline.busy());
    };
    const pages = async () => {
      for (let seen = 0; seen < 12 && room() > LOOKS; seen++) {
        const { obs: o, screen, hub } = store.getSnapshot();
        const legal = o?.legal ?? [], first = (...kinds: readonly string[]) => legal.find((l) => kinds.includes(l.action.t))?.key;
        if (screen === "reward") {
          const key = first("takeCard", "takeRelic", "skipCard");
          if (key === undefined) return;
          await turns(() => store.press(key));
        } else if (screen === "board" && hub.at !== "map") await turns(() => store.goHub({ at: hub.at === "close" ? "walk" : hub.at === "walk" ? "office" : "map" }));
        else return run(Math.min(LOOKS, room()));
      }
    };
    for (const [i, p] of script.parts.entries()) {
      if (i > 0) sits(p);
      if (i > 0) await run(BEFORE * 1000);
      for (const what of p.act) {
        const o = store.getSnapshot().obs;
        if (o === null || o.screen.view !== "encounter") break;
        const ends = o.legal.filter((l) => l.action.t === "endTurn"), most = [...ends].sort((a, b) => b.key.length - a.key.length)[0], least = [...ends].sort((a, b) => a.key.length - b.key.length)[0];
        const key = (what === "hit" ? (o.legal.find((l) => l.action.t === "play" && strikes(l.action.card)) ?? o.legal.find((l) => l.action.t === "play") ?? least) : what === "spend" ? most : least)?.key;
        if (key === undefined) break;
        // The hand that does it: along the cards, one lifted, carried over a man and let go; or two of them clipped in.
        for (let i = 0; i < 4; i++) {
          sound("over");
          await run(110);
        }
        if (what === "hit" || what === "no") {
          sound("lift");
          await run(120);
          sound("carry");
          await run(140);
          sound("aim");
          await run(160);
        } else if (what === "spend") for (const more of ["lift", "clip", "lift", "clip"] as const) {
          sound(more);
          await run(210);
        }
        if (what === "no") {
          store.refuse("You cannot play this now.");
          await run(1200);
          continue;
        }
        if (what !== "hit") sound("press");
        pressed.push({ at: clock.now() / 1000, key });
        const refused = store.press(key);
        if (refused !== null) throw new Error(`${script.name}: ${key}: ${refused}`);
        const enc = store.getSnapshot().encounter;
        if (enc !== null) fx.setScene(enc, () => null, { x: 470, y: 400 }, { w: 152, h: 212 });
        await run(room(), () => store.timeline.busy());
        await run(420);
      }
      if (p.pages === true) await pages();
    }
    await run(AFTER * 1000);
    const end = Math.min(seconds * RATE, Math.round((clock.now() / 1000) * RATE)), buf = await ctx.startRendering();
    for (const e of engine.errors()) console.error(`${script.name}: ${e}`);
    return { name: script.name, channels: [0, 1].map((c) => buf.getChannelData(c).slice(0, end)), started: started.sort((a, b) => a.at - b.at), pressed };
  });
}
