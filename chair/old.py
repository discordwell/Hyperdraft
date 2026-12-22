"""The bots on the planner as it was at 29c0e55ba, for the yardstick: old.py:hard, old.py:regular (budgets as then)."""
import sys, importlib.util
from src.ai.core.budget import Budget
from src.ai.core.seeds import bot_rng
def _load():
    if 'chair_old_planner' in sys.modules: return sys.modules['chair_old_planner']
    sp=importlib.util.spec_from_file_location('chair_old_planner','/tmp/chair/old_planner.py'); m=importlib.util.module_from_spec(sp); sys.modules['chair_old_planner']=m; sp.loader.exec_module(m); return m
OP=_load()
OLD={'hearthstone':{'regular':(96,4,2,2,1),'hard':(96,8,4,3,3)},'finance':{'regular':(32,3,3,2,1),'hard':(88,6,6,4,3)},
 'depths':{'regular':(24,4,2,2,1),'hard':(128,8,3,3,3)},'pokemon':{'regular':(64,8,3,2,1),'hard':(144,12,6,4,3)},
 'scp':{'foundation':{'regular':(12,2,2,2,1),'hard':(24,3,3,3,3)},'insurgency':{'regular':(8,2,2,2,1),'hard':(16,3,3,3,3)}},
 'mtg':{'regular':(18,4,2,2,1),'hard':(36,5,3,3,3)}}
class Wrap:
    def __init__(s,bot,game,level): s.bot,s.g,s.level,s.done=bot,game,level,False
    def __getattr__(s,n): return getattr(s.bot,n)
    def swap(s,game):
        p=s.bot.planner
        if p is None: return
        b=OLD[s.g]
        if s.g=='scp':
            from src.engine import scp; b=b['foundation' if scp.faction_of(game.state,s.bot.seat)==scp.FOUNDATION else 'insurgency']
        s.bot.planner=OP.PlannerBot(p.seat,p.evaluate,Budget(*b[s.level]),p.rng,threat=p.threat,prior=p.prior,solvers=p.solvers); s.done=True
    def decide(s,game,d,port):
        if not s.done:
            if s.bot.planner is None and s.g=='scp': s.bot.planner=s.bot._build(game)
            if s.bot.planner is None and s.g=='mtg': s.bot._build(game,port)
            s.swap(game)
        return s.bot.decide(game,d,port)
def _make(level):
    def make(seed,deck):
        import os
        g=os.environ['YG']; reg=sys.modules[f'src.ai.{g}.registry']
        return lambda seat: Wrap(reg.BOTS[level](seed,deck)(seat),g,level)
    return make
hard,regular=_make('hard'),_make('regular')
