// What a thing's body does when something is done to it (skin/foe-bodies.ts; 2026-12-22): each kind of body in its own way.
// From yard/: node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/foe-bodies.test.tsx

import { describe, expect, it } from "vitest";
import { foeFight, thingId } from "../../test/helpers/foe-fight.ts";
import { look } from "../art.tsx";
import { shutOn } from "../fight.tsx";
import { castKind, makeCast } from "../skin/cast.ts";
import { READY, shutAs, stanced } from "../skin/foe-acts.ts";
import type { BodyKind } from "../skin/foe-bodies.ts";
import { BODIES, NEXT_DOWN, bodyKind } from "../skin/foe-bodies.ts";
import { engine } from "../engine.tsx";
import type { BeastState } from "../shape.tsx";

const KINDS = Object.keys(BODIES) as BodyKind[];
const kindOf = (key: string): BodyKind => bodyKind(castKind(look.figureArt(thingId(key)))!);

describe("the kinds of body", () => {
  it("are the things' own: wings, wheels, four feet, a heap, arms, a rug, long legs, and the rest on two feet", () => {
    const by = Object.fromEntries(KINDS.map((k) => [k, Object.keys(READY).filter((key) => kindOf(key) === k)]));
    for (const k of KINDS) expect(by[k], k).not.toEqual([]);
    expect([kindOf("moth"), kindOf("chair"), kindOf("specimen"), kindOf("rats"), kindOf("hands"), kindOf("crawler"), kindOf("fence_walker"), kindOf("guard")]).toEqual(["wings", "wheels", "paws", "heap", "arms", "rug", "legs", "stands"]);
  });
});

describe("behind the door as it slams", () => {
  it("everything starts at once, frightened, and is down one just after another, before the cell goes", () => {
    for (const k of KINDS) {
      const { shut } = BODIES[k];
      expect(shut(0, 0), k).toMatchObject({ up: 0, down: 0, eyes: 1 });
      const start = shut(90, 0);
      expect(Math.max(start.up ?? 0, (start.tall ?? 1) - 1), k).toBeGreaterThan(0.05);
      expect(start.eyes, k).toBeGreaterThan(1.2);
      expect(start.spin, k).toBeGreaterThan(1);
      for (const nth of [0, 1, 2]) {
        expect(shut(250 + nth * NEXT_DOWN, nth * NEXT_DOWN).down, k).toBeLessThan(0.01);
        expect(shut(345 + nth * NEXT_DOWN, nth * NEXT_DOWN).down, k).toBe(1);
      }
      expect(shut(5000, 0), k).toMatchObject({ down: 1 });
      expect(shut(5000, 0).eyes, k).toBeLessThan(0.7);
    }
  });

  it("no two kinds of body lie the same way", () => {
    const lies = KINDS.map((k) => { const p = BODIES[k].shut(700, 0); return [p.tall, p.wide, p.tip, p.across].map((x) => (x ?? 0).toFixed(2)).join(" "); });
    expect(new Set(lies).size).toBe(KINDS.length);
  });

  it("one seen shut starts; one that was in there as the page opened is down from the first", () => {
    const key = "enemy/beast_moth";
    const middle = (f: ReturnType<typeof makeCast>, time: number): number => { f.root.position.set(0, 0, 0); f.root.scale.set(1, 1, 1); f.root.rotation.set(0, 0, 0); f.animate(time, 0, 0); return f.root.position.y; };
    const seen = makeCast(key), found = makeCast(stanced(key, shutAs(0)));
    middle(seen, 1);
    expect(seen.becomes!(stanced(key, shutAs(0)))).toBe(true);
    middle(seen, 2);
    expect(middle(seen, 2.12)).toBeGreaterThan(0.2);
    expect(middle(found, 2.12)).toBeLessThan(0);
    expect(middle(seen, 3)).toBeLessThan(0);
  });
});

describe("the page once a door has shut", () => {
  // The price was told only as the next turn was dealt, a second and a half after the door.
  it("has what the cell pays and its cards on the cell, and the cage's own light out", () => {
    const f = foeFight([{ key: "moth", in: true }, { key: "guard", in: true }, "chair"], ["duck"], { bars: 40 });
    const { cage } = engine.observe(f.s as unknown as BeastState).turn!;
    expect(cage.pays).toMatchObject({ at: 2, shut: [] });
    expect(cage.offer).toMatchObject({ on: "cage" });
    const after = shutOn(cage, 0);
    expect(after.pays).toEqual({ at: 0, rungs: [{ least: 1, most: 1 }], shut: [4] });
    expect(after.offer).toEqual({ ...cage.offer, on: 0 });
  });
});
