// The picture on each card: teal is you, rose and violet are foes. What moves has an arrow, what is hurt has a burst.
const ME = '#12a594', F1 = '#e2477a', F2 = '#7f5cf0', INK = '#2b2350', SH = '#2aa7e0', FIRE = '#ff7a2f'
const hull = (x, y, a, c, s = 1, o = 1) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})" opacity="${o}"><path d="M13 0 9 4.6-8 5.6-12 3.4V-3.4L-8-5.6 9-4.6Z" fill="${c}"/><path d="M13 0 9 4.6 5 5V-5L9-4.6Z" fill="#fff" opacity=".75"/><rect x="-13.5" y="-3" width="2.6" height="6" rx="1" fill="${FIRE}"/></g>`
const ghost = (x, y, a, c, s = 1) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})"><path d="M13 0 9 4.6-8 5.6-12 3.4V-3.4L-8-5.6 9-4.6Z" fill="${c}" fill-opacity=".18" stroke="${c}" stroke-width="1.4" stroke-dasharray="3 2"/></g>`
const line = (d, c = INK, w = 2.6, dash = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${dash ? `stroke-dasharray="${dash}"` : ''}/>`
const arrow = (x1, y1, x2, y2, c = INK, w = 2.6) => { const a = Math.atan2(y2 - y1, x2 - x1), p = (t) => `${(x2 + Math.cos(a + t) * 6).toFixed(1)} ${(y2 + Math.sin(a + t) * 6).toFixed(1)}`; return line(`M${x1} ${y1}L${x2} ${y2}M${p(2.55)}L${x2} ${y2}L${p(-2.55)}`, c, w) }
const bend = (x, y, r, a0, a1, c = INK, w = 2.6) => { const q = (a, k = r) => [x + Math.cos(a * Math.PI / 180) * k, y + Math.sin(a * Math.PI / 180) * k], [sx, sy] = q(a0), [ex, ey] = q(a1), dir = a1 > a0 ? 1 : -1, t = (a1 + 90 * dir) * Math.PI / 180, h = (o) => `${(ex + Math.cos(t + o) * 6).toFixed(1)} ${(ey + Math.sin(t + o) * 6).toFixed(1)}`; return line(`M${sx} ${sy}A${r} ${r} 0 ${Math.abs(a1 - a0) > 180 ? 1 : 0} ${dir > 0 ? 1 : 0} ${ex} ${ey}M${h(2.6)}L${ex} ${ey}L${h(-2.6)}`, c, w) }
const arc = (x, y, r, a0, a1, c = SH, w = 4) => { const q = (a) => `${(x + Math.cos(a * Math.PI / 180) * r).toFixed(1)} ${(y + Math.sin(a * Math.PI / 180) * r).toFixed(1)}`; return line(`M${q(a0)}A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${q(a1)}`, c, w) }
const wedge = (x, y, r, a0, a1, c = FIRE, o = 0.3) => { const q = (a) => `${(x + Math.cos(a * Math.PI / 180) * r).toFixed(1)} ${(y + Math.sin(a * Math.PI / 180) * r).toFixed(1)}`; return `<path d="M${x} ${y}L${q(a0)}A${r} ${r} 0 0 1 ${q(a1)}Z" fill="${c}" opacity="${o}"/>` }
const burst = (x, y, r = 7, c = FIRE) => `<path d="${[...Array(16)].map((_, i) => { const a = i * Math.PI / 8, k = i % 2 ? r * 0.48 : r; return `${i ? 'L' : 'M'}${(x + Math.cos(a) * k).toFixed(1)} ${(y + Math.sin(a) * k).toFixed(1)}` }).join('')}Z" fill="${c}"/>`
const shot = (x1, y1, x2, y2, c = FIRE, w = 3.4) => line(`M${x1} ${y1}L${x2} ${y2}`, c, w, '5 4')
const plus = (x, y, s = 5, c = INK) => line(`M${x - s} ${y}H${x + s}M${x} ${y - s}V${y + s}`, c, 3)
const loop = (x, y, s = 7) => line(`M${x - s} ${y}a${s} ${s} 0 1 1 ${s} ${s}m-3-4 3 4-4 3`, INK, 2.4)
const card = (x, y) => `<rect x="${x}" y="${y}" width="12" height="16" rx="2" fill="#fff" stroke="${INK}" stroke-width="2"/>`

export const GLYPH = {
  broadside: wedge(40, 14, 40, 50, 130) + hull(40, 14, 0, ME, 1.2) + shot(44, 22, 52, 38) + hull(56, 45, 180, F1) + burst(54, 41, 6),
  screen: hull(50, 28, 0, ME, 1.4) + arc(50, 28, 24, 45, 135) + arrow(50, 8, 50, 16, F1, 0.01) + shot(50, 56, 50, 53, F1),
  shove: hull(22, 28, 0, ME) + ghost(50, 28, 60, F1) + hull(80, 28, 60, F1) + arrow(56, 28, 68, 28),
  swing: ghost(50, 32, 0, F1, 1.3) + hull(50, 32, -60, F1, 1.3) + bend(50, 32, 24, -5, -52),
  ahead: ghost(16, 40, 0, ME) + hull(78, 18, -40, ME, 1.1) + line('M30 40H48Q58 40 64 32', INK, 2.8, '1 6') + arrow(64, 32, 67, 28),
  tow: hull(20, 28, -90, ME) + line('M28 28H44', INK, 2.4, '3 3') + hull(48, 28, 20, F1) + ghost(84, 28, 20, F1) + arrow(74, 28, 62, 28),
  about: ghost(50, 28, 180, F1, 1.3) + hull(50, 28, 0, F1, 1.3) + bend(50, 28, 23, 180, 345),
  anchor: hull(38, 22, 0, F1, 1.3) + line('M68 14V44M60 22H76M56 36Q58 46 68 46Q78 46 80 36', INK, 3.4) + `<circle cx="68" cy="11" r="3.6" fill="none" stroke="${INK}" stroke-width="3"/>`,
  trade: hull(26, 28, 0, ME, 1.1) + hull(74, 28, 120, F1, 1.1) + bend(50, 40, 30, 215, 322) + bend(50, 16, 30, 35, 142),
  trigger: hull(26, 28, 0, F1, 1.2) + shot(42, 28, 70, 28, F1, 5) + burst(80, 28, 13) + hull(80, 28, 90, F2, 0.9),
  blood: hull(24, 28, 0, F1) + hull(76, 28, 180, F1) + shot(40, 24, 60, 24, F1, 4) + shot(60, 32, 40, 32, F1, 4) + arrow(50, 14, 50, 4, FIRE, 3.4),
  looters: hull(18, 34, -20, F1) + shot(32, 29, 44, 25, F1, 4) + burst(52, 22, 9) + card(72, 20) + arrow(60, 24, 69, 27),
  flare: burst(50, 24, 12, '#ffcf3f') + hull(14, 12, 25, F1, 0.8) + hull(86, 14, 155, F2, 0.8) + hull(50, 47, 90, ME, 0.75) + shot(26, 17, 38, 23, F1, 2.4) + shot(74, 19, 62, 24, F2, 2.4),
  both: wedge(50, 28, 30, 45, 135) + wedge(50, 28, 30, 225, 315) + hull(50, 28, 0, ME, 1.1) + hull(56, 47, 0, F1, 0.8) + hull(44, 9, 180, F2, 0.8) + burst(66, 45, 5) + burst(34, 11, 5),
  drill: hull(32, 28, 0, ME, 1.1) + shot(32, 37, 32, 50) + shot(32, 19, 32, 6) + bend(56, 28, 14, 60, -60) + arrow(82, 42, 82, 12, FIRE, 4),
  come: ghost(50, 28, 0, ME, 1.1) + hull(50, 28, 200, ME, 1.2) + bend(50, 28, 23, 20, 330),
  pass: ghost(12, 28, 0, ME) + hull(86, 28, 0, ME) + line('M26 28H70', INK, 2.6, '1 6') + hull(40, 9, 200, F1, 0.8) + hull(62, 48, 20, F2, 0.8) + burst(44, 16, 5) + burst(60, 41, 5),
  snap: hull(38, 20, 0, ME) + hull(38, 36, 0, F1) + burst(38, 28, 6) + card(70, 20) + arrow(54, 28, 66, 28),
  echo: wedge(34, 28, 24, 50, 130) + wedge(34, 28, 24, 230, 310) + hull(34, 28, 0, ME, 1.1) + `<text x="76" y="38" font-size="28" font-weight="800" text-anchor="middle" fill="${INK}">×2</text>`,
  top: hull(50, 28, -25, ME, 1.1) + bend(50, 28, 20, -40, 60) + bend(50, 28, 20, 140, 240) + shot(50, 40, 50, 54) + shot(50, 16, 50, 2) + shot(66, 30, 86, 36) + shot(34, 26, 14, 20),
  keel: hull(44, 28, 0, ME, 1.4) + arc(44, 28, 24, -40, 40, SH, 6) + arc(44, 28, 32, -32, 32, SH, 5) + arc(44, 28, 39, -26, 26, SH, 4),
  ram: hull(34, 28, 0, ME, 1.3) + arc(36, 28, 21, -32, 32, SH, 5) + burst(62, 28, 9) + hull(76, 28, 70, F1, 1.1) + line('M4 20H14M2 28H12M4 36H14', INK, 2.6),
  brace: hull(26, 28, 0, ME, 1.2) + arc(26, 28, 22, -45, 45, SH, 7) + shot(56, 28, 88, 28, F1) + shot(54, 18, 84, 4, F2) + shot(54, 38, 84, 52, F1),
  face: ghost(30, 32, 90, ME, 1.1) + hull(30, 32, -20, ME, 1.2) + bend(30, 32, 22, 85, -8) + hull(82, 14, 200, F1),
  weld: hull(30, 28, 0, ME, 1.1) + arc(30, 28, 20, -40, 40, SH, 4) + arrow(58, 28, 64, 28) + arc(54, 28, 24, -45, 45, SH, 11),
  loose: hull(20, 28, 0, ME, 1.1) + arc(44, 28, 16, -55, 55, SH, 7) + line('M42 20H50M40 28H52M42 36H50', INK, 2) + hull(84, 28, 80, F1) + burst(74, 28, 6),
  chain: hull(26, 12, 0, ME) + shot(32, 20, 50, 34) + hull(62, 40, -45, F1, 1.1) + bend(62, 40, 18, 0, -50) ,
  plough: hull(20, 28, 0, ME, 1.2) + hull(44, 28, 80, F1) + arrow(52, 28, 68, 28) + hull(80, 28, 100, F2) + burst(72, 28, 6),
  mirror: hull(30, 28, 90, ME, 1.1) + arc(30, 28, 20, -45, 45, SH, 5) + shot(86, 14, 54, 26, F1) + arrow(54, 31, 82, 42, SH, 3.4) + hull(90, 28, 180, F1, 0.6),
  ports: hull(40, 14, 0, ME, 1.2) + arc(40, 14, 16, 45, 135, SH, 4) + line('M40 34V44', SH, 7) + arrow(40, 34, 40, 46, SH, 4) + hull(66, 46, 180, F1, 0.9) + burst(54, 48, 5),
  hulk: hull(18, 28, 0, ME) + `<path d="M46 20l10-4 8 6-3 6 6 4-9 8-12-4 3-7-6-4Z" fill="#7d809b"/>` + shot(92, 28, 70, 28, F1, 4) + burst(68, 28, 5),
  mine: `<circle cx="50" cy="28" r="9" fill="${INK}"/>` + [0, 45, 90, 135].map((a) => `<rect x="35" y="26.6" width="30" height="2.8" rx="1.2" fill="${INK}" transform="rotate(${a} 50 28)"/>`).join('') + `<circle cx="50" cy="28" r="3.4" fill="#7ff7ff"/>` + ghost(86, 28, 180, F1, 0.9) + line('M72 28H66', F1, 2.6, '2 4'),
}
export const ART = {
  nest: `<path d="M8 6h16l-2 9H10ZM16 15v12M11 27h10" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>`,
  bitts: `<path d="M9 8v16M23 8v16M5 13h22M7 8h4M21 8h4M5 24h22" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/>`,
  carriages: `<path d="M5 19h22M9 12h15l3 4H7Z" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"/><circle cx="10" cy="23" r="3" fill="currentColor"/><circle cx="22" cy="23" r="3" fill="currentColor"/>`,
  glass: `<path d="M5 20 20 12l3 5L8 25ZM20 12l5-3 3 6-5 2" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"/>`,
  figurehead: `<path d="M27 16 16 6 7 9l3 7-3 7 9 3ZM18 14v4" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>`,
  wheel: `<circle cx="16" cy="16" r="7" fill="none" stroke="currentColor" stroke-width="2.6"/><path d="M16 3v26M3 16h26M7 7l18 18M25 7 7 25" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`,
}
