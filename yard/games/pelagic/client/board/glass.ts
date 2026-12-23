// A canvas drawn on in 3D, with its renderer. A hunt has two, the sea's and the animals' (sea.ts, cast.ts), and leaves them
// for the next: making one stops the page until the graphics chip is ready for it, and then once more for each of the
// programs it draws with. A program goes with the last thing drawn by it, so each keeps one such thing that no hunt lets go.
// The first two are made while the slope is at rest (ready.ts).

import * as T from "three";

export type Glass = { readonly canvas: HTMLCanvasElement; readonly renderer: T.WebGLRenderer; /** How large it was in the last hunt. */ was: { readonly w: number; readonly h: number } | null };

export function glass(how: Pick<T.WebGLRendererParameters, "alpha" | "powerPreference">): Glass {
  const canvas = document.createElement("canvas");
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, ...how });
  // Asked whether a program is without fault, the chip answers when it has finished it, and the page waits for that.
  renderer.debug.checkShaderErrors = import.meta.env.DEV;
  return { canvas, renderer, was: null };
}

/** Has the chip say what each program takes, which the page waits for: here, and not in the frame that first draws a thing by it (the first mark of a blow). */
export function learn(g: Glass): void {
  for (const p of g.renderer.info.programs ?? []) p.getUniforms();
}

/** The same, while no hunt is on: false as long as the chip is not through with them, and nothing waits. */
export function learnt(g: Glass): boolean {
  // three has it, and its types do not say so.
  if (isWhole(g) && (g.renderer.info.programs ?? []).some((p) => (p as { isReady?: () => boolean }).isReady?.() === false)) return false;
  learn(g);
  return true;
}

export const isWhole = (g: Glass): boolean => !g.renderer.getContext().isContextLost();

export function discard(g: Glass): void {
  g.canvas.remove();
  g.renderer.dispose();
  g.renderer.forceContextLoss();
}

/** Its picture so large. It keeps the room it has where that is right: to be given it takes the page a while. */
export function sized(g: Glass, w: number, h: number): void {
  if (g.canvas.width !== w || g.canvas.height !== h) g.renderer.setSize(w, h, false);
  g.was = { w, h };
}
/** Takes it off the page until the next hunt, with no room for a picture. */
export function putBy(g: Glass): void {
  g.canvas.remove();
  g.renderer.setSize(1, 1, false);
}
/** And gives it the room it had, before the hunt that is surely next. */
export const widen = (g: Glass): void => void (g.was !== null && sized(g, g.was.w, g.was.h));
