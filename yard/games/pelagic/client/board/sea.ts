// The place a fight stands in: the game's own water, rocks and seabed for the depth (skin/seabed.ts), drawn on a canvas of
// its own under everything else, and seldom: it only drifts.

import * as T from "three";
import { makeWorld } from "../../skin/seabed.ts";

export type Sea = { size(w: number, h: number, ratio: number): boolean; draw(time: number): void; destroy(): void };

export function sea3d(canvas: HTMLCanvasElement, backdrop: string): Sea {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true });
  const scene = new T.Scene();
  const world = makeWorld(backdrop);
  scene.add(world.root);
  const camera = new T.PerspectiveCamera(53.13, 1, 0.05, 250);
  camera.position.z = 5;
  let W = 0;
  let H = 0;
  return {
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
      world.animate(time);
      renderer.render(scene, camera);
    },
    destroy() {
      scene.traverse((node) => {
        if (!(node instanceof T.Mesh)) return;
        node.geometry.dispose();
        for (const material of [node.material].flat()) material.dispose();
      });
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
