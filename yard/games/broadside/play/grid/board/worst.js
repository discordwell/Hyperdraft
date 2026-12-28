// Why she stopped, in one line: the shot that took most from her, who fired it, at which side and when.

/** What one END took from her. before: the bodies as they stood when it was pressed. dmg: how hard it hit, as the board had said it (a fresh player, 2026-12-22: the board said 6 and the last page 3). had: what she had left when it came, if that was less (another one: the page said 4 when she had 3). */
export function taken(events, before, turn) {
  const kind = new Map(before.map((b) => [b.id, b.kind])), by = new Map(); let left = before.find((b) => b.id === 'me')?.hull ?? Infinity
  for (const e of events) {
    if (e.t === 'new' && e.piece) kind.set(e.piece.id, e.piece.kind)
    if (e.t !== 'hit' || e.to !== 'me' || !(e.dmg > 0)) continue
    const k = `${e.by} ${e.side ?? ''}`, was = by.get(k) ?? { turn, kind: e.who ?? kind.get(e.by), side: e.side, over: !!e.who && e.who !== 'torpedo', dmg: 0 }; if (left <= 0) break; was.dmg += e.dmg; if (e.dmg > left) was.had = left + (was.dmg - e.dmg); left -= e.dmg; by.set(k, was)
  }
  return [...by.values()]
}
/** Who gets away when the time is up, and how near it was: [{ kind, size, got }], got: what the last END brought to it. (A player who missed the last Freighter by one read only "The watch is over", 2026-12-22.) */
export const escaped = (foes, events) => foes.map((b) => ({ kind: b.kind, size: b.hull, got: Math.max(0, ...events.filter((e) => e.t === 'hit' && e.to === b.id && e.of && !e.gate).map((e) => e.stopped)) })).sort((a, b) => b.size - a.size)
/** all: what every END took. The later one of two that took the same, since it is the one that is remembered. */
export function worst(all, kinds, lights) {
  const w = all.reduce((a, b) => (a && a.dmg > b.dmg ? a : b), null); if (!w) return ''
  const a = named(kinds[w.kind]?.name)
  return `The worst was in turn ${w.turn}: ${w.over ? `she ran over ${a}` : `${a} hit her${w.side ? ` ${w.side}` : ''}`}${w.over ? ',' : ''} for ${w.dmg}${w.had ? `, and she had ${lights(w.had)} left` : ''}.`
}
const named = (name) => (/[^s]s$/.test(name ?? '') ? name /* Fighters hit her */ : name ? `${/^[AEIOU]/i.test(name) ? 'an' : 'a'} ${name}` : 'a shot')
/** The sides that were enough to end her, the hardest first: the line of the last page and the wound that burns there (road.js) both go by these. (A stranger, 27 December 2026: the line named a Frigate, and the largest word beside her a Torpedo.) */
export function fatal(sides, had) { const told = []; let n = 0; for (const s of sides.filter((q) => q.n).sort((a, b) => b.n - a.n)) { if (n >= had) break; n += s.n; told.push(s) } return told }
/** What killed her, in one line for the last page, from the END that did it: who, at which side, and how much of what she had left. sides: as rules.losses has them. whose: the captain's name, or null in a fight without one. */
export function felled(sides, had, kinds, whose = null) {
  const told = fatal(sides, had), n = told.reduce((a, q) => a + q.n, 0)
  const whole = { gun: 'guns', ram: 'ram', rubble: 'rubble' }, name = (k) => kinds[k]?.name ?? k, and = (l) => [l.slice(0, -1).join(', '), l.at(-1)].filter(Boolean).join(' and ')
  const some = (k, many) => whole[k] ?? (many > 1 ? `${MANY[many] ?? many} ${/s$/.test(name(k)) ? name(k) : `${name(k)}${/o$/.test(name(k)) ? 'es' : 's'}`}` : whose || /(s|Flight)$/.test(name(k)) ? name(k) : named(name(k)))
  const line = told.map(({ side, by }) => (side.startsWith('falls') ? kinds[side.slice(6)]?.falls ?? name(side.slice(6)) : `${and([...new Set(by)].map((k) => some(k, by.filter((b) => b === k).length)))} ${/^(port|star)/.test(side) ? `to ${side}` : `at her ${side}`}`)).join(', '); if (!line) return ''
  const said = whose && told[0].by.some((k) => k !== 'rubble') && !told[0].side.startsWith('falls') ? `${owns(whose)} ${line}` : `${line[0].toUpperCase()}${line.slice(1)}`
  return `${said}: ${n} hull, ${n > had ? `and she had ${had} left` : 'all she had left'}.`
}
/** Whose it is: "Headlong's", "The Halves'". */
export const owns = (name) => `${name}${/s$/.test(name) ? '’' : '’s'}`
const MANY = ['', '', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight']
/** Half a line: what ends the fight in that END. (A fresh player, 2026-12-22: "She is lost by then" gave no reason.) */
export function ending(events, before, won, kinds) {
  if (!won) { const w = taken(events, before, 0).reduce((a, b) => (a && a.dmg > b.dmg ? a : b), null); return w ? `${w.over ? 'she runs over ' : ''}${named(kinds[w.kind]?.name)}, −${w.dmg}` : '' }
  const e = events.findLast((q) => q.t === 'gone' && before.some((b) => b.id === q.id && b.id !== 'me' && !b.mine)), who = e && kinds[before.find((b) => b.id === e.id).kind]?.name
  return who ? `the last, ${named(who)}, ${e.why === 'crushed' ? 'is crushed' : e.why === 'left' ? 'leaves' : 'is wrecked'}` : ''
}
