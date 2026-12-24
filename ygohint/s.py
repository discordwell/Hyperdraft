import sys,random,time,json
sys.path.insert(0,'~/wt/hints')
from multiprocessing import Pool
from src.ai.yugioh.bot import think,Mind,HARD
from src.cards.yugioh.core_decks import DECKS
from src.engine import yugioh_core as Y
M=Mind(tries=48,sees=0)
def one(a):
    seed,x,y=a
    A,B=DECKS[x],DECKS[y]
    d=Y.new_duel(((list(A.main),list(A.extra)),(list(B.main),list(B.extra))),seed,seed%2)
    rng=random.Random(seed); obs=[]; done=set(); n=0
    while d.over is None and d.turn<80 and n<3000:
        n+=1
        s=d.ask.seat
        if d.ask.kind=="main":
            for cid in Y.guessable(d,1-s):
                if (cid,d.turn) in done: continue
                done.add((cid,d.turn))
                b=d.spell(cid)
                if any(k=="not" for k,_ in b.seen): continue
                at=max([z for k,z in b.seen if k=="attack"],default=-1); su=max([z for k,z in b.seen if k=="summon"],default=-1)
                obs.append((at,su,"attack" in b.card.answers,"summon" in b.card.answers,not b.card.answers&{"attack","summon"},b.card.name,(x,y)[1-s]))
        Y.take(d,think(d,s,rng,M))
    return x,y,d.turn,d.over and d.over[0],obs
if __name__=="__main__":
    names=list(DECKS); jobs=[(i*7919+j,x,y) for i in range(int(sys.argv[1])) for j,(x,y) in enumerate((x,y) for x in names for y in names if x<y)]
    t=time.time()
    with Pool(8) as p, open('/tmp/ygohint/out.jsonl','w') as f:
        for r in p.imap_unordered(one,jobs):
            f.write(json.dumps(r)+"\n"); f.flush()
            if time.time()-t>170: p.terminate(); break
