"""Finds turns that end with Ugin (or another given card's ability) unused; keeps the match there."""
import sys,os,pathlib; TREE=os.environ.get("TREE","~/wt/printed-mtg-2"); os.environ["TREE"]=TREE; sys.path[:0]=[TREE]
from src.ai.mtg import port as P
from src.table.game import Setup
from src.table.match import Match
from src.table import store
from src.table.games import mtg as T
A="azorius_simulacrum_netdeck"; O=["golgari_midrange_netdeck","sc64_2026_02_02_7th_ub_netdeck","jeskai_control_netdeck","sc32_2026_02_03_4th_izzet_lessons_netdeck"]
out=pathlib.Path(sys.argv[2]); out.mkdir(exist_ok=True,parents=True); idle=[]
real=T._BotPort.apply; cur=[None]
def apply(self,game,a):
    if getattr(game,T._WORLD,None) is None and a.kind=="pass":
        d=P.PORT.decision(game)
        if d.kind=="main" and game.turn_manager.phase.name.startswith("POST"):
            u=[x.label for x in P.PORT.legal(game,d) if not x.disabled_reason and x.kind=="act" and "Ugin" in x.label and "+2" in x.label]
            if u:
                idle.append((game.state.turn_number, len(cur[0].moves)))
                m=cur[0]
                if len(idle)<4: 
                    m.id=f"{seed:08x}{len(idle):08x}"; store.save(m,out)
    return real(self,game,a)
T._BotPort.apply=apply
lo,hi=map(int,sys.argv[1].split("-"))
for seed in range(lo,hi):
    idle.clear(); m=cur[0]=Match(f"{seed:016x}",Setup("mtg",(A,O[seed%4]),None,"hard",seed,guest=None)); n=0; ug=0
    while m.ended is None and n<3000 and m.foe_step(): n+=1
    print(seed,O[seed%4][:12],"turns",m.game.state.turn_number,"idle",idle[:12],len(idle),flush=True)
