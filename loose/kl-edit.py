import re
def sub(s, a, b, n=1):
    assert a in s, a[:90]
    return s.replace(a, b) if n == 0 else s.replace(a, b, n)
r = open('room.js').read()
# gems: cut facets instead of a gloss
r = sub(r, "x.fillStyle = 'rgba(255,255,255,.34)'; x.beginPath(); x.ellipse(36, 22, 20, 9, -.5, 0, TAU); x.fill(); x.restore();",
 "x.fillStyle = 'rgba(255,255,255,.20)'; x.beginPath(); x.moveTo(0, 0); x.lineTo(62, 0); x.lineTo(26, 40); x.lineTo(0, 62); x.fill(); x.fillStyle = 'rgba(40,6,20,.16)'; x.beginPath(); x.moveTo(100, 100); x.lineTo(34, 100); x.lineTo(76, 66); x.lineTo(100, 34); x.fill(); x.restore();")
# frost: feathers of ice that grow in from the edge and leave the middle clear; cracks: a real break with a chip gone
a = r.index("function frostOver"); b = r.index("// ---------- the room:")
r = r[:a] + """function frostOver(w, h, seed) {
  const [c, x] = canvas(w, h), W = c.width, H = c.height, im = x.createImageData(W, H), o = im.data, u = w / 186, ox = seed % 91;
  for (let y = 0, p = 0; y < H; y++) for (let q = 0; q < W; q++, p += 4) {
    const X = q / u, Y = y / u, e = Math.min(X, 186 - X, Y, H / u - Y) / 93, wob = fbm(X * .022 + ox, Y * .022) - .5, a = Math.atan2(Y - H / u * .52, X - 93) + wob * 1.5, rad = Math.hypot(X - 93, (Y - H / u * .52) * .78);
    const plume = noise(a * 9 + ox, rad * .012), spine = 1 - Math.abs(noise(a * 26 + ox, rad * .02) * 2 - 1), barb = 1 - Math.abs(noise(rad * .30 + spine * 3.4, a * 7) * 2 - 1), reach = smooth(.80, .02, e + wob * .55 - plume * .34);
    const v = clamp(reach * (.44 + .34 * spine * spine + .42 * barb * barb * reach) + smooth(.12, 0, e) * .35), sp = NOISE[(q * 37 + y * 811) & 65535] > .985 ? .3 : 0; o[p] = 226 + 29 * v; o[p + 1] = 241 + 14 * v; o[p + 2] = 252; o[p + 3] = 255 * clamp(v * .98 + sp * reach + .05);
  }
  x.putImageData(im, 0, 0); return c;
}
function crackOver(w, h, seed, n) {
  const [c, x] = canvas(w, h), r = rng(seed), u = w / 186, lines = [], chips = []; x.lineJoin = 'miter'; x.lineCap = 'round';
  const run = (px, py, a, len, d) => { const l = [[px, py]], m = 3 + (r() * 2 | 0); for (let k = 0; k < m; k++) { a += (r() - .5) * .9; px += Math.cos(a) * len / m; py += Math.sin(a) * len / m; l.push([px, py]); if (d < 2 && k < m - 1 && r() < .62) run(px, py, a + (r() < .5 ? -1 : 1) * (.6 + r() * .5), len * .46, d + 1); } lines.push([l, d]); };
  if (n < 3) for (let i = 0; i < n; i++) { const left = (seed + i) & 1, x0 = left ? 0 : w, y0 = h * (.50 + r() * .16), a = left ? -.5 : Math.PI + .5; run(x0, y0, a - .35, h * .36, 0); run(x0, y0, left ? .5 : Math.PI - .5, h * .24, 1); chips.push([[x0, y0 - 17 * u], [x0 + (left ? 1 : -1) * 20 * u, y0 - 3 * u], [x0 + (left ? 1 : -1) * 7 * u, y0 + 15 * u], [x0, y0 + 19 * u]]); }
  else { const cx = w * .52, cy = h * .46, k = 11, tip = []; for (let i = 0; i < k; i++) { const a = (i + r() * .6) * TAU / k, l = [[cx, cy]]; for (const q of [.22, .52, 1.1]) l.push([cx + Math.cos(a + (r() - .5) * .34) * q * h * .62, cy + Math.sin(a + (r() - .5) * .34) * q * h * .62]); lines.push([l, 0]); tip.push(l); } for (let i = 0; i < k; i++) { const p = tip[i], q = tip[(i + 1) % k]; if (r() < .7) lines.push([[p[2], q[1 + (r() * 2 | 0)]], 1]); if (i % 3 === 0) chips.push([p[1], p[2], q[2], q[1]]); } chips.push(tip.map((l) => [mix(cx, l[1][0], .55), mix(cy, l[1][1], .55)])); }
  const trace = (l) => { x.beginPath(); l.forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p)); };
  for (const q of chips) { trace(q); x.closePath(); x.fillStyle = 'rgba(255,250,232,.94)'; x.fill(); x.lineWidth = 1.8 * u; x.strokeStyle = 'rgba(28,18,26,.9)'; x.stroke(); }
  for (const [l, d] of lines) { trace(l); x.lineWidth = (d ? 2.4 : 3.8) * u; x.strokeStyle = 'rgba(26,16,24,.82)'; x.stroke(); x.lineWidth = (d ? .9 : 1.6) * u; x.strokeStyle = 'rgba(255,252,240,.96)'; x.stroke(); }
  return c;
}

""" + r[b:]
# warmer stone, quieter blocks, a cleaner board
r = sub(r, "(blk - .5) * .13", "(blk - .5) * .075"); r = sub(r, "r = 199 * L + 6; g = 183 * L + 6; b = 166 * L + 16;", "r = 214 * L + 6; g = 190 * L + 6; b = 158 * L + 14;")
r = sub(r, "gr = noise(q * .008 + row * 31, y * .22) * .6 + noise(q * .03 + row * 17, y * .7) * .4, wear = smooth(.56, .80, fbm(q * .009 + 40, y * .03 + row * 3) + gr * .12)", "bend = noise(q * .006 + row * 9, row) * 9, gr = noise(q * .010 + row * 31, (y + bend) * .34) * .45 + noise(q * .035 + row * 17, (y + bend) * .95) * .55, wear = smooth(.50, .86, fbm(q * .012 + 40, y * .05 + row * 3)) * .42 + smooth(.60, .86, gr) * .5")
r = sub(r, "L = (.74 + gr * .16 + n * .10)", "L = (.80 + gr * .12 + n * .08 + (hash(row * 5) - .5) * .06)"); r = sub(r, "r = mix(212, 172, wear) * L; g = mix(203, 134, wear) * L; b = mix(190, 100, wear) * L;", "r = mix(216, 184, wear) * L; g = mix(205, 156, wear) * L; b = mix(184, 118, wear) * L;")
r = sub(r, "my = h - mh - 12 * u", "my = h - mh - 40 * u")
open('room.js', 'w').write(r)

s = open('scene.js').read()
# every pane keeps its own arched outline
s = sub(s, "// ----- drawing -----", """// ----- drawing -----
const outline = (x, y, w, h, m = 0) => { const a = x - w / 2 - m, b = y - h / 2 - m, q = w + m * 2, r = h + m * 2, k = q * .11, R = (q * q / 4 + k * k) / (2 * k), t = Math.asin(q / 2 / R); X.beginPath(); X.moveTo(a, b + r); X.lineTo(a, b + k); X.arc(a + q / 2, b + R, R, -Math.PI / 2 - t, -Math.PI / 2 + t); X.lineTo(a + q, b + r); X.closePath(); };""")
s = sub(s, "X.beginPath(); X.roundRect(x - w / 2, y - h / 2, w, h, w * .08); X.stroke(); X.stroke(); X.restore(); }", "outline(x, y, w, h, PHONE ? 1 : 2); X.stroke(); X.stroke(); X.restore(); }")
s = sub(s, "X.beginPath(); X.roundRect(-w / 2 + 1, -h / 2 + h * .03, w - 2, h * .97 - 1, 3); X.fill();", "outline(0, 0, w - 2, h - 2); X.fill();")
s = sub(s, "X.beginPath(); X.roundRect(-w / 2 + 3, -h / 2 + h * .025, w - 6, h * .975 - 3, w * .05); X.clip();", "outline(0, 0, w, h, PHONE ? -2 : -4); X.clip();")
s = sub(s, "X.beginPath(); X.roundRect(h.x - w / 2, h.y - hh / 2, w, hh, 6); X.fill(); X.strokeStyle = '#2f2d35';", "outline(h.x, h.y, w, hh); X.fill(); X.strokeStyle = '#2f2d35';")
s = sub(s, "X.beginPath(); X.roundRect(hold.x - L.pane[0] / 2, hold.y - L.pane[1] / 2, L.pane[0], L.pane[1], 8); X.fill();", "outline(hold.x, hold.y, L.pane[0], L.pane[1]); X.fill();")
s = sub(s, "X.beginPath(); X.roundRect(c.x - c.w * .5, c.y - c.h * .49, c.w, c.h * .98, 8); X.fill(); X.fill();", "outline(c.x, c.y, c.w, c.h, 2); X.fill(); X.fill();")
# the window: a landscape you can see, and one sun
s = sub(s, "land(['#dcebf0', '#eef1e2', '#ffeec0'], ['#c6d8de', '#d9dccb', '#efd9a8'], ['#f3dca0', '#f7cd86', '#f2b878']), '#e9b75a', '#fff3cf', 3)", "land(['#9fc3d6', '#c3d6cf', '#ecd9a4'], ['#7fa3b4', '#93ab9d', '#bdb27e'], ['#cdaa5e', '#d99e4c', '#c9803c']), '#d9992f', '#f4e2b4', 3)")
s = sub(s, "land(['#f4fbff', '#dcedf6', '#c3dcec'], ['#b3cde0', '#9db9d4', '#92a9c9'], ['#93a6c6', '#8290b6', '#7480a6']), '#6fa3cf', '#eef8fd', 3)", "land(['#c4dcea', '#a4c6dd', '#8fb2d0'], ['#7797ba', '#6a86ae', '#5f78a4'], ['#66759f', '#596591', '#4c5681']), '#4f86ba', '#d8eaf4', 3)")
s = sub(s, "sg.addColorStop(0, 'rgba(255,255,248,1)'); sg.addColorStop(.18, 'rgba(255,250,226,.85)'); sg.addColorStop(.55, 'rgba(255,240,200,.15)'); sg.addColorStop(1, 'rgba(90,80,110,.42)');", "sg.addColorStop(0, 'rgba(255,250,232,.9)'); sg.addColorStop(.22, 'rgba(255,244,210,.5)'); sg.addColorStop(.5, 'rgba(255,240,200,0)'); sg.addColorStop(1, 'rgba(60,52,92,.5)');")
s = sub(s, "sd.addColorStop(0, `rgba(255,248,222,${.75 - .2 * sunAt})`); sd.addColorStop(.25, 'rgba(255,238,190,.34)');", "sd.addColorStop(0, `rgba(255,248,222,${.85 - .1 * sunAt})`); sd.addColorStop(.16, 'rgba(255,240,196,.6)'); sd.addColorStop(.45, 'rgba(255,226,160,.2)');")
s = sub(s, "sx = L.win.x + L.win.w * mix(.40, .93, sunAt), sy = L.win.y + L.win.h * mix(.54, .06, sunAt)", "sx = L.win.x + L.win.w * mix(PHONE ? .5 : .085, PHONE ? .9 : .925, sunAt), sy = L.win.y + L.win.h * mix(PHONE ? .5 : .60, .20, sunAt)")
s = sub(s, "['op', .50 + .50 * sunAt]", "['op', .80 + .20 * sunAt]"); s = sub(s, "c: '#a9aca0', v: .05, sun: [st.w / 2, st.h / 2]", "c: '#6d6f62', v: .07, sun: [st.w / 2, st.h / 2]"); s = sub(s, "'#5f6470', { v: .04 }", "'#343843', { v: .05 }"); s = sub(s, "c: '#7c8796', cut: cut.quarry(so.w / 10, so.h)", "c: '#3d4454', cut: cut.quarry(so.w / 10, so.h)")
s = sub(s, "X.globalAlpha = .34; const dh = H - L.table;", "X.globalAlpha = .24; const dh = H - L.table;"); s = sub(s, "X.globalAlpha = .30; X.drawImage(l2, 0, 0, W, H);", "X.globalAlpha = .27; X.drawImage(l2, 0, 0, W, H);")
# piers wide enough for the opponent's last moves, room for the mana count, faces on the phone
s = sub(s, "win: { x: ox + 342, y: 50, w: 1044, h: 560, rise: 34 }", "win: { x: ox + 352, y: 50, w: 1016, h: 560, rise: 34 }"); s = sub(s, "log: { x: W - ox - 326, y: 120, r: 23, step: 54 }", "log: { x: W - ox - 334, y: 150, r: 23, step: 56 }"); s = sub(s, "num: 54, cost: 52 }", "num: 54, cost: 52, mana: { x: ox + 376, y: 672, s: 76 }, opMana: { x: W - ox - 330, y: 654, s: 42 } }"); s = sub(s, "num: 31, cost: 31 }", "num: 31, cost: 31, mana: null, opMana: { x: ox + 86, y: 190, s: 26 } }")
s = sub(s, "[0, 62, 300, 300 * o.h / o.w]", "[-14, 80, 328, 328 * o.h / o.w]"); s = sub(s, "kiln: { x: ox + 4, y: 730, w: 172, h: 124 }", "kiln: { x: ox + 4, y: 722, w: 172, h: 136 }")
s = sub(s, "  // the row of empty places for crystals", "  // the row of empty places for crystals")
# flames that lick
s = sub(s, "function fire(open) {", """const lick = (x, y, w, h, l) => `M${x - w * .5} ${y}C${x - w * .66} ${y - h * .30} ${x - w * .16 + l * .2} ${y - h * .40} ${x - w * .20 + l * .5} ${y - h * .66}C${x - w * .20 + l * .7} ${y - h * .80} ${x - w * .05 + l} ${y - h * .92} ${x + l * 1.3} ${y - h}C${x + w * .06 + l} ${y - h * .80} ${x + w * .34 + l * .4} ${y - h * .66} ${x + w * .24 + l * .2} ${y - h * .44}C${x + w * .34} ${y - h * .40} ${x + w * .66} ${y - h * .26} ${x + w * .5} ${y}Z`;
function fire(open) {""")
s = s[:s.index("  for (const [n, col, hh, a] of [[5, '#c8261d'")] + """  for (const [n, col, hh, a, ww] of [[3, '#b3201d', .98, .75, 1.5], [4, '#ea5a1a', .84, .9, 1.45], [3, '#ffa42a', .68, .95, 1.25], [4, '#ffd76a', .46, 1, 1.15], [3, '#fff6d2', .28, 1, 1]]) for (let i = 0; i < n; i++) { const t = clock * (1.5 + hh) + i * 2.4 + hh * 11, q = x + w * (.10 + .80 * (i + .5) / n) + Math.sin(t * .7) * w * .015, mid = 1 - Math.abs((i + .5) / n - .5) * .7, fh = h * hh * mid * (.86 + .2 * Math.sin(t) * Math.sin(t * .63 + i)) * (1 + open * .22); X.globalAlpha = a; X.fillStyle = col; X.fill(new Path2D(lick(q, y + h + 4, w * .8 / n * ww, fh, Math.sin(t * 1.2 + i) * w * .035))); }
""" + s[s.index("  X.restore(); X.globalAlpha = 1;\n}\nfunction shaft"):]
# a beam with no edge
a = s.index("function shaft("); b = s.index("\nfunction frame() {")
s = s[:a] + """function shaft(x0, y0, w0, x1, y1, w1, col, a) { X.save(); X.globalCompositeOperation = 'screen'; const t = Math.atan2(y1 - y0, x1 - x0) + Math.PI / 2, c = Math.cos(t), s = Math.sin(t), g = X.createLinearGradient(x0, y0, x1, y1), n = 9; g.addColorStop(0, `rgba(${col},${a / n * 1.9})`); g.addColorStop(1, `rgba(${col},${a / n * .8})`); X.fillStyle = g; for (let i = 1; i <= n; i++) { const k = i / n; X.beginPath(); X.moveTo(x0 + c * w0 * k, y0 + s * w0 * k); X.lineTo(x1 + c * w1 * k, y1 + s * w1 * k); X.lineTo(x1 - c * w1 * k, y1 - s * w1 * k); X.lineTo(x0 - c * w0 * k, y0 - s * w0 * k); X.fill(); } X.restore(); }
""" + s[b:]
s = sub(s, "x: L.midx + 116, y: L.rows[0] + L.pane[1] * .60, r: 142, from: { x: o.x + 48, y: o.y + 150 }", "x: L.midx + 102, y: L.rows[0] + L.pane[1] * .56, r: 136, from: { x: o.x + 42, y: o.y + 96 }")
# drips are round at the end
s = sub(s, "const u = q / tw, drip = Math.pow(noise(u * 7 + 3, clock * .22), 2.2) * 1.5 + .16 * noise(u * 17, 4 + clock * .3), hang = heat * drip * h * .56 * k * Math.sin(Math.PI * clamp(u * .9 + .05)),", "const u = q / tw; let drip = .07 + .05 * Math.sin(u * 8 + clock); for (let i = 0; i < 5; i++) { const cx = .12 + i * .19 + .03 * Math.sin(i * 5), half = .055 + .03 * hash(i + 2), d = (u - cx) / half, len = .30 + .62 * hash(i * 13 + 4) + .12 * Math.sin(clock * .9 + i * 2); if (Math.abs(d) < 1.7) drip = Math.max(drip, Math.abs(d) < 1 ? .10 + (len - .10) * Math.pow(1 - d * d, .42) : .10); } const hang = heat * drip * h * .56 * k,")
s = sub(s, "sway = Math.sin(u * 9 + clock * 1.6) * heat * 3 * k; ", "last = 0; void last; "); s = sub(s, "q + sway * 0, y0 * th", "q, y0 * th")
# in the hand on a phone both numbers sit on the side that shows
s = sub(s, "putGem('hp', d.hp, w / 2 - n * .36, hh / 2 - n * .34, n, { dim });", "putGem('hp', d.hp, PHONE && !o.lift ? -w / 2 + n * 1.36 : w / 2 - n * .36, hh / 2 - n * .34, n, { dim });")
# results on top of everything: the new number, and what was lost
s = sub(s, "function cardPiece(c, p, lit, o = {}) {", """function result(u, then, p) { // the number a piece will have, never hidden by what is held over it
  const loss = u.hp - then.hp, s = L.num, x = p.x + p.w / 2 - s * .36, y = p.y + p.h / 2 - s * .36; if (loss <= 0) return; X.save(); X.shadowColor = then.gone ? '#fff2d0' : 'rgba(30,8,16,.7)'; X.shadowBlur = (then.gone ? 22 : 12) * DPR; putGem('hp', Math.max(0, then.hp), x, y, s * 1.38, { low: +(1 - Math.max(0, then.hp) / u.max).toFixed(2) }); X.restore(); digits(X, '-' + loss, x + s * .06, y - s * .98, s * .62, '#fff3d6', '#5a0a1c');
}
function cardPiece(c, p, lit, o = {}) {""")
s = sub(s, "  for (const a of anim) a.draw(", """  if (next) for (const p of T) if (p.type !== 'card' && p.id !== hold.id) { const n = nu(p.id); if (n) result(p.u, n, at(p)); }
  if (hold && hold.type === 'unit' && next) { const u = find(state, hold.id), n = nu(hold.id), k = PHONE ? 1.12 : 1.06; result(u, n, { x: hold.x + (PHONE ? 2 : 4), y: hold.y, w: L.pane[0] * k, h: L.pane[1] * k }); }
  if (playing && playing.then) { const u = find(state, playing.at), t = pos.get(playing.at); if (u && t) result(u, find(playing.then, playing.at), t); }
  for (const a of anim) a.draw(""")
s = sub(s, "hold = { type: 'unit', id: g.id, x: t.x + (PHONE ? 40 : 96), y: t.y + (PHONE ? 74 : 128), vx: -5", "hold = { type: 'unit', id: g.id, x: t.x + (PHONE ? 34 : 74), y: t.y + (PHONE ? 104 : 196), vx: -5")
s = sub(s, "x: k.x + km.x + km.w * (PHONE ? .56 : .60), y: k.y + (PHONE ? -34 : -18)", "x: k.x + km.x + km.w * (PHONE ? .60 : .80), y: k.y + (PHONE ? -30 : 2)")
s = sub(s, "  put(room.opStrip,", "  if (L.mana) putGem('mana', left, L.mana.x, L.mana.y, L.mana.s * (left !== me.mana ? 1.14 : 1)); putGem('mana', state.op.mana, L.opMana.x, L.opMana.y, L.opMana.s);\n  put(room.opStrip,")
open('scene.js', 'w').write(s)
