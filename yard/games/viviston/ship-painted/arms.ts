// Her arms in the fight, on a canvas of their own. The page says where each leaves her, where its palm is and what it holds; the curve, the weight, the
// follow-through, the fingers and the tremble are made here.
import type { Arms, MakeArms, Reach } from "../client/fight/arms-types.ts";
import { Pictures, grid } from "./gl.ts";
import { HANDS, Limbs } from "./limb.ts";

export { HANDS };
export const createArms: MakeArms = (canvas): Arms => {
  const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: true, powerPreference: "high-performance" });
  if (gl === null) throw new Error("no WebGL 2 here");
  const limbs = new Limbs(gl, new Pictures(gl, grid(gl, 3, 3))); let wide = 1, high = 1;
  void limbs.ready(["plain"]);
  return {
    draw(arms: readonly Reach[], now, calm) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE);
      limbs.draw(arms, now, calm, wide, high);
    },
    size(w, h, dpr) { wide = Math.max(1, w); high = Math.max(1, h); canvas.width = Math.round(wide * dpr); canvas.height = Math.round(high * dpr); },
    dispose() { gl.getExtension("WEBGL_lose_context")?.loseContext(); },
  };
};
