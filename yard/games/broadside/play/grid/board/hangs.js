// hangs.js: where on the page hangs what can be had of a wreck (alongside.js), and what is said of it: for each one plate that hangs in the claw, its name and cost, the thing itself seen through the middle, its sentence.
// "One order for each: name and cost, the thing, the sentence, on one plate of one height for the whole row. No words straight on steel." (The lead, 2026-12-23.)
import { brief } from './card.js'
import { dots } from './dots.js'
import { welded } from './weld.js'

const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
/** In pixels of a page that was made for: the line under the strip, the beam, where the plates begin, how high the name and the thing stand on them; how wide a plate is at most, and one that takes nothing; between two, between two lots, at the edge of the page; how many pixels one of the board is. */
const DESK = { how: 69, beam: 152, top: 176, head: 40, thing: 168, wide: 300, slim: 150, gap: 16, apart: 52, edge: 40, u: 4.1, foot: 34 }, PHONE = { how: 39, beam: 82, top: 96, low: 60, head: 25, thing: 86, wide: 214, slim: 118, gap: 8, apart: 8, edge: 12, u: 1.8, foot: 14 }

/** lots: [[slim or not, ...], ...]. k: how much smaller the page is than it was made for. at: the only lot that is on the page, on a phone; the others hang beside it, further along the beam. low: the eye has gone down to her, and all that hangs is higher on the page. */
export function hung(lots, { W, H, k, phone, at = null, low = false }) {
  const m = Object.fromEntries(Object.entries(phone ? PHONE : DESK).map(([n, q]) => [n, q * k])), cols = [], spans = []; if (low) { m.beam -= m.low; m.top -= m.low }
  const row = (which) => {
    const all = which.flatMap((l) => lots[l]), thin = all.filter(Boolean).length, free = W - 2 * m.edge - (all.length - which.length) * m.gap - (which.length - 1) * m.apart, wide = Math.min(m.wide, (free - thin * m.slim) / Math.max(1, all.length - thin)), long = (all.length - thin) * wide + thin * m.slim + W - 2 * m.edge - free; let x = (W - long) / 2
    for (const l of which) { const from = x; cols[l] = lots[l].map((slim) => { const q = { x, w: slim ? m.slim : wide }; x += q.w + m.gap; return q }); spans[l] = [from, x - m.gap]; x += m.apart - m.gap }
  }
  if (at === null) row(lots.map((_, l) => l)); else for (const l of lots.keys()) { row([l]); for (const q of cols[l]) q.x += (l - at) * W; spans[l] = spans[l].map((x) => x + (l - at) * W) }
  const here = at === null ? spans : [spans[at]], ends = [here[0][0] - m.foot, here.at(-1)[1] + m.foot]
  return { ...m, W, H, mid: [W / 2, m.top + m.head + m.thing / 2], cols, spans, xs: cols.flat().map((q) => q.x + q.w / 2), feet: ends, backs: cols.flat().map((q) => [q.x, m.top, q.w, m.head + m.thing]) }
}

/** What stands on a card's plate: name, cost, its sentence with what is welded, where it goes, and of what kind it is. */
export const said = (w, more = '') => ({ name: w.name, cost: w.cost == null ? '' : w.was && w.was.cost !== w.cost ? `<ins>${dots(w.cost)}</ins>` : dots(w.cost), tone: w.tone, line: w.was ? welded(w) : esc(brief(w) || w.text), all: w.text, foot: esc(w.goes ?? ''), more })
/** One plate, as `said` gives it. */
export const plate = ({ name, cost = '', tone, line, all = '', foot = '', more = '' }) => `<header><span>${esc(name)}</span>${cost}</header><i></i><p${all ? ` class="line"` : ''}>${line}</p>${all ? `<p class="whole">${esc(all)}</p>` : ''}${foot || more ? `<footer>${foot ? `<span>${foot}</span>` : ''}${more}</footer>` : '<footer></footer>'}`
/** The whole row, as wide and as high as it is told; every plate is as high as the one that says most. what: [{ key, slim, on, may, tone, html, cls }] in the order of `cols`. */
export function plates(box, what, press) {
  const px = (q) => `${q.toFixed(1)}px`, show = box.cols.flat().map((q, i) => ({ ...q, ...what[i], i })).filter((q) => q.x > -1 && q.x < box.W), track = show.flatMap((q, i) => [...(i ? [px(q.x - show[i - 1].x - show[i - 1].w)] : []), px(q.w)]).join(' ')
  return `<div class="rack" style="left:${px(show[0].x)};top:${px(box.top)};grid-template-columns:${track};--head:${px(box.head)};--thing:${px(box.thing)}">${show.map((q, n) => press(q, `style="grid-column:${2 * n + 1};${q.tone ? `--tone:${q.tone}` : ''}" data-i="${q.i}"`)).join('')}</div>`
}
