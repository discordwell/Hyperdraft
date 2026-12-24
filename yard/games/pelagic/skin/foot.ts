import { alive, hangs, moves, type Piece } from './alive.ts'
import { p, type Act } from './palette.ts'
import { YOLK } from './pool/holdfast.ts'
import { FOAM, PLEATS } from './pool/man_o_war.ts'
import { GOLD, WHISKER } from './pool/sea_lion.ts'
import { placement, portrait, profile, type Held } from './profile.ts'
import { at, band, blob, type At } from './scenes/kit.ts'
import { gradient, oval, path } from './sea.ts'
import { define, stand, use } from './unknowns/kit.ts'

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
  const lamps = ([[-132,-88,.7,0],[-184,28,.64,1]] as const).map(([u,v,big,i]) => ({ X: x+u*k, Y: y+v*k, z: big*k, i }))
  const turns = (i: number, from: number, to: number) => ({ ms: 5200, ease: 'linear', steps: ([[0,0],[.46,0],[.48,1],[.94,1],[.96,0],[1,0]] as const).map(([at,on]) => ({ at, seen: on === i ? to : from })) })
  return [
    ...lamps.map(({ X, Y, i }) => moves(light(X,Y,190*k,160*k),box(X,Y,200,170),sways,turns(i,.12,1))),
    moves(`<g transform="${placement(her,x+18*k,y+14*k,450*k,300*k,true)}">${her.shadow(dark)}</g>`,box(x,y,290,220),sways),
    ...lamps.map(({ X, Y, z }) => moves(at(X,Y,lid(1,-9)+lid(-1,-3)+path('M-38 2Q0 12 38 2Q0 5 -38 2Z','#fff3b8'),0,z),box(X,Y,60,60),sways)),
    ...lamps.map(({ X, Y, z, i }) => moves(at(X,Y,lid(1,38)+lid(-1,34)+oval(0,1,36,32,'#ffe89a')+oval(-7,-7,17,14,'#fffbe2'),0,z),box(X,Y,60,60),sways,turns(i,0,1))),
  ]
}

/** Four shapes that hang from one another: the sail with the foam about it, and under it, each on its stalk, a trumpet, a spring and a bunch. */
const colony: Who = (act, { x, y, k }) => {
  // Of the sail the pleats are seen, and the foam.
  const sail = profile('war_sail',act,false), kept = [[FOAM,FOAM],...PLEATS] as const
  const inked = sail.body.replace(/(fill|stroke)="(?!none)([^"]*)"/g, (_, role, color: string) => `${role}="${kept.find(([k]) => color === k || color.startsWith('url(#coat'+k.slice(1)))?.[1] ?? p.ink}"`)
  const under = ([['war_brood',104,74,-3],['war_sting',12,86,0],['war_mouth',-86,76,2]] as const).map(([id,u,v,turn],i) => {
    const art = profile(id,act,false), X = x+u*k, Y = y+v*k
    return moves(`<g transform="${placement(art,X,Y,150*k,206*k,true,turn)}">${art.shadow(p.ink)}</g>`,[X-110*k,Y-120*k,220*k,250*k],hangs(3*k,2*k,2600+500*i,700*i,4,[X,Y-100*k]))
  })
  return [...under, moves(`<g transform="${placement(sail,x,y-92*k,390*k,214*k,true)}">${inked}</g>`,[x-230*k,y-220*k,460*k,260*k],hangs(7*k,5*k,3400,0,2.4,[x,y-60*k]))]
}
/** The round one looks into, alight, far off in the dark; and along what lies behind it one light after another. */
const tunnel: Who = (act, { x, y, k }) => {
  const all = profile('fire_body',act,false), dark = '#271539', X = x-152*k, Y = y+26*k, sways = hangs(11*k,7*k,4200,0,2,[x,y])
  const lights = ([[-84,30,17],[-42,34,16],[2,28,15],[44,8,14],[86,-18,13],[126,-42,10],[158,-50,8]] as const).map(([u,v,r],i) => {
    const a = x+u*k, b = y+v*k, at = (n: number) => (n+i*.09)%1
    const steps = [{ at: 0, seen: .1 },{ at: .04+at(.05)*.9, seen: .1 },{ at: .12+at(.05)*.86, seen: 1 },{ at: .3+at(.05)*.7, seen: .1 },{ at: 1, seen: .1 }]
    return moves(([-1.5,-.5,.5,1.5] as const).map((n,j) => oval(a+(j%2 ? 7 : -5)*k,b+n*1.22*r*k,r*.62*k,r*.6*k,i%2 ? '#ffb65a' : '#ffe08a')).join(''),[a-40*k,b-60*k,80*k,120*k],sways,{ ms: 3600, ease: 'linear', steps })
  })
  const ring = (r: number, color: string, u = 0) => oval(X-u*k,Y,r*.8*k,r*k,color)
  return [
    moves(light(X-10*k,Y,230*k,200*k),[X-250*k,Y-210*k,500*k,420*k],sways,{ ms: 2900, back: true, ease: 'ease-in-out', about: [X,Y], steps: [{ seen: .7, size: .95 },{ seen: 1, size: 1.05 }] }),
    moves(`<g transform="${placement(all,x,y,450*k,240*k,true)}">${all.shadow(dark)}</g>`,[x-250*k,y-140*k,500*k,280*k],sways),
    ...lights,
    moves(ring(47,'#ff9f3f')+ring(39,'#6a1c50',2)+ring(30,'#ffd35f',4)+ring(22,'#3b1040',6)+oval(X-10*k,Y-5*k,5*k,6*k,'#fff2a6'),[X-60*k,Y-60*k,120*k,120*k],sways),
  ]
}

/** The same Carmine at the foot of Act 3 each time, and with him how he will fight: his small ones before his arms; his arms full of whale; his black cloud, and in it what it has covered. */
const carmine = shape('carmine')
const herds: Who = (act, at) => {
  // Of a small one an eye is seen: it looks back.
  const small = define('small-one',portrait('pack_squid',act,0,0,132,90,true,0,p.ink)+oval(-16,0,8,8,p.foam)+oval(-14,0,4,4,p.ink))
  return [
    ...([[-176,-86,1,18],[-236,2,1.14,-4],[-166,90,.95,-20]] as const).map(([u,v,big,angle],i) => {
      const X = at.x+u*at.k, Y = at.y+v*at.k, r = 92*big*at.k
      return moves(small+use('small-one',X,Y,big*at.k,angle),[X-r,Y-r,2*r,2*r],hangs((8+3*i)*at.k,(5+2*i)*at.k,1500+300*i,500*i,4,[X,Y]))
    }),
    ...carmine(act,{ ...at, x: at.x+52*at.k }),
  ]
}
const feasts: Who = (act, at) => {
  const { x, y, k } = at
  // The whale's tail, torn off, its flukes to the left and the raw end at his mouth; it hangs as he does, so it stays in his arms.
  const tail = 'C-92 -38 -128 -30 -154 -26C-172 -62 -212 -112 -290 -132C-284 -88 -280 -34 -240 2C-282 36 -288 92 -296 138C-216 118 -174 66 -154 30C-128 32 -92 42 -48 50'
  const raw = 'C-36 46 -34 32 -18 34C2 32 -10 16 6 12C18 4 0 -6 6 -16C6 -30 -14 -20 -20 -34C-30 -46 -38 -36 -48 -44Z'
  const drawn = path(`M-48 -44${tail}${raw}`,'#a9bcc6',p.ink,9) + path('M-48 50C-92 42 -128 32 -154 30C-174 66 -216 118 -296 138C-232 104 -204 48 -160 10C-122 12 -84 18 -50 22Z','#7a8fa0') +
    path('M-226 1Q-196 0 -166 2M-268 -104Q-238 -58 -196 -26','none','#e4eadb',7) +
    path(`M-74 -43C-64 -24 -84 -8 -72 4C-64 20 -82 32 -72 47L-48 50${raw.replace('Z','')}Z`,'#f4e4d6') + path('M-50 -40C-44 -24 -60 -8 -50 4C-44 18 -58 30 -48 46C-36 42 -34 30 -18 32C0 30 -12 15 4 11C16 4 -2 -6 4 -15C4 -28 -15 -18 -21 -32C-30 -43 -38 -33 -50 -40Z','#c4495f') + oval(-24,3,15,14,'#f4e4d6') + oval(-24,3,7,6,'#8c3450')
  return [moves(`<g transform="translate(${x-34*k} ${y-2*k}) rotate(4) scale(${.86*k} ${.84*k})">${drawn}</g>`,[x-345*k,y-140*k,370*k,320*k],hangs(9*k,5*k,3400,0,1.2,[x,y-18*k])),...carmine(act,{ x, y: y-18*k, k })]
}
const blackens: Who = (act, at) => {
  const { x, y, k } = at
  // A billow: rounds that lie in one another, and a paler one within each, so all together have one dark rim.
  const puff = (u: number, v: number, r: number, i: number) => {
    const X = x+u*k, Y = y+v*k, R = r*k, n = 6, about = [[X,Y,R*.8] as const,...Array.from({ length: n },(_,j) => { const a = j*2*Math.PI/n+i*.7, q = R*(.5+.12*Math.sin(j*2.4+i)); return [X+R*.62*Math.cos(a),Y+R*.52*Math.sin(a),q] as const })]
    return moves(about.map(([a,b,q]) => oval(a,b,q,q,'#0b0e1f')).join('')+about.map(([a,b,q]) => oval(a-q*.07,b-q*.1,q*.8,q*.78,'#1e2549')).join(''),[X-1.4*R,Y-1.4*R,2.8*R,2.8*R],
      { ms: 3600+450*i, from: 900*i, back: true, ease: 'ease-in-out', about: [X,Y], steps: [{ size: .94, turn: -6 },{ size: 1.08, turn: 7, x: -7*k }] })
  }
  const card = (u: number, v: number, turn: number, i: number) => {
    const X = x+u*k, Y = y+v*k
    return moves(`<g transform="translate(${X} ${Y}) rotate(${turn}) scale(${1.7*k})">${path('M-24 -34H24V34H-24Z',p.foam,p.ink,6)}${path('M-14 -8Q0 -24 14 -10L20 -17V0L14 -6Q0 7 -14 -8Z',p.ink)}</g>`,[X-80*k,Y-80*k,160*k,160*k],hangs(6*k,4*k,3000+400*i,600*i,5,[X,Y]))
  }
  return [puff(60,-88,60,0),puff(-46,-100,72,1),puff(-150,-72,78,2),...carmine(act,{ ...at, x: at.x+30*k }),card(-206,-34,-16,0),card(-126,30,10,1),puff(-246,34,72,4),puff(-170,92,74,5),puff(-72,104,52,6)]
}

const waiting: Readonly<Record<string,Who>> = {
  'boss-1': shape('broadbill'),
  'boss-1b': following,
  'boss-1c': thief,
  'boss-1d': colony,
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
  'boss-2d': tunnel,
  'boss-3': herds,
  'boss-3b': feasts,
  'boss-3c': blackens,
}

/** The one at the foot of an act's slope, about `x` and `y`, `k` times its size; one nobody has drawn there stands as the act's first. */
export const foot = (n: number, act: Act, key = '', x = 741, y = 1096, k = 1) => (waiting[key] ?? waiting[`boss-${n}`]!)(act,{ x, y, k })
