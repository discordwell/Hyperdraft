"""audit.py SPEC N: what looks silly, counted. A sample of each with its place (deal, turn)."""
from kinlab import *
def one(job):
    d0,d1,seed,spec=job; st=C.new_state(BOOK,(DECKS[d0].cards,DECKS[d1].cards),seed); bots=(mk(spec,0,seed*2),mk(spec,1,seed*2+1)); k=collections.Counter(); ex=[]
    def note(w): k[w]+=1; ex.append((w,d0,d1,seed,st.turn))
    while st.winner is None and st.turn<140:
        w,kind=C.to_move(st); m=bots[w](st); s,f=st.sides[w],st.sides[1-w]
        if kind=='main':
            a,b=s.front,f.front; can=a is not None and not a.asleep and st.turn>1
            hit=Q._force(st,w,a) if can else 0; fell=can and (b is None and hit or b is not None and hit>=C.left(st,b))
            c=next((c for j,c in s.hand if j==m.source),None); k['turn'] += m.kind in('end','attack')
            if m.kind=='end' and st.turn>1:
                if fell: note('ended though it could fell'+(' and win' if b is not None and b.form.size>=f.candles else ''))
                elif hit>=3: note('ended though it could hit for 3+')
                elif can and hit>0: k['ended though it could hit for 1-2']+=1
                elif a is not None and a.asleep: k['ended, front asleep']+=1
                else: k['ended, no attack to make']+=1
            if m.kind=='attack' and b is not None and hit==0: note('attacked for nothing: '+a.form.id)
            if m.kind=='play' and fell and c and any(d.op=='sleep' and d.who!='foe' for d in c.does) and (not m.targets or m.targets[0]==a.id): note('slept its front though it could fell')
            if m.kind=='feed' and c and s.front is None: pass
            if m.kind in('play','lay') and c and any(d.op in('draw','seek','refill','reap','gulp') for d in c.does) and len(s.deck)<=4: note('drew with 4 or fewer left: '+c.id)
            if m.kind=='attack' and b is not None and hit<C.left(st,b) and a.form.size>=2 and C.own(st,b,'sting')>=C.left(st,a): note('stung itself to death')
            if m.kind=='grow' and st.find(m.source)[0]!=w: k['grew one of theirs']+=1
            if not s.deck: k['turns with an empty deck']+=1
        C.do(st,m)
    if st.cause=='the deck was empty': k['ends by empty deck']+=1
    return k,ex
if __name__=='__main__':
    ds=list(DECKS); n=int(sys.argv[2])
    with Pool(PROCS) as p: rs=p.map(one,[(ds[i%6],ds[(i//6+i+1)%6],SEED+i,sys.argv[1]) for i in range(n)],chunksize=2)
    k=collections.Counter(); ex=collections.defaultdict(list)
    for a,b in rs:
        k.update(a)
        for e in b: ex[e[0]].append(e[1:])
    for a,b in k.most_common(): print(f'{b/n:6.2f} a match  {a}',ex.get(a,[])[:4])
