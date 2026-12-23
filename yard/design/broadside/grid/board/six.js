// A ship with six sides, and the rows beside the wheel. For a toy whose `see` gives me.sides and whose rules give `deals` (README.md).
//   slots   three cells of her deck for each side, each a card: hollow while it is new, lit when it can fire, crossed out when the next turn takes it
//   paint   who fires at her and what it takes, what her own sides bring, where everybody goes
//   rows    the next turn and the three the wheel can still choose from, each a small picture of who stands before which of her sides, and the same in words
const YOU = '#ffb35c', THEM = '#5f9dff', HARM = '#ff2d62', GOLD = '#ffe39a', WHITE = '#ffffff'
const same = (a, b) => a[0] === b[0] && a[1] === b[1], sub = (a, b) => [a[0] - b[0], a[1] - b[1]]
export const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])

/** Which cards of each side the shots of a turn take: { side: n }, the newest first. */
export const taken = (turn) => { const out = {}; for (const s of turn?.shots ?? []) for (const h of s.hits) if (h.to === 'me' && !h.guard && h.side) out[h.side] = (out[h.side] ?? 0) + (h.out ?? h.stopped ?? 0); return out }

/** What lands on each of her sides before she fires, where the Tug does not lie. */
export const struck = (turn) => { const out = {}; for (const s of turn?.shots ?? []) for (const h of s.hits) if (h.to === 'me' && !h.guard && h.side) out[h.side] = (out[h.side] ?? 0) + h.full; return out }

/** The sides told to fire that lose something of it before they do: [{ side, out, n, of }], n of `of` is what they still shoot. still: the toy's `shoots`. */
export const robbed = (sides, turn, still = {}) => { const out = taken(turn); return sides.filter((s) => s.fires && !s.early && out[s.side] && still[s.side] < s.brings).map((s) => ({ side: s.side, out: out[s.side], n: still[s.side], of: s.brings })) }

/** hot: one side, or two with a comma between, as a line of the rows names them. */
export const warm = (hot, side) => !!hot && hot.split(',').includes(side)

export function makeSix({ sc, tag, outline, words, cards, phone }) {
  const kinds = words.kinds ?? {}, hit = words.hit ?? ((h) => (h.dmg ? `−${h.dmg}` : `${h.stopped} held`))

  /** The eighteen places on her deck, drawn on her, so that they go and turn with her. loads: [{ side, cells, on, fires }] as `see` gives them. */
  function slots(me, loads, { lost = {}, still = {}, hits = {}, hot = null, open = null, over = null, quiet = false } = {}) {
    // A side that fires before they do has nothing left to be hit.
    const p = sc.deck, y = sc.UP + 0.6, out = (s) => (s.early ? 0 : lost[s.side] ?? 0); p.clear()
    loads.forEach((s, i) => {
      const here = me.sides[i].cells.map((c) => sc.g.spin(sub(c, me.at), -me.face)), ready = s.on.filter((c) => !c.fresh && !c.mute).length, full = ready >= here.length, can = open?.has(s.side), aim = over === s.side
      // A side that is told to fire has room again: what is laid there now lies over what will be gone.
      for (let k = 0; k < Math.max(here.length, s.on.length); k++) {
        const c = here[k % here.length], more = k >= here.length, q = s.on[k], gone = q && k >= s.on.length - out(s), tone = q ? cards[q.id]?.tone ?? GOLD : null, at = sc.poly(c, 0.84), ring = (w, color, a, of = at, dash = 0) => { for (let j = 0; j < of.length; j++) p.line([of[j], of[(j + 1) % of.length]], w, color, a, { y: y + 0.4, dash }) }
        if (!q) { if (can) p.poly(at, '#0b111c', 0.42, y); ring(1.5, WHITE, can ? 0.9 : 0.3) }
        else if (q.fresh) { if (!more) p.poly(at, '#0b111c', 0.55, y); p.poly(sc.poly(c, 0.5), tone, 0.95, y + 0.2); ring(2.4, '#9fb2d2', 1, more ? sc.poly(c, 0.5) : at, 7) }
        else { const lit = s.fires ? WHITE : full ? GOLD : YOU; p.poly(at, lit, s.fires ? 0.5 : 0.2, y); ring(3, lit, 1); p.poly(sc.poly(c, 0.52), tone, 0.9, y + 0.2) }
        if (gone) { const of = more ? sc.poly(c, 0.5) : at; p.poly(of, '#5a0713', 0.62, y + 0.5); for (const [a, b] of [[0, 3], [2, 5]]) p.line([of[a], of[b]], 4, HARM, 1, { y: y + 0.8 }) }
        if (!more && (can || aim || warm(hot, s.side))) ring(aim ? 5 : warm(hot, s.side) ? 4 : 2.2, aim || warm(hot, s.side) ? WHITE : YOU, 1)
      }
    })
    p.done(); if (quiet) return
    // Which card a hit takes, on that card: the newest, and before she fires. And while a card is held, where it would be that one.
    if (words.takes) loads.forEach((s, i) => {
      const cells = me.sides[i].cells, n = s.on.length, gone = Math.min(n, out(s))
      // towards the middle of her: outside stands what hits
      const inward = (e, c) => { const [a, b] = sc.g.dirs[(((me.face - i) % 6) + 6) % 6], [x, y] = sc.px(sc.flat(c)), [u, v] = sc.px(sc.flat([c[0] - a, c[1] - b])), n = Math.hypot(u - x, v - y) || 1; e.style.margin = `${((v - y) / n * (phone ? 17 : 28)).toFixed(0)}px 0 0 ${((u - x) / n * (phone ? 32 : 56)).toFixed(0)}px` }
      const c = cells[gone ? (n - 1) % cells.length : Math.min(n, cells.length - 1)]
      if (gone) inward(tag(sc.flat(c), sc.UP, words.takes(gone, s.on.some((q) => !q.fresh && !q.mute)), 'takes'), c)
      else if (hits[s.side] && open?.has(s.side)) inward(tag(sc.flat(c), sc.UP, words.takes(0), 'takes would'), c)
    })
    me.sides.forEach((s, i) => {
      // They fire first, so what a side brings is what is left on it then.
      const on = loads[i].on, all = on.slice(0, Math.max(0, on.length - out(s))).filter((c) => !c.fresh && !c.mute), left = all.length, full = left === s.cells.length
      const n = still[s.side], of = loads[i].brings, ready = on.filter((c) => !c.fresh && !c.mute).length, at = (l) => mid(s.cells.slice(0, Math.min(3, on.indexOf(l.at(-1)) + 1))), is = `brings${loads[i].fires ? ' fires' : ''}`
      // Shot at before it fires: what is left of it, and be it nothing. The crosses alone took the number away. (A player, 2026-12-22.)
      if (words.still && out(s) && n < of) tag(at(on.filter((c) => !c.fresh && !c.mute)), sc.UP, words.still(n, of), is)
      else if (left > 0) tag(at(all), sc.UP, `${n ?? all.reduce((n, c) => n + (c.n ?? 1), 0) * (full ? 2 : 1)}${full ? '<i>full, double</i>' : words.part && on.length >= s.cells.length && ready < s.cells.length && on.every((c) => !c.fresh) ? `<i class="part">${words.part}</i>` : ''}`, is)
      // Gold counts now, dark and dashed counts from next turn, as in Full Side. What a named card will count is only known then.
      on.forEach((c, k) => { const w = cards[c.id], at = s.cells[k % s.cells.length]; if (c.fresh) tag(sc.flat(at), sc.UP, w?.short ? `<i>${esc(w.short)}</i>${c.left ?? ''}` : c.n ?? 1, `waits${w?.short ? ' name' : ''}${k % 2 ? ' odd' : ''}`); else if (w?.short) tag(sc.flat(at), sc.UP, `${esc(w.short)}${c.left ? ` ${c.left}` : ''}`, `fresh name${c.fresh ? '' : ' low'}`) })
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
      const used = still && Object.values(before ?? {}).some((b) => b.includes(s.side)), k = warm(hot, s.side) ? 0.2 : s.fires ? 0.17 : used ? 0.1 : 0; if (!k) return
      const cells = lane(me, i); for (const c of cells) low.poly(sc.poly(c, 0.96), GOLD, k, 0.35)
    })
    const foes = V.foes, end = new Map(), marks = new Map(), over = new Set()
    // The mark of whom she runs over stands on its far side: between it and her stands the red number of its shot, and the mark lay on that. (A player, 2026-12-22.)
    const beyond = (c) => { const a = sc.flat(c), [x, z] = me.cells.map(sc.flat).sort((p, q) => Math.hypot(p[0] - a[0], p[1] - a[1]) - Math.hypot(q[0] - a[0], q[1] - a[1]))[0], d = Math.hypot(a[0] - x, a[1] - z), u = d ? (phone ? 0.95 : 0.6) * sc.S / d : 0; return [a[0] + (a[0] - x) * u, a[1] + (a[1] - z) * u] }
    /** Before the places of a side, as near as can be to a cell of another one. (A player, 2026-12-22: "4 on port stern" lay on the cards of the port bow, and he pressed there.) */
    const outside = (side, cell) => { const i = me.sides.findIndex((s) => s.side === side), [x, z] = sc.flat(cell), at = me.sides[i].cells.map(sc.flat).sort((p, q) => Math.hypot(p[0] - x, p[1] - z) - Math.hypot(q[0] - x, q[1] - z))[0], [a, b] = sc.g.dirs[(((me.face - i) % 6) + 6) % 6], [u, v] = sc.flat([a, b]), [o, p] = sc.flat([0, 0]); return [at[0] + (u - o) * 0.62, at[1] + (v - p) * 0.62] }
    if (t) {
      const ends = new Map([['me', t.after.me], ...[...t.after.foes, ...t.after.small].map((b) => [b.id, b])])
      for (const s of t.shots) {
        if (s.guns) { for (const h of s.hits) marks.set(h.to, h.dmg ? '✕' : h.gate ? (marks.get(h.to) ?? words.gate ?? 'no harm') : `${h.stopped} of ${h.of}`); continue }
        const l = s.lines[0], k = one(s.by); l.cells.forEach((c) => { if (!own.has(String(c))) low.poly(sc.poly(c, 0.9), HARM, 0.34 * k, 0.5) })
        for (const h of s.hits) if (h.to === 'me') { const key = String(h.cell); end.set(key, [...(end.get(key) ?? []), { from: foes.find((b) => b.id === s.by)?.at ?? l.cells[0], h, k }]) }
      }
      // A shot counts for the side it comes at, and it can come down before the places of the next one: then it says which. (A player laid a Shutter on the wrong half, 2026-12-22.)
      for (const all of end.values()) { const n = all.reduce((q, { h }) => q + h.full, 0), twice = all.some(({ h }) => /^(bow|stern)$/.test(h.side)), on = [...new Set(all.map(({ h }) => h.side))], off = !twice && on.length === 1 && !me.sides.find((s) => s.side === on[0]).cells.some((c) => String(c) === String(all[0].h.cell)); const a = sc.flat(all[0].from), b = off ? outside(on[0], all[0].h.cell) : sc.flat(all[0].h.cell), u = off ? 0 : 0.64 * sc.S / (Math.hypot(a[0] - b[0], a[1] - b[1]) || 1); tag([b[0] + (a[0] - b[0]) * u, b[1] + (a[1] - b[1]) * u], sc.UP * 0.7, `${n}${twice ? '<i>double here</i>' : off ? `<i>on ${on[0]}</i>` : ''}`, `strikes${all[0].k < 1 ? ' dim' : ''}`) }
      for (const h of t.bumps) if (h.to === 'me' && h.cell) { over.add(String(h.cell)); tag(beyond(h.cell), 12, `✕ <b>${hit(h)}</b>`, 'hit') }
      if (!still) {
        const lights = new Map(); for (const s of t.shots) for (const h of s.hits) if (h.to === 'me' && (h.dmg || h.guard)) lights.set(h.side, { dmg: (lights.get(h.side)?.dmg ?? 0) + h.dmg, guard: h.guard || lights.get(h.side)?.guard })
        for (const [side, h] of lights) { const s = me.sides.find((q) => q.side === side); tag(sc.flat(s.cells[1]), sc.UP, h.dmg ? `−${h.dmg}` : words.guard ?? 'held', `hit${h.dmg ? '' : ' held'}`) } // on the side it is about: the Tug is still on its way there when this is drawn
        // where everybody goes, and where she will be
        for (const b of [...foes, ...V.small]) {
          const path = t.paths.get(b.id), to = ends.get(b.id), color = b.mine ? YOU : THEM; if (!path || path.length < 2) continue
          const pts = path.map(sc.flat), a = pts.at(-2), z = pts.at(-1); low.line(pts, 2, color, 0.65 * one(b.id), { dash: 9 }); if (to) low.tip(z, Math.atan2(z[1] - a[1], z[0] - a[0]), 13, color, 0.9 * one(b.id))
        }
        const next = ends.get('me'), f = sc.face(next.face), [x, z] = sc.flat(next.at); outline(low, next.cells, WHITE, 0.85, { w: 2.6, wash: 0.05, but: own /* not along the side she has there now: on her hull it is a zigzag */ }); low.tip([x + Math.cos(f) * sc.S * 3.4, z + Math.sin(f) * sc.S * 3.4], f, 26, WHITE, 0.95)
        tag([x + Math.cos(f) * sc.S * 4.3, z + Math.sin(f) * sc.S * 4.3], 0, 'next turn', 'when')
      }
    }
    // her own small ones: what they are, and what they do
    for (const b of V.small) if (b.mine && !b.rides && !b.on) { outline(low, b.cells, YOU, 0.8, { w: 2, wash: 0.12 }); tag(sc.flat(b.at), 0, `${esc(kinds[b.kind]?.name ?? b.kind)}${b.note ? ` <b>${esc(b.note)}</b>` : ''}`, 'size mine') }
    const sits = new Map(V.small.filter((b) => b.on).map((b) => [b.on, b.note]))
    // a name runs to the right of its number: where another foe's number stands there, the name would seem to be that one's too, so only the last of them keeps its name
    const at = new Map(foes.map((b) => [b, sc.px(sc.flat(b.at))])), close = (b) => { const [x, y] = at.get(b); return foes.some((o) => { const [u, v] = at.get(o); return o !== b && Math.abs(v - y) < 21 && (u > x || (u === x && o.id > b.id)) && u - x < 112 }) }
    for (const b of foes) {
      const m = marks.get(b.id), gone = t && !still && t.gone.some((e) => e.id === b.id && (e.why === 'destroyed' || e.why === 'crushed'))
      const up = sc.g.spin(sub(b.at, me.at), -me.face)[1] < 0
      tag(sc.flat(b.at), 0, `<b>${b.hull}</b>${phone || close(b) ? '' : esc(kinds[b.kind]?.name ?? b.kind)}${sits.has(b.id) || b.note ? `<em>${esc(sits.get(b.id) ?? b.note)}</em>` : ''}`, `size${up ? ' up' : ''}${focus && focus !== b.id ? ' dim' : ''}`)
      if (!still && (gone || m) && !(gone && over.has(String(b.at)))) tag(t.gone.some((e) => e.id === b.id && e.why === 'crushed') ? beyond(b.at) : sc.flat(b.at), 16, gone ? '✕' : m, gone ? 'doom' : 'short')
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
    const under = (d.F?.turns[0].bumps ?? []).filter((h) => h.to === 'me' && h.who && h.cell).map((h) => { const [x, y] = at(h.cell); return `<path class="over" d="M${x - 4.5} ${y - 4.5}L${x + 4.5} ${y + 4.5}M${x + 4.5} ${y - 4.5}L${x - 4.5} ${y + 4.5}"/>` }).join('')
    const dots = d.V.foes.map((b) => { let [x, y] = at(b.at); const out = Math.abs(x) > W * u - 6 || Math.abs(y) > T * u - 6; x = Math.max(6 - W * u, Math.min(W * u - 6, x)); y = Math.max(6 - T * u, Math.min(T * u - 6, y)); const n = d.before[b.id]?.length ?? 0; return `<g class="${aims.some((s) => s.by === b.id) ? 'aims ' : ''}${n > 1 ? 'two' : n ? 'one' : 'none'}${out ? ' out' : ''}"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="6.6"/><text x="${x.toFixed(1)}" y="${(y + 3.6).toFixed(1)}">${b.hull}</text></g>` }).join('')
    return `<svg viewBox="${-W * u} ${-T * u} ${2 * W * u} ${2 * T * u}">${lanes}${me.cells.map((c) => hex(c, 'her')).join('')}${me.sides.map((s) => (used.has(s.side) ? s.cells.map((c) => hex(c, 'lit')).join('') : '')).join('')}${lines}${under}${dots}</svg>`
  }
  /** The same in words, what decides first: what she runs over, what hits her in one sum, a foe before two of her sides, and then the rest. Each is one line. */
  function facts(d, D) {
    const t = d.F?.turns[0], name = (kind) => esc(kinds[kind]?.name ?? kind), one = (kind) => `${/^[AEIOU]/.test(name(kind)) ? 'an' : 'a'} ${name(kind)}`, sum = (l) => l.reduce((n, h) => n + h.full, 0), told = new Set(D?.[0] && d.wheel !== null ? D[0].F?.turns[0].bumps.map((h) => h.by) : [])
    // What lies under her at the end of the turn before is told a row earlier, unless this very swing brings her over it.
    const mine = (h) => h.to === 'me' && h.full, bumps = t?.bumps.filter(mine) ?? [], crash = d.wheel === null ? [] : d.crash.filter((h) => !told.has(h.by)), met = bumps.filter((h) => h.who && h.who !== 'torpedo'), run = [...crash, ...met], hits = [...(t?.shots.flatMap((s) => (s.guns ? [] : s.hits.filter(mine))) ?? []), ...bumps.filter((h) => !h.who || h.who === 'torpedo')]
    const at = [...new Set(hits.filter((h) => !h.guard).map((h) => h.side))], aims = new Set(hits.map((h) => h.by)), list = d.V.foes.map((b) => ({ b, on: d.before[b.id] ?? [] })).sort((p, q) => q.on.length - p.on.length || q.b.hull - p.b.hull)
    const who = ({ b, on }) => { const no = d.shut?.[b.id] ?? [], can = on.filter((n) => !no.includes(n)); return `<li class="${can.length > 1 ? 'two' : on.length ? '' : 'none'}"><b>${b.hull}</b>${name(b.kind)}<span>${can.length ? beside(can) : no.length ? 'safe: it points there' : 'before no side'}</span></li>` }
    // a swing that costs nothing: who lies under it and has not hit her
    const all = (d.wheel === null ? t?.events : d.events) ?? [], free = all.filter((e) => e.t === 'hit' && e.by === 'hull' && !all.some((h) => h.to === 'me' && h.who && h.by === e.to)).map((e) => (d.wheel === null ? d.V : D?.[0]?.V)?.foes.find((b) => b.id === e.to)).filter(Boolean)
    // what goes back to those that fired it
    const sent = t?.events.filter((e) => e.t === 'hit' && e.by === 'returnFire') ?? [], falls = sent.filter((e) => e.dmg).length
    const cost = (l) => { const n = l.reduce((q, h) => q + h.dmg, 0); return n ? `<em>−${n}</em>` : '<i>held</i>' }, bare = hits.filter((h) => !h.guard), n = sum(bare)
    // why the same thing costs 1 in one row and 4 in another (a player, 2026-12-22)
    const price = (l) => { const twice = [...new Set(l.map((h) => h.side).filter((n) => /^(bow|stern)$/.test(n)))], out = l.reduce((q, h) => q + (h.out ?? 0), 0), all = [...twice.map((n) => `double at the ${n}`), out && `${out} ${out === 1 ? 'card' : 'cards'} out`].filter(Boolean); return all.length ? `<span>${all.join(', ')}</span>` : '' }
    // Two turns stand in the row of a swing: what lies under her as she swings, and what she comes to in the turn after it. One line for both, and a Safe Swing seemed to cost. (A player, 2026-12-22: "Runs over a Hulk −4" beside "Runs over a Chaser, free".)
    const over = (l, says) => (l.length ? [`<li class="bad">${says} ${l.length > 1 ? `${l.length} things` : one(l[0].who)}${cost(l)}${price(l)}</li>`] : []), first = d.wheel ? 'Swings over' : 'Runs over'
    return { run, hits, aims, falls, harm: [...run, ...hits].reduce((q, h) => q + h.dmg, 0), first: [
      ...over(crash, first), ...(free.length ? [`<li class="two"><div>${first} ${free.length > 1 ? `${free.length} foes` : one(free[0].kind)}, free</div></li>`] : []), ...over(met, d.wheel && (d.free || crash.length || free.length) ? 'Then over' : 'Runs over'),
      ...(hits.length ? [`<li class="bad${sent.length ? ' sent' : ''}"><div>${bare.length ? `${n} ${n === 1 ? 'hit' : 'hits'} on ${at.length > 2 ? `${at.length} sides` : beside(at)}` : words.guard[0].toUpperCase() + words.guard.slice(1)}</div>${bare.length ? cost(bare) : ''}${sent.length ? `<span>${falls ? `wrecks ${falls}` : 'sent back'}</span>` : bare.length && bare.length < hits.length ? `<span>${esc(words.guards?.(sum(hits.filter((h) => h.guard))) ?? words.guard)}</span>` : ''}</li>`] : []),
      ...list.filter((q) => q.on.length).map(who)], rest: list.filter((q) => !q.on.length).map(who) }
  }
  const side = (n, say = n) => `<u data-side="${n}">${say}</u>`
  /** Two sides in as few words as they take, for the rows keep to their width: "port, both sides", "port + starboard stern". */
  const beside = (on) => {
    const [a, b] = on.map((n) => n.split(' ')); if (on.length !== 2 || a.length < 2 || b.length < 2) return on.map((n) => side(n)).join(' + ')
    return a[0] === b[0] ? `<u data-side="${on.join()}">${a[0]}, both sides</u>` : a[1] === b[1] ? `${side(on[0], a[0])} + ${side(on[1])}` : on.map((n) => side(n)).join(' + ')
  }
  const dark = (d) => d.over === 'lost' && d.V.me.hull <= 0, doomed = (D, is = dark) => D?.length > 1 && D.slice(1).every(is)
  /** most: so many lines, and how many more there are. */
  function says(d, most = 99, D = null) {
    if (d.over === 'won') return `<li class="end">${d.events.some((e) => e.t === 'gone' && e.why === 'left') ? 'The last ones run: the fight is won' : 'The fight is won'}</li>`
    // When she is lost whatever the wheel does, that is said once and straight, in the first row; the three below go on showing what comes if she lives (the lead, 2026-12-22: "she stops then" took a player two turns to read).
    const f = facts(d, D), all3 = doomed(D, (q) => q.over === 'lost'), end = dark(d.over ? d : D?.[1] ?? d) ? 'She is lost' : 'The watch ends'
    if (d.over ? d.wheel === null || !all3 : all3 && d.wheel === null) f.first.unshift(`<li class="end">${d.wheel !== null ? end : d.over ? `${end} this turn` : `As things stand, ${end[0].toLowerCase()}${end.slice(1)} next turn`}</li>`, ...(d.over && d.wheel === null && dark(d) && d.F ? ['<li class="none">If she lives:</li>'] : []))
    const all = most === 99 ? [...f.first, ...f.rest] : f.first, more = f.first.length - most
    return all.slice(0, most).join('') + (more > 0 ? `<li class="none">and ${more} more</li>` : '') || '<li class="none">Nobody before her sides</li>'
  }
  const NAMES = { null: 'Next turn', '-1': 'Port', 0: 'Ahead', 1: 'Starboard' }
  /** What comes for certain is told whole without pointing at it: next turn, and the future the wheel is set for now. The two others keep to two lines until they are looked at. */
  function rows(D, { chosen, can, gaze, helm, card }) {
    const small = (d, D) => { const { harm } = facts(d, D), lost = d.wheel === null ? dark(d) || doomed(D) : dark(d) && !doomed(D); return harm || lost ? `<em>${[harm && !(lost && d.over && d.wheel === null) && `−${harm}`, lost && 'lost'].filter(Boolean).join(' ')}</em>` : '' }
    const row = (d, i) => `<div class="deal${d.wheel === null ? ' next' : ''}${chosen === d.wheel ? ' on' : ''}${gaze === i ? ' seen' : ''}" data-deal="${i}" ${d.wheel !== null ? `data-wheel="${d.wheel}"` : ''}><h4>${d.wheel === -1 ? '◄ ' : ''}${NAMES[d.wheel]}${d.wheel === 1 ? ' ►' : ''}${d.wheel !== null && chosen === d.wheel && (d.wheel || card) ? `<span>${card ? esc(card) : 'ordered'}</span>` : ''}${d.wheel === null && helm ? `<span>${esc(helm)}</span>` : ''}${phone ? small(d, D) : ''}</h4>${glyph(d)}${phone ? '' : `<ul>${says(d, d.wheel === null || chosen === d.wheel ? 98 : 2, D)}</ul><ul class="all">${says(d, 99, D)}</ul>`}</div>`
    return `<section class="deals">${phone ? '' : '<h3>Who will stand before her sides</h3>'}${D.slice(0, 1).map(row).join('')}${D.length > 1 ? `<h3>${phone ? (doomed(D) ? 'If she lives' : 'The turn after') : doomed(D) ? 'If she lives, the turn after' : 'The turn after: a card to the wheel turns her'}</h3>${D.slice(1).map((d, i) => row(d, i + 1)).join('')}${can ? '' : ''}` : ''}</section>`
  }
  return { slots, paint, rows, says, lane, NAMES }
}
