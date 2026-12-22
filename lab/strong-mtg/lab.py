"""Shared by the measuring scripts. TREE: the worktree measured."""
import sys, os, time, json, io, contextlib, gc, random, math
sys.path[:0]=[os.environ.get("TREE","~/wt/strong-mtg")]
with contextlib.redirect_stdout(io.StringIO()):
    from src.ai.mtg import registry as R, bot as BB, worth as W, combat as C, port as P, quick as Q
    from src.ai.mtg.port import PORT
    from src.ai.core.seeds import bot_rng
    from src.ai.core.fork import fork, fork_for_seat, Mold
    from src.ai.core.port import Action, Decision
    from src.ai.core.uncollected import uncollected
    from src.table.game import Setup, table_game
    from src.table.patience import Patience
    from src.table.thinking import best, weigh, Weighed
from src.engine.queries import get_power, get_toughness, has_ability, is_creature
IDS=list(R._decks())
SHORT=dict(zip(IDS,[i.replace("sc32_2026_02_03_1st_","").replace("sc32_2026_02_03_4th_","").replace("sc64_2026_02_02_7th_","").replace("_netdeck","") for i in IDS]))
def bot(seat,tier,seed,clocked=True,deck=None):
    b=BB.Bot(seat,tier,bot_rng(seed),deck=deck)
    if clocked: b.patience=Patience(tier); b.clock=b.patience
    return b
def pct(xs):
    n=len(xs)
    if not n: return "-"
    p=sum(xs)/n; return f"{100*p:.0f}% of {n} (+-{100*1.96*math.sqrt(max(.05,p*(1-p))/n):.0f})"
