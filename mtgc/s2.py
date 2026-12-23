exec(open('/tmp/mtgc/pos.py').read().split("which=sys")[0])
from src.ai.mtg import bot as BB, ahead, port as P
from src.ai.core.fork import fork_for_seat
lands=["Hallowed Fountain","Steam Vents","Hallowed Fountain","Steam Vents","Riverpyre Verge"]
B2={"board":["Mountain"]*4,"hand":["Lightning Strike","Mountain"],"library":["Lightning Strike","Mountain"]*8}
g,me,foe=lay({"life":3,"board":lands,"hand":["Quantum Riddler","No More Lies","No More Lies"]},B2)
w=fork_for_seat(g,me,PORT,random.Random(int(sys.argv[1])))
print([w.state.objects[o].name for o in w.state.zones["hand_"+foe].objects])
D=BB._Light.decide
def dec(self,game,d,port):
    a=D(self,game,d,port); print("me " if self.seat==me else "foe",game.state.turn_number,game.turn_manager.step.name,d.kind,"stack",len(game.stack.items),"->",a.label,"life",[p.life for p in game.state.players.values()]); return a
BB._Light.decide=dec
print(ahead.chance_after(w,{p:BB._Light(p,random.Random(1),lambda:False) for p in (me,foe)},me,lambda:False), w.is_game_over())
