import re,os
S=os.path.expanduser('$LEAD/looks/minecraft/opus/src/'); D=os.path.expanduser('~/wt/minecraft/frontend/src/table/games/minecraft/scene/')
def exp(js, names):
    for n in names:
        js,k=re.subn(r'(?m)(^|; )(const|let|function|class) (%s)\b'%re.escape(n), r'\1export \2 \3', js, count=1)
        if not k: print('no', n)
    return js
l=open(S+'land.js').read()
l=re.sub(r"(?m)^const pal = .*\n",'',l)
l=exp(l,['COL','rock','ORES','layoutOf','buildLand'])
open(D+'land.js','w').write("import { CLOTH, GEM, GLOW, LEAF, MATTE, METAL, U, Vox, WATER, hash, mixHex, pal, pick, smooth } from './vox.js';\n\n"+l)
f=open(S+'folk.js').read(); f=exp(f,['Fig','FIGS','poseOf','figure','bx','eyes','sword','axe','pickaxe','handTorch','human','beast'])
f=re.sub(r"\n  up\(\) \{.*\n","\n",f)
f=f.replace("    this.up(); const D","    const D").replace("out.push({ mesh: p.mesh, M:","out.push({ vox: p.vox, M:").replace("tint: o.tint, flash: o.flash }","tint: o.tint, flash: o.flash, fade: o.fade }")
assert 'this.up' not in f and 'p.mesh' not in f and 'fade: o.fade' in f
open('/tmp/mclook/folk.new.js','w').write("import { CLOTH, EYE, FIRE, GEM, GLOW, LEAF, MATTE, METAL, U, Vox, hash, mat, mixHex, pal, pick } from './vox.js';\n\n"+f)
t=open(S+'things.js').read(); t=t[:t.index("// the life of a side: a heart as big")]
t=exp(t,['still','cracked','thing','cube','lodeFig','MAKE'])
open(D+'things.js','w').write("import { CLOTH, EYE, FIRE, GEM, GLOW, LEAF, MATTE, METAL, Vox, WATER, hash, mixHex, pal, pick } from './vox.js';\nimport { FIGS, Fig } from './folk.js';\nimport { COL, ORES, rock } from './land.js';\n\n"+t)
def rep(x,a,c):
    assert a in x, a[:60]
    return x.replace(a,c)
l=open(D+'land.js').read()
l=rep(l,"for (let y = !L.phone && z >= L.d - 16 ? L.floor - 1 : 0; y < top; y++) {","for (let y = 0; y < top; y++) {")
open(D+'land.js','w').write(l)
