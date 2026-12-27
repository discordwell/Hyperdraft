"""LAB=x python gen.py LEVEL N OUT [-p 4] [-s seed]   N matches of LEVEL against itself over all pairings; positions at each turn's start with who won"""
import lab,sys,json,random,multiprocessing as mp,time
from lab import C
from src.ai.clankers import judge as J
def one(a):
    seed,x,y,spec=a; s=C.new_game(seed,x,y); s.log=None; bots=[lab.level(spec)(q,random.Random(seed*3+i)) for i,q in enumerate(C.SEATS)]; rows=[]; turn=0
    while (w:=C.to_move(s)) is not None:
        if s.turn!=turn:
            turn=s.turn; f=J.features(s); f['deck.'+x]=f.get('deck.'+x,0)+1; f['deck.'+y]=f.get('deck.'+y,0)-1; rows.append((turn,f,J.JU.worth(s,0) if hasattr(J,'JU') else 0))
        C.do(s,bots[w[0]].move(s))
    return dict(seed=seed,decks=(x,y),win=.5 if s.winner is None else float(s.winner==0),turn=s.turn,rows=[(t,{k:round(v,3) for k,v in f.items()}) for t,f,_ in rows])
if __name__=='__main__':
    p=int(lab.opt('-p','4')); off=int(lab.opt('-s','0')); spec,N,out=sys.argv[1],int(sys.argv[2]),sys.argv[3]; D=list(C.decks()); t0=time.time()
    jobs=[(off+500000+k,D[k%4],D[k//4%4],spec) for k in range(N)]
    with mp.Pool(p) as pool, open(out,'w') as f:
        for r in pool.imap_unordered(one,jobs,chunksize=8): f.write(json.dumps(r)+'\n')
    print(N,'matches',round(time.time()-t0),'s')
