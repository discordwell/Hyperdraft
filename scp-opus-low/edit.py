import re
f='main.js'; s=open(f).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,b)
# finger counts too
r("|| over(h.fx, h.fy - 8, D(16, 8)) || {}).id","|| over(h.fx, h.fy - 8, D(16, 8)) || over(h.tx, h.ty) || {}).id")
# calmer water on the small page
r("u.x+=(sin(W.y*.9","float am=S.y>S.x?.35:1.;u.x+=am*(sin(W.y*.9"); r("u.y+=sin(d*.13","u.y+=am*sin(d*.13")
# reveal: one movement, not two
r(", transition: 'transform 2.6s cubic-bezier(.1,.6,.2,1)', transform: 'scale(1.12)' })"," })"); r("p.style.transform = 'none'; ","")
r("const p = el('div', 'a', f, { inset: 0, backgroundImage","el('div', 'a', f, { inset: 0, backgroundImage")
# the sunk hand
r("top: g.hand.y + D(34, 12) }","top: g.hand.y + D(66, 34) }")
# lowering, phone sign whole
r("pw = D(176, 58), ph = D(218, 74)","pw = D(176, 38), ph = D(218, 47)")
r("top: D(26, 6), width: pw","top: D(26, 8), width: pw")
# phone: what is ahead, on the ceiling at the left
r("const ah = mark(D(1398, H.W - 14), D(650, 150), s, u, { ax: D(-50, -100), gap: D(16, 6) })","const ah = mark(D(1398, 14), D(650, 84), s, u, { ax: D(-50, 0), gap: D(16, 6) })")
# four of a crew
r("{ x: g.crew[2].x + D(120, 40), h: g.crew[2].h * 1.2, y: g.crew[2].y }","{ x: g.crew[2].x + D(116, 78), h: g.crew[2].h * D(1.2, 1), y: g.crew[2].y }")
# foe purse changing on the phone
r("mark(F.x, F.y, ic('coin', F.ic, 'cut', 2.3) + (foe ? val(S.was.foe ?? S.foe, S.foe, F.h, 'cut') : val(S.foe, add(S.foe, p.foe), F.h, 'cut')), h, { gap: D(6, 2) })",
  "const f0 = foe ? S.was.foe ?? S.foe : S.foe, tight = PHONE && f0 !== S.foe; mark(tight ? 4 : F.x, F.y, ic('coin', tight ? 15 : F.ic, 'cut', 2.3) + val(f0, foe ? S.foe : add(S.foe, p.foe), tight ? 27 : F.h, 'cut'), h, { gap: D(6, tight ? 1 : 2) })")
# hand on the phone
r("w: 86, h: 113, step: 71.5","w: 82, h: 113, step: 73")
# tips
i=s.index("let tt, tel"); j=s.index("/* ---------- 3: the guards let something")
s=s[:i]+'''let tt, tel, press
function tell(t, wait) { // what a thing is: on hover, or under a finger that stays where it is
  hideTip(); if (t) tt = setTimeout(() => { if (!t.isConnected) return; tipEl.innerHTML = `<b>${t.dataset.t}</b>${t.dataset.d}`; const r = t.getBoundingClientRect(), w = tipEl.offsetWidth, h = tipEl.offsetHeight; tipEl.style.left = clamp(r.left + r.width / 2 - w / 2, 8, innerWidth - w - 8) + 'px'; tipEl.style.top = (r.top - h - 10 > 6 ? r.top - h - 10 : Math.min(innerHeight - h - 8, r.bottom + 10)) + 'px'; tipEl.style.opacity = 1 }, wait) }
const told = (e) => e.target.closest && e.target.closest('[data-t]')
function hoverTip(e) { if (e.pointerType === 'touch') return; const t = told(e); if (t !== tel) { tel = t; tell(t, 320) }
  const hit = moment !== 1 ? null : over(...at(e)); if (moment === 1) show(hit && hit.cell != null ? look({ match: 1 }, hit.id) : null, hit && hit.id) }
function hideTip() { clearTimeout(tt); tipEl.style.opacity = 0 }
addEventListener('pointerdown', (e) => { hideTip(); press = null; if (e.pointerType === 'touch') { press = [e.clientX, e.clientY]; tell(told(e), 420) } })
addEventListener('pointermove', (e) => { if (press && Math.hypot(e.clientX - press[0], e.clientY - press[1]) > 9) { press = null; hideTip() } })
addEventListener('pointerup', () => { if (press) hideTip(); press = null })
'''+s[j:]
# let go without a move when the system takes the pointer away
r("addEventListener('pointerup', () => { if (!held || held.fixed) return; const h = held; h.x = h.tx; h.y = h.ty; place(); held = null;","const letGo = (no) => { if (!held) return; const h = held; h.x = h.tx; h.y = h.ty; place(); held = null;")
r("if (h.p && h.p.ok) act(h) })","if (!no && h.p && h.p.ok) act(h) }\naddEventListener('pointerup', () => letGo()); addEventListener('pointercancel', () => { press = null; hideTip(); letGo(1) })")
open(f,'w').write(s)
