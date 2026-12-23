import sys; src=open('/tmp/mtgc/see.py').read(); exec(src)
from tests.ai.mtg.test_bot_puzzles import *
from src.ai.mtg import worth as W, port as P
p=next(x for x in POSITIONS if x["id"]==sys.argv[1])
pr=BB._Light.prospect
def parts(w,eye):
    f,_=W.fight(w,400); own=w.turn_manager.active_player==eye.seat; f=f if own else -f; s=W._standing(w,eye.seat); foe=P._other(w,eye.seat)
    return f"value {W.value(w,eye):.1f} fight {f:.1f} stand {s[eye.seat]:.1f}-{s[foe]:.1f} held {W._held(w,eye,s['lands'][eye.seat],s['bodies'][eye.seat],s['makers']):.1f} their hand {len(w.state.zones['hand_'+foe].objects)} open {W.open_mana(w,eye):.1f} life {[x.life for x in w.state.players.values()]}"
def names(w,s): return [w.state.objects[o].name for o in w.state.zones['battlefield'].objects if w.state.objects[o].controller==s and not "Mountain"==w.state.objects[o].name]
def prospect(self,world):
    P.rush(world,self.seat); eye=W.Eye.of(world,self.seat); foe=P._other(world,self.seat)
    print("      now ",parts(world,eye),names(world,self.seat),names(world,foe),[world.state.objects[o].name for o in world.state.zones['hand_'+self.seat].objects])
    self.spent,self.nodes=0,12; b=self._search(world,eye); print("      best",[a.label for _,a in b.line],parts(b.world,b.eye))
    return pr(self,world)
BB._Light.prospect=prospect
print(first_action(p,"hard",int(sys.argv[2]))[1].label)
