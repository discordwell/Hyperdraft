// scene.js: the road of a fight, in three dimensions. It is given the state and what the rules forecast, and draws them; when a turn is
// played it is given what happened, and shows it. It decides nothing: every place, reach and number here is read from the rules or from their events.
// One length of the rules is F units of the world; the rules' y is the world's z.
import * as T from 'three'
import { makeStage, makeFinish } from './look/stage.js'
import { setSoft, clearFlashes, U, GLSL, col, mix, Geo, many, clamp, smooth, lerp } from './look/kit.js'
import * as S from './look/ships.js'
import * as NEW from './look/standins.js'
import { film, Paint, PAINT, put, offset, lot, streetLamps, trafficLight, cones } from './look/road.js'
import { Fx, honk, struck, scrape, crash, dying, smoke, burning, thrust } from './look/effects.js'
import { BLOWS, DRIVERS_BLOW, HEARD, Props, WIND } from './look/blows.js'
import { makeTurn, timeline } from './turn.js'

export const F = 4
const RAD = Math.PI / 180, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), LR = { port: 'left', starboard: 'right', bow: 'front', stern: 'back' }, BIT = { left: 1, right: 2, front: 4, back: 8 }
const turnTo = (a, b, t) => a + ((((b - a) % 360) + 540) % 360 - 180) * t
export const pathAt = (p, of, at) => { const n = p.length / 3 - 1, f = clamp(at * of, 0, n), i = Math.min(n, Math.floor(f)), j = Math.min(n, i + 1), t = f - i; return [lerp(p[i * 3], p[j * 3], t), lerp(p[i * 3 + 1], p[j * 3 + 1], t), turnTo(p[i * 3 + 2], p[j * 3 + 2], t)] }

// who drives what. likes: the hues a driver takes first, for in one fight each has a hue of its own; size: how large, so that the hull fills the circle the rules touch it by; high: where its number stands
const HUES = { pink: '#ff4fa0', yellow: '#ffd21f', sky: '#39c6ff', orange: '#ff8a1f', white: '#f4f0ff', red: '#ff3348' }
const FRONT = (x, y, s) => (ship) => ship.refit([{ side: 0, x, y, z: 0, s }])
const DRIVERS = {
  courier: { likes: ['pink', 'yellow', 'sky'], size: 1.05, high: 3.2, make: (c) => FRONT(3.0, 1.35, 1.0)(S.courier({ hull: c, box: '#fff4e2' })) },
  paper: { likes: ['orange', 'sky', 'yellow'], size: 1.1, high: 3.6, make: (c) => S.paperBoy({ hull: c }) },
  sunday: { likes: ['pink', 'sky', 'orange'], size: 1.45, high: 4.6, make: (c) => S.sundayDriver({ a: c }) },
  milk: { likes: ['sky', 'white', 'pink'], size: 1.1, high: 3.7, make: (c) => S.milkTruck({ hull: c, cap: c === HUES.pink ? '#39c6ff' : '#ff4fa0' }) },
  tailgater: { likes: ['red', 'orange', 'yellow'], size: 1.2, high: 2.6, make: (c) => S.tailgater({ hull: c, deck: mix(c, '#ffffff', 0.25) }) },
  camper: { likes: ['yellow', 'sky', 'pink'], size: 1.15, high: 3.8, make: (c) => S.camper({ hull: c }) },
  rig: { likes: ['orange', 'sky', 'pink'], size: 1.4, high: 4.6, make: (c) => S.bigRig({ only: 'cab', hull: c }) }, load: { likes: ['orange'], size: 1.4, high: 3.8, make: (c) => S.bigRig({ only: 'trailer', hull: c }) },
  phone: { likes: ['white', 'sky', 'pink'], size: 1.05, high: 4.2, make: NEW.phone }, repo: { likes: ['red', 'sky', 'yellow'], size: 1.05, high: 3.6, make: NEW.repo }, tanker: { likes: ['white', 'orange', 'yellow'], size: 1.15, high: 3.4, make: NEW.tanker }, plow: { likes: ['orange', 'sky', 'yellow'], size: 1.25, high: 3.8, make: NEW.plow }, weaver: { likes: ['yellow', 'sky', 'orange'], size: 1.05, high: 3.2, make: NEW.weaver }, hog: { likes: ['red', 'yellow', 'pink'], size: 1.05, high: 3.4, make: NEW.hog },
  bus: { likes: ['yellow'], size: 1.5, high: 4.6, make: (c) => S.busPart({ front: true, hull: c }) }, trailer: { likes: ['yellow'], size: 1.45, high: 4.4, make: (c) => S.busPart({ hull: c }) },
}
const ME = { size: 1, high: 3.4, make: () => { const s = S.student(); s.addGuns(s.sway, [{ side: 0, x: 3.0, y: 2.35, z: 0, s: 1.15 }]); return s } }
const look = (kind) => kind === 'me' ? ME : DRIVERS[kind] ?? DRIVERS.courier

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

export function makeBoard(canvas, { rules, phone = false, still = false, calm = () => false }) {
  const { K } = rules, RX = (K.A + 0.55) * F, RZ = (K.B + 0.55) * F // the kerb: where the side of a ship touches whose middle is on the rim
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
    road.stroke([[0, -oz - 1.5], [0, -140]], { w: 0.12, style: 'dash', period: 4, k: 0.8 }); road.stroke(arc(0, 6.28318, RX - 1.1, RZ - 1.1, 120), { w: 0.09, k: 0.55 }); if (act === 'noon') { // a road with lanes: everybody on it drives to the right
      const edge = (y) => K.A * Math.sqrt(1 - (y / K.B) ** 2) - 0.35
      K.LANES.slice(1).forEach((y, i) => { const m = (y + K.LANES[i]) / 2; road.stroke([[-edge(m) * F, m * F], [edge(m) * F, m * F]], { w: 0.14, style: 'dash', period: 5, k: 0.75 }) })
      for (const y of K.LANES) for (const x of [-0.72, 0.62]) road.arrow(edge(y) * x * F, y * F, 0, 'ahead', { s: 1.25, k: 0.38 })
    } else road.stroke(arc(0, 6.28318, RX * 0.52, RZ * 0.52, 90), { w: 0.10, style: 'dash', period: 4, k: 0.30 })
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
  const pool = {}, recs = {}, hues = {}, turn = makeTurn(), props = new Props()
  let mineCones = [], conePaint = [], gate = null
  const guns = (kind) => rules.kindOf({ kind }).guns, touches = (kind) => guns(kind)[0]?.side === 'touch', tail = (s, f) => rules.kindOf(f).chain && s.foes.find((q) => rules.kindOf(q).chain) !== f
  /** each driver a hue of its own, and a long ship one for all its parts */
  function paintAll(s) {
    const all = [...s.foes, ...s.due], here = new Set([...all, ...s.blocks].map((f) => f.id)); for (const id in hues) if (!here.has(id)) delete hues[id]
    for (const f of all) { if (hues[f.id]) continue; const kin = rules.kindOf(f).chain && all.find((q) => rules.kindOf(q).chain && hues[q.id]), used = new Set(Object.values(hues)); hues[f.id] = kin ? hues[kin.id] : [...look(f.kind).likes.map((n) => HUES[n]), ...Object.values(HUES)].find((c) => !used.has(c)) ?? HUES[look(f.kind).likes[0]] }
  }
  function put3(id, kind, x, y, h) {
    const key = kind + (hues[id] ?? ''); let r = recs[id]; if (r && r.key !== key) { drop(id); r = null }
    r ??= recs[id] = { id, kind, key, ship: (pool[key] ??= []).pop() ?? look(kind).make(hues[id]), hurt: { left: 0, right: 0 }, seed: Object.keys(recs).length * 1.7, out: { left: 1, right: 1, front: 1, back: 1 }, fold: 0 }
    Object.assign(r, { x, y, h, wreck: false, boot: false, off: { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, roll: 0 }, wx: x * F, wz: y * F, sink: 0, bank: 0, v: 0, gone: false, slide: null, rope: null, rub: null, gaveUp: false }); r.ship.scale.setScalar(look(kind).size); r.ship.visible = true; world.fleet.add(r.ship); r.ship.damage({ ...r.hurt, bow: 0, power: 0 }); r.ship.blink(0)
    return r
  }
  function drop(id) { const r = recs[id]; if (!r) return; r.ship.removeFromParent(); r.ship.damage({ left: 0, right: 0, bow: 0, power: 0 }); (pool[r.key] ??= []).push(r.ship); delete recs[id] }
  /** stand everything of this state on the road; a turn that was still playing is over */
  function dress(s, fresh) {
    turn.stop(); world.fleet.add(props); if (fresh) { for (const id in recs) drop(id); for (const id in hues) delete hues[id] } paintAll(s)
    const alive = new Set(['me', ...s.foes.map((f) => f.id), ...s.blocks.map((q) => q.id)]); for (const id in recs) if (!alive.has(id)) drop(id)
    put3('me', 'me', s.me.x, s.me.y, s.me.h); for (const f of s.foes) { const r = put3(f.id, f.kind, f.x, f.y, f.h); r.hp = f.hp; r.max = f.max; r.burn = f.burn; r.boot = f.tar >= s.turn; if (fresh) { const w = 1 - f.hp / f.max; r.hurt = { left: w, right: w }; r.fold = f.open; r.ship.damage(r.hurt) } }
    for (const q of s.blocks) lieDown(put3(q.id, q.kind, q.x, q.y, q.h))
    if (fresh) { const w = clamp((1 - s.hp / s.max) * 0.8); recs.me.hurt = { left: w, right: w }; recs.me.ship.damage(recs.me.hurt) }
    gate?.removeFromParent(); gate = null; if (s.item.kind === 'cones' && s.item.done === 'open') { const [x1, y1, x2, y2] = rules.endsOf(s.item, K.CONES).map((v) => v * F); gate = cones([{ x: x1, z: y1, a: 0, s: 1.25, lit: 1 }, { x: x2, z: y2, a: 1, s: 1.25, lit: 1 }]); world.fleet.add(gate) }
    setCones(s.mines); layWakes(s); world.light.show('red'); world.marks.clear().done()
  }
  /** a wreck that stays on the road: burnt, dark, on its side */
  function lieDown(r) { r.wreck = true; r.gone = false; r.hurt = { left: 1, right: 1 }; r.ship.damage({ left: 1, right: 1, bow: 0.8, power: 1 }); r.ship.lamps({ head: 0, left: 0, right: 0, brake: 0, beacon: 0, red: 0, engine: 0, home: 0 }); for (const g of r.ship.guns) r.ship.setGun(g, 0, 0, 0) }
  function setCones(list) { for (const c of mineCones) c.removeFromParent(); mineCones = []; const l = list.filter((m) => !m.dead); if (l.length) { const G = cones(l.map((m, i) => ({ x: m.x * F, z: m.y * F, a: i, s: 0.72, lit: 1 }))); world.fleet.add(G); mineCones.push(G) } conePaint = l }
  const wakeLook = (s, cards) => { const d = cards.map((c) => rules.kitOf(s, c)); return d.some((k) => k.smoke) ? '#fff6ff' : d.some((k) => k.burn || k.bellows || k.flash || k.kindle) ? '#ff9a3c' : d.some((k) => k.tar) ? '#8f5be0' : '#8fe6ff' }
  function trail(P, pts, color, k = 1, wide = 1) { const w = K.WAKE * F * wide; if (pts.length < 2) { P.glow(pts[0][0], pts[0][1], 4, { color, k: 1.6 * k }); return } P.stroke(pts, { w: w * 0.8, style: 'trail', color, k: 0.62 * k }); for (const s of [-1, 1]) P.stroke(offset(pts, s * w), { w: 0.09, style: 'dash', period: 1.6, color, k: 0.9 * k }) }
  function layWakes(s) { const P = world.wake.clear(); for (const w of s.wakes) { const pts = []; for (let i = 0; i < w.p.length; i += 2) pts.push([w.p[i] * F, w.p[i + 1] * F]); trail(P, pts, wakeLook(s, w.lay.map((l) => l.c)), 1, w.wide ? 2 : 1) } for (const m of conePaint) ringOf(P, m, m.mine); P.done() }
  const ringOf = (P, m, own, k = 1) => own ? P.ring(m.x * F, m.y * F, 1.7, { w: 0.12, color: PAINT.you, k: 0.9 * k }) : P.stroke(Array.from({ length: 20 }, (_, i) => [m.x * F + Math.cos(i / 20 * 6.28318) * 1.9, m.y * F + Math.sin(i / 20 * 6.28318) * 1.9]), { shut: true, w: 0.3, style: 'teeth', period: 1.1, color: PAINT.them, k: 1.0 * k })

  // -------------------------------------------------------------- the plan, in paint
  const toWorld = (p) => { const o = []; for (let i = 0; i < p.length; i += 3) o.push([p[i] * F, p[i + 1] * F, p[i + 2] * RAD]); return o }
  function mesh(pos, uv, ix, kind, color, k, hi, near = 0) {
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('q', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix)
    const m = new T.Mesh(g, new T.ShaderMaterial({ ...zone, stencilRef: ref = ref % 250 + 1, uniforms: { ...U, c: { value: col(color) }, k: { value: k }, hi: { value: hi }, near: { value: near }, kind: { value: kind } } })); m.frustumCulled = false; m.renderOrder = kind > 1.5 ? -39 : -36; world.zones.add(m); return m
  }
  /** the ground beside a course, from lo to hi on one side (-1 left, 1 right, 0 both) */
  function strip(path, side, lo, hi, who, k, { near = 0, ends = K.HALF, color = PAINT.them } = {}) {
    const p = toWorld(path); if (ends) { const f = p[0], l = p[p.length - 1]; p.unshift([f[0] - Math.cos(f[2]) * ends * F, f[1] - Math.sin(f[2]) * ends * F, f[2]]); p.push([l[0] + Math.cos(l[2]) * ends * F, l[1] + Math.sin(l[2]) * ends * F, l[2]]) }
    const pos = [], uv = [], ix = [], a = (side ? lo * side : -hi) * F, b = (side ? hi * side : hi) * F; let run = 0
    p.forEach(([x, z, h], i) => { if (i) run += Math.hypot(x - p[i - 1][0], z - p[i - 1][1]); const nx = -Math.sin(h), nz = Math.cos(h); for (const o of [a, b]) { pos.push(x + nx * o, 0.03, z + nz * o); uv.push(run, o) } if (i) { const q = i * 2; ix.push(q - 2, q - 1, q, q, q - 1, q + 1) } })
    return mesh(pos, uv, ix, who === 'me' ? 0 : 1, who === 'me' ? PAINT.you : color, k, hi * F, near * F)
  }
  /** the ground round a ship that honks all round */
  function disc(x, y, r, color, k) { const pos = [x * F, 0.03, y * F], uv = [0, 0], ix = [], n = 72, R = r * F; for (let i = 0; i <= n; i++) { const t = i / n * 6.28318; pos.push(x * F + Math.cos(t) * R, 0.03, y * F + Math.sin(t) * R); uv.push(i * 0.75 * Math.max(1, Math.round(6.28318 * R / n / 0.75)), R); if (i) ix.push(0, i, i + 1) } mesh(pos, uv, ix, 1, color, k, R) }
  const ahead = (x, y, h, l) => { const c = Math.cos(h * RAD), s = Math.sin(h * RAD), o = []; for (let i = 0; i <= 6; i++) o.push(x + c * l * i / 6, y + s * l * i / 6, h); return o }
  /** everywhere the wheel lets you end */
  function fan(s, k) {
    const r = rules.reach(s), pos = [], uv = [], ix = [], NL = 3, NT = 16, w = NT * 2 + 1
    for (let i = 0; i <= NL; i++) { const l = lerp(r.lo, r.hi, i / NL), m = Math.min(270, rules.most(s, l)); for (let j = -NT; j <= NT; j++) { const e = rules.endOf(s, l, m * j / NT), rim = (e.x / K.A) ** 2 + (e.y / K.B) ** 2 > 0.95; pos.push(e.x * F, 0.025, e.y * F); uv.push(0, !rim && (i === 0 || i === NL || Math.abs(j) === NT) ? 1 : 0.4); if (i && j > -NT) { const a = i * w + j + NT; for (const t of [[a - w - 1, a - w, a - 1], [a - 1, a - w, a]]) if (t.every((u, n) => { const v = t[(n + 1) % 3]; return Math.hypot(pos[u * 3] - pos[v * 3], pos[u * 3 + 2] - pos[v * 3 + 2]) < 3.2 * F })) ix.push(...t) } } }
    mesh(pos, uv, ix, 2, '#ffffff', k, 1)
  }
  function clear() { for (const m of [...world.zones.children]) { world.zones.remove(m); m.geometry.dispose(); m.material.dispose() } world.plan.clear().done(); world.top.clear().done(); planned = null }
  /** the examiner's item, in parking blue: where it is, and in mint once the course that is drawn does it */
  const BLUE = '#2f5bff', LETTER = [[[-0.5, 1], [-0.5, -1], [0.15, -1], [0.55, -0.78], [0.55, -0.18], [0.15, 0.04], [-0.5, 0.04]]], TICK = [[[-0.75, 0.05], [-0.2, 0.62], [0.85, -0.7]]]
  function test(P, s, yes) {
    const i = s.item; if (i.done !== 'open') return
    const c = yes ? PAINT.youDeep : BLUE, x = i.x * F, z = i.y * F, sign = (sx, sz, h) => { for (const l of yes ? TICK : LETTER) P.stroke(l.map(([a, b]) => [sx + a * h, sz + b * h * 1.45]), { w: h * 0.17, color: '#ffffff', k: 1.5 }) }
    const ring = (cx, cz, r) => { P.fill(Array.from({ length: 40 }, (_, k) => [cx + Math.cos(k / 40 * 6.28318) * r, cz + Math.sin(k / 40 * 6.28318) * r]), { color: c, k: yes ? 1.0 : 0.95 }); P.ring(cx, cz, r, { w: 0.42, k: 1.4 }); if (yes) P.ring(cx, cz, r + 0.9, { w: 0.18, color: PAINT.you, k: 1.4 }) }
    if (i.kind === 'spot') { ring(x, z, K.SPOT * F); sign(x, z, 2.5) }
    if (i.kind === 'pass') { const f = s.foes.find((q) => q.id === i.who); if (f) { const r = rules.kindOf(f).r * F, R = r + K.CLOSE * F; P.fill([...Array.from({ length: 49 }, (_, k) => [f.x * F + Math.cos(k / 48 * 6.28318) * R, f.y * F + Math.sin(k / 48 * 6.28318) * R])], { color: c, k: yes ? 0.9 : 0.6 }); P.ring(f.x * F, f.y * F, R, { w: 0.42, k: 1.4 }) } }
    if (i.kind === 'cones' || i.kind === 'line') {
      const [x1, y1, x2, y2] = rules.endsOf(i, i.kind === 'cones' ? K.CONES : K.LINE).map((v) => v * F), dx = Math.cos(i.h * RAD), dz = Math.sin(i.h * RAD), side = (s.me.x - i.x) * dx + (s.me.y - i.y) * dz < 0 ? -1 : 1
      const band = (a, b) => P.fill([[x1 + dx * a, y1 + dz * a], [x2 + dx * a, y2 + dz * a], [x2 + dx * b, y2 + dz * b], [x1 + dx * b, y1 + dz * b]], { color: c, k: yes ? 1.0 : 0.72 })
      if (i.kind === 'line') { band(0, side * K.SHORT * F); P.stroke([[x1, y1], [x2, y2]], { w: 0.75, k: 1.6 }); sign(x + dx * side * 2, z + dz * side * 2, 1.35) }
      else { band(-1.6, 1.6); P.stroke([[x1, y1], [x2, y2]], { w: 0.3, style: 'dash', period: 1.6, k: 1.5 }); P.stroke([[x + dx * side * 4.2, z + dz * side * 4.2], [x - dx * side * 4.2, z - dz * side * 4.2]], { w: 1.0, style: 'chevron', period: 2.0, k: 1.5, color: yes ? PAINT.you : '#ffffff' }) }
    }
  }
  let planned = null
  /** what will happen if the turn ends now. s: the state with what the hand holds already in it; fc: forecast(s); aims: the drivers that aim at where the drive ends */
  function plan(s, fc, { bright = false, hover = null, aims = new Set() } = {}) {
    clear(); planned = { s, fc, aims }
    const P = world.plan, O = world.top, ev = fc.events, mine = ev.find((e) => e.t === 'sail' && e.id === 'me'), ends = {}, where = {}, mute = {}; if (!mine) { P.done(); O.done(); return { end: [s.me.x, s.me.y, s.me.h], where, ends } }
    const path = mine.path, n = path.length - 3, end = [path[n], path[n + 1], path[n + 2] + (mine.swing || 0)], flung = ev.find((e) => e.t === 'push' && e.to === 'me'), fired = new Set(), kit = (l) => rules.kitOf(s, l.c)
    if (flung) { end[0] = flung.x; end[1] = flung.y } // a crash throws her back: she ends there, not at the end of her course
    fan(s, bright ? 1.25 : 0.8)
    for (const e of ev) if (e.by === 'me' && e.t === 'hit' && e.side) fired.add(e.side)
    const load = (side) => s.ports[side].some((l) => !kit(l).stays), far = (side) => Math.max(1, ...s.ports[side].map((l) => kit(l).far))
    for (const [side, q] of [['port', -1], ['starboard', 1]]) strip(path, q, 0.45, K.REACH * far(side), 'me', load(side) ? 0.95 : fired.has(side) ? 0.52 : 0.34, { near: K.CLOSE })
    if (load('bow')) strip(ahead(end[0], end[1], end[2], K.FRONT * far('bow')), 0, 0, 0.25, 'me', 1, { ends: 0 })
    const back = s.ports.stern.filter((l) => !kit(l).stays); if (back.length) trail(P, toWorld(path), wakeLook(s, back.map((l) => l.c)), 0.8)
    if (fc.next) for (const m of fc.next.mines) if (m.mine && !s.mines.some((o) => o.x === m.x && o.y === m.y)) { ringOf(P, m, true); P.glow(m.x * F, m.y * F, 2, { color: PAINT.you, k: 0.8 }) }
    // the others, each in its own hue: where it goes, what it sweeps on the way. Bright when it lands on somebody
    for (const f of s.foes) { where[f.id] = [f.x, f.y, f.h]; mute[f.id] = f.mute }
    for (const q of s.blocks) { where[q.id] = [q.x, q.y, q.h]; P.ring(q.x * F, q.y * F, (q.r + 0.25) * F, { w: 0.16, style: 'dash', period: 1.4, color: '#ffb13c', k: 0.9 }) }
    const from = (id, a) => { const q = ev.find((v) => v.t === 'sail' && v.id === id); return q ? pathAt(q.path, q.of, a) : where[id] }
    for (const v of ev) { if (v.t === 'mute' && !v.wake) mute[v.to] |= v.quiet === 'all' ? 15 : BIT[LR[v.quiet]] ?? 0; if (v.t === 'hurt' && v.answer) { const f = s.foes.find((q) => q.id === v.from), a = pathAt(path, mine.of, v.at); mute[v.from] |= BIT[LR[rules.sideOf(f.x, f.y, f.h, a[0], a[1])]] ?? 0 } if ((v.t === 'push' || v.t === 'towed') && where[v.to]) where[v.to] = [v.x, v.y, v.h ?? where[v.to][2]]; if (v.t === 'spin' && where[v.to]) where[v.to] = [where[v.to][0], where[v.to][1], v.h] }
    // where she stands at each moment of their turn: somebody may shove her
    const stood = new Map(); let mineAt = end; for (const v of ev) { if (v.t === 'push' && v.to === 'me') mineAt = [v.x, v.y, end[2]]; stood.set(v, mineAt) }
    const lands = new Set(ev.filter((v) => (v.t === 'push' && v.to === 'me') || (v.t === 'hurt' && !v.answer && v.from) || (v.t === 'hit' && v.by !== 'me' && v.by !== 'fire')).map((v) => v.from ?? v.by))
    for (const f of s.foes) {
      const k = rules.kindOf(f), go = ev.find((v) => v.t === 'sail' && v.id === f.id), dim = hover && hover !== f.id ? 0.4 : 1, [wx, wy, wh] = where[f.id], r = recs[f.id], size = look(f.kind).size, color = hues[f.id], part = tail(s, f)
      const out = r ? r.ship.outline.map((o) => o.map((p) => [p[0] * size, p[1] * size])) : []
      if (aims.has(f.id)) { const R = (k.r + 0.35) * F; P.ring(f.x * F, f.y * F, R, { w: 0.34, color: '#ffe03c', k: 1.5 }); P.ring(f.x * F, f.y * F, R + 0.7, { w: 0.12, color: '#ffe03c', k: 1.1 }) }
      if (wx !== f.x || wy !== f.y || wh !== f.h) { P.ghost(out, wx * F, wy * F, wh * RAD, 'them', { k: 0.5, color }); if (Math.hypot(wx - f.x, wy - f.y) > 0.1) P.stroke([[f.x * F, f.y * F], [wx * F, wy * F]], { w: 0.5, style: 'chevron', period: 1.6, color: '#ffe07a', k: 1.1 }) }
      if (!go) continue
      const p = go.path, m = p.length - 3, g = [p[m], p[m + 1], p[m + 2]], a = (hover === f.id ? 1.25 : lands.has(f.id) ? 0.95 : 0.42) * dim; ends[f.id] = g
      if (f.has) {} else if (f.open) for (const u of k.guns) {
        if (u.side === 'touch') strip(p, 0, 0, k.r, 'them', a * 0.9, { ends: 0, color }); else if (u.side === 'round') { if (!mute[f.id]) disc(g[0], g[1], u.reach, color, a) } else if (mute[f.id] & BIT[LR[u.side]]) continue
        else if (u.side === 'bow' || u.side === 'stern') strip(ahead(g[0], g[1], g[2] + (u.side === 'bow' ? 0 : 180), u.reach), 0, 0, 0.25, 'them', a * 1.15, { ends: 0, color }); else strip(p, u.side === 'port' ? -1 : 1, 0.3, u.reach, 'them', a * 0.8, { color })
      } else for (const u of k.guns) if (u.side === 'round') P.ring(g[0] * F, g[1] * F, u.reach * F, { w: 0.14, style: 'dash', period: 1.6, color, k: 0.8 * dim }) // it will stand open there the turn after
      if (k.blows) { const at = [wx, wy]; P.stroke(Array.from({ length: 48 }, (_, i) => [(at[0] + Math.cos(i / 48 * 6.28318) * k.blows.reach) * F, (at[1] + Math.sin(i / 48 * 6.28318) * k.blows.reach) * F]), { shut: true, w: 0.16, style: 'dash', period: 1.8, color: '#ff8a3c', k: 0.85 * dim }) } // how far it reaches when it blows up
      const still = Math.hypot(g[0] - p[0], g[1] - p[1]) < 0.05
      if (!still && !part) P.course(toWorld(p), 'them', { body: r.ship.wid / 2 * size * 0.9, k: 0.95 * dim, color })
      if (!still) P.ghost(out, g[0] * F, g[1] * F, g[2] * RAD, 'them', { k: (part ? 0.6 : 0.95) * dim, color })
      for (const q of ev) if (q.t === 'mine' && q.by === f.id) ringOf(P, q, false)
      if (hover === f.id && fc.next) { const nx = fc.next.foes.find((q) => q.id === f.id); if (nx?.plan?.len) { const t = rules.wayOf(nx), l = t.at(-1); P.stroke(t.map((q) => [q[0] * F, q[1] * F]), { w: 0.14, style: 'dash', period: 1.4, k: 0.9 }); for (const o of out) P.stroke(put(o, l[0] * F, l[1] * F, l[2] * RAD), { w: 0.1, style: 'dash', period: 1.2, k: 0.8, shut: true }) } }
    }
    for (const v of ev) if (v.t === 'boom' && v.n) disc(v.x, v.y, v.n, '#ff5a2c', 1.5)
    // a wreck that is shoved, and who drives off the road and where it comes in again
    for (const q of s.blocks) { const [x, y, h] = where[q.id], r = recs[q.id]; if (r && (x !== q.x || y !== q.y)) { P.ghost(r.ship.outline.map((o) => o.map((p) => [p[0] * look(q.kind).size, p[1] * look(q.kind).size])), x * F, y * F, h * RAD, 'them', { k: 0.6, color: '#ffb13c' }); P.stroke([[q.x * F, q.y * F], [x * F, y * F]], { w: 0.5, style: 'chevron', period: 1.6, color: '#ffe07a', k: 1.1 }) } }
    for (const v of ev) if (v.t === 'leaves' && ends[v.to]) { const [x, y, h] = ends[v.to]; for (const q of v.card ? [x] : v.done ? [x + Math.sign(x) * 0.4] : [x + Math.sign(x) * 0.4, -x * 0.96]) P.arrow(q * F, y * F, h * RAD, 'ahead', { s: 1.3, color: hues[v.to], k: 1.3 }) }
    // over all of theirs: the examiner's item, and over that your own course
    test(P, s, ev.some((e) => e.t === 'test' && e.done))
    const pts = toWorld(path); if (pts.length > 2) P.course(pts, 'you', { body: 1.8 }); P.ghost(recs.me.ship.outline, end[0] * F, end[1] * F, end[2] * RAD, 'you')
    if (mineAt !== end) { const [x, y] = mineAt; P.stroke([[end[0] * F, end[1] * F], [x * F, y * F]], { w: 1.5, style: 'chevron', period: 2.2, color: '#ffe07a', k: 1.4 }); P.ghost(recs.me.ship.outline, x * F, y * F, end[2] * RAD, 'you', { color: '#ffe07a' }) }
    // who hits whom: a line from the place where it is honked to the hull it lands on
    const seen = new Set(), dull = ['crash', 'mine', 'ram', 'spark', 'tank']
    for (const v of ev) {
      if (v.t === 'hit' && v.by === 'me' && !v.wake && v.side && !v.answer && !dull.includes(v.card)) { const key = v.to + v.at + v.side; if (seen.has(key)) continue; seen.add(key); const f = s.foes.find((q) => q.id === v.to), a = pathAt(path, mine.of, v.at); O.stroke([[a[0] * F, a[1] * F], [f.x * F, f.y * F]], { w: 0.16 + 0.10 * Math.min(4, v.m || 1), style: 'solid', color: '#e6fff0', k: 0.85 }) }
      if (v.t === 'hurt' && v.from) { const a = v.answer ? s.foes.find((q) => q.id === v.from) : null, b = a ? [a.x, a.y] : from(v.from, v.at), c = v.answer ? pathAt(path, mine.of, v.at) : stood.get(v); O.stroke([[b[0] * F, b[1] * F], [c[0] * F, c[1] * F]], { w: 0.42, style: 'teeth', period: 1.3, color: PAINT.them, k: 1.25 }) }
      if (v.t === 'hit' && v.by !== 'me' && v.by !== 'fire' && !dull.includes(v.card)) { const b = from(v.by, v.at), i = s.foes.findIndex((q) => q.id === v.by), j = s.foes.findIndex((q) => q.id === v.to), d = i > j ? from(v.to, 1) : where[v.to]; if (b && d) O.stroke([[b[0] * F, b[1] * F], [d[0] * F, d[1] * F]], { w: 0.34, style: 'teeth', period: 1.3, color: hues[v.by], k: 1.0 }) }
    }
    P.done(); O.done(); return { end, where, ends, stood }
  }

  // -------------------------------------------------------------- the turn, played
  /** on: { test(done, where), pop(x, y, dmg, whose, m), hp(id, hp), burn(id, n), flag(id), mine(hp, e, x, y), sound(name, what), done() } */
  function play(was, all, loads, next, on) {
    const spot = (yes) => { clear(); if (was.item.kind !== 'pass') test(world.plan, was, yes); world.plan.done() }
    spot(false); world.light.show('green')
    const { item } = was, kindOf = Object.fromEntries(was.foes.map((f) => [f.id, f.kind])), L = timeline(all.map((e) => (e.t === 'hurt' && e.from && !e.answer && kindOf[e.from] && touches(kindOf[e.from]) ? { ...e, side: undefined, touch: 1 } : e)), loads), { mine, ev } = L, me = recs.me, cues = [], fxs = [], moves = [], stays = new Set((next?.blocks ?? []).map((q) => q.id))
    const cue = (t, f) => cues.push([t, f]), show = (t0, d, draw) => fxs.push({ t0, d, draw }), now = () => turn.now.t
    if (mine) moves.push({ r: me, path: mine.path, of: mine.of, at: L.prog, t0: 0, t1: L.T1, swing: mine.swing || 0 }), cue(0, () => on.sound('drive', { len: was.plan.len, turn: was.plan.turn + (mine.swing || 0) }))
    for (const g of L.goes) for (const e of g.sails) { const r = recs[e.id]; if (r) moves.push({ r, path: e.path, of: e.of, t0: g.t0, t1: g.t0 + g.d, at: (q) => { const k = clamp((q - g.t0) / g.d); return k * k * (3 - 2 * k) * 0.6 + k * 0.4 } }) }

    // a horn, and what it lands on
    const dist = (r, q) => Math.max(1.5, Math.hypot(q.x - r.x, q.y - r.y) * F - 4.5), facing = (f, q) => (q.y - f.y) * Math.cos(f.h * RAD) - (q.x - f.x) * Math.sin(f.h * RAD) < 0 ? 'left' : 'right'
    /** two that strike and are struck: the sides of them that face each other, as they stand this moment */
    const meet = (r, q, from) => {
      const A = V(r.x * F, 1.7, r.y * F), B = V(q.x * F, 1.6, q.y * F), d = B.clone().sub(A).setY(0), D = d.length() || 1; d.divideScalar(D); const a = A.clone().addScaledVector(d, Math.min(K.ME * F * 0.7, D * 0.35)), b = B.clone().addScaledVector(d, -Math.min((q.kind && q !== me ? rules.kindOf(q).r : K.ME) * F * 0.7, D * 0.35))
      return { fx: world.fx, props, me: r, to: q.ship ? q : null, from, d, n: V(-d.z, 0, d.x), a, b, dist: a.distanceTo(b), ang: Math.atan2(d.z, d.x), s: facing(r, q) === 'left' ? -1 : 1, hue: hues[q.id] ?? HUES.yellow }
    }
    const blown = new Set()
    for (const e of ev) {
      if (e.q === undefined) continue; const by = e.t === 'hurt' ? e.from : e.t === 'bow' || e.blow === 'stomp' ? 'me' : e.t === 'cover' && e.act ? ev.find((v) => v.t === 'hit' && v.q === e.q)?.by : e.by, mineToo = by === 'me', blow = !mineToo ? DRIVERS_BLOW[kindOf[by]] ?? 'honk' : e.t === 'bow' || e.answer || e.again ? e.blow ?? 'honk' : e.blow
      if (!by || !blow || (e.t === 'bow' && e.n) || !recs[by] || (!mineToo && kindOf[by] && touches(kindOf[by]))) continue
      const own = mineToo && blow !== 'honk', id = `${by}|${e.q.toFixed(2)}|${mineToo ? e.side ?? 'bow' : ''}|${own && blow !== 'stomp' ? blow + e.to : blow}`; if (blown.has(id)) continue; blown.add(id)
      const whom = () => e.t === 'miss' || e.t === 'bow' ? null : e.t === 'hurt' || (e.t === 'cover' && e.from === 'me') ? me : recs[e.to]
      // the motion: it winds up a moment before, and lands when the rules say it does
      const first = blow === 'pass' || blow === 'tyre' ? ev.find((v) => v.t === 'hit' && v.card === e.card && v.at === e.at && v.to !== e.to)?.to : null, gun = mineToo ? null : guns(kindOf[by])[0]
      show(e.q - WIND, WIND + 1.7, (t) => { const r = recs[by]; if (!r || r.gone) return; let q = blow === 'stomp' ? r : whom(); if (!q) { const h = (r.h + (gun?.side === 'port' ? -90 : gun?.side === 'starboard' ? 90 : 0)) * RAD, l = gun?.reach ?? K.FRONT; q = { x: r.x + Math.cos(h) * l, y: r.y + Math.sin(h) * l } } BLOWS[blow](meet(r, q, recs[first]), t - WIND) })
      const [goes, lands] = HEARD[blow] ?? []; if (goes) cue(e.q, () => on.sound(goes)); if (lands) cue(e.z + 0.001, () => { on.sound(lands, { power: 1 }); if (own) quake(0.3) }); if (blow === 'stomp') cue(e.z, () => { quake(0.7); punch = 1 }); if (blow === 'boot') cue(e.z, () => { const q = recs[e.to]; if (q) q.boot = true })
      if (own && blow !== 'donut' && blow !== 'mirror') continue
      const side0 = mineToo ? (e.t === 'bow' ? 'front' : LR[e.side]) : null, loaded = mineToo ? new Set(ev.filter((v) => v.t === 'hit' && v.q === e.q && v.side === e.side && v.card !== 'small').map((v) => v.card)).size : 1, power = mineToo ? 0.62 + 0.28 * loaded : 1, quiet = blow === 'news' || blow === 'arm' || own
      let blasts = []; const both = mineToo && ev.some((v) => v !== e && v.q !== undefined && !v.act && v.by === 'me' && v.blow === 'honk' && Math.abs(v.q - e.q) < 0.03 && v.side !== e.side)
      cue(e.q, () => {
        const r = recs[by], to = whom(), g = mineToo ? null : guns(r.kind)[0]?.side, sides = mineToo ? [side0] : g === 'round' ? ['left', 'right'] : g === 'bow' ? ['front'] : g === 'stern' ? ['back'] : [to ? facing(r, to) : 'left']
        if (mineToo) quake(0.05 + 0.06 * loaded * (both ? 1.4 : 1)); blasts = sides.filter((q) => r.ship.count[q]).map((q) => [q, to ? dist(r, to) : (g ? guns(r.kind)[0].reach ?? 5 : K.FRONT) * F * 0.8]); if (blasts.length) on.sound('honk', { me: mineToo, kind: r.kind, size: Math.min(5, 1 + loaded + (e.close && loaded > 2 ? 1 : 0)), both })
      })
      if (!quiet) show(e.q, 3.4, (q) => { const r = recs[by]; if (r) for (const [side, d] of blasts) r.lean = clamp((r.lean ?? 0) + honk(world.fx, r.ship, side, q, { dist: d, lean: false, power }), -0.3, 0.3) })
    }
    const land = (r, side, n, dmg) => { const b = r.hurt[side], to = clamp(r === me ? b + dmg / was.max * 1.4 : Math.max(b, 1 - r.hp / (r.max || 30))); r.hurt[side] = to; show(now(), 3.2, (z) => { r.lean = (r.lean ?? 0) + struck(world.fx, r.ship, side, z, { hits: n, hurt: to, before: b, lean: false, seed: n + 3 }) }) }
    const sideHit = (r, e) => { const s = e.by === 'me' ? me : recs[e.by]; return s && s !== r ? facing(r, s) : 'left' }
    // everything that lands on one ship at once is one number
    const sumsUp = new Map(); for (const e of ev) if (e.t === 'hit') { const k = `${e.to}|${e.z.toFixed(2)}`; if (!sumsUp.has(k)) sumsUp.set(k, []); sumsUp.get(k).push(e) }
    for (const l of sumsUp.values()) { const e = l[0], n = l.reduce((a, v) => a + v.dmg, 0), hp = l.at(-1).hp; cue(e.z, () => { const r = recs[e.to]; if (!r) return; r.hp = hp; land(r, sideHit(r, e), Math.min(6, 2 + l.length), n); on.pop(r.x, r.y, n, e.by === 'me' || e.by === 'fire' ? 'you' : 'them', Math.max(...l.map((v) => v.m || 1))); on.hp(e.to, hp); if (e.by === 'fire') { r.burn = Math.max(0, r.burn - 1); on.burn(e.to, r.burn) } on.sound('hit', { n, m: e.m }); if (e.by === 'me') { quake(Math.min(0.5, n * 0.016)); punch = Math.max(punch, clamp((n - 7) / 18)) } }) }
    const bang = (e, p, h, power, color) => { const t0 = now(); on.sound('crash', { power }); quake(0.35 * power); show(t0, 4, (z) => crash(world.fx, p, h, z, { power, ...(color ? { color } : {}) })) }, between = (a, b, k) => V(lerp(a.x, b.x, k) * F, 0.9, lerp(a.y, b.y, k) * F)
    for (const e of ev) {
      const r = () => recs[e.to]
      if (e.t === 'burn') cue(e.z + 0.1, () => { const q = r(); if (q) { q.burn = e.burn; on.burn(e.to, e.burn) } })
      if (e.t === 'dies') cue(e.z, () => { const q = r(); if (!q || q.gone) return; q.gone = true; on.sound('die', { kind: q.kind }); quake(0.45); punch = Math.max(punch, 0.7); on.hp(e.to, 0); if (stays.has(e.to)) { show(now(), 3.6, (z) => { if (z < 1) dying(world.fx, q.ship, z, { side: q.hurt.left > q.hurt.right ? 'left' : 'right' }); else if (!q.wreck) lieDown(q) }); return } show(now(), 3.6, (z) => { dying(world.fx, q.ship, z, { side: q.hurt.left > q.hurt.right ? 'left' : 'right' }); q.sink = z > 1.3 ? (z - 1.3) ** 2 * 5 : 0; if (z > 3.2) q.ship.visible = false }) })
      if (e.t === 'yields') cue(e.z + 0.3, () => { const q = r(); if (q) q.gaveUp = true; on.flag(e.to) })
      if (e.t === 'mute') cue(e.z, () => { const q = r(); if (q) for (const g of q.ship.guns) if (e.quiet === 'all' || LR[e.quiet] === g.side) q.ship.setGun(g, 0, 0, (q.out[g.side] = 0)) })
      if (e.t === 'ram') cue(e.z, () => { const q = r(); if (q) bang(e, between(me, q, 0.6), me.h * RAD, 1.25) })
      if (e.t === 'crash') cue(e.z, () => bang(e, V(e.x * F, 0.9, e.y * F), (recs[e.from]?.h ?? 0) * RAD, e.to === 'me' ? 1.4 : Math.min(1.7, 0.8 + 0.2 * (e.n ?? 1))))
      if (e.t === 'hurt' && e.touch) cue(e.z, () => { const q = recs[e.from]; if (q && !ev.some((c) => c.t === 'crash' && c.from === e.from)) bang(e, between(me, q, 0.5), q.h * RAD, 1.4) })
      if (e.t === 'hit' && e.side === 'touch' && !ev.some((c) => c.t === 'crash' && c.from === e.by)) cue(e.z, () => { const q = r(), b = recs[e.by]; if (q && b) bang(e, between(b, q, 0.5), b.h * RAD, 1.1) })
      if (e.t === 'push' || e.t === 'towed') cue(e.z + 0.02, () => { const o = r(); if (o) { const h = e.h ?? o.slide?.h ?? o.h; o.rope = null; o.slide = { x: e.x, y: e.y, h, x0: o.x, y0: o.y, h0: o.h, t0: now() } } })
      if (e.t === 'spin') cue(e.z + 0.04, () => { const o = r(); if (o) { o.slide = { x: o.slide?.x ?? o.x, y: o.slide?.y ?? o.y, h: e.h, x0: o.x, y0: o.y, h0: o.h, t0: now() }; on.sound('spin') } })
      if (e.t === 'test') cue(e.z, () => { if (e.done) spot(true); else clear(); on.test(e.done, item?.kind === 'pass' ? recs[item.who] ?? me : item) })
      if (e.t === 'hook') cue(e.z, () => { const o = r(); if (o) { o.rope = { side: e.side, t0: now(), x: o.x, y: o.y, h: o.h, r: rules.kindOf(o).r + K.ME + 0.5 }; on.sound('hook') } })
      if (e.t === 'boom') cue(e.z, () => { for (const G of mineCones) hideCone(G, e); bang(e, V(e.x * F, 1.2, e.y * F), 0, e.n ? 2.6 : 0.8, e.n ? '#ffb03c' : '#ff5a63') })
      if (e.t === 'mine') cue(e.z, () => { const G = cones([{ x: e.x * F, z: e.y * F, s: 0.72, lit: 1 }]); world.fleet.add(G); mineCones.push(G); on.sound('drop') })
      if (e.t === 'hurt') cue(e.z, () => { const q = recs[e.from], side = e.side === 'port' ? 'left' : e.side === 'starboard' ? 'right' : q ? facing(me, q) : 'left'; if (e.dmg) land(me, side, Math.min(6, 2 + Math.round(e.dmg / 3)), e.dmg); on.mine(e.hp, e, me.x, me.y); on.sound(e.dmg ? 'hurt' : 'clang', { n: e.dmg }); quake(0.25 + e.dmg * 0.02) })
    }
    function hideCone(G, e) { G.children.forEach((m) => { if (!m.isInstancedMesh) return; const M = new T.Matrix4(), p = V(); for (let i = 0; i < m.count; i++) { m.getMatrixAt(i, M); p.setFromMatrixPosition(M); if (Math.hypot(p.x - e.x * F, p.z - e.y * F) < 0.4) { M.makeScale(0, 0, 0); m.setMatrixAt(i, M); m.instanceMatrix.needsUpdate = true } } }) }
    turn.start({ ev, cues, fxs, moves, total: timeline(all, loads).total, next, on, path: mine?.path ?? [], of: mine?.of ?? 1, prog: L.prog, T1: L.T1 })
  }

  // -------------------------------------------------------------- the clock
  let shake = 0, punch = 0 // how much the picture trembles, and how far it has jumped closer at a hard hit
  const quake = (n) => { shake = Math.max(shake, n) }
  let jump = 0 // how far the last turn, as it was played, ended from the state it led to
  const blink = (t) => (Math.sin(t * 7.5) > -0.2 ? 1 : 0.05)
  /** let dt seconds go by. at: how many seconds into its turn she is, when one plays */
  function tick(dt, at = null) {
    clock += dt; clearFlashes(); const w = world, fx = w.fx; fx.begin(cam); props.begin(); U.uTime.value = clock
    for (const id in recs) { const r = recs[id]; r.lean = 0; r.v = 0; r.wx = r.x * F; r.wz = r.y * F; for (const k in r.off) r.off[k] = 0 }
    if (turn.now) {
      const P = turn.now, me = recs.me, before = P.t, over = turn.to(at ?? P.t + dt), step = Math.max(P.t - before, 1e-3)
      for (const m of P.moves) {
        const r = m.r; if (P.t < m.t0 || m.over || r.gone) continue; if (r.slide) { if (r === me) continue; r.slide = null }
        const k = m.at(P.t), [x, y, h] = pathAt(m.path, m.of, k), v = Math.hypot(x - r.x, y - r.y) / step, dh = ((h - r.h + 540) % 360) - 180; r.x = x; r.y = y; r.v = v; r.bank = lerp(r.bank ?? 0, clamp(dh / step * 0.0011, -0.09, 0.09), 0.25); r.h = h + (m.swing ? m.swing * smooth(m.t1 - 0.35, m.t1, P.t) : 0)
        if (P.t >= m.t1) { m.over = true; r.bank = 0 }
        if ((x / K.A) ** 2 + (y / K.B) ** 2 > 0.985 && v > 0.3) { const nx = x / K.A ** 2, ny = y / K.B ** 2, l = Math.hypot(nx, ny), c = V((x + nx / l * 0.5) * F, 0.8, (y + ny / l * 0.5) * F), d = V(Math.cos(h * RAD), 0, Math.sin(h * RAD)); scrape(fx, c.clone().addScaledVector(d, -3), c, 1, clock, { power: 0.8 }); if (!r.rub) { r.rub = 1; P.on.sound('scrape') } }
      }
      const run = P.prog(Math.min(P.t, P.T1)); if (run > 0.02 && P.path.length > 9) w.marks.clear().marks(toWorld(P.path.slice(0, Math.max(6, Math.floor(run * P.of) * 3 + 3))), { body: 1.35, k: 0.75 }).done()
      P.fxs = P.fxs.filter((f) => P.t < f.t0 + f.d); for (const f of P.fxs) if (P.t >= f.t0) f.draw(P.t - f.t0)
      if (over) { const { next, on } = P; turn.stop(); if (next) jump = Math.max(...[['me', next.me], ...next.foes.filter((f) => recs[f.id]).map((f) => [f.id, f])].map(([id, q]) => { const r = recs[id], p = r.slide ?? r; return Math.hypot(p.x - q.x, p.y - q.y) + Math.abs(((p.h - q.h + 540) % 360) - 180) / 90 })); on.done() }
    }
    for (const id in recs) {
      const r = recs[id], s = r.ship, busy = !!turn.now
      if (r.slide) { const q = r.slide, k = clamp(((turn.now?.t ?? 9e9) - q.t0) / 0.45), e = 1 - (1 - k) ** 3; r.x = lerp(q.x0, q.x, e); r.y = lerp(q.y0, q.y, e); r.h = turnTo(q.h0, q.h, e) }
      if (r.rope && turn.now) { const q = r.rope, m = recs.me, h = m.h * RAD, a = q.side === 'port' ? -1 : q.side === 'starboard' ? 1 : 0, o = q.side === 'stern' ? -1.2 : q.side === 'bow' ? 1.6 : 0, k = smooth(0, 0.35, turn.now.t - q.t0); r.x = lerp(q.x, m.x - Math.sin(h) * a * q.r + Math.cos(h) * o * q.r, k); r.y = lerp(q.y, m.y + Math.cos(h) * a * q.r + Math.sin(h) * o * q.r, k); r.h = turnTo(q.h, m.h, k) }
      s.place(r.x * F + r.off.x, r.y * F + r.off.z, r.h * RAD + r.off.yaw); s.position.y = Math.sin(clock * 0.9 + r.seed) * 0.07 - (r.sink || 0) + r.off.y
      if (r.wreck) { s.lean(0.3, 0.05); s.position.y -= 0.12; smoke(fx, s, clock + r.seed, { vel: 0, hurt: 1, k: phone ? 0.5 : 0.8 }); continue }
      if (!r.gone) s.lean(clamp(r.lean + (r.bank ?? 0) + Math.sin(clock * 0.7 + r.seed) * 0.008 + r.off.roll, -0.5, 0.5), r.off.pitch)
      if (r.gone) continue; if (r.boot) props.put('boot', V(1.4, look(r.kind).high * 0.55, 0).applyMatrix4(s.matrixWorld), [0, -r.h * RAD, 0], 0.95)
      const p = planned, f = p?.s.foes.find((q) => q.id === id), bend = id === 'me' ? p?.s.plan.turn : f?.plan?.turn, len = id === 'me' ? p?.s.plan.len : f?.plan?.len, was = id === 'me' ? p?.s.me.len : f?.len, aimed = !busy && p?.aims.has(id)
      s.lamps({ head: aimed ? 1.6 : 0.9, left: !busy && bend < -8 ? blink(clock + r.seed) : 0, right: !busy && bend > 8 ? blink(clock + r.seed) : 0, brake: !busy && len !== undefined && len < was - 0.4 ? 1 : 0, beacon: r.kind === 'rig' ? blink(clock) : 0, red: r.kind === 'bus' ? blink(clock) : 0 })
      if (aimed) for (const q of s.lampAt('head')) fx.flare(q, 2.1 + 0.5 * Math.sin(clock * 9), '#fff2a8', { k: 1.1, turn: clock * 0.6, points: 4 })
      if (f) { r.fold += (f.open - r.fold) * Math.min(1, dt * 5); for (const q in r.out) r.out[q] += ((f.open && !(f.mute & BIT[q]) ? 1 : 0) - r.out[q]) * Math.min(1, dt * 6) }
      s.unfold?.(r.fold)
      thrust(fx, s, clock, clamp((r.v || 0) / 3) * (busy ? 1 : 0)); smoke(fx, s, clock + r.seed, { vel: Math.min(6, (r.v || 0) * F * 0.35), k: phone ? 0.7 : 1 })
      if (r.burn > 0) { for (let i = 0; i < 4; i++) { const a = (clock * 1.3 + i * 0.27 + r.seed) % 1, q = V((i - 1.5) * 1.1, 1.8 + a * 2.6, Math.sin(i * 9) * 0.6).applyMatrix4(s.matrixWorld); fx.flare(q, 1.3 * (1 - a) + 0.2, i % 2 ? '#ffb13c' : '#ff6a5a', { k: 0.8 * (1 - a), turn: clock * 3 + i, points: 5 }) } burning(fx, s, 'left', clock, { k: 0.5 }) }
      else if (Math.max(r.hurt.left, r.hurt.right) > 0.55) burning(fx, s, r.hurt.left > r.hurt.right ? 'left' : 'right', clock, { k: 0.5 })
      if (!busy) for (const g of s.guns) { const side = g.side === 'left' ? 'port' : g.side === 'right' ? 'starboard' : g.side === 'back' ? 'stern' : 'bow'; let heat = 0; if (id === 'me') heat = p?.s.ports[side].some((l) => !rules.kitOf(p.s, l.c).stays) ? 0.75 + 0.2 * Math.sin(clock * 5 + g.i) : 0.12; else if (f?.open && !(f.mute & BIT[g.side]) && guns(f.kind).some((u) => u.side === side || u.side === 'round' || u.side === 'touch')) heat = 0.5 + 0.3 * Math.sin(clock * 5 + g.i); s.setGun(g, 0, heat, r.out[g.side]) }
    }
    fx.end(); props.end()
    if (calm()) shake = punch = 0
    const zoom = 1 + 0.045 * punch * punch; if (zoom !== cam.zoom) { cam.zoom = zoom; cam.updateProjectionMatrix() } punch = Math.max(0, punch - dt * 2.2)
    if (shake > 0) { shake = Math.max(0, shake - dt * 1.8); cam.position.y += Math.sin(clock * 71) * shake * 0.5; cam.position.x += Math.sin(clock * 57) * shake * 0.5; cam.updateMatrixWorld() }
  }
  const home = V()
  function render() { world.st.look(0, 0); world.st.render(fin, cam, clock); if (shake > 0) { cam.position.x = 0; cam.position.y = Math.sin(0.86) * D; cam.position.z = Math.cos(0.86) * D; cam.updateMatrixWorld() } return fin.info }
  /** a slow machine gets fewer pixels, never fewer frames */
  function slower() { if (scale > 0.75) { scale *= 0.85; resize(W, H, box) } }
  return {
    setAct, resize, px, at, dress, plan, clear, play, tick, render, slower, recs, get playing() { return turn.now }, get jump() { return jump },
    place: (id) => { const r = recs[id]; return r && !r.gone ? [r.x, r.y] : null }, high: (kind) => look(kind).high, hue: (id) => hues[id] ?? HUES.white,
    get info() { return fin.info }, dispose() { turn.stop(); for (const k in worlds) worlds[k].sc.traverse((o) => o.geometry?.dispose()); R.dispose(); R.forceContextLoss() },
  }
}
