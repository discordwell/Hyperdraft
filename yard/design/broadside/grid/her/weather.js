// weather.js: her weather, and the train on her two avenues. The clouds, the steam and the timetable are those of ../organ/weather.js; this says where they are on her. The clouds lie over her villages and are parted by the hill;
// her three stacks over the engines steam like a power station's, and what they let go stays where it was when she has gone on.
import * as T from 'three'
import { U as Air } from '../organ/look.js'
import { bank, calm, CARS, head, LONG, Steam, timetable, WIND } from '../organ/weather.js'
import { without } from '../board/without.js'
import { DECK, STACKS } from './body.js'
import { HEAD, OUT, rngOf, U } from './skin.js'

const M = 1 / 20, FROM = -2860, TO = 2260, LINE = timetable([0, ...[-2050, 60, 1500].map((x) => x - FROM), TO - FROM].map((m) => m * M)), ROUND = LINE.all + 24, HIDDEN = -1e5
/** a train on each avenue: cars with lit windows, and before the first the light it throws on the rails. The card is told only where the two heads are */
function trains(n) {
  const g = new T.InstancedBufferGeometry(), P = [], N = [], I = []; for (const [nx, ny, nz, c] of [[0, 1, 0, [[0, 1, 0], [0, 1, 1], [1, 1, 1], [1, 1, 0]]], [0, 0, 1, [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]]], [0, 0, -1, [[0, 0, 0], [0, 1, 0], [1, 1, 0], [1, 0, 0]]]]) { const o = P.length / 3; for (const [x, y, z] of c) { P.push(x, y, z - 0.5); N.push(nx, ny, nz) } I.push(o, o + 1, o + 2, o, o + 2, o + 3) }
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setIndex(I); const at = []; for (let s = 0; s < n; s++) for (let i = -1; i < CARS; i++) at.push(i, s); g.setAttribute('at', new T.InstancedBufferAttribute(new Float32Array(at), 2)); g.instanceCount = at.length / 2
  const heads = { value: [new T.Vector2(HIDDEN, 0), new T.Vector2(HIDDEN, 0)] }, long = (LONG / M / CARS).toFixed(1)
  const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: { ...U, uHeads: heads }, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor,
    vertexShader: `${HEAD} attribute vec2 at; uniform vec2 uHeads[2]; varying vec3 v; varying vec2 vK; void main(){ int s = int(at.y + 0.5); float way = s == 0 ? 1.0 : -1.0, x = uHeads[s].x; vec3 p; v = vec3(position.x, position.y, at.x);
      if(at.x < 0.0) p = vec3(x + way*position.x*170.0, ${(DECK + 5).toFixed(1)}, position.z*mix(12.0, 44.0, position.x)); else p = vec3(x - way*(at.x + position.x*0.90)*${long}, ${(DECK + 16).toFixed(1)} + position.y*17.0, position.z*16.0);
      p.z += way*500.0; vK = vec2(uHeads[s].y*(1.0 - goneAt(p.xz)), normal.y); gl_Position = projectionMatrix*modelViewMatrix*vec4(p, 1.0); if(uHeads[s].x < ${HIDDEN / 2}.0 || (at.x < 0.0 && normal.y < 0.5)) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }`,
    fragmentShader: `${HEAD} varying vec3 v; varying vec2 vK; void main(){ if(v.z < 0.0){ float a = (1.0 - v.x)*(1.0 - v.x)*vK.x; gl_FragColor = vec4(vec3(0.70, 1.0, 0.88)*a*0.8, 0.0); } else gl_FragColor = vec4(vec3(0.16, 1.0, 0.60)*(vK.y > 0.5 ? 1.5 : 2.6)*(v.z < 0.5 ? 1.6 : 1.0)*vK.x + 0.03, 1.0); ${OUT} }` }))
  m.renderOrder = 1; m.frustumCulled = false; m.heads = heads.value; return m
}

/** On a phone there is only one train */
export function weather({ phone = false } = {}) {
  const steam = phone || without('breath') ? null : new Steam(230), run = without('train') ? null : trains(phone ? 1 : 2), noise = rngOf(77), torn = Air.uTorn.value, was = new T.Vector2(), V = new T.Vector3()
  const over = phone || without('weather') ? null : bank(8, { x: [-156, 152], z: 60, y: [23, 46], wide: 'side(vL.x)', stays: '0.10*exp(-pow((vL.x + 20.0)/60.0, 2.0))', under: '0.8*uAlive', lives: 'mix(0.10, 1.0, uAlive)', uniforms: { uAlive: U.uAlive }, more: 'uniform float uAlive; float side(float x){ float t = clamp((x - 65.0)/93.0, 0.0, 1.0); return 57.0*pow(max(0.0, 1.0 - pow(t, 2.3)), 0.435); }' })
  let t = 400, last = null, due = [], roll = 0; Air.uSun = U.uSun; for (const o of [over, steam]) if (o) o.material.uniforms.uSun = U.uSun
  Air.uDrift.value.z = over ? 1 : 0; Air.uWind.value.set(...WIND)
  const at = (p, x, y, z) => { p.sway.localToWorld(V.set(x * M, y * M, z * M)); return [V.x, V.y, V.z] }, EVERY = 1.9, THICK = [0.8, 1, 0.65]
  const breathe = (p, i, when, k = 1) => { const c = STACKS[i]; steam.puff(at(p, c.x, c.y + 296, c.z), [(noise() - 0.5) * 0.10, 0.70 + noise() * 0.15, (noise() - 0.5) * 0.10], 80, 3.4, 11 + noise() * 4, 0.27 * THICK[i] * k, when) }
  return { steam, over, run,
    /** s seconds later, for whoever looks at it */
    later(s) { t += s; torn.multiplyScalar(Math.exp(-s / 13)) },
    /** a gate has let go at q, in the world, and looks along u: what it leaves hangs over the ice there, and the cloud over that side is torn. s: 1 starboard, -1 port */
    gate(q, u, s) { if (s > 0) roll |= 1; else roll |= 2; if (!steam || calm) return; for (let i = 0; i < 3; i++) { const v = 1.5 + 3.6 * i + noise() * 3, r = 8 + 15 * i + noise() * 10, w = (noise() - 0.5) * 22; steam.puff([q[0] + u[0] * r - u[1] * w, 3, q[2] + u[1] * r + u[0] * w], [u[0] * v, 0.3 + noise() * 0.4, u[1] * v], 60 + noise() * 35, 13, 34 + noise() * 16, 0.95 - 0.12 * i, t + 0.5 + noise() * 1.4) } },
    /** one picture of her, dt seconds after the last. hush: how far she holds her breath, 0 to 1 */
    tick(p, dt, hush = 0) {
      for (const o of [over, run]) if (o && o.parent !== (o === run ? p.body : p.sway)) (o === run ? p.body : p.sway).add(o)
      const open = Air.uClose.value < 1 && !p.dawn; for (const o of [steam, over]) if (o) o.visible = open
      const { x, z } = p.position; if (Math.hypot(x - was.x, z - was.y) > 60 + 150 * dt) last = null; was.set(x, z) // somebody took a move back: she never was where her steam stands
      if (steam && last !== p) { last = p; steam.a.aP.array.fill(-1e6); STACKS.forEach((_, i) => { for (let a = i * 0.7; a < 80; a += EVERY * (1 + 0.15 * i)) breathe(p, i, t - a) }); due = STACKS.map(() => t + EVERY * noise()) }
      if (!calm) t += dt; Air.uAir1.value = t; Air.uDrift.value.x = WIND[0] * t; Air.uDrift.value.y = WIND[1] * t
      for (const [i, bit] of [['x', 1], ['y', 2]]) { const on = !calm && roll & bit; torn[i] = on ? Math.min(1, torn[i] + dt * 1.1) : torn[i] * Math.exp(-dt / 13); if (on && torn[i] >= 1) roll &= ~bit }
      if (steam && !calm) STACKS.forEach((_, i) => { while (due[i] <= t) { breathe(p, i, due[i], 1 - 0.7 * hush); due[i] += EVERY * (0.85 + noise() * 0.3) } })
      if (!run) return; run.heads.forEach((h, s) => { const q = calm ? LINE.T0[1].t + 0.5 : (t + s * ROUND * 0.46) % ROUND, d = head(LINE, Math.min(q, LINE.all)) / M; h.set(q > LINE.all || p.dawn ? HIDDEN : s ? TO - d : FROM + d, 1 - 0.72 * hush) })
    } }
}
