import sys; sys.path.insert(0,'/tmp/kin')
from sim import *
def show(st):
    for i,s in enumerate(st.sides):
        def one(b): return f"{b.form.name}{'#'+b.id if 0 else ''} {C.left(st,b)}/{C.health(st,b)} [{' '.join(x[0].upper() if x!='moon' else 'M' for x in b.lights)}]"+(f" {'+'.join(b.gifts)}" if b.gifts else '')+(' zz' if b.asleep else '')+(f' burn{b.burn}' if b.burn else '')
        print(f"    {'AB'[i]} candles {s.candles} hand {len(s.hand)} deck {len(s.deck)} | {one(s.front) if s.front else '--'} | "+'; '.join(map(one,s.bench))+(f" | ghosts {', '.join(g[1].name for g in s.ghosts)}" if s.ghosts else ''))
def watch(d0,d1,seed,b0='hard',b1='hard',maxt=99):
    g=P.new_game((d0,d1),seed); bots=[make(n,s,seed*2+i) for i,(s,n) in enumerate(zip(P.SEATS,(b0,b1)))]
    st=g.st; t=0
    while C.to_move(st) is not None and st.turn<maxt:
        if st.turn!=t and st.phase!='open':
            t=st.turn; print(f"-- turn {t} ({'AB'[st.active]} {(d0,d1)[st.active]})"); show(st); print('    hand:',', '.join(c.name for _,c in st.sides[st.active].hand))
        d=P.THINKING.decision(g); a=bots[P.SIDE[d.seat]].decide(g,d,P.PORT)
        print('  ','AB'[P.SIDE[d.seat]],a.label,'  *' if a.chance else '')
        P.PORT.apply(g,a)
        for e in g.last:
            if e['kind'] in('candles','fall','relight'): print('        ',{k:v for k,v in e.items()})
    print('winner','AB'[st.winner] if st.winner is not None else None,st.cause)
if __name__=='__main__': watch(sys.argv[1],sys.argv[2],int(sys.argv[3]),*(sys.argv[4:6]))
