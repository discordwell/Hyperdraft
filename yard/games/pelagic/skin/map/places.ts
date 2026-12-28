import { subjectOf } from '../cast.ts'
import { portrait } from '../profile.ts'
import { figureOf } from '../roster.ts'
import { coast, svg } from '../sea.ts'
import { stopArt } from '../stops/index.ts'
import { lit } from '../unknowns/kit.ts'
import { stopLayers, type Look } from './stops.ts'

// The stops of the map, each as a picture with its water behind it, for a page that tells of them: the den, the shop and the
// finds as the places they are, a boss as the first of them, and of a stop with nothing but water about it who looks out there.

const box = { w: 640, h: 400 }
const water = (key: string) => `<svg width="${box.w}" height="${box.h}" viewBox="0 0 1600 800" preserveAspectRatio="xMidYMid slice">${coast(key)}</svg>`

function dweller(look: Look) {
  const { back, pupils = '', front = '' } = stopLayers(look,'blue',0)
  return water('bg.blue.fight') + `<g transform="translate(320 214) scale(1.9)">${lit(back + pupils + front)}</g>`
}
function place(name: string) {
  const { w, h, body } = stopArt(name)!(box)
  return `<svg width="${box.w}" height="${box.h}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice">${body}</svg>`
}
function lurker(foe: string) {
  const { id, flip } = subjectOf(figureOf('foe',foe))!
  return water('bg.blue.boss') + portrait(id,'blue',320,215,560,300,flip,0,undefined,true)
}
const draws: Readonly<Record<string,() => string>> = {
  fight: () => dweller('fight'), hard: () => dweller('hard'), unknown: () => dweller('unknown'),
  shop: () => place('shop-1'), rest: () => place('rest-1'), treasure: () => place('treasure-1'), whale: () => place('whale-1'),
  boss: () => lurker('hunter_boss_1'),
}
const made = new Map<string,string>()
/** The picture of a stop by its kind, as wide as it is told at any size asked for; undefined for no kind of stop. */
export function placeArt(kind: string): string | undefined {
  const draw = Object.hasOwn(draws,kind) ? draws[kind] : undefined
  if (draw !== undefined && !made.has(kind)) made.set(kind,svg(box,box.w,box.h,draw(),'xMidYMid slice'))
  return made.get(kind)
}
