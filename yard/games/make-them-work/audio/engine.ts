// A small engine, from what happens in it: it fires, the pipe answers, whatever it turns goes round with it. The mowers,
// the leaf blower and the ride-on are this with other numbers.

import { Dice, Filter, type Stroke, TAU, hissing } from "./tape.ts";

export type Engine = {
  /** Turns a minute at `t`, s; and how hard it has to work, 0 to 1. In a loop both come round with it. */
  readonly rpm: (t: number) => number;
  readonly load: (t: number) => number;
  /** How hard it fires at `t`: 1, and 0 once it is switched off and only turns over. Absent: 1. */
  readonly fires?: (t: number) => number;
  /** Turns between two firings: 2 for four strokes, 1 for two, and uneven for two cylinders, one after another. */
  readonly every: readonly number[];
  /** How unlike one firing is to the next, 0 to 1. */
  readonly rough: number;
  /** How long a firing pushes, s, and how much of it is air. */
  readonly push: number; readonly air: number;
  /** What the pipe answers with: Hz, how long to -60 dB (s), how loud. */
  readonly pipe: readonly (readonly [hz: number, ring: number, amp: number])[];
};

/** So many samples of it, in one channel; and where in its turn it stands at each, in turns (what a blade or a fan goes by). `round`: a loop, so it fires and turns a whole number of times. */
export function* engine(name: string, n: number, rate: number, e: Engine, round: boolean): Generator<void, { readonly out: Stroke; readonly turn: Stroke }> {
  const d = new Dice(name), air = hissing(n, `${name}.air`), out = new Float32Array(n), turn = new Float32Array(n), STEP = 64;
  const long = e.every.reduce((a, b) => a + b, 0);
  // How far it turns in all, so that a loop ends where it began.
  let turns = 0;
  for (let i = 0; i < n; i += STEP) turns += (e.rpm((i + STEP / 2) / rate) / 60 / rate) * Math.min(STEP, n - i);
  const whole = Math.max(1, Math.round(turns / long)) * long, k = round ? whole / turns : 1;
  const times = Math.ceil(turns / long + 2) * e.every.length, hard = Float64Array.from({ length: times }, () => 1 - e.rough * d.rng() ** 1.5), late = Float64Array.from({ length: times }, () => (d.rng() - 0.5) * e.rough * 0.05);
  const pipes = e.pipe.map(([hz, ring, amp]) => { const a = Math.exp(-6.908 / (ring * rate)), w = (TAU * hz) / rate; return { c: 2 * a * Math.cos(w), d: a * a, g: amp * (1 - a) * 2 * Math.sin(w), y1: 0, y2: 0 }; });
  const push = Math.exp(-1 / (e.push * rate)), pull = Math.exp(-1 / (e.push * 6 * rate)), hiss = Math.exp(-1 / (e.push * 9 * rate));
  const pre = round ? Math.round(0.4 * rate) : 0;
  let at = 0, next = 0, shot = 0, a = 0, b = 0, c = 0, soft = 0;
  if (pre > 0) {
    for (let i = n - pre; i < n; i++) at -= (e.rpm(i / rate) / 60 / rate) * k;
    // Where the last firings before the start were.
    next = -Math.ceil(-at / long) * long;
  }
  const many = round ? (whole / long) * e.every.length : times;
  for (let i = -pre; i < n; i++) {
    const j = i < 0 ? i + n : i;
    if ((j & 63) === 0 || i === -pre) { var by = (e.rpm(j / rate) / 60 / rate) * k, load = e.load(j / rate), fires = e.fires?.(j / rate) ?? 1; }
    at += by!;
    const id = ((shot % many) + many) % many;
    if (at >= next + late[id]!) {
      const h = hard[id]! * (0.55 + 0.45 * load!) * (0.16 + 0.84 * fires!);
      a += h; b += h; c += h * (0.5 + 0.5 * load!);
      next += e.every[((shot % e.every.length) + e.every.length) % e.every.length]!;
      shot++;
    }
    a *= push; b *= pull; c *= hiss;
    // A push and what flows back after it: as much out as in, so nothing is left standing.
    const x = a - b / 6 + air[j]! * c * e.air;
    soft += 0.6 * (x - soft);
    let y = soft * 0.2;
    for (const p of pipes) { const v = p.c * p.y1 - p.d * p.y2 + x * p.g; p.y2 = p.y1; p.y1 = v; y += v; }
    if (i >= 0) { out[i] = y; turn[i] = at; }
    if ((i & 16383) === 0) yield;
  }
  return { out, turn };
}

/** Where something that turns stands, in turns, at every sample: `hz(t)` turns a second. `round`: a loop, so it turns a whole number of times (`by`: a multiple of so many). */
export function turns(n: number, rate: number, hz: (t: number) => number, round: boolean, by = 1): Stroke {
  let all = 0; const STEP = 32;
  for (let i = 0; i < n; i += STEP) all += (hz((i + STEP / 2) / rate) / rate) * Math.min(STEP, n - i);
  const k = round ? (Math.max(1, Math.round(all / by)) * by) / all : 1, out = new Float32Array(n);
  let at = 0, w = 0;
  for (let i = 0; i < n; i++) { if ((i & 31) === 0) w = (hz((i + 16) / rate) * k) / rate; out[i] = at; at += w; }
  return out;
}

/**
 * An electric motor: brushes that spark, blades that push air. `lines`: how many times a turn, how loud, and (absent 0) how much of it is
 * rough. The air is a band of noise that rises with it. Written over `out`, times `loud(t)`.
 */
export function* motor(out: Stroke, rate: number, name: string, turn: Stroke, o: { readonly lines: readonly (readonly [times: number, amp: number])[]; readonly loud: (t: number) => number; readonly air: readonly [hz: number, q: number, amp: number]; readonly fast?: (t: number) => number; readonly rough?: number; readonly round?: boolean }): Generator<void> {
  const n = out.length, air = hissing(n, `${name}.air`), f = new Filter(rate, o.air[0], o.air[1]), d = new Dice(name), at = o.lines.map(() => d.rng()), slow = new Filter(rate, 24, 0.7), pre = o.round === true ? 4096 : 0;
  let g = 0;
  for (let i = -pre; i < n; i++) {
    const j = i < 0 ? i + n : i;
    if ((j & 31) === 0 || i === -pre) { const t = j / rate; g = o.loud(t); if (o.fast !== undefined) f.to(o.air[0] * o.fast(t)); }
    const a = air[j]!, u = turn[j]!, r = 1 + (o.rough ?? 0.4) * 9 * slow.put(a).low;
    let x = 0;
    for (let k = 0; k < o.lines.length; k++) x += o.lines[k]![1] * Math.sin(TAU * (u * o.lines[k]![0] + at[k]!));
    x = x * r + f.put(a).band * o.air[2];
    if (i >= 0) out[i]! += x * g;
    if ((i & 32767) === 0) yield;
  }
}
