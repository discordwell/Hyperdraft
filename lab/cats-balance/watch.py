"""Hard against Hard on the engine, move by move: python watch.py seed deckA deckB"""
import sys,os,random,contextlib,io
sys.path.insert(0,os.path.expanduser('~/wt/cats-balance'))
with contextlib.redirect_stdout(io.StringIO()):
    from src.engine import cat_house as E
    from src.ai.cat_house import bot as B
    from src.ai.cat_house.port import action,covered
    from src.cards.cats.house import DECKS
def houses(h):
    out=[]
    for s in (0,1):
        out.append(f"{'AB'[s]} {E.score(h,s):3d} better {E.better(h,s):+d} holds {E.holds(h,s)}{' SICK' if E.sick(h,s) else ''} | "+" | ".join(p[0]+": "+", ".join(h.cats[c].name.replace('The ','').split()[-1] for c in h.lie[s][i]) for i,p in enumerate(E.PLACES)))
    return out
seed=int(sys.argv[1]);a,b=sys.argv[2],sys.argv[3]
rng=random.Random(seed);h=E.deal(tuple((DECKS[d].head,tuple(rng.sample(DECKS[d].cats,14))) for d in (a,b)),seed)
print(f"=== seed {seed}: A {a} v B {b}")
looks=int(sys.argv[4]) if len(sys.argv)>4 else B.LOOKS
while h.phase!=E.OVER:
    me=E.to_move(h);moves=E.legal(h)
    if h.phase==E.LEAD:
        print(f"\n-- round {h.round}, {'AB'[h.leader]} leads. Next: A{h.next[0]:+d} B{h.next[1]:+d}")
        for l in houses(h):print("  ",l)
        for s in (0,1):print("  ",'AB'[s],"hand:",", ".join(f"{h.cats[c].name.split()[-1]} {h.cats[c].number}{h.cats[c].breed[1]}{'*' if h.seen[1-s]>>c&1 else ''}" for c in sorted(h.hand[s],key=lambda c:-h.cats[c].number)))
    if len(moves)==1:
        print("  ",'AB'[me],action(h,moves[0]).label);E.play(h,moves[0]);continue
    f=B.search(h,me,looks,rng);o=sorted(f,key=lambda m:-f[m][0]);mv=o[0]
    say=lambda m:action(h,m).label
    print("  ",'AB'[me],"*",say(mv),"  [",'; '.join(f"{say(m)} {f[m][0]}/{f[m][1]/max(1,f[m][0]):.2f}" for m in o[:4]),"]", "(blind)" if covered(h,me) else "")
    was=h.phase;t=h.trick;h.events=[];E.play(h,mv)
    ev=[]
    for e in h.events:
        c=h.cats[e['cat']].name.split()[-1] if e.get('cat') is not None else ''
        if e['kind']=='fight':ev.append(f"{h.cats[e['lead']].name.split()[-1]} {e['numbers'][0]} v {h.cats[e['answer']].name.split()[-1]} {e['numbers'][1]} for {E.PLACES[e['place']]} ({e['why']}): {'AB'[e['winner']]} wins")
        elif e['kind'] not in('leads','draws'):ev.append(f"{e['kind']} {c} {'AB'[e['side']] if e.get('side') is not None else ''} {e.get('points','')}{' ->'+E.PLACES[e['place']] if e.get('place') is not None else ''}")
    if ev:print("      >",'; '.join(ev))
    h.events=None
print("\nEND",E.score(h,0),E.score(h,1))
for l in houses(h):print("  ",l)
