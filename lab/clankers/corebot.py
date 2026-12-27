"""One-ply greedy + combat solvers on the unserved rules core. python3 corebot.py N  -> matrix and shape of games."""
import sys, collections, statistics, time, random
sys.path.insert(0,'~/wt/clankers'); sys.dont_write_bytecode=True
from src.engine import clankers_core as core
from src.ai.clankers import registry
from src.ai.clankers.port import PORT, ClankersGame, new_game, SEATS
from src.ai.clankers.combat import attack_solver, block_solver
from src.ai.core.port import Decision
W0=(1.25,.55,1.0,.5,1.0)
def ev(st, me, w=W0):
    wp,wi,wb,wr,wc=w
    if st.result: return 1e6*(1 if st.result.winner==me else -1 if st.result.winner else 0)
    op=core._other(st,me); v=0
    for s,sg in((me,1),(op,-1)):
        seat=st.seats[s]; v+=sg*(seat.integrity*wc+len(seat.hand)*.4+seat.scrap*.25)
        for o in seat.floor:
            ob=st.objects[o]; c=core.catalog()[ob.card]
            if ob.host: continue
            if core.is_unit(st,o):
                p=core.effective_power(st,o); i=core.effective_integrity(st,o)-ob.damage
                v+=sg*(p*wp+i*wi+(wb if c.kind=='chassis' else -.5)+ (p*wr if (s==me and not ob.exhausted and st.phase==core.ASSEMBLE) else 0))
            else: v+=sg*(1.2*c.cost)
    return v
class Greedy:
    def __init__(s,seat,rng,weld=True,w=W0): s.seat=seat; s.rng=rng; s.weld=weld; s.w=w
    def decide(s,g,d):
        st=g.state; acts=[a for a in core.legal_actions(st,s.seat) if a.disabled_reason is None]
        if d.kind=='attack': return attack_solver(g,d,PORT)
        if d.kind=='block': return block_solver(g,d,PORT)
        if any(a.kind=='take_refill' for a in acts): return next(a for a in acts if a.kind=='take_refill')
        if not s.weld: acts=[a for a in acts if not(a.kind=='attach' or (a.kind=='play' and a.placement))] or acts
        best=None
        for a in acts:
            c=core.clone(st)
            if a.kind=='end_phase': val=ev(st,s.seat,s.w)+.05
            else:
                r=core.apply(c,a)
                if not r.ok: continue
                val=ev(c,s.seat,s.w)
            val+=s.rng.random()*1e-3
            if best is None or val>best[0]: best=(val,a)
        return best[1]
def play(seed,a,b,wa=True,wb=True,keep=None,pa=W0,pb=W0):
    D=registry._decks(); g=new_game(seed,[core.SeatSpec(SEATS[0],*D[a]),core.SeatSpec(SEATS[1],*D[b])]); st=g.state
    bots={SEATS[0]:Greedy(SEATS[0],random.Random(seed),wa,pa),SEATS[1]:Greedy(SEATS[1],random.Random(seed+9),wb,pb)}
    m=collections.Counter(); n=0; hist=[]; lt=0
    while st.result is None and n<1500 and st.turn<=40:
        d=PORT.decision(g); act=bots[d.seat].decide(g,d); n+=1
        r=core.apply(st,core.Action(act.id,act.label,act.kind)); assert r.ok,(r.reason,act)
        if act.kind=='play': m['plays']+=1
        if act.kind=='declare_attacker':
            m['attacks']+=1; k=len(st.objects[act.source].parts); m[f'parts{min(k,4)}']+=1
        if act.kind=='declare_blocker': m['blocks']+=1
        for e in r.events:
            m['ev_'+e['kind']]+=1
            if keep is not None: keep.append((st.turn,e))
        if st.turn!=lt:
            lt=st.turn; hist.append(st.seats[SEATS[0]].integrity-st.seats[SEATS[1]].integrity)
    return st,m,hist
if __name__=='__main__':
    N=int(sys.argv[1]); D=list(registry._decks()); W=collections.defaultdict(list); T=[]; M=collections.Counter(); first=0; cause=collections.Counter(); lead=[0,0]; t0=time.time()
    for a in D:
        for b in D:
            for i in range(N):
                st,m,h=play(100+i,a,b); w=st.result.winner if st.result else None
                W[a,b].append(1 if w==SEATS[0] else 0 if w else .5); T.append(st.turn); M+=m; first+=w==SEATS[0]; cause[st.result.cause if st.result else 'cap']+=1
                if len(h)>4:
                    x=h[4]
                    if x and w: lead[1]+=1; lead[0]+=(x>0)==(w==SEATS[0])
    G=len(T); print('games',G,'sec',round(time.time()-t0)); print('half-turns median',statistics.median(T),'p10/p90',sorted(T)[G//10],sorted(T)[9*G//10],'first seat wins',round(first/G,3),'cause',cause)
    print('leader on core at half-turn 5 wins',lead)
    print('row=first seat'); 
    for a in D: print(a[5:].ljust(8),[round(sum(W[a,b])/len(W[a,b]),2) for b in D],'overall both seats',round((sum(sum(W[a,b]) for b in D)+sum(len(W[b,a])-sum(W[b,a]) for b in D))/(2*N*len(D)),2))
    print({k:round(v/G,2) for k,v in sorted(M.items())})
