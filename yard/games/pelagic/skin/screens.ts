import * as T from 'three'
import { p, type Act } from './palette.ts'
import { place, type Animal, type Placement } from './figures.ts'
import { makePlace, type Place } from './places.ts'
import { bank, block, box, button, card, colours, example, dot, endTurn, group, header,
  intent, mana, mark, plate, shape, sources, text } from './ui.ts'
import { wash, type Pen } from './paint.ts'
import type { Art } from './pictures.ts'
import type { Rig } from './poses.ts'

export function design(width: number, height: number) {
  const w = Math.max(1024, Math.min(1440, width)), h = Math.max(768, Math.min(900, height))
  const scale = Math.min(width / w, height / h)
  return { w, h, scale, left: (width / scale - w) / 2, top: (height / scale - h) / 2 }
}
export type Frame = ReturnType<typeof design>
const whaleFall = { y: .579, span: .607 }
export function fight(scene: T.Scene, back: Pen, f: Frame, act: Act, boss: boolean, mask: boolean, artURL: Art) {
  const { w, h, left, top } = f
  const k = w / 1024, ui = 1 + (k - 1) * .35
  // The whale scales with the full water view, the squid with the play area.
  // Its back is one sixth of its length above the centre of the model.
  const whaleBack = whaleFall.y * (h + 2 * top) - whaleFall.span * (w + 2 * left) / 6 - top
  const rigs: Rig[] = []
  if (!mask && act === 'bottom' && boss) {
    // Mat light catches the whale's back below Carmine's ring.
    wash(back, left + w * .795, top + h * .481, w * .411, h * .155, '#b3e75a', .96)
    wash(back, left + w * .882, top + h * .554, w * .188, h * .115, p.glow, .86)
  }
  let hud = header(w, act)
  let blocker = { x: 0, y: 0 }
  const heights: Partial<Record<Animal, number>> = {
    maren: .312, carmine: .255, broadbill: .387, glim: .432, agnes: .166
  }
  function actor(id: Animal, x: number, y: number, span: number, angle: number,
    label: string, hp: number, power: number, plan?: 'strike' | 'guard' | 'call' | 'grow') {
    const foe = !!plan, width = w * span, cx = x * w, cy = y * h
    const { r, h: size } = place(scene, act, {
      id, x: cx + left, y: cy + top, width, height: h * (heights[id] ?? .195), angle,
      flip: foe, torn: act !== 'blue' || boss
    })
    rigs.push(r)
    const base = cy + size / 2
    if (!mask) {
      const resting = id === 'carmine'
      const contact = id === 'isopod' || id === 'maren' || resting
      const inkY = resting ? whaleBack + width * .058 : id === 'whisk' ? base - 1 :
        contact ? base - 3 : Math.max(base + 12, h * (y < .38 ? .488 : .54))
      const sx = resting ? cx + width * .07 : foe && y < .38 ? cx - width * .13 : cx
      if (id === 'whisk' && act !== 'bottom') {
        wash(back, cx + left, cy + top, w * .155, h * .111, p.light, act === 'blue' ? .48 : .35)
      }
      const shadow = act === 'bottom' ? '#483954' : act === 'sparks' ? '#393445' : p.ink
      const alpha = resting || id === 'isopod' ? .38 : contact ? .75 : id === 'whisk' ? .32 : .43
      wash(back, sx + left, inkY + top, width * .55, width * .063, shadow, alpha)
      if (contact) wash(back, cx + left, inkY + top, width * .36, width * .029, '#40354d', alpha * .85)
      else wash(back, sx + left, inkY + top, width * .45, width * .04, shadow, .32)
      const py = base + 26 * ui
      if (id === 'bosun') blocker = { x: cx + 67 * ui, y: py }
      if (plan === 'strike') hud += block(blocker.x, blocker.y, cx - (label.length > 7 ? 83 : 67) * ui, py)
      const claw = id === 'whisk' || id === 'agnes'
      hud += group(cx, py, plate(label, hp, foe ? 0 : power, claw), ui)
      if (id === 'agnes') wash(back, cx + left, cy + top, 153 * k, h * .153, '#97cf45', .9)
      const lure = r.root.getObjectByName('lure')
      if (lure) {
        const light = lure.getWorldPosition(new T.Vector3())
        wash(back, light.x, -light.y, 141 * k, 141 * k, p.heat, .9)
        wash(back, light.x, -light.y, 66 * k, 66 * k, '#fffdab')
      }
      if (plan) hud += group(cx, cy - size / 2 - 28 * ui, intent(plan, power, 0, 0), ui)
    }
  }
  actor('maren', .134, .423, .224, .012, 'Maren', 26, 0)
  if (boss && act === 'sparks') actor('agnes', .35, .244, .148, -.15, 'Agnes', 3, 2)
  else actor('whisk', .356, .261, .15, .04, 'Whisk', 2, 3)
  actor('bosun', .365, .515, .202, .07, 'Bosun', 5, 2)
  if (boss && act === 'blue') {
    actor('broadbill', .728, .408, .503, .14, 'Broadbill', 24, 7, 'strike')
  } else if (boss && act === 'sparks') {
    actor('glim', .733, .396, .452, -.026, 'Auntie Glim', 28, 6, 'strike')
  } else if (boss) {
    actor('carmine', .644, (whaleBack - .022 * w) / h, .312, -.02, 'Carmine', 32, 8, 'strike')
    actor('pack_squid', .884, .205, .186, .055, 'Squid', 4, 2, 'guard')
    actor('pack_squid', .878, .526, .181, -.21, 'Squid', 5, 3, 'call')
  } else if (act === 'bottom') {
    actor('isopod', .866, .395, .2, 0, 'Isopod', 6, 3, 'guard')
    actor('isopod', .627, .501, .231, 0, 'Isopod', 9, 5, 'strike')
  } else {
    actor('pack_squid', .803, .258, .206, .1, 'Squid', 6, 3, act === 'blue' ? 'call' : 'guard')
    if (act === 'sparks') actor('gulper', .686, .486, .322, .03, 'Gulper', 9, 5, 'strike')
    else actor('pack_squid', .646, .49, .222, -.19, 'Squid', 9, 5, 'strike')
  }
  if (mask) return { hud: '', rigs }
  hud += handBar(w, h, boss, act, artURL)
  return { hud: group(left, top, hud), rigs }
}

function handBar(w: number, h: number, boss: boolean, act: Act, artURL: Art) {
  let hud = ''
  const cardScale = Math.min((w - 344) / 818, h * .00107)
  const cy = h - 9 - cardScale * 106
  const pitch = cardScale * 164
  const handEdge = w / 2 - pitch * 2.5
  const hand = boss ? [1, 3, 0, 4, 5] : { blue: [0, 1, 2, 3, 4], sparks: [2, 4, 1, 5, 0], bottom: [3, 5, 4, 0, 2] }[act]
  const trim = h > 800 ? 40 : 13
  hand.forEach((c, i) => {
    hud += card(example(c,boss), w / 2 + (i - 2) * pitch, cy, cardScale, i, artURL, false, trim)
  })
  const s = Math.min(h / 830, (handEdge - 17) / 169)
  const mx = handEdge / 2
  hud += bank(w - mx, h - 171 * s, s)
  hud += group(mx, h - 94 * s, sources(0, 0), s)
  return hud + endTurn(w - mx, h - 66 * s, s)
}

export function scenery(scene: T.Scene, act: Act, kind: Place, w: number, h: number) {
  const location = makePlace(act, kind, w, h)
  scene.fog = location.fog
  scene.add(location)
  const where: Partial<Record<Place, Placement>> = {
    home: { id: 'whale', x: w * .759, y: h * .79, width: w * .149, flip: true, angle: -.035, mist: .62 },
    boss: { id: 'whale', x: w * .804, y: h * whaleFall.y, width: w * whaleFall.span, flip: true, angle: .01, mist: .34 }
  }
  const whale = act === 'bottom' || kind !== 'boss' ? where[kind] : undefined
  if (whale) place(scene, act, whale, true).r.root.position.z = 1190
}
function wordmark() {
  const letters = [
    'M0 95V4H26C68 4 64 54 25 54H1',
    'M127 5H84V87H128M85 44H118',
    'M157 4V88H201',
    'M220 88L249 4L278 88M227 65H271',
    'M361 15C344 -4 300 -2 300 44C300 90 337 100 361 80V51H340',
    'M396 5V86',
    'M489 14C472 -3 427 -3 427 45C427 94 472 97 489 78'
  ]
  const logo = letters.map(d => shape(d, 'none', p.paper, 10)).join('')
  const tendrils = shape('M0 96C0 141 72 118 51 96Q41 87 34 97M249 105 C281 144 345 96 375 116 M396 101Q396 132 418 121', 'none', p.paper, 4)
  return tendrils + logo + dot(376, 116, 4, p.leaf) + dot(34, 97, 5, p.leaf) + dot(418, 121, 4, p.leaf)
}

export function home(scene: T.Scene, back: Pen, mask: boolean, f: Frame) {
  const { w, h, left } = f, full = w + 2 * left, k = w / 1024
  function actor(id: Animal, x: number, y: number, width: number, angle: number, mist = 0) {
    const cx = x * full
    const actor = place(scene, 'blue', {
      id, x: cx, y: y * h, width: width * w, height: h * .324, flip: id === 'hollis', angle, mist
    }, true)
    if (id === 'hollis') return
    const floor = h * .568
    if (id === 'maren') actor.r.root.position.y += y * h + actor.h / 2 - floor
    if (!mask) wash(back, cx, floor, width * w * .55, h * .024, '#344d37', id === 'maren' ? .71 : .38)
  }
  if (!mask) wash(back, .25 * full, .38 * h, w * .144, h * .109, '#93ef3f', .95)
  actor('bosun', .205, .485, .122, .045)
  actor('whisk', .247, .382, .081, .04)
  actor('maren', .344, .484, .131, -.03)
  actor('hollis', .744, .431, .389, .056, .26)
  return group(.084 * full, h * .117, wordmark(), Math.min(w * .477 / 490, h * .167 / 126)) +
    button('Start', full * .5, h * .801, k * 1.23) + button('Settings', full * .5, h * .913, k * .93, false)
}

export function gang(scene: T.Scene, back: Pen, f: Frame, mask: boolean, artURL: Art) {
  const { w, h, left, top } = f, k = h / 768
  const cx = left + w * .161, foot = h * .62
  const maren = place(scene, 'blue', { id: 'maren', x: cx, y: foot, width: w * .243, height: h * .279 }, true)
  maren.r.root.position.y += maren.h / 2
  place(scene, 'blue', { id: 'whisk', x: cx + w * .043, y: h * .209, width: w * .157 }, true)
  if (mask) return ''
  wash(back, cx, h * .269, w * .234, h * .28, p.light, .51)
  wash(back, cx + w * .041, h * .206, w * .184, h * .149, '#a9ed43', .94)
  wash(back, cx, foot - 4, w * .14, h * .034, p.ink, .77)
  const mid = w * .651, span = w * .651
  let paper = box(-span / 2, 0, span, h * .78, 32, p.paper, p.ink, 3)
  const edge = span / 2 - 32 * k
  paper += text('The Gang', -edge, 57 * k, 32 * k, p.ink, 780, 'start')
  paper += text('20 cards', edge, 54 * k, 17 * k, p.ink, 650, 'end')
  const pitch = (span - k * 48) / 5
  const scale = Math.min(pitch / 170, .83 * k)
  const counts = [3, 2, 3, 2, 2]
  for (const [i, n] of counts.entries()) {
    const x = (i - 2) * pitch
    paper += card(example(i,i%2===1), x, 187 * k, scale, i, artURL)
    paper += group(x, 295 * k, box(-25, -14, 50, 28, 14, p.ink) + text('×' + n, 0, 6, 16, p.paper), k)
  }
  paper += box(-edge, 328 * k, 2 * edge, 2, 1, '#c2d4ad')
  paper += text('Sources', -edge, 368 * k, 24 * k, p.ink, 740, 'start')
  const amounts = [4, 2, 2]
  mana.forEach((m, i) => {
    let field = box(-93, -51, 186, 102, 21, colours[m])
    field += mark(m, -31, -23, p.ink, .82) + text(m, 14, -17, 18, p.ink, 740)
    field += text(String(amounts[i]), 0, 26, 24, p.ink, 790)
    for (const sign of [-1, 1]) {
      field += dot(sign * 58, 18, 19, p.ink) + text(sign < 0 ? '−' : '+', sign * 58, 25, 23)
    }
    paper += group((i - 1) * (span - 43 * k) / 3, 447 * k, field, k)
  })
  paper += group(-edge + 91 * k, 545 * k, box(-91, -26, 182, 52, 26, p.ink) +
    text('Balance mana', 0, 6, 18, p.leaf, 760), k)
  paper += text('8 sources: 4 Glow, 2 Drift, 2 Heat, for a curve of 2',
    -edge + 200 * k, 550 * k, 14 * k, p.ink, 610, 'start')
  const backButton = box(-108, -26, 216, 52, 26, p.leaf, p.ink, 3) +
    text('Back to the slope', 0, 6, 18, p.ink, 750)
  return group(left, top, header(w, 'blue')) + group(cx, h * .811, backButton, k) +
    group(left + mid, h * .144, paper)
}
