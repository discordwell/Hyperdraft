// The moment a light of Viviston goes out, or comes on again. One clock for every picture of the city on the page and for the number beside it, so all of them show the same light at the same time; it goes on from one page to the next. The number changes when the light has gone, not before (asked for so, 2026-12-24).
import { pace, quick, sails, strokes } from '../../client/move/pace.ts';

/** ms as drawn. So long a light takes to go, and has gone, for the number, so long after it began: the stroke, the dark and the number are one moment, on the map and in the bar (asked for so, 2026-12-24). What is left of its time it glows after. */
const LONG = { out: 560, on: 1700 } as const, GONE = 170;
/** One that comes was carried there: it flies over from her for this share of its time, and then the quarter catches. It is what the whole run was for, each container one light, and is as much to be seen as the going out (asked for so, 2026-12-24). */
const FLIES = 0.5, CAME = LONG.on * FLIES;
/** When the last one has caught, all that is lit swells once, so long and from so long after it came. */
const HAILS = { after: 320, long: 900 } as const;
/** So long before a light goes the ship that lies before the city strikes at it (`before.tsx`), ms as drawn: the stroke is there as the light flares up. */
export const FLASH = 90;
/** From one that goes to the next, and all of them within `most`: whoever loses six does not wait six times as long. */
const APART = { out: 520, on: 300 } as const, MOST = { out: 1600, on: 2100 } as const;
/** What she brings sets out before she lies still. And so long the last that went is seen to be dark before the page goes on. */
const BEFORE = 90, SEEN = 60;

/** A light that goes out or comes on, and how far on it is, 0 to 1. */
export type Turning = { readonly on: boolean; readonly t: number };
type Turn = { readonly nth: number; readonly on: boolean; /** When it begins, on the clock below. */ readonly at: number };
const row = (n: number, what: 'out' | 'on', from: number): number[] => { const apart = Math.min(APART[what], MOST[what] / Math.max(1, n - 1)); return Array.from({ length: n }, (_, i) => from + i * apart); };
/** When each that goes and each that comes begins, ms as drawn, and when all of it is over. */
export type Plan = { readonly goes: readonly number[]; readonly comes: readonly number[]; readonly ends: number };
/** Those that go begin as `goes` says, and as soon as the last of them is dark, and not before `from`, `on` come. */
function plan(goes: readonly number[], on: number, from = 0): Plan {
  const gone = goes.at(-1), comes = row(on, 'on', Math.max(from, gone === undefined ? 0 : gone + GONE + 160)), last = comes.at(-1);
  return { goes, comes, ends: last === undefined ? (gone === undefined ? 0 : gone + LONG.out) : last + CAME + HAILS.after + HAILS.long };
}
/** Where she lies: one after another. Somebody hums before each, and is cut off as it is dark (`CUT` in client/sound/page.ts). */
const HUMS = 390, lying = (out: number, on: number): Plan => plan(row(out, 'out', HUMS), on);
/** Of the lights there were, `out` go in so many days and `on` come on again where she arrives. */
export const between = (was: number, is: number, days: number): { readonly out: number; readonly on: number } => { const out = Math.max(0, was - is, Math.min(was, days)); return { out, on: Math.max(0, is - (was - out)) }; };
/** The lights of a journey of so many days, from `was` to `is`. One goes as she passes the stroke of its day, so that a long way is no wait at its end; what comes on again waits until she is there (asked for so, 2026-12-24). `stays`: how long after she has sailed all of it has been seen, less than nothing: before that; and when each is dark or lit; ms as drawn, from the moment she sets out. */
export function sailing(was: number, is: number, days: number): Plan & { readonly stays: number; readonly dark: readonly number[]; readonly lit: readonly number[] } {
  const { out, on } = between(was, is, days), passed = strokes(days).slice(0, out).map((at) => at + FLASH), more = row(out - passed.length, 'out', (passed.at(-1) ?? 0) + APART.out);
  const all = plan([...passed, ...more], on, sails(days) - BEFORE), dark = all.goes.map((at) => at + GONE);
  return { ...all, stays: pace() === 0 ? 0 : (on > 0 ? all.ends : (dark.at(-1) ?? 0) + SEEN) - sails(days), dark, lit: all.comes.map((at) => at + CAME) };
}

/** Which light it is that comes or goes as the count stands at `nth`: below none they turn black from the one that burned longest on, and come out of the black the other way round. Nobody is there under 0: each day in the black stopped the page of the chart (found 2026-12-26). */
export const lightAt = (nth: number): number => (nth < 0 ? -nth - 1 : nth);
let said: number | null = null, turns: readonly Turn[] = [], goal = 0, until = 0;
/** The clock: its own time at `real`, and how much of it goes by in one real ms. A first press hurries it as the shell hurries the page, a second ends it. */
let zero = { real: 0, own: 0, rate: 1 }, frame = 0, way = false;
const HURRY = 4;
const now = (): number => zero.own + (performance.now() - zero.real) * zero.rate;
const hears = new Set<() => void>(), begins = new Set<() => void>();
const says = (n: number): void => { if (said === n) return; const from = said; said = n; for (const h of [...hears]) h(); if (from !== null && turns.length > 0) swells(n > from); };
/** The number is seen to change, wherever it stands. */
function swells(up: boolean): void {
  const color = up ? '#ffe2a8' : '#ff9384';
  document.querySelectorAll('.hf-bar [data-value-of="lights"] > .hf-turns, .lk-viviston-left').forEach((el) => el.animate([{ scale: '1' }, { scale: '1.16', color, offset: 0.3 }, { scale: '1', color, offset: 0.7 }, { scale: '1' }], { duration: 400, easing: 'ease-out' }));
}
function walk(): void {
  const t = now();
  let n = turns.length === 0 ? goal : burns.first;
  for (const turn of turns) if (t >= turn.at + (turn.on ? CAME : GONE)) n = turn.on ? turn.nth + 1 : turn.nth;
  says(n);
  if (t >= until) return burns.set(goal);
  frame = requestAnimationFrame(walk);
}

export const burns = {
  /** How many there were as this began. */
  first: 0,
  /** How many are said to be lit; null before anybody has said it. */
  said: (): number | null => said,
  subscribe: (h: () => void): (() => void) => (hears.add(h), () => void hears.delete(h)),
  busy: (): boolean => turns.length > 0,
  /** So many are lit, and nothing is seen to change. */
  set(n: number): void { cancelAnimationFrame(frame); turns = []; goal = n; says(n); },
  /** From as many as there are: `out` of them go, one after another, and then `on` come on: as `sails` has it on a journey, and one press ends all of that (asked for so, 2026-12-24). */
  go(out: number, on: number, sails?: Plan): void {
    if (said === null) return;
    const from = goal, { goes, comes, ends } = sails ?? lying(out, on), k = quick(); way = sails !== undefined;
    // What is still on its way is done at once: nobody waits for yesterday's light.
    cancelAnimationFrame(frame); turns = []; says(from); burns.first = from; goal = from - out + on; until = ends;
    turns = [...goes.map((at, i): Turn => ({ nth: from - 1 - i, on: false, at })), ...comes.map((at, i): Turn => ({ nth: from - out + i, on: true, at }))];
    zero = { real: performance.now(), own: 0, rate: 1 / k };
    for (const h of [...begins]) h();
    walk();
  },
  /** Called as some of them begin. */
  starts: (h: () => void): (() => void) => (begins.add(h), () => void begins.delete(h)),
  /** On its way to so many already. */
  goal: (): number => goal,
  /** What the light that `nth` others burn longer than does now: how far on it is, 0 to 1, or null when it does nothing. The one that goes and comes again in one journey does first the one and then the other. */
  turn(nth: number): Turning | null {
    const its = turns.filter((turn) => turn.nth === nth); if (its.length === 0) return null;
    const t = now(), one = its.findLast((turn) => t >= turn.at) ?? its[0]!;
    return { on: one.on, t: Math.min(1, Math.max(0, (t - one.at) / LONG[one.on ? 'on' : 'out'])) };
  },
  /** Those that are struck at now: which light it is, and how long ago that began, ms as drawn. */
  struck(): readonly { readonly nth: number; readonly since: number }[] { const t = now(); return turns.flatMap(({ nth, on, at }) => (on || t < at - FLASH ? [] : [{ nth: lightAt(nth), since: t - at + FLASH }])); },
  /** Those on their way from her: which light it is, how far on, 0 to 1, and from where along her it came, 0 at her stern to 1. */
  brought(): readonly { readonly nth: number; readonly t: number; readonly along: number }[] {
    const on = turns.filter((turn) => turn.on), t = now();
    return on.flatMap(({ nth, at }, i) => { const q = (t - at) / CAME; return q <= 0 || q >= 1 ? [] : [{ nth: lightAt(nth), t: q, along: (i + 0.5) / on.length }]; });
  },
  /** How far all that is lit is swelled now that the last one has come, 0 to 1. */
  hails(): number { const last = turns.findLast((turn) => turn.on); if (last === undefined) return 0; const q = (now() - last.at - CAME - HAILS.after) / HAILS.long; return q <= 0 || q >= 1 ? 0 : q < 0.3 ? Math.sin((q / 0.3) * (Math.PI / 2)) : Math.cos(((q - 0.3) / 0.7) * (Math.PI / 2)) ** 2; },
  ends(): void { if (turns.length > 0) burns.set(goal); },
  /** Whoever presses wants to go on, but on a journey it is the way itself that is ended (`client/chart.tsx`). */
  press(): void { if (turns.length === 0 || way) return; if (zero.rate * quick() >= HURRY) return burns.set(goal); zero = { real: performance.now(), own: now(), rate: HURRY / quick() }; },
};
if (typeof window !== 'undefined') for (const what of ['pointerdown', 'keydown'] as const) window.addEventListener(what, () => burns.press(), true);

/** The lamp of a light that goes, by how far on it is: it flares up so that the eye goes there, is dark at `GONE`, and falters twice more as an ember. Over 1 it is larger. One that comes flares up as it lands. */
const GOES = [[0, 1], [0.05, 2.2], [0.13, 1.7], [0.21, 0.9], [0.3, 0.08], [0.4, 0.4], [0.48, 0.07], [0.57, 0.22], [0.67, 0.05], [1, 0]] as const;
const COMES = [[0, 0], [FLIES, 0], [FLIES + 0.035, 3.4], [FLIES + 0.13, 2.2], [0.85, 1.2], [1, 1]] as const;
export function lampAt({ on, t }: Turning): number {
  const way = on ? COMES : GOES, i = way.findIndex(([at]) => at >= t); if (i <= 0) return way[0][1];
  const [a, from] = way[i - 1]!, [b, to] = way[i]!; return from + ((to - from) * (t - a)) / (b - a);
}
/** What is left of the stroke that landed on one that goes, 0 to 1. */
export const hitAt = ({ on, t }: Turning): number => (on ? 0 : Math.max(0, 1 - t / 0.42) ** 1.4);
/** One of its windows, `k` from 0, the farthest from the lamp, to 1, beside it: they go dark from the outside in, and come on from the lamp out. */
export function windowAt({ on, t }: Turning, k: number): number {
  const at = on ? FLIES + 0.03 + 0.38 * (1 - k) : 0.02 + 0.2 * k, q = Math.min(1, Math.max(0, (t - at) / 0.09)); return on ? q : 1 - q;
}
