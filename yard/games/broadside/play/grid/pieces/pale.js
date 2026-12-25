// pale.js: WHERE EVERYBODY WILL LIE WHEN THE TURN IS OVER, as the bodies themselves: flat, seen through, with a light rim, under all that is there now. Whoever stays has the outline alone, round itself. (24 December 2026, after the owner: "it can be kinda hard to see what's coming up")
// All of them are painted at once into a picture of their own, each with a number, and the rim is drawn where the number changes: so two that lie beside each other keep theirs. That is done when the list, the eye or the window changes and is kept until then; while the picture stands it is one quad.
// What was there before goes out over what comes, in an eighth of a second.
import * as T from 'three'
import { FLAT } from './palette.js'
import { bare, boatOf, PIXEL, SUN } from './hulls.js'
import { hullOf } from './models.js'

const SIDES = { hers: { shade: [0.28, 0.38, 0.52], light: [0.90, 0.95, 1.0], rim: [0.89, 0.94, 1.0], k: 0.62 }, his: { shade: [0.33, 0.29, 0.37], light: [0.95, 0.91, 0.98], rim: [0.89, 0.84, 0.91], k: 0.60 } }, STONE = { shade: [0.15, 0.21, 0.27], light: [0.46, 0.56, 0.64], rim: [0.56, 0.66, 0.74], k: 0.55 }, RED = [1.0, 0.184, 0.271], MELTS = 0.12, HIDDEN = 1 /* how strongly a rim shows through what lies over it */
const v3 = (l) => `vec3(${l.map((v) => v.toFixed(3)).join(', ')})`
/** What stands beside the number of each: hers, his, and that it can strike her in the turn after, so that its rim is red; and the same for one who is not there before the turn after: its rim alone; so has one of hers that stays. And a block of rubble that moves there, which is nobody's */
const WHO = { hers: 0, his: 1, can: 0.5, then: 0.75, thenCan: 0.25, stays: 0.1, stone: 0.88 }
const stony = () => new T.ShaderMaterial({ toneMapped: false, uniforms: { uSun: SUN }, vertexShader: 'varying vec3 vN; void main(){ vN = mat3(instanceMatrix)*normal; gl_Position = projectionMatrix*viewMatrix*instanceMatrix*vec4(position, 1.0); }', fragmentShader: `varying vec3 vN; uniform vec3 uSun; void main(){ float l = dot(normalize(vN), uSun); gl_FragColor = vec4(l > 0.74 ? 0.9 : l > 0.22 ? 0.5 : 0.1, ${WHO.stone}, 1.0, 1.0); }` })
/** TWO TONES AND NO MORE: a face is light where it looks up and its paint is one of the lighter ones of its ship, else dark; no lamp, no engine, no shadow, so nobody takes it for one that is there. from: how light a paint has to be. light, dark: how far the two tones go; those of a great ship lie low, for a pale hull beside the bright one must not be the brighter of the two (until 24 December 2026 his was); and so do those of a small one, for its rim shows its shape: with as much light and shade as a ship has, pale Drones were counted as Drones and Drones as pale ones (24 December 2026) */
const TONES = { great: { hers: { from: 0.60, light: 0.34, dark: 0.08 }, his: { from: 0.36, light: 0.30, dark: 0.06 } }, small: { hers: { from: 0.62, light: 0.42, dark: 0.16 }, his: { from: 0.52, light: 0.30, dark: 0.12 } } }
/** Every one has a number, small ones from below and great ones from above: SMALL and more is a great ship. */
const SMALL = 36, OF = 40
/** One of them: how light a face is, who it is (WHO), and its number */
const flat = (id, { from, light, dark }) => new T.ShaderMaterial({ toneMapped: false, vertexColors: true, side: T.DoubleSide, uniforms: { uId: { value: id }, uTone: { value: new T.Vector3(from, light, dark) } }, vertexShader: `attribute vec4 aMat; varying vec3 vN, vC; varying float vLamp; void main(){ vec4 p = vec4(position, 1.0); vec3 n = normal; vC = color; vLamp = abs(aMat.x*8.0 - 3.0) < 0.5 ? 1.0 : 0.0;
  #ifdef USE_INSTANCING
    p = instanceMatrix*p; n = mat3(instanceMatrix)*n;
  #endif
  vN = normalize(mat3(modelMatrix)*n); gl_Position = projectionMatrix*viewMatrix*modelMatrix*p; }`, fragmentShader: `varying vec3 vN, vC; varying float vLamp; uniform vec3 uTone; uniform vec2 uId; ${FLAT} void main(){ gl_FragColor = vec4(normalize(vN).y > 0.30 && vLamp < 0.5 && dot(back(vC), vec3(0.30, 0.59, 0.11)) > uTone.x ? uTone.y : uTone.z, uId, 1.0); }` })
/** a barrel that strikes her from there: drawn over everything, for the ship that lies there now hides it */
const HOT = () => new T.ShaderMaterial({ toneMapped: false, transparent: true, uniforms: { k: { value: 0 } }, vertexShader: 'varying vec3 vN; void main(){ vN = normalize(mat3(modelMatrix)*mat3(instanceMatrix)*normal); gl_Position = projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(position, 1.0); }', fragmentShader: 'varying vec3 vN; uniform float k; void main(){ gl_FragColor = vec4(vN.y > 0.95 ? vec3(1.0, 0.50, 0.57) : mix(vec3(0.50, 0.01, 0.09), vec3(1.0, 0.17, 0.28), smoothstep(-0.2, 0.5, vN.y)), k); }' })
const TRI = () => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); return g }

/** R: the renderer. barrels: where those of a great ship lie (../her/ship.js). Gives { quad, above, over, show, frame }: both quads and the barrels go into the scene of the board. */
export function makePale(R, { phone = false, barrels }) {
  const scene = new T.Scene(), size = new T.Vector2(), full = { depthTest: false, depthWrite: false }, sheet = () => new T.WebGLRenderTarget(4, 4, { depthBuffer: false }), raw = new T.WebGLRenderTarget(4, 4, { samples: phone ? 2 : 4 }), kept = [sheet(), sheet()], under = sheet(), own = new T.Scene(), eye = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  /** hidden: only the rims of small ships that go somewhere, for where a body lies over them */
  const edges = { map: { value: raw.texture }, px: { value: new T.Vector2() } }, rimsOf = (hidden) => new T.ShaderMaterial({ ...full, toneMapped: false, defines: hidden ? { HIDDEN: 1 } : {}, uniforms: edges, vertexShader: 'varying vec2 v; void main(){ v = uv; v = position.xy*0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: `varying vec2 v; uniform sampler2D map; uniform vec2 px;
    void main(){ vec4 t = texture2D(map, v); float a = t.a, o = 0.0, red = 0.0, whose = a > 0.01 ? t.g/a : 0.0; vec2 id = t.gb/max(a, 0.01); float who = id.y;
      for(int i = 0; i < 16; i++){ float w = float(i)*0.3926991; vec4 q = texture2D(map, v + vec2(cos(w), sin(w))*px); if(q.a < 0.02) continue; vec2 d = q.gb/q.a; float e = a < 0.5 ? q.a - a : step(0.012, abs(d.y - id.y)); if(e > o){ o = e; if(a < 0.5){ whose = d.x; who = d.y; } } if(d.x > 0.2 && d.x < 0.65 && a < 0.5) red = max(red, q.a); }
      bool stone = abs(whose - 0.88) < 0.05, his = whose > 0.35, can = a > 0.5 ? id.x > 0.2 && id.x < 0.65 : red > 0.3, bare = id.x > 0.05 && id.x < 0.3 || id.x > 0.7 && id.x < 0.8; o = clamp(o, 0.0, 1.0); float l = t.r/max(a, 0.01);
      vec3 c = stone ? mix(${v3(STONE.shade)}, ${v3(STONE.light)}, l) : his ? mix(${v3(SIDES.his.shade)}, ${v3(SIDES.his.light)}, l) : mix(${v3(SIDES.hers.shade)}, ${v3(SIDES.hers.light)}, l), rim = can ? ${v3(RED)} : stone ? ${v3(STONE.rim)} : his ? ${v3(SIDES.his.rim)} : ${v3(SIDES.hers.rim)}; float k = bare ? 0.0 : a*(stone ? ${STONE.k.toFixed(2)} : his ? ${SIDES.his.k.toFixed(2)} : ${SIDES.hers.k.toFixed(2)});
      #ifdef HIDDEN
        if(stone || who > ${((SMALL - 0.5) / OF).toFixed(4)} || whose > 0.05 && whose < 0.3 || whose > 0.7 && whose < 0.8) discard; gl_FragColor = vec4(rim*o, o)*${HIDDEN.toFixed(2)};
      #else
        gl_FragColor = vec4(c*k*(1.0 - o) + rim*o, k*(1.0 - o) + o);
      #endif
      }` }), rims = rimsOf(false), beneath = rimsOf(true), blit = new T.Mesh(TRI(), rims); blit.frustumCulled = false; own.add(blit)
  // the quad lies under the board: whatever is there now hides it, and the rubble too, and the rocks and the world below do not
  const quad = new T.Mesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2).scale(9000, 1, 9000), new T.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, uniforms: { now: { value: kept[0].texture }, was: { value: kept[1].texture }, k: { value: 1 }, dots: { value: new T.Vector2(1, 1) } }, vertexShader: 'void main(){ gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.0); }', fragmentShader: 'uniform sampler2D now, was; uniform float k; uniform vec2 dots; void main(){ vec2 v = gl_FragCoord.xy/dots; vec4 c = mix(texture2D(was, v), texture2D(now, v), k); if(c.a < 0.004) discard; gl_FragColor = c; }' })); quad.renderOrder = -8.5; quad.frustumCulled = false; quad.visible = false
  // and once more over the bodies, only where one of them hides it: the rim of a small ship that goes there. (Two newcomers, 25 December 2026: six times of 38 somebody came out of a bay, or went, to a place under a hull, and was missed.)
  const above = new T.Mesh(quad.geometry, new T.ShaderMaterial({ transparent: true, depthWrite: false, depthFunc: T.GreaterDepth, toneMapped: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, uniforms: { map: { value: under.texture }, k: quad.material.uniforms.k, dots: quad.material.uniforms.dots }, vertexShader: quad.material.vertexShader, fragmentShader: 'uniform sampler2D map; uniform float k; uniform vec2 dots; void main(){ vec4 c = texture2D(map, gl_FragCoord.xy/dots)*k; if(c.a < 0.01) discard; gl_FragColor = c; }' })); above.renderOrder = 2.5; above.frustumCulled = false; above.visible = false
  const over = new T.Group(); let list = [], told = '', drawn = '', at = 0, clock = 0, made = new Map(), guns = [], heaps = []; const rock = stony()
  const material = new Map(), number = (i, who, big, mine) => { const k = `${i} ${who} ${big} ${mine}`; if (!material.has(k)) material.set(k, flat(new T.Vector2(WHO[who], i / OF), TONES[big ? 'great' : 'small'][mine ? 'hers' : 'his'])); return material.get(k) }
  /** A small ship of which nothing is there yet: its shape alone, as it is drawn on the board. */
  const fresh = (b, scale) => { const side = b.mine ? 'you' : 'them', own = hullOf(b.piece, side); if (!own) return null; const it = boatOf(own, side), g = new T.Group(); for (const { geo, at } of bare(own, it)) for (const p of at) { const m = new T.Mesh(geo); m.position.set(...p); g.add(m) } g.scale.setScalar(scale(it)); g.position.y = it.swarm ? -(it.swarm.high + 2.2) * g.scale.x : 0; return g }
  /** Whoever is there already, once more: every shape of the hull and of what moves on it, sharing them. */
  const again = (p) => {
    const g = new T.Group(), add = (m, to = g) => { const q = m.isInstancedMesh ? new T.InstancedMesh(m.geometry, null, m.count) : new T.Mesh(m.geometry); if (m.isInstancedMesh) q.instanceMatrix = m.instanceMatrix; q.of = m; q.matrixAutoUpdate = false; to.add(q) }
    if (p.boat) for (const h of [p.hull, p.turret, ...(p.talons ?? [])]) for (const m of h?.bare ?? []) add(m); if (!p.boat) for (const m of [p.hull, ...p.arms, ...Object.entries(p.moves).filter(([k]) => k !== 'rail').map(([, m]) => m)]) add(m)
    return g
  }
  const lies = (o, up = null) => { const M = new T.Matrix4(); for (let q = o; q && q !== up; q = q.parent) { q.updateMatrix(); M.premultiply(q.matrix) } return M }
  function paint(cam) {
    R.getDrawingBufferSize(size); const [w, h] = [size.x, size.y]; for (const t of [raw, under, ...kept]) if (t.width !== w || t.height !== h) t.setSize(w, h)
    const ratio = R.getPixelRatio(), tone = R.getClearColor(new T.Color()), keep = [R.getRenderTarget(), R.autoClear, R.getClearAlpha(), R.shadowMap.enabled]; const cell = 50 / PIXEL.value, wide = (phone ? Math.min(1.4, Math.max(1, cell / 22)) : Math.min(2.3, Math.max(1.3, cell / 27))) * ratio /* the farther off, the thinner: round the craft of a flight it was wider than they are */; edges.px.value.set(wide / w, wide / h); quad.material.uniforms.dots.value.set(w, h)
    R.shadowMap.enabled = false; R.autoClear = true; R.setClearColor(0x000000, 0); R.setRenderTarget(raw); R.render(scene, cam); for (const [to, how] of [[kept[0], rims], [under, beneath]]) { blit.material = how; R.setRenderTarget(to); R.render(own, eye) } R.setRenderTarget(keep[0]); R.setClearColor(tone, keep[2]); R.autoClear = keep[1]; R.shadowMap.enabled = keep[3]
  }
  const sign = (cam) => { const a = cam.matrixWorld.elements, b = cam.projectionMatrix.elements; let k = ''; for (const i of [0, 2, 12, 13, 14]) k += `${a[i].toFixed(3)} `; for (const i of [0, 5, 8, 9]) k += `${b[i].toFixed(5)} `; return `${k}${R.domElement.width} ${R.domElement.height}` }
  return {
    quad, above, over,
    /** all: [{ id, piece: what it is drawn as, mine, x, z, turn, p: the one that is there now or null, can: it can strike her in the turn after, then: it is not there before the turn after, stays: it lies there now, guns: [[bay, at]], of a great ship those that strike from there, and at what place }]; scale(it): how large a small ship is drawn. stones: [{ geo, M }], the blocks of rubble that come to lie somewhere with this turn (ridges.js, will) */
    show(all, scale, stones = []) {
      const key = JSON.stringify(all.map(({ p, x, z, turn, ...b }) => [b, p?.id ?? 0 /* another ship may lie there under the same name: the next captain */, Math.round(x), Math.round(z), turn.toFixed(2)])) + stones.map(({ M }) => `${Math.round(M.elements[12])},${Math.round(M.elements[14])}`).join(' '); if (key === told) return; told = key; kept.reverse(); quad.material.uniforms.now.value = kept[0].texture; quad.material.uniforms.was.value = kept[1].texture; at = clock; drawn = ''
      for (const g of made.values()) scene.remove(g); made = new Map(); for (const g of guns) { over.remove(g); g.dispose(); g.material.dispose() } guns = []; list = all.slice(0, 39); for (const m of heaps) { scene.remove(m); m.dispose() } heaps = [...new Set(stones.map((q) => q.geo))].map((geo) => { const of = stones.filter((q) => q.geo === geo), m = new T.InstancedMesh(geo, rock, of.length); of.forEach((q, i) => m.setMatrixAt(i, q.M)); m.frustumCulled = false; scene.add(m); return m })
      let small = 0, great = OF; for (const b of list) {
        const g = b.p ? again(b.p) : fresh(b, scale); if (!g) continue; g.b = b; const big = !!b.p && !b.p.boat, stuff = number(big ? --great : Math.min(++small, SMALL - 1), b.then || b.stays ? (b.can ? 'thenCan' : b.mine ? 'stays' : 'then') : b.can ? 'can' : b.mine ? 'hers' : 'his', big, b.mine); g.traverse((m) => { if (m.isMesh) m.material = stuff; m.frustumCulled = false }); scene.add(g); made.set(b.id, g)
        if (b.guns?.length && b.p?.moves?.great) { const m = b.p.moves.great, q = new T.InstancedMesh(m.geometry, HOT(), b.guns.length), M = new T.Matrix4(), at0 = { x: b.x, z: b.z, turn: b.turn }, [sx, sy, sz] = b.p.scale; b.guns.forEach(([bay, to], n) => q.setMatrixAt(n, barrels(b.p, bay, to, at0, M))); q.position.set(b.x, 0, b.z); q.rotation.y = -b.turn; q.scale.set(sx, sy, sz); q.frustumCulled = false; q.renderOrder = 90; q.onBeforeRender = (r) => { r.state.buffers.depth.setMask(true); r.clearDepth() }; over.add(q); guns.push(q) }
      }
    },
    /** Before every picture. hides: somebody else has the stage. */
    frame(cam, seconds) {
      clock = seconds; const u = quad.material.uniforms; u.k.value = Math.min(1, (clock - at) / MELTS); const on = list.length + heaps.length > 0 || u.k.value < 1; quad.visible = above.visible = on && told !== ''; for (const g of guns) g.material.uniforms.k.value = u.k.value; if (!quad.visible) return
      for (const q of [quad, above]) q.position.set(cam.position.x, -60, cam.position.z) // deeper than any keel, higher than the first of the rocks far below
      let stirs = ''; for (const g of made.values()) { const { p } = g.b; if (p?.parent && p.bays) { stirs += p.hull.geometry.id; for (const b of p.bays) stirs += `${b.rise.toFixed(1)}${b.lid.toFixed(1)}${b.out.toFixed(1)}` } }
      const now = `${sign(cam)}|${stirs}`; if (now === drawn) return; drawn = now
      for (const g of made.values()) { const { p, x, z, turn } = g.b; if (p) { for (const m of g.children) { m.geometry = m.of.geometry /* a part is bolted on, a shell breaks off */; m.visible = m.of.visible; m.matrix.copy(lies(m.of, p)) } g.scale.copy(p.scale); g.position.y = p.boat ? -(p.it.swarm ? (p.it.swarm.high + 2.2) * p.k : 0) : 0 } g.position.x = x; g.position.z = z; g.rotation.y = -turn } paint(cam)
    },
    /** who lies pale, and where, in the units of the board: for held.check.mjs. own: it has the shape of the one that lies there now */ get all() { return list.filter((b) => !b.stays).map(({ id, x, z, turn, can, then, p }) => ({ id, x, z, turn, can, then, own: !p || !!p.parent && (made.get(id)?.children ?? []).every((m) => m.geometry === m.of.geometry) })) },
  }
}
