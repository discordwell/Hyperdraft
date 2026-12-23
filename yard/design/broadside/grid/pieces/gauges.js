// gauges.js: the one picture of the wall that is taken from close by. Every gun has a gauge that goes to forty, and in all her fights its needle has stood at one: there the glass is worn. Now all of them go round.
// They stand in rows on a wall of iron, more of them than one can count, and each knows only the seconds since the order. One picture of a face is painted once; the needles, the glass and the iron are drawn.
import * as T from 'three'
import { GLSL, smooth } from '../organ/look.js'

const ROWS = 5, LONG = 26, STEP = 2.5
/** the angle of a number on the face, from straight up, clockwise */
const TURN = 135 * Math.PI / 180, n = 1024
function paint(c) {
  const g = c.getContext('2d'), m = n / 2, on = (v, r) => { const a = -TURN + 2 * TURN * v / 40; return [m + Math.sin(a) * r * m, m - Math.cos(a) * r * m] }; g.fillStyle = '#fff'; g.fillRect(0, 0, n, n); g.strokeStyle = g.fillStyle = '#000'
  for (let v = 0; v <= 40; v++) { const big = v % 10 === 0, half = v % 5 === 0; g.lineWidth = big ? 15 : half ? 9 : 5; g.beginPath(); g.moveTo(...on(v, 0.70)); g.lineTo(...on(v, big ? 0.56 : half ? 0.61 : 0.645)); g.stroke() }
  g.lineWidth = 6; g.beginPath(); g.arc(m, m, 0.70 * m, -Math.PI / 2 - TURN, -Math.PI / 2 + TURN); g.stroke(); g.textAlign = 'center'; g.textBaseline = 'middle'
  for (const v of [0, 10, 20, 30, 40]) { g.font = `700 ${v === 40 ? 158 : 118}px "Barlow Condensed", "Arial Narrow", sans-serif`; g.fillText(v, ...on(v, v === 40 ? 0.835 : 0.83)) } g.font = '600 62px "Barlow Condensed", "Arial Narrow", sans-serif'; g.fillText('LOAD', m, m * 1.36)
}
/** the picture of a face. Its letters may still be on their way: then it is painted again when they are there */
function face() {
  const c = document.createElement('canvas'); c.width = c.height = n; paint(c); const t = new T.CanvasTexture(c); t.anisotropy = 8; t.colorSpace = T.NoColorSpace; document.fonts?.load('700 100px "Barlow Condensed"').then(() => { paint(c); t.needsUpdate = true }, () => {}); return t
}
/** { scene, cam, at(s) }: s: the seconds since the order. They begin one after the other, from the near ones outwards, and stop one after the other against the pin at forty */
export function gauges() {
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(34, 1, 0.1, 200), own = { uS: { value: 0 }, uFace: { value: face() } }, many = ROWS * LONG, g = new T.InstancedBufferGeometry(), q = new T.PlaneGeometry(STEP, STEP); g.index = q.index; g.setAttribute('position', q.attributes.position); g.instanceCount = many
  const A = new Float32Array(many * 3); for (let i = 0; i < many; i++) A.set([(i % LONG) * STEP, (Math.floor(i / LONG) - 2) * STEP, i], i * 3); g.setAttribute('aA', new T.InstancedBufferAttribute(A, 3))
  const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: own, toneMapped: false, vertexShader: 'attribute vec3 aA; varying vec2 v; varying vec3 vA, vP; void main(){ v = position.xy; vA = aA; vP = vec3(position.xy + aA.xy, 0.0); gl_Position = projectionMatrix*viewMatrix*vec4(vP, 1.0); }',
    fragmentShader: /* glsl */`varying vec2 v; varying vec3 vA, vP; uniform float uS; uniform sampler2D uFace;
      float hash(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x*p.y); }
      float soft(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0 - 2.0*f); return mix(mix(hash(i), hash(i + vec2(1,0)), f.x), mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x), f.y); }
      const float TURN = ${TURN.toFixed(5)};
      float hand(vec2 p, float a, float w, float px){ vec2 d = vec2(sin(a), cos(a)); float x = dot(p, d), y = abs(dot(p, vec2(-d.y, d.x))); return smoothstep(px, -px, max(y - w*mix(1.5, 0.35, clamp(x/0.64, 0.0, 1.0)), max(x - 0.63, -0.22 - x))); }
      void main(){ float r = length(v), px = max(length(vec2(dFdx(v.x), dFdy(v.x))), length(vec2(dFdx(v.y), dFdy(v.y))))*0.7, one = floor(vA.z + 0.5), h = hash(vec2(one, 7.0)), t = uS - 0.55 - 0.055*vA.x - 0.10*h; vec3 eye = normalize(cameraPosition - vP);
        // the needle: it hangs at one, starts hard, slows as the load goes in, and trembles against the pin
        float k = t < 0.0 ? 0.0 : 1.0 - exp(-t*2.1)*(1.0 + 0.9*t), load = min(40.0, 1.0 + 0.04*sin(uS*9.0 + h*40.0) + 40.4*k); float shake = t > 1.6 ? 0.010*sin(uS*61.0 + h*30.0)*exp(-(t - 1.6)*0.6) : 0.0, a = -TURN + 2.0*TURN*load/40.0 + shake;
        // iron, painted long ago; a lamp above each row
        float rust = soft(vP.xy*2.3), rough = soft(vP.xy*9.0 + 3.0); vec3 lamp = vec3(1.0, 0.93, 0.82), col = mix(vec3(0.040, 0.052, 0.068), vec3(0.060, 0.074, 0.092), rough)*(0.7 + 0.6*rust); { vec2 b = abs(abs(v) - ${(STEP / 2 - 0.16).toFixed(3)}); float s = length(b); col *= 1.0 - 0.5*smoothstep(0.085, 0.06, s); col += vec3(0.10, 0.12, 0.14)*smoothstep(0.055, 0.03, length(b - vec2(0.012, -0.012))); col *= 1.0 - 0.6*smoothstep(0.02 + px, 0.0, ${(STEP / 2).toFixed(3)} - max(abs(v.x), abs(v.y))); }
        col *= 1.0 - 0.65*smoothstep(1.32, 1.0, length(v - vec2(0.05, -0.10))); // what the case throws on it
        float rim = smoothstep(1.10 + px, 1.10 - px, r)*smoothstep(0.985 - px, 0.985 + px, r); { vec2 d = v/max(r, 1e-3); float up = dot(d, normalize(vec2(-0.35, 1.0))), in1 = (r - 1.04)/0.06; float shine = pow(clamp(0.5 + 0.5*(up*sign(0.35 - in1) + 0.15), 0.0, 1.0), 3.0); col = mix(col, vec3(0.045, 0.050, 0.058) + vec3(0.62, 0.64, 0.66)*shine*0.75, rim); }
        if(r < 0.985 + px){ vec2 uv = v/0.985*0.5 + 0.5; float ink = 1.0 - texture2D(uFace, uv).r; vec3 dial = vec3(0.80, 0.79, 0.74)*(0.88 + 0.12*soft(v*3.0 + one))*(1.0 - 0.14*smoothstep(0.5, 0.98, r)); float at1 = -TURN + 2.0*TURN/40.0, w = atan(v.x, v.y);
          dial *= 1.0 - 0.34*exp(-pow((w - at1)/0.055, 2.0))*smoothstep(0.15, 0.35, r)*smoothstep(0.72, 0.60, r); // here it has stood for all her life
          dial = mix(dial, vec3(0.030, 0.034, 0.042), ink); vec2 s = v - vec2(0.045, -0.055); dial *= 1.0 - 0.38*hand(s, a, 0.052, 0.05); dial = mix(dial, vec3(0.012, 0.014, 0.018), hand(v, a, 0.040, px)); dial = mix(dial, vec3(0.05, 0.055, 0.062) + 0.30*smoothstep(0.10, 0.0, length(v - vec2(-0.03, 0.04))), smoothstep(0.115 + px, 0.115 - px, r));
          float lit = 0.40 + 0.62*smoothstep(-1.1, 1.1, v.y); dial *= lamp*lit; dial *= 1.0 - 0.55*smoothstep(0.86, 0.985, r)*smoothstep(-0.2, 0.9, v.y); dial += vec3(0.85, 0.92, 1.0)*0.16*smoothstep(0.02, 0.0, abs(length(v - vec2(0.30, -0.55)) - 1.22) - 0.10)*smoothstep(0.95, 0.80, r); col = mix(col, dial, smoothstep(0.985 + px, 0.985 - px, r)); }
        else col *= 0.75 + 1.1*exp(-pow((v.y - 1.25)/0.5, 2.0));
        float far = max(vA.x - 6.0, 0.0); col *= exp(-far*0.045); col = pow(col*1.10, vec3(1.0/2.2)); gl_FragColor = vec4(col*col*(3.0 - 2.0*col)*0.45 + col*0.55, 1.0); }` })); m.frustumCulled = false; scene.add(m)
  /** the eye goes along them, close, and a little back */
  const at = (s) => { const k = smooth(0, 3.7, s), x = 1.1 + 1.5 * k; cam.fov = 38; cam.aspect = innerWidth / innerHeight; cam.position.set(x - 0.9, -0.25 + 0.12 * k, 4.5 + 0.7 * k); cam.lookAt(x + 2.9, 0.10, 0); cam.updateProjectionMatrix(); own.uS.value = s }
  return { scene, cam, at, drop() { g.dispose(); own.uFace.value.dispose(); m.material.dispose() } }
}
