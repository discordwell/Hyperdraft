def sub(f, pairs):
    s=open(f).read()
    for a,b in pairs:
        if a not in s: print('MISSING in',f,':',a[:90]); continue
        s=s.replace(a,b)
    open(f,'w').write(s)
sub('gl.js',[
 ("vec3(.66,.43,.41),vec3(.79,.58,.53)","vec3(.36,.47,.42),vec3(.55,.65,.57)"),
 ("vec3(.90,.76,.70),speck*.5","vec3(.78,.84,.74),speck*.55"),
 ("vec3(.42,.19,.24),smoothstep(.60,.78,fine)*.35","vec3(.15,.25,.24),smoothstep(.58,.78,fine)*.45"),
 ("st*=.6+.6*texture(uNoise,vec2(a*3.1,.7)).g; float k=smoothstep(1.45,.5,abs(a))*exp(-r/520.)*smoothstep(0.,60.,r);","float k=smoothstep(1.5,.6,abs(a))*exp(-r/620.)*smoothstep(0.,90.,r);"),
 ("vec3(1.5,1.22,.70),smoothstep(0.,34.,rim)","vec3(.95,.76,.42),smoothstep(0.,34.,rim)"),
 ("gl.disable(gl.DEPTH_TEST); for (const o of sc.things) if (o.kind === 5","for (const o of sc.things) if (o.kind === 5"),
 ("vec3 L=sky+warm+uSun*lit*sh;","vec3 L=(sky+warm+uSun*lit*sh)*(1.-.10*uFree);"),
])
sub('game.js',[
 ("color: [1.12, .74, .60], amb: [.23, .235, .47]","color: [1.12, .80, .62], amb: [.21, .23, .46]"),
 ("rgb(side === 'me' ? '#b9ac98' : '#874550')","0") if False else ("side === 'me' ? '#b9ac98' : '#874550'","side === 'me' ? '#b9ac98' : '#4d6b62'"),
 ("'#8f8577' : '#5e2c38'","'#8f8577' : '#35504b'"),
 ("z -= 34 + 14 * (m.col % 2);","z -= m.col ? 30 : 4;"),
 ("cy: H * .372 * k","cy: H * .398 * k"),("at(62, 74, 0)","at(60, 40, 0)"),("at(W - 118, 74, 0)","at(W - 112, 42, 0)"),
 ("at(W * .43 + i * 17, 72, 20)","at(W * .42 + i * 16, 42, 20)"),
 ("at(W / 2 + (i - (hn - 1) / 2) * 74 * cam.s / cam.k, 40, 60)","at(W / 2 + (560 + (i - (hn - 1) / 2) * 52) * cam.s / cam.k, 36, 60)"),
 ("w: phone ? 70 : 78, h: 7, d: phone ? 92 : 78","w: phone ? 70 : 60, h: 7, d: phone ? 92 : 74"),
 ("const ov = phone ? 2 : 15; let q = { x: x - w / 2 + cw / 2 - ov,","const ov = phone ? 2 : 15; let q = { x: Math.max(x - w / 2 + cw / 2 - ov, phone ? -338 + cw / 2 : -9999),"),
 ("wide = m.how !== 'atk', w = (wide ? 226 : 200) * k","wide = m.how !== 'atk', w = (wide ? (phone ? 212 : 226) : 200) * k"),
 ("add('ha' + c, { kind: 1, noshade: 1, x: o.x - 24 * hk - (phone ? 0 : 8), y, z: o.z","0") if False else ("x: o.x - 24 * hk - (phone ? 0 : 8), y, z, w: 92 * (phone ? 1.12 : 1), h: 8, d: 52 * (phone ? 1.12 : 1)","x: o.x - (phone ? 72 : 33), y, z, w: phone ? 84 : 92, h: 8, d: phone ? 62 : 52"),
 ("face: FACES.chip(CARD[c].atk, 'blade'), alpha: 1","face: phone ? FACES.bare(CARD[c].atk) : FACES.chip(CARD[c].atk, 'blade')"),
 ("x: o.x + 52 * hk, y: y - 1","x: o.x + (phone ? -90 : 52 * hk), y: y - 1"),("z: z + 2, w: 38 * (phone ? 1.2 : 1)","z: z + (phone ? 52 : 2), w: 38 * (phone ? 1.2 : 1)"),
 ("const fig = foe ? { at: [phone ? 470 : 1035, -760, phone ? 300 : 330, phone ? 500 : 590]","const fz = phone ? 372 : 262, sx = Math.tan(sun.az), fig = foe ? { at: [(phone ? 40 : 742) - sx * (760 + fz), -760, phone ? 330 : 350, (760 + fz) / Math.abs(Math.cos(sun.az)) * Math.tan(sun.el) / .83]"),
])
sub('faces.js',[("  loss: (n,","  bare: (n) => face(`e${n}`, 84, 62, (c, h, w, d) => { c.fillStyle = '#f1e8d5'; c.fillRect(0, 0, w, d); inlay(c, h, n, w / 2, d / 2, 44, INK.madder, { fat: .235, thin: .1, gap: .08, align: .5 }) }),\n  loss: (n,")])
