import json,collections,sys,math
def rd(fs): return [json.loads(l) for f in fs for l in open(f)]
R=rd(sys.argv[1:])
if R and R[0]['levels'][0]!=R[0]['levels'][1]:
    hi=R[0]['levels'][0]; w=n=0; P=collections.defaultdict(lambda:[0,0]); seat=[[0,0],[0,0]]
    for r in R:
        if r['won'] not in (0,1): continue
        s=r['levels'].index(hi); n+=1; w+=r['won']==s; P[r['pairs'][s]][1]+=1; P[r['pairs'][s]][0]+=r['won']==s; seat[s][1]+=1; seat[s][0]+=r['won']==s
    print(hi,'v',R[0]['levels'][1],w,n,round(100*w/n,1),'+-',round(100/math.sqrt(n)),'by seat',seat,'cpu',[round(sum(r['spent'][k] for r in R)/len(R),2) for k in(0,1)],'worst',max(r['worst'] for r in R))
    print({k:(round(100*a/b),b) for k,(a,b) in P.items()}); sys.exit()
P=collections.defaultdict(lambda:[0,0]); M=collections.defaultdict(lambda:[0,0]); first=0; turns=[]; drew=collections.Counter(); cast=collections.Counter(); main=collections.Counter(); won=collections.Counter()
for r in R:
    for s in(0,1):
        a,b=r['pairs'][s],r['pairs'][1-s]
        P[a][1]+=1; P[a][0]+=r['won']==s
        M[a,b][1]+=1; M[a,b][0]+=r['won']==s
        for c in r['drew'][s]: drew[c]+=1; won[c]+=r['won']==s
        for c in set(x[0] for x in r['cast'][s]): cast[c]+=1
        for c in r['decks'][s]: main[c]+=1
    first+=r['won']==0; turns.append(r['turns'])
print(len(R),'first',round(100*first/len(R),1),'turns',round(sum(turns)/len(turns),1),dict(collections.Counter(r['cause'] for r in R)),'cpu/m',round(sum(sum(r['spent']) for r in R)/len(R),2),'worst',max(r['worst'] for r in R),'draws',sum(r['won'] not in(0,1) for r in R))
o=sorted(P,key=lambda k:-P[k][0]/P[k][1])
for k in o: a,b=P[k]; print(k,round(100*a/b),'+-',round(100/math.sqrt(b)),b)
print('     '+' '.join(f'{b:>7}' for b in o))
for a in o: print(a,' ',' '.join('%3d/%-3d'%(round(100*M[a,b][0]/M[a,b][1]),M[a,b][1]) if M[a,b][1] else '   .   ' for b in o))
from pathlib import Path
sys.path.insert(0,str(Path.cwd()))
from src.cards.cube import CUBE
print('never in a deck',[c for c in CUBE if not main[c]]); print('rare in a deck',[(c,main[c]) for c in CUBE if 0<main[c]<len(R)*2*.02])
low=sorted((cast[c]/drew[c],c,drew[c]) for c in CUBE if drew[c]>=15)
print('drawn seldom cast',[(c,round(100*x),n) for x,c,n in low[:20]])
w=sorted((won[c]/drew[c],c,drew[c]) for c in CUBE if drew[c]>=40)
print('win when drawn low',[(c,round(100*x),n) for x,c,n in w[:25]]); print('high',[(c,round(100*x),n) for x,c,n in w[-25:]])
