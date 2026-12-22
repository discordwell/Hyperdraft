"""cards.py DECK FILE... : for one deck, each card: matches it was seen in (left the library) and won, not seen, cast; and how the lost matches ended."""
import sys,collections; sys.path.insert(0,'/tmp/mtgb'); from fit import load
D=sys.argv[1]; R=load(sys.argv[2:]); S=collections.defaultdict(lambda:[0,0,0,0,0,0]); n=w=0; ends=collections.Counter(); T=[[],[]]; left=[collections.Counter(),collections.Counter()]
for r in R:
    for i in (0,1):
        if (r['a'],r['b'])[i]!=D or r['win'] is None: continue
        won=r['win']==i; n+=1; w+=won; T[won].append(r['turns']); ends[r['by'],won]+=1
        for c in r['hand'][i]: left[won][c]+=1
        names=set(r['seen'][i])|set(r['casts'][i])
        for c in names:
            s=S[c]
            if c in r['seen'][i]: s[0]+=1; s[1]+=won
            if r['casts'][i].get(c): s[2]+=1; s[3]+=won
print(D,w,'of',n,dict(ends),'turns won',sorted(T[1])[len(T[1])//2] if T[1] else 0,'lost',sorted(T[0])[len(T[0])//2] if T[0] else 0)
print('card, seen n, won%, not seen won%, cast n won%, cast of seen')
for c,s in sorted(S.items(),key=lambda x:-(x[1][1]/max(1,x[1][0]))):
    ns=n-s[0]; print(f"  {c:28} {s[0]:4} {100*s[1]/max(1,s[0]):4.0f}  {100*(w-s[1])/ns if ns else -1:4.0f}   {s[2]:4} {100*s[3]/max(1,s[2]):4.0f}   {100*s[2]/max(1,s[0]):4.0f}")
print('left in hand in lost matches',left[0].most_common(12))
