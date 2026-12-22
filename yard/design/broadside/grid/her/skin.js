// skin.js: her light and her surfaces on the table. She is built in metres and stands in a world where one unit is twenty; a pixel of the desk is thirteen metres, so what is written
// here is what can be read from there: districts, fields, avenues, and lights that never run together into a glow.
import * as T from 'three'
import { noiseTex, col } from '../../../../games/broadside/client/board/look/kit.js'
import { Form, K, many } from '../../awe/opus/form.js'
const NF = 8, lin = (h, k = 1) => { const c = col(h); return new T.Vector3(c.r * k, c.g * k, c.b * k) }
export const U = {
  uTime: { value: 0 }, uCast: { value: 1 }, uNoise: { value: noiseTex() }, uSun: { value: new T.Vector3(0, 1, 0) }, uSunC: { value: lin('#ffae70', 3.3) }, uSky: { value: lin('#6a86d8', 0.30) }, uLow: { value: lin('#4a5a9a', 0.34) },
  uFlashP: { value: Array.from({ length: NF }, () => new T.Vector4(0, 0, 0, 1)) }, uFlashC: { value: Array.from({ length: NF }, () => new T.Vector3()) },
  uOut: { value: new Float32Array(12) }, uGun: { value: Array.from({ length: 48 }, () => new T.Vector4()) }, uHer: { value: new T.Vector4(0, 0, 1, 0) }, uClear: { value: new Float32Array(21) }, uDawn: { value: new T.Vector4(0, 1, 0, 0) }, uSluice: { value: new T.Vector3(0, -1e6, -1e5) }, uPush: { value: new T.Vector4() }, uDrive: { value: 0 }, uLag: { value: new T.Vector2() }, uWave: { value: -1e6 }, uPx: { value: 1 }, uTrack: { value: new T.DataTexture(new Uint8Array(4), 1, 1) }, uTrackS: { value: 1400 },
}
let nf = 0
export const dark = () => { nf = 0; for (const c of U.uFlashC.value) c.set(0, 0, 0) }
export const flash = (p, c, k, reach) => { if (nf >= NF) return; const i = nf++, q = col(c); U.uFlashP.value[i].set(p.x, p.y, p.z, 1 / (reach * reach)); U.uFlashC.value[i].set(q.r * k, q.g * k, q.b * k) }
/** the number of a cell of her deck: rows from the bow, 0 to 6; columns port, middle, starboard */
export const cellOf = (x, z) => Math.max(0, Math.min(6, Math.floor((3500 - x) / 1000))) * 3 + Math.max(0, Math.min(2, Math.floor((z + 1500) / 1000)))

/** her twelve districts: three along port, three along starboard, and six from the bow along her keel */
export const districtOf = (x, z) => (Math.abs(z) < 500 ? 6 + Math.max(0, Math.min(5, Math.floor((2500 - x) / 1000))) : (z > 0 ? 3 : 0) + Math.max(0, Math.min(2, Math.floor((3450 - x) / 2300))))

export const HEAD = /* glsl */`
  uniform float uTime, uCast, uWave, uOut[12], uClear[21], uTrackS; uniform sampler2D uNoise; uniform vec3 uSun, uSunC, uSky, uLow; uniform vec4 uGun[48], uHer, uDawn; uniform vec4 uFlashP[${NF}]; uniform vec3 uFlashC[${NF}];
  float hh(vec2 p){ vec3 q = fract(vec3(p.xyx)*0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y)*q.z); }
  int cellOf(vec2 o){ return int(clamp(floor((3500.0 - o.x)/1000.0), 0.0, 6.0)*3.0 + clamp(floor((o.y + 1500.0)/1000.0), 0.0, 2.0)); }
  int districtOf(vec2 o){ return abs(o.y) < 500.0 ? 6 + int(clamp(floor((2500.0 - o.x)/1000.0), 0.0, 5.0)) : (o.y > 0.0 ? 3 : 0) + int(clamp(floor((3450.0 - o.x)/2300.0), 0.0, 2.0)); }
  vec3 flashes(vec3 w, vec3 n){ vec3 s = vec3(0.0); for(int i = 0; i < ${NF}; i++){ vec3 l = uFlashP[i].xyz - w; float d2 = dot(l, l); s += uFlashC[i]/(1.0 + d2*uFlashP[i].w*6.0)*(0.15 + 0.85*max(0.0, dot(n, l*inversesqrt(d2 + 0.01)))); } return s; }`
export const OUT = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n'
export const PARS = '#include <common>\n#include <shadowmap_pars_vertex>\n', FPARS = '#include <common>\n#include <packing>\n#include <bsdfs>\n#include <lights_pars_begin>\n#include <shadowmap_pars_fragment>\n#include <shadowmask_pars_fragment>\n'
const SURF = /* glsl */`
  /** the flood is a morning for the half of her that lies in night: it goes along her with the gates */
  vec3 dawn(vec3 w, vec3 n, float x){ if(uDawn.w < 0.003) return vec3(0.0); float a = dot(w.xz - uHer.xy, uDawn.xy), k = uDawn.w*exp(-pow((x - uDawn.z)/1700.0, 2.0))*smoothstep(-45.0, 20.0, a); return vec3(1.0, 0.56, 0.27)*k*(1.25*max(0.0, dot(n, vec3(uDawn.x, -0.10, uDawn.y))) + 0.30*max(0.0, n.y)); }
  varying vec3 vW, vN, vC, vO; varying vec2 vUV; varying vec4 vS;
  float line(float x, float w){ float f = fwidth(x); return clamp((w - abs(x))/max(f, 1e-4) + 0.5, 0.0, 1.0)*min(1.0, w*2.0/max(f, 1e-4)); }
  float wood(vec2 p){ return sin(p.x*0.0071 + 1.3)*sin(p.y*0.0113 + 0.7) + 0.55*sin(p.x*0.0173 + p.y*0.0141) + 0.3*sin(p.x*0.041 - p.y*0.037); }
  // windows: near, one by one; far, fewer and further apart, each as small as a pixel
  float panes(vec2 t, vec2 d, float l, float lit){ float k = exp2(l); t /= k; d /= k; vec2 c = floor(t), r = abs(fract(t) - 0.5), s = smoothstep(vec2(0.0), max(d, 0.02), vec2(0.30, 0.26) - r); float part = 0.15 + 1.3*smoothstep(0.35, 0.8, hh(floor(t*k/vec2(16.0, 5.0)/max(1.0, k*0.5)) + 3.0)); return step(1.0 - lit*part/(1.0 + 0.30*l), hh(c + l*17.0))*(0.4 + 0.9*hh(c + 9.0))*s.x*s.y; }
  float windows(vec2 uv, float lit){ vec2 t = uv/vec2(9.0, 7.0), d = max(fwidth(t), 1e-4); float L = max(0.0, log2(max(d.x, d.y)*2.4)), a = floor(L); return mix(panes(t, d, a, lit), panes(t, d, a + 1.0, lit), L - a); }
  void main(){
    vec3 n = normalize(vN), alb = vC, emi = vec3(0.0), V = normalize(cameraPosition - vW); float k = vS.x, seed = vS.y, spec = 0.0, sh = getShadowMask(); int ci = cellOf(vO.xz); float gone = uOut[districtOf(vO.xz)], clear = uClear[ci], live = 1.0 - gone; vec3 lamp = mix(vec3(1.0, 0.56, 0.24), vec3(1.0, 0.80, 0.50), hh(floor(vUV/60.0)));
    if(k > 7.5 && k < 8.5){ float a = texture2D(uNoise, vec2(vUV.x*0.0016, vUV.y*0.0003 + seed)).b, b = texture2D(uNoise, vec2(vUV.x*0.007, vUV.y*0.0009)).g; alb *= 0.62 + 0.72*(a*0.6 + b*0.4); float moss = smoothstep(0.56, 0.74, a*0.55 + texture2D(uNoise, vUV*0.0011 + seed*0.3).r*0.40 + max(0.0, n.y)*0.12 + vS.z*0.10); alb = mix(alb, vec3(0.10, 0.155, 0.07), moss*0.85); if(abs(n.y) < 0.5){ float y0 = vO.y > 900.0 ? 900.0 : vO.y > 600.0 ? 600.0 : vO.y > 360.0 ? 360.0 : vO.y > -330.0 ? -330.0 : -640.0; emi += vec3(1.0, 0.56, 0.24)*exp(-(vO.y - y0)/62.0)*(0.12 + 0.75*pow(hh(floor(vUV.xx/37.0) + seed), 2.0))*0.42*live; } if(vS.w > 0.0 && abs(n.y) < 0.5){ float w = windows(vUV, vS.w); alb *= 1.0 - 0.4*w; emi += lamp*w*2.6*live; } }
    else if(k > 0.5 && k < 1.5){ float w = windows(vUV + seed*31.0, vS.w); emi += lamp*w*2.2*live; }
    else if(k > 2.5 && k < 3.5){ // the land on her: fields and woods; where a town is, its paving (w); avenues along the borders of the cells
      vec2 p = vO.xz; vec4 n1 = texture2D(uNoise, p*0.0009), n2 = texture2D(uNoise, p*0.0057); float w = wood(p*0.55); vec3 g = mix(vec3(0.115, 0.165, 0.062), vec3(0.20, 0.225, 0.095), n1.r*0.6 + n2.g*0.4); vec2 cc = vec2(floor((p.x + 3500.0)/1000.0), floor((p.y + 1500.0)/1000.0)); float an = hh(cc + 2.0)*1.2 - 0.6, ca = cos(an), sa = sin(an);
      vec2 r = vec2(p.x*ca + p.y*sa, p.y*ca - p.x*sa)/vec2(150.0, 84.0); r.x += 0.5*hh(vec2(floor(r.y), 3.0 + cc.x)); vec2 id = floor(r), f = fract(r); float h = hh(id + 5.0); vec3 crop = h < 0.26 ? vec3(0.33, 0.255, 0.11) : h < 0.48 ? vec3(0.135, 0.20, 0.07) : h < 0.60 ? vec3(0.23, 0.18, 0.24) : h < 0.78 ? vec3(0.20, 0.145, 0.10) : vec3(0.26, 0.265, 0.11); vec2 ed = min(f, 1.0 - f)*vec2(150.0, 84.0); crop = mix(vec3(0.065, 0.10, 0.045), crop, smoothstep(2.0, 11.0, min(ed.x, ed.y))); g = mix(g, crop, smoothstep(0.02, -0.06, w)*(1.0 - vS.z)); g = mix(g, vec3(0.040, 0.072, 0.036)*(0.7 + 0.7*n2.g), smoothstep(0.25, 0.36, w)*(1.0 - vS.z)); g = mix(g, vec3(0.255, 0.225, 0.19)*(0.75 + 0.5*n2.r), smoothstep(0.25, 0.7, vS.w)); emi += vec3(1.0, 0.60, 0.26)*0.10*vS.w*n2.b*live;
      float bx = abs(fract(p.x/1000.0) - 0.5)*1000.0, bz = min(abs(p.y - 500.0), abs(p.y + 500.0)), rl = line(bz, 17.0), rx = line(bx, 10.0)*step(500.0, abs(p.y))*0.7, rd = max(rl, rx); emi += vec3(1.0, 0.62, 0.28)*(rl*0.34 + rx*0.22)*(0.4 + 1.2*n2.r)*live; g = mix(g, vec3(0.36, 0.31, 0.24), rd*0.9); g = mix(g, vec3(0.30, 0.29, 0.28)*(0.85 + 0.3*step(0.5, fract((floor(p.x/90.0) + floor(p.y/90.0))*0.5))), clear*0.92*(1.0 - rd)); alb = g*vC; n = normalize(mix(n, vec3(0.0, 1.0, 0.0), clear)); }
    else if(k > 3.5 && k < 4.5){ vec3 r = reflect(-V, n); float g = texture2D(uNoise, vUV*vec2(0.002, 0.006) + seed).g; alb = mix(vC, vec3(0.15, 0.30, 0.26), smoothstep(0.3, 0.8, g)*0.6); emi += vC*uSunC*sh*0.4*pow(max(0.0, dot(r, uSun)), 6.0); }
    else if(k > 4.5 && k < 5.5){ emi = vC*vS.w*live*(vS.z > 0.5 ? 0.35 + 1.3*step(0.42, hh(floor(vUV/vec2(17.0, 30.0)) + seed)) : 1.0); alb = vec3(0.02); }
    else if(k > 5.5 && k < 6.5) alb *= 0.65 + 0.7*texture2D(uNoise, vO.xz*0.02).a;
    else if(k > 6.5 && k < 7.5){ vec2 p = abs(vUV); float l = max(line(p.x - 52.5, 1.5)*step(p.y, 35.0), line(p.y - 34.0, 1.5)*step(p.x, 53.0)); l = max(l, line(vUV.x, 1.5)*step(p.y, 34.0)); alb = mix(alb, vec3(0.8), l*0.8); emi += alb*0.35*live; }
    else if(k > 8.5 && k < 9.5){ float rib = abs(fract(vUV.x) - 0.5)*2.0, ff = fwidth(vUV.x)*2.0, r = clamp((rib - 0.84)/max(ff, 1e-3) + 0.5, 0.0, 1.0)*min(1.0, 0.4/max(ff, 1e-3)); float a = texture2D(uNoise, vec2(vUV.x*0.09, vUV.y*0.0009 + seed)).b; vec3 cu = mix(vec3(0.085, 0.24, 0.225), vec3(0.20, 0.40, 0.345), a); alb = mix(cu, vec3(0.52, 0.37, 0.15), r*0.8); spec = 0.5; }
    else if(k > 10.5 && k < 11.5){ // glass over gardens: ribs, the green below, its lamps
      vec2 fw = max(fwidth(vUV), 1e-3), q = abs(fract(vUV) - 0.5); float rib = max(clamp((q.x - 0.44)/fw.x + 0.5, 0.0, 1.0)*min(1.0, 0.12/fw.x), clamp((q.y - 0.46)/fw.y + 0.5, 0.0, 1.0)*min(1.0, 0.08/fw.y)); float a = texture2D(uNoise, vO.xz*0.0045 + seed).r, b = texture2D(uNoise, vO.xz*0.017).g; alb = mix(mix(vec3(0.05, 0.13, 0.065), vec3(0.20, 0.30, 0.10), a), vec3(0.42, 0.20, 0.26), smoothstep(0.62, 0.72, b)*0.7); emi += vec3(1.0, 0.70, 0.34)*(0.10 + 0.55*smoothstep(0.52, 0.80, b))*live*vS.w; vec3 r = reflect(-V, n); emi += uSky*0.30*pow(1.0 - max(0.0, dot(n, V)), 3.0) + uSunC*sh*1.3*pow(max(0.0, dot(r, uSun)), 40.0); alb = mix(alb, vec3(0.74, 0.70, 0.60), rib*0.85); }
    else if(k > 9.5 && k < 10.5){ vec3 r = reflect(-V, vec3(0.0, 1.0, 0.0)); float a = texture2D(uNoise, vO.xz*0.004 + uTime*0.0011).r; n = vec3(0.0, 1.0, 0.0); alb = vec3(0.02, 0.06, 0.08); emi += uSky*vec3(0.10, 0.13, 0.10) + uSunC*sh*1.1*pow(max(0.0, dot(normalize(r + vec3(a - 0.5, 0.0, 0.5 - a)*0.30), uSun)), 30.0); }
    else if(k > 11.5 && k < 12.5){ // a gun: a lid of bronze that opens like an eye, and what waits behind it
      vec4 g = uGun[int(seed + 0.5)]; float r = length(vUV), fw = fwidth(r) + 1e-4, op = g.x*0.94; if(r > 1.0) emi += vec3(1.0, 0.66, 0.32)*(0.10 + 0.9*smoothstep(0.7, 1.0, g.y) + 1.6*g.z + 0.5*g.w)*live; else { float a = atan(vUV.y, vUV.x)*12.0/6.28318, rib = clamp((abs(fract(a) - 0.5) - 0.40)/(fwidth(a) + 1e-3) + 0.5, 0.0, 1.0)*step(0.3, r); alb = mix(vec3(0.30, 0.205, 0.10), vec3(0.62, 0.46, 0.25), max(rib, 1.0 - smoothstep(0.24, 0.24 + fw, r))); float hole = op > 0.02 ? 1.0 - smoothstep(op - fw, op + fw, r) : 0.0; alb = mix(alb, vec3(0.008, 0.010, 0.020), hole);
        float q = r/max(op, 0.05), load = smoothstep(0.0, 0.5, g.y), full = smoothstep(0.55, 1.0, g.y); emi += hole*live*(vec3(0.05, 0.09, 0.20)*smoothstep(0.55, 1.0, q)*(1.0 - load) + vec3(1.0, 0.40, 0.10)*load*(1.0 - full)*0.95*(1.0 - smoothstep(0.35, 0.62, q)) + full*(vec3(1.0, 0.36, 0.07)*0.60 + vec3(1.0, 0.68, 0.30)*1.15*exp(-q*q*5.0)) + vec3(1.0, 0.66, 0.30)*1.6*g.z); emi += vec3(1.0, 0.58, 0.20)*2.6*g.w*live*smoothstep(0.86, 0.95, r)*(0.75 + 0.25*sin(uTime*37.0 + seed*3.0 + a*2.0)) + vec3(1.0, 0.42, 0.12)*g.w*0.35*live*rib; } }
    alb *= 1.0 - 0.62*gone; float ndl = max(0.0, dot(n, uSun)); vec3 amb = mix(uLow, uSky, 0.5 + 0.5*n.y); vec3 c = alb*(uSunC*ndl*sh + amb + flashes(vW, n)) + emi + dawn(vW, n, vO.x)*alb + spec*uSunC*sh*0.4*pow(max(0.0, dot(n, normalize(V + uSun))), 24.0);
    if(gone > 0.01){ float e = texture2D(uNoise, vO.xz*0.006 + vO.y*0.003).g*0.6 + texture2D(uNoise, vO.xz*0.03).r*0.4; c += vec3(1.0, 0.23, 0.05)*smoothstep(0.66, 0.80, e)*gone*0.55*(0.75 + 0.25*sin(uTime*2.0 + e*40.0)); }
    gl_FragColor = vec4(c, 1.0); ${OUT}
  }`
/** the one vertex program: own sets p in metres, nn, uv2, c, s and cell, the cell of her deck it stands on (-1: none); on a cell where something is bolted it is gone */
const vert = (attrs, own) => `${PARS}${HEAD}\n${attrs}\nattribute vec2 aUV; attribute vec3 aC; attribute vec4 aS; attribute float aCell; varying vec3 vW, vN, vC, vO; varying vec2 vUV; varying vec4 vS;
  void main(){ vec3 p = position, nn = normal, c = aC; vec2 uv2 = aUV; vec4 s = aS; float cell = aCell;
    ${own}
    if(cell > -0.5 && uClear[int(cell + 0.5)] > 0.5) p = vec3(0.0, -200.0, 0.0); if(s.x > 2.5 && s.x < 3.5) p.y = mix(p.y, 360.0, uClear[cellOf(p.xz)]*step(359.0, p.y));
    vec4 worldPosition = modelMatrix*vec4(p, 1.0); vec3 wn = normalize(mat3(modelMatrix)*nn); vO = p; vW = worldPosition.xyz; vN = wn; vC = c; vUV = uv2; vS = s; vec3 transformedNormal = mat3(viewMatrix)*wn;
    gl_Position = projectionMatrix*viewMatrix*worldPosition;
    #ifndef DEPTH
    #include <shadowmap_vertex>
    #endif
  }`
/** the round guns: a ring of bronze and a lid each, on the slope of her wall; and the light one throws on the wall round it */
export function doors(list, R) {
  const f = new Form(), at = [4, list.flatMap((g) => [g.x, g.y, g.z, g.a])], id = [1, list.map((_, i) => i)]; f.turn([0, 0, 0], [[R * 1.30, -30], [R * 1.30, 34], [R * 1.06, 52], [R, 44], [R, 6], [0, 6]], 28, { c: '#a88048', k: 12 }, 'x'); f.quad([44, -R * 3, -R * 3], [44, -R * 3, R * 3], [44, R * 3, R * 3], [44, R * 3, -R * 3], { c: '#ffffff', k: 13, out: [1, 0, 0] })
  const g = f.bake(), n = g.attributes.position.count - 6, part = (a, b) => { const q = new T.BufferGeometry(); for (const k in g.attributes) q.setAttribute(k, new T.BufferAttribute(g.attributes[k].array.slice(a * g.attributes[k].itemSize, b * g.attributes[k].itemSize), g.attributes[k].itemSize)); return many(q, { iA: at, iG: id, aCell: [1, list.map(() => -1)] }) }
  const lean = 'float A = iA.w, ca = cos(A), sa = sin(A); vec3 l = vec3(p.x*0.961 - p.y*0.276, p.x*0.276 + p.y*0.961, p.z), m = vec3(nn.x*0.961 - nn.y*0.276, nn.x*0.276 + nn.y*0.961, nn.z); p = vec3(l.x*ca - l.z*sa, l.y, l.x*sa + l.z*ca) + iA.xyz; nn = vec3(m.x*ca - m.z*sa, m.y, m.x*sa + m.z*ca);', o = new T.Group()
  const halo = new T.Mesh(part(n, n + 6), new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: U, vertexShader: `${HEAD} attribute vec4 iA; attribute float iG; varying vec2 v; varying vec4 g; varying float live; void main(){ vec3 p = position, nn = vec3(1.0, 0.0, 0.0); v = p.zy/${(R * 3).toFixed(1)}; g = uGun[int(iG + 0.5)]; ${lean} live = 1.0 - uOut[districtOf(iA.xz)]; gl_Position = projectionMatrix*modelViewMatrix*vec4(p, 1.0); if(g.y < 0.55 && g.z < 0.01 && g.w < 0.02) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }`,
    fragmentShader: `varying vec2 v; varying vec4 g; varying float live; void main(){ float r = length(v), h = max(0.0, exp(-r*r*5.0) - 0.0067); gl_FragColor = vec4(vec3(1.0, 0.60, 0.26)*h*(0.20*smoothstep(0.55, 1.0, g.y)*live + 0.5*g.z + 0.08*g.w), 1.0); ${OUT} }` })); halo.frustumCulled = false; halo.renderOrder = 2
  o.add(mesh(part(0, n), surface('guns', 'attribute vec4 iA; attribute float iG;', `uv2 = p.zy/${R.toFixed(1)}; s.y = iG; ${lean}`)), halo); return o
}
const mats = {}
export function surface(name, attrs = '', own = '') {
  if (mats[name]) return mats[name]
  const v = vert(attrs, own), m = new T.ShaderMaterial({ lights: true, uniforms: { ...T.UniformsUtils.clone(T.UniformsLib.lights), ...U, receiveShadow: { value: true } }, vertexShader: v, fragmentShader: FPARS + HEAD + SURF }); m.name = `her ${name}`
  m.depth = new T.ShaderMaterial({ uniforms: U, defines: { DEPTH: 1 }, vertexShader: v.replace('#include <shadowmap_pars_vertex>', ''), fragmentShader: '#include <common>\n#include <packing>\nvoid main(){ gl_FragColor = packDepthToRGBA(gl_FragCoord.z); }', side: T.DoubleSide })
  return mats[name] = m
}
export const mesh = (geo, mat, { cast = true } = {}) => { const m = new T.Mesh(geo, mat); m.receiveShadow = true; m.castShadow = cast; m.customDepthMaterial = mat.depth; m.frustumCulled = false; return m }
/** lights and grains, never smaller than a pixel. list: { x, y, z, r metres, c, s, cell, k: 1 a lamp, 0 lit by the day } */
export function points(list, min = 0.85) {
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, uniforms: U,
    vertexShader: `${HEAD} attribute vec3 aC; attribute vec4 aK; uniform float uPx; varying vec4 vC; varying float vL; void main(){ vec4 w = modelMatrix*vec4(position, 1.0); gl_Position = projectionMatrix*viewMatrix*w; int ci = cellOf(position.xz); float px = uPx/gl_Position.w, s = aK.x*0.05*px, m = ${min.toFixed(2)}*max(1.0, uPx/1900.0), on = 1.0 - uOut[districtOf(position.xz)]; vL = aK.y; if(aK.w > 0.5 && uClear[ci] > 0.5) on = 0.0; float tw = 0.75 + 0.5*aK.z + 0.18*sin(uTime*(0.6 + aK.z*2.0) + aK.z*60.0); vC = vec4(aC*tw*(1.0 + 4.0*exp(-pow((position.x - uWave)/170.0, 2.0))), on*(0.45 + 0.55*min(1.0, s/m))); gl_PointSize = max(s, m)*(aK.y > 0.5 ? 2.5 : 1.0); if(on < 0.02) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }`,
    fragmentShader: `${HEAD} varying vec4 vC; varying float vL; void main(){ if(vL > 0.5){ float r = length(gl_PointCoord - 0.5)*2.0, a = exp(-r*r*6.0) - 0.002; if(a < 0.01) discard; gl_FragColor = vec4(vC.rgb*a*vC.a*3.4, a*0.25*vC.a); } else gl_FragColor = vec4(vC.rgb*(uSky + uSunC*0.3)*vC.a, vC.a); ${OUT} }` })
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(list.flatMap((p) => [p.x, p.y, p.z]), 3)); g.setAttribute('aC', new T.Float32BufferAttribute(list.flatMap((p) => p.c), 3)); g.setAttribute('aK', new T.Float32BufferAttribute(list.flatMap((p) => [p.r, p.k ?? 1, p.s ?? 0.5, p.own ? 1 : 0]), 4)); const o = new T.Points(g, m); o.frustumCulled = false; o.renderOrder = 1; return o
}
/** falling water: it frays as it falls and is gone before it lands */
export const water = () => new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: U, vertexShader: 'attribute vec4 aV; varying vec4 vV; varying float vA; uniform vec2 uLag; void main(){ vV = aV; vA = position.z; vec3 p = position; p.xz += vec2(p.z, -p.x)*uLag.x*aV.y; p.x -= uLag.y*aV.y; gl_Position = projectionMatrix*modelViewMatrix*vec4(p, 1.0); }', fragmentShader: `${HEAD} varying vec4 vV; varying float vA; uniform vec3 uSluice; void main(){ float v = vV.y, off = uSluice.x*vA > 0.0 ? max(smoothstep((uTime - uSluice.y)*1.15 - 0.22, (uTime - uSluice.y)*1.15, v + 1e-3), 1.0 - smoothstep((uTime - uSluice.z)*0.75 - 0.15, (uTime - uSluice.z)*0.75, v)*step(0.0, uTime - uSluice.z) - step(uTime, uSluice.z)) : 1.0, t = uTime*0.055, a = texture2D(uNoise, vec2(vV.x*0.13 + vV.z*0.21, v*0.55 - t)).r, b = texture2D(uNoise, vec2(vV.x*0.31 + vV.z*0.37, v*1.3 - t*1.9)).g; float e = 1.0 - smoothstep(0.35, 1.0, abs(vV.x) + (a - 0.5)*0.9*v), k = e*smoothstep(0.10 + 0.55*v, 0.60 + 0.5*v, a*0.6 + b*0.55 + 0.18*(1.0 - v))*pow(1.0 - v, 0.9)*clamp(off, 0.0, 1.0); gl_FragColor = vec4(uSky*1.5 + uSunC*0.10, k*0.85); ${OUT} }` })
export { K, lin }
