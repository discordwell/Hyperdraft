// The one canvas the fights are painted on, for as long as the page is open. Its shaders are made and her own pictures are
// on it before the first fight, a picture at a time while the title and the map are up, so a fight begins with its first
// frame. A stage takes it as it stands and gives it back.

import type { Painter } from "./paint.ts";
import { painter } from "./paint.ts";

export type Warm = { readonly canvas: HTMLCanvasElement; readonly paint: Painter; /** Asked for whenever something came that is to be drawn: the stage that has it, or nobody. */ again: () => void };

let one: Warm | null = null;
/** The canvas and its painter; made the first time. Throws where there is no WebGL2. */
export function warm(): Warm {
  if (one !== null) return one;
  const canvas = document.createElement("canvas"), made: Warm = { canvas, paint: painter(canvas, () => made.again()), again: () => undefined };
  canvas.dataset["stage"] = "webgl";
  Object.assign(canvas.style, { display: "block", width: "100%", height: "100%" });
  return (one = made);
}
/** It draws no more, or the browser took its graphics away for good: the next stage makes another. */
export function cold(): void {
  one?.paint.destroy();
  one?.canvas.remove();
  one = null;
}
