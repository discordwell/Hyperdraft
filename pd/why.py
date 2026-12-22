import sys,os
sys.path.insert(0,os.getcwd())
import src.table.games._draft_board as v
f=v.fight
def g2(game,me,show):
    try: return f(game,me,show)
    except StopIteration:
        g=game.g; print("ATT",[(i,g.obj[i].card.name,g.obj[i].zone,g.obj[i].stamp, v.D.is_creature(g.obj[i])) for i in g.att], g.step, g.ask and (g.ask.kind,g.ask.seat), "placed", game.placed, "stack", [i.card.name for i in g.stack]); raise
v.fight=g2
sys.argv=["table.py",os.getcwd(),"/tmp/pd/tab-new","1","1","40","0"]
exec(open("~/lab/printed-draft/table.py").read())
