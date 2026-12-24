// place.js: the one picture in three dimensions behind every page that is not the fight. It stands on the fight's own road,
// ships and light (board/look/), keeps one canvas for all pages, and shows one set at a time (sets.js).
// A set's eye never moves, so where a thing of the page stands in it is plain arithmetic: pin() gives the CSS matrix that lays a box of the page on a plane of the set.
import * as T from 'three'
import { makeStage, makeFinish } from '../board/look/stage.js'
import { setSoft, clearFlashes } from '../board/look/kit.js'
import { SETS } from './sets.js'
import { sky } from './sky.js'

const V = (p) => new T.Vector3(...p)

/** the set's camera for a window of this size */
function eyeOf(name, w, h, phone) {
  const e = SETS[name].eye(phone, w / h), cam = new T.PerspectiveCamera(26, w / h, e.near ?? 1, 900)
  // the whole of what the set asks to see, across and up, whatever the window's shape
  cam.fov = 2 * Math.atan(Math.max(Math.tan(e.tall / 2), Math.tan(e.wide / 2) / (w / h))) * 180 / Math.PI
  cam.position.set(...e.at); cam.lookAt(...e.to); if (e.shift) cam.setViewOffset(w, h, e.shift[0] * w, e.shift[1] * h, w, h)
  cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); return cam
}
const eyes = new Map()
function eye(name, w, h, phone) { const k = [name, w, h, phone].join(); if (!eyes.has(k)) { if (eyes.size > 40) eyes.clear(); eyes.set(k, eyeOf(name, w, h, phone)) } return eyes.get(k) }

/** the planes of a set that things of the page are pinned to, by name */
export const pinsOf = (name, phone) => SETS[name].pins?.(phone) ?? {}

/** points of a set that the page lays things at, by name */
export const marksOf = (name, phone) => SETS[name].marks?.(phone) ?? {}

/** where a point of the set is in the window */
export function spot(name, win, phone, p) { const q = V(p).project(eye(name, win.w, win.h, phone)); return [(q.x + 1) / 2 * win.w, (1 - q.y) / 2 * win.h] }

/** the point of the road that is seen at a pixel of the window */
export function ground(name, win, phone, [x, y]) { const cam = eye(name, win.w, win.h, phone), o = cam.position, d = new T.Vector3(x / win.w * 2 - 1, 1 - y / win.h * 2, 0.5).unproject(cam).sub(o), k = -o.y / d.y; return [o.x + d.x * k, o.z + d.z * k] }

/**
 * The matrix that lays an element of pw by ph design pixels on a plane of the set. pin: { o: its middle, x: which way is right, y: which way is down, w: how wide it is there, k: how much longer it is drawn, as letters on a road are }.
 * box: the page's box { scale, offset }, in the window win.
 */
export function pin(name, win, phone, box, { o, x, y, w, k: long = 1 }, pw, ph) {
  const cam = eye(name, win.w, win.h, phone), PV = new T.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse), s = w / pw
  const X = V(x).normalize().multiplyScalar(s), Y = V(y).normalize().multiplyScalar(s * long), O = V(o).addScaledVector(X, -pw / 2).addScaledVector(Y, -ph / 2)
  const col = (v, k) => { const c = new T.Vector4(v.x, v.y, v.z, k).applyMatrix4(PV); return [((c.x + c.w) / 2 * win.w - box.offset.x * c.w) / box.scale, ((c.w - c.y) / 2 * win.h - box.offset.y * c.w) / box.scale, c.w] }
  const a = col(X, 0), b = col(Y, 0), t = col(O, 1), k = 1 / t[2], n = (q) => (q * k).toFixed(7)
  return `matrix3d(${[n(a[0]), n(a[1]), 0, n(a[2]), n(b[0]), n(b[1]), 0, n(b[2]), 0, 0, 1, 0, n(t[0]), n(t[1]), 0, 1].join()})`
}

/** The picture itself. canvas fills the window. */
export function makePlace(canvas, { phone = false, still = false } = {}) {
  if (phone) setSoft(6, 10)
  const R = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }); R.setPixelRatio(1)
  const fin = makeFinish(R, { levels: phone ? 4 : 5 }), worlds = new Map()
  let W = 1, H = 1, scale = Math.min(globalThis.devicePixelRatio || 1, phone ? 2 : 1.5), now = null, clock = 0, last = 0, awake = false, dirty = true, slow = 0.03, frames = 0, asked = 0
  /** the set as it stands on this road; the last four are kept */
  function world(name, act) {
    const key = name + ':' + act; let w = worlds.get(key)
    if (w) worlds.delete(key)
    else { const set = SETS[name], st = makeStage(R, act, { shadow: phone ? 1536 : 2048, reach: set.reach ?? 20 }); const over = set.sky ? sky(act) : null; if (over) st.scene.add(over); w = { name, act, st, over, ...set.build(st, act, phone) }; if (worlds.size > 3) { const [k, old] = worlds.entries().next().value; old.st.scene.traverse((o) => o.geometry?.dispose()); worlds.delete(k) } }
    worlds.set(key, w); return w
  }
  /** the light of a road is one thing for the fight and for every set, so a set's own haze is lent to it for the picture only */
  function draw() {
    const { st, over } = now, cam = eye(now.name, W, H, phone); clearFlashes(); st.look(...(SETS[now.name].lit ?? [0, 0])); now.tick?.(clock, cam); over?.position.copy(cam.position); const A = st.A, was = A.hazeV; A.hazeV = SETS[now.name].haze; st.render(fin, cam, clock); A.hazeV = was; dirty = false; canvas.dataset.drawn = 'yes'
  }
  // 30 pictures a second are enough for smoke and a lamp that blinks, and spare a phone's battery
  function frame(at) {
    asked = 0; if (!awake || !now) return; asked = requestAnimationFrame(frame); if (still) { if (dirty) draw(); return }
    if (at - last < 30) return; const dt = Math.min(0.1, (at - last) / 1000 || 0.03); last = at; clock += dt; draw()
    if (++frames > 20) { slow = slow * 0.95 + dt * 0.05; if (slow > 0.05 && frames > 60 && scale > 0.6) { scale *= 0.8; frames = 0; slow = 0.03; size() } }
  }
  const wake = () => { if (!asked && awake) asked = requestAnimationFrame(frame) }
  function size() { const w = Math.max(2, Math.round(W * scale)), h = Math.max(2, Math.round(H * scale)); R.setSize(w, h, false); fin.size(w, h); dirty = true }
  return {
    /** data: what the set is told of the page, plain JSON */
    show(name, act, data) { now = world(name, act); now.set?.(data ?? {}); if (still) clock = 2; dirty = true; awake = true; canvas.style.display = ''; canvas.dataset.drawn = 'no'; canvas.dataset.place = name; wake() },
    /** whether it lies over a page rather than behind one */
    lift(on) { canvas.style.zIndex = on ? '3' : '' },
    resize(w, h) { if (w === W && h === H) return; W = w; H = h; size() },
    /** something a page did that the set plays: a press, a hover */
    does(what) { now?.does?.(what, clock); dirty = true },
    sleep() { awake = false; canvas.style.display = 'none'; R.setSize(2, 2, false); fin.size(2, 2); W = H = 1 },
    get info() { return { ...fin.info, scale, slow } },
  }
}
