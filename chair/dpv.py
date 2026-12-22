import sys,io,contextlib,random; sys.path.insert(0,".")
with contextlib.redirect_stdout(io.StringIO()):
    from tests.table.test_match import begin, walk
m=begin("depths",5); r=random.Random(1)
import inspect; 
last={}
def look(match,move):
    last["g"]=match.game.copied() if hasattr(match.game,"copied") else None; last["m"]=move; last["p"]=match.preview(move.id); last["you"]=match.you
def cmp(match):
    if last["p"]["sure"] and match.steps[-1].board!=last["p"]["board"]:
        s=last["g"].sea; print(last["m"].label, [ (b.id,b.card.name,b.depth,b.known,b.found,b.loaded,b.side,b.card.kind) for b in s.boats.values()]); raise SystemExit
walk(m,r,40,look,cmp)
