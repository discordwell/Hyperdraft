// guns.js: how her guns stand, side by side and each side from her bow, read from what `see` says of her. It is what a ship is told with `arm`.
//   shut: nothing there      open: nothing there since it fired      loaded: a card lies there and may fire from next turn      ready
/** From me.guns, a list of places (Full Side), or me.sides, six of them with room for three (six.js counts the ones at her stern from her stern). Null when a toy says neither. */
export function guns(me) {
  const out = {}
  if (me.sides) for (const s of me.sides) { const l = s.cells.map((_, k) => (!s.on[k] ? 'shut' : s.on[k].fresh ? 'loaded' : 'ready')); out[s.side] = s.side.includes('stern') ? l.reverse() : l }
  else if (me.guns) for (const g of me.guns) (out[g.side] ??= []).push(g.id ? (g.laid ? 'loaded' : 'ready') : g.open ? 'open' : 'shut')
  else return null
  return out
}
