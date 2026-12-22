"""dbg.py d0 d1 seed turn spec spec : the position at the first main decision of that turn, and its ranked lines"""
from kinlab import *
d0,d1,seed,turn,a,b=sys.argv[1:7]; seed=int(seed); turn=int(turn)
st=C.new_state(BOOK,(DECKS[d0].cards,DECKS[d1].cards),seed); bots=(mk(a,0,seed*2),mk(b,1,seed*2+1))
while C.to_move(st) is not None:
    w,k=C.to_move(st)
    if st.turn==turn and k=='main': break
    C.do(st,bots[w](st))
rng=random.Random(5); bot=B.Bot(P.SEATS[w],B.HARD,rng); R=bot.ranked(st,3)
for line,v in R[:8]: 
    s=st.copy(); out=[]
    for m in line:
        try: out.append(P.words(s,m)); C.do(s,m)
        except Exception as e: out.append(f'?{e}'); break
    print(round(v,3),' | '.join(out)[:330])
top=R[0][0]
seeds=range(300)
def val(l): 
    x=[bot._fares(st,w,l,s) for s in seeds]; return sum(x)/len(x)
print('top over 300 deals',round(val(top),3)); 
for end in [m for m in C.moves(st) if m.kind in('attack','end')]: print(P.words(st,end),round(val((end,)),3))
