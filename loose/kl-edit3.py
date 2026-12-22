def sub(s, a, b):
    assert a in s, a[:100]
    return s.replace(a, b, 1)
r = open('room.js').read()
r = sub(r, "reach = smooth(.80, .02, e + wob * .55 - plume * .34)", "reach = smooth(.50, .0, e + wob * .34 - plume * .20)")
r = sub(r, "v * .98 + sp * reach + .05", "v * .94 + sp * reach + .07")
r = sub(r, "m = 3 + (r() * 2 | 0); for", "m = 2 + (r() * 2 | 0); for")
r = sub(r, "a += (r() - .5) * .9; px", "a += (r() - .5) * .36; px")
r = sub(r, "r() < .62) run(", "r() < .38) run(")
r = sub(r, "a - .35, h * .36, 0)", "a - .35, h * .52, 0)")
r = sub(r, "Math.PI - .5, h * .24, 1)", "Math.PI - .5, h * .34, 1)")
open('room.js', 'w').write(r)
s = open('scene.js').read()
# the target's result sits at its top corner, clear of the pane held against it
s = sub(s, "function result(u, then, p) {", "function result(u, then, p, top) {")
s = sub(s, "y = p.y + p.h / 2 - s * .36; if (loss <= 0) return;", "y = top ? p.y - p.h / 2 + s * .52 : p.y + p.h / 2 - s * .36; if (loss <= 0) return;")
s = sub(s, "digits(X, '-' + loss, x + s * .06, y - s * .98,", "digits(X, '-' + loss, top ? x - s * 1.08 : x + s * .06, top ? y : y - s * .98,")
s = sub(s, "if (n) result(p.u, n, at(p)); }", "if (n) result(p.u, n, at(p), hold.over && hold.over.id === p.id); }")
s = sub(s, "x: t.x + (PHONE ? 34 : 74), y: t.y + (PHONE ? 104 : 196)", "x: t.x + (PHONE ? 30 : 84), y: t.y + (PHONE ? 102 : 216)")
s = sub(s, "hold.y += (hold.ty + hold.dy - hold.y) * f;", "hold.off = mix(hold.off || 0, hold.type === 'unit' && hold.move ? L.pane[1] * .78 : 0, 1 - Math.exp(-dt * 14)); hold.y += (hold.ty + hold.dy + hold.off - hold.y) * f;")
# a gentler beam
s = sub(s, "'208,238,255', .75)", "'208,238,255', .36)"); s = sub(s, "'208,238,255', .85)", "'208,238,255', .55)")
# round drips, and a glow with no edge
s = sub(s, "step = Math.max(1, Math.round(k * 1.5))", "step = 1"); s = sub(s, "Math.pow(1 - d * d, .42)", "Math.pow(1 - d * d, .6)")
s = sub(s, "X.save(); X.beginPath(); X.rect(-w, -h / 2 + h * y0, w * 2, h * 2); X.clip(); X.shadowColor = `rgba(255,150,40,${heat})`; X.shadowBlur = 30 * DPR; X.drawImage(t, -w / 2, -h / 2, w, h + pad); X.restore();",
 "const cutY = Math.round(y0 * th), cy = cutY / k; X.save(); X.shadowColor = `rgba(255,150,40,${.8 * heat})`; X.shadowBlur = 26 * DPR; X.drawImage(t, 0, cutY, t.width, t.height - cutY, -w / 2, -h / 2 + cy, w, h + pad - cy); X.restore();")
open('scene.js', 'w').write(s)
