// hangs.js: where on the page hangs what can be had of a wreck (alongside.js), and what is said of it: for each one plate that hangs in the claw, its name and cost, the thing itself seen through the middle, its sentence.
// "One order for each: name and cost, the thing, the sentence, on one plate of one height for the whole row. No words straight on steel." (The lead, 2026-12-23.)
import { brief } from './card.js'
import { dots } from './dots.js'
import { foot as footOf } from './foot.js'
import { larger } from './letters.js'
import { named } from './named.js'

const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
/** In pixels of a page that was made for: the line under the strip, the beam, where the plates begin, how high the name and the thing stand on them; how wide a plate is at most, and one that takes nothing; between two, between two lots, at the edge of the page; how many pixels one of the board is. */
const DESK = { how: 69, beam: 152, top: 176, head: 40, thing: 168, wide: 300, slim: 150, gap: 16, apart: 52, edge: 40, u: 4.1, foot: 34, won: 126, side: 18, aft: { x: 58, y: 540, w: 96, step: 74 } }, PHONE = { how: 39, beam: 82, top: 96, low: 60, head: 29, thing: 82, wide: 214, slim: 118, gap: 8, apart: 8, edge: 12, u: 1.8, foot: 14, aft: { x: 36, y: 302, w: 56, step: 34 } }

/** lots: [[slim or not, ...], ...]. k: how much smaller the page is than it was made for. at: the only lot that is on the page, on a phone; the others hang beside it, further along the beam. low: the eye has gone down to her, and all that hangs is higher on the page. less: so much of the thing gives way to the words. prizes: how many ships were taken: as many claws at the left end of the beam as have room there beside all else, or one for all of them, or none; the others lie behind her (aft). */
export function hung(lots, { W, H, k, phone, at = null, low = false, less = 0, prizes = 0 }) {
  const m = Object.fromEntries(Object.entries(phone ? PHONE : DESK).map(([n, q]) => [n, n === 'aft' ? { x: q.x * k, y: q.y * k, w: q.w * k, step: q.step * k } : n === 'slim' ? q * k * (1 + larger()) : q * k])), cols = [], spans = [], size = 1 - less / m.thing; m.thing -= less; if (low) { m.beam -= m.low; m.top -= m.low }
  const row = (which) => {
    const all = which.flatMap((l) => lots[l]), thin = all.filter(Boolean).length, free = W - 2 * m.edge - (all.length - which.length) * m.gap - (which.length - 1) * m.apart, wide = Math.min(m.wide, (free - thin * m.slim) / Math.max(1, all.length - thin)), long = (all.length - thin) * wide + thin * m.slim + W - 2 * m.edge - free; let x = (W - long) / 2
    for (const l of which) { const from = x; cols[l] = lots[l].map((slim) => { const q = { x, w: slim ? m.slim : wide }; x += q.w + m.gap; return q }); spans[l] = lots[l].length ? [from, x - m.gap] : [3 * m.edge, W - 3 * m.edge] /* nothing hangs there now */; x += m.apart - m.gap }
  }
  if (at === null) row(lots.map((_, l) => l)); else for (const l of lots.keys()) { row([l]); for (const q of cols[l]) q.x += (l - at) * W; spans[l] = spans[l].map((x) => x + (l - at) * W) }
  const here = at === null ? spans : [spans[at]], long = (n) => n * m.won + (n - 1) * m.gap, claws = phone || !prizes ? 0 : [prizes, 1].find((n) => n && m.side + long(n) + 1.5 * m.gap <= here[0][0]) ?? 0, won = Array.from({ length: claws }, (_, i) => { const x = m.side + i * (m.won + m.gap); return { x, w: m.won, back: [x, m.top, m.won, m.head + m.thing] } }), ends = [(won[0]?.x ?? here[0][0]) - m.foot, here.at(-1)[1] + m.foot]
  return { ...m, W, H, size, won, mid: [W / 2, m.top + m.head + m.thing / 2], cols, spans, xs: cols.flat().map((q) => q.x + q.w / 2), feet: ends, backs: cols.flat().map((q) => [q.x, m.top, q.w, m.head + m.thing]) }
}

/** What stands on a card's plate: name, cost, its sentence, and its foot (foot.js). */
export const said = (w, more = '') => ({ name: w.name, cost: w.cost == null ? '' : dots(w.cost), tone: w.tone, weld: !!w.was, line: esc(brief(w) || w.text).replace(/ (\d+\.)$/, '\u00a0$1'), all: w.text, foot: footOf(w, { kind: more }) })
/** One plate, as `said` gives it. */
export const plate = ({ name, cost = '', tone, line, all = '', foot = '' }) => `<header><span>${named(name)}</span>${cost}</header><i></i><p${all ? ` class="line"` : ''}>${line}</p>${all ? `<p class="whole">${esc(all)}</p>` : ''}<footer>${foot}</footer>`
/** The whole row, as wide and as high as it is told; every plate is as high as the one that says most. what: [{ key, slim, on, may, tone, html, cls }] in the order of `cols`. */
export function plates(box, what, press) {
  const px = (q) => `${q.toFixed(1)}px`, show = box.cols.flat().map((q, i) => ({ ...q, ...what[i], i })).filter((q) => q.x > -1 && q.x < box.W); if (!show.length) return ''; const track = show.flatMap((q, i) => [...(i ? [px(q.x - show[i - 1].x - show[i - 1].w)] : []), px(q.w)]).join(' ')
  return `<div class="rack" style="left:${px(show[0].x)};top:${px(box.top)};grid-template-columns:${track};--head:${px(box.head)};--thing:${px(box.thing)}">${show.map((q, n) => press(q, `style="grid-column:${2 * n + 1};--i:${n};${q.tone ? `--tone:${q.tone}` : ''}" data-i="${q.i}"`)).join('')}</div>`
}

/** The same for a place she has come to (there.js): what one sees of it above, and under that the plates, one for each thing one can do there. wide: how wide a plate is at most; room: what of the page the place has; list: a choice wants a card of her deck named, so all of it goes up and her cards lie over her own deck; under: its plates fill the page from side to side, so on a phone what stands there gives way: it lies behind them, and what is taken from it comes out below. side: so much of the page at its right belongs to the card that is shown large (list.js). */
const STANDS = { desk: { how: 66, top: 482, wide: 356, slim: 220, gap: 18, u: 4.1, eye: 404, room: [0.12, 108, 0.88, 458], list: { top: 292, eye: 250, room: [0.2, 104, 0.8, 278] } }, phone: { how: 40, top: 200, wide: 268, slim: 170, gap: 8, u: 1.8, eye: 190, room: [0.04, 58, 0.96, 188], list: { top: 62, eye: 100, room: [0.1, 40, 0.9, 120] }, under: { room: [0.2, 72, 0.8, 142] } } }
/** all: [slim or not, or how wide at most, ...], from the left to the right. */
export function stand(all, { W: page, H, k, phone, list = false, under = false, side = 0 }) {
  const o = STANDS[phone ? 'phone' : 'desk'], m = { ...o, ...(list && { ...o.list, ...(under && o.under) }), ...(side && { gap: phone ? 6 : 12 }) }, W = page - side, free = W - 24 * k - (all.length - 1) * m.gap * k, big = k * (1 + larger()), thin = all.filter((q) => q === true).length, each = (free - thin * m.slim * big) / Math.max(1, all.length - thin), wide = all.map((q) => (q === true ? m.slim * big : Math.min((q || m.wide) * big, each))), long = wide.reduce((a, b) => a + b, (all.length - 1) * m.gap * k); let x = side ? (phone ? 12 : 33 * k) /* over the first of the cards */ : (W - long) / 2
  const cols = wide.map((w) => { const q = { x, w }; x += q.w + m.gap * k; return q }), [l, a, r, b] = m.room
  return { W: page, H, u: m.u * k, how: m.how * k, top: m.top * k, gap: m.gap * k, eye: phone && side ? 262 : m.eye * k, room: phone && side ? [W + 4, 250, page - 10, 334] /* a phone has room for it under the card that is shown large */ : [l * W, a * k, r * W, b * k], cols }
}
/** Which small ship hangs there for one that was taken: a kind of the foes, or the card of a captain's own ship, refitted or not. */
export const bodyOf = (id, words) => { const plain = id.replace(/2$/, ''); return words.cards?.[plain]?.piece ?? plain }
