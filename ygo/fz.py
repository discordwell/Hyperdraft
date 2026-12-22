import random,sys,itertools,time,traceback,pickle
from src.engine import yugioh_core as Y
from src.ai.yugioh import sense
from src.cards.yugioh.core_decks import DECKS
D=list(DECKS); n=0; bad=0; t=time.time(); g=int(sys.argv[1])
while time.time()-t<float(sys.argv[2]) and bad<3:
    g+=1; r=random.Random(g); a,b=r.sample(D,2)
    d=Y.new_duel(((DECKS[a].main,DECKS[a].extra),(DECKS[b].main,DECKS[b].extra)),g); d.silent=frozenset((0,1))
    while d.over is None and d.turn<60:
        s=d.ask.seat
        for k in range(3):
            w=d.copy(); w.plain=True; Y.redeal(w,s,r,sense.guess); w0=w.copy(); st=r.getstate(); n+=1
            try:
                for i in range(200):
                    if w.over is not None or w.turn>=d.turn+2: break
                    last=(w.ask, w.ask.seat); m=sense.quick(w,r) if r.random()<.8 else r.choice(w.ask.moves if w.ask.kind!='main' else Y.moves(w)); Y.take(w,m)
            except Exception as e:
                bad+=1; print(a,b,g,'turn',d.turn,'ask',d.ask.kind,s,repr(e), 'move',m, w.name.get(m[1]),'seat',last[1],'owner',w.owner.get(m[1]),'root moves',[(x,d.name.get(x[1])) for x in Y.moves(d)][:6]); print('hands root',[[d.name[c]+':'+c for c in h] for h in d.hand]); print('w0',[[w0.name[c]+':'+c for c in h] for h in w0.hand]); print('todo',d.todo,'chain',d.chain); break
        if bad>=3: break
        Y.take(d,sense.quick(d,r) if r.random()<.6 else (lambda l:r.choice([m for m in l if m[0]=='guess'] or l))(Y.moves(d)))
print('worlds',n,'bad',bad)
