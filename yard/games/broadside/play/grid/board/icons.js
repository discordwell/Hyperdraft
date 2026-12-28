// icons.js: the one set of signs that stand beside a number on every page. The number is on the page, and what the sign means is said where one points at it, comes to it by the keyboard, or holds a finger on it; the wiki has the rest.
// (The owner, 2026-12-23: "an icon with numbers is all you need. Generally, icons + damage numbers + hover explanation + wiki".) So no sentence stands beside a sign, and no thing has two of them.
// What a turn takes, the red −N and the cross, is drawn on the board by signs.js. The drawings are in drawn.js, and the box is opened by explains.js.
import { DRAWN } from './drawn.js'
import { named } from './named.js'

/** name: what it is called. says: what it means, in one or two sentences. Some have no drawing: they are told of an element that is there already. */
export const ICONS = {
  // her, and what she has
  hull: { name: 'Hull', says: 'What she can lose, and a captain too. At 0 the ship breaks up.' },
  steel: { name: 'Steel', says: 'What she pays with: at a foundry one steel mends one hull. It is cut out of wrecks.' },
  hour: { name: 'Hours', says: 'Each thing that is done at Cover takes one.' },
  turn: { name: 'Turn', says: 'This turn, and the last one. Each notch is one.' },
  order: { name: 'Orders', says: 'What she can still do this turn. A card costs the dots that stand on it. A swing costs one, and so does Fire.' },
  out: { name: 'Ships out', says: 'So many of her small ships are out, and so many can be.' },
  draw: { name: 'To draw', says: 'Cards that are still to come. When none is left, the used ones are mixed in again.' },
  used: { name: 'Used', says: 'Cards that were played, or not kept at End turn. They come back when none is left to draw.' },
  card: { name: 'Cards', says: 'How many cards are in her deck.' },
  three: { name: 'One card of three', says: 'Three cards are shown. She takes one, or none.' },
  part: { name: 'A part', says: 'It is bolted on at one of her six bays and works in every fight.' },
  go: { name: 'Goes', says: 'So many spaces in one turn.' },
  fuel: { name: 'Fuel', says: 'Turns a flight can be out. Coming aboard fills it up.' },
  armor: { name: 'Armor', says: 'Taken off all that hits this side in one turn. The stern has none.' },
  closed: { name: 'Closed', says: 'It takes twice its size to break it. In the turn in which it strikes it is open, and its size is enough.' },
  // what a turn brings
  coming: { name: 'Hull, next turn', says: 'What is on its way already takes so much from her hull next turn, if nothing is done about it.' },
  breaks: { name: 'Breaks', says: 'As things stand, it is gone when this turn is over.' },
  torn: { name: 'Lost', says: 'As things stand, this one of hers is gone when the turn is over.' },
  push: { name: 'Pushes', says: 'So many spaces it pushes him.' },
  steals: { name: 'Steals', says: 'It takes this from him and brings it into your hand.' },
  board: { name: 'Boards', says: 'So many of the turns it takes to board him and take what is there.' },
  sinkable: { name: 'Can be broken now', says: 'All that she has out, brought to one side of him, would break him this turn.' },
  held: { name: 'Held', says: 'She does not go and does not swing.' },
  ball: { name: 'Wrecking Ball', says: 'It comes round behind the swing and takes so much, past any armor.' },
  ram: { name: 'Ram', says: 'A bow goes into the other great ship, past any armor. Whoever rams lies still for a turn.' },
  blocked: { name: 'Way blocked', says: 'Somebody lies right before this bay. What is in it stays there until the way is free.' },
  shut: { name: 'Held shut', says: 'A small ship of his lies at this bay. Nothing goes in and nothing comes out.' },
  sealed: { name: 'Sealed', says: 'Nothing leaves her bays this turn. This goes out when the next turn ends.' },
  load: { name: 'Load', says: 'A gun that has fired is loaded again, for one order.' },
  sleeps: { name: 'Asleep', says: 'Nothing goes into this bay and nothing comes out of it, and a gun in it is silent. It is awake when these turns are over.' },
  waits: { name: 'Waits', says: 'As many small ships are out as can be. This one goes by itself when there is room.' },
  double: { name: 'All twice', says: 'Theirs go, strike and fire twice this turn.' },
  early: { name: 'Lost before it fires', says: 'This gun is hit before her guns fire, and is lost.' },
  stops: { name: 'Stopped', says: 'Something takes the blow, and what lies behind it loses nothing.' },
  leaves: { name: 'Leaves', says: 'He gets away when these turns are over, and nobody has won.' },
  beaten: { name: 'Beaten', says: 'With half of his hull gone he gives up. As things stand she has won when he leaves after these turns.' },
  comes: { name: 'Comes', says: 'It is there when these turns are over.' },
  // why one of hers does not go where it is held (the lead's letter 53, 2026-12-24: "too far: how many spaces are missing; full")
  far: { name: 'Too far', says: 'So many spaces are missing: it does not go so far in one turn.' },
  dear: { name: 'Too far', says: 'It lies near enough, but the way there counts more: so many spaces are missing.' },
  full: { name: 'Full', says: 'Somebody lies there already.' },
  idle: { name: 'Nothing to do', says: 'This ship can do nothing to that one.' },
  rock: { name: 'Rubble', says: 'Blocks of rock and ice. No shot and no torpedo goes through it.' },
  ices: { name: 'Ice', says: 'Plates of ice he pushes in between the two great ships when this turn ends. None comes where a great ship has gone.' },
  arm: { name: 'Arm', says: 'As he goes, an arm crushes small ships of hers and takes 2 hull of her, once a turn. So much on one side of him in one turn, or her bow in it, breaks the arm off there.' },
  winds: { name: 'Draws the cable in', says: 'Whenever a turn ends, the cable draws both ships one space nearer to each other, until they lie side by side.' },
  alone: { name: 'Alone', says: 'None of his ships is out: at so much hull he breaks.' },
  halves: { name: 'Breaks in two', says: 'At so much hull he breaks in two, and the blow that does it ends there. Both halves go on fighting.' },
  half: { name: 'His back', says: 'So much hull has the half that broke off. The fight is won when both halves are gone.' },
  charge: { name: 'Runs', says: 'When these turns are over his back runs down the marked spaces and rams the first great ship there, his own front too. Her bow takes it best.' },
  falls: { name: 'Falls', says: 'When the turn ends, everything but him comes so many spaces nearer to him: she, her ships and every torpedo, his too. For a flight each space away from him counts double.' },
  // between two fights
  captain: { name: 'Captain', says: 'A fight against one ship as large as hers.' },
  mend: { name: 'Mends', says: 'Her hull gets so much back.' },
  refit: { name: 'Refit', says: 'One card is made better, for the rest of the run.' },
  strike: { name: 'Strike off', says: 'One card goes out of her deck, for the rest of the run.' },
  build: { name: 'Build again', says: 'A ship that was lost for good is built again, and its card is back in her deck.', old: 1 }, // old: only in a run that was begun when a card could be lost for good, and in no list of signs (until 23 December 2026)
  jammed: { name: 'Jammed', says: 'A card that does nothing and lies in her hand. An hour at Cover clears it.' },
  lost: { name: 'Lost for good', says: 'A ship that is gone from her deck. A foundry can build it again.', old: 1 },
  tailed: { name: 'Followed', says: 'The next fight begins with one more of them, already behind her.' },
  unseen: { name: 'Not seen yet', says: 'What it is one sees when one is there.' },
  left: { name: 'Stays there', says: 'It is not taken, and she goes on without it.' },
  nothing: { name: 'Nothing', says: 'Costs nothing and brings nothing.' },
  swap: { name: 'One comes off', says: 'All six bays are full: one part of hers comes off for it and stays behind.' },
  craft: { name: 'Small Craft', says: 'Flights: they go over everything and come home for fuel.' },
  escort: { name: 'Escorts', says: 'Small ships that go out and stay with her.' },
  ordnance: { name: 'Ordnance', says: 'Guns, torpedoes and mines.' },
  plain: { name: 'Plain', says: 'The most common cards.' },
  uncommon: { name: 'Uncommon', says: 'Rarer than a plain card.' },
  rare: { name: 'Rare', says: 'The rarest cards.' },
  scrap: { name: 'Thrown out', says: 'Cards of the hand that fly out as scrap when the turn ends.' },
  seam: { name: 'Stays open', says: 'What was hit there is not whole again yet. So much is still missing.' },
  won: { name: 'Fights won', says: 'So many fights of this run lie behind her.' },
  stop: { name: 'Stops', says: 'This stop, and the last one before whoever holds the way out.' },
  map: { name: 'Map', says: 'Where she has been, and where she can still go.' },
  wiki: { name: 'Wiki', says: 'Every card, every ship and every rule.' },
  sound: { name: 'Sound is on', says: 'Press it to turn it off.' },
  mute: { name: 'Sound is off', says: 'Press it to turn it on.' },
  menu: { name: 'Menu', says: 'How loud she is, how quick a turn plays, and the way out.' },
  pic: { name: '', says: '' }, // a card, a part or a small foe by its own picture: its name and its sentence come with it
  none: { name: 'Nobody in reach', says: 'No loaded gun of hers has anybody before it this turn.' },
}
/** Words that have no sign, and stand in what is said of one: the first of them is explained under it. */
const WORDS = {
  bay: { name: 'Bay', word: /\bbays?\b/i, says: 'Three on each side of her. Each holds one thing.' },
  swing: { name: 'Swing', word: /\bswings?\b/i, says: 'A quarter turn on the spot.' },
  flight: { name: 'Flight', word: /\bflights?\b/i, says: 'Small ships that fly over everything, such as Fighters.' },
  small: { name: 'Small ship', word: /\bsmall ships?\b/i, says: 'Whatever is laid on a bay and goes out.' },
  great: { name: 'Great ship', word: /\bgreat ships?\b/i, says: 'She, or the captain across from her.' },
  stern: { name: 'Stern', word: /\bstern\b/i, says: 'Her end with the engines.' },
  fire: { name: 'Fire', word: /\bFire\b/, says: 'Every loaded gun of hers goes off when the turn ends, at the first foe that comes past it.' },
  bow: { name: 'Bow', word: /\bbow\b/i, says: 'Her end that goes ahead.' },
  cover: { name: 'Cover', word: /\bCover\b/, says: 'A quiet stop on the map, for mending and refitting.' },
}
const ALL = { ...ICONS, ...WORDS }, esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])

/** The bare drawing. */
export const drawn = (id) => DRAWN[id] === undefined ? '' : `<svg class="ic-pic" viewBox="0 0 32 32" aria-hidden="true">${DRAWN[id]}</svg>`
/** A sign and its number, as html. n: the number, or what stands in its place. turns: in so many turns, 1 is this one: a slanted bar stands before that number, so that it is not read as a loss. his, harm: whose it is, and that it is her loss. pic: a small picture in the place of the drawing, as html (small, below). says: what is to be told here, instead of what the set says; more: a line after it. name: another name for it here. cap: the key that does it. on: it is told in the box of the thing it stands on (table.js, about), and has none of its own. */
export function icon(id, n = null, { turns = null, his = false, harm = false, pic = '', on = false, cls = '', ...how } = {}) {
  const k = turns ?? n; return `<span class="ic${his ? ' his' : ''}${harm ? ' harm' : ''}${cls ? ` ${cls}` : ''}" ${on ? `data-on="${id}"` : told(id, { n, turns, ...how })}>${pic || drawn(id)}${turns === null ? '' : '<i class="in"></i>'}${k === null || k === '' ? '' : `<b>${esc(k)}</b>`}</span>`
}
/** A thing as one sees it from above, small: a small foe, a ship, a torpedo (table.js draws it; its rule fills --small), or the picture of a card or a part. */
export const small = (id, his = false, large = false) => `<i class="ic-small" data-small="${his ? 'his' : 'her'}:${esc(id)}${large ? ':large' : ''}"></i>`
/** What makes an element that is there already open the box of a sign. */
export const told = (id, { n = null, turns = null, says = '', more = '', name = '', cap = '' } = {}) => [['icon', id], ['cap', cap], ['n', n], ['turns', turns], ['says', says], ['more', more], ['name', name]].filter(([, v]) => v !== null && v !== '').map(([k, v]) => `data-${k}="${esc(v)}"`).join(' ')

/** The first word in this text that has no sign, and so nothing one could point at. A box holds one or two plain sentences, and a word that is a sign is explained where that sign stands (the lead, 2026-12-23: "and not by a second and third paragraph in the same box"). */
export const word = (text) => Object.keys(WORDS).filter((id) => WORDS[id].word /* Load has none: it was found in every text, and stood under every box */).map((id) => [text.search(WORDS[id].word), id]).filter(([at]) => at >= 0).sort((a, b) => a[0] - b[0])[0]?.[1] ?? null
const under = (id) => id ? `<p class="also"><b>${esc(WORDS[id].name)}.</b> ${esc(WORDS[id].says)}</p>` : ''
/** What the signs that stand on a thing say in the box of that thing: a line each. */
export const saysOf = (all) => all.map(({ id, says, harm }) => `<p class="does${harm ? ' harm' : ''}">${drawn(id)} ${named(says || ICONS[id].says)}</p>`).join('')
/** What the box says of these signs. */
export function box(all) {
  const texts = all.map(({ id, says, more, turns }) => [says || ALL[id]?.says || '', more, turns != null && !says /* what is said here says when */ ? (turns > 2 ? `When this turn and ${turns - 1} more are over.` : turns > 1 ? 'When this turn and the next are over.' : 'At the end of this turn.') /* "in 2 turns" on a plate leaves this turn out, and the box counted it (a careful reader, 25 December 2026) */ : ''].filter(Boolean))
  return all.map(({ id, n, name, cap, his, harm, turns }, i) => `<h3 class="${his ? 'his' : ''}${harm ? ' harm' : ''}">${ICONS[id] ? drawn(id) : ''}${named(name || ALL[id]?.name || '')}${n != null && n !== '' ? `<span>${turns != null ? '<i class="in"></i>' : ''}${esc(n)}</span>` : ''}${cap ? `<kbd>${esc(cap)}</kbd>` : ''}</h3>${texts[i].map((l) => `<p>${named(l)}</p>`).join('')}`).join('') + (all.length > 1 ? '' : under(word(texts.flat().join(' '))))
}
