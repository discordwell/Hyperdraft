import json, collections
R=[json.loads(l) for f in ('~/lab/strong-clankers/gen1.jsonl','~/lab/clankers-sure/g_held.jsonl') for l in open(f)]
A=collections.defaultdict(list); T=collections.defaultdict(list)
print(R[0]['turns'][4]['end']['seats'][0]['floor'][0])
for r in R:
    for t in r['turns']:
        i=t['seat']; e=t['end']['seats']; w=.5 if r['winner'] is None else float(r['winner']==i)
        if r['decks'][i]=='mirth' or t['turn']<5 or t['end']['phase']=='over': continue
        if len(e[1-i]['floor'])>=5: A[min(3,sum(1 for x in e[i]['floor'] if x[7]))].append(w)
        T[(t['turn']+1)//2, min(4,len(e[i]['floor']))].append(w)
for k in sorted(A): print('ready',k,round(100*sum(A[k])/len(A[k])),len(A[k]))
for k in sorted(T):
    if k[0] in (3,4,5): print('own turn, robots',k,round(100*sum(T[k])/len(T[k])),len(T[k]))
