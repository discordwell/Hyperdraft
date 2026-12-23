// chart.js: the water of the road, on the stage of the board for as long as no fight is on it (scene.js `lend`). A plain of ice from high above, white and broken. The ways she can go are cracks in it, thin, as everybody else threads them;
// where she has been lies a wide, clean, black lane. On the left is the harbor she came out of, on the right the chain across the way, and behind it the wall. She herself lies at the stop where she is, as large as she is: longer than a crack is wide.
// It knows no rule: road.js tells it where the lanes are and what each is now, and puts its marks where `px` says a stop stands.
import * as T from 'three'
import { IRON, linkGeo, Many, stuff } from '../pieces/blows.js'
import { clamp, lerp, rnd, smooth } from '../pieces/hulls.js'

const STEP = 420, WIDE = 540, PITCH = 1.0, NEARS = 1.7, LANE = 96 // units from stop to stop and from lane to lane; how steeply the eye looks down; the seconds it draws back in from her quay; half of what her own lane is wide, and a third more for its edge
const NOISE = `float hash(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x*p.y); }
  float soft(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0 - 2.0*f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }`
const slowly = (q) => { q = clamp(q); return q * q * q * (q * (6 * q - 15) + 10) }, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a))
/** Where a stop lies: at 0 is her quay, then the rows, the chain and the wall. lane: 0 to 2, 1 is the middle. */
export const place = (at, lane = 1) => [at * STEP, (lane - 1) * WIDE], CHAIN = 236 // how far beyond her last stop the chain lies

/** A crack from one stop to another: it breaks and does not bend. The same two stops always have the same one. */
function crack(a, b) { const n = 7, l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l, id = a[0] * 0.013 + a[1] * 0.0071 + b[1] * 0.0037; return Array.from({ length: n + 1 }, (_, i) => { const q = i / n + (i && i < n ? (rnd(i, id) - 0.5) * 0.08 : 0), o = i && i < n ? (rnd(i, id + 5) - 0.5) * 62 : 0; return [lerp(a[0], b[0], q) + nx * o, lerp(a[1], b[1], q) + nz * o] }) }
/** The lanes as a picture from above, painted again when one of them changes. Red: how far from its edge a crack is. Green: how far from its edge her own lane is. Blue: how plainly the crack is to be seen; it closes where nobody goes any more. */
function sheet(rows, phone) {
  const box = [-1.6 * STEP, -2 * WIDE, (rows + 4.4) * STEP, 4 * WIDE], c = document.createElement('canvas'); c.width = phone ? 2048 : 3072; c.height = c.width * 3 / 8
  const g = c.getContext('2d'), t = new T.CanvasTexture(c); t.flipY = false; t.generateMipmaps = false; t.minFilter = t.magFilter = T.LinearFilter; const SOFT = 10
  return { box, t, paint(cracks, hers) {
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'lighten'; g.lineCap = g.lineJoin = 'round'
    g.setTransform(c.width / box[2], 0, 0, c.height / box[3], -box[0] * c.width / box[2], -box[1] * c.height / box[3])
    const soft = (draw, w, ink) => { for (let i = 1; i <= SOFT; i++) { g.strokeStyle = ink(Math.round(255 * i / SOFT)); g.lineWidth = w * (1 - i / SOFT) + w * 0.1; draw() } }
    for (const { way, plain } of cracks) { const draw = () => { g.beginPath(); for (const p of way) g.lineTo(...p); g.stroke() }; g.strokeStyle = `rgb(0,0,${Math.round(255 * plain)})`; g.lineWidth = 130; draw(); soft(draw, 84, (k) => `rgb(${k},0,0)`) }
    if (hers.length) soft(() => { g.beginPath(); g.moveTo(...hers[0]); for (const p of hers.slice(1)) g.lineTo(...p); g.lineTo(hers.at(-1)[0] + 1, hers.at(-1)[1]); g.stroke() }, LANE * 2, (k) => `rgb(0,${k},0)`)
    t.needsUpdate = true
  } }
}
/** The plain: plates of ice, large and small, with snow blown into ridges, and what the lanes have done to it. */
const plain = (map, box, y) => {
  const m = new T.Mesh(new T.PlaneGeometry(16000, 12000).rotateX(-Math.PI / 2), new T.ShaderMaterial({ toneMapped: false, uniforms: { uMap: { value: map }, uBox: { value: new T.Vector4(...box) }, uT: { value: 0 }, uShe: { value: new T.Vector4(0, 0, 1, 0) } /* where she lies, and which way */, uFrom: { value: new T.Vector2() } /* the stop she has just left */, uSun: { value: new T.Vector3(-0.62, 0.42, -0.66).normalize() } },
    vertexShader: 'varying vec2 p; void main(){ vec4 w = modelMatrix*vec4(position, 1.0); p = w.xz; gl_Position = projectionMatrix*viewMatrix*w; }', fragmentShader: `varying vec2 p; uniform sampler2D uMap; uniform vec4 uBox, uShe; uniform vec2 uFrom; uniform vec3 uSun; uniform float uT; ${NOISE}
    vec3 plates(vec2 q){ vec2 i = floor(q), f = fract(q); float a = 9.0, b = 9.0, id = 0.0; for(int y = -1; y <= 1; y++) for(int x = -1; x <= 1; x++){ vec2 g = vec2(x, y); float h = hash(i + g); vec2 r = g + 0.10 + 0.80*vec2(h, fract(h*57.31)) - f; float d = dot(r, r); if(d < a){ b = a; a = d; id = h; } else if(d < b) b = d; } return vec3(sqrt(b) - sqrt(a), fract(id*91.7), fract(id*31.3)); }
    float snow(vec2 q){ return soft(vec2(dot(q, vec2(0.90, 0.44))/150.0, dot(q, vec2(-0.44, 0.90))/34.0))*0.6 + soft(q/58.0 + 9.0)*0.7 + soft(q/15.0)*0.16; }
    void main(){ float px = max(fwidth(p.x), 0.5); vec2 j = (vec2(soft(p/30.0), soft(p/30.0 + 40.0)) - 0.5)*20.0, j2 = (vec2(soft(p/16.0 + 5.0), soft(p/16.0 + 60.0)) - 0.5)*9.0;
      vec3 m = texture2D(uMap, (p + j - uBox.xy)/uBox.zw).rgb, s = texture2D(uMap, (p + j2 - uBox.xy)/uBox.zw).rgb;
      // the ice: three sizes of plates, each a little lower or higher than its neighbor, and the low sun on the snow
      vec3 A = plates((p + j)/330.0), B = plates((p + j)/105.0 + 7.0); float e = 5.0, h0 = snow(p), l = clamp((snow(p + uSun.xz*e) - h0)*-5.0, -1.0, 1.0);
      vec3 c = mix(vec3(0.60, 0.68, 0.79), vec3(0.83, 0.87, 0.91), clamp(0.42 + 0.30*(A.y - 0.5) + 0.20*(B.y - 0.5) + 0.42*l + 0.35*(h0 - 0.7), 0.0, 1.0));
      float seam = smoothstep(0.030, 0.006, A.x)*0.55 + smoothstep(0.045, 0.010, B.x)*0.26*step(0.35, B.z); c = mix(c, vec3(0.30, 0.41, 0.58), seam);
      // a crack: water as wide as a tug needs, and brash ice in it. One that nobody goes through any more has closed to a seam
      float w = mix(0.88, 0.66, m.b), d = m.r, open = smoothstep(w - 0.05, w + 0.04, d)*step(0.02, m.b), brash = step(0.60, soft(p/7.0))*open*smoothstep(w + 0.30, w, d); c = mix(c, mix(vec3(0.045, 0.085, 0.165), vec3(0.62, 0.72, 0.83), brash*0.8), open*mix(0.40, 1.0, m.b)); c += vec3(0.10)*smoothstep(0.10, 0.0, abs(d - w + 0.09))*m.b*(1.0 - open);
      // her lane: wide, clean and black, with an edge as if cut. The last piece of it grows behind her while she sails
      vec2 ab = uShe.xy - uFrom, ap = p + j2 - uFrom; float run = clamp(dot(ap, ab)/max(dot(ab, ab), 1.0), 0.0, 1.0), live = 1.0 - length(ap - ab*run)/${LANE.toFixed(1)}, g = max(s.g*1.0, live + 0.0), cut = smoothstep(0.30 - px*0.012, 0.30 + px*0.012, g);
      float swell = soft(vec2(p.x/70.0 - uT*0.10, p.y/7.0)), glint = pow(soft(vec2(p.x/22.0 - uT*0.3, p.y/3.5)), 6.0); vec3 deep = vec3(0.012, 0.020, 0.042) + vec3(0.05, 0.08, 0.14)*swell*0.5 + vec3(0.30, 0.38, 0.50)*glint*0.5;
      c = mix(c, vec3(0.93, 0.96, 0.98), smoothstep(0.17, 0.28, g)*0.75); c = mix(c, deep, cut);
      // the shadow of her, long, for the sun is low
      vec2 o = p - uShe.xy - uSun.xz/uSun.y*-26.0; vec2 q = vec2(dot(o, uShe.zw), dot(o, vec2(-uShe.w, uShe.z))); float sh = length(max(abs(q) - vec2(128.0, 34.0), 0.0)); c *= 1.0 - 0.50*smoothstep(44.0, 4.0, sh)*(1.0 - cut*0.6);
      float far = length((p - vec2(uBox.x + uBox.z*0.5, 0.0))/vec2(uBox.z*0.62, uBox.w*0.72)); c *= mix(vec3(1.0), vec3(0.42, 0.52, 0.70), smoothstep(0.45, 1.25, far)); gl_FragColor = vec4(c, 1.0); }` }))
  m.position.y = y; m.renderOrder = -6; m.frustumCulled = false; return m
}

const LIT = `vec3 day(vec3 al, vec3 N){ float l = max(dot(normalize(N), normalize(vec3(-0.62, 0.42, -0.66))), 0.0); return al*(vec3(1.0, 0.95, 0.88)*1.05*l + vec3(0.34, 0.42, 0.56)*(0.75 + 0.25*N.y)); }`
/** The harbor she came out of: a town on both sides of the water she lay in for nine hundred years, in streets, with snow on its roofs. */
function town(y) {
  const B = [], M = new T.Matrix4(), add = (...b) => B.push(b)
  for (const s of [-1, 1]) for (let r = 0; r < 24; r++) for (let i = 0; i < 26; i++) {
    const k = r * 26 + i, z = s * (262 + r * 33 + 14 * Math.floor(r / 4)), x = -660 + i * 29 + 10 * Math.floor(i / 5) + 12 * Math.sin(r * 1.7 + s), edge = 70 + 60 * Math.sin(r * 0.6 + s) - 130 * Math.max(0, 1 - r / 5); if (x > edge || rnd(k, 2 + s) < 0.10) continue
    const tall = rnd(k, 5 + s) > 0.965; add(x, z, (tall ? 13 : 23) * (0.8 + 0.25 * rnd(k, 8)), (tall ? 13 : 21) * (0.8 + 0.3 * rnd(k, 9)), tall ? 95 : 12 + 30 * rnd(k, 3) ** 2, rnd(k, 6))
  }
  for (const s of [-1, 1]) add(-345, s * 224, 700, 26, 10, -1) // the quay
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { add(-250 + i * 62, s * 224, 5, 5, 58, -2); add(-250 + i * 62, s * 206, 4, 44, 4, -2) } // cranes on it
  const m = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), new T.ShaderMaterial({ toneMapped: false, vertexShader: 'attribute float aW; varying vec3 vP, vN; varying float vW; void main(){ vec3 s = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz)); vP = position*s; vN = normal; vW = aW; gl_Position = projectionMatrix*viewMatrix*instanceMatrix*vec4(position, 1.0); }',
    fragmentShader: `varying vec3 vP, vN; varying float vW; ${NOISE}${LIT} void main(){ float h = max(vW, 0.0); vec3 wall = h < 0.30 ? vec3(0.60, 0.36, 0.27) : h < 0.55 ? vec3(0.78, 0.69, 0.54) : h < 0.80 ? vec3(0.45, 0.52, 0.61) : vec3(0.70, 0.52, 0.36), al = vN.y > 0.5 ? mix(vec3(0.80, 0.84, 0.88), wall*0.8, step(0.76, fract(h*17.0))*0.7) : wall; if(vW < -1.5) al = vec3(0.10, 0.12, 0.16); else if(vW < -0.5) al = vec3(0.36, 0.38, 0.42);
      vec2 q = (abs(vN.x) > 0.5 ? vP.zy : vP.xy)/vec2(3.6, 5.0), d = fwidth(q); vec2 f = abs(fract(q) - 0.5); float w = step(vN.y, 0.5)*step(0.0, vW)*(1.0 - clamp(max(d.x, d.y)*1.6 - 0.4, 0.0, 1.0))*step(max(f.x, f.y), 0.30); al = mix(al, vec3(0.08, 0.10, 0.15), w*0.8); gl_FragColor = vec4(day(al, vN), 1.0); }` }), B.length)
  const own = new Float32Array(B.length); B.forEach(([x, z, w, d, h, wall], i) => { m.setMatrixAt(i, M.makeScale(w, h, d).setPosition(x, y, z)); own[i] = wall }); m.geometry.setAttribute('aW', new T.InstancedBufferAttribute(own, 1)); m.frustumCulled = false; m.renderOrder = -5; return m
}
/** The first wall: ice as high as a mountain range, right across the way. */
function wall(x, y) {
  const n = 220, rows = [[0, 0], [16, 0.30], [44, 0.62], [70, 0.96], [150, 1.06], [420, 0.92], [900, 0.98], [2600, 0.95]], P = [], I = []
  for (let i = 0; i <= n; i++) { const z = (i / n - 0.5) * 5200, big = rnd(Math.floor(i / 9), 3), a = i / 9 % 1, cape = lerp(rnd(Math.floor(i / 9), 3), rnd(Math.floor(i / 9) + 1, 3), a * a * (3 - 2 * a)), h = 330 + 190 * cape + 46 * (rnd(i, 1) - 0.5); rows.forEach(([d, k], r) => P.push(x + d - 120 * cape + (r && r < 4 ? 26 * (rnd(i, 10 + r) - 0.5) : 0) + 0 * big, y - 4 + h * k * (r > 3 ? 0.93 + 0.14 * rnd(i, 20 + r) : 1), z)) }
  const w = rows.length; for (let i = 0; i < n; i++) for (let r = 0; r + 1 < w; r++) { const a = i * w + r; I.push(a, a + w, a + 1, a + 1, a + w, a + w + 1) }
  let g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g = g.toNonIndexed(); g.computeVertexNormals()
  const m = new T.Mesh(g, new T.ShaderMaterial({ toneMapped: false, side: T.DoubleSide, uniforms: { uY: { value: y } }, vertexShader: 'varying vec3 vN, vP; void main(){ vN = normal; vP = position; gl_Position = projectionMatrix*viewMatrix*vec4(position, 1.0); }',
    fragmentShader: `varying vec3 vN, vP; uniform float uY; ${NOISE}${LIT} void main(){ vec3 N = normalize(vN); if(N.y < 0.0) N = -N; float top = smoothstep(0.55, 0.85, N.y), h = (vP.y - uY)/480.0, bands = soft(vec2(vP.z/90.0, vP.y/9.0)), crag = smoothstep(0.06, 0.0, abs(soft(vec2(vP.z/26.0, vP.y/90.0)) - 0.5));
      vec3 al = mix(mix(vec3(0.20, 0.38, 0.62), vec3(0.58, 0.74, 0.88), clamp(h*0.8 + bands*0.45, 0.0, 1.0)), vec3(0.90, 0.93, 0.96), top); al = mix(al, vec3(0.09, 0.17, 0.32), crag*(1.0 - top)*0.55); vec3 c = day(al, N) + vec3(0.10, 0.16, 0.24)*(1.0 - top)*h; c *= mix(0.62, 1.0, smoothstep(0.0, 0.22, h)); float far = smoothstep(700.0, 2300.0, abs(vP.z)); c *= mix(vec3(1.0), vec3(0.42, 0.52, 0.70), far); gl_FragColor = vec4(c, 1.0); }` })); m.renderOrder = -5; m.frustumCulled = false; return m
}

/** table.scene.lend((s) => chart(s, ...)). rows: how many stops before the chain. phone: a finger, and a small page. */
export function chart({ R, cam, space, ship, her }, { rows, calm = false, phone = false, shows = () => {} }) {
  const { scene, sun } = space, Y = (ship.SEA ?? -19.5) + 0.4, map = sheet(rows, phone), ice = plain(map.t, map.box, Y), links = new Many(linkGeo(), stuff(IRON), 90, -4), all = new T.Group(), home = town(Y), end = wall(place(rows + 2)[0] - 40, Y)
  const house = new T.Mesh(new T.BoxGeometry(30, 26, 34), new T.MeshBasicMaterial({ color: '#7a3b2b', toneMapped: false })), roof = new T.Mesh(new T.BoxGeometry(36, 7, 40), new T.MeshBasicMaterial({ color: '#dfe6ee', toneMapped: false })); all.add(ice, home, end, links, house, roof); scene.add(all)
  const hers = new Set([her, sun.target, all, ...(ship.stays?.() ?? [])]), away = new Set(), was = { x: her.at0.x, z: her.at0.z, turn: her.at0.turn, near: cam.near, far: cam.far, back: scene.background }
  const v = new T.Vector3(), size = new T.Vector2(), chainAt = place(rows + 1)[0] + CHAIN, links1 = []
  for (let i = -26; i <= 26; i++) links1.push([chainAt - 60 + 60 * Math.cos(i / 26 * 1.5), i * 66, i])
  house.position.set(chainAt, Y + 30, 0); roof.position.set(chainAt, Y + 46, 0)
  let W = 1, H = 1, box = [0, 0, 1, 1], span = [0, rows + 2], eye = { x: 0, z: 0, far: 6000 }, from = null, t0 = null, goes = null, turns = null, clock = 0, gone = false, stale = true, swell = 0, painted = '' // stale: the picture is not what it should be. While nothing moves none is drawn
  const px = ([x, z], y = Y) => { v.set(x, y, z).project(cam); return [((v.x + 1) / 2) * W, ((1 - v.y) / 2) * H] }
  function stand(e) { cam.aspect = W / H; cam.near = e.far * 0.12; cam.far = e.far * 6 + 3000; cam.position.set(e.x, Math.sin(PITCH) * e.far, e.z + Math.cos(PITCH) * e.far); cam.lookAt(e.x, 0, e.z); cam.setViewOffset(W, H, (W - box[0] - box[2]) / 2, (H - box[1] - box[3]) / 2, W, H); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true) }
  /** The nearest the eye can come so that these columns and all three lanes lie in the free part of the page. */
  function whole() {
    const k = H / 2 / Math.tan(cam.fov * Math.PI / 360), n = Math.sin(PITCH), c = Math.cos(PITCH), x0 = (span[0] - 0.60) * STEP, x1 = (span[1] + 0.62) * STEP, ends = [[x0, -1.42 * WIDE], [x1, -1.42 * WIDE], [x0, 1.36 * WIDE], [x1, 1.36 * WIDE]]
    let lo = 600, hi = 20000, best = null
    for (let i = 0; i < 26; i++) { const far = (lo + hi) / 2; let u = (x0 + x1) / 2, w = 0, X = [0, 0], Q = [0, 0]; for (let j = 0; j < 6; j++) { const P = ends.map(([x, z]) => { const q = k / (far - (z - w) * c); return [(x - u) * q, (z - w) * n * q] }); X = [Math.min(...P.map((p) => p[0])), Math.max(...P.map((p) => p[0]))]; Q = [Math.min(...P.map((p) => p[1])), Math.max(...P.map((p) => p[1]))]; u += (X[0] + X[1]) / 2 * far / k; w += (Q[0] + Q[1]) / 2 * far / k / n } if (X[1] - X[0] <= box[2] - box[0] && Q[1] - Q[0] <= box[3] - box[1]) { hi = far; best = { x: u, z: w, far } } else lo = far }
    return best ?? { x: (x0 + x1) / 2, z: 0, far: hi }
  }
  const aim = () => space.aim(cam, eye.x, eye.z, Math.max(1500, eye.far * 0.44), { far: 0.3, w: W, h: H, px: 1 })
  /** free: the part of the page the chart has, in pixels: left, top, right, bottom. columns: the first and the last that have to be seen. */
  function fit(free, columns = [0, rows + 2]) { R.getSize(size); W = size.x; H = size.y; box = free; span = columns; eye = whole(); stand(eye); aim(); stale = true }
  const put = (x, z, turn) => ship.pose(her, { x, z, turn }), moves = () => !!(goes || from || turns)
  const self = {
    fit, px: (at, lane, x = 0) => { const [a, z] = place(at, lane); return px([a + x, z]) }, get gone() { return gone }, get still() { return !stale && !moves() },
    /** A picture for a card is taken meanwhile: everybody who is put away for the chart is there again as long as that takes. */
    apart(f) { for (const o of away) o.visible = true; try { return f() } finally { for (const o of away) o.visible = false; stale = true } },
    /** The crack between two stops on the page, in pixels. bow: only from there on, for she lies over the beginning of it. */
    way: (from, to, bow = false) => crack(place(...from), place(...to)).slice(bow ? 3 : 0).map((p) => px(p)),
    /** cracks: [{ from: [at, lane], to: [at, lane], plain: 0 to 1 }]. been: every stop she has been to, in order: her own lane. */
    paint(cracks, been) { const is = JSON.stringify([cracks, been]); if (is === painted) return; painted = is; map.paint(cracks.map((l) => ({ plain: l.plain, way: crack(place(...l.from), place(...l.to)) })), been.map((q) => place(...q))); stale = true },
    /** She lies at this stop with her bow to the next one, or straight on. */
    lies(at, lane, to = null) { const [x, z] = place(at, lane), [a, b] = to ? place(...to) : [x + 1, z], turn = Math.atan2(b - z, a - x); if (goes) return; if (!turns && Math.hypot(her.at0.x - x, her.at0.z - z) > 1 || calm) { if (Math.hypot(her.at0.x - x, her.at0.z - z, wrap(turn - her.at0.turn)) > 0.001) stale = true; put(x, z, turn) } else if (Math.abs(wrap(turn - her.at0.turn)) > 0.001) turns = { from: her.at0.turn, by: wrap(turn - her.at0.turn), t0: null, x, z } },
    /** She sails there in so many seconds. */
    sails(to, seconds, turn = 0) { const [x, z] = place(...to); turns = null; goes = { a: [her.at0.x, her.at0.z], b: [x, z], from: her.at0.turn, turn, seconds, t0: null } },
    /** The eye stands close to her first and draws back to the whole chart. */
    draws() { if (!calm) from = { x: her.at0.x + 60, z: her.at0.z - 40, far: 1150 } },
    /** Whatever goes on is over. */
    now() { from = null; t0 = null; if (goes) { const [x, z] = goes.b; put(x, z, goes.turn); goes = null } if (turns) { put(turns.x, turns.z, turns.from + turns.by); turns = null } stand(eye); aim(); stale = true },
    frame(dt, time) {
      if (self.still) return; stale = moves(); swell += Math.min(dt, 0.1)
      clock = time; if (from) { t0 ??= clock; const q = (clock - t0) / NEARS, k = slowly(q); stand({ x: lerp(from.x, eye.x, k), z: lerp(from.z, eye.z, k), far: from.far * (eye.far / from.far) ** k }); if (q >= 1) { from = null; t0 = null; stand(eye) } aim() }
      if (goes) { goes.t0 ??= clock; const q = clamp((clock - goes.t0) / goes.seconds), k = slowly(q) * 0.55 + smooth(0, 1, q) * 0.45, [a, b] = [goes.a, goes.b], way = Math.atan2(b[1] - a[1], b[0] - a[0]); put(lerp(a[0], b[0], k), lerp(a[1], b[1], k), goes.from + wrap(way - goes.from) * smooth(0, 0.25, q) + wrap(goes.turn - way) * smooth(0.8, 1, q)); if (q >= 1) goes = null }
      if (turns) { turns.t0 ??= clock; const q = clamp((clock - turns.t0) / 0.9); put(turns.x, turns.z, turns.from + turns.by * slowly(q)); if (q >= 1) turns = null }
      for (const o of scene.children) if (o.visible && !o.isLight && !hers.has(o)) { o.visible = false; away.add(o) }
      const u = ice.material.uniforms, { x, z } = her.position, a = -her.rotation.y; u.uT.value = calm ? 0 : swell; u.uShe.value.set(x, z, Math.cos(a), Math.sin(a)); if (goes) u.uFrom.value.set(...goes.a); else u.uFrom.value.set(x, z)
      links.count = 0; const M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), S = new T.Vector3(5.6, 5.6, 5.6); for (const [a, b, i] of links1) links.add(M.compose(v.set(a, Y + 12, b), Q.setFromEuler(E.set(i % 2 ? 1.30 : 0.15, Math.PI / 2 + 0.05 * Math.sin(i), 0)), S), 0, 0, 1); links.end()
      ship.frame(cam, clock); space.render(cam); if (!self.seen) { self.seen = true; shows() } // the marks wait for the ice they lie on
    },
    leave() { gone = true; for (const o of away) o.visible = true; all.removeFromParent(); all.traverse((o) => { o.geometry?.dispose(); o.material?.dispose() }); map.t.dispose(); scene.background = was.back; put(was.x, was.z, was.turn); cam.near = was.near; cam.far = was.far },
  }
  return self
}
