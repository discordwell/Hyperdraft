import sys,io,contextlib,random; sys.path.insert(0,".")
with contextlib.redirect_stdout(io.StringIO()):
    from tests.table.test_match import begin
    from src.engine import draft_core as D
match,rng=begin("draft",41),random.Random(41); hist=[]
for _ in range(80):
    moves=[a for a in match.legal(match.mover) if not a.disabled_reason]
    rng.sample(moves,min(4,len(moves)))
    mv=rng.choice(moves)
    g=match.game
    try: match.act(mv.id,match.mover)
    except ValueError as e:
        print(hist[-6:],mv.label); g=match.game; print("placed",g.placed,"step",g.g.step,"able",D.can_attack(g.g,g.g.active),[ (i,g.g.obj[i].zone, getattr(g.g.obj[i],"tapped",None)) for i,_ in g.placed]); break
    hist.append(mv.label)
