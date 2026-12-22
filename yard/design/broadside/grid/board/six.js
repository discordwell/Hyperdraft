// A ship with six sides, and the rows beside the wheel. For a toy whose `see` gives me.sides and whose rules give `deals` (README.md).
//   slots   three cells of her deck for each side, each a card: hollow while it is new, lit when it can fire, crossed out when the next turn takes it
//   paint   who fires at her and what it takes, what her own sides bring, where everybody goes
//   rows    the next turn and the three the wheel can still choose from, each a small picture of who stands before which of her sides, and the same in words
const YOU = '#ffb35c', THEM = '#5f9dff', HARM = '#ff2d62', GOLD = '#ffe39a', WHITE = '#ffffff'
const same = (a, b) => a[0] === b[0] && a[1] === b[1], sub = (a, b) => [a[0] - b[0], a[1] - b[1]]
export const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])

/** Which cards of each side the shots of a turn take: { side: n }, the newest first. */
export const taken = (turn) => { const out = {}; for (const s of turn?.shots ?? []) for (const h of s.hits) if (h.to === 'me' && !h.guard && h.side) out[h.side] = (out[h.side] ?? 0) + (h.stopped ?? 0); return out }

export function makeSix({ sc, tag, outline, words, cards, phone }) {
  const kinds = words.kinds ?? {}, hit = words.hit ?? ((h) => (h.dmg ? `−${h.dmg}` : `${h.stopped} held`))

  /** The eighteen places on her deck, drawn on her, so that they go and turn with her. loads: [{ side, cells, on, fires }] as `see` gives them. */
  function slots(me, loads, { lost = {}, hot = null, open = null, over = null, quiet = false } = {}) {
    const p = sc.deck, y = sc.UP + 0.6; p.clear()
    loads.forEach((s, i) => {
      const here = me.sides[i].cells.map((c) => sc.g.spin(sub(c, me.at), -me.face)), ready = s.on.filter((c) => !c.fresh).length, full = ready >= here.length, can = open?.has(s.side), aim = over === s.side
      // A side that is told to fire has room again: what is laid there now lies over what will be gone.
      for (let k = 0; k < Math.max(here.length, s.on.length); k++) {
        const c = here[k % here.length], more = k >= here.length, q = s.on[k], gone = q && k >= s.on.length - (lost[s.side] ?? 0), tone = q ? cards[q.id]?.tone ?? GOLD : null, at = sc.poly(c, 0.84), ring = (w, color, a, of = at) => { for (let j = 0; j < of.length; j++) p.line([of[j], of[(j + 1) % of.length]], w, color, a, { y: y + 0.4 }) }
        if (!q) { if (can) p.poly(at, '#0b111c', 0.42, y); ring(1.5, WHITE, can ? 0.9 : 0.3) }
        else if (q.fresh) { if (!more) p.poly(at, '#0b111c', 0.55, y); p.poly(sc.poly(c, 0.5), tone, 0.95, y + 0.2); ring(2.2, YOU, 0.9, more ? sc.poly(c, 0.5) : at) }
        else { const lit = s.fires ? WHITE : full ? GOLD : YOU; p.poly(at, lit, s.fires ? 0.5 : 0.2, y); ring(3, lit, 1); p.poly(sc.poly(c, 0.52), tone, 0.9, y + 0.2) }
        if (gone) { const of = more ? sc.poly(c, 0.5) : at; p.poly(of, '#5a0713', 0.62, y + 0.5); for (const [a, b] of [[0, 3], [2, 5]]) p.line([of[a], of[b]], 4, HARM, 1, { y: y + 0.8 }) }
        if (!more && (can || aim || hot === s.side)) ring(aim ? 5 : hot === s.side ? 3.4 : 2.2, aim || hot === s.side ? WHITE : YOU, 1)
      }
    })
    p.done(); if (quiet) return
    me.sides.forEach((s, i) => {
      // They fire first, so what a side brings is what is left on it then.
      const on = loads[i].on, ready = on.filter((c) => !c.fresh).length, left = Math.min(ready, on.length - (lost[s.side] ?? 0)), full = left === s.cells.length
      if (left > 0) tag(mid(s.cells.slice(0, Math.min(3, left))), sc.UP, `${left === ready ? s.brings : left}${full ? '<i>full, double</i>' : ''}`, `brings${loads[i].fires ? ' fires' : ''}`)
      on.forEach((c, k) => { const w = cards[c.id], at = s.cells[k % s.cells.length]; if (c.fresh) tag(sc.flat(at), sc.UP, `<i>new</i>${w?.short ? esc(w.short) : ''}`, 'fresh'); else if (w?.short) tag(sc.flat(at), sc.UP, esc(w.short), 'fresh') })
    })
  }
  const mid = (cells) => { let x = 0, z = 0; for (const c of cells) { const [a, b] = sc.flat(c); x += a; z += b } return [x / cells.length, z / cells.length] }
  /** Her lanes on one side, as cells of the board. */
  const lane = (me, i, reach = 6) => { const face = (((me.face - i) % 6) + 6) % 6, [a, b] = sc.g.dirs[face], own = new Set(me.cells.map(String)); return me.cells.filter((c) => !own.has(String([c[0] + a, c[1] + b]))).flatMap((c) => Array.from({ length: reach }, (_, k) => [c[0] + a * (k + 1), c[1] + b * (k + 1)])) }

  /** V: the board as it stands; F: its next turn; still: a future that is only looked at, with no turn drawn on top of it. */
  function paint({ V, F, still = false, hot = null, focus = null, before = null }) {
    const { low } = sc, me = V.me, t = F?.turns[0], one = (id) => (focus && focus !== id ? 0.3 : 1), own = new Set(me.cells.map(String))
    // the lanes: of the side that is pointed at, of those told to fire, and in a future of those somebody stands before
    me.sides.forEach((s, i) => {
      const used = still && Object.values(before ?? {}).some((b) => b.includes(s.side)), k = hot === s.side ? 0.2 : s.fires ? 0.17 : used ? 0.1 : 0; if (!k) return
      const cells = lane(me, i); for (const c of cells) low.poly(sc.poly(c, 0.96), GOLD, k, 0.35)
    })
    const foes = V.foes, end = new Map(), marks = new Map()
    if (t) {
      const ends = new Map([['me', t.after.me], ...[...t.after.foes, ...t.after.small].map((b) => [b.id, b])])
      for (const s of t.shots) {
        if (s.guns) { for (const h of s.hits) marks.set(h.to, h.dmg ? '✕' : h.gate ? (marks.get(h.to) ?? words.gate ?? 'no harm') : `${h.stopped} of ${h.of}`); continue }
        const l = s.lines[0], k = one(s.by); l.cells.forEach((c) => { if (!own.has(String(c))) low.poly(sc.poly(c, 0.9), HARM, 0.34 * k, 0.5) })
        for (const h of s.hits) if (h.to === 'me') { const key = String(h.cell); end.set(key, [...(end.get(key) ?? []), { from: foes.find((b) => b.id === s.by)?.at ?? l.cells[0], h, k }]) }
      }
      for (const all of end.values()) { const n = all.reduce((q, { h }) => q + h.full, 0), twice = all.some(({ h }) => /^(bow|stern)$/.test(h.side)); const a = sc.flat(all[0].from), b = sc.flat(all[0].h.cell), u = 0.64 * sc.S / (Math.hypot(a[0] - b[0], a[1] - b[1]) || 1); tag([b[0] + (a[0] - b[0]) * u, b[1] + (a[1] - b[1]) * u], sc.UP * 0.7, `${n}${twice ? '<i>double here</i>' : ''}`, `strikes${all[0].k < 1 ? ' dim' : ''}`) }
      if (!still) {
        for (const h of t.bumps) if (h.to === 'me' && h.cell) tag(sc.flat(h.cell), 12, `✕ <b>${hit(h)}</b>`, 'hit')
        const lights = new Map(); for (const s of t.shots) for (const h of s.hits) if (h.to === 'me' && (h.dmg || h.guard)) lights.set(h.side, { dmg: (lights.get(h.side)?.dmg ?? 0) + h.dmg, guard: h.guard || lights.get(h.side)?.guard })
        for (const [side, h] of lights) { const s = me.sides.find((q) => q.side === side); tag(sc.flat(s.cells[1]), sc.UP + (h.dmg ? 0 : 34), h.dmg ? `−${h.dmg}` : words.guard ?? 'held', `hit${h.dmg ? '' : ' held'}`) }
        // where everybody goes, and where she will be
        for (const b of [...foes, ...V.small]) {
          const path = t.paths.get(b.id), to = ends.get(b.id), color = b.mine ? YOU : THEM; if (!path || path.length < 2) continue
          const pts = path.map(sc.flat), a = pts.at(-2), z = pts.at(-1); low.line(pts, 2, color, 0.65 * one(b.id), { dash: 9 }); if (to) low.tip(z, Math.atan2(z[1] - a[1], z[0] - a[0]), 13, color, 0.9 * one(b.id))
        }
        const next = ends.get('me'), f = sc.face(next.face), [x, z] = sc.flat(next.at); outline(low, next.cells, WHITE, 0.85, { w: 2.6, wash: 0.05 }); low.tip([x + Math.cos(f) * sc.S * 3.4, z + Math.sin(f) * sc.S * 3.4], f, 26, WHITE, 0.95)
        tag([x + Math.cos(f) * sc.S * 4.3, z + Math.sin(f) * sc.S * 4.3], 0, 'next turn', 'when')
      }
    }
    for (const b of foes) {
      const m = marks.get(b.id), gone = t && !still && t.gone.some((e) => e.id === b.id && e.why === 'destroyed')
      const up = sc.g.spin(sub(b.at, me.at), -me.face)[1] < 0
      tag(sc.flat(b.at), 0, `<b>${b.hull}</b>${phone ? '' : esc(kinds[b.kind]?.name ?? b.kind)}`, `size${up ? ' up' : ''}${focus && focus !== b.id ? ' dim' : ''}`)
      if (!still && (gone || m)) tag(sc.flat(b.at), 16, gone ? '✕' : m, gone ? 'doom' : 'short')
    }
  }

  // ------------------------------------------------ the rows
  /** One future, small: she lies as on the board, bow to the right, and everybody stands where he will stand from her. */
  function glyph(d) {
    const me = d.V.me, H = Math.sqrt(3) / 2, u = 7, W = 9.4, T = 6.2, at = (c) => { const [x, y] = sc.g.spin(sub(c, me.at), -me.face); return [(x + y / 2) * u, y * H * u] }
    const hex = (c, cls, k = 0.56) => { const [x, y] = at(c); return `<path class="${cls}" d="M${[0, 1, 2, 3, 4, 5].map((i) => `${(x + Math.sin(i * Math.PI / 3) * u * k).toFixed(1)} ${(y - Math.cos(i * Math.PI / 3) * u * k).toFixed(1)}`).join('L')}Z"/>` }
    const used = new Set(Object.values(d.before).flat()), aims = d.F?.turns[0]?.shots.filter((s) => !s.guns && s.hits.some((h) => h.to === 'me')) ?? []
    const lanes = me.sides.map((s, i) => (used.has(s.side) ? lane(me, i).map((c) => hex(c, 'lane')).join('') : '')).join('')
    const lines = aims.map((s) => { const f = d.V.foes.find((b) => b.id === s.by), h = s.hits.find((q) => q.to === 'me'); if (!f || !h.cell) return ''; const a = at(f.at), b = at(h.cell); return `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/>` }).join('')
    const dots = d.V.foes.map((b) => { let [x, y] = at(b.at); const out = Math.abs(x) > W * u - 6 || Math.abs(y) > T * u - 6; x = Math.max(6 - W * u, Math.min(W * u - 6, x)); y = Math.max(6 - T * u, Math.min(T * u - 6, y)); const n = d.before[b.id]?.length ?? 0; return `<g class="${aims.some((s) => s.by === b.id) ? 'aims ' : ''}${n > 1 ? 'two' : n ? 'one' : 'none'}${out ? ' out' : ''}"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="6.6"/><text x="${x.toFixed(1)}" y="${(y + 3.6).toFixed(1)}">${b.hull}</text></g>` }).join('')
    return `<svg viewBox="${-W * u} ${-T * u} ${2 * W * u} ${2 * T * u}">${lanes}${me.cells.map((c) => hex(c, 'her')).join('')}${me.sides.map((s) => (used.has(s.side) ? s.cells.map((c) => hex(c, 'lit')).join('') : '')).join('')}${lines}${dots}</svg>`
  }
  /** The same in words: who, and before which of her sides. */
  function says(d, most = 9) {
    if (d.over) return `<li class="end">${d.over === 'won' ? 'The fight is won' : words.lost ?? 'She is lost'}</li>`
    const aims = new Map((d.F?.turns[0]?.shots ?? []).flatMap((s) => s.hits.filter((h) => h.to === 'me' && !s.guns).map((h) => [s.by, h]))), name = (kind) => esc(kinds[kind]?.name ?? kind), run = d.crash.map((h) => `<li class="bad"><b></b>runs over ${h.who ? name(h.who) : 'something'}<em>${h.full}</em></li>`)
    const list = d.V.foes.map((b) => ({ b, on: d.before[b.id] ?? [] })).sort((p, q) => q.on.length - p.on.length || q.b.hull - p.b.hull), line = ({ b, on }) => `<li class="${on.length > 1 ? 'two' : on.length ? '' : 'none'}"><b>${b.hull}</b>${on.length ? `${name(b.kind)}<span>${beside(on)}</span>` : `${name(b.kind)}<span>no side</span>`}${aims.has(b.id) ? `<em>${aims.get(b.id).full}</em>` : ''}</li>`
    const room = Math.max(1, most - run.length), short = list.length > room ? room - 1 : room; return run.slice(0, most).join('') + (list.slice(0, short).map(line).join('') || '<li class="none">nobody near</li>') + (list.length > short ? `<li class="none">and ${list.length - short} more</li>` : '')
  }
  const beside = (on) => (on.length === 2 && on.every((n) => n.includes(' ')) && on[0].split(' ')[0] === on[1].split(' ')[0] ? `${on[0].split(' ')[0]}, both sides` : on.join(' + '))
  const NAMES = { null: 'Next turn', '-1': 'Port', 0: 'Ahead', 1: 'Starboard' }
  function rows(D, { chosen, can, gaze, helm }) {
    const row = (d, i) => `<div class="deal${d.wheel === null ? ' next' : ''}${chosen === d.wheel ? ' on' : ''}${gaze === i ? ' seen' : ''}" data-deal="${i}" ${d.wheel ? `data-wheel="${d.wheel}"` : ''}><h4>${d.wheel === -1 ? '◄ ' : ''}${NAMES[d.wheel]}${d.wheel === 1 ? ' ►' : ''}${d.wheel !== null && chosen === d.wheel && d.wheel ? '<span>ordered</span>' : ''}${d.wheel === null && helm ? `<span>${esc(helm)}</span>` : ''}</h4>${glyph(d)}${phone ? '' : `<ul>${says(d, 4)}</ul>`}</div>`
    return `<section class="deals"><h3>Who will stand before her sides</h3>${D.slice(0, 1).map(row).join('')}${D.length > 1 ? `<h3>The turn after: a card to the wheel turns her</h3>${D.slice(1).map((d, i) => row(d, i + 1)).join('')}${can ? '' : ''}` : ''}</section>`
  }
  return { slots, paint, rows, says, lane, NAMES }
}
