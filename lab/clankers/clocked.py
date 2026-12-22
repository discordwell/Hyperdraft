"""LAB=x python clocked.py N [-p 4]   Hard with the table's clock on: the longest move, Mirth against each"""
import lab,sys,time,random,multiprocessing as mp
from lab import C,B
def one(k):
    D=list(C.decks()); dd=('mirth',D[k%4]) if k%2 else (D[k%4],'mirth'); s=C.new_game(40000+k,*dd); s.log=None; b=[lab.level('hard')(q,random.Random(k)) for q in C.SEATS]; top=(0,)
    for x in b: x.clock=time.monotonic
    while (w:=C.to_move(s)) is not None:
        t=time.monotonic(); m=b[w[0]].move(s); dt=time.monotonic()-t
        if dt>top[0]: top=(round(dt,2),s.turn,w[1],len(s.seats[0].floor),len(s.seats[1].floor))
        C.do(s,m)
    return top
if __name__=='__main__':
    p=int(lab.opt('-p','4'))
    with mp.Pool(p) as pool: R=sorted(pool.map(one,range(int(sys.argv[1]))),reverse=True)
    print(R[:8],R[len(R)//2])
