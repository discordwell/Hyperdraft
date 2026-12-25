// What a thing's body does when something is done to it (skin/foe-bodies.ts; 2026-12-22): each kind of body in its own way.
// From yard/: node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/foe-bodies.test.tsx

import * as THREE from "three";
import { describe, expect, it } from "vitest";
import type { Act } from "../../../../packages/shell/src/stage/director.ts";
import { thingId } from "../../test/helpers/foe-fight.ts";
import { look } from "../art.tsx";
import { castKind, makeCast } from "../skin/cast.ts";
import { READY, type Stance, stanced } from "../skin/foe-acts.ts";
import type { BodyKind } from "../skin/foe-bodies.ts";
import { bodyKind } from "../skin/foe-bodies.ts";

const kindOf = (key: string): BodyKind => bodyKind(castKind(look.figureArt(thingId(key)))!);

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

