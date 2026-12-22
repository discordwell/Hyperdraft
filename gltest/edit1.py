import re,sys
def sub(f, pairs):
    s=open(f).read()
    for a,b in pairs:
        if a not in s: print('MISSING in',f,':',a[:90]); continue
        s=s.replace(a,b)
    open(f,'w').write(s)
sub('style.css',[("#court{position:fixed;inset:0;width:100%;height:100%;","#court{position:fixed;left:0;top:32px;width:100%;height:calc(100% - 32px);")])
sub('faces.js',[
 ("function cover(c, id, x, y, w, h, fx = .5, fy = .5, zoom = 1) {","function cover(c, id, x, y, w, h, fx = .5, fy = .5, zoom = 1, flip = 0) {\n  if (flip) { c.save(); c.translate(2 * x + w, 0); c.scale(-1, 1) }"),
 ("sw, sh, x, y, w, h) }\nfunction inlay","sw, sh, x, y, w, h); if (flip) c.restore() }\nfunction inlay"),
 ("o.fx, o.fy, o.zoom) }","o.fx, o.fy, o.zoom, o.flip) }"),
 ("rose: '#a4525a', roseDeep: '#8b3d49'","rose: '#8a3f48', roseDeep: '#74303d'"),
 ("c.fillStyle = '#f7f1e3'; c.fillRect(0, 0, w, d); const col = how","c.fillStyle = '#f1e8d5'; c.fillRect(0, 0, w, d); const col = how"),
 ("inlay(c, h, n, w / 2, d / 2, 158,","inlay(c, h, n, w / 2, d / 2, 142,"),
])
sub('gl.js',[
 ("vec3(.68,.37,.36),vec3(.82,.53,.49)","vec3(.66,.43,.41),vec3(.79,.58,.53)"),
 ("vec3(.93,.74,.68),speck*.5","vec3(.90,.76,.70),speck*.5"),
 ("col=lin(mix(vec3(.05,.40,.43),vec3(.22,.68,.66),.5+w*1.4)); n=normalize(vec3(w*.5,1.,(w1-w2)*.6));","col=lin(mix(vec3(.04,.36,.42),vec3(.16,.62,.62),clamp(.5+w*.9,0.,1.))); n=normalize(vec3(w*.35,1.,(w1-w2)*.35));"),
 ("float gl=smoothstep(.30,.42,w1*w2*1.35+.06*w); extra=gl*uSun*.5;","float gl=smoothstep(.04,.0,abs(w1-w2-.04))*smoothstep(.5,.75,w1); extra=gl*uSun*.22;"),
 ("extra=uHot*vec3(2.6,2.2,1.35)*mix(.45,1.2,smoothstep(0.,30.,rim));","float deep=smoothstep(-hs.y,hs.y,q.y); col*=1.-uHot; extra=uHot*mix(vec3(.55,.30,.12),vec3(1.5,1.22,.70),smoothstep(0.,34.,rim))*mix(.55,1.1,deep);"),
 ("extra+=uHot*line*vec3(3.,2.3,1.2);","extra+=uHot*smoothstep(.55,1.,line)*vec3(1.9,1.2,.45);"),
 ("uniform float uCrack,","uniform float uFree, uCrack,"),
 ("sh = lit>0. ? sunlight(p+wn*.6)*cut : 0.; float ao=nook(p,wn);","sh = lit>0. ? mix(sunlight(p+wn*.6)*cut,1.,uFree) : 0.; float ao=mix(nook(p,wn),1.,uFree);"),
 ("gl.uniform1f(U.uAlpha, o.alpha ?? 1)","gl.uniform1f(U.uAlpha, o.alpha ?? 1); gl.uniform1f(U.uFree, o.card ? 1 : 0)"),
 ("clamp(log2(t*.02),1.5,5.)","clamp(log2(t*.007),.5,4.)"),
 ("float k=uMir.w*fan*st*exp(-r/900.);","float k=uMir.w*fan*st*exp(-r/1300.);"),
 ("walk(cx, cy, i * 1.05 + .35 + rnd() * .4, 11, .02, 0)","walk(cx, cy, i * 1.26 + .35 + rnd() * .5, 8, .02, 0)"),("i < 6; i++) walk","i < 5; i++) walk"),("depth < 2 && rnd() < .3","depth < 2 && rnd() < .2"),
])
sub('game.js',[
 ("const FIT = { blade: [.4, .1], hound: [.45, .1], golem: [.5, .1],","const FIT = { blade: [.4, .1, 1], hound: [.45, .1, 1], golem: [.5, .1],"),
 ("({ fx: FIT[c][0], fy: FIT[c][1] })","({ fx: FIT[c][0], fy: FIT[c][1], flip: FIT[c][2] })"),
 ("  d.mons.filter((m) => m.side === 'foe').forEach((m, i) => { m.col = [-1.5, 1.5, -2.5][i] }); d.mons.push(mon('colossus', 'colossus', 'foe', .5));","  d.mons.push(mon('colossus', 'colossus', 'foe', free()));"),
 ("[-1.5, -.5, .5, 1.5, 2.5].find","[0, -2, 2, -1, 1].find"),
 ("function sizes() { W = innerWidth; H = innerHeight;","const TOP = 32\nfunction sizes() { W = innerWidth; H = innerHeight - TOP;"),
 ("cy: H * .402 * k","cy: H * .372 * k"),("cy: (H * .452 + 10 * s) * k","cy: (H * .434) * k"),
 ("kF = kOf(foes), kM = kOf(mine),","kF = kOf(foes), kM = kOf(mine), colX = (m) => { const l = (m.side === 'foe' ? foes : mine); return phone ? ([...l].sort((a, b) => a.col - b.col).indexOf(m) - (l.length - 1) / 2) * 232 * (m.side === 'foe' ? kF : kM) * (l.length > 3 ? 1.01 : 1) : m.col * pitch },"),
 ("let x = m.col * pitch * k, y = 0,","let x = colX(m), y = 0,"),
 (" if (phone && foes.length > 3 && foe) x = m.col * 176\n","\n"),
 ("const tx = t.col * pitch * tk\n","const tx = colX(t)\n"),
 ("dir * (td / 2 + d / 2 + 10); y = 74;","dir * (td / 2 + d / 2 + 78); y = 74;"),
 ("let q = { x: x - w / 2 + cw / 2 + 5, y: y + h, z: z + (foe ? 1 : -1) * (d / 2 - cd / 2 - 5),","const ov = phone ? 2 : 15; let q = { x: x - w / 2 + cw / 2 - ov, y: y + h, z: z + (foe ? 1 : -1) * (d / 2 - cd / 2 + 15),"),
 ("* tk / 2 + 5); q = { x: t.col * pitch * tk,","* tk / 2 + 39); q = { x: colX(t),"),
 ("z: edge + (foe ? -1 : 1) * 51, w: 118 * 1.52, d: 66 * 1.5, h: 16 }","z: edge + (foe ? -1 : 1) * 44, w: 118 * 1.36, d: 66 * 1.32, h: 16 }"),
 ("x: t.col * (foe && phone ? 200 : pitch), y: -13","x: t.col * pitch, y: -13"),
 ("o = { x: 0, y: 128, z: phone ? 30 : 16, w: phone ? 372 : 336, h: 16, d: phone ? 436 : 392, rx: tilt + .04, mirror: 1 }","o = { x: 0, y: 196, z: phone ? 74 : 66, w: phone ? 372 : 330, h: 16, d: phone ? 436 : 384, rx: tilt + .04, mirror: 1, glow: .42 }"),
 ("answer === t.id ? 336 : 224, answer === t.id ? 392 : 214","answer === t.id ? 330 : 224, answer === t.id ? 384 : 214"),
 ("x: o.x, y: 146, z: 10 - 118, w: 118,","x: o.x + (phone ? 40 : 58), y: 118, z: 10 - 96, w: 118,"),
 ("at(66, H * .643, 0)","at(64, H * .668, 0)"),("[side === 'foe' ? -768 : -706, 0, side === 'foe' ? -300 : 214], k = phone ? .86 : 1","[side === 'foe' ? -764 : -704, 0, side === 'foe' ? -296 : 222], k = phone ? .86 : side === 'foe' ? 1.12 : 1"),
 ("x: p[0] + (phone ? 190 : 30), y: 26, z: p[2] + (phone ? 0 : 124)","x: p[0] + (phone ? 196 : 26), y: 26, z: p[2] + (phone ? 0 : 128)"),
 ("b = at(W * .47, H * .643, 0); pile('foe', a[0], a[2], .8); pile('me', b[0], b[2], .72)","b = at(W * .455, H * .668, 0); pile('foe', a[0], a[2], .8); if (!S.ask) pile('me', b[0], b[2], .72)"),
 ("add('grave' + side,","if (phone && side === 'me') return; add('grave' + side,"),
 ("x: 664 + i * 80, y: 0, z: -128, w: 72, h: i === 3 ? 22 : 9, d: 72","x: 628 + i * 72, y: 0, z: -122, w: 66, h: i === 3 ? 22 : 9, d: 66"),
 ("Math.min(72, (W - 128) / Math.max(1, nH - 1))","Math.min(72, (W - 146) / Math.max(1, nH - 1))"),
 ("phone ? H * .865 + Math.abs(k) * 5","phone ? H * .872 + Math.abs(k) * 5"),
 ("H - 100 * cam.s / cam.k","H - 92 * cam.s / cam.k"),
 ("const o = { kind: 1, x: p[0], y: 150 + i * 5","const o = { kind: 1, noshade: 1, x: p[0], y: 150 + i * 5"),
 ("add('ha' + c, { kind: 1, x: o.x - 24 * hk - (phone ? 10 : 0),","add('ha' + c, { kind: 1, noshade: 1, x: o.x - 24 * hk - (phone ? 0 : 8),"),
 ("add('hc' + c, { kind: 1,","add('hc' + c, { kind: 1, noshade: 1,"),
 ("W - 64, H * .643, 190, 118","W - 66, H * .668, 190, 112"),("W - 128, H * .643, 104, 104","W - 134, H * .668, 98, 104"),("W - 46, H * .643, 142, 118","W - 50, H * .668, 152, 112"),
 ("W - 176 * u, H - 92 * u, 214, 136","W - 150 * u, H - 86 * u, 206, 130"),("W - 352 * u, H - 84 * u, 118, 118","W - 344 * u, H - 86 * u, 116, 116"),("W - 172 * u, H - 92 * u, 204, 136","W - 146 * u, H - 86 * u, 198, 130"),
 ("w: 1250, h: 1, d: 1050, glow: .95","w: 1500, h: 1, d: 1300, glow: 1.15"),("d: 1000, glow: .5 }","d: 1000, glow: 1.25 }"),
 ("k: 'mirror', 'chip'","k: 'mirror', 'chip'") if False else ("'mirror', 'chip'])","'mirror', 'chip', 'noshade'])"),
 ("{ at: [phone ? 560 : 830, -760, phone ? 300 : 400, phone ? 640 : 800], k: .92 * (1 - mir) } : { at: [phone ? -520 : -1010, 690, 330, 640], k: .8 }","{ at: [phone ? 470 : 1035, -760, phone ? 300 : 330, phone ? 500 : 590], k: .9 * (1 - mir) } : { at: [0, 690, 330, 640], k: 0 }"),
 ("mirror: [0, phone ? -150 : -150, 120, mir * 1.05]","mirror: [0, -120, 150, mir * 1.5]"),
 ("addEventListener('pointermove', (e) => { const x = e.clientX, y = e.clientY\n","addEventListener('pointermove', (e) => { const x = e.clientX, y = e.clientY - TOP\n"),
 ("addEventListener('pointerdown', (e) => { const x = e.clientX, y = e.clientY,","addEventListener('pointerdown', (e) => { const x = e.clientX, y = e.clientY - TOP,"),
 ("o = hit(e.clientX, e.clientY);","o = hit(e.clientX, e.clientY - TOP);"),
 ("Math.min(H - r.height - 8, y - r.height - 18)","Math.min(H + TOP - r.height - 8, y + TOP - r.height - 18)"),
 ("side: rgb(foe ? '#a4525a' : '#efe8da')","side: rgb(foe ? '#8a3f48' : '#efe8da')"),
])
