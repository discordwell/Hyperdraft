"""the strong bot with one decision taken away against itself"""
from lab import *
def ghost(st,m): return m.kind=='feed' and any(g[0]==m.source for s in st.sides for g in s.ghosts)
def theirs(st,m): return m.kind=='feed' and any(g[0]==m.source for g in st.sides[1-st.active].ghosts)
R={'feed only the front':lambda st,m:m.kind=='feed' and st.sides[st.active].front is not None and m.targets[0]!=st.sides[st.active].front.id,
'never the front':lambda st,m:m.kind=='feed' and st.sides[st.active].front is not None and m.targets[0]==st.sides[st.active].front.id,
'always the first form':lambda st,m:m.kind=='grow' and C.forms(st,st.find(m.source)[1])[0].id!=m.form,
'no ghosts eaten':ghost,'no enemy ghosts eaten':theirs,'a ghost whenever there is one':lambda st,m:m.kind=='feed' and any(s.ghosts for s in st.sides) and not ghost(st,m),
'never vast':lambda st,m:m.kind=='grow' and BOOK.cards[m.form].size==3,'never step back':lambda st,m:m.kind=='step','no charms':lambda st,m:m.kind=='play'}
class Ban(B.Bot):
    def __init__(s,ban,*a): super().__init__(*a); s.ban=ban
    def _made_up(s,st,who,odd):
        turn,cards,line=st.turn,len(st.sides[who].deck),[]
        while st.winner is None and st.turn==turn and len(line)<30 and C.to_move(st)[0]==who:
            able=[m for m in C.moves(st) if not s.ban(st,m)]; mv=None
            if s.rng.random()<odd: 
                x=[m for m in able if m.kind not in('end','attack')]; mv=s.rng.choice(x) if x else None
            mv=mv or Q.pick(st,s.rng)
            if s.ban(st,mv): 
                same=[m for m in able if m.kind==mv.kind]; mv=s.rng.choice(same) if same else s.rng.choice([m for m in able if m.kind not in('end','attack')] or able)
            line.append(mv); C.do(st,mv)
            if len(st.sides[who].deck)!=cards: break
        return tuple(line)
def one(job):
    name,i=job; ds=list(DECKS); x,y=ds[i//2%6],ds[i//12%6]; st=C.new_state(BOOK,(DECKS[x].cards,DECKS[y].cards),900+i//2); e=B.Effort(24,4)
    bots=[Ban(R[name],P.SEATS[w],e,random.Random(i*2+w)) if w==i%2 else B.Bot(P.SEATS[w],e,random.Random(i*2+w)) for w in (0,1)]
    while st.winner is None and st.turn<120: C.do(st,bots[C.to_move(st)[0]].move(st))
    return st.winner==i%2
if __name__=='__main__':
    n=int(sys.argv[1])
    with Pool(6) as p:
        for name in (sys.argv[2:] or R): w=p.map(one,[(name,i) for i in range(n)],chunksize=5); print(f'{name:32} {sum(w)/n:.2f} of {n}',flush=True)
