// title.js: the first page, on the stage of the board while nobody holds a run (scene.js `lend`): both great ships, seen from behind her. He is The Carrier, with his flights on his deck, and he has come near: large enough to be feared, and she is still the larger (the lead, 2026-12-23).
// ../../../client/title.webp is this picture, taken with this eye (../../../test/site.check.mjs --title), and it lies over the whole page like `background: 50% 30% / cover`. It stands there before any script has come. So the eye here has the same part of
// the same picture at any size of the window, and nobody sees the one take the place of the other. Whoever changes what is seen here takes the picture anew.
const WIDE = 1728, HIGH = 934, AT = [0.5, 0.3], FOV = 36 // the picture's own size, which part of it a window of another shape keeps, and how wide the eye is
const FROM = [-380, 260, -360], TO = [140, -70, -100], HIM = { x: 415, z: -235, turn: 2.66 } // from her middle; he lies where no match lets him, so near that they would touch in a turn

/** shows(): it is drawn for the first time. */
export function title({ R, cam, space, ship, her, him }, shows = () => {}) {
  const sky = space.scene.children.find((o) => o.name === 'sky'), rim = sky?.children[2] /* two rocks that lie under the hand in a match (../her/sky.js): here the name and the buttons are there */, stays = new Set([her, him, ...(ship.stays?.() ?? [])]), away = space.scene.children.filter((o) => o.visible && !o.isLight && !stays.has(o) && o !== sky && o.type !== 'Object3D'), was = { fov: cam.fov, near: cam.near, far: cam.far }; let size = '', seen = false, made = false
  Promise.race([R.compileAsync(space.scene, cam), new Promise((go) => setTimeout(go, 3000))]).then(() => (made = true)) // its shaders are made beside the page, so that a press on it is answered meanwhile
  const put = (is) => { for (const o of away) o.visible = is; if (rim) rim.visible = is }; put(false)
  const lay = { ...him.at0 }; Object.assign(him.at0, { x: her.at0.x + HIM.x, z: her.at0.z + HIM.z, turn: her.at0.turn + HIM.turn })
  function stand() {
    const w = innerWidth, h = innerHeight, k = Math.max(w / WIDE, h / HIGH), [x, y, z] = [her.position.x, 0, her.position.z]
    cam.fov = FOV; cam.near = 20; cam.far = 9000; cam.aspect = WIDE / HIGH; cam.setViewOffset(WIDE * k, HIGH * k, (WIDE * k - w) * AT[0], (HIGH * k - h) * AT[1], w, h)
    cam.position.set(x + FROM[0], y + FROM[1], z + FROM[2]); cam.lookAt(x + TO[0], y + TO[1], z + TO[2]); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true)
    const is = `${w} ${h} ${R.getPixelRatio()}`; if (is !== size) { size = is; space.aim(cam, x + TO[0], z + TO[2], 900, { far: 0.3, w, h, px: 1 }) }
  }
  return {
    still: true, // a machine that draws slowly may leave a picture out: nothing here waits for one
    /** A picture for a card is taken meanwhile. */
    apart(f) { put(true); try { return f() } finally { put(false) } },
    frame(dt, clock) { if (!made) return; stand(); ship.frame(cam, clock); space.render(cam); if (!seen) { seen = true; shows() } },
    leave() { put(true); Object.assign(cam, was); Object.assign(him.at0, lay) },
  }
}
