// ---------- shapes: every ship is a few prisms, each drawn as a stack of slices, so it has volume at any angle ----------
const TILT = 0.8, TAU = Math.PI * 2
const mir = (...p) => p.concat(p.slice().reverse().map(([x, y]) => [x, -y]))
const box = (a, b, h, y = 0) => [[a, y - h], [b, y - h], [b, y + h], [a, y + h]]
const ngon = (n, r, x = 0, y = 0, t = 0) => Array.from({ length: n }, (_, i) => [x + r * Math.cos(t + TAU * i / n), y + r * Math.sin(t + TAU * i / n)])
const P = (pts, z0, z1, side, top, taper = 1) => ({ pts, z0, z1, side, top, taper })
const HUE = { me: '#35d6c8', dart: '#ff6fae', gunboat: '#a58bff', ram: '#ff6a4d', mortar: '#c9e04a', tug: '#4fc0ff', nest: '#ffbf45', torpedo: '#ffe680', flag: '#ff5a7a', old: '#8b93a8', scrap: '#8b93a8' }
const SHIPS = {
  me: [P(mir([.47, 0], [.4, .08], [.2, .16], [-.3, .2], [-.45, .14]), .02, .13, '#8f7c62', '#f6ecd6'), P(mir([.3, .05], [-.12, .11], [-.4, .08]), .13, .155, '#1b8f88', '#35d6c8'), P(box(-.38, -.22, .09), .15, .27, '#a7977e', '#fffaf0'), P(box(-.27, -.215, .07), .22, .245, '#0c5a66', '#0c5a66'), P(ngon(8, .13, 0, 0, .39), .15, .23, '#7f8b92', '#dfe7e6'), P(box(.02, .62, .05), .17, .25, '#4d5a64', '#c4d0d2'), P(box(.55, .67, .07), .16, .265, '#17766f', '#35d6c8')],
  dart: [P(mir([.44, 0], [.02, .13], [-.22, .3], [-.36, .3], [-.24, 0]), .03, .11, '#8c2f5a', '#ff8fc1'), P(mir([.2, 0], [-.05, .07], [-.24, 0]), .11, .18, '#6b2245', '#ffd3e6'), P(box(.1, .5, .022), .1, .14, '#5a2a44', '#ffe9f3')],
  gunboat: [P([[.13, -.44], [.19, -.3], [.19, .3], [.13, .44], [-.1, .47], [-.17, .32], [-.17, -.32], [-.1, -.47]], .02, .15, '#4c3a94', '#b8a4ff'), P(box(-.12, .06, .26), .15, .2, '#3f3080', '#8f78ee'), P(box(-.1, .0, .1), .2, .31, '#5a49a6', '#e8e0ff'), ...[-.3, 0, .3].map((y) => P(box(.08, .36, .042, y), .09, .16, '#2f2660', '#efeaff'))],
  ram: [P(mir([.3, .2], [.05, .24], [-.34, .19], [-.46, .1]), .02, .16, '#7c2c20', '#ff8b70'), P([[.34, -.27], [.5, -.12], [.53, 0], [.5, .12], [.34, .27], [.24, .2], [.24, -.2]], .0, .23, '#6f7480', '#f2f3ee'), P(box(-.34, -.08, .1), .16, .25, '#96382a', '#ffd0c0'), P(box(-.5, -.42, .05, .1), .06, .13, '#50242a', '#ffcf6a'), P(box(-.5, -.42, .05, -.1), .06, .13, '#50242a', '#ffcf6a')],
  mortar: [P(ngon(8, .33, 0, 0, .39), .02, .13, '#6d7a22', '#d9ea6e'), P(ngon(8, .2, 0, 0, .39), .13, .3, '#59651a', '#eef7ae'), P(ngon(8, .125, 0, 0, .39), .3, .302, '#20260a', '#20260a'), P(box(-.42, -.28, .1), .04, .11, '#59651a', '#a9ba3e')],
  tug: [P(mir([.3, .1], [.22, .2], [-.3, .2], [-.4, .13]), .02, .15, '#1f5f92', '#7ed0ff'), P(box(-.3, -.08, .12), .15, .29, '#2b76b0', '#e2f5ff'), P(ngon(8, .1, .12, 0), .15, .24, '#174a73', '#d3e6ee'), P(box(.2, .44, .025), .14, .18, '#39444d', '#e4eef2'), P(box(.4, .46, .1), .13, .19, '#39444d', '#e4eef2')],
  nest: [P(ngon(6, .4, 0, 0, 0), .02, .14, '#92621a', '#ffd27a'), P(ngon(6, .25, 0, 0, 0), .14, .22, '#7a5015', '#ffe7b5'), ...[0, 1, 2, 3, 4, 5].map((k) => P(ngon(6, .055, .315 * Math.cos(k * TAU / 6 + .52), .315 * Math.sin(k * TAU / 6 + .52)), .14, .143, '#3b250a', '#3b250a'))],
  torpedo: [P(mir([.24, 0], [.17, .07], [-.18, .07]), .1, .18, '#9a7a1e', '#ffeb95'), P(box(-.26, -.16, .11), .12, .15, '#8c3b2a', '#ff8b5e')],
  flag: [P(mir([.66, 0], [.52, .13], [.2, .23], [-.46, .24], [-.62, .14]), .0, .17, '#701b36', '#e8506e'), P(mir([.4, .04], [.1, .14], [-.46, .15]), .17, .23, '#5c1730', '#ff93a2'), P(box(-.42, -.2, .11), .23, .43, '#80314a', '#ffe3e0'), P(box(-.25, -.195, .09), .35, .38, '#3b0d1f', '#3b0d1f'), P(ngon(8, .13, .08, 0, .39), .23, .3, '#6d5a4a', '#ffd98f'), P(box(.1, .74, .055), .25, .33, '#6d5a4a', '#ffe4a8'), ...[-.32, -.08, .16].flatMap((x) => [1, -1].map((s) => P([[x - .035, s * .18], [x + .035, s * .18], [x + .035, s * .36], [x - .035, s * .36]], .1, .16, '#3f1020', '#ffd6d0')))],
}
const chunk = (seed, n, r) => Array.from({ length: n }, (_, i) => { const k = Math.abs(Math.sin(seed * 12.9 + i * 78.2) * 43758.5) % 1; return [r * (.74 + .32 * k) * Math.cos(TAU * i / n + k * .3), r * (.74 + .32 * k) * Math.sin(TAU * i / n + k * .3)] })
SHIPS.old = [P([[.3, -.12], [.34, .05], [.12, .1], [.06, .2], [-.3, .17], [-.36, -.04], [-.12, -.08], [-.08, -.19]], .02, .12, '#4a5066', '#98a0b6'), P(box(-.2, .0, .06, .04), .12, .19, '#3d4256', '#7f88a0')]
SHIPS.scrap = SHIPS.old

const mixTo = (c, t, k) => { const h = (s, i) => parseInt(s.slice(1 + i * 2, 3 + i * 2), 16); return 'rgb(' + [0, 1, 2].map((i) => Math.round(h(c, i) + (h(t, i) - h(c, i)) * k)).join(',') + ')' }
const memo = {}
const shade = (side, k) => memo[side + k] ??= mixTo(side, '#ffffff', k * 0.03)
const dead = (c) => memo['x' + c] ??= mixTo(c, '#2c3140', .72).replace('rgb(', '#').startsWith('#') ? mixTo(c, '#2c3140', .72) : c

// draw a stack at screen x, y (css px), turned by a, one unit = s px
function stack(g, parts, x, y, a, s, o = {}) {
  const c = Math.cos(a) * s, n = Math.sin(a) * s, lift = (o.z || 0) * s
  const D = o.dpr ?? DPR
  for (const p of parts) {
    const z0 = p.z0 * s, z1 = p.z1 * s, steps = Math.max(1, Math.round((z1 - z0) / 1.7))
    for (let k = 0; k <= steps; k++) {
      const z = z0 + (z1 - z0) * k / steps + lift
      g.setTransform(D * c, D * n * TILT, -D * n, D * c * TILT, D * x, D * (y - z))
      g.beginPath(); for (let i = 0; i < p.pts.length; i++) i ? g.lineTo(p.pts[i][0], p.pts[i][1]) : g.moveTo(p.pts[0][0], p.pts[0][1]); g.closePath()
      g.fillStyle = k === steps ? (o.wreck ? dead(p.top) : p.top) : (o.wreck ? dead(p.side) : shade(p.side, k)); g.fill()
      if (k === steps && !o.wreck) { g.lineWidth = 1.4 / s; g.strokeStyle = '#ffffff66'; g.stroke() }
      if (o.flash && k === steps) { g.globalAlpha = o.flash; g.fillStyle = '#fff'; g.fill(); g.globalAlpha = 1 }
    }
  }
  g.setTransform(D, 0, 0, D, 0, 0)
}
function shadow(g, parts, x, y, a, s, D = DPR) {
  const c = Math.cos(a) * s, n = Math.sin(a) * s
  g.setTransform(D * c, D * n * TILT, -D * n, D * c * TILT, D * (x + s * .1), D * (y + s * .2))
  g.fillStyle = '#04141d66'; const p = parts[0]; g.beginPath(); p.pts.forEach(([u, v], i) => i ? g.lineTo(u, v) : g.moveTo(u, v)); g.closePath(); g.fill(); g.setTransform(D, 0, 0, D, 0, 0)
}
function rock(g, x, y, s, seed, r = .46, h = .36, D = DPR) {
  g.setTransform(D, 0, 0, D * TILT, D * (x + s * .1), D * (y + s * .18)); g.fillStyle = '#04141d66'; g.beginPath(); g.arc(0, 0, r * s * .95, 0, TAU); g.fill()
  const n = Math.round(h * s / 1.8), base = chunk(seed, 9, r)
  for (let k = 0; k <= n; k++) {
    const t = k / n, q = Math.sqrt(1 - t * t * .82) * (1 - .1 * t)
    g.setTransform(D * s * q, 0, 0, D * s * q * TILT, D * (x - t * s * .03), D * (y - t * h * s))
    g.beginPath(); base.forEach(([u, v], i) => i ? g.lineTo(u, v) : g.moveTo(u, v)); g.closePath()
    g.fillStyle = mixTo('#454a6b', '#d9d3e6', t * .85); g.fill()
  }
  g.fillStyle = '#7d7f9e'; for (const [u, v, w] of [[-.1, .06, .09], [.14, -.08, .06]]) { g.beginPath(); g.arc(u, v, w, 0, TAU); g.fill() }
  g.setTransform(D, 0, 0, D, 0, 0)
}
// the cloud tops far below
function clouds(w, h, seed) {
  const c = document.createElement('canvas'); c.width = w; c.height = h
  const g = c.getContext('2d'), im = g.createImageData(w, h), d = im.data
  const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7 + seed * 17.3) * 43758.5453; return s - Math.floor(s) }
  const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (hash(i, j) * (1 - a) + hash(i + 1, j) * a) * (1 - b) + (hash(i, j + 1) * (1 - a) + hash(i + 1, j + 1) * a) * b }
  const fbm = (x, y) => { let s = 0, m = .5; for (let k = 0; k < 4; k++) { s += m * noise(x, y); x *= 2.03; y *= 2.03; m *= .5 } return s }
  const ramp = [[18, 52, 74], [22, 78, 96], [36, 108, 116], [96, 142, 134], [196, 164, 130], [172, 104, 104], [84, 60, 96], [30, 52, 88], [18, 60, 82]]
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const X = x / w * 9, Y = y / h * 5
    const w1 = fbm(X * .7 + 3, Y * 1.6), w2 = fbm(X * 1.3 + 9 + w1 * 2, Y * 3.2 + w1 * 1.6)
    let t = (Y / 5 * 1.1 + (w1 - .47) * .75 + (w2 - .47) * .5) * 8; t = Math.max(0, Math.min(7.999, t < 0 ? -t : t > 8 ? 16 - t : t))
    const i = Math.floor(t), f = t - i, l = .62 + w2 * .42, o = (y * w + x) * 4
    for (let k = 0; k < 3; k++) d[o + k] = (ramp[i][k] * (1 - f) + ramp[i + 1][k] * f) * l
    d[o + 3] = 255
  }
  g.putImageData(im, 0, 0); return c
}

// ---------- the pictures on the cards: a small board, you in the middle, what the card does to everybody ----------
const sv = (s) => `<svg viewBox="0 0 146 86" preserveAspectRatio="xMidYMid meet">${s}</svg>`
const gMe = (x = 60, y = 46, big = 0) => `<g transform="translate(${x} ${y})"><path d="M-17-9L6-9 16-3 16 3 6 9-17 9-20 5-20-5z" fill="#f6ecd6"/><rect x="-14" y="-5" width="9" height="10" fill="#fff"/><rect x="-3" y="${-3 - big}" width="${24 + big * 3}" height="${6 + big * 2}" rx="1" fill="#35d6c8"/></g>`
const gFoe = (x, y = 46, c = '#ff6fae', r = 180, s = 1) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M14 0L-4-5-12-12-15-11-9 0-15 11-12 12-4 5z" fill="${c}"/></g>`
const gRock = (x, y = 46, s = 1) => `<path transform="translate(${x} ${y}) scale(${s})" d="M-13-6L-4-13 8-11 14-1 9 11-5 13-14 5z" fill="#b9b5d0"/>`
const gArr = (x, n, dir = 1, y = 46, c = '#ffe07a') => Array.from({ length: n }, (_, k) => `<path d="M${x + dir * k * 8} ${y - 7}l${dir * 7} 7 ${-dir * 7} 7" fill="none" stroke="${c}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>`).join('')
const gShot = (x0, x1, y = 46, c = '#fff') => `<path d="M${x0} ${y}H${x1}" stroke="${c}" stroke-width="4" stroke-linecap="round" stroke-dasharray="9 5"/>`
const gStar = (x, y = 46, s = 1, c = '#fff3a8') => `<path transform="translate(${x} ${y}) scale(${s})" d="M0-15L4-5 14-8 7 1 13 11 2 7-4 16-5 5-16 5-7-2-12-12-3-7z" fill="${c}"/>`
const gShield = (x, y, s = 1) => `<path transform="translate(${x} ${y}) scale(${s})" d="M-10-11Q0-7 10-11V1Q10 9 0 14-10 9-10 1z" fill="#8fe9f2"/>`
const gBolt = (x, y, s = 1) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0-15L13-7V7L0 15-13 7V-7z" fill="#ffce3d" stroke="#fff3a8" stroke-width="2"/>`
const gCard = (x, y, r = 0) => `<rect transform="translate(${x} ${y}) rotate(${r})" x="-8" y="-11" width="16" height="22" rx="2.5" fill="#fbf3df" stroke="#1d2c3a55"/>`
const gUp = (x, y, s = 1, c = '#aef7a4') => `<path transform="translate(${x} ${y}) scale(${s})" d="M0-11L10 0H4V11H-4V0H-10z" fill="${c}"/>`
const trail = (x0, x1, y = 46) => `<path d="M${x0} ${y}H${x1}" stroke="#35d6c8" stroke-width="13" opacity=".4" stroke-linecap="round"/>`
const PIC = {
  cannon: () => sv(gArr(30, 2, -1) + gMe(58) + gShot(82, 94) + gFoe(108) + gArr(126, 2)),
  brace: () => sv(gShield(58, 46, 2.6) + gMe(56) + gArr(20, 1, -1, 46, '#ffe07a77') + '<path d="M8 34l14 24M22 34L8 58" stroke="#ff8d8d" stroke-width="4" stroke-linecap="round"/>' + gShot(92, 124)),
  swivel: () => sv(gArr(34, 1, -1) + gMe(60) + gShot(84, 92) + gFoe(108, 46, '#ff6fae', 180, .75) + gArr(124, 1)),
  harpoon: () => sv(gMe(30) + '<path d="M50 46H108" stroke="#fff" stroke-width="3"/><path d="M112 46l-9-8M112 46l-9 8" stroke="#fff" stroke-width="3.5"/>' + gFoe(128) + gArr(58, 2, 1) + gArr(102, 2, -1)),
  blank: () => sv(gArr(38, 3, -1) + gMe(66) + '<g fill="#ffffff88"><circle cx="98" cy="46" r="9"/><circle cx="109" cy="40" r="7"/><circle cx="110" cy="53" r="6"/></g>' + gCard(131, 24, 10)),
  headway: () => sv(trail(18, 92) + gMe(100) + [24, 46, 68].map((x, i) => gUp(x, 60 - i * 9, .7 + i * .22)).join('')),
  sides: () => sv(trail(14, 84, 46) + gMe(92, 46) + [36, 66].map((x) => `<path d="M${x} 40V24M${x} 52V66" stroke="#fff" stroke-width="3.5" stroke-dasharray="5 3"/>`).join('') + gFoe(36, 13, '#ff6fae', 90, .8) + gFoe(66, 13, '#a58bff', 90, .8) + gFoe(51, 76, '#ff6a4d', -90, .8)),
  wind: () => sv(trail(12, 58) + gMe(66) + gCard(104, 50, -14) + gCard(117, 46, 0) + gCard(130, 50, 14)),
  long: () => sv(gArr(22, 3, -1) + gMe(44) + '<path d="M66 46H146" stroke="#fff" stroke-width="5"/>' + gFoe(88) + gFoe(112, 46, '#a58bff') + gFoe(134, 46, '#ff6a4d', 180, .9)),
  sledge: () => sv(gArr(14, 1, -1) + gMe(36) + gStar(66) + gFoe(82) + gArr(100, 5)),
  toll: () => sv(gFoe(38, 46) + gStar(62, 46, 1.4) + gRock(86, 46, 1.2) + gUp(122, 46, 1.6)),
  stern: () => sv('<rect x="44" y="30" width="8" height="32" rx="2" fill="#e4eef2"/>' + gMe(74) + gStar(38, 46, 1.4) + gFoe(18, 46, '#ff6fae', 0) + gArr(120, 2, -1)),
  scrap: () => sv(gArr(14, 1, -1) + gMe(36) + '<path d="M66 38l14-4 8 8-2 12-16 4-8-8z" fill="#98a0b6"/>' + gArr(94, 4)),
  burst: () => sv(gMe(73, 43) + '<ellipse cx="73" cy="43" rx="34" ry="29" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="6 5"/>' + gFoe(28, 43, '#ff6fae', 0) + gFoe(118, 43) + gArr(18, 2, -1, 43) + gArr(128, 2, 1, 43)),
  nerve: () => sv('<path d="M66 34H132V58H66z" fill="#ff6fae" opacity=".45"/>' + gMe(44) + gFoe(128) + gBolt(88, 46, 1.1)),
  buttress: () => sv(gRock(18, 46, 1.3) + gArr(44, 2, -1) + gMe(68) + gUp(104, 46, 1.3) + gUp(126, 46, 1.3)),
  anchor: () => sv(gShield(56, 46, 2.4) + gMe(54) + '<g fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round"><circle cx="112" cy="22" r="5"/><path d="M112 28V68M100 38H124M94 54Q96 68 112 69 128 68 130 54"/></g>'),
  great: () => sv(gArr(26, 4, -1) + gMe(58, 46, 5) + '<circle cx="118" cy="46" r="13" fill="#fff"/>' + gUp(118, 46, .8, '#d9485f')),
  stare: () => sv('<path d="M14 46Q46 14 78 46 46 78 14 46z" fill="#fff"/><circle cx="46" cy="46" r="13" fill="#35a6b8"/><circle cx="46" cy="46" r="6" fill="#0b2a36"/>' + gCard(98, 48, -12) + gCard(112, 45) + gCard(126, 48, 12)),
  powder: () => sv('<path d="M73 12Q92 34 88 50 86 68 73 70 58 68 57 52 58 42 66 36 66 46 71 46 78 32 73 12z" fill="#ff9d4d"/><path d="M73 40Q82 52 79 60 73 68 67 60 64 52 73 40z" fill="#fff3a8"/>' + gArr(42, 3, -1) + gArr(104, 3)),
  triple: () => sv(gArr(26, 2, -1) + gMe(54) + [28, 46, 64].map((y) => `<circle cx="${100 + (y === 46 ? 16 : 0)}" cy="${y}" r="9" fill="#fff"/><path d="M${84 + (y === 46 ? 16 : 0)} ${y}h-12" stroke="#fff" stroke-width="3"/>`).join('')),
  spinner: () => sv(gMe(34) + gShot(58, 72) + gFoe(104, 46, '#ff6fae', 0) + '<path d="M84 34A24 24 0 0 1 124 34M124 58A24 24 0 0 1 84 58" fill="none" stroke="#ffe07a" stroke-width="4"/><path d="M124 34l2-11M124 34l-11-1M84 58l-2 11M84 58l11 1" stroke="#ffe07a" stroke-width="4" stroke-linecap="round"/>'),
  taunt: () => sv(gMe(30) + '<path d="M54 36l12-8M54 46h14M54 56l12 8" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>' + gFoe(90, 46, '#ff6a4d', 0) + '<path d="M106 34H146V58H106z" fill="#ff6a4d" opacity=".5"/>' + gStar(132, 46, .9)),
  broad: () => sv(gArr(28, 3, -1) + gMe(52) + [22, 46, 70].map((y) => gShot(78, 108, y)).join('') + gFoe(126, 22) + gFoe(126, 46, '#a58bff') + gFoe(126, 70, '#ff6a4d')),
  fenders: () => sv(gRock(22, 46, 1.4) + '<path d="M104 58Q60 70 42 46 60 26 116 34" fill="none" stroke="#35d6c8" stroke-width="5" stroke-dasharray="8 6"/>' + gMe(116, 34)),
  gyro: () => sv(gMe(73) + gArr(36, 2, -1) + gArr(108, 2, 1)),
  scope: () => sv('<circle cx="62" cy="40" r="26" fill="#ffffff22" stroke="#fff" stroke-width="5"/><path d="M82 60l24 20" stroke="#fff" stroke-width="8" stroke-linecap="round"/>' + gStar(62, 40, 1.2) + '<text x="112" y="46" font-size="30" font-weight="700" fill="#ffe07a" text-anchor="middle">×3</text>'),
  hold: () => sv('<path d="M20 42l14-8 12 8-2 14-16 4-10-8z" fill="#98a0b6"/>' + gArr(60, 2) + gBolt(98, 46, 1.1) + gCard(126, 46, 8)),
  tank: () => sv('<path d="M30 36l16-6 12 8-2 16-18 4-10-8z" fill="#98a0b6"/>' + gArr(66, 3) + gStar(112, 46, 1.7)),
}
