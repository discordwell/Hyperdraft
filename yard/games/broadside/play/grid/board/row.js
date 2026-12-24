// Where the cards of her hand lie. All are as wide as each other, and each has a PLACE: from the middle of the gap before it to the middle of the gap after it. The place answers the pointer and never moves; what is drawn there gives way to the one that is raised.
// (The lead, 2026-12-23, letter 43: "What answers is the card's PLACE in the row, not the raised card.")

/** n cards in a row `room` wide, none wider than `most`: { n, w, gap, x, room }, x: where the first begins. spare: so many more may come this turn: they have their places at the end already, as long as nobody is narrower than `least` for it, and then nobody moves when they come. */
export function rowOf(n, room, most, gap, spare = 0, least = 0) {
  const wide = (m) => Math.min(most, Math.floor((room - gap * (m - 1)) / m)); let m = n + spare; while (m > n && wide(m) < least) m--
  const w = wide(m), all = (k) => k * (w + gap) - gap; return { n, w, gap, room, x: Math.max(0, Math.min(Math.round((room - all(n)) / 2), room - all(m))) }
}
/** The same row with more cards in it. Nobody moves while there is room at its right end; else it is laid anew, and card i, which lies under the pointer, stays there as nearly as may be. */
export function longer(row, n, most, i = -1) {
  if (row.x + n * (row.w + row.gap) - row.gap <= row.room) return { ...row, n }
  const next = rowOf(n, row.room, most, row.gap), mid = row.x + i * (row.w + row.gap) + row.w / 2; return i < 0 ? next : { ...next, x: Math.round(Math.max(0, Math.min(next.room - n * (next.w + next.gap) + next.gap, mid - i * (next.w + next.gap) - next.w / 2))) }
}
const NEAR = 4 // so much stays between two that have moved together, while there is room
/** Card i is raised, `most` wide or as wide as there is room for: where it lies, by how much each of the others moves aside, and how wide it is, [x, [by, ...], wide]. They close up their gaps first; then each goes over the last `give` points of the one before it, where there is bare steel and neither name nor cost, and nobody loses more than that. */
export function raised({ n, w, gap, x: from, room }, i, most, give) {
  const at = (k) => from + k * (w + gap), left = i, right = n - 1 - i, end = Math.max(room, at(n - 1) + w), wide = Math.min(most, end - from - (n - 1) * (w - give) - (right && give)), lo = from + left * (w - give), hi = end - wide - (right && right * (w - give) + give)
  const x = Math.round(lo > hi ? (lo + hi) / 2 : Math.max(lo, Math.min(hi, at(i) + (w - wide) / 2))), before = left ? Math.min(w + NEAR, (x - from) / left) : 0, room2 = end - x - wide, after = right ? Math.min(w + NEAR, right > 1 ? (room2 - w) / (right - 1) : w + NEAR) : 0, first = right ? Math.min(NEAR, Math.max(0, room2 - w - (right - 1) * after)) : 0
  return [x, Array.from({ length: n }, (_, k) => (k < i ? Math.min(0, x - (i - k) * before - at(k)) : k > i ? Math.max(0, x + wide + first + (k - i - 1) * after - at(k)) : 0)), wide]
}
