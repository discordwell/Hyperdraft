// stage.js: a small scene by the road, drawn behind the page. The page says which one and which part of the window is
// free; the scene stands in the middle of that part. scenes/*.js hold the scenes, cast.js the people, ground.js the road.
import * as T from 'three'
import { makeStage, makeFinish } from '../board/look/stage.js'
import { setSoft, clearFlashes, U, rng } from '../board/look/kit.js'
import { Paint } from '../board/look/road.js'
import { Fx, smoke } from '../board/look/effects.js'
import { student } from '../board/look/ships.js'
import { SCENES, PLAIN } from './scenes.js'

const FOV = 26

/** Everything one scene is made with, and its world. */
function open(R, id, phone, o = {}) {
  const f = SCENES[id] ?? PLAIN, act = f.act ?? o.act ?? 'dawn', st = makeStage(R, act, { shadow: phone ? 1536 : 2048, reach: f.reach ?? f.tall * 1.7 })
  const road = new Paint({ order: -40, y: 0.02 }), fx = new Fx(f.fx); st.scene.add(road, fx)
  let you = null
  const k = {
    act, sc: st.scene, road, fx, r: rng(f.seed ?? 7), phone, facts: o.facts ?? {}, still: o.still === true,
    add(...things) { st.scene.add(...things); return things[0] },
    /** Your ship, pulled over at the side. */
    you(x, z, a = 0) { you ??= student(); st.scene.add(you); you.place(x, z, a); you.lamps({ head: 0.8, right: 1 }); k.ship = you; return you },
  }
  const made = f.build(k) ?? {}
  road.done()
  return {
    f, st, made, says: made.says ?? f.says ?? [0, 3, 0],
    tick(t, cam) { fx.begin(cam); if (you) { smoke(fx, you, t + 3, { vel: 0.4 }); you.lamps({ right: Math.sin(t * 7) > -0.2 ? 1 : 0.05 }) } made.tick?.(t, fx); fx.end() },
    free() { st.scene.traverse((m) => m.geometry?.dispose()) },
  }
}

/** Points the camera so that the scene's aim stands in the middle of `free` and `tall` units fill its height. */
function aimed(cam, f, w, h, free) {
  const [x, y, z] = f.aim, unit = Math.max(f.tall / free.h, (f.wide ?? 0) / free.w), D = unit * h / 2 / Math.tan(FOV * Math.PI / 360), p = f.pitch, a = f.yaw ?? 0
  cam.fov = FOV; cam.aspect = w / h; cam.near = 2; cam.far = 900
  cam.position.set(x + Math.sin(a) * Math.cos(p) * D, y + Math.sin(p) * D, z + Math.cos(a) * Math.cos(p) * D); cam.lookAt(x, y, z); cam.updateProjectionMatrix()
  const e = cam.projectionMatrix.elements; e[8] -= (free.x + free.w / 2) / w * 2 - 1; e[9] -= 1 - (free.y + free.h / 2) / h * 2; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); cam.updateMatrixWorld()
}

const renderer = (canvas) => { const R = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }); R.setPixelRatio(1); return R }
const drop = (R) => { R.dispose(); R.forceContextLoss() }
const where = (cam, scene, w, h, phone, who) => { const p = new T.Vector3(...(scene.made.mouths?.[who] ?? scene.says)).project(cam), side = scene.f.bubble; return { x: (p.x + 1) / 2 * w, y: (1 - p.y) / 2 * h, side: (typeof side === 'object' ? side[phone ? 'phone' : 'desk'] : side) ?? 'up' } }

/** A scene that lives in a canvas: `layout` when the window changes, `dispose` when the page goes. */
export function mountScene(canvas, { id, phone, still, act, facts, drawn }) {
  if (phone) setSoft(6, 10)
  const R = renderer(canvas), fin = makeFinish(R, { levels: phone ? 4 : 5 }), cam = new T.PerspectiveCamera(FOV, 1, 2, 900), scene = open(R, id, phone, { act, facts, still })
  let W = 0, H = 0, box = null, shown = 1.6, scale = Math.min(devicePixelRatio || 1, phone ? 2 : 1.5), gone = false, last = 0, slow = 0, start = 0, first = true
  const size = () => { R.setSize(Math.round(W * scale), Math.round(H * scale), false); fin.size(Math.round(W * scale), Math.round(H * scale)); aimed(cam, scene.f, W, H, box) }
  const draw = (t) => { shown = t; const view = scene.made.view?.(t); if (view) aimed(cam, Object.assign(scene.f, view), W, H, box); clearFlashes(); U.uTime.value = t; scene.st.look(scene.f.aim[0], scene.f.aim[2]); scene.tick(t, cam); scene.st.render(fin, cam, t); if (first) { first = false; drawn?.() } }
  function frame(now) {
    if (gone) return
    requestAnimationFrame(frame); if (box === null) return
    start ||= now; const dt = now - last; last = now
    draw((now - start) / 1000 + 1)
    slow = dt > 24 && dt < 400 ? slow + 1 : Math.max(0, slow - 1); if (slow > 30 && scale > 0.75) { scale *= 0.85; slow = 0; size() }
  }
  if (!still) requestAnimationFrame(frame)
  return {
    layout(w, h, free) { W = w; H = h; box = free; size(); if (still) setTimeout(() => !gone && draw(shown), 0) },
    /** Where in the window the one who speaks is, and on which side of them their words cover nothing that matters. */
    mouth: (who) => where(cam, scene, W, H, phone, who),
    act(name, ...rest) { const out = scene.made.acts?.[name]?.(shown, ...rest); if (still && box) setTimeout(() => !gone && draw(shown + 0.7), 0); return out },
    get info() { return fin.info },
    dispose() { gone = true; scene.free(); drop(R) },
  }
}

/** The top of a panel is left for what is said in it. */
const SAID = 0.25
/** Scenes as pictures that stand still, each in a canvas of its own, drawn one after another so that the first is there at once. `onTaken(i, mouth)`. Returns what stops it. */
export function takePictures(list, { phone, facts, act, whole = false, onTaken }) {
  if (phone) setSoft(6, 10)
  const mine = document.createElement('canvas'), R = renderer(mine), fin = makeFinish(R, { levels: 4 }), cam = new T.PerspectiveCamera(FOV, 1, 2, 900), scale = Math.min(devicePixelRatio || 1, 2)
  let i = 0, timer = 0
  const take = () => {
    const { id, canvas, w, h } = list[i], scene = open(R, id, phone, { facts, act }); canvas.width = Math.round(w * scale); canvas.height = Math.round(h * scale)
    R.setSize(canvas.width, canvas.height, false); fin.size(canvas.width, canvas.height); aimed(cam, scene.f, w, h, whole ? { x: 0, y: 0, w, h } : { x: 0, y: h * SAID, w, h: h * (1 - SAID) })
    clearFlashes(); scene.st.look(scene.f.aim[0], scene.f.aim[2]); scene.tick(1.6, cam); scene.st.render(fin, cam, 1.6)
    canvas.getContext('2d').drawImage(mine, 0, 0); const mouth = where(cam, scene, w, h, phone); scene.free(); i++
    if (i < list.length) timer = setTimeout(take, 30); else { timer = 0; drop(R) }
    onTaken?.(i - 1, mouth)
  }
  timer = setTimeout(take, 30)
  return () => { if (timer) { clearTimeout(timer); drop(R) } }
}
