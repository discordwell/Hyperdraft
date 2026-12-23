// title.js: the first page, on the stage of the board while nobody holds a run (scene.js `lend`): both great ships as a match begins, seen from behind her, where she is large and he is far.
// And the last page of a run, on the same stage and from the same place: both as the last match left them. So a run begins and ends in one picture.
// ../../../client/title.webp is this picture, taken with this eye (../../../test/site.check.mjs --title), and it lies over the whole page like `background: 50% 30% / cover`. It stands there before any script has come. So the eye here has the same part of
// the same picture at any size of the window, and nobody sees the one take the place of the other. Whoever changes what is seen here takes the picture anew.
const WIDE = 1728, HIGH = 934, AT = [0.5, 0.3], FOV = 30 // the picture's own size, which part of it a window of another shape keeps, and how wide the eye is
const FROM = [-530, 230, -530], TO = [200, -60, -50] // from her middle
const AFTER = { won: [1100, 400, Math.PI + 0.5], lost: [760, 60, 0.35] } // where he lies on the last page, from her, and which way

/** shows(): it is drawn for the first time. after: 'won' or 'lost', for the last page. leaves(): somebody else has the stage. */
export function title({ R, cam, space, ship, her, him }, { shows = () => {}, after = null, leaves = () => {} } = {}) {
  if (after) { const [x, z, turn] = AFTER[after], at = her.at0; ship.pose(her, { turn: 0, ...(after === 'lost' && !her.end ? { sunk: true } : {}) }); if (him) ship.pose(him, { x: at.x + x, z: at.z + z, turn }) }
  const sky = space.scene.children.find((o) => o.name === 'sky'), rim = sky?.children[2] /* two rocks that lie under the hand in a match (../her/sky.js): here the name and the buttons are there */, stays = new Set([her, him, ...(ship.stays?.() ?? [])]), away = space.scene.children.filter((o) => o.visible && !o.isLight && !stays.has(o) && o !== sky && o.type !== 'Object3D'), was = { fov: cam.fov, near: cam.near, far: cam.far }; let size = '', seen = false, made = false
  Promise.race([R.compileAsync(space.scene, cam), new Promise((go) => setTimeout(go, 3000))]).then(() => (made = true)) // its shaders are made beside the page, so that a press on it is answered meanwhile
  const put = (is) => { for (const o of away) o.visible = is; if (rim) rim.visible = is }; put(false)
  function stand() {
    const w = innerWidth, h = innerHeight, k = Math.max(w / WIDE, h / HIGH), [x, y, z] = [her.position.x, 0, her.position.z]
    cam.fov = FOV; cam.near = 20; cam.far = 9000; cam.aspect = WIDE / HIGH; cam.setViewOffset(WIDE * k, HIGH * k, (WIDE * k - w) * AT[0], (HIGH * k - h) * AT[1], w, h)
    cam.position.set(x + FROM[0], y + FROM[1], z + FROM[2]); cam.lookAt(x + TO[0], y + TO[1], z + TO[2]); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true)
    cam.disc = (d) => ({ x: ((d.x + 1) * WIDE * k - 2 * (WIDE * k - w) * AT[0]) / w - 1, y: 1 - ((1 - d.y) * HIGH * k - 2 * (HIGH * k - h) * AT[1]) / h, r: d.r * HIGH * k / h }) // the world of the act lies in the picture, and the page is a part of that
    const is = `${w} ${h} ${R.getPixelRatio()}`; if (is !== size) { size = is; space.aim(cam, x + TO[0], z + TO[2], 900, { far: 0.3, w, h, px: 1 }) }
  }
  const self = {
    gone: false, still: true, // a machine that draws slowly may leave a picture out: nothing here waits for one
    /** A picture for a card is taken meanwhile. */
    apart(f) { put(true); try { return f() } finally { put(false) } },
    frame(dt, clock) { if (!made) return; stand(); ship.frame(cam, clock); space.render(cam); if (!seen) { seen = true; shows() } },
    leave() { self.gone = true; put(true); delete cam.disc; Object.assign(cam, was); leaves() },
  }
  return self
}
