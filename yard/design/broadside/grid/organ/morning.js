// morning.js: what of her is only seen from close by, in the first lamp and the first look (../pieces/dawn.js, firstlook.js): her people, and the lip of one of her great pipes, a hundred meters across, where some of them stand.
import * as T from 'three'
import { DECK, DOMES, Geo, DISTRICTS, inside, STREET } from './body.js'
import { bodyMat, clamp, M, rng, wide } from './look.js'
import { crowd } from '../pieces/crowd.js'

/** Where her people come out and where they stand then: along her rail, on the two terraces, on the avenue, round the harbour and the halls and on the steps at her stern. [door, place], each [x, y, z] */
export function folk() {
  const l = [], r = rng(5), k0 = (x) => Math.min(1, wide(x) / 42), sunk = (y, k) => DECK - (DECK - y) * k, side = () => (r() < 0.55 ? -1 : 1)
  const strip = (n, door, place, y) => { for (let i = 0; i < n; i++) { const s = side(), x = -164 + r() * 316, a = inside(x, door, s), b = inside(clamp(x + (r() - 0.5) * 5, -164, 152), place(), s), k = k0(x); if (k < 0.35) continue; const h = (y < DECK ? sunk(y, k) : y) + 0.05; l.push([[a.x, h, a.z], [b.x, h, b.z]]) } }
  strip(2600, 3.2, () => 0.1 + r() * r() * 2.4, DECK + 0.4); strip(1300, 13, () => 10.7 + r() * 1.2, 14.4); strip(900, 23, () => 20.7 + r() * 1.0, 11.6)
  for (let i = 0; i < 2600; i++) { const s = side(), x = -100 + r() * 240, z = r() * 2.1, y = sunk(STREET, k0(x)) + 0.05; if (DOMES.some((d) => Math.hypot(x - d.x, z) < d.r)) continue; l.push([[x + (r() - 0.5) * 3, y, s * 4.4], [x, y, s * z]]) } // the avenue is full of them
  for (const { x, r: R, water } of DOMES) for (let i = 0; i < R * 60; i++) { const a = 0.7 + r() * 4.9, q = R * (water ? 0.74 + Math.floor(r() * 3) * 0.09 : 0.45 + r() * 0.5), h = STREET + (water ? 1 + ((q / R - 0.74) / 0.09) * 2.1 : 1 + (q / R - 0.42) * 11); l.push([[x + Math.cos(a) * R * 1.1, h, Math.sin(a) * R * 1.1], [x + Math.cos(a) * q, h, Math.sin(a) * q]]) }
  for (let i = 0; i < 2400; i++) { const a = Math.PI * (0.64 + r() * 0.72), n = Math.floor(r() * 4), q = 24.8 + n * 4.6 + r() * 3.4; l.push([[-128 + Math.cos(a) * (28.4 + n * 4.6), STREET + 3.3 + n * 2.6, Math.sin(a) * (28.4 + n * 4.6)], [-128 + Math.cos(a) * q, STREET + 3.3 + n * 2.6, Math.sin(a) * q]]) }
  for (const { x, z } of DISTRICTS) for (let i = 0; i < 60; i++) { const a = r() * 6.28, q = 3.6 + r() * r() * 5; l.push([[x + Math.cos(a) * 8, sunk(STREET, k0(x)) + 0.05, z + Math.sin(a) * 8], [x + Math.cos(a) * q, sunk(STREET, k0(x)) + 0.05, z + Math.sin(a) * q]]) }
  return l
}

/** The lips of her tallest pipes to starboard of the stern: a walk goes round each for the ones who keep them in tune, with a rail, and doors at the back. The first is the one place where a person is as large as a finger's breadth. */
const OUT = 0.62, LIPS = [[-149.1, 71.8, 50.6, 3.26], [-143.1, 71.7, 50.6, 3.24], [-137.2, 70.5, 50.6, 3.21], [-131.3, 68.4, 50.6, 3.15], [-125.6, 65.5, 50.6, 3.09]] // how wide the walk is, twelve meters; x, height, z, and how wide the pipe is there
export function gallery() {
  const [x, y, z, r] = LIPS[0], out = OUT, all = new T.Group(), g = new Geo(), R = r + out, ring = 128
  LIPS.forEach(([x, y, z, r], k) => { const R = r + out, line = [[r + 0.02, -3.6, M.gilt, 0.7], [r + 0.02, -1.5, M.ivory, 0.8], [r + 0.10, -1.4, M.gilt, 0.8], [r + 0.12, -0.9, M.gilt, 0.6], [R + 0.02, -0.34, M.gilt, 0.9], [R + 0.02, -0.26, M.ivory, 1], [r + 0.03, -0.26, M.boxes, 0.9], [r + 0.02, 0.12, M.gilt, 1], [r - 0.10, 0.17, M.gilt, 1], [r - 0.40, 0.14, M.ivory, 0.9], [r - 1.04, 0.02, M.throat, 0.6], [r - 1.12, -0.4, M.throat, 0.3], [r - 1.30, -2, M.throat, 0.1], [0, -2, M.throat, 0]]
    for (let i = 0; i < ring; i++) { const a0 = i / ring * Math.PI * 2, a1 = (i + 1) / ring * Math.PI * 2, a = (a0 + a1) / 2, X = x + Math.cos(a) * R, Z = z + Math.sin(a) * R, in1 = LIPS.some(([u, , w, q], n) => n !== k && Math.hypot(X - u, Z - w) < q - 0.05); g.turn(x, z, y, in1 ? line.slice(7) : line, 1, a0, a1) } }) // where two stand too close their walks run into one
  for (const h of [0.030, 0.056]) g.turn(x, z, y - 0.26, [[R - 0.012, h - 0.002, M.gilt], [R - 0.004, h, M.gilt], [R - 0.012, h + 0.002, M.gilt]], ring) // the rail
  for (let i = 0; i < 260; i++) { const a = i / 260 * Math.PI * 2, c = Math.cos(a), n = Math.sin(a), at = (u, v, h) => [x + c * (R - 0.008 + u) - n * v, y - 0.26 + h, z + n * (R - 0.008 + u) + c * v]; g.quad(at(0, -0.003, 0), at(0, 0.003, 0), at(0, 0.003, 0.058), at(0, -0.003, 0.058), [-c, 0, -n], [[0, 0], [0.01, 0], [0.01, 0.06], [0, 0.06]], M.gilt) }
  const iron = new T.Mesh(g.bake(), bodyMat('')); iron.receiveShadow = true; iron.frustumCulled = false; all.add(iron)
  const men = crowd({ x, y: y - 0.26, z, R }); all.add(men); all.come = men.come // whoever stands on it
  return all
}
