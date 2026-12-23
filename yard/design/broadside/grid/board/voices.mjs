// Who has spoken, and what has been said. The crew answers in the fights (table.js) and people speak at the stops (road.js); a new road forgets both, and road.js keeps them with the road.
import { WHO } from '../../run/words.mjs'

export const met = new Map(), heard = new Map() // name: where first. Line: how often
/** Half a line on who that is, where she speaks for the first time; there it stays as often as the page is drawn. */
export function meets(name, at) { if (!WHO[name]) return ''; if (!met.has(name)) met.set(name, at); return met.get(name) === at ? WHO[name] : '' }
/** The next of these lines: one that has been heard waits until the others have been. `n`: where to begin. */
export function unheard(lines, n) {
  const says = (l) => l.says ?? l, times = (l) => heard.get(says(l)) ?? 0, line = lines.map((_, i) => lines[(n + i) % lines.length]).reduce((a, b) => (times(b) < times(a) ? b : a))
  heard.set(says(line), times(line) + 1); return line
}
