"""LAB=x python regret.py N TRIES LEVEL   for N random main-phase positions of Hard v Hard: the found plans and how each fares played on"""
import lab,sys,random,math,statistics as st,multiprocessing as mp
from lab import C,B
from src.ai.clankers.port import position,deal_hidden
def one(a):
    seed,x,y,tries,spec=a; mk=lab.level(spec); bots=[mk(q,random.Random(seed+i)) for i,q in enumerate(C.SEATS)]; s=C.new_game(seed,x,y); s.log=None; rng=random.Random(seed); stop=rng.randrange(3,12)
    while (w:=C.to_move(s)) is not None:
        if s.turn==stop and w[1]=='main': break
        C.do(s,bots[w[0]].move(s))
    else: return None
    me=w[0]; b=mk(C.SEATS[me],random.Random(1)); found=b._plans(b._dealt(s)); first=b._dealt(s); out=[]; met=set()
    for n,moves in found:
        t=C.clone(first); b._play(t,moves); k=position(t)
        if k in met: continue
        met.add(k); out.append([n,moves,[]])
        if len(out)==10: break
    for k in range(tries):
        d=C.clone(s); deal_hidden(d,me,rng)
        for o in out:
            t=C.clone(d); b._play(t,o[1]); o[2].append(B.play_on(t,me,random.Random(k),999,B.QUICKER))
    names=lambda m:' / '.join(C.label(s,B.parse(z)) if B.parse(z) in C.moves(s) else z for z in m)
    return seed,s.turn,(x,y),len(found),[(round(n,1),names(m),st.mean(r)) for n,m,r in out],[[a-b for a,b in zip(o[2],out[0][2])] for o in out]
if __name__=='__main__':
    DD=tuple(lab.opt("-d").split(",")) if "-d" in sys.argv else None
    N,T,spec=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3]; D=list(C.decks()); v='-v' in sys.argv
    with mp.Pool(4) as p:
        reg=[];cnt=[];spread=[]
        for r in p.imap_unordered(one,[(9000+k,*(DD or (D[k%4],D[k//4%4])),T,spec) for k in range(N)]):
            if r is None: continue
            seed,turn,dd,nf,outs,diff=r; m=[o[2] for o in outs]; reg.append(max(m)-m[0]); cnt.append(len(outs)); spread.append(max(m)-min(m))
            if v:
                print(f'-- {seed} turn {turn} {dd} found {nf}')
                for o in outs: print('  ',o[0],f'{o[2]:.2f}',o[1][:230])
        print('positions',len(reg),'plans',st.mean(cnt),'best less first',round(st.mean(reg),3),'spread',round(st.mean(spread),3))
