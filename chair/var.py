"""variants for the yardstick"""
import sys, os
from src.ai.core.seeds import bot_rng
class Mod:
    def __init__(s,bot,f): s.bot,s.f,s.done=bot,f,False
    def __getattr__(s,n): return getattr(s.bot,n)
    def decide(s,game,d,port):
        if not s.done:
            if s.bot.planner is None:
                b=s.bot._build(game) if s.bot._build.__code__.co_argcount==2 else s.bot._build(game,port)
                if b is not None: s.bot.planner=b
            s.f(s.bot,game); s.done=True
        return s.bot.decide(game,d,port)
def _mk(level,f):
    def make(seed,deck):
        reg=sys.modules[f"src.ai.{os.environ['YG']}.registry"]
        return lambda seat: Mod(reg.BOTS[level](seed,deck)(seat),f)
    return make
def _scp_full(bot,game):
    from src.ai.scp import bot as B
    if bot.planner.threat is not None: bot.planner.threat=lambda g,s: B.EVALUATION.threat(g,s)
scp_full=_mk('hard',_scp_full)
