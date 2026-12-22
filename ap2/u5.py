"""Every pass in an own main phase that a fresh bot in the same place would not make."""
import sys,os,pathlib,random; TREE=os.environ.get("TREE","~/wt/printed-mtg-2"); sys.path[:0]=[TREE]
from src.ai.mtg import port as P, bot as B, worth as W
from src.table.game import Setup
from src.table.match import Match
A="azorius_simulacrum_netdeck"; O=["golgari_midrange_netdeck","sc64_2026_02_02_7th_ub_netdeck","jeskai_control_netdeck","sc32_2026_02_03_4th_izzet_lessons_netdeck"]
real=B.Bot._turn; rs=B.Bot._search; inside=[False]; last=[None]
def search(self,world,eye):
    r=rs(self,world,eye); last[0]=(round(r.value,2),[s[1].label[:30] for s in r.line],self.spent,self.nodes,len(self._moves(world,eye)),getattr(self,"until",None)); return r
def turn(self,game,port):
    if inside[0]: return real(self,game,port)
    plan=[(None if s is None else "shape",a.label or a.id) for s,a in self.plan]; dw=self.done_with; last[0]=None
    a=real(self,game,port)
    if a.id=="pass" or a.kind=="pass":
        w=last[0]; inside[0]=True
        try:
            f=B.Bot(self.seat,"hard",random.Random(3),self.deck)
            with W.sight(True):
                f.spent,f.nodes,f.wary=0,f.tier.nodes,True; b=real(f,game,port)
        finally: inside[0]=False
        if b.kind!="pass":
            print("  T",game.state.turn_number,game.turn_manager.phase.name,"plan",plan,"done_with same",B._shape(game,self.seat)[1:]==dw,"done now",B._shape(game,self.seat)[1:]==self.done_with,"search",w,"fresh:",b.label[:50],last[0][:2] if last[0] else None,"clock",self.clock is not None,flush=True)
    return a
B.Bot._turn=turn; B.Bot._search=search
lo,hi=map(int,sys.argv[1].split("-"))
for seed in range(lo,hi):
    m=Match(f"{seed:016x}",Setup("mtg",(A,O[seed%4]),None,"hard",seed,guest=None)); n=0
    while m.ended is None and n<3000 and m.foe_step(): n+=1
    print(seed,O[seed%4][:12],"turns",m.game.state.turn_number,flush=True)
