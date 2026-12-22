from run import *
def show(b): 
    return f"{b.form}({C.CARDS[b.form].hp-b.dmg}/{C.CARDS[b.form].hp} {''.join(b.lights)}{'+'+'+'.join(b.gifts) if b.gifts else ''})" if b else '--'
def trace(r,d0,d1,seed,b0='full',b1='full',mx=60):
    st=C.new(r,(cards.DECKS[d0],cards.DECKS[d1]),seed); bots=(mk(b0),mk(b1)); t=0
    while st.phase!='over' and st.turn<mx:
        p=C.who(st); s=st.s[p]
        if st.turn!=t and st.phase=='main':
            t=st.turn; print(f"--- T{t} seat{p}")
            for q in (0,1): x=st.s[q]; print(f"   s{q} needs {x.prizes} front {show(x.front)} bench {' '.join(map(show,x.bench))} hand {[x.names[c] for c in x.hand]} ghosts {[g[1] for g in x.ghosts]}")
        a=bots[p].decide(st); print('  ',p,a[0],*(s.names[x] if isinstance(x,int) and k==0 and a[0] in('feed','lay','work','open') else (show(C.find(st.s[0],x)or C.find(st.s[1],x)) if isinstance(x,int) and a[0]!='atk' else x) for k,x in enumerate(a[1:])))
        C.apply(st,a)
    print(st.winner,st.cause)
if __name__=='__main__':
    trace(Rules(ghosts='food'),sys.argv[1],sys.argv[2],int(sys.argv[3]))
