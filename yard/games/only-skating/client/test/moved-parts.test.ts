// What moves in a fight's place, built as the stage builds it, without a picture. Run from yard/:
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/moved-parts.test.ts

import { Group, Mesh, type Object3D } from "three";
import { afterAll, beforeAll, expect, it, vi } from "vitest";
import { SET } from "../shape.tsx";
import { fetchSet } from "../skin/sets.ts";
import { HOURS } from "../skin/hours.ts";
import { standSet } from "../skin/spot.ts";
import { SPOT_IDS, spotOf } from "../spots.ts";
import { blankCanvas } from "./canvas.ts";

beforeAll(() => void vi.stubGlobal("document", { createElement: () => blankCanvas() }));
afterAll(() => void vi.unstubAllGlobals());

const how = (g: Object3D): string => JSON.stringify([g.visible, g.position.toArray(), g.quaternion.toArray(), g.scale.toArray()]);

/**
 * Regression (2026-12-25): the case came down over an empty plinth at the Attendants, its brass and her cards left where they were built.
 * What a set doesn't name as a part is baked into what it stands on, and moving its group then moves nothing.
 */
it("whatever a place moves takes its pieces with it", async () => {
  const still: string[] = [];
  for (const id of SPOT_IDS) {
    const { set } = await fetchSet(id);
    if (set === null) continue;
    const parts = new Set<Object3D>(), pieces = new Map<Group, Mesh[]>();
    const stood: { made?: ReturnType<typeof set.build> } = {};
    const build: typeof set.build = (k) => {
      parts.add(k.deck);
      const told = <A extends unknown[]>(f: (...a: A) => Group) => (...a: A): Group => { const g = f(...a); parts.add(g); return g; };
      Object.assign(k, { pin: told(k.pin), back: told(k.back), part: told(k.part) });
      const made = (stood.made = set.build(k));
      let top: Object3D = k.deck;
      while (top.parent !== null) top = top.parent;
      top.traverse((g) => {
        if (!(g instanceof Group) || parts.has(g)) return;
        const of: Mesh[] = [];
        const under = (o: Object3D): void => o.children.forEach((c) => { if (parts.has(c)) return; if (c instanceof Mesh) of.push(c); under(c); });
        under(g);
        pieces.set(g, of);
      });
      return made;
    };
    standSet(new Group(), { ...set, build }, id, SET[id], HOURS[spotOf(id).hour] ?? HOURS["rain-first-light"]!, "asked", true);
    const was = new Map([...pieces.keys()].map((g) => [g, how(g)]));
    const off = (g: Group): boolean => pieces.get(g)!.some((m) => m.parent === null);
    for (const [name, move] of Object.entries(stood.made!.play ?? {}))
      for (const t of [0.3, 0.7, 1]) {
        move(t, { x: 0.4, y: 0.6, high: 0.3 });
        stood.made!.idle?.(t * 9);
        for (const [g, before] of was) if (off(g) && how(g) !== before) still.push(`${id}: ${name}`);
      }
  }
  expect([...new Set(still)]).toEqual([]);
});
