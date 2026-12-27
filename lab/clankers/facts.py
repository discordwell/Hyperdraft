"""python facts.py files...   what the matches say, for the deck pages"""
import sys,json,collections,statistics as st
R=[json.loads(l) for f in sys.argv[1:] for l in open(f)]; D=['forge','ethos','mirth','bulwark']
own=lambda t:(t+1)//2
print(len(R),'matches; first seat',round(st.mean(r['win']==0 for r in R),3),'turns',sorted(r['turn'] for r in R)[len(R)//10],st.median(r['turn'] for r in R),sorted(r['turn'] for r in R)[9*len(R)//10])
for d in D:
    S=[(r,i) for r in R for i in (0,1) if r['decks'][i]==d]; w=lambda X:f"{100*st.mean(r['win']==i for r,i in X):.0f} ({len(X)})" if X else '-'
    print(f'\n== {d}: wins {w(S)}; going first {w([x for x in S if x[1]==0])}, second {w([x for x in S if x[1]==1])}; '+', '.join(f'v {e} {w([x for x in S if x[0]["decks"][1-x[1]]==e])}' for e in D if e!=d))
    # when it is decided: more power / more life / more robots at the start of own turn k
    for k in range(2,8):
        A=[];B=[];L=[];N=[]
        for r,i in S:
            sn=[x for x in r['snap'] if (x[0]+1)%2==i and own(x[0])==k]
            if not sn: continue
            m,f=sn[0][1+i],sn[0][2-i]; (A if m[1]>f[1] else B).append((r,i)); (L if m[0]>f[0] else []).append((r,i)); (N if m[3]>f[3] else []).append((r,i))
        print(f'   own turn {k}: more power {w(A)}, not {w(B)}; ahead in workshop {w(L)}; more robots {w(N)}')
    for e in D:
        if e==d: continue
        X=[(r,i) for r,i in S if r['decks'][1-i]==e]; row=[]
        for k in range(2,8):
            v=[x for r,i in X for x in [next((q[1+i][0] for q in r['snap'] if (q[0]+1)%2==i and own(q[0])==k),None)] if x is not None]
            if len(v)>len(X)/3: row.append(f'{st.median(v):.0f}')
        gp=collections.Counter();wn=collections.Counter()
        for r,i in X:
            for c in set(r['P'][1-i]): gp[c]+=1; wn[c]+=r['win']!=i
        base=st.mean(r['win']!=i for r,i in X)
        print(f'   v {e}: workshop at own turn 2.. {" ".join(row)}; their cards by how often they win with it (they win {100*base:.0f}): '+', '.join(f'{c} {100*wn[c]/gp[c]:.0f}({gp[c]})' for c in sorted(gp,key=lambda c:-(wn[c]/gp[c]-base)*gp[c]**.5)[:7]))
    # own cards: win with it played, by own turn it was first played
    rows=[]
    allc={c for r,i in S for c in r['at'][i]}
    for c in allc:
        e=[(r,i) for r,i in S if c in r['at'][i] and own(r['at'][i][c])<=4]; l=[(r,i) for r,i in S if c in r['at'][i] and own(r['at'][i][c])>4]; no=[(r,i) for r,i in S if c not in r['at'][i] and r['seen'][i].get(c)]
        rows.append((-(st.mean(r['win']==i for r,i in e) if len(e)>9 else 0),f'{c}: by turn 4 {w(e)}, later {w(l)}, drawn and not {w(no)}'))
    print('   '+'\n   '.join(x for _,x in sorted(rows)))
    kk=collections.defaultdict(list)
    for r,i in S:
        for c in set(r['keeps'][i] or []): kk[c].append((r,i))
    print('   kept: '+', '.join(f'{c} {w(v)}' for c,v in sorted(kk.items(),key=lambda x:-st.mean(r['win']==i for r,i in x[1])) if len(v)>=15))
