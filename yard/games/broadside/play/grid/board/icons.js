// icons.js: the one set of signs that stand beside a number on every page. The number is on the page, and what the sign means is said where one points at it, comes to it by the keyboard, or holds a finger on it; the wiki has the rest.
// (The owner, 2026-12-23: "an icon with numbers is all you need. Generally, icons + damage numbers + hover explanation + wiki".) So no sentence stands beside a sign, and no thing has two of them.
// What a turn takes, the red −N and the cross, is drawn on the board by signs.js. The drawings are in drawn.js.
import { DRAWN } from './drawn.js'
import CSS from './icons.css?inline'

/** name: what it is called. says: what it means, in one or two sentences; every word in it that has a `word` here is explained under it. Some have no drawing: they are told of an element that is there already. */
export const ICONS = {
  // her, and what she has
  hull: { name: 'Hull', word: /\bhull\b/i, says: 'What she can lose, and a captain too. At 0 the ship breaks up.' },
  steel: { name: 'Steel', word: /\bsteel\b/i, says: 'What she pays with. It is cut out of wrecks.' },
  hour: { name: 'Hours', word: /\bhours?\b/i, says: 'Each thing that is done at Cover takes one.' },
  turn: { name: 'Turn', says: 'This turn, and the last one. Each notch is one.' },
  order: { name: 'Orders', word: /\border(s|ed)?\b/i, says: 'What she can still do this turn. A card costs the dots that stand on it. A swing costs one, and so does Fire.' },
  out: { name: 'Ships out', says: 'So many of her small ships are out, and so many can be.' },
  draw: { name: 'To draw', says: 'Cards that are still to come. When none is left, the used ones are mixed in again.' },
  used: { name: 'Used', says: 'Cards that were played, or not kept at End turn. They come back when none is left to draw.' },
  card: { name: 'Cards', says: 'How many cards are in her deck.' },
  three: { name: 'One card of three', says: 'Three cards are shown. She takes one, or none.' },
  part: { name: 'A part', word: /\bparts?\b/i, says: 'It is bolted on at one of her six bays and works in every fight.' },
  fuel: { name: 'Fuel', word: /\bfuel(ed)?\b/i, says: 'Turns a flight can be out. Coming aboard fills it up.' },
  armor: { name: 'Armor', word: /\barmor\b/i, says: 'Taken off all that hits this side in one turn. The stern has none.' },
  // what a turn brings
  coming: { name: 'Already coming', says: 'What is on its way to her and strikes next turn, if nothing is done about it.' },
  breaks: { name: 'Breaks', says: 'As things stand, it is gone when this turn is over.' },
  sinkable: { name: 'Can be broken now', says: 'All that she has out, brought to one side of him, would break him this turn.' },
  held: { name: 'Held', says: 'She does not go and does not swing.' },
  ram: { name: 'Ram', word: /\bram(s|med|ming)?\b/i, says: 'A bow goes into the other great ship, past any armor. Whoever rams lies still for a turn.' },
  blocked: { name: 'Way blocked', says: 'Somebody lies right before this bay. What is in it stays there until the way is free.' },
  shut: { name: 'Held shut', says: 'A small ship of his lies at this bay. Nothing goes in and nothing comes out.' },
  waits: { name: 'Waits', says: 'As many small ships are out as can be. This one goes by itself when there is room.' },
  early: { name: 'Lost before it fires', says: 'This gun is hit before her guns fire, and is lost.' },
  stops: { name: 'Stopped', says: 'Something takes the blow, and what lies behind it loses nothing.' },
  leaves: { name: 'Breaks off', says: 'He gets away when these turns are over, and nobody has won.' },
  beaten: { name: 'Beaten', says: 'Half of his hull is gone, so she has won when he breaks off after these turns.' },
  comes: { name: 'Comes', says: 'It is there when these turns are over.' },
  rock: { name: 'Rubble', word: /\brubble\b/i, says: 'Blocks of rock. No shot and no torpedo goes through it.' },
  // between two fights
  captain: { name: 'Captain', word: /\bcaptain\b/i, says: 'A match against one ship as large as hers.' },
  mend: { name: 'Mends', says: 'Her hull gets so much back.' },
  refit: { name: 'Refit', word: /\brefit(s|ted)?\b/i, says: 'One card is made better, for the rest of the run.' },
  strike: { name: 'Strike off', says: 'One card goes out of her deck, for the rest of the run.' },
  build: { name: 'Build again', says: 'A ship that was lost for good is built again, and its card is back in her deck.' },
  jammed: { name: 'Jammed', word: /\bJammed\b/, says: 'A card that does nothing and lies in her hand. An hour at Cover clears it.' },
  tailed: { name: 'Followed', says: 'The next fight begins with one more of them, already behind her.' },
  unseen: { name: 'Not seen yet', says: 'What it is one sees when one is there.' },
  nothing: { name: 'Nothing', says: 'Costs nothing and brings nothing.' },
  swap: { name: 'One comes off', says: 'All six bays are full: one part of hers comes off for it and stays behind.' },
  craft: { name: 'Small Craft', says: 'Flights: they go over everything and come home for fuel.' },
  escort: { name: 'Escorts', says: 'Small ships that go out and stay with her.' },
  ordnance: { name: 'Ordnance', says: 'Guns, torpedoes and mines.' },
  plain: { name: 'Plain', says: 'The most common cards.' },
  uncommon: { name: 'Uncommon', says: 'Rarer than a plain card.' },
  rare: { name: 'Rare', says: 'The rarest cards.' },
  stop: { name: 'Stops', says: 'This stop, and the last one before whoever holds the way out.' },
  pic: { name: '', says: '' }, // a card, a part or a small foe by its own picture: its name and its sentence come with it
  none: { name: 'Nobody in reach', says: 'No loaded gun of hers has anybody before it this turn.' },
}
/** Words that have no sign, and stand in what is said of one. */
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
/** A sign and its number, as html. n: the number, or what stands in its place. turns: in so many turns, 1 is this one: a slanted bar stands before that number, so that it is not read as a loss. his, harm: whose it is, and that it is her loss. pic: a small picture in the place of the drawing, as html (small, below). says: what is to be told here, instead of what the set says; more: a line after it. name: another name for it here. on: it is told in the box of the thing it stands on (table.js, about), and has none of its own. */
export function icon(id, n = null, { turns = null, his = false, harm = false, pic = '', on = false, cls = '', ...how } = {}) {
  const k = turns ?? n; return `<span class="ic${his ? ' his' : ''}${harm ? ' harm' : ''}${cls ? ` ${cls}` : ''}" ${on ? `data-on="${id}"` : told(id, { n, turns, ...how })}>${pic || drawn(id)}${turns === null ? '' : '<i class="in"></i>'}${k === null || k === '' ? '' : `<b>${esc(k)}</b>`}</span>`
}
/** A thing as one sees it from above, small: a small foe, a ship, a torpedo (table.js draws it; its rule fills --small), or the picture of a card or a part. */
export const small = (id, his = false) => `<i class="ic-small" data-small="${his ? 'his' : 'her'}:${esc(id)}"></i>`
/** What makes an element that is there already open the box of a sign. */
export const told = (id, { n = null, turns = null, says = '', more = '', name = '' } = {}) => [['icon', id], ['n', n], ['turns', turns], ['says', says], ['more', more], ['name', name]].filter(([, v]) => v !== null && v !== '').map(([k, v]) => `data-${k}="${esc(v)}"`).join(' ')

/** Every word of the set that stands in this text, and every one that stands in what is said of those, each once. but: whose own text it is. */
export function words(text, but = []) {
  const out = []; let left = [text]
  while (left.length) { const now = left.join(' '), found = Object.keys(ALL).filter((id) => ALL[id].word?.test(now) && !but.includes(id) && !out.includes(id)); out.push(...found); left = found.map((id) => ALL[id].says) }
  return out
}
const under = (ids) => ids.map((id) => `<p class="also"><b>${esc(ALL[id].name)}.</b> ${esc(ALL[id].says)}</p>`).join('')
/** What the box says of these signs: the first one whole, and with it whatever word it uses. */
export function box(all) {
  const texts = all.map(({ id, says, more, turns }) => [says || ALL[id]?.says || '', more, turns != null ? (turns > 1 ? `In ${turns} turns: this one is the first.` : 'At the end of this turn.') : ''].filter(Boolean)), own = all.map((q) => q.id)
  return all.map(({ id, n, name, his, harm, turns }, i) => `<h3 class="${his ? 'his' : ''}${harm ? ' harm' : ''}">${ICONS[id] ? drawn(id) : ''}${esc(name || ALL[id]?.name || '')}${n != null && n !== '' ? `<span>${turns != null ? '<i class="in"></i>' : ''}${esc(n)}</span>` : ''}</h3>${texts[i].map((l) => `<p>${esc(l)}</p>`).join('')}`).join('') + under(words(texts.flat().join(' '), own))
}
const read = (e) => { const { icon: id, n = null, says = '', more = '', name = '', turns = null } = e.dataset; return { id, n, says, more, name, turns: turns === null ? null : Number(turns), his: e.classList.contains('his'), harm: e.classList.contains('harm') } }

/** Opens the box of whatever sign the pointer is on, the keyboard has come to or a finger is held on, for everything that ever stands under `root`. A finger that was held presses nothing when it is let go, and the box stays until the next touch. */
const HOLD = 330 /* milliseconds a finger rests */, ROOM = 24 /* so near it has hit a sign */
export function explains(root) {
  const e = document.createElement('div'); e.className = 'ic-box'; e.hidden = true; root.append(e); document.head.append(Object.assign(document.createElement('style'), { textContent: CSS }))
  let at = null, finger = null, rests = 0, kept = false, last = null /* where the pointer is */
  const seen = (q) => q.isConnected && q.checkVisibility({ opacityProperty: true, visibilityProperty: true }), far = (q, x, y) => { const r = q.getBoundingClientRect(); return r.width ? Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom)) : 1e9 }
  /** The sign there. What stands on the board lets the pointer through, for a ship can lie under it: those are found by where they are. */
  const sign = (t, x, y, room = 0) => { const own = t?.closest?.('[data-icon]'); if (own && root.contains(own)) return own; const near = [...root.querySelectorAll(room ? '[data-icon]' : ':is(.tb-tags,.tb-lift) [data-icon]')].map((q) => [far(q, x, y), q]).filter(([d, q]) => d <= room && seen(q)).sort((a, b) => a[0] - b[0])[0]; return near?.[1] ?? null }
  function shuts() { if (!at) return; at = null; kept = false; e.hidden = true }
  function opens(q, all = [q], above = false) {
    if (q === at && !above) return; at = q; e.innerHTML = box(all.map(read)); e.hidden = false; const own = q.getBoundingClientRect(), whole = (q.closest('.tb-right, button') ?? q).getBoundingClientRect() /* what it stands on is not covered */, r = { left: own.left, right: own.right, width: own.width, top: whole.top, bottom: whole.bottom }, w = e.offsetWidth, h = e.offsetHeight, gap = above ? 26 : 9, up = r.top - gap - h, down = r.bottom + gap, x = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2))
    const y = (above || r.top > innerHeight / 2) && up >= 6 ? up : down + h <= innerHeight - 6 ? down : up >= 6 ? up : Math.max(6, innerHeight - h - 6), beside = y < r.bottom && y + h > r.top; e.style.left = `${beside ? (r.right + gap + w < innerWidth - 8 ? r.right + gap : Math.max(8, r.left - gap - w)) : x}px`; e.style.top = `${y}px`
  }
  root.addEventListener('pointermove', (v) => { if (v.pointerType === 'touch') { if (finger && Math.hypot(v.clientX - finger.x, v.clientY - finger.y) > 9) { clearTimeout(rests); finger = null } return } last = [v.clientX, v.clientY]; if (v.buttons) return shuts(); const q = sign(v.target, v.clientX, v.clientY); q ? opens(q) : shuts() })
  root.addEventListener('pointerleave', (v) => { if (v.pointerType !== 'touch') { last = null; shuts() } })
  root.addEventListener('pointerdown', (v) => { clearTimeout(rests); shuts(); finger = null; if (v.pointerType !== 'touch') return; const q = sign(v.target, v.clientX, v.clientY, ROOM); if (!q) return; finger = { x: v.clientX, y: v.clientY }; rests = setTimeout(() => { const now = q.isConnected ? q : sign(document.elementFromPoint(v.clientX, v.clientY), v.clientX, v.clientY, ROOM) /* written anew meanwhile */; if (!finger || !now) return; opens(now, [now], true); kept = true }, HOLD) }, true)
  for (const what of ['pointerup', 'pointercancel']) root.addEventListener(what, () => { clearTimeout(rests); finger = null }, true)
  root.addEventListener('click', (v) => { if (!kept) return; v.stopImmediatePropagation(); v.preventDefault() }, true)
  root.addEventListener('focusin', (v) => { if (!v.target.matches(':focus-visible')) return; const all = v.target.matches('[data-icon]') ? [v.target] : [...v.target.querySelectorAll('[data-icon]')].filter(seen); all.length ? opens(v.target, all) : shuts() }); root.addEventListener('focusout', shuts)
  new MutationObserver(() => { if (!at || at.isConnected || kept) return; const q = last && sign(document.elementFromPoint(...last), ...last); q ? opens(q) : shuts() }).observe(root, { childList: true, subtree: true }) // written anew under the pointer
  return { shuts, opens }
}
