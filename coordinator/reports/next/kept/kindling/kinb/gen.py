"""gen.py SPEC N OUT: self-play, a row for each turn's start: features of both sides and who won. Deals from random decks."""
from kinlab import *
from src.ai.kindling import judge as J
def feats(st,me):
    """per side dict of raw facts; mover = st.active"""
    out={}
    for tag,i in (('m',me),('f',1-me)):
        s=st.sides[i]; f=out
        f[tag+f'c{max(0,min(6,s.candles))}']=1
        f[tag+'hand']=min(len(s.hand),10); f[tag+'hand4']=min(len(s.hand),4)
        d=len(s.deck); f[tag+'deck']=d
        for k in (0,3,7,12): 
            if d<=k: f[tag+f'd{k}']=1
        f[tag+'ghosts']=min(4,len(s.ghosts)); f[tag+'glights']=sum(g[1].size for g in s.ghosts)
        f[tag+'bench']=len(s.bench)
        if not s.bench: f[tag+'nobench']=1
        if s.front is None: f[tag+'nofront']=1
        for b in s.beings():
            full,now=C.health(st,b),C.left(st,b); z=b.form.size; n=len(b.lights); fr='F' if b is s.front else 'B'
            for a,v in ((f'{fr}size{z}',1),(f'{fr}left{z}',now/full),('lights',min(n,4)),('more',max(0,n-4)),('gifts',len(b.gifts)),('burn',min(b.burn,3)),('asleep',int(b.asleep)),(f'form_{b.form.id}',1),(f'left_{b.form.id}',now/full)):
                f[tag+a]=f.get(tag+a,0)+v
            g=C.forms(st,b)
            if g:
                near=min(C.missing(b.lights,x.needs) for x in g); f[tag+f'near{z}_{min(near,2)}']=f.get(tag+f'near{z}_{min(near,2)}',0)+1
            cost=min((a.cost for a in b.form.attacks),default=9)
            if fr=='F' and n<cost: f[tag+'cannot']=1
    # blows: what each front could do to the other
    a,b=J.reach(st,me),J.reach(st,1-me)
    for tag,i,n in (('m',me,a),('f',1-me,b)):
        t=st.sides[1-i].front
        if t is None: out[tag+'open']=1
        else:
            now=C.left(st,t); z=t.form.size
            if n>=now:
                out[tag+f'fells{z}']=1
                if max(1,z-C.own(st,t,'dim'))>=st.sides[1-i].candles: out[tag+'wins']=1
            else: out[tag+'dent']=n/max(1,now)*z
    return out
def one(job):
    d0,d1,seed,spec=job; st=C.new_state(BOOK,(DECKS[d0].cards,DECKS[d1].cards),seed); bots=(mk(spec,0,seed*2),mk(spec,1,seed*2+1)); rows=[]; t=0
    while st.winner is None and st.turn<140:
        w,kind=C.to_move(st)
        if kind=='main' and st.turn!=t: t=st.turn; rows.append((w,feats(st,w),round(J.judge(st,w),2)))
        C.do(st,bots[w].__call__(st))
    return dict(d=[d0,d1],seed=seed,won=st.winner,rows=rows,cause=st.cause)
if __name__=='__main__':
    ds=list(DECKS); n=int(sys.argv[2]); rng=random.Random(SEED)
    t0=time.time()
    with Pool(PROCS) as p, open(sys.argv[3],'w') as f:
        for r in p.imap_unordered(one,[(rng.choice(ds),rng.choice(ds),SEED*1000+i,sys.argv[1]) for i in range(n)],chunksize=4): f.write(json.dumps(r)+'\n')
    print(n,'matches',round(time.time()-t0),'s')
