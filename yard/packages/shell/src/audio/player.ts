// The shell's sound (asks G5-shell-plays, G5-shell-audio-shape): one audio context, made on the player's first press
// (no page may start sound before one), four buses (master, then music, effects and the interface's, each at the
// game's gain and the player's volume) into a limiter at the game's true peak; a game's sounds drawn in the page by its
// own synth and levelled as the audio report reads them (level.ts), each placed on the audio clock as its cue lands;
// and the beds under each page, crossfaded when the page wants others. It never feeds anything back into the game.
//
// What it plays is what the game's table (game.ts `GameAudio`) names, through pick.ts; install.ts wires it to the store.
// What it asked for and what became of it is its log, which a test reads through `probe` (window.__yard.audio).

import type { AudioBed, AudioSound, Delivered, GameAudio, GameEvent, GameShape, HeardAs, Settings, SoundAsk, SoundBus } from "../game.ts";
import type { AudioProbe, SoundLog, SoundOutcome } from "../page.ts";
import { RATE, dbToGain, levelTake } from "./level.ts";
import type { Asked, Mix } from "./pick.ts";
import { quiet } from "../art/coming.ts";
import { givingWay, mixOf } from "./pick.ts";
import { REACH, ceilingCurve, evenGain } from "./ceiling.ts";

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
  /** A drawn bed's loop, drawn offline by its own `draw`, in two channels at `rate`, its tail over its start. */
  loop(bed: DrawnBed, rate: number): Promise<AudioBuffer>;
  /** A looping media element for the first of a bed's files the browser plays, or null when it plays none. */
  element(files: readonly string[]): HTMLMediaElement | null;
  /** Resolves when the page waits for none of its pictures: a track's file, megabytes long, is asked for then. Absent: at once. */
  calm?(): Promise<void>;
  /** Resolves when the page has a moment to spare, and soon in any case: a sound nobody has asked for yet is drawn then. Absent: at once. */
  rest?(): Promise<void>;
};

/** The longest a track waits for the page's pictures, in ms. */
const LONGEST_HUSH = 20_000;
/** The longest the next sound to be drawn ahead waits for the page to rest, in ms. */
const LONGEST_WAIT = 250;

/** A drawing rendered offline in the browser. */
async function offline(draw: (ctx: BaseAudioContext) => void | Promise<void>, seconds: number, channels: number, rate: number): Promise<AudioBuffer> {
  const ctx = new OfflineAudioContext(channels, Math.max(1, Math.ceil(rate * seconds)), rate);
  await draw(ctx);
  return ctx.startRendering();
}

/** Lays what a loop drew past its `seconds` over its start: the round before, still ringing as the next begins. */
export function foldTail(drawn: AudioBuffer, seconds: number, make: (channels: number, length: number, rate: number) => AudioBuffer): AudioBuffer {
  const length = Math.round(seconds * drawn.sampleRate);
  if (drawn.length <= length) return drawn;
  const out = make(drawn.numberOfChannels, length, drawn.sampleRate);
  for (let c = 0; c < drawn.numberOfChannels; c++) {
    const from = drawn.getChannelData(c);
    const to = out.getChannelData(c);
    to.set(from.subarray(0, length));
    for (let i = length; i < from.length; i++) to[i % length]! += from[i]!;
  }
  return out;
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
    loop: async (bed, rate) => foldTail(await offline((c) => bed.draw(c), bed.seconds + (bed.tail ?? 0), 2, rate), bed.seconds, (numberOfChannels, length, sampleRate) => new AudioBuffer({ numberOfChannels, length, sampleRate })),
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
    rest: () => new Promise((go) => void (typeof requestIdleCallback === "undefined" ? setTimeout(go, 30) : requestIdleCallback(() => go(), { timeout: LONGEST_WAIT }))),
  };
}

export type { AudioProbe, SoundLog, SoundOutcome as Outcome };

/** A sound plays this long after its cue's frame, less how late that frame was, so frame jitter never moves it. */
const LEAD = 0.025;
/** A take drawn within this much of its moment still plays. */
const LATE = 0.08;
const DEDUPE = 0.04;
const LOG_MAX = 5_000;

/** Drawn loops kept past their page: enough that the pages between two fights draw nothing again. */
const LOOPS_KEPT = 5;
/**
 * A dip: how fast the beds sink under a blow, how long they stay, how slowly they come back (time constants, s); and how
 * fast they sink where a page asks for quiet with no blow to cover it.
 */
const DIP = { down: 0.015, hold: 0.12, up: 0.4, hush: 0.08 } as const;
/** The beds through a wall (game.ts `GameAudio.muffled`): what of them passes it, Hz, and in the open; and how fast it is between them, a time constant, s. */
const WALL = { behind: 480, open: 18_000, opens: 0.12, shuts: 0.2 } as const;
/**
 * The same sound asked for again this soon after itself, at the same pitch, is one of a burst (coins, points, ticks): each
 * stands `step` dB under the one before it, down to `most`, so a burst is no louder than two of them.
 */
const BURST = { within: 0.12, step: 3, most: 9 } as const;
/** How fast a sound cut short dies away (a time constant, s), or one begun part way comes in, and how long it is left to: a wave cut dead clicks. */
const CUT = { fade: 0.012, over: 0.07 } as const;
/** How fast a tune comes in at its own beginning, how fast one stops for a sound that wants to be alone, and how fast a layer that `enters` does, s: its first stroke is to be heard whole. */
const TUNE = { in: 0.25, stop: 0.5, enters: 0.03 } as const;

/** A tune heard as it was made, for a game whose pages hear theirs otherwise too: nothing of it is taken away. */
const OPEN: HeardAs = { from: 10, to: 20_000, gain: 0 };
/** How long a tune takes from one way of being heard to the next, s. */
const TURNS = 0.4;
/** What a tune is heard through: two filters each way, so that what is outside is gone and not only less, and its level. */
type Way = { readonly from: readonly BiquadFilterNode[]; readonly to: readonly BiquadFilterNode[]; readonly gain: GainNode };

type Buses = { readonly master: GainNode; readonly music: GainNode; readonly effects: GainNode; readonly ui: GainNode; readonly dip: GainNode; readonly wall: BiquadFilterNode | null };
/**
 * A bed playing: `resume` plays a file bed's element again (and fades it in), after the page was hidden. `loop`: when a
 * drawn loop's round began or will begin, on the audio clock, for a layer of it to join in step. `level`: how loud it
 * stands once it is in. `way`: what a tune is heard through, where a page may hear it otherwise (`GameAudio.heard`).
 */
type BedNow = { readonly id: string; readonly gain: GainNode; stop: (at: number) => void; resume: (() => void) | null; playing: boolean; error: string | null; loop: { readonly from: number } | null; level: number; way: Way | null };
/** One sound playing: which, at what pitch, when it began, and the gain it dies away by. */
type Voice = { readonly src: AudioBufferSourceNode; readonly gain: GainNode; readonly sound: string; readonly rate: number; readonly at: number };
/** A drawn loop: its buffer once drawn, or why it could not be. */
type Loop = { buffer: AudioBuffer | null; error: string | null; readonly done: Promise<void> };

/**
 * A file bed's media element and its way into the context: made once a page, on the press that unlocks sound, and
 * played again each time its bed is wanted. iOS plays a media element outside a press only once a press has loaded it,
 * and a bed most often starts outside one (a replay settling on a new page); a new element each time was refused there.
 * `asked`: its file has been asked for, so playing it again takes nothing from the page's pictures. `held`: the file's
 * address, kept off the element until the page's pictures are in.
 */
type Media = { readonly el: HTMLMediaElement; readonly source: AudioNode; pause: ReturnType<typeof setTimeout> | null; asked: boolean; held: string | null };

/**
 * Loads the element inside a press without its file, so that it may play outside one later and nothing is fetched now:
 * Chrome reads the first 100 KB of a file on any `load()`, whatever `preload` says.
 */
function touch(m: Media): void {
  m.held ??= m.el.src;
  m.el.removeAttribute("src");
  m.el.load?.();
}

export class AudioPlayer<G extends GameShape = GameShape> {
  private readonly audio: GameAudio<G>;
  private readonly world: AudioWorld;
  private readonly mix: Mix;
  private settings: Settings;
  private ctx: AudioContext | null = null;
  /** The context made before the press that starts it (`GameAudio.early`). */
  private made: AudioContext | null = null;
  private buses: Buses | null = null;
  private readonly takes = new Map<string, Promise<readonly (AudioBuffer | null)[]>>();
  private readonly drawn = new Map<string, readonly (AudioBuffer | null)[]>();
  private readonly turn = new Map<string, number>();
  private readonly started = new Map<string, number>();
  private readonly sounding = new Set<Voice>();
  /** How deep the beds stand under a blow and until when, so a light blow right after a heavy one lifts them no sooner. */
  private dipped = { dB: 0, until: 0 };
  /** How far they stand down whatever sounds, dB, for as long as the page asks for it (game.ts `GameAudio.hush`). */
  private hushed = 0;
  /** Whether they are heard through a wall (game.ts `GameAudio.muffled`). */
  private behind = false;
  private wanted: readonly string[] = [];
  private soon: readonly string[] = [];
  /** Whether a loop is being drawn ahead of its page. */
  private ahead = false;
  private readonly beds = new Map<string, BedNow>();
  /** The wanted beds that are over: each stays so until the page asks for it no more (`endBeds`). */
  private over: ReadonlySet<string> = new Set();
  /** How the page's tunes are heard (game.ts `GameAudio.heard`); null for as they were made. */
  private heard: HeardAs | null = null;
  /** The bed playing that is its page's ground (game.ts `GameAudio.bed`). */
  private ground: string | null = null;
  /** No tune begins before this, on the audio clock: the last ones are going, or a sound wants to be alone. */
  private tunesFrom = 0;
  /** Until when a sound wants to be alone (`leaveAlone`). */
  private aloneUntil = 0;
  private readonly loops = new Map<string, Loop>();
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
      for (const bed of this.beds.values()) {
        if (bed.error === null || bed.resume === null || this.hidden) continue;
        bed.error = null;
        bed.resume();
      }
      return;
    }
    let ctx: AudioContext;
    try {
      ctx = this.made ?? this.world.context();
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
    // The browser's limiter raises everything a little and lets a loud sum through over full scale: 6 dB over it came out
    // 0.4 to 1.3 dB over, clipped (measured in two engines, 2026-12-23). Its gain is taken off again, and what still
    // stands over the ceiling is bent under it, never cut.
    const even = ctx.createGain();
    even.gain.value = evenGain(this.mix.truePeak, limiter.ratio.value) / REACH;
    const ceiling = ctx.createWaveShaper();
    ceiling.curve = ceilingCurve(this.mix.truePeak);
    limiter.connect(even);
    even.connect(ceiling);
    ceiling.connect(ctx.destination);
    const gain = (to: AudioNode) => {
      const g = ctx.createGain();
      g.connect(to);
      return g;
    };
    const master = gain(limiter);
    const dip = gain(master);
    dip.gain.value = dbToGain(-this.hushed);
    // Only a game that has a wall has the filter in its beds' way.
    const wall = this.audio.muffled === undefined ? null : ctx.createBiquadFilter();
    if (wall !== null) {
      wall.type = "lowpass";
      wall.Q.value = 0.5;
      wall.frequency.value = this.behind ? WALL.behind : WALL.open;
      wall.connect(dip);
    }
    this.buses = { master, music: gain(wall ?? dip), effects: gain(master), ui: gain(master), dip, wall };
    this.applyVolumes();
    void ctx.resume();
    // Every file bed's element, loaded inside this press, so each may play later outside one (iOS); for a game whose beds
    // load as they are wanted (`GameAudio.loads`), only the wanted bed's, which `startBed` makes.
    for (const [id, bed] of Object.entries(this.audio.beds)) {
      if (!("files" in bed) || this.audio.loads === "wanted") continue;
      const m = this.mediaOf(id, bed.files);
      if (m === null || this.wanted.includes(id)) continue;
      touch(m);
    }
    this.layBeds();
    // Every take drawn now, one sound at a time as the page has a moment for it, so the first hit is not late.
    void this.drawTakes(Object.keys(this.audio.sounds), () => true);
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

  /**
   * The beds the page wants (pick.ts `bedsWanted`), those to have ready, and how its tunes are heard. Before the first
   * press they wait. One that goes out with the page before is heard to its end as it was.
   */
  setBeds(ids: readonly string[], soon: readonly string[] = [], heard: HeardAs | null = null): void {
    this.soon = soon;
    const turned = heard?.from !== this.heard?.from || heard?.to !== this.heard?.to || heard?.gain !== this.heard?.gain;
    this.heard = heard;
    if (turned) for (const [id, bed] of this.beds) if (bed.way !== null && ids.includes(id)) this.hear(bed.way, TURNS);
    if (ids.length === this.wanted.length && ids.every((id, i) => id === this.wanted[i])) return this.drawAhead();
    this.wanted = ids;
    this.over = new Set(ids.filter((id) => this.over.has(id)));
    if (this.ctx === null) void this.drawEarly();
    this.layBeds();
  }

  /** Draws these sounds one after another, each when the page has a moment to spare, for as long as `on` says. */
  private async drawTakes(ids: readonly string[], on: () => boolean): Promise<void> {
    for (const id of ids) {
      if (this.takes.has(id)) continue;
      await this.world.rest?.();
      if (!on()) return;
      await this.takesOf(id);
    }
  }

  /**
   * `GameAudio.early`: what sound comes out of, the page's loops, then the interface's sounds, while nobody has pressed
   * anything yet. The browser asks the machine for its sound as the first context is made, and the page stands still until
   * the answer comes: on the press, whatever it did froze under the player's hand (a game's first card, 2026-12-23).
   */
  private async drawEarly(): Promise<void> {
    if (this.audio.early !== true || !this.settings.sound) return;
    await this.world.calm?.();
    await this.world.rest?.();
    if (this.ctx === null && this.made === null)
      try {
        this.made = this.world.context();
        // A browser that lets a page sound before any press would have it run from here on.
        if (this.made.state === "running") void this.made.suspend();
      } catch {
        // The press makes it, and says what is wrong.
      }
    for (const id of this.wanted) {
      const bed: AudioBed | undefined = this.audio.beds[id];
      if (this.ctx === null && bed !== undefined && !("files" in bed)) await this.loopOf(id, bed).done;
    }
    await this.drawTakes(Object.entries(this.audio.sounds).flatMap(([id, s]) => (s.bus === "ui" ? [id] : [])), () => this.ctx === null);
  }

  /**
   * Fades out what the page does not want and starts what it does. A drawn loop takes a moment to draw: the last page's
   * ground goes on until this page's is there, so no page falls silent; its tunes go at once, whatever is still to draw.
   */
  private layBeds(): void {
    if (this.ctx === null) return;
    const [ground] = this.wanted;
    const drawn = new Set(this.wanted.filter((id) => this.beds.has(id) || this.over.has(id) || this.isDrawn(id)));
    // A layer drawn before the loop it lies on waits for it.
    const there = new Set([...drawn].filter((id) => drawn.has(this.under(id) ?? id)));
    const kept = ground === undefined || there.has(ground) ? null : this.ground;
    for (const id of [...this.beds.keys()]) if (!this.wanted.includes(id) && id !== kept) this.endBed(id, this.mix.crossfadeMs / 1000);
    if (kept === null) this.ground = ground ?? null;
    for (const id of this.wanted) if (there.has(id) && !this.beds.has(id) && !this.over.has(id)) this.startBed(id, this.audio.beds[id]);
    this.sinkGround();
    this.drawAhead();
  }

  /** The ground stands lower while a tune is over it (`AudioMix.groundUnder`), and comes back when it is gone. */
  private sinkGround(): void {
    const bed = this.beds.get(this.ground ?? "");
    const level = this.levelOf(this.ground);
    if (bed === undefined || bed.level === level) return;
    bed.level = level;
    if (!bed.playing) return;
    const now = this.ctx!.currentTime;
    bed.gain.gain.cancelScheduledValues(now);
    bed.gain.gain.setValueAtTime(bed.gain.gain.value, now);
    bed.gain.gain.linearRampToValueAtTime(level, now + this.mix.crossfadeMs / 1000);
  }

  private levelOf(id: string | null): number {
    return id === this.ground && this.wanted.length > 1 ? dbToGain(-this.mix.groundUnder) : 1;
  }

  /** The loop a wanted bed is a layer of, where the page wants that one too. */
  private under(id: string): string | null {
    const bed: AudioBed | undefined = this.audio.beds[id];
    const base = bed === undefined || "files" in bed ? undefined : bed.layerOf;
    return base !== undefined && this.wanted.includes(base) ? base : null;
  }

  /** Whether a bed can start now; a drawn loop that cannot is asked for, and the beds are laid again once it is there. */
  private isDrawn(id: string): boolean {
    const bed: AudioBed | undefined = this.audio.beds[id];
    if (bed === undefined || "files" in bed) return true;
    const loop = this.loopOf(id, bed);
    if (loop.buffer !== null || loop.error !== null) return true;
    void loop.done.then(() => this.layBeds());
    return false;
  }

  /** The way into the music for a tune, heard at once as the page hears it; null where the game's pages all hear alike. */
  private wayIn(): Way | null {
    if (this.audio.heard === undefined) return null;
    const ctx = this.ctx!;
    const cut = (type: "highpass" | "lowpass") => Array.from({ length: 2 }, () => Object.assign(ctx.createBiquadFilter(), { type }));
    const way: Way = { from: cut("highpass"), to: cut("lowpass"), gain: ctx.createGain() };
    const all = [...way.from, ...way.to, way.gain];
    all.forEach((n, i) => n.connect(all[i + 1] ?? this.buses!.music));
    this.hear(way, 0);
    return way;
  }

  /** A tune comes to be heard as the page hears it, within `over` seconds. */
  private hear(way: Way, over: number): void {
    const { from, to, gain } = this.heard ?? OPEN, now = this.ctx!.currentTime;
    const go = (p: AudioParam, v: number) => {
      p.cancelScheduledValues(now);
      p.setValueAtTime(over === 0 ? v : p.value, now);
      if (over > 0) p.exponentialRampToValueAtTime(v, now + over);
    };
    for (const f of way.from) go(f.frequency, from);
    for (const f of way.to) go(f.frequency, Math.min(to, this.ctx!.sampleRate * 0.45));
    go(way.gain.gain, dbToGain(gain));
  }

  /** Fades a bed out over `fade` seconds. The next tune begins once a tune is gone. */
  private endBed(id: string, fade: number): void {
    const now = this.ctx!.currentTime;
    const old = this.beds.get(id)!;
    this.beds.delete(id);
    const out = now + fade;
    if (id !== this.ground && (old.loop?.from ?? 0) <= now) this.tunesFrom = Math.max(this.tunesFrom, out);
    old.gain.gain.cancelScheduledValues(now);
    old.gain.gain.setValueAtTime(old.gain.gain.value, now);
    old.gain.gain.linearRampToValueAtTime(0, out);
    old.stop(out);
  }

  /** The page's beds are over, whatever plays gone within `over` ms (game.ts `BedHand`). */
  endBeds(over: number): void {
    this.over = new Set(this.wanted);
    if (this.ctx === null) return;
    for (const id of [...this.beds.keys()]) this.endBed(id, over / 1000);
    this.drawAhead();
  }

  /** They are not over after all. */
  beginAgain(): void {
    if (this.over.size === 0) return;
    this.over = new Set();
    this.layBeds();
  }

  /** A sound that wants to be alone until `until` (game.ts `SoundAsk.alone`): the drawn tunes stop, to begin again after it. */
  private leaveAlone(until: number): void {
    for (const [id, bed] of [...this.beds]) if (id !== this.ground && bed.loop !== null) this.endBed(id, TUNE.stop);
    this.tunesFrom = Math.max(this.tunesFrom, until);
    this.aloneUntil = Math.max(this.aloneUntil, until);
    this.layBeds();
  }

  /** Once the page's own beds play, draws the next loop that will be wanted (`GameAudio.soon`), then the one after it. */
  private drawAhead(): void {
    if (this.ctx === null || this.ahead || !this.wanted.every((id) => this.beds.has(id) || this.over.has(id))) return;
    for (const id of this.soon) {
      const bed: AudioBed | undefined = this.audio.beds[id];
      if (bed === undefined || "files" in bed || this.loops.has(id)) continue;
      this.ahead = true;
      void this.loopOf(id, bed).done.then(() => {
        this.ahead = false;
        this.drawAhead();
      });
      return;
    }
  }

  /** A drawn bed's loop, drawn once; past `GameAudio.loopsKept`, the one longest unasked for is let go. */
  private loopOf(id: string, bed: DrawnBed): Loop {
    const had = this.loops.get(id);
    if (had !== undefined) {
      this.loops.delete(id);
      this.loops.set(id, had);
      return had;
    }
    const loop: Loop = {
      buffer: null,
      error: null,
      done: this.world.loop(bed, bed.rate ?? RATE).then(
        (b) => void (loop.buffer = b),
        (e: unknown) => void (loop.error = String(e)),
      ),
    };
    this.loops.set(id, loop);
    for (const old of [...this.loops.keys()]) if (this.loops.size > (this.audio.loopsKept ?? LOOPS_KEPT) && !this.wanted.includes(old) && !this.soon.includes(old) && !this.beds.has(old)) this.loops.delete(old);
    return loop;
  }

  private startBed(id: string, bed: AudioBed | undefined): void {
    const ctx = this.ctx!;
    const fade = this.mix.riseMs / 1000;
    const gain = ctx.createGain();
    gain.gain.value = 0;
    const way = id === this.ground ? null : this.wayIn();
    gain.connect(way?.from[0] ?? this.buses!.music);
    const now: BedNow = { id, gain, stop: () => gain.disconnect(), resume: null, playing: false, error: null, loop: null, level: this.levelOf(id), way };
    this.beds.set(id, now);
    const fail = (why: string) => {
      now.error = why;
      this.noteError(`bed ${id}: ${why}`);
    };
    const fadeIn = (t = ctx.currentTime, over = fade) => {
      gain.gain.cancelScheduledValues(ctx.currentTime);
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(now.level, t + over);
      now.playing = true;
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
      now.stop = (at) => {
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
      now.resume = () => {
        m.asked = true;
        if (m.held !== null) el.src = m.held;
        m.held = null;
        el.preload = "auto";
        void el.play().then(
          () => {
            if (this.beds.get(id) === now) fadeIn();
          },
          (e: unknown) => {
            if (this.beds.get(id) === now) fail(String(e));
          },
        );
      };
      // The page's pictures come before its music (2026-12-22): the first press opened a page of pictures and started a
      // track of 2.5 MB beside them, half a minute of the owner's line. Touched inside this press, the element may play
      // outside one (iOS).
      const calm = m.asked ? undefined : this.world.calm?.();
      if (calm !== undefined) {
        touch(m);
        void calm.then(() => {
          if (this.beds.get(id) === now && !this.hidden && !m.asked) now.resume?.();
        });
        return;
      }
      // A bed wanted while the page is hidden starts when it shows again (`shown`).
      if (!this.hidden) now.resume();
      return;
    }
    const loop = this.loopOf(id, bed);
    if (loop.buffer === null) {
      this.loops.delete(id);
      return fail(loop.error ?? "not drawn");
    }
    const src = ctx.createBufferSource();
    src.buffer = loop.buffer;
    src.loop = true;
    src.connect(gain);
    now.stop = (until) => src.stop(until + 0.05);
    const under = bed.layerOf === undefined ? null : (this.beds.get(bed.layerOf)?.loop ?? null);
    const tune = id !== this.ground;
    // A layer that enters is in step by its beat, and begins at its beginning. What goes out meanwhile is in step with it
    // too: a game that fades slowly (2.6 s, in one) does not keep it waiting, only a sound that wants to be alone does.
    if (under !== null && bed.enters !== undefined) {
      const beats = Math.ceil((Math.max(ctx.currentTime + TUNE.stop, under.from, this.aloneUntil) - under.from) / bed.enters - 1e-6);
      now.loop = { from: under.from + beats * bed.enters };
      src.start(now.loop.from);
      return fadeIn(now.loop.from, TUNE.enters);
    }
    const at = under !== null ? Math.max(ctx.currentTime, under.from) : tune ? Math.max(ctx.currentTime, this.tunesFrom) : ctx.currentTime;
    now.loop = under ?? { from: at };
    src.start(at, (at - now.loop.from) % bed.seconds);
    fadeIn(at, tune && at === now.loop.from ? TUNE.in : fade);
  }

  /** A file bed's element, made once (null: the browser plays none of its files). Only with a context. */
  private mediaOf(id: string, files: readonly string[]): Media | null {
    const had = this.media.get(id);
    if (had !== undefined) return had;
    const el = this.world.element(files);
    const m = el === null || this.ctx === null ? null : { el, source: this.ctx.createMediaElementSource(el), pause: null, asked: false, held: null };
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
    for (const bed of this.beds.values()) if (bed.error === null) bed.resume?.();
  }

  // -------------------------------------------------------------------------
  // Sounds

  /** Each take of a sound, drawn once and levelled (null: a take that drew silence). */
  private takesOf(id: string): Promise<readonly (AudioBuffer | null)[]> {
    let p = this.takes.get(id);
    if (p !== undefined) return p;
    const s: AudioSound | undefined = this.audio.sounds[id];
    if (s === undefined) return Promise.resolve([]);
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
   * `lateMs` earlier for a frame that delivered the cue late. A skipped cue stops what sounds. `pace`: how long a ms at
   * Normal lasts as the replay plays now, half of one at Fast, for a sound that is not `real`. Regression (a game's
   * lead, 2026-12-23): a sound laid behind a blow (`SoundAsk.after`) came, at Fast, as the next thing had begun.
   * `lasts`: how long the cue lasts as the replay plays now, by the page's clock, for a sound that is to land as it ends.
   */
  onCue(d: Delivered<GameEvent>, asked: readonly Asked[], lateMs: number, pace = 1, lasts = d.dur): void {
    if (d.snap && d.replay !== this.lastSnap) {
      this.lastSnap = d.replay;
      if (!this.mix.ringOn) this.skip();
    }
    for (const a of givingWay(asked, d.beats, this.mix, (sound) => (this.audio.sounds[sound] as AudioSound | undefined)?.bus === "effects")) this.ask(a, d, lateMs, pace, lasts);
  }

  /** Something of the place, heard by itself (game.ts `GameAudio.byItself`). */
  onItself(a: SoundAsk): void {
    if (!this.hidden) this.ask({ ...a, from: "page" }, { snap: false, replay: -1, seq: -1 }, 0, 1, 0);
  }

  /** The player's own hand on the page: the sound its table gives the touch (game.ts `GameAudio.touch`). */
  onTouch(a: SoundAsk): void {
    this.ask({ ...a, from: "touch" }, { snap: false, replay: -1, seq: -1 }, LEAD * 1000, 1, 0);
  }

  /** A volume let go in the settings: the game's own blow at it (game.ts `GameAudio.blow`), as soon as it is drawn; none is too late for it. */
  onTried(a: SoundAsk): void {
    if (this.ctx === null || this.audio.sounds[a.sound] === undefined) return this.onTouch(a);
    void this.takesOf(a.sound).then(() => this.onTouch(a));
  }

  /** The page turned: the sound its table gives the turn (game.ts `GameAudio.page`). */
  onPage(a: SoundAsk): void {
    this.ask({ ...a, from: "page" }, { snap: false, replay: -1, seq: -1 }, 0, 1, 0);
  }

  /** Whether a far sound may be heard now: the page is shown and its sound on, and nothing sounds but its beds. */
  quiet(): boolean {
    return this.ctx !== null && !this.hidden && this.settings.sound && this.sounding.size === 0;
  }
  /** A sound far off (game.ts `GameAudio.far`). */
  onFar(a: SoundAsk): void {
    this.ask({ ...a, from: "far" }, { snap: false, replay: -1, seq: -1 }, 0, 1, 0);
  }

  private ask(a: Asked, d: Pick<Delivered<GameEvent>, "snap" | "replay" | "seq">, lateMs: number, pace: number, lasts: number): void {
    const s: AudioSound | undefined = this.audio.sounds[a.sound];
    const log = (outcome: SoundOutcome) => this.record({ sound: a.sound, from: a.from, outcome, bus: s?.bus ?? null, replay: d.replay, seq: d.seq, ...(a.rate === undefined ? {} : { rate: a.rate }), ...(a.gain === undefined ? {} : { gain: a.gain }) });
    const ctx = this.ctx;
    if (s === undefined) return log("missing");
    if (ctx === null) return log("locked");
    if (d.snap) return log("snap");
    if (this.volume(s.bus) === 0) return log("off");
    const late = Math.max(0, lateMs) / 1000;
    const soonest = ctx.currentTime + Math.max(0, LEAD - late);
    // One that lands may have had to begin before its cue: it begins now, that far into itself.
    const whole = a.lands === undefined ? null : ctx.currentTime + LEAD - late + (lasts - a.lands / (a.rate ?? 1)) / 1000;
    const at = whole === null ? soonest + ((a.after ?? 0) * (a.real === true ? 1 : pace)) / 1000 : Math.max(whole, soonest);
    // The same sound at another pitch is another sound: a chord may be struck from one take.
    const what = `${a.sound}@${a.rate ?? 1}`;
    const last = this.started.get(what);
    if (last !== undefined && Math.abs(last - at) < DEDUPE) return log("deduped");
    this.started.set(what, at);
    const ready = this.drawn.get(a.sound);
    const start = (takes: readonly (AudioBuffer | null)[], at: number) => log(this.start(a, s, takes, at, whole === null ? 0 : at - whole));
    if (ready !== undefined) return start(ready, at);
    void this.takesOf(a.sound).then((takes) => (ctx.currentTime > at + LATE ? log("late") : start(takes, Math.max(at, ctx.currentTime))));
  }

  /** Starts a sound at `at`, `into` seconds on in it. */
  private start(a: SoundAsk, s: AudioSound, takes: readonly (AudioBuffer | null)[], at: number, into: number): SoundOutcome {
    const ctx = this.ctx!;
    const live = takes.filter((t): t is AudioBuffer => t !== null);
    if (live.length === 0) return "missing";
    const k = this.turn.get(a.sound) ?? 0;
    this.turn.set(a.sound, k + 1);
    const src = ctx.createBufferSource();
    src.buffer = live[k % live.length]!;
    const rate = a.rate ?? 1;
    src.playbackRate.value = rate;
    const same = [...this.sounding].filter((v) => v.sound === a.sound);
    if (same.length >= this.mix.voices) this.cut(same[0]!, at);
    const burst = same.filter((v) => v.rate === rate && Math.abs(at - v.at) < BURST.within).length;
    const gain = ctx.createGain();
    const level = dbToGain((a.gain ?? 0) - Math.min(BURST.most, BURST.step * burst));
    gain.gain.value = level;
    if (into > 0) {
      gain.gain.setValueAtTime(0, at);
      gain.gain.linearRampToValueAtTime(level, at + CUT.fade);
    }
    src.connect(gain);
    gain.connect(this.buses![s.bus]);
    if (a.dip !== undefined && a.dip > 0) this.sink(a.dip, at);
    if (a.alone !== undefined) this.leaveAlone(at + a.alone / 1000);
    const voice: Voice = { src, gain, sound: a.sound, rate, at };
    this.sounding.add(voice);
    src.onended = () => this.sounding.delete(voice);
    src.start(at, into * rate);
    return "played";
  }

  /** The beds give way under a sound the game plays itself (game.ts `BedHand`), `after` ms from now. */
  giveWay(dB: number, after = 0): void {
    if (this.ctx !== null && dB > 0) this.sink(dB, this.ctx.currentTime + LEAD + after / 1000);
  }

  /** The beds sink `dB` at `at`, and come back to where the page has them. */
  private sink(dB: number, at: number): void {
    const deep = Math.max(dB, this.hushed, at < this.dipped.until ? this.dipped.dB : 0);
    this.dipped = { dB: deep, until: at + DIP.hold };
    const dip = this.buses!.dip.gain;
    dip.cancelScheduledValues(at);
    dip.setTargetAtTime(dbToGain(-deep), at, DIP.down);
    dip.setTargetAtTime(dbToGain(-this.hushed), at + DIP.hold, DIP.up);
  }

  /** The page's beds stand `dB` down from now on (game.ts `GameAudio.hush`); under a blow that has them lower, once it is over. */
  setHush(dB: number): void {
    if (dB === this.hushed) return;
    const lower = dB > this.hushed;
    this.hushed = dB;
    if (this.ctx === null) return;
    const now = this.ctx.currentTime;
    const at = now < this.dipped.until && dB <= this.dipped.dB ? this.dipped.until : now;
    const dip = this.buses!.dip.gain;
    dip.cancelScheduledValues(at);
    dip.setTargetAtTime(dbToGain(-dB), at, lower ? DIP.hush : DIP.up);
  }

  /** The page's beds come through a wall from now on, or no longer (game.ts `GameAudio.muffled`). */
  setMuffled(behind: boolean): void {
    if (behind === this.behind) return;
    this.behind = behind;
    const to = this.buses?.wall?.frequency;
    if (this.ctx === null || to === undefined) return;
    to.cancelScheduledValues(this.ctx.currentTime);
    to.setTargetAtTime(behind ? WALL.behind : WALL.open, this.ctx.currentTime, behind ? WALL.shuts : WALL.opens);
  }

  /** A sound dies away from `at`, too fast to hear it end and too slowly to click. */
  private cut(v: Voice, at: number): void {
    v.gain.gain.setTargetAtTime(0, at, CUT.fade);
    v.src.stop(at + CUT.over);
    this.sounding.delete(v);
  }

  /** A skip: what sounds stops at once. */
  skip(): void {
    const ctx = this.ctx;
    if (ctx === null) return;
    for (const v of [...this.sounding]) this.cut(v, ctx.currentTime);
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
    const beds = [...this.beds.values()].map((b) => ({ id: b.id, playing: b.playing, error: b.error }));
    return {
      context: this.ctx?.state ?? "none",
      wants: this.wanted[0] ?? null,
      bed: beds.find((b) => b.id === this.wanted[0]) ?? null,
      beds,
      log: drain ? this.entries.splice(0, this.entries.length) : [...this.entries],
      errors: [...this.faults],
    };
  }
}
