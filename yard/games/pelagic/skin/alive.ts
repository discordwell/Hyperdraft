// A drawing whose parts move by themselves: the pictures of the story, and Maren on the slope. It is cut into pieces, each a
// picture of its own laid over the one before, and the browser carries the pieces about; none is painted twice, so a whole
// window of them costs what a still one does. A figure is cut limb by limb (profile.ts `limbs`), and moves as the same
// figure does in a fight. Laid together (`flat`) the pieces are the still drawing.

import { drawn, fineLine, inked, lids, lightened, lit, type Stood } from './unknowns/kit.ts'
import { outline } from './palette.ts'
import { coats, limbs, profile, type Matrix } from './profile.ts'
import type { At } from './scenes/kit.ts'

/** Where a piece is at one moment of its way: carried by `x` and `y`, turned, grown, leaning, seen so much. `at`: when, 0 to 1. */
type Step = { readonly at?: number, readonly x?: number, readonly y?: number, readonly turn?: number, readonly size?: number, readonly tall?: number, readonly lean?: number, readonly seen?: number }
/** A way a piece goes, over and over: there and back again with `back`, or `once` and it stays there. `from`: how far into it the picture opens, in ms. */
export type Way = { readonly ms: number, readonly steps: readonly Step[], readonly about?: At, readonly from?: number, readonly ease?: string, readonly once?: true, readonly back?: true }
export type Box = readonly [x: number, y: number, w: number, h: number]
/** What a piece does once, from `at` ms on, as she takes a way (unknowns/deeds.ts), and it stays as it ends. */
export type Deed = { readonly at?: number, readonly ms: number, readonly steps: readonly Step[], readonly ease?: string, readonly about?: At }
export type Piece = {
  readonly art: string
  /** What of the picture it takes; absent, all of it. */
  readonly box?: Box | undefined
  /** Its ways, the outermost first. */
  readonly ways?: readonly Way[]
  /** Seen only alive: a lid that comes down now and then. */
  readonly only?: true
  /** The pieces it is made of, laid together under a name (`data-part`) by which the page moves them all about a point. */
  readonly of?: { readonly part: string, readonly about: At, readonly pieces: readonly Piece[] }
  /** What it does by the way she takes; `unseen`: it is there from its deed on. */
  readonly deeds?: Readonly<Record<string, Deed>>, readonly unseen?: true
  readonly one?: { readonly stood: Stood, readonly ms: number, readonly from: number, readonly blinks: number, readonly ink?: string | undefined, readonly light?: Light | undefined, readonly dozes?: boolean | undefined }
}
/** A thing drawn in its own units and put in the picture, that a page may take out of it by its name (`data-own`) and put back. */
export type Own = { readonly own: string, readonly x: number, readonly y: number, readonly k: number, readonly angle: number, readonly flip: boolean, readonly pieces: readonly Piece[] }

export const still = (art: string, box?: Box): Piece => ({ art, box })
export const moves = (art: string, box: Box | undefined, ...ways: readonly Way[]): Piece => ({ art, box, ways })
/** Pieces that all go one way together, each in its own time beside it. */
export const together = (pieces: readonly Piece[], ...ways: readonly Way[]): readonly Piece[] => pieces.map(p => ({ ...p, ways: [...ways,...p.ways ?? []] }))
/** Pieces the page itself moves, all together, about a point of the picture: `part` is their name on it. */
export const part = (part: string, about: At, pieces: readonly Piece[]): Piece => ({ art: flat(pieces), of: { part, about, pieces } })
/** Pieces that all do one thing together as she takes a way. */
export const does = (pieces: readonly Piece[], deeds: Readonly<Record<string, Deed>>): Piece => ({ ...part('',[0,0],pieces), deeds })
/** Pieces nobody sees till the way that `deeds` names is taken. */
export const comes = (pieces: readonly Piece[], deeds: Readonly<Record<string, Deed>>): Piece => ({ ...does(pieces,deeds), only: true, unseen: true })
/** A drawing in its own units put at `x`, `y`, `k` times its size and turned: `art` in its place, a point of it, and what a part of it takes of the picture. */
export function put(x: number, y: number, k: number, angle = 0) {
  const a = angle*Math.PI/180, to = (u: number, v: number): At => [Math.round(x+k*(u*Math.cos(a)-v*Math.sin(a))),Math.round(y+k*(u*Math.sin(a)+v*Math.cos(a)))]
  return {
    art: (art: string) => `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${k})" stroke-linecap="round">${art}</g>`,
    to,
    box(u: number, v: number, w: number, h: number): Box {
      const all = [to(u,v),to(u+w,v),to(u,v+h),to(u+w,v+h)], xs = all.map(c => c[0]), ys = all.map(c => c[1])
      return [Math.min(...xs),Math.min(...ys),Math.max(...xs)-Math.min(...xs),Math.max(...ys)-Math.min(...ys)]
    },
  }
}
/** How long a figure takes over what its limbs do, before it does it again, and how often it blinks. */
const LIMBS_MS = 7600, BLINK_MS = 5300
/** One made of light: its darkest colour and its brightest (unknowns/kit.ts `lightened`). */
export type Light = readonly [deep: string, bright: string]
/** Down for a long breath or two, up to see that all is still there, and down again. */
const DOZE = '0%,14%{opacity:0}15.5%,17%{opacity:1}18%,23%{opacity:0}25%,58%{opacity:1}59.5%,68%{opacity:0}70%,93%{opacity:1}94.5%,100%{opacity:0}'
/** One of the cast, alive. `ms`: how long its limbs take over one round; `from`: how far into it the picture opens; `blinks`: how often, or 0 for one that does not; `ink`: a shape in that colour alone; `light`: made of light; `dozes`: its lids fall and stay down a while, `blinks` for one round of it. */
export const alive = (stood: Stood, { ms = LIMBS_MS, from = 0, blinks = BLINK_MS, ink, light, dozes, ways = [] }: { readonly ms?: number, readonly from?: number, readonly blinks?: number, readonly ink?: string, readonly light?: Light, readonly dozes?: true, readonly ways?: readonly Way[] } = {}): Piece =>
  ({ art: light ? lightened(drawn(stood),...light) : drawn(stood,undefined,ink), ways, one: { stood, ms, from, blinks, ink, light, dozes } })
const inOne = (art: string, ink: string) => art.replace(/(fill|stroke)="(?!none)[^"]*"/g,`$1="${ink}"`)

/** Hanging in the water, carried `x` and `y` to either side of where it is drawn. */
export const hangs = (x: number, y: number, ms: number, from = 0, turn = 0, about?: At): Way => ({ ms, from, back: true, ease: 'ease-in-out', steps: [{ x: -x, y: -y, turn: -turn }, { x, y, turn }], ...(about ? { about } : {}) })

/** The same, all of it slower and going less far. What is seen comes and goes as it did. */
export function calmer<P extends Piece | Own>(pieces: readonly P[], slower = 1.25, less = .85): readonly P[] {
  const near = (n: number | undefined, rest = 0) => n === undefined ? undefined : rest+(n-rest)*less
  const some = (n: Record<string,number | undefined>) => Object.fromEntries(Object.entries(n).filter(([,v]) => v !== undefined))
  const way = (w: Way): Way => ({ ...w, ms: w.ms*slower, ...some({ from: w.from && w.from*slower }), steps: w.steps.map(s => ({ ...s, ...some({ x: near(s.x), y: near(s.y), turn: near(s.turn), lean: near(s.lean) }) })) })
  return pieces.map(p => 'own' in p ? { ...p, pieces: calmer(p.pieces,slower,less) }
    : { ...p, ...(p.ways ? { ways: p.ways.map(way) } : {}), ...(p.one ? { one: { ...p.one, ms: p.one.ms*slower, from: p.one.from*slower, blinks: p.one.blinks*slower } } : {}), ...(p.of ? { of: { ...p.of, pieces: calmer(p.of.pieces,slower,less) } } : {}) })
}

/** What a drawing refers to: from `<defs>` to the end of it, one inside another counted, or a gradient or a clip that stands alone. */
function referred(art: string, each: (def: string) => string): string {
  let out = '', from = 0
  for (const start = /<(radialGradient|linearGradient|clipPath|defs)\b/g; ;) {
    start.lastIndex = from
    const m = start.exec(art)
    if (!m) return out+art.slice(from)
    let end = m.index, open = 0
    for (const tag of art.slice(m.index).matchAll(new RegExp(`<(/?)${m[1]}\\b[^>]*>`,'g'))) {
      open += tag[1] ? -1 : 1
      end = m.index+tag.index+tag[0].length
      if (open === 0) break
    }
    out += art.slice(from,m.index)+each(art.slice(m.index,end))
    from = end
  }
}
/** The pieces laid one over another, still. Each brings what it refers to; the whole drawing has it once. */
export function flat(pieces: readonly (Piece | Own)[]): string {
  const had = new Set<string>()
  return referred(pieces.map(p => 'own' in p ? `<g transform="${putAt(p)}">${flat(p.pieces)}</g>` : p.only ? '' : p.art).join(''),def => had.has(def) ? '' : (had.add(def), def))
}
const putAt = ({ x, y, k, angle, flip }: Own) => `translate(${x} ${y}) rotate(${angle}) scale(${flip ? -k : k} ${k})`

const short = (n: number) => Math.round(n*1000)/1000
const step = ({ x = 0, y = 0, turn = 0, size = 1, tall = 1, lean = 0, seen }: Step) =>
  `transform:translate(${short(x)}px,${short(y)}px) rotate(${short(turn)}deg) skewX(${short(lean)}deg) scale(${short(size)},${short(size*tall)})` + (seen === undefined ? '' : `;opacity:${short(seen)}`)
const rule = (name: string, steps: readonly string[], at: (i: number) => number = i => i/(steps.length-1)) =>
  `@keyframes ${name}{${steps.map((s,i) => `${short(100*at(i))}%{${s}}`).join('')}}`
/** A drawing as a picture's address. */
export const image = (svg: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
const picture = (art: string, [x,y,w,h]: Box, style = '') =>
  `<img alt="" draggable="false" src="${image(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${x} ${y} ${w} ${h}" stroke-linejoin="round">${coats(lit(art))}</svg>`)}" style="position:absolute;max-width:none;left:${x}px;top:${y}px;width:${w}px;height:${h}px;${style}">`
/** A drawing's place as the page writes it. */
const css = (put: string) => put.replace(/translate\((\S+) (\S+)\)/g,'translate($1px,$2px)').replace(/rotate\((\S+)\)/g,'rotate($1deg)').replace(/scale\((\S+) (\S+)\)/g,'scale($1,$2)')
const layer = 'position:absolute;left:0;top:0;'

/** The moments of a figure's own round that its limbs are carried between. Every beat of a limb is a whole number of its rounds, or it goes there and back. */
const MOMENTS = 24
const round = Array.from({ length: MOMENTS+1 }, (_, k) => { const t = 2*Math.PI*k/MOMENTS; return { t, breath: Math.sin(t) } })
/** One whose beats do not meet again goes there and back, slower toward each end. */
const thereAndBack = Array.from({ length: MOMENTS+1 }, (_, k) => { const t = Math.PI*(1-Math.cos(Math.PI*k/MOMENTS)); return { t, breath: Math.sin(t) } })
const meets = (way: readonly Matrix[]) => way[0]!.every((v,i) => Math.abs(v-way.at(-1)![i]!) < .05)

/**
 * The pieces as a page lays them, each with its way: `name` sets its moves apart from another drawing's. In the px of the
 * whole drawing, `w` by `h`; who shows it brings it to size.
 */
export function living(name: string, pieces: readonly (Piece | Own)[], w: number, h: number): string {
  let rules = '', n = 0
  const goes = (way: string, ms: number, from: number, more: string) => `animation:${way} ${ms}ms ${more} both;animation-delay:${-from}ms;`
  const figure = ({ stood, ms, from, blinks, ink: shape, light, dozes }: NonNullable<Piece['one']>) => {
    const { id, act: depth, held, put, k, edge = depth } = stood
    let all = limbs(id,depth,held,round), back = false
    if (!all) return null
    if (!all.every(l => meets(l.way))) [all,back] = [limbs(id,depth,held,thereAndBack)!,true]
    const eyes = profile(id,depth,false,held).eyes(), ink = shape ?? (light ? lightened(outline[edge],...light) : outline[edge])
    const moved = all.map(l => {
      const own = `${name}-${n++}`
      rules += rule(own,l.way.map(m => `transform:matrix(${m.map(short).join(',')})`))
      return { ...l, style: `transform-origin:${-l.box[0]}px ${-l.box[1]}px;` + goes(own,ms,from,back ? 'linear infinite alternate' : 'linear infinite') }
    })
    const blink = `${name}-${dozes ? 'doze' : 'blink'}`
    if (blinks && !rules.includes(`${blink}{`)) rules += `@keyframes ${blink}{${dozes ? DOZE : '0%,96.4%{opacity:0}97%,99.4%{opacity:1}100%{opacity:0}'}}`
    return `<div style="${layer}transform:${css(put)};transform-origin:0 0">` +
      moved.map(l => picture(`<g fill="${ink}" stroke="${ink}" stroke-width="${fineLine(k)}">${l.line}</g>`,l.box,l.style)).join('') +
      moved.map(l => {
        const shut = blinks ? eyes.filter(e => l.eyes.includes(e.part)) : []
        const over = shut.length ? `<div style="${layer}${goes(blink,blinks,from,'linear infinite')}">${picture(light ? lightened(inked(edge,() => lids(shut,'shut')),...light) : inked(edge,() => lids(shut,'shut')),l.box)}</div>` : ''
        const paint = shape ? inOne(l.paint,shape) : light ? lightened(l.paint,...light) : l.paint
        return over ? `<div style="${layer}${l.style.replace(/transform-origin:[^;]*;/,'transform-origin:0 0;')}">${picture(paint,l.box)}${over}</div>` : picture(paint,l.box,l.style)
      }).join('') + '</div>'
  }
  const lay = (some: readonly (Piece | Own)[]): string => some.map(piece => 'own' in piece ? `<div data-own="${piece.own}" style="${layer}transform:${css(putAt(piece))};transform-origin:0 0">${lay(piece.pieces)}</div>` : laid(piece)).join('')
  const laid = ({ art, box = [0,0,w,h] as Box, ways = [], one, of, deeds, unseen }: Piece): string => {
    let html = of ? `<div${of.part ? ` data-part="${of.part}"` : ''} style="${layer}transform-origin:${of.about[0]}px ${of.about[1]}px">${lay(of.pieces)}</div>` : ((one && figure(one)) ?? picture(art,box))
    for (const { ms, steps, about = [0,0], from = 0, ease = 'linear', once, back } of [...ways].reverse()) {
      const own = `${name}-${n++}`
      rules += rule(own,steps.map(step),i => steps[i]!.at ?? i/(steps.length-1))
      html = `<div style="${layer}transform-origin:${about[0]}px ${about[1]}px;${goes(own,ms,from,`${ease} ${once ? '' : 'infinite'}${back ? ' alternate' : ''}`)}">${html}</div>`
    }
    if (deeds) {
      // The page says which way she took on the picture's own element (`data-deed`), and how fast it is told.
      const own = `${name}-${n++}`, time = (ms: number) => `calc(${ms}ms*var(--deed,1))`
      for (const [way,{ at = 0, ms, steps, ease = 'ease-in-out', about = [0,0] }] of Object.entries(deeds))
        rules += rule(`${own}-${way}`,steps.map(step),i => steps[i]!.at ?? i/(steps.length-1)) + `[data-deed="${way}"] .${own}{transform-origin:${about[0]}px ${about[1]}px;animation:${own}-${way} ${time(ms)} ${ease} ${time(at)} both}`
      html = `<div class="${own}" style="${layer}${unseen ? 'opacity:0;' : ''}">${html}</div>`
    }
    return html
  }
  const all = lay(pieces)
  return `<style>${rules}</style>${all}`
}

