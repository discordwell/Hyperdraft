// The audio engine (SPEC §8.7, §8.8, §9.7): one AudioContext started on the first press; five buses (master, then music,
// ambience, effects and interface, each with the player's volume), held down at the end so that nothing leaves the page
// over its ceiling; every sound drawn in the page (takes.ts) and placed on the audio clock; and under them the tune, the
// air of the place and its rain, each faded into the next. How loud what is, is mix.ts's; the rules it plays by (voices,
// the tune giving way) are mixer.ts's. It never feeds anything back into the game.

import type { Settings, Volumes } from "../shared/session/save.ts";
import { hasWhole, leanFirst } from "../../../shell/src/art/lean.ts";
import { untilTold } from "../shared/app/opening-first.ts";
import { spare } from "../shared/app/spare.ts";
import { ahead } from "../shared/assets/ahead.ts";
import { AGAIN_MS, again, bytes } from "../shared/assets/retry.ts";
import type { Delivered } from "../shared/timeline/cue.ts";
import type { AirId } from "./airs.ts";
import type { BedId, Beds } from "./beds.ts";
import type { Heard, Sound, SoundCtx, SoundId } from "./cues.ts";
import { ON_ITS_HEELS, busOf, markSounds, soundsFor } from "./cues.ts";
import type { AudioFile, AudioIndex, BedFormat } from "./files.ts";
import { BED_TYPES, audioIndex, bedUrl } from "./files.ts";
import { LEANS, leanUrl } from "./lean.ts";
import { AUDIO_MANIFEST } from "./manifest.gen.ts";
import { MIX } from "./mix.ts";
import type { Dip, Voice } from "./mixer.ts";
import { dbToGain, drunkCents, mergeDip, VoicePolicy } from "./mixer.ts";
import { Takes } from "./takes.ts";
import { inTune } from "./tunes.ts";

type Bus = keyof Volumes;

/** What became of one sound a cue asked for. */
export type Outcome =
  | "played"
  /** The same sound started within 40 ms. */
  | "deduped"
  /** Every voice it could take held a higher-ranked sound. */
  | "voices"
  /** It could not be drawn, or drew silence. */
  | "missing"
  /** It was drawn too late for its moment. */
  | "late"
  /** Before the first press: no audio context yet. */
  | "locked"
  /** A skipped replay or Instant: no sound (SPEC §8.1). */
  | "snap";

export type SoundLog = { readonly replay: number; readonly seq: number; readonly event: string; readonly sound: SoundId; readonly outcome: Outcome; /** Which take of it, `<sound>.<take>`. */ readonly file: string | null; /** dB over the level it was drawn at. */ readonly gain: number; /** How long after its cue it is heard, ms. */ readonly after: number };

/** What the output meter read since its last reading. */
export type Meter = { readonly peak: number; readonly duck: number };

export type BedState = { readonly id: BedId | AirId | null; readonly playing: boolean; readonly error: string | null; readonly detune: number };

export type EngineState = {
  readonly context: AudioContextState | "none";
  readonly buses: Readonly<Record<Bus, number>>;
  readonly music: BedState;
  readonly ambience: BedState;
  readonly rain: BedState;
  readonly voices: number;
  /** Takes drawn so far, and all there are to draw. */
  readonly loaded: number;
  readonly all: number;
};

/** Every sound plays this long after the frame that delivered its cue, minus how late that frame was, so frame jitter never moves it. */
const LEAD = 0.025;
/** Where the tune's own filter stands while nothing is the matter with him, and while something is, Hz. */
const CLEAR = 20_000;
const DULL = 520;
/** Airs held past their place, so that a walk home and back draws nothing again. */
const AIRS_KEPT = 3;
/** What is heard all the time, and drawn first: the hand, the page and the case, what is swung and what a fist does. */
const OFTEN = (id: SoundId): boolean => /^(?:card|ui|sym|case|swing|step)\.|^blow\.(?:fist|club)|^guard\.blunt|^hurt/.test(id);
const isAir = (id: BedId | AirId): id is AirId => id.startsWith("air.");
/** SPEC §8.7: a skip ramps playing sounds out over 20 ms. */
const FADE = 0.02;
/** A take drawn within this much of its moment still plays, s; one of a page or a thing in it, which is there to be looked at, within longer. */
const LATE = 0.08, LATE_PAGE = 0.4;
const ofPage = (id: SoundId): boolean => /^(?:page|paint|map|door|book|shop|phone|relic|act|run)\.|^case\.(?:open|closed)/.test(id);
const LOG_MAX = 20_000;

type Loaded = { readonly ok: true; readonly buf: AudioBuffer } | { readonly ok: false; readonly error: string };

type Playing = { readonly voice: Voice; readonly src: AudioBufferSourceNode; readonly gain: GainNode };

/** A sound somebody asks for: `inMs` from now on the player's own clock, `into` it already (a swing with no time to be swung from its start). */
export type Ask = Omit<Heard, "sound"> & { readonly id: SoundId; readonly into?: number; readonly stopMusic?: true };

/** What leaves the page never goes over the ceiling: straight until near it, and round from there. */
function ceilingCurve(): Float32Array<ArrayBuffer> {
  const top = dbToGain(MIX.ceiling), knee = top * 0.72, n = 4097, out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const x = (i / (n - 1)) * 2 - 1, a = Math.abs(x);
    out[i] = Math.sign(x) * (a <= knee ? a : knee + (top - knee) * Math.tanh((a - knee) / (top - knee)));
  }
  return out;
}

/** The press that starts the sound is most often the one that leaves the page: its tune is not asked for before this long after it, ms. */
const STAYS_MS = 400;
/** A media element's `readyState` from which on it plays. */
const PLAYS = 3;

/** One bed bus: the bed playing, the ones parked for later, and their crossfades. */
class BedLayer {
  private readonly engine: AudioEngine;
  readonly out: AudioNode;
  /** How long one goes over into the next, s. */
  private readonly fade: number;
  private current: { readonly id: BedId | AirId; readonly gain: GainNode; el: HTMLAudioElement | null; /** The whole of a tune that plays in its lean copy, on its way for the next time. */ whole: HTMLAudioElement | null; src: AudioBufferSourceNode | null; error: string | null } | null = null;
  private readonly parked = new Map<BedId | AirId, { readonly gain: GainNode; readonly el: HTMLAudioElement; readonly whole: HTMLAudioElement | null }>();
  private cents = 0;
  private stopped = false;

  constructor(engine: AudioEngine, out: AudioNode, fadeMs: number) {
    this.engine = engine;
    this.out = out;
    this.fade = fadeMs / 1000;
  }

  state(): BedState {
    const c = this.current;
    if (c === null) return { id: null, playing: false, error: null, detune: this.cents };
    const playing = !this.stopped && (c.el !== null ? !c.el.paused && c.el.currentTime > 0 : c.src !== null);
    return { id: c.id, playing, error: c.error, detune: this.cents };
  }

  set(id: BedId | AirId | null): void {
    if (this.current?.id === id && !this.stopped) return;
    this.stopped = false;
    const ctx = this.engine.context();
    if (ctx === null) return;
    const { fade } = this;
    const now = ctx.currentTime;
    const old = this.current;
    if (old !== null) {
      old.gain.gain.cancelScheduledValues(now);
      old.gain.gain.setValueAtTime(old.gain.gain.value, now);
      old.gain.gain.linearRampToValueAtTime(0, now + fade);
      if (old.src !== null) {
        old.src.stop(now + fade + 0.05);
        const g = old.gain;
        setTimeout(() => g.disconnect(), (fade + 0.2) * 1000);
      }
      const el = old.el;
      if (el !== null) {
        this.parked.set(old.id, { gain: old.gain, el, whole: old.whole });
        setTimeout(() => {
          if (this.current?.el !== el) el.pause();
        }, (fade + 0.1) * 1000);
      }
    }
    this.current = null;
    if (id === null) return;
    const file = isAir(id) ? null : this.engine.fileFor(id);
    if (file === null && !isAir(id)) {
      this.current = { id, gain: ctx.createGain(), el: null, whole: null, src: null, error: "no file" };
      this.engine.noteBedError(id, "no file");
      return;
    }
    const parked = this.parked.get(id);
    const gain = parked?.gain ?? ctx.createGain();
    if (parked === undefined) {
      gain.gain.value = 0;
      gain.connect(this.out);
    }
    const cur = { id, gain, el: null as HTMLAudioElement | null, whole: parked?.whole ?? null, src: null as AudioBufferSourceNode | null, error: null as string | null };
    this.current = cur;
    const fadeIn = (at: number) => {
      gain.gain.cancelScheduledValues(at);
      gain.gain.setValueAtTime(gain.gain.value, at);
      gain.gain.linearRampToValueAtTime(1, at + fade);
    };
    const loop = (buf: AudioBuffer, end: number) => {
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      src.loopEnd = end;
      src.detune.value = this.cents;
      src.connect(gain);
      src.start();
      cur.src = src;
      fadeIn(ctx.currentTime);
    };
    if (file === null) {
      // The air of a place is drawn here, and is there as soon as it is.
      void this.engine.air(id as AirId).then((buf) => {
        if (this.current !== cur || this.stopped) return;
        if (buf === null) cur.error = "not drawn";
        else loop(buf, buf.duration);
      });
      return;
    }
    // A bed is a third of a megabyte or more: it lets the scene it plays under come first, and one already passed by is
    // never fetched.
    if (file.meta.play === "element") {
      const start = (el: HTMLAudioElement) => {
        cur.el = el;
        el.playbackRate = 2 ** (this.cents / 1200);
        if (el.error !== null) el.load();
        el.play().then(
          () => fadeIn(ctx.currentTime),
          (e: unknown) => {
            // A file that did not come is asked for again below.
            if (el.error !== null) return;
            cur.error = String(e);
            this.engine.noteBedError(id, cur.error);
          },
        );
      };
      const made = (url: string): HTMLAudioElement => {
        const el = this.engine.mediaElement(url);
        el.loop = true;
        el.preload = "auto";
        el.preservesPitch = false;
        let times = 0;
        el.addEventListener("error", () => {
          const ms = AGAIN_MS[times++];
          if (ms !== undefined) {
            setTimeout(() => {
              if (this.current === cur && cur.el === el && !this.stopped) start(el);
            }, ms);
            return;
          }
          cur.error = `media error ${el.error?.code ?? "?"}`;
          this.engine.noteBedError(id, cur.error);
        });
        ctx.createMediaElementSource(el).connect(gain);
        return el;
      };
      const wanted = () => this.current === cur && !this.stopped;
      if (parked !== undefined) {
        if (cur.whole === null || cur.whole.readyState < PLAYS) return start(parked.el);
        hasWhole(file.url);
        start(cur.whole);
        cur.whole = null;
        return;
      }
      const lean = this.engine.leanOf(id as BedId, file.url);
      if (lean !== null) void new Promise((go) => setTimeout(go, STAYS_MS)).then(untilTold).then(() => { if (wanted()) start(made(lean)); });
      void ahead.settled().then(() => {
        if (!wanted()) return;
        if (lean === null) start(made(file.url));
        else cur.whole = made(file.url);
      });
    } else {
      void ahead.settled().then(() => (this.current === cur && !this.stopped ? this.engine.load(file.url) : null)).then((l) => {
        if (l === null || this.current !== cur) return;
        if (!l.ok) {
          cur.error = l.error;
          this.engine.noteBedError(id, l.error);
          return;
        }
        // The loop ends at the length music.ts encoded, not at the codec's padded frame.
        loop(l.buf, Math.min(file.meta.seconds, l.buf.duration));
      });
    }
  }

  /** A loss: the music fades out at `at` and stays out until the bed changes (SPEC §8.5). */
  stop(at: number): void {
    const c = this.current;
    if (c === null) return;
    this.stopped = true;
    c.gain.gain.cancelScheduledValues(at);
    c.gain.gain.setTargetAtTime(0, at, 0.1);
  }

  detune(cents: number): void {
    if (cents === this.cents) return;
    this.cents = cents;
    const c = this.current;
    if (c?.el != null) c.el.playbackRate = 2 ** (cents / 1200);
    if (c?.src != null) c.src.detune.value = cents;
  }
}

/** How long all sound takes to go as it is switched off, and to come back, in s. */
const SWITCHED = { off: 0.012, on: 0.5 } as const;

/** Whether a context made before any press may wait for one with nothing said of it: the browser that tells beforehand what it lets sound (Firefox) is the one that warns of it. */
const mayWait = (): boolean => (navigator as { getAutoplayPolicy?: (kind: "audiocontext") => string }).getAutoplayPolicy?.("audiocontext") !== "disallowed";

export class AudioEngine {
  /** What sound comes out of, from the first press on: null is how everything here knows that nobody has pressed yet. */
  private ctx: AudioContext | null = null;
  /** The same before the press that wakes it (`wait`). */
  private made: AudioContext | null = null;
  private buses: Partial<Record<Bus, GainNode>> = {};
  private dips: { readonly music: GainNode; readonly air: GainNode; readonly dull: BiquadFilterNode } | null = null;
  private analyser: AnalyserNode | null = null;
  private music: BedLayer | null = null;
  private ambience: BedLayer | null = null;
  private rain: BedLayer | null = null;
  private index: AudioIndex | null = null;
  private format: BedFormat = "webm";
  /** Media elements loaded inside the first press, so a browser that wants a gesture per element (iOS Safari) lets the beds play later. */
  private readonly elements: HTMLAudioElement[] = [];
  private readonly buffers = new Map<string, Promise<Loaded>>();
  private readonly airs = new Map<AirId, Promise<AudioBuffer | null>>();
  private readonly takes: Takes;
  private readonly policy = new VoicePolicy();
  private readonly playing = new Map<number, Playing>();
  private dip: Dip | null = null;
  /** Whether the sounds are being drawn, or are there. */
  private drawing = false;
  private settings: Settings;
  private beds: Beds = { music: null, ambience: null, rain: false };
  private drunk = 0;
  private lastSnapReplay = -1;
  /** The moment of the replay being told, and how many events of each kind it has had. */
  private moment = { at: Number.NaN, seen: new Map<string, number>() };
  /** The last event of each kind that is heard in a row, and how many came on each other's heels before it. */
  private readonly rows = new Map<string, { readonly replay: number; readonly at: number; readonly row: number }>();
  private readonly entries: SoundLog[] = [];
  private readonly faults: string[] = [];
  private meterPeak = 0;
  private meterDuck = 1;
  private meterTimer: ReturnType<typeof setInterval> | null = null;

  constructor(settings: Settings) {
    this.settings = settings;
    this.takes = new Takes((channels, length, rate) => new OfflineAudioContext(channels, length, rate), spare);
  }

  context(): AudioContext | null {
    return this.ctx;
  }

  /**
   * The page was hidden (a tab switched, the phone locked, the app left) or shown again: its sound stops with it and
   * comes back with it, as the shell's player does (audio/player.ts `shown`). A phone's browser plays a hidden page's
   * sound on otherwise. iOS may leave the context interrupted on return; the next press resumes it (`unlock`).
   */
  shown(on: boolean): void {
    const ctx = this.ctx;
    if (ctx === null) return;
    if (on) void ctx.resume();
    else void ctx.suspend?.();
  }

  /**
   * Makes the context before any press, asleep, with everything that hangs on it. The browser asks the machine for its
   * sound as the first one is made, and the page stands still until the answer comes. Regression (2026-12-24, measured on a
   * person's own kind of machine): made in the first press, it held the first card he lifted for 117 to 233 ms. The press
   * only wakes it, and nothing is started on it before that.
   *
   * The first press may have been made already, on the title that stands before the script. Regression (a first visit on a
   * line of 90 KB a second, 2026-12-24): nothing here had heard that press, and the first eleven seconds after it were silent.
   */
  async wait(): Promise<void> {
    if (typeof AudioContext === "undefined") return;
    if (mayWait()) {
      await spare();
      if (this.ctx !== null || this.made !== null) return;
      try {
        this.made = this.build();
        // Where the browser lets a page sound before any press, it would run from here on.
        void this.made.suspend();
      } catch {
        // The press makes it, and says what is wrong.
      }
    }
    if (navigator.userActivation?.hasBeenActive === true) this.unlock();
  }

  /** The context, and all that every sound goes through on its way out. */
  private build(): AudioContext {
    const ctx = new AudioContext({ latencyHint: "interactive" });
    const hold = ctx.createDynamicsCompressor();
    hold.threshold.value = MIX.hold;
    hold.knee.value = 3;
    hold.ratio.value = 12;
    hold.attack.value = 0.002;
    hold.release.value = 0.14;
    const ceiling = ctx.createWaveShaper();
    ceiling.curve = ceilingCurve();
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 2048;
    hold.connect(ceiling).connect(analyser).connect(ctx.destination);
    this.analyser = analyser;
    const master = ctx.createGain();
    master.connect(hold);
    this.buses.master = master;
    for (const b of ["music", "ambience", "effects", "ui"] as const) {
      const g = ctx.createGain();
      g.connect(master);
      this.buses[b] = g;
    }
    const dull = ctx.createBiquadFilter();
    dull.type = "lowpass";
    dull.Q.value = 0.5;
    dull.frequency.value = CLEAR;
    const music = ctx.createGain(), air = ctx.createGain();
    dull.connect(music).connect(this.buses.music!);
    air.connect(this.buses.ambience!);
    this.dips = { music, air, dull };
    this.music = new BedLayer(this, dull, MIX.crossfade.music);
    this.ambience = new BedLayer(this, air, MIX.crossfade.air);
    this.rain = new BedLayer(this, air, MIX.crossfade.air);
    this.applyVolumes(this.settings, 0);
    return ctx;
  }

  /** Wakes the context on the first press, or makes it there (SPEC §7.9). Safe to call on every press. */
  unlock(): void {
    if (this.ctx !== null) {
      // Until a press has counted as a gesture (iOS Safari takes a touch's end, not its start), each press tries again.
      if (this.ctx.state !== "running") {
        void this.ctx.resume();
        for (const el of this.elements) el.load();
      }
      return;
    }
    if (typeof AudioContext === "undefined") return;
    const ctx = this.made ?? this.build();
    this.ctx = ctx;
    this.applySession();
    // One element per streamed bed and per lean copy of one, unlocked now, inside the press.
    for (let i = 0; i < AUDIO_MANIFEST.filter((f) => f.play === "element").length + LEANS; i++) {
      const el = new Audio();
      el.load();
      this.elements.push(el);
    }
    const probe = document.createElement("audio");
    this.format = probe.canPlayType(BED_TYPES.webm) !== "" ? "webm" : "m4a";
    void ctx.resume();
    this.draw();
    void audioIndex().then((j) => {
      this.index = j;
      this.setBeds(this.beds, true);
    });
  }

  /**
   * Draws the sounds, and the air of the place he is in, as the page has moments to spare: with the first press, or before
   * it on a page whose first press lifts a card. To draw takes no press, only to be heard does.
   */
  draw(): void {
    if (this.drawing) return;
    this.drawing = true;
    void this.takes
      .open(async () => (await again(() => import("./patches.ts"))).PATCHES)
      .then(() => this.takes.all(OFTEN))
      .catch((e: unknown) => this.noteError(`sounds: ${String(e)}`));
    const { ambience } = this.beds;
    if (this.ctx === null && ambience !== null && isAir(ambience)) void this.air(ambience);
  }

  // -------------------------------------------------------------------------
  // Settings

  setSettings(s: Settings): void {
    const was = this.settings;
    this.settings = s;
    if (s.volumes !== was.volumes || s.sound !== was.sound) this.applyVolumes(s, 0.015, s.sound !== was.sound);
    if (s.playWhenMuted !== was.playWhenMuted) this.applySession();
  }

  /** `switched`: all sound goes off or comes on again: off at once and to nothing, whatever still rings, and on from nothing, for the beds have gone on unheard. */
  private applyVolumes({ volumes: v, sound }: Pick<Settings, "volumes" | "sound">, tc: number, switched = false): void {
    const { ctx } = this, g = MIX.gain;
    for (const b of ["master", "music", "ambience", "effects", "ui"] as const) {
      const node = this.buses[b];
      if (node === undefined) continue;
      const target = b === "master" && !sound ? 0 : dbToGain(g[b]) * v[b];
      // While it sleeps nothing is heard to jump.
      if (tc === 0 || ctx === null) node.gain.value = target;
      else if (switched && b === "master") {
        node.gain.cancelScheduledValues(ctx.currentTime);
        node.gain.setValueAtTime(node.gain.value, ctx.currentTime);
        node.gain.linearRampToValueAtTime(target, ctx.currentTime + (sound ? SWITCHED.on : SWITCHED.off));
      } else node.gain.setTargetAtTime(target, ctx.currentTime, tc);
    }
  }

  /** iOS: the mute switch silences web audio unless the session type is "playback" (SPEC §7.11). */
  private applySession(): void {
    const nav = navigator as Navigator & { audioSession?: { type: string } };
    if (nav.audioSession === undefined) return;
    try {
      nav.audioSession.type = this.settings.playWhenMuted ? "playback" : "auto";
    } catch {
      // Experimental API (audio.md): a browser that refuses keeps its default.
    }
  }

  // -------------------------------------------------------------------------
  // Beds

  /** The beds the presented screen wants (beds.ts). Before the first press they wait. */
  setBeds(b: Beds, force = false): void {
    if (!force && b.music === this.beds.music && b.ambience === this.beds.ambience && b.rain === this.beds.rain) return;
    this.beds = b;
    if (this.ctx === null || this.index === null) return;
    this.music?.set(b.music);
    this.ambience?.set(b.ambience);
    this.rain?.set(b.rain ? "rain" : null);
  }

  /** The air of a place, drawn once and kept while it is one of the last few heard. */
  air(id: AirId): Promise<AudioBuffer | null> {
    let p = this.airs.get(id);
    this.airs.delete(id);
    p ??= again(() => import("./airs.ts")).then((m) => m.drawAir((channels, length, rate) => new OfflineAudioContext(channels, length, rate), id, spare)).catch((e: unknown) => {
      this.noteError(`${id}: ${String(e)}`);
      return null;
    });
    this.airs.set(id, p);
    for (const old of [...this.airs.keys()].slice(0, -AIRS_KEPT)) this.airs.delete(old);
    return p;
  }

  /** The presented Drunk: 3 detunes the music 15 cents, 4 detunes it 30 (SPEC §8.8). */
  setDrunk(drunk: number): void {
    if (drunk === this.drunk) return;
    this.drunk = drunk;
    this.music?.detune(drunkCents(drunk));
  }

  /** A media element for a streamed bed: one unlocked on the first press if any is left. */
  mediaElement(url: string): HTMLAudioElement {
    const el = this.elements.pop() ?? new Audio();
    el.src = url;
    return el;
  }

  fileFor(id: BedId): { readonly url: string; readonly meta: AudioFile } | null {
    const meta = AUDIO_MANIFEST.find((f) => f.id === id);
    const formats = this.index?.beds[id] ?? [];
    if (meta === undefined || formats.length === 0) return null;
    const format = formats.includes(this.format) ? this.format : formats[0]!;
    return { url: bedUrl(meta.file, format), meta };
  }

  /** The copy of a tune to hear first where the line is slow and this browser has not had the whole one; else null. */
  leanOf(id: BedId, whole: string): string | null {
    const url = leanUrl(id, this.format);
    return url !== null && leanFirst(whole) ? url : null;
  }

  noteBedError(id: BedId | AirId, error: string): void {
    this.noteError(`${id}: ${error}`);
  }

  noteError(error: string): void {
    if (this.faults.length < 100) this.faults.push(error);
  }

  // -------------------------------------------------------------------------
  // Effects

  /** Fetches and decodes a bed's file once. */
  load(url: string): Promise<Loaded> {
    const ctx = this.ctx;
    if (ctx === null) return Promise.resolve({ ok: false, error: "no context" });
    let p = this.buffers.get(url);
    if (p === undefined) {
      p = bytes(url)
        .then((b) => ctx.decodeAudioData(b))
        .then((buf): Loaded => ({ ok: true, buf }))
        .catch((e: unknown): Loaded => ({ ok: false, error: String(e) }));
      this.buffers.set(url, p);
    }
    return p;
  }

  /**
   * A timeline cue (SPEC §8.5): each sound its event makes, placed on the audio clock. `lateMs` is how far the replay had
   * already run past the cue when the frame delivered it; `factor` its speed; the drunk level is read from the presented
   * View. `ahead`: what the cue lets be heard before the cues to come, a blow's swing (swings.ts).
   */
  onCue(d: Delivered, c: Omit<SoundCtx, "nth" | "row" | "flash" | "within" | "actor" | "blow">, lateMs: number, factor: number, swings: readonly Ask[] = []): void {
    if (d.view.encounter !== null) this.setDrunk(d.view.encounter.drunk);
    if (d.snap && d.replay !== this.lastSnapReplay) {
      this.lastSnapReplay = d.replay;
      this.skip();
    }
    const told = (event: string, asks: readonly Ask[]) => {
      for (const a of asks) this.play(a, { replay: d.replay, seq: d.seq, event }, d.snap, lateMs);
    };
    told("swing", swings);
    if (d.cue.t === "mark") {
      const id = markSounds[d.cue.mark.mark];
      if (id !== "silent") told(`mark:${d.cue.mark.mark}`, [{ id }]);
      return;
    }
    if (d.cue.t !== "event") return;
    const { event, within, actor, blow } = d.cue;
    if (d.at !== this.moment.at) this.moment = { at: d.at, seen: new Map() };
    const kind = event.e === "cardMoved" ? `${event.from}>${event.to}` : event.e, nth = this.moment.seen.get(kind) ?? 0;
    this.moment.seen.set(kind, nth + 1);
    // What is given and what is taken are two rows.
    const given = "delta" in event && event.delta < 0 ? `${kind}-` : kind, last = this.rows.get(given), row = last?.replay === d.replay && d.at - last.at <= ON_ITS_HEELS ? last.row + 1 : 0;
    this.rows.set(given, { replay: d.replay, at: d.at, row });
    told(event.e, soundsFor(event, { ...c, within, actor, nth, row, ...(blow === undefined ? {} : { blow }), ...(d.flash === undefined ? {} : { flash: d.flash }) }).map(({ delay, ...a }) => ({ ...a, inMs: (delay ?? 0) * factor })));
  }

  /** A sound of the page or of a picture, not of an event: `what` names it in the log. */
  hear(a: Ask, what: string): void {
    this.play(a, { replay: -1, seq: -1, event: what }, false, 0);
  }

  private play(a: Ask, from: Pick<SoundLog, "replay" | "seq" | "event">, snap: boolean, lateMs: number): void {
    const after = Math.round(a.inMs ?? 0), log = (outcome: Outcome, file: string | null = null) => this.record({ ...from, sound: a.id, outcome, file, gain: Math.round((a.db ?? 0) * 10) / 10, after });
    const ctx = this.ctx;
    if (snap) return log("snap");
    if (ctx === null || !this.takes.isOpen()) return log("locked");
    const at = ctx.currentTime + LEAD - Math.min(LEAD, Math.max(0, lateMs) / 1000) + (a.inMs ?? 0) / 1000;
    const { take, now, later } = this.takes.next(a.id), file = `${a.id}.${take}`;
    if (now !== undefined) return log(now === null ? "missing" : this.start(a, now, at), file);
    void later.then((b) => log(b === null ? "missing" : ctx.currentTime > at + (ofPage(a.id) ? LATE_PAGE : LATE) ? "late" : this.start(a, b, Math.max(at, ctx.currentTime)), file));
  }

  private start(a: Ask, buf: AudioBuffer, asked: number): Outcome {
    const ctx = this.ctx!, at = this.policy.turn(a.id, asked);
    const cents = (a.detune ?? 0) + (a.note === undefined ? 0 : inTune(this.tune(), a.note)), into = (a.into ?? 0) / 1000;
    const dur = Math.max(0.01, (buf.duration - into) / 2 ** (cents / 1200));
    const admit = this.policy.admit(a.id, at, dur);
    if (admit.kind !== "play") return admit.kind;
    for (const v of admit.steal) this.fadeOut(v.key, at);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.playbackRate.value = 2 ** (cents / 1200);
    const gain = ctx.createGain();
    gain.gain.value = dbToGain(a.db ?? 0);
    src.connect(gain).connect(this.buses[busOf(a.id)]!);
    const key = admit.voice.key;
    this.playing.set(key, { voice: admit.voice, src, gain });
    src.onended = () => {
      this.playing.delete(key);
      this.policy.release(key, ctx.currentTime);
    };
    src.start(at, into);
    if (a.duck !== undefined) this.giveWay(a.duck, at);
    if (a.stopMusic === true) this.music?.stop(at);
    return "played";
  }

  /** The tune that is on, for what is played in its key. */
  private tune(): BedId | null {
    const id = this.music?.state().id ?? null;
    return id === null || isAir(id) ? null : id;
  }

  /** Ramps one voice out over 20 ms from `at`; one that has not started yet never starts. */
  private fadeOut(key: number, at: number): void {
    const p = this.playing.get(key);
    const ctx = this.ctx;
    if (p === undefined || ctx === null) return;
    this.playing.delete(key);
    const from = Math.max(at, ctx.currentTime);
    if (p.voice.start >= from) {
      p.src.stop(p.voice.start);
      return;
    }
    p.gain.gain.setTargetAtTime(0, from, FADE / 3);
    p.src.stop(from + FADE);
  }

  /** SPEC §8.7: a skip ramps playing sounds out over 20 ms and drops queued ones. */
  skip(): void {
    const ctx = this.ctx;
    if (ctx === null) return;
    for (const key of [...this.playing.keys()]) this.fadeOut(key, ctx.currentTime);
    this.policy.clear();
  }

  /** The tune sinks under a sound, and the air under it half as far; it comes back once the sound has had its say. */
  private giveWay(duck: NonNullable<Sound["duck"]>, at: number): void {
    const ctx = this.ctx, dips = this.dips;
    if (ctx === null || dips === null) return;
    this.dip = mergeDip(this.dip, { db: duck.db, at, until: at + (duck.holdMs ?? 60) / 1000, up: (duck.upMs ?? MIX.duck.upMs) / 1000 });
    const now = ctx.currentTime, { db, until, up } = this.dip;
    // A moment after where it stands is written down: two things at one moment have no order everywhere.
    const from = Math.max(now + 0.001, this.dip.at);
    for (const [g, to] of [[dips.music.gain, db], [dips.air.gain, db / 2]] as const) {
      g.cancelScheduledValues(now);
      g.setValueAtTime(g.value, now);
      g.setTargetAtTime(dbToGain(to), from, MIX.duck.downMs / 3000);
      g.setTargetAtTime(1, until, up / 3);
    }
    if (duck.dull !== true) return;
    const f = dips.dull.frequency;
    f.cancelScheduledValues(now);
    f.setValueAtTime(f.value, now);
    f.setTargetAtTime(DULL, from, 0.02);
    f.setTargetAtTime(CLEAR, until + 0.15, up / 2);
  }

  // -------------------------------------------------------------------------
  // What tests read (SPEC §14): the log of every sound a cue asked for, the state, a level meter.

  private record(e: SoundLog): void {
    this.entries.push(e);
    if (this.entries.length > LOG_MAX) this.entries.splice(0, this.entries.length - LOG_MAX);
  }

  /** Returns the log since the last drain and empties it. */
  drain(): SoundLog[] {
    return this.entries.splice(0, this.entries.length);
  }

  /** Beds that failed to load or play, and any fault in handling a cue. */
  errors(): readonly string[] {
    return [...this.faults, ...this.takes.faults];
  }

  state(): EngineState {
    const bus = (b: Bus) => this.buses[b]?.gain.value ?? 0;
    return {
      context: this.ctx?.state ?? "none",
      buses: { master: bus("master"), music: bus("music"), ambience: bus("ambience"), effects: bus("effects"), ui: bus("ui") },
      music: this.music?.state() ?? { id: null, playing: false, error: null, detune: 0 },
      ambience: this.ambience?.state() ?? { id: null, playing: false, error: null, detune: 0 },
      rain: this.rain?.state() ?? { id: null, playing: false, error: null, detune: 0 },
      voices: this.ctx === null ? 0 : this.policy.sounding(this.ctx.currentTime).length,
      loaded: this.takes.count().ready,
      all: this.takes.count().all,
    };
  }

  /**
   * Listening by measurement: the output's peak in dBFS, and the music's
   * deepest duck in dB, since the last call. The first call starts sampling.
   */
  meter(): Meter {
    const a = this.analyser;
    const duck = this.dips?.music ?? null;
    if (a === null || duck === null) return { peak: Number.NEGATIVE_INFINITY, duck: 0 };
    if (this.meterTimer === null) {
      const data = new Float32Array(a.fftSize);
      this.meterTimer = setInterval(() => {
        a.getFloatTimeDomainData(data);
        for (const s of data) this.meterPeak = Math.max(this.meterPeak, Math.abs(s));
        this.meterDuck = Math.min(this.meterDuck, duck.gain.value);
      }, 20);
    }
    const p = this.meterPeak;
    const d = this.meterDuck;
    this.meterPeak = 0;
    this.meterDuck = 1;
    return { peak: p > 0 ? 20 * Math.log10(p) : Number.NEGATIVE_INFINITY, duck: d > 0 ? 20 * Math.log10(d) : Number.NEGATIVE_INFINITY };
  }
}
