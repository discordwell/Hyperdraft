"""vs.py DECK FOE FILE... : for one pairing, each of the deck's cards: won when cast, when seen, when not seen"""
import sys,collections; sys.path.insert(0,'/tmp/mtgb'); from fit import load
D,F=sys.argv[1:3]; S=collections.defaultdict(lambda:[0,0,0,0]); n=w=0; T=collections.defaultdict(lambda:[0,0])
for r in load(sys.argv[3:]):
    if {r['a'],r['b']}!={D,F} or r['win'] is None: continue
    i=0 if r['a']==D else 1; won=r['win']==i; n+=1; w+=won
    for c,k in r['seen'][i].items(): S[c][0]+=1; S[c][1]+=won
    for c in r['casts'][i]: S[c][2]+=1; S[c][3]+=won
    for c in r['casts'][1-i]: T[c][0]+=1; T[c][1]+=won
print(D,'v',F,w,'of',n)
for c,s in sorted(S.items(),key=lambda x:-(x[1][3]+1)/(x[1][2]+4)):
    if s[0]>=6: print(f"  {c:28} cast {s[3]}/{s[2]} = {100*s[3]/max(1,s[2]):.0f}   seen {s[1]}/{s[0]} = {100*s[1]/s[0]:.0f}   not seen {w-s[1]}/{n-s[0]}")
print('  when THEY cast:',', '.join(f"{c} {s[1]}/{s[0]} (else {w-s[1]}/{n-s[0]})" for c,s in sorted(T.items(),key=lambda x:x[1][1]/x[1][0]) if s[0]>=8))
