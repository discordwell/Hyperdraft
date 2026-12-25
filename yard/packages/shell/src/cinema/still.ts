// A figure of the 3D cast as a picture, for a page that shows it small: a page of a book, a note on a map. A page that
// drew the 2D stage's stand-in there showed a plain shape in place of the figure the player had just fought.
//
// Each figure is drawn once for the page's life, on a clear ground, in the fight's own light (scene.tsx `light`). The
// drawing is done one figure a frame, so a book of sixty figures holds no page up, on one small canvas and WebGL context
// of its own that stay for the next page that asks. Where the page draws no 3D (available.ts) nothing is drawn, and the
// page keeps its own picture.
//
// Regression (measured 2026-12-23): each page that asked had a new context, each figure's shaders linked in it while the
// page waited, and each picture read back by `toDataURL`, which waits for all the graphics card has to do: on a machine
// whose card is a program, 19 s of standing still from a fight's reward to the map.

import * as THREE from "three";
import { type Cinema, light, release, unavailable } from "./scene.tsx";
import { holdShaders, linked } from "./shaders.ts";
import type { Drawn, Written } from "./still-worker.ts";
import type { Still, Stills } from "./use-still.ts";

/** A picture's side, in pixels: twice the largest a page shows one at. */
const SIDE = 192;

/** When in its idle a figure is drawn, in seconds: its eyes open (kit.ts blinks them), its sway about the middle. */
const AT = 1;

/** Draws figures one at a time onto one small canvas: one in memory, whose picture is handed on as it is, or one of the page's, which reads it back itself. */
function studio(style: Cinema, canvas: OffscreenCanvas | HTMLCanvasElement) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
  // Asked whether a shader is right, the graphics card answers once it has linked it, and the page waits.
  renderer.debug.checkShaderErrors = false;
  renderer.setClearColor(0x000000, 0);
  renderer.setSize(SIDE, SIDE, false);
  const scene = new THREE.Scene();
  light(scene, style);
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.01, 50);
  /** Those that were waited for once: what is not here by then is drawn without. */
  const waited = new Set<string>();
  return {
    /** Whether the browser has taken its graphics away, and all that was drawn with them. */
    lost: () => renderer.getContext().isContextLost(),
    /** Puts a figure before the camera, and has its shaders linked; or says what it still waits for (scene.tsx `Cast.comes`). */
    stand(key: string): THREE.Object3D | Promise<unknown> {
      const figure = style.makeCast(key);
      if (figure.comes !== undefined && !waited.has(key)) {
        release(figure.root);
        waited.add(key);
        return figure.comes;
      }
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
      renderer.compile(scene, camera);
      return figure.root;
    },
    ready: () => linked(renderer),
    draw(): ImageBitmap | string {
      renderer.render(scene, camera);
      holdShaders(renderer);
      return "transferToImageBitmap" in canvas ? canvas.transferToImageBitmap() : canvas.toDataURL("image/png");
    },
    close: () => renderer.dispose(),
  };
}

/** The worker that writes the pictures out; null where none is to be had. */
function hire(): Worker | null {
  if (typeof Worker === "undefined" || typeof OffscreenCanvas === "undefined") return null;
  return new Worker(new URL("./still-worker.ts", import.meta.url), { type: "module" });
}

/** The pictures of a game's cast, drawn as they are asked for. */
export function makeStills(style: Cinema): Stills {
  const drawn = new Map<string, Still>();
  const waiting = new Map<string, Set<() => void>>();
  /** Those the worker has in hand. */
  const away = new Set<string>();
  /** Undefined until a figure is asked for, null where the page writes them out itself. */
  let worker: Worker | null | undefined;
  let open: ReturnType<typeof studio> | null = null;
  /** The figure before the camera, whose shaders are being linked. */
  let stands: { readonly key: string; readonly root: THREE.Object3D } | null = null;
  let queued = false;

  function done(key: string, still: Still): void {
    drawn.set(key, still);
    away.delete(key);
    const told = waiting.get(key);
    waiting.delete(key);
    for (const tell of told ?? []) tell();
  }

  function failed(key: string, error: unknown): void {
    console.warn("A figure's picture was not drawn", key, error);
    done(key, "none");
  }

  /** Lets go of the figure before the camera, to be drawn again by whoever asks for the next one. */
  function leave(): void {
    if (stands !== null) release(stands.root);
    stands = null;
  }

  function shut(): void {
    leave();
    open?.close();
    open = null;
  }

  /** The page writes them out itself from here on, those the worker had in hand too. */
  function byHand(): void {
    worker?.terminate();
    worker = null;
    away.clear();
    shut();
    ask();
  }

  function heard({ data }: MessageEvent<Written>): void {
    if ("wrong" in data) return failed(data.key, data.wrong);
    // Decoded before a page has it, so its place is never empty for a frame.
    const image = new Image();
    image.src = data.url;
    const has = (): void => done(data.key, { url: data.url });
    image.decode().then(has, has);
  }

  function begin(): ReturnType<typeof studio> {
    if (worker === undefined) {
      worker = hire();
      if (worker !== null) {
        worker.onmessage = heard;
        worker.onerror = byHand;
      }
    }
    if (worker !== null) {
      try {
        return studio(style, new OffscreenCanvas(SIDE, SIDE));
      } catch {
        // A browser whose canvases beside the page draw no 3D.
        worker.terminate();
        worker = null;
      }
    }
    return studio(style, document.createElement("canvas"));
  }

  /** One figure's step: it is put before the camera, and drawn once its shaders are linked, most often in the same frame. */
  function step(key: string): void {
    if (open?.lost() === true) shut();
    open ??= begin();
    if (stands === null) {
      const root = open.stand(key);
      if (root instanceof Promise) {
        // The others are drawn meanwhile.
        away.add(key);
        const again = (): void => { away.delete(key); if (waiting.has(key)) ask(); };
        return void root.then(again, again);
      }
      stands = { key, root };
    }
    if (!open.ready()) return;
    const picture = open.draw();
    // Taken away while it was drawn: it is drawn again, on the next one.
    if (open.lost()) return shut();
    leave();
    if (typeof picture === "string") return done(key, { url: picture });
    away.add(key);
    worker?.postMessage({ key, picture } satisfies Drawn, [picture]);
  }

  function next(): void {
    const key = stands?.key ?? [...waiting.keys()].find((k) => !away.has(k));
    if (key === undefined) {
      queued = false;
      return;
    }
    try {
      step(key);
    } catch (error) {
      leave();
      failed(key, error);
    }
    requestAnimationFrame(next);
  }

  function ask(): void {
    if (queued) return;
    queued = true;
    requestAnimationFrame(next);
  }

  return {
    of: (key) => (unavailable() ? "none" : (drawn.get(key) ?? "waiting")),
    ask(key, told) {
      if (unavailable() || drawn.has(key)) return () => {};
      const tells = waiting.get(key) ?? new Set();
      waiting.set(key, tells);
      tells.add(told);
      ask();
      return () => void tells.delete(told);
    },
  };
}
