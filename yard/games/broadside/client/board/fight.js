// fight.js: a fight in a page: the road (scene.js), the numbers on it, and the hand that loads the sides and draws the course. The cards themselves are the page's own.
// mountFight() draws the state it is shown and hands every act out as a key, o.act(key); it never changes the state itself. What it promises before the act comes from
// rules.forecast() on the state the act would make, and the turn it plays comes from the events of the act: the same numbers, once.
import { makeBoard, pathAt } from './scene.js'
import { STYLE } from './style.js'

const RAD = Math.PI / 180, DULL = ['crash', 'mine', 'ram', 'spark', 'tank']
const el = (cls, html, parent) => { const e = document.createElement('div'); e.className = cls; if (html !== undefined) e.innerHTML = html; parent?.append(e); return e }

const FINGER = '<svg viewBox="0 0 48 56"><path d="M17 4c3 0 5 2 5 5v13l15 3c4 1 6 4 6 8l-2 13c-1 4-4 7-8 7H21c-3 0-5-1-7-3L4 36c-3-4 1-8 5-6l4 3V9c0-3 1-5 4-5Z" fill="#fff" stroke="#22104a" stroke-width="3.4" stroke-linejoin="round"/></svg>'
/** every number the end of the turn will show, gathered by the hull it lands on */
export function sums(s, fc) {
  const by = { me: { n: 0, stopped: 0, list: [] } }; for (const f of s.foes) by[f.id] = { n: 0, list: [], end: f.hp }
  for (const e of fc.events) { if (e.t === 'hurt') { by.me.n += e.dmg; by.me.stopped += e.stopped; by.me.list.push(e) } if (e.t === 'hit' && by[e.to]) { by[e.to].n += e.dmg; by[e.to].end = e.hp; by[e.to].list.push(e) } if (e.t === 'yields' && by[e.to]) by[e.to].yields = true }
  return by
}

/**
 * root: the page's box, over the canvas, which fills the window. o: { rules, act(key), clock(), svg(name), card(s, uid), name(kind), words, sound(name, what), onPlan(s, fc, sums) }.
 * The page draws the hand itself, each card an element with data-uid, inside root.
 */
export function mountFight(root, canvas, o) {
  const { rules, svg, words: W } = o, { K, SIDES } = rules, sound = o.sound ?? (() => {})
  if (!document.getElementById('bf-css')) { const at = document.createElement('style'); at.id = 'bf-css'; at.textContent = STYLE; document.head.append(at) }
  const labels = el('bf-labels', '', root), socks = el('bf-socks', '', root), heldE = el('bf-held', '', root), tipE = el('bf-tip', '', root), clipE = el('bf-clip', '', root), signsE = el('bf-signs', '', root), fingerE = el('bf-finger', FINGER, root)
  let at = { w: 1, h: 1, k: 1, x: 0, y: 0, phone: false, low: 0 }, S = null, held = null, over = null, drag = null, hover = null, dirty = false, busy = false, fc = null, seen = null, put = [], sinkers = [], end = null, aimed = new Set(), P_ = {}
  const board = makeBoard(canvas, { rules, phone: o.phone, still: o.still, calm: o.calm }), px = (x, y, h) => { const [a, b] = board.px(x, y, h); return [(a - at.x) / at.k, (b - at.y) / at.k] }, road = (x, y) => board.at(x * at.k + at.x, y * at.k + at.y)
  const card = (uid) => o.card(S, uid), kitOf = (uid) => rules.kitOf(S, uid), after = (key) => { const a = rules.read(S, key); return a && rules.step(S, a).state }

  // ------------------------------------------------------------ the state as the hand would leave it
  const keyFor = (h, where) => where === 'helm' ? (h.from ? `unload:${h.from}:${h.i}` : rules.steers(S, h.uid) ? `helm:${h.uid}` : null) : h.from || !rules.fits(S, h.uid, where) ? null : `load:${h.uid}:${where}`
  const view = () => { const key = drag?.to ? drag.to.key : held && over && keyFor(held, over); return (key && after(key)) || S }
  const change = () => { dirty = true }
  function redraw() {
    dirty = false; const s = seen = view(); fc = rules.forecast(s); const by = sums(s, fc), aims = rules.aims(s)
    const p = board.plan(s, fc, { bright: !!drag, hover, aims }); end = p.end; goals(s); label(s, by, p, aims); clip(s, fc.events.some((e) => e.t === 'test' && e.done)); hint(); o.onPlan?.(s, fc, by)
  }

  // ------------------------------------------------------------ the examiner's clipboard, and what stands for the whole fight
  const pays = (s) => { const p = o.pay(s); return `${svg(p.pic)}${p.n}` }, pips = (s) => '<u></u>'.repeat(Math.max(0, s.item.last - s.turn + 1))
  /** which of your sides must pass: your ship from above, driving up, that side lit */
  const SHIP = (left) => `<svg viewBox="0 0 48 48"><path d="M24 2C31 9 34 16 34 24V40Q34 45 29 45H19Q14 45 14 40V24C14 16 17 9 24 2Z" fill="none" stroke="currentColor" stroke-width="4"/><path d="M${left ? '11 14V42H2V14' : '37 14V42H46V14'}Z" fill="#ffe03c"/></svg>`
  function clip(s, yes) {
    const i = s.item, a = rules.asks(s), done = i.done === 'open' ? (yes ? ' sure' : '') : i.done === 'yes' ? ' yes' : ' no'
    clipE.className = 'bf-clip' + done; clipE.innerHTML = `<b>${i.kind === 'pass' ? SHIP(i.side === 'port') : ''}<span>${a.what}</span></b><p><i>${pays(s)}</i>${i.done === 'open' ? `<span class="bf-pips" title="${a.by}">${pips(s)}</span>` : ''}</p>${i.done === 'open' ? '' : `<em>${svg(i.done === 'yes' ? 'tick' : 'close')}</em>`}`
    signsE.innerHTML = [['hit', s.drill, 'drill'], ['blast', s.pile, 'pile'], ['bumper', s.skin, 'skin'], ['bumper', s.saved, 'saved']].filter((q) => q[1]).map(([pic, n, k]) => `<span class="${k}" title="${W.signs[k](n)}">${svg(pic)}${k === 'skin' ? '' : '+'}${n}${k === 'saved' ? svg('hit') : ''}</span>`).join('')
  }

  // ------------------------------------------------------------ numbers on the road
  const mark = (cls, x, y, html, { h = 1, dy = 0, dx = 0, rank = 5, id, hue } = {}) => { const e = el('bf-mark bf-' + cls, html, labels), l = { e, x, y, h, dy, dx, rank, id, live: true }; if (hue) e.style.setProperty('--hue', hue); put.push(l); return l }
  const wipe = () => { labels.textContent = ''; put = []; sinkers = [] }
  const fire = (n) => n > 0 ? `<i class="bf-fire">${svg('flame')}${n}</i>` : ''
  const plate = (f, q) => { const to = q ? q.end : f.hp, now = `<b>${f.hp}</b>`; return `<span class="bf-plate${to <= 0 ? ' dead' : ''}">${q && to !== f.hp ? `${now}<u></u><b class="to">${to <= 0 ? svg('blast') : to}</b>` : now}${q?.yields ? svg('flag') : ''}</span>${fire(f.burn)}${f.has ? `<i class="bf-has">${svg(card(f.has).pic)}${card(f.has).name ?? ''}</i>` : ''}` }
  const plateAt = (f) => ({ h: board.high(f.kind), dy: at.phone ? -9 : -14, rank: 1, id: f.id, hue: board.hue(f.id) })
  function label(s, by, p, aims) {
    wipe(); const ev = fc.events, mine = ev.find((e) => e.t === 'sail' && e.id === 'me'), foe = (id) => s.foes.find((q) => q.id === id), sailOf = (id) => ev.find((e) => e.t === 'sail' && e.id === id)
    // It aims at where you end, so it is hit double: a yellow sign on its plate, there as long as it is true
    for (const f of s.foes) { const x = (aims.has(f.id) ? K.AIMS : 1) * (f.tar === s.turn ? f.tarBy ?? 2 : 1); mark('foe' + (hover === f.id ? ' on' : ''), f.x, f.y, (x > 1 ? `<i class="bf-twice${aimed.has(f.id) ? '' : ' new'}"><span>×${x}</span></i>` : '') + plate(f, by[f.id]), plateAt(f)) } aimed = new Set(s.foes.filter((f) => aims.has(f.id) || f.tar === s.turn).map((f) => f.id))
    if (s.item.done === 'open') { const i = s.item, f = i.kind === 'pass' ? foe(i.who) : null, yes = ev.some((e) => e.t === 'test' && e.done), k = f ? 0 : i.kind === 'spot' ? K.SPOT : 0.5 + Math.abs(rules.endsOf(i, i.kind === 'cones' ? K.CONES : K.LINE)[1] - i.y); if (i.kind !== 'pass' || f) mark('test' + (yes ? ' sure' : ''), f ? f.x : i.x, f ? f.y : i.y - k, `${f ? SHIP(i.side === 'port') : ''}${yes ? svg('tick') : ''}${pays(s)}<span class="bf-pips">${pips(s)}</span>`, { rank: 1.5, dy: f ? (at.phone ? 24 : 42) : -(at.phone ? 8 : 12), h: 0.2 }) }
    // what each honk of yours takes, on the line it flies along; what the road and the others take, where they stand then
    const g = new Map(); for (const e of ev) if (e.t === 'hit') { const own = e.by === 'me' && !e.wake && e.side && !DULL.includes(e.card), k = own ? `${e.to}|${e.at}|${e.side}|${e.answer ?? 0}|${e.again ?? 0}` : `${e.to}|${e.by}|${DULL.includes(e.card) || e.card === 'fire' ? e.card : e.wake ? 'wake' : e.at}`; if (!g.has(k)) g.set(k, { own, l: [] }); g.get(k).l.push(e) }
    for (const { own, l } of g.values()) {
      const e = l[0], f = foe(e.to), n = l.reduce((a, q) => a + q.dmg, 0); if (!f || !mine) continue; const go = sailOf(f.id), b = own && !e.act ? [f.x, f.y] : (e.act && go && e.card !== 'fire' ? (go.act === e.act ? pathAt(go.path, go.of, e.at ?? 1) : go.act < e.act ? p.ends[f.id] : p.where[f.id]) : p.where[f.id]) ?? [f.x, f.y]
      const a = own ? (e.act ? p.end : pathAt(mine.path, mine.of, e.at)) : null, src = e.card === 'fire' || e.card === 'spark' ? 'flame' : e.card === 'crash' || e.card === 'ram' || e.card === 'tank' ? 'blast' : e.card === 'mine' ? 'cone' : e.wake ? card(e.card).pic : null, [x, y] = own ? [a[0] + (b[0] - a[0]) * 0.55, a[1] + (b[1] - a[1]) * 0.55] : b
      mark(e.by === 'me' || e.by === 'fire' ? 'mine' : 'theirs', x, y, `${src ? svg(src) : ''}−${n}${own && e.m > 1 ? `<i>×${e.m}</i>` : ''}`, { rank: 2, dy: own ? 0 : 20 })
    }
    // what lands on you, by whom
    const h = new Map(); for (const e of ev) if (e.t === 'hurt') { const k = (e.from ?? e.card ?? 'x') + '|' + (e.answer ? 1 : 0); if (!h.has(k)) h.set(k, { n: 0, s: 0, e }); const q = h.get(k); q.n += e.dmg; q.s += e.stopped }
    if (mine) for (const { n, s: st, e } of h.values()) { const me = e.answer || !e.act ? pathAt(mine.path, mine.of, e.at ?? 0) : p.stood.get(e) ?? p.end, f = e.from && e.answer ? foe(e.from) : null, b = f ? [f.x, f.y] : (e.from && p.ends[e.from]) || me; mark('hurt' + (n ? '' : ' none'), me[0] + (b[0] - me[0]) * 0.4, me[1] + (b[1] - me[1]) * 0.4, `${n ? '−' + n : ''}${st ? `<i>${svg('bumper')}${st}</i>` : ''}`, { rank: 2 }) }
    if (ev.some((e) => e.t === 'stop' && e.to === 'me')) mark('slow', p.end[0], p.end[1], `${svg('brake')}${K.SLOW}`, { rank: 2, dy: at.phone ? 20 : 34 })
    for (const e of ev) if (e.t === 'takes' || (e.t === 'leaves' && e.card)) { const at = p.ends[e.to] ?? p.end, c = card(e.card); mark('has' + (e.t === 'leaves' ? ' gone' : ''), at[0], at[1], `${svg(c.pic)}${c.name ?? ''}`, { rank: 2, dy: 22 }) }
    // what each of the others would do, where it will stand when it honks, if it lands on nobody
    const lands = new Set(ev.filter((e) => e.t === 'hurt' && e.from).map((e) => e.from))
    for (const f of s.foes) { const u = rules.kindOf(f).guns[0], e = p.ends[f.id]; if (!u || !e || !f.open || f.has || lands.has(f.id) || (rules.kindOf(f).chain && f !== s.foes.find((q) => rules.kindOf(q).chain) && hover !== f.id)) continue; const c = Math.cos(e[2] * RAD), q = Math.sin(e[2] * RAD), out = u.side === 'bow' ? 1.9 : u.side === 'stern' ? -1.9 : 0; mark('aim', e[0] + c * out, e[1] + q * out, rules.kindOf(f).plow ? svg('shove') : `${rules.bite(s, u)}`, { rank: 4, hue: board.hue(f.id) }) }
    for (const d of s.due) { const e = Math.atan2(d.y / K.B, d.x / K.A); mark('late', Math.cos(e) * K.A * 1.03, Math.sin(e) * K.B * 1.03, `${svg('clock')}<b>${d.turn - s.turn}</b>`, { rank: 3, hue: board.hue(d.id) }) }
    if (drag?.kind === 'course' || (s.plan.len !== s.me.len && !held)) mark('speed', p.end[0], p.end[1], `${s.plan.len}${svg('speed')}`, { rank: 6, dy: at.phone ? 26 : 40 })
    lay()
  }
  /** no number lies on another: hulls first, then harm, then the rest; each takes the nearest free place, and what finds none is only said by the paint */
  const NEAR = [[0, 0], [0, -1], [0, 1], [1, 0], [-1, 0], [0.8, -1], [-0.8, -1], [0.8, 1], [-0.8, 1], [0, -2], [0, 2], [1.6, 0], [-1.6, 0], [0, -3], [0, 3]]
  function lay() {
    const box = held ? [] : SIDES.filter((q) => G[q].X !== undefined).map((q) => [G[q].X, G[q].Y, G[q].offsetWidth, G[q].offsetHeight]), y0 = at.free[1], y1 = at.free[3]
    for (const l of put.sort((a, b) => a.rank - b.rank)) { const [x, y] = px(l.x, l.y, l.h), w = l.e.offsetWidth + 2, h = l.e.offsetHeight + 1; let best = null; for (const [a, b] of NEAR) { const X = Math.max(w / 2 + 4, Math.min(at.w - w / 2 - 4, x + l.dx + a * w)), Y = Math.max(y0 + h / 2 + 2, Math.min(y1, y + l.dy + b * h)); if (!box.some((q) => Math.abs(q[0] - X) < (q[2] + w) / 2 && Math.abs(q[1] - Y) < (q[3] + h) / 2)) { best = [X, Y]; break } } if (!best && l.rank > 3) { l.e.remove(); l.live = false; continue } best ??= [x + l.dx, y + l.dy]; box.push([...best, w, h]); l.ox = best[0] - x; l.oy = best[1] - y; stand(l) }
  }
  const stand = (l) => { const [x, y] = px(l.x, l.y, l.h); l.e.style.translate = `calc(-50% + ${(x + (l.ox ?? l.dx)).toFixed(1)}px) calc(-50% + ${(y + (l.oy ?? l.dy)).toFixed(1)}px)` }

  // ------------------------------------------------------------ what a hand has not done yet, a finger shows: first the course, then a card
  const send = (key) => { o.learn(key.startsWith('sail') ? 'steer' : key.startsWith('load') || key.startsWith('helm') ? 'load' : 'none'); o.act(key) }
  function hint() {
    fingerE.classList.remove('on'); if (busy || drag || held || !end) return; let a = null, b = null
    if (!o.knows('steer')) { const { item: i, plan: { len, turn } } = S, to = [-60, 60].map((t) => { const c = rules.clamp(S, len, turn + t); return rules.endOf(S, c.len, c.turn) }).sort((p, q) => Math.hypot(p.x - i.x, p.y - i.y) - Math.hypot(q.x - i.x, q.y - i.y))[0]; a = px(end[0], end[1], 0); b = px(to.x, to.y, 0) }
    else if (!o.knows('load')) {
      const worth = (key) => { const f = rules.forecast(after(key)); return S.foes.length * 100 - f.foes.reduce((n, q) => n + Math.max(0, q.hp), 0) - (S.hp - f.health) }, l = S.hand.flatMap((uid) => SIDES.filter((q) => rules.fits(S, uid, q)).map((q) => ({ uid, q, n: worth(`load:${uid}:${q}`) }))).sort((p, q) => q.n - p.n)[0], c = l && root.querySelector(`[data-uid="${l.uid}"]`)
      if (c) { const r = c.getBoundingClientRect(), R = root.getBoundingClientRect(); a = [(r.left + r.width / 2 - R.left) / at.k, (r.top + r.height * 0.45 - R.top) / at.k]; b = [G[l.q].X, G[l.q].Y] }
    }
    if (a) { for (const [k, v] of [['--a', a], ['--b', b]]) fingerE.style.setProperty(k, `${v[0].toFixed(0)}px ${v[1].toFixed(0)}px`); fingerE.classList.add('on') }
  }

  // ------------------------------------------------------------ the places a card can go: her four sides, and her wheel
  const ALL = [...SIDES, 'helm'], G = {}
  const dirs = (r) => { const [x, y, h] = [r.x, r.y, r.h], [a, b] = px(x, y, 1), q = {}; for (const [side, d] of [['bow', 0], ['starboard', 90], ['stern', 180], ['port', -90]]) { const t = (h + d) * RAD, [c, e] = px(x + Math.cos(t), y + Math.sin(t), 1), l = Math.hypot(c - a, e - b) || 1; q[side] = [(c - a) / l, (e - b) / l, l] } return [a, b, q] }
  for (const side of ALL) { G[side] = el('bf-goal bf-' + side, '', socks); G[side].setAttribute('aria-label', W.side[side]); G[side].setAttribute('role', 'button'); G[side].dataset.side = side }
  const chip = (uid, extra = '') => { const c = card(uid); return `<span class="bf-chip" style="--c:${c.ground};--i:${c.light};--cut:${c.ground}">${svg(c.pic)}${extra}</span>` }
  const atWheel = (uid) => (kitOf(uid).wheel === 'turn' ? `${K.TURN}°` : `±${K.THRUST}`)
  function goals(s) {
    const me = board.recs.me; if (!me) return
    const [a, b, d] = dirs(me), sz = at.phone ? 46 : 56; let cx = a, cy = b
    if (held) { const m = sz * 1.75; cx = Math.max(m, Math.min(at.w - m, a)); cy = Math.max(at.free[1] + m, Math.min(at.free[3] - m + sz * 0.4, b)) }
    socks.classList.toggle('open', !!held); socks.classList.toggle('hide', busy)
    for (const side of ALL) {
      const e = G[side], helm = side === 'helm', loads = helm ? [] : s.ports[side], v = helm ? [0, 0] : d[side], long = side === 'bow' || side === 'stern', half = (long ? 1.25 : 0.42) * (helm ? 0 : v[2]), n = helm ? 0 : rules.room(s, side) - rules.used(s, side)
      const r = helm ? 0 : held ? Math.max(sz * 1.08, half + sz * 0.5) : half + (long ? (at.phone ? 13 : 17) : (at.phone ? 14 : 19)), ok = held && keyFor(held, side), x = cx + v[0] * r, y = cy + v[1] * r
      e.className = `bf-goal bf-${side}${held ? (ok ? ' ok' : ' no') : ''}${over === side ? ' over' : ''}${loads.length ? ' has' : ''}`; e.style.translate = `calc(-50% + ${x.toFixed(1)}px) calc(-50% + ${y.toFixed(1)}px)`; e.X = x; e.Y = y
      e.innerHTML = helm ? (held ? `${svg('helm')}<em>${rules.steers(S, held.uid) ? atWheel(held.uid) : ''}</em>` : '') : loads.map((l, i) => `<span class="bf-load${l.old ? ' old' : ''}" data-i="${i}">${chip(l.c, l.g ? `<em>${l.g}</em>` : l.w ? `<em>+${l.w * rules.kitOf(s, l.c).wait}</em>` : '')}</span>`).join('') + '<span class="bf-slot"></span>'.repeat(Math.max(0, n))
      e.style.setProperty('--run', long || Math.abs(v[0]) > Math.abs(v[1]) ? 'column' : 'row')
    }
  }

  // ------------------------------------------------------------ the hand
  const lift = () => { for (const e of root.querySelectorAll('[data-uid]')) e.classList.toggle('up', !!held && !held.from && e.dataset.uid === held.uid); root.classList.toggle('holding', !!held) }
  function take(v, h) { tip(); held = { ...h, x0: v?.x, y0: v?.y, moving: false, down: !!v }; over = null; hover = null; heldE.innerHTML = chip(h.uid); heldE.classList.remove('on'); sound('pick'); lift(); change() }
  function letGo() { held = null; over = null; heldE.classList.remove('on'); lift(); change() }
  function drop() { const key = held && over && keyFor(held, over), helm = over === 'helm'; held = null; over = null; heldE.classList.remove('on'); lift(); if (key) { sound(helm ? 'wheel' : 'load'); send(key) } else change() }
  const goalAt = (x, y) => { let best = null, bd = at.phone ? 34 : 44; for (const s of ALL) if (G[s].classList.contains('ok')) { const d = Math.hypot(G[s].X - x, G[s].Y - y); if (d < bd) { bd = d; best = s } } return best }

  // ------------------------------------------------------------ the course under the hand
  const sail = (len, turn) => ({ len, turn, key: `sail:${len}:${turn + 0}` })
  function steer(sx, sy) { // the course whose end is nearest to the finger
    const [x, y] = road(sx, sy), r = rules.reach(S); let best = null, bd = 1e9
    for (let l = r.lo; l <= r.hi + 1e-6; l += 0.5) { const m = rules.most(S, l); for (let t = -m; t <= m; t += 5) { const e = rules.endOf(S, l, t), d = Math.hypot(e.x - x, e.y - y); if (d < bd - 1e-6 || (Math.abs(d - bd) < 1e-6 && Math.abs(t) < Math.abs(best.turn))) { bd = d; best = sail(l, t) } } }
    return best
  }
  const swingTo = (sx, sy) => { const [x, y] = road(sx, sy), e = rules.endOf(S, S.plan.len, S.plan.turn), w = Math.round((((Math.atan2(y - e.y, x - e.x) / RAD - e.h + 540) % 360 + 360) % 360 - 180) / 5) * 5; return { swing: w, key: `swing:${w + 0}` } }
  const foeAt = (x, y) => { let best = null, bd = at.phone ? 30 : 42; for (const f of S.foes) { const [a, b] = px(f.x, f.y, 1.4), d = Math.hypot(a - x, b - y); if (d < bd) { bd = d; best = f.id } } return best }
  const nose = () => { if (!end || !S.helm.skid) return null; const [x, y, h] = end; return px(x + Math.cos(h * RAD) * 2.4, y + Math.sin(h * RAD) * 2.4, 0.4) }
  const news = (to) => to.swing !== undefined ? to.swing !== S.plan.swing : to.len !== S.plan.len || to.turn !== S.plan.turn

  // ------------------------------------------------------------ what a driver does, when it is looked at, and its sum, worked out
  function tip(html, x, y) { if (!html) { tipE.classList.remove('on'); return } tipE.innerHTML = html; tipE.classList.add('on'); const w = tipE.offsetWidth, h = tipE.offsetHeight; tipE.style.transform = `translate(${Math.max(6, Math.min(at.w - w - 6, x + 26 + w > at.w ? x - w - 26 : x + 26))}px,${Math.max(at.free[1], Math.min(at.h - h - 6, y - h / 2))}px)` }
  function foeTip(id, x, y) {
    const s = seen, f = s?.foes.find((q) => q.id === id); if (!f) return tip(); const by = s.foes.find((q) => q.id)
    const from = (e) => W.from[e.card] ?? (s.cards[e.card] ? card(e.card).name : e.by && s.foes.some((q) => q.id === e.by) ? o.name(s.foes.find((q) => q.id === e.by).kind) : '')
    const rows = sums(s, fc)[id].list.map((e) => { const m = [e.close && [2, W.close], e.aims && [K.AIMS, W.aims], e.tar && [f.tarBy ?? 2, W.tar]].filter(Boolean); return `<tr><td>${from(e)}</td><td>${m.length && e.m > 1 ? `${e.dmg / e.m} ${m.map(([n, q]) => `<i>×${n} ${q}</i>`).join(' ')}` : ''}</td><th>−${e.dmg}</th></tr>` }).join('')
    tip(`<h4 style="--hue:${board.hue(id)}"><span>${o.name(f.kind)}</span><b>${f.hp}</b></h4>${rules.tell(s, f).map((q) => `<p>${q}.</p>`).join('')}${f.burn ? `<p class="hot">${svg('flame')} ${W.burn(f.burn)}</p>` : ''}${rows ? `<table>${rows}</table>` : ''}`, x, y)
  }

  // ------------------------------------------------------------ fingers, mouse and keys
  const xy = (v) => { const r = root.getBoundingClientRect(); return [(v.clientX - r.left) / at.k, (v.clientY - r.top) / at.k] }
  /** between the cards and just around them: a finger that missed one does not steer */
  const nearHand = (x, y) => { const l = [...root.querySelectorAll('[data-uid]')], R = root.getBoundingClientRect(), b = l.map((e) => e.getBoundingClientRect()), m = at.phone ? 10 : 16; return l.length > 0 && y > (Math.min(...b.map((q) => q.top)) - R.top) / at.k - m && x > (Math.min(...b.map((q) => q.left)) - R.left) / at.k - m && x < (Math.max(...b.map((q) => q.right)) - R.left) / at.k + m }
  const down = (v) => {
    if (v.button || busy || !S) return; const [x, y] = xy(v), c = v.target.closest('[data-uid]'), load = v.target.closest('.bf-load.old'); try { root.setPointerCapture(v.pointerId) } catch { /* a made-up pointer */ }
    if (held && !held.down) { over = goalAt(x, y); if (over) return drop(); if (!c && nearHand(x, y)) return; if ((c && !held.from && c.dataset.uid === held.uid) || !c) return letGo() }
    if (c) { v.preventDefault(); return take({ x, y }, { uid: c.dataset.uid }) }
    if (load) { const side = load.parentNode.dataset.side, i = +load.dataset.i; return take({ x, y }, { uid: S.ports[side][i].c, i, from: side }) }
    if (nearHand(x, y)) return
    const n = nose(), f = foeAt(x, y); tip(); drag = { kind: n && Math.hypot(n[0] - x, n[1] - y) < 32 ? 'swing' : 'course', x0: x, y0: y, foe: f, moved: false, to: null }
  }
  const move = (v) => {
    const [x, y] = xy(v); if (busy || !S) return
    if (held) { if (held.down && !held.moving && Math.hypot(x - held.x0, y - held.y0) > 7) { held.moving = true; heldE.classList.add('on') } const g = goalAt(x, y); if (held.moving) heldE.style.transform = `translate(-50%,-50%) translate(${x}px,${y - (v.pointerType === 'touch' ? 44 : 0)}px)`; if (g !== over && (held.moving || !held.down)) { over = g; if (g) sound('tick'); change() } return }
    if (drag) { if (!drag.moved && Math.hypot(x - drag.x0, y - drag.y0) < 6) return; drag.moved = true; const to = drag.kind === 'swing' ? swingTo(x, y) : steer(x, y); if (to.key !== drag.to?.key) { drag.to = to; sound('tick'); change() } return }
    if (v.pointerType === 'touch') return
    const on = v.target === root || v.target.closest('.bf-labels'), f = on ? foeAt(x, y) : null; if (f !== hover) { hover = f; if (f) foeTip(f, x, y); else tip(); change() }
    root.style.cursor = f ? 'help' : 'grab'
  }
  const up = (v) => {
    const [x, y] = xy(v); if (held?.down) { held.down = false; if (held.moving) { over = goalAt(x, y); drop() } return }
    if (!drag) return; const d = drag; drag = null
    if (!d.moved && d.foe) { hover = hover === d.foe && tipE.classList.contains('on') ? null : d.foe; if (hover) foeTip(hover, x, y); else tip(); change(); return }
    if (!d.moved) { hover = null; d.to = steer(x, y) }
    if (d.to && news(d.to)) { sound('wheel'); send(d.to.key) } else change()
  }
  const lost = () => { drag = null; if (held) letGo(); change() }, away = () => { if (hover && !drag) { hover = null; tip(); change() } }, menu = (v) => v.preventDefault()
  const HEARS = [['pointerdown', down], ['pointermove', move], ['pointerup', up], ['pointercancel', lost], ['pointerleave', away], ['contextmenu', menu]]; for (const [t, f] of HEARS) root.addEventListener(t, f)
  /** keys: 1 to 9 pick a card, then an arrow for the side or space for the wheel. With no card in hand the arrows steer. True when it was used */
  function key(k) {
    if (busy || !S) return false; const n = +k; if (n >= 1 && n <= S.hand.length) { const uid = S.hand[n - 1]; if (held?.uid === uid) letGo(); else take(null, { uid }); return true }
    if (k === 'Escape' && held) { letGo(); return true } const w = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' }[k]
    if (held) { if (k === ' ' || k === 'Enter') over = 'helm'; else if (w) over = { up: 'bow', down: 'stern', left: 'port', right: 'starboard' }[w]; else return false; if (keyFor(held, over)) drop(); else { over = null; sound('no') } return true }
    if (w) { const r = { up: [0.5, 0], down: [-0.5, 0], left: [0, -5], right: [0, 5] }[w], c = rules.clamp(S, S.plan.len + r[0], S.plan.turn + r[1]); if (news(c)) send(sail(c.len, c.turn).key); return true }
    return false
  }

  // ------------------------------------------------------------ the turn as it plays, by the page's own clock
  function play(was, events, loads, next) {
    halt(); S = was; busy = true; tip(); wipe(); held = drag = hover = over = null; lift(); hint(); goals(was); root.classList.add('playing')
    const P = P_ = {}; for (const f of was.foes) P[f.id] = Object.assign(mark('foe', f.x, f.y, plate(f), plateAt(f)), { f: { ...f } })
    const again = (id) => { const l = P[id]; if (l) l.e.innerHTML = plate(l.f) }, sinks = (l) => { stand(l); sinkers.push({ l, t: 0 }) }
    board.play(was, events, loads, next, {
      pop: (x, y, n, who, m) => sinks(mark((who === 'you' ? 'mine' : 'theirs') + ' pop', x, y, `−${n}${m > 1 ? `<i>×${m}</i>` : ''}`, { h: 3, dy: at.phone ? 4 : 10 })),
      hp(id, hp) { const l = P[id]; if (!l) return; l.f.hp = hp; if (hp <= 0) { l.e.remove(); l.live = false } else again(id) },
      burn(id, b) { const l = P[id]; if (l) { l.f.burn = b; again(id) } },
      test(done, w) { if (!w) return; if (done) { const l = mark('stamp', w.x, w.y, `<span>${svg('tick')}<b>${pays(was)}</b></span>`, { h: 2, dy: at.phone ? -44 : -84 }); stand(l); sinkers.push({ l, t: -1.1, still: 1 }) } clip({ ...was, item: { ...was.item, done: done ? 'yes' : 'no' } }, false); sound(done ? 'stamp' : 'stamp.fail') },
      flag(id) { const l = P[id]; if (l?.live) l.e.innerHTML = `<span class="bf-plate gave">${svg('flag')}</span>` },
      mine: (hp, e, x, y) => sinks(mark('hurt pop' + (e.dmg ? '' : ' none'), x, y, `${e.dmg ? '−' + e.dmg : ''}${e.stopped ? `<i>${svg('bumper')}${e.stopped}</i>` : ''}`, { h: 3 })),
      sound, done() {},
    })
  }
  const halt = () => { busy = false; P_ = {}; root.classList.remove('playing') }

  // ------------------------------------------------------------ time
  let last = 0, slow = 0, frames = 0, gone = false, drawn = false
  function tick(dt) { // dt seconds
    if (!S) return; const t = busy ? o.clock() : null; if (dirty && !busy) redraw(); board.tick(dt, t === null ? null : t / 1000)
    if (busy) for (const id in P_) { const l = P_[id], q = l.live && board.place(id); if (q) { l.x = q[0]; l.y = q[1]; stand(l) } }
    for (const q of sinkers) { q.t += dt; const k = Math.max(0, q.t / 1.25); if (!q.still) q.l.oy = (q.l.dy ?? 0) - 26 * Math.sqrt(Math.min(1, k)); q.l.e.style.opacity = k > 0.7 ? Math.max(0, (1 - k) / 0.3) : 1; stand(q.l); if (k >= 1) { q.l.e.remove(); q.dead = 1 } } sinkers = sinkers.filter((q) => !q.dead)
  }
  function frame(now) { if (gone) return; requestAnimationFrame(frame); const dt = Math.min(0.1, (now - last) / 1000 || 0.016); last = now; if (o.still) { if (S && (dirty || !drawn)) { tick(0.02); board.render(); drawn = true } return } tick(dt); if (S) board.render(); if (++frames > 20) { slow = slow * 0.95 + dt * 0.05; if (slow > 0.026 && frames > 90) { board.slower(); frames = 40; slow = 0.016 } } }
  requestAnimationFrame(frame)
  return {
    /** where the page's box stands: { w, h } in its own pixels, k: how large one is drawn, x, y: its corner in the window; free: what of it the road may take, [left, top, right, bottom] */
    layout(to) { at = to; root.classList.toggle('phone', at.phone); board.resize(innerWidth, innerHeight, [at.free[0] * at.k + at.x, at.free[1] * at.k + at.y, at.free[2] * at.k + at.x, at.free[3] * at.k + at.y]); change(); drawn = false },
    /** stand this state on the road; a turn that was still playing is over. where: which road; fresh: another fight than the one before */
    show(s, { where, fresh } = {}) { halt(); S = s; if (where) board.setAct(where); board.dress(s, fresh); held = over = drag = null; heldE.classList.remove('on'); if (fresh) aimed = new Set(); lift(); redraw(); drawn = false },
    /** for a hand that is a script */
    rules, act: o.act, get state() { return S }, get plan() { return fc },
    play, key, letGo, board, px, goal: (s) => [G[s].X, G[s].Y], get busy() { return busy }, get held() { return held }, get aimed() { return aimed },
    /** for a hand without a clock: let this many seconds go by, then draw */
    step: tick, render: () => board.render(),
    dispose() { gone = true; for (const [t, f] of HEARS) root.removeEventListener(t, f); board.dispose(); for (const e of [labels, socks, heldE, tipE, clipE, signsE, fingerE]) e.remove() },
  }
}
