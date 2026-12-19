import * as T from 'three'
import { place } from './figures.ts'
import { p, sequence } from './palette.ts'
import { box, dot, group, header, item, shape, text } from './ui.ts'
import type { Frame } from './screens.ts'
import { boulder } from './places.ts'
import { fade, lamp, line, oval, path, wash, type Pen } from './paint.ts'

const key = ['Fight', 'Hard fight', 'Unknown', 'Treasure', 'Shop', 'Rest', 'Boss'] as const
/** The whale's shade under the page: darker than the haze at the foot, and still above near-black (L* 20). */
const whaleShade = '#3a3150'
type Stop = typeof key[number]
type Node = [x: number, y: number, id: Stop, from: number[], family?: 'pack' | 'teeth' | 'stingers']
const route: Node[] = [
  [.184, .121, 'Fight', []],
  [.285, .184, 'Rest', [0]],
  [.087, .223, 'Shop', [0]],
  [.126, .334, 'Fight', [2]],
  [.362, .285, 'Fight', [1], 'stingers'],
  [.244, .426, 'Unknown', [4]],
  [.438, .445, 'Fight', [4], 'pack'],
  [.581, .408, 'Shop', [4]],
  [.282, .572, 'Treasure', [5, 6]],
  [.519, .581, 'Hard fight', [6, 7], 'teeth'],
  [.665, .543, 'Unknown', [7]],
  [.378, .695, 'Fight', [8], 'teeth'],
  [.57, .708, 'Rest', [8, 9]],
  [.735, .679, 'Fight', [9, 10], 'stingers'],
  [.623, .826, 'Boss', [11, 12, 13]]
]
function swordfish() {
  return shape('M-98 1L-53 -5 Q-42 -13 -28 -14 Q-18 -40 1 -47 Q-8 -30 -2 -15 Q13 -15 45 -4 Q60 -4 77 -31 L72 -7 69 0 79 27 Q59 6 47 4 Q20 14 -4 13 L6 29 -27 12 -53 4Z',
    p.ink, p.core, 2.3) + dot(-36, -3, 3, p.leaf) + shape('M-48 4Q-14 10 30 5Q-11 17 -48 4', p.glow)
}

function stop(id: Stop, family = 'pack') {
  let art = ''
  if (id === 'Fight' || id === 'Hard fight') {
    art = shape('M-31 -2Q-14 -25 0 -13Q14 -25 31 -2Q20 19 0 16Q-20 19 -31 -2', p.ink, p.moss, 2)
    for (const i of [-1, 1]) {
      art += group(i * 11, -1, shape('M-9 -3Q0 -8 9 -1Q0 8 -9 -3', p.leaf) + dot(1, -2, 2.1, p.ink), id === 'Hard fight' ? 1.21 : 1, i * -18)
    }
    art += family === 'pack' ? shape('M-12 12L-5 6 2 12 9 6', 'none', p.pearl, 3) + shape('M-3 12L4 6 10 12', 'none', p.red, 3) :
      family === 'teeth' ? shape('M-11 7L-7 16 -3 8 0 19 4 8 7 16 11 7', p.paper) :
        shape('M-6 8Q-1 12 -6 19M0 8Q5 12 0 19M6 8Q11 12 6 19', 'none', p.drift, 2)
    if (id === 'Hard fight') art = '<ellipse rx="37" ry="27" stroke="' + p.leaf + '" stroke-width="2" fill="' + p.deep + '"/><ellipse rx="32" ry="22" fill="none" stroke="' + p.leaf + '" stroke-width="2"/>' + art
  } else if (id === 'Unknown') {
    art = dot(0, 0, 18, '#fff99c64') + dot(0, 0, 12, '#fff590') + dot(-2, -2, 7, p.foam) + dot(-15, -13, 3, p.paper) + dot(14, 15, 2.6, p.paper)
  } else if (id === 'Shop') {
    art = shape('M-33 20L-26 5 14 1 30 9 35 20Z', p.ink, p.moss, 2)
    for (let i = -1; i <= 1; i++)art += group(i * 15, i === 0 ? -10 : -2,
      shape('M-8 -5Q13 -13 6 5L0 11 0 4Q6 -2 -9 0', p.pearl) + dot(-6, -4, 1.8, p.ink) +
      shape('M-7 -6L-17 -16 M-3 -6L-9 -18M-5 0L-7 5M0 0L-2 5', 'none', p.pearl, 1.4), .87, i * 25)
  } else if (id === 'Treasure') {
    art = shape('M-27 16V-4Q0 -45 27 -4V16Z', p.ink, p.light, 3) + item('shell', 0, -4, .32) + item('shell', -13, 9, .36) + item('shell', 12, 10, .31) +
      dot(0, 6, 7, '#dd89ad') + dot(-2, 3, 3, p.paper)
  } else if (id === 'Rest') {
    art = shape('M-32 15L-22 -9 0 -21 23 -13 32 15Z', p.deep, p.core, 2) + shape('M-21 13Q-2 -17 21 13Z', p.light) + dot(0, 7, 6, p.paper)
  } else art = swordfish()
  return art
}

// The cliff is built around the landings. Coordinates are in the design
// box so a shelf and the thing sitting on it move together at either size.
function wall(c: Pen, w: number, h: number, bleed: number) {
  const rand = sequence(7976)
  c.save(); c.scale(w / 1024, h / 768)
  path(c, 'M-140 -40H207Q258 58 346 98L383 167 452 186 457 224 507 281 633 306 577 354 665 421 653 471 709 525 737 587 687 630 668 699 612 807H-140Z',
    fade(c, 196, 52, 391, 788, '#627f45', '#345842', '#214438', '#264b41'))
  for (let row = 0; row < 10; row++) {
    const y = row * 87, edge = Math.min(531, 82 + 76 * row) - Math.max(0, row - 7) * 49
    for (let x = -bleed - 42; x < edge + 60; x += 119) {
      const lit = row < 3 ? '#c6c96d' : row < 6 ? '#819c45' : '#639568'
      boulder(c, rand, x, y + 47 * rand(), 83 + rand() * 118, 76 + rand() * 81, lit, '#396048', '#254d41')
    }
  }
  c.restore()
}

// Following the rock means hugging the lip before crossing the next cleft.
function trail(c: Pen, x: number, y: number, u: number, v: number, used: boolean, shut: boolean, next: boolean, k: number) {
  const dir = Math.sign(u - x)
  const route = new Path2D(), lights: [number, number][] = []
  for (let i = 0; i <= 40; i++) {
    const t = i / 40
    const a = x + (u - x) * t + dir * k * (7 * Math.sin(2 * Math.PI * t) + 11 * Math.sin(Math.PI * t))
    const b = y + (v - y) * t + k * (10 * Math.sin(2 * Math.PI * t) + 6 * Math.sin(4 * Math.PI * t))
    if (i === 0) route.moveTo(a, b)
    else route.lineTo(a, b)
    if (!shut && i % 5 === 0 && i > 1 && i < 40) lights.push([a, b])
  }
  line(c, route, shut ? '#273f39' : '#234536ae', (shut ? 6 : 10) * k)
  if (!shut) line(c, route, next ? '#d8ff96c7' : used ? '#b3e27433' : '#b3e27485', (next ? 3.2 : 2.4) * k)
  for (const [a, b] of lights) {
    if (used) lamp(c, a, b, 3.26 * k, p.glow)
    else wash(c, a, b, 14 * k, 13 * k, p.leaf, next ? .44 : .24)
  }
}
function landing(c: Pen, x: number, y: number, k: number, shut: boolean, selected: boolean, next: boolean, i: number) {
  c.save(); c.translate(x, y); c.scale(k, k)
  const face = shut ? '#324f3e' : selected ? p.leaf : next ? '#a9c862' : '#819656'
  c.scale(i % 3 === 0 ? 1.23 : i % 2 ? .91 : 1, 1)
  path(c, 'M-104 30 Q-75 13 -3 16 L73 19 Q74 37 37 45 L-8 49 Q-75 37 -112 56Z', fade(c, 0, 22, 0, 51, '#617b43', '#314f38', '#26483936'))
  path(c, 'M-75 22 Q-52 15 -35 10 L32 9 65 15 80 21 38 26 19 25 6 29 -33 28Z', face)
  if (i !== 7 && i !== 2 && i !== 4 && i !== 5 && i !== 10) {
    path(c, 'M-57 16 L-46 -8 Q-42 -26 -16 -31 L22 -29 40 -19 54 16Z', fade(c, 0, -30, 0, 20, '#263d38', '#264736', face))
  }
  oval(c, 0, 17, 38, 4, '#203d3894')
  if (!shut) wash(c, 1, -1, selected ? 156 : 83, selected ? 98 : 57, p.light, selected ? .93 : next ? .59 : .34)
  c.restore()
}

export function runPage(scene: T.Scene, back: Pen, f: Frame, mask: boolean) {
  const { left, top, w, h } = f, scale = h / 768
  const px = (i: number) => route[i]![0] * w, py = (i: number) => route[i]![1] * h
  const mx = px(4), my = py(4)
  const maren = place(scene, 'blue', { id: 'maren', x: left + mx, y: top + my, width: 104 * scale }, true)
  if (mask) return ''
  // The whale's dark shape below the foot of the page (story 6.1), in front of the page's violet haze so that a glance
  // finds it and says how far is left.
  const whale = place(scene, 'blue', {
    id: 'whale', x: left + w * .655, y: top + h * .965, width: w * .46, height: h * .17, angle: -.08, mist: .88
  }, true)
  whale.r.material.uniforms['water']!.value.set(whaleShade).convertLinearToSRGB()
  let nodes = '', guide = ''
  back.save()
  back.translate(left, top)
  wall(back, w, h, left)
  back.fillStyle = fade(back, 0, h * .56, 0, h, '#48375d00', '#4338614b', '#503968eb')
  back.fillRect(-left, h * .56, w + 2 * left, h * .44)
  route.forEach(([, , id], i) => {
    const x = px(i), y = py(i), shut = i === 2 || i === 3, next = i >= 5 && i <= 7
    if (i === 4) landing(back, mx, my + maren.h / 2 - 24 * scale, 1.24 * scale, false, true, false, i)
    else if (id === 'Boss') wash(back, x, y, 218 * scale, 81 * scale, p.light, .72)
    else landing(back, x, y, (next ? 1.02 : .83) * scale, shut, false, next, i)
  })
  route.forEach(([, , , from], i) => {
    const shut = i === 2 || i === 3, next = i >= 5 && i <= 7
    for (const j of from) {
      const side = Math.sign(px(i) - px(j))
      trail(back, px(j) + side * (j === 4 ? 39 : 16) * scale, py(j) + (j === 4 ? 46 : 8) * scale,
        px(i) - side * (i === 4 ? 22 : 8) * scale, py(i) - 8 * scale, i <= 4, shut, next, scale)
    }
  })
  route.forEach(([, , id, , family], i) => {
    const x = px(i), y = py(i), shut = i === 2 || i === 3, next = i >= 5 && i <= 7
    if (i !== 4) {
      const icon = group(x, y, stop(id, family), scale * (id === 'Boss' ? 1.41 : next ? 1.06 : .86))
      nodes += shut ? '<g style="filter:brightness(.6) saturate(.4)" opacity=".54">' + icon + '</g>' : icon
      if (next) nodes += group(x, y + 38 * scale, box(-50, -12, 100, 24, 12, p.ink, p.leaf) + text(id, 0, 5, 15, p.paper, 700), scale)
    }
  })
  back.restore()
  key.forEach((label, i) => {
    const y = 68 + i * 54
    if (label === 'Unknown' || label === 'Shop') guide += dot(37, y, 22, p.deep)
    guide += group(37, y, stop(label), label === 'Boss' ? .3 : .64) + text(label, 75, y + 6, 17, p.ink, 660, 'start')
  })
  const panel = box(0, 0, 190, 436, 32, p.paper, p.ink, 3) + text('The Blue', 95, 34, 22, p.ink, 760) + guide
  return group(left, top, nodes + group(w - 208 * scale, h * .119, panel, scale) + header(w, 'blue'))
}
