// The two pictures the game lies between: Saturday 7:00 and Saturday 11:40. The same room, the same bed, the same window.
import { soft } from './soft.js'; import { Raster } from './raster.js'; import { Figure } from './body.js'; import { hero, bedHair } from './hero.js'; import { blank, walk } from './pose.js'; import { Pix, F3, F5, wide } from './pix.js'; import { CAST, MOW, mowing } from './cast.js'; import { GEAR } from './gear.js'; import { someone, cardsOf } from './who.js'; import { cheers } from './strivers.js'; import { SITS } from './pose.js'
import { tilt, forward, turn, times, mixV, add, mul, curve, hash, clamp, smooth, mix } from './math.js'; import { toLab, hexRgb, palette } from './colour.js'
const lab = (h) => toLab(hexRgb(h)), all = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, lab(v)]))
export const SW = 375, SH = 203

// one figure with its own small raster; draws only when told to
export class Cut {
  constructor(w, h, ground, o = {}) { this.r = new Raster(w, h, ground, o); this.f = new Figure(this.r); this.c = soft(w, h); this.g = this.c.getContext('2d'); this.d = this.g.createImageData(w, h) }
  things(colours, fn) { const r = this.r; r.begin(); this.f.mats = []; fn(this.f); r.resolve(); const all = palette(colours); r.paint(this.d.data, this.f.mats.map((m) => all[m])); this.g.putImageData(this.d, 0, 0); return this }
  draw(person, ch) { person.sign = person.after = null; this.r.paint(this.d.data, this.f.draw(person, ch)); this.g.putImageData(this.d, 0, 0); return this }
}
// what he fell asleep in
const workShirt = { name: 'work', mat: 'work', off: 0.5, loose: 0.7, hang: 0.6, bag: 0.5, hem: 3, flare: 0, sleeve: 0.36, neckDrop: 1.2, collar: 2.4, collarOut: 1.2, collarGap: 16, collarMat: 'workCollar' }
export const inWorkShirt = (p) => { p.wear = { ...p.wear, top: [workShirt], extra: [] }; p.colours = { ...p.colours, ...all({ work: '#7f9a72', workCollar: '#5f7a5c' }) }; return p }

// ---- the tag: a photo of the first day and one word
let photo = null
function photoOf(zoom, w, h, back = '#a9c0c8') { // the first day, as a staff photo: straight on, startled by the flash
  const p = inWorkShirt(hero(0)), night = bedHair(false); p.hair = { ...night, locks: night.locks.slice(0, -3) }; p.N.ear = 1.2; p.colours = { ...p.colours, ...all({ bags: '#a4645a' }) } // he came as he got up
  const k = new Cut(w, h, 0, { zoom, pitch: 0 }), c = blank(); c.yaw = -46; c.headPitch = -6; c.headRoll = -4; c.face.lid = 1.35; c.face.brow = 0.8; c.face.mouth = { w: 0.8, l: 0.2, r: -0.3 }
  const b = k.f.bones(p.N, c), a = b.head.at([0, 8.6, 0]); k.r.X = w / 2 - a[0] * zoom; k.r.ground = h * 0.46 + a[1] * zoom; k.draw(p, c)
  const o = soft(w, h), g = o.getContext('2d'); g.fillStyle = back; g.fillRect(0, 0, w, h); g.drawImage(k.c, 0, 0); return o
}
// so small the numbers make a bear of him: these two are set by hand
const DOTS = { h: '#5f3b2a', s: '#e59d70', S: '#c98660', u: '#b98563', k: '#3a251b', e: '#2a1a14', w: '#efe4d2', n: '#d97f5a', m: '#7a3a2c', g: '#7f9a72', G: '#5f7a5c' }
const BIG = ['....hhhhh....', '..hhhhhhhhh..', '..hhhhhhhhhh.', '..hhshhshhh..', '..hssssssshh.', '..hkkssskkh..', '..sewsnswes..', '..SsssnsssS..', '...usnnnsu...', '...uummmuu...', '....uuuuu....', '....gSSSg....', '..gggGSGggg..', '.ggggGGGgggg.']
const LITTLE = ['...hhhhh...', '..hhhhhhh..', '..hhshhsh..', '..hkkskkh..', '..sesnses..', '..sssnsss..', '...ummmu...', '...uuuuu...', '..ggSSSgg..', '.gggGSGggg.']
const dots = (rows, back = '#a9c0c8') => { const o = soft(rows[0].length, rows.length), g = o.getContext('2d'); g.fillStyle = back; g.fillRect(0, 0, rows[0].length, rows.length); rows.forEach((l, y) => [...l].forEach((q, x) => { if (DOTS[q]) { g.fillStyle = DOTS[q]; g.fillRect(x, y, 1, 1) } })); return o }
export function tag(P, x, y) { // 31 x 21
  photo ||= dots(BIG)
  P.rect(x - 1, y - 1, 33, 23, '#2f1a1e'); P.rect(x, y, 31, 21, '#efe8d6'); P.rect(x, y, 31, 6, '#b8483a'); P.text('TRAINEE', x + 2, y + 0.4, '#f6efdf', F3); P.c.drawImage(photo, x + 1 + P.x, y + 6 + P.y)
  P.rect(x + 16, y + 9, 13, 1, '#8b8378'); P.rect(x + 16, y + 12, 10, 1, '#a9a194'); P.rect(x + 16, y + 15, 12, 1, '#a9a194'); P.rect(x + 13, y - 3, 5, 3, '#8d8f98'); P.rect(x + 14, y - 4, 3, 1, '#c9cad0')
}

// the same tag as it hangs on him, seen from the bed's foot: 15 x 19
let small = null
const tagOn = (P, x, y) => { small ||= dots(LITTLE); P.rect(x + 5, y - 3, 5, 3, '#2f1a1e'); P.rect(x + 6, y - 3, 3, 3, '#b9bbc4'); P.rect(x - 1, y - 1, 17, 21, '#2f1a1e'); P.rect(x, y, 15, 19, '#efe8d6'); P.rect(x, y, 15, 4, '#b8483a'); for (let k = 0; k < 5; k++) P.rect(x + 2 + k * 2.4, y + 1, 1, 2, '#f6efdf'); P.c.drawImage(small, x + 2 + P.x, y + 5 + P.y); P.rect(x + 3, y + 16, 9, 1, '#8b8378') }
// her phone, turned a little our way, and what they are laughing at: Bryce, mowing, in the reel
function reel(P, x, y, t) {
  const k = Math.floor(t * 5) % 2, m = Math.floor(t * 4) % 9; P.poly([[x - 1, y + 2], [x + 16, y - 1], [x + 19, y + 28], [x + 2, y + 31]], '#1f1a22'); P.poly([[x, y + 3], [x + 15, y], [x + 18, y + 27], [x + 3, y + 30]], '#3a3440')
  P.poly([[x + 1, y + 5], [x + 14, y + 2], [x + 15, y + 13], [x + 2, y + 16]], '#c4dfe9'); P.poly([[x + 2, y + 15], [x + 15, y + 12], [x + 16, y + 25], [x + 3, y + 28]], '#8bc05c'); P.poly([[x + 2, y + 21], [x + 15, y + 18], [x + 15, y + 20], [x + 2, y + 23]], '#7bae50')
  const a = x + 3 + (m > 4 ? 9 - m : m), b = y + 9 - Math.round((a - x) / 5); P.rect(a, b, 3, 2, '#3a2823'); P.rect(a + 1, b + 1, 2, 2, '#d79a6c'); P.rect(a - 1, b + 1, 1, 2, '#f2eee4'); P.rect(a, b + 3, 3, 4, '#e2704a'); P.rect(a + 3, b + 4, 2, 1, '#d79a6c'); P.rect(a, b + 7, 3, 2, '#3d4664'); P.rect(a + (k ? 0 : 1), b + 9, 1, 3, '#d79a6c'); P.rect(a + (k ? 2 : 1), b + 9, 1, 3, '#d79a6c'); P.rect(a + 4, b + 5, 1, 5, '#4a4a52'); P.rect(a + 4, b + 9, 5, 3, '#c8402f'); P.rect(a + 5, b + 8, 2, 1, '#4a4a52')
  P.rect(x + 13, y + 20, 2, 2, '#f0f0ea'); P.rect(x + 13, y + 23, 2, 1, '#f0f0ea')
  // her fingers round it
  P.rect(x + 16, y + 17, 5, 13, '#2f1a1e'); for (let q = 0; q < 4; q++) { P.rect(x + 16, y + 17 + q * 3, 4, 3, q % 2 ? '#c58f6a' : '#cf9a74'); P.rect(x + 16, y + 19 + q * 3, 4, 1, '#9a6a4e') } P.rect(x + 1, y + 24, 4, 7, '#2f1a1e'); P.rect(x + 1, y + 25, 3, 6, '#cf9a74')
}
// ---- out of the window: 214 x 88
const G = { sky: ['#cfdcdf', '#bcd6e4'], far: ['#b4c4c4', '#a9c4c0'], hedge: ['#6f8f6c', '#78a066'], cut: ['#8db266', '#9cc466'], cut2: ['#7da45c', '#8bb65a'], long: ['#5d8050', '#66904c'], longHi: ['#7a9c5c', '#88b05c'], wall: ['#d3c7b0', '#e2d5ba'], roof: ['#8a6a62', '#9a7468'], house: ['#a8b4ba', '#bccad0'] }
const WW = 214, WH = 88
class Outside {
  constructor(late, strivers) {
    this.late = late; const c = (this.c = soft(WW, WH)); this.g = c.getContext('2d'); this.P = new Pix(this.g); this.t = 0
    if (!late) { this.bryce = { p: CAST.bryce.make(true), cut: new Cut(84, 80, 73, { zoom: 0.68, x: 42, pitch: 8 }), x: 118, dir: 1, y: 74 }; this.crew = [this.bryce]; this.tess = this.tessCut() }
    else { // the nearest last; Bryce, whom we know, in front with his phone
      const ids = (strivers ?? ['rival', 'fund', 'vest', 'hand']).filter((id, i, l) => l.indexOf(id) === i), him = ids.includes('rival'), rest = ids.filter((id) => id !== 'rival').slice(0, him ? 8 : 9), all = [...rest, ...(him ? ['rival'] : [])], n = all.length, col = ['#5a86a8', '#d8a63c', '#7a9a4c', '#a8605a', '#6a6a8c', '#4f8f86', '#c0784a', '#8c6a9a', '#5c7a5a']
      this.crew = all.map((id, i) => { const near = n === 1 ? 1 : i / (n - 1), front = id === 'rival', zoom = front ? 0.68 : 0.44 + near * 0.2; return { id, front, p: front ? CAST.bryce.make(true) : mowing(() => someone(id), col[i % 9]), cut: new Cut(Math.round(130 * zoom), Math.round(126 * zoom), Math.round(114 * zoom), { zoom, x: 64 * zoom, pitch: 8 }), x: 80 + ((i * 4 + 1) % (n % 2 ? n : n + 1) + 0.5) / (n + 1) * 122, dir: hash(i, 22) > 0.5 ? 1 : -1, y: Math.round(54 + near * 27), speed: 0.7 + hash(i, 23) * 0.5 } })
    }
    this.base = this.ground()
  }
  tessCut() { // sitting up in bed in her uniform, arms folded, looking at the same thing
    const p = CAST.tess.make(); p.bust = true; const k = new Cut(40, 34, 0, { zoom: 1, pitch: 0 }), c = blank(); c.yaw = 20; c.face.lid = 1.25; c.face.browA = 2.7; c.face.brow = -0.5; c.face.mouth = { l: -1.4, r: -1.4 }
    for (const i of [0, 1]) { const s = i ? 1 : -1; c.arm[i] = { w: 1, at: (B, N) => ({ p: add(B.surface(N.chestH - 3, -s * 6, 2.6 - i), [0, i * 1.4, 0]), d: add([0, 0, 0], mul(B.chest.m[0], -s)), n: mul(B.chest.m[2], -1), pole: add(mul(B.chest.m[0], s), [0, -1, 0.4]), curl: 40 }) } }
    const b = k.f.bones(p.N, c), a = b.head.at([0, 8, 0]); k.r.X = 21 - a[0]; k.r.ground = 13 + a[1]; k.draw(p, c); return k
  }
  ground() {
    const L = this.late ? 1 : 0, c = soft(WW, WH), P = new Pix(c.getContext('2d')), q = (k) => G[k][L]
    P.rect(0, 0, WW, WH, q('sky')); for (let x = 60; x < WW; x += 13) P.rect(x, 26 - hash(x, 4) * 12, 14, 40, q('far'))
    P.rect(56, 38, WW, 10, q('hedge')); for (let x = 56; x < WW; x += 5) P.rect(x, 36 + (hash(x, 1) > 0.5 ? 0 : 1), 5, 3, q('hedge'))
    // Bryce's lawn, in stripes; late everybody's
    P.rect(56, 47, WW, WH, q('cut'))
    for (let k = -2; k < 16; k++) P.poly([[66 + k * 17, 47], [66 + k * 17 + 14, 47], [52 + k * 24 + 20, WH], [52 + k * 24, WH]], k % 2 ? q('cut') : q('cut2')); for (let k = -2; k < 16; k++) P.poly([[66 + k * 17 + 14, 47], [66 + k * 17 + 17, 47], [52 + k * 24 + 24, WH], [52 + k * 24 + 20, WH]], k % 2 ? q('cut') : q('cut2')); P.rect(56, 46, WW, 1, '#5f7f52')
    // his house and the garage: the machine that could do it stands under its cover
    P.rect(166, 6, 60, 44, q('wall')); P.poly([[160, 8], [172, -10], [230, -10], [230, 8]], q('roof')); P.rect(160, 7, 60, 2, '#6d524c'); P.rect(174, 18, 38, 32, '#5a5660'); P.rect(174, 18, 38, 4, '#e9e2d2'); P.rect(172, 16, 42, 2, '#efe8da'); P.rect(172, 18, 2, 32, '#efe8da'); P.rect(212, 18, 2, 32, '#efe8da')
    P.poly([[182, 50], [184, 41], [190, 37], [200, 37], [205, 41], [207, 50]], '#9aa3ae'); P.poly([[190, 37], [200, 37], [205, 41], [207, 50], [200, 50]], '#b4bcc6'); P.line(187, 40, 185, 49, '#808a96')
    // Tess's house on the near side
    P.rect(0, 0, 58, 66, q('house')); for (let y = 5; y < 64; y += 6) P.rect(0, y, 58, 1, L ? '#a9b8bf' : '#98a5ac'); P.rect(57, 0, 2, 67, '#77858c'); P.rect(0, 64, 58, 3, '#77858c'); P.rect(0, 67, 60, 22, q('cut2'))
    return c
  }
  tick(dt) {
    this.t += dt; const L = this.late ? 1 : 0, P = this.P, q = (k) => G[k][L]; this.g.drawImage(this.base, 0, 0)
    // her window
    P.rect(7, 7, 44, 38, '#efe9da'); if (!L) { P.rect(9, 9, 40, 34, '#f0d9a0'); P.rect(9, 9, 40, 5, '#e2c684'); P.rect(9, 30, 9, 13, '#d9cdb8'); this.g.drawImage(this.tess.c, 9, 9); P.rect(9, 38, 40, 5, '#8f7f9a'); P.rect(9, 38, 40, 1, '#ab9cb6') } else { P.rect(9, 9, 40, 34, '#7f95a0'); P.rect(9, 9, 15, 34, '#dcd3c2'); P.rect(34, 9, 15, 34, '#dcd3c2'); P.rect(20, 9, 1, 34, '#c3b8a6'); P.rect(38, 9, 1, 34, '#c3b8a6') }
    P.rect(5, 45, 48, 3, '#f6f0e2'); P.rect(5, 48, 48, 1, '#77858c')
    for (const m of this.crew) { // to and fro
      const speed = m.speed ?? 1, turnT = m.turn ?? 0; const beat = 1.15 / speed ** 0.5; m.p2 = ((m.p2 ?? hash(m.y)) + dt / beat) % 1; const lo = this.late ? 74 : 116, hi = this.late ? 200 : 168
      if (turnT > 0) { m.turn -= dt; if (m.turn <= 0) m.dir *= -1 } else { m.x += m.dir * (m.far ?? 20) * m.cut.r.zoom * dt / beat; if ((m.x > hi && m.dir > 0) || (m.x < lo && m.dir < 0)) m.turn = 0.7 }
      const ch = blank(); m.far = walk(ch, m.p2, 0.55, m.turn > 0 ? 0.35 : 1); MOW(ch); const a = m.turn > 0 ? smooth(1 - m.turn / 0.7) : 0, from = m.dir > 0 ? 80 : -80; ch.yaw = -30 + (m.dir > 0 ? mix(from, 280, a) : mix(from, -280, a)); ch.headYaw = m.dir > 0 ? -16 : 16; ch.face.mouth = { teeth: true }
      if (L && m.front) { ch.arm[1] = { w: 1, at: (B, N) => ({ p: add(B.sh[1], [0, 9, 0].map((v, k) => v + B.base[2][k] * 15)), d: [0, 1, 0], n: mul(B.base[2], -1), pole: add(mul(B.base[0], 1), [0, -1, 0]), curl: 40, prop: 'phone' }) }; ch.headPitch = -10 }
      const k = m.cut; if (this.crew.length < 6 || !m.drawn || (Math.floor(this.t * 12) + m.y) % 2) { k.draw(m.p, ch); m.drawn = true } P.rect(m.x - 9, m.y - 1, 20, 2, q('long')); this.g.drawImage(k.c, Math.round(m.x - k.r.X), Math.round(m.y - k.r.ground))
    }
    if (L) { P.rect(33, 51, 2, 36, '#2f1a1e'); P.rect(33, 51, 1, 36, '#b08a5c'); P.rect(12, 39, 43, 18, '#2f1a1e'); P.rect(13, 40, 41, 16, '#e9dfc6'); P.text('MAKE THEM', 16, 42, '#2f2a38', F3); P.text('WORK', 26, 49, '#2f2a38', F3) }
    // his own grass, knee-high, close to the window; late it is as short as the rest
    if (!L) { const sway = Math.floor(this.t * 2) % 4; for (let x = 0; x < 112; x++) { const edge = clamp((114 - x) / 34) ** 0.6, hh = 1 + (13 + hash(x, 2) * 12) * edge, y = WH - hh, lean = hash(x, 9) > 0.7 && sway > 1 ? 1 : 0; P.rect(x + lean, y, 1, 3, q('longHi')); P.rect(x, y + 2, 1, hh, hash(x, 5) > 0.45 ? q('long') : '#527248') }
      for (let k = 0; k < 13; k++) { const x = 4 + k * 8.2 + hash(k, 3) * 5, y = WH - 15 - hash(k, 7) * 11; if (hash(k, 8) > 0.35) { P.rect(x - 1, y, 3, 2, '#e8c33e'); P.rect(x, y - 1, 1, 1, '#f4dc74') } else { P.rect(x - 1, y - 1, 3, 3, '#e8e6da'); P.rect(x, y, 1, 1, '#c9c6b8') } P.rect(x, y + 2, 1, 4, '#6f8f52') } }
    return this.c
  }
}

// ---- the room -------------------------------------------------------------------------------------
const ROOM = [{ wall: '#8791a0', wall2: '#7d8796', dado: '#6b7484', floor: '#7d6a62', floor2: '#6e5c56', frame: '#d9d6cc', frame2: '#aaa9a6', cur: '#a86f62', cur2: '#8f5a50', cur3: '#bd8474', bed: '#6a4b40', bed2: '#7f5c4d', bed3: '#533a33' }, { wall: '#c9bda4', wall2: '#beb199', dado: '#a99a84', floor: '#a5826a', floor2: '#94725d', frame: '#f4eee0', frame2: '#cfc6b4', cur: '#c98472', cur2: '#ad6b5b', cur3: '#dc9d89', bed: '#8a6250', bed2: '#a37760', bed3: '#6b4a3e' }]
const WX = 140, WY = 12
export const signBoard = (P, x, y, front) => { P.rect(x - 1, y - 1, 68, 31, '#2f1a1e'); P.rect(x, y, 66, 29, front ? '#e9dfc6' : '#c2412f'); P.rect(x, y, 66, 2, front ? '#f7f0dc' : '#d75c46'); if (front) { P.text('MAKE THEM', x + 7, y + 5, '#2f2a38'); P.text('WORK', x + 22, y + 16, '#2f2a38') } else { P.text('EVERYTHING', x + 4, y + 5, '#f6ecd6'); P.text('MUST GO', x + 13, y + 16, '#f6ecd6') } }
function room(P, late, bare) {
  const R = ROOM[late ? 1 : 0]
  P.rect(-200, -200, 800, 380, R.wall); for (let x = -196; x < 600; x += 14) P.rect(x, -200, 6, 380, R.wall2); P.rect(-200, 176, 800, 4, R.dado); P.rect(-200, 180, 800, 200, R.floor); for (let y = 187; y < 380; y += 9) P.rect(-200, y, 800, 1, R.floor2); for (let k = 0; k < 40; k++) P.rect(-200 + k * 21 + (k % 3) * 6, 180 + (k % 4) * 9, 1, 8, R.floor2)
  if (bare) return
  // window with sill and curtains
  P.rect(WX - 6, WY - 6, WW + 12, WH + 11, '#3a3038'); P.rect(WX - 5, WY - 5, WW + 10, WH + 9, R.frame); P.rect(WX - 1, WY - 1, WW + 2, WH + 2, R.frame2); P.rect(WX - 9, WY + WH + 4, WW + 18, 4, R.frame); P.rect(WX - 9, WY + WH + 8, WW + 18, 1, '#3a3038')
}
function curtains(P, late) {
  const R = ROOM[late ? 1 : 0]; P.rect(WX - 22, WY - 11, WW + 44, 2, '#4a3c40')
  for (const [x, s] of [[WX - 19, 1], [WX + WW - 5, -1]]) for (let k = 0; k < 24; k++) { const f = [R.cur, R.cur, R.cur3, R.cur, R.cur2, R.cur2][k % 6]; P.rect(x + k, WY - 10, 1, WH + 26 + (k % 6 < 3 ? 1 : 0), f) }
}
function furniture(P, late) {
  const R = ROOM[late === true ? 1 : 0]
  // nightstand and clock
  P.rect(7, 147, 41, 44, '#2f1f22'); P.rect(8, 148, 39, 42, R.bed); P.rect(6, 145, 43, 4, '#2f1f22'); P.rect(7, 146, 41, 2, R.bed2); P.rect(12, 155, 31, 13, R.bed2); P.rect(12, 155, 31, 1, R.bed); P.rect(26, 160, 4, 2, '#d8b25c'); P.rect(12, 172, 31, 13, R.bed2); P.rect(26, 177, 4, 2, '#d8b25c'); P.rect(8, 189, 39, 1, R.bed3)
  P.rect(9, 129, 33, 17, '#1f1a22'); P.rect(10, 130, 31, 14, '#3a3440'); P.rect(12, 132, 27, 11, '#16141a'); const s = typeof late === 'string' ? late : late ? '11:40' : '7:00'; P.text(s, 12 + Math.ceil((27 - wide(s) + (s.length > 4 ? 2 : 0)) / 2) + (s.length > 4 ? -1 : 0), 134, '#f0604a')
  if (late === true) { P.rect(43, 143, 3, 2, '#e8a23c'); P.rect(47, 143, 3, 2, '#e8a23c'); P.rect(43, 143, 1, 1, '#f6c878') }
  // bed: head end, side, feet
  P.rect(54, 92, 10, 99, '#2f1f22'); P.rect(55, 93, 8, 97, R.bed); P.rect(55, 93, 2, 97, R.bed2); P.rect(53, 90, 12, 4, '#2f1f22'); P.rect(54, 91, 10, 2, R.bed2)
  P.rect(62, 150, 244, 24, late === true ? '#e6ddca' : '#b9bcc4'); P.rect(62, 172, 244, 12, '#2f1f22'); P.rect(62, 173, 244, 10, R.bed); P.rect(62, 173, 244, 2, R.bed2); P.rect(62, 184, 240, 7, late === true ? '#6f5345' : '#4d403f'); P.rect(300, 128, 9, 63, '#2f1f22'); P.rect(301, 129, 7, 61, R.bed); P.rect(301, 129, 2, 61, R.bed2)
}
const slippers = (P, x, y) => { for (const k of [0, 19]) { P.poly([[x + k - 1, y + 7], [x + k, y + 1], [x + k + 7, y - 2], [x + k + 13, y + 1], [x + k + 17, y + 5], [x + k + 17, y + 7]], '#2f1a1e'); P.poly([[x + k + 5, y + 5], [x + k + 6, y], [x + k + 9, y - 1], [x + k + 13, y + 2], [x + k + 16, y + 5]], '#8f5563'); P.rect(x + k + 8, y + 1, 1, 4, '#b57a80'); P.rect(x + k + 11, y + 2, 1, 3, '#b57a80'); P.rect(x + k + 1, y + 4, 5, 1, '#5b3440'); P.rect(x + k, y + 5, 17, 1, '#d9cdb4') } }

// blanket, sheet and pillow, in the room's own directions: x along the bed, y up, z to us. top(x): how high it lies
function bedding(f, { from, to, top, front = () => 13, sheet = 5, fold = 0.5, edge = 19.5, drop = 14, seed = 0 }) {
  const r = f.r, keep = [r.lie, r.at0]; r.lie = null
  const net = (part, a, b, step, lift, cut = 1) => { const rows = Math.round((b - a) / step) + 1, cols = 30, P = new Float32Array(rows * cols * 3)
    for (let i = 0; i < rows; i++) for (let c = 0; c < cols; c++) {
      const x = a + (b - a) * i / (rows - 1), s = c / (cols - 1) * cut, T = top(x) + lift, F = front(x), k = [[0, -12, 0], [0.1, -10.5, 0.62], [0.22, -5, 0.95], [0.32, 0, 1], [0.44, 5, 0.92], [0.55, F - 3.4, 0.62], [0.64, F, 0.2], [0.72, Math.max(F + 1.5, 16), 0.03], [0.8, edge, 0], [0.88, edge + 0.8, 0], [1, edge + 1, 0]]
      let z = curve(k.map((q) => [q[0], q[1]]), s), y = curve(k.map((q) => [q[0], q[2]]), s) * T; if (s > 0.8) y = -drop * (s - 0.8) / 0.2
      const w = fold * (Math.sin(x * 0.42 + s * 7 + seed) + 0.6 * Math.sin(x * 0.23 - s * 11 + 2 + seed)) * clamp((s - 0.12) * 5), hang = s > 0.78 ? Math.sin(x * 0.7 + Math.sin(x * 0.21) * 2 + seed) * 0.9 * fold * 2 : 0
      const q = (i * cols + c) * 3; P[q] = x; P[q + 1] = y + w * (s < 0.8 ? 1 : 0.3); P[q + 2] = z + lift * 0.6 + w * 0.7 + hang
    } r.net(P, rows, cols, false, part) }
  net(r.addPart('blanket', { mat: f.mat('blanket'), group: 'blanket', line: 0.8, noShadow: true, tones: [0.5, 0.93, 2], paint: (u, v) => { const a = (v * (to - from) / 9.5 + 50) % 1, b = (u * 6.2) % 1; return a < 0.16 || b < 0.13 ? { mat: f.mat('stripe') } : null }, inside: r.addPart('blanket in', { mat: f.mat('blanket'), group: 'blanket', bias: -0.5 }) }), from, to, 1.1, 0)
  if (sheet) net(r.addPart('sheet', { mat: f.mat('sheet'), group: 'sheet', line: 0.5, tones: [0.3, 0.7, 2], inside: r.addPart('sheet in', { mat: f.mat('sheet'), group: 'sheet', bias: -0.5 }) }), from - 1.2, from + sheet, 0.9, 0.9)
  ;[r.lie, r.at0] = keep
}
const pillow = (f, x, y, z, a, b, c, tip = 0, name = 'pillow') => { const r = f.r, keep = r.lie; r.lie = null; const m = tilt(tip), rings = []; for (let k = 0; k <= 12; k++) { const u = -1 + k / 6, q = Math.sqrt(Math.max(0.02, 1 - Math.abs(u) ** 3.4)); rings.push({ c: add([x, y, z], mul(m[0], u * a)), X: mul(m[1], -1), Z: [0, 0, 1], w: b * q * (1 + 0.06 * Math.sin(k * 2)), f: c * q, b: c * q, e: 2.4 }) } f.loft(r.addPart(name, { mat: f.mat('sheet'), group: name, line: 0.7, tones: [0.28, 0.72, 2] }), rings, 18); r.lie = keep }

// what hangs on the hook by the bed: his hoodie, what he wears over it, or her jacket
function hanging(what = 'hoodie') {
  const his = GEAR[what], hers = what === 'uniform', long = what === 'robe' || what === 'coat', Z = long ? 1.05 : 1.15, back = his || hers, p = hers ? CAST.tess.make() : hero(his ? 1 : 0, his ? { torso: what } : {}), k = new Cut(80, long ? 78 : 60, 0, { zoom: Z, pitch: 0 }), c = blank(); c.yaw = back ? -160 : -14; p.bust = true; const b = k.f.bones(p.N, c), a = b.at(p.N.neckH).o; k.r.X = 40 - a[0] * Z; k.r.ground = 6 + a[1] * Z
  p.N = { ...p.N, belly: 0, chestD: -2, back: -2, armOut: long ? 0.3 : 0.34, elbow: 0, shUp: -2.4 }; const g = back ? p.wear.top[p.wear.top.length - 1] : { ...p.wear.top[1], hood: 2.2, bag: 1.8 }; p.wear.top = [g]; p.wear.extra = []; k.draw(p, c)
  const keep = back ? [g.mat, g.ribMat, g.collarMat, 'button', 'cord', 'zip', 'braid'] : ['hoodie', 'string', 'stain']; for (let i = 0; i < k.r.idx.length; i++) if (k.r.idx[i] && !keep.includes(k.f.mats[(k.r.idx[i] - 1) >> 3])) k.d.data[i * 4 + 3] = 0; k.g.putImageData(k.d, 0, 0); return k.c
}
// Saturday, 7:00
export class First {
  constructor({ day = 0, clock = '7:00' } = {}) {
    this.clock = clock; this.out = new Outside(false); this.t = 0; this.back = null
    const p = (this.p = inWorkShirt(hero(day))); p.bust = true; p.hair = bedHair(false); p.N.oneEar = 1; p.N.ear = 1.15; p.wear.top = [{ ...workShirt, hem: -20, noSleeves: true }]; p.colours = { ...p.colours, ...all({ blanket: '#5f6f8c', stripe: '#8a5f6c', sheet: '#cdd2d8', bags: '#a4645a', iris: '#6a4226' }) }
    p.wear.extra = [{ draw: (f) => { pillow(f, -80.5, 1.5, 0, 14.5, 5.2, 14); bedding(f, { from: -69, to: 12, top: (x) => curve([[-70, 21], [-60, 23.5], [-48, 20], [-36, 19], [-22, 16], [-10, 13.5], [2, 10.5], [9, 10], [14, 1]], x), front: (x) => curve([[-70, 14], [-46, 14], [-30, 15], [-18, 17], [-6, 13], [14, 11]], x), fold: 0.28, sheet: 5 }) } }]
    this.hook = hanging()
    this.cut = new Cut(272, 104, 68, { zoom: 2.35, pitch: 14, x: 234 }); this.cut.r.lie = tilt(90); this.cut.r.at0 = [0, 10.5, 0]
  }
  tick(dt) {
    this.t += dt; const o = this.out.tick(dt), b = this.out.bryce, t = this.t, c = blank(), beat = t % 6.4
    // he cannot help following the mower with his eyes
    c.face.gx = clamp((b.x - 146) / 26, -1, 1) * 0.2 + 0.1; c.face.gy = clamp((b.x - 146) / 32, -1, 1) * -1; c.yaw = -34; c.headYaw = 0; c.headRoll = -6; c.headPitch = -4
    c.face.fury = 1; c.face.lid = beat > 5.2 && beat < 5.35 ? 0.2 : 1.85 - (Math.floor(t * 9) % 23 === 0 ? 0.35 : 0); c.face.brow = -0.1; c.face.browA = 1.4; c.face.mouth = beat > 1.4 && beat < 5 ? { open: 1, teeth: true, grit: true, l: -0.5, r: -0.5, w: 1 } : { l: -1.0, r: -1.0, w: 0.95 }
    const pull = beat > 1.4 && beat < 5 ? 1 : 0
    for (const i of [0, 1]) c.arm[i] = { w: 1, at: () => ({ p: [i ? 5.4 : -4.4, 71.4 - i * 1.0 + pull * 0.9, 15.8], d: [i ? -0.2 : 0.2, -1, 0.1], n: [0, 0, -1], pole: [i ? 0.1 : -0.1, -1, -0.5], curl: 112, thumb: 0.2 }) }
    const key = [Math.round(c.face.gy * 4), c.face.lid, pull].join(); if (key !== this.key) { this.key = key; this.cut.draw(this.p, c) }
    this.o = o
  }
  paint(ctx, w, h) {
    const x = Math.round((w - SW) / 2), y = Math.round((h - SH) / 2), P = new Pix(ctx, x, y); room(P, false); ctx.drawImage(this.o, x + WX, y + WY); curtains(P, false)
    P.rect(25, 40, 5, 4, '#4a3c40'); ctx.drawImage(this.hook, x - 13, y + 37); furniture(P, false); P.rect(341, 118, 3, 70, '#2f1a1e'); P.rect(342, 118, 1, 70, '#b08a5c'); signBoard(P, 308, 92, false); slippers(P, 226, 190)
    ctx.drawImage(this.cut.c, x + 38, y + 84); tag(P, 122, 143)
  }
}

// Saturday, 11:40
export class Last {
  constructor({ day = 1, gear = { torso: 'jacket' }, strivers = null } = {}) {
    this.out = new Outside(true, strivers); this.t = 0; const Z = 1.95
    const d = (this.doug = hero(day)); d.bust = true; if (day > 0.7) d.hair = bedHair(true); d.wear.top = [{ ...hero(day).wear.top[0], skip: false, hem: 3, off: 0.9, loose: 0.2, hang: 0.3, noSleeves: false, sleeve: 0.36 }]; d.wear.extra = []
    const t = (this.tess = CAST.tess.make()); t.bust = true; t.wear.top = [{ name: 'sleep', mat: 'sleep', off: 0.5, loose: 0.9, hang: 0.6, bag: 0.6, hem: 5, flare: 0, sleeve: 0.4, neckDrop: 2, detail: (f, N, B, g, ch) => { for (const h of [N.chestH + 1.5, N.chestH - 2.5, N.chestH - 6.5]) f.r.stroke(Array.from({ length: 9 }, (_, i) => f.onTop(N, B, g, h, -72 + i * 18, ch)), f.code('sleepLine', 2), 2, 'sleep') } }]; t.colours = { ...t.colours, ...all({ sleep: '#d9b7a6', sleepLine: '#b56a5c' }) }
    this.a = new Cut(150, 140, 120, { zoom: Z, pitch: 6, x: 100 }); this.a.r.lie = tilt(20); this.b = new Cut(170, 140, 120, { zoom: Z, pitch: 6, x: 96 }); this.b.r.lie = tilt(30); this.a.r.at0 = [0, -43, 0]; this.b.r.at0 = [0, -40, 0]
    for (const k of [this.a, this.b]) { const o = k.r, h = k === this.a ? 42 : 39, m = o.lie; o.at0 = [-(m[1][0] * h), -(m[1][1] * h), 0] } // they sit: the hips stay where they are
    const cols = all({ blanket: '#7d8fae', stripe: '#b8707a', sheet: '#f2ead8' }), top = (x) => curve([[-14, 8], [-4, 10], [4, 11.5], [16, 11], [28, 15], [37, 19.5], [46, 14], [58, 9.5], [72, 9], [80, 9.5], [85, 1]], x)
    this.bed = new Cut(270, 104, 58, { zoom: Z, pitch: 14, x: 60 }).things(cols, (f) => bedding(f, { from: -11, to: 84, top, front: (x) => curve([[0, 15], [30, 16], [40, 17], [84, 12]], x), fold: 0.7, sheet: 5, drop: 15, seed: 2 }))
    this.pil = new Cut(120, 110, 100, { zoom: Z, pitch: 6, x: 40 }).things(cols, (f) => { pillow(f, 4, 26, -6, 15, 6, 13, 62, 'p1'); pillow(f, 14, 12, 2, 15, 6, 13, 50, 'p2') })
    this.coat = hanging(gear.torso ?? 'hoodie'); this.jacket = hanging('uniform')
  }
  tick(dt) {
    this.t += dt; this.o = this.out.tick(dt); const t = this.t, beat = t % 7.2, laugh = beat < 3.4, bob = laugh ? (Math.floor(t * 7) % 2 ? 1 : 0) : 0, key = [laugh, bob, beat > 5 && beat < 5.17, beat > 4.6].join(); if (key === this.key) return; this.key = key
    const blink = beat > 5 && beat < 5.17, c = blank(), q = blank(), mouth = (w) => (laugh ? { open: 2.1 + bob * 0.5, teeth: true, l: 1.3, r: 1.3, w } : { l: 1.5, r: 1.7, w })
    // he: leaning back, one arm behind her
    c.yaw = 20; c.headYaw = -30; c.headPitch = 10 - bob * 2; c.headRoll = -8; c.face.laugh = 1; c.face.lid = laugh ? 0 : blink ? 0 : 0.62; c.face.brow = laugh ? 0.9 : 0.3; c.face.browA = -0.7; c.face.mouth = mouth(1.05); c.face.gx = 0.6; c.face.gy = -0.6; for (const i of [0, 1]) c.sh[i].up = bob * 0.8
    c.arm[1] = { w: 1, at: (B) => ({ p: add(B.sh[1], add(mul(B.base[0], 9), [0, -16, -6])), d: [0, -1, 0], n: [0, 0, 1], pole: [1, 0, -1], curl: 30 }) }
    c.arm[0] = { w: 1, at: (B) => ({ p: add(B.sh[0], add(mul(B.base[0], -12), [0, -16, 0])), d: [0, -1, 0], n: [0, 0, -1], pole: mul(B.base[0], -1), curl: 30 }) }
    // she: against his shoulder, one hand flat on his chest
    q.yaw = 14; q.headYaw = -14; q.headRoll = 14 + bob * 2; q.headPitch = laugh ? -2 - bob * 3 : 9; q.face.laugh = 1; q.face.lid = laugh ? 0 : blink ? 0 : 0.66; q.face.brow = 0.8; q.face.browA = -0.5; q.face.mouth = mouth(1.1); q.face.gx = 0.5; q.face.gy = -0.4; for (const i of [0, 1]) q.sh[i].up = (1 - bob) * 0.7
    q.arm[0] = { w: 1, at: (B, N) => ({ p: add(B.surface(N.waistH + 2, -6, 5), [0, 0, 0]), d: add(mul(B.chest.m[0], 0.9), mul(B.chest.m[1], 0.2)), n: mul(B.chest.m[2], -1), pole: add(mul(B.chest.m[0], -1), [0, -1, 0]), curl: 40 }) }
    q.arm[1] = { w: 1, at: (B, N) => ({ p: add(B.chest.o, add(mul(B.chest.m[2], 13), add(mul(B.chest.m[0], 7), mul(B.chest.m[1], -2)))), d: add(mul(B.chest.m[1], 0.9), mul(B.chest.m[2], 0.2)), n: add(mul(B.chest.m[2], -1), mul(B.chest.m[0], -0.35)), pole: add(mul(B.chest.m[0], 1), mul(B.chest.m[1], -1)), curl: 60, thumb: 0.4 }) }
    this.a.draw(this.doug, c); this.b.draw(this.tess, q)
    const p = this.a.f.onTop(this.doug.N, this.a.f.B, this.doug.wear.top[0], this.doug.N.chestH - 1, 4, c, 0.5); this.at = [Math.round(this.a.r.sx(p)), Math.round(this.a.r.sy(p))]; const u = this.b.f.B.arm[1].wrist; if (!this.ph) this.ph = [Math.round(this.b.r.sx(u)), Math.round(this.b.r.sy(u))]
  }
  paint(ctx, w, h) {
    const x = Math.round((w - SW) / 2), y = Math.round((h - SH) / 2), P = new Pix(ctx, x, y), A = [20, 24], B = [82, 36]; room(P, true); ctx.drawImage(this.o, x + WX, y + WY); curtains(P, true)
    P.rect(25, 30, 5, 4, '#4a3c40'); ctx.drawImage(this.coat, x - 13, y + 27); P.rect(73, 36, 5, 4, '#4a3c40'); ctx.drawImage(this.jacket, x + 36, y + 33); furniture(P, true); slippers(P, 226, 190)
    ctx.drawImage(this.pil.c, x + 40, y + 48); ctx.drawImage(this.a.c, x + A[0], y + A[1]); tagOn(P, A[0] + this.at[0] - 14, A[1] + this.at[1] + 1); ctx.drawImage(this.b.c, x + B[0], y + B[1]); reel(P, B[0] + this.ph[0] - 9, B[1] + this.ph[1] - 28, this.t); ctx.drawImage(this.bed.c, x + 66, y + 92)
  }
}

// She picks up the tag: the first day, large, and beside it the man he is.
export class Tag {
  constructor({ day = 1 } = {}) {
    this.t = 0; this.photo = photoOf(3.9, 118, 112); const d = (this.doug = hero(day)); d.bust = true; if (day > 0.7) d.hair = bedHair(true); d.wear.top = [{ ...hero(day).wear.top[0], skip: false, hem: 3, off: 0.9, loose: 0.2, hang: 0.3, noSleeves: false, sleeve: 0.36 }]; d.wear.extra = []
    this.k = new Cut(190, 190, 0, { zoom: 4.3, pitch: 2 }); this.k.r.lie = tilt(9)
  }
  tick(dt) {
    this.t += dt; const t = this.t, looks = t > 1.2 && t < 5.4, blink = (t % 4.1) < 0.15, smile = t > 3.6, c = blank(); c.yaw = -8; c.headYaw = looks ? -26 : -12; c.headPitch = looks ? 4 : 0; c.headRoll = -4; c.face.lid = blink ? 0.1 : 0.9; c.face.gx = looks ? -0.8 : 0; c.face.gy = looks ? -0.3 : 0; c.face.brow = looks ? 0.5 : 0.2; c.face.browA = -0.4; c.face.mouth = smile ? { l: 1.1, r: 1.4 } : { l: 0.2, r: 0.5 }
    const key = [looks, blink, smile].join(); if (key === this.key) return; this.key = key; const r = this.k.r; r.X = 0; r.ground = 0
    if (!this.set) { const b = this.k.f.bones(this.doug.N, c), a = b.head.at([0, 4, 0]); this.set = [100 - r.sx(a), 84 - r.sy(a)] } [r.X, r.ground] = this.set; this.k.draw(this.doug, c)
  }
  paint(ctx, w, h) {
    const x = Math.round((w - SW) / 2), y = Math.round((h - SH) / 2), P = new Pix(ctx, x, y); room(P, true, true)
    // the pillow behind him
    P.poly([[176, 60], [196, 40], [330, 34], [372, 52], [380, 203], [170, 203], [168, 100]], '#2f1a1e'); P.poly([[178, 61], [197, 42], [329, 36], [370, 53], [378, 203], [172, 203], [170, 100]], '#e6ddca'); P.poly([[178, 61], [186, 100], [182, 203], [172, 203], [170, 100]], '#cfc6b4')
    ctx.drawImage(this.k.c, x + 186, y + 13)
    // the tag, as she holds it
    const X = 18, Y = 22; P.rect(X + 54, Y - 14, 16, 16, '#2f1a1e'); P.rect(X + 55, Y - 13, 14, 14, '#8d8f98'); P.rect(X + 57, Y - 11, 10, 3, '#c9cad0'); P.rect(X - 1, Y - 1, 128, 162, '#2f1a1e'); P.rect(X, Y, 126, 160, '#efe8d6'); P.rect(X, Y, 126, 22, '#b8483a'); P.rect(X, Y, 126, 2, '#d0604e'); P.text('TRAINEE', X + 22, Y + 4, '#f6efdf', F5, 2)
    ctx.drawImage(this.photo, x + X + 4, y + Y + 26); P.rect(X + 4, Y + 142, 80, 3, '#8b8378'); P.rect(X + 4, Y + 149, 58, 3, '#a9a194'); P.rect(X, Y + 158, 126, 2, '#d5ccb8')
    if (this.t > 2.2) this.say(P, 28, 176, "WHO'S THIS?"); if (this.t > 4.2) this.say(P, 236, 176, 'THE TRAINEE.')
  }
  say(P, x, y, s) { const n = wide(s) + 12; P.rect(x - 1, y - 1, n + 2, 17, '#2f1a1e'); P.rect(x, y, n, 15, '#f6ecd6'); P.text(s, x + 6, y + 4, '#2f2a38') }
}

// The night bus between two cities, seen from the next lane: he at his window, she at the wheel.
export class Bus {
  constructor({ day = 0, gear = {}, tess = true } = {}) {
    this.t = 0; const Z = 1.9, p = (this.p = hero(day, gear)); p.bust = true; p.colours = { ...p.colours }; this.day = day
    this.k = new Cut(104, 100, 0, { zoom: Z, pitch: 0 }); if (tess) { this.q = CAST.tess.make(); this.q.bust = true; this.d = new Cut(92, 100, 0, { zoom: Z, pitch: 0 }) }
  }
  tick(dt) {
    this.t += dt; const t = this.t, asleep = t % 14 > 6 && t % 14 < 13, nod = Math.sin(t * 0.8), blink = t % 3.7 < 0.15, c = blank()
    c.yaw = 28; c.headYaw = asleep ? -8 : -24; c.headRoll = asleep ? -14 : -4; c.headPitch = asleep ? 12 + nod * 3 : 2; c.face.lid = asleep ? -1 : blink ? -1 : 0.8; c.face.gx = asleep ? 0 : -0.5; c.face.mouth = asleep ? { open: 0.9, w: 0.5 } : {}
    const key = [asleep, blink, Math.round(nod * 1.4)].join(); if (key !== this.key) { this.key = key; seat(this.k, this.p, c, 50, 48) }
    if (this.q) { const q = blank(), turn = Math.round(Math.sin(t * 0.9) * 2), look = t % 9 > 7.6; q.yaw = 46; q.headYaw = look ? -40 : 6; q.headPitch = -2; q.face.lid = t % 4.3 < 0.15 ? -1 : 0.95; q.face.gx = look ? -0.6 : 0.4; q.face.mouth = look ? { l: 0.9, r: 0.9 } : {}; for (const i of [0, 1]) { const s = i ? 1 : -1; q.arm[i] = { w: 1, at: (B) => ({ p: add(B.sh[i], [0, 0, 0].map((_, k) => B.base[2][k] * 20 - B.base[0][k] * s * 2 + [0, -9 + turn * s * 0.8, 0][k])), d: add(B.base[2], [0, 0.5, 0]), n: [0, -1, 0], pole: [0, -1, 0], curl: 90 }) } }
      const kq = [turn, look, q.face.lid > 0].join(); if (kq !== this.kq) { this.kq = kq; seat(this.d, this.q, q, 38, 52) } }
  }
  paint(ctx, w, h) {
    const x = Math.round((w - SW) / 2), y = Math.round((h - SH) / 2), P = new Pix(ctx, x, y), t = this.t, jolt = t % 5.3 < 0.17 ? 1 : 0, Q = new Pix(ctx, x, y + jolt), A = '#241f2a'
    // the road at night and what goes by behind
    P.rect(-300, -200, 1000, 400, '#1d2333'); for (let k = -4; k < 26; k++) { const q = ((k * 41 - t * 26) % 820 + 820) % 820 - 220; P.rect(q, 6 + hash(k, 2) * 18, 30, 80, hash(k, 4) > 0.5 ? '#262d40' : '#222839'); if (hash(k, 5) > 0.55) P.rect(q + 8, 20 + hash(k, 6) * 10, 3, 4, '#a08d5c') }
    P.rect(-300, 178, 1000, 220, '#33323c'); P.rect(-300, 178, 1000, 2, '#45434e'); for (let k = -3; k < 9; k++) P.rect(k * 90 - (t * 190) % 90, 194, 42, 3, '#8c8878')
    // the bus
    Q.rect(-300, 21, 662, 152, A); Q.rect(-300, 23, 660, 148, '#b98f3f'); Q.rect(-300, 23, 660, 7, '#d9b25e'); Q.rect(-300, 118, 660, 6, '#8c4a3c'); Q.rect(-300, 124, 660, 47, '#9c7734'); Q.rect(-300, 160, 660, 2, '#7c5d2a'); Q.rect(360, 40, 3, 120, A)
    const pane = (a, n) => { Q.rect(a - 3, 33, n + 6, 80, A); Q.rect(a, 36, n, 74, '#49566a'); Q.rect(a, 36, n, 9, '#3b4659'); Q.rect(a, 84, n, 26, '#6a5148'); Q.rect(a, 84, n, 2, '#83665a') }
    const W = [[-190, 92], [-88, 92], [14, 92], [116, 104]]; for (const [a, n] of W) pane(a, n); pane(262, 92)
    Q.rect(236, 33, 20, 128, A); Q.rect(238, 36, 16, 122, '#49566a'); Q.rect(246, 36, 1, 122, A); for (const [a, n] of W) { Q.rect(a + n - 30, 74, 26, 36, '#7a4a44'); Q.rect(a + n - 30, 74, 26, 3, '#95605a') }
    clip(ctx, this.k.c, x + 116, y + 34 + jolt, x + 116, y + 36 + jolt, 104, 74); if (this.q) { clip(ctx, this.d.c, x + 262, y + 30 + jolt, x + 262, y + 36 + jolt, 92, 74); Q.rect(338, 86, 3, 24, A); Q.line(330, 84, 346, 96, A); Q.line(331, 84, 347, 96, A) }
    // the glass gives back a little of the night
    for (const [a, n] of [...W, [262, 92]]) { ctx.fillStyle = 'rgba(160,184,210,0.16)'; for (let r = 0; r < 74; r++) { const q = a + n - 18 - Math.floor(r / 3); if (q >= a) ctx.fillRect(x + q, y + 36 + r + jolt, 9, 1) } const s = ((-t * 150 + a * 0.4) % 420 + 420) % 420 - 60; ctx.fillStyle = 'rgba(236,206,140,0.22)'; if (s > 0 && s < n - 8) ctx.fillRect(x + a + s, y + 36 + jolt, 8, 74) }
    for (const q of [40, 300]) { Q.rect(q - 22, 148, 48, 25, A); P.disc(q + 2, 172, 18, A); P.disc(q + 2, 172, 15, '#3b3842'); P.disc(q + 2, 172, 7, '#8f8a86'); const a = t * 9; P.rect(q + 1 + Math.cos(a) * 4, 171 + Math.sin(a) * 4, 2, 2, A) } Q.rect(352, 134, 8, 9, '#f0e2b0')
  }
}
// head and shoulders of somebody, the head at a given place of the cut
function seat(k, p, c, hx, hy) { const r = k.r; r.X = 0; r.ground = 0; if (!k.at) { const a = k.f.bones(p.N, c).head.at([0, 9, 0]); k.at = [hx - r.sx(a), hy - r.sy(a)] } [r.X, r.ground] = k.at; k.draw(p, c) }
function clip(ctx, src, x, y, cx, cy, cw, ch) { for (let q = 0; q < src.height; q++) for (let p = 0; p < src.width; p++) { const X = x + p, Y = y + q, i = (q * src.width + p) * 4; if (src.data[i + 3] < 128 || X < cx || Y < cy || X >= cx + cw || Y >= cy + ch || X < 0 || Y < 0 || X >= ctx.width || Y >= ctx.height) continue; const k = (Y * ctx.width + X) * 4; ctx.data[k] = src.data[i]; ctx.data[k + 1] = src.data[i + 1]; ctx.data[k + 2] = src.data[i + 2]; ctx.data[k + 3] = 255 } }

// The run is lost: five in the morning, he is up, with a smoothie, filming himself. Bryce has seen the light.
export class Lost {
  constructor({ day = 0.3, gear = {} } = {}) {
    this.t = 0; const p = (this.p = hero(day, gear)); p.colours = { ...p.colours, ...all({ smoothie: '#8fb552', cupGlass: '#cfe0d8' }) }; this.k = new Cut(190, 196, 188, { zoom: 1.72, pitch: 5, x: 84 }); this.b = new Cut(84, 80, 73, { zoom: 0.68, x: 42, pitch: 8 }); this.bryce = CAST.bryce.make(); this.bed = null
    const cols = all({ blanket: '#4c566e', stripe: '#6a4c5a', sheet: '#a9b0bc' }); this.cover = new Cut(262, 104, 68, { zoom: 2.1, pitch: 14, x: 224 }).things(cols, (f) => { pillow(f, -84, 1.5, 0, 14.5, 5.2, 14); bedding(f, { from: -58, to: 14, top: (x) => curve([[-58, 5], [-48, 9], [-38, 4], [-24, 7], [-10, 3.4], [14, 1]], x), fold: 1.1, sheet: 7, seed: 4 }) })
  }
  tick(dt) {
    this.t += dt; const t = this.t, sip = t % 7 > 5 && t % 7 < 6.4, blink = t % 3.1 < 0.15, k = Math.floor(t * 1.5) % 2, c = blank(); c.noSign = true; c.yaw = 2; c.headYaw = 14; c.headPitch = -5; c.headRoll = 4
    c.arm[1] = { w: 1, at: (B) => ({ p: add(B.sh[1], add(mul(B.base[0], 15), add(mul(B.base[2], 13), [0, 9 + k * 0.5, 0]))), d: add([0, 1, 0], mul(B.base[0], -0.1)), n: add(mul(B.base[2], 0.9), mul(B.base[0], 0.5)), pole: [0.4, -1, 0], curl: 40, prop: 'phone' }) }
    c.arm[0] = sip ? { w: 1, at: (B) => ({ p: B.head.at([-3.6, -1.6, 12]), d: mixV(B.head.m[0], B.head.m[1], 0.5), n: B.head.m[0], pole: [-1, -0.8, 0], curl: 60 }) } : { w: 1, at: (B) => ({ p: add(B.sh[0], add(mul(B.base[2], 15), [-3, -8, 0])), d: add(mul(B.base[2], 0.8), [0.3, 0.5, 0]), n: B.base[0], pole: [-0.6, -1, -0.3], curl: 60 }) }
    c.face.lid = blink ? -1 : 1.5; c.face.brow = 1; c.face.browA = -1.6; c.face.gx = 0.5; c.face.mouth = sip ? { w: 0.6 } : { teeth: true, open: 0.9, grit: true, l: 0.9, r: 0.9 }
    c.hold = (f, N, B) => { const g = add(B.arm[0].wrist, mul(B.arm[0].hand.d, 3.2 * N.handS)), q = add(g, [0.4, -3, 1]); f.tube(f.r.addPart('smoothie', { mat: f.mat('smoothie'), group: 'smoothie', line: 0.3 }), [[q, 1.9], [add(q, [0, 6.4, 0]), 2.4]], [0, 0, 1], { cols: 10 }); f.tube(f.r.addPart('rim', { mat: f.mat('cupGlass'), group: 'rim', line: 0.3 }), [[add(q, [0, 6.4, 0]), 2.5], [add(q, [0, 8.4, 0]), 2.6]], [0, 0, 1], { cols: 10 }) }
    const key = [sip, blink, k].join(); if (key !== this.key) { this.key = key; this.k.draw(this.p, c) }
    const b = blank(); cheers(b, t); b.yaw = -44; this.b.draw(this.bryce, b)
  }
  paint(ctx, w, h) {
    const x = Math.round((w - SW) / 2), y = Math.round((h - SH) / 2), P = new Pix(ctx, x, y), O = new Pix(ctx, x + WX, y + WY); room(P, false)
    O.rect(0, 0, WW, WH, '#39425c'); for (let q = 60; q < WW; q += 13) O.rect(q, 26 - hash(q, 4) * 12, 14 > WW - q ? WW - q : 14, 40, '#2f374e'); O.rect(0, 38, WW, 50, '#2b3a40'); O.rect(0, 46, WW, 42, '#36503f'); for (let q = 0; q < 9; q++) O.poly([[66 + q * 17, 47], [74 + q * 17, 47], [64 + q * 19, WH], [54 + q * 19, WH]].map(([a, b]) => [Math.min(a, WW), b]), '#3d5a45'); O.rect(166, 6, 48, 44, '#5a5c68'); O.rect(174, 18, 38, 32, '#e8cf8e'); O.rect(174, 18, 38, 3, '#cbb274'); O.rect(166, 6, 48, 2, '#454654'); O.rect(0, 0, 58, 66, '#4a566a'); O.rect(7, 7, 44, 38, '#6a7488'); O.rect(9, 9, 40, 34, '#2f3950'); O.rect(9, 9, 15, 34, '#59627a'); O.rect(34, 9, 15, 34, '#59627a')
    O.rect(143, 76, 26, 2, '#2c4636'); ctx.drawImage(this.b.c, x + WX + 114, y + WY + 4); for (let q = 0; q < 58; q++) O.rect(q * 2, WH - 6 - hash(q, 2) * 13, 2, 22, q % 3 ? '#2c4636' : '#33503c'); O.rect(0, WH, WW, 24, ROOM[0].frame); O.rect(0, WH + 1, WW, 40, ROOM[0].frame); P.rect(WX - 9, WY + WH + 4, WW + 18, 4, ROOM[0].frame); P.rect(WX - 9, WY + WH + 8, WW + 18, 1, '#3a3038'); P.rect(-200, WY + WH + 9, 800, 67, ROOM[0].wall); for (let q = -196; q < 600; q += 14) P.rect(q, WY + WH + 9, 6, 67, ROOM[0].wall2)
    curtains(P, false); furniture(P, '5:00'); ctx.drawImage(this.cover.c, x + 38, y + 84); P.rect(341, 118, 3, 70, '#2f1a1e'); P.rect(342, 118, 1, 70, '#b08a5c'); signBoard(P, 308, 92, false)
    ctx.drawImage(this.k.c, x + 128, y + 9)
  }
}

// A motel, ten past six in the evening: he gets up, she comes off her shift. For one moment they are in the same room.
const PASS = { meet: 3.9, stop: 1.15, end: 11 }
// where each stops: between them there is room for two hands and air before his nose, and his neck hangs far out on the first days (tools/meet.mjs)
const STOPS = (style) => { const more = mix(18, 13, style); return { his: 157.4 - more / 2, hers: 215.5 + more / 2 } }
export class Pass {
  constructor({ day = 0.4, gear = {}, lanyards = [] } = {}) {
    this.t = 0; const Z = 1.5; this.day = day; this.p = hero(day, gear, false, undefined, null, cardsOf(lanyards)); this.q = CAST.tess.make(); this.a = new Cut(150, 190, 172, { zoom: Z, pitch: 5, x: 75 }); this.b = new Cut(190, 190, 172, { zoom: Z, pitch: 5, x: 95 }); this.p.colours = { ...this.p.colours, ...all({ cup: '#ece4d2', lid: '#8a5f4a' }) }
  }
  tick(dt) {
    this.t += dt; const t = Math.min(this.t, PASS.end), { meet, stop } = PASS, style = smooth(this.day), { his, hers } = STOPS(style), he = blank(), she = blank(), on = t > meet && t < meet + stop, k = smooth((t - meet) / 0.25) * smooth((meet + stop - t) / 0.3)
    // he: sits up on the bed's edge, yawns, gets up, and goes out of the door
    const up = smooth((t - 1.3) / 0.7), gone = Math.max(0, t - meet - stop), goes = t > 2 && !on; let x = 108; if (t > 2) x += (Math.min(t, meet) - 2) * (his - 108) / (meet - 2); x += gone * (359.7 - his) / (PASS.end - meet - stop); this.hx = x
    if (goes) walk(he, (t * 1.05) % 1, style, Math.min(1, smooth((t - 2) / 0.3), t < meet ? smooth((meet - t) / 0.25) : smooth(gone / 0.3))); if (up < 1) { SITS(he, 1 - up); he.chair = null; he.foot[0].z += 8 * (1 - up); he.foot[1].z += 9 * (1 - up) } he.noSign = true
    if (t < 1.4) { he.face.mouth = { open: 3, w: 0.8, teeth: true }; he.face.lid = -1; he.headPitch -= 12 } else he.face.lid = 0.75
    he.arm[0] = { w: k, at: (B) => ({ p: add(B.sh[0], add(mul(B.base[2], 24.5), [0, 7, 0])), d: add([0, 1, 0], mul(B.base[2], 0.25)), n: B.base[2], pole: [-0.4, -1, 0], curl: 6, thumb: 0.8 }) }; he.neckF -= 34 * (1 - style) * k; if (on) { he.yaw = 42; he.headYaw = 0; he.face.mouth = { l: 0.7, r: 0.9 } }
    // she: in through the door, slowly, past him, and onto the bed as she is
    const lies = smooth((t - 8.2) / 0.55), sx = 338 - Math.min(t, meet) * (338 - hers) / meet - gone * (hers - 130) / (8.2 - meet - stop); this.sx2 = Math.max(sx, 126); const steps = !on && sx > 126; if (steps) walk(she, (t * 0.92 + 0.3) % 1, 0.25, t < meet ? smooth((meet - t) / 0.25) : smooth(gone / 0.3)); she.yaw = -108; she.bend += 5; she.headPitch += 6; she.face.lid = 0.6
    she.arm[1] = { w: k, at: (B) => ({ p: add(B.sh[1], add(mul(B.base[2], 20), [0, 9, 0])), d: add([0, 1, 0], mul(B.base[2], 0.25)), n: B.base[2], pole: [0.4, -1, 0], curl: 6, thumb: 0.8 }) }; if (on) { she.yaw = -96; she.headYaw = 14; she.headPitch = 0; she.face.mouth = { l: 0.9, r: 0.7 } }
    if (lies > 0) { she.yaw = -108 - 12 * lies; she.lie = 90 * lies; she.face.lid = -1; she.headYaw = 30 * lies; for (const i of [0, 1]) { she.foot[i].z -= i * 5; she.arm[i] = { w: lies, at: (B) => ({ p: add(B.sh[i], add(mul(B.base[2], 9), [0, 16, 0])), d: [0, 1, 0.1], n: B.base[2], pole: [i ? 1 : -1, 0, 0], curl: 20 }) } } }
    this.lies = lies; this.a.draw(this.p, he); this.b.draw(this.q, she); this.late = t
  }
  paint(ctx, w, h) {
    const x = Math.round((w - SW) / 2), y = Math.round((h - SH) / 2), P = new Pix(ctx, x, y), D = '#2f1f22', wall = '#a08a78', wall2 = '#988270'
    P.rect(-300, -200, 1000, 382, wall); for (let q = -298; q < 700; q += 18) P.rect(q, -200, 9, 382, wall2); P.rect(-300, 116, 1000, 66, '#7c6558'); P.rect(-300, 114, 1000, 3, '#5f4a42'); for (let q = -300; q < 700; q += 26) P.rect(q, 118, 1, 60, '#6d574c'); P.rect(-300, 178, 1000, 5, '#5f4a42'); P.rect(-300, 183, 1000, 200, '#6a5a66'); for (let q = -300; q < 700; q += 12) P.rect(q, 186 + (q / 12 & 1) * 6, 6, 1, '#5d4e5a')
    // the open door, the evening, the bus
    P.rect(303, 30, 66, 153, D); P.rect(306, 33, 60, 150, '#6f86a8'); P.rect(306, 100, 60, 83, '#5a6a7a'); P.rect(306, 84, 60, 72, D); P.rect(306, 86, 60, 68, '#b98f3f'); P.rect(306, 86, 60, 4, '#d9b25e'); P.rect(312, 95, 22, 24, D); P.rect(313, 96, 20, 22, '#e8cf8e'); P.rect(340, 95, 22, 24, D); P.rect(341, 96, 20, 22, '#e8cf8e'); P.rect(306, 128, 60, 4, '#8c4a3c'); P.disc(346, 156, 9, D); P.disc(346, 156, 6, '#5a5660'); P.rect(306, 164, 60, 19, '#4a4a54'); P.rect(369, 24, 34, 160, D); P.rect(371, 27, 30, 156, '#8a5a44'); P.rect(375, 34, 20, 50, '#7a4d3a'); P.rect(375, 94, 20, 78, '#7a4d3a'); P.rect(374, 106, 3, 3, '#d8b25c')
    // clock, picture of a lake, lamp
    P.disc(262, 40, 11, D); P.disc(262, 40, 9, '#efe8d8'); P.line(262, 40, 262, 46, D); P.line(262, 40, 266, 38, D); P.rect(120, 34, 62, 42, D); P.rect(122, 36, 58, 38, '#c9a566'); P.rect(125, 39, 52, 32, '#a9c3c8'); P.poly([[125, 60], [140, 46], [152, 58], [164, 50], [177, 60]], '#7a9a8a'); P.rect(125, 60, 52, 11, '#6f9ab0')
    // the bed
    P.rect(4, 84, 10, 98, D); P.rect(5, 85, 8, 96, '#7a5242'); P.rect(3, 82, 12, 4, D); P.rect(12, 131, 150, 30, D); P.rect(13, 132, 148, 28, '#ddd2be'); P.rect(12, 158, 150, 14, D); P.rect(13, 159, 148, 12, '#7a5242'); P.rect(18, 171, 6, 11, D); P.rect(152, 171, 6, 11, D); P.poly([[14, 131], [16, 121], [24, 117], [44, 118], [50, 124], [50, 132], [14, 132]], D); P.poly([[15, 131], [17, 122], [25, 118], [43, 119], [49, 125], [49, 131]], '#efe8d8')
    const cover = (top) => { P.poly([[62, 131 + top], [70, 126 + top], [96, 127 + top], [130, 125 + top], [160, 129], [164, 134], [164, 164], [60, 164]], D); P.poly([[63, 132 + top], [70, 127 + top], [96, 128 + top], [130, 126 + top], [160, 130], [163, 134], [163, 163], [61, 163]], '#b06a4c'); for (let q = 70; q < 160; q += 15) P.rect(q, 131, 3, 32, '#9a583e'); P.rect(61, 146, 102, 3, '#d8a870') }
    cover(0)
    const he = () => ctx.drawImage(this.a.c, x + Math.round(this.hx) - 75, y + 14 + (this.hx > 370 ? 0 : 0)), her = () => { const l = this.lies; ctx.drawImage(this.b.c, x + Math.round(this.sx2) - 95 - Math.round(l * 26), y + 14 - Math.round(l * 42)) }
    if (this.hx < 318) { her(); if (this.lies > 0.5) { P.rect(61, 146, 102, 3, '#d8a870') } he() } else { clip(ctx, this.a.c, x + Math.round(this.hx) - 75, y + 12, x - 400, y, 369 + 400, 203); her() }
    P.rect(366, 30, 3, 153, D)
  }
}
