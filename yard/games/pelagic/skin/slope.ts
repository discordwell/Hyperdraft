import { alive, flat, living, moves, part, still, type Box, type Piece } from './alive.ts'
import { foot } from './foot.ts'
import { HIGH, WHALE_LIES, footAt } from './foot-at.ts'
import { p, sequence, type Act } from './palette.ts'
import { bottomPlate, plateKind } from './places.ts'
import { gradient, oval, path, planes, sea } from './sea.ts'
import { flecks, shafts } from './story/water.ts'
import { whale } from './story/whale.ts'
import { asSheIs, standHer } from './unknowns/kit.ts'

// The slope an act goes down, under the run page's map, in the shape of its window: the rock comes in from the left and
// reaches farther out the deeper it is, and in the open water beside its foot waits the one the act ends on. A drawing 1400
// high and as wide as the window asks: a wider one has longer ledges and more open water, and nothing in it is pulled wide.

export { HIGH, wideFor } from './foot-at.ts'

const { round, sin, max, min } = Math

const basalt = () => gradient('basalt',['#708552','#3f654d',p.deep]) +
  gradient('slate',['#527e66','#306151',p.deep],true) +
  gradient('lip',[p.glow,'#809951','#507854'])

/** `long`: how much longer than the narrow slope's its ledges are. */
function cliff(offset: number, h: number, long: number) {
  const rand = sequence(108)
  let ledges = ''
  for (let i = 0; i < 10; i++) {
    const x = round((offset + i*85)*long) + round(42*sin(i*1.7) + rand()*41)
    const y = round((i + rand()*.35)*h)
    const toe = round(41 + rand()*74)
    const back = round(y-37*rand())
    const seam = `M0 ${back}Q${round(x*.6)} ${y-17} ${x} ${y}l31 27 -${toe} 12`
    ledges += path(seam + `l36 ${h} -11 ${h}H0Z`, 'url(#basalt)')
    for (let u = x - 51; u > -88; u -= 90) {
      const v = y + 49 + round(rand()*27)
      const radius = 70 + round(rand()*33)
      ledges += oval(u,v,radius,58+rand()*34,'url(#slate)',.71)
    }
    ledges += path(seam + `Q${round(x*.45)} ${y+15} 0 ${back+37}Z`,'url(#lip)')
    ledges += oval(x-86,y+12,137,21,'url(#pool)',.67)
    for (let j = 0; j < 7; j++) {
      const u = x - rand()*88, v = y+23+rand()*18
      ledges += oval(u,v,4+rand()*12,3+rand()*6,'url(#lip)')
    }
  }
  return ledges
}

function canyon(long: number) {
  const r = sequence(615)
  let s = gradient('stone',['#937a9e','#685974','#453c54']) +
    gradient('seam',[p.glow,'#abab88','#96839d']) +
    gradient('shale',['#5d5168','#826e8a','#594b65'])
  for (let i=0; i<11; i++) {
    const x = round((99+82*i)*long+48*r()), y = i*113
    s += path(`M0 ${y}L${x} ${y}l24 52 -55 119H0Z`,'url(#stone)')
    for (let u=x-10; u>0; u-=71+round(r()*44)) {
      const height = 81+round(52*r())
      s += path(`M${u} ${y}l21 43 -29 ${height}h-67l26 -${height} -19 -43Z`,'url(#shale)')
    }
    s += path(`M0 ${y}L${x-22} ${y-22}l37 48 -91 14L0 ${y+10}Z`,'url(#seam)')
    s += oval(x-90,y,289,55,'url(#pool)',.71)
  }
  return s
}

/** A colony hung across the mouth of the canyon, from `x` over `wide`. */
function colony(x: number, wide: number) {
  let links = gradient('halo',[p.foam,p.glow+'94',p.light+'00'],true) + '<defs><g id="link">' + oval(0,0,19,19,'url(#halo)') + oval(0,0,5,6,p.core) +
    '</g><g id="tendril"><use href="#link"/>' + path('M0 0q-11 49 14 87q-16 -38 -14 -87',p.glow) +
    oval(14,87,5,9,p.paper) + '</g></defs>'
  const count = round(56*(1+(wide/452-1)*.4))
  for (let i=0; i<count; i++) {
    const u = i/(count-1)
    links += `<use href="#${i%4 ? 'link' : 'tendril'}" x="${round(x+u*wide)}" y="${round(404-548*(2*u-1)**2)}"/>`
  }
  return links
}

// The slope is visible from the first row. Keep that far ridge even after the turn.
function distantBank(wide: number) {
  const { ridge } = planes('bottom',plateKind(bottomPlate(0)))
  const edge = 'M0 355Q180 344 330 351T667 349Q870 341 1024 313'
  return `<g transform="scale(${wide/1024} 1)">` + gradient('bank',['#c9bead','#91869955','#96899700']) +
    `<clipPath id="crest"><path d="${edge}V0H0Z"/></clipPath>` +
    '<g clip-path="url(#crest)" opacity=".83">' +
    `<g transform="translate(-46 -138) scale(.7 1.35)">${ridge}</g></g>` +
    path(edge+'V508H0Z','url(#bank)') + '</g>'
}

/** The vents' ledges, and the steam over each of their chimneys apart, for it rises. */
function vents(long: number) {
  const r = sequence(782), steam = gradient('steam',[p.heat+'00',p.heat+'84',p.cream]), rises: Piece[] = []
  let s = gradient('bed',['#ddd6cb','#b7a7bc','#827990']) +
    gradient('stack',['#80768d','#53495c']) +
    path(`M0 19Q${round(264*long)} 277 ${round(367*long)} 529T${round(1008*long)} 1187V1400H0Z`,'url(#bed)')
  for (let i=0; i<8; i++) {
    const x = round((62+i*114)*long), y = i*141+101
    if (i===1 || i===4 || i===6) {
      for (let j=0; j<3; j++) {
        const u = x-121+j*58, h = round(49+r()*135)
        rises.push(moves(steam + path(`M${u} ${y-h}q13 -49 -37 -176h91l-20 176Z`,'url(#steam)'),[u-40,y-h-180,140,184],
          { ms: 2300+170*j+90*i, from: 700*j+300*i, back: true, ease: 'ease-in-out', about: [u+18,y-h], steps: [{ seen: .55, tall: .84, lean: -3 },{ seen: 1, tall: 1.1, lean: 3 }] }))
        s += path(`M${u-27} ${y}l28 -${h}h36l21 ${h}Z`,'url(#stack)')
        s += oval(u+18,y-h,18,6,p.heat)
      }
    }
    s += path(`M0 ${y-43}Q${x} ${y-33} ${x+63} ${y+22}t75 146H0Z`,'url(#bed)')
    s += oval(x-111,y+10,278,68,'url(#pool)',.79)
  }
  return { s, rises }
}

/** The dead whale they follow down (story/whale.ts), in the open water past the rock; she sinks on for as long as the page is looked at, and on the Bottom she lies there. */
function sinks(n: number, wide: number): Piece {
  const k = max(.27,min(.58,wide*.000215)), x = round(wide*.845), y = WHALE_LIES, w = round(1480*k), h = round(760*k)
  const art = `<g opacity=".64">${whale(x,y,k,0)}</g>`, box: Box = [x-round(w/2),y-round(h/2),w,h]
  return part('whale',[x,y],[n === 3 ? still(art,box) : moves(art,box,{ ms: 120000, once: true, about: [x,y], steps: [{},{ y: 46 }] },{ ms: 9000, back: true, ease: 'ease-in-out', about: [x,y], steps: [{ turn: -1.2, x: -5 },{ turn: 1.4, x: 6 }] })])
}

/** The slope of act `n` for a window of its width (`wideFor`), piece by piece; `key` is the fight at its foot (foot.ts). */
export function slopePieces(n: number, act: Act, key?: string, wide = 1024): readonly Piece[] {
  const long = min(2.2,wide/1024), open = max(1,wide/1600), across = wide/1600
  const water = `<g transform="scale(${across} 1.75)">${sea(act)}</g>`
  const gorge = act === 'sparks' ? gradient('quartz', ['#c6689c','#a54f874f','#88427500'], true) +
    oval(wide-60,753,396*open,755,'url(#quartz)',.86) : ''
  const horizon = `<g transform="translate(0 ${round(776-800*max(.97,across*.8))}) scale(${across} ${max(.97,across*.8)})" opacity=".54">${planes(act,'passage').far}</g>`
  const shaft = oval(wide*.5,546,496*long,924,'url(#pool)',act === 'blue' ? .23 : act === 'sparks' ? .68 : .8)
  const vent = n === 3 ? vents(long) : null
  const terrain = n === 1 ? basalt() + cliff(114,126,long) : n === 2 ? canyon(long) : vent!.s
  const haze = gradient('haze',[p.ink+'00','#4539612b',n===2 ? '#645971' : '#70578a']) + path(`M0 0H${wide}V1400H0Z`,'url(#haze)')
  const moss = oval(374*long,873,496*long,335,'url(#pool)',.23)
  const { x, y, k } = footAt(wide)
  const light = gradient('rim',[p.core,p.glow+'88',p.light+'00'],true) + oval(x,y,338*k,164*k,'url(#rim)')
  return [
    still(water + gorge + horizon + shaft + (act === 'bottom' ? distantBank(wide) : '') + terrain + haze + moss),
    sinks(n,wide),
    ...vent?.rises ?? [],
    ...n === 3 ? [] : shafts(wide*.55,wide*.7,{ lean: act === 'blue' ? 420 : 100, down: 900, seen: act === 'blue' ? .34 : .2, color: act === 'blue' ? '#fffbc4' : p.light }),
    ...n === 2 ? [moves(colony(wide-395*long,452*long),[round(wide-415*long),-170,round(415*long)+40,720],{ ms: 5200, back: true, ease: 'ease-in-out', about: [wide-170*long,-400], steps: [{ turn: -.8 },{ turn: .8 }] })] : [],
    part('foot',[x,y],[
      moves(light,[x-338*k,y-164*k,676*k,328*k],{ ms: 3800, back: true, ease: 'ease-in-out', about: [x,y], steps: [{ seen: .7, size: .95 },{ seen: 1, size: 1.04 }] }),
      part('waits',[x,y],foot(n,act,key,x,y,k)),
    ]),
    ...flecks(16,31,{ box: [0,0,wide,HIGH], y: 170, ms: 14000, color: act === 'bottom' ? p.foam : p.paper }),
  ]
}

/** The same, still, in one drawing. */
export const slope = (n: number, act: Act, key?: string, wide = 1024) => flat(slopePieces(n,act,key,wide))

const slopes = new Map<string,string>()
/** The same, alive (alive.ts `living`), `wide` by `HIGH`. */
export function slopeAlive(n: number, act: Act, key: string | undefined, wide: number): string {
  const name = `${n} ${key ?? ''} ${wide}`
  let html = slopes.get(name)
  if (html === undefined) slopes.set(name,html = living('slope',slopePieces(n,act,key,wide),wide,HIGH))
  return html
}

/** Maren as she goes down it, small, turned to the right: a drawing of 300 by 260, she in its middle; with so much of her arms `lost` (skin/arms.ts `lostOf`). */
export const HER = { w: 300, h: 260 } as const
const hers = new Map<string,string>()
export function herAlive(act: Act, lost = 0): string {
  const of = `${act} ${lost}`
  let html = hers.get(of)
  if (html === undefined) {
    hers.set(of,html = asSheIs(lost,() => living('her',[alive(standHer(act,150,130,236),{ ms: 5600 })],HER.w,HER.h)))
    // The few she may be next; what she was some stops ago she will hardly be again.
    if (hers.size > 4) hers.delete(hers.keys().next().value!)
  }
  return html
}
