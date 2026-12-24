// stops.js: all the stops, as the table plays them. A shot has a place on her, a line of cells and an age; the curtains of ice and the splinters are functions of those and nothing else.
import * as T from 'three'
import { GLSL, ICE, rng, SHOTS, U } from './look.js'

const HEAD = `attribute vec4 way; varying vec2 vQ; varying float vA, vAge, vS; ${GLSL}
  // way: which shot, how far along its line, how far aside, chance. at: the place on the ice, age: seconds since the ice there broke
  bool struck(out vec2 at, out float age){ int k = int(way.x + 0.5); float t = uShot[k]; if(t < 0.0 || t > 6.0) return false; vec4 L = uLine[k]; vec2 b = L.zw - L.xy; float len = length(b); b /= max(len, 1e-3); at = L.xy + b*mix(26.0, len + 23.0, way.y) + vec2(-b.y, b.x)*way.z*24.0; age = t - 0.05 - way.y*0.20; return age > 0.0; }`
const none = 'gl_Position = vec4(2.0, 2.0, 2.0, 1.0); vQ = vec2(0.0); vA = 0.0; vAge = 0.0; vS = 0.0; '

/** curtains of ice that stand up out of the row, lit by the shot and then by the evening. They always stand across the picture */
export function curtains(each = 26) {
  const g = new T.InstancedBufferGeometry(), r = rng(9), a = []; g.setAttribute('position', new T.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); for (let k = 0; k < SHOTS; k++) for (let i = 0; i < each; i++) a.push(k, (i + r()) / each, r() * 2 - 1, r())
  g.setAttribute('way', new T.InstancedBufferAttribute(new Float32Array(a), 4)); g.instanceCount = SHOTS * each
  const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, toneMapped: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor,
    vertexShader: `${HEAD} void main(){ vec2 at; float age; ${none} if(!struck(at, age)) return; vS = way.w; vAge = age; vQ = position.xy; float grow = 1.0 - exp(-age*5.0), h = mix(58.0, 150.0, way.w*way.w)*grow, w = (10.0 + 13.0*fract(way.w*7.0))*(0.55 + 0.45*grow + age*0.20); vA = smoothstep(0.0, 0.10, age)*(1.0 - smoothstep(0.7 + way.w*0.6, 1.9 + way.w*1.5, age)); for(int i = 0; i < 2; i++) vA *= 1.0 - 0.86*smoothstep(0.1, 0.7, uT - uRoom[i].z)*(1.0 - smoothstep(6.0, 7.0, uT - uRoom[i].z))*smoothstep(88.0, 40.0, length((at - uRoom[i].xy)*vec2(1.0, 0.8)));
      vec3 p = vec3(at.x, ${ICE.toFixed(1)} + age*age*2.0 + position.y*h, at.y) + seat(vec3(position.x*w + (fract(way.w*13.0) - 0.5)*18.0*position.y*grow, 0.0, 0.0)); gl_Position = projectionMatrix*viewMatrix*vec4(p, 1.0); }`,
    fragmentShader: `varying vec2 vQ; varying float vA, vAge, vS; ${GLSL} void main(){ float x = vQ.x, y = vQ.y, n = softs(vec2(x*1.1 + vS*90.0, y*0.7 - vAge*0.35 + vS*31.0)), u = x*2.6 + (n - 0.5)*3.6 + y*0.5 + vS*40.0, fold = pow(0.5 + 0.5*sin(u*1.7), 3.0), fine = soft(vec2(x*26.0 + vS*70.0, y*3.0 - vAge*1.4)); float top = 0.72 + 0.32*sin(x*2.0 + vS*20.0)*(1.0 - abs(x)); float a = (1.0 - x*x)*smoothstep(top, top - 0.45, y)*smoothstep(0.0, 0.26, y)*vA*(0.05 + 0.74*fold + 0.14*fine); if(a < 0.004) discard;
      vec3 c = vec3(0.42, 0.55, 0.92)*(0.55 + 0.75*fold) + vec3(1.0, 0.50, 0.18)*2.1*exp(-vAge*2.0)*max(0.0, 1.05 - y*1.3); gl_FragColor = vec4(finish(c)*a, a*0.30); }` }))
  m.frustumCulled = false; m.renderOrder = 6; return m
}
/** splinters that go up with them and take their time coming down: the only thing that moves while nobody says anything */
export function splinters(each = 70) {
  const g = new T.BufferGeometry(), r = rng(21), a = []; for (let k = 0; k < SHOTS; k++) for (let i = 0; i < each; i++) a.push(k, r(), r() * 2.4 - 1.2, r()); g.setAttribute('position', new T.BufferAttribute(new Float32Array(a.length / 4 * 3), 3)); g.setAttribute('way', new T.BufferAttribute(new Float32Array(a), 4))
  const m = new T.Points(g, new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, toneMapped: false, blending: T.AdditiveBlending,
    vertexShader: `${HEAD} void main(){ gl_PointSize = 1.0; vec2 at; float age; ${none} if(!struck(at, age)) return; vS = way.w; vAge = age; float up = 46.0 + 70.0*fract(way.w*11.0), y = up*age - 21.0*age*age; if(y < 0.0 && age > 0.2) return; vec3 p = vec3(at.x + (fract(way.w*17.0) - 0.5)*26.0*age, ${ICE.toFixed(1)} + y, at.y + (fract(way.w*29.0) - 0.5)*26.0*age); vA = (0.35 + 0.65*step(0.55, fract(age*(2.0 + 3.0*way.w) + way.w*9.0)))*smoothstep(0.0, 0.1, age); vec4 v = viewMatrix*vec4(p, 1.0); gl_PointSize = clamp(uPx*(1.0 + 1.6*fract(way.w*5.0))/-v.z, 1.6, 5.0); gl_Position = projectionMatrix*v; }`,
    fragmentShader: 'varying float vA, vAge, vS; void main(){ vec2 q = gl_PointCoord - 0.5; gl_FragColor = vec4(mix(vec3(0.75, 0.86, 1.0), vec3(1.0, 0.72, 0.42), exp(-vAge*1.5))*vA*exp(-dot(q, q)*9.0), 1.0); }' }))
  m.frustumCulled = false; m.renderOrder = 7; return m
}
