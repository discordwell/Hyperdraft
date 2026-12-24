// The map and the stall go on by themselves while she chooses (2026-12-23, as asked: "the place itself goes on, softly, and
// nothing pulls the eye from what one chooses ... the stops ahead stay still and clear"; skin/lives.ts, skin/hillmap.ts,
// skin/stall-things.ts).

import { describe, expect, it } from "vitest";
import { aliveIn } from "../skin/alive.ts";
import type { About, Hill, RoomState } from "../skin/hillmap.ts";
import { hillMap, roomSeat } from "../skin/hillmap.ts";
import { STEP } from "../skin/lives.ts";
import { underCart } from "../skin/stall.ts";
import { HUNG, MINDER, hangsAt, mindsAt } from "../skin/stall-things.ts";
import type { Lives, Raster } from "../skin/voxels.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ROWS } from "../skin/digs.ts";
import { stallLayout } from "../stall.tsx";
import { overBelt } from "../frame/room.ts";

const seconds = (n: number) => Math.round((n * 1000) / STEP);

/** Three rows of rooms down the page: two she has dug, the two she can take next, one after them. */
function hill(act: number): Hill {
  const room = (x: number, y: number, state: RoomState) => ({ x, y, w: 84, h: 42, stop: "fight" as const, state, felled: [], stood: [] });
  const bare: readonly About[] = [{ x: 60, y: 150, w: 120, h: 300 }, { x: 640, y: 150, w: 120, h: 300 }];
  return {
    w: 720, h: 330, act, top: 300, goes: "down", bare, clear: 40, at: 1,
    rooms: [room(360, 260, "dug"), room(360, 200, "dug"), room(260, 130, "next"), room(460, 130, "next"), room(360, 60, "ahead")],
    ways: [{ from: 0, to: 1, state: "dug" }, { from: 1, to: 2, state: "next" }, { from: 1, to: 3, state: "next" }, { from: 2, to: 4, state: "ahead" }, { from: 3, to: 4, state: "ahead" }],
  };
}
function whole(parts: Generator<void, Raster>): Raster {
  for (;;) {
    const p = parts.next();
    if (p.done === true) return p.value;
  }
}
/** The cells that are not as they were painted at a step. */
function moved(world: Raster, step: number): readonly (readonly [number, number])[] {
  return aliveIn(world).at(step).flatMap(({ r, x, y }) => r.pixels.flatMap((ink, i) => {
    const a = x + (i % r.w), b = y + Math.floor(i / r.w);
    return ink !== "" && a >= 0 && b >= 0 && a < world.w && b < world.h && world.pixels[b * world.w + a] !== ink ? [[a, b] as const] : [];
  }));
}

describe.each([[0, "mole"], [1, "beetle"], [2, "beetle"]] as const)("the map of act %i goes on by itself", (act, who) => {
  const o = hill(act), world = whole(hillMap(o)), kinds = new Set(world.living.map((l) => l.what));

  it("has dust in its shafts, water that runs, stands and drips, light that breathes, and someone who crosses the rock", () => {
    for (const what of ["dust", "drip", "runs", "pool", "breath", "light", who] satisfies Lives["what"][]) expect(kinds).toContain(what);
    expect(kinds.has("smoke")).toBe(act === 0);
  });

  it("leaves every room ahead of her still", () => {
    const ahead = o.rooms.filter((r) => r.state !== "dug").map(roomSeat);
    for (let step = 0; step < seconds(100); step += 5) for (const [x, y] of moved(world, step)) {
      const up = world.h - 1 - y;
      expect(ahead.some((s) => x >= s.x && x < s.x + s.w && up >= s.y && up < s.y + s.h), `(${x}, ${y}) at step ${step}`).toBe(false);
    }
  });

  // 5.6 million cells lay in the memory at an act's end while every room had its dust (found 2026-12-23).
  it("keeps few pictures of it all, with every room of the act dug too", () => {
    const rooms = o.rooms.map((r) => ({ ...r, state: "dug" as const })), all = whole(hillMap({ ...o, rooms, ways: o.ways.map((q) => ({ ...q, state: "dug" as const })), at: 4 }));
    const kept = new Set<Raster>();
    for (let step = 0; step < seconds(60); step++) for (const { r } of aliveIn(all).at(step)) if (r.h !== 14) kept.add(r);
    expect([...kept].reduce((n, r) => n + r.w * r.h, 0)).toBeLessThan(1_800_000);
  });

  it("moves softly: never more than a tenth of it from one step to the next, and never all still for a second", () => {
    let still = 0;
    for (let step = 1; step < seconds(30); step++) {
      const was = new Map(aliveIn(world).at(step - 1).map((p) => [`${p.x}:${p.y}:${p.r.w}`, p.r])), now = aliveIn(world).at(step);
      const changed = now.filter((p) => was.get(`${p.x}:${p.y}:${p.r.w}`) !== p.r).reduce((n, p) => n + p.r.pixels.filter((ink) => ink !== "").length, 0);
      expect(changed).toBeLessThan((world.w * world.h) / 10);
      still = changed > 0 ? 0 : still + 1;
      expect(still).toBeLessThan(seconds(1));
    }
  });
});

it("whoever goes through the rock is there once in a while, and goes the whole way across", () => {
  const world = whole(hillMap(hill(0))), at = world.living.find((l) => l.what === "mole")!;
  const seen = Array.from({ length: seconds(200) }, (_, step) => aliveIn(world).at(step).find((p) => p.x === at.x - 1 && p.y === at.y - 1)?.r);
  const there = seen.filter((r) => r !== undefined);
  expect(there.length).toBeGreaterThan(seconds(10));
  expect(there.length).toBeLessThan(seen.length / 3);
  const columns = new Set(there.flatMap((r) => r.pixels.flatMap((ink, i) => (ink === "" ? [] : [i % r.w]))));
  expect(columns.size).toBeGreaterThan(at.w * 0.95);
});

describe("what stirs at the stall", () => {
  it("a ware hangs still, swings to both sides when it is pointed at, and hangs still again", () => {
    // In the lull between two gusts of wind.
    const at = 60, after = (step: number) => hangsAt(at + step, 40, at);
    expect(hangsAt(at, 40, -Infinity)).toBe(0);
    const swing = Array.from({ length: seconds(4) }, (_, i) => after(i));
    expect(new Set(swing).size).toBeGreaterThanOrEqual(4);
    expect(swing.at(-1)).toBe(0);
  });

  it("the dog sleeps as she comes, looks up within two seconds, lays his head down in half a minute, and looks up at once when he is pointed at", () => {
    const asleep = mindsAt(0, Infinity), awake = mindsAt(seconds(2), Infinity);
    expect(awake).not.toBe(asleep);
    expect(awake).toBe(0);
    expect(mindsAt(seconds(25), Infinity)).toBeGreaterThan(5);
    expect(mindsAt(seconds(25), 2)).toBeLessThan(5);
  });

  it.each([[1728, 934], [1440, 900], [1280, 720], [1024, 768], [2560, 1080]] as const)("at %i by %i the dog and what hangs are clear of the crusher, of Leave and of each other's hooks", (w, h) => {
    const box = boxFor({ w, h }, "desk", true);
    if (!box.ok) throw new Error("no box");
    const l = stallLayout(box.box.size, { first: 4, own: 2, keepsakes: 3 }), { hooks, lies } = underCart(l.cart), cell = overBelt(box.box.size, "desk").h / ROWS;
    // In the narrowest window her plate and Leave have the ground he lay on.
    expect(lies === null).toBe(w === 1024);
    if (lies !== null) {
      expect((lies.x + MINDER.w) * cell).toBeLessThanOrEqual(l.crusher.x);
      expect(lies.x * cell).toBeGreaterThan(l.leave.x + 100);
    }
    for (const [i, a] of hooks.entries()) {
      expect(a.y - HUNG.h).toBeGreaterThanOrEqual(l.cart.ground);
      for (const b of hooks.slice(i + 1)) expect(b.x - a.x).toBeGreaterThanOrEqual(HUNG.room);
    }
  });
});
