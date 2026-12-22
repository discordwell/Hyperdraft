"""exp.py OUT SECONDS WORKER/OF PAIRS EFFORT [CHANGES-JSON] [WEIGHTS]: matches of one bot over pairings, one JSON line each.
PAIRS: all | A | A:B,C:D ; EFFORT: regular|quick|hard ; CHANGES: {"Deck":{"Card":n}}"""
import sys,time,json,itertools; sys.path.insert(0,__import__('os').environ.get('PKM_SRC','~/wt/pokemon'))
import contextlib,io
with contextlib.redirect_stdout(io.StringIO()):
    from src.ai.pokemon import registry as R
    from src.cards.pokemon.printed import decks as D
from src.ai.core.seeds import seed_for, bot_rng
from src.ai.pokemon.port import PORT, SEATS
from src.ai.pokemon.bot import Bot, EFFORTS
from src.ai.pokemon.search import Effort
from src.ai.pokemon.value import Value, first_weights
from collections import Counter
out,secs,share,pairs,eff=sys.argv[1:6]
changes=json.loads(sys.argv[6]) if len(sys.argv)>6 and sys.argv[6] else {}
v=Value(json.load(open(sys.argv[7]))) if len(sys.argv)>7 else Value()
for d,c in changes.items():
    base=dict(D.DECKS.get(d) or D.DECKS[c.pop('from')])
    for k,n in c.items():
        base[k]=n
    D.DECKS[d]={k:n for k,n in base.items() if n}; assert sum(D.DECKS[d].values())==60,(d,sum(D.DECKS[d].values()))
E={**EFFORTS,'quick':Effort(worlds=2,width=5,nodes=250,ends=2,reply_width=2,reply_nodes=60)}[eff]
names=list(D.DECKS)
allp=list(itertools.combinations(names,2))
P=allp if pairs=='all' else [p for p in allp if pairs in p] if ':' not in pairs else [tuple(x.split(':')) for x in pairs.split(',')]
k,of=map(int,share.split('/')); t0=time.time(); f=open(out,'a'); n=0
i=k
while time.time()-t0<float(secs):
    a,b=P[(i//2)%len(P)]; seed=seed_for(7,'exp',i//2)
    if i%2: a,b=b,a   # same deal, seats changed
    i+=of
    t=time.process_time()
    m=R.build_match(seed,a,b,lambda s:Bot(s,'hard',bot_rng(seed),v,E),lambda s:Bot(s,'hard',bot_rng(seed+1),v,E)); g=m.game
    did={'p1':Counter(),'p2':Counter()}; drawn={}
    while (d:=PORT.decision(g)) is not None and g.turn<150:
        a_=m.bots[d.seat].decide(g,d,PORT)
        mv=a_.id.split('|')
        if mv[0] in('play','bench','evolve') : did[d.seat][g.cards[mv[1]].name]+=1
        elif mv[0]=='ability': did[d.seat]['*'+g.face(g.mon(mv[1])).name]+=1
        elif mv[0]=='attack': did[d.seat]['!'+g.attacks(g.seats[SEATS.index(d.seat)].active)[int(mv[1])].name]+=1
        elif mv[0] in('retreat','stadium'): did[d.seat][mv[0]]+=1
        PORT.apply(g,a_)
    f.write(json.dumps({'a':a,'b':b,'won':None if g.winner is None else [a,b][g.winner],'first':[a,b][g.first],'turns':g.turn,'cause':g.cause,'s':round(time.process_time()-t,2),
      'left':[len(s.prizes) for s in g.seats],'did':[did['p1'],did['p2']],'seed':i-of})+'\n'); f.flush()
