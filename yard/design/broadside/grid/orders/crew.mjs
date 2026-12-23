// Who answers, and with which words. No page, no sound and no clock in here: the time comes in, a line comes out.
//
// An order is answered at once by the bell. A voice may answer too, one at a time: a line that matters more takes the
// place of one that matters less, an equal one waits until the first could be read, and what has waited too long is not
// said at all. No line is said twice in a fight, and a run uses all of them before it says one again.

const WEIGHT = { given: 1, begun: 2, done: 3, quiet: 0, lit: 2, bump: 2, aboard: 3, knocked: 3, dark: 4, last: 8, stopped: 9, lamp: 9 }
const STAND = 700        // how long any line stays, so that it can be read at a glance
const PATIENCE = { given: 1500, begun: 2600, done: 2600, report: 2600 }

const cap = (s) => s[0].toUpperCase() + s.slice(1)
const opposite = { port: 'starboard', starboard: 'port' }
/** Reading time. Whoever shows the line may push its `until` back while the voice is still talking. */
export const reading = (says) => 900 + says.length * 42

export function fill(text, e) {
  return text.replace(/\{(\w+)\}/g, (all, k) => (k === 'Side' ? e.side && cap(e.side) : k === 'n' || k === 'total' ? e[k]?.toLocaleString('en-US') : e[k]) ?? all)
}
const complete = (text, e) => [...text.matchAll(/\{(\w+)\}/g)].every(([, k]) => e[k === 'Side' ? 'side' : k] !== undefined)

export const freshMemory = () => ({ run: 1, opened: false, fight: [], said: {}, ever: {}, letters: 0, out: 0, last: {}, full: {} })

export function makeCrew({ words, book = { pages: [] }, memory = freshMemory() }) {
  let m = { ...freshMemory(), ...memory }
  const pages = Object.fromEntries(book.pages.map((p) => [p.id, { ...p, who: p.to }]))
  const under = new Map()            // orders given and not yet done, for `other` and for the lights
  let now = null, waiting = null     // the line on show, and one event that would like to be next
  let quiet = 0                      // until then nobody speaks: the guns do

  const orderOf = (id) => words.orders[id] ?? pages[id]
  const linesOf = (e) => {
    if (e.e === 'report') return (words.reports[e.id]?.says ?? []).map((l, i) => ({ l, key: `${e.id}.${i}` }))
    const o = orderOf(e.id); if (!o) return []
    const own = (o[e.e] ?? []).map((l, i) => ({ l, key: `${e.id}.${e.e}.${i}` }))
    if (e.e === 'done' && o.first && !m.ever[`${e.id}.first`]) return [{ l: { ...o.first, if: { first: true } }, key: `${e.id}.first` }]
    return own
  }

  /** What was true when it happened, which may be a moment before it is said. */
  function note(e) {
    const was = { ...e, out: m.out > 0 }
    if (e.e === 'given') {
      was.again = m.last.id === e.id && m.last.side === e.side
      was.other = [...under.values()].some((u) => u.id === e.id && u.side === opposite[e.side]) || (e.id === 'load' && !!m.full[opposite[e.side]])
      m.last = { id: e.id, side: e.side }
    }
    if (e.e === 'done') {
      if (e.id === 'send') m.out++
      if (e.id === 'back') m.out = Math.max(0, m.out - 1)
      if (e.id === 'load') m.full[e.side] = true
      if (e.id === 'fire') m.full[e.side] = false
    }
    const key = e.key ?? `${e.id}.${e.side ?? ''}`
    if (e.e === 'given') under.set(key, { ...e, phase: 'given' })
    if (e.e === 'begun') under.set(key, { ...(under.get(key) ?? e), ...e, phase: 'begun' })
    if (e.e === 'goes on' && under.has(key)) under.set(key, { ...under.get(key), left: e.left })
    if (e.e === 'done') under.delete(key)
    return was
  }

  const fits = (cond, e, key) => Object.entries(cond ?? {}).every(([k, v]) => (k === 'first' ? !m.ever[key] : k === 'side' ? e.side === v : !!e[k] === v))

  /** The words for an event, now. Null when there are none left to say in this fight. */
  function choose(e) {
    if (e.e === 'given' && !m.opened) return { who: 'hale', text: words.opening[(m.run - 1) % words.opening.length], key: 'opening', plus: 4 }
    if (e.e === 'begun' && e.id === 'send' && m.ever['send.begun.0'] && !m.fight.includes('letter') && m.letters < words.orders.send.series.length)
      return { who: 'kit', text: words.orders.send.series[m.letters], key: 'letter', plus: 1 }
    const who = e.e === 'report' ? words.reports[e.id]?.who : orderOf(e.id)?.who
    const all = linesOf(e).map(({ l, key }) => (typeof l === 'string' ? { who, text: l, key } : { who: l.who ?? who, text: l.says, if: l.if, key }))
      .filter((l) => !m.fight.includes(l.key) && complete(l.text, e) && fits(l.if, e, l.key))
    if (!all.length) return null
    const least = Math.min(...all.map((l) => m.said[l.key] ?? 0)), fresh = all.filter((l) => (m.said[l.key] ?? 0) === least)
    const special = fresh.find((l) => l.if && !l.if.out)
    // Another run begins at another line, so that two runs do not open with the same conversation.
    const plain = fresh[(m.run - 1) % fresh.length]
    return special ? { ...special, plus: special.if.first ? 2 : 1 } : { ...plain, plus: 0 }
  }
  const weigh = (e, line) => (WEIGHT[e.e === 'report' ? e.id : e.e] ?? 1) + (orderOf(e.id)?.big && e.e !== 'given' ? 4 : 0) + (line?.plus ?? 0)

  function say(e, line, at) {
    m.fight.push(line.key); m.said[line.key] = (m.said[line.key] ?? 0) + 1
    if (line.if?.first) m.ever[line.key] = 1
    if (line.key === 'opening') m.opened = true
    if (line.key === 'letter') m.letters++
    const says = fill(line.text, e), person = words.people[line.who]
    const name = complete(person.name, e) ? fill(person.name, e) : person.name.replace('{side} ', '')
    const at0 = e.e === 'report' ? words.reports[e.id].at : orderOf(e.id).at
    now = { who: line.who, name, says, side: e.side, place: e.place, at: at0, from: person.where, weight: weigh(e, line), since: at, until: at + reading(says) }
    return now
  }

  return {
    /** Things that happened while nobody was to speak. */
    note: (events) => void events.forEach(note),
    /**
     * Everything that happened at one moment. Gives the bells to ring (one for each order given) and the line to show,
     * if there is a new one. `hush`: clear the line on show, for now nobody speaks.
     */
    hear(events, at) {
      if (now && at >= now.until) now = null
      const notes = events.map(note), bells = notes.filter((e) => e.e === 'given')
      const able = notes.filter((e) => e.e !== 'goes on').map((e) => ({ e, line: choose(e) })).filter((c) => c.line).map((c) => ({ ...c, w: weigh(c.e, c.line) })).sort((a, b) => b.w - a.w)
      const hush = Math.max(0, ...notes.filter((e) => e.e === 'begun').map((e) => orderOf(e.id)?.hush ?? 0))
      if (hush) { now = null; quiet = at + hush }
      let said = null
      for (const c of able) {
        const free = at < quiet ? false : !now || c.w > now.weight || (c.w === now.weight && at - now.since >= STAND)
        if (!said && free) { said = say(c.e, c.line, at); continue }
        const kind = c.e.e === 'report' ? 'report' : c.e.e
        if (!waiting || c.w >= waiting.w) waiting = { e: c.e, w: c.w, till: Math.max(at, quiet) + PATIENCE[kind] }
      }
      return { bells, line: said, hush: hush > 0 }
    },
    /** Call it now and then. A line to show, null to clear the one on show, undefined when nothing changes. */
    tick(at) {
      if (at < quiet) return undefined
      if (waiting && at > waiting.till) waiting = null
      if (waiting && (!now || at >= now.until || (waiting.w >= now.weight && at - now.since >= STAND))) {
        const { e } = waiting; waiting = null
        const line = choose(e); if (line) return say(e, line, at)
      }
      if (now && at >= now.until) { now = null; return null }
      return undefined
    },
    skip() { now = null; waiting = null; quiet = 0 },
    newFight() { now = null; waiting = null; quiet = 0; under.clear(); m.fight = []; m.last = {}; m.full = {}; m.out = 0 },
    /** Another captain. What was said for the first time stays said, and the name on her bow is read on from where it was. */
    newRun() { m = { ...freshMemory(), run: m.run + 1, ever: m.ever, letters: m.letters }; now = null; waiting = null; quiet = 0; under.clear() },
    under: () => [...under.values()],
    showing: () => now,
    busy: () => !!(now || waiting),
    memory: () => structuredClone(m),
  }
}
