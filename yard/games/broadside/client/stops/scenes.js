// scenes.js: every picture by the road, by its name. Each: { act, tall (units that fill the free height), aim, pitch, yaw,
// bubble: the side of the speaker where words cover nothing that matters, 'up' | 'left' | 'right' or { desk, phone },
// build(k) -> { says: where the words come from, tick(t, fx) } }. One with no act of its own stands on the road the run is on.
import { STREETS } from './scenes/streets.js'
import { FREEWAY } from './scenes/freeway.js'
import { COAST } from './scenes/coast.js'
import { ANY } from './scenes/any.js'
import { PAIRS } from './scenes/pairs.js'
import { SEAM } from './scenes/seams.js'
import { END } from './scenes/end.js'
import { someone } from './cast.js'
import { coast, freeway, post, streets } from './ground.js'

/** Any side of any road: for a stop nobody has drawn. */
export const PLAIN = { tall: 11, aim: [2, 2.6, -2], pitch: 0.32, yaw: -0.3, bubble: 'right', build(k) {
  ;({ dawn: streets, noon: freeway, sunset: coast })[k.act](k); k.you(-7, 5, 0.04); k.add(post(6.5, -4))
  const who = k.add(someone(k.facts.who ?? 'any', 2.4, 0.3, -2.6, { a: 0.2, pose: 'wave' })); return { says: who.mouth, tick: (t) => who.nod(t) }
} }
export const SCENES = { ...STREETS, ...FREEWAY, ...COAST, ...ANY, ...PAIRS, ...SEAM, ...END }
