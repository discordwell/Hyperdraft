// corner.js: the corner at the top right of every page of a run: her deck with its number, the map, the wiki, the sound and the menu, always these five in this order and at this place, over a fight as on the pages of the map (table.js, dress; road.js, head).
// (The owner, 2026-12-24: "You should always have a map button that you can pull up because sometimes when you're taking a card, you have to decide on the map." The lead's letter 49: the same corner in every game of ours; signs and no words, each with its box, its name and its key.)
// The sound's came on 2026-12-27 (the owner: "if you're adding sound, it needs to have a mute button"). It has no key: every other game of ours has S for it, which is Slower here. Both its signs lie there, and the page's root says which is seen (table.js, says).
import { icon } from './icons.js'
import CSS from './corner.css?inline'

export const CORNER = CSS
/** What the loops call them in every game (../../../../../../loops/page-run.ts). */
const NAMES = { 'cn-deck': 'deck', 'cn-map': 'map', 'cn-wiki': 'rules', 'cn-sound': 'sound', 'cn-menu': 'settings' }
/** deck: { n: how many cards it has, then: and how many when she leaves this stop, jammed, does: what a press does, as attributes, key, on: its list lies there }. map: { does, on: the map lies there }, or null where there is no run: its place stays empty, and the others keep theirs. menu: its key; in a fight Escape puts down what is held and opens nothing. */
export const corner = ({ deck, map, menu = '' }) => {
  const one = (cls, does, on, html) => `<button class="${cls}${on ? ' on' : ''}" data-control="${NAMES[cls]}"${on ? ' aria-pressed="true"' : ''} ${does}><i class="hit"></i>${html}</button>`, { n, then = n, jammed = 0 } = deck
  return `<nav class="corner">${one('cn-deck', deck.does, deck.on, `${jammed ? icon('jammed', jammed, { harm: true }) : ''}${icon('card', n, { name: 'Deck', cap: deck.key })}${then === n ? '' : `<em class="${then > n ? 'up' : 'down'}">${then}</em>`}`)}${map ? one('cn-map', map.does, map.on, icon('map', null, { cap: 'M' })) : '<i class="cn-map"></i>'}${one('cn-wiki', 'data-do="wiki"', false, icon('wiki'))}${one('cn-sound', 'data-do="sound" aria-label="Sound"', false, icon('sound', null, { cls: 'is-on' }) + icon('mute', null, { cls: 'is-off' }))}${one('cn-menu', 'data-do="menu" aria-label="Menu"', false, icon('menu', null, { cap: menu }))}</nav>`
}
