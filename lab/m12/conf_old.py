import sys, time; sys.path[:0]=['.','tests']
import test_mtg_mana_rules as T
from src.engine.mana import ManaSystem
from src.ai.mtg import registry; from src.ai.mtg.port import PORT
decks=sorted(registry._decks()); K=ManaSystem._kindest_payment; worst=[0,0]
def both(self,player_id,pool,sources,cost,x_value,*,for_card=None):
    w=self._wanted_after(player_id,sources,for_card); w={i: v+0.5*bool(self.state.objects[next(s.land_id for s in sources if id(s)==i)].state.activated_abilities) for i,v in w.items()}; return self._plan_payment(player_id,pool,sources,cost,x_value,for_card=for_card,wanted=w)
    if best is not None: worst[1]+=1; worst[0]+= {s.land_id for s in best.tapped}!={s.land_id for s in plain.tapped}
    return best
ManaSystem._kindest_payment=both
for seed in range(int(sys.argv[1]), int(sys.argv[2])):
    a,b=decks[seed%8],decks[(seed//8+seed+1)%8]; m=registry.build_match(seed,a,b,*[registry.BOTS['random'](seed,d) for d in (a,b)]); g=m.game; PORT.start(g); seen=0; worst[:]=[0,0]; t=time.time()
    try:
        while (d:=PORT.decision(g)) is not None and g.state.turn_number<24:
            if d.kind=='main' and d.seat==g.state.active_player and g.stack.is_empty(): seen+=T._paid_as_well_as_can_be(g,d.seat)
            PORT.apply(g,m.bots[d.seat].decide(g,d,PORT))
        print(seed,a[:12],b[:12],'seen',seen,'differs from the plain',worst,round(time.time()-t,1),flush=True)
    except AssertionError as e: print(seed,a,b,'FAILS',str(e)[:400],flush=True)
