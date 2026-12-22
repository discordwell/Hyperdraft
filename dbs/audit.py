"""Look for what would make a person laugh: audit.py LEVEL N procs"""
import sys,json,random,time,collections; sys.path.insert(0,'.'); sys.path.insert(0,'scripts/cube')
from multiprocessing import Pool
import play as P
from src.ai.draft import combat
from src.ai.draft.player import Player
from src.ai.draft.drafter import whole
from src.ai.draft.words import Words
from src.ai.draft.value import value
from src.engine import draft_core as D
def show(g,s):
    vw=D.view(g); out=[]
    for i in g.bf:
        o=g.obj[i]
        if o.ctl==s and not o.card.land: out.append(o.card.name+(f" {vw[i].p}/{vw[i].t}" if i in vw else '')+('*' if o.tapped else ''))
    return f"{g.life[s]} L{sum(1 for i in g.bf if g.obj[i].ctl==s and g.obj[i].card.land)} [{', '.join(out)}] hand({', '.join(g.obj[i].card.name for i in g.hand[s])})"
def one(j):
    seed,lv=j; d=P.drafted(seed,14,2); g=D.new_game((whole(*d[seed%4][:2]),whole(*d[(seed+1)%4][:2])),seed); 
    ps=[Player(s,P.level_of(lv),random.Random(seed*2+s),time.process_time) for s in (0,1)]; out=[]; n=collections.Counter()
    def flag(kind,text): n[kind]+=1; out.append((kind,seed,g.turn,text))
    while g.over is None and g.turn<80:
        a=g.ask; s=a.seat; m=ps[s].move(g); w=Words(g,s); before=f"me {show(g,s)} || foe {show(g,1-s)}"
        if a.kind=='attack':
            n['attacks asked']+=1
            able=D.can_attack(g,s); bl=combat.ready_blockers(g,1-s); 
            full=combat.best_blocks(combat.units(g,able),bl,g.life[1-s],g.life[s])
            did=combat.best_blocks(combat.units(g,m[1]),bl,g.life[1-s],g.life[s]) if m[1] else None
            if full.through>=g.life[1-s] and (did is None or did.through<g.life[1-s]): flag('missed lethal',f"{w.move(m)} | {before}")
            if did and did.lost and not did.killed and did.through<=0: flag('attack dies for nothing',f"{w.move(m)} | {before}")
        if a.kind=='main' and m==D.PASS and g.step=='main2' or (a.kind=='main' and m==D.PASS and not D.can_attack(g,s)):
            left=[x for x in D.priority_moves(g,s) if x[0]=='cast' and g.obj[x[1]].card.creature and x[2]=='hand']
            n['turns ended']+=1
            if left: flag('kept a creature it could cast',f"{sorted({g.obj[x[1]].card.name for x in left})} | {before}")
            if any(x[0]=='land' for x in D.priority_moves(g,s)): flag('kept a land',before)
        if a.kind in('main','respond') and m[0]=='cast':
            card=g.obj[m[1]].card
            if not card.creature:
                refs=[r for r in m[3] if r]
                h=D.clone(g); h.log=None; h.quiet=s; D.apply(h,m)
                for _ in range(8):
                    if h.ask is None or h.ask.kind in('main','attack','block') : break
                    D.apply(h,D.PASS if h.ask.kind=='respond' else ('pick',h.ask.options[0]))
                known=frozenset(g.hand[s]); dv=value(h,s,known)-value(g,s,known)
                n['spells']+=1
                if dv<-1.5: flag('spell that loses',f"{w.move(m)} {dv:.1f} | {before}")
        g.log=[]; D.apply(g,m)
    return out,n
if __name__=='__main__':
    T=collections.Counter(); ex=collections.defaultdict(list)
    with Pool(int(sys.argv[3])) as p:
        for o,n in p.imap_unordered(one,[(s,sys.argv[1]) for s in range(int(sys.argv[2]))]):
            T.update(n); [ex[k].append((s,t,x)) for k,s,t,x in o]
    print(dict(T))
    for k in ex:
        print('##',k,len(ex[k]))
        for s,t,x in random.Random(1).sample(ex[k],min(14,len(ex[k]))): print('  ',s,'turn',t,x[:700])
