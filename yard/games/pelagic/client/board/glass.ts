// A canvas drawn on in 3D, with its renderer. A hunt has two, the sea's and the animals' (sea.ts, cast.ts), and leaves them
// for the next: making one stops the page until the graphics chip is ready for it, and then once more for each of the
// programs it draws with. The first two are made while the slope is at rest (ready.ts).

import * as T from "three";

export type Glass = { readonly canvas: HTMLCanvasElement; readonly renderer: T.WebGLRenderer };

export function glass(how: Pick<T.WebGLRendererParameters, "alpha" | "powerPreference">): Glass {
  const canvas = document.createElement("canvas");
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, ...how });
  // Asked whether a program is without fault, the chip answers when it has finished it, and the page waits for that.
  renderer.debug.checkShaderErrors = import.meta.env.DEV;
  return { canvas, renderer };
}

export const isWhole = (g: Glass): boolean => !g.renderer.getContext().isContextLost();

export function discard(g: Glass): void {
  g.canvas.remove();
  g.renderer.dispose();
  g.renderer.forceContextLoss();
}

const held = new WeakSet<object>();
/** Takes it off the page until the next hunt: it keeps its programs, whoever they were made for, and no room for a picture. */
export function putBy(g: Glass): void {
  for (const p of g.renderer.info.programs ?? []) {
    if (held.has(p)) continue;
    held.add(p);
    p.usedTimes++;
  }
  g.canvas.remove();
  g.renderer.setSize(1, 1, false);
}
