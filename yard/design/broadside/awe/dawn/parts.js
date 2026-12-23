// parts.js: what there are thousands of, on her deck and in the town: a terrace of houses, a box (cars, sheds, trams, boats), a tree, and points (lamps, people, washing, gulls)
import * as T from 'three'
import { Form, K, many } from './form.js'
import { surface, mesh, U, HEAD, L } from './shade.js'

const spin = 'float ca = cos(A), sa = sin(A); p = vec3(p.x*ca - p.z*sa, p.y, p.x*sa + p.z*ca); nn = vec3(nn.x*ca - nn.z*sa, nn.y, nn.x*sa + nn.z*ca);'
let rowG, boxG, treeG
/** a terrace: iA x, z, length, depth; iB turn, eaves, roof, floor it stands on; iC paint, seed */
function rowGeo() {
  if (rowG) return rowG; const f = new Form(), w = { c: '#ffffff', k: K.wall, z: 1, w: 0.42 }, r = { c: '#c98a86', k: K.tiles }
  for (const s of [-1, 1]) { f.quad([-0.5, 0, s * 0.5], [0.5, 0, s * 0.5], [0.5, 1, s * 0.5], [-0.5, 1, s * 0.5], { ...w, out: [0, 0, s] }); f.quad([-0.5, 1, s * 0.5], [0.5, 1, s * 0.5], [0.5, 2, 0], [-0.5, 2, 0], { ...r, out: [0, 1, s] }); const e = { ...w, z: 0, out: [s, 0, 0] }; f.quad([s * 0.5, 0, -0.5], [s * 0.5, 0, 0.5], [s * 0.5, 1, 0.5], [s * 0.5, 1, -0.5], e); f.s = [K.wall, 1, 0, 0]; const N = [s, 0, 0], a = [s * 0.5, 1, -0.5 * s], b = [s * 0.5, 1, 0.5 * s], c = [s * 0.5, 2, 0]; f.tri(b, a, c, N, N, N, [0, 0], [0, 0], [0, 0], { r: 1, g: 1, b: 1 }) }
  return rowG = f.bake()
}
const ROW = `attribute vec4 iA, iB, iC;`, rowOwn = (w) => `float Y = p.y < 1.5 ? p.y*iB.y : iB.y + iB.z; bool side = abs(nn.x) > 0.5; uv2 = vec2((side ? p.z*iA.w : p.x*iA.z) + 700.0, Y); if(s.x > 1.5 && s.x < 2.5){ nn = normalize(vec3(0.0, iA.w*0.5, sign(nn.z)*iB.z)); uv2.y = abs(p.z)*iA.w; float h = hh(iC.ww*31.0); c = h < 0.45 ? vec3(0.56, 0.24, 0.22) : h < 0.7 ? vec3(0.30, 0.28, 0.42) : vec3(0.66, 0.36, 0.25); } else c = iC.rgb; s.y = iC.w; p = vec3(p.x*iA.z, Y, p.z*iA.w); float A = iB.x; ${spin} p.y += iB.w; ${w ? 'g0 = iA.xy;' : 'p.xz += iA.xy;'}`
export const rows = (list, wrapped) => mesh(many(rowGeo(), { iA: [4, list.flatMap((r) => [r.x, r.z, r.l, r.d ?? 10])], iB: [4, list.flatMap((r) => [r.a ?? 0, r.h ?? 10, r.r ?? 4, r.y ?? 0])], iC: [4, list.flatMap((r) => [...(r.c ?? [0.98, 0.94, 0.9]), r.s])] }), surface(wrapped ? 'rowsW' : 'rows', ROW, rowOwn(wrapped), { wrapped }))
/** boxes: iA x, y, z, turn; iB length, height, width, kind of surface; iC paint, light or seed; iD speed ahead */
function boxGeo() { if (boxG) return boxG; const f = new Form(); f.box(0, 0, 0, 1, 1, 1, { c: '#ffffff', k: 0 }); return boxG = f.bake() }
const boxOwn = (w) => `uv2 = vec2((abs(nn.x) > 0.5 ? p.z*iB.z : p.x*iB.x) + 300.0, p.y*iB.y + 0.6); if(nn.y > 0.5) uv2 = vec2(p.x*iB.x, p.z*iB.z); s = vec4(nn.y > 0.5 && iB.w > 0.5 && iB.w < 1.5 ? 0.0 : iB.w, iC.w, 0.0, iB.w > 4.5 ? iC.w : 0.5); c = iC.rgb; p *= iB.xyz; float A = iA.w; ${spin} p.y += iA.y; vec2 go = vec2(ca, sa)*iD*uTime; ${w ? 'g0 = iA.xz + go;' : 'p.xz += iA.xz + go;'}`
export const boxes = (list, wrapped, o) => mesh(many(boxGeo(), { iA: [4, list.flatMap((b) => [b.x, b.y ?? 0, b.z, b.a ?? 0])], iB: [4, list.flatMap((b) => [b.l, b.h, b.w, b.k ?? 0])], iC: [4, list.flatMap((b) => [...b.c, b.s ?? 0.5])], iD: [1, list.map((b) => b.v ?? 0)] }), surface(wrapped ? 'boxW' : 'box', 'attribute vec4 iA, iB, iC; attribute float iD;', boxOwn(wrapped), { wrapped }), o)
function treeGeo() { if (treeG) return treeG; const f = new Form(), n = 5, o = { c: '#ffffff', k: K.leaf }; f.turn([0, 0, 0], [[0.05, 0.12], [0.5, 0.45], [0, 1]], n, o); return treeG = f.bake() }
export const trees = (list, wrapped) => mesh(many(treeGeo(), { iA: [4, list.flatMap((t) => [t.x, t.y ?? 0, t.z, t.h])], iC: [4, list.flatMap((t) => [...t.c, t.w ?? 0.8])] }), surface(wrapped ? 'treeW' : 'tree', 'attribute vec4 iA, iC;', `p *= vec3(iA.w*iC.w, iA.w, iA.w*iC.w); c = iC.rgb; p.y += iA.y; ${wrapped ? 'g0 = iA.xz;' : 'p.xz += iA.xz;'}`, { wrapped }))
/** any body many times: iA x, y, z, turn; iC paint for whatever is white in it (z of its surface = 9), lit */
export const copies = (name, geo, list, wrapped) => mesh(many(geo, { iA: [4, list.flatMap((b) => [b.x, b.y ?? 0, b.z, b.a ?? 0])], iC: [4, list.flatMap((b) => [...b.c, b.s ?? 0.5])] }), surface(wrapped ? 'copyW' : 'copy', 'attribute vec4 iA, iC;', `if(s.z > 8.5){ c *= iC.rgb; s.z = 0.0; } s.y += iC.w*7.0; float A = iA.w; ${spin} p.y += iA.y; ${wrapped ? 'g0 = iA.xz;' : 'p.xz += iA.xz;'}`, { wrapped }))

// ---------------------------------------------------------------- points, never smaller than a grain of light
const PT = {}
/** list: { x, y, z, r size in metres, c paint, k: 0 lit by the day | 1 a lamp, s seed, w: how far it wanders }. Lamps of a ship run in a wave: U.uWave is where along her it is */
export function points(list, wrapped, { min = 1.3 } = {}) {
  const key = `${!!wrapped}${min}`, m = PT[key] ??= new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, uniforms: { ...U, uPx: { value: 1 } },
    vertexShader: `${HEAD} vec2 wrap(vec2 p){ return uFocus + mod(p - uFocus + ${(L / 2).toFixed(1)}, ${L.toFixed(1)}) - ${(L / 2).toFixed(1)}; } attribute vec3 aC; attribute vec4 aK; uniform float uPx; varying vec3 vC, vW; varying vec2 vK;
      void main(){ vec3 p = position; vec2 t = uTime*vec2(0.031, 0.023)*(0.5 + aK.z) + aK.z*40.0; p.xz += (texture2D(uNoise, t).rg - 0.5)*aK.w*4.0; vec2 g = vec2(0.0); ${wrapped ? 'p.xz = wrap(p.xz); p.xz += bend(p.xz); g = goneAt(p.xz); vec4 w = vec4(p, 1.0);' : 'vec4 w = modelMatrix*vec4(p, 1.0);'} vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; float s = aK.x*uPx/gl_Position.w, q = max(s, ${min.toFixed(2)}); gl_PointSize = aK.y > 0.5 ? q*2.6 : q; float up = min(1.0, s/${min.toFixed(2)}); vC = aC; vK = vec2(aK.y, (0.35 + 0.65*up)*(1.0 - max(g.x, aK.y*g.y)));
        ${wrapped ? '' : 'if(aK.y > 0.5) vK.y *= 1.0 + 5.0*exp(-pow((position.x - uWave)/55.0, 2.0));'} }`,
    fragmentShader: `${HEAD} varying vec3 vC, vW; varying vec2 vK; void main(){ if(vK.y < 0.02) discard; if(vK.x > 0.5){ float r = length(gl_PointCoord - 0.5)*2.0; float a = exp(-r*r*7.0) - 0.001; if(a < 0.01) discard; vec3 c = vC*a*vK.y*2.6; float d = distance(vW, cameraPosition); c *= exp(-max(0.0, d - 900.0)/5200.0); gl_FragColor = vec4(c, a*0.35*min(1.0, vK.y)); } else gl_FragColor = vec4(air(vC*(uSky + uSunC*0.20), vW)*vK.y, vK.y); }` })
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(list.flatMap((p) => [p.x, p.y, p.z]), 3)); g.setAttribute('aC', new T.Float32BufferAttribute(list.flatMap((p) => p.c), 3)); g.setAttribute('aK', new T.Float32BufferAttribute(list.flatMap((p) => [p.r, p.k ?? 0, p.s ?? 0.5, p.w ?? 0]), 4)); const o = new T.Points(g, m); o.frustumCulled = false; o.renderOrder = 5; return o
}
export const focal = (px) => { for (const k in PT) PT[k].uniforms.uPx.value = px }
