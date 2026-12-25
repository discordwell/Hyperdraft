// haul.js: a Hauler in the hand. What it can take along has a ring; press that first, or let the Hauler go on it, and only the spaces are lit where that can be set down (table.js, spots, choose). Which things and which spaces: `see().ships[i].hauls`. How it takes hold and lets go: ../pieces/hauler.js.
import { bodies } from './future.js'

/** Where ship q can set down what it takes along: a place each, as table.js has them. of: which thing, from: where that lies now. at(c): the point of a space on the glass */
export const sets = (q, at) => (q.hauls ?? []).flatMap((t) => t.cells.map((c) => ({ key: `send:${q.id}:${t.id}:c${c[0]},${c[1]}`, of: t.id, from: t.cell, place: true, cells: [c], pts: [at(c)] })))
/** Of all these places those that count now. who: the thing that was chosen, or null: then each thing is a place itself. Where one was chosen its own space takes the Hauler, if that can lie there: into rubble, or over a mine. */
export function hauling(q, all, who, seen, at) {
  const own = q.hauls.find((t) => t.id === who); if (own) return all.filter((t) => (t.of ? t.of === who : t.place && String(t.cells[0]) === String(own.cell)))
  const list = bodies(seen); return [...q.hauls.filter((t) => t.cells.length).map((t) => ({ pick: t.id, who: list.find((b) => b.id === t.id) ?? { id: t.id, at: t.cell, cells: [t.cell], block: true }, cells: [t.cell], pts: [at(t.cell)] })), ...all.filter((t) => !t.of)]
}
/** The ring round a thing that can be taken along, open where the two arms come from. */
export function ring({ low, flat, S, unit }, c, color, on) {
  const [x, z] = flat(c), r = S * 0.6, arc = (a) => Array.from({ length: 13 }, (_, i) => { const t = a - 1.2 + i * 0.2; return [x + Math.cos(t) * r, z + Math.sin(t) * r] })
  for (const a of [0, Math.PI]) low.line(arc(a + Math.PI / 4), (on ? 6 : 4) * unit, color, 1, { y: 1.6 })
}
