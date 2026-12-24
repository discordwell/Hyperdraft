// frame.js: the upper edge of the page. She lies there cut open, her bow to the right, and he with his bow to hers; between them the turns that are left. (The lead, 2026-12-23: "She herself is the page.")
//   A ROOM for each mark of her hull, one behind the other as her lamps lie along her ridge (../her/lives.js), and in the same order: the foremost is lost first, and what is lit in the end lies about her engines.
//   LOST: the room is dark, and the hull over it is torn open: in the moment of the blow (bursts). DIMS: this turn takes it, as things stand: half of it is dark already.
//   What she gets back is closed again, one room after the other.
// The outline is the ship's own from above, read off the shape that stands in the picture: whoever builds a ship builds this with it.
import CSS from './frame.css?inline'
const COLUMNS = 96, known = new WeakMap()
export const FRAME = CSS

/** A ship from above, for each of COLUMNS from its stern to its bow: how far it reaches to either side. geo: its hull, bow to +x */
export function outline(geo) {
  if (known.has(geo)) return known.get(geo)
  const a = geo.attributes.position, Y = (i) => a.getZ(i), ix = geo.index, n = ix ? ix.count : a.count, at = (i) => (ix ? ix.getX(i) : i), high = Array(COLUMNS).fill(-1e3), low = Array(COLUMNS).fill(1e3); let from = 1e3, to = -1e3
  for (let i = 0; i < a.count; i++) { from = Math.min(from, a.getX(i)); to = Math.max(to, a.getX(i)) }
  const step = (to - from) / COLUMNS
  for (let i = 0; i < n; i++) { // every edge of every face, in the columns it runs through
    const p = at(i), q = at(i % 3 === 2 ? i - 2 : i + 1), [ax, ay, bx, by] = a.getX(p) < a.getX(q) ? [a.getX(p), Y(p), a.getX(q), Y(q)] : [a.getX(q), Y(q), a.getX(p), Y(p)]
    for (let c = Math.max(0, Math.floor((ax - from) / step)); c < COLUMNS && from + c * step <= bx; c++) for (const x of [Math.max(ax, from + c * step), Math.min(bx, from + (c + 1) * step)]) { const y = bx - ax < 1e-6 ? ay : ay + (by - ay) * (x - ax) / (bx - ax); high[c] = Math.max(high[c], y); low[c] = Math.min(low[c], y); if (bx - ax < 1e-6) { high[c] = Math.max(high[c], by); low[c] = Math.min(low[c], by) } }
  }
  const shape = { high, low, top: Math.max(...high), foot: Math.min(...low) }; known.set(geo, shape); return shape
}

const px = (v) => +v.toFixed(1), rnd = (i, k) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5; return s - Math.floor(s) }
/** She cut open, w by h: so many rooms, the hindmost first. is(i): the classes of the room that stands for the mark i + 1. tall: how wide one unit of the shape is. skin: how thick her hull is. lines: over the wall before the room of a mark, [[mark, class, words], ...]; `half` is a wall of its own, as high as she is there, and the rooms behind it are `kept`. over(i, style): what lies over the room of the mark i + 1 and has its shape (`--in`). */
function cutaway(shape, n, { w, h, tall, skin, is = () => 'on', lines = [], over = null }) {
  tall = Math.min(tall, h / (shape.top - shape.foot)); const top = (x) => { const u = Math.max(0, Math.min(COLUMNS - 1, x / w * COLUMNS - 0.5)), i = Math.floor(u), j = Math.min(COLUMNS - 1, i + 1); return [h - (shape.high[i] + (shape.high[j] - shape.high[i]) * (u - i) - shape.foot) * tall, h - (shape.low[i] + (shape.low[j] - shape.low[i]) * (u - i) - shape.foot) * tall] }
  const aft = AFT * w, long = w * (1 - AFT - FORE) / n, walk = (a, b) => { const l = [a]; for (let i = Math.ceil(a / w * COLUMNS - 0.5); (i + 0.5) / COLUMNS * w < b; i++) if ((i + 0.5) / COLUMNS * w > a) l.push((i + 0.5) / COLUMNS * w); return [...l, b] }
  const band = (a, b) => { const l = walk(a, b); return [...l.map((x) => [x, top(x)[0]]), ...l.toReversed().map((x) => [x, top(x)[1]])] }, poly = (l, dx = 0) => l.map(([x, y]) => `${px(x - dx)}px ${px(y)}px`).join(','), path = (l) => `M${l.map(([x, y]) => `${px(x)} ${px(y)}`).join('L')}Z`
  const lids = [], rooms = Array.from({ length: n }, (_, i) => {
    const a = aft + i * long, b = a + long, wall = Math.min(1, long * 0.09), l = walk(a, b), into = l.map((x) => Math.max(a + wall, Math.min(b - wall, x))), roof = into.map((x) => top(x)[0] + skin), floor = into.map((x) => top(x)[1] - skin), room = [...into.map((x, k) => [x, roof[k]]), ...into.map((x, k) => [x, floor[k]]).reverse()]
    const hull = [...band(a, b), [a, top(a)[0]], room[0], ...room.slice(1).reverse(), room[0], [a, top(a)[0]]] /* the hull round the room, and the room is a hole in it */, r = (k) => rnd(i + 1, k), [ta, tb] = [top(a)[0], top(b)[0]], [fa, fb] = [top(a)[1], top(b)[1]]
    // torn: one side of it is blown out, now the one, now the other; of that side two rags are left, bent outward, and between the rooms the walls stand
    const up = r(6) < 0.5, side = (o, k, dir) => { const y = k ? fa : ta, y2 = k ? fb : tb, d = dir * skin; return o ? [[a, y - d * 0.2 * r(1)], [a + long * (0.2 + 0.2 * r(2)), y - d * (0.4 + 0.7 * r(3))], [a + long * (0.1 + 0.1 * r(4)), y + d * 1.2], [a + wall, y + d * (1.6 + r(5))]] : [[a, y], [b, y2], [b, y2 + d * 0.9], [a + long * (0.35 + 0.3 * r(3)), (y + y2) / 2 + d * (0.5 + 0.7 * r(4))], [a + wall, y + d]] }
    const torn = [...side(up, 0, 1), ...side(!up, 1, -1).reverse()]
    const place = `left:${px(a)}px;width:${px(long)}px;--in:polygon(${poly(room, a)})`; if (over) lids.push(over(i, place) ?? '')
    return `<i class="${is(i)}" style="${place};--hull:polygon(${poly(hull, a)});--torn:polygon(${poly(torn, a)})"></i>`
  }).join('')
  const ridge = walk(0, w).map((x) => [x, top(x)[0]])
  return `<span class="rooms" style="width:${w}px;height:${h}px"><svg width="${w}" height="${h}"><path class="end" d="${path(band(0, aft))}"/><path class="end" d="${path(band(w - FORE * w, w))}"/><path class="lit" d="M${ridge.filter(([x]) => x > w - FORE * w || x < aft).map(([x, y], k, l) => `${k && l[k - 1][0] < aft && x > aft ? 'M' : k ? 'L' : ''}${px(x)} ${px(y)}`).join('')}"/></svg>${rooms}${lines.map(([k, name, says]) => { const x = aft + k * long, [a, b] = top(x); return `<s class="${name}" style="left:${px(x)}px;--top:${px(a)}px;--foot:${px(h - b)}px">${says ? `<q style="left:${px(-x)}px">${says}</q>` : ''}</s>` }).join('')}${lids.join('')}</span>`
}

/** What of her length are engines, and what is the wedge of her bow: no room lies there. */
const AFT = 0.05, FORE = 0.19
const SIZES = { '': { each: 25, least: 300, most: 400, h: 46, tall: 0.37, skin: 3 }, narrow: { each: 18, least: 210, most: 280, h: 46, tall: 0.37, skin: 3 }, column: { each: 18, least: 210, most: 240, h: 46, tall: 0.37, skin: 3 }, phone: { each: 9, least: 108, most: 144, h: 27, tall: 0.225, skin: 2 }, small: { each: 6.5, least: 78, most: 104, h: 27, tall: 0.17, skin: 1.5 } /* a phone that is narrower than 760 */, wide: { each: 27, least: 324, most: 400, h: 46, tall: 0.37, skin: 3 }, broad: { each: 44, least: 528, most: 600, h: 48, tall: 0.37, skin: 3 } }
/** A great ship in the upper edge. geo: its hull; n: how many marks it has; size: one of SIZES. The more marks, the longer it is, so that each can be counted. */
export function ship(geo, n, { size = '', is, lines, over } = {}) {
  const { each, least, most, ...q } = SIZES[size]; return cutaway(outline(geo), n, { ...q, w: Math.round(Math.max(least, Math.min(most, n * each))), is, lines, over })
}
/** A blow takes this room: the plates over it fly off to both sides, in two pieces, and what is left of the edge stays torn. Gives what runs, for whoever wants to end it. */
export function bursts(room) {
  return [-1, 1].flatMap((side) => {
    const e = document.createElement('em'), r = Math.random; e.style.cssText = `left:${room.style.left};width:${room.style.width};clip-path:polygon(${side < 0 ? '0 0,100% 6%,94% 40%,58% 30%,40% 46%,4% 34%' : '0 100%,100% 94%,92% 62%,62% 70%,38% 56%,6% 66%'})`; room.parentElement.append(e)
    const a = e.animate([{ opacity: 1 }, { opacity: 1, offset: 0.55 }, { translate: `${(r() - 0.2) * 26}px ${side * (18 + r() * 14)}px`, rotate: `${(r() - 0.5) * 150}deg`, scale: 0.55, opacity: 0 }], { duration: 520, easing: 'cubic-bezier(.1,.7,.5,1)' }); a.onfinish = a.oncancel = () => e.remove(); return a
  })
}
/** One notch for each of so many turns, or stops: what is over is dark, the one that is now stands out. Where they have no end there are as many as there were, at most 14. */
export const notches = (now, of) => { const all = of ?? Math.min(now, 14), on = of ? now : all; return `<span class="notches">${Array.from({ length: all }, (_, i) => `<u class="${i + 1 < on ? 'gone' : i + 1 === on ? 'now' : ''}"></u>`).join('')}</span>` }
