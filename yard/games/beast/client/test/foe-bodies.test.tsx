// What a thing's body does when something is done to it (skin/foe-bodies.ts; 2026-12-22): each kind of body in its own way.
// From yard/: node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/foe-bodies.test.tsx

import * as THREE from "three";
import { describe, expect, it } from "vitest";
import type { Act } from "../../../../packages/shell/src/stage/director.ts";
import { foeFight, thingId } from "../../test/helpers/foe-fight.ts";
import { look } from "../art.tsx";
import { countsAt } from "../door.tsx";
import { cageNow, justShut } from "../fight.tsx";
import { castKind, makeCast } from "../skin/cast.ts";
import { FLEES, READY, type Stance, stanced } from "../skin/foe-acts.ts";
import type { BodyKind } from "../skin/foe-bodies.ts";
import { BODIES, FLINCH, bodyKind, slamOf } from "../skin/foe-bodies.ts";
import { engine } from "../engine.tsx";
import type { BeastState, Model } from "../shape.tsx";

const kindOf = (key: string): BodyKind => bodyKind(castKind(look.figureArt(thingId(key)))!);

// 2026-12-24, as asked: "they should be more like MTF task force". A grown man is not squashed, does not swell and is not
// tipped over his feet: his own bones do what a blow, a run and a door do to him.
describe("the men", () => {
  const MEN = ["guard", "hands", "third_chair", "captain", "a2_security", "a2_typewriter", "a2_lab_rat", "a2_specimen", "a3_big_moth", "a3_storm_arm", "a3_gate_guard"].map((k) => `enemy/beast_${k}`);
  type Limbs = { readonly root: THREE.Object3D; readonly at: (name?: { readonly blow?: number; readonly walk?: number }) => void };
  const stood = (key: string): Limbs => {
    const f = makeCast(key);
    let time = 1;
    return { root: f.root, at: ({ blow = 0, walk } = {}) => { time += 0.05; f.root.position.set(0, 0, 0); f.root.rotation.set(0, 0, 0); f.root.scale.set(1, 1, 1); f.animate(time, blow, 0, walk === undefined ? null : { name: FLEES, began: 1, at: 0.4, to: null, blows: { landed: 0, of: 0, next: 0 } }, { struck: null, walked: walk === undefined ? null : { ms: walk, of: 600 } }); } };
  };
  const box = (root: THREE.Object3D): THREE.Box3 => { root.updateMatrixWorld(true); return new THREE.Box3().setFromObject(root, true); };

  it("keep their size and their feet whatever is done to them", () => {
    for (const t of [40, 120, 200, 340, 480, 700, 2000]) for (const p of [BODIES.trained.runs(t, 600), BODIES.trained.bursts(t, 600), BODIES.trained.flinch(Math.min(t, FLINCH - 1), 1), BODIES.trained.shut(t, 0)]) {
      expect([p.tall ?? 1, p.wide ?? 1], `${t}`).toEqual([1, 1]);
      expect(Math.abs(p.tip ?? 0), `${t}`).toBeLessThan(0.16);
    }
  });

  it("stand on the floor in every way they stand, and in the blow", () => {
    for (const key of MEN) {
      const f = stood(key), low: number[] = [];
      f.at();
      const foot = box(f.root).min.y;
      for (let k = 0; k <= 10; k++) { f.at({ blow: k / 10 }); low.push(box(f.root).min.y - foot); }
      expect(Math.min(...low), key).toBeGreaterThan(-0.09);
      expect(Math.max(...low), key).toBeLessThan(0.05);
    }
  });

  it("run on their own legs, one foot and then the other", () => {
    const f = makeCast("enemy/beast_guard"), shape = (t: number): string => { f.root.position.set(0, 0, 0); f.animate(1 + t / 1000, 0, 0, { name: FLEES, began: 1, at: t / 1000, to: null, blows: { landed: 0, of: 0, next: 0 } }, { struck: null, walked: { ms: t, of: 700 } }); const b = box(f.root); return `${(b.max.x - b.min.x).toFixed(2)}`; };
    expect(new Set([120, 180, 240, 300, 360, 420, 480].map(shape)).size).toBeGreaterThan(3);
  });
});

// The small fry (2026-12-24; skin/fodder): their bodies leave all of it to their own parts, so one that reads a stance by no name, or by
// another's, would stand there in the fight and do nothing, and nothing else would say so.
describe("the small fry", () => {
  const SMALL = Object.keys(READY).filter((key) => kindOf(key) === "small");
  /** Where every part of it is, all that is drawn many times over with it, again and again in the second after it has come to stand so. */
  const partsOf = (key: string, so: Stance | null, blow = 0): readonly number[] => {
    const f = makeCast(so === null ? key : stanced(key, so)), out: number[] = [];
    for (let k = 1; k <= 60; k++) {
      f.root.position.set(0, 0, 0);
      f.root.rotation.set(0, 0, 0);
      f.root.scale.set(1, 1, 1);
      f.animate(k / 30, blow, 0);
      if (k < 30 || k % 5 !== 0) continue;
      f.root.updateMatrixWorld(true);
      f.root.traverse((x) => { out.push(...x.matrixWorld.elements); if (x instanceof THREE.InstancedMesh) out.push(...x.instanceMatrix.array); });
    }
    return out;
  };
  const far = (a: readonly number[], b: readonly number[]): number => a.reduce((most, x, i) => Math.max(most, Math.abs(x - b[i]!)), 0);

  // Regression (a player by mouse, 2026-12-25): the stage's clock begins again as a cell is shut or the prize page comes, and what a balloon beast had just burst was
  // then timed from seconds ahead: each balloon of it stood over the room some twenty times as large.
  it("have no part that grows as the stage's clock begins again in the middle of what they do", () => {
    const largest = (f: ReturnType<typeof makeCast>): number => {
      let most = 0;
      f.root.updateMatrixWorld(true);
      f.root.traverse((x) => {
        if (!(x instanceof THREE.InstancedMesh) || !x.visible) return;
        const [m, s] = [new THREE.Matrix4(), new THREE.Vector3()];
        for (let k = 0; k < x.count; k++) { x.getMatrixAt(k, m); s.setFromMatrixScale(m.premultiply(x.matrixWorld)); most = Math.max(most, Math.abs(s.x), Math.abs(s.y), Math.abs(s.z)); }
      });
      return most;
    };
    for (const key of SMALL) {
      const f = makeCast(look.figureArt(thingId(key))), act = (at: number): Act => ({ name: "pops", began: 8, at, to: null, blows: { landed: 0, of: 0, next: 0 } });
      const plays = (time: number, does: Act | null): number => { f.root.position.set(0, 0, 0); f.root.rotation.set(0, 0, 0); f.root.scale.set(1, 1, 1); f.animate(time, 0, 0, does); return largest(f); };
      const before = Math.max(...Array.from({ length: 30 }, (_, k) => plays(7 + k / 30, null)), ...[0.05, 0.1, 0.15].map((at) => plays(8 + at, act(at))));
      const after = Math.max(...Array.from({ length: 30 }, (_, k) => plays((k + 1) / 30, null)));
      expect(after, key).toBeLessThanOrEqual(2 * before + 0.001);
    }
  });
});

describe("the page once a door has shut", () => {
  // Regression (2026-12-22): the price went off the cage's tag as he set out for the door, half a second before it slammed.
  it("still says on the cage what it stands at until the door slams, and then counts its cell up to that, a price a thing", () => {
    const f = foeFight(["moth", "guard", "chair", "hands", "clerk"].map((key, i) => (i < 4 ? { key, in: true as const } : key)), ["duck"], { bars: 60 });
    const obs = engine.observe(f.s as unknown as BeastState);
    const view = { encounter: { enemies: obs.screen.view === "encounter" ? obs.screen.enemies : [] } };
    const at = (caged: readonly number[]) => ({ obs, shown: obs, view: { encounter: { ...view.encounter, caged } }, told: { ran: [], burst: false, shut: 16 } }) as unknown as Model;
    expect(cageNow(at([]))!.pays).toEqual(obs.turn!.cage.pays);
    expect(cageNow(at([]))!.push).toBe(0);
    // Its bars stand until the cell has them (filmed 2026-12-23: they flew out over him while he was on his way).
    expect(cageNow(at([]))!.bars).toBe(obs.turn!.cage.bars);
    expect(justShut(at([]))).toBeNull();
    const shut = at(f.things.slice(0, 4));
    expect(cageNow(shut)!.pays).toMatchObject({ at: 0, shut: [16] });
    expect(cageNow(shut)!.bars).toBe(obs.turn!.cage.bars - 16);
    expect(justShut(shut)).toEqual({ heads: 4, prices: [1, 4, 9, 16] });
  });

  it("counts every price by the moment the things in it go down, however many, and slams harder on more of them", () => {
    for (const of of [1, 2, 4, 5, 9]) {
      const at = Array.from({ length: of }, (_, i) => countsAt(i, of));
      expect(at).toEqual([...at].sort((a, b) => a - b));
      expect(new Set(at).size).toBe(of);
      expect(at[0]).toBeGreaterThan(0);
      expect(at.at(-1)).toBe(countsAt(0, 1));
    }
    expect([1, 2, 3, 4, 5, 8].map(slamOf)).toEqual([0, 0.25, 0.5, 0.75, 1, 1]);
  });
});
