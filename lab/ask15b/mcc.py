import sys,random,time
from collections import Counter
from src.ai.minecraft.registry import BOTS,build_match,pairings,SEATS
from src.ai.minecraft.port import PORT
from src.engine import minecraft_core as C
level,n=sys.argv[1],int(sys.argv[2]); c=Counter(); t=time.time(); P=[p for p in pairings()]; random.Random(3).shuffle(P)
end=time.time()+float(sys.argv[3]) if len(sys.argv)>3 else 1e18
def show():
    print(level,round(time.time()-t),'s')
    for k in sorted(c): print(k,c[k])
for k in range(n):
    if time.time()>end: break
    a,b=P[k%len(P)]; m=build_match(9000+k,a,b,BOTS[level](k,a),BOTS[level](k+77,b)); g=m.game; done=set(); D=(a,b); last=None
    for step in range(3000):
        d=PORT.decision(g)
        if d is None: break
        w=g.world; me=w.me; foe=1-me
        act=m.bots[d.seat].decide(g,d,PORT); mv=str(act.id).split(':')
        T=w.turn//2+1; nt=C.night(w)
        key=(w.turn,)
        if key!=last:
            last=key; c['turns']+=1
            can=[x for x in C.mobs(w,me) if not x.fresh and not x.tired and C.targets_of(w,x)]
            c['mobs could strike']+=len(can); c['turns with a mob to strike']+=bool(can); pend=len(can); struck=0; wasbed=C.bed(w,foe) is not None
            hillsopen='base' in C.lane_targets(w,me,1)
        if mv[0]=='mine': c[f'own mine T{min(T,9)}']+=1; c['own mine']+=1; c[f'mine {C.LANES[int(mv[1])]}']+=1; done.add((me,w.turn))
        if mv[0]=='hit': c[f'own hit T{min(T,9)}']+=1; c['own hit']+=1; done.add((me,w.turn)); tt=mv[2]; c['own hit '+('base' if tt=='base' else 'you' if tt=='you' else 'torch' if tt=='torch' else 'mob')]+=1
        if mv[0] in('hit','strike') and mv[2]=='base' and C.bed(w,foe):
            lane=int(mv[1]) if mv[0]=='hit' else w.pieces[mv[1]].lane; c[f'base strikes while bed {C.LANES[lane]}']+=1; c[f'base strikes while bed, hills {"open" if "base" in C.lane_targets(w,me,1) else "shut"}']+=1
        if mv[0]=='strike':
            struck+=1; c['strikes']+=1; x=w.pieces[mv[1]]
            if x.lane is None and C.bed(w,foe):
                beds=C.bed(w,foe).sq; 
                if beds in C.BESIDE[x.sq]: c['inside beside bed: '+('bed' if mv[2]==C.bed(w,foe).id else 'player' if mv[2]=='you' else 'other')]+=1
        if mv[0]=='play' and C.card(w.names[mv[1]]).kind==C.MONSTER:
            pl=C.places(w,me,C.card(w.names[mv[1]]))
            if any(p.startswith('foe') for p in pl):
                c['monster, base open']+=1; c['monster, base open, went '+('in' if mv[2].startswith('foe') else 'lane')]+=1
                if mv[2].startswith('foe') and C.bed(w,foe): c['in, bed stands']+=1; c['in, beside bed']+=int(mv[2][3:]) in C.BESIDE[7]
        if mv[0]=='craft': c['craft '+mv[1]+(' lane' if len(mv)>2 and mv[2].startswith('lane') else '')]+=1
        if mv[0]=='end':
            c['all mobs struck']+= bool(pend) and struck>=pend; c['none struck though could']+= bool(pend) and struck==0
            c['no own act']+= not w.seats[me].acted
            foes=[l for l in range(3) if C.mobs(w,foe,l)]
            for l in foes:
                c['lanes with foes at end']+=1; c['of these guarded']+= any(not q.tired for q in C.mobs(w,me,l)) or any('sentinel' in q.card.keys and not q.tired for q in C.mobs(w,me))
            c['mats left']+=sum(w.seats[me].mats)
            if not nt and C.night_at(w,w.turn+1) and w.prowls[foe]:
                dark=[q for q in range(9) if not w.grid[me][q] and not any(w.grid[me][z] and 'glows' in w.pieces[w.grid[me][z]].card.keys for z in (q,*C.BESIDE[q]))]
                c['nightfalls against monsters']+=1; c['dark squares then']+=len(dark); c['none dark']+=not dark
        PORT.apply(g,act)
    w=g.world; c['matches']+=1; c['rounds']+=(w.turn+1)//2; c['won first']+=w.over==0; c['draw']+=w.over in (2,None); c['by oil']+=w.cause=='compleated'
    if w.over in (0,1) and a!=b: c['won '+D[w.over]]+=1; c['played '+a]+=1; c['played '+b]+=1
    if k%20==19: 
        sys.stdout.seek(0) if sys.stdout.seekable() else None; show(); sys.stdout.flush()
show()
