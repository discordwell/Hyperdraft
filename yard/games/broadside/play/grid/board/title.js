// title.js: the first page, on the stage of the board while nobody holds a run (scene.js `lend`): both great ships, seen from behind her. He is The Carrier, with his flights on his deck, and he has come near: large enough to be feared, and she is still the larger (the lead, 2026-12-23).
// And the last page of a run, on the same stage and from the same place: both as the last match left them. So a run begins and ends in one picture.
// ../../../client/title.webp is this picture, taken with this eye (../../../test/site.check.mjs --title), and it lies over the whole page like `background: 50% 30% / cover`. It stands there before any script has come. So the eye here has the same part of
// the same picture at any size of the window, and nobody sees the one take the place of the other. Whoever changes what is seen here takes the picture anew.
const WIDE = 1728, HIGH = 934, AT = [0.5, 0.3], FOV = 36 // the picture's own size, which part of it a window of another shape keeps, and how wide the eye is
const FROM = [-380, 260, -360], TO = [140, -70, -100] // from her middle
const HIM = { first: [415, -235, 2.66], won: [470, -330, 2.9], lost: [560, -300, -0.35] } // where he lies, from her, and which way: on the first page where no match lets him, so near that they would touch in a turn; then on the last

/** Every so many seconds one of his flights leaves him: it comes up through the lit way down his middle, runs along it, goes off over his bow, climbs over her and is away. (The list of 23 December, 10.) In his own measure: ahead of him, up, to his side; and at which second it is there. */
const EVERY = 10, FIRST = 4, OUT = [[0, -92, 6, 0], [0.8, -92, 21, 0], [1.3, -84, 21, 0], [2.4, 40, 21, 0], [3.0, 190, 28, 0], [4.1, 420, 118, -46], [5.4, 760, 260, -250], [7, 1300, 430, -700]]
const along = (t) => { const i = Math.max(1, OUT.findIndex((q) => q[0] >= t)), [a, b] = [OUT[i - 1], OUT[i]], c = OUT[i - 2] ?? a, d = OUT[i + 1] ?? b, w = b[0] - a[0], u = (t - a[0]) / w, h = (k) => { const m = i > 1 ? (b[k] - c[k]) / (b[0] - c[0]) * w : 0, n = d === b ? b[k] - a[k] : (d[k] - a[k]) / (d[0] - a[0]) * w; return (2 * u ** 3 - 3 * u * u + 1) * a[k] + (u ** 3 - 2 * u * u + u) * m + (3 * u * u - 2 * u ** 3) * b[k] + (u ** 3 - u * u) * n }; return [h(1), h(2), h(3)] }

/** shows(): it is drawn for the first time. after: 'won' or 'lost', for the last page. leaves(): somebody else has the stage. */
export function title({ R, cam, space, ship, boats, calm, her, him }, { shows = () => {}, after = null, leaves = () => {} } = {}) {
  const at = her.at0, [x, z, turn] = HIM[after ?? 'first'], lay = him && { x: him.at0.x, z: him.at0.z, turn: him.at0.turn }
  if (after) ship.pose(her, { turn: 0, ...(after === 'lost' && !her.end ? { sunk: true } : {}) })
  if (him) ship.pose(him, { x: at.x + x, z: at.z + z, turn: at.turn + turn })
  const sky = space.scene.children.find((o) => o.name === 'sky'), rim = sky?.children[2] /* two rocks that lie under the hand in a match (../her/sky.js): here the name and the buttons are there */, stays = new Set([her, him, ...(ship.stays?.() ?? [])]), away = space.scene.children.filter((o) => o.visible && !o.isLight && !stays.has(o) && o !== sky && o.type !== 'Object3D'), was = { fov: cam.fov, near: cam.near, far: cam.far }; let size = '', seen = false, made = false
  const flight = !after && him && !calm ? boats.make('fighters', { side: 'them', seed: 3 }) : null, lamps = boats.stays(); let goes = FIRST; if (flight) { flight.visible = false; space.scene.add(flight) }
  /** The flight that is out, at this second of its way; before that and after it nothing of it is seen. */
  function sends(dt, clock) {
    goes -= dt; const t = -goes, out = t >= 0 && t < OUT.at(-1)[0]; if (t >= OUT.at(-1)[0]) goes = EVERY - OUT.at(-1)[0]; if (!out) { flight.visible = false; for (const o of lamps) o.visible = false; return }
    const c = Math.cos(him.at0.turn), n = Math.sin(him.at0.turn), [a, h, b] = along(Math.max(0, t - 0.05)), [u, y, v] = along(t), far = Math.hypot(u - a, v - b), way = far > 0.01 ? Math.atan2(v - b, u - a) : 0
    boats.pose(flight, { x: him.at0.x + u * c - v * n, z: him.at0.z + u * n + v * c, y, turn: him.at0.turn + way }); flight.rotation.z = far > 0.5 ? Math.atan2(y - h, far) : 0; flight.rotation.x = 1.3 * way
    boats.frame(cam, clock); put(false); for (const o of lamps) o.visible = true // it has woken the rubble of the fight
  }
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
    gone: false, get still() { return !flight?.visible }, // a machine that draws slowly may leave a picture out: nothing here waits for one
    /** A picture for a card is taken meanwhile. */
    apart(f) { put(true); try { return f() } finally { put(false) } },
    frame(dt, clock) { if (!made) return; stand(); if (flight && seen) sends(dt, clock); ship.frame(cam, clock); space.render(cam); if (!seen) { seen = true; shows() } },
    leave() { self.gone = true; if (flight) boats.drop(flight); put(true); for (const o of lamps) o.visible = true; delete cam.disc; Object.assign(cam, was); if (him && !after) ship.pose(him, lay); leaves() },
  }
  return self
}
