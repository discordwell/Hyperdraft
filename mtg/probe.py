"""probe.py seed seconds out botA botB : games with every decision logged (JSONL), a readable log beside it."""
import sys,time,io,contextlib,gc,json,random
sys.path.insert(0,''+(__import__('os').environ.get('TREE','/tmp/mtg/base'))+'')
with contextlib.redirect_stdout(io.StringIO()):
    from src.ai.mtg import registry as R
    from src.ai.mtg.port import PORT
    from src.engine.queries import get_power,get_toughness,is_creature
    from src.ai.core.seeds import seed_for
seed0,secs,out,A,B=int(sys.argv[1]),float(sys.argv[2]),sys.argv[3],sys.argv[4],sys.argv[5]
D=list(R._decks()); t0=time.time(); f=open(out+'.jsonl','a'); txt=open(out+'.txt','a')
rng=random.Random(seed0); prs=[(a,b) for a in D for b in D if a!=b]; rng.shuffle(prs)
def play(a,b,seed,ba,bb):
    m=R.build_match(seed,a,b,R.BOTS[ba](seed_for(seed,"a",0),a),R.BOTS[bb](seed_for(seed,"a",1),b))
    g=m.game; s=g.state; PORT.start(g); seats=list(m.bots)
    bots={k:(v if hasattr(v,'decide') else R._Legacy(v)) for k,v in m.bots.items()}
    nm=lambda o: s.objects[o].name if o in s.objects else o
    def board(pid):
        cr,ld,ot=[],0,[]
        for o in s.zones['battlefield'].objects:
            x=s.objects[o]
            if x.controller!=pid: continue
            if is_creature(x,s): cr.append(f"{x.name} {get_power(x,s)}/{get_toughness(x,s)}{'T' if x.state.tapped else ''}{'*'+str(x.state.damage) if x.state.damage else ''}")
            elif 'LAND' in [t.name for t in x.characteristics.types]: ld+=1
            else: ot.append(x.name)
        return f"L{s.players[pid].life} hand[{', '.join(nm(o) for o in s.zones['hand_'+pid].objects)}] lands{ld} | {'; '.join(cr)} | {'; '.join(ot)}"
    print(f"\n######## {a} ({ba}) vs {b} ({bb}) seed {seed}",file=txt); last=None; sp=[0,0]; nd=[0,0]
    while (d:=PORT.decision(g)) is not None and s.turn_number<40:
        i=seats.index(d.seat)
        if s.turn_number!=last:
            last=s.turn_number; print(f"=== turn {last} active P{1+seats.index(g.turn_manager.active_player) if last else 0}",file=txt)
            for k,p in enumerate(seats): print(f"  P{k+1}: {board(p)}",file=txt)
        top=None if g.stack.is_empty() else ('own' if g.stack.top().controller_id==d.seat else 'foe')
        rec=dict(k=d.kind,own=g.turn_manager.active_player==d.seat,step=g.turn_manager.step.name,phase=g.turn_manager.phase.name,top=top,turn=s.turn_number,p=i,bot=(ba,bb)[i],seed=seed,atk=len(g.combat_manager.combat_state.attackers))
        t=time.time(); act=bots[d.seat].decide(g,d,PORT); dt=time.time()-t; sp[i]+=dt; nd[i]+=1
        lab=act.label or act.id
        if not act.label:
            for o in s.objects: lab=lab.replace(o,nm(o)) if o in lab else lab
        r=PORT.apply(g,act)
        rec.update(a=act.id.split(':')[0],lab=lab,dt=round(dt,3),ok=r.ok); print(json.dumps(rec),file=f)
        if act.id!='pass': print(f"   P{i+1} {rec['step'][:14]:14s} {d.kind}: {lab} [{dt:.2f}]{'' if r.ok else ' REFUSED '+r.reason}",file=txt)
    o=PORT.outcome(g); w=None if not o or not o.winner else seats.index(o.winner)
    for k,p in enumerate(seats): print(f"  P{k+1}: {board(p)}",file=txt)
    print('OVER',w,o and o.cause,s.turn_number,[round(x,1) for x in sp],nd,file=txt)
    print(json.dumps(dict(k='END',decks=[a,b],bots=[ba,bb],win=w,cause=o and o.cause,turn=s.turn_number,sp=sp,nd=nd,seed=seed)),file=f); f.flush(); txt.flush()
k=0
while time.time()-t0<secs:
    a,b=prs[(k//2)%len(prs)]; seed=seed0*1000+k//2
    play(a,b,seed,*((A,B) if k%2==0 else (B,A))); k+=1
