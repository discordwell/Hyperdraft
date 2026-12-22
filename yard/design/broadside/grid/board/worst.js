// Why she stopped, in one line: the shot that took most of her lights, who fired it, at which side and when.

/** What one END took from her. before: the bodies as they stood when it was pressed. */
export function taken(events, before, turn) {
  const kind = new Map(before.map((b) => [b.id, b.kind])), by = new Map()
  for (const e of events) {
    if (e.t === 'new' && e.piece) kind.set(e.piece.id, e.piece.kind)
    if (e.t !== 'hit' || e.to !== 'me' || !(e.dmg > 0)) continue
    const k = `${e.by} ${e.side ?? ''}`, was = by.get(k) ?? { turn, kind: e.who ?? kind.get(e.by), side: e.side, over: !!e.who && e.who !== 'torpedo', dmg: 0 }; was.dmg += e.dmg; by.set(k, was)
  }
  return [...by.values()]
}
/** all: what every END took. The later one of two that took the same, since it is the one that is remembered. */
export function worst(all, kinds, lights) {
  const w = all.reduce((a, b) => (a && a.dmg > b.dmg ? a : b), null); if (!w) return ''
  const name = kinds[w.kind]?.name, a = name ? `${/^[AEIOU]/i.test(name) ? 'an' : 'a'} ${name}` : 'a shot'
  return `The worst was in turn ${w.turn}: ${w.over ? `she ran over ${a}` : `${a} hit her${w.side ? ` ${w.side}` : ''}`}, and it cost ${lights(w.dmg)}.`
}
