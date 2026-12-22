import sys,random; sys.path.insert(0,'.')
from src.table.game import Setup
from src.table.match import Match
from src.table.games.mtg import MagicTable
import inspect
seed=int(sys.argv[1]) if len(sys.argv)>1 else 3
decks=("jeskai_control_netdeck","golgari_midrange_netdeck") if len(sys.argv)<3 else tuple(sys.argv[2].split(','))
m = Match("x", Setup("mtg", decks, 0, "regular", seed), MagicTable())
rng=random.Random(seed)
bot = m.rules.bot(m.board()['you']['id'], decks[0], "regular", 1) if hasattr(m.rules,'bot') else None
n=0
while m.ended is None and n<700:
    if m.bot_to_move:
        m.foe_step(); n+=1; continue
    legal=[a for a in m.legal() if not a.disabled_reason]
    if not legal: break
    line=None
    try:
        a = rng.choice([a for a in legal if a.kind not in ('hold','stop','mana','unguard','home')] or legal)
    except Exception as e: break
    m.act(a.id); n+=1
for s in m.steps[-int(sys.argv[3]) if len(sys.argv)>3 else -90:]:
    print(s.n, s.kind, s.by, '|', s.label, '|', s.board['turn'], s.board['step'])
print(m.ended)
