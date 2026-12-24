import * as THREE from "three";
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

/**
 * One easel for every fight of a page, whose shaders stay linked. Regression (measured 2026-12-23): each fight had a new
 * one, and the page stood still while it was made and all its shaders were linked again. Between two fights it stands on no
 * page and holds its shaders and its picture's room, on a phone (`small`) none.
 *
 * Its picture is as tall as the page, whatever the stage has of it (stage.tsx), and so is never given another size there. A
 * picture given one waits for all the graphics card has to do, the browser's own drawing of the page that goes too.
 * Regression (measured 2026-12-24, on a machine whose card is a program): the stage of a fight's end is taller, so the page
 * stood still for 1 to 2 s as it came, from its fight and by the way back from the map, and as long again on the map, where
 * the picture was cut to the next fight's size. One whose graphics the browser has taken meanwhile is left for a new one.
 */
export function keptEasel(style: Pick<Cinema, "over" | "front">): { take(): Easel; back(one: Easel, small: boolean): void } {
  let kept: Easel | null = null, lent = false;
  const fresh = (): Easel => {
    const canvas = document.createElement("canvas");
    canvas.style.cssText = "display:block;width:100%;height:100%";
    return easel(canvas, style);
  };
  return {
    take() {
      // A second stage beside the first has its own.
      if (lent) return fresh();
      if (kept?.renderer.getContext().isContextLost()) {
        kept.renderer.dispose();
        kept = null;
      }
      kept ??= fresh();
      lent = true;
      return kept;
    },
    back(one, small) {
      one.canvas.remove();
      if (one !== kept) return one.renderer.dispose();
      lent = false;
      if (small) one.renderer.setSize(1, 1, false);
    },
  };
}
