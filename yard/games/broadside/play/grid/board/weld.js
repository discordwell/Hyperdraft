// weld.js: a card that is refitted is a plate of hers. The old words are cut out along their edge, the piece falls away, the new plate is set into the gap and welded; the seam stays, so that one knows a refitted card by its weld, in the hand as well.
// (The lead, 2026-12-23: "A bettered card is cut and welded. The foundry gets a torch, not a hammer." Hot metal only: white, yellow, orange, steel. Under 700 ms in all, and a press ends it.) How it looks stands in table.css (the seam) and road.css (torch and arc).
import { pairs } from '../../run/road.mjs'
import { dots } from './dots.js'
const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]), says = (w) => w.brief || w.text
/** When what begins, in seconds: the torch bites, the piece falls, the arc is struck, the seam is steel. The voice gets them by these names. */
export const WELD = { cut: 0, falls: 0.25, arc: 0.43, done: 0.69 }
/** New words on a plate of their own; the stop behind them is none of it. */
const set = (t, more = '') => { const [, words, stop] = t.match(/^(.*?)([.,:;]*)$/); return `<ins>${esc(words.length < 9 ? words.replaceAll(' ', '\u00a0') : words) /* "Fuel 5" is one plate and not two */}${more}</ins>${stop}` }
/** The sentence of a refitted card, what is new in it on plates of their own. w.was: the words it had. */
export function welded(w) {
  const all = pairs(says(w.was), says(w)); if (!all.some((q) => q[1]) && w.was.cost === w.cost) return set(says(w))
  return all.map(([old, now]) => (now === undefined ? esc(old) : now ? set(now) : '')).filter(Boolean).join(' ')
}
/** What it costs, with a plate where that is new. */
export const price = (w) => (w.was && w.was.cost !== w.cost ? `<ins>${dots(w.cost)}</ins>` : dots(w.cost))

/** A line that runs once round what it lies in: a white tip, and behind it what cools. Sparks fall from where the tip is. at, takes: seconds. */
function runs(cls, at, takes, sparks) {
  const round = (q) => (q < 0.42 ? [q / 0.42, 0] : q < 0.5 ? [1, (q - 0.42) / 0.08] : q < 0.92 ? [1 - (q - 0.5) / 0.42, 1] : [0, 1 - (q - 0.92) / 0.08]) // from the left upper corner, clockwise, as the line goes
  const fall = Array.from({ length: sparks }, (_, i) => { const q = (i + 0.5) / sparks, [x, y] = round(q), far = ((i * 37) % 11) / 10; return `<i style="left:${(x * 100).toFixed(0)}%;top:${(y * 100).toFixed(0)}%;--x:${((far - 0.45) * 22).toFixed(0)}px;--y:${(10 + far * 13).toFixed(0)}px;animation-delay:${(at + q * takes).toFixed(3)}s"></i>` }).join('')
  return `<span class="${cls}" style="--at:${at}s;--takes:${takes}s"><svg aria-hidden="true">${['gap', 'red', 'gold', 'tip'].map((k) => `<rect class="${k}" pathLength="100"/>`).join('')}</svg>${fall}</span>`
}
/** A card as it is and as it would be: wherever its words change the old ones stand over the new. now: it is being done. */
export function changes(was, w, now = false) {
  const cut = now ? runs('torch', WELD.cut, 0.24, 9) : '', arc = now ? runs('arc', WELD.arc, 0.17, 7) : ''
  const old = (t) => `<s><b>${esc(t)}</b>${cut}</s>`
  return { line: pairs(says(was), says(w), true).map(([a, b]) => (b === undefined ? esc(a) : b ? `<span class="turns">${a ? old(a) : ''}${set(b, arc)}</span>` : old(a))).join(' '), cost: was.cost === w.cost ? dots(w.cost) : `<s>${dots(was.cost)}</s><u>\u2192</u><ins>${dots(w.cost)}${arc}</ins>` }
}
