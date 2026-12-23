// firstlook.js: what a voyage begins with. The eye stands close over her town at night, among its people and lamps; then it draws back and up in one movement, until what it sees is the board.
// It teaches one thing: that ship on the grid is this town. She stands where the fight has put her, under the fight's own light, and only the eye moves: it ends exactly where the board's eye stands (scene.js).
// The last picture of the way then fades over the live board, so that grid, foes, marks and cards come in through it, and whatever was only there for the near view goes out with it.
import * as T from 'three'
import { clamp, lerp, U } from '../organ/look.js'
import { folk, night, sky } from './dawn.js'

/** seconds: it holds, it draws back. Half a second more and the board has come through (.tb-last in table.css) */
export const LOOK = { holds: 1.1, back: 2.6 }
const LONG = LOOK.holds + LOOK.back
/** where the eye begins, in her own measure (as EYE in dawn.js), when a ship has no place of its own for it: ship.eyes.first */
const FIRST = { x: -157, y: 74.2, z: 45.5, yaw: 1.33, pitch: -0.33, fov: 60 }

/** an eye as a place it looks at, how far from it it is, and from which side: so it can go round her while it goes away from her */
const orbit = (at, dir, tan, y) => { const far = (at.y - y) / -dir.y; return { on: at.clone().addScaledVector(dir, far), far, a: Math.atan2(-dir.z, -dir.x), up: Math.asin(-dir.y), tan } }

/** the scene on the stage of the board. at(t): the picture t seconds after the beginning */
function stage({ cam, space, ship, her, R }) {
  const { scene, sun } = space, eye = { ...FIRST, ...ship.eyes?.first }, away = new Set(), hers = new Set([her, sun.target, ...(ship.stays?.() ?? []), ship.ground?.()]), c = Math.cos(her.at0.turn), n = Math.sin(her.at0.turn), was = { morn: U.uMorn.value.clone(), near: cam.near, far: cam.far, fov: cam.fov }
  const view = cam.view?.enabled ? [cam.view.offsetX, cam.view.offsetY] : [0, 0], dir = cam.getWorldDirection(new T.Vector3()), end = orbit(cam.position, dir, Math.tan(cam.fov * Math.PI / 360), 0)
  const yaw = eye.yaw + her.at0.turn, cp = Math.cos(eye.pitch), start = orbit(new T.Vector3(her.position.x + eye.x * c - eye.z * n, eye.y, her.position.z + eye.x * n + eye.z * c), new T.Vector3(Math.sin(yaw) * cp, Math.sin(eye.pitch), -Math.cos(yaw) * cp), Math.tan(eye.fov * Math.PI / 360) * Math.max(1, 1.5 / cam.aspect), 12)
  const round = Math.atan2(Math.sin(end.a - start.a), Math.cos(end.a - start.a)), size = (e) => e.far * e.tan
  const own = night(), above = sky(own), crowd = ship.folk ? folk(own, ship.folk()) : null; if (crowd) her.add(crowd); above.renderOrder = -200; scene.add(above); hers.add(above); /* behind everything here: the ice of the fights leaves no depth */ const ground = scene.background; scene.background = null
  const auto = sun.shadow.autoUpdate; sun.shadow.autoUpdate = false; sun.shadow.needsUpdate = true // nothing that throws a shadow moves
  function at(t) {
    const q = clamp((t - LOOK.holds) / LOOK.back), k = q * q * q * (q * (6 * q - 15) + 10), drift = 1 + 0.012 * Math.min(t, LOOK.holds + 0.6) // it is never quite still
    const log = (a, b) => a * (b / a) ** k, tan = log(start.tan, end.tan), s = log(size(start) * drift, size(end)), far = s / tan, w = (s - size(start) * drift) / (size(end) - size(start) * drift), a = start.a + round * k, up = lerp(start.up, end.up, k), on = start.on.clone().lerp(end.on, w)
    cam.fov = 2 * Math.atan(tan) * 180 / Math.PI; cam.near = log(1.2, was.near); cam.far = lerp(14000, was.far, k); cam.position.set(on.x + Math.cos(a) * Math.cos(up) * far, on.y + Math.sin(up) * far, on.z + Math.sin(a) * Math.cos(up) * far); cam.lookAt(on)
    const W = cam.view?.fullWidth ?? innerWidth, H = cam.view?.fullHeight ?? innerHeight; cam.setViewOffset(W, H, view[0] * k, view[1] * k, W, H); cam.updateMatrixWorld(true); own.uBack.value.multiplyMatrices(cam.matrixWorld, cam.projectionMatrixInverse); U.uMorn.value.set(1, 0, -1e6, 1) // whoever lives there is out already
    ship.near?.(her, 1 - k); for (const o of scene.children) if (o.visible && !o.isLight && !hers.has(o)) { o.visible = false; away.add(o) } // in every picture: the table may draw its board meanwhile, and its foes stand up again
  }
  return { at, eye, frame(clock) { ship.frame(cam, clock); R.render(scene, cam) },
    leave() { cam.fov = was.fov; for (const o of away) o.visible = true; for (const o of [above, crowd]) if (o) { o.removeFromParent(); o.geometry.dispose(); o.material.dispose() } scene.background = ground; sun.shadow.autoUpdate = auto; sun.shadow.needsUpdate = true; U.uMorn.value.copy(was.morn); ship.near?.(her, null) } }
}

/** Plays it over the board that already stands. Any key and any press ends it at once and goes on to the board as if it had never been there; another size of the window ends it too. */
export function firstLook(table) {
  if (globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
  const { root, scene } = table, canvas = root.querySelector('canvas'); let q, t = 0, t0 = null, held = false, over = false
  const end = (soft = false) => {
    if (over) return; over = true
    if (soft) { const last = document.createElement('canvas'); last.className = 'tb-last'; last.width = canvas.width; last.height = canvas.height; last.getContext('2d').drawImage(canvas, 0, 0); canvas.after(last); root.classList.add('arrives'); last.addEventListener('animationend', () => { last.remove(); root.classList.remove('arrives') }) }
    scene.home(); table.draw()
  }
  const now = () => end(), still = (e) => e.stopImmediatePropagation(), on = [['keydown', (e) => (e.repeat ? still(e) : now()) /* the key that began it may still be down */], ['pointerdown', now], ['resize', now], ['pointermove', still], ['pointerover', still]]
  for (const [k, f] of on) addEventListener(k, f, true)
  root.classList.add('looking')
  scene.lend((s) => { q = stage(s); return {
    frame(dt, clock) { const p = performance.now(); if (!held) t = t0 === null ? 0 : (p - t0) / 1000; q.at(Math.min(t, LONG)); q.frame(clock); t0 ??= performance.now() /* it begins when its first picture stands, however long that took to make */; if (t >= LONG && !held) end(true) },
    leave() { over = true; q.leave(); for (const [k, f] of on) removeEventListener(k, f, true); root.classList.remove('looking'); delete table.looking } } })
  table.looking = { at(s) { held = true; t = s }, end: now, get eye() { return q.eye }, get seconds() { return t } }
}
