// The house of SCP as the baker reads it: rooms cut out of a block of plaster, boxes and lamps, from the plan the page is laid out by.
//   node scene.mjs <plan.json> <out dir>
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
const [, , planFile, out] = process.argv, plan = JSON.parse(readFileSync(planFile, 'utf8'))
mkdirSync(out, { recursive: true })

/** Lines of a scene; everything is moved by the bleed, so that a picture begins at 0, 0. */
function sheet(p, groups, key) {
  const [l, t, r, b] = p.bleed, [w, h] = p.size, lines = [`size ${w + l + r} ${h + t + b} ${p.cam[0] + l} ${p.cam[1] + t} ${p.cam[2]}`, `groups ${groups}`, `key ${key}`]
  return {
    lines, cut: ([x0, y0, x1, y1], z, m) => lines.push(`void ${x0 + l} ${y0 + t} ${x1 + l} ${y1 + t} ${z} ${m}`),
    box: (x0, y0, z0, x1, y1, z1, m) => lines.push(`box ${x0 + l} ${y0 + t} ${z0} ${x1 + l} ${y1 + t} ${z1} ${m}`),
    lamp: (axis, x0, y0, z0, x1, y1, z1, e, g) => lines.push(`light ${axis} ${x0 + l} ${y0 + t} ${z0} ${x1 + l} ${y1 + t} ${z1} ${e} ${g}`),
    only: ([x0, y0, x1, y1]) => lines.push(`only ${x0 + l} ${y0 + t} ${x1 + l} ${y1 + t}`),
  }
}

// Lamps: 0 the window outside, 1 the sky, 2 the rooms upstairs, 3 the office, 4 to 7 the cells, 8 the drain. Doors: none, all shut, all open.
function house(p, doors) {
  const s = sheet(p, 9, '-0.55 -0.62 0.56 0.16'), tall = p.halls.length === 0, [zCell, zRoom, zDrain] = p.deep, zs = Math.round(zCell * 0.8)
  for (const r of [p.boss, ...p.posts, p.deck, p.gone, ...p.vault].filter(Boolean)) {
    s.cut(r, zRoom, 1)
    const w = r[2] - r[0]
    s.lamp(1, r[0] + w * 0.2, r[1] + 2, -zRoom * 0.55, r[0] + w * 0.8, r[1] + 2, -zRoom * 0.35, 9, 2)
  }
  p.places.forEach((r) => s.cut(r, zCell, 2))
  p.shafts.forEach((r) => s.cut(r, zs, 3))
  p.halls.forEach((r) => s.cut(r, zs, 3))
  s.cut(p.drain, zDrain, 4)
  s.box(p.drain[0], p.water, -zDrain, p.drain[2], p.drain[3] + 40, -5, 5)
  p.places.forEach((r, i) => {
    const g = 3 + i, w = r[2] - r[0], pipe = tall ? p.shafts[i] : p.halls[i]
    s.lamp(1, r[0] + w * 0.2, r[1] + 2, -zCell * 0.6, r[2] - w * 0.2, r[1] + 2, -zCell * 0.3, 9, g)
    if (tall) s.lamp(1, pipe[0] + 6, r[3] - 70, -zs * 0.95, pipe[2] - 6, r[3] - 70, -14, 8, g)
    else s.lamp(1, r[0] - 10, pipe[1] + 3, -zs * 0.9, r[0] + 26, pipe[1] + 3, -8, 9, g)
  })
  if (doors) p.places.forEach((_, i) => p.slots.forEach((at) => {
    const open = doors === 'open'
    if (tall) {
      const q = p.shafts[i]
      s.box(q[0] - 4, at, -zs + 4, open ? q[0] + 17 : q[2] + 4, at + p.slab, -7, 12)
      if (open) s.box(q[2] - 17, at, -zs + 4, q[2] + 4, at + p.slab, -7, 12)
    } else {
      const q = p.halls[i]
      s.box(at, q[1] - 2, -zs + 3, at + p.slab, open ? q[1] + 8 : q[3] + 2, -4, 12)
      if (open) s.box(at, q[3] - 6, -zs + 3, at + p.slab, q[3] + 2, -4, 12)
    }
  }))
  for (const q of p.shafts) {
    const m = (q[0] + q[2]) / 2, w = tall ? 21 : 9, z = -zs + 7, t = tall ? 2.4 : 1.6, y0 = tall ? q[1] + 2 : q[1] + 8, y1 = tall ? 690 : p.water, gap = tall ? 14 : 13
    s.box(m - w - t, y0, z, m - w, y1, z + t, 6)
    s.box(m + w, y0, z, m + w + t, y1, z + t, 6)
    for (let y = y0 + 6; y < y1; y += gap) s.box(m - w, y, z, m + w, y + t, z + t, 6)
  }
  for (const [a, b] of tall ? [[330, 420], [700, 780], [1010, 1090], [1330, 1410], [1640, 1710]] : [[60, 100], [280, 330]])
    s.lamp(1, a, p.drain[1] + 3, -zDrain * 0.7, b, p.drain[1] + 3, -zDrain * 0.55, 10, 8)
  if (doors) s.only(p.doors)
  return s.lines.join('\n') + '\n'
}

// 2 the tube in the ceiling, 3 what shines out of an open door, 4 the slit under a shut one, 5 the alarm lamp above it
function hall(p) {
  const s = sheet(p, 6, '-0.35 -0.45 0.8 0.3'), r = p.room, d = p.door, big = p.size[0] > 600, f = big ? 34 : 15, z = -p.far, t = big ? 40 : 18, a = big ? 30 : 12
  s.cut(r, p.far, 10)
  s.box(d[0] - f, d[1] - f, z, d[0], d[3], z + t, 6); s.box(d[2], d[1] - f, z, d[2] + f, d[3], z + t, 6); s.box(d[0] - f, d[1] - f, z, d[2] + f, d[1], z + t, 6)
  const m = (r[0] + r[2]) / 2, w = r[2] - r[0]
  s.lamp(1, m - w * 0.3, r[1] + 6, z * 0.62, m + w * 0.3, r[1] + 6, z * 0.56, 7, 2)
  s.box(m - w * 0.31, r[1], z * 0.65, m + w * 0.31, r[1] + 5, z * 0.53, 7)
  for (let i = 0; i < 3; i++) s.lamp(0, d[0], d[1] + (d[3] - d[1]) * i / 3, z + 2, d[2], d[1] + (d[3] - d[1]) * (i + 1) / 3, z + 2, 1, 3)
  for (let i = 0; i < 10; i++) { const q = (d[2] - d[0]) / 10; s.lamp(0, d[0] + q * i, d[3] - 5, z + t + 1, d[0] + q * (i + 1), d[3] - 1, z + t + 1, 16, 4) }
  s.lamp(0, m - a, d[1] - f - a * 1.2, z + 14, m + a, d[1] - f - a * 0.3, z + 14, 26, 5); s.lamp(1, m - a, d[1] - f - a * 0.2, z + 4, m + a, d[1] - f - a * 0.2, z + 30, 14, 5)
  if (big) { s.box(r[0] + 6, r[1] + 160, z, r[0] + 30, r[1] + 184, 0, 6); s.box(r[0] + 6, r[1] + 196, z, r[0] + 20, r[1] + 210, 0, 6); s.box(r[2] - 26, 600, z, r[2] - 12, 614, 0, 6) }
  return s.lines.join('\n') + '\n'
}

for (const k of ['desk', 'phone']) for (const d of ['', 'shut', 'open']) writeFileSync(`${out}/${k}${d && `-${d}`}.txt`, house(plan[k], d))
for (const k of ['hallDesk', 'hallPhone']) writeFileSync(`${out}/${k}.txt`, hall(plan[k]))
