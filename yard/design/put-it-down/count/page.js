// The page. Everything seen while laying comes from forecast(), which is the bar itself.
const $ = document.getElementById('board'), NS = 'http://www.w3.org/2000/svg'
const layer = Object.fromEntries(['scene', 'bar', 'hand', 'side', 'drag', 'tip', 'menu'].map((k) => { const g = document.createElementNS(NS, 'g'); g.id = k; $.append(g); return [k, g] }))
for (const k of ['drag', 'tip']) layer[k].setAttribute('pointer-events', 'none')

const INK = '#25272c', IVORY = '#fbf8ef', SIDE = '#c9c2b1', GROUND = '#dedad1', BAD = '#c23b3b', GOODC = '#2f7d4f', BRASS = '#c49a3a'
const MOVER = [{ c: '#dd7a2a', d: '#a85714' }, { c: '#3f73bd', d: '#28508b' }]
const FOLK = { sitter: ['#93508f', '#6b3568'], grabber: ['#c74343', '#8f2a2a'], puller: ['#3f9560', '#286640'], watcher: ['#c9a01c', '#937310'], keeper: ['#545a73', '#363b50'] }
const W = 1728, BX = 250, BW = 290, RH = 86
let H = 934, L = {}

function measure() {
  const w = innerWidth || 1728, h = innerHeight || 934
  H = Math.max(780, Math.min(1200, W * h / w))
  $.setAttribute('viewBox', `0 0 ${W} ${H}`)
  const small = H < 860
  L.small = small
  L.hand = H - (small ? 152 : 178); L.rows = L.hand - (small ? 10 : 16) - 2 * RH; L.head = L.rows - 50; L.lane = L.head - 78
  L.scene = L.lane - 4; L.k = Math.max(.74, Math.min(1.12, L.scene / 440)); L.rise = small ? 74 : 150; L.y0 = L.scene - 26
}

// ---- state of the page
const Q = new URLSearchParams(location.search)
let fight = Q.get('fight') || 'first', deck = Q.get('deck') || 'plain', seed = +(Q.get('seed') || 1 + Math.floor(Math.random() * 9999))
let lesson = null, S, past = [], drag = null, hover = null, playing = null, menu = false, picked = null, ghost = null
const shown = () => drag?.next || S
let order = []
const deal0 = () => { order = [...S.hand, ...S.lays].map((c) => c.id) }
const begin = () => { lesson = null; S = start({ seed, fight, deck }); past = []; playing = null; menu = false; picked = null; deal0(); draw() }

// ---- small drawing words
const t = (x, y, s, size, o = {}) => `<text x="${x}" y="${y}" font-size="${size}" text-anchor="${o.a || 'middle'}" ${o.w ? `font-weight="${o.w}"` : ''} fill="${o.c || INK}" ${o.o ? `opacity="${o.o}"` : ''}>${s}</text>`
const box = (x, y, w, h, r, fill, o = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${o}/>`
const at = (x, y, s, inner, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${inner}</g>`
const line = (d, c, w, o = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${o}/>`
// Marks for what a cell does, about 40 wide, centred on 0 0.
const ICON = {
  heave: (c) => `<path d="M0-22 L20 2 H9 V20 H-9 V2 H-20Z" fill="${c}"/>`,
  down: (c) => `<path d="M0 22 L20-2 H9 V-20 H-9 V-2 H-20Z" fill="${c}"/>`,
  say: (c) => `<path d="M-22-18 H22 V10 H-2 L-14 22 V10 H-22Z" fill="${c}" stroke="${c}" stroke-width="4" stroke-linejoin="round"/>`,
  push: (c) => `<path d="M-22-7 H2 V-18 L20 0 L2 18 V7 H-22Z" fill="${c}"/>` + line('M24-18V18', c, 5),
  breathe: (c) => line('M-20-8 q10-12 20 0 t20 0 M-20 10 q10-12 20 0 t20 0', c, 6),
  brace: (c) => `<path d="M0-22 L19-14 V2 Q17 16 0 23 Q-17 16-19 2 V-14Z" fill="${c}"/>`,
  back: (c) => line('M16-14 H-8 a12 12 0 0 0 0 26 H12 M-4-24 L-16-14 L-4-4', c, 6),
  hand: (c) => `<g fill="${c}"><rect x="-12" y="-2" width="24" height="21" rx="8"/><rect x="-12" y="-17" width="5" height="22" rx="2.5"/><rect x="-5.6" y="-21" width="5" height="24" rx="2.5"/><rect x=".8" y="-20" width="5" height="24" rx="2.5"/><rect x="7" y="-15" width="5" height="20" rx="2.5"/><rect x="-21" y="-2" width="14" height="6" rx="3" transform="rotate(38 -12 2)"/></g>`,
  grip: (c) => `<g fill="${c}"><rect x="-17" y="-8" width="34" height="19" rx="7"/><rect x="-20" y="-15" width="40" height="7" rx="2"/></g>`,
  sit: (c) => `<path d="M-20-6 H20 V6 H15 V20 H9 V6 H-9 V20 H-15 V6 H-20Z" fill="${c}"/><circle cx="0" cy="-16" r="7" fill="${c}"/>`,
  pull: (c) => `<path d="M0 22 L20-2 H9 V-20 H-9 V-2 H-20Z" fill="${c}"/>`,
  grab: (c) => line('M-18-12 Q-18 14 0 14 Q18 14 18-12 M0 14 V24 M-18-12 l7 6 M18-12 l-7 6', c, 6),
  look: (c) => `<path d="M-24 0 Q0-24 24 0 Q0 24-24 0Z" fill="none" stroke="${c}" stroke-width="5"/><circle r="8" fill="${c}"/>`,
}
const shape = (kind, c, d) => ({
  sitter: `<rect x="-34" y="-58" width="68" height="58" rx="12" fill="${d}"/><rect x="-34" y="-62" width="58" height="60" rx="12" fill="${c}"/><circle cx="-5" cy="-76" r="19" fill="${c}"/>`,
  grabber: `<path d="M6-94 L42 0 H-22Z" fill="${d}"/><path d="M-2-96 L32-2 H-36Z" fill="${c}"/><circle cx="-2" cy="-92" r="17" fill="${c}"/>`,
  puller: `<circle cx="7" cy="-33" r="33" fill="${d}"/><circle cx="0" cy="-35" r="33" fill="${c}"/><circle cx="0" cy="-78" r="17" fill="${c}"/>`,
  watcher: `<rect x="-12" y="-104" width="34" height="104" rx="15" fill="${d}"/><rect x="-18" y="-106" width="34" height="104" rx="15" fill="${c}"/><circle cx="-1" cy="-84" r="12" fill="${IVORY}"/><circle cx="-4" cy="-84" r="5.5" fill="${INK}"/>`,
  keeper: `<path d="M-42 0 V-74 L8-112 L54-74 V0Z" fill="${d}"/><path d="M-48-2 V-76 L0-114 L44-76 V-2Z" fill="${c}"/><circle cx="-2" cy="-110" r="22" fill="${c}"/><rect x="-28" y="-128" width="52" height="11" rx="4" fill="${d}"/>`,
})[kind]
const folk = (kind, x, y, s, o = '') => `<g transform="translate(${x} ${y}) scale(${s})" ${o}>${shape(kind, ...FOLK[kind])}</g>`

// ---- the scene
const sw = () => 880 / S.goal
const feet = (p) => 620 + p * sw()
const slope = () => L.rise / 960
const ground = (x) => L.y0 - Math.max(0, Math.min(1500, x) - 0) * slope() * .94
function piano(o = 1, only) {
  if (only) return `<path d="M-168-96 H-120 V-122 L120-206 L172-118 V-60 H-168Z" fill="none" stroke="${INK}" stroke-width="4" stroke-dasharray="10 9" opacity="${o}"/>`
  return `<g opacity="${o}">
    <path d="M-128-66 V-20 M12-66 V-20 M136-66 V-20" stroke="#17181c" stroke-width="15"/><g fill="${BRASS}"><circle cx="-128" cy="-16" r="8"/><circle cx="12" cy="-16" r="8"/><circle cx="136" cy="-16" r="8"/></g>
    <path d="M-104-120 L128-212 L170-120Z" fill="#7a5a3c"/><path d="M-110-122 L126-218 L134-210 L-98-116Z" fill="#3a3d46"/><path d="M84-122 L98-196" stroke="#17181c" stroke-width="6"/>
    <path d="M-172-92 H-118 V-124 H150 Q178-124 178-98 V-62 H-172Z" fill="#17181c"/><path d="M-172-94 H-112 V-124 H146 Q170-124 170-100 V-70 H-172Z" fill="#34373f"/>
    <path d="M-104-114 H140 Q158-114 160-100" fill="none" stroke="#5b606c" stroke-width="4"/>
    <rect x="-176" y="-103" width="62" height="11" rx="2" fill="${IVORY}"/><path d="M-166-103v7M-156-103v7M-142-103v7M-132-103v7M-122-103v7" stroke="${INK}" stroke-width="5"/></g>`
}
// One mover, feet at 0 0; `side` 1 stands left of the piano and faces right.
function mover(row, on, shake, busy) {
  const { c, d } = MOVER[row], f = row ? 1 : -1, big = row ? 1 : .88, j = shake ? Math.sin(performance.now() / 24) * 3 * Math.min(3, shake) : 0
  const arm = (dx, dy, x, y) => line(`M${f * dx} ${dy} L${x} ${y}`, d, 15) + `<circle cx="${x}" cy="${y}" r="10" fill="${c}"/>`
  const w = row ? 66 : 46, h = row ? 92 : 104
  return `<g transform="translate(${j} 0)"><rect x="${-w / 2}" y="-34" width="${w * .36}" height="34" rx="7" fill="${d}"/><rect x="${w * .14}" y="-34" width="${w * .36}" height="34" rx="7" fill="${d}"/>
    <rect x="${-w / 2 + 6}" y="${-h - 26}" width="${w}" height="${h}" rx="20" fill="${d}"/><rect x="${-w / 2}" y="${-h - 30}" width="${w}" height="${h}" rx="20" fill="${c}"/>
    <circle cx="${f * 5}" cy="${-h - 48}" r="${25 * big}" fill="${c}"/><circle cx="${f * 14}" cy="${-h - 50}" r="3.5" fill="${INK}"/>
    ${on ? arm(14, -h + 2, f * 58, -76) + arm(6, -h + 14, f * 62, -58) : arm(10, -h - 4, f * 40, -h - 54) + arm(-16, -h - 4, -f * 40, -h - 50)}
    ${busy || ''}</g>`
}
// p: where it stands; e: the beat being shown, or nothing
function group(p, e, o = {}) {
  const cx = feet(p) - 290 * L.k, k = L.k, x = cx, y = ground(cx), ang = -Math.atan(slope() * .94) * 57.3, lift = o.lift || 0
  const on = e ? e.on : [1, 1], fall = e?.fall ? 26 : 0
  let s = `<g transform="translate(0 ${-lift + fall}) rotate(${fall ? 5 : (o.tilt || 0)})">${at(0, -8, 1, piano())}`
  const doing = (who, kind, n, missed) => {
    const f = S.people[who].kind, m = missed ? 'opacity=".45"' : ''
    if (kind === 'sit') return folk(f, 30, -214, .8, m)
    if (kind === 'pull') return folk(f, -72, 44, .74, m) + line('M-72 -8 L-92 -66', FOLK[f][1], 9)
    return ''
  }
  const acts = !e ? [] : [...new Map([...marksOn(e.b, o.state || S).filter((m) => !e.gone.includes(m.who) && e.will[m.who] > 0).map((m) => [m.kind + m.who, { ...m }]), ...e.acts.map((a) => [a.kind + a.who, a])]).values()]
  for (const a of acts) s += doing(a.who, a.kind, a.n, a.missed)
  s += '</g>'
  s += at(-236, 4, 1, mover(1, on[1], e?.hurt.find((h) => h.why === 'alone' && h.row === 1)?.n)) + at(236, 4, 1, mover(0, on[0], e?.hurt.find((h) => h.why === 'alone' && h.row === 0)?.n))
  for (const a of acts) {
    const f = S.people[a.who].kind, m = a.missed ? 'opacity=".45"' : ''
    if (a.kind === 'grab') { const X = a.row ? -318 : 318; s += folk(f, X, 8, .86, m) + line(`M${X} -52 L${a.row ? -262 : 262} -80`, FOLK[f][1], 10) }
    if (a.kind === 'look') s += folk(f, 60, 40, .9, m)
  }
  if (e) for (const row of [0, 1]) {
    const X = row ? -236 : 236
    if (e.said[row]) s += at(X, -226, 1.15, ICON.say(INK) + t(0, 8, e.said[row], 24, { c: IVORY }))
    if (e.h[row] && !e.stopped) s += at(X + (row ? -58 : 58), -140, 1.1, ICON.heave(MOVER[row].d) + t(0, 14, e.h[row], 22, { c: IVORY }))
    if (e.pushed[row]) s += at(X, -226, 1.1, ICON.push(INK))
  }
  return `<g transform="translate(${x} ${y}) rotate(${ang}) scale(${k})" ${o.o ? `opacity="${o.o}"` : ''}>${s}</g>`
}
const marksOn = (b, s = S) => s.marks.filter((m) => m.beat <= b && b < m.beat + m.len)
function stairs() {
  let d = `M-10 ${L.scene + 4} V${ground(0)}`
  const n = Math.round(1500 / sw()), x0 = 1500 - n * sw()
  for (let i = 0; i <= n; i++) { const x = x0 + i * sw(); d += ` H${x.toFixed(1)} V${ground(x + sw()).toFixed(1)}` }
  d += ` H${W + 10} V${L.scene + 4}Z`
  const wall = box(-10, 0, W + 20, L.scene + 4, 0, '#e9e6de') + `<path d="M-10 ${ground(0) - 190 * L.k} L1500 ${ground(1500) - 190 * L.k} H${W + 10} v14 H1500 L-10 ${ground(0) - 176 * L.k}Z" fill="#d8d4c9"/>`
  return wall + `<path d="${d}" fill="#b9b4a7"/><path d="${d}" fill="none" stroke="#a19b8c" stroke-width="2"/>` + box(1500, ground(1500), 240, 9, 0, BRASS)
}
function scene(v = {}) {
  const f = v.f || forecast(shown()), e = v.e, p = v.p ?? S.pos, will = v.will || S.people.map((q) => q.will)
  let s = stairs()
  if (!v.live) {
    const seen = {}
    f.beats.forEach((q, i) => { (seen[q.pos] ??= []).push(i + 1) })
    for (const [q, on] of Object.entries(seen)) { const X = feet(+q), w = 14 + on.length * 17; s += box(X - w / 2, ground(X) + 10, w, 28, 7, +q > S.pos ? INK : '#8f897b') + t(X, ground(X) + 32, on.join(' '), 22, { c: IVORY }) }
    if (f.pos !== S.pos) { const cx = feet(f.pos) - 290 * L.k; s += `<g transform="translate(${cx} ${ground(cx)}) rotate(${-Math.atan(slope() * .94) * 57.3}) scale(${L.k})">${at(0, -8, 1, piano(.55, 1))}</g>` }
  }
  // the people who wait on the landing
  const live = S.people.map((q, i) => i).filter((i) => will[i] > 0), busy = e ? new Set([...marksOn(e.b).map((m) => m.who)]) : new Set()
  const wide = Math.min(78, 210 / live.length)
  live.forEach((i, n) => {
    const q = S.people[i], X = 1732 - wide * (live.length - n) + wide / 2 - (q.kind === 'keeper' ? 42 : 8), Y = ground(1500), k = (q.kind === 'keeper' ? 1.15 : .8) * Math.max(.85, L.k), after = v.live ? will[i] : f.will[i]
    s += `<g data-folk="${i}" opacity="${busy.has(i) ? .25 : 1}">${box(X - wide / 2, Y - 190 * L.k, wide, 190 * L.k, 0, 'transparent')}${folk(q.kind, X, Y, k)}</g>`
    const top = Y - (q.kind === 'keeper' ? 158 : 116) * Math.max(.85, L.k) - 8
    s += t(X, top, will[i], 30) + (after < will[i] ? t(X, top - 30, after <= 0 ? 'gone' : after, 26, { c: GOODC }) : '')
  })
  s += group(p, e, v)
  // what is left of their strength
  const h = v.health ?? S.health, a = v.live ? h : f.health
  s += t(40, 42, 'Strength', 24, { a: 'start', o: .65 }) + t(38, 108, h, 68, { a: 'start', w: 700 }) + (a !== h ? t(h > 9 ? 126 : 88, 106, '&#8594; ' + a, 48, { a: 'start', c: a < h ? BAD : GOODC, w: 700 }) : '')
  s += box(40, 122, 270, 14, 7, '#cbc6ba') + box(40, 122, 270 * h / S.max, 14, 7, a < h ? BAD : INK) + box(40, 122, 270 * Math.min(a, h) / S.max, 14, 7, INK)
  s += t(1492, ground(1500) - 10, `${Math.max(0, S.goal - Math.round(p))} to go`, 26, { a: 'end', o: .7 })
  if (v.float) s += v.float
  if (f.over && !v.live && !S.over) s += t(W / 2, 60, f.over === 'won' ? 'This gets it past them' : 'This is where they put it down', 40, { c: f.over === 'won' ? GOODC : BAD, w: 700 })
  layer.scene.innerHTML = s
}

// ---- a card as a piece: as many cells as it takes beats
const does = (c) => c.lift ? 'heave' : c.h && c.s ? 'both' : c.h ? 'heave' : c.s ? 'say' : c.p ? 'push' : c.r ? 'breathe' : c.b ? 'brace' : c.back ? 'back' : c.off ? 'hand' : null
function cellFace(c, x, y, w, h, row, plus, val, dark) {
  const k = does(c), cx = x + w / 2, cy = y + h / 2 + 8, ink = dark ? IVORY : INK, z = Math.min(1, h / 80)
  let s = ''
  if (c.off) s += `<path d="${Array.from({ length: Math.ceil((w + h) / 16) }, (_, i) => { const q = i * 16; return `M${x + Math.max(0, q - h)} ${y + Math.min(h, q)}L${x + Math.min(w, q)} ${y + Math.max(0, q - w)}` }).join('')}" stroke="${dark ? '#4b4e57' : '#e0dac9'}" stroke-width="6"/>`
  if (!k) return s + [-16, 0, 16].map((d) => `<circle cx="${cx + d}" cy="${cy}" r="4.5" fill="${ink}" opacity=".45"/>`).join('')
  const num = (base, g) => { const n = base + (plus || 0) + (row === undefined ? 0 : g[row]); return n }
  if (k === 'both') return s + at(cx - 50, cy, .72 * z, ICON.heave(ink)) + t(cx - 32, cy + 12, num(c.h, GOOD.h), 36 * z, { a: 'start', c: ink }) + at(cx + 18, cy, .7 * z, ICON.say(ink)) + t(cx + 38, cy + 12, num(c.s, GOOD.s), 36 * z, { a: 'start', c: ink })
  const n = val ?? (c.lift ? '' : c.h ? num(c.h, GOOD.h) + (c.dig ? '+' : '') : c.s ? num(c.s, GOOD.s) : c.p ? num(c.p, GOOD.p) : c.r ? c.r : '')
  return s + at(cx - (n === '' ? 0 : 20), cy, z, ICON[k](ink)) + (n === '' ? '' : t(cx + 12, cy + 14, n, 42 * z, { a: 'start', c: ink, w: 700 }))
}
// x y: corner of the piece; cw, rh: one cell. `vals[row]` are the numbers it really gives on the bar.
function piece(name, x, y, cw, rh, o = {}) {
  const c = CARDS[name], n = c.cells.length, w = cw * n - 10, dark = name === 'lift', rows = c.both ? 2 : 1, h = rh * rows - 12, ring = c.stays ? BRASS : dark ? '#000' : '#a9a290'
  let s = box(x + 5, y + 6 + 7, w, h, 12, dark ? '#000' : c.stays ? '#93701f' : SIDE) + box(x + 5, y + 6, w, h, 12, dark ? '#33363e' : IVORY, `stroke="${ring}" stroke-width="${c.stays ? 5 : 2}"`)
  const id = 'c' + Math.random().toString(36).slice(2, 8)
  let faces = ''
  for (let r = 0; r < rows; r++) c.cells.forEach((cell, i) => { const row = c.both ? r : o.row; faces += cellFace(cell, x + 5 + i * cw, y + 6 + r * rh + (rows > 1 && rh < 84 ? 9 - r * 7 : 0), cw - (i === n - 1 ? 10 : 0), rh - 12, row, o.plus, o.vals?.[c.both ? r : 0]?.[i], dark) })
  s += `<clipPath id="${id}">${box(x + 7, y + 8, w - 4, h - 4, 10, '#000')}</clipPath><g clip-path="url(#${id})">${faces}</g>`
  for (let i = 1; i < n; i++) s += `<path d="M${x + i * cw} ${y + 16}v${h - 20}" stroke="${ring}" stroke-width="2" stroke-dasharray="5 6"/>`
  if (c.both) s += `<path d="M${x + 14} ${y + rh}h${w - 18}" stroke="${ring}" stroke-width="2" stroke-dasharray="5 6"/>`
  return s + t(x + 17, y + 30, c.name, 21, { a: 'start', c: dark ? IVORY : INK, o: .8 })
}
function text(name, plus = 0) {
  const c = CARDS[name], parts = []
  const k = c.cells.find((q) => Object.keys(q).length) || {}
  if (name === 'lift') return ['Both heave: 1 each for every quiet beat right before it,', 'those at the end of the last bar too. Always here.']
  if (name === 'off') return ['His hands are off for this beat.', 'Press an empty beat. Always there.']
  if (k.h) parts.push(`Heaves ${k.h + plus} stairs${k.dig ? `, and ${k.dig} more for each beat he held it alone in this bar` : ''}.`)
  if (k.s) parts.push(`Wears down whoever acts on that beat by ${k.s + plus}.`)
  if (k.p) parts.push(`Whoever acts on that beat does not, and loses ${k.p}. Hands off.`)
  if (k.r) parts.push(`${k.r} strength back on each beat. Hands off.`)
  if (k.b) parts.push('Alone costs him nothing here, and nobody can grab him.')
  if (k.back) parts.push('Whoever acts on that beat falls over: he does not, and loses his own number. Hands off.')
  if (c.stays) parts.push('Stays on the bar.' + (c.grows === 'step' ? ' +1 whenever both heave on its beat.' : c.grows === 'heard' ? ' +1 whenever somebody hears it.' : c.grows === 'alone' ? ' +1 for each bar in which he holds it alone.' : ''))
  else if (k.h || k.s) parts.push('Both on the same beat: double.')
  return parts
}
const FOLKTEXT = {
  sit: (n) => ['Sits on it. It cannot be heaved then,', `and holding it alone costs ${n} more.`],
  grab: (n, r) => [`Grabs ${r === undefined ? 'one of them' : 'the one ' + ROW[r].toLowerCase()}: ${n} strength,`, 'unless his hands are off the piano.'],
  pull: (n) => [`Pulls it ${n} stairs down,`, 'unless both have their hands on it.'],
  look: (n) => [`Watches. If it is heaved then, he costs you ${n}.`],
}

// ---- the bar
const cx = (b) => BX + b * BW, ry = (row) => L.rows + row * RH
function barView(now) {
  const st = shown(), f = forecast(st), g = grid(st)
  let s = box(-10, L.lane - 4, W + 20, H, 0, GROUND) + box(BX - 6, L.lane + 2, BW * 4 + 12, L.rows + 2 * RH - L.lane + 4, 16, '#c8c3b6')
  for (let b = 0; b < 4; b++) {
    const e = f.beats[b], X = cx(b), lit = now === b || hover?.beat === b
    s += box(X + 3, L.lane + 6, BW - 6, L.rows + 2 * RH - L.lane - 6, 12, lit ? '#f4f0e4' : '#d6d1c5')
    // what comes of the beat
    const y = L.head + 36
    s += `<g opacity="${e ? 1 : .25}">` + t(X + 30, y + 3, b + 1, 40, { w: 700, o: .8 })
    if (e) {
      let q = X + 72
      const add = (icon, n, c) => { s += at(q + 14, y - 11, .66, ICON[icon](c)) + t(q + 34, y, n, 34, { a: 'start', c, w: 700 }); q += 48 + String(n).length * 21 }
      if (e.up) add('heave', e.up, GOODC); if (e.stopped) { add('heave', e.stopped, '#9a9486'); s += line(`M${q - 60} ${y - 12}h52`, BAD, 5) }
      if (e.down) add('down', e.down, BAD)
      const d = e.hurt.reduce((a, h) => a + h.n, 0); if (d) { s += t(q + 4, y, '&#8722;' + d, 34, { a: 'start', c: BAD, w: 700 }); q += 64 }
      if (e.rest) { s += t(q + 4, y, '+' + e.rest, 34, { a: 'start', c: GOODC, w: 700 }); q += 56 }
      if (e.fall) s += t(q + 4, y, 'falls', 28, { a: 'start', c: BAD })
    }
    s += '</g>'
    for (const row of [0, 1]) {
      const empty = !g[row][b]
      s += `<g data-cell="${row}${b}" data-do="1">${box(X + 5, ry(row) + 5, BW - 10, RH - 10, 12, lit ? '#e7e1d1' : '#c6c0b2')}${empty ? at(X + BW / 2, ry(row) + RH / 2, .9, ICON.grip('#98917f')) : ''}</g>`
    }
  }
  // people: on which beats, and where they will be next time
  let over = ''
  for (const m of st.marks) {
    const q = S.people[m.who]; if (q.will <= 0) continue
    const X = cx(m.beat), w = BW * m.len, both = st.marks.filter((o) => o !== m && o.beat < m.beat + m.len && m.beat < o.beat + o.len), k = both.length ? 1 / (both.length + 1) : 1
    const slot = both.filter((o) => st.marks.indexOf(o) < st.marks.indexOf(m)).length, x = X + 8 + (m.len === 1 ? slot * k * (BW - 12) : slot ? BW * (1 - k) : 0), ww = both.length && m.len === 1 ? k * (BW - 12) - 6 : both.length && m.len > 1 ? w - 16 - (both.some((o) => o.beat === m.beat) && slot ? BW * k : 0) - (both.some((o) => o.beat > m.beat) ? BW * k : 0) : w - 16
    const gone = f.beats.some((e) => e.b >= m.beat && e.b < m.beat + m.len && (e.gone.includes(m.who) || e.acts.some((a) => a.who === m.who && a.kind === m.kind && a.missed))) || f.beats.some((e) => e.b < m.beat && e.will[m.who] <= 0)
    const [c, d] = FOLK[q.kind], tight = ww < 170, y = L.lane + 14
    s += `<g data-mark="${st.marks.indexOf(m)}" opacity="${gone ? .38 : 1}">${box(x, y + 6, ww, 52, 12, d)}${box(x, y, ww, 52, 12, c)}`
    s += folk(q.kind, x + (tight ? 22 : 30), y + 47, q.kind === 'keeper' ? .32 : .4, 'style="filter:brightness(1.7)"') + at(x + (tight ? 62 : 92), y + 26, tight ? .68 : .8, ICON[m.kind](IVORY)) + t(x + (tight ? 84 : 118), y + 38, m.n, 34, { c: IVORY, a: 'start', w: 700 })
    if (m.kind === 'grab' && !tight) s += at(x + ww - 24, y + 26, .8, `<path d="M-12-22 H12 V22 H-12Z" fill="${d}"/>` + (m.row ? `<rect x="-9" y="2" width="18" height="17" rx="3" fill="${MOVER[1].c}"/>` : `<rect x="-9" y="-19" width="18" height="17" rx="3" fill="${MOVER[0].c}"/>`))
    if (gone) s += line(`M${x + 12} ${y + 26}h${ww - 24}`, IVORY, 6)
    s += '</g>'
    if (m.kind === 'grab' && !gone) over += `<rect opacity="${f.beats[m.beat]?.acts.some((a) => a.kind === 'grab' && a.who === m.who && a.n) ? 1 : .3}" x="${X + 6}" y="${ry(m.row) + 6}" width="${BW - 12}" height="${RH - 12}" rx="12" fill="none" stroke="${c}" stroke-width="6" stroke-dasharray="14 10" pointer-events="none"/>`
  }
  for (const m of f.next) { const q = S.people[m.who], [c] = FOLK[q.kind]; s += box(cx(m.beat) + 14 + m.who * 9, L.lane - 1, BW * m.len - 28 - m.who * 18, 8, 4, c, 'opacity=".55"') }
  // what lies there
  const show = (l, i, kind) => {
    const c = CARDS[l.card]
    if (l.card === 'off') return `<g data-lay="${i}">${box(cx(l.beat) + 7, ry(l.row) + 7, BW - 14, RH - 14, 12, '#ece8dc', 'stroke="#a9a290" stroke-width="3" stroke-dasharray="9 7"')}${at(cx(l.beat) + BW / 2, ry(l.row) + RH / 2, 1, ICON.hand(MOVER[l.row].c))}</g>`
    const vals = [0, 1].map((r) => c.cells.map((cell, k) => { const row = c.both ? r : l.row, e = f.beats[l.beat + k]; return cell.lift ? (e ? e.h[row] : '') : cell.dig ? (e ? e.h[row] : undefined) : undefined }))
    return `<g data-${kind}="${i}">${piece(l.card, cx(l.beat), ry(c.both ? 0 : l.row), BW, RH, { row: l.row, plus: l.plus, vals })}</g>`
  }
  st.stays.forEach((l, i) => { if (g[l.row].some((q) => q?.from === l)) s += show(l, i, 'stay') })
  st.lays.forEach((l, i) => { s += `<g ${drag?.next && i === st.lays.length - 1 ? 'opacity=".72"' : ''}>${show(l, i, 'lay')}</g>` })
  s += over
  // the count: how many quiet beats there have been, for LIFT
  f.beats.forEach((e, b) => { if (e.quiet) s += `<g pointer-events="none">${box(cx(b) + BW / 2 - 23, L.rows + RH - 21, 46, 42, 12, '#33363e')}${t(cx(b) + BW / 2, L.rows + RH + 11, e.quiet, 30, { c: IVORY, w: 700 })}</g>` })
  // twice, where both do the same
  f.beats.forEach((e, b) => { if (e.step || e.twice) s += `<g pointer-events="none"><circle cx="${cx(b) + BW - 30}" cy="${L.rows + RH}" r="25" fill="${BRASS}"/>${t(cx(b) + BW - 30, L.rows + RH + 10, '&#215;2', 28, { c: '#fff', w: 700 })}</g>` })
  if (st.turn) s += `<g data-weight="1">${box(24, L.lane + 14, 208, 56, 12, INK)}${at(66, L.lane + 62, .19, piano())}${t(112, L.lane + 53, '&#8722;' + st.turn, 34, { a: 'start', c: IVORY, w: 700 })}</g>`
  // who
  for (const row of [0, 1]) s += `<g data-who="${row}">${box(24, ry(row) + 5, 208, RH - 10, 14, MOVER[row].d)}${box(24, ry(row), 208, RH - 12, 14, MOVER[row].c)}${t(40, ry(row) + 33, ROW[row], 27, { a: 'start', c: '#fff', w: 700 })}${(row ? ['heave'] : ['say', 'push']).map((k, i) => at(56 + i * 88, ry(row) + 54, .56, ICON[k]('#fff')) + t(76 + i * 88, ry(row) + 63, '+1', 25, { a: 'start', c: '#fff' })).join('')}</g>`
  layer.bar.innerHTML = s
}

// ---- hand, buttons
let slots = []
const whole = () => [...S.hand, ...S.lays.filter((l) => l.id !== undefined)].sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id))
function handView() {
  // the hand keeps its places for the whole turn: what is on the bar leaves its place empty
  const cards = [{ id: 'lift', card: 'lift' }, ...whole()], lies = (c) => c.id === 'lift' ? S.lays.some((l) => l.card === 'lift') : !S.hand.some((h) => h.id === c.id)
  const n = cards.reduce((a, c) => a + CARDS[c.card].cells.length, 0), gap = 22, cw = Math.min(158, (1580 - gap * cards.length) / Math.max(1, n)), hh = H - L.hand - 14
  let x = 44, s = ''; slots = []
  cards.forEach((c, i) => {
    const card = CARDS[c.card], w = cw * card.cells.length, rh = card.both ? hh / 2 : Math.min(hh * .72, 100), y = L.hand + (card.both ? 0 : (hh - rh) / 2)
    if (lies(c)) s += box(x + 5, y + 6, w - 10, rh * (card.both ? 2 : 1) - 12, 12, 'none', 'stroke="#c4beaf" stroke-width="3" stroke-dasharray="8 8"')
    else {
      slots.push({ ...c, x, y, w, h: rh * (card.both ? 2 : 1), cw, rh })
      s += `<g data-card="${c.id}" opacity="${drag?.id === c.id ? .15 : 1}" ${picked === c.id ? 'transform="translate(0 -12)"' : ''}>${piece(c.card, x, y, cw, rh)}${t(x + w - 24, y + 28, i || 'L', 19, { o: .5, c: c.card === 'lift' ? IVORY : INK })}</g>`
    }
    x += w + gap
  })
  layer.hand.innerHTML = s
}
function sideView() {
  const X = 1440, y = L.rows, can = !playing && !S.over, back = past.length && !playing
  layer.side.innerHTML = `<g data-do="end" opacity="${can ? 1 : .4}">${box(X, y + 12, 262, 2 * RH - 72, 18, '#8f2a2a')}${box(X, y + 2, 262, 2 * RH - 72, 18, BAD)}${t(X + 131, y + 2 + RH - 22, 'END TURN', 38, { c: '#fff', w: 700 })}</g>
    <g data-do="undo" opacity="${back ? 1 : .35}">${box(X, y + 2 * RH - 50, 262, 46, 12, '#c8c3b6')}${t(X + 131, y + 2 * RH - 18, 'UNDO', 26)}</g>
    <g data-do="menu">${box(W - 92, H - 76, 66, 54, 12, '#c8c3b6')}${line(`M${W - 75} ${H - 59}h32M${W - 75} ${H - 49}h32M${W - 75} ${H - 39}h32`, INK, 5)}</g>
    ${t(X + 131, L.lane + 42, 'Bar ' + (S.turn + 1), 26, { o: .55 })}`
}
function menuView() {
  if (!menu && !(S.over && !playing)) { layer.menu.innerHTML = lessonView(); return }
  const btn = (x, y, w, name, act, on) => `<g data-do="${act}">${box(x, y + 6, w, 62, 14, on ? '#7d611c' : '#a9a290')}${box(x, y, w, 62, 14, on ? BRASS : IVORY)}${t(x + w / 2, y + 41, name, 28, { c: on ? '#fff' : INK })}</g>`
  let s = `<rect data-do="shut" x="0" y="0" width="${W}" height="${H}" fill="#25272c" opacity=".45"/>`
  if (menu) {
    const x = 394, y = H / 2 - 220
    s += box(x, y, 940, 440, 26, '#efece4') + ['Fight', 'Deck', 'Seed ' + seed].map((n, i) => t(x + 40, y + 78 + i * 112, n, 30, { a: 'start' })).join('')
    s += Object.keys(FIGHTS).map((k, i) => btn(x + 200 + i * 236, y + 38, 216, k, 'fight:' + k, k === fight)).join('') + Object.keys(DECKS).map((k, i) => btn(x + 200 + i * 177, y + 150, 160, k, 'deck:' + k, k === deck)).join('')
    s += btn(x + 200, y + 262, 330, 'New seed', 'seed') + btn(x + 550, y + 262, 338, 'Same again', 'again') + btn(x + 200, y + 350, 688, 'Teach me', 'teach')
  } else {
    const won = S.over === 'won', y = H / 2 - 150
    s += box(464, y, 800, 300, 26, '#efece4') + t(864, y + 86, won ? (S.pos >= S.goal ? 'Past this floor' : 'They let it pass') : 'It stays here', 54, { w: 700, c: won ? GOODC : BAD }) + t(864, y + 140, won ? `${S.turn + 1} bars, ${S.health} strength left` : `${S.goal - S.pos} stairs short`, 28, { o: .7 })
    s += btn(504, y + 190, 350, 'Same again', 'again') + btn(874, y + 190, 350, won && fight !== 'boss' ? 'Next fight' : 'New seed', won && fight !== 'boss' ? 'next' : 'seed') + btn(724, y + 316, 280, 'Choose', 'menu')
  }
  layer.menu.innerHTML = s
}
function draw() { if (playing) { barView(playing.b); handView(); sideView(); return } if (!playing) scene(hover && forecast(shown()).beats[hover.beat] ? poseOf(hover.beat) : {}); barView(playing?.b); handView(); sideView(); menuView() }
const poseOf = (b) => { const f = forecast(shown()), e = f.beats[b]; return { f, e, p: e.pos, state: shown() } }

// ---- a word on what is under the finger
function tip(lines, x, y) {
  if (!lines) { layer.tip.innerHTML = ''; return }
  const w = Math.max(...lines.map((l) => l.length)) * 13.2 + 44, h = lines.length * 34 + 24, X = Math.max(16, Math.min(W - w - 16, x - w / 2)), Y = Math.max(10, y - h - 14)
  layer.tip.innerHTML = box(X, Y, w, h, 12, INK, 'opacity=".95"') + lines.map((l, i) => t(X + 22, Y + 41 + i * 34, l, 25, { a: 'start', c: IVORY })).join('')
}
function about(el) {
  const c = el?.closest?.('[data-card]'), l = el?.closest?.('[data-lay]'), y = el?.closest?.('[data-stay]'), m = el?.closest?.('[data-mark]'), f = el?.closest?.('[data-folk]'), w = el?.closest?.('[data-who]'), e = el?.closest?.('[data-cell]')
  if (c) { const s = slots.find((q) => String(q.id) === c.dataset.card); return s && [text(s.card), s.x + s.w / 2, s.y] }
  if (l || y) { const q = l ? S.lays[+l.dataset.lay] : S.stays[+y.dataset.stay]; return q && [text(q.card, q.plus), cx(q.beat) + CARDS[q.card].cells.length * BW / 2, ry(CARDS[q.card].both ? 0 : q.row)] }
  if (m) { const q = S.marks[+m.dataset.mark]; return [FOLKTEXT[q.kind](q.n, q.row), cx(q.beat) + BW / 2, L.lane + 6] }
  if (f) { const i = +f.dataset.folk, q = S.people[i], mine = S.marks.filter((o) => o.who === i); return [[PEOPLE[q.kind].name + '. ' + q.will + ' more words and he goes.', ...mine.filter((o, k) => mine.findIndex((p) => p.kind === o.kind) === k).flatMap((o) => FOLKTEXT[o.kind](o.n, o.row))], 1600, ground(1500) - 60] }
  if (el?.closest?.('[data-weight]')) return [['It is heavy. Each bar takes', 'one more strength than the last.'], 200, L.lane + 10]
  if (w) return [+w.dataset.who ? ['The one below heaves 1 more.', 'Holding it alone costs 1, then 2, then 4.'] : ['The one above speaks and pushes 1 more.', 'Holding it alone costs 2, then 4, then 8.'], 230, ry(+w.dataset.who)]
  return null
}

// ---- touch
const point = (ev) => { const m = $.getScreenCTM(); return { x: (ev.clientX - m.e) / m.a, y: (ev.clientY - m.f) / m.d } }
const set = (n) => { past.push(S); S = n; learn() }
// Lay card `id` at row, beat on state s; whatever is in the way goes back to the hand.
function put(s, id, row, beat) {
  const name = id === 'lift' || id === 'off' ? id : s.hand.find((h) => h.id === id)?.card, c = CARDS[name]
  if (!c || beat < 0 || beat + c.cells.length > BEATS) return null
  for (let i = s.lays.length - 1; i >= 0; i--) { const l = s.lays[i], o = CARDS[l.card]; if (l.beat < beat + c.cells.length && beat < l.beat + o.cells.length && (o.both || c.both || l.row === row)) s = take(s, i) }
  return step(s, `${id}@${c.both ? 0 : row}${beat}`).state
}
function spotAt(p) {
  const c = CARDS[drag.card], x = p.x - drag.dx * BW, beat = Math.max(0, Math.min(BEATS - c.cells.length, Math.round((x - BX) / BW)))
  if (p.y < L.lane - 40 || p.y > L.rows + 2 * RH + 26 || p.x < BX - 90 || p.x > BX + 4 * BW + 90) return null
  return { row: c.both ? 0 : p.y < L.rows + RH ? 0 : 1, beat }
}
$.addEventListener('pointerdown', (ev) => {
  ev.preventDefault(); sound()
  if (playing) { playing.fast = true; return }
  const p = point(ev), el = ev.target, c = el.closest('[data-card]'), l = el.closest('[data-lay]'), d = el.closest('[data-do]:not([data-cell])')
  tip()
  if (d) { act(d.dataset.do); return }
  if (S.over || menu || lesson?.busy) return
  const lift = (id, card, dx, base, from) => { drag = { id, card, dx, base, from, x0: p.x, y0: p.y, moved: false }; try { $.setPointerCapture(ev.pointerId) } catch { } }
  if (c) { const s = slots.find((q) => String(q.id) === c.dataset.card); lift(s.id, s.card, (p.x - s.x) / s.cw, S); const a = about(el); if (a) tip(...a) }
  else if (l) { const i = +l.dataset.lay, q = S.lays[i]; lift(q.id ?? q.card, q.card, (p.x - cx(q.beat)) / BW, take(S, i), i) }
  else if (el.closest('[data-cell]') || el.closest('[data-stay]')) {
    const row = p.y < L.rows + RH ? 0 : 1, beat = Math.floor((p.x - BX) / BW)
    if (picked !== null) { const id = picked; picked = null; const card = id === 'lift' ? 'lift' : S.hand.find((h) => h.id === id)?.card; const n = put(S, id, row, Math.min(beat, BEATS - CARDS[card].cells.length)); if (n) set(n) } else set(put(S, 'off', row, beat))
    draw()
  } else { const a = about(el); if (a) tip(...a); if (picked !== null) { picked = null; draw() } }
})
$.addEventListener('pointermove', (ev) => {
  if (playing) return
  const p = point(ev)
  if (!drag) {
    if (ev.pointerType === 'touch') return
    const a = about(ev.target); a && !menu && !S.over ? tip(...a) : tip()
    const b = p.y > L.lane && p.y < L.rows + 2 * RH && p.x > BX && p.x < BX + 4 * BW ? Math.floor((p.x - BX) / BW) : null
    if ((hover?.beat ?? null) !== b && !S.over) { hover = b === null ? null : { beat: b }; ghost = null; draw() }
    return
  }
  if (!drag.moved && Math.hypot(p.x - drag.x0, p.y - drag.y0) < 12) return
  if (!drag.moved) { drag.moved = true; picked = null; hover = null; document.body.classList.add('dragging'); tip() }
  const spot = spotAt(p), k = spot ? spot.row + '' + spot.beat : ''
  if (k !== drag.at) { drag.at = k; drag.next = spot ? put(drag.base, drag.id, spot.row, spot.beat) : drag.base; draw() }
  const c = CARDS[drag.card], n = c.both ? 1 : .5
  layer.drag.innerHTML = drag.card === 'off' ? at(p.x, p.y, 1.4, ICON.hand(INK)) : `<g opacity="${spot ? .5 : .95}">${piece(drag.card, p.x - drag.dx * BW, p.y - n * RH, BW, RH, {})}</g>`
})
const drop = (ev) => {
  if (!drag) return
  const d = drag; drag = null; layer.drag.innerHTML = ''; document.body.classList.remove('dragging')
  if (ev.type === 'pointercancel') { draw(); return }
  if (!d.moved) { if (d.from !== undefined) { set(d.base) } else { picked = picked === d.id ? null : d.id } draw(); return }
  if (d.at) set(d.next); else if (d.from !== undefined) set(d.base)
  draw()
}
$.addEventListener('pointerup', drop); $.addEventListener('pointercancel', drop)
function act(what) {
  const [a, b] = what.split(':')
  if (a === 'end') { if (!S.over && !menu && !lesson?.busy && (!lesson || STEPS[lesson.i].end)) endTurn() }
  else if (a === 'undo') { if (past.length) { S = past.pop(); draw() } }
  else if (a === 'menu') { menu = !menu; draw() }
  else if (a === 'shut') { if (menu) { menu = false; draw() } }
  else if (a === 'fight') { fight = b; begin() } else if (a === 'deck') { deck = b; begin() }
  else if (a === 'teach') teach(b === 'end' ? 99 : 0)
  else if (a === 'seed') { seed = 1 + Math.floor(Math.random() * 9999); begin() } else if (a === 'again') begin()
  else if (a === 'next') { fight = fight === 'first' ? 'hard' : 'boss'; begin() }
}
addEventListener('keydown', (ev) => {
  if (playing) { playing.fast = true; return }
  const k = ev.key.toLowerCase()
  if (k === 'e' || k === 'enter' && picked === null) act('end')
  else if (k === 'u' || k === 'backspace') act('undo')
  else if (k === 'escape') { picked = null; menu = false; draw() }
  else if (k === 'l' || (k >= '1' && k <= '5')) {
    // the key takes the card up; pressed again it moves to its next place on the bar
    const c = k === 'l' ? { id: 'lift', card: 'lift' } : S.hand.find((h) => h.id === whole()[+k - 1]?.id); if (!c) return
    picked = picked === c.id ? null : c.id; draw()
  }
})
addEventListener('resize', () => { measure(); draw() })

// ---- motion
let audio = null
function sound() { try { audio ??= new (window.AudioContext || window.webkitAudioContext)(); if (audio.state === 'suspended') audio.resume() } catch { } }
function note(freqs, len = .5, vol = .1, type = 'triangle') {
  if (!audio) return
  for (const q of freqs) { const o = audio.createOscillator(), g = audio.createGain(), n = audio.currentTime; o.type = type; o.frequency.value = q; g.gain.setValueAtTime(vol, n); g.gain.exponentialRampToValueAtTime(.0001, n + len); o.connect(g).connect(audio.destination); o.start(n); o.stop(n + len) }
}
const ease = (x) => 1 - Math.pow(1 - x, 3)
function endTurn() {
  const before = S, r = { ...step(S, 'end'), weight: forecast(S).weight }, beats = [...r.events]
  picked = null; hover = null; tip(); past = []
  playing = { fast: false, b: 0 }
  let b = 0, u = 0, last = performance.now(), pos = before.pos, health = before.health, will = before.people.map((q) => q.will), rang = -1
  const frame = (now) => {
    const e = beats[b]; u += Math.min(300, now - last) / (playing.fast ? 130 : 640); last = now
    if (rang !== b) {
      rang = b; playing.b = e.b; barView(e.b)
      if (e.up) note(e.step ? [130.8, 196, 261.6, 329.6, 392] : [130.8, 196], .9, .09); else if (e.b >= 0) note([[196, 220, 246.9, 261.6][b]], .25, .06)
      if (e.hurt.length || e.down) note([61, 65], .5, .16, 'sawtooth')
    }
    const x = Math.min(1, u), m = ease(Math.min(1, Math.max(0, (x - .18) / .6)))
    const p = pos + (e.pos - pos) * m, d = e.hurt.reduce((a, h) => a + h.n, 0)
    const cxx = Math.max(560, feet(p) - 290 * L.k), fy = ground(cxx) - 250 * L.k - 26 * m
    let fl = e.up ? t(cxx, Math.max(60, fy), '&#9650; ' + e.up, 66 * (e.step ? 1.25 : 1), { c: GOODC, w: 700 }) : e.stopped ? t(cxx, Math.max(60, fy), 'stuck', 56, { c: '#7d7768', w: 700 }) : e.down ? t(cxx, Math.max(60, fy), '&#9660; ' + e.down, 60, { c: BAD, w: 700 }) : ''
    if (d) fl += t(150, 104 - 10 * m, '&#8722;' + d, 56, { a: 'start', c: BAD, w: 700 }) + t(-900, 0, '', 1, { c: BAD, w: 700 })
    if (e.gone.length) fl += t(1600, ground(1500) - 190 * L.k, 'gives up', 34, { c: GOODC })
    scene({ live: 1, f: { beats: [], will: e.will, health: 0 }, e, p, health: m > .5 ? e.health : health, will: m > .5 ? e.will : will, lift: e.up ? Math.sin(Math.min(1, x / .8) * Math.PI) * (e.step ? 34 : 16) : 0, tilt: e.up && !e.step ? (e.h[1] ? 4 : -4) * Math.sin(x * Math.PI) : 0, float: fl })
    if (u >= 1) { pos = e.pos; health = e.health; will = e.will; b++; u = 0 }
    if (b === beats.length && r.weight) { beats.push({ ...e, up: 0, h: [0, 0], said: [0, 0], pushed: [0, 0], acts: [], gone: [], reached: [], hurt: [{ n: r.weight, why: 'weight' }], on: [1, 1], fall: 0, step: 0, stopped: 0, down: 0, b: -1, health: e.health - r.weight }); r.weight = 0; u = .3 }
    if (b < beats.length) requestAnimationFrame(frame)
    else { playing = null; S = r.state; deal0(); if (S.over) note(S.over === 'won' ? [261.6, 329.6, 392, 523.2] : [98, 104, 110], 1.6, .1); draw(); if (lesson) teach(lesson.i + 1) }
  }
  sideView(); requestAnimationFrame(frame)
}

// ---- six small steps on the real board, before the first fight. A wrong move is seen, and runs back.
const set0 = (hand, marks, will = [18, 20]) => { const s = start({ fight: 'first', seed: 3 }); return { ...s, hand: hand.map((card, i) => ({ id: 90 + i, card })), marks, people: s.people.map((q, i) => ({ ...q, will: will[i] })) } }
const SIT = { who: 0, kind: 'sit', beat: 2, len: 2, n: 2 }, GRAB = { who: 1, kind: 'grab', beat: 1, len: 1, n: 5, row: 0 }
const STEPS = [
  { say: 'Drag HEAVE onto the bar.', at: () => set0(['heave', 'heave'], []), ok: (s) => s.lays.some((l) => l.card === 'heave'), point: ['card', 90] },
  { say: 'Now the other one, so that both heave on the same beat.', ok: (s) => forecast(s).beats.some((e) => e.step && e.up >= 10), point: ['card', 91] },
  { say: 'END TURN plays it, beat by beat.', end: 1, ok: () => false, point: ['end'] },
  { say: 'She sits on it on 3 and 4. Drag LIFT to 2.', more: 'It heaves more for every quiet beat before it.', at: () => set0([], [SIT]), ok: (s) => forecast(s).beats.some((e) => e.up >= 6), point: ['card', 'lift'] },
  { say: 'He grabs the one above on 2, unless his hands are off.', more: 'Press that beat.', at: () => set0([], [GRAB, SIT]), ok: (s) => s.lays.some((l) => l.card === 'off' && l.row === 0 && l.beat === 1), point: ['cell', 0, 1] },
  { say: 'Now drag SAY NO to a beat on which one of them acts.', more: 'A word reaches only who acts on its beat. At 0 he goes.', at: () => set0(['no'], [GRAB, SIT]), ok: (s) => forecast(s).beats.some((e) => e.reached.length), point: ['card', 90] },
]
function teach(i) {
  menu = false; past = []; picked = null
  if (i >= STEPS.length) { lesson = null; try { localStorage.setItem('count-taught', '1') } catch { } fight = 'first'; begin(); return }
  lesson = { i, busy: false }; if (STEPS[i].at) { S = STEPS[i].at(); deal0() } draw()
}
function lessonView() {
  if (!lesson) return ''
  const q = STEPS[lesson.i], two = !!q.more, w = Math.max(q.say.length, (q.more || '').length) * 14.6 + 60, x = Math.max(360, W / 2 - w / 2), [k, a, b] = q.point
  let ring = ''
  if (!lesson.busy) {
    const z = k === 'card' ? slots.find((o) => o.id === a) : k === 'end' ? { x: 1440, y: L.rows - 4, w: 262, h: 2 * RH - 58 } : { x: cx(b), y: ry(a), w: BW, h: RH }
    if (z) ring = `<rect x="${z.x - 7}" y="${z.y - 5}" width="${z.w + 12}" height="${z.h + 14}" rx="18" fill="none" stroke="${BRASS}" stroke-width="7" pointer-events="none"><animate attributeName="stroke-opacity" values="1;.25;1" dur="1.4s" repeatCount="indefinite"/></rect>`
  }
  return ring + `<g pointer-events="none">${box(x, 14, w, two ? 96 : 62, 14, INK)}${t(x + w / 2, 54, q.say, 29, { c: IVORY })}${two ? t(x + w / 2, 92, q.more, 26, { c: IVORY, o: .8 }) : ''}</g><g data-do="teach:end">${box(x + w + 14, 14, 96, 62, 14, '#c8c3b6')}${t(x + w + 62, 55, 'Skip', 27)}</g>`
}
// After each move of a lesson: right goes on, wrong is looked at for a moment and runs back.
function learn() {
  if (!lesson || lesson.busy || !past.length) return
  const q = STEPS[lesson.i], good = q.ok(S), l = lesson; l.busy = true; draw()
  setTimeout(() => { if (lesson !== l) return; if (good) teach(l.i + 1); else { S = past[0]; past = []; l.busy = false; draw() } }, good ? 1300 : 1500)
}

measure(); begin()
let taught = false; try { taught = !!localStorage.getItem('count-taught') } catch { }
if (!taught && !Q.has('fight')) teach(0)
window.count = { get state() { return S }, forecast: () => forecast(S), legal: () => legal(S), open(f, d, n) { fight = f; deck = d; seed = n; begin() } }
