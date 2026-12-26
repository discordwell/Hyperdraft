// Plays a piece in the page while the game goes on: a bar at a time, a little ahead of the clock. When something happens that the piece
// follows, what is laid ahead and not yet heard is taken back from the next half beat on, and laid anew; what sounds rings out. So a voice
// that falls away is not faded, its next note is not struck. The same bars without a clock are the bed's `draw`.

import type { AudioBed } from "../../../../packages/shell/src/game.ts";
import { type Name, kindOf, noteOf, roomOf } from "./instruments.ts";

/** A note: when in its bar, in beats; on what; which key; how hard, 0 to 1; and how long it is held, in beats (absent: it rings). */
export type Note = { readonly at: number; readonly on: Name; readonly key: number; readonly hard: number; readonly held?: number };
/** Where a bar stands: how many have gone by since the music last began anew, how often it has, how many since the last deed, and how many in all, for a piece that goes on where it is. */
export type Where = { readonly bar: number; readonly round: number; readonly since: number; readonly gone: number };
export type Piece = {
  readonly bpm: number;
  /** Beats in a bar. */
  readonly beats: number;
  readonly bar: (w: Where) => readonly Note[];
  /** What goes on under it all the time: wind, a hum. */
  readonly under?: (ctx: BaseAudioContext, to: AudioNode, at: number) => (until: number) => void;
  /** s the room answers. */
  readonly room: number;
  readonly level?: number;
};

const db = (x: number): number => 10 ** (x / 20);
/** How far ahead of the clock a piece is laid, and how often one looks, s. A page may stand still for that long and nobody hears it. */
const AHEAD = 1.7, EACH = 0.15;
/** Nothing is taken back or laid sooner than this from now, s. */
const HAND = 0.05;

type Laid = { readonly src: AudioBufferSourceNode; readonly at: number };

export class Band {
  private readonly ctx: BaseAudioContext;
  private readonly piece: Piece;
  private readonly strips = new Map<Name, AudioNode>();
  private readonly out: GainNode;
  private readonly send: AudioNode;
  private readonly quiet: ((until: number) => void) | null;
  private laid: Laid[] = [];
  /** When bar 0 was, and which bar is laid next. */
  private zero: number;
  private next = 0;
  private round = 0;
  /** Bars that were begun before it last began anew. */
  private gone = 0;
  /** When the last deed was. */
  private deed: number;
  /** Nothing is laid before this. */
  private from: number;

  constructor(ctx: BaseAudioContext, to: AudioNode, at: number, piece: Piece) {
    [this.ctx, this.piece, this.zero, this.deed, this.from] = [ctx, piece, at, at, at];
    this.out = ctx.createGain();
    this.out.gain.value = db(piece.level ?? 0);
    this.out.connect(to);
    const room = ctx.createConvolver();
    room.normalize = false;
    room.buffer = roomOf(ctx, piece.room);
    room.connect(this.out);
    this.send = room;
    this.quiet = piece.under?.(ctx, this.out, at) ?? null;
  }

  private get beat(): number {
    return 60 / this.piece.bpm;
  }
  private get long(): number {
    return this.beat * this.piece.beats;
  }

  private strip(on: Name): AudioNode {
    const had = this.strips.get(on);
    if (had !== undefined) return had;
    const { ctx } = this, k = kindOf(on), pan = ctx.createStereoPanner(), wet = ctx.createGain();
    pan.pan.value = k.side;
    pan.connect(this.out);
    wet.gain.value = k.room * 0.5;
    pan.connect(wet).connect(this.send);
    this.strips.set(on, pan);
    return pan;
  }

  private strike(n: Note, at: number): void {
    const { ctx } = this, k = kindOf(n.on), { buffer, rate } = noteOf(ctx, n.on, n.key), src = ctx.createBufferSource(), g = ctx.createGain();
    src.buffer = buffer;
    src.playbackRate.value = rate;
    // Half as hard is some 9 dB softer.
    g.gain.value = db(k.loud) * n.hard ** 1.5;
    if (n.held !== undefined && k.damps !== undefined) {
      const up = at + n.held * this.beat;
      g.gain.setValueAtTime(g.gain.value, up);
      g.gain.setTargetAtTime(0, up, k.damps / 3);
    }
    src.connect(g).connect(this.strip(n.on));
    src.start(at);
    if (n.held !== undefined && k.damps !== undefined) src.stop(at + n.held * this.beat + k.damps * 2.5);
    this.laid.push({ src, at });
  }

  /** Lays whole bars until `until`. */
  lay(until: number): void {
    if (this.laid.length > 300) this.laid = this.laid.filter((l) => l.at > this.ctx.currentTime - 7);
    for (; this.zero + this.next * this.long < until; this.next++) {
      const at = this.zero + this.next * this.long;
      for (const n of this.piece.bar({ bar: this.next, round: this.round, gone: this.gone + this.next, since: Math.max(0, Math.floor((at - this.deed) / this.long)) })) {
        const t = at + n.at * this.beat;
        if (t >= this.from - 1e-6) this.strike(n, t);
      }
    }
  }

  private back(to: number): void {
    for (const l of this.laid) if (l.at >= to - 1e-6) l.src.stop(0);
    this.laid = this.laid.filter((l) => l.at < to - 1e-6 && l.at > to - 12);
    this.from = to;
  }

  /** Something the piece follows has changed at `now`: from the next half beat on it is as it is now. */
  changed(now: number): void {
    const half = this.beat / 2, to = this.zero + Math.ceil((now + HAND - this.zero) / half - 1e-6) * half;
    if (to <= this.zero) return;
    this.back(to);
    this.deed = to;
    this.next = Math.max(0, Math.floor((to - this.zero) / this.long + 1e-6));
  }

  /** It begins anew on the next beat, whatever bar it is in: that beat is the first of the first bar. */
  anew(now: number): void {
    const to = Math.max(this.zero, this.zero + Math.ceil((now + HAND - this.zero) / this.beat - 1e-6) * this.beat);
    this.back(to);
    this.gone += Math.max(0, Math.ceil((to - this.zero) / this.long - 1e-6));
    [this.zero, this.deed, this.next] = [to, to, 0];
    this.round++;
  }

  stop(until: number): void {
    this.quiet?.(until);
    for (const l of this.laid) l.src.stop(until);
  }
}

/** The band that plays on the page now; what the game does is said to it. */
let plays: Band | null = null;
let clock: (() => number) | null = null;
export const changed = (): void => void (plays !== null && clock !== null && plays.changed(clock()));
export const anew = (): void => void (plays !== null && clock !== null && plays.anew(clock()));

/** A bed that plays itself in the page; `seconds` of it drawn for the tools, as it is with nothing happening. */
export const bedOf = (piece: Piece, seconds: number, tail = 4): AudioBed => ({
  seconds, tail, rate: 48_000,
  live: (ctx, to, at) => {
    const band = new Band(ctx, to, at, piece);
    [plays, clock] = [band, () => ctx.currentTime];
    band.lay(at + AHEAD / 2);
    const hand = setInterval(() => band.lay(ctx.currentTime + AHEAD), EACH * 1000);
    return (until) => {
      clearInterval(hand);
      band.stop(until);
      if (plays === band) plays = null;
    };
  },
  draw: (ctx) => {
    const band = new Band(ctx, ctx.destination, 0, piece);
    band.lay(seconds);
    if (piece.under !== undefined) band.stop(seconds);
  },
});
