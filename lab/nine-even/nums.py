import sys, pickle, numpy as np
sys.path.insert(0,'~/lab/nine-even'); a=sys.argv[1:]; sys.argv=sys.argv[:1]
import fit as F
G = F.game('$LEAD/reports/even/hearthstone.py'); reg, hard, T, T2, n = pickle.load(open(a[0],'rb')); D=list(G.DECKS)
print(' '*34+' '.join(f'{e[:7]:>7}' for e in D))
for d in D:
    for k in reg.at:
        if k[:2]==('all',d) and not isinstance(k[2],str):
            v=[25*(T2[:,reg.at[k]]+(T2[:,reg.at['one',d,k[2],e]] if ('one',d,k[2],e) in reg.at else 0)) if e!=d else None for e in D]
            m=np.mean([x.mean() for x in v if x is not None]); print(f'{d[:8]:9}{k[2][0]+"="+str(k[2][1]):20}{m:+5.1f} '+' '.join('      .' if x is None else f'{x.mean():+7.1f}' for x in v)+f'  +-{1.96*np.mean([x.std() for x in v if x is not None]):.1f}')
