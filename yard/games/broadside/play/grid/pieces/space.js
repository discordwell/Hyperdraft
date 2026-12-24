// space.js: a plain place for the pieces to be looked at in: one low sun, the world far below that gives a little of it back, and a board of faint light. A look brings its own.
import * as T from 'three'
const CELL_ = 50
const NOISE = `float h1(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x*p.y); }
  float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0 - 2.0*f); return mix(mix(h1(i), h1(i + vec2(1,0)), f.x), mix(h1(i + vec2(0,1)), h1(i + vec2(1,1)), f.x), f.y); }
  float fbm(vec2 p){ float a = 0.5, s = 0.0; for(int i = 0; i < 6; i++){ s += a*n2(p); p = mat2(1.6, 1.2, -1.2, 1.6)*p + 3.1; a *= 0.5; } return s; }`
/** the world below, drawn once into a picture whenever the eye moves. It is a ball thousands of kilometres wide: the night side under the board, the day along its edge */
class World {
  constructor(R) { this.R = R; this.rt = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, depthBuffer: false }); this.cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.s = new T.Scene()
    this.m = new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { ball: { value: new T.Vector3(0, -1, 0) }, inv: { value: new T.Matrix4() }, eye: { value: new T.Vector3() }, sun: { value: new T.Vector3() }, px: { value: 1 } }, vertexShader: 'varying vec2 v; void main(){ v = position.xy; gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: `varying vec2 v; uniform mat4 inv; uniform vec3 eye, sun, ball; uniform float px; ${NOISE}
      void main(){ vec4 q = inv*vec4(v, 1.0, 1.0); vec3 d = normalize(q.xyz/q.w - eye); vec3 c = ball; float R = 1.0, D = 1.40; // the ball's middle lies D away along c
        float b = dot(d, c)*D, h = D*D - b*b, rim = sqrt(max(h, 0.0)); vec3 col = vec3(0.010, 0.013, 0.021);
        vec2 sq = vec2(atan(d.z, d.x)*3.0, d.y*3.0); float dust = fbm(sq*1.3 + 7.0); col += vec3(0.030, 0.034, 0.050)*smoothstep(0.42, 0.85, dust);
        vec2 g = gl_FragCoord.xy/px/7.0, gi = floor(g); float st = h1(gi); if(st > 0.982){ vec2 o = fract(g) - 0.3 - 0.4*vec2(h1(gi + 3.0), h1(gi + 9.0)); col += vec3(0.62, 0.68, 0.80)*exp(-dot(o, o)*70.0)*(0.05 + 0.9*pow((st - 0.982)/0.018, 5.0)); }
        if(rim < R && b > 0.0){ float t = b - sqrt(R*R - rim*rim); vec3 n = normalize(d*t - c*D); float l = dot(n, sun), mu = dot(n, -d); vec3 a = abs(n); vec3 ax = normalize(cross(c, vec3(0.31, 0.2, 0.93))), az = cross(c, ax); vec2 s = vec2(dot(n, ax), dot(n, az))/(1.0 - dot(n, c))*6.5;
          float w = fbm(s*2.6 + fbm(s*1.7)*1.4), cl = smoothstep(0.44, 0.78, w + 0.16*fbm(s*21.0) - 0.06), land = smoothstep(0.50, 0.56, fbm(s*1.3 + 11.0));
          vec3 day = mix(mix(vec3(0.05, 0.11, 0.20), vec3(0.20, 0.20, 0.17), land), vec3(0.74, 0.77, 0.80), cl); float lit = smoothstep(-0.10, 0.55, l); vec3 dusk = vec3(1.0, 0.52, 0.26)*smoothstep(-0.13, 0.02, l)*(1.0 - smoothstep(0.02, 0.24, l));
          col = day*lit*0.62 + dusk*(0.05 + 0.22*cl) + vec3(0.017, 0.023, 0.038)*(0.7 + 0.9*cl); float air = pow(1.0 - max(mu, 0.0), 3.5); col += vec3(0.26, 0.45, 0.72)*air*(0.05 + 0.8*smoothstep(-0.2, 0.4, l)); }
        else { vec3 n = normalize(d*b - c*D); float l = dot(n, sun); col += vec3(0.26, 0.46, 0.78)*exp(-(rim - R)*70.0)*(0.05 + 0.75*smoothstep(-0.25, 0.4, l)); }
        gl_FragColor = vec4(col, 1.0); }` }); const m = new T.Mesh(new T.PlaneGeometry(2, 2), this.m); m.frustumCulled = false; this.s.add(m) }
  look(cam, tilt, side, w, h, px) { this.rt.setSize(w, h); const u = this.m.uniforms; u.inv.value.multiplyMatrices(cam.matrixWorld, cam.projectionMatrixInverse); u.eye.value.copy(cam.position); const [X, Y, Z] = [0, 1, 2].map((i) => new T.Vector3().setFromMatrixColumn(cam.matrixWorld, i)), s = Math.sin(tilt); u.ball.value.copy(Z).multiplyScalar(-Math.cos(tilt)).addScaledVector(X, s * side).addScaledVector(Y, -s * Math.sqrt(1 - side * side)); u.sun.value.copy(X).multiplyScalar(-0.55).addScaledVector(Y, 0.22).addScaledVector(Z, -0.80).normalize(); u.px.value = px; const R = this.R, tm = R.toneMapping; R.toneMapping = T.NoToneMapping; R.setRenderTarget(this.rt); R.render(this.s, this.cam); R.setRenderTarget(null); R.toneMapping = tm; return this.rt.texture }
}
/** The shaders of a scene are made while the page goes on, and each is asked its first questions here. three asks them when a thing is first drawn, and waits until the card has done all it has to do: a plate torn off a hull and a ship seen through another held the first turn up for half a second on a machine without a card. */
const asked = new WeakSet()
export async function compiled(R, scene, cam) {
  const made = R.compile(scene, cam) // and not compileAsync: when a thing was thrown away meanwhile, that one stopped with an error in the page and never answered (24 December 2026)
  for (;;) { for (const m of made) { const p = R.properties.get(m).currentProgram; if (!p || p.isReady()) made.delete(m) } if (!made.size) break; await new Promise((go) => setTimeout(go, 10)) }
  for (const p of [...R.info.programs]) if (!asked.has(p) && p.usedTimes > 0 && p.isReady()) { asked.add(p); p.getUniforms(); await new Promise((go) => setTimeout(go)) } // one at a time, and the page answers between two
}
/** makeSpace(renderer): { scene, sun, aim(camera, x, z, reach), render(camera) } */
export function makeSpace(R, { shadow = 2048 } = {}) {
  const scene = new T.Scene(), dir = new T.Vector3(-0.64, 0.64, -0.42).normalize(), sun = new T.DirectionalLight('#fff0de', 3.4), fill = new T.HemisphereLight('#56606f', '#8a97a8', 1.15), world = new World(R)
  R.toneMapping = T.AgXToneMapping; R.toneMappingExposure = 1.15; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; sun.castShadow = true; sun.shadow.mapSize.set(shadow, shadow); sun.shadow.normalBias = 0.25; sun.shadow.bias = -0.0004; scene.add(sun, sun.target, fill); scene.fog = new T.Fog('#33415c', 1e5, 2e5)
  // thin dust between the eye and the board, and below it: what is far lies behind more of it
  const n = 260, P = new Float32Array(n * 3), rnd = (i, k) => { const s = Math.sin(i * 91.7 + k * 47.3) * 43758.5; return s - Math.floor(s) }; for (let i = 0; i < n; i++) { P[i * 3] = rnd(i, 1) - 0.5; P[i * 3 + 1] = rnd(i, 2) - 0.5; P[i * 3 + 2] = rnd(i, 3) - 0.5 } const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3))
  const dust = new T.Points(g, new T.PointsMaterial({ color: '#8fa6c8', size: 1.4, sizeAttenuation: false, transparent: true, opacity: 0.13, depthWrite: false, fog: false })); dust.frustumCulled = false; dust.renderOrder = -8; scene.add(dust)
  const shade = { now: '', due: 0 }
  return { scene, sun, dir,
    aim(cam, x, z, reach, { far = 0.3, w, h, px = 1, y = 0, tilt = 0.6, side = 0.25 } = {}) { const D = cam.position.distanceTo(new T.Vector3(x, y, z)); sun.target.position.set(x, y, z); sun.position.set(x, y, z).addScaledVector(dir, reach * 3); const c = sun.shadow.camera; Object.assign(c, { left: -reach, right: reach, top: reach, bottom: -reach, near: reach * 0.5, far: reach * 6 }); c.updateProjectionMatrix(); scene.fog.near = D * 0.95; scene.fog.far = D * (1 + 0.5 / Math.max(far, 0.001)); dust.position.set(x, -reach * 0.2, z); dust.scale.set(reach * 3.4, reach * 1.6, reach * 2.6); scene.background = this.covered ? null : world.look(cam, tilt, side, w, h, px) }, // covered: a ship's own surroundings fill the picture, and the world under them is not drawn
    /** Shadows are painted again only when what throws them has changed: l, as numbers. A ship calls this before every picture; every: after so many seconds in any case, for what stirs and is not among them */
    shades(l, clock, every) { const now = l.map(Math.round).join(); if (now === shade.now && clock < shade.due) return; shade.now = now; shade.due = clock + every; sun.shadow.needsUpdate = true },
    render(cam) { R.render(scene, cam) } }
}
/** a board of faint light. at(col, row): the middle of a cell in the world; S: how wide one is */
function board(kind, cols, rows, S, wide, deep, at) {
  const m = new T.Mesh(new T.PlaneGeometry(wide + S * 1.6, deep + S * 1.6).rotateX(-Math.PI / 2), new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { S: { value: S }, box: { value: new T.Vector2(wide / 2, deep / 2) }, k: { value: 1 } }, vertexShader: 'varying vec2 p; void main(){ p = position.xz; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.0); }', fragmentShader: `varying vec2 p; uniform float S, k; uniform vec2 box;
    void main(){ float w, line, cross = 0.0; ${kind === 'squares' ? 'vec2 g = (p + box)/S, f = abs(fract(g - 0.5) - 0.5); w = max(fwidth(g.x), fwidth(g.y)); vec2 l = 1.0 - smoothstep(vec2(w*0.4), vec2(w*1.3), f); line = max(l.x, l.y); cross = max(l.x*step(f.y, 0.11), l.y*step(f.x, 0.11));'
    : 'const vec2 s = vec2(1.0, 1.7320508); vec2 g = (p + box)/S - vec2(0.5, 0.57735); vec4 h = vec4(g - floor(g/s + 0.5)*s, g - (floor((g - s*0.5)/s + 0.5)*s + s*0.5)); vec2 q = dot(h.xy, h.xy) < dot(h.zw, h.zw) ? h.xy : h.zw; q = abs(q); float e = 0.5 - max(q.x, dot(q, vec2(0.5, 0.8660254))); w = fwidth(g.x); line = 1.0 - smoothstep(w*0.3, w*1.0, e); cross = line*step(0.5, length(q));'}
      vec2 o = max(abs(p) - box, 0.0); float a = (line*0.13 + cross*0.30)*exp(-dot(o, o)/(S*S*0.12))*k; if(a < 0.003) discard; gl_FragColor = vec4(vec3(0.74, 0.77, 0.80), a); }` })); m.renderOrder = -10
  return { group: m, kind, S, cols, rows, wide, deep, at, step: kind === 'squares' ? Math.PI / 2 : Math.PI / 3 }
}
export const squares = (cols, rows, S = CELL_) => board('squares', cols, rows, S, cols * S, rows * S, (c, r) => [(c + 0.5 - cols / 2) * S, (r + 0.5 - rows / 2) * S])
export function hexes(cols, rows, S = CELL_) { const R = S / Math.sqrt(3), wide = (cols + 0.5) * S, deep = (rows - 1) * R * 1.5 + 2 * R; return board('hexes', cols, rows, S, wide, deep, (c, r) => [(c + 0.5 + (r & 1) * 0.5) * S - wide / 2, r * R * 1.5 + R - deep / 2]) }
