/**
 * Draws, levels, mixes and plays: loaded with the person's first press (`index.ts`). Voices go through one bus and the rooms
 * through another, which gives way a little under a big blow, into a limiter. What is drawn is drawn when the page is idle, one
 * thing at a time, and off its main thread but for the setting up.
 */
import { LADDER, levelOf, type Rung } from './ladder';
import { loudness } from './loud';
import { Synth, seedOf } from './synth';
import type { Band } from './band';
import { PASSING, type Cue, type Palette, type Place, type Room, type Voice } from './types';

/** The last gain: how loud the greatest blow leaves the page, LUFS over its loudest 0.4 s. Everything else hangs from this one number. */
export const LOUD = -10.5;
/** One step of a voice's level (`ladder.ts`) is this many dB. */
const SPREAD = 1.25;
/** A place of level -14, its whole round: the levels of places lie half a dB apart, and the one a match is played in (-18) is heard 10 dB under what the hand does and 22 under a common blow. */
const PLACE = -36.5, PLACE_LEVEL = -14, PLACE_SPREAD = 0.5;
/** Of itself a voice's peak may stand this far over its loudest 0.4 s. A front that is sharper is rounded, and the body of the
 * blow comes up; by more than `DRIVEN` dB it would only be noise. The rounding begins at `KNEE` of the peak. What the hand does is
 * over in 50 ms: it needs more, and is far from the ceiling (buttons and cards were heard 3 to 6 dB under what their level asked). */
const CREST = 13, SOFT_CREST = 16, DRIVEN = 9, KNEE = 0.45;
/** Nothing leaves the page higher than this, dBFS. */
const CEILING = -1.5;
/** One channel is heard from two loudspeakers. */
const BOTH = 3;
const RATE = 48_000;
/** A room has nothing above 16 kHz worth the memory. */
const ROOM_RATE = 32_000;
const TAIL = 3;
/** The last moment of a voice goes to nothing, so that a cut ring does not click. */
const FADE_MS = 5;
/** The same voice again within this is the same one; these come with every card and every place the pointer passes. */
const ONCE = 0.04;
const ONCE_PASSING: Record<string, number> = { over: 0.07, aim: 0.11 };
/** A voice is all but gone after this part of its length: the rest is its tail. */
const BODY = 0.7;
/** Theirs is as audible as yours: a breath softer, no more, dB. */
const THEIRS = -1;
const ROOM_IN = 3, ROOM_OUT = 1.4;
const DIP = { from: LADDER.blow, by: -5, down: 0.02, hold: 0.18, up: 0.5 } as const;
/** So far the music steps back under a great blow, and under the one that ends the match, dB. */
const BACK = 5, BACK_ENDS = 9;
const ROOMS_KEPT = 4;
const SLICE_MS = 5;
/** What was not there when it was asked for is heard up to this much after its moment. Later is too late; but the first press of all waits for the browser to open the loudspeaker. */
const OWED_MS = 120, OWED_FIRST_MS = 280;
/** Where a game has the one and not the other: a blow in four weights is one voice, louder and softer. */
const LIGHTER = SPREAD * (LADDER.light - LADDER.blow), GREATER = SPREAD * (LADDER.great - LADDER.blow);
const INSTEAD: Record<string, readonly (readonly [voice: string, gain: number])[]> = {
  graze: [['hit', LIGHTER]], slam: [['hit', GREATER]], hurt: [['slam', 0], ['hit', GREATER]],
};

export const gainOf = (db: number): number => 10 ** (db / 20);

/** How loud a voice is meant to be heard, and a room: LUFS. */
export const askedOf = (level: Rung | number): number => LOUD + SPREAD * levelOf(level);
export const askedOfRoom = (level: number): number => PLACE + PLACE_SPREAD * (level - PLACE_LEVEL);

type Named = AudioBuffer & { __name?: string };

type Rest = () => Promise<void> | null;
/** A page that is never idle still gets its sounds, if more slowly. */
const idle = (): Promise<void> => new Promise((go) => {
  if (typeof requestIdleCallback === 'function') requestIdleCallback(() => go(), { timeout: 150 });
  else setTimeout(go, 16);
});
const soon = (): Promise<void> => new Promise((go) => setTimeout(go));
/** Lets the page breathe once five milliseconds have gone. */
function breather(wait = idle): Rest {
  let since = performance.now();
  return () => (performance.now() - since < SLICE_MS ? null : wait().then(() => {
    since = performance.now();
  }));
}

/** Brings `data` to `loud` LUFS: as it is, or with its sharpest points rounded off where they would hold the rest down. */
async function lift(data: Float32Array, loud: number, rest: Rest): Promise<void> {
  const raw = await loudness([data], RATE, rest);
  const crest = loud < askedOf('shown') - BOTH ? SOFT_CREST : CREST, top = gainOf(loud + crest), knee = KNEE * top, over = top - knee;
  const most = gainOf(loud + crest + DRIVEN - raw.peak);
  let gain = Math.min(most, gainOf(loud - raw.most));
  if (gain * gainOf(raw.peak) <= knee) {
    for (let i = 0; i < data.length; i++) data[i] *= gain;
    return;
  }
  const sharp = data.slice();
  for (let turn = 0; ; turn++) {
    for (let i = 0; i < data.length; i++) {
      const x = sharp[i] * gain, high = Math.abs(x);
      data[i] = high <= knee ? x : Math.sign(x) * (knee + over * Math.tanh((high - knee) / over));
    }
    const short = loud - (await loudness([data], RATE, rest)).most; // what the rounding has taken
    if (turn === 3 || short < 0.3 || gain >= most) return;
    gain = Math.min(most, gain * gainOf(short * 1.3));
  }
}

/** One take of a voice, as loud as its level says. Null: it drew silence. */
export async function drawVoice(name: string, voice: Voice, take: number, rest: Rest = breather()): Promise<AudioBuffer | null> {
  const seconds = voice.ms / 1000;
  const ctx = new OfflineAudioContext(1, Math.ceil(RATE * seconds), RATE);
  voice.draw(new Synth(ctx, seedOf(name, take), seconds));
  const buffer: Named = await ctx.startRendering();
  const data = buffer.getChannelData(0);
  const fade = Math.min(data.length, Math.round((RATE * FADE_MS) / 1000));
  for (let i = 0; i < fade; i++) data[data.length - 1 - i] *= i / fade;
  if (!data.some((x) => Math.abs(x) > 3e-5)) return null;
  await lift(data, askedOf(voice.level) - BOTH, rest);
  buffer.__name = name;
  return buffer;
}

/** `gain`: what brings it to its level. */
export interface Loop {
  buffer: AudioBuffer;
  gain: number;
}
/** A room's round, with its tail laid over its beginning: it is played from 0 to `seconds`, again and again. */
export async function drawRoom(name: string, room: Room): Promise<Loop | null> {
  const tail = room.tail ?? TAIL;
  const ctx = new OfflineAudioContext(2, Math.ceil(ROOM_RATE * (room.seconds + tail)), ROOM_RATE);
  const synth = new Synth(ctx, seedOf(name, 0), room.seconds, tail);
  room.draw(synth);
  await synth.finish(breather());
  const buffer: Named = await ctx.startRendering();
  const round = Math.round(room.seconds * ROOM_RATE);
  const sides = [0, 1].map((c) => buffer.getChannelData(c));
  for (const side of sides) for (let i = round; i < side.length; i++) side[i % round] += side[i];
  const { whole } = await loudness(sides.map((side) => side.subarray(0, round)), ROOM_RATE, breather());
  if (!(whole > -90)) return null;
  buffer.__name = name;
  return { buffer, gain: gainOf(askedOfRoom(room.level) - whole) };
}

const LEAST = CEILING - 0.7;
/** The browser makes up for what a limiter takes (0.6 of it at full scale); and the edge is drawn for four times as much as it can be asked for. */
export const EVEN = gainOf(0.6 * LEAST * (1 - 1 / 20)) / 4;
/** What holds the peaks: a limiter that works a few dB on a great blow and not at all on a card, and a last round edge for what comes through before it has closed. */
function ceilingOf(ctx: BaseAudioContext): AudioNode {
  const limiter = ctx.createDynamicsCompressor();
  limiter.threshold.value = LEAST;
  limiter.knee.value = 0;
  limiter.ratio.value = 20;
  limiter.attack.value = 0.002;
  limiter.release.value = 0.12;
  const even = ctx.createGain(), edge = ctx.createWaveShaper();
  even.gain.value = EVEN;
  const top = gainOf(CEILING), knee = gainOf(LEAST - 1), over = top - knee;
  edge.curve = Float32Array.from({ length: 8193 }, (_, i) => {
    const x = (i / 4096 - 1) * 4, high = Math.abs(x);
    return high <= knee ? x : Math.sign(x) * (knee + over * Math.tanh((high - knee) / over));
  });
  limiter.connect(even).connect(edge).connect(ctx.destination);
  return limiter;
}

interface Playing {
  gain: GainNode;
  source: AudioBufferSourceNode;
}

export class Player {
  private readonly voices: GainNode;
  private readonly place: GainNode;
  private readonly dip: GainNode;
  /** Takes by voice, of one palette after the other: what a game has drawn stays while the page does. */
  private readonly drawn = new Map<Voice, (AudioBuffer | null)[]>();
  private readonly loops = new Map<Room, Loop | null>();
  private readonly turns = new Map<Voice, number>();
  private readonly last = new Map<string, number>();
  private readonly playing = new Map<Room, Playing>();
  private palette: Palette | null = null;
  private at: Place | null = null;
  private music: { of: NonNullable<Palette['music']>; band: Band | null } | null = null;
  private wanted: Room[] = [];
  private drawing = false;
  /** When the last voice that was started has been heard. */
  private rung = 0;
  /** Asked for before it was drawn. `due`: its moment, by the page's clock. */
  private owed: { cue: Cue; theirs: boolean; due: number; until: number }[] = [];

  private readonly ceiling: AudioNode;

  constructor(private readonly ctx: AudioContext, private readonly common: Palette, loudOfPlace: number, private loudOfMusic: number) {
    const ceiling = this.ceiling = ceilingOf(ctx);
    [this.voices, this.dip, this.place] = [ctx.createGain(), ctx.createGain(), ctx.createGain()];
    this.voices.connect(ceiling);
    this.place.connect(this.dip).connect(ceiling);
    this.place.gain.value = loudOfPlace;
  }

  /** The sounds of a game's page, or of none, the rooms heard there now, and where in it the person is. */
  enter(palette: Palette | null, rooms: readonly string[], at: Place | null): void {
    [this.palette, this.at] = [palette, at];
    this.wanted = rooms.flatMap((name) => palette?.rooms[name] ?? []);
    this.lay();
    void this.drawNext();
    void this.strikeUp();
  }

  /** How loud the music is, 0 to 1. At 0 there is none: nothing of it is fetched, drawn or counted, and what was is let go. */
  setMusic(loud: number): void {
    const moved = this.loudOfMusic > 0;
    this.loudOfMusic = loud;
    if (loud > 0) {
      this.music?.band?.setLoud(loud);
      return void this.strikeUp(!moved);
    }
    this.music?.band?.end();
    this.music = null;
  }

  /** The music of the page's game plays, if it has one. `soon`: somebody moves the slider up and listens for it. */
  private async strikeUp(soon = false): Promise<void> {
    const of = this.palette?.music;
    if (!of || !this.loudOfMusic || this.music?.of === of) return this.music?.band?.enter(of ? this.at : null);
    this.music?.band?.end();
    const mine: typeof this.music = this.music = { of, band: null };
    try {
      const [{ Band }, { default: piece }] = await Promise.all([import('./band'), of()]);
      if (this.music !== mine) return;
      mine.band = new Band(this.ctx, this.ceiling, piece, this.loudOfMusic, soon);
      mine.band.enter(this.palette?.music === of ? this.at : null);
      void this.drawNext();
    } catch {
      if (this.music === mine) this.music = null; // it did not come: the next page asks again
    }
  }

  /** How loud the place is, 0 to 1. */
  setPlace(loud: number): void {
    this.place.gain.setTargetAtTime(loud, this.ctx.currentTime, 0.2);
  }

  /** The game's own voice of that name, its nearest to it, or the frame's. */
  private voiceOf(asked: string): { name: string; voice: Voice | undefined; more: number } {
    const own = this.palette?.voices ?? {};
    const [name, more] = (own[asked] ? undefined : INSTEAD[asked]?.find(([other]) => own[other])) ?? [asked, 0];
    return { name, voice: own[name] ?? this.common.voices[name], more };
  }

  play(cue: Cue, theirs = false): void {
    if (this.start(cue, theirs)) return;
    const now = performance.now(), due = now + (cue.after ?? 0) * 1000;
    this.owed = [...this.owed.filter((o) => o.until > now), { cue, theirs, due, until: due + (this.last.size ? OWED_MS : OWED_FIRST_MS) }];
    this.ahead(cue.voice);
  }

  /** Whether something is still to be heard, but for what the pointer makes. */
  rings(): boolean {
    return this.ctx.currentTime < this.rung || this.owed.some((o) => o.until > performance.now());
  }

  /** It is asked for now or in a moment: it does not wait for its turn to be drawn. */
  ahead(asked: string): void {
    const { name, voice } = this.voiceOf(asked);
    if (voice && !this.drawn.has(voice)) void this.take(name, voice, breather(soon));
  }

  /** Something has been drawn, or the browser lets us be heard. */
  settleOwed(): void {
    const now = performance.now();
    this.owed = this.owed.filter((o) => o.until > now && !this.start({ ...o.cue, after: Math.max(0, o.due - now) / 1000 }, o.theirs));
  }

  /** Draws one more take of a voice. */
  private async take(name: string, voice: Voice, rest?: Rest): Promise<void> {
    const takes = this.drawn.get(voice) ?? [];
    this.drawn.set(voice, takes);
    const nth = takes.push(null) - 1; // its place, so that nobody else draws it
    takes[nth] = await drawVoice(name, voice, nth, rest).catch(() => null);
    this.settleOwed();
  }

  /** Whether it is heard, now or as one with the one before it. */
  private start({ voice: name, after = 0, gain: asked = 0, pan = 0, pitch = 0 }: Cue, theirs: boolean): boolean {
    if (this.ctx.state !== 'running') return false;
    const { voice, more } = this.voiceOf(name);
    const takes = voice && this.drawn.get(voice)?.filter((take) => take !== null);
    if (!takes?.length) return false;
    const gain = asked + more;
    const at = this.ctx.currentTime + after;
    const before = this.last.get(name);
    if (before !== undefined && Math.abs(at - before) < (ONCE_PASSING[name] ?? ONCE)) return true;
    this.last.set(name, at);
    const turn = this.turns.get(voice!) ?? 0;
    this.turns.set(voice!, turn + 1);
    const source = this.ctx.createBufferSource();
    const loud = this.ctx.createGain();
    source.buffer = takes[turn % takes.length]!;
    // From one side the two loudspeakers share what each of them has of a sound in the middle.
    loud.gain.value = gainOf(gain + (pan ? BOTH : 0) + (theirs ? THEIRS : 0));
    if (pitch) source.playbackRate.value = 2 ** (pitch / 12);
    source.connect(loud);
    if (pan) {
      const side = this.ctx.createStereoPanner();
      side.pan.value = Math.max(-1, Math.min(1, pan));
      loud.connect(side).connect(this.voices);
    } else loud.connect(this.voices);
    source.start(at);
    if (!PASSING.has(name)) this.rung = Math.max(this.rung, at + BODY * source.buffer.duration);
    if (levelOf(voice!.level) + gain >= DIP.from) {
      this.dip.gain.setTargetAtTime(gainOf(DIP.by), at, DIP.down);
      this.dip.gain.setTargetAtTime(1, at + DIP.hold, DIP.up);
    }
    const height = levelOf(voice!.level);
    if (height + gain / SPREAD >= LADDER.great) this.music?.band?.stepBack(height >= LADDER.ends ? BACK_ENDS : BACK, at);
    if (height >= LADDER.ends) this.music?.band?.breakOff(at);
    if (name === 'win' || name === 'loss') this.music?.band?.close(name, at);
    return true;
  }

  /** The rooms that are wanted come in, the others go once those are there: no page falls silent for a room still to be drawn. */
  private lay(): void {
    const now = this.ctx.currentTime;
    const there = this.wanted.filter((room) => this.loops.get(room));
    if (this.wanted.some((room) => !this.loops.has(room)) && !there.length) return;
    for (const [room, { gain, source }] of this.playing) {
      if (this.wanted.includes(room)) continue;
      const { value } = gain.gain;
      gain.gain.cancelScheduledValues(now);
      gain.gain.setValueAtTime(value, now);
      gain.gain.setTargetAtTime(0, now, ROOM_OUT / 4);
      source.stop(now + ROOM_OUT * 2);
      this.playing.delete(room);
    }
    for (const room of there) {
      if (this.playing.has(room)) continue;
      const { buffer, gain: loud } = this.loops.get(room)!;
      const source = this.ctx.createBufferSource();
      const gain = this.ctx.createGain();
      source.buffer = buffer;
      source.loop = true;
      source.loopEnd = room.seconds;
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(loud, now + ROOM_IN);
      source.connect(gain).connect(this.place);
      source.start(now, now % room.seconds); // those of one length keep step
      this.playing.set(room, { gain, source });
    }
  }

  /** What is still to be drawn, the first thing first: a take of every voice, the frame's before the game's own; the rooms of this page; its music; the other takes. */
  private next(): (() => Promise<void>) | null {
    const own = Object.entries(this.palette?.voices ?? {});
    const theirs = Object.entries(this.common.voices);
    const frame = theirs.map(([asked]): [string, Voice] => {
      const { name, voice } = this.voiceOf(asked);
      return [name, voice!];
    });
    const all = [...frame, ...own];
    const take = (nth: number) => {
      const due = all.find(([, voice]) => nth < (voice.variants ?? 1) && (this.drawn.get(voice)?.length ?? 0) <= nth);
      return due && (() => this.take(...due));
    };
    const loop = () => {
      const due = this.wanted.find((room) => !this.loops.has(room));
      return due && (async () => {
        const name = Object.entries(this.palette?.rooms ?? {}).find(([, room]) => room === due)?.[0] ?? 'room';
        this.loops.set(due, await drawRoom(name, due).catch(() => null));
        for (const old of [...this.loops.keys()]) {
          if (this.loops.size > ROOMS_KEPT && !this.wanted.includes(old) && !this.playing.has(old)) this.loops.delete(old);
        }
        this.lay();
      });
    };
    return take(0) ?? loop() ?? this.music?.band?.due(breather()) ?? take(1) ?? take(2) ?? null;
  }

  private async drawNext(): Promise<void> {
    if (this.drawing) return;
    this.drawing = true;
    for (let due = this.next(); due; due = this.next()) {
      if (this.drawn.size) await idle(); // the first of all is the press that has just begun
      await due();
    }
    this.drawing = false;
  }
}
