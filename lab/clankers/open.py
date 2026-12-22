"""LAB=x python open.py LEVEL N OUT [-p 4]    matches in which each seat keeps a random part of its opening hand"""
import lab,sys,json,random,multiprocessing as mp,time
from lab import C
def one(a):
    k,spec=a; r=random.Random(k*7+1); D=list(C.decks()); dd=(r.choice(D),r.choice(D)); s=C.new_game(3000000+k,*dd); s.log=None; bots=[lab.level(spec)(q,random.Random(k+i)) for i,q in enumerate(C.SEATS)]; rec=[]
    for i in (0,1):
        p=r.choice((.2,.5,.8)); hand=list(s.seats[i].hand); keep=[]; back=[]
        for x in hand:
            if r.random()<p: C.do(s,('back under',x)); back.append(s.names[x].name)
            else: keep.append(s.names[x].name)
        C.do(s,('keep',)); rec.append((keep,back))
    while (w:=C.to_move(s)) is not None: C.do(s,bots[w[0]].move(s))
    return dict(decks=dd,rec=rec,win=.5 if s.winner is None else float(s.winner==0))
if __name__=='__main__':
    p=int(lab.opt('-p','4')); off=int(lab.opt('-s','0')); spec,N,out=sys.argv[1:4]; t0=time.time()
    with mp.Pool(p) as pool, open(out,'w') as f:
        for r in pool.imap_unordered(one,[(off+k,spec) for k in range(int(N))],chunksize=16): f.write(json.dumps(r)+'\n')
    print(N,round(time.time()-t0),'s')
