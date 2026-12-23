// around.js: the ring of ice she lies in (ring.js), in this ship's light, seventeen hundred metres down. There are no stones on it, for a stone beside her says how small she is. Whatever is painted on the cells is read first. Her shadow is drawn from her outline, so it is soft and the small ships have none.
// It fills the whole screen, so a pixel of it must cost next to nothing: its plates are painted once, her shadow is painted again only when she has turned, and the light of her guns lies on it as a small soft picture.
import * as T from 'three'
import { ready, RING, RINGED } from './ring.js'
import { U, HEAD, OUT } from './skin.js'
export const ICE = -85
const ROUND = 1040, GLOW = 1800 // the squares of her shadow and of her light
const flat = { vertexShader: 'varying vec2 v; void main(){ v = position.xy*0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }', depthTest: false, depthWrite: false }
export function ice({ small = false } = {}) {
  const shade = new T.WebGLRenderTarget(256, 256, { depthBuffer: false }), glow = new T.WebGLRenderTarget(128, 128, { depthBuffer: false, type: T.HalfFloatType }), away = new T.Vector2(9, 9), now = new T.Vector2()
  // her shadow as she lies along x, swept from her foot to her deck, and that of the bridge
  const shades = new T.ShaderMaterial({ ...flat, uniforms: { w: { value: away } }, fragmentShader: `varying vec2 v; uniform vec2 w;
    /** how far outside the outline of her foot a place is, in units */
    float hull(vec2 p){ p.y = abs(p.y); float d = p.y - 71.0; if(p.x > 65.0) d = (pow(pow(p.y/71.0, 2.3) + pow((p.x - 65.0)/107.5, 2.3), 1.0/2.3) - 1.0)*71.0; return max(d, -172.0 - p.x + 8.0*pow(p.y/71.0, 3.0)); }
    float seg(vec2 p, vec2 a, vec2 b){ vec2 q = p - a, d = b - a; return length(q - d*clamp(dot(q, d)/dot(d, d), 0.0, 1.0)); }
    void main(){ vec2 e = (v - 0.5)*${ROUND}.0; float d = 1e3; for(int i = 0; i < 12; i++) d = min(d, hull(e - w*(100.0 + 8.2*float(i)))); d = min(d, seg(e, vec2(-45.0, 1.5) + w*180.0, vec2(-45.0, 1.5) + w*318.0) - 11.0); gl_FragColor = vec4(smoothstep(-9.0, 12.0, d), exp(-max(hull(e), 0.0)/26.0), 0.0, 1.0); }` /* green: how near her foot it is, for the light of her lamps */ })
  const glows = new T.ShaderMaterial({ ...flat, uniforms: U, fragmentShader: `${HEAD} varying vec2 v; void main(){ vec2 e = (v - 0.5)*2.0; gl_FragColor = vec4(flashes(vec3(uHer.x + e.x*${GLOW / 2}.0, ${ICE}.0, uHer.y + e.y*${GLOW / 2}.0), vec3(0.0, 1.0, 0.0))*smoothstep(1.0, 0.7, max(abs(e.x), abs(e.y))), 1.0); }` })
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2)), set = new T.Scene().add(quad), eye = new T.Camera(); quad.frustumCulled = false
  const paint = (R, to, m) => { const was = R.getRenderTarget(), tone = R.toneMapping, auto = R.shadowMap.autoUpdate; R.toneMapping = T.NoToneMapping; R.shadowMap.autoUpdate = false; quad.material = m; R.setRenderTarget(to); R.render(set, eye); R.setRenderTarget(was); R.toneMapping = tone; R.shadowMap.autoUpdate = auto }
  const m = new T.ShaderMaterial({ depthWrite: false, uniforms: { ...U, ...RING, uShade: { value: shade.texture }, uGlow: { value: glow.texture } },
    vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }',
    fragmentShader: `${HEAD} ${RINGED} uniform sampler2D uTrack, uShade, uGlow; varying vec3 vW;
    void main(){ vec2 p = vW.xz, q = p - uHer.xy, e = vec2(uHer.z*q.x + uHer.w*q.y, uHer.z*q.y - uHer.w*q.x)/${ROUND}.0 + 0.5; vec4 tr = vec4(0.0); if(uTracks > 0.0) tr = texture2D(uTrack, p/uTrackS + 0.5);
      vec2 s = texture2D(uShade, e).rg; float near = -26.0*log(max(s.g, 0.01)); vec4 ice = ringed(vW, 6.0 - near, smoothstep(mix(uPress.y, uPress.x, smoothstep(0.44, 0.56, e.y)), -4.0, near)); float sh = mix(1.0, 0.34 + 0.66*s.r, uCast)*(0.50 + 0.50*shade(vW)), open = max(ice.a, 0.90*tr.r); // tr: where a shot of hers has gone, a dark line and pale broken ice along it
      vec3 col = ice.rgb*(vec3(0.42, 0.355, 0.32)*sh + vec3(0.10, 0.14, 0.24));
      if(tr.g > 0.004) col += tr.g*(1.0 - 0.9*tr.r)*vec3(0.050, 0.060, 0.080)*(0.25 + 1.5*smoothstep(0.35, 0.70, texture2D(uNoise, p*0.021).r*0.55 + texture2D(uNoise, p*0.083).g*0.45))*(0.30 + 0.70*sh);
      col += vec3(0.046, 0.036, 0.034)*s.g*uAlive*ice.g*5.0; col = mix(col, vec3(0.0014, 0.0020, 0.0050), open*0.97);
      if(uLit > 0) col += (0.35 + 2.6*ice.g*(1.0 - open))*vec3(0.11, 0.13, 0.18)*texture2D(uGlow, q/${GLOW}.0 + 0.5).rgb*1.6;
      col += (hh(gl_FragCoord.xy) - 0.5)*0.0035; gl_FragColor = vec4(max(col, 0.0), 1.0); ${OUT} }` })
  const o = new T.Mesh(new T.PlaneGeometry(7000, 7000).rotateX(-Math.PI / 2), m); o.name = 'ice'; o.frustumCulled = false; o.renderOrder = 5 // after all that is solid, so that nothing is painted under her
  o.onBeforeRender = (R) => { ready(R, small); const s = U.uSun.value, h = U.uHer.value, l = -1 / Math.hypot(s.x, s.z); now.set((h.z * s.x + h.w * s.z) * l, (h.z * s.z - h.w * s.x) * l); if (now.distanceToSquared(away) > 1e-6) { away.copy(now); paint(R, shade, shades) } if (U.uLit.value) paint(R, glow, glows) }
  return o
}
