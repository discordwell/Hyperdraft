import sys; sys.argv=['x']+sys.argv[1:]
import os; os.chdir('~/wt/kin-balance'); sys.path.insert(0,'/tmp/kinb')
from kinlab import *
def show(st):
    for i,s in enumerate(st.sides):
        def one(b): return f"{b.form.name} {C.left(st,b)}/{C.health(st,b)} [{' '.join('M' if x=='moon' else x[0].upper() for x in b.lights)}]"+(f" {'+'.join(b.gifts)}" if b.gifts else '')+(' zz' if b.asleep else '')+(f' burn{b.burn}' if b.burn else '')
        print(f"    {'AB'[i]} candles {s.candles} hand {len(s.hand)} deck {len(s.deck)} | {one(s.front) if s.front else '--'} | "+'; '.join(map(one,s.bench))+(f" | ghosts {', '.join(g[1].name for g in s.ghosts)}" if s.ghosts else ''))
def watch(d0,d1,seed,a='hard',b='hard'):
    st=C.new_state(BOOK,(DECKS[d0].cards,DECKS[d1].cards),seed); bots=(mk(a,0,seed*2),mk(b,1,seed*2+1)); t=0; g=P.KindlingGame(st)
    while C.to_move(st) is not None:
        if st.turn!=t and st.phase!='open': t=st.turn; print(f"-- turn {t} ({'AB'[st.active]} {(d0,d1)[st.active]})"); show(st); print('    hand:',', '.join(c.name for _,c in st.sides[st.active].hand))
        w=C.to_move(st)[0]; m=bots[w](st); print('  ','AB'[w],P.words(st,m)); c=[s.candles for s in st.sides]; C.do(st,m)
        for i in (0,1):
            if st.sides[i].candles!=c[i]: print('         ','AB'[i],'candles',c[i],'->',st.sides[i].candles)
    print('winner','AB'[st.winner],st.cause)
if __name__=='__main__': watch(sys.argv[1],sys.argv[2],int(sys.argv[3]),*sys.argv[4:6])
