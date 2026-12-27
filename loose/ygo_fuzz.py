import random,sys,time,collections
from src.engine import yugioh_core as Y
from src.cards.yugioh.core_decks import DECKS
for k,v in DECKS.items(): 
    if len(v.main)!=40: print(k,len(v.main))
N=int(sys.argv[1]); ks=list(DECKS); T=time.time(); nm=0; turns=[];over=collections.Counter(); used=collections.Counter()
def check(d):
    ids=collections.Counter()
    for z in (*d.hand,*d.deck,*d.grave,*d.gone,*d.extra): ids.update(z)
    for r in d.field: ids.update(m.id for m in r if m)
    for r in d.back: ids.update(b.id for b in r if b)
    assert max(ids.values())==1, [ (d.name[c],n) for c,n in ids.items() if n>1]
    n=sum(1 for c in ids if d.card(c).sub!='token'); 
    if n!=tot: raise AssertionError((n,tot,[d.name[c] for c in d.name if c not in ids and d.card(c).sub!='token']))
    for s in(0,1):
        for m in d.field[s]:
            if m: assert m.card is d.card(m.id)
for g in range(N):
    r=random.Random(g); a,b=r.choice(ks),r.choice(ks)
    d=Y.new_duel(((DECKS[a].main,DECKS[a].extra),(DECKS[b].main,DECKS[b].extra)),g)
    tot=80+len(DECKS[a].extra)+len(DECKS[b].extra)
    while d.over is None and d.turn<200:
        ms=Y.moves(d); m=r.choice(ms); nm+=1
        if m[0]=='end' and len(ms)>1 and r.random()<.7: m=r.choice(ms[:-1])
        try:
            if m[1]: used[(m[0],d.name.get(m[1]))]+=1
            Y.take(d,m); check(d)
            if d.over is None: assert d.ask is not None and Y.moves(d)
        except Exception: print(g,a,b,m,d.name.get(m[1]),[d.name.get(p,p) for p in m[2]]); raise
        if r.random()<.02: 
            c=d.copy(); Y.redeal(c,d.ask.seat if d.ask else 0,r); check(c)
    turns.append(d.turn); over[d.over[1] if d.over else 'long']+=1
print(N,'games',nm,'moves',round((time.time()-T)/nm*1e6),'us/move','turns',sum(turns)/N,over)
played={n for (v,n) in used if v in('summon','set','play','answer','call','flip','use')}
print('never',[n for n in Y.CARDS if n not in played])
