// Her arms in the fight, on a canvas of their own. The page says where each leaves her, where its palm is and what it holds; the curve, the weight, the
// follow-through, the fingers and the tremble are made here.
import type { Arms, Reach } from "../client/fight/arms-types.ts";
import type { Kept } from "./ahead.ts";
import { Pictures, Sheet, grid } from "./gl.ts";
import { HANDS, Limbs } from "./limb.ts";
import { Shields } from "./shield.ts";

export { HANDS };
export const createArms = (canvas: HTMLCanvasElement): Arms & Kept => {
  const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: true, powerPreference: "high-performance" });
  if (gl === null) throw new Error("no WebGL 2 here");
  const limbs = new Limbs(gl, new Pictures(gl, grid(gl, 3, 3))), shields = new Shields(gl), sheet = new Sheet(canvas);
  void limbs.ready(["plain"]);
  return {
    draw(arms: readonly Reach[], now, calm, round = []) {
      if (!sheet.turn([...arms, ...round], false, calm)) return;
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE);
      limbs.draw(arms, now, calm, sheet.w, sheet.h, round, shields);
      // A hand in a shield is seen through it.
      shields.draw(round, calm ? 3 : now, sheet.w, sheet.h);
    },
    size(w, h, dpr) { sheet.size(w, h, dpr); },
    ready(looks) { return limbs.ready(looks); },
    rest() { limbs.forget(); shields.forget([]); sheet.rest(); },
    lost() { return gl.isContextLost(); },
    dispose() { gl.getExtension("WEBGL_lose_context")?.loseContext(); },
  };
};
