// scars.js: every wound a run has left on her, at its place, for the page after it (../board/after.js). What was mended is a plate of bare steel welded over it, with the bead round it. What was not is one torn dark hole: the plate stands up along the side of the light, and a few of her frames end in it, no two the same way, for a row of them would be a pattern or a window (the lead, 2026-12-23). The one that killed her burns, at its torn edge and deep inside.
// They are part of what she is painted with (steel.js), so they lie on whatever is there, and go along with the pieces when she is broken.
import * as T from 'three'
import { BAYS } from './line.js'
import { clamp, SUN } from './look.js'

/** so many are drawn */
export const MOST = 40
const LONG = 188
/** how large one is that took n of her hull, or has that much of it left to mend */
export const sized = (n) => 7.5 + 4.2 * Math.sqrt(n)
/** One that took n of her hull at x0, z0 in her own frame, k others being there already: beside them, on her hull, and how large. line: how wide she is where */
export function torn(x0, z0, n, k, line) { const a = k * 2.4 + 0.7, far = k ? 15 * Math.sqrt(k) : 0, r = sized(n), x = clamp(x0 + Math.cos(a) * far * 1.5, -LONG + r, LONG - r), wide = Math.max(6, line(x) - r * 0.6); return { x, z: clamp(z0 + Math.sin(a) * far * 0.9, -wide, wide), r } }
/** Where on her, in her own frame, each of them is, and how large: list as ../shadow/wounds.mjs gives it: [{ n, at: [ahead, beside] in cells, bay }]. Several at one place lie beside each other. */
export function placed(list, line) {
  const had = new Map()
  return list.map(({ n, at: [ahead, beside], bay }) => {
    const b = BAYS[bay], end = !b && Math.abs(ahead) > 3, key = b ? `b${bay}` : end ? `e${Math.sign(ahead)}` : `${ahead} ${beside}`, k = had.get(key) ?? 0; had.set(key, k + 1)
    const x0 = b ? clamp(ahead * 50, b.x - 26, b.x + 26) : end ? Math.sign(ahead) * 158 : ahead * 46, z0 = b ? b.s * 40 : end ? beside * 16 : beside * 26; return torn(x0, z0, n, k, line)
  })
}
/** From which of them on they are open: the last ones, so many that they make up what is missing of her hull. All before them were mended. */
export function openFrom(list, missing) { let i = list.length; for (let n = 0; i > 0 && n < missing; ) n += list[--i].n; return i }
/** what the paint asks for. uScars: how many, and from where the light comes over her, along her and across; uScar: of each where it is (x, z), how large, and a number of its own, with 64 more for one that burns and 128 for one that is mended. In a fight uScars says how many below 0, and what a number has behind the point is how hot that one still is */
export const own = () => ({ uScars: { value: new T.Vector3() }, uScar: { value: new Float32Array(MOST * 4) } })
const light = (turn) => { const c = Math.cos(turn), n = Math.sin(turn), l = Math.hypot(SUN.x, SUN.z); return [(SUN.x * c + SUN.z * n) / l, (SUN.z * c - SUN.x * n) / l] }
/** in a fight: holes: [{ x, z, r, hot: 0 to 1 }]. near: 0 to 1, she lies under the crane and one looks at her from close by: there they are drawn fine, as on the last page, and are smaller; what tells at the size of a fight was a coat of patches there (the lead, 2026-12-25) */
export function fresh(uni, holes, turn, near = 0) { const all = holes.slice(-MOST), k = 1 - 0.4 * near; uni.uScars.value.set(near ? all.length : -all.length, ...light(turn)); all.forEach(({ x, z, r, hot }, i) => uni.uScar.value.set([x, z, r * k, i + 1 + 0.98 * hot], i * 4)) }
export function put(uni, places, { open = 0, burns = -1 } = {}, turn = 0) { const from = Math.max(0, places.length - MOST); uni.uScars.value.set(places.length - from, ...light(turn)); places.slice(from).forEach(({ x, z, r }, i) => uni.uScar.value.set([x, z, r, i + 1 + (i + from === burns ? 64 : i + from < open ? 128 : 0)], i * 4)) }
export const GLSL = /* glsl */`uniform vec3 uScars; uniform vec4 uScar[${MOST}];
  /** how far out of a hole this lies: 1 at its edge, which has eight straight sides, each corner at a distance of its own */
  float torn1(vec2 d, float r, float n){ float a = atan(d.y, d.x)/0.7853982 + 4.0, i = floor(a); vec2 c = vec2(hash(vec2(mod(i, 8.0), n)), hash(vec2(mod(i + 1.0, 8.0), n)))*0.62 + 0.62; c *= r; float p = (i - 4.0)*0.7853982, q = p + 0.7853982; vec2 A = c.x*vec2(cos(p), sin(p)), B = c.y*vec2(cos(q), sin(q)), e = B - A; return dot(d, vec2(e.y, -e.x))/dot(A, vec2(e.y, -e.x)); }
  /** her frames that end in a hole, three of them: 0 none here, 1 one of them, 2 the side of it that has the light */
  float frame1(vec2 d, float n){ float is = 0.0; for(int j = 0; j < 3; j++){ float k = float(j), a = 6.28*hash(vec2(n, 3.0)) + 2.2*k + 0.7*hash(vec2(n, k + 5.0)); vec2 u = vec2(cos(a), sin(a)); float p = dot(d, u), q = dot(d, vec2(-u.y, u.x)) + 0.5*hash(vec2(n, k + 11.0)) - 0.25, w = 0.075; if(abs(q) < w && p > 0.05 + 0.4*hash(vec2(n, k + 17.0)) + 0.8*abs(q)) is = q*dot(vec2(-u.y, u.x), uScars.yz) > 0.02 ? 2.0 : 1.0; } return is; }
  /** a plate that is welded on: how far out of its edge this lies, in her own measure, and how far along that edge */
  vec2 plate1(vec2 d, float r, float n){ float a = 0.6*hash(vec2(n, 2.0)) - 0.3; vec2 e = vec2(d.x*cos(a) + d.y*sin(a), d.y*cos(a) - d.x*sin(a)), h = r*vec2(1.1 + 0.35*hash(vec2(n, 4.0)), 0.8 + 0.25*hash(vec2(n, 6.0))), b = abs(e) - h, s = vec2(hash(vec2(n, 8.0)) > 0.5 ? 1.0 : -1.0, hash(vec2(n, 9.0)) > 0.5 ? 1.0 : -1.0); float cut = (dot(e, s) - h.x - h.y + 0.55*r)*0.7071, o = max(max(b.x, b.y), cut); return vec2(o, o == cut ? dot(e, vec2(s.x, -s.y))*0.7071 : b.x > b.y ? e.y : e.x); }
`
/** c: her color there, dark or not. PART: what stands on her has holes, and no plate was ever put on it */
export const PAINT = ({ space, fire, hot, steel }) => /* glsl */`for(int i = 0; i < ${MOST}; i++){ if(i >= int(abs(uScars.x))) break; vec4 s = uScar[i]; vec2 d = vL.xz - s.xy; if(dot(d, d) > 9.0*s.z*s.z) continue; float n = floor(mod(s.w, 64.0));
        if(s.w > 128.0){
          #ifndef PART
            if(k < 2.5){ vec2 p = plate1(d, s.z, n); float bead = 0.75 + 0.4*abs(sin(p.y*1.7)); c = abs(p.x) < bead ? mix(line*0.5, line, sun) : p.x < 0.0 ? tone(${steel}, N, uSun, sun) : p.x < 3.2 ? c*0.62 : c; }
          #endif
          continue; }
        bool burns = s.w > 64.0, far = uScars.x < 0.0; float g = far ? 0.55 : 1.0, heat = burns ? 1.0 : fract(s.w), t = mix(0.34, 0.7, heat)*(piece((vL.xz*0.21 + vL.y*0.04)*g + n) - 0.5), o = torn1(d, s.z, n) + t, w = torn1(d, s.z*1.6, n + 40.0), f = far ? 0.0 : frame1(d/s.z, n); // its edge is in tatters. In a fight she is seen from far off: larger pieces, and no frames, for there they were only litter
        if(o < 1.0){ float h = piece(vL.xz*0.13*g + n*3.1), in1 = 1.0 - o; if(burns) c = f > 0.5 && o > 0.3 ? ${space} : h < in1 - 0.24 ? ${fire} : h < 1.25*in1 - 0.12 ? ${hot}*0.62 : o > 0.90 && h > 0.45 ? ${hot} : ${space}; // deep inside it burns, in pieces, and its edge is hot here and there
          else if(heat > 0.0 && o < 0.75*heat + 0.3*(h - 0.5)) c = o < 0.75*heat + 0.3*(h - 0.5) - 0.17 ? ${fire} : uLine*0.8; // struck just now: one hot heart, that goes back into it and out
          else c = f > 0.5 ? line*(f > 1.5 ? 0.62 : 0.30) : torn1(d + uScars.yz*s.z*0.14, s.z, n) + t > 1.0 ? line*0.20 /* the light falls in on the other side */ : ${space}; }
        else if(torn1(d - uScars.yz*s.z*0.2, s.z*1.08, n) + t < 1.0) { float h = piece(vL.xz*0.17*g + n*3.1); c = h > 1.0 - 0.6*heat ? ${fire} : burns ? ${hot}*0.62 : h > 1.0 - 1.4*heat ? uLine : line; } // the plate that stands up
        else if(w < 1.0) c *= 0.5; }`
