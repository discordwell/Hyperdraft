"""judged.py <folder> which…: what the judge says of each state: right on top, half on top with nothing better, right among the first three, wrong, nothing."""
import json,sys,collections
d,*which=sys.argv[1:]; P=f'~/lab/ask14/{d}/'
key=json.load(open(P+'key.json')); J=json.load(open(P+'judged-a.json'))|json.load(open(P+'judged-b.json'))
miss=[k for k in key if k not in J]; print('missing',miss)
T={w:collections.defaultdict(collections.Counter) for w in which}
for id,k in key.items():
    g=id.rsplit('-',1)[0]
    for w in which:
        v=[J[id][i] for i in k['top'][w]] if id in J else []
        r='nothing' if not v else 'right' if v[0]=='yes' else 'second' if 'yes' in v else 'half' if v[0]=='half' else 'wrong'
        T[w][g][r]+=1; T[w]['all'][r]+=1
        if w==which[-1] and r!='right': print(f"{id:15} {r:8} {k['q']}")
for w in which:
    print('==',w)
    for g,c in T[w].items(): print(f"{g:12}",{r:c[r] for r in ('right','second','half','wrong','nothing')})
