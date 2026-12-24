// What lives in the places the fights stand in (skin/lives.ts; 2026-12-23, as asked: "They come alive ... Small and slow:
// nothing blinks faster than twice a second, nothing is ever brighter than her health, a blow's number or WORK, nothing
// moves behind a plate or over the paving").

import { describe, expect, it } from "vitest";
import type { CaseId } from "../../../../packages/core/src/index.ts";
import { IDS } from "../../content/act1/index.ts";
import { game } from "../../content/index.ts";
import type { Hour } from "../plan.ts";
import type { Place } from "../shape.tsx";
import { INK, ramp } from "../skin.tsx";
import { aliveIn } from "../skin/alive.ts";
import { FAR, room } from "../skin/land.ts";
import { STEP } from "../skin/lives.ts";
import { PLACES } from "../skin/places/index.ts";
import { moving, type Moves, type Raster } from "../skin/voxels.ts";
import { hourAt } from "../table.tsx";

const SECOND = Math.round(1000 / STEP), SIZES = [[417, 98], [422, 75]] as const;
const under = (fight: string): Hour => ({ gone: 0.8, round: "cave", deep: 5, fight });
const ROOMS: readonly (readonly [string, Place, Hour])[] = [
  ["the cave with the well", "fell", under("another")], ["the cave with the seam", "fell", under(IDS.burrow)], ["the sett", "fell", under(IDS.badger)], ["the old skin", "fell", under(IDS.adder)], ["the Stone Ring", "fell", { gone: 0.5, round: "ring" }], ["the cave of ice", "fell", { gone: 0.5, round: "ice" }],
  ...Object.keys(PLACES).map((fight) => {
    const place = game.content.cases[fight as CaseId]!.act === 2 ? "salt" : "hall";
    return [`${game.content.cases[fight as CaseId]!.name} (${fight})`, place, hourAt(place, undefined, fight as CaseId)] as const;
  }),
];
const drawn = (place: Place, hour: Hour, [w, h]: readonly [number, number]) => room(place, w, h, false, { burning: 3 }, undefined, hour);
const light = (ink: string): number => { const n = parseInt(ink.slice(1), 16); return 0.2126 * (n >> 16) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255); };

/** The cells of the picture that are of another ink at a step than they were painted, by what the place itself has living in it and not by the lamps of every stage. */
function mover(world: Raster): (step: number) => ReadonlyMap<number, string> {
  const at = (o: { readonly x: number; readonly y: number; readonly r: Raster }) => `${o.x}:${o.y}:${o.r.w}:${o.r.h}`;
  const others = new Set(Array.from({ length: 5 * SECOND }, (_, step) => aliveIn({ ...world, living: world.living.filter((o) => !moving(o)) } as unknown as Raster).at(step)).flat().map(at));
  return (step) => {
    const cells = new Map<number, string>();
    for (const o of aliveIn(world).at(step)) if (!others.has(at(o))) o.r.pixels.forEach((ink, i) => {
      const x = o.x + (i % o.r.w), y = o.y + Math.floor(i / o.r.w), cell = y * world.w + x;
      if (ink !== "" && x >= 0 && y >= 0 && x < world.w && y < world.h && world.pixels[cell] !== ink) cells.set(cell, ink);
    });
    return cells;
  };
}
const STEPS = Array.from({ length: 16 * SECOND }, (_, i) => 700 + i);

describe.each(ROOMS)("%s", (_, place, hour) => {
  it("has something of its own that lives, and never more than two kinds of it", () => {
    const kinds = new Set(drawn(place, hour, SIZES[0]).living.map((o) => o.what));
    // Every stage has its lamps; one in the King's gallery is his own.
    const own = [...kinds].filter((what) => what !== "lamp" && what !== "star" && what !== "smoke" && what !== "window" && what !== "tuft");
    expect(own.length > 0 || ("fight" in hour && hour.fight === "delve_fight_307")).toBe(true);
    expect(own.length).toBeLessThanOrEqual(2);
  });

  it("says so in plain data, since a picture may be painted in a worker", () => {
    const { living } = drawn(place, hour, SIZES[0]), plain = living.filter((o) => moving(o) || o.open === undefined);
    expect(structuredClone(plain)).toEqual(plain);
  });

  // Regression (2026-12-24): in 13 places the place's own light had given a lamp's glass another ink, and it was no lamp any more.
  it.each(SIZES)("every lamp of the stage flickers, whatever light falls on it, at %i by %i cells", (w, h) => {
    const world = drawn(place, hour, [w, h]), rest = world.pixels;
    const still = world.living.filter((l) => l.what === "lamp").filter((o) => {
      const [mx, my] = [o.x + (o.w >> 1), o.y + (o.h >> 1)], seen = new Set<string>();
      for (const step of STEPS) for (const l of aliveIn(world).at(step)) {
        const x = mx - l.x, y = my - l.y, ink = x >= 0 && y >= 0 && x < l.r.w && y < l.r.h ? l.r.pixels[y * l.r.w + x]! : "";
        if (ink !== "" && ink !== rest[my * w + mx]) seen.add(ink);
      }
      return seen.size < 2;
    });
    // In the King's hall her roof stands before one on a phone, and in his gallery one is behind his own.
    const covered = "fight" in hour && [PLACES["delve_fight_20"], PLACES["delve_fight_307"]].includes(PLACES[hour.fight as keyof typeof PLACES]);
    expect(still.length).toBeLessThanOrEqual(covered ? 1 : 0);
  });

  it.each(SIZES)("is small, slow and no lighter than what is to be read, at %i by %i cells", (w, h) => {
    const world = drawn(place, hour, [w, h]), moves: readonly Moves[] = world.living.filter(moving), cells = mover(world);
    if (moves.length === 0) return;
    // As it was painted at rest, and so with motion off, and wherever it would touch what is told.
    expect(cells(0).size).toBe(0);
    const all = { x: 0, y: 0, w, h };
    for (const step of STEPS.slice(0, 30)) for (const { r } of aliveIn(world).at(step, [all])) expect(aliveIn(world).at(0).map((o) => o.r)).toContain(r);
    // Only what hangs, and the wheel, stands with its foot before the far edge of the floor.
    for (const o of moves) if (!("bare" in o)) expect(h - o.y - o.h, o.what).toBeGreaterThanOrEqual(FAR);
    const glass = world.living.filter((o) => o.what === "lamp").flatMap((o) => Array.from({ length: o.w * o.h }, (_, i) => (o.y + Math.floor(i / o.w)) * w + o.x + (i % o.w))).filter((cell) => ramp(INK.lamp).includes(world.pixels[cell]!));
    const lightest = Math.min(light(INK.health), light(INK.work)), changed = new Map<number, number[]>();
    let was = cells(STEPS[0]! - 1), moved = 0;
    for (const step of STEPS) {
      const now = cells(step);
      for (const cell of new Set([...was.keys(), ...now.keys()])) if (was.get(cell) !== now.get(cell)) changed.set(cell, [...(changed.get(cell) ?? []), step]);
      if (moves.every((o) => o.what === "dims")) for (const [cell, ink] of now) expect(light(ink)).toBeLessThanOrEqual(light(world.pixels[cell]!));
      else if (moves.every((o) => !("bare" in o))) for (const ink of now.values()) expect(light(ink)).toBeLessThanOrEqual(lightest);
      expect(glass.some((cell) => now.has(cell)), "a lamp of the stage stands before it").toBe(false);
      moved = Math.max(moved, now.size);
      was = now;
    }
    expect(moved).toBeGreaterThan(0);
    expect(moved).toBeLessThan((w * h) / 10);
    // Lit and out twice in a second are four changes.
    for (const steps of changed.values()) steps.forEach((step, i) => expect((steps[i + 4] ?? Infinity) - step).toBeGreaterThanOrEqual(SECOND));
  });
});

it("the pictures of all that lives in a place take less than half of the stage's sheet", () => {
  for (const [name, place, hour] of ROOMS) {
    const world = drawn(place, hour, SIZES[0]), kept = new Set<Raster>();
    for (let step = 0; step < 90 * SECOND; step++) for (const { r } of aliveIn(world).at(step)) kept.add(r);
    expect([...kept].reduce((n, r) => n + r.w * r.h, 0), name).toBeLessThan((512 * 512) / 2);
  }
});

it("the mill wheel goes on by a little more than once a second and rests between", () => {
  const cells = mover(drawn("salt", hourAt("salt", undefined, "delve_fight_11" as CaseId), SIZES[0]));
  const turns = STEPS.filter((step) => { const [a, b] = [cells(step - 1), cells(step)]; return a.size !== b.size || [...a].some(([cell, ink]) => b.get(cell) !== ink); });
  expect(turns.length).toBeGreaterThan(8);
  turns.slice(1).forEach((step, i) => expect(step - turns[i]!).toBeGreaterThan(SECOND));
});

it("what hangs goes a cell to one side and a cell to the other, and is whole wherever it is", () => {
  const world = drawn("salt", hourAt("salt", undefined, "delve_fight_12" as CaseId), SIZES[0]), o = world.living.find((l) => l.what === "hangs") as Extract<Moves, { what: "hangs" }>, cells = mover(world);
  const foot = o.y + Math.floor(o.bare.findLastIndex((ink) => ink !== "") / o.w), row = foot - 6;
  const own = Array.from({ length: o.w }, (_, i) => o.x + i).filter((x) => o.bare[(row - o.y) * o.w + x - o.x] !== "");
  const goes = new Set<number>();
  for (const step of STEPS) {
    const now = cells(step), ink = (x: number) => now.get(row * world.w + x) ?? world.pixels[row * world.w + x]!;
    for (const by of [-1, 0, 1]) if (own.every((x) => ink(x + by) === world.pixels[row * world.w + x])) goes.add(by);
  }
  expect([...goes].sort((a, b) => a - b)).toEqual([-1, 0, 1]);
});
