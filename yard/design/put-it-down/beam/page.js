const $ = (id) => document.getElementById(id), svg = $('stage')
const HUE = { sitter: '#3b6fd0', piler: '#e0832a', listener: '#3a9a60', child: '#dcb400', keeper: '#8a3fa8', box: '#a27c52' }
const HIM = '#1f7f86', HER = '#b23c6e', RED = '#c8322b', INK = '#26262b'
let S, past = [], view, G, busy = false, fast = 1, hover = null, drag = null, picked = null, pops = [], lesson = null, look = null, ghostAll = false, back = false

// ---- the shape of the picture for this window
function measure() {
  const W = innerWidth, H = innerHeight, small = H < 500
  document.documentElement.style.setProperty('--handH', (small ? 112 : 200) + 'px')
  const sh = H - (small ? 112 : 200), foot = small ? 32 : 62
  const L = W * 0.27, R = W * 0.73, u = small ? 21 : Math.min(50, W / 34)
  G = { W, H, small, sh, floorY: sh - foot, L, R, step: (R - L) / PLACES, notch: small ? Math.min(19, (sh - foot - 100) / TOP) : Math.min(50, (sh - foot - 200) / TOP), u, thick: small ? 17 : 38 }
  svg.setAttribute('viewBox', `0 0 ${W} ${sh}`); svg.setAttribute('height', sh); svg.setAttribute('width', W)
}
const endX = (e) => (e ? G.R : G.L)
const yOf = (h) => G.floorY - h * G.notch              // the underside of an end held h high
const angle = (h) => Math.atan2(yOf(h[1]) - yOf(h[0]), G.R - G.L)
function onBeam(h, p) {                                  // the top of the beam at place p (may be a fraction)
  const t = (p + 0.5) / PLACES, a = angle(h)
  return [G.L + t * (G.R - G.L) + Math.sin(a) * G.thick, yOf(h[0]) + t * (yOf(h[1]) - yOf(h[0])) - Math.cos(a) * G.thick]
}
const ground = (e, slot) => [e ? G.R + G.u * (3.55 + slot * 2.1) : G.L - G.u * (3.55 + slot * 2.1), G.floorY]

function viewOf(s) {
  const v = { h: s.h.slice(), floor: s.floor.slice(), who: {} }, n = [0, 0]
  for (const w of s.who) v.who[w.id] = { id: w.id, kind: w.kind, place: w.place, side: w.side, slot: w.place < 0 ? n[w.side]++ : 0, pat: w.pat, max: w.max, weight: w.weight, grip: w.grip, loose: w.loose, a: 1 }
  return v
}
const spot = (v, w) => (w.xy ? w.xy : w.place >= -0.5 ? onBeam(v.h, w.place) : ground(w.side, w.slot))

// ---- drawing
const esc = (s) => String(s).replace(/</g, '&lt;')
const text = (x, y, s, size, fill = INK, more = '') => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-size="${size}" fill="${fill}" text-anchor="middle" font-weight="700" ${more}>${esc(s)}</text>`
function body(kind, u, weight = 2) {                     // stands on 0,0; looks to the left
  const c = HUE[kind], d = `fill="${c}"`, eye = (x, y) => `<circle cx="${x * u}" cy="${y * u}" r="${u * 0.09}" fill="#fff"/>`
  if (kind === 'box') return `<rect x="${-0.55 * u}" y="${-1.05 * u}" width="${1.1 * u}" height="${1.05 * u}" rx="3" ${d}/><path d="M${-0.55 * u} ${-0.7 * u}H${0.55 * u}M0 ${-1.05 * u}V${-0.7 * u}" stroke="#0004" stroke-width="2"/>`
  if (kind === 'sitter') { const f = 0.62 + weight * 0.09; return `<ellipse cx="0" cy="${-f * u}" rx="${f * 1.05 * u}" ry="${f * u}" ${d}/><circle cx="${-0.1 * u}" cy="${-(f * 2 + 0.22) * u}" r="${0.36 * u}" ${d}/>${eye(-0.28, -(f * 2 + 0.28))}` }
  if (kind === 'piler') return `<rect x="${-0.6 * u}" y="${-1.6 * u}" width="${1.2 * u}" height="${1.6 * u}" rx="4" ${d}/><rect x="${-0.36 * u}" y="${-2.25 * u}" width="${0.72 * u}" height="${0.6 * u}" rx="4" ${d}/>${eye(-0.2, -1.98)}`
  if (kind === 'listener') return `<path d="M0 ${-2.1 * u}L${0.62 * u} 0H${-0.62 * u}Z" ${d}/><circle cx="0" cy="${-2.2 * u}" r="${0.34 * u}" ${d}/><path d="M${0.12 * u} ${-2.75 * u}a${0.28 * u} ${0.32 * u} 0 1 1 ${0.05 * u} ${0.62 * u}" fill="none" stroke="${c}" stroke-width="${0.15 * u}"/>${eye(-0.16, -2.26)}`
  if (kind === 'child') return `<path d="M${-0.36 * u} 0L0 ${-1.05 * u}L${0.36 * u} 0Z" ${d}/><circle cx="0" cy="${-1.2 * u}" r="${0.32 * u}" ${d}/>${eye(-0.15, -1.24)}`
  return `<path d="M${-0.75 * u} 0L${-1 * u} ${-2 * u}H${1 * u}L${0.75 * u} 0Z" ${d}/><rect x="${-0.4 * u}" y="${-2.7 * u}" width="${0.8 * u}" height="${0.62 * u}" rx="3" ${d}/><rect x="${-0.6 * u}" y="${-2.82 * u}" width="${1.2 * u}" height="${0.17 * u}" ${d}/>${eye(-0.2, -2.4)}`
}
const TALL = { sitter: 2.3, piler: 2.3, listener: 2.9, child: 1.6, keeper: 2.9, box: 1.1 }
function piano(h, ghost) {
  const a = angle(h) * 180 / Math.PI, len = Math.hypot(G.R - G.L, yOf(h[1]) - yOf(h[0])), t = G.thick
  if (ghost) return `<g transform="translate(${G.L} ${yOf(h[0])}) rotate(${a})"><rect x="0" y="${-t}" width="${len}" height="${t}" rx="5" fill="${ghost}" fill-opacity=".10" stroke="${ghost}" stroke-width="2.5" stroke-dasharray="9 7"/></g>`
  let k = ''; const n = PLACES * 7, w = len / n
  for (let i = 0; i < n; i++) if (![2, 6].includes(i % 7)) k += `<rect x="${(i + 0.68) * w}" y="${-t * 0.62}" width="${w * 0.64}" height="${t * 0.3}" fill="#1c1c20"/>`
  let places = ''; for (let i = 1; i < PLACES; i++) places += `<path d="M${len * i / PLACES} ${-t}v${t * 0.3}" stroke="#777" stroke-width="2"/>`
  const mid = len * (MID + 0.5) / PLACES
  return `<g transform="translate(${G.L} ${yOf(h[0])}) rotate(${a})"><path d="M${mid - G.u} 0l${-0.3 * G.u} ${0.5 * G.u}M${mid + G.u} 0l${0.3 * G.u} ${0.5 * G.u}" stroke="#1c1c20" stroke-width="${t * 0.16}"/><rect x="-6" y="${-t}" width="${len + 12}" height="${t}" rx="6" fill="#1c1c20"/><rect x="0" y="${-t * 0.64}" width="${len}" height="${t * 0.52}" fill="#f7f4ec"/>${k}${places}<rect x="${mid - 0.5 * len / PLACES}" y="${-t}" width="${len / PLACES}" height="4" fill="#b9b09a"/></g>`
}
function mover(e, h) {
  const u = G.u, x = endX(e) + (e ? 1 : -1) * u * 0.95, hy = yOf(h) - G.thick * 0.4, hx = endX(e), c = e ? HER : HIM
  const wide = e ? 0.42 : 0.62, sh = G.floorY - (e ? 1.95 : 1.8) * u - Math.min(1, h / 5) * 0.75 * u, hip = G.floorY - 1.0 * u, out = e ? 1 : -1
  return `<path d="M${x - wide * 0.5 * u} ${hip}L${x - 0.42 * u} ${G.floorY}M${x + wide * 0.5 * u} ${hip}L${x + 0.42 * u} ${G.floorY}" stroke="${c}" stroke-width="${0.3 * u}" stroke-linecap="round"/><path d="M${x - wide * u} ${sh}H${x + wide * u}L${x + wide * 0.72 * u} ${hip + 0.1 * u}H${x - wide * 0.72 * u}Z" fill="${c}" stroke="${c}" stroke-width="${0.2 * u}" stroke-linejoin="round"/><circle cx="${x + out * 0.06 * u}" cy="${sh - 0.55 * u}" r="${0.4 * u}" fill="${c}"/>${e ? `<circle cx="${x + 0.42 * u}" cy="${sh - 0.75 * u}" r="${0.2 * u}" fill="${c}"/>` : `<rect x="${x - 0.45 * u}" y="${sh - 0.98 * u}" width="${0.95 * u}" height="${0.2 * u}" rx="3" fill="${c}"/>`}<path d="M${x - out * wide * 0.8 * u} ${sh + 0.15 * u}L${hx + out * 2} ${hy}" stroke="${c}" stroke-width="${0.28 * u}" stroke-linecap="round"/><circle cx="${hx}" cy="${hy}" r="${0.3 * u}" fill="${c}" stroke="#fff" stroke-width="2"/>`
}
function ruler(e, v, after) {                           // how far from the floor, and how far after this turn
  const x = endX(e) + (e ? 1 : -1) * G.u * 1.95, now = v.h[e], fl = v.floor[e], sz = G.small ? 15 : 28; let o = ''
  for (let i = 1; i <= TOP; i++) o += `<path d="M${x - 5} ${yOf(i)}h10" stroke="#a79f8d" stroke-width="${2}"/>`
  o += `<path d="M${x} ${yOf(fl)}V${yOf(now)}" stroke="${now - fl <= 1 ? RED : '#6d675a'}" stroke-width="5" stroke-linecap="round"/>`
  const y = yOf(Math.max(now, 1)) - (G.small ? 5 : 10), left = Math.round(now - fl)
  const two = after != null && after !== left, at0 = two && !e ? x - sz * 1.35 : x
  o += text(at0, y, left, sz, left <= 1 ? RED : INK)
  if (two) o += text(at0 + sz * 1.35, y, (after > left ? '↑' : '↓') + after, sz, after <= 1 ? RED : '#6d675a')
  return o
}
function planks(v) {
  let o = ''; for (const e of [0, 1]) for (let i = 0; i < Math.ceil(v.floor[e]); i++) o += `<rect x="${endX(e) + (e ? -1 : 0) * G.step * 1.1}" y="${yOf(i + 1) + 1}" width="${G.step * 1.1}" height="${G.notch - 2}" rx="3" fill="#b9935f" stroke="#7c5f38"/>`
  return o
}
// Weights on one row, the arms that hold them on the row beneath: what has no arm under it sinks the end.
function arms(e, s, end) {
  const g = end?.find((x) => x.t === 'weigh' && x.end === e), c = G.small ? 11 : 20, y = G.floorY + (G.small ? 5 : 10), have = s.str[e] + s.hold[e] + s.stay.straps, n = Math.max(g?.heavy ?? 0, have, STRENGTH[e]), x0 = endX(e) - n * c / 2 + (e ? 1 : -1) * G.u * 0.6; let o = ''
  for (let i = 0; i < (g?.heavy ?? 0); i++) o += `<rect x="${x0 + i * c + 1.5}" y="${y}" width="${c - 3}" height="${c - 3}" rx="2" fill="${i < have ? '#6d675a' : RED}"/>`
  for (let i = 0; i < Math.max(have, STRENGTH[e]); i++) o += `<circle cx="${x0 + i * c + c / 2}" cy="${y + c * 1.5}" r="${c / 2 - 2}" fill="${i < have ? (e ? HER : HIM) : 'none'}" stroke="${e ? HER : HIM}" stroke-width="2" ${i < have ? '' : 'opacity=".35"'}/>`
  return o
}
function piece(v, w, lost, more) {
  const u = G.u, [x, y] = spot(v, w), a = w.place >= -0.5 && !w.xy ? angle(v.h) * 180 / Math.PI : (w.rot ?? 0), flip = (w.place < 0 ? w.side === 0 : false) ? -1 : 1
  let o = `<g opacity="${w.a}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(1)}) scale(${flip} 1)">${body(w.kind, u, w.weight)}${w.loose ? `<circle cx="0" cy="${-u}" r="${u * 1.25}" fill="none" stroke="${INK}" stroke-width="2" stroke-dasharray="4 5"/>` : ''}</g>`
  if (w.kind !== 'box' && more) {
    const bw = u * 1.7, by = y - TALL[w.kind] * u - (w.kind === 'sitter' ? (w.weight - 2) * 0.2 * u : 0) - u * 0.55, left = Math.max(0, w.pat - (lost ?? 0)), sz = G.small ? 11 : 17
    o += `<g opacity="${w.a}"><rect x="${x - bw / 2}" y="${by}" width="${bw}" height="${u * 0.2}" rx="3" fill="#fff"/><rect x="${x - bw / 2}" y="${by}" width="${bw * w.pat / w.max}" height="${u * 0.2}" rx="3" fill="${RED}" opacity=".45"/><rect x="${x - bw / 2}" y="${by}" width="${bw * left / w.max}" height="${u * 0.2}" rx="3" fill="${HUE[w.kind]}"/>${text(x, by - 4, lost ? `${w.pat} → ${left}` : w.pat, sz, lost ? (left ? RED : '#2a7a3a') : INK)}${lost && !left ? `<path d="M${x - u * 0.6} ${y - u * 1.6}l${u * 1.2} ${u * 1.2}m0 ${-u * 1.2}l${-u * 1.2} ${u * 1.2}" stroke="#fff" stroke-width="4"/>` : ''}</g>`
  }
  return o
}
const arrow = (x1, y1, x2, y2, c, w = 3, bend = 0) => { const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 - bend, a = Math.atan2(y2 - my, x2 - mx), r = 4 + w * 2.2; return `<path d="M${x1} ${y1}Q${mx} ${my} ${x2} ${y2}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/><path d="M${x2} ${y2}l${-r * Math.cos(a - 0.5)} ${-r * Math.sin(a - 0.5)}M${x2} ${y2}l${-r * Math.cos(a + 0.5)} ${-r * Math.sin(a + 0.5)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>` }
function means(s, v) {                                  // what each of them is about to do
  let o = ''; const taken = new Set(s.who.filter((w) => w.place >= 0).map((w) => w.place)), u = G.u
  const free = (e, from = 0) => { for (let i = from; i < PLACES; i++) { const p = e ? PLACES - 1 - i : i; if (!taken.has(p)) { taken.add(p); return p } } return 0 }
  for (const w of s.who) {
    const p = w.plan, me = v.who[w.id]; if (!p || !me) continue
    const [x, y] = spot(v, me), c = HUE[w.kind], up = TALL[w.kind] * u
    const shade = (q, kind) => { const [a, b] = onBeam(v.h, q); return `<g opacity=".32" transform="translate(${a} ${b}) rotate(${angle(v.h) * 180 / Math.PI})">${body(kind, u, w.weight)}</g>` + arrow(x, y - up * 0.6, a, b - u * 1.3, c, G.small ? 2 : 3, u * 2.2) }
    if (p.do === 'on') o += shade(free(p.end), w.kind)
    else if (p.do === 'box') { o += shade(free(p.end, p.deep), 'box'); const q = ground(1 - p.end, 0)[0], yy = G.floorY - u * 0.35; o += `<path d="M${x + (p.end ? -1 : 1) * u} ${yy}H${q + (p.end ? 1 : -1) * u * 0.7}" stroke="${c}" stroke-width="${G.small ? 2 : 3}" stroke-dasharray="3 7"/>` + arrow(q + (p.end ? 1 : -1) * u * 0.8, yy, q, yy, c, G.small ? 2 : 3) }
    else if (p.do === 'pull') { const ex = endX(p.end) + (p.end ? -1 : 1) * u * 0.5; o += arrow(x, y - up * 0.6, ex, yOf(v.h[p.end]) - 2, c, 3, -u) + arrow(ex, yOf(v.h[p.end]) + 4, ex, yOf(v.h[p.end]) + u * 1.1, c, G.small ? 4 : 7) }
    else if (p.do === 'settle' && w.weight < 4) o += arrow(x, y - u * 1.4, x, y - u * 0.35, '#fff', G.small ? 3 : 5)
    else if (p.do === 'jump') o += arrow(x, y - up - u * 1.1, x, y - up - u * 0.1, c, G.small ? 4 : 7)
    else if (p.do === 'walk' || p.do === 'run') { const d = p.end ? 1 : -1; let q = w.place; for (let i = 0; i < (p.do === 'run' ? 8 : 3); i++) { if (q + d < 0 || q + d >= PLACES || s.who.some((z) => z.place === q + d)) break; q += d } if (q !== w.place) { const [a, b] = onBeam(v.h, q); o += arrow(x + d * u * 0.6, y - u * 0.6, a, b - u * 0.6, c, G.small ? 2 : 4, u * 0.7) } }
    else if (p.do === 'plank') { const e = p.end, px = endX(e) + (e ? -1 : 0) * G.step * 1.1; o += `<rect x="${px}" y="${yOf(v.floor[e] + 1) + 1}" width="${G.step * 1.1}" height="${G.notch - 2}" rx="3" fill="${c}" fill-opacity=".2" stroke="${c}" stroke-width="2" stroke-dasharray="6 5"/>` + arrow(x, y - up * 0.5, px + G.step * 0.55, yOf(v.floor[e] + 0.5), c, G.small ? 2 : 3, u) }
    else if (p.do === 'off') { const [a, b] = onBeam(v.h, p.end ? PLACES - 1 : 0); o += arrow(x, y - u * 1.2, a, b - u * 1.2, c, G.small ? 2 : 4, u) + arrow(a, b - u * 1.2, ground(p.end, 0)[0], G.floorY - u * 1.5, c, G.small ? 2 : 4, u * 1.5) }
  }
  return o
}
function trails(events, h, v) {                        // how far each will slide: a line with a mark for each place
  let o = ''; const u = G.u
  for (const e of events) if (e.t === 'slide' && (e.from !== e.to)) {
    const w = v.who[e.id]; if (!w) continue
    const c = HUE[w.kind], lift = u * (0.35 + (e.id % 3) * 0.28), a = onBeam(h, e.from), end = e.off != null ? e.off : -1, b = onBeam(h, Math.max(-0.6, Math.min(PLACES - 0.4, e.to)))
    o += `<path d="M${a[0]} ${a[1] - lift}L${b[0]} ${b[1] - lift}" stroke="${c}" stroke-width="${G.small ? 4 : 7}" stroke-linecap="round" opacity=".75"/>`
    const d = Math.sign(e.to - e.from); for (let p = e.from + d; p !== e.to + (end < 0 ? d : 0); p += d) { const q = onBeam(h, p); o += `<circle cx="${q[0]}" cy="${q[1] - lift}" r="${G.small ? 3 : 5}" fill="#fff" stroke="${c}" stroke-width="2"/>` }
    if (end >= 0) o += arrow(b[0], b[1] - lift, ground(end, 0)[0], G.floorY - u * 0.4, c, G.small ? 3 : 5, u * 1.4)
  }
  return o
}
const losses = (ev) => { const m = {}; for (const e of ev) if (e.t === 'lose') m[e.id] = (m[e.id] ?? 0) + e.n; return m }

function paint() {
  let v = view, o = ''; const u = G.u
  // the stair: down on his side, up on hers
  const st = (n, dir) => { let d = ''; for (let i = 0; i < n; i++) d += dir < 0 ? `h${-u * 1.1}v${u * 0.5}` : `h${u * 1.1}v${-u * 0.5}`; return d }
  const wl = G.L - u * 7.6, wr = G.R + u * 7.6
  o += `<path d="M${wr} ${G.floorY}${st(12, 1)}V${G.sh}H${wr}Z" fill="#cdc5b4"/><path d="M${wl} ${G.floorY}${st(12, -1)}V${G.sh}H${wr}V${G.floorY}Z" fill="#cdc5b4"/><path d="M${G.L - u} ${G.floorY}H${G.R + u}" stroke="${RED}" stroke-width="4" opacity=".55"/>`
  const quiet = !busy, base = S
  let shown = null, evs = null
  if (quiet && !S.end) {
    if (drag?.end != null && drag.n) { const r = many(S, drag.keys); shown = r.state; evs = r.events } else if (hover) { try { const r = step(S, hover); shown = r.state; evs = r.events } catch { hover = null } }
  }
  const s = shown ?? base, f = quiet && !s.end ? step(s, 'end') : null, now = evs ? losses(evs) : {}, then = f ? losses(f.events) : {}
  const was = v.h
  if (shown) v = { ...v, h: shown.h, floor: shown.floor }   // a card one looks at tips the piano as a hand on it does
  o += planks(v) + piano(v.h)
  if (shown && drag?.end == null && (was[0] !== v.h[0] || was[1] !== v.h[1])) o += piano(was, '#8a8272')
  if (f) { const g = [f.state.h[0], f.state.h[1]]; if (g[0] !== s.h[0] || g[1] !== s.h[1]) o += piano(g, f.state.end === 'lost' ? RED : '#8a6a1c') }
  o += mover(0, v.h[0]) + mover(1, v.h[1])
  for (const w of Object.values(v.who)) if (w.kind === 'box') o += piece(v, w)
  if (quiet && !S.end && !evs && !ghostAll) o += means(S, v)
  for (const w of Object.values(v.who)) if (w.kind !== 'box') o += piece(v, w, quiet ? (evs ? now : then)[w.id] : 0, true)
  if (evs) o += trails(evs, shown.h, v)
  if (ghostAll && f) o += trails(f.events, f.state.h, v)
  for (const e of [0, 1]) { o += ruler(e, v, f ? Math.max(0, f.state.h[e] - f.state.floor[e]) : null) + arms(e, s, f?.events); if (quiet && !S.end) o += handle(e) }
  for (const p of pops) o += text(p.x, p.y - p.t * u * 1.4, p.s, (G.small ? 18 : 34) * (1.2 - p.t * 0.3), p.c, `opacity="${1 - p.t * p.t}" stroke="#fff" stroke-width="4" paint-order="stroke"`)
  svg.innerHTML = o
  $('end').classList.toggle('bad', !!f && f.state.end === 'lost'); $('undo').disabled = busy || !past.length; $('end').disabled = !!S.end
}
function handle(e) { const x = endX(e), y = yOf(view.h[e]) - G.thick * 0.4, on = look === 'end' + e || drag?.end === e, r = G.u * (on ? 1.05 : 0.85), up = S.str[e] > 0 && S.h[e] < TOP, dn = S.str[e] > 0 && S.h[e] - 1 > S.floor[e]; const t = (d) => `<path d="M${x - r * 0.42} ${y + d * r * 1.05}h${r * 0.84}l${-r * 0.42} ${d * r * 0.5}z" fill="${e ? HER : HIM}" opacity="${on ? 1 : 0.6}"/>`; return (up ? t(-1) : '') + (dn ? t(1) : '') }

function hand() {
  const can = new Set(legal(S).filter((m) => m.card).map((m) => m.card)), el = $('hand'); el.innerHTML = ''
  S.hand.forEach((c, i) => {
    const k = cardOf(c), d = document.createElement('div')
    d.className = `card w${k.who} ${can.has(c) ? '' : 'no'} ${picked === c || drag?.card === c ? 'on' : ''}`; d.dataset.c = c
    d.innerHTML = `<i class="bar"></i><div class="cost">${'<i class="dot"></i>'.repeat(k.cost[0])}${'<i class="dot h"></i>'.repeat(k.cost[1])}</div><b>${k.name}</b><p>${k.text}</p><span class="k">${i + 1}</span>${k.stays ? '<span class="stay">stays</span>' : ''}`
    el.append(d)
  })
  $('stays').innerHTML = Object.entries(S.stay).filter(([, n]) => n).map(([k, n]) => `<span title="${CARDS[k].text}">${CARDS[k].name}${n > 1 ? ' ×' + n : ''}</span>`).join('') + (S.stop[0] ? '<span>Shoulder in: his end is shut</span>' : '') + (S.stop[1] ? '<span>Foot in: her end is shut</span>' : '')
}
function show() { hand(); paint() }

// ---- motion: each event of the rules moves the picture, in order
const ease = (t) => t * t * (3 - 2 * t)
function tween(ms, f) { return new Promise((ok) => { let t = 0, last = performance.now(); const go = (now) => { t += Math.min(60, now - last) * fast / ms; last = now; const k = Math.min(1, t); f(k); paint(); k < 1 ? requestAnimationFrame(go) : ok() }; requestAnimationFrame(go) }) }
function pop(id, s, c) { const w = view.who[id]; if (!w) return; const [x, y] = spot(view, w); const p = { x: x + (pops.length % 3 - 1) * G.u * 0.5, y: y - G.u * 1.9, s, c, t: 0 }; pops.push(p); const go = () => { p.t += 0.022 * fast; if (p.t >= 1) pops = pops.filter((q) => q !== p); else requestAnimationFrame(go); if (!busy) paint() }; requestAnimationFrame(go) }
function reslot() { const n = [0, 0]; for (const w of Object.values(view.who)) if (w.place < 0) w.slot = n[w.side]++ }
async function play(events) {
  busy = true
  for (let i = 0; i < events.length; i++) {
    const e = events[i], w = e.id != null ? view.who[e.id] : null
    if (e.t === 'tip') { const two = events[i + 1]?.t === 'tip' && events[i + 1].end !== e.end ? events[++i] : null, a = view.h[e.end], b = two && view.h[two.end]; await tween(e.sink ? 420 : 200, (t) => { t = e.sink ? t * t : ease(t); view.h[e.end] = a + (e.to - a) * t; if (two) view.h[two.end] = b + (two.to - b) * t }) }
    else if (e.t === 'slide' && w) {
      const n = Math.abs(e.to - e.from), off = e.off != null
      if (n) await tween(120 + 62 * n, (t) => { w.place = Math.max(-0.45, Math.min(PLACES - 0.55, e.from + (e.to - e.from) * t * t)) })
      if (off) { const a = spot(view, w); w.place = -1; w.side = e.off; w.slot = 0; const n2 = Object.values(view.who).filter((x) => x !== w && x.place < 0 && x.side === e.off).length; if (w.kind !== 'box') w.slot = n2; const b = ground(e.off, w.slot); await tween(260, (t) => { w.xy = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t * t - Math.sin(t * Math.PI) * G.u]; w.rot = (e.off ? 1 : -1) * 360 * t; if (w.kind === 'box') w.a = 1 - t * t }); w.xy = null; w.rot = 0; if (w.kind === 'box') { delete view.who[e.id] } else { w.weight = KINDS[w.kind].weight; reslot() } }
    } else if (e.t === 'lose' && w) { w.pat = e.left; pop(e.id, '−' + e.n, RED); await tween(70, () => {}) }
    else if (e.t === 'gone' && w) { await tween(380, (t) => { w.a = 1 - t }); delete view.who[e.id]; reslot() }
    else if (e.t === 'on' && w) { const a = spot(view, w), b = onBeam(view.h, e.place); await tween(330, (t) => { w.xy = [a[0] + (b[0] - a[0]) * ease(t), a[1] + (b[1] - a[1]) * ease(t) - Math.sin(t * Math.PI) * G.u * 2] }); w.xy = null; w.place = e.place; reslot() }
    else if (e.t === 'box') { const by = w ? spot(view, w) : [endX(e.end), 0], b = onBeam(view.h, e.place); const n = view.who[e.box] = { id: e.box, kind: 'box', place: e.place, side: -1, slot: 0, weight: 1, grip: 1, a: 1 }; await tween(300, (t) => { n.xy = [by[0] + (b[0] - by[0]) * ease(t), by[1] + (b[1] - by[1]) * ease(t) - Math.sin(t * Math.PI) * G.u * 2.4] }); n.xy = null }
    else if (e.t === 'walk' && w) { if (e.from !== e.to) await tween(110 + 70 * Math.abs(e.to - e.from), (t) => { w.place = e.from + (e.to - e.from) * ease(t) }) }
    else if (e.t === 'settle' && w) await tween(180, (t) => { w.weight = e.weight - 1 + t })
    else if (e.t === 'jump' && w) { const p = spot(view, w); await tween(320, (t) => { w.xy = [p[0], p[1] - Math.sin(t * Math.PI) * G.u * 1.6] }); w.xy = null }
    else if (e.t === 'pull' && w) { const p = spot(view, w), x = endX(e.end); await tween(300, (t) => { w.xy = [p[0] + (x - p[0]) * 0.45 * Math.sin(t * Math.PI), p[1]] }); w.xy = null }
    else if (e.t === 'plank') { const a = view.floor[e.end]; await tween(220, (t) => { view.floor[e.end] = a + e.n * t }) }
    else if (e.t === 'round' && w) { const a = spot(view, w); w.side = e.end; reslot(); const b = ground(e.end, w.slot); await tween(420, (t) => { w.xy = [a[0] + (b[0] - a[0]) * ease(t), a[1]] }); w.xy = null }
    else if (e.t === 'off' && w) { const a = w.place, z = e.end ? PLACES - 1 : 0; await tween(120 + 60 * Math.abs(z - a), (t) => { w.place = a + (z - a) * ease(t) }); const p = spot(view, w); w.place = -1; w.side = e.end; reslot(); const b = ground(e.end, w.slot); await tween(260, (t) => { w.xy = [p[0] + (b[0] - p[0]) * t, p[1] + (b[1] - p[1]) * t * t - Math.sin(t * Math.PI) * G.u] }); w.xy = null }
    else if (e.t === 'loose' && w) { w.loose = true; await tween(120, () => {}) }
    else if (e.t === 'music') await tween(200, () => {})
    else if (e.t === 'slam') await tween(120, () => {})
  }
  busy = false; fast = 1; view = viewOf(S); show(); if (back) { back = false; if (past.length) return undo() } if (S.end && !lesson) finish()
}
const many = (s, keys) => { let st = s; const events = []; for (const k of keys) { if (st.end) break; const r = step(st, k); st = r.state; events.push(...r.events) } return { state: st, events } }
async function go(keys) {
  if (busy || S.end) return
  const before = S; let r; try { r = many(S, [].concat(keys)) } catch { return show() }
  hover = null; picked = null; ghostAll = false; tipOff()
  S = r.state
  if (keys === 'end' || r.events.some((e) => e.t === 'draw')) past = []; else past.push(before)
  hand(); await play(r.events)
  if (lesson) lesson.after(before, [].concat(keys), r.events)
}
function undo() { if (busy || !past.length) return; S = past.pop(); view = viewOf(S); hover = null; $('over').hidden = true; show() }
function finish() { const o = $('over'); o.hidden = false; o.innerHTML = S.end === 'won' ? `Nobody here wants it put down any more.<br>Up they go, after ${S.turn} turn${S.turn > 1 ? 's' : ''}.<br><button data-a="next">New deal</button>` : `An end touched the floor. It stays here.<br><button data-a="again">Same again</button><button data-a="next">New deal</button>`; o.onclick = (e) => { const a = e.target.dataset?.a; if (a) begin(a === 'again' ? S.seed : undefined) } }

let opt = { fight: 'first', deck: 'plain' }
function begin(seed = 1 + Math.floor(Math.random() * 99999)) { lesson = null; $('teach').hidden = true; $('over').hidden = true; S = start({ seed, ...opt }); past = []; view = viewOf(S); hover = picked = drag = null; show() }

// ---- hands on it
const tipEl = $('tip')
function tipOn(x, y, html) { tipEl.innerHTML = html; tipEl.style.display = 'block'; const r = tipEl.getBoundingClientRect(); tipEl.style.left = Math.max(6, Math.min(innerWidth - r.width - 6, x + 16)) + 'px'; tipEl.style.top = Math.max(6, y - r.height - 14) + 'px' }
function tipOff() { tipEl.style.display = 'none' }
function endAt(x, y) { for (const e of [0, 1]) if (Math.abs(x - endX(e)) < G.u * 1.7 && Math.abs(y - yOf(view.h[e]) + G.thick * 0.4) < G.u * 1.9) return e; return null }
function whoAt(x, y) { let best = null, d = 1e9; for (const w of Object.values(view.who)) { const [a, b] = spot(view, w), dy = y - b, dx = Math.abs(x - a); if (dx < G.u * 0.95 && dy < 8 && dy > -(TALL[w.kind] + 0.8) * G.u && dx < d) { d = dx; best = w } } return best }
const PLAN = { on: 'Gets on at this end.', settle: 'Makes himself heavier.', box: 'Puts a box on, then goes to the other end.', walk: 'Goes to the higher end.', run: 'Runs to the other end.', jump: 'Jumps: 3 heavier this turn.', pull: 'Hangs from that end with all his weight.', plank: 'Lays a plank under that end.', off: 'Walks over it and gets off at the other end.', up: 'Gets up. Does nothing this turn.' }
function about(w) { const p = S.who.find((x) => x.id === w.id), g = ['', 'Slides at any slope', 'Slides at slope 2', 'Slides at slope 3'][w.grip]; return w.kind === 'box' ? `<b>Box</b><br>${g}. Weighs 1.` : `<b>${KINDS[w.kind].name}</b> ${KINDS[w.kind].wants}.<br>${w.place < 0 ? '' : g + '. Weighs ' + p.weight + '.<br>'}${PLAN[p.plan?.do] ?? ''}${w.kind === 'piler' ? '<br>Only what falls off at her end reaches her.' : ''}${w.kind === 'keeper' ? '<br>Only what falls off at his end reaches him, and it takes a plank away.' : ''}` }
function notches(e, dy) {
  const n = Math.round(-dy / G.notch), key = (e ? 'w' : 'm') + (n > 0 ? '+' : '-'), keys = []; let s = S
  for (let i = 0; i < Math.abs(n); i++) { if (!legal(s).some((m) => m.key === key)) break; keys.push(key); s = step(s, key).state }
  return { keys, n: keys.length, h: S.h[e] + (n > 0 ? 1 : -1) * keys.length }
}
addEventListener('pointerdown', (ev) => {
  if (ev.target.closest('button,select,#over,#teach')) return
  if (busy) { fast = 7; return }
  if (S.end) return
  const x = ev.clientX, y = ev.clientY, card = ev.target.closest('.card')
  if (card) { const c = card.dataset.c; if (card.classList.contains('no')) { card.animate([{ transform: 'translateX(-5px)' }, { transform: 'translateX(5px)' }, { transform: 'none' }], 160); return } const r = card.getBoundingClientRect(); drag = { card: c, x, y, dx: x - r.left, dy: y - r.top, el: card, moved: false }; if (!cardOf(c).aim) hover = c; paint(); return }
  const e = endAt(x, y)
  const w = whoAt(x, y)
  if (picked && w && w.kind !== 'box' && w.place >= 0) return go(picked + '@' + w.id)
  if (e != null && !(w && ev.pointerType === 'mouse' && false)) { drag = { end: e, y, n: 0, keys: [] }; paint(); return }
  if (picked) { picked = null; show() }
  if (w) tipOn(x, y, about(w)); else tipOff()
})
addEventListener('pointermove', (ev) => {
  if (busy || S.end) return
  const x = ev.clientX, y = ev.clientY
  if (drag?.end != null) { const r = notches(drag.end, y - drag.y); if (r.n !== drag.n || r.h !== drag.h) { Object.assign(drag, r); view = viewOf(S); view.h[drag.end] = r.h; paint() } return }
  if (drag?.card) {
    if (!drag.moved && Math.hypot(x - drag.x, y - drag.y) > 9) { drag.moved = true; const r = drag.el.getBoundingClientRect(); drag.el.style.width = r.width + 'px'; drag.el.classList.add('drag') }
    if (drag.moved) { drag.el.style.left = x - drag.dx + 'px'; drag.el.style.top = y - drag.dy + 'px'; const k = cardOf(drag.card), up = y < G.sh + 10; let h = null; if (k.aim) { const w = whoAt(x, y); if (w && w.kind !== 'box' && w.place >= 0) h = drag.card + '@' + w.id } else if (up) h = drag.card; if (h !== hover) { hover = h; paint() } }
    return
  }
  if (ev.pointerType !== 'mouse') return
  const card = ev.target.closest?.('.card'), was = hover, wasG = ghostAll, wl = look; hover = null; look = null; ghostAll = ev.target.id === 'end'
  if (card && !card.classList.contains('no')) { if (!cardOf(card.dataset.c).aim) hover = card.dataset.c; for (const c of document.querySelectorAll('.card')) c.classList.toggle('on', c === card || c.dataset.c === picked) } else for (const c of document.querySelectorAll('.card')) c.classList.toggle('on', c.dataset.c === picked)
  if (!card && ev.target.closest?.('#stage')) {
    const e = endAt(x, y), w = whoAt(x, y)
    if (picked && w && w.kind !== 'box' && w.place >= 0) hover = picked + '@' + w.id
    else if (e != null) look = 'end' + e
    if (w) tipOn(x, y, about(w)); else if (e != null) tipOn(x, y, `Drag ${e ? 'her' : 'his'} end up or down.<br>1 strength a step.`); else tipOff()
    document.body.style.cursor = e != null ? 'ns-resize' : ''
  } else tipOff()
  if (was !== hover || wasG !== ghostAll || wl !== look) paint()
})
addEventListener('pointerup', (ev) => {
  if (!drag) return
  const d = drag; drag = null
  if (d.end != null) { if (d.n) go(d.keys); else { view = viewOf(S); show() } return }
  const h = hover; hover = null
  if (d.moved) { if (h) go(h); else show(); return }
  if (cardOf(d.card).aim) { picked = picked === d.card ? null : d.card; const one = S.who.filter((w) => w.place >= 0 && w.kind !== 'box'); if (!one.length) picked = null; show() } else go(d.card)
})
addEventListener('pointercancel', () => { drag = null; hover = null; view = viewOf(S); show() })
$('end').onclick = () => { if (busy) { fast = 7; return } go('end') }
$('undo').onclick = undo
$('seed').onclick = () => begin(); $('fight').onchange = (e) => { opt.fight = e.target.value; begin() }; $('deck').onchange = (e) => { opt.deck = e.target.value; begin() }
addEventListener('keydown', (ev) => {
  const k = ev.key.toLowerCase(); if (ev.target.tagName === 'SELECT') return
  if (busy) { fast = 7; back = k === 'z' || k === 'u'; return }
  if (k === 'e' || k === 'enter' || k === ' ') { ev.preventDefault(); go('end') } else if (k === 'z' || k === 'u') undo()
  else if ('1' <= k && k <= '9') { const c = S.hand[+k - 1]; if (c) { if (cardOf(c).aim) { const t = legal(S).filter((m) => m.card === c); if (t.length === 1) go(t[0].key); else if (t.length) { picked = c; show() } } else if (legal(S).some((m) => m.key === c)) go(c) } }
  else { const m = { q: 'm+', a: 'm-', o: 'w+', l: 'w-' }[k]; if (m && legal(S).some((x) => x.key === m)) go(m) }
})
addEventListener('resize', () => { measure(); show() })
/*LESSON*/
measure(); let taught = false; try { taught = !!localStorage.getItem('beam-taught') } catch { }
if (taught) begin(); else teach(0)
window.toy = { teach, go, get busy() { return busy }, get S() { return S }, set(o, seed) { Object.assign(opt, o); $('fight').value = opt.fight; $('deck').value = opt.deck; begin(seed) }, geo: () => G, end: endX, y: yOf, onBeam, get view() { return view } }
