// fight.js: a fight in a page: the road (board.js), the numbers on it, the cards, and the hand that moves them. One module; every page mounts this one.
// mountFight(root, o) draws the state it is shown and hands every act out through o.act(action); it never changes the state itself. What it promises before the
// act comes from o.rules.forecast() on the state the act would make, and the turn it plays comes from the events of the act: the same numbers, once.
import { makeBoard, F, pathAt } from './board.js'
import { svg, kindOf, TINT } from './signs.js'
import * as W from './words.js'

const el = (cls, html, parent, tag = 'div') => { const e = document.createElement(tag); e.className = cls; if (html !== undefined) e.innerHTML = html; parent?.append(e); return e }
const RAD = Math.PI / 180, ZERO = { hits: [], n: 0 }

/** every number the end of the turn will show, gathered by the hull it lands on */
export function sums(s, fc) {
  const by = { me: { n: 0, stopped: 0, list: [] } }; for (const f of s.foes) by[f.id] = { n: 0, list: [], end: f.hp }
  for (const e of fc.events) { if (e.t === 'hurt') { by.me.n += e.dmg; by.me.stopped += e.stopped; by.me.list.push(e) } if (e.t === 'hit' && by[e.to]) { by[e.to].n += e.dmg; by[e.to].end = e.hp; by[e.to].list.push(e) } if (e.t === 'yields' && by[e.to]) by[e.to].yields = true }
  return by
}

export function mountFight(root, { rules, act, sound = () => {}, onPlan = () => {}, still = false }) {
  const { K, CARDS, KINDS, SIDES } = rules
  root.classList.add('fight'); const canvas = el('road', undefined, root, 'canvas'), labels = el('labels', '', root), socks = el('socks', '', root), handE = el('hand', '', root), sayE = el('saying', '', root), heldE = el('heldcard', '', root), tipE = el('tip', '', root)
  let W0 = 1, H0 = 1, phone = false, S = null, held = null, over = null, drag = null, hover = null, dirty = false, busy = false, fc = null, seen = null, shown = false, free = [0, 0, 1, 1], put = [], sinkers = [], end = null
  const board = makeBoard(canvas, { rules, phone: Math.min(innerWidth, innerHeight) < 500, still })

  // ------------------------------------------------------------ the state as the hand would leave it
  const actionFor = (h, where) => where === 'helm' ? { kind: 'helm', card: h.card, i: h.i, ...(h.from ? { from: h.from } : {}) } : h.from || !rules.fits(S, h.card, where) ? null : { kind: 'card', card: h.card, i: h.i, side: where }
  const view = () => { if (drag?.to) return rules.step(S, drag.to).state; const a = held && over && actionFor(held, over); return a ? rules.step(S, a).state : S }
  const change = () => { dirty = true; shown = false }
  function redraw() {
    dirty = false; const s = seen = view(); fc = rules.forecast(s); const by = sums(s, fc)
    const more = held && !over && false; const p = board.plan(s, fc, { bright: !!drag, hover, more }); end = p.end; goals(s); label(s, by, p); onPlan(s, fc, by)
  }

  // ------------------------------------------------------------ numbers on the road
  const mark = (cls, x, y, html, { h = 1, dy = 0, dx = 0, rank = 5, id } = {}) => { const e = el('mark ' + cls, html, labels), l = { e, x, y, h, dy, dx, rank, id, live: true }; put.push(l); return l }
  const wipe = () => { labels.textContent = ''; put = [] }
  const fire = (n) => n > 0 ? `<i class="fire">${svg('fire')}${n}</i>` : ''
  const plate = (f, o, live) => { const to = o ? o.end : f.hp, now = `<b>${f.hp}</b>`; return `<span class="plate ${to <= 0 ? 'dead' : ''}">${o && to !== f.hp ? `${now}<u></u><b class="to">${to <= 0 ? svg('wreck') : to}</b>` : now}${o?.yields ? svg('flag') : ''}</span>${fire(f.burn)}` }
  function label(s, by, p) {
    wipe(); const ev = fc.events, mine = ev.find((e) => e.t === 'sail' && e.id === 'me')
    for (const f of s.foes) { const o = by[f.id]; mark('foe' + (hover === f.id ? ' on' : ''), f.x, f.y, plate(f, o), { h: board.high(f.kind), dy: phone ? -9 : -14, rank: 1, id: f.id }) }
    // what each of your honks takes, on the line it flies along
    const g = new Map(); for (const e of ev) if (e.t === 'hit') { const k = e.by === 'me' && !e.wake && e.side && !['crash', 'mine', 'ram'].includes(e.card) ? `${e.to}|${e.at}|${e.side}|${e.answer ? 1 : 0}` : `${e.to}|${e.by}|${e.card ?? e.at}`; if (!g.has(k)) g.set(k, []); g.get(k).push(e) }
    for (const l of g.values()) {
      const e = l[0], f = s.foes.find((q) => q.id === e.to), n = l.reduce((a, q) => a + q.dmg, 0); if (!f) continue
      const own = e.by === 'me' && !e.wake && e.side && !['crash', 'mine'].includes(e.card), a = own ? pathAt(mine.path, mine.of, e.at) : null, at = p.where[f.id] ?? [f.x, f.y], src = e.card === 'fire' ? svg('fire') : e.card === 'crash' || e.card === 'ram' ? svg('wreck') : e.wake || e.card === 'mine' ? svg(e.card === 'mine' ? 'mines' : CARDS[e.card] ? e.card : 'gun') : ''
      const [x, y] = own ? [a[0] + (at[0] - a[0]) * 0.55, a[1] + (at[1] - a[1]) * 0.55] : [at[0], at[1]]
      mark(e.by === 'me' || e.by === 'fire' ? 'mine' : 'theirs', x, y, `${src}−${n}${own && e.m > 1 ? `<i>×${e.m}</i>` : ''}`, { rank: 2, dy: own ? 0 : 20 })
    }
    // what lands on you, by whom
    const h = new Map(); for (const e of ev) if (e.t === 'hurt') { const k = (e.from ?? e.card ?? 'x') + '|' + (e.answer ? 1 : 0); if (!h.has(k)) h.set(k, { n: 0, s: 0, e }); const q = h.get(k); q.n += e.dmg; q.s += e.stopped }
    for (const { n, s: st, e } of h.values()) { const me = e.answer || !e.act ? pathAt(mine.path, mine.of, e.at) : p.end, f = e.from && (e.answer ? s.foes.find((q) => q.id === e.from) : null), b = f ? [f.x, f.y] : e.from && p.ends[e.from] ? p.ends[e.from] : me; mark('hurt' + (n ? '' : ' none'), me[0] + (b[0] - me[0]) * 0.4, me[1] + (b[1] - me[1]) * 0.4, `${n ? '−' + n : ''}${st ? `<i>${svg('plate')}${st}</i>` : ''}`, { rank: 2 }) }
    // what each of the others has loaded, where it will stand when it goes off
    const late = Math.max(0, s.turn - K.LONG + 1), lands = new Set(ev.filter((e) => e.t === 'hurt' && e.from).map((e) => e.from))
    for (const f of s.foes) { const u = KINDS[f.kind].guns[0], e = p.ends[f.id]; if (!u || !e || !f.open || lands.has(f.id) || (f.kind === 'link' && hover !== f.id)) continue; const c = Math.cos(e[2] * RAD), q = Math.sin(e[2] * RAD), o = u.side === 'bow' ? 1.9 : 0; mark('aim', e[0] + c * o, e[1] + q * o, `${u.hit + late}`, { rank: 4 }) }
    for (const d of s.due) { const e = Math.atan2(d.y / K.B, d.x / K.A); mark('late', Math.cos(e) * K.A * 1.03, Math.sin(e) * K.B * 1.03, `${svg('speed')}<b>${d.turn - s.turn}</b>`, { rank: 3 }) }
    if (drag?.kind === 'course' || (s.plan.len !== s.me.len && !held)) mark('speed', p.end[0], p.end[1], `${s.plan.len}${svg('speed')}`, { rank: 6, dy: phone ? 26 : 40 })
    lay()
  }
  /** no number lies on another: hulls first, then harm, then the rest; each takes the nearest free place */
  function lay() {
    const box = held ? [] : SIDES.filter((q) => G[q].X !== undefined).map((q) => [G[q].X, G[q].Y, G[q].offsetWidth, G[q].offsetHeight]), y1 = H0 - (phone ? 84 : 170)
    for (const l of put.sort((a, b) => a.rank - b.rank)) { const [x, y] = board.px(l.x, l.y, l.h), w = l.e.offsetWidth + 2, h = l.e.offsetHeight + 1; let best = null; for (const [a, b] of [[0, 0], [0, -1], [0, 1], [1, 0], [-1, 0], [0.8, -1], [-0.8, -1], [0.8, 1], [-0.8, 1], [0, -2], [0, 2], [1.6, 0], [-1.6, 0], [0, -3], [0, 3]]) { const X = Math.max(w / 2 + 4, Math.min(W0 - w / 2 - 4, x + l.dx + a * w)), Y = Math.max(h / 2 + 4, Math.min(y1, y + l.dy + b * h)); if (!box.some((q) => Math.abs(q[0] - X) < (q[2] + w) / 2 && Math.abs(q[1] - Y) < (q[3] + h) / 2)) { best = [X, Y]; break } } best ??= [x + l.dx, y + l.dy]; box.push([...best, w, h]); l.ox = best[0] - x; l.oy = best[1] - y; stand(l) }
  }
  const stand = (l) => { const [x, y] = board.px(l.x, l.y, l.h); l.e.style.translate = `calc(-50% + ${(x + (l.ox ?? l.dx)).toFixed(1)}px) calc(-50% + ${(y + (l.oy ?? l.dy)).toFixed(1)}px)` }

  // ------------------------------------------------------------ the places a card can go: her four sides, and her wheel
  const ALL = [...SIDES, 'helm'], G = {}
  const dirs = (r) => { const [x, y, h] = [r.x, r.y, r.h], [a, b] = board.px(x, y, 1), o = {}; for (const [side, d] of [['bow', 0], ['starboard', 90], ['stern', 180], ['port', -90]]) { const t = (h + d) * RAD, [c, e] = board.px(x + Math.cos(t), y + Math.sin(t), 1), l = Math.hypot(c - a, e - b) || 1; o[side] = [(c - a) / l, (e - b) / l, l] } return [a, b, o] }
  for (const side of ALL) { G[side] = el('goal ' + side, '', socks, 'button'); G[side].setAttribute('aria-label', W.SIDE[side]); G[side].dataset.side = side }
  const chip = (c, extra = '') => { const [bg, ink] = TINT[kindOf(CARDS[c])]; return `<span class="chip" style="--c:${bg};--i:${ink}">${svg(c)}${extra}</span>` }
  function goals(s) {
    const me = board.recs.me; if (!me) return
    const [a, b, d] = dirs(me), sz = phone ? 44 : 54, far = phone ? 20 : 26; let cx = a, cy = b
    if (held) { const m = sz * 1.75; cx = Math.max(m, Math.min(W0 - m, a)); cy = Math.max(m, Math.min(H0 - m, b)) }
    socks.classList.toggle('open', !!held); socks.classList.toggle('hide', busy)
    for (const side of ALL) {
      const e = G[side], loads = side === 'helm' ? [] : s.ports[side], v = side === 'helm' ? [0, 0] : d[side], long = side === 'bow' || side === 'stern', half = (long ? 1.25 : 0.42) * (side === 'helm' ? 0 : v[2]), w = Math.max(1, rules.room(s, side === 'helm' ? 'port' : side))
      const r = side === 'helm' ? 0 : held ? Math.max(sz * 1.08, half + sz * 0.5) : half + (long ? (phone ? 13 : 17) : (phone ? 14 : 19))
      const ok = held && (side === 'helm' || actionFor(held, side)), x = cx + v[0] * r, y = cy + v[1] * r
      e.className = `goal ${side}${held ? (ok ? ' ok' : ' no') : ''}${over === side ? ' over' : ''}${loads.length ? ' has' : ''}`; e.style.translate = `calc(-50% + ${x.toFixed(1)}px) calc(-50% + ${y.toFixed(1)}px)`; e.X = x; e.Y = y; e.tabIndex = held && ok ? 0 : -1
      const n = side === 'helm' ? 0 : rules.room(s, side) - rules.used(s, side)
      e.innerHTML = side === 'helm' ? (held ? `${svg('helm')}<em>${W.atWheel(CARDS[held.card], K)}</em>` : '') : loads.map((l, i) => `<span class="load${l.old ? ' old' : ''}" data-i="${i}">${chip(l.c, l.g ? `<em>${l.g}</em>` : l.w ? `<em>+${l.w * CARDS[l.c].wait}</em>` : '')}</span>`).join('') + '<span class="slot"></span>'.repeat(Math.max(0, n))
      const t = Math.atan2(v[1], v[0]) / RAD; e.style.setProperty('--run', long ? 'column' : Math.abs(v[0]) > Math.abs(v[1]) ? 'column' : 'row')
    }
  }

  // ------------------------------------------------------------ the hand
  const cardHTML = (c) => { const d = CARDS[c], [bg, ink] = TINT[kindOf(d)], n = W.big(d); return `<span class="sign" style="--c:${bg};--i:${ink}">${svg(c)}${n !== '' ? `<b class="${String(n).length > 2 ? 'wide' : ''}">${n}</b>` : ''}</span><span class="name">${W.cardName(c)}</span><span class="text">${W.cardText(c, d)}</span><span class="wheel" title="${W.wheelText(d, K)}">${svg('helm')}${W.atWheel(d, K)}</span>` }
  function hand(deal) {
    handE.textContent = ''; const n = S.hand.length, mid = (n - 1) / 2
    S.hand.forEach((c, i) => { const e = el('card', cardHTML(c), handE, 'button'); e.dataset.i = i; e.dataset.card = c; e.style.setProperty('--t', i - mid); e.setAttribute('aria-label', `${W.cardName(c)}. ${W.cardText(c, CARDS[c])} ${W.wheelText(CARDS[c], K)}`); if (deal) e.style.animation = `deal .3s ${i * 0.05}s backwards` })
    const room = Math.min(W0 - (phone ? 330 : 620), n * (phone ? 78 : 132)); handE.style.setProperty('--w', Math.max(phone ? 44 : 60, room / Math.max(1, n)) + 'px')
  }
  const lift = () => { for (const e of handE.children) e.classList.toggle('up', !!held && !held.from && +e.dataset.i === held.i); handE.classList.toggle('dim', !!held); if (held && phone) { sayE.innerHTML = `<b>${W.cardName(held.card)}</b> ${W.cardText(held.card, CARDS[held.card])} <i>${svg('helm')}${W.atWheel(CARDS[held.card], K)}</i>`; sayE.classList.add('on') } else sayE.classList.remove('on') }
  function take(v, h) { tip(); held = { ...h, x0: v?.clientX, y0: v?.clientY, moving: false, down: !!v }; over = null; hover = null; heldE.innerHTML = chip(h.card); heldE.classList.remove('on'); sound('pick'); lift(); change() }
  function letGo() { held = null; over = null; heldE.classList.remove('on'); lift(); change() }
  function drop() { const a = held && over && actionFor(held, over); held = null; over = null; heldE.classList.remove('on'); lift(); if (a) { sound(a.kind === 'helm' ? 'wheel' : 'load'); act(a) } else change() }
  const goalAt = (x, y) => { let best = null, bd = phone ? 34 : 44; for (const s of ALL) if (G[s].classList.contains('ok')) { const d = Math.hypot(G[s].X - x, G[s].Y - y); if (d < bd) { bd = d; best = s } } return best }

  // ------------------------------------------------------------ the course under the hand
  function steer(sx, sy) { // the legal end nearest to the finger
    const [x, y] = board.at(sx, sy), r = rules.reach(S); let best = null, bd = 1e9
    for (let l = r.lo; l <= r.hi + 1e-6; l += 0.5) { const m = Math.min(270, rules.most(S, l)); for (let t = -m; t <= m; t += 5) { const e = rules.endOf(S, l, t), d = Math.hypot(e.x - x, e.y - y); if (d < bd - 1e-6 || (Math.abs(d - bd) < 1e-6 && Math.abs(t) < Math.abs(best.turn))) { bd = d; best = { kind: 'move', len: l, turn: t } } } }
    return best
  }
  const swingTo = (sx, sy) => { const [x, y] = board.at(sx, sy), e = rules.endOf(S, S.plan.len, S.plan.turn); let w = Math.atan2(y - e.y, x - e.x) / RAD - e.h; w = ((w + 540) % 360 + 360) % 360 - 180; return { kind: 'move', swing: Math.round(w / 5) * 5 } }
  const foeAt = (x, y) => { let best = null, bd = phone ? 30 : 42; for (const f of S.foes) { const [a, b] = board.px(f.x, f.y, 1.4), d = Math.hypot(a - x, b - y); if (d < bd) { bd = d; best = f.id } } return best }
  const nose = () => { if (!end || !S.helm.skid) return null; const [x, y, h] = end; return board.px(x + Math.cos(h * RAD) * 2.4, y + Math.sin(h * RAD) * 2.4, 0.4) }
  const same = (a, b) => a && b && a.len === b.len && a.turn === b.turn && a.swing === b.swing

  // ------------------------------------------------------------ what a hull is told when it is looked at: the sum, worked out
  function tip(html, x, y) { if (!html) { tipE.classList.remove('on'); return } tipE.innerHTML = html; tipE.classList.add('on'); const w = tipE.offsetWidth, h = tipE.offsetHeight; tipE.style.transform = `translate(${Math.max(6, Math.min(W0 - w - 6, x + 26 + w > W0 ? x - w - 26 : x + 26))}px,${Math.max(6, Math.min(H0 - h - 6, y - h / 2))}px)` }
  const from = (e) => W.FROM[e.card] ?? (CARDS[e.card] ? W.cardName(e.card) : e.by && e.by !== 'me' && e.by !== 'fire' ? W.DRIVER[S.foes.find((f) => f.id === e.by)?.kind]?.[0] ?? '' : '')
  function foeTip(id, x, y) {
    const s = seen, f = s?.foes.find((q) => q.id === id); if (!f) return tip(); const o = sums(s, fc)[id], k = KINDS[f.kind], rows = o.list.map((e) => { const m = [e.close && 'door to door', e.rake && 'along its length', e.tar && 'booted'].filter(Boolean); return `<tr><td>${from(e)}</td><td>${m.length && e.m > 1 ? `${e.dmg / e.m} ${m.map((q) => `<i>×2 ${q}</i>`).join(' ')}` : ''}</td><th>−${e.dmg}</th></tr>` }).join('')
    tip(`<h4>${W.DRIVER[f.kind][0]} <b>${f.hp}</b></h4><p>${W.DRIVER[f.kind][1]}${f.open ? '' : ' Its horns are in this turn.'}</p>${f.burn ? `<p class="fire">${svg('fire')} Fire ${f.burn}: that much when it sets off, then one less.</p>` : ''}${rows ? `<table>${rows}</table>` : ''}`, x, y)
  }

  // ------------------------------------------------------------ fingers, mouse and keys
  const xy = (v) => { const r = root.getBoundingClientRect(); return [v.clientX - r.left, v.clientY - r.top] }
  root.addEventListener('pointerdown', (v) => {
    if (v.button) return; const [x, y] = xy(v); if (v.target.closest('[data-ui]')) return
    if (busy) { board.hurry(); return } if (!S) return
    const card = v.target.closest('.card'), load = v.target.closest('.load.old'); try { root.setPointerCapture(v.pointerId) } catch { /* a made-up pointer */ }
    if (held && !held.down) { over = goalAt(x, y); if (over) return drop(); if (card && !held.from && +card.dataset.i === held.i) return letGo(); if (!card) return letGo() }
    if (card) { v.preventDefault(); return take({ clientX: x, clientY: y }, { card: card.dataset.card, i: +card.dataset.i }) }
    if (load) { const side = load.parentNode.dataset.side, i = +load.dataset.i; return take({ clientX: x, clientY: y }, { card: S.ports[side][i].c, i, from: side }) }
    if (v.target !== canvas && !v.target.closest('.labels,.socks')) return
    const n = nose(), f = foeAt(x, y); tip(); drag = { kind: n && Math.hypot(n[0] - x, n[1] - y) < 32 ? 'swing' : 'course', x0: x, y0: y, foe: f, moved: false, to: null }
  })
  root.addEventListener('pointermove', (v) => {
    const [x, y] = xy(v); if (busy || !S) return
    if (held) { if (held.down && !held.moving && Math.hypot(x - held.x0, y - held.y0) > 7) { held.moving = true; heldE.classList.add('on') } const o = goalAt(x, y); if (held.moving) heldE.style.transform = `translate(-50%,-50%) translate(${x}px,${y - (v.pointerType === 'touch' ? 44 : 0)}px)`; if (o !== over && (held.moving || !held.down)) { over = o; if (o) sound('tick'); change() } return }
    if (drag) { if (!drag.moved && Math.hypot(x - drag.x0, y - drag.y0) < 6) return; drag.moved = true; const to = drag.kind === 'swing' ? swingTo(x, y) : steer(x, y); if (!same(to, drag.to)) { drag.to = to; sound('tick'); change() } return }
    if (v.pointerType === 'touch') return
    const f = v.target === canvas || v.target.closest('.labels') ? foeAt(x, y) : null; if (f !== hover) { hover = f; if (f) foeTip(f, x, y); else tip(); change() }
    canvas.style.cursor = f ? 'help' : 'grab'
  })
  const up = (v) => {
    const [x, y] = xy(v); if (held?.down) { held.down = false; if (held.moving) { over = goalAt(x, y); drop() } return }
    if (!drag) return; const d = drag; drag = null
    if (!d.moved && d.foe) { hover = hover === d.foe && tipE.classList.contains('on') ? null : d.foe; if (hover) foeTip(hover, x, y); else tip(); change(); return }
    if (!d.moved) { hover = null; d.to = steer(x, y) }
    if (d.to && (d.to.swing !== undefined ? d.to.swing !== S.plan.swing : d.to.len !== S.plan.len || d.to.turn !== S.plan.turn)) { sound('wheel'); act(d.to) } else change()
  }
  root.addEventListener('pointerup', up); root.addEventListener('pointercancel', () => { drag = null; if (held) letGo(); change() }); root.addEventListener('contextmenu', (v) => v.preventDefault())
  /** keys: 1 to 9 pick a card, then an arrow for the side or space for the wheel. With no card in hand the arrows steer. True when it was used */
  function key(k) {
    if (busy) { board.hurry(); return true } if (!S) return false; const n = +k; if (n >= 1 && n <= S.hand.length) { if (held && held.i === n - 1) letGo(); else take(null, { card: S.hand[n - 1], i: n - 1 }); return true }
    if (k === 'Escape' && held) { letGo(); return true } const w = { ArrowUp: 'up', w: 'up', ArrowDown: 'down', s: 'down', ArrowLeft: 'left', a: 'left', ArrowRight: 'right', d: 'right' }[k]
    if (held) { if (k === ' ' || k === 'h') over = 'helm'; else if (w) over = { up: 'bow', down: 'stern', left: 'port', right: 'starboard' }[w]; else return false; if (actionFor(held, over)) drop(); else { over = null; sound('no') } return true }
    if (w) { const r = { up: [0.5, 0], down: [-0.5, 0], left: [0, -5], right: [0, 5] }[w], c = rules.clamp(S, S.plan.len + r[0], S.plan.turn + r[1]); if (c.len !== S.plan.len || c.turn !== S.plan.turn) act({ kind: 'move', ...c }); return true }
    return false
  }

  // ------------------------------------------------------------ the turn as it plays
  function play(was, events, next, done, quick = 1) {
    busy = true; tip(); wipe(); held = drag = hover = over = null; lift(); goals(was); root.classList.add('playing')
    const P = {}; for (const f of was.foes) P[f.id] = Object.assign(mark('foe', f.x, f.y, plate(f), { h: board.high(f.kind), dy: phone ? -9 : -14, id: f.id }), { f: { ...f } })
    const again = (id) => { const l = P[id]; if (l) l.e.innerHTML = plate(l.f) }
    board.play(was, events, next, {
      pop(x, y, n, who, m) { const l = mark(who === 'you' ? 'mine pop' : 'theirs pop', x, y, `−${n}${m > 1 ? `<i>×${m}</i>` : ''}`, { h: 3, dy: phone ? 4 : 10 }); stand(l); sinkers.push({ l, t: 0 }) },
      hp(id, hp) { const l = P[id]; if (!l) return; l.f.hp = hp; if (hp <= 0) { l.e.remove(); l.live = false } else again(id) },
      burn(id, b) { const l = P[id]; if (l) { l.f.burn = b; again(id) } },
      flag(id) { const l = P[id]; if (l && l.live) l.e.innerHTML = `<span class="plate gave">${svg('flag')}</span>` },
      mine(hp, e, x, y) { const l = mark('hurt pop' + (e.dmg ? '' : ' none'), x, y, `${e.dmg ? '−' + e.dmg : ''}${e.stopped ? `<i>${svg('plate')}${e.stopped}</i>` : ''}`, { h: 3 }); stand(l); sinkers.push({ l, t: 0 }); onHull(hp) },
      sound, done(s) { busy = false; root.classList.remove('playing'); wipe(); done(s) },
    }, quick)
    P_ = P
  }
  let P_ = {}, onHull = () => {}

  // ------------------------------------------------------------ time
  let last = 0, slow = 0, frames = 0
  function tick(dt) { // dt seconds
    if (!S) return; if (dirty) redraw(); board.tick(dt)
    if (busy) { for (const id in P_) { const l = P_[id], at = l.live && board.place(id); if (at) { l.x = at[0]; l.y = at[1]; stand(l) } } }
    for (const q of sinkers) { q.t += dt; const k = q.t / 1.25; q.l.oy = (q.l.dy ?? 0) - 26 * Math.sqrt(Math.min(1, k)); q.l.e.style.opacity = k > 0.7 ? Math.max(0, (1 - k) / 0.3) : 1; stand(q.l); if (k >= 1) { q.l.e.remove(); q.dead = 1 } } sinkers = sinkers.filter((q) => !q.dead)
  }
  function frame(now) { if (gone) return; requestAnimationFrame(frame); const dt = Math.min(0.1, (now - last) / 1000 || 0.016); last = now; if (still && shown) return; tick(dt); if (S) { board.render(); shown = true } if (!still && ++frames > 20) { slow = slow * 0.95 + dt * 0.05; if (slow > 0.026 && frames > 90) { board.slower(); frames = 40; slow = 0.016 } } }
  let gone = false; requestAnimationFrame(frame)
  function resize() { const r = root.getBoundingClientRect(); W0 = Math.max(1, r.width); H0 = Math.max(1, r.height); phone = Math.min(W0, H0) < 500; root.classList.toggle('phone', phone); free = phone ? [W0 * 0.03, 16, W0 * 0.97, H0 - 74] : [W0 * 0.015, 52, W0 * 0.985, H0 - 168]; board.resize(W0, H0, free); if (S) { hand(); change() } shown = false }
  const ro = new ResizeObserver(resize); ro.observe(root)
  return {
    /** stand this state on the road. where: which road; fresh: a new fight */
    show(s, { where, fresh, deal } = {}) { S = s; if (where) board.setAct(where); if (W0 <= 1) resize(); if (fresh || !board.recs.me || deal) board.dress(s, fresh); held = over = drag = null; lift(); hand(deal || fresh); redraw(); shown = false },
    play, key, hurry: () => board.hurry(), get busy() { return busy }, set onHull(f) { onHull = f }, resize, board, letGo, get held() { return held },
    /** for a hand without a clock: let this many seconds go by, then draw */
    step: tick, run(sec, step = 0.05) { for (let t = 0; t < sec; t += step) tick(step); board.render() }, goal: (s) => [G[s].X, G[s].Y], px: board.px,
    dispose() { gone = true; ro.disconnect(); board.dispose(); root.textContent = '' },
  }
}
