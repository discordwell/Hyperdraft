"""Probe 1, on the old engine and old cards: 2 cards a turn, burn one a turn for a crystal. The chooser against a bot that burns by a fixed habit.
MODE: rand | dear | cheap | first(burn choice the same bot both sides)"""
import sys,random,time,json,io,contextlib,traceback,gc; sys.dont_write_bytecode=True
sys.path.insert(0,'~/wt/hearthstone')
with contextlib.redirect_stdout(io.StringIO()):
    from src.ai.hearthstone import registry as R, bot as BM
    from src.ai.hearthstone.port import PORT
    from src.ai.core.budget import Budget
    from src.ai.core.planner import PlannerBot
    from src.ai.core.seeds import bot_rng
    from src.engine.types import *
    from src.engine.hearthstone_cost import effective_cost
import math
MODE,seed0,mx=sys.argv[1],int(sys.argv[2]),float(sys.argv[3])
def val(c): return 11*math.sqrt(c)
def ev(game,seat):
    s=game.state; e=BM.evaluate(game,seat)
    for p in s.players.values(): e+= (1 if p.id==seat else -1)*val(p.mana_crystals)
    return e
class M:
    def call(self,*a): return contextlib.nullcontext()
class Chooser:
    def __init__(s,seat,seed): s.seat=seat; s.p=PlannerBot(seat,ev,Budget(40,6,1,1,60.0),bot_rng(seed),threat=BM.threat,prior=BM.prior); s.no=0; s.yes=0
    def decide(s,g,d,port): return s.p.decide(g,d,BM.Places(port))
class Habit(Chooser):
    def __init__(s,seat,seed,how): super().__init__(seat,seed); s.r=random.Random(seed+99); s.how=how
    def decide(s,g,d,port):
        L=[a for a in port.legal(g,d) if a.kind=='attune_card' and a.disabled_reason is None]
        if L and g.state.players[s.seat].mana_crystals<8:
            c=lambda a: g.state.objects[a.source].characteristics.mana_cost and effective_cost(g.state.objects[a.source],s.seat,g.state) or 0
            return s.r.choice(L) if s.how=='rand' else max(L,key=c) if s.how=='dear' else min(L,key=c)
        class NoBurn:
            def __getattr__(q,k): return getattr(port,k)
            def legal(q,gg,dd): return [a for a in port.legal(gg,dd) if a.kind!='attune_card' or dd.seat!=s.seat]
        return s.p.decide(g,d,BM.Places(NoBurn()))
def install(game):
    ids=list(game.state.players)
    for p in ids:
        q=game.state.players[p]; q.manual_mana_growth=True; q.attunements_per_turn=1; q.attunements_this_turn=0; q.variant_resources={}
    def h(e,s):
        return InterceptorResult(action=InterceptorAction.REACT,new_events=[Event(type=EventType.DRAW,payload={'player':e.payload['player'],'count':1},source='burn_draw')])
    game.register_interceptor(Interceptor(id='burn_draw',source='global_modifier',controller=ids[0],priority=InterceptorPriority.REACT,filter=lambda e,s:e.type==EventType.TURN_START and e.payload.get('player') in s.players,handler=h,duration='permanent'))
ps=[p for p in R.pairings() if p[0] in R.VANILLA]; random.Random(seed0).shuffle(ps)
t0=time.time(); i=0; win=tot=fw=0; turns=[]; miss=could=0; gc.disable()
while time.time()-t0<mx:
    a,b=ps[i%len(ps)]; seed=seed0*1000+i
    for swap in (0,1):
        g=R.deal(seed,a,b); install(g); seats=list(g.state.players)
        mk=[Chooser(seats[swap],seed),Chooser(seats[1-swap],seed+5) if MODE=='first' else Habit(seats[1-swap],seed,MODE)]
        bots={seats[swap]:mk[0],seats[1-swap]:mk[1]}
        od=mk[0].decide
        def dec(gg,d,port,od=od):
            global miss,could
            x=od(gg,d,port)
            if x.kind=='end_turn':
                could+=1; miss+=any(l.kind=='attune_card' and l.disabled_reason is None for l in port.legal(gg,d))
            return x
        mk[0].decide=dec
        with contextlib.redirect_stdout(io.StringIO()): p=R._play_port(R.Match(g,bots),R.CAPS,M())
        gc.collect()
        if p.winner is None: continue
        tot+=1; win+=seats[p.winner]==seats[swap]; turns.append(p.turns)
        fw+= seats[p.winner]==g.turn_manager.turn_order[0]
        if MODE=='first': break
    i+=1
print(json.dumps(dict(mode=MODE,seed=seed0,games=tot,chooser=win,first=fw,turns=sum(turns)/max(1,len(turns)),turns_ended_without_a_burn_it_could_make=[miss,could])))
