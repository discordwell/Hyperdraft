// Why she stopped, in one line: the shot that took most of her lights, who fired it, at which side and when.

/** What one END took from her. before: the bodies as they stood when it was pressed. No shot takes more than she had left: the page said 4 when she had 3 (a fresh player, 2026-12-22). */
export function taken(events, before, turn) {
  const kind = new Map(before.map((b) => [b.id, b.kind])), by = new Map(); let left = before.find((b) => b.id === 'me')?.hull ?? Infinity
  for (const e of events) {
    if (e.t === 'new' && e.piece) kind.set(e.piece.id, e.piece.kind)
    if (e.t !== 'hit' || e.to !== 'me' || !(e.dmg > 0)) continue
    const k = `${e.by} ${e.side ?? ''}`, was = by.get(k) ?? { turn, kind: e.who ?? kind.get(e.by), side: e.side, over: !!e.who && e.who !== 'torpedo', dmg: 0 }; const n = Math.min(e.dmg, left); left -= n; was.dmg += n; if (n) by.set(k, was)
  }
  return [...by.values()]
}
/** Who gets away when the time is up, and how near it was: [{ kind, size, got }], got: what the last END brought to it. (A player who missed the last Freighter by one read only "The watch is over", 2026-12-22.) */
export const escaped = (foes, events) => foes.map((b) => ({ kind: b.kind, size: b.hull, got: Math.max(0, ...events.filter((e) => e.t === 'hit' && e.to === b.id && e.of && !e.gate).map((e) => e.stopped)) })).sort((a, b) => b.size - a.size)
/** all: what every END took. The later one of two that took the same, since it is the one that is remembered. */
export function worst(all, kinds, lights) {
  const w = all.reduce((a, b) => (a && a.dmg > b.dmg ? a : b), null); if (!w) return ''
  const name = kinds[w.kind]?.name, a = name ? `${/^[AEIOU]/i.test(name) ? 'an' : 'a'} ${name}` : 'a shot'
  return `The worst was in turn ${w.turn}: ${w.over ? `she ran over ${a}` : `${a} hit her${w.side ? ` ${w.side}` : ''}`}, and it cost ${lights(w.dmg)}.`
}
