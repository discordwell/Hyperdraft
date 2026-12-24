// ---------- the page ----------
const $ = (q) => document.querySelector(q), cv = $('#c'), g = cv.getContext('2d')
let DPR = 1, W = 0, H = 0, phone = false, V = { s: 100, ox: 0, oy: 0 }, still = null, sky = null
let S, back = [], opts = { fight: 'first', deck: 'starter', seed: 1 }, t0Health = 0
const ang = (d) => d * TAU / 6
const px = (x, y) => [V.ox + x * V.s, V.oy + y * V.s * TILT]
const cell = (c) => T.CELLS[c]
const cpx = (c) => px(cell(c).x, cell(c).y)
const DV = [[1, 0], [.5, .866], [-.5, .866], [-1, 0], [-.5, -.866], [.5, -.866]]
const clamp = (x, a, b) => Math.max(a, Math.min(b, x))
const faceOf = (f) => ang(f.h) + (f.k === 'flag' && f.n % 3 === 0 ? Math.PI / 2 : 0)     // her side for a broadside, her bow for the great gun

function layout() {
  W = innerWidth; H = innerHeight; phone = H < 520
  document.body.classList.toggle('phone', phone)
  DPR = Math.min(2, devicePixelRatio || 1)
  cv.width = W * DPR; cv.height = H * DPR
  const top = phone ? 4 : 14, bot = phone ? 112 : 236, side = phone ? 150 : 246
  V.s = Math.min((W - 2 * side) / 11.5, (H - top - bot) / (6 * .866 * TILT + 1.75))
  V.ox = W / 2 - 5 * V.s; V.oy = top + V.s * .98
  const n = document.createElement('canvas'); n.width = cv.width; n.height = cv.height; still = n
  const q = n.getContext('2d'); q.scale(DPR, DPR)
  const [x0, y0] = px(-.9, -.8), [x1, y1] = px(10.9, 6 * .866 + .8)
  const sh = q.createRadialGradient(W / 2, (y0 + y1) / 2, V.s * 2, W / 2, (y0 + y1) / 2, V.s * 8); sh.addColorStop(0, '#07222f88'); sh.addColorStop(1, '#07222f00'); q.fillStyle = sh; q.fillRect(0, 0, W, H)
  for (let c = 0; c < T.N; c++) { hexPath(q, ...cpx(c), .47); q.fillStyle = '#bfeaf015'; q.fill(); q.strokeStyle = '#d8f3f52e'; q.lineWidth = Math.max(1, V.s * .012); q.stroke() }
  // the edge is a belt of ice: it is as hard as it looks
  const seen = new Set(), rim = []
  for (let c = 0; c < T.N; c++) for (let d = 0; d < 6; d++) if (T.NB[c * 6 + d] < 0) { const x = cell(c).x + DV[d][0], y = cell(c).y + DV[d][1], k = Math.round(x * 10) + ',' + Math.round(y * 10); if (!seen.has(k)) { seen.add(k); rim.push([x, y]) } }
  rim.sort((a, b) => a[1] - b[1]).forEach(([x, y], i) => { const inx = x < 0 ? .16 : x > 9.8 ? -.16 : 0, iny = y < 0 ? .14 : y > 5.2 ? -.14 : 0; const [u, v] = px(x + inx, y + iny); rock(q, u, v, V.s, i * 3 + 1, .33 + (i % 3) * .035, .2, DPR); const [u2, v2] = px(x + inx + .48, y + iny + (i % 2 ? .1 : -.1)); if (y < 0 || y > 5.2) rock(q, u2, v2, V.s, i * 5 + 2, .15, .12, DPR) })
  const n5 = Math.max(S ? S.hand.length : 5, 5); document.documentElement.style.setProperty('--cw', Math.min(136, Math.floor((W - 62) / n5) - 5) + 'px')
}
const hexPath = (q, x, y, r) => { q.beginPath(); for (let k = 0; k < 6; k++) { const a = TAU * k / 6 + TAU / 12, u = x + Math.cos(a) * r * V.s * 1.1547, v = y + Math.sin(a) * r * V.s * 1.1547 * TILT; k ? q.lineTo(u, v) : q.moveTo(u, v) } q.closePath() }

// ---------- what is seen: ships as they are being shown, which trails the state while things play out ----------
let ships = new Map(), fx = [], shake = 0, hud = { hp: 0, sh: 0 }
const add = (id, k, c, a, o = {}) => ships.set(id, { id, k, x: cell(c).x, y: cell(c).y, a, hp: 0, m: 0, z: 0, s: 1, flash: 0, wreck: 0, jx: 0, jy: 0, ...o })
function sync() {
  ships = new Map()
  add(0, 'me', S.me.c, ang(S.me.h), { hp: S.me.hp, m: S.me.m })
  for (const f of S.foes) add(f.i, f.k, f.c, faceOf(f), { hp: f.hp, m: f.m })
  for (const w of S.wr) add(w.i, w.k, w.c, (w.i * 2.1) % TAU, { wreck: 1 })
  hud = { hp: S.me.hp, sh: S.me.sh }
}

// ---------- playing events out ----------
let line = [], clock = 0, rate = 1, busy = false, after = null, theirTurn = false
const ease = (t) => 1 - Math.pow(1 - t, 3), eio = (t) => t < .5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t)
const turnTo = (v, a) => { let d = (a - v.a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d }
function schedule(ev, next, theirs) {
  let t = 0, end = 0, shotAt = 0, shotBy = -1, kicked = false, sail = null
  line = []; clock = 0; busy = true; after = next; theirTurn = !!theirs
  const put = (at, dur, f, start, done) => { line.push({ at, dur, f, start, done, on: 0 }); end = Math.max(end, at + dur) }
  const get = (i) => ships.get(i)
  for (const e of ev) {
    if (e.t === 'turn') { const at = t; let a0, d; put(at, .12, (p) => { const v = get(e.i); if (v) v.a = a0 + d * eio(p) }, () => { const v = get(e.i); if (v) { a0 = v.a; d = turnTo(v, ang(e.d)) } }); if (e.i === 0) t += .1 }
    else if (e.t === 'shot') {
      if (e.ab) t = shotAt; else { shotAt = t; shotBy = e.i; kicked = false }
      const at = t, A = cell(e.c), B = e.to >= 0 ? cell(e.to) : { x: A.x + DV[e.d][0] * 12, y: A.y + DV[e.d][1] * 12 }
      const far = Math.hypot(B.x - A.x, B.y - A.y), col = HUE[get(e.i)?.k ?? 'me'] ?? '#fff', dur = clamp(far * .035, .05, .2)
      put(at, .3, () => {}, () => { const v = get(e.i); if (v && !e.ab) { v.flash = .7; sound(e.pull ? 'hook' : 'gun', e.i === 0 ? 1 : .7) } fx.push({ k: 'muzzle', x: A.x + DV[e.d][0] * .55, y: A.y + DV[e.d][1] * .55, d: e.d, life: .28, col }); if (!e.blank) fx.push({ k: e.pull ? 'hook' : 'ball', x: A.x + DV[e.d][0] * .5, y: A.y + DV[e.d][1] * .5, X: B.x, Y: B.y, life: dur + (e.pull ? .25 : .02), dur, col, big: e.big || e.pierce }) })
      t += dur * .9
    } else if (e.t === 'hurt') {
      const at = t
      put(at, .12, () => {}, () => { const v = get(e.i); if (!v) return; v.hp = e.hp; v.flash = 1; if (e.i === 0) { hud.hp = e.hp; hud.sh = Math.max(0, hud.sh - (e.sh || 0)); if (e.n) shake = Math.max(shake, .06 + e.n * .006); paintHud() } if (e.n || e.sh) fx.push({ k: 'num', x: v.x, y: v.y, txt: e.n ? '-' + e.n : 'blocked', col: e.i === 0 ? (e.n ? '#ff7b87' : '#8fe9f2') : e.x > 1 ? '#fff07a' : '#fff', life: 1.1, big: e.i === 0 || e.n > 9, x2: e.x > 1 ? e.x : 0, of: e.i, up: fx.filter((q) => q.k === 'num' && q.of === e.i && q.life > .35).length }); sound('hit', .5 + e.n * .03) })
      t += .07
    } else if (e.t === 'slide' || e.t === 'sail') {
      const L = e.path.length, dest = cell(e.path[L - 1])
      let dur = e.t === 'sail' ? (e.fast ? .1 + L * .08 : .5) : e.fast ? .08 + L * .05 : .16 + .085 * L, at = t
      if (e.t === 'slide' && e.i === shotBy && !kicked && !e.fast) { at = shotAt + .06; kicked = true }          // the kick starts with the shot
      if (e.t === 'sail' && !e.fast) { if (sail == null) sail = t; at = sail }
      let v, x0, y0, a0, da
      put(at, dur, (p) => {
        if (!v) return
        if (e.t === 'sail') { const q = eio(p) * L, k = Math.min(L - 1, Math.floor(q)), a = k ? cell(e.path[k - 1]) : { x: x0, y: y0 }, b = cell(e.path[k]), f = q - k; v.x = a.x + (b.x - a.x) * f; v.y = a.y + (b.y - a.y) * f; v.a = a0 + da * eio(p) }
        else { const q = e.fast ? p * p : ease(p); v.x = x0 + (dest.x - x0) * q; v.y = y0 + (dest.y - y0) * q; if (p < .9 && Math.random() < .5) fx.push({ k: 'puff', x: v.x, y: v.y, life: .5, r: .12, col: v.id === 0 ? '#9ff3ea' : '#dfe6f5' }) }
      }, () => { v = get(e.i); if (v) { x0 = v.x; y0 = v.y; a0 = v.a; const f = after && theirs && theirs.foes.find((q) => q.i === e.i); da = e.t === 'sail' ? turnTo(v, f ? faceOf(f) : ang(e.d)) : 0; if (e.t === 'slide') sound('slide', .3 + L * .1) } })
      if (e.t === 'sail' && !e.fast) { } else t = Math.max(t, at + dur * (e.fast ? 1 : .62))
    } else if (e.t === 'crash') {
      const at = Math.max(t, end - .02), A = cell(e.c); t = at + .1
      put(at, .22, (p) => { for (const i of [e.i, e.j]) { const v = get(i); if (v && i >= 0) { const q = Math.sin(p * Math.PI) * .1 * (i === e.i ? 1 : 1.4); v.jx = DV[e.d][0] * q; v.jy = DV[e.d][1] * q } } }, () => { shake = Math.max(shake, .05 + e.n * .035); fx.push({ k: 'star', x: A.x + DV[e.d][0] * .5, y: A.y + DV[e.d][1] * .5, life: .35, r: .3 + e.n * .1 }); for (let k = 0; k < 5 + e.n * 3; k++) fx.push(bit(A.x + DV[e.d][0] * .5, A.y + DV[e.d][1] * .5, '#ffe9b0')); sound('crash', .5 + e.n * .2) }, () => { for (const i of [e.i, e.j]) { const v = get(i); if (v) v.jx = v.jy = 0 } })
    } else if (e.t === 'die') { put(t, .3, () => {}, () => { const v = get(e.i); if (!v) return; for (let k = 0; k < 18; k++) fx.push(bit(v.x, v.y, k % 3 ? '#ffce3d' : HUE[v.k])); fx.push({ k: 'ring', x: v.x, y: v.y, life: .5, r: 1.1, col: '#fff3a8' }); v.wreck = 1; if (e.gone) ships.delete(e.i); shake = Math.max(shake, .14); sound('die', 1) }); t += .08 }
    else if (e.t === 'break') { put(t, .1, () => {}, () => { const v = get(e.i); if (v) for (let k = 0; k < 12; k++) fx.push(bit(v.x, v.y, '#98a0b6')); ships.delete(e.i) }) }
    else if (e.t === 'make') put(t, .15, (p) => { const v = get(e.i); if (v) v.s = p }, () => add(e.i, 'scrap', e.c, 1, { wreck: 1, s: 0 }), () => { const v = get(e.i); if (v) v.s = 1 })
    else if (e.t === 'launch' || e.t === 'arrive') { put(t, .3, (p) => { const v = get(e.i); if (v) v.s = ease(p) }, () => add(e.i, e.k, e.c, ang(e.d ?? 3), { hp: T.FOES[e.k].hp, m: T.FOES[e.k].hp, s: 0 }), () => { const v = get(e.i); if (v) v.s = 1 }); t += .1 }
    else if (e.t === 'lob') { const A = cell(e.c), B = cell(e.to); put(t, .36, () => {}, () => { fx.push({ k: 'shell', x: A.x, y: A.y, X: B.x, Y: B.y, life: .36, dur: .36, col: HUE.mortar }); sound('gun', .6) }, () => { fx.push({ k: 'ring', x: B.x, y: B.y, life: .45, r: 1.5, col: HUE.mortar }); shake = Math.max(shake, .1); sound('crash', .8) }); t += .38 }
    else if (e.t === 'boom') { put(t, .1, () => {}, () => { const v = get(e.i); if (v) { fx.push({ k: 'ring', x: v.x, y: v.y, life: .4, r: 1, col: '#ffe680' }); ships.delete(e.i) } shake = Math.max(shake, .12); sound('crash', 1) }) }
    else if (e.t === 'burst') { put(t, .1, () => {}, () => { const A = cell(e.c); fx.push({ k: 'ring', x: A.x, y: A.y, life: .4, r: 1.3, col: '#35d6c8' }); sound('crash', .7) }) }
    else if (e.t === 'side') { const A = cell(e.c); put(t, .1, () => {}, () => { fx.push({ k: 'ball', x: A.x, y: A.y, X: A.x + DV[e.d][0], Y: A.y + DV[e.d][1], life: .1, dur: .08, col: HUE.me }); sound('tick', .5) }); t += .03 }
    else if (e.t === 'shield') put(t, .1, () => {}, () => { hud.sh += e.n; const v = get(0); fx.push({ k: 'ring', x: v.x, y: v.y, life: .4, r: .75, col: '#8fe9f2' }); paintHud(); sound('tick', .8) })
    else if (e.t === 'power') put(t, .1, () => {}, () => { const v = get(0); fx.push({ k: 'ring', x: v.x, y: v.y, life: .6, r: 1.2, col: '#ffd257' }); sound('up', .8) })
    else if (e.t === 'energy') put(t, .1, () => {}, () => { const v = get(0); fx.push({ k: 'num', x: v.x, y: v.y, txt: '+' + e.n, col: '#ffce3d', life: .8, row: .3 }); sound('up', .5) })
  }
  rate = theirs ? Math.max(1, end / 2.9) : Math.max(1, end / 1.6)
}
const bit = (x, y, col) => { const a = Math.random() * TAU, v = .6 + Math.random() * 2.2; return { k: 'bit', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: .4 + Math.random() * .4, col } }
function runLine(dt) {
  if (!busy) return
  clock += dt * rate
  let left = false
  for (const a of line) { if (a.on === 2) continue; if (clock < a.at) { left = true; continue } if (!a.on) { a.on = 1; a.start?.() } const p = a.dur ? clamp((clock - a.at) / a.dur, 0, 1) : 1; a.f(p); if (p >= 1) { a.on = 2; a.done?.() } else left = true }
  if (!left) { busy = false; const n = after; after = null; n?.() }
}
function hurry() { if (busy) { clock += 1e6; const k = fx.length; line.sort((a, b) => a.at - b.at); runLine(0.001); fx.length = Math.min(fx.length, k + 30) } }

// ---------- sound: made here, small ----------
let ac = null, mute = false, hum = null
function sound(k, v = 1) {
  if (!ac || mute || ac.state !== 'running') return
  const t = ac.currentTime, o = ac.createGain(); o.connect(ac.destination)
  const noise = (len, f0, f1, vol) => { const b = ac.createBuffer(1, ac.sampleRate * len, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const s = ac.createBufferSource(); s.buffer = b; const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + len); const q = ac.createGain(); q.gain.setValueAtTime(vol * v, t); q.gain.exponentialRampToValueAtTime(.001, t + len); s.connect(f).connect(q).connect(o); s.start(t) }
  const tone = (f0, f1, len, vol, type = 'sine') => { const s = ac.createOscillator(), q = ac.createGain(); s.type = type; s.frequency.setValueAtTime(f0, t); s.frequency.exponentialRampToValueAtTime(f1, t + len); q.gain.setValueAtTime(vol * v, t); q.gain.exponentialRampToValueAtTime(.001, t + len); s.connect(q).connect(o); s.start(t); s.stop(t + len) }
  if (k === 'gun') { noise(.45, 2400, 90, .32); tone(130, 34, .4, .4) } else if (k === 'crash') { noise(.4, 1400, 70, .3); tone(82, 28, .45, .4, 'triangle') } else if (k === 'hit') { noise(.14, 3200, 400, .16) } else if (k === 'die') { noise(.9, 1800, 40, .35); tone(70, 22, .8, .4) } else if (k === 'slide') noise(.35, 500, 120, .1); else if (k === 'hook') { tone(420, 180, .2, .1, 'square'); noise(.2, 3000, 800, .08) } else if (k === 'tick') tone(700, 500, .07, .08, 'triangle'); else if (k === 'up') tone(330, 660, .25, .1, 'triangle'); else if (k === 'aim') tone(190, 180, .05, .05, 'triangle')
}
function wake() { if (!ac) { try { ac = new AudioContext() } catch { return } const o = ac.createOscillator(), o2 = ac.createOscillator(), q = ac.createGain(), f = ac.createBiquadFilter(); o.frequency.value = 46; o2.frequency.value = 69.4; o2.type = 'triangle'; f.type = 'lowpass'; f.frequency.value = 160; q.gain.value = .035; o.connect(f); o2.connect(f); f.connect(q).connect(ac.destination); o.start(); o2.start(); hum = q } ac.resume?.() }

// ---------- the forecast ----------
// what an action does, and what the foes then do: both are step() on a copy
let pv = null, pvKey = null, fcIdle = null
function tally(ev, S0) {
  const pos = new Map([[0, S0.me.c]]), hit = new Map(), segs = [], crash = [], dead = new Set()
  for (const f of S0.foes) pos.set(f.i, f.c); for (const w of S0.wr) pos.set(w.i, w.c)
  for (const e of ev) {
    if (e.t === 'mine') break
    const was = segs[segs.length - 1]
    if (e.t === 'slide' && was && was.i === e.i && was.d === e.d && was.b === pos.get(e.i)) { was.b = e.path[e.path.length - 1]; pos.set(e.i, was.b) }
    else if (e.t === 'slide' || e.t === 'sail') { segs.push({ i: e.i, a: pos.get(e.i), b: e.path[e.path.length - 1], path: e.path, d: e.d, sail: e.t === 'sail', fast: e.fast }); pos.set(e.i, e.path[e.path.length - 1]) }
    if (e.t === 'make' || e.t === 'launch' || e.t === 'arrive') pos.set(e.i, e.c)
    if (e.t === 'hurt') { const h = hit.get(e.i) ?? { n: 0, sh: 0, x: 1, last: 0 }; h.n += e.n; h.sh += e.sh || 0; h.x = Math.max(h.x, e.x || 1); h.hp = e.hp; hit.set(e.i, h) }
    if (e.t === 'crash') crash.push(e)
    if (e.t === 'die' || e.t === 'boom') dead.add(e.i)
  }
  return { pos, hit, segs, crash, dead }
}
function look(a) {
  const key = a ? a.key : 'idle'
  if (pvKey === key && pv) return pv
  pvKey = key
  const r = a ? T.step(S, a) : { state: S, events: [] }, fc = T.forecast(r.state)
  return pv = { a, S1: r.state, ev: r.events, mine: tally(r.events, S), fc, theirs: tally(fc.events, r.state) }
}
const stale = () => { pv = null; pvKey = null; fcIdle = null }

// ---------- hands ----------
let armed = null, over = null, drag = null, nudge = null, mouse = { x: 0, y: 0 }, hoverFoe = null, hoverCard = null, hoverEnd = false
const actions = () => T.legal(S)
const find = (key) => actions().find((a) => a.key === key)
const needsAim = (c) => { const C = T.CARDS[T.cardId(c)]; return C.gun || C.aim }
const playable = (c) => T.CARDS[T.cardId(c)].cost <= S.en
function aimAt(x, y) { const [mx, my] = cpx(S.me.c), dx = (x - mx) / V.s, dy = (y - my) / V.s / TILT; if (Math.hypot(dx, dy) < .45) return -1; return ((Math.round(Math.atan2(dy, dx) / (TAU / 6)) % 6) + 6) % 6 }
const onHand = (x, y) => y > H - (phone ? 104 : 206) && x > (phone ? 50 : 200) && x < W - (phone ? 0 : 230)
function current() {                                                  // the action the pointer is proposing
  if (armed != null) { const c = S.hand[armed]; if (c == null) return null; if (!playable(c)) return null; if (needsAim(c)) { if (onHand(mouse.x, mouse.y)) return null; const d = aimAt(mouse.x, mouse.y); return d < 0 ? null : find(c + '>' + d) ?? null } return find(c) }
  if (nudge) { const d = aimAt(mouse.x, mouse.y); return d < 0 ? null : find('n' + d) ?? null }
  return null
}
function act(a) {
  if (!a || busy || S.end) return
  const before = S, r = T.step(S, a)
  back.push(before)
  if (a.kind === 'end' || r.events.some((e) => e.t === 'draw')) back = []
  armed = null; nudge = null; drag = null; S = r.state; stale()
  const theirs = a.kind === 'end'
  if (theirs && !S.end) { $('#hand').innerHTML = ''; tip.hidden = true } else paintHand()
  paintButtons(true)
  schedule(r.events, () => { sync(); if (theirs) { paintHand(); [...$('#hand').children].forEach((el, i) => el.animate([{ transform: 'translateY(120%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 220, delay: i * 35, easing: 'ease-out', fill: 'backwards' })) } paintHud(); paintButtons(); if (S.end) finished() }, theirs ? S : null)
  paintHud()
}
function undo() { if (busy) hurry(); if (!back.length) return; S = back.pop(); stale(); sync(); paintAll(); sound('tick', .8) }
function endTurn() { if (busy) { hurry(); if (theirTurn) return } if (!S.end) act(find('end')) }

addEventListener('pointermove', (e) => {
  mouse = { x: e.clientX, y: e.clientY }
  if (drag && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 10) drag.moved = true
  if (!drag && e.pointerType !== 'touch') { const f = foeAt(mouse.x, mouse.y); hoverFoe = f; cv.style.cursor = armed != null ? 'crosshair' : meAt(mouse.x, mouse.y) && S.nudge && !busy ? 'grab' : 'default'; tipFoe(armed == null && !nudge ? f : null) }
})
const meAt = (x, y) => { const [u, v] = cpx(S.me.c); return Math.hypot(x - u, (y - v + V.s * .1) / .9) < Math.max(V.s * .52, 24) }
function foeAt(x, y) { let b = null, m = Math.max(V.s * .55, 22); for (const f of S.foes) { const [u, v] = cpx(f.c), d = Math.hypot(x - u, y - v + V.s * .1); if (d < m) { m = d; b = f.i } } if (b == null) for (const l of S.later) { const [u, v] = cpx(l.c); if (Math.hypot(x - u, y - v) < m) b = l.i } return b }
cv.addEventListener('pointerdown', (e) => {
  wake(); mouse = { x: e.clientX, y: e.clientY }; $('#panel').hidden = true
  if (busy) { const wait = theirTurn; hurry(); if (wait) return }     // my own shot never makes me wait
  if (S.end) return
  if (armed != null) { drag = { x: e.clientX, y: e.clientY, aim: true, moved: true }; return }
  if (meAt(e.clientX, e.clientY) && S.nudge > 0 && !S.anchor) { nudge = true; drag = { x: e.clientX, y: e.clientY }; return }
  const f = foeAt(e.clientX, e.clientY); hoverFoe = f; tipFoe(f)
})
addEventListener('pointerup', (e) => {
  if (!drag) return
  mouse = { x: e.clientX, y: e.clientY }
  const a = current(), d = drag; drag = null
  if (nudge) { nudge = null; if (a) act(a); return }
  if (d.card != null) {
    if (!d.moved) { if (d.was) { armed = null; paintHand() } else if (!needsAim(S.hand[d.card]) && !playable(S.hand[d.card])) armed = null; return }   // a press without a drag leaves the card in hand, armed
    if (a && !onHand(e.clientX, e.clientY)) act(a); else { armed = null; paintHand() }
  } else if (d.aim) { if (a) act(a); else if (!onHand(e.clientX, e.clientY)) { armed = null; paintHand() } }
})
addEventListener('pointercancel', () => { drag = null; nudge = null; armed = null; paintHand() })
addEventListener('contextmenu', (e) => { e.preventDefault(); armed = null; nudge = null; drag = null; paintHand() })
addEventListener('keydown', (e) => {
  wake()
  const k = e.key.toLowerCase()
  if (k >= '0' && k <= '9') { const i = k === '0' ? 9 : +k - 1; if (busy) hurry(); if (i < S.hand.length) arm(armed === i ? null : i) }
  else if (k === 'e' || k === 'enter') endTurn()
  else if (k === 'z' || k === 'u') undo()
  else if (k === ' ') { e.preventDefault(); if (busy) hurry(); else if (armed != null) { const a = current(); if (a) act(a) } }
  else if (k === 'escape') { armed = null; nudge = null; $('#panel').hidden = true; paintHand() }
})
function arm(i) { armed = i; if (i != null && !playable(S.hand[i])) { armed = null; const el = $('#hand').children[i]; el?.animate([{ transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'none' }], { duration: 160 }) } paintHand(); if (armed != null) sound('aim') }

// ---------- cards, numbers, buttons ----------
function words(c) {
  const id = T.cardId(c), C = T.CARDS[id], q = C.gun, up = S.pow.powder
  let s = C.text
  if (q) {
    const dm = q.dmg ? q.dmg + T.cardGrown(c) + S.press + S.slid * S.pow.way : 0
    if (q.dmg) s = s.replace(/^\d+/, `<b>${dm}</b>`)
    s = s.replace(/Kick (\d+)/, (_, n) => `<b>Kick ${+n + up}</b>`).replace(/Throws it (\d+)/, (_, n) => `Throws it ${+n + up}`).replace(/wreck (\d+)/, (_, n) => `wreck ${+n + up}`).replace(/(\d) each/, (_, n) => `${+n + up} each`)
    return [s, dm, dm > q.dmg]
  }
  return [s, 0, false]
}
function paintHand() {
  const box = $('#hand'), n5 = Math.max(S.hand.length, 5)
  document.documentElement.style.setProperty('--cw', Math.min(136, Math.floor((W - 62) / n5) - 5) + 'px')
  box.classList.toggle('many', S.hand.length > 6)
  if (!phone) { const room = W - 420, w = 168 * S.hand.length; box.style.gap = (w > room ? Math.max(-60, (room - 158 * S.hand.length) / Math.max(1, S.hand.length - 1)) : 10) + 'px' }
  box.innerHTML = S.hand.map((c, i) => { const id = T.cardId(c), C = T.CARDS[id], [s, dm, up] = words(c); return `<div class="card ${C.build}${armed === i ? ' armed' : ''}${playable(c) ? '' : ' no'}" data-i="${i}"><div class="cost${C.cost ? '' : ' free'}">${C.cost}</div><div class="art">${PIC[id]()}${dm ? `<div class="dmg${up ? ' up' : ''}">${dm}</div>` : ''}</div><h3>${C.name}</h3><p>${s}</p><div class="key">${i === 9 ? 0 : i + 1}</div></div>` }).join('')
  $('#draw').textContent = S.draw.length; $('#gone').textContent = S.gone.length
}
$('#hand').addEventListener('pointerdown', (e) => {
  const el = e.target.closest('.card'); if (!el) return
  wake(); e.preventDefault(); el.releasePointerCapture?.(e.pointerId); $('#panel').hidden = true
  if (busy) hurry(); if (S.end) return
  const i = +el.dataset.i, was = armed === i
  mouse = { x: e.clientX, y: e.clientY }
  arm(i); if (armed != null) drag = { x: e.clientX, y: e.clientY, card: i, was }
})
$('#hand').addEventListener('pointerover', (e) => { const el = e.target.closest('.card'); hoverCard = el && e.pointerType !== 'touch' ? +el.dataset.i : null })
$('#hand').addEventListener('pointerleave', () => { hoverCard = null })
const PW = { way: 'headway', sides: 'sides', toll: 'toll', stern: 'stern', nerve: 'nerve', buttress: 'buttress', powder: 'powder' }
function paintHud() {
  const p = busy ? null : look(proposed()), hp = busy ? hud.hp : S.me.hp, end = p ? p.fc.health : hp
  $('#hpnum b').textContent = hp
  const i = $('#hpnum i'); i.textContent = busy ? '' : S.end ? '' : end === hp ? 'safe' : '→ ' + end; i.className = end === hp ? 'ok' : ''
  $('#hpbar s').style.width = 100 * hp / S.me.m + '%'; $('#hpbar u').style.width = 100 * Math.min(hp, end) / S.me.m + '%'
  $('#en').innerHTML = Array.from({ length: Math.max(T.ENERGY, S.en) }, (_, k) => `<i class="${k < S.en ? 'on' : ''}"></i>`).join('')
  const sh = busy ? hud.sh : p.S1.me.sh; $('#sh').textContent = sh; $('#sh').className = sh ? 'on' : ''
  const chips = []
  for (const k in PW) if (S.pow[k]) chips.push(`<div class="p" data-c="${PW[k]}">${PIC[PW[k]]()}${k === 'way' && S.slid ? `<b>+${S.slid * S.pow.way}</b>` : k === 'toll' ? `<b>+${S.cb}</b>` : k === 'buttress' && S.press ? `<b>+${S.press}</b>` : S.pow[k] > 1 ? `<b>${S.pow[k]}</b>` : ''}</div>`)
  for (const a of S.art) chips.push(`<div class="p art" data-a="${a}">${PIC[a]()}</div>`)
  if ($('#pow').dataset.h !== chips.join('')) { $('#pow').innerHTML = chips.join(''); $('#pow').dataset.h = chips.join('') }
  const b = $('#end b'); b.textContent = busy || S.end ? '' : p.fc.end === 'won' ? 'you win' : p.fc.end === 'lost' ? 'you die' : end === hp ? 'no damage' : '-' + (hp - end); $('#end').className = !busy && end === hp ? 'calm' : ''
  // the working of the number
  const rows = []
  if (p && !S.end) { let by = null; const nm = (i) => p.S1.foes.find((f) => f.i === i); for (const e of p.fc.events) { if (e.t === 'mine') break; if (['shot', 'lob', 'charge', 'boom'].includes(e.t)) by = nm(e.i) ? T.FOES[nm(e.i).k].name : 'Torpedo'; if (e.t === 'crash') by = 'Crash'; if (e.t === 'hurt' && e.i === 0) rows.push(`<div><span>${by}</span><b>${e.n ? '-' + e.n : ''}${e.sh ? ` <span style="color:#8fe9f2">${e.sh} on shield</span>` : ''}</b></div>`) } }
  const w = $('#why'); w.innerHTML = rows.join(''); w.className = rows.length ? (w.classList.contains('show') ? 'has show' : 'has') : ''
}
const proposed = () => { const a = current(); if (a) return a; if (hoverCard != null && armed == null) { const c = S.hand[hoverCard]; if (c && playable(c) && !needsAim(c)) return find(c) } return null }
function paintButtons(wait) { $('#undo').disabled = !back.length || !!wait; $('#end').disabled = !!S.end }
function paintAll() { paintHand(); paintHud(); paintButtons() }
$('#undo').onclick = undo; $('#end').onclick = () => { wake(); endTurn() }
$('#end').onpointerenter = (e) => { if (e.pointerType !== 'touch') hoverEnd = true }; $('#end').onpointerleave = () => { hoverEnd = false }
$('#hp').onpointerdown = (e) => { if (e.pointerType === 'touch') $('#why').classList.toggle('show') }
const tip = $('#tip')
function tipAt(html, x, y) { tip.innerHTML = html; tip.hidden = false; const r = tip.getBoundingClientRect(); tip.style.left = clamp(x, 8, W - r.width - 8) + 'px'; tip.style.top = clamp(y, 8, H - r.height - 8) + 'px' }
function tipFoe(i) {
  if (i == null) { if (tip.dataset.foe) { tip.hidden = true; tip.dataset.foe = '' } return }
  const f = S.foes.find((q) => q.i === i), l = S.later.find((q) => q.i === i); if (!f && !l) return
  const k = T.FOES[(f || l).k], q = f ? T.gunOf(f) : k, [x, y] = cpx((f || l).c)
  const does = q.how === 'launch' ? 'Launches now' : q.how === 'chase' ? `${q.dmg}, wherever you go` : q.how === 'pull' ? `${q.dmg}, and hauls you in` : q.how === 'charge' ? `${q.dmg} to what it runs into` : q.how === 'lob' ? `${q.dmg} to all near the mark` : q.wide ? `${q.dmg}, three lines abreast` : `${q.dmg}. Kick ${q.kick}.`
  tipAt(`<h4 style="color:${HUE[(f || l).k]}">${k.name}</h4><div>${l ? `Here in ${l.turn - S.turn}` : does}</div><div style="opacity:.75">${k.wish}</div>`, x + V.s * .6, y - V.s * .9); tip.dataset.foe = 1
}
$('#pow').addEventListener('pointerover', (e) => { const el = e.target.closest('.p'); if (!el) return; const C = el.dataset.c ? T.CARDS[el.dataset.c] : T.ARTIFACTS[el.dataset.a], r = el.getBoundingClientRect(); tipAt(`<h4>${C.name}</h4><div>${C.text}</div>`, r.right + 10, r.top) })
$('#pow').addEventListener('pointerleave', () => { tip.hidden = true })
for (const k of ['draw', 'gone']) { const b = $('#' + k), show = () => { const n = {}; for (const c of S[k]) n[T.CARDS[T.cardId(c)].name] = (n[T.CARDS[T.cardId(c)].name] || 0) + 1; const r = b.getBoundingClientRect(); tipAt(`<h4>${k === 'draw' ? 'To draw' : 'Used'}</h4><div class="pile">${Object.entries(n).sort().map(([a, q]) => `<span>${a}</span><b>${q}</b>`).join('') || '<span>none</span>'}</div>`, r.left, r.top - 60 - 26 * Object.keys(n).length) }; b.onpointerenter = show; b.onpointerdown = show; b.onpointerleave = () => { tip.hidden = true } }

// ---------- the corner menu, and the end ----------
function newFight(o = {}) { opts = { ...opts, ...o }; S = T.start({ seed: opts.seed, fight: opts.fight, deck: T.DECKS[opts.deck] }); t0Health = S.me.hp; back = []; armed = null; nudge = null; drag = null; busy = false; line = []; fx = []; stale(); layout(); sync(); $('#done').hidden = true; tip.hidden = true; paintAll() }
function menu() {
  const p = $('#panel'), b = (on, k, v, s) => `<button data-k="${k}" data-v="${v}" class="${on ? 'on' : ''}">${s}</button>`
  p.innerHTML = `<h4>Fight</h4><div class="row">${T.FIGHTS.map((f) => b(opts.fight === f.id, 'fight', f.id, f.name)).join('')}</div><h4>Deck</h4><div class="row">${Object.keys(T.DECKS).map((d) => b(opts.deck === d, 'deck', d, d[0].toUpperCase() + d.slice(1))).join('')}</div><h4>Seed ${opts.seed}</h4><div class="row">${b(0, 'new', 1, 'New seed')}${b(0, 'again', 1, 'Same again')}${b(!mute, 'mute', 1, 'Sound')}</div>`
}
$('#menu').onclick = () => { wake(); const p = $('#panel'); menu(); p.hidden = !p.hidden }
$('#panel').onclick = (e) => { const el = e.target.closest('button'); if (!el) return; const { k, v } = el.dataset; if (k === 'mute') { mute = !mute; if (hum) hum.gain.value = mute ? 0 : .035 } else newFight(k === 'new' ? { seed: 1 + Math.floor(Math.random() * 9999) } : k === 'again' ? {} : { [k]: v }); menu(); if (k === 'new' || k === 'again') $('#panel').hidden = true }
function finished() { const d = $('#done'); d.innerHTML = `<div class="box"><h1>${S.end === 'won' ? 'Won' : 'Lost'}</h1><p>${S.turn} turn${S.turn > 1 ? 's' : ''}, ${t0Health - S.me.hp} health lost</p><button data-n="1">${S.end === 'won' ? 'Another' : 'Again'}</button></div>`; setTimeout(() => { if (S.end) d.hidden = false }, 700); d.onclick = (e) => { if (e.target.closest('button')) newFight(S.end === 'won' ? { seed: opts.seed + 1 } : {}) } }

// ---------- drawing ----------
const label = (s, x, y, size, col, o = {}) => { g.font = `700 ${size}px "Barlow Condensed","Avenir Next Condensed","Roboto Condensed","Arial Narrow",Arial,sans-serif`; g.textAlign = o.left ? 'left' : 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = size * .24; g.strokeStyle = o.rim ?? '#0a2430'; g.strokeText(s, x, y); g.fillStyle = col; g.fillText(s, x, y) }
function strip(a, b, w, col, alpha, time, dir = 1) {                   // a lane, with chevrons running the way the shot goes
  const [x0, y0] = px(a.x, a.y), [x1, y1] = px(b.x, b.y), L = Math.hypot(x1 - x0, y1 - y0); if (L < 2) return
  const ux = (x1 - x0) / L, uy = (y1 - y0) / L, nx = -uy * w * V.s / 2, ny = ux * w * V.s / 2 * TILT
  g.globalAlpha = alpha; g.fillStyle = col; g.beginPath(); g.moveTo(x0 + nx, y0 + ny); g.lineTo(x1 + nx, y1 + ny); g.lineTo(x1 - nx, y1 - ny); g.lineTo(x0 - nx, y0 - ny); g.closePath(); g.fill()
  g.globalAlpha = Math.min(1, alpha * 2.4); g.strokeStyle = col; g.lineWidth = V.s * .035; g.lineCap = 'round'; g.lineJoin = 'round'
  const step = V.s * .5, off = ((time * V.s * .7) % step)
  for (let q = off; q < L - V.s * .1; q += step) { const e = dir > 0 ? q : L - q, bx = -dir * ux * V.s * .12, by = -dir * uy * V.s * .12, cx = x0 + ux * e, cy = y0 + uy * e; g.beginPath(); g.moveTo(cx + bx + nx * .62, cy + by + ny * .62); g.lineTo(cx, cy); g.lineTo(cx + bx - nx * .62, cy + by - ny * .62); g.stroke() }
  g.globalAlpha = 1
}
function lanes(Q, time, only) {
  const meHit = new Set()
  for (const f of Q.foes) {
    if (f.spent) continue
    const q = T.gunOf(f), col = HUE[f.k], hot = T.aimsAtMe(Q, f), dim = only != null && only !== f.i ? .35 : 1, al = (hot ? .34 : .13) * dim
    if (hot) meHit.add(f.i)
    if (q.how === 'lob') { hexDisc(f.a, col, hot ? .3 * dim : .15 * dim, time); const [x0, y0] = cpx(f.c), [x1, y1] = cpx(f.a); g.globalAlpha = .55 * dim; g.strokeStyle = col; g.lineWidth = V.s * .03; g.setLineDash([V.s * .08, V.s * .1]); g.lineDashOffset = -time * V.s * .4; g.beginPath(); g.moveTo(x0, y0 - V.s * .3); g.quadraticCurveTo((x0 + x1) / 2, Math.min(y0, y1) - V.s * 1.3, x1, y1); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; continue }
    if (q.how === 'chase') { const r = T.chase(Q, f), pts = [f.c, ...r.path, ...(r.got ? [Q.me.c] : [])].map(cell); g.globalAlpha = r.got ? .9 : .5; g.strokeStyle = col; g.lineWidth = V.s * .07; g.lineCap = 'round'; g.setLineDash([V.s * .02, V.s * .16]); g.lineDashOffset = -time * V.s * .5; g.beginPath(); pts.forEach((p, i) => { const [x, y] = px(p.x, p.y); i ? g.lineTo(x, y) : g.moveTo(x, y) }); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; continue }
    const h = T.pointsNow(Q, f)
    for (const l of T.linesOf(f.c, h, q)) {
      let c = l[0], n = l[2] ? 1 : 0, stop = null
      const who = (t) => t < 0 || Q.rocks.includes(t) ? 'rock' : Q.me.c === t || Q.foes.some((z) => z.c === t) || Q.wr.some((z) => z.c === t) ? 'ship' : null
      if (l[2] && who(c)) { stop = who(c); if (stop === 'rock') continue }
      for (; !stop && n < q.reach; n++) { const t = T.NB[c * 6 + l[1]]; const w = who(t); if (w === 'rock') { stop = w; break } c = t; if (w) stop = w }
      const A = cell(l[0]), D = DV[l[1]], a = l[2] ? { x: A.x - D[0] * .45, y: A.y - D[1] * .45 } : { x: A.x + D[0] * .3, y: A.y + D[1] * .3 }, B = cell(c), hitMe = c === Q.me.c
      const b = { x: B.x + D[0] * (stop === 'ship' ? -.1 : .4), y: B.y + D[1] * (stop === 'ship' ? -.1 : .4) }
      strip(a, b, q.how === 'charge' ? .62 : q.dmg > 12 ? .7 : .4, col, hitMe ? .5 * dim : stop === 'ship' ? .3 * dim : al * .8, time * (q.how === 'charge' ? 1.6 : 1), q.how === 'pull' ? -1 : 1)
    }
  }
  return meHit
}
function hexDisc(c, col, al, time) { const list = [c]; for (let d = 0; d < 6; d++) { const t = T.NB[c * 6 + d]; if (t >= 0) list.push(t) } for (const t of list) { hexPath(g, ...cpx(t), .46); g.globalAlpha = al * (t === c ? 1.25 : .8); g.fillStyle = col; g.fill() } const [x, y] = cpx(c); g.globalAlpha = .9; g.strokeStyle = col; g.lineWidth = V.s * .035; const r = V.s * (.3 + .05 * Math.sin(time * 5)); g.beginPath(); g.ellipse(x, y, r, r * TILT, 0, 0, TAU); g.stroke(); for (let k = 0; k < 4; k++) { const a = k * TAU / 4; g.beginPath(); g.moveTo(x + Math.cos(a) * r * .6, y + Math.sin(a) * r * .6 * TILT); g.lineTo(x + Math.cos(a) * r * 1.4, y + Math.sin(a) * r * 1.4 * TILT); g.stroke() } g.globalAlpha = 1 }
function arrow(a, b, col, w, al = 1) { const [x0, y0] = px(a.x, a.y), [x1, y1] = px(b.x, b.y), L = Math.hypot(x1 - x0, y1 - y0); if (L < 3) return; const ux = (x1 - x0) / L, uy = (y1 - y0) / L, h = w * 2.1; g.globalAlpha = al; g.fillStyle = col; g.strokeStyle = '#0a243088'; g.lineWidth = 2; g.beginPath(); g.moveTo(x0 - uy * w / 2, y0 + ux * w / 2); g.lineTo(x1 - ux * h - uy * w / 2, y1 - uy * h + ux * w / 2); g.lineTo(x1 - ux * h - uy * w * 1.25, y1 - uy * h + ux * w * 1.25); g.lineTo(x1, y1); g.lineTo(x1 - ux * h + uy * w * 1.25, y1 - uy * h - ux * w * 1.25); g.lineTo(x1 - ux * h + uy * w / 2, y1 - uy * h - ux * w / 2); g.lineTo(x0 + uy * w / 2, y0 - ux * w / 2); g.closePath(); g.stroke(); g.fill(); g.globalAlpha = 1 }
function star(x, y, r, col) { g.fillStyle = col; g.beginPath(); for (let k = 0; k < 16; k++) { const a = k * TAU / 16 + .2, q = r * (k % 2 ? .52 : 1); g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q * .9) } g.closePath(); g.fill() }
const ghostCv = document.createElement('canvas'), gg = ghostCv.getContext('2d')
function ghost(k, c, a, al, wreck) { const s = V.s, w = Math.ceil(s * 2.2 * DPR); if (ghostCv.width !== w) ghostCv.width = ghostCv.height = w; gg.setTransform(1, 0, 0, 1, 0, 0); gg.clearRect(0, 0, w, w); stack(gg, SHIPS[k], w / DPR / 2, w / DPR / 2, a, s, { wreck }); const [x, y] = cpx(c); g.globalAlpha = al; g.drawImage(ghostCv, x - w / DPR / 2, y - w / DPR / 2, w / DPR, w / DPR); g.globalAlpha = 1 }
function plate(v, now, later, dead) {                                 // the health under a ship: now, and what is left of it
  const [x, y] = px(v.x + v.jx, v.y + v.jy), s = V.s, w = s * (v.k === 'flag' ? .9 : .56), h = Math.max(5, s * .07), X = x - w / 2, Y = y + s * (phone ? .3 : .33)
  g.fillStyle = '#081e29dd'; g.beginPath(); g.roundRect(X - 2, Y - 2, w + 4, h + 4, 4); g.fill()
  g.fillStyle = '#fff07a'; g.beginPath(); g.roundRect(X, Y, w * now / v.m, h, 2); g.fill()
  g.fillStyle = HUE[v.k]; g.beginPath(); g.roundRect(X, Y, w * Math.max(0, later) / v.m, h, 2); g.fill()
  const size = Math.max(13, s * .19)
  if (dead) label('✕', x, Y + h / 2, size * 1.5, '#fff07a'); else label(later < now ? (phone ? `→${later}` : `${now}→${later}`) : now, x, Y + h / 2 + 1, size, later < now ? '#fff07a' : '#fff')
}
let last = 0, showT = 0, step1 = 1 / 60, idleKey = null, awake = 0                 // nobody touching it and nothing playing: twenty pictures a second are enough
for (const k of ['pointermove', 'pointerdown', 'pointerup', 'keydown', 'resize']) addEventListener(k, () => { awake = performance.now() + 900 }, true)
function frame(ms) {
  requestAnimationFrame(frame)
  if (line.length || fx.length || busy || shake) awake = performance.now() + 900
  if (performance.now() > awake && ms - last < 48) return
  const dt = Math.min(.12, (ms - last) / 1000 || 0); last = ms; step1 = dt; showT = ms / 1000
  runLine(dt)
  shake = Math.max(0, shake - dt * .5)
  const sx = shake ? (Math.random() - .5) * shake * V.s : 0, sy = shake ? (Math.random() - .5) * shake * V.s : 0
  g.setTransform(1, 0, 0, 1, 0, 0)
  const wide = cv.width * 1.25, pan = (Math.sin(showT * .02) * .5 + .5) * (wide - cv.width); g.imageSmoothingEnabled = true; g.drawImage(sky, -pan, 0, wide, cv.height)
  g.setTransform(DPR, 0, 0, DPR, 0, 0); g.drawImage(still, sx, sy, W, H)
  g.save(); V.ox += sx; V.oy += sy
  draw()
  V.ox -= sx; V.oy -= sy; g.restore()
}
function draw() {
  const a = busy ? null : proposed(), p = busy || S.end ? null : look(a), key = p ? pvKey + (armed ?? '') : 'busy'
  if (key !== idleKey) { idleKey = key; paintHud(); if (a) sound('aim') }
  const Q = p ? p.S1 : null, me = ships.get(0)
  // lanes as they would be
  if (p) lanes(Q, showT, hoverFoe)
  // where a nudge can take her
  if (p && !a && S.nudge > 0 && !S.anchor && armed == null) for (let d = 0; d < 6; d++) if (find('n' + d)) { const [x, y] = cpx(S.me.c), k = nudge ? 1 : .5 + .15 * Math.sin(showT * 3), r = V.s * (.56 + (nudge ? .08 : 0)); const ux = Math.cos(ang(d)), uy = Math.sin(ang(d)) * TILT; g.globalAlpha = k; g.strokeStyle = '#35d6c8'; g.lineWidth = V.s * .05; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(x + ux * r - uy * V.s * .1 - ux * V.s * .08, y + uy * r + ux * V.s * .08 - uy * V.s * .08); g.lineTo(x + ux * r, y + uy * r); g.lineTo(x + ux * r + uy * V.s * .1 - ux * V.s * .08, y + uy * r - ux * V.s * .08 - uy * V.s * .08); g.stroke(); g.globalAlpha = 1 }
  // a gun in the hand, not yet pointed: every place it can throw you
  const hc = armed != null ? S.hand[armed] : hoverCard != null ? S.hand[hoverCard] : null
  if (p && !a && hc && needsAim(hc) && playable(hc)) fan(hc)
  for (const l of S.later) { const [x, y] = cpx(l.c), n = l.turn - S.turn; ghost(l.k, l.c, Math.PI, .4 + .12 * Math.sin(showT * 3)); g.strokeStyle = HUE[l.k]; g.lineWidth = V.s * .035; g.setLineDash([V.s * .1, V.s * .08]); hexPath(g, x, y, .46); g.stroke(); g.setLineDash([]); label('in ' + n, x, y + V.s * .34, Math.max(12, V.s * .19), HUE[l.k]) }
  if (a) aimLine(p, a)
  // everything on the board, far to near
  const list = [...ships.values()].map((v) => ({ y: v.y + v.jy, v })); for (const c of S.rocks) list.push({ y: cell(c).y, c }); list.sort((q, r) => q.y - r.y)
  for (const { v } of list) if (v) { const [x, y] = px(v.x + v.jx, v.y + v.jy); shadow(g, SHIPS[v.k] || SHIPS.old, x, y, v.a, V.s * v.s) }
  for (const { v, c } of list) {
    if (c != null) { const [x, y] = cpx(c); rock(g, x, y, V.s, c); continue }
    const [x, y] = px(v.x + v.jx, v.y + v.jy); v.flash = Math.max(0, v.flash - .08)
    const bob = v.wreck ? .02 : .05 + .012 * Math.sin(showT * 1.6 + v.id * 2)
    const an = v.id === 0 && a && a.d != null && a.kind === 'card' ? ang(a.d) : v.a
    if (v.id === 0 && Math.abs(turnTo(v, an)) > .01) v.a += turnTo(v, an) * .3
    const goes = p && a && (p.mine.segs.some((q) => q.i === v.id))
    g.globalAlpha = goes ? .55 : 1; stack(g, SHIPS[v.k] || SHIPS.old, x, y, v.a, V.s * v.s, { flash: v.flash * .8, wreck: v.wreck, z: bob }); g.globalAlpha = 1
    if (v.id === hoverFoe) { hexPath(g, x, y, .47); g.strokeStyle = '#fff'; g.lineWidth = 2.5; g.stroke() }
  }
  if (p) results(p, a)
  for (const v of ships.values()) if (v.id > 0 && !v.wreck) {
    if (!p) { plate(v, v.hp, v.hp); continue }
    const f = S.foes.find((q) => q.i === v.id); if (!f) continue
    const f1 = Q.foes.find((q) => q.i === v.id), hx = p.theirs.hit.get(v.id), end = f1 ? (hx ? hx.hp : f1.hp) : 0
    plate(v, f.hp, end, end <= 0)
  }
  effects()
}
function fan(c) {
  for (let d = 0; d < 6; d++) { const act = find(c + '>' + d); if (!act) continue; const r = T.step(S, act), t = tally(r.events, S); if (T.CARDS[T.cardId(c)].gun) { const to = cell(r.state.me.c); if (r.state.me.c !== S.me.c) { arrow({ x: cell(S.me.c).x + DV[(r.state.me.h + 3) % 6][0] * .001, y: cell(S.me.c).y }, to, '#35d6c8', V.s * .05, .55); const [x, y] = px(to.x, to.y); g.globalAlpha = .8; g.fillStyle = '#35d6c8'; g.beginPath(); g.ellipse(x, y, V.s * .12, V.s * .12 * TILT, 0, 0, TAU); g.fill(); g.globalAlpha = 1 } } for (const [i, h] of t.hit) if (i > 0) { const f = S.foes.find((q) => q.i === i); if (f) { const [x, y] = cpx(f.c); label('-' + h.n, x, y - V.s * .42, V.s * .27, h.x > 1 ? '#fff07a' : '#fff') } } }
}
function aimLine(p, a) {
  for (const e of p.ev) if (e.t === 'shot' && e.i === 0 && !e.blank) { const A = cell(e.c), D = DV[e.d], B = e.to >= 0 ? cell(e.to) : { x: A.x + D[0] * 9, y: A.y + D[1] * 9 }, [x0, y0] = px(A.x + D[0] * .5, A.y + D[1] * .5), [x1, y1] = px(B.x, B.y); g.strokeStyle = e.hit > 0 ? '#fff' : '#ffffff77'; g.lineWidth = V.s * (e.hit > 0 ? .06 : .035); g.lineCap = 'round'; g.setLineDash([V.s * .14, V.s * .12]); g.lineDashOffset = -showT * V.s * 1.4; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.setLineDash([]) }
}
function results(p, a) {
  const Q = p.S1, s = V.s, kind = (i) => i === 0 ? 'me' : S.foes.find((f) => f.i === i)?.k ?? Q.foes.find((f) => f.i === i)?.k ?? S.wr.find((w) => w.i === i)?.k ?? S.later.find((l) => l.i === i)?.k ?? 'scrap'
  if (a) {
    for (const q of p.mine.segs) arrow(cell(q.a), cell(q.b), q.i === 0 ? '#35d6c8' : HUE[kind(q.i)] ?? '#cfd5e4', s * (q.i === 0 ? .13 : .1), .85)
    const moved = new Set(p.mine.segs.map((q) => q.i))
    for (const i of moved) { if (i === 0) continue; const f = Q.foes.find((q) => q.i === i), w = Q.wr.find((q) => q.i === i); if (f) ghost(f.k, f.c, faceOf(f), .75); else if (w) ghost(SHIPS[w.k] ? w.k : 'old', w.c, 1, .6, 1) }
    if (moved.has(0)) ghost('me', Q.me.c, ang(Q.me.h), .92)
    for (const e of p.mine.crash) { const A = cell(e.c), [x, y] = px(A.x + DV[e.d][0] * .5, A.y + DV[e.d][1] * .5); star(x, y, s * (.17 + .05 * e.n), '#ffce3d'); star(x, y, s * (.09 + .03 * e.n), '#fff') }
  }
  // what the foes will do with the turn: where they push you, where they go next
  const full = hoverEnd || hoverFoe != null
  for (const q of p.theirs.segs) {
    if (q.i === 0) arrow(cell(q.a), cell(q.b), '#ff7b87', s * .07, .8)
    else if (full && (hoverFoe == null || hoverFoe === q.i) && !S.later.some((l) => l.i === q.i)) arrow(cell(q.a), cell(q.b), HUE[kind(q.i)] ?? '#cfd5e4', s * .045, q.sail ? .75 : .45)
  }
  for (const f of p.fc.foes) if (full && (hoverFoe == null || hoverFoe === f.id)) { const c = T.CELLS.findIndex((z) => z.x === f.x && Math.abs(z.y - f.y) < .01); const k = Q.foes.find((z) => z.i === f.id)?.k; if (k && c >= 0) ghost(k, c, ang(f.heading), .4) }
  for (const e of p.fc.events) if (e.t === 'launch') { ghost(e.k, e.c, ang(e.d), .35 + .2 * Math.sin(showT * 4)); const [x, y] = cpx(e.c); g.globalAlpha = .7; g.strokeStyle = HUE[e.k]; g.lineWidth = s * .03; g.setLineDash([s * .08, s * .08]); hexPath(g, x, y, .4); g.stroke(); g.setLineDash([]); g.globalAlpha = 1 }
  if (hoverEnd) p.theirs.crash.forEach((e) => { const A = cell(e.c), [x, y] = px(A.x + DV[e.d][0] * .5, A.y + DV[e.d][1] * .5); star(x, y, s * .15, '#ffce3dbb') })
  // numbers: what I do to them (large), what they do to me (red)
  for (const [i, h] of p.mine.hit) { const c = i === 0 ? Q.me.c : (S.foes.find((f) => f.i === i)?.c ?? p.mine.pos.get(i)); if (c == null || c < 0) continue; const [x, y] = cpx(c); label('-' + h.n, x, y - s * .5, s * (h.n > 9 ? .42 : .34), i === 0 ? '#ff7b87' : h.x > 1 ? '#fff07a' : '#fff'); if (h.x > 1) label('×' + h.x, x + s * .42, y - s * .62, s * .24, '#fff07a'); if (i && p.mine.dead.has(i)) { const [u, v] = cpx(S.foes.find((f) => f.i === i).c); g.strokeStyle = '#fff07a'; g.lineWidth = s * .06; g.lineCap = 'round'; for (const k of [-1, 1]) { g.beginPath(); g.moveTo(u - s * .24, v - k * s * .2); g.lineTo(u + s * .24, v + k * s * .2); g.stroke() } } }
  const [mx, my] = cpx(Q.me.c), lost = Q.me.hp - p.fc.health, hm = p.theirs.hit.get(0)
  if (hm) { if (lost > 0) label('-' + lost, mx, my + s * .47, s * .44, '#ff7b87', { rim: '#3d0a16' }); else label('0', mx, my + s * .47, s * .38, '#8fe9f2') }
  for (const [i, h] of p.theirs.hit) if (i > 0) { const c = Q.foes.find((f) => f.i === i)?.c; if (c == null) continue; const [x, y] = cpx(c); if (hoverEnd) label('-' + h.n, x + s * .3, y - s * .34, s * .22, '#ffd7a0') }
  if (Q.me.sh > 0) { g.globalAlpha = .55; g.strokeStyle = '#8fe9f2'; g.lineWidth = s * .05; g.beginPath(); g.ellipse(mx, my - s * .08, s * .56, s * .5, 0, 0, TAU); g.stroke(); g.globalAlpha = 1 }
}
function effects() {
  const dt = step1
  for (const f of fx) {
    f.life -= dt; f.age = (f.age || 0) + dt; f.full ??= f.life + dt; const t = clamp(1 - f.life / f.full, 0, 1), s = V.s
    if (f.k === 'bit') { f.x += f.vx * dt; f.y += f.vy * dt; f.vx *= .95; f.vy *= .95; const [x, y] = px(f.x, f.y); g.globalAlpha = 1 - t; g.fillStyle = f.col; g.fillRect(x - s * .03, y - s * .03 - s * .1, s * .06, s * .06) }
    else if (f.k === 'puff') { const [x, y] = px(f.x, f.y); g.globalAlpha = .3 * (1 - t); g.fillStyle = f.col; g.beginPath(); g.ellipse(x, y, s * (f.r + t * .2), s * (f.r + t * .2) * TILT, 0, 0, TAU); g.fill() }
    else if (f.k === 'ring') { const [x, y] = px(f.x, f.y); g.globalAlpha = 1 - t; g.strokeStyle = f.col; g.lineWidth = s * .12 * (1 - t) + 1; const r = s * f.r * ease(t); g.beginPath(); g.ellipse(x, y - s * .1, r, r * TILT, 0, 0, TAU); g.stroke() }
    else if (f.k === 'star') { const [x, y] = px(f.x, f.y); g.globalAlpha = 1 - t; star(x, y - s * .1, s * f.r * (1 + t), '#fff3a8') }
    else if (f.k === 'muzzle') { const [x, y] = px(f.x, f.y); g.globalAlpha = 1 - t; g.fillStyle = '#fff8d8'; g.save(); g.translate(x, y - s * .18); g.scale(1, TILT); g.rotate(ang(f.d)); g.beginPath(); g.ellipse(s * .15 * t, 0, s * (.28 + t * .2), s * .16 * (1 - t * .4), 0, 0, TAU); g.fill(); g.restore() }
    else if (f.k === 'ball') { const q = clamp(f.age / f.dur, 0, 1), [x0, y0] = px(f.x + (f.X - f.x) * Math.max(0, q - .35), f.y + (f.Y - f.y) * Math.max(0, q - .35)), [x, y] = px(f.x + (f.X - f.x) * q, f.y + (f.Y - f.y) * q); g.strokeStyle = f.col; g.lineCap = 'round'; g.lineWidth = s * (f.big ? .2 : .11); g.beginPath(); g.moveTo(x0, y0 - s * .16); g.lineTo(x, y - s * .16); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = s * (f.big ? .1 : .05); g.stroke() }
    else if (f.k === 'hook') { const q = clamp(f.age / f.dur, 0, 1), [x0, y0] = px(f.x, f.y), [x, y] = px(f.x + (f.X - f.x) * q, f.y + (f.Y - f.y) * q); g.strokeStyle = '#e8f2f4'; g.lineWidth = s * .04; g.beginPath(); g.moveTo(x0, y0 - s * .16); g.lineTo(x, y - s * .16); g.stroke(); g.fillStyle = f.col; g.beginPath(); g.arc(x, y - s * .16, s * .08, 0, TAU); g.fill() }
    else if (f.k === 'shell') { const q = clamp(f.age / f.dur, 0, 1), [x, y] = px(f.x + (f.X - f.x) * q, f.y + (f.Y - f.y) * q), up = Math.sin(q * Math.PI) * s * 1.6; g.fillStyle = '#0005'; g.beginPath(); g.ellipse(x, y, s * .12, s * .08, 0, 0, TAU); g.fill(); g.fillStyle = f.col; g.beginPath(); g.arc(x, y - up, s * .13, 0, TAU); g.fill() }
    else if (f.k === 'num') { const [x, y] = px(f.x, f.y); g.globalAlpha = t < .6 ? 1 : 1 - (t - .6) / .4; const q = Math.min(1, f.age * 9); label(f.txt, x, y - s * (.45 + ease(t) * .4 + (f.up || 0) * .4), s * (f.big ? .46 : .32) * (1.5 - .5 * q), f.col); if (f.x2) label('×' + f.x2, x + s * .5, y - s * (.6 + ease(t) * .4 + (f.up || 0) * .4), s * .26, '#fff07a') }
    g.globalAlpha = 1
  }
  fx = fx.filter((f) => f.life > 0)
}
sky = clouds(560, 300, 4)
addEventListener('resize', () => { layout(); paintHand() })
newFight()
requestAnimationFrame(frame)
