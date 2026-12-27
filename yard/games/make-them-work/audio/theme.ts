// The theme, played as it goes. He whistles: on the first day alone, half of it air, a little beside the note, and at the
// end of a line he has to think how it went on. On the last he whistles the first note of a line and leaves the rest to
// them, and they can't help it, they are very good: a bass, a stapler, somebody's vibraphone, eleven others who whistle in
// thirds. It is one tune in one key all the way.
//
// What lies between is `far` (0 to 1, content/far.ts), and nothing in it happens at one moment: every note of his has a
// place of its own on the way where he lets it go, and every note of theirs one where it comes in, so from one stop to the
// next two or three notes of a hundred have changed hands. Everything else (how late, how much air, how sure) slides.

import { drawn } from "./drawn.ts";
import { laid } from "./live.ts";
import { key as typed } from "./noises/keys.ts";
import { thump } from "./noises/kit.ts";
import { Dice, Filter, Hand, type Stroke, TAU, clamp, mix, note, smooth } from "./tape.ts";
import { BEATS, CHORDS, TUNE } from "./tune.ts";

/** Values in a second of every note here. */
export const NOTE_RATE = 32_000;
const RATE = NOTE_RATE;

// ---- instruments -----------------------------------------------------------------------------------------------------------------

export type Whistled = { /** 0: all of it tone; 1: all of it air. */ readonly air: number; /** Semitones beside it, and from how far below he comes. */ readonly off: number; readonly under: number; readonly shake: number; readonly soft: number };
/** A note whistled: a tone nearly pure, and the breath that makes it, which is as wide as he is unsure. */
export function whistle(h: Hand, midi: number, long: number, w: Whistled): Stroke {
  const s = h.stroke(long + 0.09), f = new Filter(RATE, 1500, 9), g = new Filter(RATE, 3000, 1.2), at = mix(0.012, 0.05, w.soft), start = h.rng(), drift = h.between(-1, 1); let p = 0, hz = 0, env = 0;
  for (let i = 0; i < s.length; i++) {
    const t = i / RATE;
    if ((i & 31) === 0) { const into = Math.exp(-t / 0.045); hz = note(midi + w.off - w.under * into + drift * w.soft * 0.18 * t + w.shake * smooth((t - 0.16) / 0.25) * Math.sin(TAU * (5.3 * t + start))); f.to(hz, mix(26, 7, w.air)); env = Math.min(1, t / at) * clamp((long + 0.07 - t) / 0.07) * (1 - 0.16 * w.soft * Math.sin(t * 23 + start * 6)); }
    p += hz / RATE; const x = h.rng() * 2 - 1, tone = Math.sin(TAU * p) + 0.045 * Math.sin(2 * TAU * p) + 0.012 * Math.sin(3 * TAU * p);
    s[i] = env * (tone * Math.cos((w.air * Math.PI) / 2) * 0.42 + f.put(x).band * mix(0.5, 1.9, w.air) + g.put(x).band * mix(0.012, 0.075, w.air));
  }
  return s;
}
/** A gut string, plucked. */
function bass(h: Hand, midi: number, long: number): Stroke {
  const s = h.stroke(long), hz = note(midi), n = RATE / hz - 0.5, size = Math.ceil(n) + 2, line = new Float32Array(size), lose = 0.001 ** (1 / (hz * 2.6)); let soft = 0, at = 0, was = 0;
  for (let i = 0; i < size; i++) line[i] = soft += 0.16 * (h.rng() * 2 - 1 - soft);
  for (let i = 0; i < s.length; i++) { const back = (at - n + 2 * size) % size, k = Math.floor(back), v = line[k]! + (line[(k + 1) % size]! - line[k]!) * (back - k); line[at] = lose * 0.5 * (v + was); was = v; s[i] = v * Math.min(1, (s.length - i) / (0.06 * RATE), i / 60) * 5; at = (at + 1) % size; }
  h.press(s, 1.3); return thump(h, s, 0, 150, 0.03, 0.12);
}
/** A bar of metal under a soft mallet, and the pipe below it opens and shuts. */
function vibes(h: Hand, midi: number, long: number): Stroke { const s = h.stroke(long), f = note(midi); h.struck(s, 0, [[f, long * 0.95, 0.5], [f * 4, long * 0.34, 0.1], [f * 10.1, 0.05, 0.05]], 0.002); for (let i = 0; i < s.length; i++) s[i]! *= (0.84 + 0.16 * Math.sin((TAU * 4.7 * i) / RATE)) * Math.min(1, (s.length - i) / 900); return h.burst(s, { at: 0, rise: 0.001, fall: 0.014, hz: 1200, q: 0.7, amp: 0.06 }); }
/** A reed, played by somebody who had lessons from the age of four. */
function reed(h: Hand, midi: number, long: number): Stroke {
  const s = h.stroke(long + 0.08), f = note(midi), low = new Filter(RATE, 2600, 0.7), start = h.rng(); let p = 0;
  for (let i = 0; i < s.length; i++) { const t = i / RATE, env = Math.min(1, t / 0.028) * clamp((long + 0.05 - t) / 0.06); p += (f * (1 + 0.0035 * smooth((t - 0.2) * 3) * Math.sin(TAU * (5 * t + start)))) / RATE; let x = 0; for (const [k, a] of [[1, 1], [2, 0.1], [3, 0.42], [4, 0.07], [5, 0.2], [7, 0.1], [9, 0.05]] as const) x += a * Math.sin(TAU * p * k); s[i] = low.put(Math.tanh(x * (0.6 + 0.4 * env)) * 0.24 + (h.rng() - 0.5) * 0.016).low * env; }
  return s;
}

type Player = "bass" | "vibes" | "reed" | "stamp" | "staple" | "keys" | "foot";
const PLAYERS: Readonly<Record<Player, (h: Hand, key: number) => Stroke>> = {
  bass: (h, k) => bass(h, k, 1.1), vibes: (h, k) => vibes(h, k, 1.9), reed: (h, k) => reed(h, k, 0.62),
  stamp: (h) => { const s = thump(h, h.stroke(0.2), 0, 88, 0.15, 1); return h.burst(s, { at: 0, rise: 0.001, fall: 0.02, hz: 900, q: 0.6, amp: 0.3 }); },
  staple: (h) => { const s = h.stroke(0.16); h.struck(s, 0, [[720, 0.025, 0.4], [1650, 0.02, 0.36], [3050, 0.014, 0.24]], 0.0004); h.burst(s, { at: 0, rise: 0.0004, fall: 0.02, hz: 2700, q: 0.6, amp: 0.7 }); return h.struck(s, 0.07, [[1240, 0.016, 0.16], [2600, 0.012, 0.13]], 0.0004); },
  keys: (h) => typed(h, 0, 0.05), foot: (h) => { const s = thump(h, h.stroke(0.16), 0, 112, 0.09, 0.7); return h.burst(s, { at: 0, rise: 0.003, fall: 0.03, hz: 700, q: 0.6, amp: 0.25 }); },
};

/** A note by what makes it: one that he or another whistles, no two alike, or one of an instrument, which are kept. */
export type Note = { readonly seed: string; readonly midi: number; readonly long: number; readonly as: Whistled } | { readonly who: Player; readonly key: number; readonly take: number };
const kept = (n: Extract<Note, { readonly who: Player }>): string => `${n.who}.${n.key}.${n.take}`;
/** It, drawn: some 10 ms of reckoning, which no page has to spare several times a second (drawn.ts). */
export const noted = (n: Note): Stroke => "who" in n ? PLAYERS[n.who](new Hand(`theme.${kept(n)}`, RATE), n.key) : whistle(new Hand(n.seed, RATE), n.midi, n.long, n.as);

// ---- who plays what, and from where on --------------------------------------------------------------------------------------------------

/** Numbers from 0 to 1, evenly spread and in no order. */
function spread(name: string, n: number): readonly number[] { const d = new Dice(name), all = Array.from({ length: n }, (_, i) => (i + 0.5) / n); for (let i = n - 1; i > 0; i--) { const j = Math.floor(d.rng() * (i + 1)); [all[i], all[j]] = [all[j]!, all[i]!]; } return all; }
/** How loud something is that begins to come at `from` and is whole a fifth of the way later. */
const come = (far: number, from: number): number => smooth((far - from) / 0.2);
/** Where on the way he lets go of each note: never of the first of a line. */
const LETS = spread("theme.lets", TUNE.length).map((x, i) => (TUNE[i]!.first === true ? 9 : 0.16 + 0.68 * x));
type Part = { readonly at: number; readonly who: Player; readonly key: number; readonly loud: number; readonly from: number; readonly pan: number };
const BAND: readonly Part[] = ((): readonly Part[] => {
  const raw: Omit<Part, "from">[] = [], add = (at: number, who: Player, key: number, loud: number, pan: number): void => void raw.push({ at, who, key, loud, pan });
  CHORDS.forEach(([root, fifth, ...rest], bar) => { const b = bar * 4; add(b, "bass", root, 0.27, 0); add(b + 2, "bass", fifth, 0.24, 0); if (bar % 4 === 3) add(b + 3 + 2 / 3, "bass", fifth + 1, 0.2, 0); add(b, "stamp", 0, 0.26, 0.05); add(b + 2, "stamp", 0, 0.2, 0.05); add(b + 1, "staple", 0, 0.12, -0.25); add(b + 3, "staple", 0, 0.13, -0.25); for (const x of [0, 1, 1 + 2 / 3, 2, 3, 3 + 2 / 3]) add(b + x, "keys", 0, x % 1 === 0 ? 0.075 : 0.1, 0.35); for (const x of [1 + 2 / 3, 3]) for (const k of rest) add(b + x, "vibes", k, 0.075, 0.45); });
  // Eleven others, in thirds, on what he has let go of (`sings`), are not here: they come with his notes.
  const from: Readonly<Record<Player, readonly [number, number]>> = { bass: [0.1, 0.5], stamp: [0.18, 0.62], staple: [0.3, 0.7], keys: [0.22, 0.74], vibes: [0.36, 0.8], reed: [0, 1], foot: [0, 0] };
  const each = spread("theme.comes", raw.length); return raw.map((p, i) => ({ ...p, from: mix(from[p.who][0], from[p.who][1], each[i]!) })).sort((a, b) => a.at - b.at);
})();
/** A third below, in the key; what the others whistle. */
const THIRDS: Readonly<Record<number, number>> = { 7: 3, 9: 3, 11: 4, 0: 3, 1: 4, 2: 3, 4: 4, 6: 4 };
const below = (key: number): number => key - (THIRDS[key % 12] ?? 3);

// ---- the playing of it --------------------------------------------------------------------------------------------------------------------

/** How far ahead it is laid, s, and how often it looks. */
const AHEAD = 1.6, LOOKS_MS = 350;
export class Theme {
  private readonly ctx: BaseAudioContext; private readonly dry: GainNode; private readonly wet: GainNode; private readonly out: GainNode; private readonly far: () => number; private readonly d: Dice; private readonly kept = new Map<string, AudioBuffer | Promise<AudioBuffer>>();
  /** Where it stands: the beat that comes next, and when it comes. */
  private beat = -1; private when: number; private clock: ReturnType<typeof setInterval> | null = null; private round = 0; private over = false; private readonly drawing: boolean;
  /** `far` is asked again for every beat. `seed`: a drawing is always the same one. */
  constructor(ctx: BaseAudioContext, to: AudioNode, at: number, far: () => number, o: { readonly seed?: string; readonly until?: number } = {}) {
    this.ctx = ctx; this.far = () => clamp(far()); this.d = new Dice(o.seed ?? `theme.${Math.random()}`); this.when = at + 0.25; this.drawing = o.until !== undefined;
    const g = (v: number): GainNode => { const x = ctx.createGain(); x.gain.value = v; return x; }; this.out = g(LEVEL * mix(1.5, 0.72, this.far() ** 0.7)); this.dry = g(1); this.wet = g(0.3); this.dry.connect(this.out);
    // A room of no size: what it is played in, the same from first to last.
    const long = Math.round(1.1 * ctx.sampleRate), ir = ctx.createBuffer(2, long, ctx.sampleRate); for (let c = 0; c < 2; c++) { const x = new Float32Array(long), f = new Filter(ctx.sampleRate, 3200, 0.6), dice = new Dice(`theme.room.${c}`); for (let i = 0; i < long; i++) { const t = i / ctx.sampleRate; x[i] = f.put((dice.rng() * 2 - 1) * Math.exp(-t * 6.2) * Math.min(1, t * 120)).low * 0.1; } ir.copyToChannel(x, c); }
    const room = ctx.createConvolver(); room.normalize = false; room.buffer = ir; this.wet.connect(room).connect(this.out); this.out.connect(to);
    if (o.until !== undefined) { while (this.when < o.until) this.next(); } else { this.looks(); this.clock = setInterval(() => this.looks(), LOOKS_MS); }
  }
  private looks(): void { if (this.over) return; const now = this.ctx.currentTime; if (this.when < now - 0.5) this.when = now + 0.1; while (this.when < now + AHEAD) this.next(); }
  private play(x: AudioBuffer, at: number, loud: number, pan: number, send: number): void { const s = this.ctx.createBufferSource(), g = this.ctx.createGain(), p = this.ctx.createStereoPanner(); s.buffer = x; g.gain.value = loud; p.pan.value = pan; s.connect(g).connect(p); p.connect(this.dry); if (send > 0) p.connect(this.wet); s.start(Math.max(0, at)); }
  private player(who: Player, key: number): Note { return { who, key, take: who === "keys" ? Math.floor(this.d.rng() * 5) : 0 }; }
  /** A note at its time. It is drawn away from the page, well ahead; what comes too late is left out. */
  private note(n: Note, at: number, loud: number, pan: number, send = 1): void {
    if (loud < 0.002) return;
    const k = "who" in n ? kept(n) : null, b = (k === null ? undefined : this.kept.get(k)) ?? (this.drawing ? laid(this.ctx, [noted(n)], RATE) : drawn({ what: "note", note: n }).then(([x]) => laid(this.ctx, x!.sides, x!.rate)));
    if (k !== null) this.kept.set(k, b);
    if (b instanceof Promise) void b.then((x) => { if (!this.over && at > this.ctx.currentTime - 0.03) this.play(x, at, loud, pan, send); }); else this.play(b, at, loud, pan, send);
  }

  /** One beat of it, whoever has something on it; and how long it is till the next. */
  private next(): void {
    const far = this.far(), shy = 1 - far, d = this.d; this.out.gain.setTargetAtTime(LEVEL * mix(1.5, 0.72, far ** 0.7), this.when, 0.4);
    const long = mix(0.76, 0.605, smooth(far)), at = this.when, b = this.beat; this.beat++;
    if (b < 0) { this.when += long * mix(1.6, 1, far); return; }
    const i = b % BEATS, here = (x: number): number => at + (x - i) * long;
    // His foot: he begins with it, and somebody with a stamp does it better in the end.
    if (i % 2 === 0) this.note(this.player("foot", 0), at + shy ** 1.3 * d.between(-0.05, 0.07), 0.2 * shy ** 0.8 * d.between(0.5, 1) * (d.chance(0.12 * shy) ? 0 : 1), -0.1, 0.5);
    for (const p of BAND) if (p.at >= i && p.at < i + 1) { const l = come(far, p.from); if (l > 0) this.note(this.player(p.who, p.key), here(p.at) + d.between(-0.004, 0.006), p.loud * l * d.between(0.88, 1.05), p.pan, p.who === "bass" ? 0.3 : 0.8); }
    for (const [n, x] of TUNE.entries()) if (x.at >= i && x.at < i + 1) this.sings(n, here(x.at), long, far);
    // At the end of a line he has to think.
    const line = TUNE.find((x) => x.first === true && x.at >= i + 1 && x.at < i + 2), thinks = line === undefined ? 0 : shy ** 2.2 * d.rng() * 1.15 * long;
    this.when = at + long * (1 + shy ** 1.5 * d.between(-0.07, 0.09)) + thinks; if (this.beat >= BEATS) { this.beat = 0; this.round++; this.when += long * mix(3, 0, smooth(far * 1.3)); }
  }
  private sings(n: number, at: number, beat: number, far: number): void {
    const x = TUNE[n]!, d = this.d, shy = 1 - far, his = 1 - smooth((far - LETS[n]!) / 0.16), long = x.long * beat * mix(0.74, 0.94, far), seed = `w.${n}.${this.round}.${d.rng()}`, late = shy ** 1.4 * d.between(-0.06, 0.12) + far ** 2 * (x.first === true ? 0.07 : 0.02);
    if (his > 0.01) {
      // Now and then only air comes. He goes on as if that had been the note.
      const fails = d.chance(0.17 * shy ** 1.6 + (x.key > 89 ? 0.3 * shy ** 2 : 0)), w = { air: clamp(fails ? 0.97 : mix(0.13, 0.66, shy ** 1.2) + d.between(-0.08, 0.1) * shy), off: d.between(-0.55, 0.4) * shy ** 1.5, under: mix(0.35, 1.7, shy) * d.between(0.6, 1.2), shake: mix(0.24, 0.03, shy) * (x.long > 0.9 ? 1 : 0.3), soft: shy };
      this.note({ seed, midi: x.key, long: Math.max(0.09, long), as: w }, at + late, his * mix(0.36, 0.42, far) * (1 + shy * d.between(-0.35, 0.2)), -0.08, mix(0.5, 1, far));
    }
    // What he lets go of they take: one has it on the reed, exactly, and more and more of them are under it.
    const theirs = 1 - his; if (theirs > 0.01) { this.note(this.player("reed", x.key - 12), at, 0.3 * theirs * Math.min(1, long / 0.3), 0.22, 1); this.note(this.player("vibes", x.key), at + 0.004, 0.15 * theirs, 0.42, 1); }
    const all = come(far, 0.55 + 0.35 * ((n * 0.618) % 1)); if (all > 0 && x.first !== true) for (const [k, off, pan] of [[below(x.key), 0.05, -0.55], [x.key, -0.06, 0.6]] as const) this.note({ seed: `${seed}.${k}`, midi: k, long: Math.max(0.09, long), as: { air: 0.3, off, under: 0.3, shake: 0.14, soft: 0.25 } }, at + d.between(0, 0.012), 0.085 * all, pan, 1);
  }
  /** It goes out within so many seconds. */
  ends(over = 0.6): void { if (this.over) return; this.over = true; if (this.clock !== null) clearInterval(this.clock); const t = this.ctx.currentTime; this.out.gain.setTargetAtTime(0, t, over / 4); }
}
/** On all of it. */
const LEVEL = 0.36;
