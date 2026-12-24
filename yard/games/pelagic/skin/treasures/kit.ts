import { p } from '../palette.ts'
import { gradient, path } from '../sea.ts'

/**
 * One keepsake's picture: drawn round 0 0, no more than 46 out on any side, and turned by `angle` as it lies. `tint` and
 * `trim` are the colours of its two materials, `shade` what the first darkens to away from the light.
 */
export interface Treasure { tint: string, trim?: string, shade?: string, angle?: number, art: string }
export type Treasures = Readonly<Record<string,Treasure>>

export const flat = (d: string, fill: string, edge = 3) => path(d,fill,p.ink,edge)
export const body = (d: string) => flat(d,'url(#nacre)')
export const trim = (d: string) => flat(d,'url(#trim)')
/** A body with a hole that shows the water behind it. */
export const pierced = (d: string) => body(d).replace('<path','<path fill-rule="evenodd"')
export const ridge = (d: string, c: string = p.paper, width = 3) => path(d,'none',c,width)
/** A line with a body and an outline of its own: rope, wire, a rod. */
export const cord = (d: string, c: string = 'url(#nacre)', width = 6) => ridge(d,p.ink,width+6) + ridge(d,c,width)
/** Several cords grown into one: the outlines all lie under the bodies. */
export const branch = (c: string, ...limbs: readonly (readonly [d: string, width: number])[]) =>
  limbs.map(([d,w]) => ridge(d,p.ink,w+6)).join('') + limbs.map(([d,w]) => ridge(d,c,w)).join('')
/** Laid rope: a cord with the turns of its strands across it. */
export const rope = (d: string, c: string, width: number, turn: string = p.rose) => cord(d,c,width) +
  ridge(d,turn,width).replace('/>',` stroke-dasharray="2 ${Math.round(width*.8)}" stroke-linecap="butt"/>`)

export const ring = (x: number, y: number, rx: number, ry = rx) =>
  `M${x-rx} ${y}a${rx} ${ry} 0 1 0 ${2*rx} 0a${rx} ${ry} 0 1 0 ${-2*rx} 0Z`
export const spot = (x: number, y: number, rx: number, fill: string, ry = rx) => path(ring(x,y,rx,ry),fill)
export const glint = (x: number, y: number, r = 3) => spot(x,y,r,p.foam,r*.8)
export const at = (x: number, y: number, art: string, angle = 0, k = 1, flip = false) =>
  `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${flip ? -k : k} ${k})">${art}</g>`

/** A morsel of the game's food, the pale pearl that the cards' pictures have (scenes/kit.ts `food`). */
export const food = (x: number, y: number, r: number, color: string = p.cream) => flat(ring(x,y,r),color) +
  path(`M${x-r*.82} ${y+r*.3}Q${x} ${y+r*.75} ${x+r*.82} ${y+r*.3}Q${x+r*.5} ${y+r*.93} ${x} ${y+r*.93}T${x-r*.82} ${y+r*.3}Z`,'#f3c9d6') + spot(x-r*.32,y-r*.36,r*.28,p.foam,r*.22)

/** The same drawing, wider or taller. */
export const stretch = (art: string, w: number, h = 1) => `<g transform="scale(${w} ${h})">${art}</g>`

const lit = (id: string, tint: string, shade: string) =>
  gradient(id,[p.foam,tint,shade,p.plum],true).replace('<radialGradient','<radialGradient cx=".39" cy=".29" r=".88"')

export function paint({ tint, trim, shade = p.dusk, angle = 0, art }: Treasure) {
  return lit('nacre',tint,shade) + (trim ? lit('trim',trim,p.dusk) : '') +
    `<g transform="translate(50 50) rotate(${angle})" stroke-linecap="round">${art}</g>`
}
