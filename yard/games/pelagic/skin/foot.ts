import { alive, hangs, moves, type Piece } from './alive.ts'
import { p, type Act } from './palette.ts'
import { YOLK } from './pool/holdfast.ts'
import { GOLD, WHISKER } from './pool/sea_lion.ts'
import { placement, portrait, profile, type Held } from './profile.ts'
import { at, band, blob, type At } from './scenes/kit.ts'
import { gradient, oval, path } from './sea.ts'
import { stand } from './unknowns/kit.ts'

// Who waits at the foot of a slope, on its map (slope.ts), by the key of the fight there (content/keys.ts `FIGHTS`):
// a shape without a face in Act 1 and Act 3, and in the Sparks, where nobody is known before she is met, a light and no more
// than it falls on.

type Spot = { readonly x: number, readonly y: number, readonly k: number }
type Who = (act: Act, at: Spot) => readonly Piece[]

/** One shape in ink that hangs there and moves its limbs as it does in a hunt. */
const shape = (id: 'broadbill' | 'carmine'): Who => (act, { x, y, k }) =>
  [alive(stand(id,act,x+18*k,y,390*k,{ flip: true }),{ ink: p.ink, blinks: 0, ms: 5200, ways: [hangs(9*k,5*k,3400,0,1.2,[x,y])] })]
/** A shape in ink with what is white of it left white, or what is of the colours `keeps`. */
function dipped(id: 'gloves' | 'sea_lion', act: Act, held: Held, x: number, y: number, w: number, h: number, angle = 0, keeps: readonly string[] = [p.foam]) {
  const art = profile(id,act,false,held)
  const inked = art.body.replace(/(fill|stroke)="(?!none)([^"]*)"/g, (_, role, color: string) => `${role}="${keeps.find(k => color === k || color.startsWith('url(#coat'+k.slice(1))) ?? p.ink}"`)
  return `<g transform="${placement(art,x,y,w,h,true,angle)}">${inked}</g>`
}
/** Broadbill is one line; Gloves is two paddles, their ends white in the black of him, and a following. */
const following: Who = (act, { x, y, k }) => [
  ...([[143,-96,150,-9],[201,-13,128,-4],[147,64,138,5]] as const).map(([u,v,w,angle],i) => {
    const X = x+u*k, Y = y+v*k, r = w*.62*k
    return moves(`<g opacity=".72">${portrait('silky',act,X,Y,w*k,90*k,true,angle,p.ink)}</g>`,[X-r,Y-r,2*r,2*r],hangs((13-3*i)*k,(4+2*i)*k,2300+500*i,800*i,2,[X,Y]))
  }),
  moves(dipped('gloves',act,{ coil: .55 },x-69*k,y,400*k,250*k,3),[x-300*k,y-150*k,470*k,300*k],hangs(8*k,5*k,3600,900,1.4,[x,y])),
]

/** All neck, whiskers and a gold tooth; and behind him, white in his wake, what he took. */
const thief: Who = (act, { x, y, k }) => [
  ...([[118,-92,16],[196,-38,-9],[238,36,24]] as const).map(([u,v,turn],i) => {
    const X = x+u*k, Y = y+v*k, card = `<g transform="translate(${X} ${Y}) rotate(${turn}) scale(${k*(1-.1*i)})">${path('M-21 -30H21V30H-21Z',p.foam,p.ink,7)}${path('M-10 4Q0 -12 12 0L18 -7V9L12 3Q0 14 -10 4Z',p.ink)}</g>`
    return moves(card,[X-45*k,Y-45*k,90*k,90*k],hangs((11-2*i)*k,(5+2*i)*k,2500+400*i,700*i,7,[X,Y]))
  }),
  moves(dipped('sea_lion',act,{ strike: .5 },x-40*k,y+10*k,420*k,310*k,2,[GOLD,WHISKER]),[x-290*k,y-190*k,520*k,390*k],hangs(9*k,6*k,3300,400,2,[x+40*k,y+30*k])),
]

const lamp = gradient('lamp',['#fff3b8','#f2c14ecc','#c9862e55','#c9862e00'],true)
/** Something alight in the canyon's mouth, `x` across and `y` down. */
const light = (x: number, y: number, w: number, h: number) => lamp + oval(x,y,w,h,'url(#lamp)')

/** A bell of arms, wide and dark, shut round the one light down there: a pale disc with a yolk in the middle of it. */
function bell() {
  const dark = '#271539', { sin, cos, PI, round } = Math
  // Each arm leaves the hub over the light, goes out, comes down round it and turns up at its end; the last two close under it.
  const arms: readonly (readonly At[])[] = [
    [[-40,-92],[-128,-104],[-214,-48],[-244,34],[-286,52],[-300,18]], [[40,-92],[128,-106],[210,-54],[246,30],[288,44],[298,8]],
    [[-30,-86],[-104,-76],[-160,-8],[-166,74],[-204,112],[-236,90]], [[30,-86],[106,-78],[158,-12],[170,70],[208,106],[238,80]],
    [[-22,-80],[-80,-54],[-104,18],[-84,88],[-112,142],[-150,136]], [[22,-80],[82,-56],[106,14],[90,86],[118,136],[156,126]],
  ]
  const hug: readonly (readonly At[])[] = [[[-46,-104],[-84,-52],[-84,30],[-34,70],[20,66],[36,46]], [[46,-104],[86,-54],[86,26],[44,66],[-6,72],[-26,56]]]
  const one = (spine: readonly At[], r0: number, r1: number) => path(band(spine.map(([u,v]) => [u*.98,v*.98]),r0,r1),'#8f4d49') + path(band(spine,r0,r1),dark)
  // The web between them, hung from arm to arm.
  const half: readonly At[] = [[36,-118],[112,-112],[196,-58],[228,20],[196,34],[168,58],[138,26],[104,64],[78,20]]
  const web = blob([...half,[0,-34],...half.map(([u,v]): At => [-u,v]).reverse()])
  const frill = Array.from({ length: 26 },(_,i) => { const a = i/26*2*PI, r = 55+6*sin(i*2.6); return `M${round(38*cos(a))} ${round(34*sin(a))}L${round(r*cos(a+.12))} ${round(r*.9*sin(a+.12))}` }).join('')
  return lamp + at(0,0,
    `<g transform="rotate(-24 -20 -160)">${oval(-26,-176,74,88,dark)}</g>` + oval(0,-104,70,48,dark) + arms.map(a => one(a,21,3)).join('') + path(web,dark) +
    oval(0,6,150,116,'url(#lamp)') + path(frill,'none',YOLK.sting,5) + oval(0,0,43,39,YOLK.bell) + oval(-2,-2,21,20,YOLK.yolk) + oval(-9,-9,7,5,'#fff3bd') +
    hug.map(a => one(a,19,4)).join(''),0,.74)
}

/** A cloak in the dark, and what she holds up before it: two lamps behind lids. While the one is open the other is shut. */
const winks: Who = (act, { x, y, k }) => {
  const her = profile('flasher',act,false), dark = '#271539', lit = '#a2404c', sways = hangs(10*k,6*k,3900,0,2,[x+60*k,y]), box = (X: number, Y: number, w: number, h: number) => [X-w*k,Y-h*k,2*w*k,2*h*k] as const
  const lid = (s: number, open: number) => path(`M-46 ${-s*2}A46 46 0 0 ${s > 0 ? 1 : 0} 46 ${-s*2}Q0 ${-s*open} -46 ${-s*2}Z`,dark,lit,5)
  const lamps = ([[-106,-92,.7,0],[-176,22,.64,1]] as const).map(([u,v,big,i]) => ({ X: x+u*k, Y: y+v*k, z: big*k, i }))
  const turns = (i: number, from: number, to: number) => ({ ms: 5200, ease: 'linear', steps: ([[0,0],[.46,0],[.48,1],[.94,1],[.96,0],[1,0]] as const).map(([at,on]) => ({ at, seen: on === i ? to : from })) })
  return [
    ...lamps.map(({ X, Y, i }) => moves(light(X,Y,190*k,160*k),box(X,Y,200,170),sways,turns(i,.12,1))),
    moves(`<g transform="${placement(her,x+18*k,y+14*k,450*k,300*k,true)}">${her.shadow(dark)}</g>`,box(x,y,290,220),sways),
    ...lamps.map(({ X, Y, z }) => moves(at(X,Y,lid(1,-9)+lid(-1,-3)+path('M-38 2Q0 12 38 2Q0 5 -38 2Z','#fff3b8'),0,z),box(X,Y,60,60),sways)),
    ...lamps.map(({ X, Y, z, i }) => moves(at(X,Y,lid(1,38)+lid(-1,34)+oval(0,1,36,32,'#ffe89a')+oval(-7,-7,17,14,'#fffbe2'),0,z),box(X,Y,60,60),sways,turns(i,0,1))),
  ]
}

const waiting: Readonly<Record<string,Who>> = {
  'boss-1': shape('broadbill'),
  'boss-1b': following,
  'boss-1c': thief,
  // As Whisk sees her from above: her light alone.
  'boss-2': (_, { x, y, k }) => [
    moves(light(x-41*k,y+26*k,150*k,120*k),[x-191*k,y-94*k,300*k,240*k],{ ms: 2700, back: true, ease: 'ease-in-out', about: [x-41*k,y+26*k], steps: [{ seen: .74, size: .9 },{ seen: 1, size: 1.08 }] },hangs(10*k,6*k,4300,0)),
    moves(oval(x-41*k,y+26*k,11*k,11*k,'#fffbe2'),[x-56*k,y+11*k,30*k,30*k],hangs(10*k,6*k,4300,0)),
  ],
  'boss-2b': (_, { x, y, k }) => {
    const X = x-35*k, Y = y+32*k
    return [
      moves(light(X,Y-10*k,270*k,230*k),[X-270*k,Y-240*k,540*k,460*k],{ ms: 3100, back: true, ease: 'ease-in-out', about: [X,Y], steps: [{ seen: .7 },{ seen: 1, size: 1.05 }] }),
      moves(at(X,Y,bell(),0,.74*k),[X-250*k,Y-220*k,500*k,360*k],{ ms: 3100, back: true, ease: 'ease-in-out', about: [X,Y], steps: [{ size: .98, tall: .97 },{ size: 1.02, tall: 1.03 }] }),
    ]
  },
  'boss-2c': winks,
  'boss-3': shape('carmine'),
}

/** The one at the foot of an act's slope, about `x` and `y`, `k` times its size; one nobody has drawn there stands as the act's first. */
export const foot = (n: number, act: Act, key = '', x = 741, y = 1096, k = 1) => (waiting[key] ?? waiting[`boss-${n}`]!)(act,{ x, y, k })
