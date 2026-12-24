// The shields of the ships and hers alone, for a look whose arms are pictures: none of what an arm is drawn with is made or fetched for them.
import type { Kept } from "./ahead.ts";
import { CONTEXT } from "./arms.ts";
import { Sheet } from "./gl.ts";
import { type Shield, Shields } from "./shield.ts";

export type Covers = { draw(all: readonly Shield[], now: number, calm: boolean): void; size(w: number, h: number, dpr: number): void; dispose(): void };
export const createCovers = (canvas: HTMLCanvasElement): Covers & Kept => {
  const gl = canvas.getContext("webgl2", CONTEXT);
  if (gl === null) throw new Error("no WebGL 2 here");
  const shields = new Shields(gl), sheet = new Sheet(canvas);
  return {
    draw(all, now, calm) {
      if (!sheet.turn(all, false, calm)) return;
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      shields.draw(all, calm ? 3 : now, sheet.w, sheet.h);
    },
    size(w, h, dpr) { sheet.size(w, h, dpr); },
    async ready() { /* they are made of nothing that is fetched */ },
    rest() { shields.forget([]); sheet.rest(); },
    lost() { return gl.isContextLost(); },
    dispose() { gl.getExtension("WEBGL_lose_context")?.loseContext(); },
  };
};
