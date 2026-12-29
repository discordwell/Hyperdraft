/**
 * Plays a game's music (`Music`, `types.ts`); fetched with the piece itself, and only when it is to be heard. Its tones are drawn once, while
 * the page is idle. From then on it is laid bar after bar, a moment ahead, as buffers that are only played: nothing is drawn while a match
 * runs, and a page that stands still for less than that moment is not heard to.
 */
import { loudness } from './loud';
import { Synth, seedOf } from './synth';
import type { Instrument, Music, Note, Place } from './types';

/** A match with the slider where it stands at first, LUFS: 14 dB under a common blow. */
export const MUSIC = -30;
export const MADE = 0.7;
/** There is nothing in it above 10 kHz, and a phone has little to keep it in. */
export const RATE = 24_000;
/** The loudest 0.4 s of every tone as it is drawn, LUFS. */
const EACH = -23;
/** So long before it begins a bar is laid, and at the least so long, s: later than that, it waits. */
const AHEAD = 1, LEAST = 0.06;
/** How it comes out of silence, goes as the person leaves, gives way to the blow that ends a match, and falls silent at 0, s. */
const COMES = 6, COMES_SOON = 0.8, GOES = 2.4, BREAKS = 1.6, HUSHES = 0.4;
/** After the last blow the last page comes within this. */
const HOLDS = 12;
/** The last chord stands so long, and is gone so long after that. */
const DIES = { after: 4.5, over: 7 } as const;
/** Under a great blow it steps back, and comes again slowly. */
const BACK = { down: 0.2, hold: 0.4, up: 2.4 } as const;

const gainOf = (db: number): number => 10 ** (db / 20);
export const pitchOf = (midi: number): number => 440 * 2 ** ((midi - 69) / 12);
/** The slider, 0 to 1, as a gain. */
const loudAt = (slider: number): number => (slider / MADE) ** 1.5;

type Rest = () => Promise<void> | null;

export async function drawTone(name: string, instrument: Instrument, pitch: number | undefined, take: number, rest: Rest = () => null): Promise<AudioBuffer | null> {
  const ctx = new OfflineAudioContext(1, Math.ceil(RATE * instrument.seconds), RATE);
  instrument.draw(new Synth(ctx, seedOf(`${name} ${pitch ?? ''}`, take), instrument.seconds), pitch === undefined ? 0 : pitchOf(pitch));
  const buffer: AudioBuffer & { __name?: string } = await ctx.startRendering();
  const data = buffer.getChannelData(0), fade = Math.min(data.length, Math.round(RATE * 0.03));
  for (let i = 0; i < fade; i++) data[data.length - 1 - i] *= i / fade;
  const { most } = await loudness([data], RATE, rest);
  if (!(most > -90)) return null;
  const gain = gainOf(EACH - most);
  for (let i = 0; i < data.length; i++) data[i] *= gain;
  buffer.__name = `music ${name} ${pitch ?? ''}`.trim(); // a film of a match tells them from its sounds by this
  return buffer;
}

/** The tones of one music, and what is still to be drawn of them. */
export class Tones {
  private readonly drawn = new Map<string, (AudioBuffer | null)[]>();
  private readonly turns = new Map<string, number>();
  constructor(private readonly music: Music) {}

  /** Draws the next one; null: they are all there. `first`: one take of each is enough. */
  next(rest?: Rest, first = false): (() => Promise<void>) | null {
    for (let take = 0; take < (first ? 1 : 3); take++) {
      for (const [name, instrument] of Object.entries(this.music.instruments)) {
        if (take >= (instrument.takes ?? 1)) continue;
        for (const pitch of instrument.drawn ?? [undefined]) {
          const key = `${name} ${pitch ?? ''}`, takes = this.drawn.get(key) ?? [];
          if (takes.length > take) continue;
          return async () => {
            this.drawn.set(key, [...takes, await drawTone(name, instrument, pitch, take, rest).catch(() => null)]);
          };
        }
      }
    }
    return null;
  }

  /** What a note is played with, and how fast. */
  of({ on, pitch }: Note): { buffer: AudioBuffer; rate: number } | null {
    const near = pitch === undefined ? undefined : this.music.instruments[on]?.drawn?.reduce((a, b) => (Math.abs(b - pitch) < Math.abs(a - pitch) ? b : a));
    const key = `${on} ${near ?? ''}`, takes = this.drawn.get(key)?.filter((take) => take !== null);
    if (!takes?.length) return null;
    const turn = this.turns.get(key) ?? 0;
    this.turns.set(key, turn + 1);
    return { buffer: takes[turn % takes.length]!, rate: near === undefined ? 1 : 2 ** ((pitch! - near) / 12) };
  }
}

/** One stretch of it, from silence to silence: what is laid in it goes with it. */
export class Run {
  readonly out: GainNode;
  private readonly places = new Map<number, AudioNode>();
  private readonly sources = new Set<AudioBufferSourceNode>();
  constructor(private readonly ctx: BaseAudioContext, to: AudioNode, private readonly music: Music, private readonly tones: Tones) {
    this.out = ctx.createGain();
    this.out.connect(to);
  }

  lay(notes: readonly Note[], from: number): void {
    const { beat, gain, instruments } = this.music;
    for (const note of notes) {
      const tone = this.tones.of(note);
      if (!tone) continue;
      const source = this.ctx.createBufferSource(), loud = this.ctx.createGain(), at = Math.max(0, from + note.at * beat);
      source.buffer = tone.buffer;
      source.playbackRate.value = tone.rate;
      loud.gain.value = gainOf(gain + (note.db ?? 0));
      source.connect(loud).connect(this.placeOf(note.pan ?? 0));
      this.sources.add(source);
      source.onended = () => {
        this.sources.delete(source);
        loud.disconnect();
      };
      source.start(at);
      if (note.long === undefined) continue;
      const until = at + note.long * beat, lets = instruments[note.on].lets ?? 0.2;
      loud.gain.setTargetAtTime(0, until, lets / 4);
      source.stop(until + lets * 1.6);
    }
  }

  /** A tone in the middle and one from the side are as loud; there are no more panners than places. */
  private placeOf(pan: number): AudioNode {
    const where = Math.round(pan * 10) / 10, there = this.places.get(where);
    if (there) return there;
    const place = this.ctx.createStereoPanner();
    place.pan.value = where;
    place.connect(this.out);
    this.places.set(where, place);
    return place;
  }

  /** Nothing of it is left after `seconds`. */
  end(seconds: number, at = this.ctx.currentTime): void {
    const { gain } = this.out, { value } = gain;
    gain.cancelScheduledValues(this.ctx.currentTime);
    gain.setValueAtTime(value, this.ctx.currentTime);
    gain.setTargetAtTime(0, at, seconds / 5);
    for (const source of this.sources) source.stop(at + seconds);
  }
}

export class Band {
  private readonly loud: GainNode;
  private readonly back: GainNode;
  private readonly tones: Tones;
  private score: ReturnType<Music['begin']> | null = null;
  private run: Run | null = null;
  /** `holds`: the match is over, and its last page is still to come. */
  private is: 'silent' | 'plays' | 'holds' = 'silent';
  private scene: string | null = null;
  /** Until then the blow that ends the match is on its way to the last page, by the clock of the sounds. */
  private holds = 0;
  private next = 0;
  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor(private readonly ctx: AudioContext, to: AudioNode, private readonly music: Music, slider: number, private soon = false) {
    this.tones = new Tones(music);
    [this.loud, this.back] = [ctx.createGain(), ctx.createGain()];
    this.loud.gain.value = loudAt(slider);
    this.back.connect(this.loud).connect(to);
    ctx.addEventListener('statechange', this.go); // asleep while the page is in the background, and on from there
  }

  /** Where the person is; null: at no page of this game. */
  enter(at: Place | null): void {
    if (!at || at.page === 'end') {
      this.scene = null;
      if (!at) this.fall(GOES);
      else if (this.is === 'plays') this.breakOff();
      this.holds = 0; // the next match may begin whenever it likes
      return;
    }
    if (this.is === 'holds' && this.ctx.currentTime < this.holds) return; // the last blow is still being told on the board of the match
    try {
      this.scene = this.music.scene(at);
    } catch { /* a board it did not expect: it goes on as it was */ }
    this.begin();
  }

  /** What is still to be drawn, one at a time. */
  due(rest: Rest): (() => Promise<void>) | null {
    const draw = this.tones.next(rest);
    return draw && (() => draw().then(() => this.begin()));
  }

  setLoud(slider: number): void {
    this.loud.gain.setTargetAtTime(loudAt(slider), this.ctx.currentTime, 0.05);
  }

  /** A great blow falls at `at`: it is `by` dB softer then. */
  stepBack(by: number, at: number): void {
    const { gain } = this.back;
    gain.cancelScheduledValues(at);
    gain.setTargetAtTime(gainOf(-by), at, BACK.down / 3);
    gain.setTargetAtTime(1, at + BACK.down + BACK.hold, BACK.up / 4);
  }

  /** The blow that ends the match falls, or it is over without one: nothing runs on through that. */
  breakOff(at = this.ctx.currentTime): void {
    if (this.is !== 'plays') return;
    this.fall(BREAKS, at);
    [this.is, this.holds] = ['holds', at + HOLDS];
    this.run = new Run(this.ctx, this.back, this.music, this.tones);
    this.run.lay(this.music.ends.holds, at);
  }

  /** The last page begins to sound: what was held goes over into it. */
  close(how: 'win' | 'loss', at: number): void {
    if (this.is !== 'holds') return;
    this.fall(BREAKS, at);
    this.back.gain.cancelScheduledValues(at); // it is a part of that sound
    this.back.gain.setTargetAtTime(1, at, 0.1);
    const last = new Run(this.ctx, this.back, this.music, this.tones);
    last.lay(this.music.ends[how], at);
    last.end(DIES.over, at + DIES.after);
  }

  /** For good. */
  end(): void {
    this.fall(HUSHES);
    this.ctx.removeEventListener('statechange', this.go);
    setTimeout(() => this.loud.disconnect(), HUSHES * 1000 + 200);
  }

  private begin(): void {
    if (this.scene === null || this.is === 'plays' || this.tones.next(undefined, true)) return;
    this.fall(HUSHES);
    this.is = 'plays';
    this.score ??= this.music.begin(Math.floor(Math.random() * 2 ** 32));
    this.run = new Run(this.ctx, this.back, this.music, this.tones);
    this.run.out.gain.setValueAtTime(0, this.ctx.currentTime);
    this.run.out.gain.linearRampToValueAtTime(1, this.ctx.currentTime + (this.soon ? COMES_SOON : COMES));
    this.soon = false;
    this.next = this.ctx.currentTime + 2 * LEAST;
    this.go();
  }

  private fall(seconds: number, at?: number): void {
    clearTimeout(this.timer);
    this.is = 'silent';
    this.run?.end(seconds, at);
    this.run = null;
  }

  /** Lays the bars that begin within the next moment, and comes again for the one after them. */
  private readonly go = (): void => {
    clearTimeout(this.timer);
    if (this.is !== 'plays' || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime, { beat, beats } = this.music;
    this.next = Math.max(this.next, now + LEAST);
    for (; this.next < now + AHEAD; this.next += beat * beats) {
      this.run!.lay(this.score!.bar(this.scene!), this.next);
    }
    this.timer = setTimeout(this.go, (this.next - now - AHEAD) * 1000 + 5);
  };
}
