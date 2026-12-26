// reach.js: where a hand goes next for an order, told to whoever plays this page from outside with a real mouse (../../../client/window.ts `handAt`; the shell calls it `HandHook`).
// It says places and gives no order, and it says them by the page's own word: a button where it can be hit, a card where it lies now, and of the board only a point of which `under` says that this order is there. What it cannot find by that a player cannot find either.

const LOT = '[data-road^="lot:"]', wait = (ms) => new Promise((go) => setTimeout(go, ms)), PATIENCE = 20000, COMES = 1500 // milliseconds: until she has come to rest, and until what comes up then is there

/** A point of it that a press meets, its middle first, or null. */
function met(e) {
  const r = e.getBoundingClientRect(), at = [0.5, 0.3, 0.7, 0.1, 0.9]
  for (const v of at) for (const u of at) { const p = [r.x + r.width * u, r.y + r.height * v]; if (e.contains(document.elementFromPoint(...p))) return p } return null
}

/** t: what table.js knows of itself. Gives reach(key): what a hand does next for this order, in the page's pixels, once all has come to rest: { press: [x, y] }, or { drag: [from, to] }; null where there is nothing. A card or a ship is taken up with one press and put down with the next, so whoever asks asks again until the order is given. A space behind the hand of cards, or behind anything else, is out of a press's way, and a thing that is carried is let go there all the same. */
export function reach(t) {
  const { root, canvas, scene: sc } = t, rings = [[0, 0], ...[8, 16, 28, 42].flatMap((r) => Array.from({ length: 8 }, (_, i) => [Math.cos(i * Math.PI / 4) * r, Math.sin(i * Math.PI / 4) * r]))]
  const button = (...of) => { for (const sel of of) for (const e of root.querySelectorAll(sel)) { const p = !e.disabled && !e.matches('.early:not([data-road])') /* a Go that waits is pressed all the same */ && e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && met(e); if (p) return p } return null }
  /** The first point of the bare picture that is right, near these first and then anywhere. */
  function point(near, right) {
    const is = ([x, y]) => document.elementFromPoint(x, y) === canvas && right(x, y)
    for (const [a, b] of near) for (const [u, v] of rings) if (is([a + u, b + v])) return [a + u, b + v]
    for (let y = 20; y < innerHeight; y += 28) for (let x = 20; x < innerWidth; x += 28) if (is([x, y])) return [x, y]
    return null
  }
  const press = (p) => p && { press: p }, middles = (way) => { const of = way.from ?? (way.of && sc.cellOf(way.of)); return [...way.pts, ...(of ? [sc.px(sc.flat(of))] : [])] }
  const nobody = (x, y) => !t.held || !t.under(x, y), empty = () => point([], (x, y) => !t.who(x, y) && nobody(x, y))
  function board(key) {
    const [what, id] = key.split(':'), at = key === 'end' ? '.tb-end' : `[data-key="${key}"]`; let given = button(at); if (!given && what === 'twice') { t.points(id); given = button(at) } /* it stands there only while one points at the ship */ if (given || !['card', 'send'].includes(what)) return press(given)
    const all = t.ways(id), own = all.find((q) => q.key === key), way = all.find((q) => q.key === own?.below) ?? own /* where another place goes before it at the same points, that one is given first, and then the next press there gives this one */, to = way && middles(way)[0], over = to && document.elementFromPoint(...to), bare = way?.cells && point(middles(way), (x, y) => { const at = sc.cellUnder(x, y, way.own || way.him != null ? sc.UP : 0); return way.cells.some((c) => [0, 1].every((i) => Math.abs(c[i] - at[i]) <= 0.5)) }), up = (p) => (p && over && over !== canvas && !t.held && !bare /* only its middle is under something, the ×2 of the ship that lies there: a press beside that is surer */ ? { drag: [p, to] } : press(p))
    if (way?.cells && !over && !bare) return null // a space that no point of the glass shows is in nobody's reach, and nothing is taken up for it
    if (t.held === id) return way ? press(point(middles(way), (x, y) => { const q = t.under(x, y); return q?.key === way.key || (!!q?.pick && q.pick === way.of) })) : null
    if (what === 'card') { const e = root.querySelector(`.tb-hand .card[data-uid="${id}"]`); return e && up(met(e)) }
    // while something else is in the hand, a press on her ship may send that there: then it is put down first
    const q = t.ship(id); return q ? up(point([sc.px(sc.flat(q.cell))], (x, y) => t.takes(x, y) === id && !(t.held && t.under(x, y)?.key))) ?? (t.held ? press(empty()) : null) : null
  }
  /** That thing of the run's pages is still coming up, itself or with what it lies in: with few pictures a second that takes longer than COMES. What moves for ever comes to no end and is not waited for. */
  const comes = (key) => { const e = root.querySelector(`[data-road="${key}"]`); return !!e && root.getAnimations({ subtree: true }).some((a) => a.playState === 'running' && a.effect.getComputedTiming().endTime !== Infinity && a.effect.target?.contains(e)) }
  /** The pages of the run: what is not on this one is on the other, the chart or what lies at the stop, or in one of its lists. late: what is there and not yet seen is no longer waited for. */
  function page(key, late) {
    const [what] = key.split(':'), at = (k) => `[data-road="${k}"]`, own = button(at(key)); if (!own && !late && root.querySelector(at(key))) return null
    return press(own ?? button(...(what === 'place' ? [`${LOT}.on:has(small)`, `${LOT}:has(small)`] : []) /* the tab with what has come, pressed once more, shows all her places */, at(/^(next|after|sail)$/.test(what) ? 'side:chart' : 'side:stop'), at(`list:${what}`), at('list:'), at('view:'), `${LOT}.on+${LOT}`, `${LOT}:not(.on)` /* on a phone one lot of what lies there is open, and the others have a tab each */))
  }
  function next(key, late) {
    if (t.asks) return press(button('.tb-panel [data-do=on]', '.tb-panel [data-do=close]'))
    if (t.road?.on && t.road.state.place !== 'fight') return page(key, late)
    if (t.guided) return press(button('.tb-guide .skip')) // the lessons lie before the first fight, and are no part of the run; the table is guided until the next fight begins on it
    return key === 'his' ? press(empty()) /* he gives them himself */ : board(key)
  }
  return async (key) => {
    for (const from = performance.now(); t.moves; await wait(50)) if (performance.now() - from > PATIENCE) return null
    for (const from = performance.now(); ; await wait(100)) { const past = performance.now() - from, late = past > PATIENCE || (past > COMES && !comes(key)), does = next(key, late); if (does || late) return does } // a page or a card may still be coming up
  }
}
