// What he wears. A piece is an artifact of the kit's with a place on the body: worn, it stands in the run's `artifacts`
// and does what it says; taken off, it hangs in the bag (`own.bag`) and does nothing. One in each place. He finds them
// in some of the buildings and puts them on himself (client/dress.tsx).

import type { Artifact, Doing, PageRules, UseOf } from "../../../packages/run/src/index.ts";
import { pick, verb } from "../../../packages/run/src/index.ts";
import type { Mine } from "./index.ts";
import type { VERBS } from "./words.ts";

/** The owner's five places, 2026-12-27: "head/torso/pants/feet/gloves". */
export const SLOTS = ["head", "torso", "pants", "feet", "gloves"] as const;
export type Slot = (typeof SLOTS)[number];
type Piece = Artifact<UseOf<typeof VERBS>> & { readonly slot: Slot };

/** `opening`: it is his own and can be put on before the first stop. Every other is theirs, and found on the way, from the first fight on. */
export const GEAR: Readonly<Record<string, Piece>> = {
  visor: { slot: "head", tier: "event", always: [{ v: "price", by: -0.1 }] },
  helmet: { slot: "head", tier: "opening", always: [{ v: "ready", n: 6 }] },
  beret: { slot: "head", tier: "event", always: [{ v: "louder", n: 3 }] },
  fleece: { slot: "torso", tier: "event", always: [{ v: "welcome", n: 1 }] },
  robe: { slot: "torso", tier: "opening", when: [{ on: "fightWon", does: [{ v: "heal", n: 4 }] }] },
  jacket: { slot: "torso", tier: "event", always: [{ v: "thicker", n: 3 }] },
  chinos: { slot: "pants", tier: "event", when: [{ on: "fightWon", does: [{ v: "gold", n: 6 }] }] },
  track: { slot: "pants", tier: "opening", always: [{ v: "comfy", n: 1 }] },
  overalls: { slot: "pants", tier: "event", always: [{ v: "ready", n: 10 }] },
  // Two weaker copies of the chinos and the beret until 30 December 2026: now each is where a way of winning can begin before any card of it has come.
  boat: { slot: "feet", tier: "event", always: [{ v: "mail", n: 8 }] },
  runners: { slot: "feet", tier: "event", always: [{ v: "early", n: 2 }] },
  boots: { slot: "feet", tier: "opening", always: [{ v: "thicker", n: 2 }] },
  golf: { slot: "gloves", tier: "event", always: [{ v: "tees", n: 1 }] },
  driving: { slot: "gloves", tier: "event", always: [{ v: "rests", by: 0.2 }] },
  work: { slot: "gloves", tier: "event", always: [{ v: "carries", n: 1 }] },
  dish: { slot: "gloves", tier: "opening", always: [{ v: "cooler", n: 1 }] },
  // The set of the settled sheet, good for anybody: each changes what a row wants, and its one sentence names no kind (the owner, 2026-12-28:
  // "I do like my \"unstated combos\" where you kind of have to figure it out").
  dark: { slot: "pants", tier: "opening", always: [{ v: "keeps", what: "energy" }] },
  mitts: { slot: "gloves", tier: "opening", always: [{ v: "empty", n: 1 }] },
  coat: { slot: "torso", tier: "event", always: [{ v: "keeps", what: "cards" }] },
  laced: { slot: "feet", tier: "event", always: [{ v: "keeps", what: "shrugs" }] },
  flatcap: { slot: "head", tier: "event", always: [{ v: "opens", n: 1 }] },
};
export const slotOf = (id: string): Slot => GEAR[id]!.slot;
/** What he wears, by its place. */
export type Worn = Readonly<Partial<Record<Slot, string>>>;
export const wornOf = (artifacts: readonly { readonly id: string }[]): Worn => Object.fromEntries(artifacts.flatMap(({ id }) => (GEAR[id] === undefined ? [] : [[slotOf(id), id]])));

/** The page he is dressed on. `found`: the piece that opened it, or null where he only looks in the mirror. */
/** `more`: what was found with it. */
export type GearAsk = { readonly ask: "gear"; readonly found: string | null; more?: string[] };
/** All that was found and is not put on yet. */
export const finds = ({ found, more = [] }: GearAsk, bag: readonly string[]): readonly string[] => [...(found === null ? [] : [found]), ...more].filter((id) => bag.includes(id));
export type GearAct = { readonly do: "dress" } | { readonly do: "wear"; readonly id: string } | { readonly do: "done" };
/** What a verb that gives a piece acts with. */
export type GearHands = { found(id: string): void };

export const owns = (at: { readonly artifacts: readonly (string | { readonly id: string })[]; readonly own?: unknown }, id: string): boolean =>
  at.artifacts.some((x) => (typeof x === "string" ? x : x.id) === id) || ((at.own as Mine["own"] | undefined)?.bag.includes(id) ?? false);

export const gearVerb = verb<{ readonly id: string }, GearHands>({ run: (c, p) => c.found(p.id), can: (at, p) => !owns(at, p.id), words: (p, t) => `Get the ${t.name(p.id)}`, worth: () => 6, needs: (p) => [{ part: "artifacts", id: p.id }] });

export function found(w: Doing<Mine>, id: string): void {
  w.s.own.bag.push(id);
  // Two finds lie on one page: each had one, and as he had put both on by then the second looked as if GO ON had not been pressed (a player by hand, 2026-12-29).
  const waits = w.s.asks.find((a) => a.ask === "gear" && a.found !== null) as GearAsk | undefined;
  if (waits === undefined) w.ask({ ask: "gear", found: id });
  else waits.more = [...(waits.more ?? []), id];
}

/** Any piece he does not have; money where he has them all. */
export function findAny(w: Doing<Mine>): void {
  const left = Object.keys(GEAR).filter((id) => !owns(w.s, id));
  if (left.length === 0) return w.earn(25);
  found(w, pick(w.die("gear"), left));
}

function wear(w: Doing<Mine>, id: string): void {
  const { s } = w;
  const off = s.artifacts.filter((x) => slotOf(x.id) === slotOf(id)).map((x) => x.id);
  // In its place, or the list moves under the pointer and a second press undoes the first (a player on Hard, 2026-12-30).
  s.own.bag = s.own.bag.flatMap((x) => (x === id ? off : [x]));
  s.artifacts = s.artifacts.filter((x) => !off.includes(x.id));
  w.gain(id);
  s.artifacts.sort((a, b) => SLOTS.indexOf(slotOf(a.id)) - SLOTS.indexOf(slotOf(b.id)));
}

export const DRESSING: PageRules<GearAsk, Mine> = {
  legal: (_book, s) => [...s.own.bag.map((id) => ({ key: `wear:${id}`, do: "wear" as const, id })), { key: "done", do: "done" }],
  act(w, a) {
    if (a.do === "wear") wear(w, a.id);
    else w.s.asks.shift();
  },
};

/** The map, where he can look at himself, and seat the others anew, at any time beside going on. */
export const CHART: PageRules<{ readonly at: "chart" }, Mine> = {
  legal: (book, s) => [...book.map.ahead(s).map((x) => ({ key: `go:${x.id}`, do: "go" as const, stop: x.id })), { key: "dress", do: "dress" }, ...(s.own.along.length > 1 ? [{ key: "chairs", do: "chairs" as const }] : [])],
  act(w, a) {
    if (a.do === "go") w.go(a.stop);
    else if (a.do === "chairs") w.ask({ ask: "chairs", from: [], came: null });
    else w.ask({ ask: "gear", found: null });
  },
};
