// The colour of Augie's tie in each act, and the turning of it: what tie.ts's filter and the 3D stage's figures share.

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
