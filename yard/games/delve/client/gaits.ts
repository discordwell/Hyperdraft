// How a foe goes on its legs, on four (2026-12-24, as asked: "legs that walk, first heavy and slow, second quicker and
// lower, paws heard ... The walk belongs to every four-legged foe of the game, so build it as the kind and not for these
// two") and on two (2026-12-24, as asked: "The wolves' walk for two legs, boots for the sound, one heavy and one light").
// The stage moves the body by it (skin/walks.ts), and its feet are heard where they come down (blow-sounds.ts).

/** Which of the four: the front or the hind one, on our side or the far one; and which of a man's two. */
export type Leg = "front" | "far front" | "hind" | "far hind" | "near" | "far";

export type Gait = {
  /** How long it takes from the edge to its place, ms at Normal, and after how many of them the replay goes on. */
  readonly ms: number; readonly waits: number;
  /** How many times it puts all it has down on the way; when in each of those each comes down; and for how much of it that one stays there. */
  readonly strides: number; readonly lands: Readonly<Partial<Record<Leg, number>>>; readonly stays: number;
  /** How far a leg swings either way (degrees), and how high its foot comes up (cells). */
  readonly swings: number; readonly lifts: number;
  /** The body: its legs bent by so much, off the ground by so much between two landings, how far its front dips and rises, and its head up and back. */
  readonly low: number; readonly up: number; readonly rocks: number; readonly nod: number; readonly reach: number;
  /** A man's: how far he leans into it (degrees), and how far his arms swing. His body sinks by `up` onto each foot that comes down. */
  readonly leans?: number; readonly arms?: number;
  /** How much of its way is behind it `u` of its time in. */
  readonly along: (u: number) => number;
};

/**
 * Heavy: hind legs, then front legs, and slower as it comes. Quick: two and two across, low, and it stops short. What waits creeps, one paw at a time.
 * A man tramps, or trips along; and one who waits steals in.
 */
export const GAITS = {
  heavy: { ms: 900, waits: 350, strides: 4, lands: { hind: 0, "far hind": 0.09, front: 0.44, "far front": 0.55 }, stays: 0.42, swings: 34, lifts: 3, low: 0, up: 1.5, rocks: 5, nod: -4, reach: 0, along: (u) => 1 - (1 - u) ** 1.55 },
  quick: { ms: 620, waits: 350, strides: 4, lands: { hind: 0, "far front": 0.03, "far hind": 0.5, front: 0.53 }, stays: 0.4, swings: 38, lifts: 2, low: 3, up: 0.8, rocks: 1.5, nod: -10, reach: -3, along: (u) => 1 - (1 - u) ** 1.25 },
  creeps: { ms: 560, waits: 0, strides: 1.5, lands: { hind: 0, front: 0.25, "far hind": 0.5, "far front": 0.75 }, stays: 0.62, swings: 24, lifts: 2, low: 4, up: 0, rocks: 1, nod: -12, reach: -2, along: (u) => 1 - (1 - u) ** 1.4 },
  tramps: { ms: 1000, waits: 350, strides: 2.5, lands: { near: 0, far: 0.5 }, stays: 0.6, swings: 32, lifts: 4, low: 0, up: 1.8, rocks: 3, nod: -4, reach: 0, leans: 6, arms: 14, along: (u) => 1 - (1 - u) ** 1.35 },
  trips: { ms: 860, waits: 350, strides: 3.5, lands: { near: 0, far: 0.5 }, stays: 0.52, swings: 34, lifts: 3, low: 1, up: 1, rocks: 1.5, nod: 2, reach: 0, leans: 9, arms: 22, along: (u) => 1 - (1 - u) ** 1.25 },
  steals: { ms: 560, waits: 0, strides: 1, lands: { near: 0, far: 0.5 }, stays: 0.62, swings: 24, lifts: 3, low: 1, up: 0, rocks: 1, nod: -6, reach: -1, leans: 7, arms: 0, along: (u) => 1 - (1 - u) ** 1.4 },
} as const satisfies Readonly<Record<string, Gait>>;
export type Goes = keyof typeof GAITS;

/**
 * The Foreman's own way, in to his place and home from a blow (2026-12-24, as asked: "He should set the block down before him
 * and step up on his stones, once, heavily", and home "the same way after his blows"). In ms from when he sets out: he
 * stops, after so many steps; the block of his hammer is down where it will stand; both his stones leave the ground, and
 * are down beside it. `long`: how far (cells) he comes up to it so, at the most.
 */
export type Haul = { readonly ms: number; readonly waits: number; readonly steps: number; readonly stops: number; readonly down: number; readonly off: number; readonly lands: number; readonly long: number };
export const HAULS = {
  in: { ms: 1300, waits: 350, steps: 4, stops: 700, down: 830, off: 870, lands: 1130, long: 23 },
  home: { ms: 950, waits: 0, steps: 3, stops: 450, down: 560, off: 590, lands: 810, long: 14 },
} as const satisfies Readonly<Record<string, Haul>>;

/** The pose of the beat that has one come in on its own legs, and which way it goes by it. */
export const walksAs = (goes: Goes | "hauls"): string => `walks-${goes}`;
export const goesOf = (pose: string | undefined): Goes | "hauls" | null => ([...(Object.keys(GAITS) as Goes[]), "hauls"] as const).find((g) => walksAs(g) === pose) ?? null;

/** One leg `at` so many strides in: how far forward of where it hangs (degrees), and how far its foot is off the ground (cells). */
export type Step = { readonly turn: number; readonly up: number };
export type Steps = Readonly<Partial<Record<Leg, Step>>>;
/** The legs a gait has, each with when it comes down. */
const legsOf = (g: Gait) => Object.entries(g.lands) as readonly (readonly [Leg, number])[];
const smooth = (u: number): number => u * u * (3 - 2 * u);
const part = (x: number): number => x - Math.floor(x);
/** `much`: how much of its swing it has, from none as it stands to all of it. */
export function stepsAt(g: Gait, at: number, much = 1): Steps {
  const step = (lands: number): Step => {
    const u = part(at - lands);
    // On the ground it goes back under the body, which goes on over it; then it is up and forward.
    if (u < g.stays) return { turn: g.swings * much * (1 - (2 * u) / g.stays), up: 0 };
    const v = (u - g.stays) / (1 - g.stays);
    return { turn: g.swings * much * (2 * smooth(v) - 1), up: g.lifts * much * Math.sin(Math.PI * v) };
  };
  return Object.fromEntries(legsOf(g).map(([leg, lands]) => [leg, step(lands)])) as Steps;
}

/** When each foot comes down on the way in, ms after it sets out, and whether it is the first of those that come down together. */
export function landings(g: Gait): readonly { readonly ms: number; readonly first: boolean }[] {
  const all = legsOf(g).flatMap(([, lands]) => Array.from({ length: Math.ceil(g.strides) + 1 }, (_, n) => (n + lands) / g.strides)).filter((p) => p > 0 && p < 1).sort((a, b) => a - b);
  /** The moment it has `p` of its way behind it. */
  const when = (p: number): number => {
    let [a, b] = [0, 1];
    for (let i = 0; i < 20; i++) {
      const u = (a + b) / 2;
      if (g.along(u) < p) a = u;
      else b = u;
    }
    return b;
  };
  return all.map((p, i) => ({ ms: Math.round(when(p) * g.ms), first: i === 0 || p - all[i - 1]! > 0.2 / g.strides }));
}
