// board.js: the road of a fight, in three dimensions. It is given the state and what the rules forecast, and draws them; when a turn is
// played it is given what happened, and shows it. It decides nothing: every place, reach and number here is read from the rules or from their events.
// One length of the rules is F units of the world; the rules' y is the world's z.
import * as T from 'three'
import { makeStage, makeFinish } from '../_look/opus/stage.js'
import { setSoft, clearFlashes, flash, U, GLSL, col, Geo, many, clamp, smooth, lerp } from '../_look/opus/kit.js'
import * as S from '../_look/opus/ships.js'
import { film, Paint, PAINT, put, offset, lot, streetLamps, trafficLight, cones } from '../_look/opus/road.js'
import { Fx, honk, struck, scrape, crash, dying, smoke, burning, thrust, heave, RIPPLE, FLIGHT } from '../_look/opus/effects.js'

export const F = 4
const RAD = Math.PI / 180, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), LR = { port: 'left', starboard: 'right', bow: 'front', stern: 'back' }
const turnTo = (a, b, t) => a + ((((b - a) % 360) + 540) % 360 - 180) * t
export const pathAt = (p, of, at) => { const n = p.length / 3 - 1, f = clamp(at * of, 0, n), i = Math.min(n, Math.floor(f)), j = Math.min(n, i + 1), t = f - i; return [lerp(p[i * 3], p[j * 3], t), lerp(p[i * 3 + 1], p[j * 3 + 1], t), turnTo(p[i * 3 + 2], p[j * 3 + 2], t)] }

// who drives what. s: how large, so that her hull fills the circle the rules touch her by
const FRONT = (x, y, s) => (ship) => ship.refit([{ side: 0, x, y, z: 0, s }])
const MAKE = {
  me: () => { const s = S.student(); s.addGuns(s.sway, [{ side: 0, x: 3.0, y: 2.35, z: 0, s: 1.15 }]); return s },
  skiff: () => FRONT(3.0, 1.35, 1.0)(S.courier()), brig: () => S.sundayDriver(), needle: () => FRONT(1.5, 1.05, 1.5)(S.tailgater()), sower: () => S.camper(),
  ram: () => S.bigRig({ only: 'cab', hull: '#8d3fc4' }), head: () => FRONT(1.7, 2.35, 1.1)(S.bigRig({ only: 'cab' })), link: () => S.bigRig({ only: 'trailer' }),
}
const SIZE = { me: 1, skiff: 1.05, brig: 1.2, needle: 1.2, sower: 1.1, ram: 1.25, head: 1.5, link: 1.5 }

// ---------------------------------------------------------------- what a side sweeps, painted once however the course bends
let ref = 0
const ZONE = (K) => ({
  transparent: true, depthWrite: false, depthTest: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor,
  stencilWrite: true, stencilFunc: T.NotEqualStencilFunc, stencilZPass: T.ReplaceStencilOp,
  vertexShader: 'attribute vec2 q; varying vec2 v; varying vec3 vW; void main(){ v = q; vW = (modelMatrix*vec4(position,1.0)).xyz; gl_Position = projectionMatrix*viewMatrix*vec4(vW,1.0); }',
  fragmentShader: `varying vec2 v; varying vec3 vW; uniform vec3 c; uniform float k, hi, near, kind; ${GLSL.head}
    void main(){
      if(length(vW.xz/vec2(${((K.A + 0.5) * F).toFixed(2)}, ${((K.B + 0.5) * F).toFixed(2)})) > 1.0) discard;
      float o = abs(v.y), fw = max(fwidth(v.x), fwidth(v.y))*0.8 + 1e-3, core = 0.0, wash = 0.16; vec3 cc = c;
      if(kind < 0.5){ // yours: a zebra crossing. Door to door the bars stand close together
        float p = 2.1, b = mix(p*0.40, p*0.22, smoothstep(near-0.25, near+0.05, o)), f = abs(fract(v.x/p)-0.5)*p, r = b*0.9; float d = length(vec2(max(f-(b-r), 0.0), max(o-(hi-r), 0.0))) - r;
        core = (1.0-smoothstep(-fw, fw, d))*(0.62 + 0.38*(1.0-o/hi)); core *= 0.80 + 0.45*smoothstep(0.55, 1.0, fract(o/6.0 - uTime*0.7))*step(0.6, k);
        core = max(core, (1.0-smoothstep(0.05, 0.05+fw, abs(o-hi)))*0.6); wash = 0.20;
      } else if(kind < 1.5){ // theirs: hatching, and a jaw of teeth where it ends
        float s = (v.x + v.y)*0.7071/1.9, f = (abs(fract(s - uTime*0.10)-0.5)-0.17)*1.9, saw = abs(fract(v.x/1.5)-0.5)*2.0;
        core = (1.0-smoothstep(-fw, fw, f))*0.50; core = max(core, smoothstep(-fw, fw, o-(hi-1.15*saw))); wash = 0.20;
      } else { // where you could go: a pale floor with an edge
        core = smoothstep(0.90, 1.0, v.y)*0.75; wash = 0.17;
      }
      vec3 o3 = cc*(core + wash*(1.0-core))*k; float a = (core*0.80 + wash*(1.0-core)*0.75)*min(k, 1.0);
      o3 = mix(o3, uHazeC*a, 1.0-exp(-max(0.0, distance(vW, cameraPosition)-uHaze.x)*uHaze.y)); gl_FragColor = vec4(o3, a);
    }`,
})

export function makeBoard(canvas, { rules, phone = false, still = false }) {
  const { K, KINDS, CARDS } = rules, RX = (K.A + 0.55) * F, RZ = (K.B + 0.55) * F // the kerb: where the side of a ship touches whose middle is on the rim
  if (phone) setSoft(6, 10)
  const R = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }); R.setPixelRatio(1)
  const fin = makeFinish(R, { levels: phone ? 4 : 5 }), cam = new T.PerspectiveCamera(26, 1, 8, 900), zone = ZONE(K)
  let W = 1, H = 1, scale = Math.min(globalThis.devicePixelRatio || 1, phone ? 2 : 1.5), world = null, clock = 0, D = 110
  const worlds = {}

  // -------------------------------------------------------------- the place
  function build(act) {
    const st = makeStage(R, act, { shadow: phone ? 1536 : 2048, reach: 56 }), sc = st.scene, A = st.A
    const w = { st, sc, haze: A.hazeV.slice() }, ox = RX + 1.9, oz = RZ + 1.9, m = 6.4, arc = (a, b, x, z, n = 26) => Array.from({ length: n + 1 }, (_, i) => { const t = lerp(a, b, i / n); return [Math.cos(t) * x, Math.sin(t) * z] })
    const cx = (x, z, e) => Math.asin(clamp(e / z, -1, 1)), side = cx(ox, oz, m), top = Math.acos(m / ox)
    sc.add(film(act, [[...arc(side, Math.PI - side, ox, oz, 60), [-150, m], [-150, -m], ...arc(Math.PI + side, 2 * Math.PI - top - (Math.PI - 2 * top), ox, oz), [-m, -140], [m, -140], ...arc(2 * Math.PI - top, 2 * Math.PI - side, ox, oz), [150, -m], [150, m]]], { thick: 1.4 }))
    // the kerb
    const g = new Geo(), n = 132, P = (i, k) => { const t = i / n * 6.28318, c = Math.cos(t), s = Math.sin(t), l = Math.hypot(c / RX, s / RZ) * Math.min(RX, RZ); return [c * RX + c / RX / Math.hypot(c / RX, s / RZ) * k, s * RZ + s / RZ / Math.hypot(c / RX, s / RZ) * k, l] }
    for (let i = 0; i < n; i++) { const a = P(i, 0), b = P(i + 1, 0), c = P(i, 1.25), d = P(i + 1, 1.25), t = (i + 0.5) / n * 6.28318, nx = Math.cos(t), nz = Math.sin(t), y = 0.62; g.ink(i % 2 ? '#fff6ee' : '#8a73cf', { r: 0.7, d: 0.4 }); g.face([[a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], y, b[1]], [a[0], y, a[1]]], [-nx, 0.2, -nz]); g.face([[a[0], y, a[1]], [b[0], y, b[1]], [d[0], y, d[1]], [c[0], y, c[1]]], [0, 1, 0]); g.face([[c[0], y, c[1]], [d[0], y, d[1]], [d[0], 0, d[1]], [c[0], 0, c[1]]], [nx, 0.2, nz]) }
    sc.add(many(g.bake({ ao: false }), 1))
    // the town round the top of it
    const e = m + 1.2, far = phone ? 44 : 50, wide = phone ? 66 : 74, ax = ox + 0.4, az = oz + 0.4, s2 = cx(ax, az, e), t2 = Math.acos(e / ax)
    sc.add(lot([...arc(Math.PI + s2, 1.5 * Math.PI - (Math.PI / 2 - t2), ax, az, 18), [-e, -far], [-wide, -far], [-wide, -e]], { seed: 4 }), lot([...arc(2 * Math.PI - s2, 1.5 * Math.PI + (Math.PI / 2 - t2), ax, az, 18), [e, -far], [wide, -far], [wide, -e]], { seed: 8 }))
    // paint that never changes: the lanes that lead in, and the middle of the road, faint
    const road = new Paint({ order: -40, y: 0.02 }), q = m - 0.6
    for (const s of [-1, 1]) { for (const z of [-q, q]) road.stroke([[s * (ox + 1), z], [s * 150, z]], { w: 0.1, k: 0.85 }); road.stroke([[s * (ox + 1.5), 0], [s * 150, 0]], { w: 0.12, style: 'dash', period: 4, k: 0.8 }); road.stroke([[s * q, -oz - 1], [s * q, -140]], { w: 0.1, k: 0.85 }) }
    road.stroke([[0, -oz - 1.5], [0, -140]], { w: 0.12, style: 'dash', period: 4, k: 0.8 }); road.stroke(arc(0, 6.28318, RX - 1.1, RZ - 1.1, 120), { w: 0.09, k: 0.55 }); road.stroke(arc(0, 6.28318, RX * 0.52, RZ * 0.52, 90), { w: 0.10, style: 'dash', period: 4, k: 0.30 })
    road.arrow(-ox - 8, 3, 0, 'ahead', { s: 1.2 }); road.arrow(ox + 8, -3, Math.PI, 'ahead', { s: 1.2 }); road.arrow(-3, -oz - 7, Math.PI / 2, 'ahead', { s: 1.2 })
    const posts = [[-1.35, 1], [-1.02, 1], [-0.62, 1], [-0.32, 1], [-1.79, 1], [-2.12, 1], [-2.52, 1], [-2.82, 1]].map(([t]) => ({ x: Math.cos(t) * (ox + 1.6), z: Math.sin(t) * (oz + 1.6), a: t + Math.PI }))
    sc.add(streetLamps(posts, road, { k: act === 'noon' ? 0.05 : 0.5 })); sc.add(road.done()); w.light = trafficLight(m + 1.6, -oz - 0.6, { show: 'red', face: Math.PI / 2 + 0.12 }); w.light.scale.setScalar(1.35); sc.add(w.light)
    w.zones = new T.Group(); w.plan = new Paint({ order: -30, y: 0.06 }); w.top = new Paint({ over: true, y: 1.2 }); w.marks = new Paint({ order: -35, y: 0.04 }); w.wake = new Paint({ order: -34, y: 0.05 }); w.fx = new Fx({ puffs: 700, flares: 140, rings: 90, streaks: 420, shards: 260 }); w.fleet = new T.Group(); sc.add(w.zones, w.plan, w.top, w.marks, w.wake, w.fx, w.fleet)
    return w
  }
  function setAct(act) { const old = world; world = worlds[act] ??= build(act); if (old && old !== world) old.fleet.clear(); fit() }

  // -------------------------------------------------------------- the eye: the whole kerb inside the free box, whatever the window
  let box = [0, 0, 1, 1]
  const v3 = V(), ray = new T.Raycaster(), floor = new T.Plane(V(0, 1, 0), 0)
  const px = (x, y, h = 0.6) => { v3.set(x * F, h, y * F).project(cam); return [(v3.x + 1) / 2 * W, (1 - v3.y) / 2 * H] }
  const pointer = new T.Vector2(), at = (sx, sy) => { ray.setFromCamera(pointer.set(sx / W * 2 - 1, 1 - sy / H * 2), cam); const p = ray.ray.intersectPlane(floor, v3); return p ? [p.x / F, p.z / F] : [0, 0] }
  function fit() {
    if (!world) return
    const pitch = 0.86, look = (d, dx, dy) => { cam.aspect = W / H; cam.position.set(0, Math.sin(pitch) * d, Math.cos(pitch) * d); cam.lookAt(0, 0, 0); cam.setViewOffset(W, H, dx, dy, W, H); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); let a = 1e9, b = 1e9, c = -1e9, e = -1e9; for (let i = 0; i < 48; i++) { const t = i / 48 * 6.28318, [x, y] = px(Math.cos(t) * (K.A + 0.6), Math.sin(t) * (K.B + 0.6), 0); a = Math.min(a, x); c = Math.max(c, x); b = Math.min(b, y); e = Math.max(e, y) } return [a, b, c, e] }
    let lo = 40, hi = 400; for (let i = 0; i < 24; i++) { const d = (lo + hi) / 2, [a, b, c, e] = look(d, 0, 0); if (c - a > box[2] - box[0] || e - b > box[3] - box[1]) lo = d; else hi = d }
    const [a, b, c, e] = look(hi, 0, 0); look(hi, (a + c) / 2 - (box[0] + box[2]) / 2, (b + e) / 2 - (box[1] + box[3]) / 2); D = hi
    const A = world.st.A; A.hazeV = [D * 0.98, world.haze[1] * 0.75, world.haze[2], world.haze[3]]
  }
  function resize(w, h, free) { W = w; H = h; box = free; R.setSize(Math.round(W * scale), Math.round(H * scale), false); fin.size(Math.round(W * scale), Math.round(H * scale)); fit() }

  // -------------------------------------------------------------- ships
  const pool = {}, recs = {}
  let mineCones = [], state = null
  const take = (kind) => (pool[kind] ??= []).pop() ?? MAKE[kind]()
  function put3(id, kind, x, y, h, keep) {
    const r = recs[id] ??= { id, kind, ship: take(kind), hurt: { left: 0, right: 0 }, seed: Object.keys(recs).length * 1.7 }
    if (r.kind !== kind) { r.ship.removeFromParent(); (pool[r.kind] ??= []).push(r.ship); r.kind = kind; r.ship = take(kind) }
    if (!keep) { Object.assign(r, { x, y, h, roll: 0, pitch: 0, sink: 0, gone: false }); r.ship.scale.setScalar(SIZE[kind] ?? 1); r.ship.visible = true; world.fleet.add(r.ship); r.ship.damage({ ...r.hurt, bow: 0, power: 0 }); r.ship.blink(0); r.ship.unfold?.(0) }
    return r
  }
  function drop(id) { const r = recs[id]; if (!r) return; r.ship.removeFromParent(); r.ship.damage({ left: 0, right: 0, bow: 0, power: 0 }); (pool[r.kind] ??= []).push(r.ship); delete recs[id] }
  /** stand everything of this state on the road */
  function dress(s, fresh) {
    state = s; if (fresh) for (const id in recs) drop(id)
    const alive = new Set(['me', ...s.foes.map((f) => f.id)]); for (const id in recs) if (!alive.has(id)) drop(id)
    put3('me', 'me', s.me.x, s.me.y, s.me.h); for (const f of s.foes) { const r = put3(f.id, f.kind, f.x, f.y, f.h); r.hp = f.hp; r.max = f.max; r.burn = f.burn; r.shut = !f.open }
    const h = recs.me.hurt; if (fresh) h.left = h.right = 0
    setCones(s.mines); layWakes(s.wakes); world.light.show('red'); world.marks.clear().done()
  }
  function setCones(list) { for (const c of mineCones) c.removeFromParent(); mineCones = []; for (const own of [1, 0]) { const l = list.filter((m) => !!m.mine === !!own && !m.dead); if (!l.length) continue; const G = cones(l.map((m, i) => ({ x: m.x * F, z: m.y * F, a: i, s: 0.72, lit: 1 }))); world.fleet.add(G); mineCones.push(G) } conePaint = list }
  let conePaint = []
  const wakeLook = (cards) => { const d = cards.map((c) => CARDS[c]); return d.some((q) => q.burn || q.bellows || q.flash) ? '#ff9a3c' : d.some((q) => q.smoke) ? '#fff6ff' : d.some((q) => q.stop) ? '#8f5be0' : '#8fe6ff' }
  function trail(P, pts, color, k = 1) { if (pts.length < 2) { P.glow(pts[0][0], pts[0][1], 4, { color, k: 1.6 * k }); return } P.stroke(pts, { w: 0.7 * F * 0.8, style: 'trail', color, k: 0.62 * k }); for (const s of [-1, 1]) P.stroke(offset(pts, s * 0.7 * F), { w: 0.09, style: 'dash', period: 1.6, color, k: 0.9 * k }) }
  function layWakes(list) { const P = world.wake.clear(); for (const w of list) { const pts = []; for (let i = 0; i < w.p.length; i += 2) pts.push([w.p[i] * F, w.p[i + 1] * F]); trail(P, pts, wakeLook(w.lay.map((l) => l.c))) } for (const m of conePaint) ringOf(P, m, m.mine); P.done() }
  const ringOf = (P, m, own, k = 1) => own ? P.ring(m.x * F, m.y * F, 1.7, { w: 0.12, color: PAINT.you, k: 0.9 * k }) : P.stroke(Array.from({ length: 20 }, (_, i) => [m.x * F + Math.cos(i / 20 * 6.28318) * 1.9, m.y * F + Math.sin(i / 20 * 6.28318) * 1.9]), { shut: true, w: 0.3, style: 'teeth', period: 1.1, color: PAINT.them, k: 1.0 * k })

  // -------------------------------------------------------------- the plan, in paint
  const toWorld = (p) => { const o = []; for (let i = 0; i < p.length; i += 3) o.push([p[i] * F, p[i + 1] * F, p[i + 2] * RAD]); return o }
  function mesh(pos, uv, ix, kind, color, k, hi, near = 0) {
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('q', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix)
    const m = new T.Mesh(g, new T.ShaderMaterial({ ...zone, stencilRef: ref = ref % 250 + 1, uniforms: { ...U, c: { value: col(color) }, k: { value: k }, hi: { value: hi }, near: { value: near }, kind: { value: kind } } })); m.frustumCulled = false; m.renderOrder = kind > 1.5 ? -39 : -36; world.zones.add(m); return m
  }
  /** the ground beside a course, from lo to hi on one side (-1 left, 1 right, 0 both) */
  function strip(path, side, lo, hi, who, k, { near = 0, ends = K.HALF } = {}) {
    const p = toWorld(path); if (ends) { const f = p[0], l = p[p.length - 1]; p.unshift([f[0] - Math.cos(f[2]) * ends * F, f[1] - Math.sin(f[2]) * ends * F, f[2]]); p.push([l[0] + Math.cos(l[2]) * ends * F, l[1] + Math.sin(l[2]) * ends * F, l[2]]) }
    const pos = [], uv = [], ix = [], a = (side ? lo * side : -hi) * F, b = (side ? hi * side : hi) * F; let run = 0
    p.forEach(([x, z, h], i) => { if (i) run += Math.hypot(x - p[i - 1][0], z - p[i - 1][1]); const nx = -Math.sin(h), nz = Math.cos(h); for (const o of [a, b]) { pos.push(x + nx * o, 0.03, z + nz * o); uv.push(run, o) } if (i) { const q = i * 2; ix.push(q - 2, q - 1, q, q, q - 1, q + 1) } })
    return mesh(pos, uv, ix, who === 'me' ? 0 : 1, who === 'me' ? PAINT.you : PAINT.them, k, hi * F, near * F)
  }
  const ahead = (x, y, h, l) => { const c = Math.cos(h * RAD), s = Math.sin(h * RAD), o = []; for (let i = 0; i <= 6; i++) o.push(x + c * l * i / 6, y + s * l * i / 6, h); return o }
  /** everywhere the wheel lets you end */
  function fan(s, k) {
    const r = rules.reach(s), pos = [], uv = [], ix = [], NL = 3, NT = 16, w = NT * 2 + 1
    for (let i = 0; i <= NL; i++) { const l = lerp(r.lo, r.hi, i / NL), m = Math.min(270, rules.most(s, l)); for (let j = -NT; j <= NT; j++) { const e = rules.endOf(s, l, m * j / NT), rim = (e.x / K.A) ** 2 + (e.y / K.B) ** 2 > 0.95; pos.push(e.x * F, 0.025, e.y * F); uv.push(0, !rim && (i === 0 || i === NL || Math.abs(j) === NT) ? 1 : 0.4); if (i && j > -NT) { const a = i * w + j + NT; for (const t of [[a - w - 1, a - w, a - 1], [a - 1, a - w, a]]) if (t.every((u, n) => { const v = t[(n + 1) % 3]; return Math.hypot(pos[u * 3] - pos[v * 3], pos[u * 3 + 2] - pos[v * 3 + 2]) < 3.2 * F })) ix.push(...t) } } }
    mesh(pos, uv, ix, 2, '#ffffff', k, 1)
  }
  function clear() { for (const m of [...world.zones.children]) { world.zones.remove(m); m.geometry.dispose(); m.material.dispose() } world.plan.clear().done(); world.top.clear().done(); planned = null }
  let planned = null
  /** what will happen if the turn ends now. s: the state with what the hand holds already in it; fc: forecast(s) */
  function plan(s, fc, { bright = false, more = null, hover = null } = {}) {
    clear(); planned = { s, fc }
    const P = world.plan, O = world.top, ev = fc.events, mine = ev.find((e) => e.t === 'sail' && e.id === 'me'), path = mine.path, n = path.length - 3, end = [path[n], path[n + 1], path[n + 2] + (mine.swing || 0)], fired = new Set()
    fan(s, bright ? 1.25 : 0.8); if (more) fan(more, 0.5)
    for (const e of ev) if (e.by === 'me' && e.t === 'hit' && e.side) fired.add(e.side)
    const load = (side) => s.ports[side].some((l) => !CARDS[l.c].stays)
    for (const [side, q] of [['port', -1], ['starboard', 1]]) { const far = s.ports[side].some((l) => CARDS[l.c].far) ? 2 : 1; strip(path, q, 0.45, K.REACH * far, 'me', load(side) ? 0.95 : fired.has(side) ? 0.52 : 0.34, { near: K.CLOSE }) }
    if (load('bow')) strip(ahead(end[0], end[1], end[2], K.BOW * (s.ports.bow.some((l) => CARDS[l.c].far) ? 2 : 1)), 0, 0, 0.25, 'me', 1, { ends: 0 })
    const back = s.ports.stern.filter((l) => !CARDS[l.c].stays); if (back.length) trail(P, toWorld(path), wakeLook(back.map((l) => l.c)), 0.8)
    if (fc.next) for (const m of fc.next.mines) if (m.mine && !s.mines.some((o) => o.x === m.x && o.y === m.y)) { ringOf(P, m, true); P.glow(m.x * F, m.y * F, 2, { color: PAINT.you, k: 0.8 }) }
    const pts = toWorld(path); if (pts.length > 2) P.course(pts, 'you', { body: 1.8 }); P.ghost(recs.me.ship.outline, end[0] * F, end[1] * F, end[2] * RAD, 'you')
    // the others: where each goes, what she sweeps on the way. Bright when it lands on somebody
    const where = {}, mute = {}
    for (const f of s.foes) { where[f.id] = [f.x, f.y, f.h]; mute[f.id] = new Set() }
    for (const v of ev) { if (v.t === 'mute') mute[v.to].add(v.side); if (v.t === 'hurt' && v.answer) mute[v.from].add(v.side); if ((v.t === 'push' || v.t === 'towed') && where[v.to]) where[v.to] = [v.x, v.y, v.h ?? where[v.to][2]] }
    const lands = new Set(ev.filter((v) => (v.t === 'hurt' && !v.answer && v.from) || (v.t === 'hit' && v.by !== 'me' && v.by !== 'fire')).map((v) => v.from ?? v.by)), ends = {}
    for (const f of s.foes) {
      const k = KINDS[f.kind], go = ev.find((v) => v.t === 'sail' && v.id === f.id), dim = hover && hover !== f.id ? 0.4 : 1, [wx, wy, wh] = where[f.id], r = recs[f.id], size = SIZE[f.kind]
      const out = r ? r.ship.outline.map((o) => o.map((p) => [p[0] * size, p[1] * size])) : []
      if (wx !== f.x || wy !== f.y || wh !== f.h) { P.ghost(out, wx * F, wy * F, wh * RAD, 'them', { k: 0.5 }); P.stroke([[f.x * F, f.y * F], [wx * F, wy * F]], { w: 0.5, style: 'chevron', period: 1.6, color: '#ffe07a', k: 1.1 }) }
      if (!go) continue
      const p = go.path, m = p.length - 3, g = [p[m], p[m + 1], p[m + 2]]; ends[f.id] = g
      if (f.open && !mute[f.id].has('all')) for (const u of k.guns) {
        if (mute[f.id].has(u.side)) continue
        const a = (hover === f.id ? 1.25 : lands.has(f.id) ? 0.95 : 0.42) * dim
        if (u.side === 'bow') strip(ahead(g[0], g[1], g[2], u.reach), 0, 0, 0.25, 'them', a * 1.15, { ends: 0 }); else if (u.side === 'touch') strip(p, 0, 0, k.r, 'them', a * 0.9, { ends: 0 }); else strip(p, u.side === 'port' ? -1 : 1, 0.3, u.reach, 'them', a * 0.8)
      }
      if (m > 0 && f.kind !== 'link') P.course(toWorld(p), 'them', { body: r.ship.wid / 2 * size * 0.9, k: 0.95 * dim })
      if (m > 0) P.ghost(out, g[0] * F, g[1] * F, g[2] * RAD, 'them', { k: (f.kind === 'link' ? 0.6 : 0.95) * dim })
      for (const q of ev) if (q.t === 'mine' && q.by === f.id) ringOf(P, q, false)
      if (hover === f.id && fc.next) { const nx = fc.next.foes.find((q) => q.id === f.id); if (nx?.plan?.len) { const t = rules.track(nx.x, nx.y, nx.h, nx.plan.len, nx.plan.turn).map((q) => [q[0] * F, q[1] * F]); P.stroke(t, { w: 0.14, style: 'dash', period: 1.4, k: 0.9 }); const l = rules.track(nx.x, nx.y, nx.h, nx.plan.len, nx.plan.turn).at(-1); for (const o of out) P.stroke(put(o, l[0] * F, l[1] * F, l[2] * RAD), { w: 0.1, style: 'dash', period: 1.2, k: 0.8, shut: true }) } }
    }
    // who hits whom: a line from the place where it is honked to the hull it lands on
    const seen = new Set(), from = (id, a) => { const q = ev.find((v) => v.t === 'sail' && v.id === id); return q ? pathAt(q.path, q.of, a) : where[id] }
    for (const v of ev) {
      if (v.t === 'hit' && v.by === 'me' && !v.wake && v.side && v.card !== 'crash' && v.card !== 'mine') { const key = v.to + v.at + v.side; if (seen.has(key)) continue; seen.add(key); const f = s.foes.find((q) => q.id === v.to), a = pathAt(path, mine.of, v.at); O.stroke([[a[0] * F, a[1] * F], [f.x * F, f.y * F]], { w: 0.16 + 0.10 * Math.min(4, v.m || 1), style: 'solid', color: '#e6fff0', k: 0.85 }) }
      if (v.t === 'hurt' && v.from) { const a = v.answer ? where[v.from] && s.foes.find((q) => q.id === v.from) : null, b = a ? [a.x, a.y] : from(v.from, v.at), c = v.answer ? pathAt(path, mine.of, v.at) : end; O.stroke([[b[0] * F, b[1] * F], [c[0] * F, c[1] * F]], { w: 0.42, style: 'teeth', period: 1.3, color: PAINT.them, k: 1.25 }) }
      if (v.t === 'hit' && v.by !== 'me' && v.by !== 'fire' && v.card !== 'mine') { const b = from(v.by, v.at), i = s.foes.findIndex((q) => q.id === v.by), j = s.foes.findIndex((q) => q.id === v.to), d = i > j ? from(v.to, 1) : where[v.to]; if (b && d) O.stroke([[b[0] * F, b[1] * F], [d[0] * F, d[1] * F]], { w: 0.34, style: 'teeth', period: 1.3, color: PAINT.them, k: 1.0 }) }
    }
    P.done(); O.done(); return { end, where, ends }
  }

  // -------------------------------------------------------------- the turn, played
  let playing = null
  /** on: { pop(x, y, dmg, kind, m), hp(id, hp), mine(hp, e), sound(name, k), done() } */
  function play(was, all, next, on, quick = 1) {
    let turnOf = 0; const ev = all.map((e) => ({ ...e, act: (turnOf = e.act || turnOf) })) // a wreck does not say in whose go it happened: it is the go it stands in
    clear(); world.light.show('green')
    const mine = ev.find((e) => e.t === 'sail' && e.id === 'me'), my = ev.filter((e) => !e.act && e !== mine), len = (mine.path.length / 3 - 1) * 0.45, cues = [], fxs = [], moves = [], me = recs.me
    const cue = (t, f) => cues.push([t, f]), show = (t0, d, draw) => fxs.push({ t0, d, draw })
    // where she is at each moment: she runs, slows as she draws level, and runs on
    const stops = [...new Set(my.filter((e) => ['pass', 'ram', 'boom'].includes(e.t)).map((e) => e.at))].sort((a, b) => a - b), D0 = 0.5 + 0.17 * len, knots = [[0.12, 0]]; let t = 0.12, a0 = 0
    for (const a of stops) { t += Math.max(0.02, (a - a0) * D0); knots.push([t, a]); if (a < 0.995) { t += 0.46; a0 = Math.min(a + 0.035, 1); knots.push([t, a0]) } else a0 = a }
    if (a0 < 1) { t += (1 - a0) * D0; knots.push([t, 1]) }
    const T1 = t, when = (a) => { for (const [q, b] of knots) if (b >= a - 1e-6) return q; return T1 }, prog = (q) => { if (q <= knots[0][0]) return 0; for (let i = 1; i < knots.length; i++) if (q <= knots[i][0]) { const [t0, a] = knots[i - 1], [t1, b] = knots[i], k = (q - t0) / (t1 - t0); return a + (b - a) * (knots.length === 2 ? k * k * (3 - 2 * k) * 0.5 + k * 0.5 : k) } return 1 }
    moves.push({ r: me, path: mine.path, of: mine.of, at: prog, t0: 0, t1: T1, swing: mine.swing || 0 })
    cue(0, () => on.sound('drive', len))
    // one honk of one side of one ship, and what lands from it
    const dist = (r, q) => Math.max(1.5, Math.hypot(q.x - r.x, q.y - r.y) * F - 4.5)
    const blast = (r, side, t0, to, power = 1) => { if (!r?.ship.count[side]) return; let d = 7; cue(t0, () => { d = to ? dist(r, to) : (KINDS[r.kind]?.guns[0]?.reach ?? 5) * F * 0.8; on.sound('honk', { r, n: r.ship.count[side], power, me: r === me }) }); show(t0, 3.4, (q) => { r.lean = Math.max(-0.3, Math.min(0.3, (r.lean ?? 0) + honk(world.fx, r.ship, side, q, { dist: d, lean: false, power }))) }) }
    const hits = (list, t0) => { // everything that lands on one ship at once is one number
      const by = new Map(); for (const e of list) { const k = e.to; if (!by.has(k)) by.set(k, []); by.get(k).push(e) }
      for (const [id, l] of by) { const h = l.filter((e) => e.t === 'hit'), r = () => recs[id], n = h.reduce((a, e) => a + e.dmg, 0), last = h[h.length - 1]; if (n) { const src = l[0]; cue(t0, () => { const q = r(); if (!q) return; const s = where(q, src); land(q, s, Math.min(6, 2 + h.length), n, t0); on.pop(q.x, q.y, n, src.by === 'me' || src.by === 'fire' ? 'you' : 'them', Math.max(...h.map((e) => e.m || 1))); on.hp(id, last.hp); q.hp = last.hp; on.sound('hit', n) }) }
        for (const e of l) if (e.t === 'burn') cue(t0 + 0.1, () => { const q = r(); if (q) { q.burn = e.burn; on.burn(id, e.burn) } }); for (const e of l) if (e.t === 'dies') cue(t0 + 0.28, () => die(id, e)); for (const e of l) if (e.t === 'yields') cue(t0 + 0.5, () => { on.flag(id); const q = r(); if (q) q.gaveUp = true }) }
    }
    const where = (q, e) => { const s = e.by === 'me' ? me : recs[e.by], side = s && s !== q ? rules.sideOf(q.x, q.y, q.h, s.x, s.y) : 'port'; return side === 'port' ? 'left' : side === 'starboard' ? 'right' : Math.sin(q.h) > 0 ? 'left' : 'right' }
    const land = (q, side, n, dmg) => { const b = q.hurt[side], to = clamp(q === me ? b + dmg / K.HEALTH * 1.4 : Math.max(b, 1 - (q.hp - dmg) / (q.max || 30)) ), t0 = P.t; q.hurt[side] = to; show(t0, 3.2, (z) => { q.lean = (q.lean ?? 0) + struck(world.fx, q.ship, side, z, { hits: n, hurt: to, before: b, lean: false, seed: n + 3 }) }) }
    const die = (id) => { const q = recs[id]; if (!q || q.gone) return; q.gone = true; on.sound('die'); on.hp(id, 0); const side = q.hurt.left > q.hurt.right ? 'left' : 'right', t0 = P.t; show(t0, 3.6, (z) => { dying(world.fx, q.ship, z, { side }); q.sink = z > 1.3 ? (z - 1.3) ** 2 * 5 : 0; if (z > 3.2) q.ship.visible = false }) }
    // yours: each ship she passes is honked at once, from the side it lies on
    const landing = (e) => e.by === 'me' && !e.wake && e.side && !e.answer && e.card !== 'crash' && e.card !== 'mine' && e.card !== 'ram'
    const groups = new Map(); for (const e of my) if (landing(e) && ['hit', 'burn', 'dies', 'mute', 'stop', 'hook'].includes(e.t)) { const k = `${e.at}|${e.side}|${e.again ? 1 : 0}`; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(e) }
    let bowEnd = T1
    for (const [k, l] of groups) { const [a, side, again] = k.split('|'), t0 = side === 'bow' ? T1 + 0.12 : again === '1' ? T1 + 0.2 : when(+a) - 0.05, to = recs[l[0].to]; blast(me, LR[side], t0, to); hits(l, t0 + FLIGHT); bowEnd = Math.max(bowEnd, t0 + FLIGHT + 0.35) }
    if (my.some((e) => e.t === 'bow' && !e.n)) blast(me, 'front', T1 + 0.12, null)
    let afterRam = 0
    for (const e of my) {
      const q = when(e.at ?? 1)
      if (e.t === 'ram') { cue(q, () => { const o = recs[e.to], p = V(lerp(me.x, o.x, 0.6) * F, 0.9, lerp(me.y, o.y, 0.6) * F), h = me.h * RAD, t0 = P.t; on.sound('crash', 1); show(t0, 4, (z) => crash(world.fx, p, h, z, { power: 1.25 })); me.nod = P.t }); afterRam = q }
      if (e.t === 'hit' && ['ram', 'crash', 'mine'].includes(e.card)) hits([e], q + (e.card === 'ram' ? 0.03 : 0.28))
      if (e.t === 'dies') cue(q + 1.3, () => die(e.to))
      if (e.t === 'push' || e.t === 'towed') cue(e.t === 'towed' ? T1 - 0.4 : e.side ? (e.side === 'bow' ? T1 + 0.12 : q) + FLIGHT + 0.02 : q + 0.04, () => { const o = recs[e.to]; if (o) o.slide = { x: e.x, y: e.y, h: e.h ?? o.h, x0: o.x, y0: o.y, h0: o.h, t0: P.t } })
      if (e.t === 'boom') boom(q, e)
      if (e.t === 'hit' && e.answer) answerBack(e, q + 0.62, my)
      if (e.t === 'hurt') hurtMe(q + (e.answer ? 0.62 : 0.02), e, e.answer)
    }
    const backs = new Set(); function answerBack(e, q, l) { const k = e.to + e.at; if (backs.has(k)) return; backs.add(k); blast(me, LR[e.side], q, recs[e.to]); hits(l.filter((v) => v.to === e.to && v.at === e.at && (v.answer || v.t === 'dies')), q + FLIGHT) }
    function facing(f, x, y) { return (y - f.y) * Math.cos(f.h * RAD) - (x - f.x) * Math.sin(f.h * RAD) < 0 ? 'port' : 'starboard' }
    function boom(q, e) { cue(q, () => { const p = V(e.x * F, 1.2, e.y * F), t0 = P.t; on.sound('crash', 0.7); for (const G of mineCones) hideCone(G, e); show(t0, 3, (z) => crash(world.fx, p, z * 0, z, { power: 0.8, color: '#ff5a63' })) }) }
    function hideCone(G, e) { G.children.forEach((m) => { if (!m.isInstancedMesh) return; const M = new T.Matrix4(), p = V(); for (let i = 0; i < m.count; i++) { m.getMatrixAt(i, M); p.setFromMatrixPosition(M); if (Math.hypot(p.x - e.x * F, p.z - e.y * F) < 0.4) { M.makeScale(0, 0, 0); m.setMatrixAt(i, M); m.instanceMatrix.needsUpdate = true } } }) }
    function hurtMe(q, e, answer) { // a hit on you: their horn, then your side
      const from = recs[e.from]; if (from && KINDS[from.kind].guns[0]?.side !== 'touch') blast(from, LR[KINDS[from.kind].guns[0]?.side === 'bow' ? 'bow' : e.gun ?? facing(from, ...pathAt(mine.path, mine.of, e.at))], q - (answer ? 0.36 : 0), me); const t1 = from ? (answer ? q + 0.06 : q + FLIGHT) : q
      if (from && KINDS[from.kind].guns[0]?.side === 'touch') cue(q, () => { const p = V(lerp(me.x, from.x, 0.5) * F, 0.9, lerp(me.y, from.y, 0.5) * F), h = from.h * RAD, t0 = P.t; on.sound('crash', 1.2); show(t0, 4, (z) => crash(world.fx, p, h, z, { power: 1.4 })) })
      cue(from && KINDS[from.kind].guns[0]?.side === 'touch' ? q : t1, () => { const side = e.side === 'port' ? 'left' : e.side === 'starboard' ? 'right' : from && (from.y - me.y) * Math.cos(me.h * RAD) - (from.x - me.x) * Math.sin(me.h * RAD) < 0 ? 'left' : 'right'; land(me, side, Math.min(6, 2 + Math.round(e.dmg / 3)), e.dmg); on.mine(e.hp, e, me.x, me.y); on.sound(e.dmg ? 'hurt' : 'clang', e.dmg); shake = Math.max(shake, 0.25 + e.dmg * 0.02) })
      return t1
    }
    // which of her two sides it was: the one you lie on, where you ended, when it goes off
    const last = mine.path.length - 3, mx = mine.path[last], my2 = mine.path[last + 1]
    const gunSide = (e, go) => { const g = go.find((q) => q.id === e.from); if (!g) return 'port'; const [x, y, h] = pathAt(g.path, g.of, e.at); return facing({ x, y, h }, mx, my2) }
    // the others, one after another; each begins when the one before has landed what it had to land
    const acts = Math.max(0, ...ev.map((e) => e.act || 0)); let tA = Math.max(T1 + 0.25, bowEnd, afterRam ? afterRam + 0.8 : 0), end = tA
    for (let i = 1; i <= acts; i++) {
      const l = ev.filter((e) => e.act === i), go = l.filter((e) => e.t === 'sail'), lead = go[0], d = lead ? 0.42 + 0.13 * (lead.path.length / 3 - 1) * 0.45 : 0.3, t0 = tA; let shot = 0
      const fire = l.filter((e) => e.by === 'fire'); if (fire.length) { hits(fire, t0); }
      for (const g of go) { const r = recs[g.id]; if (r) moves.push({ r, path: g.path, of: g.of, t0: t0 + 0.08, t1: t0 + 0.08 + d, at: (q) => { const k = clamp((q - t0 - 0.08) / d); return k * k * (3 - 2 * k) * 0.6 + k * 0.4 } }) }
      const T = (e) => t0 + 0.08 + (e.at ?? 0) * d, seen = new Set()
      for (const e of l) {
        if (e.t === 'boom') boom(T(e), e)
        if (e.t === 'mine') cue(T(e), () => { const r = recs[e.by]; if (r) r.open = P.t; const G = cones([{ x: e.x * F, z: e.y * F, s: 0.72, lit: 1 }]); world.fleet.add(G); mineCones.push(G); on.sound('drop') })
        if (e.t === 'dies' && e.by === 'me') cue(T(e) + 0.2, () => die(e.to))
        if ((e.wake || e.card === 'mine') && (e.t === 'hit' || e.t === 'burn')) { hits([e], T(e)); shot = Math.max(shot, T(e) + 0.2) }
        if (e.t === 'hurt' && e.from) { const u = KINDS[recs[e.from]?.kind]?.guns[0]?.side; const q = u === 'touch' ? T(e) : u === 'bow' ? T(e) + 0.05 : T(e); const gun = u === 'bow' ? 'bow' : gunSide(e, go); shot = Math.max(shot, hurtMe(q, { ...e, gun }, false)) }
        if (e.t === 'miss') { blast(recs[e.by], 'front', T(e) + 0.05, null, 0.85) }
        if (e.t === 'hit' && e.by !== 'me' && e.by !== 'fire' && e.card !== 'mine') { const key = e.by + e.at + e.side; if (recs[e.by] && KINDS[recs[e.by].kind].guns[0]?.side !== 'touch' && !seen.has(key)) { seen.add(key); if (!l.some((v) => v.t === 'hurt' && v.from === e.by && v.at === e.at)) blast(recs[e.by], LR[e.side], T(e), recs[e.to]) } hits(l.filter((v) => v.to === e.to && (v === e || (v.t === 'dies' && v.by === e.by))), T(e) + (e.side === 'touch' ? 0 : FLIGHT)); shot = Math.max(shot, T(e) + FLIGHT) }
        if (e.t === 'hit' && e.by === 'me' && e.answer) answerBack(e, T(e) + 0.55, l)
        if (e.t === 'yields') cue(T(e) + 0.4, () => on.flag(e.to))
      }
      tA = Math.max(t0 + 0.42, shot ? shot + 0.12 : t0 + 0.36); end = Math.max(end, t0 + d + 0.1, shot + 0.3)
    }
    for (const e of my) if (e.t === 'yields') cue(T1 + 0.5, () => on.flag(e.to))
    const dead = ev.some((e) => e.t === 'dies'), P = playing = { t: 0, rate: quick, cues: cues.sort((a, b) => a[0] - b[0]), fxs, moves, total: end + (dead ? 1.0 : 0.55), next, on, me, path: mine.path, of: mine.of, prog, T1 }
    return P.total
  }

  // -------------------------------------------------------------- the clock
  let shake = 0, jump = 0 // how far the last turn, as it was played, ended from the state it led to
  const blink = (t) => (Math.sin(t * 7.5) > -0.2 ? 1 : 0.05)
  function tick(dt) {
    clock += dt; clearFlashes(); const w = world, fx = w.fx; fx.begin(cam); U.uTime.value = clock
    for (const id in recs) { recs[id].lean = 0; recs[id].v = 0 }
    if (playing) {
      const P = playing, me = recs.me; P.t += dt * P.rate; while (P.cues.length && P.cues[0][0] <= P.t) P.cues.shift()[1]()
      for (const m of P.moves) {
        const r = m.r; if (P.t < m.t0 || m.over || r.gone) continue; if (r.slide) { if (r === me) continue; r.slide = null }
        const k = m.at(P.t), [x, y, h] = pathAt(m.path, m.of, k), v = Math.hypot(x - r.x, y - r.y) / Math.max(dt * P.rate, 1e-3), dh = ((h - r.h + 540) % 360) - 180; r.x = x; r.y = y; r.v = v; r.bank = lerp(r.bank ?? 0, clamp(dh / Math.max(dt * P.rate, 1e-3) * 0.0011, -0.09, 0.09), 0.25); r.h = h + (m.swing ? m.swing * smooth(m.t1 - 0.35, m.t1, P.t) : 0)
        if (P.t >= m.t1) { m.over = true; r.bank = 0 }
        if ((x / K.A) ** 2 + (y / K.B) ** 2 > 0.985 && v > 0.3) { const nx = x / K.A ** 2, ny = y / K.B ** 2, l = Math.hypot(nx, ny), c = V((x + nx / l * 0.5) * F, 0.8, (y + ny / l * 0.5) * F), d = V(Math.cos(h * RAD), 0, Math.sin(h * RAD)); scrape(fx, c.clone().addScaledVector(d, -3), c, 1, clock, { power: 0.8 }); if (!r.rub) { r.rub = 1; P.on.sound('scrape') } }
      }
      const run = P.prog(Math.min(P.t, P.T1)); if (run > 0.02 && P.path.length > 9) { const n = Math.floor(run * P.of) * 3 + 3, pts = toWorld(P.path.slice(0, Math.max(6, n))); w.marks.clear().marks(pts, { body: 1.35, k: 0.75 }).done() }
      P.fxs = P.fxs.filter((f) => P.t < f.t0 + f.d); for (const f of P.fxs) if (P.t >= f.t0) f.draw(P.t - f.t0)
      if (P.t >= P.total) { const { next, on } = P; playing = null; jump = Math.max(...[['me', next.me], ...next.foes.filter((f) => recs[f.id]).map((f) => [f.id, f])].map(([id, q]) => Math.hypot(recs[id].x - q.x, recs[id].y - q.y) + Math.abs(((recs[id].h - q.h + 540) % 360) - 180) / 90)); for (const id in recs) recs[id].slide = recs[id].rub = null; on.done(next) }
    }
    for (const id in recs) {
      const r = recs[id], s = r.ship, busy = !!playing
      if (r.slide) { const q = r.slide, k = clamp(((playing?.t ?? 9e9) - q.t0) / 0.45), e = 1 - (1 - k) ** 3; r.x = lerp(q.x0, q.x, e); r.y = lerp(q.y0, q.y, e); r.h = turnTo(q.h0, q.h, e) }
      s.place(r.x * F, r.y * F, r.h * RAD); s.position.y = Math.sin(clock * 0.9 + r.seed) * 0.07 - (r.sink || 0)
      if (!r.gone) s.lean(clamp(r.lean + (r.bank ?? 0) + Math.sin(clock * 0.7 + r.seed) * 0.008, -0.4, 0.4), 0)
      if (r.gone) continue
      const p = planned, f = p?.s.foes.find((q) => q.id === id), turn = id === 'me' ? p?.s.plan.turn : f?.plan?.turn, len = id === 'me' ? p?.s.plan.len : f?.plan?.len, was = id === 'me' ? p?.s.me.len : f?.len
      s.lamps({ head: 0.9, left: !busy && turn < -8 ? blink(clock + r.seed) : 0, right: !busy && turn > 8 ? blink(clock + r.seed) : 0, brake: !busy && len !== undefined && len < was - 0.4 ? 1 : 0, beacon: r.kind === 'ram' || r.kind === 'head' ? blink(clock) : 0 })
      if (r.kind === 'sower') s.unfold?.(r.open !== undefined && busy ? smooth(0, 0.3, playing.t - r.open + 0.3) * (1 - smooth(0.6, 1.1, playing.t - r.open)) : 0)
      thrust(fx, s, clock, clamp((r.v || 0) / 3) * (busy ? 1 : 0)); smoke(fx, s, clock + r.seed, { vel: Math.min(6, (r.v || 0) * F * 0.35), k: phone ? 0.7 : 1 })
      if (r.burn > 0) { for (let i = 0; i < 4; i++) { const a = (clock * 1.3 + i * 0.27 + r.seed) % 1, q = V((i - 1.5) * 1.1, 1.8 + a * 2.6, Math.sin(i * 9) * 0.6).applyMatrix4(s.matrixWorld); fx.flare(q, 1.3 * (1 - a) + 0.2, i % 2 ? '#ffb13c' : '#ff6a5a', { k: 0.8 * (1 - a), turn: clock * 3 + i, points: 5 }) } burning(fx, s, 'left', clock, { k: 0.5 }) }
      else if (Math.max(r.hurt.left, r.hurt.right) > 0.55) burning(fx, s, r.hurt.left > r.hurt.right ? 'left' : 'right', clock, { k: 0.5 })
      if (!busy) for (const g of s.guns) { const side = g.side === 'left' ? 'port' : g.side === 'right' ? 'starboard' : 'bow'; let heat = 0; if (id === 'me') heat = p && p.s.ports[side].some((l) => !CARDS[l.c].stays) ? 0.75 + 0.2 * Math.sin(clock * 5 + g.i) : 0.12; else if (f && f.open && f.plan) heat = KINDS[f.kind].guns.some((u) => u.side === side) ? 0.5 + 0.3 * Math.sin(clock * 5 + g.i) : 0; s.setGun(g, 0, heat) }
    }
    fx.end()
    if (shake > 0) { shake = Math.max(0, shake - dt * 1.8); cam.position.y += Math.sin(clock * 71) * shake * 0.5; cam.position.x += Math.sin(clock * 57) * shake * 0.5; cam.updateMatrixWorld() }
  }
  const home = V()
  function render() { world.st.look(0, 0); world.st.render(fin, cam, clock); if (shake > 0) { cam.position.x = 0; cam.position.y = Math.sin(0.86) * D; cam.position.z = Math.cos(0.86) * D; cam.updateMatrixWorld() } return fin.info }
  /** a slow machine gets fewer pixels, never fewer frames */
  function slower() { if (scale > 0.75) { scale *= 0.85; resize(W, H, box) } }
  return {
    setAct, resize, px, at, dress, plan, clear, play, tick, render, slower, recs, get playing() { return playing }, get jump() { return jump }, hurry() { if (playing) playing.rate = Math.max(playing.rate, 5) },
    place: (id) => { const r = recs[id]; return r && !r.gone ? [r.x, r.y] : null }, high: (kind) => ({ me: 3.4, brig: 4.2, head: 4.6, link: 3.6, ram: 4, skiff: 3.2, sower: 3.4, needle: 2.4 })[kind] ?? 3,
    get info() { return fin.info }, dispose() { R.dispose() },
  }
}
