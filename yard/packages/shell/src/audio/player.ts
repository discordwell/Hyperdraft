// The shell's sound (asks G5-shell-plays, G5-shell-audio-shape): one audio context, made on the player's first press
// (no page may start sound before one), four buses (master, then music, effects and the interface's, each at the
// game's gain and the player's volume) into a limiter at the game's true peak; a game's sounds drawn in the page by its
// own synth and levelled as the audio report reads them (level.ts), each placed on the audio clock as its cue lands;
// and the beds under each page, crossfaded when the page wants others. It never feeds anything back into the game.
//
// What it plays is what the game's table (game.ts `GameAudio`) names, through pick.ts; install.ts wires it to the store.
// What it asked for and what became of it is its log, which a test reads through `probe` (window.__yard.audio).

import type { AudioBed, AudioSound, Delivered, GameAudio, GameEvent, GameShape, HeardAs, Pressed, Settings, SoundAsk, SoundBus } from "../game.ts";
import type { AudioProbe, SoundLog, SoundOutcome } from "../page.ts";
import { RATE, dbToGain } from "./level.ts";
import type { Asked, Mix } from "./pick.ts";
import { ahead } from "../art/ahead.ts";
import { LOOK_MS, awaited, quiet, toCome } from "../art/coming.ts";
import type { Dip } from "./dips.ts";
import { DIP, turns } from "./dips.ts";
import { givingWay, mixOf, wayGiven } from "./pick.ts";
import { REACH, ceilingCurve, evenGain } from "./ceiling.ts";
import type { Take } from "./takes.ts";
import { Takes } from "./takes.ts";
import { sparing } from "../ui/spare.ts";
import { wakeSound } from "./awake.ts";
import { playThroughRinger } from "./ringer.ts";
import { spread } from "./spread.ts";

/** A bed drawn in the page. */
export type DrawnBed = Extract<AudioBed, { readonly seconds: number }>;
/** One that is a file. */
type FileBed = Extract<AudioBed, { readonly files: readonly string[] }>;

/**
 * What the player makes sound with: the browser's Web Audio (`browserWorld`), or a test's stand-in that records the
 * graph (packages/shell/node/audio-world.ts). A take is played as the world drew it, levelled in place (takes.ts).
 */
export type AudioWorld = {
  /** A new context: on the first press, or before it for a game that draws early. */
  context(): AudioContext;
  /** Has the machine asked for its sound beforehand, so that the page does not stand still for the context. Absent: nothing to ask. */
  wakes?(): Promise<unknown>;
  /** Whether a context made before any press may wait for one with nothing said of it. Absent: it may. */
  waits?(): boolean;
  /** Whether the page was pressed before anything here could hear it: on the title that stands before the script. Absent: it was not. */
  pressed?(): boolean;
  /** Take `variant` of a sound, drawn offline by its own `draw`, mono, `ms` long at `rate`. */
  take(sound: AudioSound, variant: number, rate: number): Promise<AudioBuffer>;
  /** A mono buffer of `length` samples for that take to be laid in again, as it is played. Absent: each stays in the buffer it was drawn in. */
  empty?(sound: AudioSound, variant: number, length: number, rate: number): AudioBuffer;
  /** A drawn bed's loop, drawn offline by its own `draw`, in two channels at `rate`, its tail over its start; what lies past its `seconds` is not played. */
  loop(bed: DrawnBed, rate: number): Promise<AudioBuffer>;
  /** A looping media element for the first of a bed's files the browser plays, or null when it plays none. */
  element(files: readonly string[]): HTMLMediaElement | null;
  /** Resolves when the page waits for none of its pictures: a track's file, megabytes long, is asked for then. `shown`: for none of those it shows, whatever is fetched ahead of it. Absent: at once. */
  calm?(shown?: boolean): Promise<void>;
  /** Whether the page waits for one of its pictures now, or for one it shows. Absent: for none. */
  busy?(shown?: boolean): boolean;
  /** Resolves when none of the pictures of the pages ahead is still to come: the music of a page further on is asked for then. Absent: at once. */
  after?(): Promise<void>;
  /** Resolves when the page has a moment to spare for what nobody waits for yet: a take or a loop is drawn beforehand then. Absent: at once. */
  spare?(): Promise<void>;
};

/** The longest a track waits for the page's pictures, in ms. */
const LONGEST_HUSH = 20_000;
const hushed = (over: Promise<unknown>): Promise<void> => Promise.race([over.then(() => {}), new Promise<void>((go) => setTimeout(go, LONGEST_HUSH))]);

/** A drawing rendered offline in the browser. */
async function offline(draw: (ctx: BaseAudioContext) => void | Promise<void>, seconds: number, channels: number, rate: number): Promise<AudioBuffer> {
  const ctx = new OfflineAudioContext(channels, Math.max(1, Math.ceil(rate * seconds)), rate);
  await spread(ctx, draw);
  return ctx.startRendering();
}

/**
 * Lays what a loop drew past its `seconds` over its start, in place: the round before, still ringing as the next begins.
 * What is left past them is not played. Regression (a game's lead, 2026-12-23): laid in a buffer of its own, a loop of 70 s
 * held the page for up to 150 ms.
 */
export function foldTail(drawn: AudioBuffer, seconds: number): AudioBuffer {
  const length = roundOf(drawn, seconds);
  for (let c = 0; c < drawn.numberOfChannels; c++) {
    const x = drawn.getChannelData(c);
    for (let i = length; i < x.length; i++) x[i % length]! += x[i]!;
  }
  return drawn;
}

/** How many samples of a loop's buffer its round of `seconds` takes. */
export const roundOf = (drawn: AudioBuffer, seconds: number): number => Math.min(drawn.length, Math.round(seconds * drawn.sampleRate));

/** A file's media type by its extension, for `canPlayType`. */
const TYPES: Readonly<Record<string, string>> = { webm: 'audio/webm; codecs="opus"', m4a: 'audio/mp4; codecs="mp4a.40.2"', mp3: "audio/mpeg", ogg: "audio/ogg", wav: "audio/wav" };

/** `left`: the context the page before the script was heard by, if it was (app/early-sound.ts): he pressed for it, and a second one would stand the page still again. */
export function browserWorld(left: () => AudioContext | null = () => null): AudioWorld {
  return {
    context: () => {
      playThroughRinger();
      return left() ?? new AudioContext({ latencyHint: "interactive" });
    },
    wakes: wakeSound,
    // The browser that tells beforehand what it lets sound (Firefox) is the one that warns of a context made too early.
    waits: () => (navigator as { getAutoplayPolicy?: (kind: "audiocontext") => string }).getAutoplayPolicy?.("audiocontext") !== "disallowed",
    pressed: () => navigator.userActivation?.hasBeenActive === true,
    take: (sound, variant, rate) => offline((c) => sound.draw(c, variant), sound.ms / 1000, 1, rate),
    empty: (_sound, _variant, length, sampleRate) => new AudioBuffer({ length, sampleRate, numberOfChannels: 1 }),
    loop: async (bed, rate) => foldTail(await offline((c) => bed.draw(c), bed.seconds + (bed.tail ?? 0), 2, rate), bed.seconds),
    element: (files) => {
      const probe = document.createElement("audio");
      const url = files.find((f) => probe.canPlayType(TYPES[f.split("?")[0]!.split(".").at(-1)!.toLowerCase()] ?? "") !== "");
      if (url === undefined) return null;
      const el = new Audio(url);
      el.loop = true;
      el.preload = "auto";
      return el;
    },
    calm: (shown) => hushed(quiet(shown === true ? toCome : awaited)),
    busy: (shown) => (shown === true ? toCome() : awaited()).length > 0,
    after: () => ahead.done(),
    spare: sparing(window),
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
/** How long the whole page takes to fall silent, and to be heard again, in s. */
const MUTE = { off: 0.012, on: 0.5 } as const;
/** The beds through a wall (game.ts `GameAudio.muffled`): what of them passes it, Hz, and in the open; and how fast it is between them, a time constant, s. */
const WALL = { behind: 480, open: 18_000, opens: 0.12, shuts: 0.2 } as const;
/**
 * The same sound asked for again this soon after itself, at the same pitch, is one of a burst (coins, points, ticks): each
 * stands `step` dB under the one before it, down to `most`, so a burst is no louder than two of them.
 */
const BURST = { within: 0.12, step: 3, most: 9 } as const;
/** How fast a sound cut short dies away (a time constant, s), or one begun part way comes in, and how long it is left to: a wave cut dead clicks. */
const CUT = { fade: 0.012, over: 0.07 } as const;
/** How a sound under way as its replay is skipped goes: as a thing struck rings out, gone within a second or so, so that no press is heard to cut it off (a lead's ask, 2026-12-23). */
const RINGS = { fade: 0.35, over: 2 } as const;
/** How fast a tune comes in at its own beginning, how fast one stops for a sound that wants to be alone, and how fast a layer that `enters` does, s: its first stroke is to be heard whole. */
const TUNE = { in: 0.25, stop: 0.5, enters: 0.03 } as const;

/** A tune heard as it was made, for a game whose pages hear theirs otherwise too: nothing of it is taken away. */
const OPEN: HeardAs = { from: 10, to: 20_000, gain: 0 };
/** How long a tune takes from one way of being heard to the next, s. */
const TURNS = 0.4;
/** What a tune is heard through: two filters each way, so that what is outside is gone and not only less, and its level. */
type Way = { readonly from: readonly BiquadFilterNode[]; readonly to: readonly BiquadFilterNode[]; readonly gain: GainNode };

type Buses = { readonly master: GainNode; readonly music: GainNode; readonly effects: GainNode; readonly ui: GainNode; /** The beds that are no music (`AudioBed.bus`). */ readonly under: GainNode; readonly dip: GainNode; readonly wall: BiquadFilterNode | null };
/**
 * A bed playing: `resume` plays a file bed's element again (and fades it in), after the page was hidden. `loop`: when a
 * drawn loop's round began or will begin, on the audio clock, for a layer of it to join in step, and `at` when it is first
 * heard, which is later for one that begins part way (`AudioBed.begins`). `level`: how loud it
 * stands once it is in. `way`: what a tune is heard through, where a page may hear it otherwise (`GameAudio.heard`).
 */
type BedNow = { readonly id: string; readonly gain: GainNode; stop: (at: number) => void; resume: (() => void) | null; playing: boolean; error: string | null; loop: { readonly from: number; readonly at: number } | null; level: number; way: Way | null };
/** A sound on the clock: what was asked, the take that plays, its bus, and the replay whose cue asked for it (-1: none). */
type Laid = { readonly a: SoundAsk; readonly take: Take; readonly bus: SoundBus; readonly replay: number };
/** One sound playing, or yet to begin: when it begins, the gain it dies away by, and how the beds give way to it. */
type Voice = Laid & { readonly src: AudioBufferSourceNode; readonly gain: GainNode; readonly at: number; readonly dip: Dip | null };
/** A sound asked for whose first take is still being drawn: when its beginning falls, and when it is to be heard. */
type Awaited = { readonly a: SoundAsk; readonly replay: number; begins: number; at: number };
/** Of the cues a press passes over, the one that is heard: its sounds, and how heavy a blow it is. */
type Passed = { readonly asked: readonly Asked[]; readonly d: Delivered<GameEvent>; readonly pace: number; readonly lasts: number; readonly way: number };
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

/** When a sound that was to begin at `at` does once the replay is pressed on (`Pressed`); null for one of the part passed over. */
function hurried(a: SoundAsk, at: number, now: number, { over, by }: Pressed): number | null {
  const lands = (a.lands ?? 0) / (a.rate ?? 1) / 1000, left = at + lands - now - over / 1000;
  return left <= 0 ? null : now + left / (a.real === true ? 1 : by) - lands;
}

/**
 * Loads the element inside a press without its file, so that it may play outside one later and nothing is fetched now:
 * Chrome reads the first 100 KB of a file on any `load()`, whatever `preload` says.
 */
function touch(m: Media): void {
  if (m.held !== null) return;
  m.held = m.el.src;
  m.el.removeAttribute("src");
  m.el.load?.();
}

/** Gives the element its file, which begins to come; again, where it did not come before: such an element asks for nothing by itself any more. */
function ask(m: Media): void {
  m.asked = true;
  if ((m.el.error ?? null) !== null) m.held ??= m.el.src;
  if (m.held !== null) m.el.src = m.held;
  m.held = null;
  m.el.preload = "auto";
}

/** So long after its file did not come does a bed ask for it again, s, one time after the other. After the last it is named, and each press asks once more. */
const AGAIN = [1, 4, 15, 40] as const;

/** `HTMLMediaElement.HAVE_ENOUGH_DATA`: at the pace its file comes it will play through. */
const ENOUGH = 4;

/**
 * Whether more of an element's file is on its way: `NETWORK_LOADING`, or `NETWORK_NO_SOURCE` with no fault, as it stands for
 * a moment after it was given one. Of one that plays WebKit says no before all of it is here.
 */
const loads = (el: HTMLMediaElement): boolean => el.networkState === 2 || (el.networkState === 3 && el.error === null);

/** Whether a file nobody has heard anything of is on its way. */
const comes = (m: Media): boolean => m.asked && loads(m.el) && !(m.el.currentTime > 0);

/** Stops the file of an element. The browser keeps what is here. */
function drop(m: Media): void {
  m.asked = false;
  touch(m);
}

/** The same where it is on its way and nobody has heard anything of it. */
function letGo(m: Media): void {
  if (comes(m)) drop(m);
}

/** Comes once `is` holds, looked at every tenth of a second. */
async function once(is: () => boolean): Promise<void> {
  while (!is()) await new Promise<void>((on) => void setTimeout(on, LOOK_MS));
}

export class AudioPlayer<G extends GameShape = GameShape> {
  private readonly audio: GameAudio<G>;
  /** Whether the game's music is files. What it draws ahead may then be one too, kept whole as a loop: only its `draw` knows. */
  private readonly files: boolean;
  private readonly world: AudioWorld;
  private readonly mix: Mix;
  private settings: Settings;
  private ctx: AudioContext | null = null;
  /** The context made before the press that wakes it (`GameAudio.early`). */
  private made: AudioContext | null = null;
  private buses: Buses | null = null;
  private readonly takes: Takes;
  private readonly started = new Map<string, number>();
  private readonly sounding = new Set<Voice>();
  /** Asked for and still being drawn: a press moves these as it does those on the clock. */
  private readonly awaited = new Set<Awaited>();
  private passing: Passed | null = null;
  /** What the beds give way to, now and to come (dips.ts). */
  private dips: readonly Dip[] = [];
  /** How far they stand down whatever sounds, dB, for as long as the page asks for it (game.ts `GameAudio.hush`). */
  private hushed = 0;
  /** Whether they are heard through a wall (game.ts `GameAudio.muffled`). */
  private behind = false;
  private wanted: readonly string[] = [];
  private soon: readonly string[] = [];
  private fetched: readonly string[] = [];
  /** Whether something is being fetched or drawn ahead of its page. */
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
  /** The beds that only stand in for others while those are drawn. */
  private readonly pieces: ReadonlySet<string>;
  /** How often each bed that begins now here, now there (`AudioBed.begins`) has begun. */
  private readonly begun = new Map<string, number>();
  private readonly media = new Map<string, Media | null>();
  /** The page is hidden: its sound is stopped until it shows again (`shown`). */
  private hidden = false;
  private lastSnap = -1;
  private readonly entries: SoundLog[] = [];
  private readonly faults: string[] = [];

  constructor(audio: GameAudio<G>, world: AudioWorld, settings: Settings) {
    this.audio = audio;
    this.files = Object.values(audio.beds).some((b) => "files" in b);
    this.pieces = new Set(Object.values(audio.beds).flatMap((b) => ("files" in b || b.meanwhile === undefined ? [] : [b.meanwhile])));
    this.world = world;
    this.mix = mixOf(audio.mix);
    this.takes = new Takes(audio.sounds, world, this.mix, (why) => this.noteError(why));
    this.settings = settings;
  }

  /** The first press makes the context, or wakes the one that waits for it; a later one resumes a context the system suspended. Safe on every press. */
  unlock(): void {
    if (this.ctx !== null) {
      if (this.ctx.state !== "running") void this.ctx.resume();
      this.takes.again();
      // A file bed the browser refused to start outside a press (iOS: "NotAllowedError") starts on this one, and a loop
      // that could not be drawn is drawn again.
      for (const bed of [...this.beds.values()]) {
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
    this.buses = { master, music: gain(wall ?? dip), effects: gain(master), ui: gain(master), under: gain(wall ?? dip), dip, wall };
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
    void this.drawn();
  }

  /**
   * As the first press, for one the page had before its sound could hear it. Comes once the page is heard: where the
   * browser asks for a press of its own (Safari), not before the next. Regression (measured, 2026-12-24): on a slow line
   * he presses the title seconds before the script stands, and the story was silent until he pressed again.
   */
  async wake(): Promise<void> {
    await this.world.spare?.();
    if (this.ctx !== null || !this.settings.sound) return;
    try {
      this.made ??= this.world.context();
      await this.made.resume();
    } catch {
      // The next press makes it, and says what is wrong.
      return;
    }
    if (this.ctx === null) this.unlock();
  }

  /** Comes once every take of every sound is drawn, beforehand, so that none is late when it is first asked for. */
  async drawn(): Promise<void> {
    await this.takes.hands();
    await this.takes.drawn();
  }

  setSettings(s: Settings): void {
    if (s === this.settings) return;
    this.settings = s;
    this.applyVolumes();
  }

  /** Whether the player has the music on (game.ts `BedHand.music`). */
  hasMusic(): boolean {
    return this.volume("music") > 0;
  }

  private volume(bus: SoundBus | "music"): number {
    if (!this.settings.sound) return 0;
    return bus === "music" ? this.settings.music : this.settings.effects;
  }

  /** How loud the whole page was last told to be; null: it has not been heard yet. */
  private master: number | null = null;
  /**
   * Off is off at once, whatever still rings, and only so soft that it does not click; on again the page's sound comes in from nothing, for its
   * loops have gone on unheard and would jump in at full height (the owner, 2026-12-27: "it needs to have a mute button").
   */
  private setMaster(to: number): void {
    const { gain } = this.buses!.master, was = this.master, now = this.ctx!.currentTime;
    if (was === to) return;
    this.master = to;
    if (was === null) return void (gain.value = to);
    gain.cancelScheduledValues(now);
    gain.setValueAtTime(gain.value, now);
    gain.linearRampToValueAtTime(to, now + (to === 0 ? MUTE.off : MUTE.on));
  }

  private applyVolumes(): void {
    const b = this.buses;
    if (b === null) return;
    const g = this.mix.gain;
    this.setMaster(this.settings.sound ? dbToGain(g.master) : 0);
    b.music.gain.value = dbToGain(g.music) * this.settings.music;
    b.effects.gain.value = dbToGain(g.effects) * this.settings.effects;
    b.under.gain.value = dbToGain(g.music) * this.settings.effects;
    b.ui.gain.value = dbToGain(g.ui) * this.settings.effects;
  }

  // -------------------------------------------------------------------------
  // Beds

  /**
   * The beds the page wants (pick.ts `bedsWanted`), those to have ready, how its tunes are heard, and the files to fetch.
   * Before the first press they wait. One that goes out with the page before is heard to its end as it was.
   */
  setBeds(ids: readonly string[], soon: readonly string[] = [], heard: HeardAs | null = null, fetched: readonly string[] = []): void {
    this.soon = soon;
    this.fetched = fetched;
    const turned = heard?.from !== this.heard?.from || heard?.to !== this.heard?.to || heard?.gain !== this.heard?.gain;
    this.heard = heard;
    if (turned) for (const [id, bed] of this.beds) if (bed.way !== null && ids.includes(id)) this.hear(bed.way, TURNS);
    if (ids.length === this.wanted.length && ids.every((id, i) => id === this.wanted[i])) return this.getReady();
    this.wanted = ids;
    this.over = new Set(ids.filter((id) => this.over.has(id)));
    if (this.ctx === null) void this.drawEarly();
    this.layBeds();
  }

  /**
   * What sound comes out of, the interface's sounds, then the page's loops, then all the others, while nobody has pressed
   * anything yet, but for a game that must not (`GameAudio.early`). The browser asks the machine for its sound as the first context is made, and the page
   * stands still until the answer comes, 40 to 50 ms here: on the press, that froze whatever it did under the player's hand
   * (a game's lead, 2026-12-23).
   */
  private async drawEarly(): Promise<void> {
    if (this.audio.early === false || !this.settings.sound) return;
    // Before the page has all its pictures: he may press sooner, and the press makes the context itself then.
    await this.world.wakes?.();
    await this.world.calm?.();
    await this.world.spare?.();
    if (this.ctx === null && this.made === null && this.world.waits?.() !== false)
      try {
        this.made = this.world.context();
        // Where the browser lets a page sound before any press, it would run from here on.
        void this.made.suspend();
      } catch {
        // The press makes it, and says what is wrong.
      }
    await this.takes.hands();
    for (const id of this.wanted) {
      const bed: AudioBed | undefined = this.audio.beds[id];
      if (this.ctx === null && bed !== undefined && !("files" in bed) && bed.live === undefined) await this.loopOf(id, bed).done;
    }
    void this.drawn();
  }

  /**
   * Fades out what the page does not want and starts what it does. A drawn loop takes a moment to draw, and a file one to
   * come: the last page's ground goes on until this page's is heard, so no page falls silent, unless it was not heard
   * itself; its tunes go at once, whatever is still to come, but for one that stays (`AudioBed.stays`). Regression (a
   * game's lead, 2026-12-23): a file counted as there before it played, and on a slow line the music was gone while the
   * next was still on its way.
   */
  private layBeds(): void {
    if (this.ctx === null) return;
    const [ground] = this.wanted;
    // Asked for before what it stands in for, so that it is drawn first.
    const piece = this.meanwhile(ground), short = piece !== null && this.isDrawn(piece) ? piece : null;
    const drawn = new Set(this.wanted.filter((id) => this.beds.has(id) || this.over.has(id) || this.isDrawn(id)));
    // A layer drawn before the loop it lies on waits for it.
    const there = new Set([...drawn].filter((id) => drawn.has(this.under(id) ?? id)));
    const heard = this.beds.get(this.ground ?? "")?.playing === true;
    const kept = ground === undefined || !heard || (there.has(ground) && !this.isComing(ground)) || (short !== null && short !== this.ground) ? null : this.ground;
    const tunes = this.wanted.slice(1);
    const tuneComes = tunes.length > 0 && !tunes.some((id) => there.has(id) && !this.isComing(id));
    for (const id of [...this.beds.keys()]) if (!this.wanted.includes(id) && id !== kept && !(tuneComes && this.stays(id))) this.endBed(id, this.mix.crossfadeMs / 1000);
    if (kept === null) {
      this.ground = short ?? ground ?? null;
      if (short !== null && !this.beds.has(short)) this.startBed(short, this.audio.beds[short]);
    }
    for (const id of this.wanted) if (there.has(id) && !this.beds.has(id) && !this.over.has(id)) this.startBed(id, this.audio.beds[id]);
    // One the browser cannot play at all keeps nothing waiting.
    if (kept !== null && ground !== undefined && there.has(ground) && !this.isComing(ground)) return this.layBeds();
    this.sinkGround();
    this.getReady();
  }

  /** What is heard while the page's ground is still being drawn (`AudioBed.meanwhile`): a short piece of it, drawn in a moment. Null: it has none, or is there itself, or what is heard has the same piece and so is of the same place: that goes on. */
  private meanwhile(ground: string | undefined): string | null {
    const piece = this.pieceOf(ground);
    return piece === null || this.over.has(ground!) || this.beds.has(ground!) || this.loops.get(ground!)?.buffer != null || (this.beds.get(this.ground ?? "")?.playing === true && this.pieceOf(this.ground) === piece) ? null : piece;
  }
  private pieceOf(id: string | null | undefined): string | null {
    const bed: AudioBed | undefined = this.audio.beds[id ?? ""];
    return bed === undefined || "files" in bed ? null : (bed.meanwhile ?? null);
  }

  private stays(id: string): boolean {
    const bed: AudioBed | undefined = this.audio.beds[id];
    return bed !== undefined && "files" in bed && bed.stays === true && this.beds.get(id)?.playing === true;
  }

  /** Whether a file is only to be fetched ahead: the page names it (`GameAudio.fetches`) and does not play it. */
  private isAhead(id: string): boolean {
    return this.fetched.includes(id) && !this.wanted.includes(id);
  }

  /** Whether more of a file this page plays is on its way. */
  private lacks(): boolean {
    return this.wanted.some((id) => {
      const el = this.beds.get(id)?.error === null ? this.media.get(id)?.el : undefined;
      return el !== undefined && (el.readyState < ENOUGH || loads(el));
    });
  }

  /** What the pages ahead will want and is not here, once this page's own are heard: the files the page names first, then the loops (`GameAudio.soon`). */
  private nextAhead(): string | null {
    if (this.ctx === null || this.wanted.some((id) => this.isComing(id))) return null;
    const file = this.hidden || !this.settings.sound ? undefined : this.fetched.find((id) => {
      const bed: AudioBed | undefined = this.audio.beds[id], had = this.media.get(id);
      return bed !== undefined && "files" in bed && this.isAhead(id) && had !== null && had?.asked !== true;
    });
    if (file !== undefined) return file;
    if (!this.wanted.every((id) => this.beds.has(id) || this.over.has(id))) return null;
    return this.soon.find((id) => {
      const bed: AudioBed | undefined = this.audio.beds[id];
      return bed !== undefined && !("files" in bed) && !this.loops.has(id);
    }) ?? null;
  }

  /**
   * Has it come or drawn, one after another. In a game whose music is files, only while the page's own is here and nothing
   * one is to see on the pages ahead is still to come: a track is as long on the line as a dozen pictures. Regression (a
   * first visit, filmed 2026-12-23): the first fight's bed, 4 MB, was asked for as the fight opened, and nothing was heard
   * for 4.5 s.
   */
  private getReady(): void {
    if (this.ahead || this.nextAhead() === null) return;
    this.ahead = true;
    void (async () => {
      for (let id = this.nextAhead(); id !== null; id = this.nextAhead()) {
        if (this.files) {
          await once(() => !this.lacks());
          await this.world.after?.();
          if (this.lacks()) continue;
        }
        const bed = this.audio.beds[id]!;
        if (!("files" in bed)) {
          await this.world.spare?.();
          if (this.nextAhead() === id) await this.loopOf(id, bed).done;
          continue;
        }
        const m = this.nextAhead() === id ? this.mediaOf(id, bed.files) : null;
        if (m === null) continue;
        await this.bring(m, bed, () => this.isAhead(id!), () => ask(m));
        if (!this.wanted.includes(id) && !this.isAhead(id)) letGo(m);
      }
      this.ahead = false;
    })();
  }

  /**
   * Brings a file nobody has heard anything of, for as long as it `wants` to come: once the page waits for no picture, and
   * whenever it waits for one again the file is let go and asked for anew after it. Touched inside a press, the element may
   * play outside one (iOS). `begin` asks for it. Regression (the kit, 2026-12-22): the first press opened a page of pictures
   * and started a track of 2.5 MB beside them, half a minute of the owner's line. One that says what comes before it
   * (`AudioBed.after`) waits for that and for what the page shows. Regression (a first visit filmed on that line,
   * 2026-12-24): it waited for the pictures of every page of the story and of the one after, and for 27 s there was no music.
   */
  private async bring(m: Media, { after }: FileBed, wants: () => boolean, begin: () => void): Promise<void> {
    /** Not once the page has waited its longest: the picture may never come. */
    let patient = true;
    const shown = after !== undefined, yields = () => patient && comes(m) && this.world.busy?.(shown) === true;
    while (wants()) {
      if (yields()) letGo(m);
      if (!m.asked) {
        touch(m);
        if (after !== undefined) await hushed(after());
        await this.world.calm?.(shown);
        patient = this.world.busy?.(shown) !== true;
        if (!wants()) return;
      }
      begin();
      await once(() => !wants() || !comes(m) || yields());
      if (!comes(m)) return;
    }
  }

  /** Whether a bed's file is still on its way: neither heard yet nor refused. The beds are laid again once it is either. */
  private isComing(id: string): boolean {
    const bed: AudioBed | undefined = this.audio.beds[id], now = this.beds.get(id);
    return bed !== undefined && "files" in bed && !this.over.has(id) && !(now?.playing === true || (now !== undefined && now.error !== null));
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

  /** How loud a bed stands: as loud as it says it is, and the ground lower where a tune is over it. */
  private levelOf(id: string | null): number {
    const own = id === null ? 0 : (this.audio.beds[id]?.level ?? 0);
    return dbToGain(own - ((id === this.ground || id === this.wanted[0]) && this.wanted.length > 1 ? this.mix.groundUnder : 0));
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
    if (bed === undefined || "files" in bed || bed.live !== undefined) return true;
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

  /** Fades a bed out over `fade` seconds, and lets the file of one that nobody has heard go. The next tune begins once a tune is gone. */
  private endBed(id: string, fade: number): void {
    const now = this.ctx!.currentTime;
    const old = this.beds.get(id)!;
    this.beds.delete(id);
    const out = now + fade;
    if (id !== this.ground && old.playing && (old.loop?.at ?? 0) <= now) this.tunesFrom = Math.max(this.tunesFrom, out);
    old.gain.gain.cancelScheduledValues(now);
    old.gain.gain.setValueAtTime(old.gain.gain.value, now);
    old.gain.gain.linearRampToValueAtTime(0, out);
    old.stop(out);
    const m = this.media.get(id);
    if (!old.playing && m != null) letGo(m);
  }

  /** The page's beds are over, whatever plays gone within `over` ms (game.ts `BedHand`). */
  endBeds(over: number): void {
    this.over = new Set(this.wanted);
    if (this.ctx === null) return;
    for (const id of [...this.beds.keys()]) this.endBed(id, over / 1000);
    this.getReady();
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

  /** A drawn bed's loop, drawn once; past `GameAudio.loopsKept` of them, the one longest unasked for is let go. */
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
      done: this.takes.hands().then(() => this.world.loop(bed, bed.rate ?? RATE)).then(
        (b) => void (loop.buffer = b),
        (e: unknown) => void (loop.error = String(e)),
      ),
    };
    this.loops.set(id, loop);
    // Short pieces take no room of a whole one: each kind has its own.
    const kind = this.pieces.has(id), its = [...this.loops.keys()].filter((x) => this.pieces.has(x) === kind);
    for (const old of its) if ([...this.loops.keys()].filter((x) => this.pieces.has(x) === kind).length > (this.audio.loopsKept ?? LOOPS_KEPT) && !this.wanted.includes(old) && !this.soon.includes(old) && !this.beds.has(old)) this.loops.delete(old);
    return loop;
  }

  private startBed(id: string, bed: AudioBed | undefined): void {
    const ctx = this.ctx!;
    const fade = this.mix.riseMs / 1000;
    const gain = ctx.createGain();
    gain.gain.value = 0;
    const tune = id !== this.wanted[0] && id !== this.ground;
    const noise = bed?.bus === "effects";
    const way = tune && !noise ? this.wayIn() : null;
    gain.connect(way?.from[0] ?? this.buses![noise ? "under" : "music"]);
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
      if (el.paused && bed.goesOn !== true) el.currentTime = 0;
      m.source.disconnect();
      m.source.connect(gain);
      now.stop = (at) => {
        m.pause = setTimeout(
          () => {
            m.pause = null;
            el.pause();
            // One heard, and gone before all of it was here: the line is for the page that stands.
            if (loads(el) && bed.goesOn !== true) drop(m);
          },
          Math.max(0, (at - ctx.currentTime) * 1000) + 50,
        );
      };
      // A start cut short because the next bed took its place (the browser rejects a play() its pause() interrupted) is
      // no fault: the bed it gave way to is the page's. Regression (the join of block world's two lines, 2026-12-13): NEW
      // RUN, then START within the crossfade, logged "bed home: AbortError: The play() request was interrupted by a call
      // to pause()". Nor is one cut short because the page was hidden, which plays again as the page shows (`shown`).
      // Regression (2026-12-23): it was held for broken, and a page hidden while its track still loaded had no music from
      // then on.
      let tries = 0, missed = 0;
      const wants = () => this.beds.get(id) === now && !now.playing && now.error === null && !this.hidden;
      const brings = () => void this.bring(m, bed, wants, () => now.resume?.());
      // A line that breaks for a moment, or a server that begins anew, is no fault of the file's. Regression (2026-12-24, one
      // who played the hosted page): two tracks that did not come once were silent from then on, named as of a kind the
      // browser does not play.
      const again = () => {
        now.playing = false;
        const wait = AGAIN[missed++];
        if (wait !== undefined) return void setTimeout(() => {
          if (wants()) brings();
        }, wait * 1000);
        now.error = `its file did not come, asked for ${missed} times (${el.src})`;
        if (missed === AGAIN.length + 1) this.noteError(`bed ${id}: ${now.error}`);
        this.layBeds();
      };
      // One that breaks off while it plays.
      el.onerror = () => {
        if (this.beds.get(id) === now && now.playing) again();
      };
      now.resume = () => {
        const mine = ++tries;
        ask(m);
        void el.play().then(
          () => {
            if (this.beds.get(id) !== now) return;
            missed = 0;
            fadeIn();
            this.layBeds();
          },
          (e: unknown) => {
            if (this.beds.get(id) !== now || this.hidden || mine !== tries || !m.asked) return;
            if ((el.error ?? null) !== null) return again();
            fail(String(e));
            this.layBeds();
          },
        );
      };
      // A bed wanted while the page is hidden starts when it shows again (`shown`).
      brings();
      return;
    }
    if (bed.live !== undefined) {
      const at = tune ? Math.max(ctx.currentTime, this.tunesFrom) : ctx.currentTime;
      now.stop = bed.live(ctx, gain, at);
      now.loop = { from: at, at };
      return fadeIn(at, tune ? TUNE.in : fade);
    }
    const loop = this.loopOf(id, bed);
    if (loop.buffer === null) {
      this.loops.delete(id);
      now.resume = () => {
        this.beds.delete(id);
        this.layBeds();
      };
      return fail(loop.error ?? "not drawn");
    }
    const src = ctx.createBufferSource();
    src.buffer = loop.buffer;
    src.loop = true;
    src.loopEnd = roundOf(loop.buffer, bed.seconds) / loop.buffer.sampleRate;
    src.connect(gain);
    now.stop = (until) => src.stop(until + 0.05);
    const under = bed.layerOf === undefined ? null : (this.beds.get(bed.layerOf)?.loop ?? null);
    // A layer that enters is in step by its beat, and begins at its beginning. What goes out meanwhile is in step with it
    // too: a game that fades slowly (2.6 s, in one) does not keep it waiting, only a sound that wants to be alone does.
    if (under !== null && bed.enters !== undefined) {
      const beats = Math.ceil((Math.max(ctx.currentTime + TUNE.stop, under.at, this.aloneUntil) - under.from) / bed.enters - 1e-6);
      const at = under.from + beats * bed.enters;
      const into = this.beginsAt(id, bed);
      now.loop = { from: at - into, at };
      src.start(at, into);
      return fadeIn(at, TUNE.enters);
    }
    const at = under !== null ? Math.max(ctx.currentTime, under.at) : tune ? Math.max(ctx.currentTime, this.tunesFrom) : ctx.currentTime;
    now.loop = under ?? { from: at - this.beginsAt(id, bed), at };
    src.start(at, (at - now.loop.from) % bed.seconds);
    fadeIn(at, tune && at === now.loop.at ? TUNE.in : fade);
  }

  /** Where in itself a drawn bed begins this time, s (`AudioBed.begins`). */
  private beginsAt(id: string, bed: DrawnBed): number {
    if (bed.begins === undefined || bed.begins.length === 0) return 0;
    const n = this.begun.get(id) ?? 0;
    this.begun.set(id, n + 1);
    return bed.begins[n % bed.begins.length]!;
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

  /**
   * A cue as it lands, with the sounds the table asks of it (pick.ts `soundsOf`): each placed on the audio clock,
   * `lateMs` earlier for a frame that delivered the cue late. A skipped cue ends what sounds (`skip`). `pace`: how long a
   * ms at Normal lasts as the replay plays now, half of one at Fast, for a sound that is not `real`. Regression (a game's
   * lead, 2026-12-23): a sound laid behind a blow (`SoundAsk.after`) came, at Fast, as the next thing had begun.
   * `lasts`: how long the cue lasts as the replay plays now, by the page's clock, for a sound that is to land as it ends.
   */
  onCue(d: Delivered<GameEvent>, asked: readonly Asked[], lateMs: number, pace = 1, lasts = d.dur): void {
    if (d.snap && d.replay !== this.lastSnap) {
      this.lastSnap = d.replay;
      this.skip();
    }
    const given = givingWay(asked, d.beats, this.mix, (sound) => (this.audio.sounds[sound] as AudioSound | undefined)?.bus === "effects");
    if (d.passed === true) return this.passes({ asked: given, d, pace, lasts, way: wayGiven(d.beats) });
    for (const a of given) this.ask(a, d, lateMs, pace, lasts);
  }

  /**
   * Of all the cues a press passes over at once one is heard, as the page gets past them: the heaviest blow, or with none
   * among them the last that has a sound. All of them together were one crash.
   */
  private passes(p: Passed): void {
    if (p.asked.length === 0) return;
    const had = this.passing, wins = had === null || p.way >= had.way, unheard = wins ? had : p;
    for (const a of unheard?.asked ?? []) this.ask(a, { ...unheard!.d, snap: true }, 0, 1, 0);
    if (!wins) return;
    this.passing = p;
    if (had === null)
      queueMicrotask(() => {
        const { asked, d, pace, lasts } = this.passing!;
        this.passing = null;
        for (const a of asked) this.ask(a, d, 0, pace, lasts);
      });
  }

  /**
   * A press hurried a replay, or passed over a part of it (game.ts `Pressed`): what its cues have laid ahead on the audio
   * clock comes as much sooner, and what was to be heard in the part passed over is not. Regression (a game's lead,
   * 2026-12-23): a train stopped by a press was heard to puff on. So with a sound that is still being drawn: asked for by
   * the blow and hurried by the next press, a crash was heard half a second after it was seen.
   */
  onPress(p: Pressed): void {
    const now = this.ctx?.currentTime ?? 0;
    for (const v of [...this.sounding]) {
      if (v.replay !== p.replay || v.at <= now) continue;
      const begins = hurried(v.a, v.at, now, p);
      this.drop(v);
      if (begins !== null) this.lay(v, Math.max(now, begins), Math.max(0, now - begins));
    }
    for (const w of [...this.awaited]) {
      if (w.replay !== p.replay || w.at <= now) continue;
      const begins = hurried(w.a, w.begins, now, p);
      if (begins === null) this.forget(w);
      else [w.begins, w.at] = [begins, Math.max(now, begins)];
    }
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
    void this.takes.asked(a.sound).then(() => this.onTouch(a));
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
    const begins = a.lands === undefined ? soonest + ((a.after ?? 0) * (a.real === true ? 1 : pace)) / 1000 : ctx.currentTime + LEAD - late + (lasts - a.lands / (a.rate ?? 1)) / 1000;
    const at = Math.max(begins, soonest);
    // The same sound at another pitch is another sound: a chord may be struck from one take.
    const what = `${a.sound}@${a.rate ?? 1}`;
    const last = this.started.get(what);
    if (last !== undefined && Math.abs(last - at) < DEDUPE) return log("deduped");
    this.started.set(what, at);
    const start = (at: number, begins: number) => {
      const take = this.takes.next(a.sound);
      if (take === null) return log("missing");
      this.lay({ a, take, bus: s.bus, replay: d.replay }, at, a.lands === undefined ? 0 : at - begins);
      log("played");
    };
    if (this.takes.has(a.sound)) return start(at, begins);
    const w: Awaited = { a, replay: d.replay, begins, at };
    this.awaited.add(w);
    void this.takes.asked(a.sound).then(() => {
      if (!this.awaited.delete(w)) return log("snap");
      if (ctx.currentTime > w.at + LATE) return log("late");
      start(Math.max(w.at, ctx.currentTime), w.begins);
    });
  }

  /** Starts a sound at `at`, `into` seconds on in it. */
  private lay({ a, take, bus, replay }: Laid, at: number, into: number): void {
    const ctx = this.ctx!;
    const src = ctx.createBufferSource();
    src.buffer = take.buffer;
    const rate = a.rate ?? 1;
    src.playbackRate.value = rate;
    const same = [...this.sounding].filter((v) => v.a.sound === a.sound);
    if (same.length >= this.mix.voices) this.cut(same[0]!, at);
    const burst = same.filter((v) => (v.a.rate ?? 1) === rate && Math.abs(at - v.at) < BURST.within).length;
    const gain = ctx.createGain();
    const level = dbToGain((a.gain ?? 0) + take.dB - Math.min(BURST.most, BURST.step * burst));
    gain.gain.value = level;
    if (into > 0) {
      gain.gain.setValueAtTime(0, at);
      gain.gain.linearRampToValueAtTime(level, at + CUT.fade);
    }
    src.connect(gain);
    gain.connect(this.buses![bus]);
    const dip = a.dip !== undefined && a.dip > 0 ? this.sink(a.dip, at, a.dipFor) : null;
    if (a.alone !== undefined) this.leaveAlone(at + a.alone / 1000);
    const voice: Voice = { a, take, bus, replay, src, gain, at, dip };
    this.sounding.add(voice);
    src.onended = () => this.sounding.delete(voice);
    src.start(at, into * rate);
  }

  /** The beds give way under a sound the game plays itself (game.ts `BedHand`), `after` ms from now, for `ms`. */
  giveWay(dB: number, after = 0, ms?: number): void {
    if (this.ctx !== null && dB > 0) this.sink(dB, this.ctx.currentTime + LEAD + after / 1000, ms);
  }

  /** The beds sink `dB` at `at`, stay so for `ms`, and come back to where the page has them. */
  private sink(dB: number, at: number, ms = 1000 * DIP.hold): Dip {
    const dip: Dip = { dB, at, until: at + ms / 1000 }, now = this.ctx!.currentTime;
    this.dips = [...this.dips.filter((d) => d.until > now), dip];
    this.layDips(at);
    return dip;
  }

  /** Lays anew what the beds do from `from` on, where the page asked for `was` dB of quiet until then. */
  private layDips(from: number, was = this.hushed): void {
    const dip = this.buses!.dip.gain;
    dip.cancelScheduledValues(from);
    for (const t of turns(this.dips, from, this.hushed, was)) dip.setTargetAtTime(dbToGain(-t.dB), t.at, t.tc);
  }

  /** The page's beds stand `dB` down from now on (game.ts `GameAudio.hush`); under a blow that has them lower, once it is over. */
  setHush(dB: number): void {
    if (dB === this.hushed) return;
    const was = this.hushed;
    this.hushed = dB;
    if (this.ctx !== null) this.layDips(this.ctx.currentTime, was);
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

  /** A sound dies away from `at`, too fast to hear it end and too slowly to click, or as `how` says. */
  private cut(v: Voice, at: number, how: { readonly fade: number; readonly over: number } = CUT): void {
    v.gain.gain.setTargetAtTime(0, at, how.fade);
    v.src.stop(at + how.over);
    this.sounding.delete(v);
  }

  /** A sound yet to begin never does, and the beds do not give way for it. */
  private drop(v: Voice): void {
    v.src.stop(this.ctx!.currentTime);
    this.sounding.delete(v);
    this.started.delete(`${v.a.sound}@${v.a.rate ?? 1}`);
    if (v.dip === null) return;
    this.dips = this.dips.filter((d) => d !== v.dip);
    this.layDips(v.dip.at);
  }

  /** A sound still being drawn is not to be heard any more. */
  private forget(w: Awaited): void {
    this.awaited.delete(w);
    this.started.delete(`${w.a.sound}@${w.a.rate ?? 1}`);
  }

  /** A skip: what sounds rings out, whole for a game that asks so (`AudioMix.ringOn`); what is yet to begin is not heard. */
  skip(): void {
    const now = this.ctx?.currentTime ?? 0;
    for (const v of [...this.sounding]) {
      if (v.at > now) this.drop(v);
      else if (!this.mix.ringOn) this.cut(v, now, RINGS);
    }
    for (const w of [...this.awaited]) if (w.at > now) this.forget(w);
  }

  // -------------------------------------------------------------------------
  // What a test reads.

  noteError(e: string): void {
    // Each once: what is asked for again at every press may fail at every press.
    if (this.faults.length < 100 && !this.faults.includes(e)) this.faults.push(e);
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
