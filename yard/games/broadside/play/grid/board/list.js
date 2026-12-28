// list.js: every list of cards, wherever one is shown: what can be refitted, what is struck off or broken up, her deck, a captain's, the piles of a fight. On the left hang the cards, equal ones once with their number, and each can be read without pointing at it: its name, its cost, its sentence whole.
// On the right is a place that stays where it is, and what one points at stands there large, with its whole rule. At a refit two stand there side by side, today's and tomorrow's, and what goes and what comes is marked. A finger's first tap shows a card there, the second takes it.
// (The owner, 2026-12-23: "there are a few games where seeing the list of cards (e.g. when to upgrade) just doesn't work very well." The lead, the same day: the words whole, 16 px or more; the list may scroll, it may not shrink; what is shown large lies beside the list and never over the others.)
import { pairs } from '../../run/road.mjs'
import { brief } from './card.js'
import { dots } from './dots.js'
import { foot } from './foot.js'
import { named } from './named.js'
import { changes } from './weld.js'
import CSS from './list.css?inline'

export const LISTS = CSS
const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]), tone = (w) => `--tone:${w.tone ?? '#7f8ea8'}`, pic = (q, w) => `<i data-pic="${esc(w.pic ?? q.id)}"></i>`, says = (w) => brief(w) || w.text
const larges = new Map(), seen = new Map() // of each list by its name: what it shows large, and what was looked at last: a page that is drawn anew still shows it
const who = (q) => `${q.id}.${q.nth ?? 0}`

/** One plate, as it hangs in every list: a name, its cost, a hole with the thing in it, a sentence; tag: what is said of it then. key: what a press does, may: false where it does nothing now. cost, count, line, tag are html. */
export const tile = ({ key = null, may = true, cls = '', more = '', tone, name, cost = '', count = '', pic = null, line, tag = '' }) => { const is = key ? 'button' : 'div'; return `<${is} class="one${cls && ` ${cls}`}"${key ? ` data-road="${esc(key)}"${may ? '' : ' disabled'}` : ''}${more} style="--tone:${tone ?? '#7f8ea8'}"><header><span>${named(name)}</span>${cost}${count}</header>${pic ? `<i data-pic="${esc(pic)}"></i>` : ''}<p>${line}</p>${tag ? `<strong>${tag}</strong>` : ''}</${is}>` }
/** One card of the list. What it would be after a refit stands in it already, with the new words on a plate. */
function one(q, i, on) {
  const { w, was } = q, new_ = was && !q.on ? changes(was, w) : null, cls = [on && 'seen', q.on && 'on', q.gone && 'gone', w.was && !new_ && 'welded'].filter(Boolean).join(' ')
  return tile({ key: q.key, may: q.may !== false, cls, more: ` data-n="${i}"`, tone: w.tone, name: new_ ? w.plain ?? w.name : w.name /* she has it as it was, until it is done */, cost: new_ ? new_.cost : dots(w.cost), count: q.n > 1 ? `<em>\u00d7${q.n}</em>` : '', pic: w.pic ?? q.id, line: new_ ? new_.line.replace(/<s>.*?<\/s>/, '') : esc(says(w)), tag: q.tag })
}
/** One card large. title: what it is of two. line, all: its sentence and its whole rule, as html. */
const plate = (q, w, { title = '', cost = dots(w.cost), line = esc(brief(w)), all = esc(w.text), cls = '' } = {}) => `<div class="big${cls}" style="${tone(w)}">${title ? `<small>${title}</small>` : ''}<header><span>${named(w.name)}</span>${cost}</header>${pic(q, w)}${line ? `<p class="brief">${line}</p>` : ''}${all && (!line || w.text !== brief(w)) ? `<p class="${line ? 'rule' : 'brief'}">${all}</p>` : ''}<footer>${foot(w, { kind: q.kind })}</footer></div>`
/** Today and tomorrow, side by side: on the one the words that go are struck out, on the other those that come stand on a plate. now: it is being done, and the torch goes round (weld.js). */
function pair(q) {
  const { w, was, now } = q, at = (side) => (a, b) => pairs(a, b).map(([x, y]) => (y === undefined ? esc(x) : side ? y && `<ins>${esc(y)}</ins>` : x && `<s>${esc(x)}</s>`)).join(' '), old = at(0), new_ = at(1), same = was.cost === w.cost, all = (f) => (brief(was) && brief(w) ? { line: f(brief(was), brief(w)), all: f(was.text, w.text) } : { line: f(says(was), says(w)), all: '' }), weld = now && changes(was, w, true)
  return plate(q, was, { title: 'Today', ...all(old), cls: q.on ? ' past' : '' }) + plate(q, w, { title: 'Refitted', ...all(new_), ...(!same && !weld && { cost: `<ins>${dots(w.cost)}</ins>` }), ...(weld && { line: weld.line, cost: weld.cost }), cls: `${q.on ? ' welded' : ''}${now ? ' now' : ''}` })
}
/** name: of the list: what it showed last it shows again. lots: [{ title, note, all: [{ id, w: its words, n: how many of it, was: its words today where a refit is offered, key: what a press on it does, may, on: it is done, tag: what is said of it then, now, gone, kind: of which kind it is, as html, nth: which of two alike }] }]. takes(q): what a press does, for a finger; null: nothing. */
export function cards(name, lots, { takes = null, cls = '' } = {}) {
  const all = lots.flatMap((l) => l.all), now = all.findIndex((q) => q.now), at = now >= 0 ? now : Math.max(0, all.findIndex((q) => who(q) === seen.get(name))); let i = 0
  larges.set(name, all.map((q) => ({ is: who(q), html: (q.was ? pair(q) : plate(q, q.w, q.tag ? { cls: ' past' } : {})) + (takes && q.key ? `<button class="take" data-road="${esc(q.key)}"${q.may === false ? ' disabled' : ''}>${takes(q)}</button>` : '') }))); if (all[at]) seen.set(name, who(all[at]))
  return `<div class="cards ${cls}" data-list="${name}"><div class="all has">${lots.map((l) => `${l.title ? `<h3>${l.title}${l.note ? ` <small>${l.note}</small>` : ''}</h3>` : ''}<div class="rows">${l.all.map((q) => one(q, i, i++ === at)).join('')}</div>`).join('')}</div><div class="large${all[at]?.was ? ' two' : ''}">${larges.get(name)[at]?.html ?? ''}</div></div>`
}
/** A page that is a list: its title, the way back, and the cards. back: the attributes of the button. */
export const page = (title, back, name, lots, more = '') => `<header><h2>${title}</h2><button ${back} class="go">Back</button></header>${more}${cards(name, lots)}`
/** What is shown large ends over Go: where its rule is long its picture is lower. (A refitted Torpedo lay under Go with its last line: a player by hand, 28 December 2026.) */
export function trims(at) { const all = [...at?.querySelectorAll('.big>i') ?? []]; for (const i of all) i.style.height = ''; const over = at ? at.scrollHeight - at.clientHeight : 0; if (over > 0) for (const i of all) i.style.height = `${Math.max(56, i.offsetHeight - over)}px` }
/** This one is shown large. False where it was already. */
function looks(e) {
  const all = e.closest('.cards'), name = all.dataset.list, q = larges.get(name)?.[+e.dataset.n]; if (!q || e.matches('.seen')) return false
  for (const o of all.querySelectorAll('.seen')) o.classList.remove('seen'); e.classList.add('seen'); seen.set(name, q.is); const at = all.querySelector('.large'); at.innerHTML = q.html; at.classList.toggle('two', at.querySelectorAll('.big').length > 1); if (!all.closest('.phone')) trims(at); return true
}
/** For the whole table, once: the pointer, the keyboard, or a finger's first tap, which takes nothing (`looked`). */
export function listens(root) {
  root.addEventListener('pointerover', (e) => { const q = e.pointerType !== 'touch' && e.target.closest?.('.cards .one'); if (q) looks(q) })
  root.addEventListener('focusin', (e) => { if (e.target.matches('.cards .one:focus-visible') && !root.matches('.phone')) looks(e.target) })
  root.addEventListener('click', (e) => { const q = e.target.closest('.cards .one'); if (q && looks(q) && (e.pointerType === 'touch' || root.matches('.phone'))) e.looked = true })
}
