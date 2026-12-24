// plume.js: what stands for a while where a ship was. The ice and the sea under it go up in one column, are lit once from inside by what did it, and take their time coming down: nothing of that height falls fast.
// It is a body of air and not a picture of one: the card walks through it, a few steps for each point of the page, and only while it stands.
import * as T from 'three'
import { ONCE } from '../organ/look.js'
import { Quads } from './light.js'

/** how long one stands, by how much of a side it was: 0 one gun, 1 a whole side */
export const STANDS = (k) => 1.8 + 2.6 * k
export class Plumes extends Quads {
  constructor({ n = 6, steps = 22 } = {}) {
    // aA: where it stands and how high it goes; aB: how old, how long it stands, which one it is, how warm the light is that did it; aC: how much of a side it was
    super(n, 'vec3 right = normalize(vec3(viewMatrix[0][0], 0.0, viewMatrix[2][0])), up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]); vP = vec3(0.0, 0.30, 0.0) + right*v.x*0.80 + up*v.y*0.84; vA = aA; gl_Position = projectionMatrix*viewMatrix*vec4(aA.xyz + vP*aA.w, 1.0);', '', 8)
    const own = 'varying vec3 vP; varying vec4 vA;', m = this.material; m.uniforms.uSun = { value: new T.Vector3(-0.5, 0.4, -0.6) }; m.vertexShader = own + m.vertexShader; m.fragmentShader = /* glsl */`${own} varying vec2 v; varying vec4 vB, vC; uniform vec3 uSun;
      float hash(vec3 p){ p = fract(p*0.3183099 + vec3(0.11, 0.17, 0.13)); p *= 17.0; return fract(p.x*p.y*p.z*(p.x + p.y + p.z)); }
      float soft(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.0 - 2.0*f); return mix(mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x), mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x), mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
      float t, top, down;
      /** how thick it is there. A column and the jets round it, each as high as it can, leaning outwards; it comes down in threads, from its heads. Outside of it and deep in it its roughness is not worked out (ONCE: ../organ/look.js) */
      float column(vec3 p){ float r = length(p.xz), wide = 0.105 + 0.20*pow(max(p.y, 0.0), 0.75)*(0.5 + 0.5*top), rough = mix(1.7, 2.6, down), less = down*(0.25 + 1.6*p.y) + rough*0.5, k = 0.0;
        ${ONCE('(wide - r)*8.0 > less - rough')} { vec2 way = p.xz/max(r, 1e-3); float jet = soft(vec3(way*2.3, vB.z*7.0))*0.55 + soft(vec3(way*5.5, vB.z*3.0))*0.45, high = top*mix(0.30 + 0.95*jet, 1.0, smoothstep(0.10, 0.02, r)), in0 = min((wide - r)*8.0, (high - p.y)*4.5) - less; k = in0 > 0.6 ? 1.0 : 0.0;
          for(int more = in0 > -rough && in0 <= 0.6 ? 1 : 0; more > 0; more--) { vec3 q = vec3(p.x*7.5, p.y*mix(5.0, 1.6, down) - t*1.1*exp(-t*0.7) + down*down*2.2, p.z*7.5) + vB.z*13.0; k = clamp((in0 + (soft(q)*0.54 + soft(q*2.3 + 5.0)*0.29 + soft(q*5.3 + 9.0)*0.17)*rough)*1.7, 0.0, 1.0); } }
        return k; }
      /** Its foot: snow that runs out over the ice, low, and lies down again */
      float foot(vec3 p){ float r = length(p.xz), out1 = 0.12 + 0.50*(1.0 - exp(-t*1.4)), k = 0.0;
        ${ONCE('p.y < 0.12 && r < out1*1.02')} { vec3 q = vec3(p.x*9.0, p.y*9.0 - t*0.3, p.z*9.0) + vB.z*5.0; float n = soft(q)*0.60 + soft(q*2.4 + 5.0)*0.40 - 0.5, high = 0.10*smoothstep(out1, out1*0.62, r)*(0.45 + 0.55*smoothstep(0.0, out1*0.8, r)); k = clamp(((high - p.y)*12.0 + n*1.9 + 0.10 - t*0.27)*1.2, 0.0, 1.0)*smoothstep(out1*1.02, out1*0.86, r)*vC.x; }
        return k; }
      float thick(vec3 p){ return max(column(p), foot(p)); }
      vec3 c; float a; vec3 tone;
      void walk(vec3 eye, vec3 d, float from, float to, int n, float j){ float s = (to - from)/float(n); for(int i = 0; i < n; i++){ vec3 at = eye + d*(from + s*(float(i) + 0.5 + 0.7*(j - 0.5))); float k = thick(at); ${ONCE('k >= 0.01')} { float lit = exp(-(thick(at + uSun*0.045) + thick(at + uSun*0.11) + thick(at + uSun*0.20))*1.05)*(0.55 + 0.45*clamp(at.y*2.2, 0.0, 1.0)); vec3 q = mix(vec3(0.075, 0.115, 0.31), vec3(1.0, 0.90, 0.90), lit) + tone*exp(-t*2.3)*2.4*exp(-length(at - vec3(0.0, 0.12, 0.0))*3.0); float da = (1.0 - exp(-k*s*34.0))*(1.0 - a); c += q*da; a += da; } if(a > 0.97) break; } }
      void main(){ t = vB.x; top = 1.0 - exp(-t*3.6); down = clamp((t/vB.y - 0.30)/0.66, 0.0, 1.0); c = vec3(0.0); a = 0.0; tone = mix(vec3(0.40, 0.66, 1.0), vec3(1.0, 0.62, 0.30), vB.w); vec3 eye = (cameraPosition - vA.xyz)/vA.w, d = normalize(vP - eye); d.y = min(d.y, -0.05);
        float j = fract(52.9829189*fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))), A = dot(d.xz, d.xz), B = dot(eye.xz, d.xz), C = dot(eye.xz, eye.xz) - 0.13, D = B*B - A*C, low = (0.12 - eye.y)/d.y; // through the column only where it stands, and then through the low air over the ice
        if(D > 0.0){ float from = max((-B - sqrt(D))/A, (1.05 - eye.y)/d.y), to = min((-B + sqrt(D))/A, low); if(to > from) walk(eye, d, from, to, ${steps}, j); } walk(eye, d, low, -eye.y/d.y, ${steps >> 2}, j);
        float gone = 1.0 - smoothstep(0.55, 1.0, t/vB.y); if(a*gone < 0.006) discard; gl_FragColor = vec4(c, a)*gone; }`; m.needsUpdate = true
  }
  /** at [x, y, z], `high` units high, `age` seconds after it began. k: how much of a side it was */
  stand([x, y, z], high, age, k, seed, warm) { this.put([x, y, z, high], [age, STANDS(k), seed, warm ? 1 : 0], [k, 0, 0, 0]) }
}
