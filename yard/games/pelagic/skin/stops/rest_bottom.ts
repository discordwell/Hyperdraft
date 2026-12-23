import { alive, hangs, moves, still, type Piece } from '../alive.ts'
import { actor, at, band, coat, define, fine, food, glow, gradient, ledge, line, oval, p, path, round, sequence, shape, sin, stand, stroke, use, water, type At } from '../unknowns/kit.ts'
import { hoops } from '../story/bones.ts'
import { flecks } from '../story/water.ts'
import type { Den, Place } from './rest.ts'
import { covered, practice, sleeper, turned } from './places.ts'
import { bound, hanging } from './things.ts'

const warm = '#ffc27a', bone = ['#f3e6cf','#fffaf0'] as const

/** The black smoker beside the den, its mouth alight, and the heat over it. */
function smoker(): readonly Piece[] {
  const r = sequence(19), foot = 850, top = 400, X = 1064
  const side = (y: number, s: number) => X+s*(44+58*((y-top)/(foot-top))**1.7+7*sin(y/21+s))
  const edge = (s: number) => Array.from({ length: 10 },(_,i) => { const y = s < 0 ? foot-i*50 : top+i*50; return `${round(side(y,s))} ${y}` })
  const stack = `M${[...edge(-1),...edge(1)].join('L')}Z`
  // The smoke goes up in puffs, each lot taking the last one's place.
  const smoke = ['','','','']
  for (let i=0; i<15; i++) { const t = i/14, k = 26+66*t; smoke[i%4] += glow(X+(18+70*t)*sin(5.4*t+.6)+(r()-.5)*20,top-20-430*t,k*1.8,k*1.4,'#4a4058',.95-.5*t) }
  return [still(glow(X,top,330,260,warm,.8),[X-340,top-270,680,540]), ...smoke.map((some,i) => moves(some,[X-280,-190,560,650],{ ms: 7400, from: 7400*(i/4+.4)%7400, about: [X,top], steps: [{ y: 74, seen: 0, size: .92 },{ at: .3, y: 24, seen: 1 },{ at: .62, y: -30, seen: .9, x: 5 },{ y: -92, seen: 0, size: 1.06, x: 12 }] })),
    still(shape(stack,coat('#4b4358','#8d8098'),fine) + `<clipPath id="stack"><path d="${stack}"/></clipPath><g clip-path="url(#stack)">` + glow(X,top,130,150,warm,.95) + stroke('M1028 430q-14 100 -6 200t-40 220M1078 430q16 110 6 200t30 220','#2c2538',7,.6) + stroke('M1044 440q-10 90 2 170','#a89bb4',5,.6) + '</g>' +
    shape(`M${X-60} 404Q${X-50} 380 ${X} 382T${X+60} 404Q${X+46} 422 ${X} 422T${X-60} 404Z`,coat('#5f5568'),fine) + oval(X,402,40,10,warm) + oval(X,403,26,6,'#fff6d8'),[X-140,370,280,500]),
    moves(glow(X,top,120,70,'#ffe0a0',.8),[X-130,top-80,260,160],{ ms: 1900, back: true, ease: 'ease-in-out', about: [X,top], steps: [{ seen: .15 },{ at: .3, seen: .6 },{ at: .5, seen: .3 },{ seen: 1, size: 1.08 }] })]
}
/** Two of the whale's ribs, meeting over the bed. */
const rib = (s: number) => {
  const points = ([[-452,900],[-470,680],[-420,410],[-276,238],[-70,176],[16,172]] as const).map(([x,y]): At => [530+s*x,y])
  return path(band(points,46,26),'url(#rib)',line(),7) + stroke(points.slice(1).map(([x,y],i) => `${i ? 'L' : 'M'}${x} ${y}`).join(''),'none',1) +
    stroke(s < 0 ? 'M988 640C986 510 940 400 860 320' : 'M64 700C58 540 100 410 180 324','#fffdf4',11,.8) + stroke(s < 0 ? 'M960 720q14 10 24 4M934 520q14 10 24 4M846 366q12 12 22 10' : 'M96 760q14 10 24 4M108 560q14 10 24 4M192 384q12 12 22 6','#a48f86',5,.6)
}
/** A long bone, the middle of it at 0, 0: two knuckles on each end. */
const long = () => shape('M-118 -18H118C108 -62 160 -82 184 -48C196 -30 190 -12 176 0C192 12 196 34 182 50C158 82 108 62 118 18H-118C-108 62 -158 82 -182 50C-196 34 -192 12 -176 0C-190 -12 -196 -30 -184 -48C-160 -82 -108 -62 -118 -18Z',coat('#e8d8c4','#fff8e6'),6) + stroke('M-104 -7H96M-164 -44q10 -10 22 -4M136 -46q12 -10 24 0','#fff',7,.7)
/** What grows where the water is warm, soft and thick as felt. */
const felt = () => shape(covered,coat('#d9854a','#ffd79a'),fine) + stroke('M330 676q14 -20 28 0t28 0t28 0M470 640q14 -20 28 0t28 0t28 0M620 662q14 -20 28 0t28 0t28 0','#ffe6b8',6,.7) + shape(turned,coat('#ffdca6','#fff6de'),fine)
const sand = 'M-20 846C120 824 300 838 540 842C760 846 960 826 1180 818C1420 810 1700 822 1990 806'
/** The same where nobody practises: past the smoker it falls away into the deep. */
const brink = 'M-20 846C120 824 300 838 540 842C760 846 960 836 1130 838C1220 842 1246 868 1262 906C1276 944 1276 984 1304 1040'
const string = 'M1000 190Q1420 280 1990 90'
/** The shrimps that live on the smoker, a few of them always just moving. */
const shrimp = (): readonly Piece[] => {
  const r = sequence(6), all = ['','','','']
  for (let i=0; i<17; i++) { const y = 470+370*Math.sqrt(r()), s = r()*2-1; all[i%4] += use('shrimp',1064+s*(40+50*((y-400)/450)),y,.24+.14*r(),r()*70-35,i%2 > 0) }
  return all.map((some,i) => moves(define('shrimp',actor('vent_shrimp','bottom',0,0,150)) + some,[930,430,270,440],{ ms: 3100+870*i, from: 1300*i, ease: 'ease-in-out', about: [1064,860], steps: [{},{ at: .4 },{ at: .46, x: 3-2*i, y: -5, turn: .5 },{ at: .52, x: 5-3*i, y: -1 },{ at: .8, x: 5-3*i, y: -1 },{ at: .87, x: 1, y: 3, turn: -.4 },{}] }))
}

export const bottom: Place = {
  behind: away => [still(water('bottom',away ? { pool: [1460,260,600,420], far: ['fight',.4], foot: 1, top: .3, shine: .6, light: '#e2d3ee' } : { pool: [1440,560,640,420], far: ['fight',.6], foot: .3, top: 1, shine: .6, light: '#e2d3ee' })), ...flecks(26,14,{ y: -170, ms: 16700, color: p.pearl }),
    still((away ? '' : ledge('bottom',[[-20,700],[420,690],[980,684],[1500,694],[1990,704]])) + glow(530,470,560,420,warm,.75) + hoops(3,530,640) + glow(530,520,330,300,'#fff0cc',.75)), ...smoker(), ...shrimp(),
    still(gradient('sand',['#efe8ee','#a596b3','#5d5170']) + (away ? path(brink+'H-20Z','url(#sand)',line(),6) + stroke(brink,p.pearl,6,.8) : path(sand+'V1020H-20Z','url(#sand)') + stroke(sand,p.pearl,6,.8) + oval(520,842,350,20,'#4a3f66',.4) + oval(1390,836,290,22,'#4a3f66',.35)),[-20,800,2000,210]), ...away ? [] : [still(stroke(string,line(),14) + stroke(string,'#d9c9b0',7),[990,80,970,160])],
    alive(stand('tube_worms','bottom',176,690,230),{ ms: 8900 }), alive(stand('tube_worms','bottom',890,716,193,{ flip: true }),{ ms: 7100, from: 2600 })],
  lamp: d => hanging(782,240,352,'#d9c9b0',d.asleep ? null : '#fff3d0',300,280),
  sleep: d => sleeper('bottom',{ shell: bone, shut: '#d3c1a8', rib: '#a48f86', soft: ['#8a4a52','#c77f78'], cover: felt },d),
  practise: d => practice('bottom',{ hoops: bound.bottom, cord: '#d9c9b0', lift: long() },d),
  before: away => [still(gradient('rib',['#fff6da','#eaddc4','#bda9a8']) + rib(1) + rib(-1) + shape('M466 168C480 144 580 144 596 168C604 186 590 208 530 210C470 208 458 186 466 168Z',coat('#eaddc4','#fff6da'),7) + food(866,880,18) + food(920,896,14),[20,130,1020,800]),
    // In no hurry to be anywhere.
    ...away ? [] : [alive(stand('scaly_snail','bottom',290,868,110),{ ms: 6700, ways: [{ ms: 47000, from: 23500, back: true, steps: [{ x: -46 },{ x: 46 }] }] }), alive(stand('squat_lobster','bottom',1770,836,170,{ flip: true }),{ ms: 4300, ways: [{ ms: 13700, ease: 'ease-in-out', steps: [{},{ at: .46 },{ at: .5, x: -22, y: -5 },{ at: .54, x: -26 },{ at: .85, x: -26 },{ at: .9, x: -4, y: -5 },{}] }] }), still(food(1690,880,18),[1660,850,60,60])]],
}
