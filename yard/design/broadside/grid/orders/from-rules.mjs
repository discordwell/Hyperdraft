// The events of ../rules, as the crew hears them:
//
//   const { state, events } = rules.step(...)
//   crew.take(fromRules(events, (o) => ({ id: 'wheel', side: o.by < 0 ? 'port' : 'starboard' })))
//
// `name(order)` says which order of orders.json or book.json it is, and for which side; nothing, and the crew says nothing.
// An order that comes due without having begun, and one that is over in a blow, begins and is done in the same turn: the
// guns first, and when they have rolled down her length, what they did.

const BLOW = new Set(['open', 'fire', 'send', 'back', 'hold', 'stand', 'letThemBy', 'castOff'])
export const SETTLE = { fire: 4600, load: 2600, open: 2000, send: 2600, back: 2000 }

export function fromRules(events, name = (o) => o) {
  const out = []
  for (const ev of events) {
    if (ev.t !== 'order') continue
    const told = name(ev); if (!told) continue
    const e = { ...told, left: ev.in, key: told.key ?? ev.key }, blow = BLOW.has(e.id)
    if (ev.is === 'given') out.push({ ...e, e: 'given' })
    else if (ev.is === 'begins') out.push({ ...e, e: blow ? 'goes on' : 'begun' })
    else if (ev.is === 'goes on') out.push({ ...e, e: 'goes on' })
    else if (ev.begun && !blow) out.push({ ...e, e: 'done' })
    else out.push({ ...e, e: 'begun' }, { ...e, e: 'done', after: SETTLE[e.id] ?? 2400 })
  }
  return out
}
