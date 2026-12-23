// guns.js: how her guns stand, side by side and each side from her bow, read from what `see` says of her. It is what a ship is told with `arm`.
//   shut: nothing there      open: nothing there since it fired      loaded: a card lies there and may fire from next turn      ready      and each of them `iced`, 'ready iced': a Water Boat has shut it
/** me.guns, where a toy says it itself (Full Side), or read from me.sides, six of them with room for three (six.js counts the ones at her stern from her stern). Null when a toy says neither. */
export function guns(me) {
  const out = {}
  if (me.sides) for (const s of me.sides) { const l = s.cells.map((_, k) => (!s.on[k] ? 'shut' : s.on[k].fresh || s.on[k].mute ? 'loaded' : 'ready')); out[s.side] = s.side.includes('stern') ? l.reverse() : l }
  else if (!me.guns || !me.loads?.some((g) => g.ice)) return me.guns ?? null
  else for (const side in me.guns) out[side] = me.guns[side].map((w, i) => (me.loads.some((g) => g.side === side && g.gun === i + 1 && g.ice) ? `${w} iced` : w))
  return out
}
