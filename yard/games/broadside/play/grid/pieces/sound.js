// sound.js: what is heard of the small ships, of the rubble and of the page, by name. Whoever moves something says its name here and need not know how near it is: it is space, and she hears what touches her (../her/voice.js).
import { there } from '../her/ship.js'
import { shown, voice } from '../her/voice.js'
export { hear, loud, ready } from '../her/voice.js'

const SLOW = /slow/i, near = (p) => { const her = there()[0]; return her && p ? Math.max(0, 1 - Math.hypot(p.position.x - her.position.x, p.position.z - her.position.z) / LEFT) : 0 }
const LEFT = 420 // how far from her the picture has its edge, about: what lies there is heard from there
/** p: whose it is, or none; k: how large. A name that is not here has no sound of its own: the great ships say what happens to them themselves */
const S = {
  // somewhere: a small ship sets off, turns, shoots, is hit, breaks; rubble comes apart
  // a torpedo runs like nothing else: whose it is, how heavy, how near to her; and when one is stopped, that is the end of the same motor. k: 1 when it runs in
  torpedo: (x, k, p) => voice.runs(x, near(p), p.side !== 'you', SLOW.test(p.own), k === 1), stopped: (x, k, p) => voice.stops(x, p.side !== 'you', SLOW.test(p.own)), sweep: (x) => voice.far(x, 'sweeps'),
  dart: (x) => voice.far(x, 'goes'), tick: (x) => voice.far(x, 'turns'), snap: (x) => voice.far(x), gun: (x) => voice.far(x, 'gun'), crack: (x) => voice.far(x, 'hit'), break: (x) => voice.far(x, 'breaks'), chain: (x) => voice.far(x, 'breaks'), dries: (x) => voice.far(x, 'dries'),
  // the claw of a Grapple (claw.js): it goes over, it bites, its cable comes tight (k: how hard; again each time the held one heaves), it parts, it is drawn in. mine: it is hers
  thrown: (x, k, p) => voice.thrown?.(x, p.side === 'you'), bites: (x, k, p) => voice.bites?.(x, p.side !== 'you'), taut: (x, k, p) => voice.taut?.(x, k, p.side !== 'you'), parted: (x, k, p) => voice.parted?.(x, p.side === 'you'), drawnIn: (x, k, p) => voice.drawnIn?.(x, p.side === 'you'),
  // scrap: a piece of her goes overboard, or one of his
  scrap: (x, k, p) => voice.overboard(x, p.side === 'you'),
  // it touches her. raps: a splinter of what broke knocks on her plates; k: how heavy
  raps: (x, k) => voice.raps(x, k),
  crush: (x, k) => voice.crush(x, k), ice: (x) => voice.ice(x), board: (x) => voice.board(x), home: (x) => voice.home(x), prize: (x) => voice.far(x, 'taken'),
  // the page. part: it sits on her hull now; mark: one of her hull is whole again
  // counts: what strikes one ship in a turn adds up; k: the how manyth step of it, each a tone higher
  counts: (x, k) => voice.counts(k, x),
  // clank: a piece of steel comes to the others; k: how much of it is there by now
  clank: (x, k) => voice.clank(k), part: () => voice.home(0), steel: (x, k) => voice.steel(k), mark: () => voice.mends(1),
  laid: () => voice.laid(), taken: () => voice.taken(), turn: () => voice.turn(), dead: () => voice.dead(), lifted: () => voice.lifted(), pressed: () => voice.pressed(), card: () => voice.drawn(), sink: () => voice.spent(),
}
export const sound = (name, p, later = 0, k = 0.5) => { if (p?.visible === false || !S[name]) return; const her = there()[0], x = p && her ? (p.position.x - her.position.x) / LEFT : 0; shown(later, () => S[name](x, k, p)) }
