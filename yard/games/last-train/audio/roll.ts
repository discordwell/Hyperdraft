// The train itself, under everything else: her wheels over the joints of the rail, her steam, the rumble and the wind. It
// is drawn in the page (tape.ts), so no line is ever asked for a file of it, and it goes on for hours, so it is quiet, dark
// and never the same twice in a row: each joint is a stroke of another take, weight and moment, a carriage crosses one and
// not the next, and the steam and the wind come and go by themselves. What is loud and known again is left out of it: a
// thing that can be told from the rest is counted when it comes round.
//
// The joints come at the pace of the land in the picture (client/rail/ride.ts `JOINT`, parts.ts `CRUISE`). No song keeps to them
// (client/tune.ts): a band's beat comes and goes by three in a hundred, so they lie far enough under it to be no drum of it.

import type { AudioBed } from "../../../packages/shell/src/game.ts";
import type { Mode, Stroke } from "./tape.ts";
import { Tape } from "./tape.ts";

/** From one joint of the rail to the next while the player thinks, s. */
export const BEAT = 0.915;

/** What runs on past a loop's end, s, and is laid over its start: the ring of the last strokes, and the air, which goes out over its own beginning. */
const TAIL = 1.5;

/** Up over a loop's first `TAIL` and down over its last, so that the two laid over each other are one level. */
const around = (seconds: number) => (t: number): number => (t < TAIL ? Math.sin((Math.PI / 2) * (t / TAIL)) : t > seconds ? Math.cos((Math.PI / 2) * Math.min(1, (t - seconds) / TAIL)) : 1);

/** A wheel dropped over a gap in the rail: iron on iron with the weight of a carriage on it. `far`: heard from a long way off, only what is low is left. */
function wheel(t: Tape, weight: number, far: boolean): Stroke {
  const k = t.vary(1, 0.05);
  const modes: Mode[] = ([[92, 0.17, 0.85], [176, 0.13, 0.8], [318, 0.1, 0.62], [547, 0.075, 0.42], [893, 0.055, 0.3], [1465, 0.04, 0.17], [2380, 0.03, 0.1]] as const)
    .filter(([hz]) => !far || hz < 600)
    .map(([hz, ring, amp]) => [t.vary(hz * k, 0.02), ring * (far ? 1.5 : 1), amp * t.between(0.7, 1.1)]);
  const s = t.struck(t.stroke(0.34), 0, modes, far ? 0.006 : 0.0012);
  if (!far) t.burst(s, { at: 0, rise: 0.0006, fall: 0.03, hz: t.between(1300, 2100), q: 0.8, amp: 0.5 });
  t.burst(s, { at: 0.004, rise: 0.004, fall: 0.11, hz: 420, to: 190, q: 0.8, amp: 0.5 });
  t.press(s, 1.3);
  for (let i = 0; i < s.length; i++) s[i]! *= weight;
  return s;
}

/** One beat of the exhaust, soft: she is only keeping her pace. */
function breath(t: Tape): Stroke {
  const s = t.stroke(0.36);
  t.burst(s, { at: 0, rise: 0.022, fall: 0.3, hz: t.vary(620, 0.12), to: 300, q: 0.8, amp: 1 });
  return t.burst(s, { at: 0.02, rise: 0.05, fall: 0.24, hz: 1500, to: 800, q: 0.7, amp: 0.25 });
}

/** So many of a stroke, each a piece of work of its own for the page (`drawn`). */
function* many<T>(n: number, make: () => T): Generator<void, readonly T[]> {
  const all: T[] = [];
  for (let i = 0; i < n; i++) {
    all.push(make());
    yield;
  }
  return all;
}

type Rolling = {
  readonly joints: number;
  readonly far: boolean;
  /** How loud each is: her own wheels, the carriages', the steam, the rumble, the wind. */
  readonly level: { readonly wheels: number; readonly cars: number; readonly steam: number; readonly rumble: number; readonly wind: number };
};

/** She rolls, for so many joints. */
function* rolling(t: Tape, o: Rolling): Generator<void> {
  const long = o.joints * BEAT;
  const edge = around(long);
  const hers = yield* many(7, () => wheel(t, t.between(0.85, 1), o.far));
  const theirs = yield* many(9, () => wheel(t, t.between(0.6, 0.9), o.far));
  const breaths = yield* many(6, () => breath(t));
  const [near, second, third, steam] = [t.wander(23, long), t.wander(13, long), t.wander(17, long), t.wander(19, long)];
  let last = -1;
  /** Any of them but the one just heard. */
  const other = (all: readonly Stroke[]): Stroke => {
    let i = Math.floor(t.rng() * all.length);
    if (i === last) i = (i + 1) % all.length;
    last = i;
    return all[i]!;
  };
  for (let j = 0; j < o.joints; j++) {
    const at = j * BEAT + t.between(0, 0.007);
    const w = o.level.wheels * (0.55 + 0.45 * near(at)) * t.between(0.8, 1.1);
    t.lay(other(hers), at, w, { pan: -0.3 }, t.vary(1, 0.03));
    t.lay(other(hers), at + t.between(0.092, 0.106), w * t.between(0.5, 0.8), { pan: -0.22 }, t.vary(0.96, 0.03));
    // The carriages behind her: each has a gap of its own to the next, and now and then one is hardly heard.
    for (const [after, pan, level] of [[0.31, 0.12, 0.75 * second(at)], [0.608, 0.42, 0.6 * third(at)]] as const) {
      if (t.rng() < 0.16) continue;
      const g = o.level.cars * level * t.between(0.55, 1.1);
      const when = at + after + t.between(-0.018, 0.018);
      t.lay(other(theirs), when, g, { pan }, t.vary(1.06, 0.05));
      if (t.rng() < 0.82) t.lay(other(theirs), when + t.between(0.078, 0.1), g * t.between(0.45, 0.95), { pan: pan + 0.06 }, t.vary(1.02, 0.05));
    }
    for (const half of [0.02, 0.4775]) t.lay(breaths[Math.floor(t.rng() * breaths.length)]!, at + half, o.level.steam * steam(at + half) ** 2.2 * t.between(0.6, 1), { pan: -0.4 }, t.vary(1, 0.07));
    if (j % 4 === 3) yield;
  }
  const [low, gust, veer] = [t.wander(8, long), t.wander(11, long), t.wander(7, long)];
  yield* t.air({ from: 0, to: long + TAIL, hz: () => 105, q: 0.75, amp: (x) => o.level.rumble * (0.6 + 0.4 * low(x)) * edge(x), wide: 0.5 });
  yield* t.air({ from: 0, to: long + TAIL, hz: (x) => 330 + 60 * veer(x), q: 0.8, amp: (x) => 0.34 * o.level.rumble * (0.5 + 0.5 * low(x + 3)) * edge(x), wide: 0.7 });
  yield* t.air({ from: 0, to: long + TAIL, hz: (x) => 480 + 620 * gust(x), q: 1.3, amp: (x) => o.level.wind * (0.2 + 0.8 * gust(x) ** 2) * edge(x), wide: 1 });
}

/** Standing at a stop, in steam: the boiler simmers, the brake pump wakes for a few strokes and stops, hot iron ticks. */
function* standing(t: Tape, long: number): Generator<void> {
  const edge = around(long);
  const thumps = yield* many(4, () => t.burst(t.struck(t.stroke(0.3), 0, [[t.vary(118, 0.04), 0.14, 0.7], [t.vary(236, 0.04), 0.1, 0.5], [t.vary(431, 0.04), 0.06, 0.3]], 0.004), { at: 0.03, rise: 0.02, fall: 0.2, hz: t.vary(1500, 0.1), to: 900, q: 0.8, amp: 0.55 }));
  for (const [from, strokes] of [[3.4, 6], [19.7, 4], [33.1, 7]] as const) {
    let at = from;
    for (let i = 0; i < strokes; i++) {
      t.lay(thumps[Math.floor(t.rng() * 4)]!, at, 0.05 * t.between(0.7, 1), { pan: -0.35 }, t.vary(1, 0.03));
      at += i % 2 === 0 ? t.between(0.42, 0.5) : t.between(0.66, 0.82);
    }
  }
  for (let at = 1.2; at < long; at += t.between(1.1, 5.2)) t.lay(t.struck(t.stroke(0.09), 0, [[t.between(1700, 2700), 0.05, 0.7], [t.between(3000, 4200), 0.03, 0.4]]), at, t.between(0.006, 0.018), { pan: t.between(-0.6, 0.3) });
  yield;
  const [simmer, gust, veer] = [t.wander(9, long), t.wander(12, long), t.wander(8, long)];
  yield* t.air({ from: 0, to: long + TAIL, hz: (x) => 2500 + 700 * veer(x), q: 0.7, amp: (x) => 0.006 * (0.4 + 0.6 * simmer(x)) * edge(x), wide: 0.4 });
  yield* t.air({ from: 0, to: long + TAIL, hz: () => 240, q: 0.7, amp: (x) => 0.016 * (0.6 + 0.4 * simmer(x + 4)) * edge(x), wide: 0.5 });
  yield* t.air({ from: 0, to: long + TAIL, hz: (x) => 420 + 460 * gust(x), q: 1.2, amp: (x) => 0.014 * (0.2 + 0.8 * gust(x) ** 2) * edge(x), wide: 1 });
}

/** The run lost: no train any more. Wind over open country, the wires singing in it when it blows, a plate somewhere that is not fast. */
function* wind(t: Tape, long: number): Generator<void> {
  const edge = around(long);
  const [gust, veer, sings] = [t.wander(12, long), t.wander(7, long), t.wander(9, long)];
  yield* t.air({ from: 0, to: long + TAIL, hz: (x) => 170 + 130 * gust(x), q: 0.8, amp: (x) => 0.12 * (0.35 + 0.65 * gust(x)) * edge(x), wide: 0.8 });
  yield* t.air({ from: 0, to: long + TAIL, hz: (x) => 430 + 700 * gust(x) + 90 * veer(x), q: 1.8, amp: (x) => 0.145 * (0.12 + 0.88 * gust(x) ** 1.8) * edge(x), wide: 1 });
  // The wires: F sharp and the C sharp over it, and only while it blows.
  for (const [hz, amp] of [[370, 0.085], [554.4, 0.058], [740, 0.027]] as const)
    yield* t.air({ from: 0, to: long + TAIL, hz: (x) => hz * (1 + 0.004 * (veer(x) - 0.5)), q: 46, amp: (x) => amp * Math.max(0, 0.75 * gust(x) + 0.5 * sings(x) - 0.45) * edge(x), wide: 0.6 });
  for (const at of [6.1, 6.9, 21.3, 34.6, 35.1, 36.3]) {
    const plate = t.struck(t.stroke(0.9), 0, ([[211, 0.5, 0.5], [338, 0.6, 0.6], [597, 0.45, 0.4], [911, 0.3, 0.2]] as const).map(([hz, ring, amp]) => [t.vary(hz, 0.01), ring, amp] as const), 0.004);
    t.lay(plate, at + t.between(-0.3, 0.3), t.between(0.02, 0.048), { pan: 0.55 });
  }
}

/** Daisy's own bell knocks on her neck: sheet iron, dull, and not in tune with anything. */
function clonk(t: Tape): Stroke {
  const modes: Mode[] = ([[347, 0.34, 0.6], [548, 0.3, 0.9], [829, 0.2, 0.7], [1243, 0.12, 0.5], [1871, 0.06, 0.16]] as const).map(([hz, ring, amp]) => [t.vary(hz, 0.006), ring, amp * t.between(0.7, 1.1)]);
  return t.burst(t.struck(t.stroke(0.8), 0, modes, 0.0015), { at: 0, rise: 0.0006, fall: 0.02, hz: 1500, q: 0.9, amp: 0.3 });
}

/** Her steps are no longer the wheels': every third or fourth joint, and never on it, the bell swings once, or knocks back. */
function* bell(t: Tape, joints: number): Generator<void> {
  const strokes = yield* many(5, () => clonk(t));
  for (let j = 0; j < joints - 1; j += t.rng() < 0.55 ? 3 : 4) {
    let at = (j + t.between(0.16, 0.44)) * BEAT;
    let w = 0.13 * t.between(0.7, 1);
    for (const goes of [1, 0.7, 0.3]) {
      if (t.rng() > goes) break;
      t.lay(strokes[Math.floor(t.rng() * strokes.length)]!, at, w, { pan: -0.3 }, 1);
      at += t.between(0.17, 0.31);
      w *= t.between(0.35, 0.65);
    }
    yield;
  }
}

/** How many joints he who holds the act is on his way before he is in step with her. */
export const FALLS_IN = 4;
/** How long one hears of it, joints: from where he stands beside her he sinks under his own music, and is gone long before the loop ends. */
const COMING = 128;
/** How loud he is, joints from where he was first heard: over her own wheels from the first, for until his tune falls there is nothing else to hear. */
const NEARS = [[0, 0.35], [2, 0.8], [FALLS_IN, 1.35], [6, 0.95], [16, 0.32], [60, 0.14], [100, 0]] as const;
/** How much of her own wheels is laid over them meanwhile, joint by joint: two trains, each heard. */
const HERS = [0.3, 0.34, 0.38, 0.42, 0.34, 0.17] as const;
const nears = (j: number): number => {
  const i = NEARS.findIndex(([at]) => at > j);
  if (i < 0) return 0;
  const [[a, from], [b, to]] = [NEARS[Math.max(0, i - 1)]!, NEARS[i]!];
  return b === a ? to : from + ((to - from) * (j - a)) / (b - a);
};

/** One fall of a hoof on hard ground, with a horse of his weight on it. */
function hoof(t: Tape): Stroke {
  const s = t.struck(t.stroke(0.3), 0, ([[84, 0.09, 0.9], [163, 0.06, 0.8], [331, 0.04, 0.5], [705, 0.02, 0.25]] as const).map(([hz, ring, amp]) => [t.vary(hz, 0.05), ring, amp * t.between(0.8, 1.1)] as const), 0.003);
  return t.press(t.burst(s, { at: 0, rise: 0.002, fall: 0.045, hz: t.vary(520, 0.1), to: 260, q: 0.8, amp: 0.8 }), 1.4);
}

/**
 * Who holds the act comes up from behind, under her own beat: slower than hers and heavier, on no joint of hers; at the
 * fourth he is beside her and falls into step, and keeps it. `rides`: he has no engine, he has a horse. Begun on a joint
 * of the bed under it, as a layer is, it is in step when he is.
 */
function* comes(t: Tape, rides: boolean): Generator<void> {
  const falls = yield* many(6, () => (rides ? hoof(t) : wheel(t, t.between(0.9, 1.1), false)));
  const steam = yield* many(4, () => breath(t));
  let n = 0;
  const lay = (at: number, gain: number, pan: number, speed: number): void => t.lay(falls[n++ % falls.length]!, at, gain, { pan }, t.vary(speed, 0.02));
  /** One turn of his, `at` joints in, `k` of its full weight. */
  const turn = (at: number, k: number): void => {
    // He draws level from the right, where she has been.
    const [w, pan] = [nears(at) * k * t.between(0.92, 1.06), 0.75 - 0.45 * Math.min(1, at / FALLS_IN)];
    const from = at * BEAT + (at < FALLS_IN ? 0 : t.between(0, 0.005));
    if (rides) for (const [after, hard] of [[0, 1], [0.15, 0.55], [0.262, 0.8]] as const) lay(from + after * t.vary(1, 0.04), 0.3 * w * hard, pan, 0.95);
    else {
      for (const [after, hard, speed] of [[0, 1, 0.66], [0.155, 0.75, 0.63], [0.47, 0.35, 0.74], [0.6, 0.28, 0.72]] as const) lay(from + after, 0.34 * w * hard, pan, speed);
      t.lay(steam[n % steam.length]!, from + 0.03, 0.16 * w, { pan }, 0.6);
    }
  };
  const hers = yield* many(4, () => wheel(t, t.between(0.85, 1), false));
  HERS.forEach((w, j) => {
    for (const [after, hard, pan] of [[0, 1, -0.3], [0.099, 0.65, -0.22], [0.31, 0.5, 0.12], [0.608, 0.42, 0.42]] as const)
      t.lay(hers[(j + Math.round(after * 10)) % hers.length]!, j * BEAT + after + t.between(0, 0.006), w * hard * t.between(0.9, 1.05), { pan }, t.vary(1, 0.03));
  });
  yield;
  // On his way: a turn of his takes a quarter longer than one of hers, and less and less.
  for (const at of rides ? [0.36, 0.98, 1.59, 2.19, 2.78, 3.37] : [0.42, 1.67, 2.86]) turn(at, 1);
  yield;
  for (let j = FALLS_IN; j < 100; j += rides ? 0.5 : 1) {
    turn(j, j % 1 === 0 ? 1 : 0.7);
    if (j % 4 === 0) yield;
  }
  yield* t.air({ from: 0, to: 24 * BEAT, hz: () => 88, q: 0.8, amp: (x) => (rides ? 0.02 : 0.06) * nears(x / BEAT) * Math.max(0, 1 - x / (24 * BEAT)), wide: 0.4 });
}

type Bed = Extract<AudioBed, { readonly seconds: number }>;

/** How loud all of it is on the bus of the music (client/audio.ts `mix`). */
const LEVEL = 1.25;

/** How long a page is kept from drawing at most while a loop is written, ms. */
const SLICE_MS = 5;

/** A loop written a slice at a time, for the page (`AudioBed.draw`). */
function drawn(id: string, seconds: number, rate: number, write: (t: Tape) => Generator<void>): Bed {
  return {
    // Iron on iron is no music: who turns the music down still hears her roll.
    bus: "effects",
    seconds,
    tail: TAIL,
    rate,
    async draw(ctx) {
      const t = new Tape(id, seconds + TAIL, rate);
      let since = performance.now();
      for (const _ of write(t)) {
        if (performance.now() - since < SLICE_MS) continue;
        await new Promise<void>((go) => setTimeout(go, 0));
        since = performance.now();
      }
      const b = ctx.createBuffer(2, t.l.length, rate);
      b.getChannelData(0).set(t.l);
      b.getChannelData(1).set(t.r);
      const src = ctx.createBufferSource();
      src.buffer = b;
      const level = ctx.createGain();
      level.gain.value = LEVEL;
      src.connect(level).connect(ctx.destination);
      src.start(0);
    },
  };
}

const JOINTS = 64;

/**
 * So far in the train at speed begins, s: a boss's wheels come in on a joint of hers half a second on at the soonest
 * (packages/shell/src/audio/player.ts `TUNE`), and from her first joint on that would be the next one, 0.9 s after the page.
 */
const SOONEST = 0.4;

/**
 * Her wheels at speed under a fight's song, and her bell over it, dB. Three in ten of their strokes stand out of it by 6 dB, where
 * it was five of a tune that kept their beat; of the bell's, five.
 */
const UNDER_SONG = -4, OVER_SONG = 3;

export const ROLL = {
  /** At speed, near: the title, and a fight. */
  "roll.near": { ...drawn("roll.near", JOINTS * BEAT, 16_000, (t) => rolling(t, { joints: JOINTS, far: false, level: { wheels: 0.2, cars: 0.14, steam: 0.06, rumble: 0.02, wind: 0.012 } })), begins: [SOONEST], level: UNDER_SONG },
  /** Over it while she is near her end. */
  "bell.low": { ...drawn("bell.low", 45 * BEAT, 16_000, (t) => bell(t, 45)), layerOf: "roll.near", enters: BEAT, level: OVER_SONG },
  /** Over it as an act's boss draws up beside her (client/beds.ts): his wheels, and the Devil's horse. */
  "roll.comes": { ...drawn("roll.comes", COMING * BEAT, 8_000, (t) => comes(t, false)), layerOf: "roll.near", enters: BEAT },
  "roll.rides": { ...drawn("roll.rides", COMING * BEAT, 8_000, (t) => comes(t, true)), layerOf: "roll.near", enters: BEAT },
  /** Over the act's chart: the same train, small and far off. */
  "roll.far": drawn("roll.far", 56 * BEAT, 12_000, (t) => rolling(t, { joints: 56, far: true, level: { wheels: 0.095, cars: 0.07, steam: 0.016, rumble: 0.012, wind: 0.015 } })),
  /** At a stop, and beside what a fight paid. */
  "roll.stands": drawn("roll.stands", 43, 16_000, (t) => standing(t, 43)),
  /** The same bell over that. */
  "bell.rests": { ...drawn("bell.low", 45 * BEAT, 16_000, (t) => bell(t, 45)), layerOf: "roll.stands", enters: BEAT, level: OVER_SONG },
  /** After a run that was lost. */
  "roll.wind": drawn("roll.wind", 46, 16_000, (t) => wind(t, 46)),
} as const satisfies Readonly<Record<string, Bed>>;
