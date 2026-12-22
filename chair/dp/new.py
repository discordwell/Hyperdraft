"""Depths' Hard with a purse for the big boat in hand: make05, make08, make12."""
import importlib.util, math, sys
from pathlib import Path
spec=importlib.util.find_spec("src.ai.depths.think")
def think_with(save, decay=0.5):
    src=Path(spec.origin).read_text()
    a='''        for held in side.standing:
            totals[i] +='''
    assert src.count(a)==1
    src=src.replace(a,'''        totals[i] += saved_for(side)
'''+a)
    src+=f'''

SAVE, DECAY, INCOME = {save}, {decay}, 3


def saved_for(side):
    """What the best boat in hand is good for once it can be paid: nearer, the fuller the purse."""
    best = 0.0
    for held in side.hand:
        card = held.card
        if card.kind != BOAT or card.torpedoes <= INCOME:
            continue
        gain = TASTE.boat + TASTE.power * card.power + TASTE.hull * min(card.hull, 8) + card.worth - TASTE.card - TASTE.torpedo * card.torpedoes
        turns = max(1, math.ceil((card.torpedoes - side.torpedoes) / INCOME))
        best = max(best, SAVE * DECAY ** (turns - 1) * gain)
    return best
'''
    import types
    m=types.ModuleType(f"think_{save}_{decay}"); sys.modules[m.__name__]=m
    exec(compile(src,m.__name__,"exec"),m.__dict__)
    return m
from src.ai.core.seeds import bot_rng
from src.ai.depths.bot import Bot, LEVELS
from src.ai.depths.port import SIDE
def maker(save,decay=0.5):
    T=think_with(save,decay)
    def make(seed,deck):
        def at(seat):
            b=Bot(seat,"hard",bot_rng(seed)); b.thinker=T.Thinker(SIDE[seat],T.Effort(*LEVELS["hard"].effort),b.thinker.rng); return b
        return at
    return make
make0=maker(0.0); make05=maker(0.5); make08=maker(0.8); make12=maker(1.2,0.6)
