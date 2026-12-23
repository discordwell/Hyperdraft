// Her arms in the fight, on a canvas of their own. The page says where each leaves her, where its palm is and what it holds; the curve, the weight, the
// follow-through, the fingers and the tremble are made here.
import type { Arms, Reach } from "../client/fight/arms-types.ts";
import type { Kept } from "./ahead.ts";
import { Pictures, Sheet, grid } from "./gl.ts";
import { Ground } from "./ground.ts";
import { HANDS, LIMB_WORDS, Limbs } from "./limb.ts";
import { SHIELD_WORDS, Shields } from "./shield.ts";

export { HANDS };
/** What their canvas is asked for with. */
export const CONTEXT: WebGLContextAttributes = { alpha: true, premultipliedAlpha: true, antialias: true, powerPreference: "high-performance" };
/** And what they are drawn with. */
export const WORDS = [...LIMB_WORDS, ...SHIELD_WORDS];
export const createArms = (canvas: HTMLCanvasElement): Arms & Kept & { over(her: () => HTMLCanvasElement | null): void } => {
  const gl = canvas.getContext("webgl2", CONTEXT);
  if (gl === null) throw new Error("no WebGL 2 here");
  const ground = new Ground(gl, canvas), limbs = new Limbs(gl, new Pictures(gl, grid(gl, 3, 3)), ground), shields = new Shields(gl), sheet = new Sheet(canvas);
  void limbs.ready(["plain"]); let seen = 0;
  return {
    draw(arms: readonly Reach[], now, calm, round = []) {
      ground.look(arms, now); if (seen !== ground.seen) { seen = ground.seen; sheet.again(); }
      if (!sheet.turn([...arms, ...round], false, calm)) return;
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE);
      limbs.draw(arms, now, calm, sheet.w, sheet.h, round, shields);
    },
    over(her) { ground.her = her; },
    size(w, h, dpr) { sheet.size(w, h, dpr); },
    along(id, far) { return limbs.along(id, far); },
    ready(looks) { return limbs.ready(looks); },
    rest() { ground.forget(); limbs.forget(); shields.forget([]); sheet.rest(); },
    lost() { return gl.isContextLost(); },
    dispose() { gl.getExtension("WEBGL_lose_context")?.loseContext(); },
  };
};
