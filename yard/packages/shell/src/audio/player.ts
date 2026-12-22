// The shell's sound (asks G5-shell-plays, G5-shell-audio-shape): one audio context, made on the player's first press
// (no page may start sound before one), four buses (master, then music, effects and the interface's, each at the
// game's gain and the player's volume) into a limiter at the game's true peak; a game's sounds drawn in the page by its
// own synth and levelled as the audio report reads them (level.ts), each placed on the audio clock as its cue lands;
// and a bed under each page, crossfaded when the page wants another. It never feeds anything back into the game.
//
// What it plays is what the game's table (game.ts `GameAudio`) names, through pick.ts; install.ts wires it to the store.
// What it asked for and what became of it is its log, which a test reads through `probe` (window.__yard.audio).

import type { AudioBed, AudioSound, Delivered, GameAudio, GameEvent, GameShape, Settings, SoundBus } from "../game.ts";
import type { AudioProbe, SoundLog, SoundOutcome } from "../page.ts";
import { RATE, dbToGain, levelTake } from "./level.ts";
import type { Asked, Mix } from "./pick.ts";
import { quiet } from "../art/coming.ts";
import { mixOf } from "./pick.ts";

/** A bed drawn in the page. */
export type DrawnBed = Extract<AudioBed, { readonly seconds: number }>;

/**
 * What the player makes sound with: the browser's Web Audio (`browserWorld`), or a test's stand-in that records the
 * graph (packages/shell/node/audio-world.ts). A take is played as the world drew it, levelled in place.
 */
export type AudioWorld = {
  /** A new context, made on the first press. */
  context(): AudioContext;
  /** Take `variant` of a sound, drawn offline by its own `draw`, mono, `ms` long at `rate`. */
  take(sound: AudioSound, variant: number, rate: number): Promise<AudioBuffer>;
  /** A drawn bed's loop, drawn offline by its own `draw`, in two channels at `rate`. */
  loop(bed: DrawnBed, rate: number): Promise<AudioBuffer>;
  /** A looping media element for the first of a bed's files the browser plays, or null when it plays none. */
  element(files: readonly string[]): HTMLMediaElement | null;
  /** Resolves when the page waits for none of its pictures: a track's file, megabytes long, is asked for then. Absent: at once. */
  calm?(): Promise<void>;
};

/** The longest a track waits for the page's pictures, in ms. */
const LONGEST_HUSH = 20_000;

/** A drawing rendered offline in the browser. */
function offline(draw: (ctx: BaseAudioContext) => void, seconds: number, channels: number, rate: number): Promise<AudioBuffer> {
  const ctx = new OfflineAudioContext(channels, Math.max(1, Math.ceil(rate * seconds)), rate);
  draw(ctx);
  return ctx.startRendering();
}

/** A file's media type by its extension, for `canPlayType`. */
const TYPES: Readonly<Record<string, string>> = { webm: 'audio/webm; codecs="opus"', m4a: 'audio/mp4; codecs="mp4a.40.2"', mp3: "audio/mpeg", ogg: "audio/ogg", wav: "audio/wav" };

/**
 * Sound plays as the page's media, not as a ringtone: on iOS (Safari's `navigator.audioSession`, 16.4 and later) the
 * ringer switch then does not mute the game, its beds included (they play through the context). Elsewhere a no-op.
 */
export function playThroughRinger(nav: unknown = globalThis.navigator): void {
  const session = (nav as { audioSession?: { type: string } | null } | undefined)?.audioSession;
  if (session === undefined || session === null) return;
  try {
    session.type = "playback";
  } catch {
    // A browser that names the session and refuses the type plays as it did.
  }
}

export function browserWorld(): AudioWorld {
  return {
    context: () => {
      playThroughRinger();
      return new AudioContext({ latencyHint: "interactive" });
    },
    take: (sound, variant, rate) => offline((c) => sound.draw(c, variant), sound.ms / 1000, 1, rate),
    loop: (bed, rate) => offline((c) => bed.draw(c), bed.seconds, 2, rate),
    element: (files) => {
      const probe = document.createElement("audio");
      const url = files.find((f) => probe.canPlayType(TYPES[f.split("?")[0]!.split(".").at(-1)!.toLowerCase()] ?? "") !== "");
      if (url === undefined) return null;
      const el = new Audio(url);
      el.loop = true;
      el.preload = "auto";
      return el;
    },
    calm: () => Promise.race([quiet(), new Promise<void>((go) => setTimeout(go, LONGEST_HUSH))]),
  };
}

export type { AudioProbe, SoundLog, SoundOutcome as Outcome };

/** A sound plays this long after its cue's frame, less how late that frame was, so frame jitter never moves it. */
const LEAD = 0.025;
/** A take drawn within this much of its moment still plays. */
const LATE = 0.08;
const DEDUPE = 0.04;
const LOG_MAX = 5_000;

type Buses = { readonly master: GainNode; readonly music: GainNode; readonly effects: GainNode; readonly ui: GainNode };
/** The bed playing: `resume` plays a file bed's element again (and fades it in), after the page was hidden. */
type BedNow = { readonly id: string; readonly gain: GainNode; stop: (at: number) => void; resume: (() => void) | null; playing: boolean; error: string | null };

/**
 * A file bed's media element and its way into the context: made once a page, on the press that unlocks sound, and
 * played again each time its bed is wanted. iOS plays a media element outside a press only once a press has loaded it,
 * and a bed most often starts outside one (a replay settling on a new page); a new element each time was refused there.
 * `asked`: its file has been asked for, so playing it again takes nothing from the page's pictures.
 */
type Media = { readonly el: HTMLMediaElement; readonly source: AudioNode; pause: ReturnType<typeof setTimeout> | null; asked: boolean };

export class AudioPlayer<G extends GameShape = GameShape> {
  private readonly audio: GameAudio<G>;
  private readonly world: AudioWorld;
  private readonly mix: Mix;
  private settings: Settings;
  private ctx: AudioContext | null = null;
  private buses: Buses | null = null;
  private readonly takes = new Map<string, Promise<readonly (AudioBuffer | null)[]>>();
  private readonly drawn = new Map<string, readonly (AudioBuffer | null)[]>();
  private readonly turn = new Map<string, number>();
  private readonly started = new Map<string, number>();
  private readonly sounding = new Set<AudioBufferSourceNode>();
  private wanted: string | null = null;
  private bed: BedNow | null = null;
  private readonly media = new Map<string, Media | null>();
  /** The page is hidden: its sound is stopped until it shows again (`shown`). */
  private hidden = false;
  private lastSnap = -1;
  private readonly entries: SoundLog[] = [];
  private readonly faults: string[] = [];

  constructor(audio: GameAudio<G>, world: AudioWorld, settings: Settings) {
    this.audio = audio;
    this.world = world;
    this.mix = mixOf(audio.mix);
    this.settings = settings;
  }

  /** The first press makes the context; a later one resumes a context the system suspended. Safe on every press. */
  unlock(): void {
    if (this.ctx !== null) {
      if (this.ctx.state !== "running") void this.ctx.resume();
      // A file bed the browser refused to start outside a press (iOS: "NotAllowedError") starts on this one.
      const bed = this.bed;
      if (bed !== null && bed.error !== null && bed.resume !== null && !this.hidden) {
        bed.error = null;
        bed.resume();
      }
      return;
    }
    let ctx: AudioContext;
    try {
      ctx = this.world.context();
    } catch (e) {
      this.noteError(`no audio context: ${String(e)}`);
      return;
    }
    this.ctx = ctx;
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = this.mix.truePeak;
    limiter.knee.value = 0;
    limiter.ratio.value = 20;
    limiter.attack.value = 0.002;
    limiter.release.value = 0.12;
    limiter.connect(ctx.destination);
    const gain = (to: AudioNode) => {
      const g = ctx.createGain();
      g.connect(to);
      return g;
    };
    const master = gain(limiter);
    this.buses = { master, music: gain(master), effects: gain(master), ui: gain(master) };
    this.applyVolumes();
    void ctx.resume();
    // Every file bed's element, loaded inside this press, so each may play later outside one (iOS); for a game whose beds
    // load as they are wanted (`GameAudio.loads`), only the wanted bed's, which `startBed` makes.
    for (const [id, bed] of Object.entries(this.audio.beds)) {
      if (!("files" in bed) || this.audio.loads === "wanted") continue;
      const m = this.mediaOf(id, bed.files);
      if (m === null || id === this.wanted) continue;
      m.el.preload = "none";
      m.el.load?.();
    }
    this.startBed(this.wanted);
    // Every take drawn now, one at a time, so the first hit is not late.
    void (async () => {
      for (const id of Object.keys(this.audio.sounds)) await this.takesOf(id);
    })();
  }

  setSettings(s: Settings): void {
    if (s === this.settings) return;
    this.settings = s;
    this.applyVolumes();
  }

  private volume(bus: SoundBus | "music"): number {
    if (!this.settings.sound) return 0;
    return bus === "music" ? this.settings.music : this.settings.effects;
  }

  private applyVolumes(): void {
    const b = this.buses;
    if (b === null) return;
    const g = this.mix.gain;
    b.master.gain.value = this.settings.sound ? dbToGain(g.master) : 0;
    b.music.gain.value = dbToGain(g.music) * this.settings.music;
    b.effects.gain.value = dbToGain(g.effects) * this.settings.effects;
    b.ui.gain.value = dbToGain(g.ui) * this.settings.effects;
  }

  // -------------------------------------------------------------------------
  // Beds

  /** The bed the page wants (pick.ts `bedWanted`). Before the first press it waits. */
  setBed(id: string | null): void {
    this.wanted = id;
    this.startBed(id);
  }

  private startBed(id: string | null): void {
    const ctx = this.ctx;
    const buses = this.buses;
    if (ctx === null || buses === null || (this.bed?.id ?? null) === id) return;
    const fade = this.mix.crossfadeMs / 1000;
    const now = ctx.currentTime;
    const old = this.bed;
    if (old !== null) {
      old.gain.gain.cancelScheduledValues(now);
      old.gain.gain.setValueAtTime(old.gain.gain.value, now);
      old.gain.gain.linearRampToValueAtTime(0, now + fade);
      old.stop(now + fade);
    }
    this.bed = null;
    if (id === null) return;
    const bed: AudioBed | undefined = this.audio.beds[id];
    const gain = ctx.createGain();
    gain.gain.value = 0;
    gain.connect(buses.music);
    const now2: BedNow = { id, gain, stop: () => gain.disconnect(), resume: null, playing: false, error: null };
    this.bed = now2;
    const fail = (why: string) => {
      now2.error = why;
      this.noteError(`bed ${id}: ${why}`);
    };
    const fadeIn = () => {
      const t = ctx.currentTime;
      gain.gain.cancelScheduledValues(t);
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(1, t + fade);
      now2.playing = true;
    };
    if (bed === undefined) return fail("the table names no such bed");
    if ("files" in bed) {
      const m = this.mediaOf(id, bed.files);
      if (m === null) return fail(`the browser plays none of its files (${bed.files.join(", ")})`);
      const el = m.el;
      // The element was fading out under the bed before (a bed wanted again within the crossfade): it plays on.
      if (m.pause !== null) clearTimeout(m.pause);
      m.pause = null;
      if (el.paused) el.currentTime = 0;
      m.source.disconnect();
      m.source.connect(gain);
      now2.stop = (at) => {
        m.pause = setTimeout(
          () => {
            m.pause = null;
            el.pause();
          },
          Math.max(0, (at - ctx.currentTime) * 1000) + 50,
        );
      };
      // A start cut short because the next bed took its place (the browser rejects a play() its pause() interrupted) is
      // no fault: the bed it gave way to is the page's. Regression (the join of block world's two lines, 2026-12-13): NEW
      // RUN, then START within the crossfade, logged "bed home: AbortError: The play() request was interrupted by a call
      // to pause()".
      now2.resume = () => {
        m.asked = true;
        el.preload = "auto";
        void el.play().then(
          () => {
            if (this.bed === now2) fadeIn();
          },
          (e: unknown) => {
            if (this.bed === now2) fail(String(e));
          },
        );
      };
      // The page's pictures come before its music (2026-12-22): the first press opened a page of pictures and started a
      // track of 2.5 MB beside them, half a minute of the owner's line. Loaded inside this press but asking for nothing
      // yet, the element may play outside one (iOS).
      const calm = m.asked ? undefined : this.world.calm?.();
      if (calm !== undefined) {
        el.preload = "none";
        el.load?.();
        void calm.then(() => {
          if (this.bed === now2 && !this.hidden && !m.asked) now2.resume?.();
        });
        return;
      }
      // A bed wanted while the page is hidden starts when it shows again (`shown`).
      if (!this.hidden) now2.resume();
      return;
    }
    void this.world.loop(bed, RATE).then(
      (buf) => {
        if (this.bed !== now2) return;
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.loop = true;
        src.connect(gain);
        src.start();
        now2.stop = (at) => src.stop(at + 0.05);
        fadeIn();
      },
      (e: unknown) => fail(String(e)),
    );
  }

  /** A file bed's element, made once (null: the browser plays none of its files). Only with a context. */
  private mediaOf(id: string, files: readonly string[]): Media | null {
    const had = this.media.get(id);
    if (had !== undefined) return had;
    const el = this.world.element(files);
    const m = el === null || this.ctx === null ? null : { el, source: this.ctx.createMediaElementSource(el), pause: null, asked: false };
    this.media.set(id, m);
    return m;
  }

  /**
   * The page was hidden (`false`: a tab switched, the phone locked, the app left) or shown again (`true`): sound stops
   * with it and comes back with it. iOS may leave the context interrupted on return; the next press resumes it.
   */
  shown(on: boolean): void {
    const ctx = this.ctx;
    if (ctx === null || this.hidden === !on) return;
    this.hidden = !on;
    if (!on) {
      void ctx.suspend?.();
      for (const m of this.media.values()) m?.el.pause();
      return;
    }
    void ctx.resume();
    const bed = this.bed;
    if (bed !== null && bed.error === null) bed.resume?.();
  }

  // -------------------------------------------------------------------------
  // Sounds

  /** Each take of a sound, drawn once and levelled (null: a take that drew silence). */
  private takesOf(id: string): Promise<readonly (AudioBuffer | null)[]> {
    let p = this.takes.get(id);
    if (p !== undefined) return p;
    const s: AudioSound | undefined = this.audio.sounds[id];
    const ctx = this.ctx;
    if (s === undefined || ctx === null) return Promise.resolve([]);
    p = (async () => {
      const out: (AudioBuffer | null)[] = [];
      for (let v = 0; v < Math.max(1, s.variants); v++) {
        try {
          const buf = await this.world.take(s, v, RATE);
          out.push(levelTake(buf.getChannelData(0), this.mix.busPeak[s.bus] + s.level, this.mix.momentaryUnderPeak, buf.sampleRate) ? buf : null);
        } catch (e) {
          this.noteError(`${id}.${v}: ${String(e)}`);
          out.push(null);
        }
      }
      this.drawn.set(id, out);
      return out;
    })();
    this.takes.set(id, p);
    return p;
  }

  /**
   * A cue as it lands, with the sounds the table asks of it (pick.ts `soundsOf`): each placed on the audio clock,
   * `lateMs` earlier for a frame that delivered the cue late. A skipped cue stops what sounds.
   */
  onCue(d: Delivered<GameEvent>, asked: readonly Asked[], lateMs: number): void {
    if (d.snap && d.replay !== this.lastSnap) {
      this.lastSnap = d.replay;
      this.skip();
    }
    for (const a of asked) {
      const s: AudioSound | undefined = this.audio.sounds[a.sound];
      const log = (outcome: SoundOutcome) => this.record({ sound: a.sound, from: a.from, outcome, bus: s?.bus ?? null, replay: d.replay, seq: d.seq });
      const ctx = this.ctx;
      if (s === undefined) log("missing");
      else if (ctx === null) log("locked");
      else if (d.snap) log("snap");
      else if (this.volume(s.bus) === 0) log("off");
      else {
        const at = ctx.currentTime + LEAD - Math.min(LEAD, Math.max(0, lateMs) / 1000);
        const last = this.started.get(a.sound);
        if (last !== undefined && Math.abs(last - at) < DEDUPE) {
          log("deduped");
          continue;
        }
        this.started.set(a.sound, at);
        const ready = this.drawn.get(a.sound);
        if (ready !== undefined) log(this.start(a.sound, s, ready, at));
        else void this.takesOf(a.sound).then((takes) => log(ctx.currentTime > at + LATE ? "late" : this.start(a.sound, s, takes, Math.max(at, ctx.currentTime))));
      }
    }
  }

  private start(id: string, s: AudioSound, takes: readonly (AudioBuffer | null)[], at: number): SoundOutcome {
    const ctx = this.ctx!;
    const live = takes.filter((t): t is AudioBuffer => t !== null);
    if (live.length === 0) return "missing";
    const k = this.turn.get(id) ?? 0;
    this.turn.set(id, k + 1);
    const src = ctx.createBufferSource();
    src.buffer = live[k % live.length]!;
    src.connect(this.buses![s.bus]);
    this.sounding.add(src);
    src.onended = () => this.sounding.delete(src);
    src.start(at);
    return "played";
  }

  /** A skip: what sounds stops at once. */
  skip(): void {
    const ctx = this.ctx;
    if (ctx === null) return;
    for (const src of this.sounding) src.stop(ctx.currentTime + 0.02);
    this.sounding.clear();
  }

  // -------------------------------------------------------------------------
  // What a test reads.

  noteError(e: string): void {
    if (this.faults.length < 100) this.faults.push(e);
  }

  private record(e: SoundLog): void {
    this.entries.push(e);
    if (this.entries.length > LOG_MAX) this.entries.splice(0, this.entries.length - LOG_MAX);
  }

  /** Where the page's sound stands; `drain` empties the log it returns. */
  probe(drain = true): AudioProbe {
    const b = this.bed;
    return {
      context: this.ctx?.state ?? "none",
      wants: this.wanted,
      bed: b === null ? null : { id: b.id, playing: b.playing, error: b.error },
      log: drain ? this.entries.splice(0, this.entries.length) : [...this.entries],
      errors: [...this.faults],
    };
  }
}
