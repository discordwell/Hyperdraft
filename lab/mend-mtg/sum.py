import sys,json
rows=[]
for l in sys.stdin:
    if l.startswith('{'): rows.append(json.loads(l))
    elif l.strip(): print(l.rstrip()[:300])
ba,bb=sys.argv[1:3]
won=[r for r in rows if r['win']]; a=sum(r['win']==ba for r in won); n=len(won)
bad=[r for r in rows if r['bad']]
print(f"{ba} v {bb}: {a}/{n} = {100*a/max(1,n):.0f}  (+-{98*(1/max(1,n))**.5:.0f}); {len(rows)-n} drawn, {len(bad)} refused {[b['bad'] for b in bad][:3]}")
for q in dict.fromkeys((ba,bb)):
    lost=[r for r in won if r['win']!=q]
    if lost: print(f"  {q} lost {len(lost)}: castable removal held {sum(len(r['held']) for r in lost)/len(lost):.2f} a loss, none in {sum(not r['held'] for r in lost)}; any removal held {sum(r['every'] for r in lost)/len(lost):.2f}; turns {sum(r['turns'] for r in lost)/len(lost):.1f}")
    t=sorted(v for r in rows for v in r['t'].get(q,[])); 
    if t: print(f"  {q} time a move: median {t[len(t)//2]:.3f} p90 {t[int(len(t)*.9)]:.2f} p99 {t[int(len(t)*.99)]:.2f} max {t[-1]:.2f}")
