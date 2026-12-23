import { p, sequence, type Act } from './palette.ts'
import { bonesOf, type Place } from './places.ts'
import type { Joint, Knot } from './sculpt.ts'

const { sin, cos, PI } = Math
type Rand = () => number
// Distances from Cinema's eye. Coordinates across a plane are in an 800-high view.
export type Layer = (name: string, distance: number) => Joint

function rock(j: Joint, x: number, y: number, w: number, h: number, shade: string, cap: string) {
  const lean = sin(x)*.16, z = 18*sin(y)
  j.oval(shade, x, -y-h*.33, z, w, h*.68, w*.32, lean)
  j.oval(cap, x-w*.14, -y+h*.16, z+w*.08, w*.57, h*.19, w*.14, lean-.09)
  j.oval(shade, x+w*.31, -y-h*.08, z+w*.18, w*.61, h*.31, w*.25, lean-.19)
}

function kelp(j: Joint, r: Rand, x: number, y: number, h: number) {
  const sway = (t: number) => x + 21*sin(t*5) + 53*t*t
  const stem: Knot[] = []
  for (let n = 0; n <= 10; n++) {
    const t = n/10, u = sway(t), v = h*t-y
    stem.push([u,v,1,4-t*3])
    if (n < 2) continue
    const side = n%2 ? -1 : 1, w = (42+r()*57)*side
    const ink = n%3 ? '#34754d' : '#588247'
    j.tube(ink, [[u,v,1,2], [u+w*.5,v+22,4,11,3], [u+w*.9,v+42,9,7,3], [u+w,v+71,6,0]])
  }
  j.tube(p.deep, stem)
}

function shelf(layer: Layer, r: Rand, kind: Place) {
  const far = layer('columns', 24), shore = layer('shelf', 14)
  for (let i=0; i<11; i++) {
    const x = i*166, y = 152+r()*189+133*sin(PI*i/10)
    rock(far, x, y, 76+r()*85, 351, '#1d8992', '#79a586')
  }
  for (const s of [-1,1]) {
    const start = s < 0 ? 0 : 1600
    const edge = kind === 'passage' ? 162 : 85
    for (let i=0; i<4; i++) {
      rock(shore, start-s*(edge+i*82), 210+i*58, 140, 143, '#355e46', '#8fa956')
    }
    for (let i = 0; i < 3; i++) {
      const x = start - s*(i*114 + 52), y = 257 + i*67
      shore.oval('#436c51', x, -y-30, 62, 217, 60, 76)
      shore.oval('#aec261', x, -y, 68, 205, 27, 71)
    }
    for (let i=0; i<5; i++) kelp(shore, r, start-s*i*42, 340, 182+r()*270)
  }
  if (kind === 'boss') {
    rock(shore, 1192, 342, 229, 122, '#356546', '#8faa5a')
    kelp(shore, r, 1276, 312, 213)
  }
}

function canyon(layer: Layer, r: Rand, kind: Place) {
  const far = layer('gorge', 25), wall = layer('walls', 13)
  for (const side of [-1,1]) {
    for (const [j, width, color] of [[far, 590, '#92518a'], [wall, 350, '#554466']] as const) {
      for (let i=0; i<6; i++) {
        const u = width - i*59 + 118*r(), x = side < 0 ? u : 1600-u
        const y = i*106-100
        rock(j, x + side*225, y, 208+r()*73, 188, color, j === far ? '#84628e' : '#715478')
      }
    }
  }
  // Far off in the haze, so it is never taken for a creature of the fight (a stranger did, 2026-12-22).
  const j = layer('living chain', 16)
  for (let i=0; i<28; i++) {
    const t = i/27, x = (kind === 'boss' ? 501 : 616)+389*t+28*sin(2*PI*t)
    const y = 24-202*t, a = 5+16*sin(t*PI)
    if (i%2) {
      const h = 42+r()*50
      j.tube('#b0d387', [[x,y,0,1.6],[x+6,y-h*.42,3,1.2],[x-7,y-h*.8,1,1],[x,y-h,0,.1]])
      j.oval(p.glow, x, y-h, 0, 2.1)
    }
    for (const s of [-1,1]) {
      j.oval(p.mat, x+s*a*.71, y, 2, a, a*.58, a*.36, -.6*s)
      j.oval(p.glow, x+s*a*.83, y+3, 9, a*.64, a*.29, 4, -.6*s)
    }
    j.oval(p.foam,x,y,16,a*.32)
  }
}

function chimney(j: Joint, r: Rand, x: number, y: number, h: number) {
  const w = 14+r()*27
  j.tube('#877988', [[x,-y,0,w*1.9],[x-8,-y+h*.34,0,w*1.2],
    [x+7,-y+h*.7,0,w*.78],[x,-y+h,0,w*.53]])
  for (let n=0; n<6; n++) {
    const a = sin(n*2.4)
    j.oval('#a59a9e',x+w*a*.92,-y+h*.32,w*.63,w*.36,h*.25+r()*h*.13,w*.3,-a*.24)
  }
  j.oval('#a399aa',x,12-y,0,w*2.7,39,w*2.1)
  j.oval(p.heat,x,h-y,5,w*.62,7,w*.62)
  j.oval('#fffaa2',x,h-y+4,9,w*.4,4,w*.36)
  for (let k=1; k<=3; k++) {
    const u = x+8*sin(k*2.6), v = h-y+k*15, a = w*.68+k*4
    j.tube(p.heat, [[u-a,v,2,0],[u,v+4,3,3],[u+a,v,1,0]])
  }
}

function worms(j: Joint, x: number, y: number, k: number) {
  for (const s of [-1,0,1]) {
    j.tube('#b0688e', [[x+s*k,-y,10,k*1.4],[x+s*k*4,12*k-y,10,.6*k]])
    j.oval(p.pink, x+s*k*4, 12*k-y, 12, 2*k, 4*k, k, -s*.32)
  }
}

/** Bone and mat as they are seen near, and far off through the water, where a fight's fish and signs stand before them (Pelagic's screen, 2026-12-22: pale fish, white ties and the white claw were lost on white ribs). */
const BONE = { near: { bone: p.cream, mat: p.mat, bud: p.glow }, far: { bone: '#a596b3', mat: '#7f9c7c', bud: '#a9c06f' } }

function ribs(j: Joint, x: number, y: number, k: number, direction: number, ink: keyof typeof BONE = 'near') {
  const { bone, mat, bud } = BONE[ink]
  for (let i=0; i<9; i++) {
    const u = x+direction*k*i*42, v = y+10*sin(i*.7)
    const a = (.61+.54*sin(i*.39))*k, b = a*direction
    j.tube(bone, [[u,-v,0,15*a],[u+3*b,57*a-v,4,12*a],
      [u+32*b,106*a-v,3,8*a],[u+82*b,137*a-v,0,0]])
    j.tube(mat, [[u-6*b,-v,9,12*a],[u-2*b,56*a-v,13,7*a],
      [u+23*b,101*a-v,8,4*a],[u+56*b,128*a-v,4,0]])
    j.oval(bud,u,-v,8,25*k,16*k,14*k,.2)
    if (ink === 'near') worms(j,u-8*b,v-42*a,k)
  }
}

function silt(layer: Layer, r: Rand, kind: Place) {
  const far = layer('vents', 22), middle = layer('mineral towers', 15)
  for (const s of [-1,1]) {
    for (let i=0; i<8; i++) {
      const x = 800+s*(401+i*55)
      chimney(i%2 ? far : middle, r, x, i%2 ? 327 : 391, 97+r()*144)
    }
  }
  const bones = bonesOf(kind)
  if (!bones) return
  const belt = layer(bones, 12)
  if (bones === 'ridge') {
    for (let i=0; i<20; i++) {
      const x = 474+34*i, h = 12+22*sin(i*.16)+r()*7
      belt.oval('#ece9df', x, -361, 0, 55, h, 22, .09)
      worms(belt,x,362-h,.76)
    }
    return
  }
  if (kind === 'boss') {
    for (let i = 0; i < 12; i++) {
      const u = 166+i*36, v = 355+sin(i*.71)*23
      belt.oval('#85c998', u, -v, -24, 79, 76, 36, .29)
      belt.oval(p.mat, u, -287+sin(i*.52)*7, -5, 57, 24, 26, .16)
    }
    ribs(belt, 192, 277, 1.1, 1, 'far')
    // The fallen whale lies on a bank beyond the fight's far row.
    for (let i = 0; i < 11; i++) {
      const u = 837+i*56, v = 326+sin(i*.93)*18
      belt.oval('#f1e878', u, -v-42, -29, 95, 93, 49, -.3)
      belt.oval(p.mat, u, -v+50, 3, 98, 31, 38, -.12)
    }
  } else ribs(belt, 583, 374, 1, 1, 'far')
  const near = layer('mat', 2.65)
  ribs(near,-77,738,.59,1)
  ribs(near,1677,755,.6,-1)
  if (kind === 'nursery') {
    belt.tube(p.cream, [[358,-399,14,39],[453,-185,14,32],[720,-80,18,28],
      [1050,-112,20,18],[1242,-293,8,0]])
    for (let i=0; i<12; i++) {
      for (let n=0; n<6; n++) belt.oval(p.foam,656+i*24+sin(n)*4,-87-12*n-2*i,43,6,9,6)
    }
  }
}

export function relief(act: Act, kind: Place, layer: Layer) {
  const rand = sequence(935)
  if (act === 'blue') shelf(layer,rand,kind)
  if (act === 'sparks') canyon(layer,rand,kind)
  if (act === 'bottom') silt(layer,rand,kind)
  const edge = layer('lip', 1.58)
  const shade = { blue: p.deep, sparks: '#514161', bottom: '#93899f' }[act]
  const lit = { blue: '#879a55', sparks: '#746080', bottom: p.lilac }[act]
  for (let i=0; i<4; i++) {
    const u = (i+rand()*.3)*66
    rock(edge, u, 783+u*.24, 106, 125, shade, lit)
    rock(edge, 1600-u, 789+u*.28, 106, 125, shade, lit)
  }
}
