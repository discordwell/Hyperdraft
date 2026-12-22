"""real bots at the real table: python sweep.py game n seed0 [person: random|bot] [wallmax]"""
import os, sys, time, json, random, traceback
os.environ["HYPERDRAFT_STRICT"]="0"
sys.path.insert(0, os.getcwd())
import logging; logging.disable(logging.CRITICAL)
from src.table.game import Setup, table_game
from src.table.match import Match
game, n, s0, person = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
wall = float(sys.argv[5]) if len(sys.argv)>5 else 300
rules = table_game(game); decks=[d.id for d in rules.decks()]
t00=time.time(); out={"game":game,"person":person,"matches":0,"ended":0,"faults":[],"bars":[],"refused":[],"replay":[],"exc":[],"slow":{}, "times":{"hard":[],"regular":[]},"turns":{"hard":[],"regular":[]}}
real_bar=Match._bar
cur={}
def bar(self, mid):
    out["bars"].append((cur["seed"],cur["who"],mid,len(self.moves),list(self.setup.decks),self.setup.level)); real_bar(self, mid)
Match._bar=bar
for k in range(n):
    if time.time()-t00>wall: break
    seed=s0+k; rng=random.Random(seed); level=("hard","regular")[seed%2]
    for _ in range(200):
        a,b=rng.choice(decks),rng.choice(decks)
        sa,sb=rules.seat_for(a),rules.seat_for(b)
        if sa in (None,0) and sb in (None,1): break
    you=rng.randrange(2); cur.update(seed=seed,who="setup")
    try:
        m=Match("0"*16, Setup(game,(a,b),you,level,seed))
        me = rules.bot(m.you,(a,b)[you],"regular",seed+7) if person=="bot" else None
        out["matches"]+=1
        steps=0; turn=0.0
        while m.ended is None and steps<1500 and time.time()-t00<wall*1.5:
            steps+=1
            if m.bot_to_move:
                cur["who"]="bot"; kind=m.rules.port.decision(m.game).kind; nf=len(m.faults)
                t=time.perf_counter(); m.foe_step(); dt=time.perf_counter()-t
                turn+=dt; out["times"][level].append(round(dt*1000))
                if dt>(3.3 if level=="hard" else 1.3): out["slow"].setdefault(level,[]).append((round(dt,2),kind,seed,len(m.moves)))
            else:
                if turn: out["turns"][level].append(round(turn*1000)); turn=0.0
                cur["who"]="person"
                mv=[x for x in m.legal() if not x.disabled_reason]
                pick=None
                if me is not None:
                    try:
                        d=m.rules.port.decision(m.game); c=me.decide(m.game,d,m.rules.port); pick=next((x for x in mv if x.id==c.id),None)
                    except Exception: out["exc"].append((seed,"me",traceback.format_exc()[-500:])); 
                pick=pick or rng.choice(mv)
                r=m.act(pick.id)
                if r: out["refused"].append((seed,pick.label,r,len(m.moves)))
        out["ended"]+= m.ended is not None
        if m.faults: out["faults"].append((seed,a,b,you,level,[(f["where"],f["after"],f["trace"][-700:]) for f in m.faults][:3], m.broke))
        try:
            r=Match.replay(m.id,m.setup,m.log)
            if r.board()!=m.board(): out["replay"].append((seed,"board differs"))
        except Exception as e: out["replay"].append((seed,a,b,you,level,repr(e)[:300]))
    except Exception:
        out["exc"].append((seed,a,b,you,level,traceback.format_exc()[-900:]))
def q(v): 
    v=sorted(v); return None if not v else {"n":len(v),"p50":v[len(v)//2],"p95":v[int(len(v)*.95)],"max":v[-1]}
out["times"]={k:q(v) for k,v in out["times"].items()}; out["turns"]={k:q(v) for k,v in out["turns"].items()}
for k,v in out["slow"].items(): v.sort(reverse=True); out["slow"][k]=(len(v),v[:4])
out["wall"]=round(time.time()-t00)
print(json.dumps(out,indent=1,default=str))
