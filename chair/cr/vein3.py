import os,sys,random; os.environ["HYPERDRAFT_STRICT"]="0"; sys.path.insert(0,os.getcwd())
import logging; logging.disable(logging.CRITICAL)
from src.table.game import Setup, table_game
from src.table.match import Match
from src.ai.core.fork import fork
from src.ai.mtg import port as P
import collections, time, json
rules=table_game("mtg"); decks=[d.id for d in rules.decks()]; t0=time.time(); hits=collections.Counter(); asks=collections.Counter(); shown=0; seed=int(sys.argv[1]); left=float(sys.argv[2])
while time.time()-t0<left:
    seed+=1; rng=random.Random(seed); a,b=rng.choice(decks),rng.choice(decks); you=rng.randrange(2)
    m=Match("0"*16,Setup("mtg",(a,b),you,"regular",seed)); me=rules.bot(m.you,(a,b)[you],"regular",seed)
    while m.ended is None and time.time()-t0<left:
        if m.bot_to_move: m.foe_step(); continue
        L=[x for x in m.legal() if not x.disabled_reason]; ask=m.ask(); base=P.MTGPort.decision(rules.hand,m.game).kind; asks[ask,base]+=1
        if ask=="block":
            for x in L:
                if x.id.split(":")[0] in("guard","unguard","go","hold","stop","pass"): continue
                r=m._port(m.you).apply(fork(m.game),x); hits[(base,x.kind,"ok" if r.ok else "REFUSED")]+=1
                if not r.ok and shown<4 and x.kind!="mana":
                    shown+=1; ref=m.act(x.id); print("seed",seed,(a,b),"you",you,"after",len(m.moves),"base",base,"|",x.label[:110],"| act() says:",ref,flush=True)
                    json.dump(dict(seed=seed,decks=(a,b),you=you,log=m.log,id=x.id,label=x.label),open(f"/tmp/chair/cr/vein-{seed}.json","w"))
        c=me.decide(m.game,m.rules.port.decision(m.game),m.rules.port) if m.board()['ask'] is None or m.board()['ask']['kind']!='divide' else rng.choice(L)
        m.act(next((x.id for x in L if x.id==c.id),None) or rng.choice([x for x in L if x.kind!="mana"] or L).id)
print("seeds to",seed,"moves offered beside the blocks:",dict(hits),"asked",dict(asks))
