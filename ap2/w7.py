from real import *
r=Real(["Forest"]*7+["Vivien Reid","Vivien Reid"],["Mountain"]*8+["Hexing Squelcher","Nova Hellkite","Nova Hellkite"],wants=["Cast Hexing Squelcher","Cast Nova Hellkite"],fill="Forest",ffill="Mountain",quiet=True,first=0)
# not warped: only the five-mana cast is wanted
old=r.foe.decide
r.foe.wants=["Cast Hexing Squelcher"]
r.to(6); r.foe.wants=["Cast Nova Hellkite"]; 
import types
def dec(game,d,port):
    acts=[a for a in port.legal(game,d) if not a.disabled_reason]
    hit=next((a for a in acts if a.label.startswith("Cast Nova") and "warp" not in a.label),None)
    return hit or old(game,d,port)
r.foe.decide=dec; r.foe.wants=[]
r.do("End turn"); r.to(7); r.quiet=False; r.show(False); r.do("Cast Vivien Reid"); print(r.labels()); r.do("Vivien Reid on their Nova"); r.show(); r.do(r.labels()[-1]); r.show(False)
