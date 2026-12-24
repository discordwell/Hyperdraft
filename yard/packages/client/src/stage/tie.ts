// Augie's tie in his act's colour (run-whole R12; notes/acts-client-asks.md item 14): red in Act 1, bottle green in
// Act 2, lamp gold in Act 3. The tie is the one saturated red on his figure, so a filter turns that red's hue and leaves
// the coat, the face and the hands alone (the masks the ask names were never cut; this needs none).

import { Filter, GlProgram, defaultFilterVert } from "pixi.js";

import { TIE_GLSL, TIE_HUE } from "./tie-hue.ts";

const fragment = `
in vec2 vTextureCoord;
out vec4 finalColor;
uniform sampler2D uTexture;
uniform float uHue;
${TIE_GLSL}
void main(void) {
  vec4 t = texture(uTexture, vTextureCoord);
  if (t.a <= 0.0) { finalColor = t; return; }
  finalColor = vec4(tieTurned(t.rgb / t.a, uHue) * t.a, t.a);
}`;

const filters = new Map<number, Filter>();

/** The filter that turns the tie to `act`'s colour, or null in Act 1. */
export function tieFilter(act: number): Filter | null {
  const hue = TIE_HUE[act];
  if (hue === undefined) return null;
  let f = filters.get(act);
  if (f === undefined) {
    f = new Filter({ glProgram: GlProgram.from({ vertex: defaultFilterVert, fragment, name: "yard-tie" }), resources: { tieUniforms: { uHue: { value: hue, type: "f32" } } } });
    filters.set(act, f);
  }
  return f;
}
