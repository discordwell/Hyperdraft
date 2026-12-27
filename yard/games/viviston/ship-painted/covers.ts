// The shields of the ships and hers alone, for a look whose arms are pictures: none of what an arm is drawn with is made or fetched for them.
import type { Kept } from "./ahead.ts";
import { CONTEXT } from "./arms.ts";
import { Sheet, wipe } from "./gl.ts";
import { isSeen, type Shield, Shields } from "./shield.ts";

export type Covers = { draw(all: readonly Shield[], now: number, calm: boolean): void; size(w: number, h: number, dpr: number): void; dispose(): void };
export const createCovers = (canvas: HTMLCanvasElement): Covers & Kept => {
  const gl = canvas.getContext("webgl2", CONTEXT);
  if (gl === null) throw new Error("no WebGL 2 here");
  const shields = new Shields(gl), sheet = new Sheet(canvas); let shows = true;
  return {
    draw(all, now, calm) {
      if (!sheet.turn(all, false, calm)) return; /* an empty canvas wiped for every picture is fetched back from the graphics card for every picture (2026-12-27) */ const some = all.some(isSeen); if (!some && !shows) return; shows = some;
      wipe(gl, canvas); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      shields.draw(all, calm ? 3 : now, sheet.w, sheet.h);
    },
    size(w, h, dpr) { sheet.size(w, h, dpr); },
    async ready() { /* they are made of nothing that is fetched */ },
    rest() { shields.forget([]); wipe(gl, canvas); sheet.rest(); },
    lost() { return gl.isContextLost(); },
    dispose() { gl.getExtension("WEBGL_lose_context")?.loseContext(); },
  };
};
