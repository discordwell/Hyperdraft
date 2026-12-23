import { along, band, blob, coat, stroke, type At } from '../scenes/kit.ts'
import { p } from '../palette.ts'
import { gradient, oval, path } from '../sea.ts'
import { moves, put, still, type Piece, type Way } from '../alive.ts'

const edge = p.ink, { round } = Math
const mantle = 'M44 -112C150 -170 320 -180 470 -138C580 -106 680 -52 764 0C680 52 580 106 470 138C320 180 150 170 44 112C20 40 20 -40 44 -112Z'
const fin = 'M440 -120C490 -210 560 -268 628 -276C676 -190 738 -80 772 0C738 80 676 190 628 276C560 268 490 210 440 120Z'
/** His arms, the far ones first, each from his mouth to its tip, and which side its suckers are on. */
const arms: readonly (readonly [cups: 1 | -1, ...At[]])[] = [
  [1,[-50,-66],[-180,-150],[-300,-150],[-360,-90],[-330,-50]], [-1,[-50,70],[-170,160],[-290,180],[-360,140],[-350,90]],
  [1,[-70,-40],[-210,-84],[-340,-60],[-400,0],[-370,40]], [-1,[-70,44],[-200,96],[-330,110],[-420,60],[-410,10]],
  [1,[-80,-14],[-200,-30],[-300,6],[-350,70],[-310,104]], [-1,[-78,18],[-190,40],[-280,96],[-300,170],[-250,196]],
]
/** The two he takes hold with. */
const reaching: readonly (readonly At[])[] = [[[-60,-50],[-190,-190],[-330,-250],[-470,-236]], [[-60,60],[-190,200],[-360,250],[-540,220]]]

function limb([cups, ...to]: readonly [cups: 1 | -1, ...At[]]) {
  const dots = along(to,9).filter(s => s.t > .12 && s.t < .94).map(s => { const r = 27*(1-.8*s.t); return oval(s.x+s.u*cups*r*.5,s.y+s.v*cups*r*.5,Math.max(3,r*.3),Math.max(3,r*.3),'#f7d3da') }).join('')
  return path(band(to,27,5),coat('#dcc6d8','#f3e6ee'),edge,6) + dots
}
function club(to: readonly At[], turn: 1 | -1) {
  const [x,y] = to.at(-1)!, tip = blob([[x+60,y-30],[x-10,y-48],[x-90,y-30],[x-150,y+turn*24],[x-96,y+34],[x-10,y+40],[x+60,y+22]])
  return path(band(to,17,13),coat('#dcc6d8','#f3e6ee'),edge,6) + path(tip,coat('#e3cede','#f7ecf2'),edge,6) +
    [[-100,0],[-66,-12],[-60,14],[-26,-16],[-18,12],[14,-10],[22,14]].map(([u,v]) => oval(x+u!,y+v!,11,11,p.red) + oval(x+u!,y+v!,5,5,'#ffe3e3')).join('')
}

/** How his arms go: each about where it leaves him, no two in step. */
const sways = (about: At, i: number, by: number): Way => ({ ms: 2900+370*(i*3%5), from: 1100*i, back: true, ease: 'ease-in-out', about, steps: [{ turn: -by },{ turn: by }] })
/** What of a round he is flushed for, and the round: his pack answers him in it (shelf.ts). */
export const FLUSH = { ms: 6400, from: 5600 } as const

/** Carmine lit up to be looked at, 1500 from the ends of his long arms to his tail at `k` 1, his eye at `x`, `y`: his arms and his body, and the red that comes up in it. */
export function carmine(x: number, y: number, k: number, angle: number): readonly Piece[] {
  const his = put(x,y,k,angle)
  const blade = (u: number, h: number, w: number) => `M${u} ${-h}C${u+w} ${round(-h*.5)} ${u+w*.6} ${round(h*.1)} ${u+w*1.5} ${round(h*.62)}C${u+w*.5} ${round(h*.5)} ${u-w*.2} ${round(h*.2)} ${u} ${-h}Z`
  const coats = gradient('carmine',['#fff6fa','#e9dbe6','#c9b3cd','#b79fc2']) + gradient('carmine-fin',['#e9dbe6','#bfa8c9']) + `<clipPath id="carmine-body"><path d="${mantle}"/></clipPath>`
  const arm = (i: number) => moves(his.art(limb(arms[i]!)),his.box(-460,-240,470,480),sways(his.to(-50,i%2 ? 40 : -40),i,2.2))
  const long = (i: 0 | 1) => moves(his.art(club(reaching[i]!,i ? -1 : 1)),his.box(-720,i ? -20 : -330,730,340),sways(his.to(-60,i ? 60 : -50),i+6,3))
  return [
    long(0), arm(0), arm(1),
    still(coats + his.art(`<g stroke="${edge}" stroke-width="14">${path(fin,edge)}${path(mantle,edge)}</g>` + path(fin,'url(#carmine-fin)') + stroke('M560 -210L520 -120M620 -230L580 -100M670 -160L640 -70M560 210L520 120M620 230L580 100M670 160L640 70','#a88fb8',5,.7) + path(mantle,'url(#carmine)') +
      `<g clip-path="url(#carmine-body)">${path(blade(150,150,58)+blade(262,158,56)+blade(374,146,50)+blade(480,120,42),p.red)}${stroke('M70 -96C180 -146 330 -152 470 -112','#fff',14,.75)}${[[120,90],[240,120],[350,116],[210,-20],[330,20],[440,60],[560,-40],[600,30],[90,10],[560,60]].map(([u,v],i) => oval(u!,v!,7+i%3*3,7+i%3*3,p.red,.75)).join('')}</g>`),his.box(-20,-300,810,600)),
    { ...moves(gradient('flush',['#ff3b55','#d2203e','#8f1633']) + his.art(path(mantle,'url(#flush)')),his.box(-20,-190,810,380),{ ...FLUSH, steps: [{ seen: 0 },{ at: .02, seen: .85 },{ at: .06, seen: .3 },{ at: .1, seen: .8 },{ at: .3, seen: 0 },{ seen: 0 }] }), only: true },
    still(his.art(path('M56 -112C-20 -146 -96 -118 -110 -50C-118 10 -104 82 -40 112C-4 126 34 122 56 112C76 40 76 -40 56 -112Z',coat('#d6455a','#f0c2cc'),edge,7)),his.box(-130,-150,220,300)),
    arm(2), arm(3), arm(4), arm(5), long(1),
    still(his.art(oval(-14,-6,86,84,edge) + oval(-14,-6,79,77,'#f8ddd2') + oval(-18,-4,62,62,p.red) + oval(-20,-3,54,55,p.pupil) + oval(-42,-28,15,11,p.foam) + oval(4,24,8,6,p.foam,.6) +
      path('M-108 -44C-70 -72 10 -74 76 -20C84 -60 50 -108 -14 -110C-70 -110 -104 -84 -108 -44Z',coat('#c03449','#e88a97'),edge,6)),his.box(-120,-130,220,230)),
  ]
}
