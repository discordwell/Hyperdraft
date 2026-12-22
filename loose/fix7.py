import re
def sub(f, pairs):
    s = open(f).read()
    for a, b in pairs:
        assert s.count(a) >= 1, (f, a[:120]); s = s.replace(a, b)
    open(f, 'w').write(s)
def block(s, a, b, new):
    i = s.index(a); j = s.index(b, i); return s[:i] + new + s[j:]
# ── the cats: numbers and powers as in src/cards/cats/house.py
c = open('cats.js').read()
for k, v in dict(pomf=8, whisper=3, tabitha=5, snuggles=6, eduardo=5, inkblot=6, knives=6, pancake=5, mayhem=4, stranger=9, bart=8, gary=2).items():
    c, n = re.subn(r"(\n  %s: \{ n: '[^']*', v: )\d+" % k, r"\g<1>%d" % v, c); assert n == 1, k
c = re.sub(r", job: \[[^\]]*\]", "", c)
c = re.sub(r"\n  tuna: \{[^\n]*", "\n  tufts: { n: 'Lord Tufts', v: 3, k: 'sleek', coat: '#c3a27c', spots: '#6e4f3a', face: 'muzzle', light: '#f3e4c8', bib: '#f3e4c8', eye: '#e2b13a', fur: .3, tips: 9, lid: .15 },\n  reginald: { n: 'Sir Reginald Loafington', v: 0, k: 'boss', coat: '#c8bfce', shade: '#8d82a2', face: 'muzzle', light: '#fbf5ec', eye: '#e09a3a', fur: 1.2, w: 1.16, hs: 1.08, lid: .3, round: 1, wear: 'monocle' },", c)
c = c.replace("toby: { n: 'Toby the Tubster', v: 1,", "toby: { n: 'Toby the Tubster', v: 1, counts: 2,").replace("scar: 1, slit: 1, angry: 1, tooth: 2 }", "scar: 1, slit: 1, angry: 1, tooth: 2, tips: 5 }")
c = block(c, "    if (s.id === 'bart' || s.id === 'carnage')", "\n", "    if (s.tips) { g.strokeStyle = '#2b2028'; g.lineCap = 'round'; for (const d of [-1.4, 0, 1.4]) { g.lineWidth = s.tips / 5; g.beginPath(); g.moveTo(tip[0] * S, tip[1] + 2); g.quadraticCurveTo((tip[0] + d) * S, tip[1] - s.tips * .5, (tip[0] + 1.5 + d * 1.6) * S, tip[1] - s.tips); g.stroke(); } } }")
c = block(c, "function paintTuna(px)", "// ── a finished cat, kept", "")
c = c.replace("  if (s.thing) { q = paintTuna(px); SPR.set(key, q); return q; }\n", "").replace("  if (q.thing) { g.drawImage(q.body, bx, by, bw, bh); g.restore(); return; }\n", "")
c = c.replace("  if (wears === 'gem')", "  if (wears === 'monocle') { g.strokeStyle = '#7a5a2a'; g.lineWidth = 3; g.beginPath(); g.arc(10, 0, 9.4, 0, TAU); g.stroke(); g.strokeStyle = '#f0c648'; g.lineWidth = 1.9; g.beginPath(); g.arc(10, 0, 9.4, 0, TAU); g.stroke(); g.fillStyle = 'rgba(255,255,255,.22)'; g.beginPath(); g.arc(10, 0, 8.4, 0, TAU); g.fill(); g.strokeStyle = '#f0c648'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(18, 5); g.quadraticCurveTo(25, 17, 17, 29); g.stroke(); }\n  if (wears === 'gem')")
assert 'thing' not in c.replace('something', '').replace('everything', '').replace('nothing', ''), [l[:90] for l in c.splitlines() if 'thing' in l]
open('cats.js', 'w').write(c)
sub('room.js', [("g.arc(Math.cos(p) * r * .66, Math.sin(p) * r * .66, i ? r * .055 : r * .085, 0, TAU)", "g.arc(Math.cos(p) * r * .66, Math.sin(p) * r * .66, i % 5 ? r * .055 : r * .095, 0, TAU)")])

s = open('play.js').read()
s = block(s, "// ── the rules this picture needs ──", "let st, undo", """// ── the rules of the house (src/engine/cat_house.py), as far as these four moments need them ──
const HOLDS = 4, other = (s) => s === 'you' ? 'opp' : 'you', count = (l) => (l || []).reduce((n, id) => n + (CAT[id]?.counts || 1), 0), sickly = (l) => count(l) > HOLDS, worth = (l) => count(l) * (sickly(l) ? -1 : 3);
const points = (h) => count(h.beam) * 2 + worth(h.bowl) + h.more, boost = (h) => count(h.couch);
const parts = (id, side, place = st.stake) => { const c = CAT[id], h = st[side], leads = st.lead === side; return [[c.v, ''], [boost(h), 'the couch'], [h.gift, 'the last cat'], [c.k === 'sleek' && leads ? 2 : 0, 'Sleek and leading'], [side === 'you' && place === 'beam' ? 2 : 0, 'Sir Reginald'], [id === 'marsh' ? 2 * count(h[place]) : 0, 'the cats lying there'], [id === 'whisper' && leads ? 8 : 0, 'leading']].filter(([n], i) => n || !i); };
const val = (id, side, place) => parts(id, side, place).reduce((n, [v]) => n + v, 0);
// one lead and one answer: who wins, where both cats lie down, and what both houses are worth then
function trick(lead, answer, place) { const A = st.lead, B = other(A), a = val(lead, A, place), b = val(answer, B, place), leads = a === b || (CAT[lead].k === 'scrappy' ? a < b : a > b), winner = leads ? A : B, loser = other(winner), [best, worst] = leads ? [lead, answer] : [answer, lead], after = {};
  for (const side of ['you', 'opp']) { const h = st[side], now = [[worst, CAT[worst].k === 'fluffy' ? loser : winner], [best, winner]].filter(([, s]) => s === side).map(([id]) => id), n = { ...h, [place]: [...h[place], ...now], gift: 0 };
    if (place === 'couch' && now.includes('carnage')) n.couch = ['carnage']; if (side === winner && best === 'pomf') n.more += count(h[place]); if (side === loser && worst === 'tufts') n.more += 4; if (now.includes('biscuit')) n.gift += 3; if (side === loser && side === 'opp') n.gift += 3;
    after[side] = { place, house: n, now: now.filter((id) => n[place].includes(id)), add: points(n) - points(h), total: points(n), boost: boost(n) - boost(h), sick: sickly(n.bowl) && !sickly(h.bowl) }; }
  return { winner, by: Math.abs(a - b), place, after }; }
const met = (o, y) => st.lead === 'opp' ? trick(o, y, st.stake) : trick(y, o, st.stake), result = (id) => { const r = met(st.sill.opp, id); return { ...r, win: r.winner === 'you' }; };
// what a place gives to whoever wins two cats there
function gain(side, place) { const h = st[side], n = { ...h, [place]: [...h[place], null, null] }; return { place, add: points(n) - points(h), boost: boost(n) - boost(h) }; }
""")
s = block(s, "const BASE = () =>", "const later = (s, f)" if False else "let lit = null", """const HOUSE = (couch, beam, bowl) => ({ couch, beam, bowl, more: 0, gift: 0 });
const BASE = () => ({ round: 6, lead: 'opp', stake: 'beam', phase: 'answer', sill: { opp: 'velvet', you: null }, hand: ['whisper', 'marsh', 'pomf', 'biscuit', 'gary'], you: HOUSE(['pillow', 'bun'], ['toby'], ['whiskers', 'earl', 'eduardo', 'inkblot']), opp: HOUSE([], [], ['knives', 'pancake', 'mayhem', 'bart']) });
const MOMENT = { 1: BASE, 2: BASE,
  3: () => { const s = BASE(); return { ...s, round: 7, lead: 'you', stake: 'couch', phase: 'theirs', hand: ['whisper', 'biscuit', 'gary'], sill: { you: 'pomf', opp: null }, you: { ...s.you, beam: ['toby', 'velvet', 'marsh'] }, opp: { ...s.opp, gift: 3 } }; },
  4: () => { const s = MOMENT[3](); return { ...s, round: 8, lead: 'opp', stake: 'bowl', phase: 'answer', sill: { opp: 'tufts', you: null }, you: { ...s.you, couch: ['pillow', 'bun', 'pomf'] }, opp: { ...s.opp, couch: ['carnage'], gift: 0 } }; } };
""")
s = s.replace("(st.round - 7) / 3", "(st.round - 6) / 2.4")
s = s.replace("st.hand.indexOf('whiskers')", "st.hand.indexOf('marsh')")
s = block(s, "  if (m === 4 && fresh) {", "\n", "  if (m === 4 && fresh) { undo.push(copy(st)); const r = result('biscuit'), dl = r.after.you.add; st.hand = st.hand.filter((c) => c !== 'biscuit'); st.you = r.after.you.house; st.opp = r.after.opp.house; st.sill = { opp: null, you: null }; st.stake = null; st.phase = 'done'; burst = { side: 'you', t0: T - .45, dl }; }")
s = s.replace("if (over === 'sill') { const r = (st.sill.you = null, result(h.id)); st.sill.you = h.id; st.phase = 'busy'; later(.75, () => take(r.to)); }", "if (over === 'sill') { st.phase = 'busy'; later(.75, take); }")
s = block(s, "// the stronger cat takes both home", "function endTurn()", """// both cats go home
function take() { const r = met(st.sill.opp, st.sill.you), place = st.stake, sill = st.sill; let ill = null, j = 0;
  for (const side of ['opp', 'you']) { const a = r.after[side]; if (a.sick) ill = { side, dl: a.add }; for (const id of a.now) { const i = a.house[place].indexOf(id); movers.push({ id, home: [side, place, i], from: { x: L.sillX[id === sill.opp ? 0 : 1], y: L.sillY, u: L.su }, to: a.sick ? sickSpot(side, i) : spot(side, place, i), t0: T + .16 * j++, dur: .72, pose: 'leap', arc: (side === 'you' ? 90 : 150) * L.k }); } st[side] = a.house; }
  st.sill = { opp: null, you: null };
  later(.95, () => { if (ill) burst = { ...ill, t0: T }; st.stake = null; if (st.lead === 'you') later(1.3, () => { undo = []; Object.assign(st, { lead: 'opp', round: 8, stake: 'bowl', phase: 'answer', sill: { opp: 'tufts', you: null } }); movers.push({ id: 'tufts', sill: 'opp', from: { x: L.win.x - 40 * L.k, y: L.sillY - 60 * L.k, u: L.su }, to: { x: L.sillX[0], y: L.sillY, u: L.su }, t0: T, dur: .7, pose: 'leap', arc: 70 * L.k, clip: 1 }); paintStrip(); }); else st.phase = 'done'; paintStrip(); }); }
""")
s = s.replace("if (st.round >= 10) return go(1); st.round++; st.lead = 'you'; st.phase = 'lead'; if (!st.hand.includes('biscuit')) st.hand.push('biscuit'); }", "if (st.round >= 8) return go(1); st.round++; st.lead = 'you'; st.phase = 'lead'; }")
# a house, with what would happen in it
s = s.replace("to = pv && pv.to === side ? pv : null, stake = st.stake", "to = pv?.after?.[side] || null, stake = st.stake").replace("sickNow = burst && burst.side === side || sickly(h.bowl.length)", "sickNow = sickly(h.bowl)")
s = s.replace("if (to) for (let j = 0; j < 2; j++) { const id = [st.sill.opp || leap?.id, held?.id || st.sill.you][you ? j : 1 - j]; if (id) list.push({ id, p: spot(side, to.place, h[to.place].length + j), place: to.place, o: { ghost: 1 } }); }", "if (to) for (const id of to.now) list.push({ id, p: spot(side, to.place, to.house[to.place].indexOf(id)), place: to.place, o: { ghost: 1 } });")
s = s.replace("const n = h.bowl.length, b = o.bowl,", "const n = count(h.bowl), b = o.bowl,").replace("will ? to.add + worth(n) : worth(n)", "worth(will ? to.house.bowl : h.bowl)").replace("worth(n) + (will ? to.add : 0)", "worth(will ? to.house.bowl : h.bowl)")
s = s.replace("bn = h.beam.length * 2; plate(", "bn = count(h.beam) * 2; if (bn || (to || open && gain(side, stake))?.place === 'beam' || pv?.all) plate(")
s = s.replace("const show = to || (open ? { ...gain(side, stake) } : null); if (show) {", "const at0 = (x) => worth(x.bowl), show = to || (open ? gain(side, stake) : null); if (show && (!to || to.now.length)) {")
s = s.replace("sg(show.add), show.add < 0, a);", "sg(to ? at0(to.house) - at0(h) : show.add), show.add < 0, a);").replace("if (show.place === 'beam') D(bp[0] + bh * 1.42, bp[1] - bh * .1, bh * .92, sg(show.add), 0, a);", "if (show.place === 'beam') D(bp[0] + bh * 1.42, bp[1] - bh * .1, bh * .92, sg(to ? 2 * (count(to.house.beam) - count(h.beam)) : show.add), 0, a);")
s = s.replace("(bad ? -6 : 0)", "(bad ? burst.dl : 0)").replace("tag(g, cx + tr * 2.3, cy - tr * .1, tr, '+1',", "tag(g, cx + tr * 2.3, cy - tr * .1, tr, '+' + show.boost,").replace("cy - tr * .1, tr, '+1', { ring: 0, col: '#fff0b8' }); }\n", "cy - tr * .1, tr, '+' + q.boost, { ring: 0, col: '#fff0b8' }); }\n  const gift = to ? to.house.gift : h.gift; if (gift) tag(g, o.boss.x + o.boss.w * .4, o.boss.y - tr * .9, tr, '+' + gift, { ring: 0, col: to && !h.gift ? '#fff0b8' : PAL.brass });\n")
open('play.js', 'w').write(s)
sub('play.js', [
 ("let pv = null; if (held && st.phase === 'answer' && overSill(held.x, held.y)) pv = result(held.id); else if (st.phase === 'answer' && hover?.hand != null && !held) pv = null;", "let pv = null; if (held && st.phase === 'answer' && overSill(held.x, held.y)) pv = result(held.id);"),
 ("sprite(...w)", "sprite(...w)"),
 ("'gary', 'carnage', 'biscuit'", "'tufts', 'carnage'"), ("[...st.hand, 'gary']) if (!CAT[id].thing) w.push", "['tufts', 'biscuit']) w.push"), ("if (!id || CAT[id].thing) continue;", "if (!id) continue;"),
 ("drawAt(g, 'karen', { x: L.boss.x, y: L.boss.y + 1, u: L.boss.u, pose: 'sit' }", "drawAt(g, 'reginald', { x: L.boss.x, y: L.boss.y + 1, u: L.boss.u * 1.12, pose: 'loaf', flip: -1 }"),
 ("basket(g, ...L.basket, 11 - st.round + 4, T)", "basket(g, ...L.basket, 4, T)"),
])
s = open('play.js').read()
# the neighbour's move and the two on the sill
a = s.index("const met = !leap && st.phase === 'busy'"); b = s.index("\n", a); print('OLD', s[a:b][:400])
s = s[:a] + "const both = !leap && st.phase === 'busy' && st.sill.opp && st.sill.you; if (st.phase === 'theirs' && leap?.e > 0 || both) pv = met(leap?.id || st.sill.opp, st.sill.you);" + s[b:]
s = re.sub(r"take\(winner\(val\(st\.sill\.opp, 'opp'\), val\(st\.sill\.you, 'you'\)\)\)", "take()", s)
s = s.replace("res ? res.to !== side :", "res ? res.winner !== side :").replace("winner(val(st.sill.opp, 'opp'), val(st.sill.you, 'you')) !== side", "met(st.sill.opp, st.sill.you).winner !== side")
s = s.replace("mine = pv.to === 'you'", "mine = pv.winner === 'you'").replace("const by = Math.abs(val(leap.id, 'opp') - val(st.sill.you, 'you')), y0", "const by = pv.by, y0")
s = s.replace("'+' + Math.max(0, -res.by)", "'+' + res.by")
s = s.replace("const need = val(st.sill.opp, 'opp') + 1,", "const low = CAT[st.sill.opp].k === 'scrappy', need = val(st.sill.opp, 'opp') + (low ? -1 : 1),").replace("num(g, need + '+', 0, 0,", "num(g, need + (low ? '-' : '+'), 0, 0,")
s = s.replace("slip(g, mx, my, R1 * .92, r.by ? String(r.by) : '0')", "slip(g, mx, my, R1 * .92, r.by ? '-' + r.by : '0')").replace("L.tagR * 1.1, String(res.by || 0))", "L.tagR * 1.1, res.by ? '-' + res.by : '0')")
s = s.replace("{ up: boost(st.you) }", "{ up: val(id, 'you') > CAT[id].v }").replace("{ up: boost(st[side]), plus: boost(st[side]) }", "{ up: val(id, side) > CAT[id].v, plus: val(id, side) - CAT[id].v }").replace("{ plus: boost(st.opp) }", "{ up: 1, plus: val(leap.id, 'opp') - CAT[leap.id].v }")
# nothing in the hand but cats
s = s.replace("if (CAT[m.id].thing) return void drawAt(g, m.id, { x, y, u, pose: 'sit' }, { noShadow: 1, fine: L.su });", "")
s = re.sub(r"if \(s\.thing\) \{ drawAt\(g, h\.id.*?return; \} ", "", s)
s = s.replace("if (!CAT[id].thing) { tag(", "tag(").replace("plus: val(id, side) - CAT[id].v }); } else tag(g, x, sy - 16 * L.su, L.tagR * .8, val(id, side), { ring: 0 });", "plus: val(id, side) - CAT[id].v });")
s = s.replace("&& !CAT[id].none", "").replace(", thing = CAT[id].thing;", ";").replace("tall || thing ? 'sit'", "tall ? 'sit'")
s = re.sub(r"if \(thing\) tag\(g, p\.x \+ 30 \* z.*?\{ ring: 0 \}\); else tag", "tag", s)
s = s.replace("thing ? p.x + (L.phone ? 20 : 52) : r.win", "r.win").replace("(r.win ? 98 : thing ? 70 : 74)", "(r.win ? 98 : 74)")
s = s.replace("if (h.from) { h.x; } ", "").replace("h.y + (CAT[h.id].thing ? 60 : 52) * L.su", "h.y + 52 * L.su")
s = re.sub(r"val\(h\.id, 'you'\), \{ plus: CAT\[h\.id\]\.thing \? 0 : boost\(st\.you\) \}", "val(h.id, 'you', pv?.on || undefined), { up: 1, plus: val(h.id, 'you', pv?.on || undefined) - CAT[h.id].v }", s)
# small pictures of what a cat does
s = block(s, "function icon(g, kind", "function woven(", """const DOES = { whisper: ['lead', 'b11'], marsh: ['cat', 'b+2'], pomf: ['win', 'p+1', 'cat'], biscuit: ['nap', 'b+3'], gary: ['home', 'eye'] };
function icon(g, kind, x, y, s) { if (kind[0] === 'b' || kind[0] === 'p') { const n = kind.slice(1); return kind[0] === 'b' ? tag(g, x, y, s * .58, n, { ring: 0 }) : plate(g, x, y, s * 1.02, n); } g.save(); g.translate(x, y); g.scale(s / 20, s / 20); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = g.fillStyle = '#5b3a55'; g.lineWidth = 2;
  if (kind === 'win') { g.fillStyle = '#e04b72'; g.beginPath(); g.moveTo(-3, 2); g.lineTo(-6, 11); g.lineTo(-1, 8); g.moveTo(3, 2); g.lineTo(6, 11); g.lineTo(1, 8); g.fill(); g.beginPath(); g.arc(0, -2, 7.4, 0, TAU); g.fill(); g.fillStyle = '#fff6e4'; g.beginPath(); g.arc(0, -2, 3.8, 0, TAU); g.fill(); }
  if (kind === 'cat') { g.beginPath(); g.moveTo(-8, 6); g.lineTo(-8, -9); g.lineTo(-3, -5); g.lineTo(3, -5); g.lineTo(8, -9); g.lineTo(8, 6); g.quadraticCurveTo(0, 12, -8, 6); g.fill(); g.fillStyle = '#f8efdc'; g.beginPath(); g.arc(-3.2, 1, 1.5, 0, TAU); g.arc(3.2, 1, 1.5, 0, TAU); g.fill(); }
  if (kind === 'nap') { g.beginPath(); g.ellipse(1, 2, 10, 6.6, 0, 0, TAU); g.fill(); g.beginPath(); g.moveTo(-10, 2); g.lineTo(-9.5, -7); g.lineTo(-5.5, -3); g.lineTo(-1.5, -6); g.lineTo(-1, 2); g.fill(); g.strokeStyle = '#f8efdc'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-8, 3); g.quadraticCurveTo(-6, 5, -4, 3); g.moveTo(9, 4); g.quadraticCurveTo(4, 8, -1, 6.4); g.stroke(); }
  if (kind === 'lead') { g.fillStyle = '#5b3a55'; pawPrint(g, -4, 1, 7.4, '#5b3a55'); g.beginPath(); g.moveTo(3.5, -5); g.lineTo(10, 1); g.lineTo(3.5, 7); g.stroke(); }
  if (kind === 'home') { g.beginPath(); g.moveTo(-10, 0); g.lineTo(0, -9); g.lineTo(10, 0); g.lineTo(7, 0); g.lineTo(7, 9); g.lineTo(-7, 9); g.lineTo(-7, 0); g.fill(); g.fillStyle = '#f8efdc'; g.fillRect(-2.4, 2, 4.8, 7); }
  if (kind === 'eye') { g.fillStyle = '#d6dc52'; g.beginPath(); g.moveTo(-9, 0); g.quadraticCurveTo(0, -9, 9, 0); g.quadraticCurveTo(0, 9, -9, 0); g.fill(); g.stroke(); g.fillStyle = '#2a2236'; g.beginPath(); g.ellipse(0, 0, 1.9, 4.4, 0, 0, TAU); g.fill(); }
  g.restore(); }
""")
s = block(s, "function woven(", "// a cat held by the scruff", """function woven(g, x, y, id) { const s = CAT[id], j = DOES[id] || [], h = 25; g.font = `italic 600 17px ${FONT}`; const tw = g.measureText(s.n).width, w = tw + 24 + j.length * 27, x0 = x - w / 2; g.fillStyle = 'rgba(15,10,50,.35)'; g.fill(rr(x0 + 1, y + 3, w, h, 3)); const p = rr(x0, y, w, h, 3); gouache(g, p, '#f8efdc', { tex: .25 }); g.strokeStyle = '#d94f70'; g.lineWidth = 1.6; g.setLineDash([4, 3]); for (const X of [x0 + 4.5, x0 + w - 4.5]) { g.beginPath(); g.moveTo(X, y + 3); g.lineTo(X, y + h - 3); g.stroke(); } g.setLineDash([]); g.fillStyle = '#3c2743'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(s.n, x0 + 11, y + h / 2 + 1); j.forEach((k, i) => icon(g, k, x0 + tw + 29 + i * 27, y + h / 2, 17)); }

""")
i = s.index("else if (CAT[id].job) {"); j = s.index("});", s.index("icon(g, j[1], p.x + 13", i)); 
s = s[:i] + "else { const y = p.y + 13, j = DOES[id], w = j.length * 18 + 10; g.fillStyle = '#f8efdc'; g.fill(rr(p.x - w / 2, y - 9, w, 18, 3)); j.forEach((k, i) => icon(g, k, p.x + (i - (j.length - 1) / 2) * 18, y, 12.5)); } " + s[j:]
# words, on hover only
s = block(s, "const KIND = {", "function tell(", """const KIND = { sleek: 'Sleek: 2 better when it leads.', fluffy: 'Fluffy: stays home when it loses.', scrappy: 'Scrappy: when it leads, the smaller number wins.', sneaky: 'Sneaky: leads under a blanket.' }, DOING = { marsh: '2 better for each of your cats already lying there.', pomf: 'When she wins: 1 point for each cat already lying there.', whisper: '11 when she leads.', biscuit: 'When he lies down, your next cat is 3 better.', gary: 'While he is in your house, you see their hand.' };
""")
i = s.index("s = `<b>${c.n}</b> ${KIND[c.k]} ${c.v}"); j = s.index("`; }", i) + 4
s = s[:i] + "const n = CAT[st.sill.opp]?.n; s = `<b>${c.n}</b> ${parts(id, 'you').map(([v, w], k) => k ? `+${v} ${w}` : v).join(', ')}<br>${KIND[c.k]}<br>${DOING[id] || ''}${r ? `<br>${r.win ? `Beats ${n} by ${r.by}.` : r.by ? `Loses to ${n} by ${r.by}.` : `Level with ${n}. The lead keeps a tie.`}` : ''}`; }" + s[j:]
s = s.replace("s = `<b>${CAT[id].n}</b> ${KIND[CAT[id].k]} ${CAT[id].v}`", "s = `<b>${CAT[id].n}</b> ${CAT[id].v}${CAT[id].counts ? '<br>Counts as two cats.' : ''}`")
s = s.replace("Each pair of cats here makes ' + (me ? 'your' : 'their') + ' cats 1 stronger.'", "Each cat here makes all ' + (me ? 'your' : 'their') + ' cats 1 better.'").replace("3 points a cat, up to four cats. With more they are all sick: 1 point a cat.", "3 points a cat, for up to 4 cats. With more they are all sick, and each costs 1 point.")
s = s.replace("else for (const [side, o] of [['you', L], ['opp', L.opp]]) {", "else if (near(L.boss.x, L.boss.y - 40 * L.k, 70 * L.k)) s = '<b>Sir Reginald Loafington</b><br>Your cats are 2 better when the sunbeam is at stake.'; else if (near(L.opp.boss.x, L.opp.boss.y - 26 * L.k, 34 * L.k)) s = '<b>Greg</b><br>After he loses a trick, his next cat is 3 better.';\n  else for (const [side, o] of [['you', L], ['opp', L.opp]]) {")
open('play.js', 'w').write(s)
for w in ('.thing', 'winner(', 'pv.to', '.job', "h.bowl.length", 'karen', 'tuna', '>> 1'):
    for n, l in enumerate(s.splitlines(), 1):
        if w in l: k = l.index(w); print('LEFT', w, n, l[max(0, k - 70):k + 60])
