import sys,random,time,json
sys.path.insert(0,'~/wt/hints')
from multiprocessing import Pool
from src.ai.minecraft import bot as B
from src.engine import minecraft_core as C
from src.cards.minecraft.world import DECKS
from src.ai.minecraft.bot import plan,LEVELS,known_part
D=list(DECKS)
def one(seed):
    r=random.Random(seed); a,b=D[seed%5],D[(seed//5)%5]
    w=C.new_world((DECKS[a],DECKS[b]),seed); decks=(a,b)
    o=dict(decks=decks,armor=[None,None],sword=[None,None],cave=[0,0],cavebare=[0,0],trips=[0,0],gaps=[None,None],bedhow=[0,0],inside=[0,0],caveTr=[[],[]],oil=0)
    n=0
    while w.over is None and w.turn<80:
        s=w.me; t=w.turn; line=plan(w,s,LEVELS['regular'],r)
        for act in line:
            if act not in C.legal(w): break
            if act[0]=='play':
                nm=w.names[act[1]]
                if nm=='Diamond Armor' and o['armor'][s] is None:o['armor'][s]=t
                if nm=='Diamond Sword' and o['sword'][s] is None:o['sword'][s]=t
            if act[0]=='mine': o['caveTr'][s].append(act[1])
            if act[0]=='end':
                st=w.seats[s]
                o['trips'][s]+=1
                if st.out==2:
                    o['cave'][s]+=1
                    if not any(m.owner==s and not m.tired and (m.lane==2 or 'sentinel' in m.card.keys) for m in C.mobs(w) if m.lane is not None):o['cavebare'][s]+=1
                if t==2+s:  # end of second turn
                    c=w.copy(); c.turn=4; c.fog=0
                    o['gaps'][s]=sum(1 for q in range(9) if not c.grid[s][q] and not C.square_lit(c,s,q))
            w.log=[]; C.apply(w,act); n+=1
            if w.over is not None or w.me!=s or w.ask: 
                if w.over is not None or w.me!=s: break
    o.update(over=w.over,turn=w.turn,cause=w.cause,deaths=[s.deaths for s in w.seats],nobed=[C.bed(w,i) is None and w.seats[i].deaths==0 for i in (0,1)])
    return o
if __name__=='__main__':
    t0=time.time();out=[]
    with Pool(4) as p:
        for o in p.imap_unordered(one,range(int(sys.argv[1]),int(sys.argv[1])+int(sys.argv[2]))):
            out.append(o)
            if time.time()-t0>150: p.terminate();break
    json.dump(out,open('/tmp/mch/out.json','w'))
    print(len(out),time.time()-t0)
