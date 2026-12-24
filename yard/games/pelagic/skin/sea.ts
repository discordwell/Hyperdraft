import type { Size } from '../../../packages/shell/src/game.ts'
import { p, water, cardWater, sequence, type Act } from './palette.ts'
import { bottomPlate, depthOf, plateKind, type Place } from './places.ts'
import { relief } from './relief.ts'
import { contour } from './contours.ts'
import { FlatJoint, coats, portrait } from './profile.ts'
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
  const boss = act === 'blue' ? 'broadbill' : 'carmine'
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
  // Who waits at the foot of the Sparks is not known before she is met: her light alone is seen, as Whisk sees it.
  const waits = act === 'sparks'
    ? gradient('lamp',['#fff3b8','#f2c14ecc','#c9862e55','#c9862e00'],true) + oval(700,1122,150,120,'url(#lamp)') + oval(700,1122,11,11,'#fffbe2')
    : portrait(boss,act,759,1096,396,181,true,0,p.ink)
  return seaLayer + gorge + horizon + shaft + ridge + terrain + haze + moss + whale + light + waits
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
