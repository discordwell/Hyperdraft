// sound.js: what is heard of the small ships, of the rubble and of the page, by name. Whoever moves something says its name here and need not know that nearly all of it is silent: it is space, and she hears what touches her (../her/voice.js).
import { there } from '../her/ship.js'
import { voice, wait } from '../her/voice.js'
export { hear } from '../her/voice.js'

const LEFT = 420 // how far from her the picture has its edge, about: what lies there is heard from there
/** p: whose it is, or none; k: how large. A name that is not here has no sound: a ship that sets off, one that turns, a load that is seen from afar */
const S = {
  // light, somewhere: somebody shoots, is hit, breaks, comes apart
  snap: (x) => voice.far(x), crack: (x) => voice.far(x), break: (x) => voice.far(x), chain: (x) => voice.far(x),
  // it touches her
  crush: (x, k) => voice.crush(x, k), ice: (x) => voice.ice(x), board: (x) => voice.board(x), home: (x) => voice.home(x),
  // the page
  laid: () => voice.laid(), taken: () => voice.taken(), turn: () => voice.turn(), dead: () => voice.dead(),
}
export const sound = (name, p, later = 0, k = 0.5) => { if (p?.visible === false || !S[name]) return; const her = there()[0], x = p && her ? (p.position.x - her.position.x) / LEFT : 0; wait(later, () => S[name](x, k)) }
