// card.js: the face of a card, one for the hand and for every page that shows a card: its picture, its name, the one sentence it carries, and behind that the whole rule, for whoever points at it or holds a finger on it.
const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
/** The one sentence a card carries where its words have one. `short` was the name a chip carries: a sentence in its place is a sentence. (The lead, 2026-12-23.) */
export const brief = (w) => w?.brief ?? (/[.]$/.test(w?.short ?? '') ? w.short : '')
/** w: its words. cls: what it is besides, with a space before it. attrs, foot: html. line: the sentence as html, where something in it is marked. why: a grey card's reason. */
export const cardFace = (id, w, { cls = '', attrs = '', line = esc(brief(w)), foot = esc(w.goes), why = '' } = {}) =>
  `<div class="card${cls}${!line && w.text.length > 66 ? ' long' : ''}"${attrs} data-pic="${esc(w.pic ?? id)}" style="--tone:${w.tone ?? '#7f8ea8'}"><header>${esc(w.name)}${w.cost != null ? `<b>${w.cost}</b>` : ''}</header>${line ? `<p class="brief">${line}</p><p class="all">${esc(w.text)}</p>` : `<p>${esc(w.text)}</p>`}${why ? `<strong>${esc(why)}</strong>` : ''}<footer>${foot}</footer></div>`
