import sys,os,time,random
root=os.path.expanduser("~/lab/look19/m"); os.chdir(root); sys.path.insert(0,root)
import logging; logging.disable(logging.CRITICAL)
from collections import Counter
from src.table.game import table_game, Setup
from src.table.match import Match
g=sys.argv[1]; t0=time.time(); rules=table_game(g); C=Counter(); seed=1000; ex=[]
while time.time()-t0<50:
    rng=random.Random(seed); a,b=rules.first_match(); 
    if rules.seat_for(a)==1: a,b=b,a
    seed+=1; m=Match("x",Setup(g,(a,b),0,"regular",seed))
    for _ in range(400):
        if m.ended or time.time()-t0>50: break
        k=0
        while m.bot_to_move and k<300: m.foe_step(); k+=1
        ms=[x for x in m.legal() if not x.disabled_reason]
        if m.ended or not ms: break
        x=rng.choice(ms); r=m.ahead([x.id]); l=m.loses([x.id]); p=m.preview(x.id)
        same=p["ok"] and p["board"]==r["board"]
        m.act(x.id); really=m.ended is not None and m.ended.winner not in(None,m.you)
        if r["lost"] or really: C[("told" if l else "all lose" if r["lost"] else "silent","sure" if r["sure"] else "unsure","really lost" if really else "not lost","board as preview" if same else "OTHER BOARD")]+=1
        if l and not same and len(ex)<3: ex.append(x.label)
print(g,seed-1000,dict(C),ex)
