// How they go who are no living men. None of them breathes, shifts his weight, bobs in his walk or leans into a blow
// (rig.ts `sample`): each has one idea of his own and nothing else. What moves on him at rest is in his cast file (`rest`,
// `stirs`, `runs`; cast/README.md), and here is how he gets about and how he takes a blow, by the id he is drawn as.

export type Manner = {
  /**
   * `cuts`: he is where a move takes him the moment it starts, and is never seen moving. `glides`: he slides, no foot of his
   * touching the floor. `hauls`: he comes on pull by pull.
   */
  readonly goes: "cuts" | "glides" | "hauls";
  /** How much of a blow's push he gives way to, 0 to 1. */
  readonly gives: number;
  /** Beaten, he goes down through the floor as far as this share of his height and waits there, where another lies on it (`Rig.lie`). */
  readonly sinks?: number;
  /** He keeps still for a moment after every card, listening. */
  readonly listens?: true;
  /** Everyone of his kind moves in the same instant, where living men each have a time of their own. */
  readonly together?: true;
};

const CRAWLER: Manner = { goes: "hauls", gives: 0.4, listens: true };
const HANGING: Manner = { goes: "glides", gives: 0.35, sinks: 0.84 };
const DUMMY: Manner = { goes: "cuts", gives: 0.25 };

const MANNERS: Readonly<Record<string, Manner>> = {
  pale_crawler: CRAWLER,
  pale_crawler_act2: CRAWLER,
  hollow_man: HANGING,
  cart_passenger: HANGING,
  hale_1909: { goes: "glides", gives: 0.35 },
  drowned_miner: { goes: "glides", gives: 0, sinks: 0.84 },
  window_dummy: DUMMY,
  dummy_in_the_door: DUMMY,
  window_dummy_1: DUMMY,
  window_dummy_2: DUMMY,
};

export const mannerOf = (id: string): Manner | null => MANNERS[id] ?? null;

/** How long one who listens keeps still after a card, and how long he takes to go on (ms). */
const HEARS = { still: 1500, on: 900 } as const;

/** How fast his own time runs `ms` after the last card: 0 while he listens, 1 again after. */
export const listening = (ms: number): number => (ms < 0 ? 1 : Math.min(1, Math.max(0, (ms - HEARS.still) / HEARS.on)));
