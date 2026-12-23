// Her cranes on the title (`look/work.ts`): one at a time, over the posts, and no container is ever in two places.
import { expect, it } from "vitest";
import { cargoIn, cubiclesOf } from "../rules/cubicles.ts";
import { FLANK } from "../look/flank.ts";
import { EDGE } from "../look/cranes.ts";
import { holdOf, type Moment, Works } from "../look/work.ts";
import { dealt } from "../client/shapes.ts";

const hold = holdOf(FLANK.bays!), { wide, high } = hold.box;
const works = (racks: number, parts: number, containers: number, seed: string): Works => { const all = cargoIn(racks, parts, containers), own = all.slice(0, containers); return new Works(hold, own, new Set(cubiclesOf(racks, parts).flatMap((c, n) => (c.is === "hers" && !own.includes(n) ? [n] : []))), dealt(seed)); };
const film = (w: Works, seconds: number): Moment[] => Array.from({ length: seconds * 30 }, (_, i) => w.step(i / 30));
const runs = [["a new run", 16, 0, 9], ["a full one", 16, 0, 16], ["late, with machines", 18, 7, 6], ["with nothing", 16, 0, 0]] as const;

it.each(runs)("%s: never two cranes work at once, none leaps, and what is in a hand is in no cubicle", (name, racks, parts, containers) => {
  const seen = film(works(racks, parts, containers, name), 150); let turns = 0;
  seen.forEach((now, i) => {
    const old = seen[i - 1]; if (old === undefined) return;
    const moved = now.cranes.flatMap((c, n) => (Math.hypot(c.hand.x - old.cranes[n]!.hand.x, c.hand.y - old.cranes[n]!.hand.y) > 0.2 ? [n] : []));
    expect(moved.length).toBeLessThan(2);
    now.cranes.forEach((c, n) => expect(Math.hypot(c.hand.x - old.cranes[n]!.hand.x, c.hand.y - old.cranes[n]!.hand.y)).toBeLessThan(11));
    if (now.did !== null) turns++;
    // Its picture leaves her as the hand has it, and she has it again as the hand lets it go.
    for (const [id, at] of Object.entries(now.elsewhere)) expect(now.cranes.some((c) => id === `box:${c.box}`)).toBe(at === null);
  });
  if (name === "a new run") expect(turns).toBeGreaterThan(18);
  if (containers === 0) expect(turns).toBe(0);
});

it("a container goes over the posts, and is let go where it stands", () => {
  for (const seed of ["a", "b", "c"]) for (const { cranes } of film(works(16, 0, 9, seed), 150)) for (const { hand, box } of cranes) {
    if (box === null) continue;
    // Between two posts it may hang as low as it likes, else its foot is over them.
    const foot = hand.y + EDGE + high, between = hold.cubicles.some((q) => Math.abs(q.x - hand.x) <= (q.wide - wide) / 2 + 1.5), over = hold.cubicles.filter((q, n) => n % 4 < 2 && Math.abs(q.x - hand.x) < q.wide);
    if (!between && over.length > 0) expect(foot).toBeLessThan(Math.min(...over.map((q) => q.y - q.high / 2)) - 5);
  }
});

it("her eye is on it before its crane moves", () => {
  const seen = film(works(16, 0, 9, "eye"), 60); let looked = 0;
  seen.forEach((now, i) => { const old = seen[i - 1]; if (old === undefined || now.sees === null || old.sees !== null) return; looked++; expect(seen.slice(i, i + 20).every((q) => q.cranes.every((c, n) => Math.abs(c.hand.y - old.cranes[n]!.hand.y) < 0.2))).toBe(true); });
  expect(looked).toBeGreaterThan(3);
});
