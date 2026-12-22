"""dcount.py lane lanes GENDIR [most]: for every turn of the matches there: is there a sure win, was it taken; is the seat dead at its turn's end, and did another line stop it"""
from dl import *
lane,lanes=int(sys.argv[1]),int(sys.argv[2]); gen=sys.argv[3]; most=int(sys.argv[4]) if len(sys.argv)>4 else 4000
def rest(h,seat,attack,me):
    """From my main phase: this attack, their blocks as they like best, then the other side's turn begins."""
    t=h.turn; mind=None
    for _ in range(60):
        a=h.ask
        if a is None or h.turn!=t: return h
        if a.seat==seat:
            if a.kind=="attack": m=("attack",attack if D.check_attack(h,attack) is None else tuple(D.must_attack(h)))
            elif a.kind in ("main","respond"): m=PASS
            elif a.window=="order": m=("pick",B.Mind.order(h,a))
            elif a.window in("cleanup","bottom") or a.prompt=="Discard": m=("pick",B.Mind.worst(h,a))
            else: m=("pick",a.options[0])
        elif a.kind=="block": m=("block",C.defence(h))
        elif a.kind in ("main","respond"): m=PASS
        else: m=("pick",a.options[0])
        c=after(h,m)
        if c is None: return None
        h=c
    return None
def threat(h,seat):
    foe=1-seat; att=[u for u in C.next_attackers(h,foe)]; able=C.ready_blockers(h,seat)
    laid=C.most_stopped(att,able); by={u.id:u for u in able}; on={}
    for b,a in laid: on.setdefault(a,[]).append(by[b])
    return sum(C.fight(a,tuple(on.get(a.id,())))[0] for a in att)-h.life[seat]
def averted(g,seat,limit=250,tries=60):
    """A line of this turn, over blanks, after which the other side has no sure win: (moves, attack) or None."""
    q=[(0,0,g,[])]; o=count(1); seen=set(); n=0; J=Judge(seat); t=0
    while q and n<limit and t<tries:
        _,_,h,line=heapq.heappop(q); a=h.ask
        if h.over is not None or h.turn!=g.turn or a is None: continue
        if a.kind=="main" and a.seat==seat and h.step=="main1":
            k=J.key(h)
            if k in seen: continue
            seen.add(k); able=tuple(D.can_attack(h,seat)); group=C.strike(C.units(h,able),C.ready_blockers(h,1-seat),h.life[1-seat],h.life[seat],(C.next_attackers(h,1-seat),C.ready_blockers(h,seat)),D.must_attack(h))[1]
            for attack in dict.fromkeys([tuple(D.must_attack(h)),tuple(i for i in able if i in {u.id for u in group}),able]):
                e=rest(h,seat,attack,None); 
                if e is None: continue
                t+=1
                if e.over is not None:
                    if e.over==seat: return line,attack
                    continue
                if threat(e,seat)<0 or True:
                    if dead(e,seat,4000) is False: return line,attack
        mv=(B.sensible(h,seat,D.priority_moves(h,seat)) if a.kind=="main" else [PASS] if a.kind=="respond" else [("pick",x) for x in a.options[:14]]) if a.seat==seat else [PASS] if a.kind in("main","respond") else [("pick",a.options[0])]
        for m in mv:
            c=after(h,m); n+=1
            if c is None or c.over is not None: continue
            heapq.heappush(q,(threat(c,seat)+.3*len(line)-(1000 if c.ask.kind!="main" else 0),next(o),c,line+[m]))
    return None
if __name__=="__main__":
    for m in sorted((json.loads(l) for f in glob.glob(gen+"/?") for l in open(f)),key=lambda m:m["k"]):
        if m["k"]%lanes!=lane: continue
        g=deal(m["seed"],m["a"],m["b"]); at=0; T=m["turns"]
        for n,(t,s,i) in enumerate(T):
            for mv in m["log"][at:i]: D.apply(g,tup(mv))
            at=i; w=blanked(g,s); j=Judge(s,most); t0=time.perf_counter(); line=j.win(w); won=m["win"]==s and m["T"]==t
            r=dict(k=m["k"],t=t,s=s,i=i,won=won,sure=line is not None,line=None if line is None else [say(w,x) for x in line],n=j.n,dry=j.dry)
            if n+1<len(T) and T[n+1][0]==t+1 and not won:
                e=D.clone(g)
                for mv in m["log"][i:]:
                    if e.turn!=t or e.over is not None: break
                    D.apply(e,tup(mv))
                r["dead"]=e.over is None and bool(dead(e,s))
                idle=rest(w,s,tuple(D.must_attack(w)),None); r["idle"]=idle is not None and idle.over is None and bool(dead(idle,s))
                if r["dead"] or r["idle"]:
                    r["lost"]=m["win"]==1-s and m["T"]==t+1; v=averted(w,s); r["averted"]=v is not None
                    if v: r["way"]=[say(w,x) for x in v[0]]+[say(w,("attack",v[1]))]
            r["sec"]=round(time.perf_counter()-t0,2); print(json.dumps(r),flush=True)
        print(json.dumps(dict(done=m["k"])),flush=True)
