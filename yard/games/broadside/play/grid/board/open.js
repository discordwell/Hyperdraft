// A board without an edge: faint hexes or squares that go on for ever and are seen round her, and dust that drifts past so that she is always under way.
import * as T from 'three'

const H = Math.sqrt(3) / 2
/** The middle of a cell in the world; cell [0, 0] lies at the origin. */
export const openAt = (S, hex = true) => (hex ? (c, r) => [(c + (r & 1) * 0.5) * S, r * H * S] : (c, r) => [c * S, r * S])
/** How far a place is from the rim of its cell (e), and how near to a corner of it (cross): in cells. */
const NET = {
  hex: `const vec2 s = vec2(1.0, 1.7320508); vec4 h = vec4(g - floor(g/s + 0.5)*s, g - (floor((g - s*0.5)/s + 0.5)*s + s*0.5)); vec2 q = abs(dot(h.xy, h.xy) < dot(h.zw, h.zw) ? h.xy : h.zw);
        float e = 0.5 - max(q.x, dot(q, vec2(0.5, 0.8660254))), corner = step(0.5, length(q));`,
  square: `vec2 q = abs(g - floor(g + 0.5)); float e = 0.5 - max(q.x, q.y), corner = step(0.38, min(q.x, q.y));`,
}

export function openField(S, [along, abeam], hex = true) {
  const wide = 2 * along * S, deep = 2 * abeam * (hex ? H : 1) * S, eye = { value: new T.Vector2() }, seen = { value: 1 }, slip = { value: new T.Vector2() }
  const net = new T.Mesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { S: { value: S }, eye, seen, far: { value: along * S * 1.75 } },
    vertexShader: 'uniform vec2 eye; uniform float far; varying vec2 p; void main(){ vec3 w = position*far*2.0 + vec3(eye.x, 0.0, eye.y); p = w.xz; gl_Position = projectionMatrix*viewMatrix*vec4(w, 1.0); }',
    fragmentShader: `varying vec2 p; uniform float S, far, seen; uniform vec2 eye;
      void main(){ vec2 g = p/S; ${NET[hex ? 'hex' : 'square']}
        float w = fwidth(g.x), line = 1.0 - smoothstep(w*0.3, w*1.0, e), cross = line*corner, a = (line*0.07 + cross*0.26)*(1.0 - 0.6*smoothstep(0.18, 0.55, length(p - eye)/far))*(1.0 - smoothstep(0.55, 1.0, length(p - eye)/far)); // clear about her, where one counts, and fainter further out: it is the ice one looks at there
        a *= seen; if(a < 0.003) discard; gl_FragColor = vec4(vec3(0.74, 0.77, 0.80), a); }` }))
  net.renderOrder = -10; net.frustumCulled = false
  // Dust in a box that is always round the eye: what leaves it behind comes in again ahead.
  const n = 420, P = new Float32Array(n * 3), rnd = (i, k) => { const s = Math.sin(i * 91.7 + k * 47.3) * 43758.5; return s - Math.floor(s) }
  for (let i = 0; i < n; i++) { P[i * 3] = rnd(i, 1); P[i * 3 + 1] = rnd(i, 2); P[i * 3 + 2] = rnd(i, 3) }
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(P, 3))
  const dust = new T.Points(geo, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { eye, slip, box: { value: new T.Vector3(wide * 1.7, S * 9, wide * 1.7) } },
    vertexShader: 'uniform vec2 eye, slip; uniform vec3 box; varying float k; void main(){ vec3 o = position*box + vec3(slip.x, 0.0, slip.y) - vec3(eye.x, 0.0, eye.y); vec3 w = mod(o, box) - box*0.5; k = 0.10 + 0.22*fract(position.x*37.0); w += vec3(eye.x, -box.y*0.32, eye.y); gl_Position = projectionMatrix*viewMatrix*vec4(w, 1.0); gl_PointSize = 1.0 + 2.0*fract(position.z*53.0); }',
    fragmentShader: 'varying float k; void main(){ gl_FragColor = vec4(0.62, 0.71, 0.85, k); }' }))
  dust.frustumCulled = false; dust.renderOrder = -8
  const group = new T.Group(); group.add(net, dust)
  return { group, at: openAt(S, hex), wide, deep, open: true, seen, eye: eye.value, slip: slip.value }
}
