// Augie's tie in his act's colour (run-whole R12; notes/acts-client-asks.md item 14): red in Act 1, bottle green in
// Act 2, lamp gold in Act 3. The tie is the one saturated red on his figure, so a filter turns that red's hue and leaves
// the coat, the face and the hands alone (the masks the ask names were never cut; this needs none).

import { Filter, GlProgram, defaultFilterVert } from "pixi.js";

/** The tie's hue by act, 0 to 1 round the wheel: Act 1 keeps the painted red. */
export const TIE_HUE: Readonly<Record<number, number>> = { 2: 0.38, 3: 0.13 };

/** The tie's red turned to `hue` in a painting's colour `c` (display values), for this filter and the 3D stage's paintings. */
export const TIE_GLSL = `
vec3 rgb2hsv(vec3 c) {
  vec4 K = vec4(0.0, -1.0 / 3.0, 2.0 / 3.0, -1.0);
  vec4 p = mix(vec4(c.bg, K.wz), vec4(c.gb, K.xy), step(c.b, c.g));
  vec4 q = mix(vec4(p.xyw, c.r), vec4(c.r, p.yzx), step(p.x, c.r));
  float d = q.x - min(q.w, q.y);
  return vec3(abs(q.z + (q.w - q.y) / (6.0 * d + 1e-10)), d / (q.x + 1e-10), q.x);
}
vec3 hsv2rgb(vec3 c) {
  vec4 K = vec4(1.0, 2.0 / 3.0, 1.0 / 3.0, 3.0);
  vec3 p = abs(fract(c.xxx + K.xyz) * 6.0 - K.www);
  return c.z * mix(K.xxx, clamp(p - K.xxx, 0.0, 1.0), c.y);
}
vec3 tieTurned(vec3 c, float hue) {
  vec3 h = rgb2hsv(c);
  float red = min(h.x, 1.0 - h.x);
  // The tie's red only, measured on style B's finals: hue within 0.022 of red at saturation 0.68 and up; the oxblood
  // shoes (0.52 to 0.67), a ruddy cheek (0.51 to 0.58) and the orange coat (hue 0.04 and up) stay as painted.
  float k = (1.0 - smoothstep(0.022, 0.034, red)) * smoothstep(0.64, 0.7, h.y) * smoothstep(0.15, 0.3, h.z);
  return mix(c, hsv2rgb(vec3(hue, h.y * 0.85, h.z * 0.9)), k);
}
`;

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
