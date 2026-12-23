// flight.js: the eye goes from where it stands to where the next guest of the stage, or the board, has it, in one piece: from the first page into the run (table.js `goes`). She stays under it as she lay, so it is one ship.
// The stage and its guests set the eye as they always do. Only what is drawn is seen from the way there, so a mark that is put where a cell will be stands right when the eye has come.
import * as T from 'three'

export const slowly = (q) => { q = Math.min(1, Math.max(0, q)); return q * q * q * (q * (6 * q - 15) + 10) }, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), mix = (a, b, k) => a + (b - a) * k
const TOP = new T.Vector3(0, 1, 0)

/** Where a camera looks at on the board, and how it stands to that place: how far, how high, and at which side. */
export function stands(cam) {
  const look = new T.Vector3().setFromMatrixColumn(cam.matrixWorld, 2).negate(), at = cam.position.clone().addScaledVector(look, cam.position.y / -look.y), off = cam.position.clone().sub(at), far = off.length()
  return { at, far, high: Math.asin(off.y / far), side: Math.atan2(off.x, off.z), lens: [...cam.projectionMatrix.elements], lies: cam.lies }
}
/** The same, as it lies from somebody who stands there, { x, z, turn }: so it goes and turns with him. */
export const beside = (q, { x, z, turn }) => { const c = Math.cos(turn), n = Math.sin(turn), a = q.at.x - x, b = q.at.z - z; return { ...q, ahead: a * c + b * n, abeam: b * c - a * n, side: q.side + turn } }
const eye = new T.PerspectiveCamera()
/** The eye between two places, k 0 to 1. own: the first, beside whom it goes round; to: the other, as the world has it. It comes round him first, a little farther off, and only then looks to where it is going: so all of him stays in the picture, on a phone too */
export function between(own, to, { x, z, turn }, k, off = 0.24) {
  const c = Math.cos(turn), n = Math.sin(turn), far = own.far * (to.far / own.far) ** k * (1 + off * Math.sin(Math.PI * k)), late = k ** 2.5
  const X = x + far * mix((own.ahead * c - own.abeam * n) / own.far, (to.at.x - x) / to.far, late), Z = z + far * mix((own.ahead * n + own.abeam * c) / own.far, (to.at.z - z) / to.far, late), high = mix(own.high, to.high, k), side = own.side - turn, a = side + wrap(to.side - side) * k
  eye.position.set(X + Math.sin(a) * Math.cos(high) * far, Math.sin(high) * far, Z + Math.cos(a) * Math.cos(high) * far); eye.up.copy(TOP); eye.lookAt(X, 0, Z); eye.updateMatrixWorld(true)
  eye.projectionMatrix.fromArray(own.lens.map((v, i) => mix(v, to.lens[i], k))); eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert(); const m = eye.projectionMatrix.elements; eye.near = m[14] / (m[10] - 1); eye.far = m[14] / (m[10] + 1); return eye
}

/** cam as it stands now, over her: { x, z, turn }. seen(cam, her, clock): the eye to draw with. It is there so many seconds after its first picture. */
export function flight(cam, her, seconds) {
  const from = stands(cam), own = beside(from, her); let t0 = null
  return {
    over: (clock) => t0 !== null && clock - t0 >= seconds,
    seen(cam, her, clock) {
      t0 ??= clock; const k = slowly((clock - t0) / seconds), eye = between(own, stands(cam), her, k); eye.aspect = cam.aspect
      eye.low = 2 * (1 - k); eye.disc = (d) => { const e = cam.disc?.(d) ?? d; return from.lies ? { x: mix(from.lies.x, e.x, k), y: mix(from.lies.y, e.y, k), r: mix(from.lies.r, e.r, k), k } : { ...e, k } }; return eye // the world of the act goes over the page to where that has it
    },
  }
}
/** How the eye stands at a stop: how high over her and how far out lies what it looks at, how far away it is and how steeply it looks down. What is up on the page there, and what is further off. */
export const HIGH = 60, OUT = -105, FAR = 950, UP = 36 * Math.PI / 180, SKY = new T.Vector3(0, Math.cos(UP), -Math.sin(UP)), BACK = new T.Vector3(0, -Math.sin(UP), -Math.cos(UP))
/** That eye: she lies near, at the lower edge of the page, and beyond her is what the stop has (alongside.js, there.js). All of it is told from her. */
export function close() {
  const cam = new T.PerspectiveCamera(30, 1, 100, 6000), p = new T.Vector3(); let W = 1, H = 1, spec = null, from = 0, at = 0, y = 0
  const sees = (to) => { y = to; cam.setViewOffset(W, H, 0, H / 2 - y, W, H); cam.updateMatrixWorld(true); spec = beside(stands(cam), { x: 0, z: 0, turn: 0 }) }
  return {
    get spec() { return spec }, get moves() { return y !== at },
    /** W, H: the page. u: how many of its pixels one of the board is there. high: where on it lies what the eye looks at. runs: it goes there from where it is (k of `frame`), and is not there at once. */
    fit(w, h, u, high, runs) { W = w; H = h; cam.aspect = W / H; cam.fov = 2 * Math.atan(H / u / 2 / FAR) * 180 / Math.PI; cam.position.set(0, HIGH + Math.sin(UP) * FAR, OUT + Math.cos(UP) * FAR); cam.lookAt(0, HIGH, OUT); at = high; from = runs ? y : at; sees(from) },
    frame(k) { if (y !== at) sees(k < 1 ? mix(from, at, slowly(k)) : at) },
    /** Where on the page a point lies when the eye stands. */
    at(x, up, z) { p.set(x, up, z).project(cam); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H + at - y] },
  }
}
