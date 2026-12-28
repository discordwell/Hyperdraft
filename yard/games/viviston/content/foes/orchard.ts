// The Haul: a clan's whole loot on hooks, and the only fight in which there is something to win. The rule is that of 2026-12-23, when it was a tree:
// its ids and the names in here are still those (`fruit`, `ripe`).

import { type Act, type C, foe, type SeenFoe, type SeenThing } from "../../fight/types.ts";
import { CARRIES } from "../parts/found.ts";
import { graze, GRAZES, row, strewn } from "./common.ts";

/** What is in its fruit, in the order in which they ripen. A box first: she has hands to spare then, and it is of use whatever has happened. */
const KINDS = ["box", "fist", "drop"] as const;
type Fruit = (typeof KINDS)[number];
/** So many ends of turns a fruit hangs there before it is ripe; and as many of them as that, and the ripe one, are on it at once. */
const RIPE = 2;
const n = { first: 9.5, big: 22, small: 6, bays: 3, most: 5, half: 2, box0: 3, box1: 5, box2: 7, fist0: 1, fist1: 2, fist2: 4, drop0: 2, drop1: 3, drop2: 5, mends: 12, tougher: 4, burns: 2, each: 2 };
type N = Readonly<typeof n>;
/** What a fruit has in it by its age. */
const inIt = (n: N, of: Fruit, age: number): number => n[`${of}${Math.min(age, RIPE) as 0 | 1 | 2}`];
const ageOf = (x: SeenThing): number => Number(x.memo["age"] ?? 0);
const hanging = (c: C, f: SeenFoe): readonly SeenThing[] => c.s.things.filter((x) => x.kind === "fruit" && x.by === f.id && c.holders(x.id).length === 0);
/** One more sets, at the place that has been free the longest. `age`: that of those which are there as it comes. */
function sets(c: C, f: SeenFoe, n: N, age = 0): void {
  const many = Number(f.memo["set"] ?? 0), of = KINDS[many % KINDS.length] as Fruit, x = c.hang(f, of, inIt(n, of, age));
  c.memo(f, "set", many + 1);
  c.memo(x, "age", age);
  c.memo(x, "at", many % (RIPE + 1));
}
function ages(c: C, x: SeenThing, n: N, to: number): void {
  c.memo(x, "age", to);
  c.grow(x, inIt(n, x.of as Fruit, to) - x.n);
}
const LEFT = "At the top. The ship takes it as this turn ends.";
const when = (x: SeenThing, n: N): string => (ageOf(x) >= RIPE ? LEFT : `Next turn it has ${inIt(n, x.of as Fruit, ageOf(x) + 1)}. ${ageOf(x) + 1 < RIPE ? "At the top the turn after." : "At the top then."}`);
/** What the ship does with a ripe one that nobody has picked, by what is in it. */
const TAKES: Readonly<Record<Fruit, string>> = { box: "spreads", fist: "stiffens", drop: "drinks" };
const takes = (a: Act): boolean => Object.values(TAKES).includes(a.t);
const gone = (c: C, act: Act): void => { const x = c.thing(act.id ?? null); if (x) c.remove(x); };

function strikes(f: SeenFoe, turn: number, roll: (k: number) => number, n: N): Act[] {
  const more = Number(f.memo["more"] ?? 0);
  if (turn === 1) return [{ t: "shot", rib: roll(5), n: n.first }];
  return turn % 4 === 0 ? [{ t: "shot", rib: roll(5), n: n.big }, ...strewn(roll, Math.min(more, n.most - 1), n.small)] : row(roll, Math.min(n.bays + more, n.most), n.small);
}

/** Which hand is free to pick, and what do you leave it? Each fruit is of the same use to both, our blood or its hull, a hand's grip or its own, a container or one more bay it strikes; what it is to the ship has a number of its own, so that picking in time is the way out. Half gone it bears all at once, as a dying tree does; and whoever breaks it with fruit on it has that as well. */
export const orchard = foe({
  act: 2, hull: 207, pull: 23, wreck: 18, parts: CARRIES.orchard, frees: "obuya", n,
  text: /* asked for so, 2026-12-23: after it one knows what happens in a turn */ "Caught or not, it burns you for {burns} a turn and {burns} more for each load on its hooks, and what gets to the top makes it stronger. Take a load off with a free hand, and you get what's in it.",
  plan: strikes,
  // To hold it was the answer to all of it: who knows the game held it from the second turn on, and its fruit was a gift (counted, asked for so, 2026-12-24).
  // Its blows come though it is held, so they are small ones on two bays: the fruit asks for the hands that would close the wounds (counted, asked for so, 2026-12-25).
  hard: { even: 1.004,
    hull: 247, pull: 28, n: { first: 12.6, big: 29.8, each: 6, small: 6.2, bays: 2, mends: 16 },
    text: "Caught or not, it strikes, it burns you for {burns} a turn and {each} more for each load on its hooks, and what gets to the top makes it stronger. Take a load off with a free hand, and you get what's in it.",
    plan: (f, turn, roll, n) => strikes(f, turn, roll, n).map((x) => ({ ...x, always: true })),
  },
  does: {
    graze: { ...GRAZES.graze, text: "Burns you for {n}. Each load you take off its hooks takes {each} off that." },
    spreads: { text: "Fits the container as a ram. From then on it strikes one more bay every turn.", run: (c, f, n, act) => { gone(c, act); c.memo(f, "more", Math.min(n.most - n.bays, Number(f.memo["more"] ?? 0) + 1)); } },
    stiffens: { text: "Runs the engine. From then on it takes {n} more grip to catch it.", run: (c, f, n, act) => { gone(c, act); c.pull(f, n.tougher); } },
    drinks: { text: "Drinks the tank, and mends {n}.", run: (c, f, n, act) => { gone(c, act); c.mendFoe(f, Math.min(n.mends, Math.max(0, f.max - f.hull))); } },
  },
  fruits: {
    drop: { name: "Blood", text: "Take it, and you get {x} blood. Leave it until it's at the top, and the ship mends {mends}.", when },
    fist: { name: "Grip", text: "Take it, and that hand has {x} more grip for this fight. Leave it until it's at the top, and it takes {tougher} more grip to catch the ship.", when },
    box: { name: "Container", text: "Take it, and you get a container with {x} in it. Leave it until it's at the top, and the ship strikes one more bay every turn.", when },
  },
  on: {
    enter: (c, f, n) => { for (let age = RIPE; age >= 0; age--) sets(c, f, n, age); },
    // Half gone it bears as a dying tree does: all that hangs there is ripe, and so is whatever comes after it. It is seen as the next turn begins, so that there are hands for it.
    turn: (c, f, n) => {
      if (c.s.turn === 1) return;
      const all = f.hull * n.half <= f.max;
      for (const x of hanging(c, f)) if (ageOf(x) < RIPE) ages(c, x, n, all ? RIPE : ageOf(x) + 1);
      sets(c, f, n, all ? RIPE : 0);
    },
    look: (c, f, n) => {
      for (const x of c.s.things.filter((y) => y.kind === "fruit" && y.by === f.id)) {
        const [a] = c.holders(x.id);
        if (a === undefined) continue;
        // A container is one from now on, in the hand that picked it. What else is in one goes where it belongs, and that hand has had its act.
        if (x.of === "box") { c.change(x, "crate", x.n); continue; }
        if (x.of === "drop") c.heal(x.n);
        /* one that may act twice a turn still may: with what it had taken gone it was done for this turn, and pulled again it gave that back (a player, 2026-12-28) */ const may = !a.acted; c.remove(x); if (may) c.again(a);
        // It keeps its place and does not go among the spent, so that it has the grip it was given.
        if (x.of === "fist") { c.plus(a, x.n); c.memo(a, "stays", 1); }
      }
      // What hangs there goes on while the ship is caught: to hold it is no answer to its fruit, and one picked early has less in it but burns no more (asked for so, 2026-12-24). The ship itself burns as much as one of them: whoever picks all of them pays that.
      const on = hanging(c, f), burns = n.burns + n.each * on.length, ripe = on.filter((x) => ageOf(x) >= RIPE), had = f.acts.filter(takes);
      if (ripe.length === had.length && ripe.every((x, i) => had[i]?.id === x.id) && burns === (f.acts.find((a) => a.t === "graze")?.n ?? 0)) return;
      c.setActs(f, [...f.acts.filter((a) => !takes(a) && a.t !== "graze"), ...(burns > 0 ? [graze(burns)] : []), ...ripe.map((x): Act => ({ t: TAKES[x.of as Fruit], id: x.id, always: true, n: x.of === "box" ? Math.max(1, Math.round(n.small * c.s.hits)) : x.of === "drop" ? n.mends : n.tougher }))]);
    },
    // All that still hangs falls to us, ripe or not, whatever is in it.
    broke: (c, f, n) => { const all = c.s.things.filter((y) => y.kind === "fruit" && y.by === f.id); for (const x of all) c.change(x, "crate", n.box2); for (const x of all) c.stow(x); },
  },
});
