import re
def sub(f, pairs):
    s = open(f).read()
    for a, b in pairs:
        assert s.count(a) >= 1, (f, a[:90]); s = s.replace(a, b)
    open(f, 'w').write(s)
sub('play.js', [
 # desk: the window moves left, Karen and the house number go up over the couch
 ("vx: 720, vy: 180", "vx: 655, vy: 180"), ("win: { x: 300, y: 54, w: 880, h: 372 }, sill: { x: 262, y: 426, w: 956, h: 30 }", "win: { x: 190, y: 54, w: 930, h: 372 }, sill: { x: 152, y: 426, w: 1006, h: 30 }"),
 ("opp: { x: 470, y: 64, w: 540, h: 204, floor: 188, uc: .62, couch: { x: 482, y: 246, w: 194 }, beam: [[690, 188], [800, 188], [866, 268], [706, 268]], bowl: { x: 930, y: 252, w: 72 }, boss: { x: 742, y: 128, w: 92 }, plate: [742, 160, 40] }",
  "opp: { x: 365, y: 64, w: 580, h: 214, floor: 194, uc: .64, couch: { x: 378, y: 250, w: 205 }, beam: [[612, 194], [724, 194], [788, 278], [634, 278]], bowl: { x: 866, y: 262, w: 74 }, boss: { x: 655, y: 128, w: 92 }, plate: [655, 162, 50], bp: [608, 262, 28], bh: 28 }"),
 ("beam: [[470, 516], [890, 516], [1168, 722], [606, 722]], rug: { cx: 850, cy: 628, rx: 390, ry: 98 }", "beam: [[400, 516], [830, 516], [1112, 726], [540, 726]], rug: { cx: 790, cy: 630, rx: 372, ry: 98 }"),
 ("boss: { x: 128, y: 298, w: 190, u: 1.42 }, plate: [128, 366, 86]", "boss: { x: 1446, y: 316, w: 236, u: 1.62 }, plate: [1446, 384, 92]"),
 ("lap: { y: 742, edge: (x) => 742 +", "lap: { y: 754, edge: (x) => 754 +"), ("hand: { x: 810, y: 878, step: 214, u: 1.72 }, sillX: [470, 1010]", "hand: { x: 810, y: 880, step: 214, u: 1.66 }, sillX: [318, 1002]"),
 ("token: [740, 438, 128], tagR: 27, curtain: [[218, 42, 92, 432], [1168, 42, 92, 432]]", "token: [655, 440, 136], tagR: 27, curtain: [[104, 42, 98, 440], [1108, 42, 98, 440]]"), ("L.beamP = [440, 548, 42]", "L.beamP = [372, 548, 42]"),
 # phone: room to breathe
 ("beam: [[132, 398], [262, 398], [372, 548], [176, 548]], rug: { cx: 236, cy: 486, rx: 150, ry: 60 }", "beam: [[128, 398], [262, 398], [376, 602], [168, 602]], rug: { cx: 256, cy: 536, rx: 148, ry: 68 }"),
 ("bowl: { x: 78, y: 588, w: 88 }", "bowl: { x: 82, y: 610, w: 92 }"), ("lap: { y: 640 + e, edge: (x) => 640 + e", "lap: { y: 654 + e, edge: (x) => 654 + e"),
 ("hand: { x: 195, y: 776 + e, step: 74, u: 1.02 }", "hand: { x: 195, y: 752 + e, step: 75, u: .93 }"), ("yarn: [262, 806 + e, 17], clock: [336, 805 + e, 18], basket: [46, 834 + e, 66]", "yarn: [258, 803 + e, 18], clock: [336, 803 + e, 18], basket: [50, 834 + e, 70]"),
 ("plate: [197, 104, 21] }", "plate: [197, 105, 26], bp: [160, 158, 15], bh: 15 }"), ("tagR: 15, curtain", "tagR: 14.5, curtain"), ("L.beamP = [118, 416, 19]", "L.beamP = [112, 424, 22]"),
 ("[[.3, .42, 'belly', 1], [.68, .74, 'sprawl', -1], [.2, .94, 'curl', 1], [.78, .2, 'loaf', -1]]", "[[.34, .5, 'belly', 1], [.74, .76, 'sprawl', -1], [.36, .98, 'curl', 1], [.93, .5, 'loaf', -1]]"),
 ("[[.23, .42, 'belly', 1], [.72, .36, 'sprawl', -1], [.3, .88, 'loaf', 1], [.76, .86, 'curl', -1]", "[[.24, .42, 'belly', 1], [.74, .36, 'sprawl', -1], [.26, .84, 'loaf', 1], [.8, .86, 'curl', -1]"),
 # the number on the bowl stays in sight
 ("p = [[96, 10, 'eat', 1], [-96, 10, 'eat', -1]", "p = [[112, 9, 'eat', 1], [-112, 9, 'eat', -1]"),
 ("worth(n) : worth(n), { sick: sickNow || will,", "worth(n) : worth(n), { hide: !you, sick: sickNow || will,"),
 ("const D = (x, y, hh, s, bad, a = 1)", "const wx = b.x + (you ? b.w * .36 : 0), wy = b.y - b.w * (you ? (L.phone ? .78 : .7) : .98); if (!you) plate(g, wx, wy, o.bh, worth(n) + (will ? to.add : 0), { col: will || sickNow ? PAL.sick : PAL.enamel });\n  const D = (x, y, hh, s, bad, a = 1)"),
 ("D(b.x + b.w * .36, b.y - b.w * (L.phone ? .72 : .66), you ? bh : bh * .92, sg(show.add), show.add < 0, a)", "D(wx + (you ? 0 : bh * 1.45), wy, bh * .95, sg(show.add), show.add < 0, a)"),
 ("D(b.x + b.w * .36, b.y - b.w * .66, you ? bh : bh * .92, sg(q.add), q.add < 0)", "D(wx + (you ? 0 : bh * 1.45), wy, bh * .95, sg(q.add), q.add < 0)"),
 ("const bp = you ? L.beamP : [L.opp.beam[0][0] + 2 * L.k, L.opp.beam[0][1] + 10 * L.k, L.phone ? 13 : 24]", "const bp = you ? L.beamP : L.opp.bp"),
 ("plate(g, px + (you && !L.phone ? 0 : 0), py + ph * .92, ph * .56, sg(dl), { col: dl < 0 ? PAL.sick : PAL.couch.base, hang: ph * .16 })", "plate(g, px + ph * 1.18, py + ph * .06, ph * .62, sg(dl), { col: dl < 0 ? PAL.sick : PAL.couch.base, tilt: .08 })"),
 # ghosts and scores while their cat is in the air
 ("const id = [st.sill.opp, held?.id || st.sill.you][you ? j : 1 - j]", "const id = [st.sill.opp || leap?.id, held?.id || st.sill.you][you ? j : 1 - j]"),
 ("look: pv || leap ? 1 : 0 }", "look: pv || leap ? -1 : 0 }"),
 # the slip hangs by the ear of the cat it speaks of
 ("const mx = p.x + (L.phone ? 24 : 58) * (thing ? .9 : 1), my = p.y - (r.win ? 100 : thing ? 66 : 84) * z;", "const mx = thing ? p.x + (L.phone ? 20 : 52) : r.win ? p.x + 33 * z : x + 12 * z, my = p.y - (r.win ? 98 : thing ? 70 : 74) * z;"),
 ("u: p.u * (pose === 'loaf' ? .98 : 1), pose }", "u: p.u * (pose === 'loaf' ? (L.phone ? .84 : .96) : 1), pose }"),
 ("i < n; i++) { const v = i / n, off", "i < n; i++) { const v = i / n, off"), ("const n = 40; for (let i = 0; i < n; i++) { const v = i / n", "const n = 110; for (let i = 0; i < n; i++) { const v = i / n"),
])
s = open('play.js').read()
# no speed lines: the stretch says it
s = re.sub(r"g\.strokeStyle = 'rgba\(255,255,255,\.75\)'; g\.lineCap = 'round'; for \(let i = 0; i < 6; i\+\+\) \{.*?g\.stroke\(\); \} (?=shadowOf)", "", s)
s = s.replace("{ plus: boost(st.opp) }); }\n  // your lap", "{ plus: boost(st.opp) }); if (pv) { const by = Math.abs(val(leap.id, 'opp') - val(st.sill.you, 'you')), y0 = sy - 104 * L.su; rosette(g, x + 88 * u, y - 66 * u, L.tagR * 1.1, '+' + by, { t: T }); slip(g, sx1 + 40 * L.su, y0 + 22 * L.k, L.tagR * 1.05, '-' + by); } }\n  // your lap")
# biscuits: many more, some in front of the cats
a = s.index("function spill("); b = s.index("function token(")
s = s[:a] + """function spill(g, b, t, side, front = 0) { const k = b.w / 150, you = side === 'you', n = Math.round((L.phone ? 90 : 210) * t); for (let i = front; i < n; i += 2) { const [p, q, r, s] = KIB[(i * 3 + 5) % 260], late = clamp(t * 1.7 - i / 210 * .7), dir = p < .3 ? -1 : 1, X = dir * (48 + q ** 1.3 * (dir > 0 ? (you ? (L.phone ? 190 : 470) : 60) : 90)) * late, Y = -46 + (52 + (front ? .45 + r * .55 : r * .5) * (you ? 62 : 14)) * late - Math.sin(late * Math.PI) * (60 + 90 * s); kibble(g, b.x + X * k, b.y + Y * k, k * (.95 + .35 * r), i + 20); } }

""" + s[b:]
s = s.replace("list.filter((a) => a.place === 'bowl' && !a.p.behind).forEach(paint);", "list.filter((a) => a.place === 'bowl' && !a.p.behind).forEach(paint); if (sickNow) spill(g, b, clamp(age / .8), side, 1);")
# a butterfly over the lawn: something for a cat to look at
s = s.replace("  // yours\n", """  { const w = L.win, bx = w.x + w.w * (.5 + .33 * Math.sin(T * .31) + .04 * Math.sin(T * 1.9)), by = w.y + w.h * (.78 + .09 * Math.sin(T * .83 + 1) + .02 * Math.sin(T * 5)), f = .35 + .65 * Math.abs(Math.sin(T * 7)), z = L.k * 1.25; g.save(); g.translate(bx, by); g.rotate(.4); g.scale(z, z); for (const S of [-1, 1]) { g.save(); g.scale(S * f, 1); g.fillStyle = '#fffbe9'; g.beginPath(); g.ellipse(7, -5, 8, 6.4, -.6, 0, TAU); g.ellipse(5.4, 5, 5.6, 5, .5, 0, TAU); g.fill(); g.fillStyle = '#ef8a5e'; g.beginPath(); g.ellipse(10, -7.4, 3.2, 2.6, -.6, 0, TAU); g.fill(); g.restore(); } g.fillStyle = INK; g.beginPath(); g.ellipse(0, 0, 1.3, 6, 0, 0, TAU); g.fill(); g.restore(); }
  // yours
""")
s = s.replace("near(b.x, b.y - b.w * .2, b.w * .5)", "near(b.x, b.y - b.w * .25, b.w * .6)")
open('play.js', 'w').write(s)
s = open('room.js').read()
a = s.index("const CHART"); b = s.index("function paintLap")
s = s[:a] + """const FACE = ['#.....#', '##...##', '#######', '#.###.#', '#######', '###.###', '.#####.'], FISH = ['.........', '..###...#', '.#####.##', '##.#####.', '.#####.##', '..###...#', '.........'], CHART = FACE.map((f, i) => f + '...' + FISH[i] + '...');
""" + s[b:]
s = s.replace("else if (j > 4 && j < 13) col = CHART[j - 5][i % 16]", "else if (j > 5 && j < 13) col = CHART[j - 6][i % 22]")
s = s.replace("const bush = (bx, by, r, c) => { for (let i = 0; i < r * 1.3 / k; i++)", "const bush = (bx, by, r, c) => { gouache(g, pathOf(furry(ell(bx, by, r * 1.16, r * .74, 0, 60), 9 * k, 13 * k, R, .5)), c[2], { tex: .4 }); g.fillStyle = rgba(c[3], .7); g.fill(pathOf(furry(ell(bx + r * .16, by + r * .24, r * .9, r * .48, 0, 40), 7 * k, 11 * k, R, .5))); for (let i = 0; i < r * 3 / k; i++)")
s = s.replace("bush(x + 34 * k, y + h * .42, 78 * k, G2); bush(x + w - 30 * k, y + h * .36, 84 * k, G1); bush(x + 60 * k, y + h * .78, 66 * k, G1); bush(x + w - 66 * k, y + h * .8, 70 * k, G2);", "bush(x + 40 * k, y + h * .5, 84 * k, G2); bush(x + w - 40 * k, y + h * .46, 90 * k, G1); bush(x + 10 * k, y + h * .72, 60 * k, G1); bush(x + w - 8 * k, y + h * .72, 64 * k, G2);")
s = s.replace("m = h * (.985 - (i % 2) * .012), p = pathOf([[a, 0], [b, 0], [b + w * .03, m], [(a + b) / 2, h], [a - w * .01, m]]);", "m = h * (.972 - (i % 2) * .014), p = new Path2D(); p.moveTo(a, 0); p.lineTo(b, 0); p.quadraticCurveTo(b - w * .02, h * .5, b + w * .03, m); p.quadraticCurveTo((a + b) / 2, h * 1.02, a - w * .01, m); p.closePath();")
s = s.replace("if (label != null) num(g, label", "if (label != null && !o.hide) num(g, label")
open('room.js', 'w').write(s)
