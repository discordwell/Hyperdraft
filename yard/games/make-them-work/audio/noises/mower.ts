// Saturday, seven o'clock: the neighbour mows a lawn that didn't need it. One cylinder, four strokes, some 2,950 turns a
// minute, so it fires 25 times a second and the two ends of its blade go by 98 times: that is a low G, and the tune of the
// game is in G (theme.ts). In thick grass it sags and growls; at the end of each row he presses the handle down, the deck
// comes up, and it runs free for a moment.

import { type Engine, engine } from "../engine.ts";
import type { Layers, Noise } from "../kinds.ts";
import { Dice, Filter, Hand, type Line, Loop, type Sides, type Stroke, TAU, clamp, hissing, on, room, smooth, wander } from "../tape.ts";

export type Mower = {
  readonly name: string;
  readonly seconds: number;
  readonly rpm: number;
  /** When he is at the end of a row, s. */
  readonly rows: readonly number[];
  readonly every: Engine["every"];
  readonly pipe: Engine["pipe"];
  /** How many ends of blades go by in a turn of the engine. */
  readonly tips: number;
  readonly push: number;
  readonly rough: number;
  /** How much the deck hums, and how much the air rushes. */
  readonly hum: number;
  readonly rush: number;
};

/** One of a neighbour's, pushed. */
export const PUSHED: Mower = {
  name: "mower", seconds: 32, rpm: 2950, rows: [9.2, 25.4], every: [2], tips: 2, push: 0.0004, rough: 0.4, hum: 0.3, rush: 0.45,
  pipe: [[112, 0.05, 0.5], [204, 0.042, 0.55], [385, 0.034, 0.75], [620, 0.026, 0.95], [1060, 0.018, 1.2], [1720, 0.012, 1.3], [2850, 0.008, 1.2]],
};

/** What the end of a row does, by the seconds since: the deck is up, and comes down into uncut grass. */
const LIFTED: Line = [[-0.25, 0], [0.15, 1], [1.55, 1], [1.95, 0]];
const REVS: Line = [[-0.25, 0], [0.3, 0.045], [1.6, 0.052], [2.15, -0.075], [2.75, -0.05], [3.7, 0.012], [4.6, 0]];
const WORKS: Line = [[-0.25, 0], [0.2, -0.45], [1.6, -0.45], [2.1, 0.42], [2.9, 0.3], [4.2, 0]];

function ways(m: Mower) {
  const d = new Dice(`${m.name}.ways`), sway = wander(d, 7, m.seconds), thick = wander(d, 3.1, m.seconds), hunt = wander(d, 1.1, m.seconds);
  const since = (t: number, line: Line, none: number): number => m.rows.reduce((s, at) => { const x = ((t - at + 1.5 * m.seconds) % m.seconds) - m.seconds / 2; return s + (x < line[0]![0] || x > line.at(-1)![0] ? none : on(line, x)); }, 0);
  const lifted = (t: number): number => since(t, LIFTED, 0), grass = (t: number): number => clamp(0.25 + 0.75 * thick(t) - lifted(t));
  return {
    lifted, grass,
    rpm: (t: number): number => m.rpm * (1 + since(t, REVS, 0) - 0.022 * (grass(t) - 0.5) + 0.006 * (hunt(t) - 0.5) + 0.006 * (sway(t) - 0.5)),
    load: (t: number): number => clamp(0.45 + 0.35 * grass(t) + since(t, WORKS, 0)),
  };
}

/** The blade under its deck: it chops the air, and the deck, a tin drum, answers. */
function blade(out: Stroke, turn: Stroke, rate: number, m: Mower, name: string, up: (t: number) => number, speed: (t: number) => number, round: boolean): void {
  const n = out.length, air = hissing(n, `${name}.blade`), deck = new Filter(rate, 330, 1.6), rush = new Filter(rate, 760, 0.8), pre = round ? 2048 : 0;
  let u = 0, w = 1;
  for (let i = -pre; i < n; i++) {
    const j = i < 0 ? i + n : i;
    if ((j & 63) === 0 || i === -pre) { const t = j / rate; u = up(t); w = speed(t); rush.to(620 + 420 * u, 0.8); deck.to(300 + 90 * u); }
    const p = turn[j]! * m.tips, x = 0.5 + 0.5 * Math.cos(TAU * p), chop = x * x * x, odd = 0.5 + 0.5 * Math.cos(TAU * turn[j]!);
    const v = (0.22 + 0.78 * chop) * (0.85 + 0.15 * odd), a = air[j]!;
    deck.put(a * v * 1.4 + (chop - 0.3125) * 0.34 * (1 - 0.3 * u)); rush.put(a * v);
    if (i >= 0) out[i]! += w * w * (m.hum * deck.band * (0.62 - 0.1 * u) + m.rush * rush.band * (0.34 + 0.26 * u));
  }
}

/** Heard from far off and through a window: what is low, and the wall of the house across that gives it back. */
export function* afar(from: Sides, rate: number, o: { readonly under?: number; readonly long?: number; readonly dry?: number; readonly round?: boolean } = {}): Generator<void, Sides> {
  const n = from[0].length, under = o.under ?? 620, dim = from.map((x, c) => {
    const [f, g] = [new Filter(rate, under, 0.6), new Filter(rate, under * 1.7, 0.6)], hum = new Filter(rate, 90, 0.7), y = new Float32Array(n), z = from[1 - c]!;
    for (let i = -4096; i < n; i++) { const j = i < 0 ? (i + 4096 * n) % n : i, v = hum.put(g.put(f.put(0.65 * x[j]! + 0.35 * z[j]!).low).low).high; if (i >= 0) y[i] = v; }
    return y;
  }) as unknown as Sides;
  yield;
  const back = yield* room(dim, rate, { long: o.long ?? 1.1, bright: 900, size: 1.7, round: o.round ?? true }), dry = o.dry ?? 0.62;
  for (let c = 0; c < 2; c++) for (let i = 0; i < n; i++) back[c]![i] = back[c]![i]! * 0.9 + dim[c]![i]! * dry;
  return back;
}

export function* mowing(m: Mower, rate: number): Generator<void, Layers> {
  const way = ways(m), t = new Loop(m.name, m.seconds, rate), n = t.n;
  const { out, turn } = yield* engine(m.name, n, rate, { rpm: way.rpm, load: way.load, every: m.every, rough: m.rough, push: m.push, air: 0.5, pipe: m.pipe }, true);
  blade(out, turn, rate, m, m.name, way.lifted, () => 1, true);
  yield;
  // From beside it: what is cut flies up against the deck and out of its side, the valves tick, the handle rattles.
  const c = new Loop(`${m.name}.close`, m.seconds, rate), chips = hissing(n, `${m.name}.chips`), f = new Filter(rate, 2300, 0.7), h = new Filter(rate, 900, 0.7), spit = wander(c, 0.9, m.seconds);
  for (let i = -2048; i < n; i++) {
    const j = (i + n) % n, at = j / rate, x = 0.5 + 0.5 * Math.cos(TAU * turn[j]! * m.tips - 1.1), a = chips[j]!;
    // Blades of grass, not steam: most of it is little, and now and then a tuft.
    const tuft = a * a * a * a;
    const v = h.put(f.put(a * (0.25 + 0.75 * x) * (0.35 + 1.9 * tuft)).band).high * (0.12 + 0.88 * way.grass(at)) * (0.5 + 0.5 * spit(at));
    if (i >= 0) { c.l[j]! += v * 0.42; c.r[j]! += v * 0.58; }
    if ((i & 32767) === 0) yield;
  }
  const ticks = Array.from({ length: 5 }, () => c.struck(c.stroke(0.03), 0, [[c.vary(3100, 0.1), 0.012, 0.5], [c.vary(4700, 0.1), 0.008, 0.35], [c.vary(1350, 0.08), 0.02, 0.3]], 0.0003));
  for (let i = 1; i < n; i++) {
    const was = Math.floor(turn[i - 1]! * 2 + 0.3), is = Math.floor(turn[i]! * 2 + 0.3);
    if (is !== was) c.lay(ticks[Math.floor(c.rng() * 5)]!, i / rate, 0.05 * c.between(0.3, 1), 0.1);
  }
  yield;
  t.l.set(out); t.r.set(out);
  // Two ears: the deck is wide, so each side has a little of the other a moment later.
  const off = Math.round(0.00042 * rate), side = Math.round(0.0021 * rate);
  for (let i = 0; i < n; i++) { const e = out[(i - side + n) % n]!; t.l[i] = 0.82 * out[i]! + 0.24 * e; t.r[i] = 0.82 * out[(i - off + n) % n]! - 0.24 * e; }
  return { far: yield* afar(t.sides, rate), body: t.sides, close: c.sides };
}

/** He lets go of the bar: no spark any more, and it turns over, slower and slower, puffs, rocks back once, and stands. */
export function* halts(m: Mower, rate: number, seconds = 2.6): Generator<void, Sides> {
  const n = Math.round((seconds + 1.4) * rate), rolls = (t: number): number => { const x = clamp(1 - t / seconds); return x ** 1.15; };
  const { out, turn } = yield* engine(`${m.name}.halts`, n, rate, { rpm: (t) => m.rpm * rolls(t), load: () => 0.5, fires: (t) => clamp(1 - t / 0.09), every: m.every, rough: 0.2, push: m.push, air: 0.9, pipe: m.pipe }, false);
  blade(out, turn, rate, m, `${m.name}.halts`, () => 0.25, (t) => rolls(t), false);
  // As it slows each puff is by itself, and rounder.
  const h = new Hand(`${m.name}.last`, rate), end = h.stroke((seconds + 1.4));
  h.burst(end, { at: seconds - 0.05, rise: 0.05, fall: 0.22, hz: 210, to: 120, q: 0.8, amp: 0.05 });
  h.burst(end, { at: seconds + 0.2, rise: 0.06, fall: 0.2, hz: 160, to: 110, q: 0.8, amp: 0.022 });
  h.struck(end, seconds + 0.24, [[740, 0.05, 0.02], [1810, 0.03, 0.012]]);
  // Hot tin.
  h.struck(end, seconds + 0.95, [[2650, 0.05, 0.006], [4100, 0.03, 0.003]]);
  const l = new Float32Array(n), r = new Float32Array(n), off = Math.round(0.00042 * rate), side = Math.round(0.0021 * rate);
  for (let i = 0; i < n; i++) { const v = 1.7 * out[i]! * (0.45 + 0.55 * smooth(rolls(i / rate) * 1.3)), e = i < side ? 0 : out[i - side]! * 0.24; l[i] = 0.82 * v + e + end[i]!; r[i] = 0.82 * (i < off ? 0 : out[i - off]!) * (v / (out[i]! || 1)) - e + end[i]!; }
  return [l, r];
}

/** A stone goes through it. */
const stone = (take: number): Stroke => {
  const h = new Hand(`mower.stone.${take}`, 32_000), s = h.stroke(0.5), hits = [0.004, 0.034, 0.055, 0.1].slice(0, 2 + (take % 3));
  for (const [i, at] of hits.entries()) {
    const f = h.vary(1, 0.05);
    h.struck(s, at, ([[412, 0.13, 0.5], [903, 0.16, 0.7], [1610, 0.12, 0.6], [2480, 0.08, 0.4], [3990, 0.05, 0.25]] as const).map(([hz, ring, amp]) => [hz * f, ring, amp * 0.6 ** i] as const), 0.0004);
    h.burst(s, { at, rise: 0.0004, fall: 0.02, hz: 2600, q: 0.7, amp: 0.5 * 0.6 ** i });
  }
  return s;
};

export const mower: Noise = { seconds: PUSHED.seconds, rate: 32_000, draw: () => mowing(PUSHED, 32_000), stops: () => halts(PUSHED, 32_000), happens: [{ every: [22, 60], takes: 4, draw: stone, loud: 0.16, from: 0.45 }], strays: [0.55, 16] };
