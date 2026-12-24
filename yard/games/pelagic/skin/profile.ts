import * as T from 'three'
import type { Arms } from './cephalopods.ts'
import { contour } from './contours.ts'
import { isSchool } from './benthos.ts'
import { model, type Animal } from './figures.ts'
import { hers, outline, p, sequence, type Act } from './palette.ts'
import { rig, sample, type Motion } from './poses.ts'
import { Joint, WAN, lashOf, type Cup, type Knot, type V, type XY } from './sculpt.ts'

type Part = {
  path: T.Vector3[], oval?: boolean, bent?: true, color: string, finish: number, belly?: string | undefined, depth: number
  /** Half the width of each cup, where the part is a run of them: `path` has their middles, `belly` the colour of their wells. */
  cups?: readonly number[]
  /** It lies on this one, wherever that lies. */
  upon?: Part
  /** On the socket of an eye: the ring of its iris. */
  ring?: T.Vector3[] | undefined
  /** The joint it hangs on. */
  on?: FlatJoint
}
/** The iris of the eye whose socket is the `i`-th of a joint's parts; sculpt.ts `eye` lays its ovals in a row: the socket, the iris, the pupil, the glint. Maren's iris has a lighter one in it. */
function irisOf(parts: readonly Part[], i: number) {
  const n = parts[i+2]?.color === hers.gold ? 3 : 2
  const part = parts[i]!, [iris, pupil, glint] = [parts[i+1], parts[i+n], parts[i+n+1]]
  return !(part.oval || part.bent) || part.color !== p.pupil || part.finish || iris?.finish !== 1 ||
    pupil?.color !== p.pupil || pupil.finish !== 1 || glint?.color !== p.foam ? undefined : iris
}

const round = (n: number) => Math.round(n * 10) / 10
// Keep the outline and depth of each primitive until the idle pose has moved all the joints.
export class FlatJoint extends Joint {
  parts: Part[] = []
  override readonly flat = true
  override joint(x = 0, y = 0, z = 0) {
    const joint = new FlatJoint(false)
    joint.position.set(x, y, z)
    this.add(joint)
    return joint
  }
  override oval(color: string, x: number, y: number, z: number, a: number, b = a,
    c = a, roll = 0, finish = 0, belly?: string) {
    const path: T.Vector3[] = []
    const n = Math.max(a, b) < 3 ? 12 : 36
    for (let i = 0; i < n; i++) {
      const t = 2 * Math.PI * i / n, u = a * Math.cos(t), v = b * Math.sin(t)
      path.push(new T.Vector3(x + u * Math.cos(roll) - v * Math.sin(roll),
        y + u * Math.sin(roll) + v * Math.cos(roll), z))
    }
    this.parts.push({ path, oval: true, color, finish, belly, depth: c * .43 })
  }
  override fin(color: string, points: XY[], z = 0, depth = 1, finish = 0) {
    const path = points.map(([x, y]) => new T.Vector3(x, y, z))
    this.parts.push({ path, color, finish, depth: depth * .3 })
  }
  override tube(color: string, knots: Knot[], finish = 0, belly?: string, steps = 4, cups: 1 | -1 | 0 = 0) {
    const curve = new T.CatmullRomCurve3(knots.map(([x, y, z]) => new T.Vector3(x, y, z)))
    const rows = (knots.length - 1) * steps
    const left = [], right = [], pale: T.Vector3[][] = [[], []]
    for (let i = 0; i <= rows; i++) {
      const j = Math.min(knots.length - 2, Math.floor(i / steps))
      const radius = T.MathUtils.lerp(knots[j]![3], knots[j+1]![3], i / steps - j)
      const at = curve.getPoint(i / rows), d = curve.getTangent(i / rows)
      const side = new T.Vector3(-d.y, d.x, 0).normalize()
      if (cups) for (const k of [0, 1]) pale[k]!.push(at.clone().addScaledVector(side, -cups * radius * (k ? 1 : 1 - .85 * T.MathUtils.smoothstep(i / rows, 0, .3))))
      left.push(at.clone().addScaledVector(side, radius))
      right.push(at.addScaledVector(side, -radius))
    }
    const depth = Math.max(...knots.map(k => k[4] ?? k[3])) * .33
    const skin: Part = { path: left.concat(right.reverse()), color, finish, belly, depth }
    this.parts.push(skin)
    if (cups && belly) this.parts.push({ path: pale[0]!.concat(pale[1]!.reverse()), color: belly, finish: 1, depth, upon: skin })
    return curve
  }
  override cups(cups: readonly Cup[], ring: string, well: string) {
    const upon = this.parts.findLast(part => !part.upon)
    if (cups.length) this.parts.push({ path: cups.map(({ x, y, z }) => new T.Vector3(x, y, z)), cups: cups.map(c => c.r), color: ring, belly: well, finish: 1, depth: 0, ...(upon ? { upon } : {}) })
  }
  // Flat and a little darker than the skin round it: with that skin's own light on it, it is a nose.
  override lid(color: string, r: number, _finish: number, _belly: string, lash: string) {
    this.oval(tint(color, lash, .16), 0, 0, 0, r * 1.05, r, r, 0, 1)
    this.tube(lash, lashOf(r).map(([x, y, , w]): Knot => [x, y, 0, 1.5 * w]), 1)
  }
  private whole: readonly Part[] | null = null
  override lies(over: number, tip: number, wan: number) {
    if (!this.whole && !over && !tip && !wan) return
    const { bent } = this, whole = this.whole ??= this.parts.map(part => ({ ...part, path: part.path.map(v => v.clone()) }))
    const upon = new Map<Part, Part>(), faded = (c: string, k: number) => tint(c,WAN.color,k), end = Math.max(wan,WAN.most)
    this.parts = whole.flatMap(part => {
      const laid = part.path.map(v => { const q = bent?.at(v); return { v: q && over ? v.clone().lerp(q.v,over) : v.clone(), k: q ? 1+(q.k-1)*over : 1, along: q?.along ?? 0 } })
      const on = part.upon && upon.get(part.upon), pale = (i: number) => tip > 0 && laid[i]!.along > 1-tip
      /** Those of its points that `keep` says, in the colour of what is pale or of what is not. */
      const some = (k: number, keep: (i: number) => boolean, over?: Part): Part => {
        const at = laid.flatMap((_, i) => keep(i) ? [i] : [])
        return { ...part, path: at.map(i => laid[i]!.v), color: faded(part.color,k), ...(part.belly ? { belly: faded(part.belly,k) } : {}), ...(part.cups ? { cups: at.map(i => part.cups![i]!*laid[i]!.k) } : {}), ...(over ? { upon: over } : {}) }
      }
      const all = tip >= 1 ? some(end,() => true,on) : some(wan,i => !part.cups || !pale(i),on)
      upon.set(part,all)
      // Its pale end lies over it: of its outline what is past there on both of its sides, and of its cups the last ones.
      const last = tip >= 1 || !bent || part.oval ? [] : laid.filter((_, i) => pale(i))
      return last.length > (part.cups ? 0 : 5) ? [all, some(end,pale,on ?? all)] : [all]
    })
  }
  override deform(map: (x: number, y: number, z: number) => V) {
    for (const part of this.parts) {
      if (part.oval) part.bent = true
      part.oval = false
      for (const v of part.path) v.set(...map(v.x, v.y, v.z))
    }
  }
  override paint(g: T.BufferGeometry, color: string, finish = 0) {
    // The bottle, stopper and curved pupil have a left and right extent at each latitude.
    const points = g.getAttribute('position')
    const rows = new Map<number, T.Vector3[]>()
    for (let i = 0; i < points.count; i++) {
      const v = new T.Vector3().fromBufferAttribute(points, i)
      const y = round(v.y), row = rows.get(y) ?? []
      row.push(v)
      rows.set(y, row)
    }
    let path: T.Vector3[]
    if (g.type === 'BufferGeometry') {
      // The web panels have open hems. Walk the boundary once, omitting the reversed lining.
      const idx = g.index!.array
      if (idx[0] !== 0) { g.dispose(); return }
      const edges = new Map<number, number>()
      for (let i = 0; i < idx.length; i += 3) {
        for (let k = 0; k < 3; k++) {
          const a = idx[i+k]!, b = idx[i+(k+1)%3]!
          if (!edges.delete(b * points.count + a)) edges.set(a * points.count + b, b)
        }
      }
      const next = new Map(Array.from(edges, ([n, b]) => [Math.floor(n / points.count), b]))
      path = []
      let index = 0
      for (let i = 0; i < next.size; i++) {
        path.push(new T.Vector3().fromBufferAttribute(points, index))
        index = next.get(index)!
      }
    } else {
      const list = [...rows.entries()].sort(([a], [b]) => a - b).map(([, r]) => r.sort((a,b) => a.x-b.x))
      path = [...list.map(r => r[0]!), ...list.reverse().map(r => r.at(-1)!)]
    }
    this.parts.push({ path, color, finish, depth: 0 })
    g.dispose()
  }
}

/** A posture for a picture that is no pose of a fight's: how far each of its motions has gone, and Maren's arms laid by hand. */
export type Held = Partial<Motion> & { reach?: true | Arms }

/** The animal built, not yet held in any posture. */
function built(id: Animal, act: Act, fighting: boolean, held: Held) {
  const root = new FlatJoint(false), r = rig(false, root)
  model(r, id, act, held.reach, undefined, fighting)
  return { root, r }
}

/** Every outline of the animal as it is held, flat, the farthest first. */
function projected(id: Animal, held: Held, { root, r }: ReturnType<typeof built>) {
  r.hold({ ...sample('idle', 0), ...held })
  root.updateMatrixWorld()
  const parts: Part[] = []
  const school = isSchool(id) ? root.children : []
  const box = new T.Box3()
  root.traverseVisible(j => {
    if (!(j instanceof FlatJoint)) return
    // A flat part is wholly over the next or wholly under it. What starts behind another and ends before it says itself how near it counts.
    const near: unknown = j.userData['flat'], depths = new Map<Part, number>()
    for (const [i, part] of j.parts.entries()) {
      const path = part.path.map(v => v.applyMatrix4(j.matrixWorld))
      for (const v of path) box.expandByPoint(v)
      if (school.length && j !== school[0]) continue
      const z = path.reduce((n, v) => n + v.z, 0) / path.length
      const under = part.upon && depths.get(part.upon)
      const depth = typeof near === 'number' ? near + i*.001 : under === undefined ? z + part.depth : under + i*.001
      depths.set(part, depth)
      parts.push({ ...part, path, depth, ring: irisOf(j.parts, i)?.path, on: j })
    }
  })
  r.material.dispose()
  return { parts: parts.sort((a,b) => a.depth - b.depth), box, school }
}

/** An animal built once, to be held in one posture after another and asked how far it goes. */
const standing = new Map<Animal, { readonly it: ReturnType<typeof built>, readonly x: number, readonly y: number, readonly h: number }>()
/**
 * Where the corners of an animal's drawing are in a posture of a fight, from the middle of it at rest in its heights there, y down:
 * the same body that swims in the water, so that what is measured on this is so of that.
 */
export function cornersOf(id: Animal, held: Partial<Motion>): readonly XY[] {
  let known = standing.get(id)
  if (!known) {
    const it = built(id, 'blue', true, {})
    it.r.pose('idle')
    it.root.updateMatrixWorld()
    const box = new T.Box3(), v = new T.Vector3()
    it.root.traverseVisible(j => { if (j instanceof FlatJoint) for (const part of j.parts) for (const p of part.path) box.expandByPoint(v.copy(p).applyMatrix4(j.matrixWorld)) })
    const { x, y } = box.getCenter(new T.Vector3())
    standing.set(id, known = { it, x, y, h: box.max.y-box.min.y })
  }
  const { it, x, y, h } = known, all: XY[] = [], v = new T.Vector3()
  it.r.hold({ ...sample('idle', 0), held: 0, ...held })
  it.root.updateMatrixWorld()
  it.root.traverseVisible(j => { if (j instanceof FlatJoint) for (const part of j.parts) for (const p of part.path) { v.copy(p).applyMatrix4(j.matrixWorld); all.push([(v.x-x)/h, (y-v.y)/h]) } })
  return all
}

const tint = (color: string, to: string, amount: number) =>
  '#' + new T.Color(color).lerp(new T.Color(to), amount).getHexString()

function enamel(id: string, color: string, belly?: string) {
  const edge = belly ?? color
  const tones = [
    tint(color, p.foam, .74), tint(color, p.foam, .19), color,
    tint(color, p.pupil, .37), tint(edge, p.plum, .23), tint(edge, p.core, .28)
  ]
  const stops = [0, .11, .34, .69, .82, 1]
  return `<radialGradient id="${id}" cx=".42" cy=".29" r=".73" fx=".34" fy=".2">` +
    tones.map((c, i) => `<stop offset="${stops[i]}" stop-color="${c}"/>`).join('') + '</radialGradient>'
}

// A coat is shared even when two different animals wear it in the same picture.
export function coats(body: string, prefix = '') {
  if (!body.includes('url(#coat')) return body
  const names = new Map<string,string>()
  let defs = ''
  const scene = body.replace(/url\(#coat([a-f0-9]{6})([a-f0-9]{6})?\)/g, (role, back, belly) => {
    let name = names.get(role)
    if (!name) {
      name = prefix + 'c' + names.size
      names.set(role,name)
      defs += enamel(name, '#' + back, belly && '#' + belly)
    }
    return `url(#${name})`
  })
  return defs + scene
}

function spots(part: Part, box: T.Box3, id: string, scale: number, cx: number, cy: number) {
  const size = box.getSize(new T.Vector3())
  const random = sequence(132)
  const dots = new Map<number,string>()
  const add = (w: number, d: string) => dots.set(w, (dots.get(w) ?? '') + d)
  const all = (ink: string, seen: number, turn = '') => `<clipPath id="s${id}"><use href="#${id}"/></clipPath>` +
    `<g clip-path="url(#s${id})"${turn && '><g'+turn} opacity="${seen}" stroke-linecap="round" stroke="${ink}">${[...dots].map(([w,d]) => `<path stroke-width="${w}" d="${d}"/>`).join('')}</g>${turn && '</g>'}`
  if (part.finish === 3) {
    // Maren's freckles are of two sizes, longer than they are wide, and lie aslant.
    for (let i = 0; i < size.x * size.y / 47; i++) {
      const u = box.min.x + random() * size.x, v = box.max.y - random() * size.y, w = random() < .3 ? 8 : 4, long = Math.round(w*random()*1.4)
      if (!holds(part.path,u,v)) continue
      const x = (u - cx)*scale, y = (cy - v)*scale
      add(w, `M${Math.round(x*cos(TILT)-y*sin(TILT))} ${Math.round(x*sin(TILT)+y*cos(TILT))}h${long}`)
    }
    return dots.size ? all(hers.deep,.5,` transform="rotate(${-TILT*180/Math.PI})"`) : ''
  }
  for (let i = 0; i < size.x * size.y / 42; i++) {
    const x = Math.round((box.min.x + random() * size.x - cx)*scale)
    const y = Math.round((cy - box.max.y + random() * size.y * .7)*scale)
    add(Math.max(1,2*Math.round((.38+random()*1.6)*scale)), `M${x} ${y}h0`)
  }
  return all(p.ink,.38)
}
const TILT = Math.PI/6, { sin, cos } = Math

const precision = (k: number) => Math.round(k*1000)/1000
const translate = (x: number, y: number) => `translate(${Math.round(x)} ${Math.round(y)})`

function schoolOf(id: string, member: string, school: T.Object3D[], scale: number, x: number, y: number) {
  const lead = school[0]!
  let group = `<defs><g id="${id}">${member}</g></defs>`
  for (const j of [...school].reverse()) {
    const at = new T.Vector3().setFromMatrixPosition(j.matrixWorld)
    const offset = translate((at.x-x)*scale, (y-at.y)*scale)
    const angle = round((lead.rotation.z-j.rotation.z)*180/Math.PI)
    group += `<use href="#${id}" transform="${offset} rotate(${angle}) scale(${precision(j.scale.x)})"/>`
  }
  return group
}

/** A run of cups, those of one width in one stroke: their rings, and the wells in them on the same path. */
function ringed({ path, cups, color, belly }: Part, key: string, scale: number, x: number, y: number) {
  const rows = new Map<number, string>(), last = new Map<number, XY>()
  path.forEach((v, i) => {
    const w = 2*Math.max(1,Math.round(cups![i]!*scale)), u = Math.round((v.x-x)*scale), h = Math.round((y-v.y)*scale), at = last.get(w)
    rows.set(w, (rows.get(w) ?? '') + `${at ? `m${u-at[0]} ${h-at[1]}` : `M${u} ${h}`}h0`)
    last.set(w, [u,h])
  })
  const lines = [...rows].map(([w,d],i) => ({ w, d: d.replaceAll(' -','-'), id: `${key}r${i}` }))
  const all = (ink: string, k: number) => `<g stroke="${ink}">${lines.map(({ w, id }) => `<use href="#${id}" stroke-width="${round(w*k)}"/>`).join('')}</g>`
  return `<defs>${lines.map(({ d, id }) => `<path id="${id}" d="${d}"/>`).join('')}</defs><g fill="none" stroke-linecap="round">${all(color,1)}${all(belly!,.46)}</g>`
}

/** One outline in its coat, and bare. */
function painted(part: Part, key: string, scale: number, x: number, y: number) {
  if (part.cups) return { paint: ringed(part,key,scale,x,y), shape: '' }
  const { color, belly, finish } = part
  const bounds = new T.Box3().setFromPoints(part.path)
  const span = bounds.getSize(new T.Vector3())
  const d = contour(part, scale, x, y)
  if (!d) return { paint: '', shape: '' }
  let ink = color
  if (finish !== 1 && finish !== 2 && Math.min(span.x, span.y) > 3) {
    ink = `url(#coat${color.slice(1)}${belly?.slice(1) ?? ''})`
  }
  const mottled = (finish === 3 || finish === 4) && span.x >= 20 && span.y >= 14
  const attr = mottled ? ` id="${key}"` : ''
  return { paint: `<path${attr} fill="${ink}" d="${d}"/>` + (mottled ? spots(part,bounds,key,scale,x,y) : ''), shape: `<path d="${d}"/>` }
}

function draw(animal: Animal, act: Act, fighting: boolean, held: Held, id: string) {
  const { parts, box, school } = projected(animal, held, built(animal, act, fighting, held))
  const { x, y } = box.getCenter(new T.Vector3()), { x: w, y: h } = box.getSize(new T.Vector3())
  const scale = 360 / Math.max(w,h)
  const center = school.length ? new T.Vector3().setFromMatrixPosition(school[0]!.matrixWorld) : { x,y }
  let paint = '', shape = ''
  for (const [i, part] of parts.entries()) {
    const drawn = painted(part, id+i, scale, center.x, center.y)
    paint += drawn.paint
    shape += drawn.shape
  }
  const copies = (drawing: string) => school.length ? schoolOf(id+'-one',drawing,school,scale,x,y) : drawing
  // Repaint without the inherited stroke to leave only the outside edge.
  const body = `<defs><g id="${id}">${copies(paint)}</g></defs>` +
    `<use href="#${id}" stroke="${outline[act]}" stroke-width="5"/><use href="#${id}"/>`
  const shadow = (ink: string) =>
    `<g fill="${ink}" stroke="${ink}" stroke-width="5">${copies(shape)}</g>`
  const edge = Math.max(w,h) * .007
  // The shell can inline several cast members in the same DOM during stage startup.
  const drawing = fighting ? coats(body,id) : body
  /** Each eye in sight, in the drawing's own units, and the skin round it, which a lid is made of (unknowns/kit.ts `lids`). */
  const eyes = () => parts.flatMap(({ ring }, i) => {
    if (!ring) return []
    const { x: u, y: v, r } = roundOf(ring)
    // What lies over its middle and is larger than an eye hides it; the same behind it is its skin, or else the most of the animal is.
    const over = (part: Part) => roundOf(part.path).r > 1.25*r && holds(part.path,u,v)
    if (parts.slice(i).some(over)) return []
    const skin = parts.slice(0,i).findLast(over) ?? parts.reduce((a, b) => roundOf(b.path).r > roundOf(a.path).r ? b : a)
    return [{ part: i, x: (u-center.x)*scale, y: (center.y-v)*scale, r: r*scale, color: skin.color, belly: skin.belly }]
  })
  return { w: w + 2*edge, h: h + 2*edge, x, y, scale, body: drawing, shadow, eyes }
}

/** An outline's middle, and half the longer of its two sides. */
function roundOf(path: T.Vector3[]) {
  const box = new T.Box3().setFromPoints(path), { x, y } = box.getCenter(new T.Vector3()), size = box.getSize(new T.Vector3())
  return { x, y, r: Math.max(size.x, size.y) / 2 }
}
/** Whether the point lies within the outline. */
function holds(path: readonly T.Vector3[], x: number, y: number) {
  let inside = false
  path.forEach((a, i) => {
    const b = path.at(i-1)!
    if ((a.y > y) !== (b.y > y) && x < (b.x-a.x)*(y-a.y)/(b.y-a.y)+a.x) inside = !inside
  })
  return inside
}

/**
 * What of a figure moves as one: its line and what is painted over it, in the drawing's own units, the box both lie in, and
 * where it has gone at each moment asked for, as a matrix over where it is drawn. `eyes`: those that lie on it, by `profile`'s `part`.
 */
export type Limb = {
  readonly line: string, readonly paint: string, readonly box: readonly [x: number, y: number, w: number, h: number]
  readonly way: readonly Matrix[], readonly eyes: readonly number[]
}
export type Matrix = readonly [a: number, b: number, c: number, d: number, x: number, y: number]

/** The map of the plane that takes `from` nearest to `to`: a joint turning a little out of the picture is a stretch in it. */
function affine(from: readonly XY[], to: readonly XY[]): Matrix {
  const n = from.length, mean = (all: readonly XY[]) => [0,1].map(i => all.reduce((sum, v) => sum+v[i]!,0)/n) as [number,number]
  const [fx,fy] = mean(from), [tx,ty] = mean(to)
  // A thin limb says little of what happens across it: there it is held to what it is at rest.
  let xx = 1, xy = 0, yy = 1, ux = 1, uy = 0, vx = 0, vy = 1
  from.forEach(([x,y],i) => {
    const [a,b] = [x-fx,y-fy], [u,v] = [to[i]![0]-tx,to[i]![1]-ty]
    xx += a*a; xy += a*b; yy += b*b
    ux += u*a; uy += u*b; vx += v*a; vy += v*b
  })
  const det = xx*yy-xy*xy
  const a = (ux*yy-uy*xy)/det, c = (uy*xx-ux*xy)/det, b = (vx*yy-vy*xy)/det, d = (vy*xx-vx*xy)/det
  return [a,b,c,d,tx-a*fx-c*fy,ty-b*fx-d*fy]
}
/** How far, in the drawing's units, two joints may drift apart and still be drawn as one. */
const ONE = .5

/**
 * The figure limb by limb, the farthest first, for a page that moves each by itself (story/alive.ts): what it is at rest is
 * `profile`'s drawing of it. Null for a school, which is many.
 */
export function limbs(id: Animal, act: Act, held: Held, moments: readonly Partial<Motion>[]): readonly Limb[] | null {
  if (isSchool(id)) return null
  const it = built(id, act, false, held), art = profile(id, act, false, held)
  // What of it is curled up is so before it is measured.
  it.r.hold({ ...sample('idle', 0), ...held })
  const flat = (v: T.Vector3): XY => [(v.x-art.x)*art.scale,(art.y-v.y)*art.scale]
  const own = new Map<FlatJoint, T.Vector3[]>()
  it.root.traverse(j => { if (j instanceof FlatJoint) own.set(j, j.parts.flatMap(part => part.path.map(v => v.clone()))) })
  const seen = () => new Map([...own].map(([j, points]) => [j, points.map(v => flat(v.clone().applyMatrix4(j.matrixWorld)))] as const))
  const at = (motion: Partial<Motion>) => { it.r.hold({ ...sample('idle', 0), ...held, ...motion }); it.root.updateMatrixWorld(); return seen() }
  const moved = moments.map(at)
  const { parts } = projected(id, held, it)
  // `projected` has moved the outlines themselves; where they rest is read off them again.
  it.root.updateMatrixWorld()
  const rest = seen()
  type Group = { readonly way: readonly Matrix[], readonly parts: (readonly [Part, number])[], depth: number, size: number }
  const groups: Group[] = [], of = new Map<FlatJoint, Group>()
  for (const [i, part] of parts.entries()) {
    const j = part.on!, points = rest.get(j)!
    let group = of.get(j)
    if (!group) {
      group = groups.find(g => moved.every((m, k) => { const [a,b,c,d,e,f] = g.way[k]!, to = m.get(j)!; return points.every(([x,y], n) => Math.hypot(a*x+c*y+e-to[n]![0], b*x+d*y+f-to[n]![1]) < ONE) }))
      if (!group) groups.push(group = { way: moved.map(m => affine(points, m.get(j)!)), parts: [], depth: 0, size: 0 })
      of.set(j, group)
    }
    group.parts.push([part, i])
    const box = new T.Box3().setFromPoints(part.path).getSize(new T.Vector3()), size = box.x*box.y
    if (size > group.size) [group.size, group.depth] = [size, part.depth]
  }
  return groups.sort((a, b) => a.depth-b.depth).map(({ way, parts: mine }) => {
    let line = '', paint = ''
    const all = new T.Box2()
    for (const [part, i] of mine) {
      const drawn = painted(part, `${id}-limb${i}`, art.scale, art.x, art.y)
      line += drawn.shape
      paint += drawn.paint
      for (const v of part.path) all.expandByPoint(new T.Vector2(...flat(v)))
    }
    const edge = 8, { min, max } = all
    return { line, paint, way, box: [Math.floor(min.x)-edge, Math.floor(min.y)-edge, Math.ceil(max.x-min.x)+2*edge, Math.ceil(max.y-min.y)+2*edge], eyes: mine.flatMap(([part,i]) => part.ring ? [i] : []) }
  })
}

/** A short name for a long text, the same every time. */
const short = (text: string) => [...text].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261).toString(36)
const cache = new Map<string, ReturnType<typeof draw>>()
export function profile(id: Animal, act: Act, fighting = false, held: Held = {}) {
  const posture = Object.keys(held).length ? JSON.stringify(held) : ''
  const key = id + act + (fighting ? '-fight' : '') + posture
  let drawing = cache.get(key)
  if (!drawing) {
    // Two postures of one animal can stand in one picture, so the names inside them differ.
    drawing = draw(id, act, fighting, held, posture ? id + '-' + short(posture) : id)
    cache.set(key, drawing)
  }
  return drawing
}

export function placement(art: ReturnType<typeof profile>, x: number, y: number,
  width: number, height: number, flip = false, angle = 0) {
  const k = precision(Math.min(width / art.w, height / art.h) / art.scale)
  const turn = angle ? ` rotate(${angle})` : ''
  return `${translate(x,y)}${turn} scale(${flip ? -k+' ' : ''}${k})`
}

export function portrait(id: Animal, act: Act, x: number, y: number, width: number, height: number,
  flip = false, angle = 0, silhouette?: string, fighting = false) {
  const art = profile(id, act, fighting)
  const transform = placement(art,x,y,width,height,flip,angle)
  const body = silhouette ? art.shadow(silhouette) : art.body
  return `<g transform="${transform}">${body}</g>`
}

const eyes = new Map<Animal, { x: number, y: number, r: number } | null>()
/**
 * The eye an animal shows at rest: from the middle of its drawing, in its own widths and heights (y down), and its size in
 * heights. The fight crosses it out on one that will die. Null for an animal with none in sight.
 */
export function eyeOf(id: Animal) {
  const known = eyes.get(id)
  if (known !== undefined) return known
  const root = new FlatJoint(false), r = rig(false, root)
  model(r, id, 'blue', false, undefined, true)
  r.pose('idle', 0)
  root.updateMatrixWorld()
  const box = new T.Box3()
  const found: { at: T.Vector3, r: number }[] = []
  root.traverseVisible(j => {
    if (!(j instanceof FlatJoint)) return
    j.parts.forEach((part, i) => {
      for (const v of part.path) box.expandByPoint(v.clone().applyMatrix4(j.matrixWorld))
      const iris = irisOf(j.parts, i)
      if (!iris) return
      const ring = new T.Box3().setFromPoints(iris.path.map(v => v.clone().applyMatrix4(j.matrixWorld)))
      const size = ring.getSize(new T.Vector3())
      found.push({ at: ring.getCenter(new T.Vector3()), r: Math.max(size.x, size.y) / 2 })
    })
  })
  r.material.dispose()
  const best = found.sort((a, b) => b.at.z + b.r - a.at.z - a.r)[0]
  const mid = box.getCenter(new T.Vector3()), size = box.getSize(new T.Vector3())
  const eye = best ? { x: (best.at.x - mid.x) / size.x, y: (mid.y - best.at.y) / size.y, r: best.r / size.y } : null
  eyes.set(id, eye)
  return eye
}
