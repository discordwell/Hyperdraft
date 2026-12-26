import * as THREE from "three";
import { sparing } from "../ui/spare.ts";
import type { Cinema } from "./scene.tsx";

/** A canvas and what draws on it. */
export type Easel = { readonly canvas: HTMLCanvasElement; readonly renderer: THREE.WebGLRenderer };

export function easel(canvas: HTMLCanvasElement, style: Pick<Cinema, "over" | "front">): Easel {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: style.over === true || style.front !== undefined, powerPreference: "high-performance" });
  renderer.autoClear = false;
  // Asked whether a shader is right, the graphics card answers once it has linked it, and the page waits.
  renderer.debug.checkShaderErrors = false;
  // See-through for the sake of `front` alone: over what it is cleared to it looks as it does with no way through.
  if (style.over !== true && style.front !== undefined) canvas.style.background = renderer.getClearColor(new THREE.Color()).getStyle();
  return { canvas, renderer };
}

/** A picture's size, in its own pixels. */
export type Size = readonly [wide: number, high: number];

/** When the picture is made ready for the next fight, in ms after the last: the page has turned by then. */
const TURNED = 1000;

/**
 * One easel for every fight of a page, whose shaders stay linked. Regression (measured 2026-12-23): each fight had a new
 * one, and the page stood still while it was made and all its shaders were linked again. Between two fights it stands on no
 * page and holds its shaders and one empty picture, on a phone (`small`) none: a picture given another size waits for
 * all the graphics card has to do, so the page of a fight's end, where the stage is taller, leaves it in the `next` fight's
 * size, and it is given that while the page is idle. One whose graphics the browser has taken meanwhile is left for a new one.
 */
export type Easels = {
  /** Makes the one kept, where there is none yet: the browser opens its way to the graphics card for it, which takes a while. */
  open(): void;
  /** Whether a stage has it. */
  lent(): boolean;
  take(): Easel;
  back(one: Easel, small: boolean, next: Size): void;
};
export function keptEasel(style: Pick<Cinema, "over" | "front">): Easels {
  let kept: Easel | null = null, lent = false, spare: (() => Promise<void>) | undefined;
  const fresh = (): Easel => {
    const canvas = document.createElement("canvas");
    canvas.style.cssText = "display:block;width:100%;height:100%";
    return easel(canvas, style);
  };
  const opened = (): Easel => {
    if (kept?.renderer.getContext().isContextLost()) {
      kept.renderer.dispose();
      kept = null;
    }
    return (kept ??= fresh());
  };
  return {
    open: () => void (lent || opened()),
    lent: () => lent,
    take() {
      // A second stage beside the first has its own.
      if (lent) return fresh();
      const one = opened();
      lent = true;
      return one;
    },
    back(one, small, next) {
      one.canvas.remove();
      if (one !== kept) return one.renderer.dispose();
      lent = false;
      if (small) return one.renderer.setSize(1, 1, false);
      const ready = async (): Promise<void> => {
        await (spare ??= sparing(window))();
        if (one === kept && !lent && (one.canvas.width !== next[0] || one.canvas.height !== next[1])) one.renderer.setSize(...next, false);
      };
      setTimeout(() => void ready(), TURNED);
    },
  };
}
