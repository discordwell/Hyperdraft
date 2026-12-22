"""duel.py OUT SECONDS WORKER/OF BOTX BOTY : BOTX against BOTY, same deals from both seats, over all pairings (mirrors too).
A bot is  key=value,...  of Effort, plus w=FILE (weights)"""
import sys,time,json,itertools,random; sys.path.insert(0,__import__('os').environ.get('PKM_SRC','~/wt/pokemon'))
import contextlib,io
with contextlib.redirect_stdout(io.StringIO()):
    from src.ai.pokemon import registry as R
from src.ai.core.seeds import seed_for, bot_rng
from src.ai.pokemon.port import PORT
from src.ai.pokemon.bot import Bot, EFFORTS
from src.ai.pokemon.search import Effort
from src.ai.pokemon.value import Value, first_weights
from src.cards.pokemon.printed.decks import DECKS
out,secs,share,x,y=sys.argv[1:6]
def make(s):
    kw=dict(worlds=2,width=5,nodes=250,ends=2,reply_width=2,reply_nodes=60); v=None
    for p in s.split(','):
        if not p or p=='quick': continue
        if p in EFFORTS: kw=dict(vars(EFFORTS[p])); continue
        k,z=p.split('=')
        if k=='w': v=Value(json.load(open(z)) if z!='first' else first_weights())
        else: kw[k]=int(z)
    v=v or Value(); return lambda seed:(lambda s:Bot(s,'hard',bot_rng(seed),v,Effort(**kw)))
X,Y=make(x),make(y); N=list(DECKS); P=[(a,b) for a in N for b in N]; random.Random(3).shuffle(P)
k,of=map(int,share.split('/')); t0=time.time(); f=open(out,'a'); i=k
while time.time()-t0<float(secs):
    a,b=P[(i//2)%len(P)]; seed=seed_for(11,'duel',i//2); flip=i%2; i+=of
    A,B=(Y,X) if flip else (X,Y)
    T=time.process_time(); m=R.build_match(seed,a,b,A(seed),B(seed+1)); g=m.game; spent=[0,0]
    while (d:=PORT.decision(g)) is not None and g.turn<150:
        t=time.process_time(); act=m.bots[d.seat].decide(g,d,PORT); spent[(d.seat=='p2')^flip]+=time.process_time()-t; PORT.apply(g,act)
    w=.5 if g.winner is None else float((g.winner==0)!=bool(flip))
    f.write(json.dumps({'a':a,'b':b,'x':a if not flip else b,'won':w,'s':spent,'turns':g.turn})+'\n'); f.flush()
