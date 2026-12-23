// The place a fight stands in: the game's own water, rocks and seabed for the depth (skin/seabed.ts), drawn on a canvas of
// its own under everything else, and seldom: it only drifts.

import * as T from "three";
import { makeWorld } from "../../skin/seabed.ts";
import type { Glass } from "./glass.ts";
import { discard, glass, isWhole, learn, putBy } from "./glass.ts";

export type Sea = { readonly canvas: HTMLCanvasElement; size(w: number, h: number, ratio: number): boolean; draw(time: number): void; destroy(): void };

type Place = { readonly on: Glass; readonly backdrop: string; readonly world: ReturnType<typeof makeWorld>; readonly scene: T.Scene };
/** The last hunt's, for the next: most of an act's stand in the same water. */
let left: Place | null = null;

function release(root: T.Object3D): void {
  root.traverse((node) => {
    if (!(node instanceof T.Mesh)) return;
    node.geometry.dispose();
    for (const material of [node.material].flat()) material.dispose();
  });
}

const cameraOf = (): T.PerspectiveCamera => new T.PerspectiveCamera(53.13, 1, 0.05, 250);

function place(backdrop: string): Place {
  const had = left !== null && isWhole(left.on) ? left : null;
  left = null;
  if (had?.backdrop === backdrop) return had;
  const on = had?.on ?? glass({});
  const world = makeWorld(backdrop);
  const scene = new T.Scene();
  scene.add(world.root);
  // Before the last one goes, whose programs it takes over.
  on.renderer.compile(scene, cameraOf());
  if (had !== null) release(had.scene);
  return { on, backdrop, world, scene };
}

function leave(p: Place): void {
  if (left !== null || !isWhole(p.on)) {
    release(p.scene);
    discard(p.on);
    return;
  }
  putBy(p.on);
  left = p;
}

/** Makes the place before the hunt that stands in it. */
export const readySea = (backdrop: string): void => leave(place(backdrop));
export const learnSea = (): void => void (left !== null && learn(left.on));

export function sea3d(backdrop: string): Sea {
  const p = place(backdrop);
  const { renderer, canvas } = p.on;
  const camera = cameraOf();
  camera.position.z = 5;
  let W = 0;
  let H = 0;
  return {
    canvas,
    size(w, h, ratio) {
      const nw = Math.max(1, Math.round(w * ratio));
      const nh = Math.max(1, Math.round(h * ratio));
      if (nw === W && nh === H) return false;
      W = nw;
      H = nh;
      renderer.setSize(W, H, false);
      camera.aspect = W / H;
      camera.updateProjectionMatrix();
      return true;
    },
    draw(time) {
      p.world.animate(time);
      renderer.render(p.scene, camera);
    },
    destroy: () => leave(p),
  };
}
