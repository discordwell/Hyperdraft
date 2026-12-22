"""LAB=x python bregret.py N TRIES LEVEL [-v]   how far Hard's blocks are from the best of all ways to block, played on to the end"""
import lab,sys,random,itertools,statistics as st,multiprocessing as mp
from lab import C,B
from src.ai.clankers.port import deal_hidden
def one(a):
    seed,x,y,tries,spec=a; mk=lab.level(spec); bots=[mk(q,random.Random(seed+i)) for i,q in enumerate(C.SEATS)]; s=C.new_game(seed,x,y); s.log=None; rng=random.Random(seed); stop=rng.randrange(3,12)
    while (w:=C.to_move(s)) is not None:
        if s.turn>=stop and w[1]=='block': break
        C.do(s,bots[w[0]].move(s))
    else: return None
    me=w[0]; t=C.clone(s); chosen=[]
    while C.to_move(t)==w:
        m=bots[me].move(t); chosen.append(m)
        C.do(t,m)
        if m[0]=='hold': break
    cho=tuple(sorted((m[1],m[2]) for m in chosen if m[0]=='block'))
    # all ways: each blocker nothing or one attacker, no attacker twice
    can={}
    for m in C.moves(s):
        if m[0]=='block': can.setdefault(m[1],[]).append(m[2])
    ways=[()]
    for b,xs in can.items(): ways+=[w0+((b,x),) for w0 in ways for x in xs if x not in [q[1] for q in w0]]
    ways=[tuple(sorted(w0)) for w0 in ways]; 
    if len(ways)<2: return None
    n=len(ways)
    opts={tuple(sorted(tuple(z.split()[1:]) for z in mv if z.startswith('block'))) for _,mv in bots[me]._blocks(s)}
    ways=list(dict.fromkeys([cho,*opts,*rng.sample(ways,min(len(ways),12))]))[:16]
    out={w0:[] for w0 in ways}
    for k in range(tries):
        d=C.clone(s); deal_hidden(d,me,rng)
        for w0 in ways:
            t=C.clone(d)
            for b,x in w0:C.do(t,('block',b,x))
            if C.to_move(t) and C.to_move(t)[1]=='block': C.do(t,('hold',))
            out[w0].append(B.play_on(t,me,random.Random(k),999,B.QUICKER))
    m={w0:st.mean(v) for w0,v in out.items()}; best=max(m,key=m.get); bo=max((w0 for w0 in m if w0 in opts),key=m.get,default=cho)
    say=lambda w0:'; '.join(f"{C.named(s,b)} v {C.named(s,x)}" for b,x in w0) or 'nothing'
    return seed,s.turn,(x,y),n,m[cho],m[best],m[bo],say(cho),say(best),me,[q.life for q in s.seats],[C.label(s,('send',x)) if 0 else f"{C.named(s,x)} {C.power(s,1-me,C.find(s,x)[1])}" for x in s.sent],[f"{C.named(s,r.id)} {C.power(s,me,r)}/{C.body(r)}" for r in s.seats[me].floor]
if __name__=='__main__':
    p=int(lab.opt('-p','3')); v='-v' in sys.argv; N,T,spec=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3]; D=list(C.decks())
    with mp.Pool(p) as pool:
        R=[r for r in pool.imap_unordered(one,[(9000+k,D[k%4],D[k//4%4],T,spec) for k in range(N)]) if r]
    R.sort(key=lambda r:r[4]-r[5]); print(len(R),'block positions, ways',st.mean(r[3] for r in R),'best less chosen',round(st.mean(r[5]-r[4] for r in R),3),'best option less chosen',round(st.mean(r[6]-r[4] for r in R),3))
    if v:
        for r in R[:25]: print(r[0],'turn',r[1],r[2],'me',r[9],'life',r[10],f'chosen {r[4]:.2f} best {r[5]:.2f} best option {r[6]:.2f}\n    sent',r[11],'\n    mine',r[12],'\n    chose:',r[7],'\n    best :',r[8])
