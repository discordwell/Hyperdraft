import * as T from 'three'
import { p, sequence, type Act } from './palette.ts'
import { place, type Animal } from './figures.ts'
import type { Pose } from './poses.ts'
import type { Place } from './places.ts'
import { fade, lamp, line, oval, path, wash, type Pen } from './paint.ts'
import { button, group, shape, text } from './ui.ts'
import type { Frame } from './screens.ts'

// Positions and widths are fractions of the full picture. A foot line
// anchors an animal to the ground even when the picture changes aspect.
type Role = [
  id: Animal, x: number, y: number, width: number, angle: number,
  pose?: Pose, facing?: 'left' | 'right',
  options?: { bank?: number, foot?: number, reach?: boolean, mist?: number, torn?: boolean, stuck?: boolean }
]
type Light = [x: number, y: number, width: number, height: number, color: string, strength: number]
export type Tableau = {
  key: string, title?: string, line?: string, speaker?: string
  place: Act, ground: Place, light: Light[], cast: Role[]
}

export const tableaux: Tableau[] = [
  {
    key: 'intro-1', title: 'The Whale Goes Down', speaker: 'Whisk', line: 'Is it asleep?',
    place: 'blue', ground: 'intro', light: [[.24, .67, .29, .155, p.glow, .54]],
    cast: [
      ['whale', .71, .384, .823, .225, 'idle', 'left', { mist: .17 }],
      ['bosun', .129, .64, .126, .23], ['whisk', .184, .548, .077, .18],
      ['maren', .263, .651, .119, .083, 'idle', 'right', { foot: .726 }]
    ]
  },
  {
    key: 'a1-late', title: 'Where the Light Runs Out', speaker: 'Whisk', line: 'He came out of nowhere!',
    place: 'blue', ground: 'passage', light: [[.64, .37, .45, .21, p.glow, .66]],
    cast: [
      ['broadbill', .679, .402, .58, -.079, 'idle', 'left', { bank: .36 }],
      ['bosun', .165, .446, .26, .18, 'idle', 'right', { torn: true }],
      ['whisk', .231, .242, .12, .11], ['maren', .315, .665, .193, .08],
      ['hollis', .723, .735, .342, .04, 'idle', 'left', { mist: .54 }]
    ]
  },
  {
    key: 'a1-boss-out', place: 'blue', ground: 'passage',
    light: [[.31, .317, .395, .326, '#cbe160', .69], [.61, .715, .39, .258, p.mat, .39]],
    cast: [
      ['broadbill', .583, .292, .69, .11, 'idle', 'left', { stuck: true }],
      ['bosun', .331, .638, .21, -.27, 'idle', 'right', { torn: true }],
      ['maren', .549, .737, .186, -.24], ['whisk', .754, .841, .126, -.56]
    ]
  },
  // The two of the act's other boss (bible/story.ts `SECONDS`): Gloves across the way down with three behind him, and in the red water with them round him.
  {
    key: 'a1-late-1b', place: 'blue', ground: 'passage', light: [[.6, .36, .47, .23, p.glow, .66]],
    cast: [
      ['silky', .9, .2, .17, .06, 'idle', 'left', { mist: .5 }], ['silky', .895, .47, .2, -.05, 'idle', 'left', { mist: .42 }], ['silky', .8, .66, .15, .04, 'idle', 'left', { mist: .55 }],
      ['gloves', .625, .4, .5, -.04, 'idle', 'left', { bank: .1 }],
      ['bosun', .165, .446, .26, .18, 'idle', 'right', { torn: true }],
      ['whisk', .231, .242, .12, .11], ['maren', .315, .7, .193, .08]
    ]
  },
  {
    key: 'a1-boss-out-1b', place: 'blue', ground: 'passage',
    light: [[.52, .3, .7, .42, '#a3213c', .92], [.6, .3, .36, .24, '#7d1530', .7], [.47, .9, .39, .2, p.mat, .39]],
    cast: [
      ['silky', .3, .17, .2, -.1, 'attack', 'right'], ['silky', .87, .2, .19, -.12, 'attack', 'left'], ['silky', .84, .52, .22, .14, 'attack', 'left'],
      ['gloves', .59, .32, .46, .12, 'hit', 'left'],
      ['bosun', .2, .67, .2, -.3, 'idle', 'left', { torn: true }],
      ['maren', .43, .77, .186, -.24], ['whisk', .66, .87, .11, .5]
    ]
  },
  {
    key: 'a2-open', title: 'Lights All the Way Down', speaker: 'Bosun', line: 'I can’t see a thing down there.',
    place: 'sparks', ground: 'a2', light: [[.27, .322, .24, .16, p.light, .34]],
    cast: [['maren', .285, .308, .376, .027, 'idle', 'right', { reach: true, foot: .429 }]]
  },
  {
    key: 'a2-call', title: 'A Cloak in the Dark', speaker: 'Whisk', line: 'What is that?',
    place: 'sparks', ground: 'cave', light: [[.623, .457, .385, .436, p.light, .83]],
    cast: [['whisk', .284, .412, .202, -.1], ['agnes', .644, .453, .352, .04, 'hit', 'left']]
  },
  {
    key: 'a3-end', title: 'Somewhere Soft', speaker: 'Bosun', line: 'I’ll keep the crabs off them.',
    place: 'bottom', ground: 'nursery', light: [[.49, .699, .533, .22, p.light, .88]],
    cast: [
      ['maren', .452, .553, .247, .03, 'idle', 'right', { foot: .727 }],
      ['bosun', .176, .503, .229, -.063, 'idle', 'left'], ['whisk', .215, .331, .119, .092, 'idle', 'left'],
      ['hairy_crab', .88, .678, .141, 0, 'idle', 'left', { foot: .757 }]
    ]
  }
]

function nursery(c: Pen) {
  const rand = sequence(324)
  wash(c, 850, 714, 662, 112, p.mat, .98)
  path(c, 'M425 736Q376 346 722 213Q947 132 1219 257Q1437 348 1476 603' +
    'Q1356 356 1138 335Q632 278 560 718Z',
    fade(c, 0, 183, 0, 694, '#fbfae6', '#d4d4ba', '#93968b', '#edecca'), '#727e74', 4)
  path(c, 'M493 702Q527 215 1026 258Q1366 288 1476 603Q1327 322 1020 316Q645 307 560 718Z',
    fade(c, 514, 493, 1223, 317, '#858e82', '#acb297', '#757d72'))
  path(c, 'M409 754Q974 823 1428 609Q1182 815 573 809Q458 807 409 754',
    fade(c, 0, 692, 0, 812, p.cream, '#dce0c4', p.dusk))
  line(c, 'M448 582 Q594 116 1112 215', '#fffddc85', 10)
  for (let n = 0; n < 3; n++) {
    line(c, `M${499 + n * 18} 587 Q${537 + n * 35} 246 899 ${243 + n * 3}`, '#787c752b', 4)
  }
  // Thick mats on the upper arch and the jaw resting in the silt.
  for (let i = 0; i < 230; i++) {
    const t = rand(), upper = i % 3 !== 0
    const x = upper ? 492 + t * 846 : 475 + t * 853
    const y = upper ? 198 + .00084 * (x - 925) ** 2 : 768 - .000236 * (x - 680) ** 2
    const a = upper ? .0016 * (x - 925) : -.00049 * (x - 680)
    oval(c, x, y + rand() * 38, 13 + rand() * 42, 6 + rand() * 12, ['#499451', p.mat, p.light][(i + Math.floor(i / 3)) % 3]!, a)
    if (i % 7 === 1) lamp(c, x, y + 12, 3 + rand() * 3, p.leaf, .85)
  }
  for (let i = 0; i < 12; i++) {
    const x = 890 + i * 26, y = 294 + (i / 12) ** 2 * 38, count = 8 + Math.floor(rand() * 7)
    const sway = (n: number) => 9 * Math.sin(n / 4 + i * .71)
    line(c, `M${x} ${y}q10 17 ${sway(0)} 39`, p.cream, 3)
    for (let n = 0; n < count; n++) {
      const u = x + sway(n), v = y + 43 + n * 19
      oval(c, u, v, 8.7, 13, '#929783')
      oval(c, u, v - 1, 8, 12, fade(c, u - 7, v, u + 8, v, p.pink, p.foam, p.cream))
      oval(c, u + 2, v + 3, 4, 5, '#dbbad0')
      oval(c, u - 2, v - 6, 2, 3, p.foam)
    }
  }
}

// A broken lip of rock hides the last few centimetres of the impaled bill.
function fracture(x: number, y: number, k: number) {
  return group(x, y, shape('M-38 -9Q-5 -3 27 0L18 15 -10 23Z', '#507745') +
    shape('M26 0L-4 -9 -13 -27 -32 -31M-4 -9L-24 -3 -58 -6M22 0L4 8 0 23 -14 36', 'none', p.ink, 2.6) +
    shape('M22 12L32 17 25 22ZM35 39L42 45 37 48ZM5 27L14 33 9 36Z', '#9ca966', p.ink), k)
}

function caption(t: Tableau, f: Frame) {
  if (!t.title && !t.line) return ''
  const { left, top, w, h } = f, y = h * .86, full = w + 2 * left
  const title = text(t.title ?? '', 0, 0, 22, p.paper, 680, 'start')
  const speaker = text(t.speaker ?? '', 0, 0, 17, p.leaf, 690, 'start')
  const line = text(t.line ?? '', 0, 32, 23, p.paper, 550, 'start')
  return shape(`M0 ${y}H${full}V${h + 2 * top}H0Z`, p.ink) +
    shape(`M0 ${y}H${full}`, 'none', p.leaf, 2) +
    group(left + w * .05, y + h * .061, speaker + line) +
    group(left + w * .05, h * .059, title) +
    button('Next', left + w - 123, y + h * .073)
}

export function drawTableau(t: Tableau, scene: T.Scene, back: Pen, frame: Frame) {
  const w = frame.w + frame.left * 2, h = frame.h + frame.top * 2
  for (const [x, y, rx, ry, color, strength] of t.light) {
    wash(back, x * w, y * h, rx * w, ry * h, color, strength)
  }
  if (t.ground === 'nursery') {
    back.save()
    back.scale(w / 1600, h / 1000)
    nursery(back)
    back.restore()
  }
  let foreground = ''
  for (const [id, x, y, width, angle, pose = 'idle', facing = 'right', options = {}] of t.cast) {
    // On wide screens a figure anchored to the ledge still needs room for the title.
    const headroom = t.title && options.foot ? options.foot - .112 : 1
    const height = h * Math.min(headroom, id === 'whale' ? .73 : .57)
    const actor = place(scene, t.place, {
      id, x: w * x, y: h * y, width: width * w, height,
      angle, flip: facing === 'left', pose, ...options
    }, true)
    const root = actor.r.root
    if (id === 'whale') root.position.z = -500
    if (options.foot) {
      const floor = options.foot * h
      root.position.y += h * y + actor.h / 2 - floor
      wash(back, w * x - (options.reach ? .075 * w : 0), floor, actor.w * .55, h * .024, p.ink, .68)
    }
    if (options.stuck) {
      const point = root.getObjectByName('tip')!.getWorldPosition(new T.Vector3())
      foreground += fracture(point.x, -point.y, frame.w / 1024)
    }
  }
  return foreground + caption(t, frame)
}
