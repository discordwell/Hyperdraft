import sys,random,io,contextlib; sys.path.insert(0,'.')
with contextlib.redirect_stdout(io.StringIO()):
    from src.table.game import *; from src.table.match import Match; from src.table import telling as T
    r=table_game(sys.argv[1])
a,b=r.first_match()
m=Match("0"*16,Setup(r.id,(a,b),0,"regular",3,{},1))
class R:
    pass
rng=random.Random(1)
for i in range(40):
    if m.ended: break
    L=[x for x in m.legal(m.mover) if not x.disabled_reason]; m.act(rng.choice(L).id,m.mover)
g=m.guest
while m.mover!=g and not m.ended: 
    L=[x for x in m.legal(m.mover) if not x.disabled_reason]; m.act(rng.choice(L).id,m.mover)
b=m.board(seat=g); t=r.tell(b); print(t); told=set(); x=T.texts(b,told); print("\n".join(x)); L=T.listed(m.legal(g)); print(L)
print(len(t),len("\n".join(x)),len(L))
L=[x for x in m.legal(g) if not x.disabled_reason]
for mv in L[:3]:
    p=m.ahead([mv.id],g); print("TRY",mv.label,p["sure"],p["reason"]); print("\n".join(T.changes(b,p["board"])))
print([ (s.by,s.label) for s in m.seen[g][-4:]],[ (s.by,s.label) for s in m.steps[-4:]])
