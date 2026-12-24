// How a body goes on its legs, by a word of its game's table. The stage carries it along in strides and says how far through
// them it is (stage/director.ts `Told.steps`); here is what its body does over each: which foot is before the other, how
// far off the ground it is, how it leans, and how it gives as it comes down.

/** What a stride has done to a body by a moment. Angles in radians, lengths in its heights. */
export type Stride = {
  /** How far all of it is off the floor, which only one is that has no feet on it; and how far its hips sink as it comes down on a foot. */
  readonly up: number;
  readonly gives: number;
  /** How far he is in his stride, in at the first and out at the last. */
  readonly on: number;
  /** Leaning the way it goes; rocking over the foot that stands; the shoulder of the foot in the air put forward. */
  readonly lean: number;
  readonly rock: number;
  readonly twist: number;
  /** Each leg about its hip, forward positive: its right and its left. */
  readonly legs: readonly [number, number];
  /** How far each of them is taken up on its way forward, 0 to 1: for one with knees. */
  readonly lifts: readonly [number, number];
};
/** How the stage carries it: how long a stride is at the most, ms, and how far each jolts the ground, in px. */
export type Gait = { readonly stride: number; readonly jolt: number };
/** `turns`: how much further his side is to the one who plays as he goes than as he stands, a share of that. */
export type Goes = Gait & { readonly turns: number; /** `first`: which foot goes first, 1 or, for the next of a kind, the other. */ at(steps: number, of: number, first?: 1 | -1): Stride };

const PI = Math.PI;
/** In at the first stride and out at the last. */
const under = (steps: number, of: number): number => Math.min(1, steps * 2.5, (of - steps) * 2.5);

/** `slides`: his soles never leave the floor; `turns`: as in `Goes`. */
function goes(gait: Gait, k: { readonly lean: number; readonly rock: number; readonly twist: number; readonly swing: number; readonly gives: number; readonly slides?: true; readonly turns?: number }): Goes {
  return {
    ...gait,
    turns: k.turns ?? 0.75,
    at(steps, of, first = 1) {
      const u = steps - Math.floor(steps), side = Math.floor(steps) % 2 === 0 ? first : -first, on = Math.max(0, under(steps, of));
      const swings = Math.cos(PI * u) * side * on, lands = steps < 1 ? 0 : Math.max(0, 1 - u * 3.2) * on;
      return { up: 0, gives: lands * k.gives, on, lean: k.lean * on, rock: -Math.sin(PI * u) * side * k.rock * on, twist: -swings * k.twist, legs: [-swings * k.swing, swings * k.swing], lifts: k.slides ? [0, 0] : side === 1 ? [Math.sin(PI * u) * on, 0] : [0, Math.sin(PI * u) * on] };
    },
  };
}

/** How far one who glides is thrown back as he sets out and forward as he stops, and how much further off the floor he is halfway. */
const GLIDES = { lean: 0.2, up: 0.045 } as const;

export const GOES = {
  /** One heavy foot and then the other; the ground gives under each. */
  stamps: goes({ stride: 150, jolt: 5 }, { lean: 0.16, rock: 0.09, twist: 0.3, swing: 0.46, gives: 0.035 }),
  /** Bent forward, quick feet. */
  runs: goes({ stride: 84, jolt: 0 }, { lean: 0.34, rock: 0.03, twist: 0.2, swing: 0.72, gives: 0.015 }),
  /** On felt, in a coat to his ankles: short shuffles, no sole off the floor and his head level, the hem behind him, and his front as he stands. */
  shuffles: goes({ stride: 96, jolt: 0 }, { lean: 0.09, rock: 0, twist: 0.05, swing: 0.17, gives: 0, slides: true, turns: 0.15 }),
  /** On a board in the air: one even way over, no step in it, all of him with the board. */
  glides: { stride: 2000, jolt: 0, turns: 0.12, at: (steps, of) => ({ up: Math.sin((PI * steps) / of) * GLIDES.up, gives: 0, on: 1, lean: Math.sin((2 * PI * steps) / of) * GLIDES.lean, rock: 0, twist: 0, legs: [0, 0], lifts: [0, 0] }) },
  /** Low, on many legs: one short rush after another with a stop between them. What its feet do in it is crawl.ts's. */
  scuttles: goes({ stride: 128, jolt: 0 }, { lean: 0, rock: 0, twist: 0, swing: 0, gives: 0, slides: true, turns: 0.12 }),
  /** The same with more than it can carry: long slow heaves, the ground giving under each. */
  hauls: goes({ stride: 210, jolt: 4 }, { lean: 0, rock: 0, twist: 0, swing: 0, gives: 0, slides: true, turns: 0.12 }),
} as const satisfies Readonly<Record<string, Goes>>;
export type GoesBy = keyof typeof GOES;
