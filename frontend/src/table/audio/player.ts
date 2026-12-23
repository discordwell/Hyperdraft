/**
 * Draws, levels, mixes and plays: loaded with the person's first press (`index.ts`). Voices go through one bus and the rooms
 * through another, which gives way a little under a big blow, into a limiter. What is drawn is drawn when the page is idle, one
 * thing at a time, and off its main thread but for the setting up.
 */
import { loudness } from './loud';
import { Synth, seedOf } from './synth';
import type { Cue, Palette, Room, Voice } from './types';

/** Level 0 is this loud, at the most and in its peak: dBFS and LUFS over 0.4 s. */
export const TOP = { peak: -5, loud: -19 } as const;
const RATE = 48_000;
/** A room has nothing above 16 kHz worth the memory. */
const ROOM_RATE = 32_000;
const TAIL = 3;
/** The last moment of a voice goes to nothing, so that a cut ring does not click. */
const FADE_MS = 5;
/** The same voice again within this is the same one; `over` comes with every card the pointer passes. */
const ONCE = 0.04;
const ONCE_OVER = 0.07;
const THEIRS = -4;
const ROOM_IN = 3, ROOM_OUT = 1.4;
const DIP = { from: -4, by: -5, down: 0.02, hold: 0.18, up: 0.5 } as const;
const ROOMS_KEPT = 4;
const SLICE_MS = 5;
/** What was not there when it was asked for is heard up to this much after its moment. Later is too late; but the first press of all waits for the browser to open the loudspeaker. */
const OWED_MS = 120, OWED_FIRST_MS = 280;
/** Where a game has the one and not the other: a blow in four weights is one voice, louder and softer. */
const INSTEAD: Record<string, readonly (readonly [voice: string, gain: number])[]> = {
  graze: [['hit', -5]], slam: [['hit', 3]], hurt: [['slam', 0], ['hit', 2]],
};

export const gainOf = (db: number): number => 10 ** (db / 20);

export interface Drawn {
  buffer: AudioBuffer;
  /** What brings it to its level. */
  gain: number;
}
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

/** One take of a voice, and what brings it to its level. Null: it drew silence. */
export async function drawVoice(name: string, voice: Voice, take: number, rest: Rest = breather()): Promise<Drawn | null> {
  const seconds = voice.ms / 1000;
  const ctx = new OfflineAudioContext(1, Math.ceil(RATE * seconds), RATE);
  voice.draw(new Synth(ctx, seedOf(name, take), seconds));
  const buffer: Named = await ctx.startRendering();
  const data = buffer.getChannelData(0);
  const fade = Math.min(data.length, Math.round((RATE * FADE_MS) / 1000));
  for (let i = 0; i < fade; i++) data[data.length - 1 - i] *= i / fade;
  const { peak, most } = await loudness([data], RATE, rest);
  if (!(peak > -90)) return null;
  buffer.__name = name;
  return { buffer, gain: gainOf(voice.level + Math.min(TOP.peak - peak, TOP.loud - most)) };
}

/** A room's round, with its tail laid over its beginning: it is played from 0 to `seconds`, again and again. */
export async function drawRoom(name: string, room: Room): Promise<Drawn | null> {
  const tail = room.tail ?? TAIL;
  const ctx = new OfflineAudioContext(2, Math.ceil(ROOM_RATE * (room.seconds + tail)), ROOM_RATE);
  const synth = new Synth(ctx, seedOf(name, 0), room.seconds, tail);
  room.draw(synth);
  await synth.finish(breather());
  const buffer: Named = await ctx.startRendering();
  const round = Math.round(room.seconds * ROOM_RATE);
  const sides = [0, 1].map((c) => buffer.getChannelData(c));
  for (const side of sides) for (let i = round; i < side.length; i++) side[i % round] += side[i];
  const { peak, whole } = await loudness(sides.map((side) => side.subarray(0, round)), ROOM_RATE, breather());
  if (!(peak > -90)) return null;
  buffer.__name = name;
  return { buffer, gain: gainOf(room.level + Math.min(TOP.peak - peak, TOP.loud - whole)) };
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
  private readonly drawn = new Map<Voice, (Drawn | null)[]>();
  private readonly loops = new Map<Room, Drawn | null>();
  private readonly turns = new Map<Voice, number>();
  private readonly last = new Map<string, number>();
  private readonly playing = new Map<Room, Playing>();
  private palette: Palette | null = null;
  private wanted: Room[] = [];
  private drawing = false;
  /** Asked for before it was drawn. `due`: its moment, by the page's clock. */
  private owed: { cue: Cue; theirs: boolean; due: number; until: number }[] = [];

  constructor(private readonly ctx: AudioContext, private readonly common: Palette, loudOfPlace: number) {
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -2;
    limiter.knee.value = 0;
    limiter.ratio.value = 20;
    limiter.attack.value = 0.002;
    limiter.release.value = 0.12;
    limiter.connect(ctx.destination);
    [this.voices, this.dip, this.place] = [ctx.createGain(), ctx.createGain(), ctx.createGain()];
    this.voices.connect(limiter);
    this.place.connect(this.dip).connect(limiter);
    this.place.gain.value = loudOfPlace;
  }

  /** The sounds of a game's page, or of none, and the rooms heard there now. */
  enter(palette: Palette | null, rooms: readonly string[]): void {
    this.palette = palette;
    this.wanted = rooms.flatMap((name) => palette?.rooms[name] ?? []);
    this.lay();
    void this.drawNext();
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
    const { name, voice } = this.voiceOf(cue.voice);
    if (voice && !this.drawn.has(voice)) void this.take(name, voice, breather(soon)); // it does not wait for its turn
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
  private start({ voice: name, after = 0, gain: asked = 0, pan = 0 }: Cue, theirs: boolean): boolean {
    if (this.ctx.state !== 'running') return false;
    const { voice, more } = this.voiceOf(name);
    const takes = voice && this.drawn.get(voice)?.filter((take) => take !== null);
    if (!takes?.length) return false;
    const gain = asked + more;
    const at = this.ctx.currentTime + after;
    const before = this.last.get(name);
    if (before !== undefined && Math.abs(at - before) < (name === 'over' ? ONCE_OVER : ONCE)) return true;
    this.last.set(name, at);
    const turn = this.turns.get(voice!) ?? 0;
    this.turns.set(voice!, turn + 1);
    const { buffer, gain: own } = takes[turn % takes.length]!;
    const source = this.ctx.createBufferSource();
    const loud = this.ctx.createGain();
    source.buffer = buffer;
    loud.gain.value = own * gainOf(gain + (theirs ? THEIRS : 0));
    source.connect(loud);
    if (pan) {
      const side = this.ctx.createStereoPanner();
      side.pan.value = Math.max(-1, Math.min(1, pan));
      loud.connect(side).connect(this.voices);
    } else loud.connect(this.voices);
    source.start(at);
    if (voice!.level + gain >= DIP.from) {
      this.dip.gain.setTargetAtTime(gainOf(DIP.by), at, DIP.down);
      this.dip.gain.setTargetAtTime(1, at + DIP.hold, DIP.up);
    }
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

  /** What is still to be drawn, the first thing first: a take of every voice, the frame's before the game's own; the rooms of this page; the other takes. */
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
    return take(0) ?? loop() ?? take(1) ?? take(2) ?? null;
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
