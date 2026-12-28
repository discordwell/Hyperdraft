import { alive, flat, hangs, moves, still, type Piece, type Way } from '../alive.ts'
import type { Act } from '../palette.ts'
import { along } from '../scenes/kit.ts'
import { flecks, rising, shafts } from '../story/water.ts'
import { dimmed, whale } from '../story/whale.ts'
import { at, coat, define, glow, gradient, inked, line, lit, oval, p, path, ring, round, sequence, shape, standHer, stroke, use, type At } from '../unknowns/kit.ts'
import { crest } from './frame.ts'
import { things } from './hoard.ts'

// Where the whale's things lie: high over the slope of Act 1, and she sinks away below. What fell out of her comes up out of
// her torn belly between two of the page's plates and hangs in the water round the three on the page (client/stops.tsx),
// small by her and large by us. Codex drew the water, the slope, the tear and where each stands; what hangs there and how
// she sinks is from the picture drawn beside it (2026-12-28).

/** What she had in her that no octopus drags home (hoard.ts `things`), each about 100 across. */
const bones = () => stroke('M-34 0H34M34 0L50 -14M34 0L50 14M-12 -18V18M4 -15V15M20 -11V11',line(),14) + stroke('M-34 0H34M34 0L50 -14M34 0L50 14M-12 -18V18M4 -15V15M20 -11V11','#efe9d4',6) + shape('M-54 0C-48 -20 -28 -20 -22 -12V12C-28 20 -48 20 -54 0Z',coat('#cfc7a8','#f6f1de'),5) + path('M-42 -5a4 4 0 1 0 .1 0Z',line())
const beak = () => shape('M-20 26C-28 -20 6 -46 42 -36C24 -24 18 -8 22 4C30 14 24 30 14 34C2 40 -14 38 -20 26Z',coat('#4a3346','#8b6f86'),5) + stroke('M-8 16C-10 -8 4 -24 20 -28','#c9b2c6',5,.7)
const boot = () => shape('M-22 -48H16L14 6C30 14 46 16 46 32V42H-24Z',coat('#5d4a3c','#a58a6c'),5) + shape('M-26 -52H20V-38H-26Z',coat('#7a6350','#c9ad88'),5) + stroke('M-22 32H44',line(),5,.6) + stroke('M-10 -28V20','#e6d2ae',5,.5)
const plank = () => shape('M-58 -10L-46 -14L52 -12L58 -2L50 2L56 10L-52 14L-46 6Z',coat('#7d6a4e','#c8b288'),5) + stroke('M-36 -2H30M-20 6H14',line(),4,.4) + path('M-40 -6a3 3 0 1 0 .1 0ZM40 -4a3 3 0 1 0 .1 0Z',line())
const swallowed = () => things() + Object.entries({ bones, beak, boot, plank }).map(([name,art]) => define(`h-${name}`,art())).join('')
type Find = 'bones' | 'beak' | 'boot' | 'plank' | 'whelk' | 'scallop' | 'coins' | 'flask' | 'button' | 'cup' | 'pearl' | 'spoon' | 'key'

/** From the feet of the three on the page (0) down to the tear (1): how far beside the stream's middle, how far down, how wide, how turned. */
const stream: readonly (readonly [Find, x: number, down: number, wide: number, angle: number])[] = [
  ['bones',5,.9,24,70],['pearl',-9,.8,12,0],['button',4,.68,14,0],['whelk',-5,.55,20,-30],['bones',5,.38,26,-62],['beak',-5,.2,22,30],['pearl',8,.05,13,0],
]
/** Round the three: beside the middle and over their feet, on a desk; how wide, how turned. The last ones hang nearest us. */
const cloud: readonly (readonly (readonly [Find, x: number, up: number, wide: number, angle: number])[])[] = [
  [['scallop',207,38,36,-24],['bones',238,92,46,42],['spoon',200,136,46,-50],['button',238,176,24,0],['cup',202,222,42,-20],['pearl',172,262,18,0],['beak',240,276,42,60]],
  [['whelk',302,322,46,20],['bones',386,306,58,-15],['key',470,340,58,40],['pearl',528,288,20,0],['scallop',622,240,56,30],['coins',640,330,42,20],['boot',648,150,64,-20],['beak',736,274,50,-40],['pearl',722,86,20,0],['bones',776,172,62,64]],
  [['flask',118,338,50,-30],['bones',22,308,54,10],['scallop',-66,346,54,20],['coins',-142,296,42,-15],['key',-222,246,66,-43],['beak',-198,166,48,20],['pearl',-242,112,20,0],['whelk',-212,46,48,-20]],
  [['plank',-300,336,84,-35],['bones',-404,302,78,12],['cup',-500,350,62,15],['boot',-596,262,88,30],['spoon',-668,372,86,-20],['scallop',-648,132,74,-25],['button',-606,52,28,0],['bones',-748,262,90,24],['flask',-802,372,74,-30],['pearl',-690,176,26,0]],
]

/** Where it all stands: the tear is under the water between the second thing's plate and the third's. */
function place(w: number, h: number) {
  const phone = h < 1000, m = w/2, pitch = phone ? 520 : 434, feet = round(h*crest(h)), below = feet+(phone ? 205 : 139), lane = round(m+pitch/2)
  const k = phone ? .86 : 1.06, angle = phone ? -6 : -10, a = angle*Math.PI/180, x = round(lane+3-k*(145*Math.cos(a)+119*Math.sin(a))), y = round(h-k*(phone ? 60 : 50))
  const lift = Math.min(1,(feet-12)/418), out: At = [round(x+k*(145*Math.cos(a)+119*Math.sin(a))),round(y+k*(145*Math.sin(a)-119*Math.cos(a)))]
  /** A point by the three, as it lies on a desk with the middle of their feet at 0 0. */
  const near = (u: number, up: number): At => [round(m+u*pitch/434),round(feet-up*lift)]
  return { w,h,m,phone,feet,below,lane,k,x,y,angle,out,near }
}
type Place = ReturnType<typeof place>

/** The little crests of light caught in the underside of the water. */
function ripples(w: number, h: number) {
  const r = sequence(733)
  let wide = '', fine = ''
  for (let i=0; i<24; i++) {
    const x = round(w*r()-100), y = round(h*(.008+.17*r()**2)), l = round(40+205*r()), b = round(3+12*r())
    const d = `M${x} ${y}q${round(l*.32)} ${-b} ${round(l*.54)} ${-round(b*.4)}t${round(l*.46)} ${-round(b*.4)}`
    if (i%3) fine += d
    else wide += d + `q${-round(l*.42)} ${b+5} ${-l} ${b}Z`
  }
  return path(wide,'#e1f5b61a') + stroke(fine,'#daf6c4',3,.16)
}
/** A few long leaves. */
const ribbons = (color: string, light: string) =>
  path('M-12 4C-26 -67 -15 -91 -42 -136C-66 -176 -60 -200 -39 -232C-44 -186 -31 -174 -14 -143C8 -102 -7 -56 3 3Z' +
    'M-2 1C-12 -58 4 -107 30 -132C49 -151 59 -178 54 -200C79 -166 63 -132 43 -111C16 -82 15 -50 12 5Z' +
    'M-6 -1C-16 -48 -53 -49 -73 -84C-89 -111 -78 -138 -87 -156C-57 -137 -66 -115 -43 -98C-14 -76 -2 -47 5 2Z' +
    'M8 1C6 -28 28 -54 59 -68C80 -77 88 -86 97 -110C104 -82 92 -61 68 -49C39 -33 29 -19 22 5Z',color) +
  stroke('M-4 -8Q-1 -102 -27 -150M7 -10Q8 -81 39 -121M-19 -43Q-31 -72 -55 -91M25 -22Q42 -45 66 -54',light,3,.54)

/** The open water, the slope far off in it, and the fine matter that came out with the rest. */
function open(q: Place) {
  const { w,h,m,feet,phone } = q, far = ribbons('#205c65','#55958a')
  const slope = at(0,0,far,-18,.76) + at(81,-551,far,-12,.61) + at(131,-493,far,15,.39) + at(209,-405,far,-8,.43) + at(296,-295,far,18,.32) + at(383,-238,far,1,.29) +
    path('M-24 -704Q17 -678 34 -632Q44 -611 74 -601L100 -540Q123 -498 165 -485Q203 -479 221 -432L246 -369Q266 -318 304 -310Q380 -296 411 -230Q437 -173 510 -156Q573 -139 613 -88L699 35H-24Z','#1b5264') +
    stroke('M-2 -677Q17 -655 34 -632Q44 -611 74 -601M100 -540Q123 -498 165 -485Q203 -479 221 -432M249 -361Q266 -318 304 -310Q380 -296 411 -230','#70ad9a',7,.38) +
    path('M5 -590Q61 -534 66 -482L36 -515L17 -486ZM102 -470Q166 -452 193 -384L155 -397L137 -353ZM237 -340Q351 -297 375 -258L292 -283Z','#487f7c') +
    path('M-30 -566Q18 -543 51 -471Q61 -450 98 -439Q152 -416 163 -356Q175 -302 224 -285Q278 -266 300 -206L327 -152Q349 -110 411 -97Q497 -85 544 24H-30Z','#143e57') +
    stroke('M-2 -543Q29 -518 51 -471Q61 -450 98 -439M163 -356Q175 -302 224 -285Q278 -266 300 -206','#4c8c83',9,.5)
  return gradient('fall-water',['#559f84','#388e83','#246e79','#19566c','#102e4b']) + path(`M0 0H${w}V${h}H0Z`,'url(#fall-water)') +
    glow(round(m-90),-48,round(w*.73),round(h*.87),'#cce989',.59) + glow(round(m+395),round(h*.26),round(w*.51),round(h*.74),'#72d9cb',.35) +
    glow(round(m+180),round(h*.83),round(w*.52),round(h*.33),'#4badb5',.44) + glow(round(m-175),feet-96,round(Math.min(930,w*.58)),phone ? 215 : 340,'#dbec91',.2) +
    gradient('fall-day',['#effab539','#b0ead916','#9ddfce00']) +
    path(`M${round(m-428)} -12H${round(m+85)}L${round(m-555)} ${h}H${round(m-1075)}ZM${round(m+250)} -12H${round(m+687)}L${round(m+170)} ${h}H${round(m-332)}Z`,'url(#fall-day)') +
    ripples(w,h) + `<g transform="translate(0 ${h}) scale(${Math.min(1,w/1780)} ${h/1000})" opacity=".52">${slope}</g>` + matter(q)
}
/** Fine matter along the way it hangs: grains by her, flakes by us. */
function matter({ near,feet,out,lane }: Place) {
  const r = sequence(71), all = [['#e0f3cf',2.5,.56],['#f4dd86',3.4,.6],['#9fe3d0',3.2,.58],['#fff9cf',4.5,.7]] as const, d = ['','','','']
  const ways: readonly (readonly [points: readonly At[], count: number, first: number, last: number])[] = [
    [[[out[0],out[1]+3],[lane+5,round((out[1]+feet)/2)],[lane-5,feet]],50,16,26],
    [[near(216,-12),near(207,43),near(236,103),near(207,157),near(129,211),near(22,258),near(-91,266),near(-182,230),near(-231,160),near(-299,300),near(-404,302),near(-640,280),near(-800,330)],110,19,110],
    [[near(221,32),near(257,83),near(240,230),near(386,306),near(561,251),near(710,229)],56,28,110],
  ]
  for (const [points,count,first,last] of ways) {
    const spine = along(points,12)
    for (let i=0; i<count; i++) {
      const n = spine[Math.floor(r()*spine.length)]!, side = (r()+r()-1)*(first+(last-first)*n.t), long = (.45+.55*n.t)*(1+5*r())
      d[Math.floor(r()*4)] += `M${round(n.x+n.u*side)} ${round(n.y+n.v*side)}l${round(long)} ${round((r()-.55)*long)}`
    }
  }
  return all.map(([color,wide,a],i) => stroke(d[i]!,color,wide,a)).join('')
}

/** Her far lip, split open at the top: the same edge takes a notch out of her and bounds the back wall of the opening. */
const breakLine = 'M-84 -6Q-72 -9 -62 3L-48 9L-37 3Q-28 16 -11 16L2 11Q22 18 39 5L48 -2L59 3L78 -6'
/** The tear in her belly, with her ribs standing in it and the last of what she had. */
function torn() {
  const dark = '#102b3a', rib = 'M-50 12Q-57 24 -54 36M-21 18Q-28 36 -20 54M9 17Q4 42 13 68M37 10Q36 28 38 48'
  return gradient('fall-inside',['#2d5060','#172d40','#081a2c']) + gradient('fall-fold',['#bcd8c4','#739a9c','#39566c']) +
    path(breakLine + 'Q95 1 110 17L83 20L66 38L48 43L37 64L21 68L4 91L-9 66L-37 55L-44 42L-69 38L-77 20L-109 19Z','url(#fall-inside)',dark,6) +
    path('M-65 25L-41 19Q-29 29 -12 31L3 25Q18 32 44 21L57 19L44 35L27 46L5 73L-14 56L-42 45Z','#0d1f2f') +
    stroke(rib,dark,14) + stroke(rib,'#dcdac6',8) + use('h-scallop',22,46,.36,22) + use('h-bones',-32,38,.38,-64) + use('h-pearl',-3,50,.2) +
    path('M-133 18Q-105 12 -88 -3Q-79 -13 -86 -26Q-65 -23 -60 -7L-47 -12Q-54 1 -54 14L-39 24L-44 36L-22 46L-5 45L-2 60L16 63L5 93L-12 70L-40 61L-48 48L-75 42L-78 27L-98 23Z','url(#fall-fold)',dark,4.5) +
    path('M5 93L16 62L31 47L40 31L53 27L65 9L59 -10Q74 -8 84 -21Q87 -7 83 1L103 6L122 19L96 16L77 31L69 46L51 50L36 72L24 72Z','url(#fall-fold)',dark,4.5) +
    path('M-81 -19Q-72 -14 -69 1L-57 10L-64 15L-80 1Z','#6a9395') + path('M72 -9L81 -16L77 -1L69 11L75 5Z','#d1dfcb') +
    stroke('M-112 14Q-95 10 -86 2M-79 -18Q-67 -13 -65 -3M-52 17L-44 23M-37 43L-22 50L-10 50M-3 68L5 82M27 58L36 48M52 32L60 27M76 13L91 10L103 13','#b6d5c6',3.5,.91) +
    stroke('M-119 24L-91 31L-83 43M-72 49L-53 54L-47 66L-29 70M-7 87L-2 105L6 113M47 73L62 56L78 53L85 36L107 25M96 33L118 26',dark,3,.72)
}

/** For as long as they look: she and what is near her go down, and what is near us hardly. */
const sinks = (y: number, turn = 0, about?: At): Way => ({ ms: 75000, once: true, ease: 'cubic-bezier(.16,.42,.6,1)', steps: [{ y: 0 },{ y, turn }], ...(about ? { about } : {}) })
function sinking({ x,y,k,angle,out,w,h }: Place): Piece {
  const opening = `translate(${x} ${y}) rotate(${angle}) scale(${k} ${-k}) translate(145 119) rotate(-15) scale(1 -1)`, left = round(x-650*k), top = round(y-400*k)
  const deep = gradient('fall-distance',['#061d39d8','#082e4ac8','#0c4059b4','#19566b9c'])
  return moves(swallowed() + `<clipPath id="fall-cut"><path transform="${opening}" d="${breakLine}V-640H930V650H-1100V-640H-84Z"/></clipPath><g clip-path="url(#fall-cut)">${whale(x,y,k,angle,deep + dimmed('#0b3350',.4) + dimmed('url(#fall-distance)',.85))}</g>` +
    `<g transform="${opening}" stroke-linecap="round" stroke-linejoin="round">${torn()}</g>`,[left,top,Math.min(round(1430*k),w+40-left),h+30-top],sinks(44,-1.2,out),hangs(0,4,9800,0,.25,out))
}

/** What hangs together in the water, on a piece no larger than it is. */
function lot(all: readonly { readonly art: string, readonly x: number, readonly y: number, readonly wide: number }[], i: number, sunk: number): readonly Piece[] {
  if (all.length === 0) return []
  const x0 = Math.min(...all.map(it => it.x-.7*it.wide)), y0 = Math.min(...all.map(it => it.y-.7*it.wide)), x1 = Math.max(...all.map(it => it.x+.7*it.wide)), y1 = Math.max(...all.map(it => it.y+.7*it.wide))
  return [moves(swallowed() + all.map(it => it.art).join(''),[round(x0),round(y0),round(x1-x0),round(y1-y0)],sinks(sunk),hangs(2+2*i,3+2*i,5600+900*i,1300*i,.3+.12*i,[round((x0+x1)/2),round((y0+y1)/2)]))]
}
function hanging(q: Place): readonly Piece[] {
  const { near,feet,lane,out,phone,w,m } = q, put = (name: Find, x: number, y: number, wide: number, angle: number) => ({ art: use(`h-${name}`,x,y,round(wide)/100,angle), x, y, wide })
  const up = stream.map(([name,dx,down,wide,angle]) => put(name,lane+dx,round(feet+(out[1]-feet)*down),wide,angle))
  const air = (x: number, y: number, r: number) => path(ring(x,y,r),'#c4f9e81a','#c5f5dfac',Math.max(1,r*.14)) + oval(x-r*.34,y-r*.41,r*.23,r*.15,'#f8ffe9',.9)
  return [
    ...lot(up.slice(0,4),0,30),...lot(up.slice(4),0,10),
    ...rising(air,[[lane-7,out[1]-70,5],[lane+3,out[1]-96,7],[lane+10,out[1]-116,4.5]],{ up: 230,ms: 17300 }),
    ...cloud.flatMap((some,i) => lot(some.flatMap(([name,u,v,b,angle]) => {
      const [x,y] = near(u,v), wide = b*(phone ? .84 : 1)
      // The page's title is over the middle; on a phone its buttons are over the right of the top, and the rope over the left edge.
      return y < .4*wide+8 || x < (phone ? 118 : .3*wide) || x > w-.3*wide || phone && (Math.abs(x-m) < 240 && y < 104 || x > w-440 && y < 84+.4*wide) ? [] : [put(name,x,y,wide,angle)]
    }),i+1,[8,6,4,2][i]!)),
  ]
}

/** The near edge of the slope runs out of sight before it can reach her. */
function ledge({ w,h,phone }: Place): readonly Piece[] {
  const k = Math.min(phone ? .65 : 1,w/1780), back = ribbons('#194d4e','#488c72'), front = ribbons('#123d42','#3e795f'), r = sequence(391), put = (art: string) => at(0,h,art,0,k)
  const rooted = (all: string, x: number, y: number, ms: number) => moves(put(all),[0,round(h-565*k),round(360*k),round(580*k)],hangs(0,0,ms,round(ms*.41),1.8,[round(x*k),round(h+y*k)]))
  let lights = ''
  for (let i=0; i<16; i++) { const x = round(12+229*r()); lights += oval(x,round(-211+x*.61+60*r()),round(3+7*r()),round(2+3*r()),'#84af88',.35) }
  return [
    rooted(at(26,-213,back,4,1.36) + at(120,-146,back,12,.79) + at(228,-65,back,24,.53),70,-170,14700),
    still(put(gradient('fall-bank',['#30675d','#123b43','#0c2837']) +
      path('M-20 -270Q14 -268 41 -230L64 -202Q93 -179 140 -177Q190 -174 209 -129Q226 -90 258 -82L304 -69Q329 -65 355 -33L414 17H-20Z','url(#fall-bank)','#102f3b',6) +
      path('M-7 -227Q31 -211 44 -172L96 -154L50 -149L32 -112L12 -167L-7 -172ZM104 -158Q165 -162 191 -123L164 -127L145 -93L119 -116L80 -107ZM205 -94L267 -69L235 -53L210 -61L194 -30L154 -49Z','#477c68') +
      path('M-8 -143L31 -120L52 -68L84 -81L119 -54L181 -29L230 0H-8ZM239 -44L292 -49L329 -19L358 2H273Z','#102f3e') +
      stroke('M-5 -264Q14 -256 41 -230L64 -202M83 -188Q107 -178 140 -177Q190 -174 209 -129M230 -95Q247 -83 272 -78','#7ab388',6,.57) + lights),[0,round(h-300*k),round(430*k),round(300*k)]),
    rooted(at(14,-25,front,-5,1.1) + at(102,6,front,17,.64),50,-10,16700),
  ]
}
/** Maren on it, with an arm up for what hangs nearest. */
function maren(act: Act, { h,m,phone,feet,below }: Place): Piece {
  const [x,y,size] = phone ? [round(m*.19),round((h+below)/2+5),194] : [140,h-226,244], reach = x+(phone ? 120 : 122), high = phone ? below+26 : feet-20
  return alive(standHer(act,x,y,size,{ arms: { 4: { to: [[x+round(size*.31),y-round(size*.14)],[reach-19,round((y+high)/2)-4],[reach,high]] } } }),{ from: 1200,ways: [hangs(2,4,7900,0,.8,[x,y])] })
}

export const whaleArt = (act: Act, w: number, h: number) => lit(flat(whalePieces(act,w,h)))
export function whalePieces(act: Act, w: number, h: number): readonly Piece[] {
  const q = place(w,h)
  return inked(act,() => [
    still(open(q)),
    ...shafts(w*.57,w*.86,{ lean: round(h*.54),down: round(h*.8),color: '#efffc7',seen: .29,seed: 31 }),
    sinking(q),
    ...hanging(q),
    ...flecks(12,160,{ box: [12,round(h*.24),w-24,round(h*.5)],n: 2,y: 74,ms: 24100,color: '#c9f4df' }),
    ...ledge(q),
    maren(act,q),
  ])
}
