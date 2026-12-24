// main.js: the page
import * as T from 'three'
import { makeFinish } from '../../../../games/broadside/client/board/look/stage.js'
import { setSoft } from '../../../../games/broadside/client/board/look/kit.js'
import { U, L, SUN, dark } from './shade.js'
import { makeHer, LEN, deckY } from './ship.js'
import { makeTown } from './town.js'
import { focal } from './parts.js'

const Q = new URLSearchParams(location.search), phone = innerHeight < 500, still = Q.has('still'), canvas = document.querySelector('canvas'); if (phone) setSoft(6, 10); else setSoft(8, 14)
const R = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }); R.setPixelRatio(1); R.shadowMap.enabled = true; R.shadowMap.type = T.BasicShadowMap
const fin = makeFinish(R, { levels: phone ? 5 : 6 }), scene = new T.Scene(), cam = new T.PerspectiveCamera(34, 1, 60, 16000), REACH = 2300, MAP = phone ? 2048 : 4096
const sun = new T.DirectionalLight('#ffffff', 1); sun.castShadow = true; sun.shadow.mapSize.set(MAP, MAP); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0; { const c = sun.shadow.camera; c.left = -REACH; c.right = REACH; c.top = REACH * 0.52; c.bottom = -REACH * 0.52; c.near = 100; c.far = 7000; const soft = 0.011; U.uSoft.value.set(soft * 6900 / (2 * REACH), 0.8 / MAP, soft * 1500 / (2 * REACH), 0) } scene.add(sun, sun.target)
const her = makeHer(), town = makeTown(); scene.add(town, her)

// the eye you play from: over her starboard quarter, her stern behind you
const VIEW = { a: 0.90, pitch: 0.60, d: 2050, x: 520, z: 130 }; for (const k in VIEW) if (Q.has(k)) VIEW[k] = +Q.get(k)
const pose = { x: 0, z: 0, h: 0 }, eye = { x: 0, z: 0, h: 0 }
function look() {
  const c = Math.cos(eye.h), s = Math.sin(eye.h), fx = eye.x + VIEW.x * c - VIEW.z * s, fz = eye.z + VIEW.x * s + VIEW.z * c, a = eye.h - VIEW.a, cp = Math.cos(VIEW.pitch); cam.position.set(fx - Math.cos(a) * cp * VIEW.d, Math.sin(VIEW.pitch) * VIEW.d + 60, fz - Math.sin(a) * cp * VIEW.d); cam.lookAt(fx, 60, fz); cam.updateMatrixWorld()
  const gx = fx + Math.cos(a) * 500, gz = fz + Math.sin(a) * 500, step = 2 * REACH / MAP * 8; U.uFocus.value.set(gx, gz); const tx = Math.round(gx / step) * step, tz = Math.round(gz / step) * step; sun.target.position.set(tx, 0, tz); sun.position.copy(SUN).multiplyScalar(3500).add(sun.target.position); town.ground.position.set(tx, 0, tz)
}
function size() { const k = Math.min(devicePixelRatio || 1, phone ? 2 : 1.75), w = Math.round(innerWidth * k), h = Math.round(innerHeight * k); R.setSize(w, h, false); fin.size(w, h); cam.aspect = innerWidth / innerHeight; cam.fov = 34; cam.updateProjectionMatrix(); focal(h / 2 / Math.tan(cam.fov * Math.PI / 360)) }
let t = 20
function draw() { U.uTime.value = t; dark(); her.position.set(pose.x, 0, pose.z); her.rotation.y = -pose.h; look(); fin.render(scene, cam, { expo: 1 }) }
addEventListener('resize', () => { size(); draw() }); size(); draw(); window.awe = { draw, VIEW, her, town, U, cam, fin, R, pose, step(d) { t += d; draw() }, get info() { return { ...fin.info, body: her.tris, ...town.count } } }
if (!still) { let last = 0; const f = (n) => { requestAnimationFrame(f); t += Math.min(0.1, (n - last) / 1000); last = n; draw() }; requestAnimationFrame(f) }
