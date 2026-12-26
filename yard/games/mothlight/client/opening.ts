// The story a run begins with, as it is played over the rail of the first lighthouse (skin/aloft.ts draws it): what stands
// where, by the ms since each of its two pages came. All three beacons burn; the Eclipse comes over the moon and they go
// out, the one beside Pip last; then it comes nearer and sits down on the furthest of them, and in the others eyes open. Pip
// holds up his lantern, and as the story is left he goes over the rail and down to his place on the sea the run begins on.

/** Where the scene is seen from as the story is told: the eye's height on the glass, and the sea's under it. */
export const HERE = { eye: 0.88, ground: -9.6 } as const;
/** The same on the page after it (skin/night.ts `HORIZON`, and the title's own sea). */
const THERE = { eye: 0.3, ground: -1.59 } as const;
/** Where the Eclipse stands before the moon, on the glass, and how tall. */
export const IT = { x: 0.82, y: 1.34, tall: 1.34 } as const;
/** On the last beacon, as the second page has it. */
const SITS = { x: 1.78, y: 1.56, tall: 1.9 } as const;

export type Aloft = {
  /** In seconds, for all that stirs by itself. */
  readonly time: number;
  /** How bright each beacon burns: the far one on the left, the last on the right, and the one Pip stands on. */
  readonly lit: readonly [west: number, last: number, here: number];
  /** How far round their beams are. */
  readonly turn: number;
  /** The Eclipse on the glass; `there`: how much of its light is seen. */
  readonly it: { readonly x: number; readonly y: number; readonly tall: number; readonly strikes: number; readonly there: number };
  /** How much of the moon is covered, and where that is, on the glass: it goes along behind the Eclipse, which is never seen without its ring of light. */
  readonly cover: number; readonly moon: { readonly x: number; readonly y: number; readonly r: number };
  /** How far the ferry has gone, on the glass. */
  readonly ferry: number;
  /** 0 to 1 each: his lantern held up; his wings unfolded, and how fast they beat; the start he gives; his lantern's flame, 1 as ever. */
  readonly raised: number; readonly opens: number; readonly beats: number; readonly starts: number; readonly flame: number;
  /** The eyes of the keepers in the dark lamp rooms, and whether they are open just now. */
  readonly eyes: number; readonly blinks: number;
  /** How far the gallery is from where it is seen best. */
  readonly off: readonly [x: number, y: number, z: number];
  /** Pip off his place on it; how far he is bent forward, and laid over to a side. */
  readonly leap: { readonly x: number; readonly y: number; readonly z: number; readonly spin: number; readonly bank: number };
  readonly eye: number; readonly ground: number;
  /** How much of his light lies on the water: all of it down there. */
  readonly near: number;
};

/** When each beacon goes out on the first page, the one beside Pip last, and how long one takes to. */
export const OUT_AT = [1750, 2200, 2750] as const;
const GUTTERS = 420;
/** How long he takes down to the sea, from when that page begins to be seen through this one, and how long that takes. */
export const DIVE_MS = 940, FADES = { from: 520, ms: 420 } as const;
/** How far the gallery goes by under the eye, and toward it; and from his place on it to where he stands on the next page, as large as he is there (from a picture of it at 1728 by 934). */
const LIFT = 1.2, PAST = 9.5, LANDS = { x: -5.5, y: 1.06, z: -5.3 } as const;
/** The first page's clock runs this much faster once it is gone on from. */
const HURRIES = 5;

const unit = (x: number): number => Math.min(1, Math.max(0, x));
const smooth = (x: number): number => { const u = unit(x); return u * u * (3 - 2 * u); };
const settles = (x: number): number => 1 - (1 - unit(x)) ** 3;
/** Up and down again within 0 to 1. */
const bump = (x: number): number => Math.sin(Math.PI * unit(x)) ** 2;
const mix = (a: number, b: number, k: number): number => a + (b - a) * k;
/** A flame that goes out: it sinks, catches twice, and is gone. */
const gutters = (ms: number): number => (ms <= 0 ? 1 : Math.max(0, 1 - ms / GUTTERS) * (0.55 + 0.45 * Math.cos(ms * 0.045)));

/** The story as it stands. `first`: ms since it began; `second`: since its second page came, `left`: since it was left; null where that has not been. */
export function aloftAt(first: number, second: number | null, left: number | null): Aloft {
  const told = second ?? left, a = told === null ? first : first - told + told * HURRIES, b = second === null ? 0 : second, time = first / 1000;
  const comes = settles((a - 350) / 1300), sits = second === null ? 0 : smooth((b - 100) / 1500), up = second === null ? 0 : smooth((b - 350) / 800);
  const dives = left === null ? 0 : unit(left / DIVE_MS), over = smooth(dives * 1.7), jumps = smooth(dives * 2.4);
  const it = { x: mix(mix(2.7, IT.x, comes), SITS.x, sits), y: mix(mix(3.5, IT.y, comes), SITS.y, sits) + 0.03 * Math.sin(time * 0.9) + 0.16 * bump(sits), tall: mix(mix(2.1, IT.tall, comes), SITS.tall, sits) };
  const moon = { x: mix(IT.x, SITS.x, sits), y: mix(IT.y, SITS.y, sits) + 0.16 * bump(sits), r: mix(IT.tall, SITS.tall, sits) * 0.36 };
  const away = 1 - settles(first / 2600), starts = bump((a - OUT_AT[2]) / 700);
  return {
    time, lit: [gutters(a - OUT_AT[0]), gutters(a - OUT_AT[1]), gutters(a - OUT_AT[2])], turn: 0.4 + time * 0.9,
    it: { ...it, strikes: Math.max(bump((a - OUT_AT[0] + 250) / 1500), second === null ? 0 : 0.7 * bump((b - 1300) / 800)), there: comes },
    cover: smooth((a - 900) / 750), moon, ferry: -0.1 + 0.011 * Math.min(time, 40),
    raised: Math.max(up, jumps), opens: Math.max(up * 0.22, jumps), beats: Math.max(up * bump((b - 500) / 900), jumps), starts: starts * (1 - up), flame: 1 - 0.5 * starts + 0.45 * up + 0.3 * jumps,
    eyes: second === null ? 0 : smooth((b - 1000) / 260), blinks: Math.sin(b / 1000 * 1.9 + 2.2) > 0.985 ? 0.05 : 1,
    // He goes over the rail, and the eye after him: the gallery passes under it. Then he makes for where he stands on that sea.
    off: [-0.28 * away, -0.3 * away - LIFT * over, 0.55 * away + PAST * over],
    leap: {
      x: 0.5 * bump(dives * 1.7) + LANDS.x * smooth((dives - 0.22) / 0.78), y: LIFT * over + 0.6 * bump(dives * 1.5) + LANDS.y * smooth(dives), z: -PAST * over + LANDS.z * smooth(dives * 1.15),
      spin: -0.55 * bump(dives), bank: 0.4 * bump((dives - 0.15) / 0.85),
    },
    eye: mix(HERE.eye, THERE.eye, smooth(dives)), ground: mix(HERE.ground, THERE.ground, smooth(dives)), near: smooth((dives - 0.35) / 0.5),
  };
}

/** Once the lamps are out: what the still picture of it shows, and a page on which nothing moves. */
export const SETTLED: Aloft = { ...aloftAt(9000, null, null), time: 0, ferry: 0 };
export const settledAt = (page: number): Aloft => (page === 0 ? SETTLED : { ...aloftAt(18000, 9000, null), time: 0, ferry: 0, blinks: 1 });
