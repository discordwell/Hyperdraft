// A figure of the 3D cast as a picture, for a page that shows it small: a page of a book, a note on a map. A page that
// drew the 2D stage's stand-in there showed a plain shape in place of the figure the player had just fought.
//
// Each figure is drawn once for the page's life, on a clear ground, in the fight's own light (scene.tsx `light`). The
// drawing is done one figure a frame, on a canvas and a WebGL context of its own that are let go when nothing waits, so
// a book of sixty figures holds no page up. Where the page draws no 3D (available.ts) nothing is drawn, and the page
// keeps its own picture.

import { useSyncExternalStore } from "react";
import * as THREE from "three";
import { type Cinema, light, release, unavailable } from "./scene.tsx";

/** A figure's picture: its PNG as a URL, `waiting` until it is drawn, `none` where no 3D draws it. */
export type Still = { readonly url: string } | "waiting" | "none";

export type Stills = {
  /** What there is of a figure's picture now. */
  readonly of: (key: string) => Still;
  /** Asks for a figure's picture: `told` is called when `of` has it. Returns how to stop being told. */
  readonly ask: (key: string, told: () => void) => () => void;
};

/** A picture's side, in pixels: twice the largest a page shows one at. */
const SIDE = 192;

/** When in its idle a figure is drawn, in seconds: its eyes open (kit.ts blinks them), its sway about the middle. */
const AT = 1;

/** Draws figures one at a time onto one small canvas. */
function studio(style: Cinema): { readonly draw: (key: string) => string; readonly close: () => void } {
  const canvas = document.createElement("canvas");
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setClearColor(0x000000, 0);
  renderer.setSize(SIDE, SIDE, false);
  const scene = new THREE.Scene();
  light(scene, style);
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.01, 50);
  return {
    draw(key) {
      const figure = style.makeCast(key);
      figure.animate(AT, 0, 0);
      scene.add(figure.root);
      figure.root.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(figure.root);
      const middle = box.getCenter(new THREE.Vector3());
      const size = box.getSize(new THREE.Vector3());
      const half = Math.max(size.x, size.y) * 0.52;
      camera.left = -half;
      camera.right = half;
      camera.top = half;
      camera.bottom = -half;
      camera.position.set(middle.x, middle.y, box.max.z + 5);
      camera.updateProjectionMatrix();
      renderer.render(scene, camera);
      const url = canvas.toDataURL("image/png");
      release(figure.root);
      return url;
    },
    close() {
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}

/** The pictures of a game's cast, drawn as they are asked for. */
export function makeStills(style: Cinema): Stills {
  const drawn = new Map<string, Still>();
  const waiting = new Map<string, Set<() => void>>();
  let open: ReturnType<typeof studio> | null = null;
  let queued = false;

  function done(key: string, still: Still): void {
    drawn.set(key, still);
    const told = waiting.get(key);
    waiting.delete(key);
    for (const tell of told ?? []) tell();
  }

  function next(): void {
    const key = waiting.keys().next().value;
    if (key === undefined) {
      open?.close();
      open = null;
      queued = false;
      return;
    }
    try {
      open ??= studio(style);
      done(key, { url: open.draw(key) });
    } catch (error) {
      console.warn("A figure's picture was not drawn", key, error);
      done(key, "none");
    }
    requestAnimationFrame(next);
  }

  return {
    of: (key) => (unavailable() ? "none" : (drawn.get(key) ?? "waiting")),
    ask(key, told) {
      if (unavailable() || drawn.has(key)) return () => {};
      const tells = waiting.get(key) ?? new Set();
      waiting.set(key, tells);
      tells.add(told);
      if (!queued) {
        queued = true;
        requestAnimationFrame(next);
      }
      return () => void tells.delete(told);
    },
  };
}

/** A figure's picture on a page, drawn again when it comes; `none` for no key. */
export function useStill(stills: Stills, key: string | null): Still {
  return useSyncExternalStore(
    (told) => (key === null ? () => {} : stills.ask(key, told)),
    () => (key === null ? "none" : stills.of(key)),
    () => "none",
  );
}
