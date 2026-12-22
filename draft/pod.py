"""Draft whole pods by bots; play every seat against every other. Usage: pod.py seed0 seed1 size take level [out]"""
import sys,random,time,json,collections
sys.path.insert(0,'~/wt/draft')
from src.engine import draft_core as D
from src.cards.cube import CUBE
from src.ai.draft.drafter import *
from src.ai.draft.bot import Player
def packs(seed,size,seats=4,rounds=3):
    r=random.Random(seed); c=list(CUBE); r.shuffle(c); n=seats*rounds
    # evenly by colour: deal each colour's cards round the packs
    c=c[:]; key={k:[] for k in ('W','U','B','R','G','+','-')}
    for x in c:
        k=COLOURS[x]; key[k if len(k)==1 else '-' if not k else '+'].append(x)
    out=[[] for _ in range(n)]; want=n*size; tot=len(c); picked=[]
    for k,v in key.items(): picked+=v[:round(len(v)*want/tot)]
    left=[x for x in c if x not in set(picked)]
    while len(picked)<want: picked.append(left.pop())
    picked=picked[:want]
    for i,x in enumerate(picked): out[i%n].append(x)
    r.shuffle(out)
    return out
def pod(seed,size,take):
    ps=packs(seed,size); ds=[Drafter(seed*10+i) for i in range(4)]; total=size*3
    for rd in range(3):
        four=[list(p) for p in ps[rd*4:rd*4+4]]; n=0
        while any(four):
            for i,d in enumerate(ds):
                pk=four[(i+(n if rd%2 else -n))%4]
                for x in d.choose(pk,take,len(d.pool)/ (total/4*4/4) if 0 else len(d.pool)/(size*3),n):
                    pk.remove(x); d.take(x)
            n+=1
    return ds
def match(a,b,seed,la,lb):
    g=D.new_game((a,b),seed); ps=[Player(0,la,random.Random(seed*2)),Player(1,lb,random.Random(seed*2+1))]
    n=0
    while g.over is None and g.turn<80:
        g.log=[]; D.apply(g,ps[g.ask.seat].move(g)); n+=1
    return g
if __name__=='__main__':
    a,b,size,take,level=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]),sys.argv[5]
    out=open(sys.argv[6],'a') if len(sys.argv)>6 else None
    pair=collections.Counter(); win=collections.Counter(); t=time.time(); turns=[]; vs=collections.Counter(); worth=[]; played=collections.Counter(); main=collections.Counter()
    for s in range(a,b):
        ds=pod(s,size,take); decks=[]
        for d in ds:
            ch,la,w=best_deck(d.pool); decks.append((ch,la,w)); worth.append(w)
            for n in ch: main[n]+=1
        names=[''.join(la) for _,la,_ in decks]
        if level=='none':
            for nm in names: pair[nm]+=1
            continue
        for i in range(4):
            for j in range(i+1,4):
                x,y=(i,j) if (s+i+j)%2 else (j,i)
                g=match(whole(*decks[x][:2]),whole(*decks[y][:2]),s*100+i*10+j,level,level)
                turns.append(g.turn); pair[names[x]]+=1; pair[names[y]]+=1
                if g.over in (0,1): win[names[(x,y)[g.over]]]+=1; vs[names[(x,y)[g.over]],names[(y,x)[g.over]]]+=1
                if out: out.write(json.dumps([s,names[x],names[y],g.over,g.turn,decks[x][0],decks[y][0]])+'\n'); out.flush()
    print('deck worth mean %.1f min %.1f'%(sum(worth)/len(worth),min(worth)), 'never main:',[n for n in CUBE if n not in main])
    for p,n in sorted(pair.items()): print(p,n,round(100*win[p]/n) if n else '',end=' | ')
    if turns: print('\nturns',sum(turns)/len(turns),'first seat?', round(time.time()-t,1),'s',len(turns),'matches')
