// card.js: the face of a card, one for the hand and for every page that shows a card: its picture, its name, the one sentence it carries, and behind that the whole rule, for whoever points at it or holds a finger on it.
import { dots } from './dots.js'
import { foot as footOf } from './foot.js'
import { named } from './named.js'
const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
/** The one sentence a card carries where its words have one. `short` was the name a chip carries: a sentence in its place is a sentence. (The lead, 2026-12-23.) */
/** A part as it is told of him: on his page "Small foes beside her take 1 a turn" stood under "On his hull" (act 2 by hand, 2026-12-23). */
export const hisOwn = (w) => (w?.his ? { ...w, brief: w.his, text: w.his } : w)
export const brief = (w) => w?.brief ?? (/[.]$/.test(w?.short ?? '') ? w.short : '')
/** A bettered one has its weld round the card, as in the hand, and its words are plain: what is new in them is marked only where before and after stand side by side, at a refit (weld.js, changes). (The lead, 2026-12-23, after a stranger took the frames round words for something to tap.)
 *  w: its words. cls: what it is besides, with a space before it. attrs, foot: html. line: the sentence as html, where something in it is marked. why: a grey card's reason. */
export const cardFace = (id, w, { cls = '', attrs = '', line = esc(brief(w)), cost = dots(w.cost), foot = footOf(w), why = '' } = {}) =>
  `<div class="card${w.was ? ' refitted' : ''}${cls}${!line && w.text.length > 66 ? ' long' : ''}"${attrs} data-pic="${esc(w.pic ?? id)}" style="--tone:${w.tone ?? '#7f8ea8'}"><header><span>${named(w.name)}</span>${cost}</header>${line ? `<p class="brief">${line}</p><p class="all">${esc(w.text)}</p>` : `<p>${esc(w.text)}</p>`}${why ? `<strong>${esc(why)}</strong>` : ''}<footer>${foot}</footer></div>`
/** Each once, in the order they come, with how many of it there are: [[id, n]]. */
export const counted = (ids) => { const n = new Map(); for (const id of ids) n.set(id, (n.get(id) ?? 0) + 1); return [...n] }
