import re
def sub(f, pairs):
    s = open(f).read()
    for a, b in pairs:
        assert s.count(a) >= 1, (f, a[:110]); s = s.replace(a, b)
    open(f, 'w').write(s)
s = open('room.js').read()
# no rug: the sun on the floor is the thing itself
a = s.index("function rug("); b = s.index("function couch("); s = s[:a] + s[b:]
s = s.replace(" rug(g, L, 0);", "").replace(" rug(g, L, 1);", "")
open('room.js', 'w').write(s)
sub('room.js', [
 ("floor: ['#7d6583', '#866c89', '#745c7d', '#8b7190'], floorLine: '#4d3c5c', lit: ['#fbe6a6', '#fdedb8', '#f7dc97', '#ffefc4'], litLine: '#dda870'", "floor: ['#83698b', '#8d7192', '#795f84', '#937899'], floorLine: '#4d3c5c', lit: ['#ffe58f', '#ffeca6', '#fbdb80', '#fff1b8'], litLine: '#e2a35f'"),
 ("'rgba(255,236,170,.22)'); q.addColorStop(1, 'rgba(255,236,170,.03)')", "'rgba(255,232,160,.34)'); q.addColorStop(1, 'rgba(255,232,160,.05)')"),
 # the pattern in the blanket is woven quietly
 ("=== '#' ? PAL.knitPale : PAL.knit;", "=== '#' ? mix(PAL.knit, PAL.knitPale, .38) : PAL.knit;"),
 # a cat the couch has made better wears a red rim
 ("const { col = PAL.brass, dark = PAL.brassDark, ink = INK, plus = 0, ring = 1 } = o;", "const { col = PAL.brass, ink = INK, plus = 0, ring = 1, up = 0 } = o, dark = up ? PAL.couch.base : PAL.brassDark;"),
 ("|${o.ring ?? 1}|${o.col || ''}`", "|${o.ring ?? 1}|${o.col || ''}|${o.up ? 1 : 0}`"),
 # curtains stand off the wall
 ("  outside(g, L); windowFrame(g, L);", "  outside(g, L); windowFrame(g, L); for (const [x, y, cw, ch] of L.curtain) { q = g.createLinearGradient(x - cw * .3, 0, x + cw * 1.35, 0); q.addColorStop(0, 'rgba(12,30,50,0)'); q.addColorStop(.35, 'rgba(12,30,50,.42)'); q.addColorStop(.8, 'rgba(12,30,50,.42)'); q.addColorStop(1, 'rgba(12,30,50,0)'); g.fillStyle = q; g.fillRect(x - cw * .3, y, cw * 1.65, ch * 1.02); }"),
])
s = open('play.js').read()
s = re.sub(r", rug: \{[^}]*\}", "", s)
open('play.js', 'w').write(s)
sub('play.js', [
 ("[-42, -36, 'eatfront', 1], [44, -38, 'eatfront', -1]", "[-56, -60, 'eatfront', 1], [58, -62, 'eatfront', -1]"),
 ("[[.24, .42, 'belly', 1], [.74, .36, 'sprawl', -1], [.26, .84, 'loaf', 1], [.8, .86, 'curl', -1]", "[[.31, .42, 'belly', 1], [.82, .37, 'sprawl', -1], [.24, .86, 'loaf', 1], [.79, .87, 'curl', -1]"),
 ("mix('#ffffff', '#f3b7bd', t * .8)", "mix('#ffffff', '#ffcdbd', t * .75)"),
 ("rgba(32,16,72,${.5 * a})", "rgba(32,16,72,${.36 * a})"),
 ("R1, val(id, 'you'), { plus: boost(st.you) });", "R1, val(id, 'you'), { up: boost(st.you) });"),
 ("const y = sy - 104 * L.su; res.win", "const y = sy - 104 * L.su * (CAT[id].size || 1); res.win"),
 ("{ plus: boost(st[side]) }); } else tag(g, x, sy", "{ up: boost(st[side]), plus: boost(st[side]) }); } else tag(g, x, sy"),
 # the one who leads keeps a tie
 ("const other = (s)", "const winner = (o, y) => (st.lead === 'opp' ? y > o : y >= o) ? 'you' : 'opp', other = (s)"),
 ("st.sill.opp && st.sill.you ? (val(st.sill.opp, 'opp') >= val(st.sill.you, 'you')) === (side === 'you') : false", "st.sill.opp && st.sill.you ? winner(val(st.sill.opp, 'opp'), val(st.sill.you, 'you')) !== side : false"),
 ("take(val(st.sill.opp, 'opp') > val(st.sill.you, 'you') ? 'opp' : 'you')", "take(winner(val(st.sill.opp, 'opp'), val(st.sill.you, 'you')))"),
 ("pv = { to: val(leap.id, 'opp') > val(st.sill.you, 'you') ? 'opp' : 'you', ...gain('opp', st.stake) };", "{ const w = winner(val(leap.id, 'opp'), val(st.sill.you, 'you')); pv = { to: w, ...gain(w, st.stake) }; }"),
 ("rosette(g, x - 24 * u, y - 24 * u, L.tagR * 1.1, '+' + by, { t: T }); slip(g, sx1 + 40 * L.su, y0 + 22 * L.k, L.tagR * 1.05, '-' + by);", "const A = [x - 24 * u, y - 24 * u], B = [sx1 + 40 * L.su, y0 + 22 * L.k], mine = pv.to === 'you'; rosette(g, ...(mine ? B : A), L.tagR * 1.1, '+' + by, { t: T }); slip(g, ...(mine ? A : B), L.tagR * 1.05, by ? '-' + by : '0');"),
 # leading: the cat you hold is already lying where it would lie
 ("  else if (open || pv?.all)", "  if (you && pv?.on && held) list.push({ id: held.id, p: spot(side, pv.on, h[pv.on].length), place: pv.on, o: { ghost: 1 } });\n  if (open || pv?.all)"),
 ("for (let j = 0; j < 2; j++) { const p = spot(side, pl, h[pl].length + j), r", "for (let j = you && pv?.on === pl ? 1 : 0; j < 2; j++) { const p = spot(side, pl, h[pl].length + j), r"),
 ("if (pv?.all) for (const pl of PLACES) { const q = gain(side, pl);", "if (pv?.all) for (const pl of pv.on ? [pv.on] : PLACES) { const q = gain(side, pl);"),
])
s = open('/tmp/look.mjs').read()
if 'round' not in s:
    s = s.replace("    console.log(size, await page.evaluate(() => new Promise", """    // the rest of a round: end the turn, lead with a cat onto the couch, watch the answer, then feed them
    const drag = async (name, to, snap) => { const [a, b] = await page.evaluate(([n, to]) => { const i = st.hand.indexOf(n), h = handSpot(i, st.hand.length), k = (x, y) => [OX + x * S, OY + y * S], t = to === 'couch' ? [L.couch.x + L.couch.w * .55, L.couch.y - L.couch.w * .3] : [L.sillX[1], L.sillY - 150 * L.su]; return [k(h.x, h.y - 40 * h.u), k(...t)] }, [name, to]); await page.mouse.move(...a); await page.mouse.down(); for (let i = 1; i <= 12; i++) { await page.mouse.move(a[0] + (b[0] - a[0]) * i / 12, a[1] + (b[1] - a[1]) * i / 12); await page.waitForTimeout(16) } await page.waitForTimeout(300); await shot(size + '-' + snap); await page.mouse.up() }
    await page.click('#end'); await page.waitForTimeout(200); await drag('marsh', 'couch', 'round-lead'); await page.waitForTimeout(500); await page.click('#end'); await page.waitForTimeout(900); await shot(size + '-round-leap'); await page.waitForTimeout(5200); await shot(size + '-round-led'); await drag('tuna', 'sill', 'round-feed'); await page.waitForTimeout(3200); await shot(size + '-round-fed')
    await page.click('#undo'); await page.waitForTimeout(300); console.log(size, 'after undo', await page.evaluate(() => JSON.stringify([st.phase, st.hand, st.sill, points(st.you), points(st.opp)])))
    console.log(size, await page.evaluate(() => new Promise""")
    s = s.replace("JSON.stringify(await page.evaluate(() => ({ phase: st.phase, you: st.you, undo: undo.length })))", "'end'")
open('/tmp/look.mjs', 'w').write(s)
