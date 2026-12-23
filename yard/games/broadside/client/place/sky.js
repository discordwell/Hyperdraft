// sky.js: the sky over a set whose eye looks along the road and not down on it. The deep world (stage.js) is made for looking down.
import * as T from 'three'
import { U, GLSL, col } from '../board/look/kit.js'

// low, middle, high; lit and shaded cloud; how much cloud
const SKY = {
  dawn: ['#ffe9dc', '#f1cfe8', '#a99bea', '#fff3ee', '#d9bfe8', 0.50],
  noon: ['#e9f7ff', '#8fcbff', '#3f8bec', '#ffffff', '#b9dcff', 0.44],
  sunset: ['#ffdca0', '#ff9fae', '#9a78d8', '#ffe6b0', '#e58ab8', 0.50],
}
export function sky(act) {
  const [low, mid, high, lit, shade, much] = SKY[act], u = { ...U, a: { value: col(low) }, b: { value: col(mid) }, c: { value: col(high) }, l: { value: col(lit) }, s: { value: col(shade) }, k: { value: much } }
  const m = new T.Mesh(new T.SphereGeometry(390, 32, 24), new T.ShaderMaterial({
    uniforms: u, side: T.BackSide, blending: T.CustomBlending, depthWrite: false, depthTest: false,
    vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.0); }',
    fragmentShader: `varying vec3 vP; uniform vec3 a, b, c, l, s; uniform float k; ${GLSL.head}
      float f3(vec2 p){ return texture2D(uNoise, p).r*0.55 + texture2D(uNoise, p*2.3+0.31).g*0.28 + texture2D(uNoise, p*5.1+0.7).b*0.17; }
      void main(){
        vec3 d = normalize(vP); float y = d.y; if(y < -0.05) discard; float az = max(0.0, dot(normalize(d.xz), normalize(uSunDir.xz)));
        vec3 q = mix(a, b, smoothstep(0.0, 0.20, y)); q = mix(q, c, smoothstep(0.14, 0.75, y)); q = mix(q, a*1.06, pow(az, 4.0)*(1.0-smoothstep(0.0, 0.5, y))*0.7);
        vec2 p = d.xz/(max(y, 0.0) + 0.16)*0.055 + vec2(uTime*0.0006, 0.0); float n = f3(p), m = f3(p - normalize(uSunDir.xz)*0.012); float w = smoothstep(k, k + 0.17, n);
        q = mix(q, mix(s, l, clamp(0.55 + (n - m)*7.0, 0.0, 1.0)), w*0.75*smoothstep(0.02, 0.16, y));
        gl_FragColor = vec4(q, smoothstep(-0.035, 0.0, y));
      }`,
  }))
  m.renderOrder = -99; m.frustumCulled = false; m.name = 'sky'; return m
}
