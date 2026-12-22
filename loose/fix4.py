def sub(f, pairs):
    s = open(f).read()
    for a, b in pairs:
        assert s.count(a) >= 1, (f, a[:110]); s = s.replace(a, b)
    open(f, 'w').write(s)
sub('play.js', [
 ("const px = p.u * S * DPR * (CAT[id].size || 1), q = sprite(", "const px = (o.fine || p.u) * S * DPR * (CAT[id].size || 1), q = sprite("),
 ("{ x: h.x, y: h.y + 78 * u, u, pose: 'sit' }, { noShadow: 1, rot: h.a * .6 }", "{ x: h.x, y: h.y + 78 * u, u, pose: 'sit' }, { noShadow: 1, fine: L.su, rot: h.a * .6 }"),
 ("{ x, y, u, pose: 'sit' }, { noShadow: 1 }); if (m.pose", "{ x, y, u, pose: 'sit' }, { noShadow: 1, fine: L.su }); if (m.pose") if False else ("return void drawAt(g, m.id, { x, y, u, pose: 'sit' }, { noShadow: 1 });", "return void drawAt(g, m.id, { x, y, u, pose: 'sit' }, { noShadow: 1, fine: L.su });"),
 ("{ x, y: y - 146 * u, u, pose: 'dangle' }, { noShadow: 1 }", "{ x, y: y - 146 * u, u, pose: 'dangle' }, { noShadow: 1, fine: L.su }"),
 ("{ x, y, u, pose: m.pose, flip: dir }, { noShadow: 1, rot: dir", "{ x, y, u, pose: m.pose, flip: dir }, { noShadow: 1, fine: L.su, rot: dir"),
 ("u, pose: 'leap', flip: 1 }, { noShadow: 1, rot: lerp(-.3, .34, t) }", "u, pose: 'leap', flip: 1 }, { noShadow: 1, fine: L.su * 1.22, rot: lerp(-.3, .34, t) }"),
 ("layout(); go(+(new URLSearchParams", """// the poses a drag will need are painted before the drag, one at a time while nothing else happens
let warming = []; function warm() { const px = (id, u) => u * S * DPR * (CAT[id].size || 1), w = []; for (const id of new Set([...st.hand, st.sill.opp, 'gary', 'carnage', 'biscuit'])) { if (!id || CAT[id].thing) continue; w.push([id, 'dangle', L.su * S * DPR, 'up'], [id, 'sit', px(id, L.hand.u), 'up'], [id, 'loaf', px(id, L.hand.u * (L.phone ? .84 : .96)), 'back'], [id, 'leap', px(id, L.su), 'up'], [id, 'sit', px(id, L.su), 'up'], [id, 'sit', px(id, L.su), 'back']); } w.push(['carnage', 'leap', L.su * 1.22 * S * DPR, 'up']); for (let i = 4; i < 6; i++) for (const id of [...st.hand, 'gary']) if (!CAT[id].thing) w.push([id, sickSpot('you', i).pose, px(id, L.u), 'sick']); warming = w; }
const idle = window.requestIdleCallback || ((f) => setTimeout(() => f({ timeRemaining: () => 20 }), 40)); const warmer = () => idle(() => { const w = warming.shift(); if (w && !held) sprite(...w); else if (w) warming.unshift(w); setTimeout(warmer, w ? 12 : 400); });
layout(); go(+(new URLSearchParams"""),
 ("requestAnimationFrame(frame);\n", "requestAnimationFrame(frame);\n") ,
])
s = open('play.js').read()
s = s.rstrip() + " setTimeout(() => { warm(); warmer(); }, 1200);\n"
s = s.replace("layout(); go(M || 1); }, 160)", "layout(); go(M || 1); warm(); }, 160)")
open('play.js', 'w').write(s)
