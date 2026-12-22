from lab import *
def one(job):
    d0,d1,seed,a,b=job; st=C.new_state(BOOK,(DECKS[d0].cards,DECKS[d1].cards),seed); bots=(mk(a,0,seed*2),mk(b,1,seed*2+1)); k=collections.Counter()
    slept=False; t=0
    while st.winner is None and st.turn<120:
        w=C.to_move(st)[0]; 
        m=bots[w](st)
        if st.turn!=t: t=st.turn; start=st.sides[st.active].front and st.sides[st.active].front.asleep
        if m.kind=='end':
            f=st.sides[w].front
            if st.turn==1: r='first turn'
            elif f is None: r='nobody'
            elif f.asleep: r='enemy put to sleep' if start else 'own card put to sleep'
            elif not f.form.attacks: r='no attack'
            elif min(x.cost for x in f.form.attacks)>len(f.lights): r=f'short of lights size{f.form.size}'
            else: r='could attack!'
            k[r]+=1; k['turn<=4' if st.turn<=4 else 'later']+=1
        if m.kind=='attack': k['attack size%d'%st.sides[w].front.form.size]+=1
        C.do(st,m)
    return k
if __name__=='__main__':
    ds=list(DECKS)
    with Pool(6) as p: rs=p.map(one,[(ds[i%6],ds[i//6%6],i,'24/4','24/4') for i in range(360)],chunksize=5)
    k=collections.Counter()
    for r in rs: k.update(r)
    print({a:round(b/360,2) for a,b in k.most_common()})
