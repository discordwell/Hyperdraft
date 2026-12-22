"""variants of the new bots for the yardstick: v2.py:<name>"""
from dataclasses import replace
from src.ai.core.seeds import bot_rng
def _fin(w=None, **lv):
    def make(seed, deck):
        def on(seat):
            from src.ai.finance.bot import Bot
            from src.ai.finance.mind import LEVELS
            from src.ai.finance.worth import WEIGHTS
            b=Bot(seat,"hard",bot_rng(seed)); b.mind.level=replace(LEVELS["hard"],**lv)
            if w: b.mind.w=replace(WEIGHTS,**w)
            return b
        return on
    return make
fin_a2=_fin(ahead=2); fin_a3=_fin(ahead=3); fin_a4=_fin(ahead=4); fin_a3w=_fin(ahead=3,worlds=4)
fin_a0=_fin(answers=0)
fin_cap45=_fin(w=dict(capital=.45)); fin_low14=_fin(w=dict(low=14.0))
def _mc(beam,lines,worlds,ahead):
    def make(seed, deck):
        def on(seat):
            from src.ai.minecraft.bot import Bot, Level
            b=Bot(seat,"hard",bot_rng(seed)); b.level=Level(beam,lines,worlds,ahead); return b
        return on
    return make
mc_w6=_mc(8,8,6,1); mc_a2=_mc(8,8,4,2); mc_a3=_mc(8,8,4,3); mc_a5=_mc(8,8,4,5); mc_b16=_mc(16,16,4,1)
def _dp(**kw):
    def make(seed, deck):
        def on(seat):
            from src.ai.depths.bot import Bot
            b=Bot(seat,"hard",bot_rng(seed)); b.thinker.effort=b.thinker.effort._replace(**kw); return b
        return on
    return make
dp_a2=_dp(ahead=2); dp_a3=_dp(ahead=3); dp_w8=_dp(worlds=8); dp_b16=_dp(beam=16,ends=24)
