// ring.js: where a great ship has been. There the ring is cut through, as wide as she is, and it stays so: nobody else leaves such a lane, and it lies behind her and never ahead.
// It is one small picture of how far every place is from there, for her and for him together, and only what is new is added to it. field.js reads it.
import * as T from 'three'

const HALF = 60, FAR = 160, N = 512, SEEN = 4096, LONG = 3400, STERN = 112, BOW = 92 // half as wide as a great ship; how far from the lane the picture still knows it; its size, and how much of the board it shows; how long a lane she comes with; the middle of her stern; and how far her bow clears it when she swings
/** what a shader needs of it: spread it into its uniforms. uLaneAt: the middle of the picture, and one over its width.  uLaneUp: 1 where the lane is a rule and must lie on the cells of the board as one sees them, although the ice is lower than the board */
export const RING = { uLane: { value: null }, uLaneAt: { value: new T.Vector4(0, 0, 1 / SEEN, 0) }, uLaneUp: { value: 0 } }

const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), eye = new T.Camera()
class Lane {
  constructor() { this.of = new Map(); this.told = null; this.due = []; this.all = true; this.mid = [0, 0]; this.rt = null }
  begins() { this.of.clear(); this.told = null; this.all = true; RING.uLaneUp.value = 0 }
  /** A toy in which open space is a rule says which cells are open, by their middles and how wide one is; under: where a great ship comes down next */
  tells(cells, S, under = []) { const key = `${cells.join()}|${under.join()}`; if (this.told?.key === key) return; this.told = { key, cells, S, under }; this.all = true; RING.uLaneUp.value = 1 }
  /** Called when a great ship has been put where it is seen. who: 'me' or 'him'; turn: its heading. A run straight ahead is one piece of its lane, and a swing is one for every few degrees */
  step(who, x, z, turn) {
    const o = this.of.get(who); if (!o) return this.fresh(who, x, z, turn); const [X, Z, A] = o.at, far = Math.hypot(x - X, z - Z), by = wrap(turn - A)
    if (far < 3 && Math.abs(by) < 0.05) return; if (far > 260 || Math.abs(by) > 2.2) return this.fresh(who, x, z, turn)
    const n = Math.max(1, Math.ceil(Math.abs(by) / 0.08)); for (let i = 1; i <= n; i++) this.add(o, X + (x - X) * i / n, Z + (z - Z) * i / n, A + by * i / n, Math.abs(by) < 1e-4); o.at = [x, z, turn]
  }
  leaves(who) { if (this.of.delete(who)) this.all = true }
  fresh(who, x, z, turn) { const c = Math.cos(turn), s = Math.sin(turn); this.of.set(who, { at: [x, z, turn], runs: [{ a: [x - c * LONG, z - s * LONG], b: [x, z], turn }] }); if (who === 'me') this.mid = [x, z]; this.all = true }
  add(o, x, z, turn, straight) { const l = o.runs.at(-1), c = Math.cos(turn), s = Math.sin(turn); if (straight && Math.abs(l.turn - turn) < 1e-3) l.b = [x, z]; else o.runs.push({ a: [x - c * STERN, z - s * STERN], b: straight ? [x, z] : [x + c * BOW, z + s * BOW], turn }); this.due.push(o.runs.at(-1)); if (Math.hypot(x - this.mid[0], z - this.mid[1]) > 800) { this.mid = [x, z]; this.all = true } }
  /** what is new is drawn into its picture, or all of it. The nearest run wins, so nothing has to be drawn in order */
  draw(R) {
    if (!this.all && !this.due.length) return; const wipe = this.all, [X, Z] = this.mid, l = wipe ? [...[...this.of.values()].flatMap((o) => o.runs.map((r) => [r, 0])), ...(this.told?.cells ?? []).map((c) => [{ a: c, b: c }, 1]), ...(this.told?.under ?? []).map((c) => [{ a: c, b: c }, 2])] : [...new Set(this.due)].map((r) => [r, 0]); this.all = false; this.due = []
    if (!this.rt) { this.rt = new T.WebGLRenderTarget(N, N, { depthBuffer: false }); RING.uLane.value = this.rt.texture; const g = this.g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3])
      this.m = new T.Mesh(g, new T.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, transparent: true, blending: T.CustomBlending, blendEquation: T.MinEquation, blendSrc: T.OneFactor, blendDst: T.OneFactor, uniforms: { mid: { value: new T.Vector2() }, cell: { value: 50 } }, vertexShader: `attribute vec4 run; attribute float kind; uniform vec2 mid; varying vec2 p; varying vec4 r; varying float o; void main(){ vec2 a = min(run.xy, run.zw) - ${FAR}.0, b = max(run.xy, run.zw) + ${FAR}.0; p = mix(a, b, position.xy*0.5 + 0.5); r = run; o = kind; gl_Position = vec4((p - mid)*${(2 / SEEN).toFixed(9)}, 0.0, 1.0); }`,
        fragmentShader: `varying vec2 p; varying vec4 r; varying float o; uniform float cell; void main(){ vec2 d = r.zw - r.xy, q = p - r.xy, e = abs(q) - cell*0.5; float k = min(1.0, (o > 0.5 ? ${HALF}.0 + length(max(e, 0.0)) + min(max(e.x, e.y), 0.0) : length(q - d*clamp(dot(q, d)/max(dot(d, d), 1e-3), 0.0, 1.0)))/${FAR}.0); gl_FragColor = o > 1.5 ? vec4(1.0, k, 1.0, 1.0) : vec4(k, 1.0, 1.0, 1.0); }` })); this.m.frustumCulled = false; this.s = new T.Scene().add(this.m) }
    this.g.dispose(); this.g.setAttribute('run', new T.InstancedBufferAttribute(new Float32Array(l.flatMap(([r]) => [...r.a, ...r.b])), 4)); this.g.setAttribute('kind', new T.InstancedBufferAttribute(new Float32Array(l.map(([, o]) => o)), 1)); this.g.instanceCount = l.length; this.m.material.uniforms.mid.value.set(X, Z); this.m.material.uniforms.cell.value = this.told?.S ?? 50
    const c = new T.Color(), a = R.getClearAlpha(), was = R.getRenderTarget(), auto = R.shadowMap.autoUpdate, clear = R.autoClear; R.getClearColor(c); R.shadowMap.autoUpdate = false; R.autoClear = false; R.setRenderTarget(this.rt); if (wipe) { R.setClearColor(0xffffff, 1); R.clear() } R.render(this.s, eye); R.setRenderTarget(was); R.shadowMap.autoUpdate = auto; R.autoClear = clear; R.setClearColor(c, a); RING.uLaneAt.value.set(X, Z, 1 / SEEN, 0)
  }
}
export const lane = new Lane()
