import sys, pickle, numpy as np
sys.path.insert(0,'~/lab/nine-even'); a=sys.argv[1:]; sys.argv=sys.argv[:1]
import fit as F
G = F.game('$LEAD/reports/even/hearthstone.py'); reg, hard, T, T2, n = pickle.load(open(a[0],'rb')); D=list(G.DECKS)
for pr in a[1:]:
    x,y=pr.split('>'); print('==',pr,'  (points a copy in this pairing | mean over all pairings), at Regular; what helps',y)
    for d,e,s in ((x,y,-1),(y,x,1)):
        out=[]
        for k in reg.at:
            if k[:2]==('all',d) and isinstance(k[2],str):
                f=lambda e: 25*(T2[:,reg.at[k]]+(T2[:,reg.at['one',d,k[2],e]] if ('one',d,k[2],e) in reg.at else 0))
                m=np.mean([f(z).mean() for z in D if z!=d]); v=f(e); out.append((s*v.mean(), s*(v.mean()-m), v.std()*1.96, k[2], m))
        out.sort(key=lambda t:-abs(t[1])); print('  ',d+':', ', '.join(f'{c} {s*v:+.1f}|{m:+.1f}' for v,sp,sd,c,m in out[:14]))
