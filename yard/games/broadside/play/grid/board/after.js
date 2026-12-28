// after.js: the page after a run is her hull. She lies alone in space, large, as the run has left her, scarred or broken, with every wound it gave her at its place (../her/scars.js): those that were mended have a plate welded over them, the others are open, and from the hardest a thin line leads to a word: who did it, and at which stop. The one that killed her burns; whoever came through has nothing on her that burns. (The lead, 2026-12-23: "He reads his losses there.")
// It is a guest on the stage of the board, as the first page is (title.js); what is read is written by the run's page (road.js) into `.holes`, and laid out here, for only here it is known where a hole lies in the window.
import * as T from 'three'
import { compiled } from '../pieces/space.js'
import { captains, OTHER } from './chart.js'
import { gate } from './gap.js'

/** How wide the eye is; from where it looks at her: how high over her, how far round to her bow, in degrees; how much of the width of the window she has, and where the middle of her lies in it. It is nearly the place from which she is seen in a fight: there she is known, and both her sides are seen. (From beside her, tried on 2026-12-23, half of her wounds lay on the side one does not see, and her wall in the shadow was most of the picture.) */
const EYE = { fov: 24, high: 56, round: 7, wide: 0.74, at: [0.5, 0.54] }
const LONG = 400, RAD = Math.PI / 180
/** Far behind her lies the last gap of the run: whoever is beaten sees the other ship shut it, and whoever is through sees it open, with the freighters going through. Where its middle is in the window, on a phone too, and how large it is, in pixels a unit at 934 high. (The lead, 2026-12-24.) */
const GATE = { at: [0.775, 0.135], phone: [0.85, 0.2], px: 0.33 }, NEAR = 1900

/** wounds: what the run kept (../shadow/wounds.mjs), missing: how much of her hull is not mended. lost: she is broken. tells(spot, sees, names): the eye has come to her, or the window has another size: spot(i) => [x, y] of a hole in it, and where she lies in it, sees(x0, x1) => [her upper edge, her lower one] between two places across it; names: where that of the freighters and his stand, far off at the last gap. */
export function after({ R, cam, space, ship, flies = () => false, her, him }, { wounds, missing, lost, other = OTHER, tells = () => {}, leaves = () => {}, heard = () => {}, calm = false }) {
  const lay = him && { x: him.at0.x, z: him.at0.z, turn: him.at0.turn }, at = her.at0; ship.pose(her, { turn: 0, ...(lost && !her.end ? { sunk: true } : {}) }); const holes = ship.scars(her, wounds, { missing, burns: lost })
  const sky = space.scene.children.find((o) => o.name === 'sky'), rim = sky?.children[2], stays = new Set([her, ...(ship.stays?.() ?? [])]), away = space.scene.children.filter((o) => o.visible && !o.isLight && !stays.has(o) && o !== sky && o.type !== 'Object3D'), was = { fov: cam.fov, near: cam.near, far: cam.far }; let size = '', told = '', made = false
  const last = gate({ shut: lost, falls: other === 'fall', calm, phone: innerHeight < 500, heard }), ray0 = new T.Vector3(); if (lost) { const h = captains(other, 1); h.stand([{ x: 0, z: 0, turn: 0, size: 1, plain: 0.85 }]); last.him.add(h.m) } space.scene.add(last.g); stays.add(last.g)
  Promise.race([compiled(R, space.scene, cam), new Promise((go) => setTimeout(go, 3000))]).then(() => (made = true))
  const put = (is) => { for (const o of away) o.visible = is; if (rim) rim.visible = is }; put(false)
  const look = new T.Vector3(), off = new T.Vector3()
  function stand() {
    const w = innerWidth, h = innerHeight, tan = Math.tan(EYE.fov * RAD / 2), far = LONG / (EYE.wide - (lost ? (h < 500 ? 0.15 : 0.09) : h < 500 ? 0.06 : 0)) / (2 * tan * (w / h)) + 60, a = EYE.round * RAD, b = EYE.high * RAD; look.set(her.position.x, 10, her.position.z)
    cam.clearViewOffset(); cam.fov = EYE.fov; cam.near = 20; cam.far = 9000; cam.aspect = w / h; cam.setViewOffset(w, h, w * (0.5 - EYE.at[0]), h * (0.5 - (h < 500 ? (lost ? 0.45 : 0.475) : EYE.at[1])) /* a phone's buttons need the room, and a wreck has a row of words over them */, w, h)
    cam.position.copy(look).add(off.set(Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)).multiplyScalar(far)); cam.lookAt(look); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true)
    const [gx, gy] = h < 500 ? GATE.phone : GATE.at, away = 934 / 2 / tan / GATE.px; ray0.set(gx * 2 - 1, 1 - gy * 2, 0.5).unproject(cam).sub(cam.position).normalize(); last.g.position.copy(cam.position).addScaledVector(ray0, NEAR); last.g.scale.setScalar(NEAR / away); last.g.rotation.y = a // it lies as flat as on the map and is as large as from `away`, and it stands before the world of the act, which would hide it from there
    const is = `${w} ${h} ${R.getPixelRatio()}`; if (is !== size) { size = is; space.aim(cam, look.x, look.z, 330, { far: 0.3, w, h, px: 1 }) }
  }
  /** where a hole is seen: on whatever stands highest there, for it is painted on that */
  const ray = new T.Raycaster(), down = new T.Vector3(), spots = () => { const seen = [], had = []; her.traverseVisible((o) => { if (o.isMesh && o.material.side !== T.BackSide && o !== her.end?.bits) seen.push(o) }); return (i) => (had[i] ??= (() => { const from = ship.spot(her, holes[i], 120), low = ship.spot(her, holes[i]); ray.set(from, down.subVectors(low, from).normalize()); const p = (ray.intersectObjects(seen, false)[0]?.point ?? low).clone().project(cam); return [(p.x + 1) / 2 * innerWidth, (1 - p.y) / 2 * innerHeight] })()) }
  const STEP = 12, v = new T.Vector3(), at1 = new T.Matrix4()
  /** her edges in the window, column by column: of the hull every side of every plate, of what stands on it the box round it */
  function edges() {
    const n = Math.ceil(innerWidth / STEP) + 1, top = new Float32Array(n).fill(1e9), low = new Float32Array(n).fill(-1e9), px = (x, y, z, M) => { v.set(x, y, z).applyMatrix4(M).project(cam); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight] }
    const line = (a, b) => { if (a[0] > b[0]) [a, b] = [b, a]; for (let i = Math.max(0, Math.floor(a[0] / STEP)); i <= Math.min(n - 1, Math.floor(b[0] / STEP)); i++) { const k = b[0] - a[0] < 1 ? 0 : Math.min(1, Math.max(0, (i * STEP + STEP / 2 - a[0]) / (b[0] - a[0]))), y = a[1] + (b[1] - a[1]) * k; top[i] = Math.min(top[i], y); low[i] = Math.max(low[i], y) } }
    her.traverseVisible((o) => {
      if (!o.isMesh || o.material.side === T.BackSide || o === her.end?.bits) return; const g = o.geometry, p = g.attributes.position; if (!p) return
      if (o.isInstancedMesh) { g.boundingBox ?? g.computeBoundingBox(); const { min, max } = g.boundingBox; for (let k = 0; k < o.count; k++) { o.getMatrixAt(k, at1); if (Math.abs(at1.determinant()) < 1e-6) continue; at1.premultiply(o.matrixWorld); const c = [0, 1, 2, 3, 4, 5, 6, 7].map((j) => px(j & 1 ? max.x : min.x, j & 2 ? max.y : min.y, j & 4 ? max.z : min.z, at1)); for (let a = 0; a < 8; a++) for (const b of [1, 2, 4]) if (!(a & b)) line(c[a], c[a | b]) } return }
      const ix = g.index?.array, all = ix ? ix.length : p.count; for (let j = 0; j < all; j += 3) { const c = [0, 1, 2].map((q) => { const m = ix ? ix[j + q] : j + q; return px(p.getX(m), p.getY(m), p.getZ(m), o.matrixWorld) }); line(c[0], c[1]); line(c[1], c[2]); line(c[2], c[0]) }
    })
    return (x0, x1) => { let a = 1e9, b = -1e9; for (let i = Math.max(0, Math.floor(x0 / STEP)); i <= Math.min(n - 1, Math.floor(x1 / STEP)); i++) { a = Math.min(a, top[i]); b = Math.max(b, low[i]) } return [a, b] }
  }
  /** Where the names of those at the last gap stand in the window. */
  const names = () => Object.fromEntries(Object.entries(last.names).map(([of, [x, z]]) => { v.set(x, 0, z).applyMatrix4(last.g.matrixWorld).project(cam); return [of, [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]] }))
  const self = {
    gone: false, get still() { return true },
    apart(f) { put(true); try { return f() } finally { put(false) } },
    frame(dt, clock) { if (!made) return; if (her.end) her.end.near = 1; stand(); last.frame(dt, clock); ship.frame(cam, clock); space.render(cam); if (told !== size && !flies()) { told = size; tells(spots(), edges(), names()) } } /* the words come when the eye is there */,
    leave() { self.gone = true; put(true); last.g.removeFromParent(); last.g.traverse((o) => { o.geometry?.dispose(); o.material?.dispose() }); ship.scars(her, []); cam.clearViewOffset(); Object.assign(cam, was); if (him) ship.pose(him, lay); leaves() },
  }
  return self
}

const cross = ([a, b], [c, d]) => { const o = (p, q, r) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])); return o(a, b, c) !== o(a, b, d) && o(c, d, a) !== o(c, d, b) }
/** The words beside her: box holds a <p> for each hole that may have one, the one that counts most first, data-hole its number; data-most: so many of them are shown. They stand in two rows, one over her and one under her, each in the order in which the holes lie. None lies on another one, on her, or nearer than `air` to a button; no line crosses another line or a word; and of all ways to do that it is the one with the shortest lines.
 *  On a phone a row begins beside what is written there or beside the buttons, so that she can be as large; what finds no room has no word. */
export function lays(box, spot, sees, names, phone) {
  const k = box.currentCSSZoom ?? 1, o = box.getBoundingClientRect(), edge = phone ? 14 : 40, gap = phone ? 14 : 26, air = phone ? 11 : 16, off = phone ? 5 : 9, end = innerWidth - edge, rect = (e) => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect() }, all1 = (q) => [...box.parentElement.querySelectorAll(q)]
  const said = all1(':scope>h2,:scope>p').map(rect), keys = all1(':scope>.row>*').map((e) => e.getBoundingClientRect()), right = (list) => Math.max(edge, ...list.map((r) => r.right + 22)), first = Math.min(...keys.map((r) => r.top)), under = +box.dataset.under * innerHeight
  const afar = [...box.querySelectorAll('[data-afar]')].map((e) => { const [x, y] = names[e.dataset.afar]; e.style.left = `${(x - o.left) / k}px`; e.style.top = `${(y - o.top) / k}px`; return e.getBoundingClientRect() }), written = afar.flatMap(({ left: a, right: b, top: c, bottom: d }) => [[[a - 8, c], [b + 8, d]], [[a - 8, d], [b + 8, c]]])
  const ps = [...box.querySelectorAll('[data-hole]')], all = ps.map((e) => { e.hidden = false; const [x, y] = spot(+e.dataset.hole); return { e, x, y, w: e.offsetWidth * k, h: e.offsetHeight * k } }), rows = [{ over: true, y: +box.dataset.over * innerHeight, from: phone ? right(said) : edge }, { over: false, y: under, from: phone && under > first - 20 ? right(keys) : edge }]
  /** a row of them, none on another: whoever would lie on its neighbor is moved together with it */
  const set = (list, { from }) => {
    if (list.reduce((n, q) => n + q.w + gap, -gap) > end - from) return null; const sets = []; for (const q of [...list].sort((a, b) => a.x - b.x)) { let one = { all: [q], w: q.w, x: q.x - q.w * (q.side ?? 0.5) }; for (;;) { one.l = Math.min(end - one.w, Math.max(from, one.x)); const b = sets.at(-1); if (!b || b.l + b.w + gap <= one.l) break; sets.pop(); const n = b.all.length, m = one.all.length; one = { all: [...b.all, ...one.all], w: b.w + gap + one.w, x: (b.x * n + (one.x - b.w - gap) * m) / (n + m) } } sets.push(one) }
    return sets.flatMap(({ all, l }) => all.map((q) => { const at = { q, l }; l += q.w + gap; return at }))
  }
  /** where one of them stands, off her, or null where there is no room between her and what is written or can be pressed */
  const stands = (r, { q, l }) => {
    const [high, low] = sees(l - 4, l + q.w + 4), y = r.over ? Math.min(r.y, high - off) - q.h : Math.max(r.y, low + off), on = (b, by) => l < b.right + 8 && l + q.w > b.left - 8 && y < b.bottom + by && y + q.h > b.top - by; if (y < 6 || y + q.h > innerHeight - 6 || [...said, ...afar].some((b) => on(b, 3)) || keys.some((b) => on(b, air))) return null
    const x = Math.min(l + q.w - 8, Math.max(l + 8, q.x)), [top, foot] = sees(Math.min(x, q.x), Math.max(x, q.x)); return { q, l, y, over: Math.max(0, r.over ? q.y - top : foot - q.y), way: [[q.x, q.y], [x, r.over ? y + q.h + 5 : y - 5]], is: [[[l, y], [l + q.w, y + q.h]], [[l, y + q.h], [l + q.w, y]]] }
  }
  /** all ways to have these: which stand over her, which under her, and whether its hole is over the middle of a word or nearer to one of its ends */
  const SIDES = [0.5, 0.12, 0.88], ways = (some) => { let best = null; for (let a = 0; a < (phone ? 3 ** some.length : 3); a++) { some.forEach((q, j) => (q.side = SIDES[phone ? Math.floor(a / 3 ** j) % 3 : a])); for (let m = 0; m < 1 << some.length; m++) { const at = []; let far = 0; for (const [i, r] of rows.entries()) { const row = set(some.filter((_, j) => (m >> j & 1) === i), r); if (!row) { far = 1e9; break } for (const one of row) { const s = stands(r, one); if (!s) { far = 1e9; break } at.push(s); far += Math.hypot(s.way[1][0] - s.way[0][0], s.way[1][1] - s.way[0][1]) + 0.5 * Math.abs(s.way[1][0] - s.way[0][0]) + 1.5 * s.over /* so much of her lies under its line */ } } if (far < (best?.far ?? 1e9) && !at.some((a, i) => written.some((d) => cross(a.way, d)) || at.some((b, j) => i !== j && (i < j && cross(a.way, b.way) || b.is.some((d) => cross(a.way, d)))))) best = { far, at } } } return best }
  const some = (n, from = 1) => (n === 0 ? [[]] : all.slice(from).flatMap((q, i) => some(n - 1, from + i + 1).map((rest) => [q, ...rest]))); let best = null
  for (let n = Math.min(all.length, +box.dataset.most); n > 0 && !best; n--) for (const rest of some(n - 1)) { const now = ways([all[0], ...rest]); if (now) now.far += rest.reduce((n, q) => n + all.indexOf(q), 0) * innerHeight / 30 /* a hard one may have a longer line */; if (now && now.far < (best?.far ?? 1e9)) best = now }
  let lines = ''; for (const e of ps) e.hidden = true
  for (const { q, l, y, way } of best?.at ?? []) { q.e.hidden = false; q.e.style.left = `${(l - o.left) / k}px`; q.e.style.top = `${(y - o.top) / k}px`; const [[x0, y0], [x1, y1]] = way.map(([x, y]) => [x - o.left, y - o.top].map((v) => (v / k).toFixed(1))); lines += `<g class="${q.e.className}"><path class="under" d="M${x0} ${y0}L${x1} ${y1}"/><path d="M${x0} ${y0}L${x1} ${y1}"/><circle cx="${x0}" cy="${y0}" r="${phone ? 2.5 : 4}"/></g>` }
  box.querySelector('svg').innerHTML = lines; box.classList.add('laid')
}
