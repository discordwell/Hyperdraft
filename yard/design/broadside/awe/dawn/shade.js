// shade.js: the light, the air and every surface. One unit is one metre. What makes her large is written here in metres: a window is 2 wide, a floor 3.6 high, a
// plate 14 by 5, a plank 3; nothing on her has a grain that a town would not have. The town repeats every L metres and so has no end.
import * as T from 'three'
import { noiseTex, withSoft, col } from '../../../../games/broadside/client/board/look/kit.js'

export const L = 4800, SUN = new T.Vector3(-0.577, 0.285, -0.769).normalize()
const lin = (h, k = 1) => { const c = col(h); return new T.Vector3(c.r * k, c.g * k, c.b * k) }
const NF = 8, NG = 4
export const U = {
  uTime: { value: 0 }, uNoise: { value: null }, uSun: { value: SUN }, uSunC: { value: lin('#ffcfa6', 3.5) }, uSky: { value: lin('#b4b0f2', 0.78) }, uLow: { value: lin('#8f7fd0', 0.50) }, uAir: { value: lin('#dccff0', 0.92) }, uAirSun: { value: lin('#ffdcc8', 1.0) },
  uFocus: { value: new T.Vector2() }, uFlashP: { value: Array.from({ length: NF }, () => new T.Vector4(0, 0, 0, 1)) }, uFlashC: { value: Array.from({ length: NF }, () => new T.Vector3()) },
  // rows of the board that are gone: middle x, z, half length, half width; heading as cos, sin; when it began, how long the guns took to walk along it
  uGoneA: { value: Array.from({ length: NG }, () => new T.Vector4(0, 0, 0, 0)) }, uGoneB: { value: Array.from({ length: NG }, () => new T.Vector4(1, 0, -1e4, 1)) },
  uSoft: { value: new T.Vector4(1, 0.0005, 0.012, 0) }, uMist: { value: 1 }, uWave: { value: -1e4 },
}
U.uNoise.value = noiseTex()
let nf = 0
export const dark = () => { nf = 0; for (const c of U.uFlashC.value) c.set(0, 0, 0) }
export const flash = (p, c, k, reach) => { const i = nf++ % NF, q = col(c); U.uFlashP.value[i].set(p.x, p.y, p.z, 1 / (reach * reach)); U.uFlashC.value[i].set(q.r * k, q.g * k, q.b * k) }

export const HEAD = /* glsl */`
  uniform float uTime, uMist, uWave; uniform sampler2D uNoise; uniform vec3 uSun, uSunC, uSky, uLow, uAir, uAirSun; uniform vec2 uFocus; uniform vec4 uFlashP[${NF}]; uniform vec3 uFlashC[${NF}]; uniform vec4 uGoneA[${NG}], uGoneB[${NG}];
  float h1(vec2 p){ p = fract(p*vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y)*p.y); }
  float hh(vec2 p){ vec3 q = fract(vec3(p.xyx)*0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y)*q.z); }
  vec3 flashes(vec3 w, vec3 n){ vec3 s = vec3(0.0); for(int i=0;i<${NF};i++){ vec3 l = uFlashP[i].xyz - w; float d2 = dot(l,l); s += uFlashC[i]/(1.0 + d2*uFlashP[i].w*6.0)*(0.3 + 0.7*max(0.0, dot(n, l*inversesqrt(d2 + 1.0)))); } return s; }
  // the air: clear near, pale far; and a mist that lies in the streets and has an upper side
  vec3 air(vec3 c, vec3 w){ vec3 e = w - cameraPosition; float d = length(e); vec3 v = e/d; float a = 1.0 - exp(-pow(max(0.0, d - 1150.0)/2700.0, 1.4)); vec3 ac = mix(uAir, uAirSun, pow(max(0.0, dot(normalize(v.xz), normalize(uSun.xz))), 3.0));
    float n = texture2D(uNoise, w.xz*0.00042 + vec2(uTime*0.00035, 0.0)).r, m = texture2D(uNoise, w.xz*0.0017 - vec2(uTime*0.0007, 0.0)).g; float b = uMist*smoothstep(0.50, 0.78, n*0.7 + m*0.3)*exp(-max(0.0, w.y)/30.0)*0.62; c = mix(c, ac*0.97, b); return mix(c, ac, a); }
  vec2 bend(vec2 p){ float k = 6.28318/${L.toFixed(1)}; vec2 q = p*k; float z = mod(p.y + ${(L / 2).toFixed(1)}, ${L.toFixed(1)}) - ${(L / 2).toFixed(1)}; float f = smoothstep(330.0, 760.0, abs(z)); return f*vec2(58.0*sin(q.y*2.0 + 1.0) + 34.0*sin(q.y*5.0 + q.x*2.0), 52.0*sin(q.x*2.0 + 0.6) + 30.0*sin(q.x*4.0 - q.y*3.0)); }
  // how gone is this place: x 0..1 gone, y 0..1 its lights are out
  vec2 goneAt(vec2 p){ vec2 r = vec2(0.0); for(int i=0;i<${NG};i++){ vec4 A = uGoneA[i], B = uGoneB[i]; vec2 d = p - A.xy; vec2 q = vec2(dot(d, B.xy), dot(d, vec2(-B.y, B.x))); float t = uTime - B.z - (0.5 - 0.5*q.x/max(A.z, 1.0))*B.w; if(A.z < 1.0) continue; if(abs(q.x) < A.z && abs(q.y) < A.w) r.x = max(r.x, smoothstep(0.0, 0.25, t)); float o = max(abs(q.x) - A.z, abs(q.y) - A.w); r.y = max(r.y, step(o, 420.0)*step(max(o, 0.0)*0.0045 + 0.2*hh(floor(p/18.0)), t)); } return r; }`

// ---------------------------------------------------------------- surfaces. kinds of vS.x
export const K = { paint: 0, wall: 1, tiles: 2, deck: 3, brass: 4, glow: 5, leaf: 6, pitch: 7, hull: 8, bare: 9 }
const SURF = /* glsl */`
  varying vec3 vW, vN, vC; varying vec2 vUV; varying vec4 vS; varying vec2 vG;
  float line(float x, float w){ float f = fwidth(x); return clamp((w - abs(x))/max(f, 1e-4) + 0.5, 0.0, 1.0)*min(1.0, w*2.0/max(f, 1e-4)); }
  void main(){
    vec3 n = normalize(vN), alb = vC, emi = vec3(0.0); float k = vS.x, seed = vS.y, spec = 0.0, sh = getShadowMask(); vec3 V = normalize(cameraPosition - vW);
    if(k > 0.5 && k < 1.5 || k > 7.5 && k < 8.5){ // a wall with windows; a hull has fewer, in rows, and plates
      bool hull = k > 7.5; vec2 cell = hull ? vec2(4.6, 4.4) : vec2(3.9, 3.6), q = vUV/cell, id = floor(q), f = fract(q) - 0.5, fw = fwidth(q); float m = max(fw.x, fw.y);
      if(!hull && vS.z > 0.5){ float house = floor(vUV.x/7.8); float c = hh(vec2(house, seed*91.0)); alb *= c < 0.18 ? vec3(1.0,0.80,0.84) : c < 0.34 ? vec3(0.82,0.88,1.0) : c < 0.5 ? vec3(1.0,0.92,0.72) : c < 0.62 ? vec3(0.80,0.95,0.88) : c < 0.75 ? vec3(0.90,0.84,1.0) : vec3(1.0); }
      vec2 half2 = hull ? vec2(0.20, 0.20) : vec2(0.27, 0.30), g = clamp((half2 - abs(f))/max(fw, vec2(1e-3)) + 0.5, 0.0, 1.0)*min(vec2(1.0), half2*2.0/max(fw, vec2(1e-3))); float win = g.x*g.y;
      float row = hull ? step(0.42, hh(vec2(id.y, seed*13.0 + 3.0)))*step(0.5, vUV.y/cell.y) : 1.0, part = hull ? smoothstep(0.30, 0.46, texture2D(uNoise, vec2(vUV.x*0.0011, id.y*0.13 + seed)).g) : 1.0; win *= row*part;
      float lit = vS.w, far = smoothstep(0.45, 1.1, m), one = step(1.0 - lit, 0.55*hh(id + seed*37.0) + 0.45*hh(floor(id/vec2(3.0, 1.0)) + seed*11.0)), some = lit*(0.15 + 1.5*hh(floor(q/vec2(9.0, 3.0)) + seed*5.0)); float on = mix(one, some, far)*(1.0 - vG.y);
      vec3 warm = mix(vec3(1.0, 0.56, 0.20), vec3(1.0, 0.76, 0.42), hh(id*1.7 + seed)); warm = mix(warm, vec3(0.75, 0.86, 1.0), step(0.93, hh(id*2.3 + seed)));
      if(hull){ vec2 p = vUV/vec2(14.0, 5.2); p.x += 0.5*mod(floor(p.y), 2.0); float pl = hh(floor(p) + seed*3.0), pf = max(fwidth(p.x), fwidth(p.y)); alb *= 1.0 + (pl - 0.5)*0.16*(1.0 - smoothstep(0.3, 0.9, pf)); vec2 e = abs(fract(p) - 0.5); alb *= 1.0 - 0.30*max(line(0.5 - e.x, 0.016), line(0.5 - e.y, 0.03))*(1.0 - smoothstep(0.25, 0.8, pf));
        float st = texture2D(uNoise, vec2(vUV.x*0.011, vUV.y*0.0012 + seed)).b*0.6 + texture2D(uNoise, vec2(vUV.x*0.045, vUV.y*0.0022)).g*0.4; alb *= 0.80 + 0.42*st; alb = mix(alb, vec3(0.42, 0.22, 0.22), 0.30*smoothstep(0.60, 0.74, st)*(1.0 - smoothstep(60.0, 130.0, vUV.y))); spec = 0.22; }
      else { alb *= 1.0 - 0.16*line(f.y + 0.5, 0.06)*(1.0 - far); alb *= 0.93 + 0.14*texture2D(uNoise, vUV*0.013 + seed).r; }
      alb = mix(alb, vec3(0.20, 0.20, 0.42), win*0.80); spec += win*0.5; emi += warm*win*on*(hull ? 1.9 : 1.55);
    } else if(k > 1.5 && k < 2.5){ float house = floor(vUV.x/7.8), c = hh(vec2(house, seed*17.0)); alb *= mix(vec3(0.95, 0.80, 0.80), mix(vec3(0.80, 0.80, 1.02), vec3(1.06, 0.92, 0.86), step(0.6, c)), step(0.3, c)); alb *= 0.90 + 0.12*sin(vUV.y*4.2)*(1.0 - smoothstep(0.4, 1.2, fwidth(vUV.y*4.2))); alb *= 1.0 - 0.35*line(abs(fract(vUV.x/7.8) - 0.5) - 0.5, 0.03); }
    else if(k > 2.5 && k < 3.5){ float p = vUV.y/3.0, f = fwidth(p); alb *= 1.0 + (hh(vec2(floor(p), floor(vUV.x/24.0))) - 0.5)*0.20*(1.0 - smoothstep(0.35, 1.1, f)); alb *= 1.0 - 0.22*line(fract(p) - 0.5, 0.05)*(1.0 - smoothstep(0.3, 0.8, f)); alb *= 0.84 + 0.3*texture2D(uNoise, vUV*0.0065).r; alb *= 0.94 + 0.12*texture2D(uNoise, vUV*0.05).g; }
    else if(k > 3.5 && k < 4.5){ vec3 r = reflect(-V, n); float up = r.y*0.5 + 0.5; alb *= 0.30; spec = 0.0; emi += vC*(mix(uLow*0.35, uSky*1.1, smoothstep(0.42, 0.62, up)) + uSunC*sh*0.55*pow(max(0.0, dot(r, uSun)), 5.0) + flashes(vW, r)*0.9); emi += vec3(1.0, 0.55, 0.18)*vS.w*3.2; }
    else if(k > 4.5 && k < 5.5){ emi = vC*vS.w; alb = vec3(0.0); if(vS.z > 0.5) emi *= smoothstep(0.0, 0.5, 1.0 - vG.y); }
    else if(k > 5.5 && k < 6.5){ alb *= 0.75 + 0.5*texture2D(uNoise, vW.xz*0.07 + vW.y*0.05).a; }
    else if(k > 6.5 && k < 7.5){ vec2 p = abs(vUV); float s = floor(vUV.x/7.5); alb *= 0.93 + 0.14*mod(s, 2.0); float w = 0.42, ln = max(line(p.x - 52.5, w)*step(p.y, 34.0), line(p.y - 34.0, w)*step(p.x, 52.5)); ln = max(ln, line(vUV.x, w)*step(p.y, 34.0)); ln = max(ln, line(length(vUV) - 9.15, w)); ln = max(ln, line(p.x - 36.0, w)*step(p.y, 20.2)); ln = max(ln, line(p.y - 20.2, w)*step(36.0, p.x)*step(p.x, 52.5)); alb = mix(alb, vec3(0.96), ln*0.9); if(vS.z > 0.5){ vec2 t = vec2(max(p.x - 42.2, 0.0), p.y); float r = length(t); float tr = step(36.5, r)*step(r, 46.0); alb = mix(alb, vec3(0.78, 0.36, 0.34), tr); alb = mix(alb, vec3(0.95), tr*line(fract(r/1.22) - 0.5, 0.06)); } }
    float ndl = max(0.0, dot(n, uSun)); vec3 amb = mix(uLow, uSky, 0.5 + 0.5*n.y); amb *= 0.86 + 0.14*dot(n, normalize(vec3(0.3, 0.2, 0.9)));
    vec3 H = normalize(V + uSun); vec3 c = alb*(uSunC*ndl*sh + amb + flashes(vW, n)*1.0) + emi + spec*(uSunC*sh*0.35*pow(max(0.0, dot(n, H)), 40.0) + uSky*0.22*pow(1.0 - max(0.0, dot(n, V)), 4.0));
    c = mix(c, c*vec3(0.34, 0.30, 0.40), vG.x*0.85);
    gl_FragColor = vec4(air(c, vW), 1.0);
  }`
const PARS = `#include <common>\n#include <shadowmap_pars_vertex>\n`, FPARS = `#include <common>\n#include <packing>\n#include <bsdfs>\n#include <lights_pars_begin>\n#include <shadowmap_pars_fragment>\n#include <shadowmask_pars_fragment>\n`
const WRAP = `vec2 wrap(vec2 p){ return uFocus + mod(p - uFocus + ${(L / 2).toFixed(1)}, ${L.toFixed(1)}) - ${(L / 2).toFixed(1)}; }`
/** the one vertex program: how each family of things is put together. own: code that sets p (local), nn, uv2, c, s and, for the town, the ground point g0 it stands on */
const vert = (attrs, own, wrapped) => `${PARS}${HEAD}\n${WRAP}\n${attrs}\nattribute vec2 aUV; attribute vec3 aC; attribute vec4 aS; varying vec3 vW, vN, vC; varying vec2 vUV; varying vec4 vS; varying vec2 vG;
  void main(){ vec3 p = position, nn = normal, c = aC; vec2 uv2 = aUV, g0 = vec2(0.0); vec4 s = aS; vG = vec2(0.0);
    ${own}
    ${wrapped ? 'vec2 at = wrap(g0); vec2 b0 = bend(at), bx = (bend(at + vec2(4.0, 0.0)) - b0)/4.0, bz = (bend(at + vec2(0.0, 4.0)) - b0)/4.0; at += b0; p.xz += p.x*bx + p.z*bz; vG = goneAt(at); p.y *= 1.0 - 0.93*vG.x; vec4 worldPosition = vec4(p.x + at.x, p.y, p.z + at.y, 1.0); vec3 wn = nn;' : 'vec4 worldPosition = modelMatrix*vec4(p, 1.0); vec3 wn = mat3(modelMatrix)*nn;'}
    vW = worldPosition.xyz; vN = wn; vC = c; vUV = uv2; vS = s; vec3 transformedNormal = mat3(viewMatrix)*wn;
    gl_Position = projectionMatrix*viewMatrix*worldPosition;
    #ifndef DEPTH
    #include <shadowmap_vertex>
    #endif
  }`
const mats = {}
export function surface(name, attrs = '', own = '', { wrapped = false, side = T.FrontSide } = {}) {
  if (mats[name]) return mats[name]
  const uniforms = { ...T.UniformsUtils.clone(T.UniformsLib.lights), ...U, receiveShadow: { value: true } }, v = vert(attrs, own, wrapped)
  const m = new T.ShaderMaterial({ lights: true, uniforms, vertexShader: v, fragmentShader: withSoft(FPARS + HEAD + SURF), side }); m.name = name
  m.depth = new T.ShaderMaterial({ uniforms: U, defines: { DEPTH: 1 }, vertexShader: v.replace('#include <shadowmap_pars_vertex>', ''), fragmentShader: '#include <common>\n#include <packing>\nvoid main(){ gl_FragColor = packDepthToRGBA(gl_FragCoord.z); }', side: T.DoubleSide })
  return mats[name] = m
}
export function mesh(geo, mat, { cast = true } = {}) { const m = new T.Mesh(geo, mat); m.receiveShadow = true; m.castShadow = cast; m.customDepthMaterial = mat.depth; m.frustumCulled = false; return m }

/** the ground: streets, gardens, the avenue with its lanes and tramlines, all from the place itself */
export function groundMat(P) {
  const m = new T.ShaderMaterial({ lights: true, uniforms: { ...T.UniformsUtils.clone(T.UniformsLib.lights), ...U, receiveShadow: { value: true } }, vertexShader: `${PARS} varying vec3 vW; void main(){ vec4 worldPosition = modelMatrix*vec4(position, 1.0); vW = worldPosition.xyz; vec3 transformedNormal = normalMatrix*normal; gl_Position = projectionMatrix*viewMatrix*worldPosition;\n#include <shadowmap_vertex>\n}`,
    fragmentShader: withSoft(`${FPARS}${HEAD} varying vec3 vW;
      float bar(float x, float a, float b){ float f = fwidth(x); return clamp((x - a)/f + 0.5, 0.0, 1.0)*clamp((b - x)/f + 0.5, 0.0, 1.0)*min(1.0, (b - a)/f + 0.15); }
      void main(){ float sh = getShadowMask(); vec2 w = vW.xz, u0 = w - bend(w), u1 = w - bend(u0), u2 = w - bend(u1), p = mod(u2 + ${(L / 2).toFixed(1)}, ${L.toFixed(1)}) - ${(L / 2).toFixed(1)}; vec4 n = texture2D(uNoise, w*0.0021), n2 = texture2D(uNoise, w*0.019), n3 = texture2D(uNoise, w*0.11);
        vec2 b = vec2(mod(p.x, ${P.x.toFixed(1)}), mod(p.y, ${P.z.toFixed(1)})); vec2 e = min(b, vec2(${P.x.toFixed(1)}, ${P.z.toFixed(1)}) - b); float street = 1.0 - bar(min(e.x, e.y), 6.0, 200.0), walk = bar(min(e.x, e.y), 6.0, 9.5);
        vec3 road = vec3(0.46, 0.43, 0.58), pave = vec3(0.64, 0.60, 0.72), grass = mix(vec3(0.24, 0.44, 0.26), vec3(0.42, 0.50, 0.24), n2.r); grass = mix(grass, vec3(0.50, 0.40, 0.36), smoothstep(0.55, 0.72, n3.g)*0.6); grass *= 0.8 + 0.4*n3.r;
        vec3 c = mix(grass, road, street); c = mix(c, pave, walk);
        float az = abs(p.y), ax = abs(mod(p.x - ${P.cross.toFixed(1)} + ${(L / 2).toFixed(1)}, ${L.toFixed(1)}) - ${(L / 2).toFixed(1)}), av = max(1.0 - smoothstep(${(P.half - 1).toFixed(1)}, ${P.half.toFixed(1)}, az), 1.0 - smoothstep(${(P.chalf - 1).toFixed(1)}, ${P.chalf.toFixed(1)}, ax));
        if(av > 0.0){ bool main1 = az < ${P.half.toFixed(1)}; float u = main1 ? p.x : p.y, v = main1 ? p.y : mod(p.x - ${P.cross.toFixed(1)} + ${(L / 2).toFixed(1)}, ${L.toFixed(1)}) - ${(L / 2).toFixed(1)}, a = abs(v), H = main1 ? ${P.half.toFixed(1)} : ${P.chalf.toFixed(1)}; vec3 r = vec3(0.50, 0.47, 0.62)*(0.90 + 0.16*n2.g + 0.08*n3.b);
          float lane = abs(fract(a/3.6) - 0.5)*3.6, dash = step(0.5, fract(u/9.0)), lf = fwidth(a); r = mix(r, vec3(0.97), (1.0 - smoothstep(1.4, 3.5, lf))*bar(1.8 - lane, -0.01, 0.16)*dash*0.8); r = mix(r, vec3(0.98), bar(mod(a, 36.0), 0.0, 0.7)*0.75); // lanes; every tenth is a full line
          float green = max(bar(a, 58.0, 70.0), bar(a, 142.0, 154.0)); r = mix(r, grass*1.02, green); float tram = max(max(bar(a, 5.0, 5.3), bar(a, 6.4, 6.7)), max(bar(a, 9.0, 9.3), bar(a, 10.4, 10.7))); r = mix(r, vec3(0.42, 0.38, 0.56), tram*0.8); r = mix(r, pave*1.04, bar(a, H - 9.0, H));
          float cu = mod(u, 340.0); r = mix(r, vec3(0.98), bar(cu, 160.0, 166.0)*step(0.5, fract(a/1.4))*(1.0 - green)*step(12.0, a)*0.8); c = mix(c, r, av); }
        vec2 g = goneAt(w); float scar = g.x*(0.65 + 0.5*smoothstep(0.35, 0.65, n2.b)); c = mix(c, vec3(0.27, 0.22, 0.34)*(0.7 + 0.7*n3.r), min(1.0, scar)*0.92);
        c = c*(uSunC*uSun.y*sh + mix(uLow, uSky, 0.92) + flashes(vW, vec3(0.0, 1.0, 0.0))); gl_FragColor = vec4(air(c, vW), 1.0); }`) })
  return m
}
