// flight.js: the eye goes from where it stands to where the next guest of the stage, or the board, has it, in one piece: from the first page into the run (table.js `goes`). She stays under it as she lay, so it is one ship.
// The stage and its guests set the eye as they always do. Only what is drawn is seen from the way there, so a mark that is put where a cell will be stands right when the eye has come.
import * as T from 'three'

const slowly = (q) => { q = Math.min(1, Math.max(0, q)); return q * q * q * (q * (6 * q - 15) + 10) }, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), mix = (a, b, k) => a + (b - a) * k
const UP = new T.Vector3(0, 1, 0)

/** Where a camera looks at on the board, and how it stands to that place: how far, how high, and at which side. */
function stands(cam) {
  const look = new T.Vector3().setFromMatrixColumn(cam.matrixWorld, 2).negate(), at = cam.position.clone().addScaledVector(look, cam.position.y / -look.y), off = cam.position.clone().sub(at), far = off.length()
  return { at, far, high: Math.asin(off.y / far), side: Math.atan2(off.x, off.z), lens: [...cam.projectionMatrix.elements], lies: cam.lies }
}

/** cam as it stands now, over her: { x, z, turn }. seen(cam, her, clock): the eye to draw with. It is there so many seconds after its first picture. */
export function flight(cam, her, seconds) {
  const from = stands(cam), c = Math.cos(her.turn), n = Math.sin(her.turn), x = from.at.x - her.x, z = from.at.z - her.z, own = { ahead: x * c + z * n, abeam: z * c - x * n, side: from.side + her.turn }, eye = new T.PerspectiveCamera(); let t0 = null
  return {
    over: (clock) => t0 !== null && clock - t0 >= seconds,
    seen(cam, her, clock) {
      eye.near = cam.near; eye.far = cam.far; eye.aspect = cam.aspect; t0 ??= clock; const k = slowly((clock - t0) / seconds), to = stands(cam), c = Math.cos(her.turn), n = Math.sin(her.turn), far = from.far * (to.far / from.far) ** k * (1 + 0.24 * Math.sin(Math.PI * k)), late = k ** 2.5 // it comes round her first, a little farther off, and only then looks to where it is going: so all of her stays in the picture, on a phone too
      const X = her.x + far * mix((own.ahead * c - own.abeam * n) / from.far, (to.at.x - her.x) / to.far, late), Z = her.z + far * mix((own.ahead * n + own.abeam * c) / from.far, (to.at.z - her.z) / to.far, late), high = mix(from.high, to.high, k), side = own.side - her.turn, a = side + wrap(to.side - side) * k
      eye.position.set(X + Math.sin(a) * Math.cos(high) * far, Math.sin(high) * far, Z + Math.cos(a) * Math.cos(high) * far); eye.up.copy(UP); eye.lookAt(X, 0, Z); eye.updateMatrixWorld(true)
      eye.projectionMatrix.fromArray(from.lens.map((v, i) => mix(v, to.lens[i], k))); eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert()
      eye.low = 2 * (1 - k); eye.disc = (d) => { const e = cam.disc?.(d) ?? d; return from.lies ? { x: mix(from.lies.x, e.x, k), y: mix(from.lies.y, e.y, k), r: mix(from.lies.r, e.r, k), k } : { ...e, k } }; return eye // the world of the act goes over the page to where that has it
    },
  }
}
