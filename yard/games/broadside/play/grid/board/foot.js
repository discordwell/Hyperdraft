// foot.js: the foot of a card, on every page the same: where it is laid and how far it goes, and at the other end of what kind it is, how rare, and what it costs there. Signs (icons.js), and the words under the pointer.
import { icon } from './icons.js'

/** Where a card is laid: [the sign, what its box says, what it is called]. The words of a card say which (`lies`, ../shadow/words.mjs), and a number where there is one. */
export const LIES = {
  bay: ['On an open bay', () => 'She has three on each side, and each holds one thing.'],
  bow: ['On an open bay, or at her bow', () => 'From a bay it leaves straight out, from her bow straight ahead.'],
  lay: ['On an open bay, or out in space', (n) => `Up to ${n} spaces straight out from the bay.`],
  foe: ['On a foe', (n) => `One within ${n} spaces of her.`],
  her: ['On her', () => 'It works at once and takes no bay.'],
  gun: ['On a loaded gun', () => 'It goes out of its bay at once.'],
  guns: ['On the loaded guns of a side', () => 'They go out of their bays at once.'],
  behind: ['On the spaces behind her', (n) => `It works when the turn ends, and reaches ${n} spaces.`],
  around: ['Beside her, on any side', (n) => `It works when the turn ends, and reaches ${n} spaces.`],
  swing: ['On the side she swings to', () => 'It works at once and takes no bay.'],
  part: ['On her hull', () => 'It sits at one of her six bays and works in every fight.'],
  swap: ['One of hers comes off', () => 'All six bays are full: it takes the place of a part, and that one stays behind.'],
}
/** w: the words of the card. far: how many spaces it goes in a turn, as things stand now, where that is not what the card alone says. kind, more: html, for the other end. */
export function foot(w, { far = w.far, kind = '', more = '' } = {}) {
  const [id, n = null] = w.lies ?? [], [name, says] = LIES[id] ?? []
  const at = `${name ? icon(id, n, { name, says: says(n) }) : ''}${far ? icon('go', far) : ''}`, end = `${kind}${more}`
  return at || end ? `<span>${at}</span>${end && `<span>${end}</span>`}` : ''
}
