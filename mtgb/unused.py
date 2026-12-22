import json,glob,sys,collections
sys.path.insert(0,'~/wt/mtg-balance')
from src.decks.served import ALL_DECKS
C=collections.defaultdict(collections.Counter); M=collections.Counter(); T=collections.Counter()
for p in sys.argv[1:]:
    for f in glob.glob('/tmp/mtgb/out/'+p):
        for l in open(f):
            if l.startswith('{"k"'):
                r=json.loads(l)
                for i,d in enumerate((r['a'],r['b'])): C[d].update(r['casts'][i]); M[d]+=1; T[d]+=r['turns']/2+7
for d in ALL_DECKS:
    if d not in M: continue
    rows=sorted((C[d][e.card_name]/M[d]/(e.quantity*T[d]/M[d]/60),e.card_name,e.quantity,C[d][e.card_name]) for e in ALL_DECKS[d].mainboard)
    print(d[:26],M[d],'matches | least cast, as a share of copies drawn:',', '.join(f"{n} x{q} {c} ({s:.0%})" for s,n,q,c in rows[:5]),'| most:',', '.join(f"{n} {s:.0%}" for s,n,q,c in rows[-3:]))
