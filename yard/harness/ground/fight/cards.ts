// What a card does on the floor, and the cards. A verb is what it does, how it is said and what it is worth to the test
// players; a card is a list of verbs with their numbers, and its words are made from them.

import type { Card, UseOf } from "../../../packages/run/src/index.ts";
import { verb } from "../../../packages/run/src/index.ts";

/** What a verb of the fight may do (door.ts). `aim` is the square the card was played at. */
export type Floor = {
  go(): void;
  /** Hurts whoever stands at the aim, or everyone beside you. */
  strike(n: number, at: "aim" | "beside"): void;
  push(squares: number, at: "aim" | "beside"): void;
  dig(): void;
  draw(n: number): void;
  energy(n: number): void;
};

type N = { readonly n: number };
/** `reach`: how far off it may stand, in a straight line with nobody between. Without it: beside you. */
type Aimed = N & { readonly reach?: number };
const off = (p: Aimed): string => (p.reach === undefined ? "" : `, up to ${p.reach} squares off`);

export const FIGHT_VERBS = {
  go: verb<N, Floor>({ aims: "place", run: (c) => c.go(), words: (p) => (p.n === 1 ? "Go 1 square" : `Go up to ${p.n} squares`), worth: (p) => 2 + p.n, makes: ["place"] }),
  strike: verb<Aimed, Floor>({ aims: "foe", run: (c, p) => c.strike(p.n, "aim"), words: (p) => `Hit for ${p.n}${off(p)}`, worth: (p) => p.n * (p.reach === undefined ? 1 : 1.3) }),
  push: verb<Aimed, Floor>({ aims: "foe", run: (c, p) => c.push(p.n, "aim"), words: (p) => `Push it ${p.n}${off(p)}`, worth: (p) => 2 + p.n, makes: ["push"] }),
  pull: verb<N, Floor>({ run: (c, p) => c.push(-p.n, "aim"), words: (p) => `Pull it ${p.n}`, worth: (p) => 1 + p.n, makes: ["push"] }),
  sweep: verb<N, Floor>({ run: (c, p) => c.strike(p.n, "beside"), words: (p) => `Hit everyone beside you for ${p.n}`, worth: (p) => p.n * 1.5, reads: ["place"] }),
  shoo: verb<N, Floor>({ run: (c, p) => c.push(p.n, "beside"), words: (p) => `Push everyone beside you ${p.n}`, worth: (p) => 2 + p.n, makes: ["push"], reads: ["place"] }),
  dig: verb<{ readonly reach: number }, Floor>({ aims: "place", run: (c) => c.dig(), words: (p) => `Open a hole up to ${p.reach} squares off`, worth: () => 9, reads: ["push"] }),
  draw: verb<N, Floor>({ run: (c, p) => c.draw(p.n), words: (p) => `Draw ${p.n}`, worth: (p) => p.n * 3 }),
  energy: verb<N, Floor>({ run: (c, p) => c.energy(p.n), words: (p) => `Get ${p.n} energy`, worth: (p) => p.n * 4 }),
};

type Does = UseOf<typeof FIGHT_VERBS>[];
const card = (rarity: Card["rarity"], build: string, cost: number, does: Does, up: { readonly cost?: number; readonly does?: Does }): Card => ({ rarity, build, cost, does, up: [up] });

export const CARDS: Readonly<Record<string, Card>> = {
  broom: card("starter", "starter", 1, [{ v: "strike", n: 4 }, { v: "push", n: 1 }], { does: [{ v: "strike", n: 7 }, { v: "push", n: 1 }] }),
  feet: card("starter", "starter", 1, [{ v: "go", n: 3 }], { cost: 0 }),
  pot: card("starter", "starter", 1, [{ v: "strike", n: 3, reach: 6 }], { does: [{ v: "strike", n: 5, reach: 6 }] }),

  shove: card("common", "push", 1, [{ v: "push", n: 4 }, { v: "draw", n: 1 }], { cost: 0 }),
  rake: card("common", "push", 1, [{ v: "strike", n: 4, reach: 4 }, { v: "pull", n: 2 }], { does: [{ v: "strike", n: 7, reach: 4 }, { v: "pull", n: 2 }] }),
  mop: card("common", "step", 1, [{ v: "sweep", n: 5 }, { v: "shoo", n: 1 }], { does: [{ v: "sweep", n: 8 }, { v: "shoo", n: 1 }] }),
  aside: card("common", "step", 0, [{ v: "go", n: 1 }, { v: "draw", n: 1 }], { does: [{ v: "go", n: 2 }, { v: "draw", n: 1 }] }),
  skillet: card("common", "step", 1, [{ v: "strike", n: 9 }], { does: [{ v: "strike", n: 13 }] }),

  barrel: card("uncommon", "push", 2, [{ v: "strike", n: 9, reach: 6 }, { v: "push", n: 3 }], { does: [{ v: "strike", n: 14, reach: 6 }, { v: "push", n: 3 }] }),
  stairs: card("uncommon", "step", 1, [{ v: "go", n: 3 }, { v: "sweep", n: 5 }], { does: [{ v: "go", n: 4 }, { v: "sweep", n: 8 }] }),
  breath: card("uncommon", "step", 1, [{ v: "energy", n: 2 }, { v: "draw", n: 1 }], { does: [{ v: "energy", n: 2 }, { v: "draw", n: 2 }] }),

  trapdoor: card("rare", "push", 1, [{ v: "dig", reach: 3 }, { v: "draw", n: 1 }], { cost: 0 }),
  spin: card("rare", "step", 2, [{ v: "sweep", n: 12 }, { v: "shoo", n: 3 }], { does: [{ v: "sweep", n: 18 }, { v: "shoo", n: 3 }] }),

  back: { rarity: "curse", build: "curse", cost: null, does: [], up: [] },
};
