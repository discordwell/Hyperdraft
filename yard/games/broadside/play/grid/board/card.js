// card.js: the face of a card, one for the hand and for every page that shows a card: its picture, its name, the one sentence it carries, and behind that the whole rule, for whoever points at it or holds a finger on it.
const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
/** The one sentence a card carries where its words have one. `short` was the name a chip carries: a sentence in its place is a sentence. (The lead, 2026-12-23.) */
export const brief = (w) => w?.brief ?? (/[.]$/.test(w?.short ?? '') ? w.short : '')
/** What a card costs, in what one pays with: the white dots of the orders, and an empty ring for nothing. (The lead, 2026-12-23: a stranger took the number behind the name for a count or a strength.) html may stand in its place. */
export const dots = (n) => (n == null ? '' : typeof n === 'string' ? n : `<b class="costs" title="${n ? `Costs ${n} ${n === 1 ? 'order' : 'orders'}` : 'Costs no order'}">${n ? '<i></i>'.repeat(n) : '<i class="no"></i>'}</b>`)
/** w: its words. cls: what it is besides, with a space before it. attrs, foot: html. line: the sentence as html, where something in it is marked. why: a grey card's reason. */
export const cardFace = (id, w, { cls = '', attrs = '', line = esc(brief(w)), foot = esc(w.goes), why = '' } = {}) =>
  `<div class="card${cls}${!line && w.text.length > 66 ? ' long' : ''}"${attrs} data-pic="${esc(w.pic ?? id)}" style="--tone:${w.tone ?? '#7f8ea8'}"><header>${esc(w.name)}${dots(w.cost)}</header>${line ? `<p class="brief">${line}</p><p class="all">${esc(w.text)}</p>` : `<p>${esc(w.text)}</p>`}${why ? `<strong>${esc(why)}</strong>` : ''}<footer>${foot}</footer></div>`
/** Each once, in the order they come, with how many of it there are: [[id, n]]. */
export const counted = (ids) => { const n = new Map(); for (const id of ids) n.set(id, (n.get(id) ?? 0) + 1); return [...n] }
/** Many cards on one page, as they lie in the hand and with the whole rule on each: [{ html: a face, n }]. For every page that shows a deck (table.css `.spreads`). back: the attributes of the button that leads back. */
export const spread = (title, back, of, more = '') => `<header><h2>${title}</h2><button ${back} class="go">Back</button></header>${more}<div class="spread">${of.map(({ html, n = 1 }) => `<div>${html}${n > 1 ? `<b class="times">\u00d7${n}</b>` : ''}</div>`).join('')}</div>`
