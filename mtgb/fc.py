"""fc.py FILE:DECKS...: every deck over the matches final.py would take: turns, ends, cards cast (n won) and not cast, ends by library, win by length"""
import sys,collections; sys.path.insert(0,"/tmp/mtgb")
from fit import *
R=[]
for a in sys.argv[1:]:
    f,_,ds=a.partition(':'); ds=ds.split(',') if ds else list(N.values()); R+=[r for r in load([f]) if r['a'] in ds and r['b'] in ds and r['win'] is not None]
T=sorted(r['turns'] for r in R); print(len(R),'median turns',T[len(T)//2],'library',sum(r['by']=='empty library' for r in R),'of them with Dimir',sum(r['by']=='empty library' and 'Dimir' in (r['a'],r['b']) for r in R),'first seat',sum(r['win']==0 for r in R))
for D in N.values():
    S=collections.defaultdict(lambda:[0,0]); n=w=0; t=[[],[]]; lib=collections.Counter()
    for r in R:
        for i in (0,1):
            if (r['a'],r['b'])[i]!=D: continue
            won=r['win']==i; n+=1; w+=won; t[won].append(r['turns']); o=(r['a'],r['b'])[1-i]
            if r['by']=='empty library': lib[o,won]+=1
            for c,k in r['casts'][i].items():
                if k: S[c][0]+=1; S[c][1]+=won
    print(f"== {D} {w}/{n}  turns won {sorted(t[1])[len(t[1])//2]} (first {min(t[1])}) lost {sorted(t[0])[len(t[0])//2]}; over by 10: {sum(x<=10 for x in t[1])} of {sum(x<=10 for x in t[1]+t[0])}, 20 and longer {sum(x>=20 for x in t[1])} of {sum(x>=20 for x in t[1]+t[0])}; library {dict(lib)}")
    print('   '+'; '.join(f'{c} {b}/{a} not {w-b}/{n-a}' for c,(a,b) in sorted(S.items(),key=lambda x:-(x[1][1]/x[1][0]-(w-x[1][1])/max(1,n-x[1][0]))) if a>=8 ))
