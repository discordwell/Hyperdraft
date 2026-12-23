// The audio engine (SPEC §8.7, §8.8, §9.7): one AudioContext started on the
// first press; five buses (master, then music, ambience, effects and
// interface, each with the player's volume) into a limiter at -1 dBTP; event
// sounds placed on the audio clock; music and ambience beds crossfaded by
// screen. The rules it plays by (voices, the 40 ms rule, ducking) live in
// mixer.ts. It never feeds anything back into the game.

import type { Content } from "@yard/core";
import type { Settings, Volumes } from "../shared/session/save.ts";
import type { Errand } from "../shared/assets/ahead.ts";
import { ahead } from "../shared/assets/ahead.ts";
import type { Delivered } from "../shared/timeline/cue.ts";
import { skin } from "../shared/theme/skin.ts";
import type { BedId, Beds } from "./beds.ts";
import type { Sound, SoundId } from "./cues.ts";
import { busOf, markSounds, soundsFor } from "./cues.ts";
import type { AudioFile, AudioIndex, BedFormat, SfxFormat } from "./files.ts";
import { BED_TYPES, audioIndex, bedUrl, sfxUrl } from "./files.ts";
import { AUDIO_MANIFEST } from "./manifest.gen.ts";
import type { Duck, Voice } from "./mixer.ts";
import { dbToGain, drunkCents, mergeDuck, VoicePolicy } from "./mixer.ts";

type Bus = keyof Volumes;

/** What became of one sound a cue asked for. */
export type Outcome =
  | "played"
  /** The same sound started within 40 ms. */
  | "deduped"
  /** Every voice it could take held a higher-ranked sound. */
  | "voices"
  /** No rendered file, or the file failed to load or decode. */
  | "missing"
  /** The file decoded to silence. */
  | "silent"
  /** Its buffer decoded too late to play in time. */
  | "late"
  /** Before the first press: no audio context yet. */
  | "locked"
  /** A skipped replay or Instant: no sound (SPEC §8.1). */
  | "snap";

export type SoundLog = { readonly replay: number; readonly seq: number; readonly event: string; readonly sound: SoundId; readonly outcome: Outcome; readonly file: string | null };

/** What the output meter read since its last reading. */
export type Meter = { readonly peak: number; readonly duck: number };

export type BedState = { readonly id: BedId | null; readonly playing: boolean; readonly error: string | null; readonly detune: number };

export type EngineState = {
  readonly context: AudioContextState | "none";
  readonly buses: Readonly<Record<Bus, number>>;
  readonly music: BedState;
  readonly ambience: BedState;
  readonly voices: number;
  readonly loaded: number;
};

/** Every sound plays this long after the frame that delivered its cue, minus how late that frame was, so frame jitter never moves it. */
const LEAD = 0.025;
/** SPEC §8.7: a skip ramps playing sounds out over 20 ms. */
const FADE = 0.02;
/** A decoded file under this peak counts as silent. */
export const SILENT_DB = -50;
const LOG_MAX = 20_000;

type Loaded = { readonly ok: true; readonly buf: AudioBuffer; readonly peakDb: number } | { readonly ok: false; readonly error: string };

type Playing = { readonly voice: Voice; readonly src: AudioBufferSourceNode; readonly gain: GainNode };

function peakDb(buf: AudioBuffer): number {
  let peak = 0;
  for (let c = 0; c < buf.numberOfChannels; c++) for (const s of buf.getChannelData(c)) peak = Math.max(peak, Math.abs(s));
  return peak > 0 ? 20 * Math.log10(peak) : Number.NEGATIVE_INFINITY;
}

/** One bed bus: the bed playing, the ones parked for later, and their crossfades. */
class BedLayer {
  private readonly engine: AudioEngine;
  readonly out: GainNode;
  private current: { readonly id: BedId; readonly gain: GainNode; el: HTMLAudioElement | null; src: AudioBufferSourceNode | null; error: string | null } | null = null;
  private readonly parked = new Map<BedId, { readonly gain: GainNode; readonly el: HTMLAudioElement }>();
  private cents = 0;
  private stopped = false;

  constructor(engine: AudioEngine, out: GainNode) {
    this.engine = engine;
    this.out = out;
  }

  state(): BedState {
    const c = this.current;
    if (c === null) return { id: null, playing: false, error: null, detune: this.cents };
    const playing = !this.stopped && (c.el !== null ? !c.el.paused && c.el.currentTime > 0 : c.src !== null);
    return { id: c.id, playing, error: c.error, detune: this.cents };
  }

  set(id: BedId | null): void {
    if (this.current?.id === id && !this.stopped) return;
    this.stopped = false;
    const ctx = this.engine.context();
    if (ctx === null) return;
    const fade = skin.audio.musicCrossfade / 1000;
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
        this.parked.set(old.id, { gain: old.gain, el });
        setTimeout(() => {
          if (this.current?.el !== el) el.pause();
        }, (fade + 0.1) * 1000);
      }
    }
    this.current = null;
    if (id === null) return;
    const file = this.engine.fileFor(id);
    if (file === null) {
      this.current = { id, gain: ctx.createGain(), el: null, src: null, error: "no file" };
      this.engine.noteBedError(id, "no file");
      return;
    }
    const parked = this.parked.get(id);
    const gain = parked?.gain ?? ctx.createGain();
    if (parked === undefined) {
      gain.gain.value = 0;
      gain.connect(this.out);
    }
    const cur = { id, gain, el: null as HTMLAudioElement | null, src: null as AudioBufferSourceNode | null, error: null as string | null };
    this.current = cur;
    const fadeIn = (at: number) => {
      gain.gain.cancelScheduledValues(at);
      gain.gain.setValueAtTime(gain.gain.value, at);
      gain.gain.linearRampToValueAtTime(1, at + fade);
    };
    // A bed is a third of a megabyte or more: it lets the scene it plays under come first, and one already passed by is
    // never fetched.
    if (file.meta.play === "element") {
      const start = (el: HTMLAudioElement) => {
        cur.el = el;
        el.playbackRate = 2 ** (this.cents / 1200);
        el.play().then(
          () => fadeIn(ctx.currentTime),
          (e: unknown) => {
            cur.error = String(e);
            this.engine.noteBedError(id, cur.error);
          },
        );
      };
      if (parked !== undefined) start(parked.el);
      else void ahead.settled().then(() => {
        if (this.current !== cur || this.stopped) return;
        const el = this.engine.mediaElement(file.url);
        el.loop = true;
        el.preload = "auto";
        el.preservesPitch = false;
        el.addEventListener("error", () => {
          cur.error = `media error ${el.error?.code ?? "?"}`;
          this.engine.noteBedError(id, cur.error);
        });
        ctx.createMediaElementSource(el).connect(gain);
        start(el);
      });
    } else {
      void ahead.settled().then(() => (this.current === cur && !this.stopped ? this.engine.load(file.url) : null)).then((l) => {
        if (l === null || this.current !== cur) return;
        if (!l.ok) {
          cur.error = l.error;
          this.engine.noteBedError(id, l.error);
          return;
        }
        const src = ctx.createBufferSource();
        src.buffer = l.buf;
        src.loop = true;
        // The loop ends at the length music.ts encoded, not at the codec's padded frame.
        src.loopEnd = Math.min(file.meta.seconds, l.buf.duration);
        src.detune.value = this.cents;
        src.connect(gain);
        src.start();
        cur.src = src;
        fadeIn(ctx.currentTime);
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

export class AudioEngine {
  private readonly content: Content;
  private ctx: AudioContext | null = null;
  private buses: Partial<Record<Bus, GainNode>> = {};
  private duckNode: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private music: BedLayer | null = null;
  private ambience: BedLayer | null = null;
  private index: AudioIndex | null = null;
  private format: BedFormat = "webm";
  private sfxAs: SfxFormat = "wav";
  /** Media elements loaded inside the first press, so a browser that wants a gesture per element (iOS Safari) lets the beds play later. */
  private readonly elements: HTMLAudioElement[] = [];
  private readonly buffers = new Map<string, Promise<Loaded>>();
  private readonly decoded = new Map<string, Loaded>();
  private readonly policy = new VoicePolicy();
  private readonly playing = new Map<number, Playing>();
  private duck: Duck | null = null;
  /** How many times each sound has played, so its variants take turns (SPEC §8.7). */
  private readonly serial = new Map<SoundId, number>();
  private settings: Settings;
  private beds: Beds = { music: null, ambience: null };
  private drunk = 0;
  private lastSnapReplay = -1;
  private readonly entries: SoundLog[] = [];
  private readonly faults: string[] = [];
  private meterPeak = 0;
  private meterDuck = 1;
  private meterTimer: ReturnType<typeof setInterval> | null = null;

  constructor(content: Content, settings: Settings) {
    this.content = content;
    this.settings = settings;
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

  /** Starts the context on the first press (SPEC §7.9). Safe to call on every press. */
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
    const ctx = new AudioContext({ latencyHint: "interactive" });
    this.ctx = ctx;
    this.applySession();
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = skin.audio.truePeak;
    limiter.knee.value = 0;
    limiter.ratio.value = 20;
    limiter.attack.value = 0.002;
    limiter.release.value = 0.12;
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 2048;
    limiter.connect(analyser).connect(ctx.destination);
    this.analyser = analyser;
    const master = ctx.createGain();
    master.connect(limiter);
    this.buses.master = master;
    for (const b of ["music", "ambience", "effects", "ui"] as const) {
      const g = ctx.createGain();
      g.connect(master);
      this.buses[b] = g;
    }
    const duck = ctx.createGain();
    duck.connect(this.buses.music!);
    this.duckNode = duck;
    this.music = new BedLayer(this, duck);
    this.ambience = new BedLayer(this, this.buses.ambience!);
    this.applyVolumes(this.settings.volumes, 0);
    // One element per streamed bed, unlocked now, inside the press.
    for (let i = 0; i < AUDIO_MANIFEST.filter((f) => f.play === "element").length; i++) {
      const el = new Audio();
      el.load();
      this.elements.push(el);
    }
    const probe = document.createElement("audio");
    this.format = probe.canPlayType(BED_TYPES.webm) !== "" ? "webm" : "m4a";
    void ctx.resume();
    void audioIndex()
      .then((j) => {
        this.index = j;
        this.sfxAs = j.sfxAs.includes("flac") && probe.canPlayType("audio/flac") !== "" ? "flac" : "wav";
        this.setBeds(this.beds, true);
        // Every effect decoded before its first hit, but behind the scene's pictures and a few at a time: one take of each
        // first. A cue that needs a sound sooner loads it itself.
        const takes = (which: (v: number) => boolean): Errand[] =>
          Object.entries(j.sfx).flatMap(([id, n]) => Array.from({ length: n }, (_, v) => v).filter(which).map((v) => ({ name: sfxUrl(id, v, this.sfxAs), go: () => this.loadEffect(id, v) })));
        ahead.wantSounds(takes((v) => v === 0), takes((v) => v > 0));
      });
  }

  // -------------------------------------------------------------------------
  // Settings

  setSettings(s: Settings): void {
    const was = this.settings;
    this.settings = s;
    if (s.volumes !== was.volumes) this.applyVolumes(s.volumes, 0.015);
    if (s.playWhenMuted !== was.playWhenMuted) this.applySession();
  }

  private applyVolumes(v: Volumes, tc: number): void {
    const ctx = this.ctx;
    if (ctx === null) return;
    const g = skin.audio.gain;
    for (const b of ["master", "music", "ambience", "effects", "ui"] as const) {
      const node = this.buses[b];
      if (node === undefined) continue;
      const target = dbToGain(g[b]) * v[b];
      if (tc === 0) node.gain.value = target;
      else node.gain.setTargetAtTime(target, ctx.currentTime, tc);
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
    if (!force && b.music === this.beds.music && b.ambience === this.beds.ambience) return;
    this.beds = b;
    if (this.ctx === null || this.index === null) return;
    this.music?.set(b.music);
    this.ambience?.set(b.ambience);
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

  noteBedError(id: BedId, error: string): void {
    this.noteError(`${id}: ${error}`);
  }

  noteError(error: string): void {
    if (this.faults.length < 100) this.faults.push(error);
  }

  // -------------------------------------------------------------------------
  // Effects

  /** An effect's take; where the browser says it reads FLAC and then does not, its WAV, and the WAVs from then on. */
  private loadEffect(id: string, take: number): Promise<Loaded> {
    if (this.sfxAs === "wav") return this.load(sfxUrl(id, take, "wav"));
    return this.load(sfxUrl(id, take, "flac"), async (ctx) => {
      this.sfxAs = "wav";
      return ctx.decodeAudioData(await (await fetch(sfxUrl(id, take, "wav"))).arrayBuffer());
    });
  }

  /** Fetches and decodes a file once. `unread`: what to play in place of one the browser cannot decode. */
  load(url: string, unread?: (ctx: AudioContext) => Promise<AudioBuffer>): Promise<Loaded> {
    const ctx = this.ctx;
    if (ctx === null) return Promise.resolve({ ok: false, error: "no context" });
    let p = this.buffers.get(url);
    if (p === undefined) {
      p = fetch(url)
        .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(`${url}: HTTP ${r.status}`))))
        .then((b) => ctx.decodeAudioData(b).catch((e: unknown) => (unread === undefined ? Promise.reject(e) : unread(ctx))))
        .then((buf): Loaded => ({ ok: true, buf, peakDb: peakDb(buf) }))
        .catch((e: unknown): Loaded => ({ ok: false, error: String(e) }))
        .then((l) => {
          this.decoded.set(url, l);
          return l;
        });
      this.buffers.set(url, p);
    }
    return p;
  }

  /**
   * A timeline cue (SPEC §8.5): each sound its event makes, placed on the audio
   * clock. `lateMs` is how far the replay had already run past the cue when the
   * frame delivered it; the drunk level is read from the presented View.
   */
  onCue(d: Delivered, lateMs: number, speedFactor: number): void {
    if (d.view.encounter !== null) this.setDrunk(d.view.encounter.drunk);
    if (d.snap && d.replay !== this.lastSnapReplay) {
      this.lastSnapReplay = d.replay;
      this.skip();
    }
    if (d.cue.t === "mark") {
      const id = markSounds[d.cue.mark.mark];
      if (id === "silent") return;
      const what = `mark:${d.cue.mark.mark}`;
      const log = (outcome: Outcome, file: string | null = null) => this.record({ replay: d.replay, seq: d.seq, event: what, sound: id, outcome, file });
      if (d.snap) log("snap");
      else this.play({ id }, log, lateMs, speedFactor);
      return;
    }
    if (d.cue.t !== "event") return;
    const event = d.cue.event;
    for (const s of soundsFor(event, { within: d.cue.within, content: this.content })) {
      const log = (outcome: Outcome, file: string | null = null) => this.record({ replay: d.replay, seq: d.seq, event: event.e, sound: s.id, outcome, file });
      if (d.snap) {
        log("snap");
        continue;
      }
      this.play(s, log, lateMs, speedFactor);
    }
  }

  /**
   * A sound of the interface, not of an event: staging a card in the clip (SPEC §6.3's paper clip), returning it.
   * It plays now; `what` names it in the log.
   */
  playUi(id: SoundId, what: string): void {
    this.play({ id }, (outcome, file = null) => this.record({ replay: -1, seq: -1, event: what, sound: id, outcome, file }), 0, 1);
  }

  private play(s: Sound, log: (outcome: Outcome, file?: string | null) => void, lateMs: number, speedFactor: number): void {
    const ctx = this.ctx;
    if (ctx === null || this.index === null) {
      log("locked");
      return;
    }
    const n = this.index.sfx[s.id] ?? 0;
    if (n === 0) {
      log("missing");
      return;
    }
    const k = this.serial.get(s.id) ?? 0;
    this.serial.set(s.id, k + 1);
    const url = sfxUrl(s.id, k % n, this.sfxAs);
    const at = ctx.currentTime + LEAD - Math.min(LEAD, Math.max(0, lateMs) / 1000) + ((s.delay ?? 0) * speedFactor) / 1000;
    const ready = this.decoded.get(url);
    if (ready !== undefined) log(this.start(s, ready, at), url);
    else
      void this.loadEffect(s.id, k % n).then((l) => {
        // A buffer that arrives within 80 ms still plays; later, it would land on the wrong moment.
        log(ctx.currentTime > at + 0.08 ? "late" : this.start(s, l, Math.max(at, ctx.currentTime)), url);
      });
  }

  private start(s: Sound, l: Loaded, at: number): Outcome {
    const ctx = this.ctx!;
    if (!l.ok) return "missing";
    if (l.peakDb < SILENT_DB) return "silent";
    const rate = 2 ** ((s.detune ?? 0) / 1200);
    const dur = l.buf.duration / rate;
    const admit = this.policy.admit(s.id, at, dur);
    if (admit.kind !== "play") return admit.kind;
    for (const v of admit.steal) this.fadeOut(v.key, at);
    const src = ctx.createBufferSource();
    src.buffer = l.buf;
    src.detune.value = s.detune ?? 0;
    const gain = ctx.createGain();
    gain.gain.value = s.gain ?? 1;
    src.connect(gain).connect(this.buses[busOf(s.id)]!);
    const key = admit.voice.key;
    this.playing.set(key, { voice: admit.voice, src, gain });
    src.onended = () => {
      this.playing.delete(key);
      this.policy.release(key, ctx.currentTime);
    };
    src.start(at);
    if (s.duck !== undefined) this.duckMusic(s.duck, at, dur);
    if (s.stopMusic === true) this.music?.stop(at);
    return "played";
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

  private duckMusic(db: number, at: number, hold: number): void {
    const ctx = this.ctx;
    const node = this.duckNode;
    if (ctx === null || node === null) return;
    const d = skin.audio.duckMusic;
    this.duck = mergeDuck(this.duck, { db, at, until: at + hold });
    const g = node.gain;
    const now = ctx.currentTime;
    g.cancelScheduledValues(now);
    g.setValueAtTime(g.value, now);
    g.setTargetAtTime(dbToGain(this.duck.db), Math.max(now, this.duck.at), d.downMs / 3000);
    g.setTargetAtTime(1, this.duck.until, d.upMs / 3000);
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
    return this.faults;
  }

  state(): EngineState {
    const bus = (b: Bus) => this.buses[b]?.gain.value ?? 0;
    return {
      context: this.ctx?.state ?? "none",
      buses: { master: bus("master"), music: bus("music"), ambience: bus("ambience"), effects: bus("effects"), ui: bus("ui") },
      music: this.music?.state() ?? { id: null, playing: false, error: null, detune: 0 },
      ambience: this.ambience?.state() ?? { id: null, playing: false, error: null, detune: 0 },
      voices: this.ctx === null ? 0 : this.policy.sounding(this.ctx.currentTime).length,
      loaded: [...this.decoded.values()].filter((l) => l.ok).length,
    };
  }

  /**
   * Listening by measurement: the output's peak in dBFS, and the music's
   * deepest duck in dB, since the last call. The first call starts sampling.
   */
  meter(): Meter {
    const a = this.analyser;
    const duck = this.duckNode;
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
