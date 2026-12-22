// around.js: where she lies: over a ring of ice seventeen hundred metres down. Bands of it and of its haze, and no stones, for a stone beside her says how small she is. It is dim, nothing in it comes back
// as a pattern, and whatever is painted on the cells is read first. Her shadow is drawn from her outline, so it is soft and the small ships have none.
// It fills the whole screen, so a pixel of it must cost next to nothing: its haze is painted once, its lanes are one row of numbers, and her shadow is painted again only when she has turned, and the light of her guns lies on it as a small soft picture.
import * as T from 'three'
import { U, HEAD, OUT } from './skin.js'
export const ICE = -85
const WIDE = 6000, NEAR = 900, STEP = 1.5, ROW = 4096, ROUND = 1040, GLOW = 1800 // the haze's square, the lanes' first ring and the width of one number, the squares of her shadow and of her light
const flat = { vertexShader: 'varying vec2 v; void main(){ v = position.xy*0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }', depthTest: false, depthWrite: false }
/** how thick the ice is on each ring, as far as only the ring says it */
function lanes() {
  const fr = (x) => x - Math.floor(x), h = (i, w) => fr(Math.sin(i * 12.9 + w) * 437.5), lane = (r, w) => { const i = Math.floor(r / w), e = 1 - Math.min(0.5, 3 / w), t = Math.min(1, Math.max(0, (fr(r / w) - e) / (1 - e))), k = t * t * (3 - 2 * t); return h(i, w) * (1 - k) + h(i + 1, w) * k - 0.5 }
  const d = new Uint16Array(ROW); for (let i = 0; i < ROW; i++) { const r = NEAR + (i + 0.5) * STEP; d[i] = T.DataUtils.toHalfFloat(0.52 + 0.17 * Math.sin(r * 0.0105 + 0.9) + 0.12 * Math.sin(r * 0.0270 + 2) + 0.05 * Math.sin(r * 0.0790) + lane(r, 47) * 0.16 + lane(r + 9, 17) * 0.12 + lane(r, 7.3) * 0.10) }
  const t = new T.DataTexture(d, ROW, 1, T.RedFormat, T.HalfFloatType); t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; return t
}
export function ice({ small = false } = {}) {
  const px = small ? 1024 : 2048, haze = new T.WebGLRenderTarget(px, px, { depthBuffer: false, wrapS: T.MirroredRepeatWrapping, wrapT: T.MirroredRepeatWrapping }), shade = new T.WebGLRenderTarget(256, 256, { depthBuffer: false }), glow = new T.WebGLRenderTarget(128, 128, { depthBuffer: false, type: T.HalfFloatType }), away = new T.Vector2(9, 9), now = new T.Vector2()
  const hazes = new T.ShaderMaterial({ ...flat, uniforms: U, fragmentShader: `${HEAD} varying vec2 v; void main(){ vec2 p = (v - 0.5)*${WIDE}.0; vec4 w1 = texture2D(uNoise, p*0.00085 + 0.13); vec2 o = p - vec2(900.0, 4200.0); float r = length(o) + (w1.r - 0.5)*7.0, t = atan(o.x, -o.y);
      float s1 = texture2D(uNoise, vec2(t*0.9, r*0.0060)).r, s2 = texture2D(uNoise, vec2(t*2.3 + 0.3, r*0.027)).g; gl_FragColor = vec4(w1.r, 0.5 + ((s1 - 0.5)*0.22 + (s2 - 0.5)*0.08)/0.3, smoothstep(0.35, 0.8, w1.g), 1.0); }` })
  // her shadow as she lies along x, swept from her foot to her deck, and that of the bridge
  const shades = new T.ShaderMaterial({ ...flat, uniforms: { w: { value: away } }, fragmentShader: `varying vec2 v; uniform vec2 w;
    /** how far outside the outline of her foot a place is, in units */
    float hull(vec2 p){ p.y = abs(p.y); float d = p.y - 71.0; if(p.x > 65.0) d = (pow(pow(p.y/71.0, 2.3) + pow((p.x - 65.0)/107.5, 2.3), 1.0/2.3) - 1.0)*71.0; return max(d, -172.0 - p.x + 8.0*pow(p.y/71.0, 3.0)); }
    float seg(vec2 p, vec2 a, vec2 b){ vec2 q = p - a, d = b - a; return length(q - d*clamp(dot(q, d)/dot(d, d), 0.0, 1.0)); }
    void main(){ vec2 e = (v - 0.5)*${ROUND}.0; float d = 1e3; for(int i = 0; i < 12; i++) d = min(d, hull(e - w*(100.0 + 8.2*float(i)))); d = min(d, seg(e, vec2(-45.0, 1.5) + w*180.0, vec2(-45.0, 1.5) + w*318.0) - 11.0); gl_FragColor = vec4(smoothstep(-9.0, 12.0, d), exp(-max(hull(e), 0.0)/26.0), 0.0, 1.0); }` /* green: how near her foot it is, for the light of her lamps */ })
  const glows = new T.ShaderMaterial({ ...flat, uniforms: U, fragmentShader: `${HEAD} varying vec2 v; void main(){ vec2 e = (v - 0.5)*2.0; gl_FragColor = vec4(flashes(vec3(uHer.x + e.x*${GLOW / 2}.0, ${ICE}.0, uHer.y + e.y*${GLOW / 2}.0), vec3(0.0, 1.0, 0.0))*smoothstep(1.0, 0.7, max(abs(e.x), abs(e.y))), 1.0); }` })
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2)), set = new T.Scene().add(quad), eye = new T.Camera(); quad.frustumCulled = false; let done = false
  const paint = (R, to, m) => { const was = R.getRenderTarget(), tone = R.toneMapping, auto = R.shadowMap.autoUpdate; R.toneMapping = T.NoToneMapping; R.shadowMap.autoUpdate = false; quad.material = m; R.setRenderTarget(to); R.render(set, eye); R.setRenderTarget(was); R.toneMapping = tone; R.shadowMap.autoUpdate = auto }
  const m = new T.ShaderMaterial({ depthWrite: false, uniforms: { ...U, uHaze: { value: haze.texture }, uShade: { value: shade.texture }, uGlow: { value: glow.texture }, uLanes: { value: lanes() } },
    vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }',
    fragmentShader: `${HEAD} uniform sampler2D uTrack, uHaze, uShade, uGlow, uLanes; varying vec3 vW;
    void main(){ vec2 p = vW.xz, q = p - uHer.xy, e = vec2(uHer.z*q.x + uHer.w*q.y, uHer.z*q.y - uHer.w*q.x)/${ROUND}.0 + 0.5; vec4 a = texture2D(uHaze, p/${WIDE}.0 + 0.5), tr = vec4(0.0); if(uTracks > 0.0) tr = texture2D(uTrack, p/uTrackS + 0.5);
      float r = length(p - vec2(900.0, 4200.0)) + (a.r - 0.5)*7.0, sh = mix(1.0, 0.50 + 0.50*texture2D(uShade, e).r, uCast)*(0.45 + 0.55*shade(vW)), thick = clamp(texture2D(uLanes, vec2((r - ${NEAR}.0)/${(STEP * ROW).toFixed(1)}, 0.5)).r + (a.g - 0.5)*0.3, 0.0, 1.0)*(1.0 - 0.85*tr.r);
      vec3 deep = vec3(0.0085, 0.0085, 0.027), lit = mix(vec3(0.034, 0.036, 0.080), vec3(0.074, 0.056, 0.088), smoothstep(0.55, 1.0, thick)); vec3 col = mix(deep, lit, smoothstep(0.0, 1.0, thick))*(0.15 + 0.70*sh) + vec3(0.007, 0.011, 0.024)*a.b*(0.3 + 0.7*sh);
      if(uLit > 0) col += (0.35 + 0.65*thick)*vec3(0.11, 0.13, 0.18)*texture2D(uGlow, q/${GLOW}.0 + 0.5).rgb*1.6; if(tr.g > 0.004) col += tr.g*(1.0 - 0.9*tr.r)*vec3(0.050, 0.060, 0.092)*(0.25 + 1.5*smoothstep(0.35, 0.70, texture2D(uNoise, p*0.021).r*0.55 + texture2D(uNoise, p*0.083).g*0.45))*(0.30 + 0.70*sh); // where she has gone: a dark lane, and pale broken ice along it
      col += vec3(0.046, 0.032, 0.033)*texture2D(uShade, e).g*uAlive*(0.35 + 0.65*thick); col += (hh(gl_FragCoord.xy) - 0.5)*0.0035; gl_FragColor = vec4(max(col, 0.0), 1.0); ${OUT} }` })
  const o = new T.Mesh(new T.PlaneGeometry(7000, 7000).rotateX(-Math.PI / 2), m); o.name = 'ice'; o.frustumCulled = false; o.renderOrder = 5 // after all that is solid, so that nothing is painted under her
  o.onBeforeRender = (R) => { if (!done) { done = true; paint(R, haze, hazes) } const s = U.uSun.value, h = U.uHer.value, l = -1 / Math.hypot(s.x, s.z); now.set((h.z * s.x + h.w * s.z) * l, (h.z * s.z - h.w * s.x) * l); if (now.distanceToSquared(away) > 1e-6) { away.copy(now); paint(R, shade, shades) } if (U.uLit.value) paint(R, glow, glows) }
  return o
}
