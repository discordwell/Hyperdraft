import sys,json,collections,statistics as st
R=[json.loads(l) for f in sys.argv[1:] for l in open(f)]; P=collections.defaultdict(list)
for r in R: P[tuple(sorted(r['decks']))].append(r)
for p,X in sorted(P.items()):
    if p[0]==p[1]: continue
    win=st.mean((r['decks'][0]==p[0])==(r['win']==0) for r in X); first=st.mean(r['win']==0 for r in X)
    yard=st.mean(sum(v for q in r['P'] for k,v in q.items() if k.startswith('yard:')) for r in X)
    flips=[]; left=[]; low=[]
    for r in X:
        L=[(a[0]-b[0]) for _,a,b in r['snap']]; B=[(a[1]-b[1]) for _,a,b in r['snap']]
        sg=[1 if x>0 else -1 for x in L if x]; flips.append(sum(a!=b for a,b in zip(sg,sg[1:]))); 
        w=r['win'] or 0; left.append(r['life'][w]); low.append(min(s[1+w][0] for s in r['snap']))
    came=st.mean(any((s[1+(r['win'] or 0)][0]<s[2-(r['win'] or 0)][0]-8) for s in r['snap']) for r in X)
    print(f'{p[0]}-{p[1]} n {len(X)} first deck wins {win:.2f}, first seat {first:.2f}, turns {st.median(r["turn"] for r in X)}, from the yard {yard:.1f} a match, lead in workshop changes {st.mean(flips):.2f}, winner has left {st.median(left):.0f}, winner was 8 or more behind at some time {came:.2f}')
    for d in p:
        q=[r for r in X if r['decks'][0]==d]; print(f'      {d} first: wins {st.mean(r["win"]==0 for r in q):.2f} of {len(q)}')
