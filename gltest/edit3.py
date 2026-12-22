def sub(f, pairs):
    s=open(f).read()
    for a,b in pairs:
        if a not in s: print('MISSING in',f,':',a[:90]); continue
        s=s.replace(a,b)
    open(f,'w').write(s)
sub('gl.js',[
 ("float gl=smoothstep(.04,.0,abs(w1-w2-.04))*smoothstep(.5,.75,w1); extra=gl*uSun*.22;","float gl=smoothstep(.56,.86,w1*.6+w2*.5); extra=gl*uSun*vec3(.10,.16,.15);"),
 ("L+=vec3(3.6,3.15,2.2)*k*ml*mirrorShade(p+wn*1.,m);","L+=vec3(3.5,3.1,2.35)*k*ml*mirrorShade(p+wn*1.,m);"),
 ("float st=.35+.65*N(vec2(a*1.7+.13,.2+r*.00018))*1.5; float k=smoothstep(1.5,.6,abs(a))*exp(-r/620.)*smoothstep(0.,90.,r);","float st=smoothstep(.36,.74,N(vec2(a*.9+.13,.2)))*1.25+.16; float k=smoothstep(1.55,.9,abs(a))*exp(-r/760.)*smoothstep(0.,120.,r);"),
])
sub('game.js',[
 ("turned: { az: -3.44, el: .47, color: [.20, .13, .16], amb: [.17, .19, .42] }","turned: { az: -3.44, el: .47, color: [.10, .07, .10], amb: [.115, .135, .34] }"),
 ("if (!(gone[m.id])) add('n' + m.id","if (!answer) add('n' + m.id"),
 ("z -= m.col ? 30 : 4;","z -= m.col ? 26 : -16;"),
 ("add('halo', { kind: 6, x: 0, y: 66, z: z - 40, w: 1500, h: 1, d: 1300, glow: 1.15","add('halo', { kind: 6, x: 0, y: 66, z: z - 60, w: 1150, h: 1, d: 1000, glow: .7"),
 ("add('rays', { kind: 5, x: 0, y: 100, z: -420,","add('rays', { kind: 5, x: 0, y: 168, z: -420,"),
 ("mirror: [0, -120, 150, mir * 1.5]","mirror: [0, -40, 300, mir * 1.35]"),
 ("fz = phone ? 372 : 262","fz = phone ? 372 : 196"),
 ("z: phone ? 74 : 66, w: phone ? 372 : 330","z: phone ? 74 : 78, w: phone ? 372 : 330"),
])
