// look.js: what she and the ice under the board are made of, seen from the table. One low sun, a blue hour, and lamps.
// The page in ../../awe/organ is her true size; here one unit is twenty metres and a pipe is five points wide, so only what is read from up there is left.
import * as T from 'three'
import { ready, RING, RINGED } from '../her/ring.js'

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t) }
export const rng = (a) => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }

// ---------------------------------------------------------------- her outline from above, the same in both languages
export const HALF = 172, ICE = -20, LIGHTS = 12, SHOTS = 36
/** the district a place of hers lies in: x along her, z across */
export const district = (x, z) => (z > 0 ? 0 : 6) + clamp(Math.floor((x + 156) / 51), 0, 5)
export const wide = (x) => { const s = clamp((x + HALF) / (2 * HALF)), t = clamp((s - 0.70) / 0.30); return (57 - 4 * smooth(0.35, 0.65, s) - 5 * Math.exp(-(((s - 0.36) / 0.08) ** 2))) * Math.min(1, Math.sqrt(s / 0.06)) * Math.pow(Math.max(0, 1 - Math.pow(t, 2.1)), 0.9) }
const WIDE = `float wide(float x){ float s = clamp((x + 172.0)/344.0, 0.0, 1.0), t = clamp((s - 0.70)/0.30, 0.0, 1.0), q = (s - 0.36)/0.08; return (57.0 - 4.0*smoothstep(0.35, 0.65, s) - 5.0*exp(-q*q))*min(1.0, sqrt(s/0.06))*pow(max(0.0, 1.0 - pow(t, 2.1)), 0.9); }`

export const SUN = new T.Vector3(-0.50, 0.50, -0.70).normalize()
export const U = {
  ...RING,
  uT: { value: 0 }, uPx: { value: 1000 }, uRoom: { value: [new T.Vector3(0, 0, -99), new T.Vector3(0, 0, -99)] }, uShip: { value: new T.Matrix4() }, uInv: { value: new T.Matrix4() }, uOn: { value: 0 }, uSun: { value: SUN },
  uFew: { value: 0 }, // how near she is to her last light
  uHouse: { value: new T.Vector2(1, 1) }, // the house lights of each side: x starboard, y port
  uLit: { value: new Float32Array(12).fill(1) }, // her twelve districts: six to starboard from the stern, then six to port
  uLives: { value: new Float32Array(12).fill(1) }, // and which of them live
  uShots: { value: 0 }, uShot: { value: new Float32Array(SHOTS).fill(-1) }, uGun: { value: Array.from({ length: SHOTS }, () => new T.Vector2()) }, uLine: { value: Array.from({ length: SHOTS }, () => new T.Vector4()) }, // how many places are in use; of each shot the seconds since it, below 0 for none; where on her; the line of cells it took, in the world
  uCast: { value: 1 }, // does the ice take her shadow of the sun
  uEye: { value: new T.Vector4(0, 0, 0, 434) }, // the middle of the picture, which way is right in it, and how much of the board it shows
  uNight: { value: 0 }, uGlow: { value: 0 }, uMorn: { value: new T.Vector4(1, 0, 1e6, 60) }, // before the wall, ../pieces/wall.js: 1 when the fight's own evening is gone, how much light there is round her, and the cold sun on the ground: which way its edge goes, how far along it the light has come (all beyond is lit), how soft it is
  uClose: { value: 0 }, // how near she is seen, 0 on the board, 1 where the first look begins: old metal, floors and rows of windows come with it
  uRim: { value: [new T.Vector3(), new T.Vector3()] }, // the lit edge of the world, as it lies from where the table is looked at: what it gives, and what shines in metal
  uFine: { value: 0 }, // 1 where the board has room for her true houses and her rows of windows: not on a phone
  uSoft: { value: null }, uDrift: { value: new T.Vector4() }, uTorn: { value: new T.Vector2() }, uAir1: { value: 0 }, uWind: { value: new T.Vector2() }, // her weather, weather.js: a soft noise that repeats; how far the wind has carried it, and 1 when it throws shadows; how far a side has torn it, to starboard and to port; the clock of the steam
  uRun: { value: 0 }, uHush: { value: 0 }, // how fast she goes; how far the evening itself holds its breath
}
/** a noise that repeats, as a picture: every value of it as often as every other, so a threshold is how much of the sky is covered. r is broad, g is finer */
U.uSoft.value = (() => {
  const N = 256, D = new Uint8Array(N * N * 4); [[4, 4, 5], [8, 4, 9]].forEach(([first, octaves, seed], ch) => { const v = new Float32Array(N * N), r = rng(seed); let k = 1
    for (let o = 0, n = first; o < octaves; o++, n *= 2, k *= 0.52) { const g = Float32Array.from({ length: n * n }, () => r()); for (let y = 0; y < N; y++) { const b = y / N * n, j = Math.floor(b), fy = smooth(0, 1, b - j), j1 = (j + 1) % n; for (let x = 0; x < N; x++) { const a = x / N * n, i = Math.floor(a), fx = smooth(0, 1, a - i), i1 = (i + 1) % n; v[y * N + x] += k * lerp(lerp(g[j * n + i], g[j * n + i1], fx), lerp(g[j1 * n + i], g[j1 * n + i1], fx), fy) } } }
    Uint32Array.from({ length: N * N }, (_, i) => i).sort((a, b) => v[a] - v[b]).forEach((i, k) => { D[i * 4 + ch] = Math.round(k / (N * N - 1) * 255) }) })
  const t = new T.DataTexture(D, N, N); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t
})()
const between = (says, of, port = '', starboard = '', soft = 0.5, mid = 34) => `float ${says}{ float f = clamp((q.x + 156.0)/51.0 - 0.5, 0.0, 5.0), i = floor(f), u = smoothstep(${(0.5 - soft).toFixed(3)}, ${(0.5 + soft).toFixed(3)}, f - i); int a = int(i), b = int(min(i + 1.0, 5.0)); return mix(mix(${of}[6 + a], ${of}[6 + b], u)${port}, mix(${of}[a], ${of}[b], u)${starboard}, smoothstep(${(-mid).toFixed(1)}, ${mid.toFixed(1)}, q.y)); }`
const COMMON = /* glsl */`
  uniform sampler2D uSoft; uniform vec4 uDrift; uniform vec2 uTorn;
  uniform vec3 uRoom[2], uRim[2]; uniform float uT, uPx, uFew, uCast, uOn, uRun, uHush, uNight, uGlow, uClose, uFine, uLit[12], uLives[12], uShot[${SHOTS}]; uniform int uShots; uniform vec2 uHouse, uGun[${SHOTS}]; uniform vec3 uSun; uniform mat4 uShip, uInv; uniform vec4 uEye, uMorn, uLine[${SHOTS}]; ${WIDE}
  float hash(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x*p.y); }
  float soft(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0 - 2.0*f); return mix(mix(hash(i), hash(i + vec2(1,0)), f.x), mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x), f.y); }
  float softs(vec2 p){ return soft(p)*0.5 + soft(p*2.1 + 17.0)*0.28 + soft(p*4.3 + 41.0)*0.15 + soft(p*8.9 + 73.0)*0.07; }
  float lit(vec2 q){ return uLit[(q.y > 0.0 ? 0 : 6) + int(clamp(floor((q.x + 156.0)/51.0), 0.0, 5.0))]; }
  /** the same without an edge between two of them. side: what a side has of it, starboard and port */
  ${between('districts(vec2 q, vec2 side)', 'uLit', '*side.y', '*side.x')}
  /** how much of her lives there. It is not the same as light: before a side her lamps go down, and she is none the less for it. It ends at the wall between two of them */
  ${between('living(vec2 q)', 'uLives', '', '', 0.03, 4)}
  float house(vec2 q){ return (q.y > 0.0 ? uHouse.x : uHouse.y)*lit(q); }
  float cloud(vec2 p){ p -= uDrift.xy; return texture2D(uSoft, p/1500.0).r*0.66 + texture2D(uSoft, p/420.0 + 0.37).g*0.34; } // how thick the air is there, 0 to 1
  float shade(vec3 w){ return uDrift.z <= 0.0 || uNight > 0.0 || uClose >= 1.0 ? 1.0 : 1.0 - uDrift.z*(1.0 - uClose)*smoothstep(0.42, 0.78, cloud(w.xz + uSun.xz/uSun.y*(34.0 - w.y))); } // the shadows of clouds, some kilometers wide, over the ice and over her
  float morning(vec3 w){ return uNight <= 0.0 ? 0.0 : smoothstep(-uMorn.w, uMorn.w, dot(w.xz, uMorn.xy) + w.y*3.35 - uMorn.z); } // what stands high has it first
  vec3 seat(vec3 v){ float c = cos(uEye.z), n = sin(uEye.z); return vec3(v.x*c - v.z*n, v.y, v.x*n + v.z*c); } // a direction said from where the table is looked at
  float burst(float t){ return t < 0.0 ? 0.0 : (1.0 - exp(-t*45.0))*(exp(-t*4.2) + 0.10*exp(-t*0.9)); }
  // how far a place on the ice is from her side: a round body and a bow that runs out, melted into one line without a corner
  float beside(vec2 q){ vec2 b = abs(q - vec2(-54.0, 0.0)) - vec2(82.0, 24.0); float body = length(max(b, 0.0)) + min(max(b.x, b.y), 0.0) - 32.0, t = clamp((q.x - 40.0)/126.0, 0.0, 1.0), bow = length(q - vec2(40.0 + 126.0*t, 0.0)) - mix(54.0, 5.0, pow(t, 1.7)), h = clamp(0.5 + 0.5*(bow - body)/40.0, 0.0, 1.0); return mix(bow, body, h) - 40.0*h*(1.0 - h); }
  float grain(vec2 p){ return fract(52.9829189*fract(dot(p, vec2(0.06711056, 0.00583715)))) + hash(p*0.71) - 1.0; } // two throws of noise, one step of the screen wide each: a slow fall of light has no edges then
  // the light of her guns on a point of her own frame
  float full(vec3 q, float reach){ float s = 0.0; for(int i = 0; i < ${SHOTS}; i++){ if(i >= uShots) break; float t = uShot[i]; if(t < 0.0 || t > 6.0) continue; vec2 g = uGun[i], d = q.xz - g; float on = g.y == 0.0 ? 1.0 : smoothstep(-46.0, -4.0, d.y*sign(g.y)); s += on*burst(t)/(1.0 + (dot(d, d) + q.y*q.y*0.3)/(reach*reach)); } return s; }
  // the curve of the first page: it keeps the gold gold
  vec3 finish(vec3 c){ float m = max(c.r, max(c.g, c.b)), n = m < 0.6 ? m : 1.0 - 0.4*exp(-(m - 0.6)/0.4*0.92); c *= n/max(m, 1e-4); c = mix(c, vec3(n), smoothstep(1.4, 9.0, m)*0.75); c = mix(c*12.92, 1.055*pow(max(c, 1e-5), vec3(1.0/2.4)) - 0.055, step(0.0031308, c)); c = mix(c, c*c*(3.0 - 2.0*c), 0.42); return mix(vec3(dot(c, vec3(0.3, 0.5, 0.2))), c, 1.10); }
`
// SwiftShader, which draws where there is no graphics card, works out both sides of every `if` and only steps over a loop. So what is dear and seldom wanted stands in one that is gone through once or not at all: ONCE.
export const ONCE = (wanted) => `for(int once = ${wanted} ? 1 : 0; once > 0; once--)`
/** sunOn(m): how much sun comes to this point. m: 1 as three.js softens the edge of a shadow (sixteen points of it), 0 with four, below 0 all of it and nothing asked */
const CAST = /* glsl */`
  float sunOn(int m){ float s = 0.0;
    #if NUM_DIR_LIGHT_SHADOWS > 0
      vec4 c = vDirectionalShadowCoord[0]; c.xyz /= c.w; c.z += directionalLightShadows[0].shadowBias; vec2 n = directionalLightShadows[0].shadowMapSize, g = c.xy*n - 0.5, f = fract(g), a = floor(g) + 0.5; if(c.x < 0.0 || c.x > 1.0 || c.y < 0.0 || c.y > 1.0 || c.z > 1.0) m = -1;
      for(int j = -m; j <= 1 + m; j++) for(int i = -m; i <= 1 + m; i++) s += (i == -m ? 1.0 - f.x : i == 1 + m ? f.x : 1.0)*(j == -m ? 1.0 - f.y : j == 1 + m ? f.y : 1.0)*step(c.z, unpackRGBAToDepth(textureLod(directionalShadowMap[0], (a + vec2(i, j))/n, 0.0)));
      return m < 0 ? 1.0 : s/float((2*m + 1)*(2*m + 1));
    #else
      return 1.0;
    #endif
  }
`
export const LIT_V = '\n#include <common>\n#include <shadowmap_pars_vertex>\n', LIT_F = '\n#include <common>\n#include <packing>\n#include <lights_pars_begin>\n#include <shadowmap_pars_fragment>\n' + CAST
export const GLSL = COMMON
const lit = (o) => new T.ShaderMaterial({ lights: true, toneMapped: false, ...o, uniforms: { ...T.UniformsUtils.clone(T.UniformsLib.lights), ...U } })

// ---------------------------------------------------------------- her
export const M = { ivory: 0, gilt: 1, lacquer: 2, boxes: 3, street: 4, water: 5, lamp: 6, throat: 7, house: 8, slate: 9, green: 10, velvet: 11, iron: 12, steel: 13 }
export const bodyMat = (kind) => lit({
  defines: { ...Object.fromEntries(kind.split(' ').filter(Boolean).map((k) => [k, 1])), ...(U.uFine.value >= 0.6 ? { FINE: 1 } : {}) }, side: kind === 'BLOCK' || kind === 'TREE' ? T.FrontSide : kind === 'PIPE' || kind === 'GUN' ? T.BackSide : T.DoubleSide, shadowSide: T.DoubleSide, // nobody sees a house from inside, nor the far half of a pipe; what is turned (body.js: turn) is wound the other way round
  vertexShader: /* glsl */`attribute float mat, occ;
#if defined(PIPE) || defined(GUN)
 attribute vec2 air; /* how full it is, 0 open, half loaded, 1 ready; the seconds since it fired */
#endif

#ifdef BLOCK
 attribute float of; /* which block a house belongs to, 0 to 1 */
#endif
 varying vec2 vAir; varying vec3 vL, vN, vP; varying vec2 vUV, vAt; varying vec4 vI; varying float vOcc, vLive; flat varying float vMat; ${LIT_V}${COMMON}
    void main(){ vec3 p = position, n = normal; vec2 u = uv; vec4 l = vec4(p, 1.0); vI = vec4(0.0); vAt = p.xz; vAir = vec2(1.0, -1.0);
      #ifdef USE_INSTANCING
        mat4 I = instanceMatrix;
        #ifdef FACING
          vec4 here = modelMatrix*vec4(I[3].xyz, 1.0); vec3 to = transpose(mat3(modelMatrix)*mat3(I))*(cameraPosition - here.xyz); vec2 turned = vec2(to.x < 0.0 ? -1.0 : 1.0, to.z < 0.0 ? -1.0 : 1.0); p.xz *= turned; n.xz *= turned; l.xz = p.xz; /* its two walls stand on the sides the eye is on */
        #endif
        vec3 s2 = vec3(dot(I[0].xyz, I[0].xyz), dot(I[1].xyz, I[1].xyz), dot(I[2].xyz, I[2].xyz)); l = I*l; n = normalize(mat3(I)*(n/s2)); vAt = I[3].xz; vI = vec4(hash(I[3].xz*0.37), p.y*sqrt(s2.y), sqrt(s2.y), sqrt(s2.x));
        #ifdef BLOCK
          vI.x = of; vI.w = hash(I[3].zx*0.61); /* the tiles are the block's, how old they are is the house's */ u = normal.y > 0.7 ? p.xz : vec2(abs(normal.x) > 0.5 ? p.z*sqrt(s2.z) : p.x*sqrt(s2.x), p.y*sqrt(s2.y));
        #endif
        #ifdef PIPE
          u = vec2(p.x, p.y);
        #endif
        #if defined(PIPE) || defined(GUN)
          vAir = air;
        #endif
      #endif
      vL = l.xyz; vN = normalize(mat3(modelMatrix)*n); vUV = u; vMat = mat; vOcc = occ; vLive = 1.0 - (1.0 - uNight)*(1.0 - mix(0.26, 1.0, min(living(vAt), 1.0))*(1.0 - 0.74*uFew)); /* her hull asks again at every point: one face of it lies in two districts */ vec4 worldPosition = modelMatrix*l; vP = worldPosition.xyz; vec3 transformedNormal = normalize(mat3(viewMatrix)*vN);
      #include <shadowmap_vertex>
      gl_Position = projectionMatrix*viewMatrix*worldPosition; }`,
  fragmentShader: /* glsl */`varying vec2 vAir; varying vec3 vL, vN, vP; varying vec2 vUV, vAt; varying vec4 vI; varying float vOcc, vLive; flat varying float vMat; ${LIT_F}${COMMON}
    // rows of windows. Too small to be seen one by one they become the light they give together
    float pane(vec2 g, float some){ float h = hash(floor(g)); if(h < 1.0 - some) return 0.0; vec2 e = clamp((0.5 - abs(fract(g) - vec2(0.50, 0.54)) - vec2(0.16, 0.14))/0.14, 0.0, 1.0); e *= e*(3.0 - 2.0*e); return e.x*e.y*(0.6 + 0.8*fract(h*91.7)); }
    // from close by they are as small as they are, and far along her one light stands for many: never a gray wall
    vec2 many(vec2 g, vec2 w, float some){ vec2 l = max(vec2(0.0), log2(max(w, vec2(1e-5))*2.6)), i = floor(l), a = g/exp2(i); float turn = hash(floor(a*0.5) + 3.0), far = 0.75*some/(1.0 + 0.16*(l.x + l.y));
      a *= vec2(l.x - i.x > 0.3 + 0.4*turn ? 0.5 : 1.0, l.y - i.y > 0.3 + 0.4*fract(turn*57.3) ? 0.5 : 1.0); return vec2(pane(a, far)*1.25, 0.42); } // between two sizes two of them or four become one, here a little sooner and there a little later
    vec2 panes(vec2 uv, vec2 cell, float some){
      #ifdef FINE
        vec2 g = uv/cell*6.0, a = many(g, fwidth(g)*mix(0.62, 1.0, uClose), some); return vec2(mix(some*0.040, a.x, mix(0.40, 1.0, smoothstep(0.0, 0.25, uClose))), a.y); /* on the board a window is less than a point: there they are the light they give together, and a little grain in it. White squares of sixty meters said toy */
      #else
        vec2 g = uv/cell, w = fwidth(g), f = fract(g); float k = clamp(1.5 - 1.5*max(w.x, w.y), 0.0, 1.0), hole = smoothstep(0.16, 0.30, f.x)*smoothstep(0.16, 0.30, 1.0 - f.x)*smoothstep(0.18, 0.32, f.y)*smoothstep(0.10, 0.24, 1.0 - f.y), on = step(1.0 - some, hash(floor(g)))*(0.6 + 0.8*hash(floor(g) + 7.0)); return mix(vec2(mix(some*0.42, on*hole, k), mix(0.42, hole, k)), many(g*6.0, w*6.0, some), min(1.0, uClose/0.6));
      #endif
    }
    float seamed(float x, float every, float w0, float w){ float d = abs(fract(x/every + 0.5) - 0.5)*every; return clamp(0.5 - (d - w0*0.5)/max(w, 1e-4), 0.0, 1.0)*clamp(w0/max(w, 1e-4), 0.0, 1.0); } // w: how much of x lies in one point
    float seam(float x, float every, float w0){ return seamed(x, every, w0, fwidth(x)); }
    void main(){
      vec3 N = normalize(vN), V = normalize(cameraPosition - vP); if(dot(N, V) < 0.0) N = -N;
      float board = 1.0 - smoothstep(0.0, 0.25, uClose); /* from the board her gold is old and her stone is weathered: bright trim round a small thing is a jewel box (strangers, 2026-12-23) */ float m = floor(vMat + 0.5), h = house(vAt)*(1.0 - 0.62*uFew), metal = 0.0, gloss = 0.1, ao = vOcc; vec3 al = vec3(0.86, 0.80, 0.70), em = vec3(0.0), lamp = vec3(1.0, 0.84, 0.62); float grain = soft(vL.xz*0.4 + vL.y*0.3) - 0.5;
      #if defined(TRAM)
        al = vI.x < 0.34 ? vec3(0.74, 0.66, 0.50) : vI.x < 0.60 ? vec3(0.50, 0.07, 0.06) : vI.x < 0.80 ? vec3(0.10, 0.26, 0.42) : vec3(0.08, 0.28, 0.17); em = (m > 8.5 ? al*0.25 : vec3(1.0, 0.86, 0.62)*0.8)*h; /* cream, red, blue and green, and light in every window */
      #elif defined(BLOCK)
        float some = 0.16 + 0.34*hash(vec2(vI.x, 3.0)) + 0.20*uFine*smoothstep(8.0, 16.0, vI.z); vec2 b = panes(vUV + vI.x*37.0, mix(vec2(1.15, 1.25), vec2(0.62, 0.70), uFine), some); // asked for once, for a wall and for a roof
        if(m < 8.5){ al = mix(vec3(0.62, 0.54, 0.46), vec3(0.50, 0.38, 0.34), vI.x)*(1.0 - 0.5*b.y); float tall = smoothstep(6.0, 9.0, vI.z); al = mix(al, vec3(0.055, 0.085, 0.17), tall*0.88); em = mix(lamp, vec3(0.94, 0.95, 0.96), tall)*b.x*(3.4 + 1.2*tall)*(1.0 - 0.90*tall*(1.0 - max(uClose, uFine)))*h + al*lamp*exp(-vUV.y*1.1)*h; } /* a tower is dark glass */
        else{ float hue = fract((vI.w > 0.80 ? vI.w*3.0 : vI.x)*17.0); al = vec3(0.10, 0.125, 0.21); al = mix(al, vec3(0.20, 0.10, 0.085), step(0.55, hue)); al = mix(al, vec3(0.23, 0.18, 0.15), step(0.84, hue)); al = mix(al, vec3(0.09, 0.20, 0.19), step(0.94, hue)); al *= (0.8 + 0.4*fract(vI.x*5.0))*(0.76 + 0.48*vI.w); al = mix(al, vec3(0.115, 0.120, 0.165)*(0.7 + 0.6*vI.x), 0.55*uFine*(1.0 - uClose)); /* from up there roofs are more alike than not */ em = al*lamp*0.10*h; }
      #elif defined(TREE)
        al = mix(vec3(0.10, 0.20, 0.12), vec3(0.24, 0.26, 0.11), hash(floor(vAt))); em = al*lamp*1.1*h;
      #elif defined(PIPE) || defined(GUN)
        if(m < 0.5){ al *= 1.0 + grain*0.12; em = al*lamp*0.10*h; }
        else if(m < 1.5){ al = vec3(1.0, 0.68, 0.28)*mix(1.0, 0.45, board); metal = 1.0; gloss = 0.6; em = al*lamp*0.10*h*(1.0 - 0.65*uClose*(1.0 - uNight)); }
        else{ al = vec3(0.05, 0.02, 0.03); em = lamp*0.10*h; }
      #else
        float along = abs(N.x) > abs(N.z) ? vL.z : vL.x, up = smoothstep(0.75, 0.45, abs(N.y)); vec2 at = vec2(along, vL.y), cell = vec2(1.7, 3.6); float some = 0.30; if(m > 7.5 && m < 8.5){ at = vUV; cell = mix(vec2(1.15, 1.25), vec2(0.62, 0.70), uFine); some += 0.5*hash(vec2(0.0, 3.0)); } else if(m > 2.5){ at.x = vUV.x; cell = vec2(1.55, 2.0); some = 0.44; } else if(m > 1.5){ at = vL.xy + vec2(0.0, 0.6); cell = vec2(1.7, 2.6); some = 0.20; } vec2 b = panes(at, cell, some); // the windows of whatever this is
        if(m < 0.5){ al *= 1.0 + grain*0.12; em = al*lamp*0.10*h; }
        else if(m < 1.5){ al = vec3(1.0, 0.68, 0.28)*mix(1.0, 0.45, board); metal = 1.0; gloss = 0.6; em = al*lamp*0.10*h*(1.0 - 0.65*uClose*(1.0 - uNight)); }
        else if(m < 2.5){ al = vec3(0.085, 0.022, 0.040); gloss = 0.8; float g = seam(vL.y, 5.2, 0.45); al = mix(al, vec3(1.0, 0.68, 0.28), g); metal = g; em = lamp*b.x*1.5*h; float low = smoothstep(1.2, 0.2, vL.y)*(1.0 - smoothstep(0.0, 0.25, uClose)); /* under her guns there is only wall: plates of iron, wet, with rime where the water has run, and here and there a lamp */ if(low > 0.0){ float runs = soft(vec2(along*0.9, vL.y*0.10 + 3.0)), k1 = max(seam(along + floor(vL.y/3.4)*2.3, 7.0, 0.22), seam(vL.y, 3.4, 0.22)); al = mix(al, vec3(0.040, 0.047, 0.066)*(0.65 + 0.8*runs)*(1.0 - 0.45*k1) + vec3(0.10, 0.13, 0.18)*smoothstep(-15.0, -20.5, vL.y + 5.0*(runs - 0.5)), low); metal *= 1.0 - low; gloss = mix(gloss, 0.45, low); em *= 1.0 - 0.75*low; } }
        else if(m < 3.5){ al = mix(vec3(0.86, 0.78, 0.66), vec3(0.34, 0.06, 0.07), b.y*0.8)*mix(1.0, 0.50, board); em = lamp*b.x*3.2*h; }
        else if(m < 4.5){ float g = soft(vL.xz*0.33), q = 0.45 + 1.1*soft(vL.xz*0.085 + 3.0); al = vec3(0.13, 0.11, 0.15); em = vec3(1.0, 0.80, 0.54)*(0.10 + 0.24*pow(soft(vL.xz*0.9), 2.0) + uFine*(1.0 - uClose)*(0.02 + 0.55*seam(vL.x + (vL.y > 13.4 ? 10.8 : vL.y > 10.4 ? 20.8 : 30.8) - 0.6, 8.4, 0.9)))*q*h; /* on the board the lit streets across her are what is seen between the roofs: body.js, BLOCK */ al = mix(al, vec3(0.05, 0.11, 0.06), smoothstep(0.55, 0.7, g)*0.7); em *= 1.0 - 0.6*smoothstep(0.55, 0.7, g); em += lamp*0.7*exp(-vL.z*vL.z*0.9)*h*(1.0 - 0.9*uNight); /* the avenue: one bright thread from stern to bow */ }
        else if(m < 5.5){ al = vec3(0.02, 0.05, 0.10); gloss = 1.0; vec2 q = vL.xz - vec2(-54.0, 0.0); float r = length(q)/15.0; em = lamp*0.55*pow(r, 6.0)*(0.7 + 0.5*soft(vL.xz*1.2))*h + vec3(0.012, 0.045, 0.115); }
        else if(m < 6.5){ em = vec3(1.0, 0.80, 0.50)*9.0; al = vec3(0.0); }
        else if(m < 7.5){ al = vec3(0.05, 0.02, 0.03); em = lamp*0.10*h; }
        else if(m < 8.5){ al = mix(vec3(0.62, 0.54, 0.46), vec3(0.50, 0.38, 0.34), vI.x)*(1.0 - 0.5*b.y); float tall = smoothstep(6.0, 9.0, vI.z); al = mix(al, vec3(0.055, 0.085, 0.17), tall*0.88); em = mix(lamp, vec3(0.94, 0.95, 0.96), tall)*b.x*(3.4 + 1.2*tall)*(1.0 - 0.90*tall*(1.0 - max(uClose, uFine)))*h + al*lamp*exp(-vUV.y*1.1)*h; } /* a tower is dark glass */
        else if(m > 12.5){ al = vec3(0.86, 0.86, 0.83)*(0.86 + 0.2*soft(vL.xy*0.35 + vL.z*0.2)); gloss = 0.25; al *= mix(1.0, 0.34, 1.0 - smoothstep(0.0, 0.25, uClose)); /* from the board it is iron like the rest of her: white said plastic */ } /* the crane at her bow: white paint */
        else if(m > 11.5){ float rime = smoothstep(0.10, 0.75, N.y + 0.7*(soft(vL.xy*0.55 + vL.z) - 0.5)); al = mix(vec3(0.20, 0.235, 0.29)*(0.8 + 0.4*soft(vL.xy*0.23)), vec3(0.80, 0.87, 0.96), rime*mix(0.50, 0.90, smoothstep(0.0, 0.25, uClose))); gloss = 0.35; } /* her anchor: old iron, and rime on all that looks up */
        else { al = vec3(0.15, 0.022, 0.045)*(1.0 - 0.5*uFine)*(1.0 - 0.4*board); em = vec3(0.30, 0.07, 0.045)*h*(1.0 - 0.72*uFine)*(1.0 - 0.45*board); } /* on the board the seats are dark, as they are while somebody plays: bright red with white rows is a circus tent */
      #endif
      // seen from close by she is old: metal that has run, and been polished, and run again
      ${ONCE('uClose > 0.0')} { float around = atan(vN.z, vN.x)*3.0 + vAt.x*1.7; float run = softs(vec2(around*2.6, vL.y*1.9)), spot = softs(vec2(around*0.7, vL.y*0.6) + 7.0); al *= mix(1.0, (0.78 + 0.44*run)*(0.70 + 0.60*spot), (m < 1.5 ? 0.75 : 0.35)*uClose); gloss *= m < 1.5 ? mix(1.0, 0.55 + 0.9*spot, uClose) : 1.0; }
      // and whatever stands on her has floors
      float floors = max(uClose, uFine);
      #if defined(PIPE)
        vec2 g1 = vec2(vUV.x*vI.w*1.3 + vI.x*40.0, vL.y)/vec2(1.7, 6.0)*6.0, w1 = fwidth(g1); ${ONCE('m < 0.5 && uClose > 0.0')} em += lamp*many(g1, w1, 0.13).x*smoothstep(0.75, 0.45, abs(N.y))*1.5*h*uClose; /* not on the board: from there a window is as large as a floor, and a pipe of a kilometer has ten of them */
      #elif !defined(BLOCK) && !defined(TREE) && !defined(GUN)
        if(m < 0.5){ b *= up; al *= 1.0 - (0.50*b.y + 0.20*seam(vL.y, 1.8, 0.05))*floors; em += lamp*b.x*1.6*h*floors; }
      #endif
      float shut = 1.0;
      #ifdef PIPE
        float H = vI.z, r = vI.w, y = vI.y, px = vUV.x, gold = step(0.76, vI.x), air = vAir.x, ready = smoothstep(0.80, 1.0, air), age = vAir.y, slow = 0.82 + 0.18*sin(uT*0.9 + vAt.x*0.03), breath = ready*slow;
        float level = air*1.10 - 0.05 + (1.0 - ready)*smoothstep(0.05, 0.3, air)*0.045*sin(uT*2.1 + vAt.x*0.16), full1 = smoothstep(level + 0.05, level - 0.05, y/H), edge = exp(-pow((y/H - level)*H/2.2, 2.0))*(1.0 - ready)*smoothstep(0.05, 0.3, air);
        float iron = (1.0 - smoothstep(0.0, 0.25, uClose))*(1.0 - full1), dim = mix(mix(0.30, 0.21, iron), 1.0, full1); /* on the board an empty pipe is dark iron, no two alike, blacker at the foot: all of one grey they were read as cardboard */ h = max(h, smoothstep(0.1, 0.5, air)*(0.9 + 0.5*uHush)*(0.55 + 0.45*lit(vAt))*(1.0 - 0.45*uFew));
        if(m < 0.5){ al = mix(vec3(0.90, 0.86, 0.82), vec3(1.0, 0.70, 0.32), gold*(1.0 - 0.93*iron))*(0.86 + 0.28*fract(vI.x*5.0)); al *= mix(mix(vec3(0.62, 0.74, 1.0), vec3(0.60, 0.76, 0.98), iron), vec3(1.0), full1)*dim*mix(1.0, 0.62 + 0.30*hash(vec2(floor(vAt.x/5.3), 9.0)) - 0.34*seam(y - 3.0, 7.5, 2.4), board*full1) /* full, it is lit floor by floor */ *mix(1.0, (0.50 + 1.15*hash(vec2(floor(vAt.x/5.3), sign(vAt.y))) + 0.12*fract(vI.x*23.0)) /* a tower of them is of one tone */*mix(0.45, 1.45, y/H), iron); metal = mix(0.6, 1.0, max(gold, 0.9*iron)); gloss = 0.65; vec3 rooms = floors > 0.0 ? em*mix(0.42, 1.0, uClose)*(1.0 - 0.78*uNight) : vec3(0.0); em *= 1.0 - 0.92*iron; rooms *= 1.0 - 0.92*iron; // whoever keeps them in tune lives in their walls
          al *= 1.0 - 0.20*seam(y, 6.0, mix(0.35, 0.10, uClose)); float wy = fwidth(y), wx = fwidth(px)*r/sqrt(max(1.0 - px*px, 0.02)); ${ONCE('uClose > 0.0')} { float round = asin(clamp(px, -0.99, 0.99))*r; al *= 1.0 - uClose*(0.16*seamed(y, 1.0, 0.035, wy) + 0.10*seamed(round + floor(y)*0.37, 0.9, 0.03, wx) + 0.55*smoothstep(0.30, 0.38, fract(y/6.0)*6.0)*smoothstep(0.66, 0.58, fract(y/6.0)*6.0)*seamed(round, 0.42, 0.18, wx)); } // courses of plates, and over every sixth a row of windows
          em += lamp*mix(0.30, 0.20, iron)*floors*(1.0 - uClose)*seam(y - 1.0, 7.5, 0.5)*step(mix(0.35, 0.72, iron), hash(vec2(mix(vI.x*91.0, floor(vAt.x/5.3), iron), floor(y/7.5))))*h /* a gallery every hundred and fifty meters */ + rooms + al*lamp*(1.4*exp(-y/(0.12*H + 1.0))*(0.15 + 0.85*smoothstep(0.0, 0.4, air)) + (0.20 + 0.18*breath)*full1*mix(1.0, 0.45*ready, uNight) + 0.30*exp(-(H - y)/3.0)*ready)*h + lamp*edge*1.5*h; shut = 1.0 - 0.65*smoothstep(0.60, 1.0, abs(px)); }
        else if(m > 6.5) em = lamp*1.7*breath*h*(1.0 - 0.75*uNight); else { al = mix(al*mix(0.35, 1.0, ready), vec3(0.085, 0.105, 0.145), iron); metal *= 1.0 - iron; em = al*lamp*0.42*ready*h; }
        if(m > 6.5) al = mix(al, vec3(0.12, 0.15, 0.21), iron); // rime lies on the rim of a pipe that is cold
        if(age < -1.01){ float ice1 = clamp(-1.0 - age, 0.0, 1.0), hang = soft(vec2(vAt.x*0.55, y*0.09 + 5.0)), rim1 = smoothstep(0.0, 0.22, ice1*1.25 - 0.55*(1.0 - y/H) - 0.35*hang); al = mix(al, vec3(0.62, 0.80, 0.96)*(0.55 + 0.75*hang), rim1); metal *= 1.0 - rim1; gloss = mix(gloss, 0.9, rim1); em = mix(em, vec3(0.05, 0.13, 0.22)*(0.5 + hang), rim1); } // a Water Boat has been at it: ice over the mouths, hanging down between the pipes, and no light comes through
        if(age >= 0.0) em += (m > 6.5 ? 5.0 : 0.8)*lamp*exp(-age*2.6)*(0.3 + 0.7*y/H);
      #endif
      #ifdef GREAT
        { float y = vI.y, L = vI.z, air = smoothstep(0.80, 1.0, vAir.x), age = vAir.y, wy = fwidth(y); vec2 g = vec2(vUV.x*L, y); bool bore = m > 6.5 && m < 7.5; float bands = seamed(y, 3.1, 0.35, wy), wear = soft(vec2(vUV.x*L*0.5 + vAt.x, y*0.22)), up2 = smoothstep(0.80, 1.05, N.y + 0.35*(wear - 0.5));
          al = mix(vec3(0.052, 0.062, 0.088)*(0.65 + 0.8*wear), vec3(0.34, 0.41, 0.50), 0.45*up2)*(1.0 - 0.45*bands); metal = 0.30; gloss = 0.50; /* black iron in hoops, and snow along the top of it */ if(m < 1.5){ al = mix(vec3(0.11, 0.13, 0.17), vec3(0.62, 0.40, 0.16), air); metal = 0.8; } /* gold only where one is loaded */
          vec2 c = vec2(vUV.x*L/1.3, y/0.9), id = floor(c); float some = step(0.90, hash(id + floor(vAt.x)))*smoothstep(0.42, 0.2, abs(fract(c.x) - 0.5))*smoothstep(0.42, 0.2, abs(fract(c.y) - 0.5))*step(0.13*L, y)*step(y, 0.90*L); em = lamp*some*1.0*h*mix(0.30, 1.0, air); /* who serves it lives on it: a lamp is a house */
          if(bore){ al = vec3(0.010, 0.012, 0.020); metal = 0.0; em = vec3(1.0, 0.52, 0.18)*2.6*air*(0.75 + 0.25*sin(uT*0.9 + vAt.x*0.03)); } if(age >= 0.0) em += (bore ? vec3(1.0, 0.62, 0.26)*8.0 : vec3(1.0, 0.38, 0.12)*1.1*smoothstep(0.55, 1.0, y/L))*exp(-age*1.2);
          if(age < -1.01){ float ice1 = clamp(-1.0 - age, 0.0, 1.0)*smoothstep(0.25, 0.55, wear + 0.35*y/L); al = mix(al, vec3(0.62, 0.80, 0.96)*(0.7 + 0.5*wear), ice1); metal *= 1.0 - ice1; em *= 1.0 - ice1; em += vec3(0.04, 0.10, 0.17)*ice1; } }
      #elif defined(GUN)
        float age = vAir.y, air = smoothstep(0.80, 1.0, vAir.x); al = vec3(1.0, 0.68, 0.28)*mix(1.0, mix(0.42, 1.0, air), board); metal = 1.0; gloss = 0.7; em = al*lamp*(0.16*h + 0.35*air*uHush);
        if(m > 6.5){ al = vec3(0.09, 0.02, 0.03); metal = 0.0; em = vec3(1.0, 0.48, 0.16)*(0.15 + 2.4*air*(0.75 + 0.25*sin(uT*0.9 + vAt.x*0.03)))*(1.0 - 0.88*uNight); } if(age >= 0.0) em += (m > 6.5 ? vec3(1.0, 0.62, 0.26)*8.0 : vec3(1.0, 0.45, 0.15)*0.9*(1.0 - 0.7*uNight))*exp(-age*1.4);
      #endif
      float day = morning(vP), nl = max(dot(N, uSun), 0.0); bool dark = nl <= 0.0 || (uNight > 0.0 && day <= 0.0); float sun = sunOn(dark ? -1 : uClose > 0.0 || uNight > 0.0 ? 1 : 0)*(dark ? 0.0 : 1.0); /* what looks away from the sun, and all of her before the morning has come, does not ask for it */ em *= 1.0 - 0.45*day; vec3 S = mix(vec3(1.0, 0.74, 0.48)*3.4*(1.0 - 0.72*uHush)*(0.30 + 0.70*shade(vP)), vec3(0.80, 0.90, 1.0)*4.6*day, uNight)*sun, sky = mix(vec3(0.17, 0.23, 0.42), mix(vec3(0.040, 0.062, 0.112), vec3(0.080, 0.120, 0.205), uGlow), uNight), ice = mix(vec3(0.10, 0.14, 0.27), mix(vec3(0.014, 0.022, 0.042), vec3(0.060, 0.090, 0.150), uGlow), uNight), amb = mix(ice, sky, N.y*0.5 + 0.5)*ao*shut*(1.0 - 0.35*uHush);
      amb += vec3(0.80, 0.66, 0.62)*0.62*max(dot(N, uRim[0]), 0.0)*ao*shut*(1.0 - uNight) ; // the lit edge of the world, on the side the table is looked at from
      const vec3 KEY = vec3(-0.70, 0.42, 0.578); float key = uNight*pow(max(dot(N, KEY), 0.0), 1.6); amb += vec3(0.42, 0.56, 0.86)*0.95*key*ao*mix(shut, 1.0, 0.5); // before the wall it is what the far ring gives, low from one side: every pipe of her is round by it
      float live = vLive;
      #if !defined(BLOCK) && !defined(TREE) && !defined(PIPE) && !defined(GUN)
        live = m > 11.5 ? mix(0.75, 1.0, vLive) /* which way she goes is seen when all else of her is dark */ : 1.0 - (1.0 - uNight)*(1.0 - mix(0.26, 1.0, min(living(vAt), 1.0))*(1.0 - 0.74*uFew));
      #endif
      S *= live; amb *= live; // where her lamps are out she does not shine in other light either: a dead part of her is nearly as black as the water
      vec3 q = vL; float fl = full(q, 26.0); vec3 F = vec3(1.0, 0.62, 0.28)*fl*3.2;
      vec3 R = reflect(-V, N), env = mix(vec3(0.10, 0.14, 0.30), vec3(0.30, 0.38, 0.62), smoothstep(-0.5, 0.9, R.y))*mix(0.35, 1.0, ao*shut); env += vec3(0.95, 0.70, 0.52)*pow(max(dot(R, uRim[1]), 0.0), 7.0)*0.9*shut; ${ONCE('uNight > 0.0')} { vec3 night = mix(vec3(0.020, 0.030, 0.055), vec3(0.050, 0.075, 0.135), smoothstep(-0.3, 0.6, R.y)), day1 = night*2.2 + vec3(0.80, 0.90, 1.0)*2.0*day*sun*pow(max(dot(R, uSun), 0.0), 6.0); env = mix(env, mix(night, day1, uGlow)*(0.30 + 1.9*smoothstep(0.1, 0.95, dot(R, KEY)))*mix(0.35, 1.0, ao*shut), uNight); } env *= (1.0 - 0.72*uClose*(1.0 - uNight))*live; /* the board's sky is brighter than a night is */ env += lamp*0.25*h*(1.0 - 0.6*uClose*(1.0 - uNight))*(1.0 - 0.8*uNight)*(1.0 - smoothstep(-0.2, 0.4, R.y))*(1.0 - day);
      vec3 dif = al*(1.0 - metal)*(S*nl + amb + F), spec = mix(vec3(0.04 + 0.4*pow(1.0 - max(dot(N, V), 0.0), 5.0)), al, metal)*(env + S*(pow(max(dot(R, uSun), 0.0), mix(8.0, 40.0, gloss))*1.6 + nl*0.35*metal) + F*0.5)*max(gloss, metal);
      gl_FragColor = vec4(finish(dif + spec + em*mix(1.0, 0.8, 1.0 - ao)), 1.0); }`,
})
/** her lamps: one point of light each, never smaller than one can see */
export const lampMat = () => new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, toneMapped: false, blending: T.AdditiveBlending,
  vertexShader: `attribute float k; varying float vK; varying vec3 vC; ${COMMON} void main(){ vec4 v = modelViewMatrix*vec4(position, 1.0); vC = vec3(1.0, 0.92, 0.78); float px = uPx*0.9/-v.z, size = max(px, mix(1.25, 1.7, uClose)); gl_PointSize = size; vK = k*mix(0.22 + 1.5*pow(hash(position.xz*0.37 + position.y), 4.0), 1.0, smoothstep(0.0, 0.25, uClose)) /* from the board no two lamps are alike: all of one brightness they were glitter */ *(0.86 + 0.14*sin(uT*1.7 + position.x*3.0 + position.z*5.0))*house(position.xz)*min(1.0, px*px/(size*size) + 0.35)*(1.0 - 0.4*morning((modelMatrix*vec4(position, 1.0)).xyz)); v.xyz *= 0.996; gl_Position = projectionMatrix*v; }`,
  fragmentShader: 'varying float vK; varying vec3 vC; void main(){ vec2 q = gl_PointCoord - 0.5; gl_FragColor = vec4(vC*vK*exp(-dot(q, q)*9.0), 1.0); }' })

// ---------------------------------------------------------------- the floor: the ring of ice she lies in (../her/ring.js), in this ship's light. It is a grey blue of the middle, so that what is painted on the cells is read before it and the lane astern of her is black against it
export function ice() {
  const m = new T.Mesh(new T.PlaneGeometry(9000, 9000).rotateX(-Math.PI / 2), lit({
    vertexShader: `varying vec3 vP; ${LIT_V} void main(){ vec4 worldPosition = modelMatrix*vec4(position, 1.0); vP = worldPosition.xyz; vec3 transformedNormal = normalMatrix*normal;
      #include <shadowmap_vertex>
      gl_Position = projectionMatrix*viewMatrix*worldPosition; }`,
    fragmentShader: /* glsl */`varying vec3 vP; ${LIT_F}${COMMON}${RINGED}
      void main(){ vec2 p = vP.xz; vec2 e0 = p - uEye.xy; float far = length(vec2(dot(e0, vec2(cos(uEye.z), sin(uEye.z)))*0.8, dot(e0, vec2(-sin(uEye.z), cos(uEye.z)))))*434.0/uEye.w; vec3 q = (uInv*vec4(vP, 1.0)).xyz; float off = beside(q.xz);
        off -= (1.0 - smoothstep(0.0, 0.25, uClose))*8.4*smoothstep(-142.0, -128.0, q.x)*smoothstep(126.0, 104.0, q.x); /* from the foot of the wall under her quay: body.js */ vec4 ring = ringed(vP, 4.5 - off, smoothstep(mix(uPress.y, uPress.x, smoothstep(-24.0, 24.0, q.z)), -4.0, off)); float light = ring.g*5.4;
        vec2 way = (uInv*vec4(uSun, 0.0)).xz/uSun.y*110.0 + 1e-4, a0 = (vec2(-200.0, -90.0) - q.xz)/way, b0 = (vec2(200.0, 90.0) - q.xz)/way, in0 = min(a0, b0), out0 = max(a0, b0); bool over = min(out0.x, out0.y) >= max(max(in0.x, in0.y), 0.0) && max(in0.x, in0.y) <= 1.0; /* her shadow is asked for only where the way to the sun goes over her: it is a third of what the ice costs */
        float sun = mix(1.0, sunOn(over ? 1 : -1), uCast)*(0.55 + 0.45*shade(vP));
        vec3 col = ring.rgb*(vec3(1.0, 0.86, 0.76)*0.34*sun*(1.0 - 0.75*uHush) + vec3(0.15, 0.21, 0.33)*(1.0 - 0.30*uHush));
        // her windows on the ice beside her
        vec3 warm = vec3(1.0, 0.82, 0.60); float o0 = max(off, 0.0), rows = 1.0; if(uFine > 0.5 && o0 < 70.0) rows = 0.30 + 1.15*soft(vec2(q.x*0.42, o0*0.05))*(0.5 + soft(vec2(q.x*0.09, o0*0.02 + 7.0))); // not one lamp but the windows of a hundred streets, each drawn out on the ice
        col += warm*light*uOn*(0.20*exp(-o0/(uFine > 0.5 ? 10.0 : 13.0))*rows + 0.03*exp(-o0/46.0))*districts(q.xz, uHouse)*(1.0 - 0.45*uFew);
        // where a side has gone, the ice is gone: black water, a torn white edge, and it closes again
        float open = ring.a; ${ONCE('uShots > 0')} { float torn = 0.0, n = softs(p/14.0) - 0.5; for(int i = 0; i < ${SHOTS}; i++){ if(i >= uShots) break; float t = uShot[i]; if(t < 0.0 || t > 14.0) continue; vec4 L = uLine[i]; vec2 b = L.zw - L.xy; float len = length(b); b /= max(len, 1e-3); vec2 r = p - L.xy; float x = dot(r, b), y = abs(dot(r, vec2(-b.y, b.x))), front = len*(1.0 - exp(-t*5.0)); float e = max(max(y - 25.6, x - front - 22.0), 20.0 - x) + n*9.0; open = max(open, smoothstep(3.0, -3.0, e)*(1.0 - smoothstep(5.0, 13.0, t + n*3.0))); torn = max(torn, exp(-abs(e)*0.30)*exp(-t*0.45)); }
        torn *= 1.0 - open*0.8; open = mix(ring.a, open, uLaneOf.w); /* on a card the ice under a shot stays */ col += vec3(0.50, 0.62, 0.85)*torn*0.55; }
        vec2 sg = p/11.0, si = floor(sg); float st = hash(si); vec2 so = fract(sg) - 0.5 - 0.6*(vec2(hash(si + 3.1), hash(si + 9.7)) - 0.5); vec3 deep = vec3(0.0016, 0.0026, 0.0070) + vec3(0.60, 0.70, 0.90)*step(0.88, st)*exp(-dot(so, so)*150.0)*(st - 0.86)*2.6; /* the ring is thin: under it is night */ col = mix(col, deep, open*0.97);
        float fl = full(q, 55.0); col += vec3(1.0, 0.50, 0.17)*light*fl*(0.30 - 0.22*open);
        col *= 1.0 - 0.60*smoothstep(260.0, 720.0, far); gl_FragColor = vec4(finish(col) + grain(gl_FragCoord.xy)*1.2/255.0, 1.0); }` }))
  const size = new T.Vector2(); m.onBeforeRender = (R, scene, cam) => { ready(R, U.uFine.value < 0.5); R.getDrawingBufferSize(size); U.uPx.value = cam.projectionMatrix.elements[5] * size.y / 2 } // whoever asks for it is a light, and lights are drawn after what is solid
  m.position.y = ICE; m.receiveShadow = true; m.frustumCulled = false; m.renderOrder = 2; return m // after her: what she hides of the ice is not worked out
}

/** Corners that are the same are kept once: a corner is worked out for every triangle it is named in, and on a ship of a quarter of a million triangles that is most of the work of a picture */
export function weld(g) {
  const l = Object.entries(g.attributes), n = g.attributes.position.count, seen = new Map(), index = new Uint32Array(n), keep = []
  for (let i = 0; i < n; i++) { let key = ''; for (const [, a] of l) for (let j = 0; j < a.itemSize; j++) key += `${Math.round(a.array[i * a.itemSize + j] * 1e4)},`; let k = seen.get(key); if (k === undefined) { seen.set(key, k = keep.length); keep.push(i) } index[i] = k }
  for (const [name, a] of l) { const b = new Float32Array(keep.length * a.itemSize); keep.forEach((i, k) => { for (let j = 0; j < a.itemSize; j++) b[k * a.itemSize + j] = a.array[i * a.itemSize + j] }); g.setAttribute(name, new T.BufferAttribute(b, a.itemSize)) }
  g.setIndex(new T.BufferAttribute(index, 1)); return g
}
