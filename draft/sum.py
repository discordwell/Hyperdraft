import json,collections,sys,math
def rd(f):
    try: return [json.loads(l) for l in open(f)]
    except FileNotFoundError: return []
hr=rd('/tmp/draft/hr.jsonl'); w=n=0
for r in hr:
    s=r['levels'].index('hard')
    if r['levels'][0]!=r['levels'][1] and r['won'] in(0,1): n+=1; w+=r['won']==s
if n: print('hard v regular',w,n,round(100*w/n),'+-',round(100*math.sqrt(.25/n)))
hh=rd('/tmp/draft/hh.jsonl'); P=collections.defaultdict(lambda:[0,0]); first=0; turns=[]; drew=collections.Counter(); cast=collections.Counter(); main=collections.Counter()
o=['WU','WB','WR','WG','UB','UR','UG','BR','BG','RG']
for r in hh:
    for s in(0,1):
        P[r['pairs'][s]][1]+=1; P[r['pairs'][s]][0]+=r['won']==s
        for c in r['drew'][s]: drew[c]+=1
        for c in set(x[0] for x in r['cast'][s]): cast[c]+=1
        for c in r['decks'][s]: main[c]+=1
    first+=r['won']==0; turns.append(r['turns'])
if hh:
    print('hard v hard',len(hh),'first wins',round(100*first/len(hh)),'turns',sum(turns)/len(turns),collections.Counter(r['cause'] for r in hh),'cpu/match',round(sum(sum(r['spent']) for r in hh)/len(hh),2),'worst',max(r['worst'] for r in hh))
    for k,(a,b) in sorted(P.items(),key=lambda e:-e[1][0]/e[1][1]): print(k,round(100*a/b),b,end='; ')
    print()
    sys.path.insert(0,'~/wt/draft')
    from src.cards.cube import CUBE
    print('never in a deck',[c for c in CUBE if not main[c]]); print('in a deck, never cast',[c for c in CUBE if main[c] and not cast[c]])
