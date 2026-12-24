// shape.js: how a piece is made, and the one plain thing it is made of. A look dresses the pieces by handing dress() another material.
// Every corner of every piece says what it is, so a look needs nothing else: aMat.x * 8 = hull 0, hollow 1, lamp 2, engine 3, band 4 (its side's colour);
// aMat.y = how many of its windows are lit; aExt.x = the shade that lies in its corners; iState = (lights out, burnt, foe, 1 - white flash).
// ONE UNIT IS TWENTY METRES, everywhere: a window is a fifth of a unit, a cell of the board fifty units, one kilometre.
import * as T from 'three'
import { Geo, clamp, lerp, many as copies } from '../../../../games/broadside/client/board/look/kit.js'
export const HULL = 0, HOLLOW = 1, LAMP = 2, ENGINE = 3, BAND = 4, METRE = 1 / 20, CELL = 50
const PI = Math.PI, H = PI / 2
export const COLOR = { hull: '#bfc8d4', hollow: '#1c222c', lamp: '#ffe2b0', you: '#ffc46b', them: '#5cb0ff' }
export class Shape extends Geo {
  constructor() { super(); this.is(HULL) }
  /** what comes next is this, with so many windows lit */
  is(kind, win = 0) { this.K = { c: new T.Color(1, 1, 1), r: kind / 8, m: win, g: 0, d: 0, t: 0 }; return this }
  /** turned about its own long axis: [[radius, x], ...] from stern to bow */
  spun(x, y, z, prof, seg = 18, yaw = 0) { return this.at(x, y, z, [0, yaw, -H], () => this.lathe(prof, seg)) }
  ball(x, y, z, r, seg = 18, n = 8) { return this.at(x, y, z, 0, () => this.lathe(Array.from({ length: n + 1 }, (_, i) => { const a = -H + i / n * PI; return [Math.max(0, Math.cos(a) * r), Math.sin(a) * r] }), seg)) }
  /** a pipe along points */
  pipe(pts, r0, r1 = r0, seg = 8) { pts.slice(1).forEach((p, i) => { const a = new T.Vector3(...pts[i]), d = new T.Vector3(...p).sub(a), l = d.length(), n = pts.length - 1, old = this.M; this.M = old.clone().multiply(new T.Matrix4().compose(a, new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()), new T.Vector3(1, 1, 1))); this.lathe([[lerp(r0, r1, i / n), -0.01], [lerp(r0, r1, (i + 1) / n), l + 0.01]], seg); this.M = old }); return this }
  /** an engine that looks aft: a dark bell with light in it */
  bell(x, y, z, r, l = r * 1.2) { this.is(HULL).spun(x, y, z, [[r, -l], [r * 0.72, 0], [0, 0]], 14); this.is(ENGINE).spun(x, y, z, [[0, -l * 0.86], [r * 0.86, -l * 0.9]], 14); return this.is(HULL) }
}
const uni = { uHollow: { value: new T.Color(COLOR.hollow) }, uLamp: { value: new T.Color(COLOR.lamp) }, uYou: { value: new T.Color(COLOR.you) }, uThem: { value: new T.Color(COLOR.them) } }
let mat
function plain() {
  const m = new T.MeshStandardMaterial({ color: COLOR.hull, roughness: 0.6, metalness: 0.08 })
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uni)
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aMat, iState; attribute vec2 aExt; varying vec4 vMat, vState; varying vec3 vO, vON; varying float vAo;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvMat = aMat; vState = iState; vAo = aExt.x; vO = position; vON = normal;')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec4 vMat, vState; varying vec3 vO, vON; varying float vAo; uniform vec3 uHollow, uLamp, uYou, uThem; float kind; vec3 mine; vec3 lit;
      float h2(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x*p.y); }
      float soft(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0 - 2.0*f); return mix(mix(h2(i), h2(i + vec2(1.0, 0.0)), f.x), mix(h2(i + vec2(0.0, 1.0)), h2(i + vec2(1.0, 1.0)), f.x), f.y); }
      vec2 panes(vec2 t, vec2 d, float l, float win, float roof){ float k = exp2(l); t /= k; d /= k; vec2 c = floor(t), r = fract(t) - 0.5, s = smoothstep(vec2(0.0), max(d, 0.02), mix(vec2(0.30, 0.24), vec2(0.03), roof*exp2(-l)) - abs(r)); float part = 0.25 + 0.95*smoothstep(0.2, 0.75, h2(floor(t*k/vec2(9.0, 3.0)/max(1.0, k*0.5)) + 3.0)); return vec2(step(h2(c + l*17.0), win*part/(1.0 + 0.35*l))*(0.5 + 0.8*h2(c + 9.0)), 1.0/(1.0 + l))*s.x*s.y; }`)
      .replace('#include <color_fragment>', `kind = floor(vMat.x*8.0 + 0.5); mine = mix(uYou, uThem, vState.z); lit = vec3(0.0);
      vec3 an = abs(vON); vec2 q = an.y > 0.7 ? vO.xz : an.x > an.z ? vO.zy : vO.xy; float on = 1.0 - vState.x;
      if(kind < 0.5){ // plates twenty metres by ten, and rows of windows, one floor every four metres. Too far to be seen one by one they are the light they give together
        vec2 g = q/vec2(1.7, 0.55); g.x += h2(vec2(floor(g.y), 7.0)); vec2 w = max(fwidth(q/vec2(1.7, 0.55)), 1e-4), f = fract(g), e = min(f, 1.0 - f)/w; float near = smoothstep(0.55, 0.12, max(w.x, w.y)); diffuseColor.rgb *= 1.0 + near*((h2(floor(g)) - 0.5)*0.10 - 0.16*(1.0 - smoothstep(0.2, 1.1, min(e.x, e.y))));
        if(vMat.y > 0.01){ // too far to be seen one by one, windows run together into fewer points of light, never into a glow
          vec2 t = q/vec2(0.24, 0.2), d = max(fwidth(t), 1e-4); float up = step(0.7, vON.y), L = max(0.0, log2(max(d.x, d.y)*2.6)), a = floor(L); vec2 one = mix(panes(t, d, a, vMat.y, up), panes(t, d, a + 1.0, vMat.y, up), L - a); lit = uLamp*one.x*3.0*on; diffuseColor.rgb *= 1.0 - 0.5*one.y; }
      } else if(kind < 1.5) diffuseColor.rgb = uHollow; else if(kind < 2.5){ diffuseColor.rgb = uHollow; lit = uLamp*2.6*on; } else if(kind < 3.5){ diffuseColor.rgb = uHollow; lit = mix(mine, vec3(1.0), 0.45)*3.0*on; } else { diffuseColor.rgb = mine; lit = mine*0.35*on; }
      if(vState.y > 0.01){ // burnt: holes that grow from the same places, black, their lights out, their edges still glowing
        float b = soft(q*0.34 + 3.7)*0.72 + soft(q*1.3)*0.28, c = vState.y*0.40 + 0.17, hole = 1.0 - smoothstep(c - 0.05, c, b); diffuseColor.rgb = mix(diffuseColor.rgb*(1.0 - 0.25*vState.y), vec3(0.03, 0.03, 0.035), hole*0.94); lit *= 1.0 - hole; lit += vec3(1.0, 0.22, 0.03)*1.5*on*smoothstep(c - 0.13, c - 0.03, b)*(1.0 - smoothstep(c - 0.03, c + 0.01, b)); }`)
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance = lit + vec3(1.0 - vState.w);').replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse *= vAo; reflectedLight.directDiffuse *= mix(0.6, 1.0, vAo);')
  }
  m.customProgramCacheKey = () => 'pieces'; return m
}
export const material = () => mat ??= plain()
/** another look: { material, you, them, lamp, hollow }. The material must read the attributes above if it wants windows and engines. Call it before the first piece is made */
export function dress({ material: m, ...c } = {}) { if (m) mat = m; for (const [k, u] of [['you', 'uYou'], ['them', 'uThem'], ['lamp', 'uLamp'], ['hollow', 'uHollow']]) if (c[k]) { uni[u].value.set(c[k]); COLOR[k] = c[k] } }
const made = {}
/** the geometry of one shape, made once. size: how many units the shade in its corners reaches */
export const shape = (key, f, size = 4) => made[key] ??= (() => { const g = new Shape(); f(g); let low = 1e9; for (let i = 1; i < g.p.length; i += 3) low = Math.min(low, g.p[i]); g.p = g.p.map((v, i) => (i % 3 === 1 ? v - low : v) / size); const b = g.bake({ maxEdge: 0, cell: 0.05 }); b.scale(size, size, size); b.translate(0, low, 0); b.computeBoundingSphere(); return b })()
/** n copies of a shape in one draw call; mesh.state holds the four numbers of each */
export const many = (geo, n = 1, them = false) => { const m = copies(geo, n, material()); for (let i = 0; i < n; i++) m.state.setXYZW(i, 0, 0, them ? 1 : 0, 1); return m }
export { clamp, lerp }
