import re
def sub(f, pairs):
    s = open(f).read()
    for a, b in pairs:
        assert s.count(a) >= 1, (f, a[:100]); s = s.replace(a, b)
    open(f, 'w').write(s)
# the painted small things are kept as stamps, so that a frame is cheap
s = open('room.js').read()
for n in ('bowl', 'plate', 'tag', 'rosette', 'slip', 'yarn', 'clock', 'basket', 'kibble'):
    assert f'function {n}(g' in s; s = s.replace(f'function {n}(g', f'function {n}Raw(g')
s = s.replace("brushed(g, wall, .4, 1.5, 1.4)", "brushed(g, wall, .26, 1.5, 1.4)").replace("kibble(g, px, py, 1, i)", "kibbleRaw(g, px, py, 1, i)")
s += """
const STAMP = new Map();
function stamp(g, key, x, y, box, draw, rot = 0, alpha = 1, z = 1) { const q = Q(); let c = STAMP.get(key); if (!c) { c = canvas(box[2] * q, box[3] * q); const t = c.getContext('2d'); t.setTransform(q, 0, 0, q, -box[0] * q, -box[1] * q); draw(t); STAMP.set(key, c); } g.save(); g.translate(x, y); if (rot) g.rotate(rot); if (z !== 1) g.scale(z, z); if (alpha < 1) g.globalAlpha *= alpha; g.drawImage(c, box[0], box[1], c.width / q, c.height / q); g.restore(); }
const sq = (r) => [-r, -r, r * 2, r * 2];
function plate(g, x, y, h, s, o = {}) { const { tilt = 0, alpha = 1, col = '' } = o; stamp(g, `p${h}|${s}|${col}`, x, y, [-h * 1.6, -h * .8, h * 3.2, h * 1.6], (t) => plateRaw(t, 0, 0, h, s, col ? { col } : {}), tilt, alpha); }
function tag(g, x, y, r, s, o = {}) { stamp(g, `t${r}|${s}|${o.plus || 0}|${o.ring ?? 1}|${o.col || ''}`, x, y, sq(r * 1.7), (t) => tagRaw(t, 0, 0, r, s, o)); }
function rosette(g, x, y, r, s, o = {}) { stamp(g, `r${r}|${s}`, x, y, sq(r * 2.2), (t) => rosetteRaw(t, 0, 0, r, s), .05 * Math.sin((o.t || 0) * 1.3)); }
function slip(g, x, y, r, s) { stamp(g, `s${r}|${s}`, x, y, sq(r * 1.5), (t) => slipRaw(t, 0, 0, r, s)); }
function bowl(g, x, y, w, fill, label, o = {}) { const f = Math.round(fill * 40) / 40; stamp(g, `b${w}|${f}|${label}|${!!o.hide}|${!!o.sick}`, x, y, [-w * .72, -w * 1.05, w * 1.5, w * 1.25], (t) => bowlRaw(t, 0, 0, w, f, label, { hide: o.hide, sick: o.sick }), o.wob || 0); }
function kibble(g, x, y, s, i) { stamp(g, `k${i % 5}`, x, y, sq(18), (t) => { const z = KIB[i % 260][3]; KIB[i % 260][3] = 0; kibbleRaw(t, 0, 0, 1.6, i); KIB[i % 260][3] = z; }, KIB[i % 260][3] * 6.28, 1, s / 1.6); }
function yarn(g, x, y, r, on, t) { stamp(g, `y${r}|${on}`, x, y, sq(r * 1.4), (q) => yarnRaw(q, 0, 0, r, on, 0), on ? .06 * Math.sin(t * 1.1) : 0); }
function clock(g, x, y, r, round, on, t) { stamp(g, `c${r}|${round}|${on}`, x, y, sq(r * 1.6), (q) => clockRaw(q, 0, 0, r, round, on, 0), on && Math.sin(t * .9) > .86 ? .035 * Math.sin(t * 9) : 0); }
function basket(g, x, y, w, n, t) { const f = Math.round(Math.sin(t * 1.4) * 4); stamp(g, `k${w}|${n}|${f}`, x, y, [-w * .62, -w * .75, w * 1.25, w * .9], (q) => basketRaw(q, 0, 0, w, n, Math.asin(f / 4) / 1.4)); }
"""
open('room.js', 'w').write(s)
sub('play.js', [
 ("let L, DPR = 1,", "const Q = () => S * DPR; let L, DPR = 1,"),
 ("function layout() { const w = innerWidth", "function layout() { STAMP.clear(); const w = innerWidth"),
 ("sillX: [318, 1002]", "sillX: [322, 944]"), ("L.beamP = [372, 548, 42]", "L.beamP = [392, 500, 42]"),
 ("bowl: { x: 82, y: 610, w: 92 }", "bowl: { x: 86, y: 588, w: 92 }"),
 # the sick lie round the bowl, clear of its number and of the sunbeam
 ("const SICK = [[132, 12, 'belly', -1, 0], [-112, 22, 'belly', 1, 0], [-50, -42, 'loaf', 1, 0], [58, -46, 'loaf', -1, 0], [250, -40, 'sprawl', -1, 0], [214, 62, 'belly', 1, 0]], SICKP = [[104, 34, 'belly', -1], [-62, 40, 'loaf', -1], [-44, -44, 'loaf', 1], [54, -46, 'loaf', -1], [190, -30, 'loaf', -1], [186, 52, 'belly', 1]];",
  "const SICK = [[134, 6, 'belly', -1], [-126, 14, 'loaf', -1], [-52, -44, 'loaf', 1], [62, -48, 'loaf', -1], [-46, 66, 'belly', 1], [104, 68, 'belly', -1]], SICKP = [[128, 8, 'loaf', -1], [-84, 62, 'loaf', 1], [-46, -48, 'loaf', 1], [58, -50, 'loaf', -1], [22, 98, 'belly', 1], [150, 92, 'belly', -1]];"),
 # one number on the couch: what it will be
 ("if (show.place === 'couch') tag(g, cx + tr * 2.3", "if (show.place === 'couch' && !to) tag(g, cx + tr * 2.3"),
 ("tag(g, cx, cy, tr, '+' + (bs + (to?.boost || 0)), { ring: 0 });", "tag(g, cx, cy, to?.boost ? tr * 1.3 : tr, '+' + (bs + (to?.boost || 0)), { ring: 0 });"),
 # their cat flies in low, under its own house, from behind the curtain
 ("y = lerp(sy - 150 * L.k, sy, t * t) - Math.sin(t * Math.PI) * (L.phone ? 20 : 30)", "y = lerp(sy - 64 * L.k, sy, t * t) - Math.sin(t * Math.PI) * 14 * L.k"),
 ("rosette(g, x + 88 * u, y - 66 * u, L.tagR * 1.1, '+' + by, { t: T });", "rosette(g, x - 24 * u, y - 24 * u, L.tagR * 1.1, '+' + by, { t: T });"),
])
s = open('play.js').read()
a = s.index("  // their cat comes in through your window\n"); b = s.index("  // your lap\n"); leapcode = s[a:b]; s = s[:a] + s[b:]
s = s.replace("  // curtains move in the draught\n", leapcode + "  // curtains move in the draught\n")
a = s.index("[[curtL, c0, 1]"); b = s.index("\n", a)
s = s[:a] + "[[curtL, c0, 1], [curtR, c1, -1]].forEach(([c, [x, y, w, h], d]) => { g.save(); g.translate(x, y); g.transform(1, 0, d * (.012 + .012 * Math.sin(T * .7)), 1, 0, 0); g.drawImage(c, 0, 0, w, h); g.restore(); });" + s[b:]
# the room darkens round a bowl that ran over
s = s.replace("  house(g, 'you', pv);\n", "  if (burst?.side === 'you') { const a = clamp((T - burst.t0) * 2), b = L.bowl, q = g.createRadialGradient(b.x + b.w * .2, b.y - b.w * .2, b.w * 1.1, b.x + b.w * .2, b.y - b.w * .2, b.w * (L.phone ? 4.6 : 7)); q.addColorStop(0, 'rgba(32,16,72,0)'); q.addColorStop(1, `rgba(32,16,72,${.5 * a})`); g.fillStyle = q; g.fillRect(0, 0, L.W, L.lap.y); }\n  house(g, 'you', pv);\n")
# the thread lies on the blanket, under the cats
a = s.index("g.strokeStyle = '#e2607a'; g.lineWidth = 3.4 * L.k + .6;"); b = s.index("yarn(g, yx, yy, yr, canU, T);"); thread = s[a:b]; s = s[:a] + s[b:]
s = s.replace("basket(g, ...L.basket, 11 - st.round + 4, T);", "{ const [yx, yy, yr] = L.yarn; " + thread + "} basket(g, ...L.basket, 11 - st.round + 4, T);")
# the afternoon goes on: every round has its light
s = s.replace("const later = (s, f)", """let lit = null, litFor = 0;
function light() { if (litFor === room && light.r === st.round) return lit; litFor = room; light.r = st.round; lit = canvas(room.width, room.height); const g = lit.getContext('2d'), t = clamp((st.round - 7) / 3); g.drawImage(room, 0, 0); g.globalCompositeOperation = 'multiply'; g.fillStyle = mix('#ffffff', '#f3b7bd', t * .8); g.fillRect(0, 0, lit.width, lit.height); return lit; }
const later = (s, f)""", 1)
s = s.replace("g.drawImage(room, 0, 0, L.W, L.H)", "g.drawImage(light(), 0, 0, L.W, L.H)")
open('play.js', 'w').write(s)
s = open('/tmp/look.mjs').read()
if 'before' not in s:
    s = s.replace("  if (only === 'all') {", "  await page.evaluate(() => { go(4, false); hold(st.hand.indexOf('pomf'), L.sillX[1], L.sillY - 151 * L.su); held.show = 1; held.w = 1 }); await page.waitForTimeout(500); await shot(`${size}-before`)\n  if (only === 'all') {")
    s = s.replace("n < 40 ?", "n < 60 ?").replace("/ 40)", "/ 60)")
open('/tmp/look.mjs', 'w').write(s)
