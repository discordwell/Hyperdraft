import type { Size } from '../../../packages/shell/src/game.ts'
import { p, water, cardWater, sequence, type Act } from './palette.ts'
import { bottomPlate, depthOf, plateKind, type Place } from './places.ts'
import { relief } from './relief.ts'
import { contour } from './contours.ts'
import { FlatJoint, coats, placement, portrait, profile } from './profile.ts'
import { mist } from './seabed.ts'

export function svg({ w, h }: Size, width: number, height: number, body: string, fit = 'none') {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(w)}" height="${Math.round(h)}" ` +
    `viewBox="0 0 ${width} ${height}" preserveAspectRatio="${fit}" stroke-linejoin="round">${coats(body)}</svg>`
}

export function path(d: string, fill: string, stroke = 'none', width = 1) {
  const line = stroke === 'none' ? '' : ` stroke="${stroke}" stroke-width="${width}"`
  return `<path d="${d}" fill="${fill}"${line}/>`
}

const { round } = Math
const fraction = (v: number) => round(v*100)/100
export function oval(x: number, y: number, w: number, h: number, col: string, a = 1) {
  const alpha = a === 1 ? '' : ` opacity="${fraction(a)}"`
  const tag = round(w) === round(h) ? `circle r="${round(w)}"` : `ellipse rx="${round(w)}" ry="${round(h)}"`
  return `<${tag} cx="${round(x)}" cy="${round(y)}" fill="${col}"${alpha}/>`
}
export function gradient(id: string, colors: string[], radial = false) {
  const tag = radial ? 'radialGradient' : 'linearGradient'
  const angle = radial ? '' : ' x2="0" y2="1"'
  return `<${tag} id="${id}"${angle}>` + colors.map((c,i) =>
    `<stop offset="${fraction(i/(colors.length-1))}" stop-color="${c}"/>`).join('') + `</${tag}>`
}

export function sea(act: Act, card = false) {
  const w = card && act === 'bottom' ? cardWater : water[act]
  const light = act === 'blue' ? '#fff9ae' : act === 'sparks' ? p.light : p.heat
  let s = gradient('water',[w.high,w.mid,w.low]) +
    gradient('beam',[light+'aa',p.light+'33',p.glow+'00']) +
    gradient('pool',[p.core,p.light,p.mat+'00'],true) +
    gradient('halo',[p.foam,p.glow+'94',p.light+'00'],true) +
    gradient('flare',[light,light+'54',light+'00'],true)
  s += '<rect width="1600" height="800" fill="url(#water)"/>'
  if (act === 'bottom') {
    for (const x of [140,1460]) s += oval(x,260,390,490,'url(#flare)')
  } else {
    s += oval(853,107,act === 'blue' ? 1100 : 570,459,'url(#flare)')
  }
  s += '<g fill="url(#beam)" fill-opacity=".43">'
  const r = sequence(71)
  for (let i=0; i<13; i++) {
    const x = Math.round(347+880*r()), w = Math.round(14+83*r())
    const end = x-(act === 'blue' ? 407 : 95)
    s += `<path d="M${x} 0h${w}L${end+w*2} 550H${end}Z"/>`
  }
  return s + '</g>'
}

export function floor(act: Act, edge = 391) {
  const shade = { blue: '#849566', sparks: '#584368', bottom: '#a196b2' }[act]
  return gradient('sand',[shade,water[act].ground,shade]) +
    path(`M0 ${edge}q230 -18 455 0t586 -6t559 6V800H0Z`,'url(#sand)') +
    oval(803,561,act === 'sparks' ? 919 : 1131,325,'url(#pool)') +
    oval(818,560,861,119,'url(#flare)',.6)
}

const silhouettes = new Map<string, { far: string, near: string, ridge: string }>()
/** The far and the near rock and weed of a place, as flat shapes on 1600 by 800. */
export function planes(act: Act, kind: Place) {
  const cached = silhouettes.get(act + kind)
  if (cached) return cached
  const layers: { j: FlatJoint, d: number, name: string }[] = []
  relief(act, kind, (name, d) => {
    const j = new FlatJoint(false)
    layers.push({ j,d,name })
    return j
  })
  let ridge = ''
  function forms(near: boolean) {
    return layers.filter(({ d }) => (d < 5) === near).sort((a,b) => b.d-a.d)
      .map(({ j,d,name }) => {
        const id = name === 'ridge' || name === 'ribs' ? ` id="${name}"` : ''
        let shapes = ''
        for (const part of j.parts) {
          if (part.path.every(v => v.x < 0) || part.path.every(v => v.x > 1600) ||
              part.path.every(v => v.y > 0) || part.path.every(v => v.y < -800)) continue
          const outline = contour(part)
          if (outline) shapes += path(outline,part.color)
        }
        const group = `<g${id} opacity="${fraction(1-mist(d))}">${shapes}</g>`
        if (name === 'ridge') ridge = group
        return group
      }).join('')
  }
  const plate = { far: forms(false), near: forms(true), ridge }
  silhouettes.set(act + kind, plate)
  return plate
}

const grounds = new Map<string,string>()
export function coast(key: string) {
  const act = depthOf(key), kind = plateKind(key)
  const name = act + kind
  const cached = grounds.get(name)
  if (cached) return cached
  const { far, near } = planes(act, kind)
  let plate = sea(act) + far
  if (kind === 'boss' && act === 'bottom') {
    plate += `<g opacity=".66">${portrait('whale',act,1087,192,689,221,true)}</g>`
  } else {
    plate += oval(795,355,775,165,'url(#halo)',.47)
  }
  plate += floor(act) + near
  grounds.set(name,plate)
  return plate
}

function cliff(offset: number, h: number) {
  const rand = sequence(108)
  let ledges = ''
  for (let i = 0; i < 10; i++) {
    const x = offset + i*85 + Math.round(42*Math.sin(i*1.7) + rand()*41)
    const y = Math.round((i + rand()*.35)*h)
    const toe = Math.round(41 + rand()*74)
    const back = Math.round(y-37*rand())
    const seam = `M0 ${back}Q${round(x*.6)} ${y-17} ${x} ${y}l31 27 -${toe} 12`
    ledges += path(seam + `l36 ${h} -11 ${h}H0Z`, 'url(#basalt)')
    for (let u = x - 51; u > -88; u -= 90) {
      const v = y + 49 + Math.round(rand()*27)
      const radius = 70 + Math.round(rand()*33)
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

const basalt = () => gradient('basalt',['#708552','#3f654d',p.deep]) +
  gradient('slate',['#527e66','#306151',p.deep],true) +
  gradient('lip',[p.glow,'#809951','#507854'])

export function slope(n: number, act: Act) {
  const boss = act === 'blue' ? 'broadbill' : act === 'sparks' ? 'glim' : 'carmine'
  const seaLayer = `<g transform="scale(.64 1.75)">${sea(act)}</g>`
  const haze = gradient('haze',[p.ink+'00','#4539612b',n===2 ? '#645971' : '#70578a']) +
    path('M0 0H1024V1400H0Z','url(#haze)')
  const whale = portrait('whale',act,642,1296,341+n*115,163,true,n===3 ? 0 : -4,'#403654')
  const light = gradient('rim',[p.core,p.glow+'88',p.light+'00'],true) +
    oval(741,1094,338,164,'url(#rim)')
  const shaft = oval(508,546,496,924,'url(#pool)',act === 'blue' ? .23 : act === 'sparks' ? .68 : .8)
  const moss = oval(374,873,496,335,'url(#pool)',.23)
  const gorge = act === 'sparks' ? gradient('quartz', ['#c6689c','#a54f874f','#88427500'], true) +
    oval(964,753,396,755,'url(#quartz)',.86) : ''
  const terrain = n === 1 ? basalt() + cliff(114,126) : n === 2 ? canyon() : vents()
  const ridge = act === 'bottom' ? distantBank() : ''
  const horizon = `<g transform="scale(.64 .97)" opacity=".54">${planes(act,'passage').far}</g>`
  return seaLayer + gorge + horizon + shaft + ridge + terrain + haze + moss + whale + light +
    portrait(boss,act,759,1096,396,181,true,0,p.ink)
}

// The pale throat pleats are uppermost. The tail and both flippers hang below the back.
function sinking(x: number, y: number, scale: number, angle: number) {
  const edge = '#3e465b'
  let body = gradient('flank',['#d2d9cb','#8e9ca4',p.whale,edge]) +
    gradient('throat',[p.belly,'#a9b4bd','#8e9ca4']) +
    path('M-103 8Q-73 66 -89 143Q-65 146 -47 73L-43 14Z',edge) +
    path('M-276 -24C-257 -96 -78 -114 72 -60Q203 -8 254 13' +
      'Q311 22 320 106Q298 80 269 71L256 61Q232 76 188 71L231 32' +
      'Q163 16 103 30L79 49L80 36C-52 94 -203 70 -267 13Z','url(#flank)',edge,5) +
    path('M-274 -24C-249 -106 -37 -93 53 -53Q-111 -27 -144 19Q-272 6 -274 -24Z','url(#throat)')
  for (let i=0; i<8; i++) {
    body += path(`M${-259+i*14} ${-40-i*5}Q-168 ${-12-i*9} 32 -52`,'none','#788594',2)
  }
  body += path('M-275 -26Q-216 -1 -146 0Q-210 10 -273 -20Z',edge) +
    path('M-145 -10Q-146 12 -129 63Q-115 130 -125 165Q-76 141 -91 47Q-96 -2 -118 -17',
      'url(#flank)',edge,4)
  return `<g transform="translate(${x} ${y}) scale(${scale}) rotate(${angle})">${body}</g>`
}

function comingUp() {
  const rand = sequence(729)
  let crowd = `<defs><path fill="${p.ink}" id="fish" d="M-18 -7L-10 -2Q6 -10 18 0Q8 9 -10 2L-18 7L-15 0Z"/></defs>`
  for (let i=0; i<85; i++) {
    const x = Math.round(rand()*1710-50), y = Math.round(698+rand()*329)
    if (Math.abs(x-894)<210 && y<893) continue
    const theta = Math.round(Math.atan2(733-y,894-x)*180/Math.PI)
    crowd += `<use href="#fish" opacity="${fraction(.21+.69*rand())}" ` +
      `transform="translate(${x} ${y}) rotate(${theta}) scale(${fraction(.37+rand()*(y-607)/170)})"/>`
  }
  return crowd
}

function pack() {
  const r = sequence(447)
  let s = '<defs><g id="dart">' +
    path('M-36 0L-27 -11L-13 -6Q1 -9 12 -6L17 -4L35 -8L22 -2L40 0L21 2L33 9L12 5' +
      'Q-1 9 -15 5L-28 10Z',p.pearl,p.scale,1.6) +
    oval(9,0,4,4,p.plum) + oval(10,-1,1,1,p.foam) +
    path('M-16 -5L1 -4L-3 -1L-22 -2Z',p.foam) +
    '</g><g id="flash"><use href="#dart"/>' +
    path('M-9 -6Q-4 0 -10 6L-4 5Q1 0 -4 -6Z',p.red) + '</g></defs>'
  for (let i=0; i<380; i++) {
    const x = Math.round(r()*1680-40), y = Math.round(r()*1100-50)
    const radius = ((x-468)/503)**2+((y-546)/246)**2
    if (radius<1) continue
    const k = fraction((.22 + r()*.53)*(1 + 1.36*(i/380)**4))
    const turn = Math.round(Math.atan2(533-y,476-x)*37)
    const scale = x<485 ? k : `-${k} ${k}`
    s += `<use href="#${i%3 ? 'dart' : 'flash'}" opacity="${fraction(.24+i/510)}" ` +
      `transform="translate(${x} ${y}) scale(${scale}) rotate(${x<485 ? turn : round(turn/5)})"/>`
  }
  const squid = profile('pack_squid','blue')
  const one = (x: number,y: number,w: number,h: number,flip: boolean,angle: number) =>
    `<use href="#scout" transform="${placement(squid,x,y,w,h,flip,angle)}"/>`
  return s + oval(440,541,564,265,'url(#pool)',.71) +
    `<defs><g id="scout">${squid.body}</g></defs>` +
    one(87,161,422,160,false,22) + one(141,873,481,184,false,-28) + one(973,939,578,217,true,16) +
    portrait('carmine','blue',1181,418,1056,532,true,-13)
}

function shelf() {
  const r = sequence(32)
  let ledge = `<g transform="scale(.72 .95)" opacity=".23">${planes('blue','fight').far}</g>` +
    path('M0 447Q265 396 632 455L702 526L602 603L487 620L363 1000H0Z','url(#basalt)') +
    path('M0 407Q422 381 631 440L704 520Q526 582 0 545Z','url(#lip)') +
    oval(366,483,427,82,'url(#flare)')
  for (let i=0; i<15; i++) {
    const x = Math.round(r()*301), y = Math.round(575+r()*396)
    ledge += oval(x,y,126,71,'url(#basalt)')
  }
  return ledge
}

function gang(x: number, y: number, k: number, angle: number) {
  return portrait('bosun','blue',x-287*k,y-5,282*k,145*k,false,angle) +
    portrait('whisk','blue',x-132*k,y-154*k,174*k,116*k,false,angle) +
    portrait('maren','blue',x,y-12,267*k,226*k,false,angle)
}

export function intro(n: number) {
  const sky = '<g transform="scale(1 1.25)">' + sea('blue') + '</g>' +
    gradient('chasm',[p.ink+'00',p.ink+'52','#483964']) +
    path('M0 0H1600V1000H0Z','url(#chasm)') + basalt() +
    oval(536,440,740,362,'url(#pool)',.72)
  if (n === 3) return sky + pack() + gang(564,604,1,-9)
  if (n === 2) {
    return sky + oval(983,402,824,393,'url(#pool)',.56) +
      oval(916,782,883,306,'url(#halo)',.74) + comingUp() + sinking(894,753,.57,-13) +
      portrait('hollis','blue',1040,353,1190,528,true,-4) + gang(339,573,.68,-13)
  }
  return sky + shelf() + oval(1114,714,573,267,'url(#halo)',.69) +
    sinking(1102,671,.96,8) + oval(542,513,115,13,p.ink,.46) + gang(542,436,1,13)
}

function canyon() {
  const r = sequence(615)
  let s = gradient('stone',['#937a9e','#685974','#453c54']) +
    gradient('seam',[p.glow,'#abab88','#96839d']) +
    gradient('shale',['#5d5168','#826e8a','#594b65'])
  for (let i=0; i<11; i++) {
    const x = Math.round(99+82*i+48*r()), y = i*113
    s += path(`M0 ${y}L${x} ${y}l24 52 -55 119H0Z`,'url(#stone)')
    for (let u=x-10; u>0; u-=71+Math.round(r()*44)) {
      const height = 81+Math.round(52*r())
      s += path(`M${u} ${y}l21 43 -29 ${height}h-67l26 -${height} -19 -43Z`,'url(#shale)')
    }
    s += path(`M0 ${y}L${x-22} ${y-22}l37 48 -91 14L0 ${y+10}Z`,'url(#seam)')
    s += oval(x-90,y,289,55,'url(#pool)',.71)
  }
  // A colony hangs across the mouth of the canyon.
  let links = '<defs><g id="link">' + oval(0,0,19,19,'url(#halo)') + oval(0,0,5,6,p.core) +
    '</g><g id="tendril"><use href="#link"/>' + path('M0 0q-11 49 14 87q-16 -38 -14 -87',p.glow) +
    oval(14,87,5,9,p.paper) + '</g></defs>'
  for (let i=0; i<56; i++) {
    const u = i/55, x = Math.round(559+u*452), y = Math.round(404-548*(2*u-1)**2)
    links += `<use href="#${i%4 ? 'link' : 'tendril'}" x="${x}" y="${y}"/>`
  }
  return s + links
}

// The slope is visible from the first row. Keep that far ridge even after the turn.
function distantBank() {
  const { ridge } = planes('bottom',plateKind(bottomPlate(0)))
  const edge = 'M0 355Q180 344 330 351T667 349Q870 341 1024 313'
  return gradient('bank',['#c9bead','#91869955','#96899700']) +
    `<clipPath id="crest"><path d="${edge}V0H0Z"/></clipPath>` +
    '<g clip-path="url(#crest)" opacity=".83">' +
    `<g transform="translate(-46 -138) scale(.7 1.35)">${ridge}</g></g>` +
    path(edge+'V508H0Z','url(#bank)')
}

function vents() {
  const r = sequence(782)
  let s = gradient('bed',['#ddd6cb','#b7a7bc','#827990']) +
    gradient('stack',['#80768d','#53495c']) +
    gradient('steam',[p.heat+'00',p.heat+'84',p.cream]) +
    path('M0 19Q264 277 367 529T1008 1187V1400H0Z','url(#bed)')
  for (let i=0; i<8; i++) {
    const x = 62+i*114, y = i*141+101
    if (i===1 || i===4 || i===6) {
      for (let j=0; j<3; j++) {
        const u = x-121+j*58, h = Math.round(49+r()*135)
        s += path(`M${u} ${y-h}q13 -49 -37 -176h91l-20 176Z`,'url(#steam)')
        s += path(`M${u-27} ${y}l28 -${h}h36l21 ${h}Z`,'url(#stack)')
        s += oval(u+18,y-h,18,6,p.heat)
      }
    }
    s += path(`M0 ${y-43}Q${x} ${y-33} ${x+63} ${y+22}t75 146H0Z`,'url(#bed)')
    s += oval(x-111,y+10,278,68,'url(#pool)',.79)
  }
  return s
}
