"""what the matches say for each deck's page: gd.py DECK LINES..."""
import sys,json,collections; sys.path.insert(0,'.')
from src.engine.draft_core import CARDS
from src.cards.cube.decks import DECKS
B={'Plains','Island','Swamp','Mountain','Forest'}
me=sys.argv[1]; R=[json.loads(l) for f in sys.argv[2:] for l in open(f)]
G=[(m,s,int(m['won']==s)) for m in R for s in (0,1) if m['pairs'][s]==me and m['pairs'][1-s]!=me]
def pc(v): return f"{round(100*sum(v)/len(v))}({len(v)})" if v else '-'
print(me,'all',pc([w for *_,w in G]),'first',pc([w for m,s,w in G if s==0]),'second',pc([w for m,s,w in G if s==1]))
by=collections.defaultdict(list)
for m,s,w in G: by[min(24,max(8,(m['turns']+1)//2*2))].append(w)
print('by length',{k:pc(v) for k,v in sorted(by.items())})
by=collections.defaultdict(list)
for m,s,w in G:
    h=m['first'][s]; L=sum(c in B for c in h); by[f'{L} lands' if len(h)==7 else 'smaller'].append(w)
print('lands',{k:pc(v) for k,v in sorted(by.items())})
by=collections.defaultdict(list)
for m,s,w in G:
    e=sum(1 for c in m['first'][s] if c not in B and CARDS[c].mv<=2 and CARDS[c].creature); by[f'early {min(e,3)}'].append(w)
    fc=min((t for c,t in m['when'][s] if c in CARDS and CARDS[c].creature),default=99); fc=(fc+1)//2; by[f'zfirst creature own turn {min(fc,5)}'].append(w)
print({k:pc(v) for k,v in sorted(by.items())})
# cards in the first hand, cards cast early
by=collections.defaultdict(list); ea=collections.defaultdict(list); la=collections.defaultdict(list)
for m,s,w in G:
    for c in set(m['first'][s])-B: by[c].append(w)
    for c,t in {c:t for c,t in reversed(m['when'][s])}.items(): (ea if (t+1)//2<=max(4,CARDS[c].mv+1) else la)[c].append(w)
base=sum(w for *_,w in G)/len(G); n0=max(10,len(G)//25)
print('in the first hand:',', '.join(f'{c} {pc(v)}' for c,v in sorted(by.items(),key=lambda e:-sum(e[1])/len(e[1])) if len(v)>=n0))
print('cast early:',', '.join(f'{c} {pc(v)}' for c,v in sorted(ea.items(),key=lambda e:-sum(e[1])/len(e[1])) if len(v)>=n0))
print('cast late:',', '.join(f'{c} {pc(v)}' for c,v in sorted(la.items(),key=lambda e:-sum(e[1])/len(e[1])) if len(v)>=n0))
# the lead by turn: how often the side ahead by then wins, own turn number
import statistics as st
out=[]
for t in range(3,17,2):
    v=[((m['lead'][t-1]>0)==(s==0))==bool(w) for m,s,w in G if len(m['lead'])>=t]; out.append(f"t{t}:{pc(v)}")
print('ahead then wins:',' '.join(out))
# swing of each pair of turns correlated to the win
sw=[]
for t in range(1,15,2):
    x=[((m['lead'][t+1]-m['lead'][t-1])*(1 if s==0 else -1),w) for m,s,w in G if len(m['lead'])>t+1]
    if len(x)>30: sw.append((t,round(st.correlation([a for a,_ in x],[b for _,b in x]),2)))
print('swing and win',sw)
for foe in DECKS:
    g=[(m,s,w) for m,s,w in G if m['pairs'][1-s]==foe]
    if not g: continue
    f=collections.defaultdict(list); mi=collections.defaultdict(list)
    for m,s,w in g:
        for c in {c for c,_ in m['when'][1-s]}: f[c].append(w)
        for c in {c for c,_ in m['when'][s]}: mi[c].append(w)
    b=sum(w for *_,w in g)/len(g); k=max(5,len(g)//6)
    fear=sorted(((sum(v)/len(v)-b,c,len(v)) for c,v in f.items() if len(v)>=k))[:4]; good=sorted(((sum(v)/len(v)-b,c,len(v)) for c,v in mi.items() if len(v)>=k),reverse=True)[:4]
    print(foe,pc([w for *_,w in g]),'fear',[(c,round(100*d),n) for d,c,n in fear],'good',[(c,round(100*d),n) for d,c,n in good])
