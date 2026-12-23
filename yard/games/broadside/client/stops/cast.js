// cast.js: the people, as toys about one unit tall: far larger than life beside the ships, as Gloria is in hers, so that
// it can be seen who they are. They look at +Z (the camera) at a = 0 and stand on y = 0.
import { Geo, many, rng } from '../board/look/kit.js'

const SKIN = { pale: '#ffd9c4', fair: '#ffc7a2', tan: '#dc9a6a', brown: '#9c5d40', deep: '#744434' }, INK = '#2b1a4a'
/** coat, skin, hair, tall (1 is Sal), wide; and what makes each of them known from across the road */
const WHO = {
  jo: { coat: '#8d6bd8', skin: SKIN.pale, hair: '#fbf8ff', tall: 0.78, wide: 1.05, bun: 1, glasses: '#dff4ff', purse: '#e2304a' },
  pell: { coat: '#7d9a5c', skin: SKIN.fair, hair: '#fbf8ff', tall: 1.14, wide: 0.78, bald: 1, bow: '#e2304a', shut: 1 },
  moose: { coat: '#2c3f86', skin: SKIN.brown, hair: '#3b2040', tall: 1.34, wide: 1.32, bare: 1, muffs: '#e02f49' },
  sal: { coat: '#f0702c', skin: SKIN.tan, hair: '#8a3a2a', tall: 1.06, wide: 1.28, bun: 1, bare: 1, rag: 1 },
  hitch: { coat: '#b0966a', skin: SKIN.fair, hair: '#7a4a34', tall: 1.12, wide: 1.0, hat: '#7a55a0', band: '#ffc31f', beard: '#7a4a34', long: 1 },
  dunn: { coat: '#2b62e0', skin: SKIN.deep, hair: '#241a3a', tall: 1.06, wide: 1.14, cap: '#2b62e0', star: 1 },
  wes: { coat: '#e8344c', skin: SKIN.tan, hair: '#4a2f5c', tall: 1.04, wide: 0.88, muffs: '#39c6ff', mop: 1, apron: '#fff4e2' },
  gloria: { coat: '#fffaf0', skin: SKIN.pale, hair: '#fff2dc', tall: 1.08, wide: 0.9, scarf: '#ff5f9a', glasses: '#2b1a4a', lips: '#d0244c' },
  bride: { coat: '#ffffff', skin: SKIN.tan, hair: '#5a3a2a', tall: 1.0, wide: 1.2, veil: 1, long: 1 },
  groom: { coat: '#2b2450', skin: SKIN.fair, hair: '#d98a4a', tall: 1.08, wide: 1.0, bow: '#ff5f9a' },
}
const COATS = ['#ff8fb4', '#ffd44a', '#39a7b8', '#ff6a5c', '#9db4ff', '#7ccf6a', '#f6f2ff'], HAIRS = ['#5a3a2a', '#2f2340', '#c9803c', '#f0d9a0', '#8a8a9c'], SKINS = Object.values(SKIN)

/** Where the hands are, from the shoulders, in units of the body: [out, up, forward], left and right as we see them. */
const POSE = {
  stand: [[0.12, -0.36, 0.05], [0.12, -0.36, 0.05]], hips: [[0.2, -0.2, 0.02], [0.2, -0.2, 0.02]], up: [[0.16, 0.42, 0.05], [0.16, 0.42, 0.05]],
  wave: [[0.12, -0.36, 0.05], [0.3, 0.38, 0.05]], point: [[0.12, -0.36, 0.05], [0.44, 0.06, 0.1]], hold: [[-0.02, -0.12, 0.3], [-0.02, -0.12, 0.3]],
  give: [[0.12, -0.36, 0.05], [0.06, -0.04, 0.42]], salute: [[0.12, -0.36, 0.05], [0.02, 0.2, 0.16]], wheel: [[0.02, -0.1, 0.32], [0.02, -0.1, 0.32]], read: [[-0.06, -0.02, 0.26], [-0.06, -0.02, 0.26]],
}

/** Puts one person into a Geo at the place it stands in: scenes with many people make one mesh of them. */
export function person(g, who, { pose = 'stand', sit = false, seed = 1 } = {}) {
  const r = rng(seed * 97 + 5), pick = (l) => l[Math.floor(r() * l.length)]
  const p = typeof who === 'string' && who !== 'any' ? WHO[who] : { coat: pick(COATS), skin: pick(SKINS), hair: pick(HAIRS), tall: 0.95 + r() * 0.2, wide: 0.9 + r() * 0.3, ...(typeof who === 'object' ? who : {}) }
  const H = p.tall, w = 0.2 * p.wide, soft = { r: 0.8, d: 0 }, hip = sit ? 0.0 : 0.3 * H, sh = hip + 0.36 * H, head = sh + 0.2
  g.with(p.legs ?? (p.long ? p.coat : '#4a3b78'), soft, () => {
    if (sit) for (const s of [-1, 1]) { g.bar([s * w * 0.5, 0.06, 0], [s * w * 0.55, 0.06, 0.3 * H], 0.07, 6); g.bar([s * w * 0.55, 0.06, 0.3 * H], [s * w * 0.55, -0.2 * H, 0.32 * H], 0.06, 6) }
    else if (p.long) g.lathe([[w * 1.25, 0.02], [w * 1.0, hip + 0.02]], 12)
    else for (const s of [-1, 1]) { g.bar([s * w * 0.5, 0, 0], [s * w * 0.5, hip + 0.04, 0], 0.068, 6); g.with('#2b1a4a', soft, () => g.box(s * w * 0.5, 0, 0.035, 0.13, 0.06, 0.2, { bev: 0.02 })) }
  })
  g.with(p.coat, soft, () => { g.scale(1, 1, 0.78, () => g.lathe([[w * 1.02, hip], [w * 1.12, hip + 0.08], [w * 1.04, sh - 0.1], [w * 0.72, sh], [0.05, sh + 0.05]], 14)) })
  if (p.apron) g.with(p.apron, soft, () => g.box(w * 0.45, sh - 0.17, w * 0.74, 0.13, 0.07, 0.02, { bev: 0 }))
  if (p.star) g.with('#ffd23f', { r: 0.3, m: 0.6, d: 0 }, () => g.box(w * 0.45, sh - 0.18, w * 0.76, 0.09, 0.09, 0.03, { bev: 0.01 }))
  if (p.rag) g.with('#fffaf0', soft, () => g.box(-w * 0.72, sh - 0.2, 0, 0.12, 0.26, 0.36, { bev: 0.02 }))
  if (p.bow) g.with(p.bow, soft, () => g.box(0, sh - 0.02, w * 0.62, 0.2, 0.08, 0.06, { bev: 0.02 }))
  if (p.purse) { g.with(p.purse, soft, () => g.box(w * 1.25, sh - 0.42, 0.06, 0.12, 0.2, 0.26, { bev: 0.03 })) }
  // arms
  const hands = POSE[pose] ?? pose
  hands.forEach((h, i) => {
    const s = i ? 1 : -1, a = [s * w * 0.92, sh - 0.06, 0], b = [a[0] + s * h[0] * H, a[1] + h[1] * H, h[2] * H], m = [(a[0] + b[0]) / 2 + s * 0.05, (a[1] + b[1]) / 2 - 0.03, (a[2] + b[2]) / 2 - 0.02]
    g.with(p.bare ? p.skin : p.coat, soft, () => { g.bar(a, m, 0.062, 6); g.bar(m, b, 0.054, 6) }); g.with(p.skin, soft, () => ball(g, ...b, 0.066, 6))
  })
  // head
  const R = 0.185; g.at(0, head, 0, () => {
    g.with(p.skin, soft, () => ball(g, 0, 0, 0, R, 12))
    if (p.glasses) { g.with(p.glasses, { r: 0.15, d: 0 }, () => { for (const s of [-1, 1]) g.box(s * 0.082, -0.045, R - 0.015, 0.135, 0.1, 0.04, { bev: 0.015 }) }); if (p.glasses !== INK) g.with(INK, soft, () => { for (const s of [-1, 1]) g.box(s * 0.08, -0.02, R + 0.022, 0.035, 0.045, 0.01, { bev: 0 }) }) }
    else g.with(INK, soft, () => { for (const s of [-1, 1]) g.box(s * 0.07, p.shut ? 0 : -0.02, R - 0.018, p.shut ? 0.075 : 0.036, p.shut ? 0.018 : 0.055, 0.02, { bev: 0 }) })
    if (p.lips) g.with(p.lips, soft, () => g.box(0, -0.1, R - 0.035, 0.08, 0.03, 0.03, { bev: 0 }))
    if (p.beard) g.with(p.beard, soft, () => { g.scale(1, 1, 0.9, () => g.at(0, -0.1, 0.05, () => ball(g, 0, 0, 0, R * 0.92, 10))) })
    if (p.bald) g.with(p.hair, soft, () => { for (const s of [-1, 1]) ball(g, s * R * 0.86, 0.02, -0.03, 0.075, 6) })
    else if (!p.scarf && !p.hat && !p.cap) g.with(p.hair, soft, () => { g.at(0, 0.035, -0.035, () => { g.scale(1.1, 1.02, 1.05, () => g.lathe([[R * 1.0, -0.03], [R * 0.97, 0.06], [R * 0.72, 0.14], [0, 0.19]], 12)); g.scale(1.08, 1, 1, () => g.lathe([[R * 0.8, -0.13], [R * 1.0, 0]], 12, { from: 2.9, to: 6.52 })) }); if (p.mop) g.box(0.03, 0.06, R * 0.72, 0.3, 0.09, 0.12, { bev: 0.03 }) })
    if (p.bun) g.with(p.hair, soft, () => ball(g, 0, 0.23, -0.06, 0.095, 8))
    if (p.scarf) g.with(p.scarf, { r: 0.35, d: 0 }, () => { g.at(0, 0.01, -0.035, () => { g.scale(1.14, 1.12, 1.1, () => g.lathe([[R * 1.0, -0.03], [R * 0.97, 0.06], [R * 0.72, 0.14], [0, 0.19]], 12)); g.scale(1.12, 1, 1.08, () => g.lathe([[R * 0.7, -0.2], [R * 1.02, 0]], 12, { from: 2.7, to: 6.72 })) }); g.bar([0.05, -0.15, -0.16], [0.24, -0.1, -0.42], 0.06, 5); g.bar([0.24, -0.1, -0.42], [0.3, -0.02, -0.66], 0.045, 5) })
    if (p.hat) { g.with(p.hat, soft, () => { g.lathe([[0, 0.07], [0.36, 0.09], [0.36, 0.12], [0.17, 0.14]], 14); g.lathe([[0.19, 0.12], [0.165, 0.3], [0.1, 0.33], [0, 0.31]], 12) }); g.with(p.band, soft, () => g.lathe([[0.2, 0.13], [0.193, 0.18]], 12)) }
    if (p.cap) { g.with(p.cap, soft, () => g.lathe([[0.18, 0.07], [0.22, 0.17], [0.2, 0.2], [0, 0.23]], 12)); g.with(INK, { r: 0.2, d: 0 }, () => { g.box(0, 0.065, 0.17, 0.3, 0.03, 0.16, { bev: 0.01 }) }); g.with('#ffd23f', { r: 0.3, m: 0.6, d: 0 }, () => g.box(0, 0.13, 0.2, 0.06, 0.06, 0.03, { bev: 0 })) }
    if (p.veil) g.with('#ffffff', soft, () => { g.at(0, 0.08, -0.12, [0.25, 0, 0], () => g.lathe([[0.3, -0.75], [0.22, -0.2], [0.17, 0.08]], 12, { from: 3.3, to: 6.1 })) })
  })
  if (p.muffs) g.with(p.muffs, { r: 0.35, d: 0 }, () => { for (const s of [-1, 1]) ball(g, s * 0.17, sh + 0.03, 0.08, 0.075, 7); g.with(INK, soft, () => g.bar([-0.17, sh + 0.02, -0.1], [0.17, sh + 0.02, -0.1], 0.025, 4)) })
  return { mouth: head, shoulder: sh }
}
export function ball(g, x, y, z, r, seg = 8) { const n = Math.max(3, Math.round(seg / 2)); g.at(x, y, z, () => g.lathe(Array.from({ length: n + 1 }, (_, i) => { const a = -Math.PI / 2 + i / n * Math.PI; return [Math.abs(Math.cos(a)) < 1e-6 ? 0 : Math.cos(a) * r, Math.sin(a) * r] }), seg)) }

/** One person who can move: a mesh of its own. `mouth()` is where its words come from; `nod(t)` keeps it alive. */
export function someone(who, x, y, z, { a = 0, s = 1.7, held, ...o } = {}) {
  const g = new Geo(), at = person(g, who, o); held?.(g, at)
  const m = many(g.bake({ ao: false }), 1); m.position.set(x, y, z); m.rotation.y = a; m.scale.setScalar(s); m.name = String(who)
  m.mouth = [x, y + (at.mouth + 0.3) * s, z]
  m.nod = (t, k = 1) => { m.rotation.z = Math.sin(t * 2.1 + x) * 0.03 * k; m.position.y = y + Math.abs(Math.sin(t * 2.6 + z)) * 0.05 * k }
  return m
}
