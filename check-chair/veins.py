import os,sys,random; os.environ["HYPERDRAFT_STRICT"]="0"; sys.path.insert(0,os.getcwd())
import logging; logging.disable(logging.CRITICAL)
from src.table.game import Setup, table_game
from src.table.match import Match
from src.ai.core.fork import fork
from src.ai.mtg import port as P
import collections, time
rules=table_game("mtg"); decks=[d.id for d in rules.decks()]; t0=time.time(); hits=collections.Counter(); shown=0; seed=int(sys.argv[1])
class Attacker:
    def __init__(s,x): s.r=random.Random(x)
    def decide(s,g,d,p):
        L=[a for a in p.legal(g,d) if not a.disabled_reason]
        if d.kind=="attack": return max(L,key=lambda a:len(a.attackers))
        N=[a for a in L if a.id!="pass"]; return s.r.choice(N or L)
while time.time()-t0<float(sys.argv[2]):
    seed+=1; rng=random.Random(seed); a,b=rng.choice(decks),rng.choice(decks); you=rng.randrange(2)
    m=Match("0"*16,Setup("mtg",(a,b),you,"regular",seed)); m.bots={k:Attacker(seed) for k in m.bots}
    while m.ended is None and time.time()-t0<float(sys.argv[2]) and len(m.moves)<400:
        if m.bot_to_move: m.foe_step(); continue
        L=[x for x in m.legal() if not x.disabled_reason]; ask=m.ask(); base=P.MTGPort.decision(rules.hand,m.game).kind
        if ask=="block":
            for x in L:
                if x.id.split(":")[0] in("guard","unguard","go","hold","stop","pass"): continue
                r=m._port(m.you).apply(fork(m.game),x); hits[(base,x.kind,"ok" if r.ok else "REFUSED")]+=1
                if not r.ok and shown<4:
                    shown+=1; ref=m.act(x.id); print("seed",seed,(a,b),"you",you,"after",len(m.moves),"base",base,"|",x.label[:90],"| act() says:",ref,flush=True)
        keep=[x for x in L if x.id.split(":")[0]!="go"] if rng.random()<.5 and ask=="main" else L
        m.act(rng.choice(keep or L).id)
print("seeds to",seed,"moves offered beside the blocks:",dict(hits))
