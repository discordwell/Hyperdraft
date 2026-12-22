import sys; sys.path.insert(0,'/tmp/kin3'); from habit import *
from src.ai.kindling.quick import pick,chance
def start():
    s=at(4)
    for id in ['feed:b39:b33','grow:b33:jack']: C.do(s,next(m for m in C.moves(s) if P.move_id(m)==id))
    return s
def one(a):
    lay,seed=a; w=start()
    if lay: C.do(w,C.Move('lay','b18'))
    P.redeal(w,1,random.Random(seed)); e='turns=40,deals=4,again=20,tidy=0'; bots=[mk(e,0,seed),mk(e,1,seed+1)]
    C.do(w,next(m for m in C.moves(w) if m.kind=='attack'))
    while w.winner is None: C.do(w,bots[C.to_move(w)[0]].move(w))
    return w.winner==1
if __name__=='__main__':
    s=start(); print('front',s.sides[1].front.form.name,'bench',[b.form.name for b in s.sides[1].bench],'hand',[c.name for _,c in s.sides[1].hand],'candles',[x.candles for x in s.sides]); f=s.sides[0]; print('their front',f.front.form.name,C.left(s,f.front),f.front.lights,'bench',[b.form.name for b in f.bench])
    for lay in (0,1):
        n=collections.Counter(); v=0
        for seed in range(150):
            w=s.copy(); rng=random.Random(seed); P.redeal(w,1,rng)
            if lay: C.do(w,C.Move('lay','b18'))
            C.do(w,next(m for m in C.moves(w) if m.kind=='attack')); l=[]; last=w.turn+2
            while w.winner is None and w.turn<last:
                m=pick(w,rng); l.append(('foe ' if C.to_move(w)[0]==0 else 'me ')+m.kind+(' '+C.BOOK.cards[m.form].name if False else '')+(' '+(next((b.form.name for q in w.sides for b in q.beings() if b.id==m.source),'')) if m.kind in('promote','attack','step') else '')); C.do(w,m)
            v+=chance(w,1); n[(w.winner,w.sides[0].candles,w.sides[1].candles)]+=1
            if seed<3: print('   ',l,'chance %.2f'%chance(w,1))
        print('laid' if lay else 'kept','value %.3f'%(v/150),n.most_common(6))
    with Pool(3) as p:
        for lay in (0,1): r=p.map(one,[(lay,3000+2*i) for i in range(150)]); print('played on by the bots to the end,','laid' if lay else 'kept',sum(r),'of',len(r),flush=True)
