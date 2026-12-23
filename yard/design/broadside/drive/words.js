// words.js: every word the fight says. A number is never written here: it is read from the card, from the numbers of the rules, or out of the rule's own sentence.
// The rules say port, starboard, bow, stern, helm; people say left side, right side, front, back, wheel (bible.md, section 7).
export const SIDE = { port: 'left side', starboard: 'right side', bow: 'front', stern: 'back', helm: 'wheel' }
const nth = (c, i) => (c.text.match(/\d+/g) || [])[i] // a number that stands only in the rule's sentence

export const CARD = {
  gun: ['Honk', (c) => `Honks for ${c.hit}.`],
  blast: ['Shove', (c) => `Honks for ${c.hit}, shoves ${c.push} away. Ships that crash take ${nth(c, 2)}.`],
  plate: ['Bumper', (c) => `Stops ${c.guard} on this side. Stays until it falls off.`],
  pot: ['Backfire', (c) => `Fire ${c.burn}.`],
  twin: ['Beep Beep', (c) => `Honks for ${c.hit}, twice.`],
  tally: ['Road Rage', (c) => `Honks for ${c.hit}, and ${c.tally} more for each ship already passed.`],
  drill: ['Getting Louder', (c) => `Honks for ${c.hit}. Each hit: all your honks +${c.drill} this fight.`],
  cross: ['Honk in the Tunnel', (c) => `Honks for ${c.hit}. If both sides hit this turn, honks again.`],
  loader: ['Stuck Horn', () => 'Stays. What honks on this side is loaded again.'],
  wait: ['Are We There Yet', (c) => `Honks for ${c.hit}, and ${c.wait} more for each turn it waited.`],
  long: ['Air Horn', (c) => `Honks for ${c.hit}. This side reaches ${c.far === 2 ? 'twice' : c.far + ' times'} as far.`],
  mines: ['Traffic Cones', (c) => `Back only. Drops a cone every ${nth(c, 0)} you drive. A cone hits for ${c.mines}.`],
  tar: ['Boot', () => 'Stops it. Next turn you hit it double.'],
  bellows: ['Leaf Blower', (c) => (c.bellows === 2 ? 'Doubles its fire.' : `Its fire, ${c.bellows} times over.`)],
  slow: ['Skid Marks', () => 'Stays. What you leave on the road does not fade.'],
  flash: ['Gas Can', () => 'Hits for all the fire on it.'],
  smoke: ['Exhaust', () => 'Back only. No honk crosses it. A ship that touches it can\'t honk.'],
  prow: ['Snowplow', () => 'Front only. Stays. Your crashes hit double and cost you nothing.'],
  sail: ['Floor It', (c) => `On the wheel: top speed +${c.top} this fight. Used up.`],
  wheel: ['Running Start', () => 'Honks for as far as you have driven this turn.'],
  spill: ['Wide Turn', (c) => `Honks for ${c.hit}, and ${c.spill} more for each card on the wheel.`],
  skid: ['Parking Brake', () => 'On the wheel: end your drive pointing anywhere.'],
  back: ['Back It Up', () => 'On the wheel: drive there, then all the way back.'],
  hook: ['Tow Rope', () => 'Hooks the first ship you pass and tows it to where you end.'],
  chain: ['Shush', (c) => `Honks for ${c.hit}. The side it hits can't honk this turn.`],
  answer: ['Car Alarm', () => 'Stays. When this side is hit, it honks back.'],
  lookout: ['Look Both Ways', (c) => `On the wheel: draw ${c.draw}.`],
}
/** the one number a card is known by, to be read across a table */
export const big = (c) => (c.hit ? c.hit + (c.times > 1 ? '×' + c.times : c.tally || c.wait || c.spill ? '+' : '') : c.guard ?? c.burn ?? c.mines ?? '')
export const cardName = (id) => CARD[id][0], cardText = (id, c) => CARD[id][1](c)
export const atWheel = (c, K) => (c.helm === 'turn' ? `${K.TURN}°` : `±${K.THRUST}`)
export const wheelText = (c, K) => (c.helm === 'turn' ? `On the wheel: swing ${K.TURN}° more.` : `On the wheel: ${K.THRUST} faster or slower.`)

export const SOUVENIR = {
  third: ['Third Horn', (a) => `Left side and right side hold ${nth(a, 0)}.`], hot: ['Hot Horns', (a) => `Your honks also set fire ${nth(a, 0)}.`], keel: ['New Tires', () => 'You swing as well fast as slow.'],
  hold: ['Big Trunk', (a) => `Your back holds ${nth(a, 0)}.`], spark: ['Loose Gas Cap', (a) => `A burning wreck throws its fire on every ship within ${nth(a, 0)}.`],
  horn: ['Fuzzy Dice', (a) => `Pass ${nth(a, 0)} ships in one turn: draw ${nth(a, 1)} more next turn.`], bell: ['Power Steering', () => 'The first card on the wheel each turn draws a card.'],
}
export const DRIVER = {
  skiff: ['Courier', 'Dashes in and honks ahead.'], brig: ['Sunday Driver', 'Drives alongside and honks both sides.'], needle: ['Tailgater', 'Hangs back and honks a long way ahead.'], sower: ['Camper', 'Cuts across in front of you and drops cones.'],
  ram: ['Truck', 'Drives straight into you.'], head: ['Big Rig', 'Curls round you. Too heavy to shove.'], link: ['Trailer', 'Follows the Big Rig. Too heavy to shove.'],
}
export const FROM = { small: 'Your little horns', ram: 'Crash', crash: 'Crash', mine: 'Cone', fire: 'Fire' }
export const FIGHT = { first: ['Side Streets', 'Learn to pass between them.'], hard: ['The Freeway', 'Five drivers, five habits. One more joins.'], boss: ['Big Rig', 'One long ship, six hulls.'] }
export const DECK = { starter: ['Student', 'ten plain cards'], gunline: ['Loud', 'pass many, honk more'], wake: ['Messy', 'leave things on the road'], way: ['Fast', 'the drive is the hit'] }
