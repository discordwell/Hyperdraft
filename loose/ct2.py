import sys,time,random,contextlib,io,statistics as st
sys.path.insert(0,'.')
with contextlib.redirect_stdout(io.StringIO()):
    from src.engine import cat_house as E
    from src.ai.cat_house import bot as B
    from src.cards.cats.house import DECKS
D=list(DECKS.values());T=[];n=0
for g in range(3):
    h=E.deal(tuple((d.head,d.cats) for d in (D[g],D[5-g])),g);r=random.Random(g)
    while h.phase!=E.OVER:
        m=E.legal(h)
        if len(m)>1:
            t=time.perf_counter();f=B.search(h,E.to_move(h),B.LOOKS,r);T.append(time.perf_counter()-t);n+=1;print(n,h.round,h.phase,sum(v[0] for v in f.values()),round(T[-1],3)) if g==0 else None;m=[max(f,key=lambda x:f[x][0])]
        E.play(h,m[0])
print(E.__file__,'Hard without a clock, seconds a move: median %.2f, longest %.2f'%(st.median(T),max(T)))
