// The stand every bed is played from. A bed is a score of records (records.ts), each made once, off the page's thread
// where the browser has another, and then laid out in time. A note that is still sounding at a bed's end goes on at its
// beginning.

import type { Hum, Mass, Sung } from "./choir.ts";
import { BEFORE, RATE } from "./choir.ts";
import type { Points, Rng } from "./kit.ts";
import { ROOMS, dice, line, mix, roomOf, seedOf } from "./kit.ts";
import type { Ask, Instrument } from "./records.ts";
import { lasts } from "./records.ts";
import { press } from "./press.ts";

export { RATE };
/** How long a bed is drawn past its end, for the shell to lay over its beginning: as long as its longest room. */
export const TAIL = 6;
/** A bed whose context is shorter than it is, is its first part, and goes round by itself (`Band.long`). What begins so shortly before the join belongs to what would have come after it, and is left out. s */
const LEAD = 1.2;

/** A record asked for: how long it is, and its channels once it is made. */
export type Record_ = { readonly secs: number; readonly ask: Ask; made: readonly AudioBuffer[] };

/** A place in the room to play from. */
export type Seat = { readonly to: AudioNode; readonly loud: Map<number, GainNode> };
/** A pair of places, one for each ear. */
export type Pair = readonly [Seat, Seat];

export class Band {
  readonly ctx: BaseAudioContext;
  /** How long it is as it is written, and how much of that is drawn. */
  readonly secs: number;
  private readonly long: number;
  readonly rng: Rng;
  readonly out: GainNode;
  private readonly records = new Map<string, Record_>();
  private readonly room: AudioNode;
  private readonly score: { readonly at: number; readonly rec: Record_; readonly play: () => void }[] = [];

  /** `loud`: the whole bed's gain. `wet`: how much of its room is heard. */
  constructor(ctx: BaseAudioContext, name: string, secs: number, loud: number, kind: keyof typeof ROOMS, wet: number) {
    this.ctx = ctx;
    this.secs = secs;
    this.long = stops(ctx) ? Math.min(secs, ctx.length / ctx.sampleRate - TAIL) : secs;
    this.rng = dice(seedOf(name));
    this.out = ctx.createGain();
    this.out.gain.value = loud;
    // All of it is heard through her: the top of it stays outside.
    this.out.connect(this.filter("highshelf", 2600, 0.7, ctx.destination, -5));
    const room = ctx.createConvolver();
    room.buffer = roomOf(ctx, kind, 2);
    const g = ctx.createGain();
    g.gain.value = wet;
    room.connect(g).connect(this.out);
    this.room = room;
  }

  between(a: number, b: number): number {
    return a + this.rng() * (b - a);
  }
  pick<T>(list: readonly T[]): T {
    return list[Math.floor(this.rng() * list.length)]!;
  }
  chance(p: number): boolean {
    return this.rng() < p;
  }
  gain(v: number, ...to: readonly AudioNode[]): GainNode {
    const g = this.ctx.createGain();
    g.gain.value = v;
    for (const t of to) g.connect(t);
    return g;
  }
  filter(type: BiquadFilterType, f: number, q: number, to: AudioNode, db = 0): BiquadFilterNode {
    const n = this.ctx.createBiquadFilter();
    n.type = type;
    n.frequency.value = f;
    n.Q.value = q;
    n.gain.value = db;
    n.connect(to);
    return n;
  }

  /** `dry` straight out at `pan`, `wet` by way of the room. */
  seat(pan: number, dry: number, wet: number, through?: (to: AudioNode) => AudioNode): Seat {
    const p = this.ctx.createStereoPanner();
    p.pan.value = pan;
    p.connect(this.gain(dry, this.out));
    p.connect(this.gain(wet, this.room));
    return { to: through === undefined ? p : through(p), loud: new Map() };
  }
  pair(wide: number, dry: number, wet: number, through?: (to: AudioNode) => AudioNode): Pair {
    return [this.seat(-wide, dry, wet, through), this.seat(wide, dry, wet, through)];
  }
  /** The radio: a narrow band, and hardly any room, since it speaks inside her. */
  radio(pan: number, dry = 0.7, wet = 0.12): Seat {
    return this.seat(pan, dry, wet, (to) => [["highpass", 430, 0.8], ["highpass", 430, 0.6], ["lowpass", 2500, 0.7], ["lowpass", 2700, 0.6]].reduce<AudioNode>((next, [type, f, q]) => this.filter(type as BiquadFilterType, f as number, q as number, next), to));
  }
  /** Somebody opens the radio from `from` for so long: what is on it when nobody speaks, and the small knock as it opens and as it shuts. */
  open(seat: Seat, from: number, long: number, loud: number): void {
    this.hold(this.record({ of: "static", secs: 5 }), [[from, 0], [from + 0.01, loud], [from + long, loud], [from + long + 0.012, 0]], seat);
    for (const at of [from, from + long]) this.hit("tick", 0, at, loud * 1.6, seat, 3);
  }
  /** A seat whose loudness follows a line that lasts the whole bed. */
  led(seat: Seat, points: Points): Seat {
    const g = this.gain(0, seat.to), { long } = this;
    const all: Points = long < this.secs ? [...points.filter(([t]) => t < long - 1), [long, points[0]![1]]] : points;
    line(g.gain, all);
    g.gain.setValueAtTime(all.at(-1)![1], long);
    return { to: g, loud: new Map() };
  }
  /** Loudness that comes and goes as breath does: in over a third of the time, out over the rest, never two alike. */
  breath(every: number, least: number): Points {
    const points: [number, number][] = [];
    const n = Math.round(this.secs / every);
    const long = this.secs / n;
    for (let i = 0; i < n; i++) {
      const at = i * long + (i === 0 ? 0 : this.between(-0.08, 0.08) * long);
      points.push([at, least], [at + long * this.between(0.32, 0.42), this.between(0.86, 1)], [at + long * 0.62, this.between(0.7, 0.85)]);
    }
    points.push([this.secs, least]);
    return points;
  }

  record(ask: Ask): Record_ {
    const id = JSON.stringify(ask);
    let r = this.records.get(id);
    if (r === undefined) this.records.set(id, (r = { secs: lasts(ask), ask, made: [] }));
    return r;
  }
  /** A record from `at`, at a loudness. What of it lies past the end is heard at the beginning. */
  note(rec: Record_, at: number, loud: number, seat: Seat, rate = 1, channel = 0): void {
    const t = Math.round((((at % this.secs) + this.secs) % this.secs) * RATE) / RATE;
    if (this.late(t)) return;
    const step = Math.max(1, Math.round(loud * 100));
    let g = seat.loud.get(step);
    if (g === undefined) {
      g = this.gain(step / 100, seat.to);
      seat.loud.set(step, g);
    }
    const to = g;
    const long = rec.secs / rate;
    for (const from of [t, t - this.long]) {
      if (from + long <= 0) continue;
      this.score.push({
        at: Math.max(0, from), rec,
        play: () => {
          const s = this.ctx.createBufferSource();
          s.buffer = rec.made[channel]!;
          s.playbackRate.value = rate;
          s.connect(to);
          s.start(Math.max(0, from), Math.max(0, -from) * rate);
          if (from + long > this.long) s.stop(this.long);
        },
      });
    }
  }
  private late(at: number): boolean {
    return this.long < this.secs && at >= this.long - LEAD;
  }
  /** One of the struck things. */
  hit(kind: Instrument, note: number, at: number, loud: number, seat: Seat, takes = 1): void {
    this.note(this.record({ of: "struck", kind, note, take: takes > 1 ? Math.floor(this.rng() * takes) : 0 }), at, loud, seat);
  }

  /** A round record held under a line of loudness, from a random place in it. The line may cross the join. */
  hold(rec: Record_, points: Points, seat: { readonly to: AudioNode }, rate = 1): void {
    const skip = this.rng() * rec.secs;
    const start = Math.round(points[0]![0] * RATE) / RATE;
    const until = points.at(-1)![0];
    if (this.late(start)) return;
    for (const by of [-this.long, 0, this.long]) {
      const a = start + by;
      const z = Math.min(this.long, until + by);
      if (z <= 0 || a >= this.long) continue;
      this.score.push({
        at: Math.max(0, a), rec,
        play: () => {
          const g = this.gain(0, seat.to);
          line(g.gain, points.map(([t, v]) => [t + by, v] as const));
          const s = this.ctx.createBufferSource();
          s.buffer = rec.made[0]!;
          s.loop = true;
          s.playbackRate.value = rate;
          s.connect(g);
          // Where the record has got to by now, so that the two halves of a held note are one note.
          s.start(Math.max(0, a), (skip + Math.max(0, -a) * rate) % rec.secs);
          s.stop(z);
        },
      });
    }
  }
  /** The Court's tone, from `at`, for as long as it is told to: on at once, the same all through, and off. */
  tone(at: number, long: number, loud: number, seat: { readonly to: AudioNode }, rate = 1): void {
    this.hold(this.record({ of: "steady", hz: 55, secs: 2 }), [[at, 0], [at + 0.06, loud], [at + long - 0.03, loud], [at + long, 0]], seat, rate);
  }
  /** Every voice she has on one chord, coming in over `up` seconds and gone `down` after it ends. */
  chord(chord: readonly number[], from: number, long: number, loud: number, seats: Pair, how: Mass, up = 1.8, down = 2.4): void {
    // Once there is a growl in her, there is a fifth on the bottom too, which thickens every chord there is.
    const notes = (how.rough ?? 0) > 0.6 && chord[0]! < 46 ? [chord[0]!, chord[0]! + 7, ...chord.slice(1)] : chord;
    notes.forEach((n, i) => {
      const buf = this.record({ of: "mass", note: n, how });
      // Low notes carry it and high ones colour it.
      const l = loud * 1.15 * (n < 45 ? 0.95 : n < 60 ? 0.74 : 0.74 * 2 ** (-(n - 60) / 14));
      for (const seat of seats) {
        const late = this.between(0, 0.35) * up + i * 0.07;
        this.hold(buf, [[from + late - up * 0.4, 0], [from + late + up * 0.6, l], [from + long, l * 0.92], [from + long + down * this.between(0.8, 1), 0]], seat);
      }
    });
  }
  /** A line hummed by some of her, its beat 0 at `at`. */
  hum(song: Sung, at: number, loud: number, seats: Pair, how: Hum): void {
    const rec = this.record({ of: "hum", song, how, take: Math.floor(this.rng() * 1e6) });
    const t = at + song[0]![0] * how.unit - BEFORE;
    // The near ones stand out of the crowd by a little, and one alone does not need to.
    const near = how.singers === 1 ? 0.45 : 0.8;
    seats.forEach((seat, ear) => this.note(rec, t, loud * near, seat, 1, ear));
  }

  /** Something long and tight that comes to its note from `by` half steps away and stays on it: the Approach is full of them. */
  sinks(note: number, by: number, at: number, secs: number, loud: number, seat: Seat): void {
    const long = Math.round(secs * 10) / 10;
    this.note(this.record({ of: "bend", kind: "line", note, path: [[0, by], [long * 0.12, by], [long * 0.62, 0]], secs: long }), at, loud, seat);
  }

  /**
   * Has the records made and lays the score out. A context that can be stopped is stopped at its start until they are
   * there, and then every few seconds to be given only what comes next: a thousand notes waiting for their turn from the
   * start take ten times as long to draw.
   */
  go(): void {
    const every = 8;
    const ctx = this.ctx;
    const all = [...new Set(this.score.map((n) => n.rec))];
    const pages = new Map<number, (() => void)[]>([[0, []]]);
    for (const n of this.score) {
      const page = Math.max(0, Math.floor((n.at - 0.05) / every));
      const had = pages.get(page);
      if (had === undefined) pages.set(page, [n.play]);
      else had.push(n.play);
    }
    const play = (page: number) => {
      for (const p of pages.get(page)!) p();
    };
    if (!stops(ctx)) {
      press(ctx, all, true);
      for (const page of pages.keys()) play(page);
      return;
    }
    for (const page of pages.keys())
      void ctx.suspend(page * every).then(async () => {
        // Whatever goes wrong, the shell gets its loop back: a quiet page and not one that waits for ever.
        try {
          if (page === 0) await press(ctx, all, false);
          play(page);
        } catch (e) {
          console.error(`a bed: ${String(e)}`);
        } finally {
          void ctx.resume();
        }
      });
  }
}

/** Whether a context can be held while something is made ready (Firefox's cannot). */
export const stops = (ctx: BaseAudioContext): ctx is OfflineAudioContext => ctx instanceof OfflineAudioContext && typeof ctx.suspend === "function";
