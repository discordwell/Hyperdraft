// mount.js: the whole page of a fight on cells: the road (board.js), what is written over it, the hand below, and the finger. mountGrid(root, options) gives { show, play, layout, ... }.
import { makeBoard, C, SIDES } from './board.js'
import { gridOf, middle, keyOf } from './cells.js'
import PICTURES from 'pictures'

export const svg = (name) => `<svg viewBox="0 0 48 48" aria-hidden="true">${PICTURES[name] ?? ''}</svg>`
const el = (cls, html = '', to) => { const e = document.createElement('div'); e.className = cls; e.innerHTML = html; to?.append(e); return e }
const TONES = { guns: ['#ef4460', '#fff4ea'], helm: ['#2f8bf0', '#f2fbff'], guard: ['#17a872', '#f2fff4'], mines: ['#ff8f2a', '#fffbe8'], starter: ['#9a7fe0', '#ffffff'], curse: ['#7d6d94', '#f3ebfa'] }
const tone = (t) => { const [a, b] = TONES[t] ?? TONES.starter; return `--ground:${a};--cut:${a};--light:${b};` }
const PLACE = { layby: 'heal', test: 'clipboard', roundabout: '', lane: '' }

export function mountGrid(root, { phone = false, still = false, act = () => {} } = {}) {
  root.classList.add('gb'); root.classList.toggle('phone', phone); const canvas = document.createElement('canvas'); root.append(canvas)
  const board = makeBoard(canvas, { phone }), labels = el('gb-labels', '', root), hud = el('gb-hud', '', root), hand = el('gb-hand', '', root); let V = null, marks = [], dirty = true
  /** something written over the road at x, z (units), h above it */
  const mark = (cls, x, z, html, { h = 0, dx = 0, dy = 0 } = {}) => { const e = el('gb-mark ' + cls, html, labels), m = { e, x, z, h, dx, dy }; marks.push(m); return m }
  const put = (m) => { const [x, y] = board.px(m.x, m.z, m.h); m.e.style.transform = `translate(-50%,-50%) translate(${(x + m.dx).toFixed(1)}px,${(y + m.dy).toFixed(1)}px)` }

  function label(v) {
    for (const m of marks) m.e.remove(); marks = []; const { world: w } = board, { g } = w, m = v.marks ?? {}
    for (const q of v.places ?? []) if (PLACE[q.kind]) { const [x, z] = w.flat(middle(g, q.cells)); mark(`place ${q.kind}`, x, z, svg(q.pic ?? PLACE[q.kind]) + (q.n ? `<b>${q.n}</b>` : '')) }
    for (const s of v.ships) {
      const r = board.recs[s.id], t = r.h * Math.PI / 180, c = Math.cos(t), n = Math.sin(t)
      SIDES.forEach((side, i) => { const k = s.shields?.[i]; if (k === undefined) return; const [a, b] = r.guards.mids[side]; mark(`guard${k ? '' : ' none'}`, r.wx + a * c - b * n, r.wz + a * n + b * c, String(k), { h: 0.5 }) })
      if (s.deck) s.cells.forEach((cell, i) => { const d = s.deck[i], [x, z] = w.at(cell); if (d) { const e = mark(`bay${d.spent ? ' spent' : ''}`, x, z, svg(d.pic) + (d.n ? `<b>${d.n}</b>` : ''), { h: board.DECK_HIGH }); e.e.style.cssText += tone(d.tone) } })
      if (!s.mine) { const e = mark('plate', r.wx, r.wz, `<b>${s.hp}</b>`, { h: 3.2 }); e.e.style.setProperty('--hue', r.hue) }
    }
    for (const s of v.smalls ?? []) { const r = board.recs[s.id]; if (s.n || s.hp) { const e = mark(`tag${s.mine ? ' mine' : ''}`, r.wx + C * 0.36, r.wz + C * 0.36, `${s.n ? svg('hit') + s.n : ''}${s.hp ? `<u>${s.hp}</u>` : ''}`); e.e.style.setProperty('--hue', r.hue) } }
    for (const h of m.hits ?? []) { const [x, z] = w.at(h.cell); mark(h.mine ? 'mine' : h.stopped && !h.n ? 'hurt none' : 'hurt', x, z, `${h.n ? '−' + h.n : ''}${h.stopped ? `<i>${svg('bumper')}${h.stopped}</i>` : ''}`, { h: 1.6 }) }
    for (const e of marks) put(e)
  }
  function dress(v) {
    const u = v.hud ?? {}; hud.innerHTML = `<div class="gb-top"><span class="gb-hull">${svg('hull')}<b>${u.hp}</b><small>/${u.max}</small><i style="--k:${u.hp / u.max}"></i></span></div>${u.item ? `<div class="gb-clip"><b>${svg(u.item.pic)}${u.item.text}</b><p><i>${svg('gold')}${u.item.pay}</i></p></div>` : ''}<button class="gb-end" data-act="end">End turn${u.cost !== undefined ? `<b data-bad="${u.cost > 0}">${u.cost > 0 ? '−' + u.cost : 0}</b>` : ''}</button><div class="gb-piles"><span>${svg('deck')}${u.draw ?? 0}</span><span>${svg('spent')}${u.discard ?? 0}</span></div>`
    const list = v.hand ?? [], w = phone ? 104 : 132, h = phone ? 88 : 166; hand.innerHTML = list.map((c) => `<span class="bc" data-uid="${c.uid}" data-short="${phone}" style="width:${w}px;height:${h}px;--w:${w}px;--edge:${{ rare: '#ffc31f', uncommon: '#3f9bff' }[c.rarity] ?? '#cfc3ea'};${tone(c.tone)}"><span class="bc-field">${c.says.map(([pic, n]) => `<span class="bc-say" style="font-size:${phone ? 20 : w * (c.says.length > 1 ? 0.2 : 0.28)}px">${svg(pic)}${n ?? ''}</span>`).join('')}</span><span class="bc-name" style="font-size:${phone ? 14 : 17}px">${c.name}</span><span class="bc-text" style="font-size:${phone ? 12 : 14.5}px"><span>${c.text}</span></span></span>`).join('')
  }
  function show(v) { V = v; board.show(v); label(v); dress(v); dirty = true }
  function layout() { const w = innerWidth, h = innerHeight; board.resize(w, h, phone ? [4, 34, w - 4, h - 96] : [14, 62, w - 14, h - 194]); if (V) for (const m of marks) put(m); dirty = true }
  let last = 0; const frame = (now) => { requestAnimationFrame(frame); const dt = Math.min(0.1, (now - last) / 1000); last = now; if (still && !dirty) return; if (!V) return; dirty = false; board.tick(still ? 0.6 : dt); board.render() }
  layout(); addEventListener('resize', layout); requestAnimationFrame(frame)
  return { show, layout, board, act, get view() { return V }, cells: { gridOf, keyOf } }
}
