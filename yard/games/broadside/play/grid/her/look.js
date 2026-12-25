// look.js: what the two great ships and the ring share: the light, a few numbers, and the words of their shaders.
import * as T from 'three'
import { LIGHT } from '../pieces/palette.js'
import { HERS, HIS } from './line.js'
import { own as scars } from './scars.js'

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t) }
export const rng = (a) => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }
/** how high the ring lies under the cells; into how many parts a great ship can lose; how many shots are seen at once */
export const ICE = -20, LIGHTS = 12, SHOTS = 36
export const SUN = new T.Vector3(...LIGHT.from).normalize()
export const U = {
  uT: { value: 0 }, uSun: { value: SUN }, uCast: { value: 1 }, uHush: { value: 0 }, // how far all of it holds its breath
  uHers: { value: new T.Matrix4() }, uHis: { value: new T.Matrix4() }, uThere: { value: new T.Vector2() }, // from the world into her frame and into his; 1 for who is there
  uEye: { value: new T.Vector4(0, 0, 0, 434) }, // the middle of the picture, which way is right in it, and how much of the board it shows
  uRim: { value: [new T.Vector3(), new T.Vector3()] }, // from where a little light comes back, as it lies from where the table is looked at
}
/** what each great ship has of its own: which of its twelve parts still stand (six to starboard from the stern, then six to port), its shots: how many places are in use, the seconds since each (below 0: none) and where on it; how hard its engines burn; uEng: of each of them where it hangs, and what of it still burns (lives.js); uDark: 1 when any part of it is out; uEnd: when it is lost, where along it it was struck, and how far from there all of it is out; uBreak: where along it it broke, twice, and how hot the torn ends still are, from 1 to 0 (wreck.js); uBay: of each bay how far it is shot out, how hot it still is in there, whether its armor throws something off just now, and how far the light in it is turned up */
/** uHot: of each bay whether what fires there strikes her with this End turn, uRam: the same of its bow, uArm: of an arm (../board/sight.js, heat); from 0 to 1 */
export const ownU = () => ({ uHot: { value: new Float32Array(6) }, uRam: { value: 0 }, uArm: { value: 0 }, uLives: { value: new Float32Array(LIGHTS).fill(1) }, uShots: { value: 0 }, uShot: { value: new Float32Array(SHOTS).fill(-1) }, uGun: { value: Array.from({ length: SHOTS }, () => new T.Vector2()) }, uRun: { value: 0 }, uEng: { value: Array.from({ length: 8 }, () => new T.Vector2(1e5, 1)) }, uDark: { value: 0 }, uCold: { value: 0 }, uEnd: { value: new T.Vector2() }, uBreak: { value: new T.Vector3(1e5, 1e5, 0) }, uBay: { value: Array.from({ length: 6 }, () => new T.Vector4()) }, ...scars() })

export const GLSL = /* glsl */`
  uniform float uT, uHush, uCast; uniform vec3 uSun, uRim[2]; uniform mat4 uHers, uHis; uniform vec2 uThere; uniform vec4 uEye;
  float hash(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x*p.y); }
  float soft(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0 - 2.0*f); return mix(mix(hash(i), hash(i + vec2(1,0)), f.x), mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x), f.y); }
  float softs(vec2 p){ return soft(p)*0.5 + soft(p*2.1 + 17.0)*0.28 + soft(p*4.3 + 41.0)*0.15 + soft(p*8.9 + 73.0)*0.07; }
  ${HERS.glsl('besideHer')} ${HIS.glsl('besideHim')} // how far a place is from her side, and from his: line.js
  vec3 finish(vec3 c){ float m = max(c.r, max(c.g, c.b)), n = m < 0.6 ? m : 1.0 - 0.4*exp(-(m - 0.6)/0.4*0.92); c *= n/max(m, 1e-4); c = mix(c, vec3(n), smoothstep(1.4, 9.0, m)*0.75); c = mix(c*12.92, 1.055*pow(max(c, 1e-5), vec3(1.0/2.4)) - 0.055, step(0.0031308, c)); c = mix(c, c*c*(3.0 - 2.0*c), 0.42); return mix(vec3(dot(c, vec3(0.3, 0.5, 0.2))), c, 1.10); }
`
/** what only a great ship asks for */
export const GREAT = /* glsl */`uniform float uLives[${LIGHTS}], uShot[${SHOTS}]; uniform int uShots; uniform vec2 uGun[${SHOTS}];
  /** how much of it still stands there: it ends at the wall between two parts */
  float living(vec2 q){ float f = clamp((q.x + 156.0)/51.0 - 0.5, 0.0, 5.0), i = floor(f), u = smoothstep(0.47, 0.53, f - i); int a = int(i), b = int(min(i + 1.0, 5.0)); return mix(mix(uLives[6 + a], uLives[6 + b], u), mix(uLives[a], uLives[b], u), smoothstep(-4.0, 4.0, q.y)); }
  float burst(float t){ return t < 0.0 ? 0.0 : (1.0 - exp(-t*45.0))*(exp(-t*4.2) + 0.10*exp(-t*0.9)); }
  /** the light of its guns on a point of its own frame */
  float full(vec3 q, float reach){ float s = 0.0; for(int i = 0; i < ${SHOTS}; i++){ if(i >= uShots) break; float t = uShot[i]; if(t < 0.0 || t > 6.0) continue; vec2 g = uGun[i], d = q.xz - g; s += smoothstep(-46.0, -4.0, d.y*sign(g.y))*burst(t)/(1.0 + (dot(d, d) + q.y*q.y*0.3)/(reach*reach)); } return s; }
`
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
// SwiftShader, which draws where there is no graphics card, works out both sides of every `if` and only steps over a loop. So what is dear and seldom wanted stands in one that is gone through once or not at all: ONCE.
export const ONCE = (wanted) => `for(int once = ${wanted} ? 1 : 0; once > 0; once--)`
