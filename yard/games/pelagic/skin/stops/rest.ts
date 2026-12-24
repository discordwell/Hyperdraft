import { flat, part as named, type Piece } from '../alive.ts'
import { p, type Act } from '../palette.ts'
import { inked, lit, path } from '../unknowns/kit.ts'
import { blue } from './rest_blue.ts'
import { bottom } from './rest_bottom.ts'
import { sparks } from './rest_sparks.ts'
import { frame } from './frame.ts'

/** How a den stands: with her at full health her bed is shut, and with her asleep in it the lamp is out. */
export type Den = { readonly full?: boolean, readonly asleep?: boolean }
/** An act's den: the water and the rock, her lamp, the place she sleeps in, the place they practise in, and what stands before both; `away`: with the way down before its door in the place of the yard. */
export type Place = Readonly<Record<'behind' | 'before',(away?: boolean) => readonly Piece[]>> & Readonly<Record<'lamp' | 'sleep' | 'practise',(d: Den) => readonly Piece[]>>
/** What is drawn of it: all of it; one of its two places alone, with a light round it, to lie over the whole; the den gone dark with her asleep; or the den with nobody in and the way down before its door, for the page of who stays home. */
export type Part = 'whole' | 'sleep' | 'practise' | 'asleep' | 'out'

const dens: Readonly<Record<Act,Place>> = { blue, sparks, bottom }

/** `art` with a line of light round it, as the pointer finds it; or that light alone. */
const lined = (art: string, alone = false) => `<filter id="lined" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB"><feMorphology in="SourceAlpha" operator="dilate" radius="9"/><feGaussianBlur stdDeviation="3"/><feComponentTransfer result="edge"><feFuncA type="linear" slope="3"/></feComponentTransfer><feFlood flood-color="${p.leaf}"/><feComposite in2="edge" operator="in" result="near"/>` +
  `<feMorphology in="SourceAlpha" operator="dilate" radius="14"/><feGaussianBlur stdDeviation="30" result="wide"/><feFlood flood-color="${p.core}" flood-opacity=".6"/><feComposite in2="wide" operator="in"/><feMerge><feMergeNode/><feMergeNode in="near"/>${alone ? '' : '<feMergeNode in="SourceGraphic"/>'}</feMerge></filter><g filter="url(#lined)">${art}</g>`

export function restArt(act: Act, part: Part, full = false) {
  const den = dens[act], d = { full, asleep: part === 'asleep' }
  return inked(act,() => {
    if (part === 'sleep' || part === 'practise') return lit(lined(flat(den[part](d))) + flat(den.before()))
    if (part === 'out') return lit(flat([...den.behind(true),...den.lamp(d),...den.before(true)]))
    const whole = flat([...den.behind(),...den.lamp(d),...den.sleep(d),...den.practise(d),...den.before()])
    return lit(whole + (part === 'asleep' ? path(`M0 0H${frame.w}V${frame.h}H0Z`,'#0a1c2c').replace('/>',' opacity=".62"/>') : ''))
  })
}
/** The den alive. The light of each of its two places lies ready under it, `light-sleep` and `light-practise` (client/rest.tsx), round what does not go about. */
export function restPieces(act: Act, full = false): readonly Piece[] {
  const den = dens[act], d = { full }
  return inked(act,() => {
    const sleep = den.sleep(d), practise = den.practise(d)
    const light = (name: string, about: readonly [number, number], some: readonly Piece[], box: readonly [number, number, number, number]) => named(`light-${name}`,about,[{ art: lined(flat(some.filter(piece => !piece.only && piece.ways?.[0]?.steps[0]?.seen !== 0)),true), box }])
    return [...den.behind(), ...den.lamp(d), ...(full ? [] : [light('sleep',[520,560],sleep,[40,110,980,860])]), ...sleep, light('practise',[1430,500],practise.filter(piece => piece.one?.stood.id !== 'whisk'),[1080,80,880,860]), ...practise, ...den.before()]
  })
}
