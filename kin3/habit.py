import sys,time,collections; sys.path.insert(0,'/tmp/kin3')
import lab; from lab import *
from stranger import log
OLD=mod('/tmp/kin3/old_bot.py')
def at(candles):
    st=C.new_state(BOOK,tuple(DECKS[d].cards for d in ("fen","tent")),248889810)
    for id in log[:log.index("feed:b39:b9")]: C.do(st,{P.move_id(x):x for x in C.moves(st)}[id])
    st.sides[0].candles=candles; return st
def one(a):
    seed,candles,deals=a; st=at(candles); s=st.copy()
    b=OLD.Bot('p2',dataclasses.replace(OLD.HARD,**deals),random.Random(seed)); line=[]
    while s.winner is None and C.to_move(s)[0]==1 and s.turn==st.turn:
        m=b.move(s); line.append(m); C.do(s,m)
    return s.winner==1,sum(m.kind=='lay' for m in line),sum(c.kind=='kin' for _,c in s.sides[1].hand),len(s.sides[1].hand),len(s.sides[1].beings()),[P.move_id(m) for m in line]
if __name__=='__main__':
    with Pool(PROCS) as p:
        for candles in (3,4,6):
            for deals in ({},{'deals':1,'tidy':1}):
                r=p.map(one,[(s,candles,deals) for s in range(60)])
                print('their candles',candles,deals or 'as it is','wins',sum(x[0] for x in r),'| of those that do not win: laid',collections.Counter(x[1] for x in r if not x[0]),'creatures kept in hand',collections.Counter(x[2] for x in r if not x[0]),'creatures on the table',collections.Counter(x[4] for x in r if not x[0]),flush=True)
                for x in r[:4]: print('   ',x[5])
