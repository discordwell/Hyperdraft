// Who has spoken, and what has been said. The crew answers in the fights (table.js) and people speak at the stops (road.js); a new road forgets both, and road.js keeps them with the road.
import { ALONG, WHO } from '../../run/words.mjs'

export const met = new Map(), heard = new Map() // name: where first. Line: how often
/** Half a line on who that is, where she speaks for the first time; there it stays as often as the page is drawn. */
export function meets(name, at) { if (!WHO[name]) return ''; if (!met.has(name)) met.set(name, at); return met.get(name) === at ? WHO[name] : '' }
/** The next of these lines: one that has been heard waits until the others have been. `n`: where to begin. `once`: what is said the first time only, before any other. */
export function unheard(lines, n, once = []) {
  const first = once.find((l) => !heard.has(l.says)); if (first) { heard.set(first.says, 1); return first }
  const says = (l) => l.says ?? l, times = (l) => heard.get(says(l)) ?? 0, line = lines.map((_, i) => lines[(n + i) % lines.length]).reduce((a, b) => (times(b) < times(a) ? b : a))
  heard.set(says(line), times(line) + 1); return line
}
/** Which of the threads this road tells. */
export const thread = (told) => ALONG.threads[(told.road ?? 0) % ALONG.threads.length]
/** What is said while she sails on: [who, what]. `at`: the stop she leaves, and its `kind`, or null where nothing was done that somebody could speak of. `told`: how far each list has come, `road`, which of the threads this is, and `kinds`, those that have been spoken of on it; it is kept from road to road. */
export function along(at, kind, told) {
  const own = thread(told)[at], next = (name, list) => { const n = told[name] ?? 0; told[name] = n + 1; return list[n % list.length] }
  return own ?? (at === 0 ? next('quay', ALONG.quay) : ALONG.after[kind] && !(told.kinds ??= []).includes(kind) ? (told.kinds.push(kind), next(kind, ALONG.after[kind])) : next('rest', ALONG.rest))
}
/** What was said last, the newest first: { html, text, at: when }. The ? page says it again, and so does the road where a page has come up over a line. */
export const said = []
export function says(html, text) { said.unshift({ html, text, at: performance.now() }); said.length = Math.min(said.length, 6) }
/** Milliseconds in which a line can be read once. It stands until the next press or until it could be read twice, whichever is later. (A fresh player, 23 December: gone before I could read it.) */
export const reads = (text) => 700 + 45 * text.length
export const unread = () => (said[0] && performance.now() - said[0].at < 2 * reads(said[0].text) ? said[0] : null)
