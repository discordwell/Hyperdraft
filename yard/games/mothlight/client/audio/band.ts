// The boat's own band, which every tune of the game is played by: a bow, a squeezebox, plucked strings, struck glass, a
// skin drum. One small band in one night, so that a shop, a cove and a keeper are told apart by what it plays and not by
// who came.

import { Desk, db, hz } from "./kit.ts";
import { glassNote } from "./sea.ts";

/** A line: each note by name (null: a rest) and its length in the line's own unit. */
export type Line = readonly (readonly [note: string | null, length: number])[];

/** Walks a line from `at`, a unit `unit` seconds long. */
export function sing(line: Line, at: number, unit: number, each: (note: string, at: number, dur: number, i: number) => void): void {
  let t = at;
  line.forEach(([n, len], i) => {
    if (n !== null) each(n, t, len * unit, i);
    t += len * unit;
  });
}

export type Bow = { readonly gain: number; readonly attack?: number; readonly bright?: number; readonly release?: number };

/** Strings bowed: three to a note, a filter for the wood, the shake of the hand coming late. */
export function bow(d: Desk, to: AudioNode, f: number, at: number, dur: number, o: Bow): void {
  const lp = d.filter("lowpass", Math.min(5200, f * (o.bright ?? 4.5)), 0.6);
  const attack = Math.min(o.attack ?? 0.12, dur * 0.45);
  const release = o.release ?? 0.22;
  const end = at + dur + release;
  const vib = d.ctx.createOscillator();
  vib.frequency.value = d.between(4.9, 5.7);
  const depth = d.ctx.createGain();
  depth.gain.setValueAtTime(0, 0);
  depth.gain.setValueAtTime(0, at + Math.min(0.2, dur * 0.3));
  depth.gain.linearRampToValueAtTime(f * 0.0032, at + Math.min(0.8, dur));
  vib.connect(depth);
  vib.start(at);
  vib.stop(end);
  for (const cents of [-7, 1, 6]) {
    const osc = d.ctx.createOscillator();
    osc.type = "sawtooth";
    osc.frequency.value = f * 2 ** (cents / 1200);
    depth.connect(osc.frequency);
    osc.connect(lp);
    osc.start(at);
    osc.stop(end);
  }
  const g = d.ctx.createGain();
  g.gain.setValueAtTime(0, 0);
  g.gain.setValueAtTime(0, at);
  g.gain.linearRampToValueAtTime(db(o.gain) * 0.3, at + attack);
  g.gain.setValueAtTime(db(o.gain) * 0.3, Math.max(at + attack, at + dur - 0.02));
  g.gain.linearRampToValueAtTime(0, end);
  lp.connect(g).connect(to);
}

/** One bow shaken on a note: `each` seconds a stroke, the first of every `beat` strokes leaning. One note whose level is
    drawn, not a note a stroke: that took a minute to draw. */
export function shaken(d: Desk, to: AudioNode, f: number, at: number, strokes: number, each: number, beat: number, gain: number): void {
  const g = d.ctx.createGain();
  const n = 8;
  const v = new Float32Array(strokes * n + 1);
  for (let k = 0; k < strokes; k++) {
    const lean = (k % beat === 0 ? 1 : 0.55 + 0.1 * (k % 2)) * d.between(0.92, 1);
    for (let i = 0; i < n; i++) v[k * n + i] = lean * [0.1, 0.8, 1, 0.95, 0.85, 0.7, 0.45, 0.2][i]!;
  }
  g.gain.setValueAtTime(0, 0);
  g.gain.setValueCurveAtTime(v, at, strokes * each);
  g.connect(to);
  bow(d, g, f, at, strokes * each - 0.02, { gain, attack: 0.012, bright: 2.7, release: 0.02 });
}

/** A skin drum: its note falls as the skin settles; `snap` is the hand on it. */
export function drum(d: Desk, from: number, to: number, seconds: number, snap: number): AudioBuffer {
  const rate = d.ctx.sampleRate;
  const n = Math.ceil(seconds * rate);
  const buf = d.ctx.createBuffer(1, n, rate);
  const x = buf.getChannelData(0);
  let ph = 0;
  let low = 0;
  for (let i = 0; i < n; i++) {
    const t = i / rate;
    const f = to + (from - to) * Math.exp(-t / 0.045);
    ph += (2 * Math.PI * f) / rate;
    low += 0.16 * (d.rng() * 2 - 1 - low);
    const body = Math.sin(ph) + 0.35 * Math.sin(1.59 * ph) * Math.exp(-t / 0.08) + 0.2 * Math.sin(2.3 * ph) * Math.exp(-t / 0.05);
    x[i] = Math.min(1, i / (0.0015 * rate)) * (0.7 * body * Math.exp((-5.5 * t) / seconds) + snap * low * Math.exp(-t / 0.03)) * Math.min(1, (n - i) / (0.03 * rate));
  }
  return buf;
}

/** Keeps each plucked note once, however often it is played. */
export function strings(d: Desk, seconds: number, bright: number): (name: string) => AudioBuffer {
  const kept = new Map<string, AudioBuffer>();
  return (name) => {
    let b = kept.get(name);
    if (b === undefined) kept.set(name, (b = d.plucked(hz(name), seconds, bright)));
    return b;
  };
}

export function glasses(d: Desk, seconds: number): (name: string) => AudioBuffer {
  const kept = new Map<string, AudioBuffer>();
  return (name) => {
    let b = kept.get(name);
    if (b === undefined) kept.set(name, (b = glassNote(d, name, seconds)));
    return b;
  };
}

/** A hand never lands twice alike: a few hundredths early or late, a little louder or softer. */
export const human = (d: Desk, at: number, by = 0.012): number => Math.max(0, at + d.between(-by, by));

// ---- One player for a whole line. A note of its own nodes for each note takes a loop many times as long to draw (a tune of
// 300 bowed notes: a minute), so what is played for 96 s on end is one bow, one box or one throat, and only the hand moves.

/** A note of a line: its pitch, Hz, when it begins and how long it is held, s, and how loud, dB. */
export type Note = { readonly f: number; readonly at: number; readonly dur: number; readonly gain: number };
/** What plays the line. */
export type Player = {
  /** What sounds: the wave of each string or tongue, how far off the note it is, cents, and how much of it. */
  readonly parts: readonly (readonly [type: OscillatorType, cents: number, level: number])[];
  /** How much of a note's overtones is let through, in times its pitch, and the most, Hz. */
  readonly bright: number; readonly top: number;
  /** What the wood, the box or the chest makes of it. */
  readonly body: readonly [type: BiquadFilterType, freq: number, q: number, gain: number];
  /** How a note comes, s; how it goes, s; how much of it is left where the next is joined to it; and as it is held to its end. */
  readonly attack: number; readonly release: number; readonly joined: number; readonly held: number;
  /** The hand's shake: how much of the pitch, and how long after the note begins, s. */
  readonly shake: number; readonly after: number;
  /** How long it slides into a note, s. */
  readonly slide: number;
};
export const BOW: Player = { parts: [["sawtooth", -7, 0.3], ["sawtooth", 1, 0.3], ["sawtooth", 6, 0.3]], bright: 4.5, top: 5200, body: ["highpass", 60, 0.5, 0], attack: 0.13, release: 0.3, joined: 0.34, held: 1, shake: 0.0032, after: 0.2, slide: 0.012 };
/** A squeezebox: two tongues a little apart, and the breath before each note. */
export const BOX: Player = { parts: [["sawtooth", -6, 0.2], ["square", 7, 0.112]], bright: 99, top: 1900, body: ["highpass", 190, 0.5, 0], attack: 0.045, release: 0.05, joined: 0.1, held: 0.72, shake: 0, after: 9, slide: 0.002 };
/** Somebody with a shut mouth, close by. */
export const THROAT: Player = { parts: [["sawtooth", -3, 0.2], ["triangle", 3, 0.24]], bright: 99, top: 620, body: ["peaking", 290, 1.4, 7], attack: 0.14, release: 0.16, joined: 0.45, held: 0.75, shake: 0.006, after: 0.45, slide: 0.09 };

/** The notes of a line from `at`, a unit `unit` seconds long, each held for `held` of its length. */
export function notes(line: Line, at: number, unit: number, o: { readonly by?: number; readonly gain?: number; readonly held?: number; readonly early?: number; readonly d?: Desk } = {}): Note[] {
  const out: Note[] = [];
  sing(line, at, unit, (n, t, dur) => out.push({ f: hz(n) * (o.by ?? 1), at: o.d === undefined ? t : human(o.d, t, o.early), dur: dur * (o.held ?? 0.95), gain: o.gain ?? 0 }));
  return out;
}

/** `player` plays `line`, one note after another, to `to`. */
export function plays(d: Desk, to: AudioNode, player: Player, line: readonly Note[]): void {
  if (line.length === 0) return;
  const { ctx } = d, last = line.at(-1)!, from = line[0]!.at, end = last.at + last.dur + player.release + 0.05;
  const lp = d.filter("lowpass", 1000, 0.55), body = d.filter(player.body[0], player.body[1], player.body[2]), loud = ctx.createGain(), vib = ctx.createOscillator(), depth = ctx.createGain();
  body.gain.value = player.body[3];
  vib.frequency.value = d.between(4.8, 5.5);
  vib.connect(depth);
  const strings = player.parts.map(([type, cents, level]) => {
    const osc = ctx.createOscillator(), a = ctx.createGain();
    osc.type = type;
    osc.detune.value = cents;
    a.gain.value = level;
    depth.connect(osc.frequency);
    osc.connect(a).connect(lp);
    return osc;
  });
  depth.gain.setValueAtTime(0, 0);
  loud.gain.setValueAtTime(0, 0);
  loud.gain.setValueAtTime(0, from);
  line.forEach(({ f, at, dur, gain }, i) => {
    const next = line[i + 1]?.at ?? Infinity, was = i === 0 ? f : line[i - 1]!.f, peak = db(gain), up = Math.min(player.attack, dur * 0.45), off = Math.min(at + dur, next - 0.02);
    for (const osc of strings) {
      osc.frequency.setValueAtTime(was, at);
      osc.frequency.exponentialRampToValueAtTime(f, at + player.slide);
    }
    lp.frequency.setValueAtTime(Math.min(player.top, f * player.bright), at);
    depth.gain.setValueAtTime(0, at);
    if (player.shake > 0 && off - at > player.after + 0.2) {
      depth.gain.setValueAtTime(0, at + player.after);
      depth.gain.linearRampToValueAtTime(f * player.shake, Math.min(off, at + player.after + 0.6));
    }
    loud.gain.linearRampToValueAtTime(peak, at + up);
    loud.gain.linearRampToValueAtTime(peak * player.held, Math.max(at + up + 0.005, off));
    // Joined to the next, or let go.
    if (next - off <= player.release) loud.gain.linearRampToValueAtTime(peak * player.joined, next);
    else {
      loud.gain.linearRampToValueAtTime(0, off + player.release);
      if (next < Infinity) loud.gain.setValueAtTime(0, next);
    }
  });
  for (const osc of [...strings, vib]) {
    osc.start(from);
    osc.stop(end);
  }
  lp.connect(body).connect(loud).connect(to);
}
