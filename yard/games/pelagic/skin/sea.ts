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
