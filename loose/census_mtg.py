import sys; sys.path[:0]=['tests','.','tests/cards/mtg']
from src.ai.mtg.registry import deck_list
from src.cards import ALL_CARDS
from src.engine.types import ZoneType
from mtg_card_kit import Table
import re
from src.cards.mtg import *
import src.cards.mtg as M
names=sorted(n for n in M.CARDS) if hasattr(M,'CARDS') else sorted(ALL_CARDS)
print(len(names))
for n in names:
    c=ALL_CARDS[n]
    t=Table(); 
    try: o=t.card(n)
    except Exception as e: print(n,'ERR',e); continue
    for a in o.state.activated_abilities or []:
        steps=[s.kind for s in a.additional_cost_plan or ()]
        if a.requires_tap or steps or a.precondition_fn:
            print(n,'|',a.description[:80],'| tap' if a.requires_tap else '', a.mana_cost and a.mana_cost.to_string(), steps, 'pre' if a.precondition_fn else '', 'sac' if a.sac_self else '')
