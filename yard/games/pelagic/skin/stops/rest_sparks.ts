import { hangs, moves, still, type Box, type Piece } from '../alive.ts'
import { at, coat, define, fine, food, glow, gradient, line, oval, p, path, round, sequence, shape, stroke, trail, use, water, type At } from '../unknowns/kit.ts'
import { coral, mound, pipes } from '../story/growth.ts'
import { flecks } from '../story/water.ts'
import type { Den, Place } from './rest.ts'
import { covered, practice, sleeper, turned } from './places.ts'
import { barbell, bound, fan, hanging } from './things.ts'

const colours = ['#6fd6ff','#7df0b4',p.glow,'#ffd27a'] as const
/** One of the small lights of the dark, in each of its colours. */
const lights = colours.map((c,i) => define(`light${i}`,glow(0,0,44,44,c,.7) + oval(0,0,9,9,c) + oval(0,0,4,4,p.foam))).join('')
/** Lights that come and go together, every `n`th of them. */
const twinkle = (all: readonly string[], box: Box, n: number, ms: number): readonly Piece[] => Array.from({ length: n },(_,i) => moves(lights + all.filter((_,k) => k%n === i).join(''),box,{ ms: ms+830*i, from: (ms+830*i)*(.2+i*.43%1), back: true, ease: 'ease-in-out', steps: [{ seen: 1 },{ at: .35, seen: .9 },{ seen: .28 }] },hangs(3,4,5200+900*i,700*i)))
/** Lights hung along a line, as a colony of them hangs. */
const hung = (points: readonly At[], n: number): readonly Piece[] => [still(stroke(trail(points,n*3).map((s,i) => `${i ? 'L' : 'M'}${round(s.x)} ${round(s.y)}`).join(''),'#8fd8c8',4,.6),[230,200,810,200]),
  ...twinkle(trail(points,n).map((s,i) => use(`light${i%4}`,s.x,s.y+(i%2 ? 12 : 4),.75+.25*(i%3)/2)),[200,190,870,240],3,2900)]

/** The small lights far out. */
const out = () => { const r = sequence(23); return Array.from({ length: 90 },() => { const x = 1080+880*r(), y = 60+720*r(), k = .12+.3*r()*r(); return use(`light${Math.floor(4*r())}`,x,y,k,0,false,.35+.5*r()) }) }
/** The rock that hangs over her ledge like a wave, and the dark under it. */
const over = 'M-20 -20H960C1040 40 1080 120 1030 190C980 240 860 214 740 212C560 208 380 232 270 320C160 410 110 540 116 680C120 760 100 820 70 880H-20Z'
const shelter = 'M60 880C100 820 120 760 116 680C110 540 160 410 270 320C380 232 560 208 740 212C860 214 980 240 1030 190C1060 300 1060 420 1030 560C1010 680 1040 780 1080 880Z'
function rock() {
  return gradient('rock',['#8a7aa8','#5a4a80','#33265a','#1c1438']) + `<radialGradient id="hollow" gradientUnits="userSpaceOnUse" cx="782" cy="400" r="760"><stop offset="0" stop-color="#cdb9ee"/><stop offset=".24" stop-color="#7a66a4"/><stop offset=".6" stop-color="#33265a"/><stop offset="1" stop-color="#160f2c"/></radialGradient>` +
    '<linearGradient id="off"><stop offset=".72" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="inside"><path d="M60 -20H1080V900H60Z" fill="url(#off)"/></mask>' + path(shelter,'url(#hollow)').replace('/>',' mask="url(#inside)"/>') + path(over,'url(#rock)',line(),6) + stroke('M960 -10C1040 44 1072 118 1026 182M150 90q60 40 40 110M420 60q-30 50 20 90M700 50q60 30 40 90M40 380q50 30 30 100M60 620q30 30 20 80',line(),6,.4) +
    stroke('M1024 196C980 236 860 206 740 204C556 200 372 224 262 312C152 402 102 536 108 680','#c9b8ee',7,.5)
}
const sand = 'M-20 838C160 822 330 846 540 842C760 838 960 812 1180 806C1420 800 1620 812 1780 836C1880 852 1920 900 1940 1020'
/** The ledge before it, going off into the dark at its end. */
const ledge = (edge = sand) => gradient('sand',['#a08fc0','#6a5890','#3a2c62','#1c1438']) + path(edge+'H-20Z','url(#sand)',line(),6) + stroke(edge,'#d9cbf6',6,.55)
/** The same where nobody practises: it ends a little before the door, over the deep. */
const brink = 'M-20 838C160 822 330 846 540 842C760 838 900 828 1050 836C1130 842 1156 862 1170 900C1184 940 1178 980 1204 1040'
/** Snow lying heaped: a soft white back, lilac underneath. */
const heap = (d: string) => shape(d,coat('#e9e1f2','#ab99ca'),fine)
/** What falls here, come in on her and turned down like a quilt. */
const quilt = () => heap(covered) + stroke('M330 676Q360 640 410 640T500 624M560 640Q610 620 660 632T760 664M430 690Q480 664 540 676T650 684','#8f7cb4',6,.5) + shape(turned,coat('#fbf8ff','#d3c6e8'),fine)
const string = 'M1030 130Q1420 290 1990 70'

export const sparks: Place = {
  behind: away => [still(water('sparks',away ? { pool: [1420,260,600,400], far: ['passage',.6], foot: 1, shine: .6, light: '#a99be0' } : { pool: [1440,560,620,400], far: ['passage',.8], foot: .9, top: .4, shine: .55, light: '#a99be0' })), ...twinkle(out(),[1060,40,900,760],3,4300),
    still(rock() + (away ? ledge(brink) : ledge() + oval(520,840,350,20,'#120a26',.5) + oval(1390,836,290,22,'#120a26',.5))),
    ...hung([[250,336],[360,372],[470,300],[600,262],[700,300],[800,250],[930,240],[1010,262]],13), ...away ? [] : [still(stroke(string,line(),14) + stroke(string,'#b9a9d8',7),[1020,60,940,180]),
    ...twinkle(trail([[1060,142],[1230,196],[1420,214],[1630,194],[1960,84]],11).map((s,i) => use(`light${(i+2)%4}`,s.x,s.y+16,.9)),[1010,40,950,260],2,3700)],
    ...flecks(12,43,{ box: [1090,100,820,680], y: -120, ms: 14900, color: '#d9cbf6' }).map(f => ({ ...f, only: true as const }))],
  lamp: d => hanging(782,214,352,'#b9a9d8',d.asleep ? null : '#efe6ff'),
  sleep: d => sleeper('sparks',{ shell: ['#8fa8d8','#e9e6f8'], shut: '#7484b8', rib: '#4c5690', soft: ['#5a3f8c','#8f74c4'], on: heap('M262 446Q262 408 300 406Q318 372 356 384Q384 390 380 420Q318 420 262 446Z') + heap('M640 372Q650 344 684 354Q716 350 728 380Q752 390 750 416Q700 390 640 372Z'), cover: quilt },d),
  practise: d => practice('sparks',{ hoops: bound.sparks, cord: '#b9a9d8', lift: barbell(136,54,['#8d7fb0','#f1ebfa'],'#d9b98a') },d),
  before: away => [still(heap('M-30 900Q-10 822 80 836Q130 806 196 838Q262 832 300 880Q120 910 -30 900Z') + heap('M880 874Q900 842 950 850Q990 836 1024 862Q1060 862 1070 884Q970 900 880 874Z') +
    pipes(1010,872,.55,'#7fc7d8','#e4f7f4','#3a5a86') + (away ? '' : coral(1770,850,.9,'#c77fe0','#f3d3ff',5) + mound(1690,850,.5,'#5f7fc0','#c5d8f5')) + food(330,880,18) + food(860,888,16) + at(250,884,fan(44,7,'#b9a0d8','#f3e9fb',line()),-12),[-30,680,1960,240])],
}
