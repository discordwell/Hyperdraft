"""best.py game seconds seed: whole matches of the Regular computer: how many turns, and which cards the winner had held"""
import sys,random,time,json,importlib
from collections import defaultdict
g,sec,s0=sys.argv[1],float(sys.argv[2]),int(sys.argv[3]); R=importlib.import_module(f'src.ai.{g}.registry'); P0=importlib.import_module(f'src.ai.{g}.port'); t=time.time()
P=R.pairings(); random.Random(s0).shuffle(P); out=[]
def port():
    for n in ('PORT',):
        if hasattr(P0,n): return getattr(P0,n)
    return {'finance':lambda:P0.FinancePort(),'hearthstone':lambda:P0.HearthPort(person=False),'scp':lambda:P0.ScpPort()}[g]()
port=port()
def hands(f):
    if g=='scp': s=f.site; return s.turn,[[s.cards[c].name for c in h] for h in s.hand]
    if g=='clankers': s=f.state; return s.turn,[[s.names[x].name for x in e.hand] for e in s.seats]
    if g=='minecraft': w=f.world; return w.turn,[[w.names[c] for c in e.hand] for e in w.seats]
    if g=='finance': return f.turn,[[c[1].name for c in e.hand] for e in f.seats]
    if g=='hearthstone': c=f.core; return c.turn,[[x.key for x in e.hand] for e in c.sides]
    if g=='pokemon': return f.turn,[[f.cards[x].name for x in e.hand] for e in f.seats]
k=0
while time.time()-t<sec:
    a,b=P[k%len(P)]
    bot=(lambda d,x:R.BOTS['regular'](x,d)) if g in('minecraft','pokemon') else (lambda d,x:R.BOTS['regular'](d,x))
    m=R.build_match(s0*10000+k,a,b,bot(a,k),bot(b,k+99)); f=m.game; held=[set(),set()]; turn=0
    for step in range(5000):
        d=port.decision(f)
        if d is None: break
        turn,h=hands(f)
        for i in (0,1): held[i].update(h[i])
        port.apply(f,m.bots[d.seat].decide(f,d,port))
    o=port.outcome(f); out.append(dict(a=str(getattr(a,'key',a)),b=str(getattr(b,'key',b)),turn=turn,win=str(o.winner) if o else None,seats=list(m.bots),held=[sorted(x) for x in held])); k+=1
json.dump(out,open(f'~/lab/ask15b/data/best-{g}-{s0}.json','w')); print(g,k,round(time.time()-t))
