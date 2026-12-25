// title.js: the first page, on the stage of the board while nobody holds a run (scene.js `lend`): both great ships, seen from behind her, before the last gap in the ice. He is The Other One, and he pushes a plate into it; she is on her way there (titleGap.js; the lead, 2026-12-24).
// ../../../client/title.webp is this picture, taken with this eye (../../../test/site.check.mjs --title), and it lies over the whole page like `background: 50% 30% / cover`. It stands there before any script has come. So the eye here has the same part of
// the same picture at any size of the window, and nobody sees the one take the place of the other. Whoever changes what is seen here takes the picture anew.
import { compiled } from '../pieces/space.js'
import { titleGap } from './titleGap.js'

const WIDE = 1728, HIGH = 934, AT = [0.5, 0.3], FOV = 36 // the picture's own size, which part of it a window of another shape keeps, and how wide the eye is
const FROM = [-448, 285, -394], TO = [140, -43, -100] // from her middle
const WORLD = [1190, 160, 330] // where the world of the act lies in the picture, and how large it is: its edge is seen in the gap

/** shows(): it is drawn for the first time. leaves(): somebody else has the stage. */
export function title({ R, cam, space, ship, calm, her, him }, { shows = () => {}, leaves = () => {} } = {}) {
  const lay = him && { x: him.at0.x, z: him.at0.z, turn: him.at0.turn, burn: him.at0.burn }, ice = him && titleGap({ her, him, ship, calm }); if (ice) { ice.frame(0); space.scene.add(ice.g) }
  const sky = space.scene.children.find((o) => o.name === 'sky'), rim = sky?.children[2] /* two rocks that lie under the hand in a match (../her/sky.js): here the name and the buttons are there */, stays = new Set([her, him, ice?.g, sky, ...(ship.stays?.() ?? [])]), away = new Set(), was = { fov: cam.fov, near: cam.near, far: cam.far }; let size = '', seen = false, made = false
  Promise.race([compiled(R, space.scene, cam), new Promise((go) => setTimeout(go, 3000))]).then(() => (made = true)) // its shaders are made beside the page, so that a press on it is answered meanwhile
  /** Whatever else stands in the space is not seen here, and what is put there later neither: the dark mass of his fight came a picture after this and stood in the middle of him (2026-12-24). */
  const put = (is) => { if (is) { for (const o of away) o.visible = true; away.clear() } else for (const o of space.scene.children) if (o.visible && !o.isLight && !stays.has(o) && o.type !== 'Object3D') { o.visible = false; away.add(o) } if (rim) rim.visible = is }; put(false)
  function stand() {
    const w = innerWidth, h = innerHeight, k = Math.max(w / WIDE, h / HIGH), [x, y, z] = [her.position.x, 0, her.position.z]
    cam.fov = FOV; cam.near = 20; cam.far = 9000; cam.aspect = WIDE / HIGH; cam.setViewOffset(WIDE * k, HIGH * k, (WIDE * k - w) * AT[0], (HIGH * k - h) * AT[1], w, h)
    cam.position.set(x + FROM[0], y + FROM[1], z + FROM[2]); cam.lookAt(x + TO[0], y + TO[1], z + TO[2]); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true)
    cam.disc = () => ({ x: 2 * (WORLD[0] * k - (WIDE * k - w) * AT[0]) / w - 1, y: 1 - 2 * (WORLD[1] * k - (HIGH * k - h) * AT[1]) / h, r: 2 * WORLD[2] * k / h, dark: 0.5 }) // the world of the act lies in the picture, and the page is a part of that
    const is = `${w} ${h} ${R.getPixelRatio()}`; if (is !== size) { size = is; space.aim(cam, x + TO[0], z + TO[2], 900, { far: 0.3, w, h, px: 1 }) }
  }
  const self = {
    gone: false, get still() { return true }, // a machine that draws slowly may leave a picture out: nothing here waits for one
    /** A picture for a card is taken meanwhile. */
    apart(f) { put(true); try { return f() } finally { put(false) } },
    frame(dt, clock) { if (!made) return; put(false); stand(); if (seen) ice?.frame(Math.min(dt, 0.1) /* a slow machine sees him begin later, and never already on his way */); ship.frame(cam, clock); space.render(cam); if (!seen) { seen = true; shows() } },
    leave() { self.gone = true; ice?.leave(); put(true); delete cam.disc; Object.assign(cam, was); if (him) ship.pose(him, lay); leaves() },
  }
  return self
}
