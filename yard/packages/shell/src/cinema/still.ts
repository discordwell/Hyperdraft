// A figure of the 3D cast as a picture, for a page that shows it small: a page of a book, a note on a map. A page that
// drew the 2D stage's stand-in there showed a plain shape in place of the figure the player had just fought.
//
// Each figure is drawn once for the page's life, on a clear ground, in the fight's own light (scene.tsx `light`). The
// drawing is done one figure a frame, on a WebGL context of its own that is let go when nothing waits, and what the
// graphics card made of it is asked for and comes some frames later, others being drawn meanwhile, so a book of sixty
// figures holds no page up. Where the page draws no 3D (available.ts) nothing is drawn, and the page keeps its own picture.
//
// Regression (a lead's look, 2026-12-23): the 3D canvas itself was written out, which waits for all the graphics card has to
// do, the fight's own frames too, and a page of figures stood still for seconds.

import * as THREE from "three";
import { type Cinema, light, release, unavailable } from "./scene.tsx";
import type { Still, Stills } from "./use-still.ts";

/** A picture's side, in pixels: twice the largest a page shows one at. */
const SIDE = 192;

/** When in its idle a figure is drawn, in seconds: its eyes open (kit.ts blinks them), its sway about the middle. */
const AT = 1;

/** Where what was read back is written out: a sheet in memory and not on the graphics card, so nothing on it is waited for. */
function sheet(): CanvasRenderingContext2D {
  const pen = Object.assign(document.createElement("canvas"), { width: SIDE, height: SIDE }).getContext("2d", { willReadFrequently: true });
  if (pen === null) throw new Error("no canvas to be had");
  return pen;
}

/** Turns what was read back into a picture's pixels, in `to`: its rows run upward, `row` bytes each, and a colour at an edge has its share of the clear ground in it. */
export function unpack(read: Uint8Array, to: Uint8ClampedArray, row: number): void {
  for (let y = 0; y < read.length; y += row) to.set(read.subarray(read.length - y - row, read.length - y), y);
  for (let at = 3; at < to.length; at += 4) {
    const share = to[at]!;
    if (share === 0 || share === 255) continue;
    // The share is of the light, and the numbers are of the screen.
    const whole = (255 / share) ** (1 / 2.2);
    for (let k = at - 3; k < at; k++) to[k] = to[k]! * whole;
  }
}

/** Draws figures one at a time, and gives each one's picture once the graphics card has it. */
function studio(style: Cinema): { readonly draw: (key: string) => Promise<string>; readonly close: () => void } {
  const renderer = new THREE.WebGLRenderer({ alpha: true });
  renderer.setClearColor(0x000000, 0);
  renderer.setSize(1, 1, false);
  const plate = new THREE.WebGLRenderTarget(SIDE, SIDE, { samples: 4, colorSpace: THREE.SRGBColorSpace });
  const pen = sheet();
  const scene = new THREE.Scene();
  light(scene, style);
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.01, 50);
  return {
    async draw(key) {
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
      // Set again for each: reading it back leaves the renderer elsewhere.
      renderer.setRenderTarget(plate);
      renderer.render(scene, camera);
      const coming = renderer.readRenderTargetPixelsAsync(plate, 0, 0, SIDE, SIDE, new Uint8Array(SIDE * SIDE * 4));
      release(figure.root);
      const read = (await coming) as Uint8Array;
      if (renderer.getContext().isContextLost()) throw new Error("the browser took the canvas back");
      const image = pen.createImageData(SIDE, SIDE);
      unpack(read, image.data, SIDE * 4);
      pen.putImageData(image, 0, 0);
      return pen.canvas.toDataURL("image/png");
    },
    close() {
      plate.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}

/** The pictures of a game's cast, drawn as they are asked for. */
export function makeStills(style: Cinema): Stills {
  const drawn = new Map<string, Still>();
  const waiting = new Map<string, Set<() => void>>();
  /** Those asked for and not begun, and how many are begun and not there yet. */
  const asked: string[] = [];
  let coming = 0;
  let open: ReturnType<typeof studio> | null = null;
  let queued = false;

  function done(key: string, still: Still): void {
    drawn.set(key, still);
    const told = waiting.get(key);
    waiting.delete(key);
    for (const tell of told ?? []) tell();
  }

  async function draw(key: string): Promise<Still> {
    try {
      open ??= studio(style);
      return { url: await open.draw(key) };
    } catch (error) {
      console.warn("A figure's picture was not drawn", key, error);
      return "none";
    }
  }

  /** Lets the canvas go once nothing waits for it. */
  function rest(): void {
    if (queued || coming > 0) return;
    open?.close();
    open = null;
  }

  function next(): void {
    const key = asked.shift();
    if (key === undefined) {
      queued = false;
      rest();
      return;
    }
    coming++;
    void draw(key).then((still) => {
      coming--;
      done(key, still);
      rest();
    });
    requestAnimationFrame(next);
  }

  return {
    of: (key) => (unavailable() ? "none" : (drawn.get(key) ?? "waiting")),
    ask(key, told) {
      if (unavailable() || drawn.has(key)) return () => {};
      const tells = waiting.get(key) ?? new Set();
      if (!waiting.has(key)) asked.push(key);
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
