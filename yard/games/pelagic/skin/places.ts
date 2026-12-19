import * as T from 'three'
import { story } from '../bible/story.ts'
import { cardWater, p, sequence, water, type Act } from './palette.ts'
import { canvas, fade, grain, lamp, line, oval, path, wash, type Pen } from './paint.ts'
const { sin, cos, PI } = Math
type Rand = () => number
/** `ribs` is a fight on the Bottom from the story's turn on; `fight` there is one before it (`bonesOf`). */
export type Place = 'fight' | 'ribs' | 'intro' | 'a2' | 'home' | 'run' | 'boss' | 'card' | 'crab' | 'passage' | 'cave' | 'nursery'

/** The kind of place a backdrop's key names: a boss's fight, a fight on the Bottom among the ribs, or a fight. */
export function plateKind(backdrop: string): Place {
  const parts = backdrop.split(/[./-]/)
  if (parts.some(x => ['boss', 'broadbill', 'glim', 'carmine'].includes(x))) return 'boss'
  return parts.includes('ribs') ? 'ribs' : 'fight'
}

/**
 * What a place on the Bottom shows of the old whale's bones (story 7.4). Before the turn they are a long, low white
 * ridge far off with rose tufts on it, which reads as rock; from the turn on, and behind Carmine, a backbone and ribs
 * grown over with the lime mat and worms. A plate that shows the ribs before the turn gives it away.
 */
export function bonesOf(kind: Place): 'ridge' | 'ribs' | undefined {
  if (kind === 'fight') return 'ridge'
  return kind === 'ribs' || kind === 'boss' || kind === 'nursery' ? 'ribs' : undefined
}

/** The turn's row on the Bottom's page: the bible's turn scene, *Like the Reef*. */
const turnRow = story.scenes.find(s => s.key === story.spine.turn?.scene)!.day
/** The plate a fight on the Bottom stands on, by its row on the page: the far ridge before the turn, the ribs from it on. */
export function bottomPlate(row: number) {
  return row < turnRow ? 'bg.bottom.plain' : 'bg.bottom.ribs'
}

function school(c: Pen, r: Rand) {
  for (let i = 0; i < 39; i++) {
    const t = r(), x = 1030 + 570 * t, y = 96 + 85 * sin(t * 3.1) + r() * 135 - 52
    const scale = .28 + .64 * r()
    c.save(); c.translate(x, y); c.scale(scale, scale); c.rotate(.31 * cos(t * PI))
    c.globalAlpha = .28 + r() * .43
    path(c, 'M-27 1Q-20 -10 7 -2L20 -8 16 0 20 7 7 1Q-16 10 -27 1', '#25513d')
    for (let j = 0; j < 6; j++) lamp(c, -21 + j * 4.8, j === 0 ? 0 : 3 - j * .22, 1.15 + j * .07, p.core)
    c.restore()
  }
}

function colony(c: Pen, r: Rand) {
  c.save()
  const x = (t: number) => 654 + 393 * t + 31 * sin(t * PI * 2)
  const y = (t: number) => -26 + 238 * t
  for (let i = 0; i < 42; i++) {
    const t = i / 42, xx = x(t), yy = y(t)
    const k = 18 + r() * 48
    line(c, `M${xx} ${yy}q12 ${k * .36} -10 ${k * .66}t4 ${k * .66}`, '#e4fcb34f', 1.3)
    if (i % 4 === 0) lamp(c, xx - 6, yy + k * 1.32, 2.2)
  }
  for (let i = 0; i < 27; i++) {
    const t = i / 26, xx = x(t), yy = y(t), k = 6 + 17 * sin(PI * t)
    wash(c, xx, yy, 87, 78, p.mat, .09)
    for (const s of [-1, 1]) {
      oval(c, xx + s * k * .7, yy, k, k * .53, '#ddff9fad', s * .6)
      oval(c, xx + s * k * .9, yy - 2, k * .46, k * .35, p.core, s * .6)
    }
    lamp(c, xx, yy, k * .34, p.core)
  }
  c.restore()
}
// The old bones far off before the turn: a long, low white ridge in lumps like rocks, rose tufts along its top.
function ridge(c: Pen, r: Rand) {
  const from = 590, to = 1300, foot = 356
  const top = (x: number) => {
    const u = (x - from) / (to - from)
    return foot - 31 * sin(PI * u) ** .45 - 7 * Math.abs(sin(u * PI * 8)) ** .6 - 2 * sin(u * 41)
  }
  wash(c, 945, foot, 430, 24, '#665777', .66)
  const ridgeLine = new Path2D(`M${from} ${foot}`)
  for (let x = from; x <= to; x += 6) ridgeLine.lineTo(x, top(x))
  ridgeLine.lineTo(to, foot)
  ridgeLine.closePath()
  path(c, ridgeLine, fade(c, 0, foot - 40, 0, foot, '#f3f0e9', '#ddd7dd', '#a79fb6'))
  for (let i = 1; i < 8; i++) {
    const x = from + (to - from) * i / 8 + r() * 6 - 3
    line(c, `M${x} ${top(x) + 4} q${2 - r() * 4} 9 ${r() * 3 - 1} ${14 + r() * 6}`, '#9d93ab6e', 1.8)
  }
  for (let i = 0; i < 30; i++) {
    const x = from + 18 + r() * (to - from - 36), y = top(x) + 1.5
    for (let j = -1; j <= 1; j++) {
      line(c, `M${x + j * 2.4} ${y} q${j * 1.6} -3.5 ${j * 2.2} -${4.5 + r() * 3}`, '#ac567d', 1.5)
      oval(c, x + j * 4.6, y - 6 - r() * 1.6, 1.5, 2.2, j ? '#ef97ba' : '#ffc0d0')
    }
  }
}

function ribs(c: Pen, r: Rand, x: number, y: number, k: number, worms = false) {
  c.save(); c.translate(x, y); c.scale(k, k)
  if (worms) wash(c, 14, 4, 460, 165, '#9acd35', .98)
  else wash(c, 28, 10, 342, 95, '#a2d346', .98)
  path(c, 'M-196 9Q-162 -12 -132 1L166 -1 Q218 -10 230 -51 Q235 16 150 18Z', '#cbcdbf')
  for (let i = 0; i < 9; i++) {
    const xx = i * 38 - 147, yy = sin(i * .6) * 11
    c.save(); c.translate(xx, yy); c.rotate(-.15 + .29*r()); c.scale(.6 + sin(i * .38) * .53, .6 + sin(i * .38) * .53)
    path(c, 'M-18 9 Q-31 -88 59 -142 Q-17 -79 6 7Z', fade(c, -20, 0, 12, 0, '#858693', '#efefd4', '#c9c9b3'))
    oval(c, 0, 3, 24, 16, '#caccad', .31)
    path(c, 'M-18 9 Q-27 -64 15 -103 Q-13 -71 -8 -22 L1 -28 L6 8Z',
      fade(c, 0, -99, 0, 0, p.glow, p.light, p.mat))
    c.restore()
  }
  oval(c, 0, 12, 228, 19, p.mat)
  for (let i = 0; i < 92; i++) {
    const xx = (r() - .5) * 456
    oval(c, xx, r() * 28, 5 + r() * 28, 2 + r() * 7, i % 3 ? p.leaf : p.moss)
    if (i % 9 === 0) lamp(c, xx, r() * 21, 3)
  }
  if (worms) {
    for (const x of [-34, 23, 48, 99]) {
      for (let j = -3; j <= 3; j++) {
        const h = 29 + 19 * r(), curl = j * (4 + r() * 2)
        line(c, `M${x} 16 q${curl} -19 ${curl} -${h}`, '#ac567d', 4)
        oval(c, x + curl, 16 - h, 2.9, 8, j % 2 ? '#ef97ba' : '#ffc0d0', j * .13)
      }
    }
  }
  c.restore()
}

// A single draw for flakes seen in motion between the back wall and the cast.
// Fade them into the silt and out of the haze before wrapping their paths.
export function snowfall(scene: T.Scene, w: number, h: number) {
  const rand = sequence(8451)
  const dots = new T.BufferGeometry()
  const xyz = new Float32Array(48 * 3)
  for (let i = 0; i < xyz.length; i++)xyz[i] = rand()
  dots.setAttribute('position', new T.BufferAttribute(xyz, 3))
  const shader = new T.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { seconds: { value: 0 }, span: { value: new T.Vector2(w, h) } },
    vertexShader:`
      uniform float seconds;
      uniform vec2 span;
      varying float light;
      void main(){
        float u=fract(position.y+seconds*(.028+.056*position.z));
        float x=.02+.96*position.x+.008*sin(8.*u+position.x*52.);
        light=smoothstep(0.,.17,u)*(1.-smoothstep(.76,1.,u));
        gl_PointSize=2.+5.*position.z;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(span*vec2(x,-.056-u*.22),-620.,1.);
      }`,
    fragmentShader:`
      varying float light;
      void main(){
        float a=1.-smoothstep(.02,.49,length(gl_PointCoord-.5));
        gl_FragColor=vec4(.97,1.,.88,.6*a*light);
      }`
  })
  const flakes = new T.Points(dots, shader)
  flakes.frustumCulled = false
  scene.add(flakes)
  return (t: number) => { shader.uniforms['seconds']!.value = t }
}

function layers(act: Act, kind: Place, aspect: number) {
  const r = sequence(5378)
  const sky = canvas(2400, 1500)
  sky.scale(1.5, 1.5)
  waterColumn(sky, r, act, kind)
  if (kind === 'passage') {
    sky.fillStyle = fade(sky, 0, 104, 0, 854, '#2948310a', '#194839b9', p.deep)
    sky.fillRect(0, 0, 1600, 1000)
    for (let i = 0; i < 8; i++) {
      boulder(sky, r, 115 + 89 * sin(.64 * i), i * 159, 248, 183, '#839961', '#365f48', p.deep)
    }
    sky.fillStyle = fade(sky, 0, 495, 0, 1000, '#45396300', '#423b607f', '#4a3763fa')
    sky.fillRect(0, 495, 1600, 505)
  }
  if (kind === 'a2') lastRock(sky, r, aspect)
  if (kind === 'intro' || kind === 'home') {
    crevice(sky, r, kind === 'intro')
    const foot = kind === 'intro' ? 450 : 601
    sky.fillStyle = fade(sky, 0, foot, 0, foot + 414, '#45396300', '#41376455', '#513b68fc')
    sky.fillRect(0, foot, 1600, 1000 - foot)
  }
  if ((kind === 'card' || kind === 'crab') && act === 'bottom') {
    sky.save(); sky.translate(0, 290); sky.scale(1, .8)
    plain(sky, r, 'card')
    sky.restore()
    if (kind === 'crab') {
      // The crab is turned on the silt. Its near feet sit lower in the window.
      sky.save()
      sky.translate(874, 746)
      sky.rotate(.07)
      wash(sky, 0, 0, 611, 69, '#574c68', .62)
      for (const x of [-414, 397]) wash(sky, x, 5, 161, 37, '#4f4562', .61)
      sky.restore()
    } else {
      wash(sky, 836, 805, 653, 98, '#574c68', .53)
      wash(sky, 815, 830, 496, 56, '#584d6b', .42)
    }
  }
  grain(sky, r, 5)
  if (kind === 'fight' || kind === 'ribs' || kind === 'boss' || kind === 'nursery') {
    const floor = canvas(2400, 1500)
    floor.scale(1.5, 1.5)
    if (act === 'blue') ledge(floor, r)
    if (act === 'sparks') pool(floor, r, kind === 'boss')
    if (act === 'bottom') plain(floor, r, kind)
    grain(floor, r, 5)
    return { sky, floor }
  }
  return { sky }
}

export function backdropTexture(act: Act, kind: Place) {
  const { sky, floor } = layers(act, kind, 1.6)
  if (floor) sky.drawImage(floor.canvas, 0, 0, 1600, 1000)
  return new T.CanvasTexture(sky.canvas)
}

export function makePlace(act: Act, kind: Place, width: number, height: number) {
  const scene = new T.Scene()
  const { sky, floor } = layers(act, kind, width / height)
  scene.fog = new T.Fog(water[act].fog, 4430, 5950)
  function surface(c: Pen, h: number, y: number, z: number, floor = false) {
    const map = new T.CanvasTexture(c.canvas)
    map.colorSpace = T.SRGBColorSpace
    const mesh = new T.PlaneGeometry(width, h, floor ? 104 : 1, floor ? 24 : 1)
    if (floor) {
      const pos = mesh.getAttribute('position')
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i) / width, q = .5 - pos.getY(i) / h
        const rise = act === 'bottom' ? 0 : sin(19 * x + q * 7) * .012 + cos(42 * x + q * 2) * .006 + sin(93 * x) * .002
        pos.setZ(i, q * 1020 + rise * 101)
        pos.setY(i, pos.getY(i) + rise * h * Math.min(1, (1 - q) * 10))
      }
    }
    const m = new T.Mesh(mesh, new T.MeshBasicMaterial({ map, transparent: floor }))
    m.position.set(width / 2, -y - h / 2, z)
    scene.add(m)
  }
  surface(sky, height, 0, -695)
  if (floor) surface(floor, height, 0, -580, true)
  return scene
}

// Water-worn limestone. The light catches the crown and a few shallow seams.
export function boulder(c: Pen, r: Rand, x: number, y: number, w: number, h: number, lit: string, shade: string, deep: string) {
  c.save(); c.translate(x, y); c.scale(w / 100, h / 100)
  const shoulder = 30 + r() * 49, lip = 12 + r() * 32
  const mass = new Path2D(`M-96 22 Q-106 -31 -${shoulder} -66 Q-34 -103 23 -94 Q87 -86 97 -${lip} Q117 37 58 63 Q-9 102 -71 67 Q-95 57 -96 22Z`)
  path(c, mass, fade(c, -20, -98, 28, 72, lit, shade, deep, deep))
  c.clip(mass)
  path(c, 'M-96 26 Q-85 -12 -50 -7 T30 -23 L94 -45 Q67 -17 15 -7 L0 11 -56 13Z', '#dff9c418')
  for (let i = 0; i < 4; i++) {
    const at = r() * 150 - 80
    line(c, `M${at} -80 q-3 10 -11 21 l6 6 -12 11`, '#223d3536', 1.35)
  }
  c.restore()
}
function slope(c: Pen, r: Rand) {
  for (let layer = 0; layer < 3; layer++) {
    c.save(); c.globalAlpha = [.28, .53, .9][layer]!
    for (let i = 0; i < 10; i++) {
      const edge = 346 - 180 * layer + i * 78 + Math.sin(i * 1.7) * 96
      for (let j = 0; j < 3; j++) {
        boulder(c, r, edge - j * 236, 97 * i + r() * 60, 108 + r() * 186, 88 + r() * 135, '#82ac68', '#367450', '#205a46')
      }
    }
    c.restore()
  }
  wash(c, 450, 386, 600, 435, '#76a675', .43)
}
function sunlight(c: Pen, r: Rand, kind: Place) {
  for (let i = 0; i < 298; i++) {
    const x = r() * 1600, y = r() ** 3 * 137
    c.save(); c.globalAlpha = (1 - y / 145) * r() * .3
    path(c, `M${x} ${y}q${15 + r() * 94} ${r() * 28 - 15} ${62 + r() * 103} -10q-45 17 -80 12Z`, i % 2 ? p.core : '#326047')
    c.restore()
  }
  const center = kind === 'intro' ? 844 : kind === 'run' ? 927 : 1050
  wash(c, center, 19, 726, 429, p.glow, .68)
  wash(c, center - 215, 294, 673, 448, p.light, .34)
  wash(c, center, -9, 628, 383, '#fff49b', .94)
  c.save(); c.globalCompositeOperation = 'lighter'
  for (let i = 0; i < 36; i++) {
    const x = center + (r() - .5) * 880, w = 12 + r() ** 2 * 88
    const y = 500 + r() * 395, end = x - y * (.56 + (center - x) * .00038)
    c.globalAlpha = .14 + r() * .57
    path(c, `M${x} -10h${w}L${end + 1.55 * w} ${y}H${end}Z`, fade(c, x, 0, end, y, '#f6df735c', '#d2e78000'))
  }
  c.restore()
  for (const x of [center - 233, center - 61, center + 162, center + 209]) {
    const end = x - 308
    path(c, `M${x} -8h37L${end + 67} 554H${end}Z`,
      fade(c, x, 0, end, 554, '#fff9b6b0', '#fff59145', '#f8ff9900'))
  }
}
function cleft(c: Pen, r: Rand, narrowing: boolean) {
  for (const s of [-1, 1]) {
    c.save()
    if (s === 1) { c.translate(1600, 0); c.scale(-1, 1) }
    // Cooler inner faces and warmer lips pick out the overlapping canyon walls.
    for (let i = 0; i < 8; i++) {
      const wall = narrowing ? (s < 0 ? 497 : 144) : 514
      const x = wall - 76 * i + 44 * (r() - .5)
      const lean = sin(i * 2.31 + s) * 37
      const shelf = 11 + 19 * cos(i - s * 1.65)
      const turn = narrowing ? 418 - 34 * i + 44 * sin(i + s) : 38 + r() * 87
      const y = 136 + r() * 186
      const rim = new Path2D(`M${x} -70 q${lean} ${y * .41} ${lean * .6} ${y}
        q-5 47 ${shelf} 74 l-6 43 ${shelf * .8} 76
        Q${x + turn * .52} 609 ${x + turn} 873 l11 162 H-75 V-70Z`)
      const lip = narrowing ? (i % 2 ? '#604060' : '#4c4970') : i % 2 ? '#674563' : '#59517d'
      const face = i % 3 === 1 ? '#5c3961' : i % 3 === 2 ? '#49375c' : '#413e66'
      const tilt = narrowing ? 56 : 12
      path(c, rim, fade(c, x - 56, 294, x + 35, 294 - tilt, '#403451', face, lip), '#9679a442', 2)
    }
    c.restore()
  }
}

// A distant comb jelly. Each row carries the same wave with a slight lag.
function comb(c: Pen) {
  c.save()
  c.translate(324, 164)
  c.rotate(.38)
  wash(c, 0, 0, 133, 123, '#ec94bc', .21)
  oval(c, 0, 0, 34, 43, '#e5a8d730')
  for (let i = -2; i <= 2; i++) {
    for (let j = 0; j < 21; j++) {
      const a = (j / 20 - .5) * 2.72, crest = .5 + .5 * cos(j * .67 + i * .59)
      const x = i * 16 * cos(a), y = 43 * sin(a)
      lamp(c, x, y, .64 + crest, crest > .62 ? '#fff09e' : '#ff92b9', .44 + crest * .44)
    }
  }
  line(c, 'M-6 41q-4 18 12 25t7 27M3 41q-4 9 6 15t16 24', '#ebbedc70', 1.4)
  c.restore()
}

function vents(c: Pen, r: Rand) {
  for (const x of [144, 1460]) {
    wash(c, x, 275, 394, 264, '#e6efe8', .97)
    wash(c, x, 289, 293, 232, '#faec63', .96)
    wash(c, x, 244, 216, 226, '#fff399', .94)
  }
  for (const [x, h] of [[54, 160], [113, 225], [151, 142], [349, 84], [391, 131], [1224, 124], [1420, 189], [1474, 237], [1528, 145]] as const) {
    c.save(); c.translate(x, 353); c.scale(h / 208, h / 208)
    c.globalAlpha = .67
    path(c, 'M-52 5L-28 -45 -21 -111 -12 -122 -11 -204 9 -207 14 -174 14 -83 26 -71 32 -21 60 9Z', fade(c, -22, 0, 19, 0, '#3e514e', '#465956', '#314641'))
    wash(c, 0, -216, 95, 158, p.heat, .94)
    oval(c, 0, -206, 11, 3, p.paper)
    for (let i = 0; i < 11; i++) {
      const u = i / 11, a = 8 * sin(u * 10) + 4 * r()
      c.globalAlpha = (1 - u) * .9
      line(c, `M${a - 17 - u * 13} ${-214 - u * 104} q9 -6 19 0 t${21 + 18 * u} 0`,
        i % 2 ? '#fffed4' : p.heat, 2.5 + r() * 2)
    }
    c.restore()
  }
}

function waterColumn(c: Pen, r: Rand, act: Act, kind: Place) {
  const bottom = act === 'bottom', sparks = act === 'sparks', card = kind === 'card' || kind === 'crab'
  const w = bottom && card ? cardWater : water[act]
  c.fillStyle = fade(c, 0, 0, 0, bottom ? (card ? 417 : 371) : 864, w.high, w.mid, w.low)
  c.fillRect(0, 0, 1600, 1000)
  if (act === 'blue') {
    if (kind !== 'intro' && kind !== 'home') slope(c, r)
    sunlight(c, r, kind)
    if (!card && kind !== 'intro' && kind !== 'passage') school(c, r)
    if (kind === 'fight' || kind === 'boss') {
      wash(c, 305, 388, 503, 304, p.light, .47)
      wash(c, 594, 259, 301, 221, p.light, .59)
      wash(c, 1286, 420, 568, 252, p.glow, .38)
    }
    if (kind === 'intro') {
      wash(c, 941, 389, 822, 402, p.light, .76)
      wash(c, 1258, 512, 527, 305, '#bde85a', .69)
    }
    if (kind === 'home') wash(c, 1223, 427, 621, 286, p.light, .69)
    if (kind === 'intro' || kind === 'home') {
      wash(c, 1273, 888, 1257, 596, '#233f38', .92)
      wash(c, 678, 408, 1090, 522, p.light, .32)
    }
  } else if (sparks) {
    cleft(c, r, kind === 'a2')
    if (kind === 'a2') {
      c.fillStyle = fade(c, 0, 287, 0, 971, '#49385700', '#423850a8', '#423751')
      c.fillRect(0, 287, 1600, 713)
      wash(c, 976, 556, 320, 538, '#384941', .87)
      wash(c, 752, 314, 599, 457, '#7f9a3a', .94)
      wash(c, 1110, 88, 375, 426, '#483e63', .78)
    }
    if (kind === 'cave') {
      wash(c, 662, 510, 668, 613, '#7d9643', .85)
      wash(c, 135, 520, 434, 762, '#493851', .45)
    }
    if (kind === 'fight' || kind === 'boss') {
      // Leave a gap of dark water between the living light and each wall.
      const x = kind === 'boss' ? 897 : 818
      wash(c, x, 425, 621, 242, '#92c842', .75)
      for (const x of [488, 1112]) {
        wash(c, x, 415, 326, 163, '#81c34a', .7)
      }
      if (kind === 'boss') wash(c, 796, 309, 501, 232, '#9cd446', .86)
      if (kind === 'fight') {
        wash(c, 835, 214, 314, 273, '#8dbe42', .67)
        wash(c, 1149, 318, 202, 169, '#75bb56', .48)
        colony(c, r)
      }
      comb(c)
    }
  } else {
    if (card) wash(c, 754, 72, 972, 570, '#ebebea', .37)
    else vents(c, r)
    if (kind === 'nursery') {
      wash(c, 221, 0, 521, 166, '#483857', .95)
      wash(c, 920, 196, 576, 206, '#ca93c6', .74)
    }
  }
  for (let i = 0; i < (kind === 'a2' ? 360 : sparks && !card ? 23 : bottom ? 112 : 93); i++) {
    const x = r() * 1600, y = r() * (card || kind === 'a2' ? 948 : sparks ? 208 : 274)
    const k = .63 + r() ** 3 * (bottom ? 5 : 2.1)
    const color = sparks ? (i % 3 ? '#8aef8c' : '#c9ffbb') : p.glow
    const opacity = .21 + r() * .72
    if (sparks) lamp(c, x, y, k, color, opacity)
    else wash(c, x, y, k * 1.36, k * 1.74, p.foam, opacity)
  }
}

// The fans divide in the current, growing from a single holdfast.
function fan(c: Pen, r: Rand, x: number, y: number, scale: number) {
  c.save(); c.translate(x, y); c.scale(scale, scale)
  function branch(size: number, depth: number) {
    const dx = r() * 12 - 6
    line(c, `M0 0 Q-3 ${-size*.5} ${dx} ${-size}`, depth > 2 ? '#62795b' : '#acc666', .77 + depth * .67)
    if (!depth) return
    c.translate(dx, -size)
    for (const s of [-1, 1]) {
      c.save(); c.rotate(s * (.18 + r() * .46)); branch(size * (.61 + r() * .35), depth - 1); c.restore()
    }
  }
  for (let i = -1; i < 2; i++) {
    c.save(); c.rotate(i * .63); branch(32, 5); c.restore()
  }
  c.restore()
}

function ledge(c: Pen, r: Rand) {
  // Visible break on the right. Only water behind the undercut.
  const edge = new Path2D('M-20 458 Q291 408 553 452 T1109 446 Q1210 436 1297 481 L1359 514 Q1388 550 1323 562 Q1388 576 1357 596 L1260 633 Q1289 660 1203 694 L873 771 -15 884Z')
  path(c, 'M-30 483 L1356 532 1337 568 1359 596 1323 652 1218 718 1175 735 1115 816 1087 936 1007 1030 H-30Z', fade(c, 990, 530, 1120, 880, '#72806a', '#315544', p.deep))
  for (let i = 0; i < 5; i++) {
    boulder(c, r, 1034 - i * 50, 677 + i * 78, 199 - i * 8, 118, '#6b7961', '#345241', p.deep)
  }
  path(c, edge, fade(c, 0, 425, 0, 888, '#8e9b83', water.blue.ground, '#9c9f90', '#536455'), '#c7ceb0', 4)
  c.save(); c.clip(edge)
  wash(c, 640, 501, 1188, 182, p.light, .91)
  wash(c, 684, 551, 1071, 154, p.light, .89)
  wash(c, 747, 533, 899, 163, '#fff395', .96)
  wash(c, 702, 490, 620, 160, '#fffbb5', .84)
  for (let i = 0; i < 380; i++) {
    const x = r() * 1395, y = r() * 191 + 628
    oval(c, x, y, 3 + r() * 52, 1 + r() * 4, i % 2 ? '#faffea1c' : '#4563541a', sin(x) * .071)
  }
  c.restore()
  for (const x of [22, 316, 636, 872]) boulder(c, r, x, 969, 236, 115 + r() * 123, '#879957', '#445f43', '#284737')
  for (const x of [0, 122, 260, 448, 894, 1034]) {
    boulder(c, r, x, 820 - 39 * sin(x) + 24 * r(), 70 + 134 * r(), 81 + r() * 88, '#b4bc83', '#60744d', '#304f41')
  }
  fan(c, r, 95, 742, .71)
  fan(c, r, 1305, 728, .52)
  fan(c, r, 1140, 783, 1)
}

function pool(c: Pen, r: Rand, lure: boolean) {
  const edge = new Path2D('M-30 486L214 449 433 450 563 473 Q808 411 1006 446 L1234 438 1387 487 1630 555 V1100 H-30Z')
  path(c, edge, fade(c, 0, 430, 0, 928, water.sparks.ground, '#54385c', '#44384e'))
  c.save(); c.clip(edge)
  wash(c, 790, 543, 950, 281, lure ? '#67a93e' : '#459342')
  wash(c, 792, 533, 935, 242, lure ? '#a3da48' : '#94cb42')
  wash(c, 783, 537, 829, 136, p.light)
  wash(c, lure ? 851 : 759, 531, 473, 80, lure ? '#f1f690' : p.core, .85)
  for (let i = 0; i < 145; i++) {
    const x = r() * 1600, y = 641 + r() * 333
    oval(c, x, y, r() * 61 + 8, 1 + r() * 3, '#d4ff8410', sin(x) * .06)
  }
  c.restore()
}

function plain(c: Pen, r: Rand, kind: 'fight' | 'ribs' | 'boss' | 'card' | 'nursery') {
  if (kind === 'card') {
    c.fillStyle = fade(c, 0, 301, 0, 402, '#b3afc100', '#c6c1cc', '#b4aebd')
    c.fillRect(0, 301, 1600, 102)
    c.fillStyle = fade(c, 0, 402, 0, 1010, '#b4aebd', '#cdc8d3', '#aba6b6', '#8e8a9e')
    c.fillRect(0, 402, 1600, 610)
    wash(c, 763, 531, 815, 185, '#eeeaf1', .4)
  } else {
    // A cool mid-distance between the two separate pools of sulphur light.
    const silt = c.createLinearGradient(0, 301, 0, 1000)
    silt.addColorStop(0, '#baa8cd00')
    silt.addColorStop(.08, '#b29aca')
    silt.addColorStop(.29, '#a891bc')
    silt.addColorStop(.49, water.bottom.ground)
    silt.addColorStop(.72, '#b9b3c2')
    silt.addColorStop(1, '#a6a0b2')
    c.fillStyle = silt
    c.fillRect(0, 301, 1600, 700)
    for (const x of [102, 1498]) {
      wash(c, x, 363, 412, 155, '#e8f2e8', .97)
      wash(c, x, 363, 333, 130, '#faea61', .99)
      wash(c, x, 359, 244, 95, '#fff99b', .94)
    }
    if (kind !== 'nursery') {
      wash(c, 764, 526, 1122, 192, '#97c839', .96)
      wash(c, 742, 528, 1122, 172, '#b4e451')
      wash(c, 530, 551, 698, 84, p.core, .6)
    }
  }
  for (let i = 0; i < 261; i++) {
    const x = r() * 1600, y = 646 + r() * 357
    oval(c, x, y, 2 + r() * 161, .5 + r() * (y - 320) * .007, i % 2 ? '#8e849912' : '#fffbfe21', sin(x) * .026)
  }
  if (kind === 'card') return
  if (bonesOf(kind) === 'ridge') {
    // With no bones near, the pool of light spreads wider over the silt where the figures stand: lime stays first.
    wash(c, 770, 640, 1300, 240, p.light, .55)
    return ridge(c, r)
  }
  if (kind === 'boss') {
    wash(c, 1300, 657, 620, 85, '#594d69', .67)
    wash(c, 937, 411, 449, 141, p.light, .98)
  } else if (kind === 'ribs') {
    wash(c, 910, 348, 391, 44, '#665777', .68)
    ribs(c, r, 925, 329, .9)
  }
  ribs(c, r, 62, 792, .76, true)
  c.save(); c.translate(1567, 840); c.scale(-1, 1)
  ribs(c, r, 0, 0, .84, true)
  c.restore()
}

function crevice(c: Pen, r: Rand, close: boolean) {
  const x = close ? 545 : 703, y = close ? 733 : 579
  c.save(); c.translate(x, y)
  path(c, 'M-780 -113 Q-440 -90 -247 -66 L-31 -66 23 -12 -5 44 -42 60 -118 211 -123 420 -210 549 H-780Z',
    fade(c, 0, -48, 0, 288, '#7e8662', '#3a5e49', p.ink))
  for (let row = 0; row < 5; row++) {
    const edge = -174 - 29 * row
    for (let i = 0; i < 5; i++) {
      boulder(c, r, edge - i * 167, row * 128 + 74, 91 + r() * 83, 94 + r() * 101, '#728555', '#34583e', '#264838')
    }
  }
  // Beneath the undercut, the back wall curves away into shadow. The
  // lower face of the lip picks up a little light from the sand below.
  const rock = sequence(207)
  path(c, 'M-761 -416 L-191 -362 Q-162 -279 -279 -236 Q-354 -200 -320 -154 L-261 -103 -162 -65 -764 20Z',
    fade(c, -410, -238, -376, -63, p.ink, '#295648', '#829064'))
  boulder(c, rock, -428, -97, 183, 72, '#426847', '#39644e', '#355c46')
  boulder(c, rock, -329, -82, 114, 53, '#658355', '#3f6445', '#456d46')
  c.save(); c.translate(close ? -68 : 36, 9)
  path(c, 'M-764 -488 Q-606 -540 -522 -490 Q-387 -505 -274 -406 L-163 -368 Q-74 -346 -99 -301 Q-115 -275 -195 -279 Q-247 -243 -335 -253 Q-452 -228 -485 -169 L-541 -86 -759 -90Z',
    fade(c, -232, -457, -266, -213, '#809954', '#395e43', p.ink, '#365d47'))
  boulder(c, rock, -281, -342, 215, 105, '#a2b464', '#486541', '#204938')
  boulder(c, rock, -476, -406, 204, 129, '#849c53', '#406043', p.deep)
  boulder(c, rock, -594, -303, 188, 146, '#718957', '#3d603f', p.ink)
  line(c, 'M-450 -203 Q-417 -234 -335 -246 Q-249 -242 -195 -271', '#bace803b', 3)
  c.restore()
  const floor = new Path2D('M-740 -103Q-524 -78 -319 -90Q-190 -104 -77 -79Q6 -64 23 -12Q11 27 -53 36Q-91 66 -180 59L-391 92 -727 54Z')
  path(c, floor, fade(c, -69, -98, -86, 74, '#a4ac83', '#e0dfbf', '#b9bc9a'), '#e2e8be', 3)
  c.save(); c.clip(floor)
  wash(c, -452, -83, 302, 167, '#38563d', .64)
  wash(c, -166, -16, 418, 112, '#fff59a', .97)
  for (let i = 0; i < 280; i++) {
    const px = -r() * 655, py = r() * 193 - 98
    oval(c, px, py, r() * 11 + 2, r() * 2.6 + .4, i % 4 === 2 ? '#69734e48' : '#fafbe4a3')
  }
  c.restore()
  c.restore()
  for (let i = 0; i < 6; i++) {
    boulder(c, r, 43 - r() * 84, y - 302 + i * 72, close ? 126 : 207, 120, '#97ad60', '#44603f', p.deep)
  }
  for (let i = 0; i < 7; i++) {
    const bx = (i / 7) * (x - 73), by = y + 84 + 68 * sin(i * .53) + (i === 6 ? 18 : 0)
    boulder(c, r, bx, by, 83 + r() * 99, 71 + r() * 66, '#8fa353', '#496346', p.deep)
    if (i === 0 || i === 5) fan(c, r, bx, by - 66, .49 + r() * .42)
  }
  if (close) {
    boulder(c, r, 14, 134, 184, 266, '#436349', '#2a5141', p.deep)
    boulder(c, r, 97, -105, 491, 244, '#4b6a49', '#345442', p.deep)
    wash(c, 272, 23, 497, 112, p.ink, .76)
  } else {
    wash(c, 400, 178, 698, 282, p.ink, .77)
    wash(c, 330, 475, 354, 173, p.light, .92)
    wash(c, 375, 439, 261, 128, '#fff9aa', .76)
  }
}

function lastRock(c: Pen, r: Rand, aspect: number) {
  wash(c, 327, 269, 590, 401, '#99ba4c', .65)
  path(c, 'M-12 383 L298 418 530 431 549 487 489 588 424 620 299 1006H-40Z', fade(c, 0, 420, 0, 886, '#6f756a', '#474452', '#3f384a'))
  for (let i = 0; i < 7; i++) {
    boulder(c, r, 321 - i * 47, 515 + i * 70, 192 + 66 * r(), 117, '#63675b', '#4e4d55', '#41394b')
  }
  path(c, 'M-15 362 Q90 369 284 385 Q434 380 523 414 L551 446 462 474 395 463 204 492 -10 447Z', fade(c, 0, 371, 0, 489, '#696c65', '#818271', '#5e605b'), '#8b907d', 2)
  for (let i = 0; i < 7; i++) boulder(c, r, r() * 121 - 60, i * 88 + 109, 127 + r() * 108, 135, '#73776a', '#52545a', '#413b4a')
  for (let i = 0; i < 28; i++) {
    const u = r(), x = 811 + 307 * u + r() * 57, y = 467 + sin(u * 5.8) * 45 + r() * 77 + (i % 3) * 16
    oval(c, x, y, 8 + 4 * r(), 2.3, i % 3 === 1 ? p.red : p.pearl, -.43)
    lamp(c, x - 4, y + 2, 2.38, p.red)
  }
  wash(c, 980, 765, 246, 184, '#dbeb79', .57)
  c.save(); c.translate(980, 765); c.scale(1, aspect / 1.6)
  lamp(c, 0, 0, 9, '#ffea72')
  c.restore()
}
